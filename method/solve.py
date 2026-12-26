"""Offline replay with optional, explicit HYG download. See README.md for assumptions."""
import argparse
import json
from pathlib import Path

import numpy as np
from scipy.optimize import root
from scipy.spatial.transform import Rotation
from skyfield.api import wgs84
from skyfield import almanac

from marks import marks, moon
from plate import (HERE, C, TS, EPH, EARTH, SEEDS, Catalog, unit, radec, angle, bend,
                   project, unproject, seed_direction)

PLANETS = {"Mercury":"mercury", "Venus":"venus", "Mars":"mars",
           "Jupiter":"jupiter barycenter", "Saturn":"saturn barycenter"}
TIMES = {1:(14,11,33), 7:(14,14,49), 8:(13,40,24)}
REFERENCE_SITE = (4.48178, 118.61119)
LAMP = marks[6][0]


def scan(start, end):
    """Coarse search using only the original camera approximation and pixel readings."""
    mo, pl = seed_direction(7, [moon, LAMP])
    def observe(name, tt):
        return unit(EARTH.at(TS.tt_jd(tt)).observe(EPH[name]).position.au.T)
    lo, hi = TS.utc(start,1,1).tt, TS.utc(end+1,1,1).tt
    times = np.arange(lo, hi, 1/12)
    sep = np.concatenate([angle(observe("moon",t), mo)
                          for t in np.array_split(times, max(1,len(times)//20000))])
    good = (sep[1:-1]<sep[:-2]) & (sep[1:-1]<sep[2:]) & (sep[1:-1]<1.6)
    near = times[1:-1][good]
    result = dict(years=[start,end], lunar_minima=len(near), initial_moon_deg=radec(mo).tolist(),
                  initial_light_deg=radec(pl).tolist(), planets={})
    stamp = lambda tt: TS.tt_jd(tt).utc_strftime("%Y-%m-%d %H:%M")
    for label, name in PLANETS.items():
        rows = []
        if len(near):
            for tt in near[angle(observe(name,near),pl)<6]:
                xs = tt + np.arange(-4,4.01,.05)/24
                xs = xs[(xs>=lo)&(xs<hi)]
                xs = xs[angle(observe("moon", xs), mo)<1.15]
                if not len(xs):
                    continue
                err = angle(observe(name,xs),pl)
                j = err.argmin()
                rows.append(dict(min_deg=float(err[j]), start=stamp(xs[0]), end=stamp(xs[-1]),
                                 grid_min=stamp(xs[j]), fraction_at_coarse_min=float(
                                     almanac.fraction_illuminated(EPH,"moon",TS.tt_jd(tt)))))
        rows.sort(key=lambda row:row["min_deg"])
        result["planets"][label] = dict(windows=len(rows), best_three=rows[:3])
    return result


def exact(plate, site, time):
    here,z,p,rms = plate.at(*site,time)
    ray = unproject(LAMP,p,z)
    out = dict(light_xy=LAMP, light_apparent_icrs_axes_deg=radec(ray).tolist(),
               star_fit_rms_axis_px=rms, planets={}, nearest_hip_stars={})
    for label, body in PLANETS.items():
        b = here.observe(EPH[body]).apparent()
        u = unit(b.position.au)
        alt,az,_ = b.altaz()
        entry = dict(error_deg=float(angle(ray,u)), alt_deg=alt.degrees, az_deg=az.degrees,
                     pixel=None, error_px=None)
        if alt.degrees>0 and u@Rotation.from_rotvec(p[:3]).as_matrix()[2]>.94:
            xy = project(bend(u[None,:],z),p)[0]
            if np.all((xy>=0)&(xy<2*C)):
                entry.update(pixel=xy.tolist(), error_px=float(np.linalg.norm(xy-LAMP)))
        out["planets"][label] = entry
    cat = plate.cat
    for label,mask in [("V<=3",cat.mag<=3),("V<=6",cat.mag<=6),("V<7.8",cat.mag<7.8)]:
        ids = np.flatnonzero(mask & (cat.u@ray>.90))
        u = cat.apparent(here,ids)
        d = angle(u,ray)
        k = d.argmin()
        j = ids[k]
        xy = project(bend(u[k:k+1],z),p)[0]
        out["nearest_hip_stars"][label] = dict(hip=int(cat.hip[j]), v=float(cat.mag[j]),
            error_deg=float(d[k]), pixel=xy.tolist(), error_px=float(np.linalg.norm(xy-LAMP)))
    return out


def lunar(plate,site,time,q=.94):
    here,z,p,rms = plate.at(*site,time,q)
    m = here.observe(EPH["moon"]).apparent()
    u = unit(m.position.au)
    semidiam = np.arcsin(1737.4/m.distance().km)
    w = unit(z-u*(z@u))
    a = np.linspace(0,2*np.pi,512)[:,None]
    ring = u*np.cos(semidiam)+(np.cos(a)*w+np.sin(a)*np.cross(w,u))*np.sin(semidiam)
    xy = project(bend(np.vstack((u,ring)),z,q),p)
    j = here.observe(EPH["jupiter barycenter"]).apparent()
    return dict(center=xy[0].tolist(), top=float(xy[1:,1].min()), bottom=float(xy[1:,1].max()),
                rms_axis_px=rms, fraction=float(m.fraction_illuminated(EPH["sun"])),
                alt_deg=m.altaz()[0].degrees, az_deg=m.altaz()[1].degrees,
                to_jupiter_deg=m.separation_from(j).degrees)


def solve_limb(plate,seconds=0,top=665,x=1519,q=.94):
    t = TS.utc(2026,4,23,14,14,49+seconds)
    def objective(site):
        v = lunar(plate,site,t,q)
        return [v["center"][0]-x, v["top"]-top]
    sol = root(objective,REFERENCE_SITE,options={"eps":.00001,"xtol":1.e-6})
    if np.linalg.norm(sol.fun)>.01:
        raise ValueError("Limb inversion failed")
    return dict(x=x, top=top, clock_shift_s=seconds, scale=q, site=sol.x.tolist())


def check(plate,site,time):
    _,z,p,rms = plate.at(*site,time)
    v = Rotation.from_rotvec(p[:3]).as_matrix() @ z
    xy = (C-p[7:9])/p[3]
    # Transport the optical frame along the shortest rotation to the center direction.
    vec = unit(np.r_[xy,1])
    axis = np.cross(vec,[0.,0.,1.])
    middle = Rotation.from_rotvec(unit(axis)*np.arccos(vec[2])).apply(v) if np.linalg.norm(axis) else v
    def roll(ray):
        return float(np.degrees(np.arctan2(ray[0],-ray[1])))
    return dict(rms_axis_px=rms, optical_roll_deg=roll(v), frame_roll_deg=roll(middle),
                elevation_deg=float(np.degrees(np.arcsin(v[2]))),
                lst_hours=(time.gast+site[1]/15)%24)


def zones():
    # Approximate parallax bound only. Ignore refraction and the observer's height here.
    ray = seed_direction(7,[[1519,700]])[0]
    result = []
    for zone in (7,8,9,10,11,12):
        t = TS.utc(2026,4,23,22-zone,14,49)
        m = EARTH.at(t).observe(EPH["moon"]).position.km
        perpendicular = m - ray*(ray@m)
        distance = np.linalg.norm(perpendicular)
        row = dict(zone=zone, ray_miss_km=float(distance))
        if distance < 6371:
            v = perpendicular + ray*np.sqrt(6371**2-distance**2)
            a,d = radec(t.M@v)
            lon = (a-t.gast*15+180)%360-180
            observer = (EARTH+wgs84.latlon(d,lon)).at(t)
            row.update(geocentric_lat_deg=float(d), lon_deg=float(lon),
                       sun_alt_deg=observer.observe(EPH["sun"]).apparent().altaz()[0].degrees)
        result.append(row)
    return result


def write_json(path,data):
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(json.dumps(data,ensure_ascii=False,indent=2,allow_nan=False)+"\n",encoding="utf-8")


def run():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--catalog",type=Path,default=HERE.parent/"scratch"/"lunar"/"hyg.csv")
    cli.add_argument("--download",action="store_true",help="Download HYG 4.1 only if absent")
    cli.add_argument("--start",type=int,default=1900)
    cli.add_argument("--end",type=int,default=2026,help="Inclusive year, through 2050")
    cli.add_argument("--out",type=Path,default=HERE.parent/"scratch"/"lunar"/"replay.json")
    cli.add_argument("--seeds",type=Path,help="Optional complete result from blind.py")
    cli.add_argument("--summary",type=Path,help="Write a compact second output omitting per-star rows")
    args = cli.parse_args()
    if not 1900 <= args.start <= args.end <= 2050:
        cli.error("Choose 1900 <= start <= end <= 2050")
    if not args.catalog.exists() and not args.download:
        cli.error("Supply --catalog with HYG v4.1, or --download to fetch it")
    if args.seeds:
        seeds = json.loads(args.seeds.read_text(encoding="utf-8"))
        if seeds.keys() != SEEDS.keys():
            cli.error("Provide all nine camera seeds")
        SEEDS.update(seeds)
    cat = Catalog(args.catalog,args.download)
    result = {"source":"HYG v4.1 (David Nash, CC BY-SA 4.0), DE421, manual pixel readings",
              "scan":scan(args.start,args.end)}
    for name,rows in result["scan"]["planets"].items():
        result_row = rows["best_three"]
        print(name, result_row[0] if result_row else "no match in passband")
    plates = {i:cat.fit(i,REFERENCE_SITE[0]) for i in range(1,10)}
    result["plates"] = {i:a.summary() for i,a in plates.items()}
    for i,p in result["plates"].items():
        print(i, p["count"], "stars, radial RMS",round(p["rms_radial_px"],3))
    times = {i:TS.utc(2026,4,23,*hms) for i,hms in TIMES.items()}
    result["utc"] = {i:t.utc_iso() for i,t in times.items()}
    result["reference_site"] = REFERENCE_SITE
    result["zone_test"] = zones()
    result["fixed"] = exact(plates[7],REFERENCE_SITE,times[7])
    result["cross_checks"] = {}
    for name,site in [("Semporna",REFERENCE_SITE),("Tawau",(4.25,117.89)),
                      ("Sandakan",(5.84,118.1)),("Kota Kinabalu",(5.98,116.07))]:
        result["cross_checks"][name] = dict(site=site, lunar=lunar(plates[7],site,times[7]),
            fields={i:check(plates[i],site,t) for i,t in times.items()})
    trials = [{},{"seconds":-60},{"seconds":60},{"top":663},{"top":667},
              {"x":1517},{"x":1521},{"q":.87},{"q":1.0}]
    result["limb_tests"] = [solve_limb(plates[7],**case) for case in trials]
    write_json(args.out,result)
    if args.summary:
        for row in result["plates"].values():
            for key in ("camera","approx_zenith","hip","pixels","errors_px"):
                del row[key]
        write_json(args.summary,result)
    print("Output",args.out)


if __name__ == "__main__":
    run()
