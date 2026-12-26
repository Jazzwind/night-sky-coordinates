"""Replay plate fitting from manual point lists, approximate camera seeds and public HYG v4.1."""
from pathlib import Path
import csv
import hashlib
import json
import urllib.request

import numpy as np
from scipy.optimize import least_squares, root
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation
from skyfield.api import Star, load, load_file, wgs84
import skyfield_data

import extra
from marks import marks, points

HERE = Path(__file__).resolve().parent
C = np.array([1834.5, 1376.0])
SEEDS = json.loads((HERE / "seeds.json").read_text(encoding="utf-8"))
SOURCE = "https://raw.githubusercontent.com/astronexus/HYG-Database/main/hyg/CURRENT/hygdata_v41.csv"
DIGEST = "d9f69fd86bbf90a4e4d52b4c5c53eacfa6dfc0bfdef85bfd94f095e0bebe4ebd"
TS = load.timescale(builtin=True)
EPH = load_file(str(Path(skyfield_data.__file__).parent / "data" / "de421.bsp"))
EARTH = EPH["earth"]
# Historical calibration epoch for the first-pass HYG refinements.
REFERENCE = TS.utc(2026, 4, 23, 14, 10)


def unit(x):
    return x / np.linalg.norm(x, axis=-1, keepdims=True)


def xyz(ra, dec):
    a, d = np.radians([ra, dec])
    return np.stack([np.cos(a)*np.cos(d), np.sin(a)*np.cos(d), np.sin(d)], axis=-1)


def radec(ray):
    x, y, z = np.moveaxis(unit(ray), -1, 0)
    return np.stack([np.degrees(np.arctan2(y, x)) % 360, np.degrees(np.arcsin(z))], axis=-1)


def angle(a, b):
    return np.degrees(2 * np.arcsin(np.clip(np.linalg.norm(a-b, axis=-1) / 2, 0, 1)))


def seed(i):
    row = SEEDS[str(i)]
    return np.array(row["R"]), row["f"], row["k"]


def seed_direction(i, pixels):
    R, f, k = seed(i)
    xy = np.asarray(pixels) - C
    r2 = np.sum((xy/C[0])**2, axis=1, keepdims=True)
    return unit(np.column_stack((xy * (1+k*r2), np.full(len(xy), f)))) @ R


def measurements(i):
    # Retain the first reading where the second mark is 55 pixels away.
    p = marks[i-1].copy()
    for a in points(getattr(extra, "P"+str(i), "")):
        if a == [2921, 2440]:
            continue
        sep = np.linalg.norm(np.asarray(p)-a, axis=1)
        if sep.min() < 5:
            ix = sep.argmin()
            p[ix] = ((np.asarray(p[ix]) + a) / 2).tolist()
        else:
            p.append(a)
    return np.array(p)


def bend(u, z, q=.94):
    """Sæmundsson refraction. Used only on selected fields above the horizon."""
    sin_alt = u @ z
    h = np.maximum(-.95, np.degrees(np.arcsin(np.clip(sin_alt, -1, 1))))
    a = np.radians(q*1.02 / 60 / np.tan(np.radians(h + 10.3/(h+5.11))))
    return u*np.cos(a[:, None]) + unit(z-u*sin_alt[:, None])*np.sin(a[:, None])


def project(u, p):
    """World unit vectors to a perspective camera with three radial terms."""
    r = u @ Rotation.from_rotvec(p[:3]).as_matrix().T
    xy = r[:, :2]/r[:, 2:3]*p[3]
    r2 = np.sum((xy/C[0])**2, axis=1, keepdims=True)
    return xy * (1+r2*(p[4]+r2*(p[5]+r2*p[6]))) + p[7:9]


def unproject(point, p, z, q=.94):
    """Recover the direction before refraction, in the same frame as the input catalog."""
    R = Rotation.from_rotvec(p[:3]).as_matrix()
    init = radec(np.r_[(np.array(point)-p[7:9])/p[3], 1.] @ R)
    def error(h):
        return project(bend(xyz(*h)[None, :], z, q), p)[0] - point
    fit = root(error, init, tol=1.e-11)
    if np.linalg.norm(fit.fun) > 1.e-5:
        raise ValueError("Unprojection did not converge")
    return xyz(*fit.x)


def level_zenith(i, lat):
    # Approximate, not an observed time. Choose the upright of two solutions.
    R, _, _ = seed(i)
    x, y, z = REFERENCE.M @ R[0]
    d = np.degrees(np.arctan2(y, x))
    q = np.degrees(np.arccos(np.clip(-z*np.tan(np.radians(lat))/np.hypot(x, y), -1, 1)))
    return min((xyz(d+j*q, lat) @ REFERENCE.M for j in (-1, 1)), key=lambda v:R[1]@v)


