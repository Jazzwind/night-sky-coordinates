"""Rebuild #7's star and planet replay from local catalogs and DE421, without a network."""
import argparse
import hashlib
import itertools
import json
from pathlib import Path

import numpy as np
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation

import blind
from marks import marks, moon
from plate import (HERE, C, TS, EPH, EARTH, Catalog, SEEDS, angle, bend, unit,
                   project, seed_direction)
from solve import LAMP, REFERENCE_SITE, TIMES, PLANETS, exact, lunar


POINTS = np.array(marks[6])
NAMES = {
    27366:"参宿六", 26727:"参宿一", 25281:"参宿增三", 26237:"伐一", 23685:"屏二",
    24674:"参宿增卅八", 28413:"参宿增廿三", 25606:"厕二", 56561:"海山五", 45556:"海石二",
    41312:"飞鱼三", 45941:"天社五", 48002:"海石五", 32607:"金鱼增一", 75141:"骑官二",
    85792:"杵二", 87261:"傅说", 68282:"柱二", 86670:"尾宿七", 74376:"骑阵将军",
    37826:"北河三", 36850:"北河二", 37740:"积薪", 39424:"爟增三", 38538:"五诸侯五",
    36962:"五诸侯四", 37629:"北河增四", 36429:"五诸侯增三", 36393:"五诸侯增二",
    36046:"五诸侯三", 36366:"北河一", 35550:"天樽二", 35350:"井宿八", 33018:"五诸侯一",
    37300:"水位增三", 37908:"水位增四", 38722:"水位增五", 39780:"水位增六",
    40023:"爟一", 37704:"积薪增一", 35846:"天樽一", 37265:"北河增二", 37204:"北河增一",
    35710:"积水", 34088:"井宿七", 34819:"天樽增五", 35941:"五诸侯增一", 36238:"天樽增九",
    36760:"水位增二", 34752:"座旗增六", 35907:"座旗增八", 35699:"天樽增七",
    40007:"爟增五", 39191:"爟增二",
}
CHINESE = ["水星", "金星", "火星", "木星", "土星"]
BODIES = list(PLANETS.values())


def load_d3(path):
    data = path.read_bytes()
    if hashlib.sha256(data).hexdigest() != blind.DIGEST:
        raise ValueError("Expected the stars.6.json from blind.py")
    rows = sorted(json.loads(data)["features"], key=lambda s:s["properties"]["mag"])
    hip = np.array([s["id"] for s in rows])
    mag = np.array([s["properties"]["mag"] for s in rows])
    ra, dec = np.array([s["geometry"]["coordinates"] for s in rows]).T
    a, d = np.radians([ra % 360, dec])
    xyz = np.column_stack((np.cos(a)*np.cos(d), np.sin(a)*np.cos(d), np.sin(d)))
    return hip, mag, xyz


def candidates(hip, mag, xyz):
    """Replay blind.search, keeping the winning rotation of each surviving batch."""
    n = (mag < 3.6).sum()
    tree = cKDTree(xyz[mag < 5.1])
    a, b = np.where(np.triu(xyz[:n] @ xyz[:n].T > -.78, 1))
    a, b = np.r_[a,b], np.r_[b,a]
    sep = np.arccos(np.clip((xyz[a]*xyz[b]).sum(axis=1), -1, 1))
    order = np.argsort(sep)
    a, b, sep = a[order], b[order], sep[order]
    bases = blind.basis(xyz[a], xyz[b])
    for i, j in itertools.combinations(range(4), 2):
        for f in np.geomspace(36000, 2500, 1+int(np.log(36000/2500)*75)):
            err = 8/f + .00065
            d = blind.dirs(POINTS, f)
            t = np.arccos(d[i] @ d[j])
            left, right = np.searchsorted(sep, [t-err, t+err])
            if left == right:
                continue
            R = blind.basis(d[i],d[j]).T @ bases[left:right]
            dst, _ = tree.query(d[:10] @ R, distance_upper_bound=err*1.8)
            select = np.flatnonzero((dst < err*1.8).sum(axis=-1) >= 4)
            if not len(select):
                continue
            dist, _ = tree.query(d @ R[select], distance_upper_bound=err*1.9)
            counts = (dist < err*1.9).sum(axis=-1)
            m = counts.argmax()
            pos = left + select[m]
            pair = [int(hip[a[pos]]), int(hip[b[pos]])]
            yield int(counts[m]), f, R[select[m]], pair
            if counts[m] >= max(10, len(POINTS)*.50):
                return


