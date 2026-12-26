"""2026 年 4 月 23 日观星方位复核。只读本地 HYG v4.1 CSV 与 DE421。
HYG 来自 https://github.com/astronexus/HYG-Database
DE421 来自 https://ssd.jpl.nasa.gov/ftp/eph/planets/bsp/de421.bsp
无网络操作。命令行参数及假设见 records/field-check.md。
"""
from argparse import ArgumentParser
import csv
from datetime import datetime, timedelta, timezone
from functools import lru_cache
import math

import numpy as np
from skyfield.api import load_file, load, wgs84, Star

# 公开代表点，仅模拟马布岛一带的天空。
LATITUDE, LONGITUDE = 4.2463, 118.6307
LOCAL = timezone(timedelta(hours=8))
HIPS = {
    '十字架一': 61084, '十字架二': 60718, '十字架三': 62434,
    '十字架四': 59747, 'Ginan': 60260, '南门二': 71683, '马腹一': 68702,
    '天狼星': 32349, '老人星': 30438, '北河二': 36850, '北河三': 37826,
    '轸宿一': 59803, '轸宿二': 59316, '轸宿三': 60965, '轸宿四': 61359,
    '角宿一': 65474, '大角星': 69673, '天枢': 54061, '天璇': 53910,
    '北极星': 11767, '轩辕十四': 49669, '五帝座一': 57632,
}
CROSS = ('十字架一', '十字架二', '十字架三', '十字架四')
CROW = ('轸宿一', '轸宿二', '轸宿三', '轸宿四')

def unit(v):
    return v / np.linalg.norm(v, axis=-1, keepdims=True)

def angle(a, b):
    return math.degrees(math.acos(np.clip(np.dot(a, b), -1., 1.)))

def az_alt(v):
    e, n, up = unit(v)
    return math.degrees(math.atan2(e, n)) % 360, math.degrees(math.asin(up))

def line(a, b):
    """从 a 看 b 的切平面方向。以当地竖直向上为零，面向星空向右为正。"""
    right = unit(np.cross(a, [0., 0., 1.]))
    up = np.cross(right, a)
    return math.degrees(math.atan2(b @ right, b @ up))

def local(clock):
    return datetime.fromisoformat('2026-04-23T' + clock).replace(tzinfo=LOCAL)

def load_stars(csv_path, needed):
    stars = {}
    with open(csv_path, encoding='utf-8-sig', newline='') as f:
        for row in csv.DictReader(f):
            hip = int(row['hip'] or 0)
            if hip not in needed:
                continue
            d = float(row['dist'])
            stars[hip] = Star(
                ra_hours=float(row['ra']), dec_degrees=float(row['dec']),
                ra_mas_per_year=float(row['pmra'] or 0),
                dec_mas_per_year=float(row['pmdec'] or 0),
                parallax_mas=1000. / d if 0 < d < 100000 else 0.,
                radial_km_per_s=float(row['rv'] or 0))
    if needed - stars.keys():
        raise ValueError(f'星表缺少 HIP {sorted(needed - stars.keys())}')
    return stars

class Sky:
    def __init__(self, catalog, ephemeris, extra=()):
        self.ts = load.timescale(builtin=True)
        self.eph = load_file(ephemeris)
        self.origin = self.eph['earth'] + wgs84.latlon(LATITUDE, LONGITUDE)
        self.stars = load_stars(catalog, set(HIPS.values()) | set(extra))

    @lru_cache(maxsize=128)
    def at(self, t):
        return self.origin.at(self.ts.from_datetime(t))

    def apparent(self, name, t):
        target = (self.eph['jupiter barycenter'] if name == '木星'
                  else self.stars[HIPS.get(name, name)])
        return self.at(t).observe(target).apparent()

    def v(self, name, t):
        if name in ('乌鸦中心', '南十字中心'):
            group = CROW if name == '乌鸦中心' else CROSS
            return unit(np.sum([self.v(x, t) for x in group], axis=0))
        # Skyfield altaz() 默认无大气折射。按东、北、天顶组织当地向量。
        alt, az, _ = self.apparent(name, t).altaz()
        h, a = alt.radians, az.radians
        return np.array([math.cos(h)*math.sin(a), math.cos(h)*math.cos(a), math.sin(h)])

    def setting(self, name):
        a, b = local('20:00:00'), local('23:59:59')
        assert self.v(name, a)[2] > 0 and self.v(name, b)[2] < 0
        for _ in range(19):
            mid = a + (b - a) / 2
            if self.v(name, mid)[2] > 0:
                a = mid
            else:
                b = mid
        return a + (b - a) / 2