class Catalog:
    def __init__(self, path, download=False):
        if download and not path.exists():
            with urllib.request.urlopen(SOURCE, timeout=90) as response:
                raw = response.read()
            if hashlib.sha256(raw).hexdigest() != DIGEST:
                raise ValueError("Downloaded HYG v4.1 differs from the expected file")
            path.parent.mkdir(parents=True, exist_ok=True)
            with path.open("xb") as dest:
                dest.write(raw)
        if hashlib.sha256(path.read_bytes()).hexdigest() != DIGEST:
            raise ValueError("Check HYG v4.1 version or line endings, see README")
        with path.open(encoding="utf-8", newline="") as fh:
            # Alpha Centauri B is unresolved here. Retain the primary.
            entries = [s for s in csv.DictReader(fh)
                       if s["hip"] and float(s["mag"]) < 7.8 and int(s["hip"]) != 71681]
        self.rows = sorted(entries, key=lambda s:float(s["mag"]))
        self.hip = np.array([int(s["hip"]) for s in self.rows])
        self.mag, self.ra, self.dec, self.pmra, self.pmdec = np.array([
            [float(s[c] or 0) for c in ("mag", "ra", "dec", "pmra", "pmdec")]
            for s in self.rows]).T
        delta = 26.31 / 3600000
        self.u = xyz(self.ra*15+self.pmra*delta/np.cos(np.radians(self.dec)),
                     self.dec+self.pmdec*delta)

    def apparent(self, observer, ix):
        obj = Star(ra_hours=self.ra[ix], dec_degrees=self.dec[ix],
                   ra_mas_per_year=self.pmra[ix], dec_mas_per_year=self.pmdec[ix])
        return unit(observer.observe(obj).apparent().position.au.T)

    def fit(self, i, lat):
        """Repeat nearest-neighbor assignment at progressively tighter cutoffs."""
        pixels = measurements(i)
        R, f, k = seed(i)
        z = level_zenith(i, lat)
        p = np.r_[Rotation.from_matrix(R).as_rotvec(), f, -k, 0., 0., C]
        cutoffs = (62,24,10,5,3.5,3.5) if i == 1 else (30,15,7,5,4,4)
        limits = (4.8,5.3,6,6.4,6.65,7.5) if i == 1 else (5.6,6,6.2,6.4,6.8,7.5)
        for cutoff, lim in zip(cutoffs, limits):
            ix = np.flatnonzero((self.u @ R[2] > (.49 if i==1 else .93)) & (self.mag <= lim))
            field = bend(self.u[ix], z)
            dist, ids = cKDTree(project(field, p)).query(pixels)
            ok = dist < cutoff
            j, xy = ix[ids[ok]], pixels[ok]
            a = field[ids[ok]]
            sol = least_squares(lambda v:(project(a,v)-xy).ravel(), p, x_scale="jac",
                                loss="soft_l1", f_scale=max(.8, cutoff/7), max_nfev=160)
            p = sol.x
        if len(set(j)) != len(j):
            raise ValueError(f"Ambiguous duplicate match, image {i}")
        return Plate(i, p, z, xy, j, self)


def refit(u, xy, p):
    return least_squares(lambda v:(project(u,v)-xy).ravel(), p, loss="soft_l1",
                         f_scale=.8, x_scale="jac", max_nfev=80).x


class Plate:
    def __init__(self, i, p, z, xy, j, cat):
        self.i, self.p, self.z, self.xy, self.j, self.cat = i, p, z, xy, j, cat
        self.u = cat.u[j]
        self.err = np.linalg.norm(project(bend(self.u,z),p)-xy, axis=1)

    def triangle(self):
        """Refit excluding the first three matched stars, then predict all three."""
        held = self.xy[:3]
        p = refit(bend(self.u[3:], self.z), self.xy[3:], self.p)
        pred = project(bend(self.u[:3], self.z),p)
        rays = np.array([unproject(pt,p,self.z) for pt in held])
        def sides(v):
            return angle(v[:3], v[[1,2,0]])
        return dict(hip=self.cat.hip[self.j[:3]].tolist(), pixels=held.tolist(),
                    predicted=pred.tolist(), errors_px=np.linalg.norm(pred-held,axis=1).tolist(),
                    observed_deg=sides(rays).tolist(), catalog_deg=sides(self.u).tolist())

    def summary(self):
        return dict(count=len(self.j), measured=len(measurements(self.i)),
                    median_px=float(np.median(self.err)), max_px=float(self.err.max()),
                    rms_radial_px=float(np.sqrt(np.mean(self.err**2))),
                    camera=self.p.tolist(), approx_zenith=self.z.tolist(),
                    hip=self.cat.hip[self.j].tolist(), pixels=self.xy.tolist(),
                    errors_px=self.err.tolist(), triangle=self.triangle())

    def at(self, lat, lon, time, q=.94):
        site = wgs84.latlon(lat, lon)
        obs = (EARTH+site).at(time)
        z = site.rotation_at(time)[2]
        u = bend(self.cat.apparent(obs,self.j), z, q)
        p = refit(u, self.xy, self.p)
        residual = project(u,p) - self.xy
        return obs, z, p, float(np.sqrt(np.mean(residual**2)))