def seed_pixels(rays, R, f, k):
    """Invert blind.dirs on the region around the frame using Newton iteration."""
    uvw = np.atleast_2d(rays) @ R.T
    flat = f * uvw[:, :2] / uvw[:, 2:3]
    r2 = np.sum((flat/C[0])**2, axis=1, keepdims=True)
    scale = np.ones_like(r2)
    for _ in range(7):
        scale -= (scale + k*r2*scale**3 - 1) / (1 + 3*k*r2*scale**2)
    return C + flat*scale


def serialize(stage, f, hip, mag, indices, xy, matches, pair=()):
    stars = []
    for ix, pred in zip(indices, xy):
        if np.all((pred >= 0) & (pred < 2*C)) or ix in matches:
            h = int(hip[ix])
            obs = matches.get(ix, (None, None))
            stars.append([h, NAMES.get(h, ""), *obs, *pred.round(3).tolist(), float(mag[ix])])
    if sum(row[2] is not None for row in stars) != len(matches):
        raise ValueError("Projection omitted matched stars")
    return dict(stage=stage, f=round(float(f), 3), pair=list(pair),
                count=len(matches), stars=stars)


def frames(d3, plate):
    hip, mag, xyz = d3
    batches = list(candidates(*d3))
    best = max(batches, key=lambda t:t[0])
    score, focal, matrix = blind.search(POINTS, xyz, mag)
    if best[0] != score or best[1] != focal or not np.allclose(matrix, best[2]):
        raise ValueError("Batch replay disagrees with blind.search")
    rough = blind.refine(POINTS, xyz, focal, matrix)
    if not all(np.allclose(v, SEEDS["7"][k], atol=1e-8, rtol=1e-8) for k,v in rough.items()):
        raise ValueError("Blind solve disagrees with stored camera")

    def d3_frame(stage, f, R, k, pair):
        use = np.ones(len(mag), dtype=bool) if stage == "seed" else mag < 5.1
        rays = blind.dirs(POINTS, f, k) @ R
        dist, star = cKDTree(xyz[use]).query(rays)
        ok = dist*f < 9 if stage == "seed" else dist < (8/f+.00065)*1.9
        matches = {i:q.tolist() for i,q in zip(np.flatnonzero(use)[star[ok]], POINTS[ok])}
        if len(matches) != ok.sum():
            raise ValueError("Duplicate matches")
        idx = np.flatnonzero(use & (xyz @ R[2] > .65))
        xy = seed_pixels(xyz[idx], R, f, k)
        return serialize(stage, f, hip, mag, idx, xy, matches, pair)

    out = []
    # Select actual, increasingly convincing false alignments, before the first winner.
    for count in (5,6,7,8,score):
        row = next(r for r in batches if r[0] == count)
        _, f, R, pair = row
        frame = d3_frame("hit" if count == score else "miss", f, R, 0., pair)
        if frame["count"] != count:
            raise ValueError("Inconsistent blind support")
        out.append(frame)
    out.append(d3_frame("seed", rough["f"], np.array(rough["R"]), rough["k"], []))
    R = Rotation.from_rotvec(plate.p[:3]).as_matrix()
    cat = plate.cat
    idx = np.flatnonzero((cat.mag <= 7.5) & (cat.u @ R[2] > .93))
    xy = project(bend(cat.u[idx], plate.z), plate.p)
    matches = {i:q.tolist() for i,q in zip(plate.j, plate.xy)}
    out.append(serialize("fit",plate.p[3],cat.hip,cat.mag,idx,xy,matches))
    return out


def geo(body, tt):
    """Astrometric, geocentric unit vectors on ICRS axes, as in solve.scan."""
    return unit(EARTH.at(TS.tt_jd(tt)).observe(EPH[body]).position.au.T)


def stamp(tt):
    return TS.tt_jd(tt).utc_strftime("%Y-%m-%d %H:%M")