def run(sky):
    def show(clock, *names):
        print(clock, '方位 / 高度（度）')
        vectors = {n:sky.v(n, local(clock)) for n in names}
        for name, vec in vectors.items():
            az, alt = az_alt(vec)
            print(f'  {name}  {az:7.2f} / {alt:6.2f}')
        return vectors

    def pair(rows, one, two):
        a, b = rows[one], rows[two]
        print(f'{one} → {two} 角距 {angle(a,b):.2f}°，相对上方的方向 {line(a,b):+.2f}°')

    clock = '21:12:17'
    s = show(clock, *CROSS[:2])
    pair(s, *CROSS[:2])
    for n in CROSS[:2]:
        _, dec, _ = sky.apparent(n, local(clock)).radec(epoch='date')
        print(n, '上中天高度约 %.2f°' % (90-abs(dec.degrees-LATITUDE)))
    s = show('21:34:22', '南门二', '马腹一', *CROSS, 'Ginan', '南十字中心')
    pair(s, '南门二', '马腹一')
    for n in ('南门二', '马腹一'):
        for m in ('南十字中心', *CROSS, 'Ginan'):
            pair(s, n, m)
    pair(s, *CROSS[:2])
    pair(s, *CROSS[2:])
    for n in CROSS:
        pair(s, n, 'Ginan')
    show('21:46:54', '木星', '天狼星', '北河二', '北河三')
    s = show('21:51:02', '天狼星', '老人星', '木星')
    h, a = math.radians(12.), math.radians(262.)
    target = np.array([math.cos(h)*math.sin(a), math.cos(h)*math.cos(a), math.sin(h)])
    for n, v in s.items():
        print(n, '距口述方向 %.2f°' % angle(v, target))
    for n in ('天狼星', '老人星'):
        print(n, '几何高度降至 0°', sky.setting(n).strftime('%H:%M:%S'))
    s = show('22:02:53', *CROW, '乌鸦中心', '角宿一')
    pair(s, '乌鸦中心', '角宿一')
    s = show('22:06:01', '大角星', '角宿一')
    pair(s, '角宿一', '大角星')
    print('高度差 %.2f°' % (az_alt(s['角宿一'])[1]-az_alt(s['大角星'])[1]))
    s = show('22:12:37', '天璇', '天枢', '北极星')
    pair(s, '天璇', '天枢')
    pair(s, '天枢', '北极星')
    s = show('22:23:37', '轩辕十四', '五帝座一')
    pair(s, '轩辕十四', '五帝座一')
    for t in ('22:30:00', '22:45:00', '23:00:00'):
        show(t, '北极星')

