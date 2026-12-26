"""Optional independent check of the rough camera seeds from d3-celestial bright stars.
No starting RA, DEC, date, location, star identities or seed camera is used in the search.
"""
import argparse
import hashlib
import itertools
import json
from pathlib import Path
import urllib.request

import numpy as np
from scipy.optimize import least_squares
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation

from marks import marks

CACHE = Path(__file__).resolve().parents[1] / "scratch" / "lunar"
URL = "https://raw.githubusercontent.com/ofrohn/d3-celestial/master/data/stars.6.json"
DIGEST = "0297b8fa3adfbce1dc26566f61c4abcc1df4f29c6a28729ca06b56d1c6d25602"
CENTER = np.array([1834.5,1376])


def unit(v):
    return v/np.linalg.norm(v,axis=-1,keepdims=True)


def basis(a,b):
    a = unit(a)
    c = unit(np.cross(a,b))
    return np.stack([a,np.cross(c,a),c],axis=-2)


def dirs(points,f,k=0):
    xy = np.asarray(points)-CENTER
    r2 = np.sum((xy/CENTER[0])**2,axis=1,keepdims=True)
    return unit(np.column_stack((xy*(1+k*r2),np.full(len(points),f))))


def search(points,X,mag,low=2500,high=36000):
    """Find candidate rotations supported by two bright stars and additional points."""
    n = (mag<3.6).sum()
    tree = cKDTree(X[mag<5.1])
    a,b = np.where(np.triu(X[:n]@X[:n].T>-.78,1))
    a,b = np.r_[a,b],np.r_[b,a]
    ang = np.arccos(np.clip((X[a]*X[b]).sum(axis=1),-1,1))
    ids = np.argsort(ang)
    ang = ang[ids]
    bases = basis(X[a[ids]],X[b[ids]])
    best = None
    for i,j in itertools.combinations(range(4),2):
        for f in np.geomspace(high,low,1+int(np.log(high/low)*75)):
            err = 8/f+.00065
            d = dirs(points,f)
            t = np.arccos(d[i]@d[j])
            left,right = np.searchsorted(ang,[t-err,t+err])
            if left==right:
                continue
            R = basis(d[i],d[j]).T @ bases[left:right]
            dst,_ = tree.query(d[:10]@R,distance_upper_bound=err*1.8)
            selected = np.flatnonzero(np.sum(dst<err*1.8,axis=-1)>=4)
            if not len(selected):
                continue
            dist,_ = tree.query(d@R[selected],distance_upper_bound=err*1.9)
            count = np.sum(dist<err*1.9,axis=-1)
            m = count.argmax()
            if count[m]>=6 and (best is None or count[m]>best[0]):
                best = (int(count[m]),f,R[selected[m]])
                if count[m]>=max(10,len(points)*.50):
                    return best
    return best


def refine(points,X,f,R):
    tree = cKDTree(X)
    k = 0.
    for cutoff in (38,18,10,8):
        d,j = tree.query(dirs(points,f,k)@R)
        use = d*f<cutoff
        def loss(v):
            r = Rotation.from_rotvec(v[:3]).as_matrix()
            return ((dirs(points[use],v[3],v[4])@r-X[j[use]])*f).ravel()
        init = np.r_[Rotation.from_matrix(R).as_rotvec(),f,k]
        fit = least_squares(loss,init,loss="soft_l1",f_scale=max(2,cutoff/6),
                            bounds=([-5,-5,-5,f*.9,-.06],[5,5,5,f*1.1,.06]))
        f,k = fit.x[3:]
        R = Rotation.from_rotvec(fit.x[:3]).as_matrix()
    return dict(R=R.tolist(),f=float(f),k=float(k))


def run():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--stars",type=Path,default=CACHE / "stars.6.json")
    cli.add_argument("--download",action="store_true")
    cli.add_argument("--out",type=Path,default=CACHE / "blind-seeds.json")
    cli.add_argument("--images",nargs="+",type=int,choices=range(1,10),default=list(range(1,10)))
    args = cli.parse_args()
    if args.download and not args.stars.exists():
        with urllib.request.urlopen(URL,timeout=90) as response:
            data = response.read()
        if hashlib.sha256(data).hexdigest()!=DIGEST:
            raise ValueError("d3-celestial file has changed")
        args.stars.parent.mkdir(exist_ok=True,parents=True)
        with args.stars.open("xb") as dest:
            dest.write(data)
    if hashlib.sha256(args.stars.read_bytes()).hexdigest()!=DIGEST:
        raise ValueError("Unexpected d3-celestial version")
    stars = sorted(json.loads(args.stars.read_text(encoding="utf-8"))["features"],
                   key=lambda s:s["properties"]["mag"])
    mag = np.array([s["properties"]["mag"] for s in stars])
    ra,dec = np.array([s["geometry"]["coordinates"] for s in stars]).T
    a,d = np.radians([ra%360,dec])
    X = np.column_stack((np.cos(a)*np.cos(d),np.sin(a)*np.cos(d),np.sin(d)))
    result = {}
    for i in args.images:
        points = np.array(marks[i-1])
        ans = search(points,X,mag)
        if ans is None:
            print(i,"no candidate",flush=True)
            continue
        score,f,R = ans
        p = refine(points,X,f,R)
        rays = dirs(points,p["f"],p["k"])@np.array(p["R"])
        support = int((cKDTree(X).query(rays)[0]*p["f"]<9).sum())
        print(i,"initial support",score,"final support",support,"f",round(p["f"],3),flush=True)
        result[str(i)] = p
    args.out.parent.mkdir(parents=True,exist_ok=True)
    args.out.write_text(json.dumps(result,indent=2)+"\n",encoding="utf-8")


if __name__=="__main__":
    run()