def scan_windows():
    moon_ray, lamp_ray = seed_direction(7, [moon, LAMP])
    lo, hi = TS.utc(1900,1,1).tt, TS.utc(2027,1,1).tt
    times = np.arange(lo, hi, 1/12)
    sep = np.concatenate([angle(geo("moon",t), moon_ray)
                          for t in np.array_split(times, max(1,len(times)//20000))])
    use = (sep[1:-1]<sep[:-2]) & (sep[1:-1]<sep[2:]) & (sep[1:-1]<1.6)
    near = times[1:-1][use]
    coarse = np.column_stack([angle(geo(name,near),lamp_ray) for name in BODIES])
    # Calculate every planet's minimum for each qualifying lunar pass, even beyond 6 deg.
    grid = near[:,None] + np.arange(-4,4.01,.05)[None,:]/24
    all_moon = geo("moon",grid.ravel())
    miss = angle(all_moon,moon_ray).reshape(grid.shape)
    mask = (grid >= lo) & (grid < hi) & (miss < 1.15)
    fine = np.full((*grid.shape,len(BODIES)),np.inf)
    fine[mask] = np.column_stack([angle(geo(body,grid[mask]),lamp_ray) for body in BODIES])
    minima = fine.min(axis=1)
    windows = []
    for t, a, b, c in zip(near, sep[1:-1][use], coarse, minima):
        windows.append(dict(utc=stamp(t), moonDeg=round(float(a),7),
                            deg=b.round(7).tolist(), min=[round(float(e),7)
                            if np.isfinite(e) else None for e in c]))
    seed = SEEDS["7"]

    def pix(rays):
        return seed_pixels(rays, np.asarray(seed["R"]), seed["f"], seed["k"])[0]

    def pick(j, rank):
        valid = np.flatnonzero((coarse[:,j] < 6) & np.isfinite(minima[:,j]))
        w = valid[np.argsort(minima[valid,j])[rank]]
        k = fine[w,:,j].argmin()
        t = grid[w,k]
        xy = pix(geo(BODIES[j], t))
        return dict(planet=CHINESE[j], utc=stamp(t), deg=round(float(minima[w,j]),9),
                    moonDeg=round(float(miss[w,k]),7), xy=xy.round(4).tolist(),
                    moonXY=pix(all_moon[w*grid.shape[1]+k]).round(4).tolist(),
                    px=round(float(np.linalg.norm(xy-LAMP)),5))

    picks = [pick(j,r) for j,r in ((3,1),(2,0),(4,0),(0,0),(1,0),(3,0))]
    return windows, picks


def topocentric(plate):
    t = TS.utc(2026,4,23,*TIMES[7])
    jupiter = exact(plate, REFERENCE_SITE, t)["planets"]["Jupiter"]
    m = lunar(plate,REFERENCE_SITE,t)
    return dict(planet="木星", utc=t.utc_strftime("%Y-%m-%d %H:%M:%S"),
                deg=round(jupiter["error_deg"],9), xy=np.round(jupiter["pixel"],4).tolist(),
                moonXY=np.round(m["center"],4).tolist(), px=round(jupiter["error_px"],5))


def run():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--catalog", type=Path, default=blind.CACHE/"hyg.csv")
    parser.add_argument("--stars", type=Path, default=blind.CACHE/"stars.6.json")
    parser.add_argument("--out", type=Path, default=blind.CACHE/"solve-data.js")
    args = parser.parse_args()
    plate = Catalog(args.catalog).fit(7, REFERENCE_SITE[0])
    poses = frames(load_d3(args.stars),plate)
    print("Stage, matched, projected",[(r["stage"],r["count"],len(r["stars"])) for r in poses],
          flush=True)
    windows, picks = scan_windows()
    result = dict(size=(2*C).astype(int).tolist(), marks=POINTS.tolist(), light=LAMP, moon=moon,
                  frames=poses, planets=CHINESE, windows=windows, picks=picks, site=topocentric(plate))
    print("Windows",len(windows),"with permitted lunar sample",sum(r["min"][0] is not None
                                                                  for r in windows))
    print("Picks", [(r["utc"],r["deg"],r["xy"]) for r in picks])
    print("Site", result["site"]["utc"], result["site"]["xy"], result["site"]["px"])
    args.out.parent.mkdir(exist_ok=True,parents=True)
    js = json.dumps(result,ensure_ascii=False,separators=(",",":"),allow_nan=False)
    args.out.write_text("window.solveData="+js+";\n", encoding="utf-8")


if __name__ == "__main__":
    run()