# 预览图上人工记录的 (HIP, x, y)。左上为原点，横向右，纵向下。
W, H = 3669., 2752.
FITS = {
    '01': ('22:11:33', '北极星', 2600., [
        (54061,1319,1676), (53910,1258,1433), (58001,1595,1278),
        (59774,1730,1433), (62956,1973,1418), (65378,2171,1423),
        (67301,2423,1239), (72607,2142,2437), (75097,2300,2429),
        (72105,3575,427), (68756,2225,1917), (63125,2167,606.5),
        (71075,3053,920), (77055,2127,2701), (75458,2763.5,1995),
        (80331,2921,2385), (61317,1940,722), (50801,726,796),
        (50372,703.5,881), (55219,1200,261.5),
        (44127,124.5,1438.5), (44471,131.5,1374), (54539,1208,864),
        (46853,529,1444), (83895,2857.5,2739), (41704,422.5,2103.5),
        (74666,3664,936), (73555,3254,1167), (71053,3298.5,534),
        (46733,834,1941), (57399,1529.5,1003), (48319,844.5,1707),
        (53229,933,348), (56211,1505,2008), (61281,1760,2028.5),
        (79992,3626,1926), (70497,2629,1470), (69732,2709.5,1196),
    ]),
    '09': ('22:21:59', '五帝座一', 8150., [
        (49669,1065,1100), (49583,1723,1291), (50583,2253,977),
        (50335,2727,1208), (48455,2921,2059), (47908,2556,2214),
        (47508,562,1974), (46750,2356,2657), (51624,895,165),
        (46771,696,2337), (53417,3282,7), (49637,784,1051),
        (49029,445,1254), (48390,2682,2037), (50333,1377,878),
        (51585,1566,368), (51008,756,406), (49220,2413,1608),
    ]),
}

def image_check(sky, frame, radial=True):
    """星像到天空的姿态拟合。对画面外的目标只用角度判断，不外推镜头畸变。"""
    from scipy.optimize import brentq, least_squares
    from scipy.spatial.transform import Rotation
    clock, name, f0, points = FITS[frame]
    t = local(clock)
    v = np.array([sky.v(int(hip), t) for hip, x, y in points])
    xy = np.array([(x-W/2., y-H/2.) for hip, x, y in points])
    rays = unit(np.column_stack((xy/f0, np.ones(len(xy)))))
    r0, _ = Rotation.align_vectors(rays, v)

    def params(p):
        return Rotation.from_rotvec(p[:3]), p[3], p[4] if radial else 0.

    def residual(p):
        rot, f, k = params(p)
        cam = rot.apply(v)
        q = cam[:,:2] / cam[:,2:]
        return (q * f * (1 + k * (q*q).sum(1, keepdims=True)) - xy).ravel()

    p0 = [*r0.as_rotvec(), f0] + ([0.] if radial else [])
    fit = least_squares(residual, p0, loss='soft_l1', f_scale=2., x_scale='jac')
    if not fit.success:
        raise ArithmeticError(fit.message)
    rot, focal, k = params(fit.x)
    def polar(r):
        return math.degrees(brentq(
            lambda phi: focal*math.tan(phi)*(1.+k*math.tan(phi)**2)-r, 0., .9))

    width, height, diagonal = [2.*polar(s/2.) for s in (W,H,math.hypot(W,H))]
    axis = rot.inv().apply([0.,0.,1.])
    direction = sky.v(name, t)
    delta = angle(direction, axis)
    pixel_median = np.median(np.linalg.norm(fit.fun.reshape(-1,2), axis=1))
    cam = rot.apply(direction)
    print(f'{frame}  {clock}   径向项 {k:.4f}   {len(points)} 星  中位残差 {pixel_median:.2f} px')
    print(f'  视场宽、高、对角线 {width:.2f}° / {height:.2f}° / {diagonal:.2f}°')
    print(f'  {name}离中心 {delta:.2f}°，半对角线 {diagonal/2:.2f}°')
    print(f'  {name}相对画面中心的水平方向角和竖直方向角（右、下为正）',
          np.degrees(np.arctan2(cam[:2],cam[2])).round(2))
    if frame == '01':
        # 对接近下边界的方向，比较目标到画面横向中线所在平面的角与底边中点对应角。
        print(f'  {name}在画面横向中线所在平面下 {math.degrees(math.asin(cam[1])):.2f}°，'
              f'底边中点在该平面下 {height/2:.2f}°')
    return delta, width, height, diagonal

def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('hyg', help='HYG v4.1 未压缩的 CSV')
    parser.add_argument('de421', help='JPL DE421 .bsp')
    args = parser.parse_args()
    extra = [row[0] for _,_,_,points in FITS.values() for row in points]
    sky = Sky(args.hyg, args.de421, extra)
    run(sky)
    for n in FITS:
        image_check(sky, n)
        image_check(sky, n, radial=False)

if __name__ == '__main__':
    main()

