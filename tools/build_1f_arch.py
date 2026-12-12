"""BH13 1F 建築完成模型資料產生器
用法: python3 -I tools/build_1f_arch.py <BH13 全棟 IFC> <repo 根目錄>
輸出: data/bh13_1f_arch.js
 - 2FL 結構梁 / 2FL 降版 (IFC 實模, Int16 量化 b64, 與 bh13_ifc_mesh.js 同格式)
 - 2F 樓板外框 (2FL 梁格封閉 ∩ 3FL 樓板版型, 保留梯廳/電梯開口)
 - 中央曲線大廳屋頂外框 (A107 室內 GL+135 範圍扣除 2F 樓板, IFC 無此構件 → 示意)
 - A107 外牆/窗/帷幕/門 每段上緣高程 (取正上方 2FL 梁底 / 版底)
座標: x = X + 10.3110685, z = -Y - 2.9143074, y = Z (m)
"""
import sys, os, json, base64, numpy as np, ifcopenshell, ifcopenshell.geom
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from patch_ac6 import widen  # AC6／BC6 1F 柱 1200x1400 → 1400x1400 (S208)
from shapely.geometry import MultiPoint, Polygon, Point, LineString
from shapely.ops import unary_union

IFC_PATH, ROOT = sys.argv[1], sys.argv[2]
OX, OZ, SC = 10.3110685, -2.9143074, 0.002

f = ifcopenshell.open(IFC_PATH)
st = ifcopenshell.geom.settings(); st.set('use-world-coords', True)

def storey_of(e):
    for r in e.ContainedInStructure or []:
        return r.RelatingStructure.Name
    return None

def shape(e):
    sh = ifcopenshell.geom.create_shape(st, e)
    v = np.array(sh.geometry.verts).reshape(-1, 3)
    fa = np.array(sh.geometry.faces).reshape(-1, 3)
    w = np.column_stack([v[:, 0] + OX, v[:, 2], -v[:, 1] + OZ])  # x, y(up), z
    return w, fa

# 樓層高程依建築剖面 A301/A302 (2026-08-06)：1F +140、2F +600、3F +1020、4F +1360
# IFC (20260103) 2FL 為 +460 → 2FL 梁版整體上移 1.40 m
DZ2 = 1.40
def lift(ws, dz):
    w, fa = ws
    w = w.copy(); w[:, 1] += dz
    return w, fa

def footprint(w):
    return MultiPoint([(p[0], p[2]) for p in w]).convex_hull

beams, sunk, slab3, cols = [], [], [], []
for e in f.by_type('IfcBeam') + f.by_type('IfcSlab') + f.by_type('IfcColumn'):
    s = storey_of(e)
    if s not in ('2FL', '3FL', '1FL', 'GL'):
        continue
    if s == '2FL' and e.is_a('IfcBeam'):
        beams.append((e, *lift(shape(e), DZ2)))
    elif s == '2FL' and e.is_a('IfcSlab'):
        sunk.append((e, *lift(shape(e), DZ2)))
    elif s == '3FL' and e.is_a('IfcSlab'):
        slab3.append((e, *shape(e)))
    elif s in ('1FL', 'GL') and e.is_a('IfcColumn'):
        w, fa = shape(e)
        if w[:, 1].max() > 4.5:
            widen(w, (w[:, 1].min(), w[:, 1].max()))
            cols.append((e, w, fa))

def bucket(items):
    tris = np.concatenate([w[fa].reshape(-1, 3) for _, w, fa in items])
    q = np.round(tris / SC).astype(np.int16)
    top = 0.0
    for _, w, fa in items:
        t = w[fa]
        n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])
        top += 0.5 * np.abs(n[:, 1][n[:, 1] > 0]).sum() if (n[:, 1] > 0).any() else 0
    return {"elems": len(items), "tris": int(len(tris) // 3), "topArea": round(float(top), 2),
            "minY": round(float(tris[:, 1].min()), 3), "maxY": round(float(tris[:, 1].max()), 3),
            "ids": [int(e.id()) for e, _, _ in items],
            "b64": base64.b64encode(q.tobytes()).decode()}

# ---- 2F 樓板外框 ----
frame = unary_union([footprint(w) for _, w, _ in beams + sunk + cols])
closed = frame.buffer(5.5, join_style=2).buffer(-5.5, join_style=2)
u3 = unary_union([footprint(w) for _, w, _ in slab3 + beams + sunk + cols]).buffer(0.4, join_style=2).buffer(-0.4, join_style=2)
# 只扣 3FL 樓板「封閉內孔」(梯廳/電梯/管道間開口), 外緣凹口不扣
shafts = [Polygon(i) for g in getattr(u3, 'geoms', [u3]) for i in g.interiors if Polygon(i).area > 2.0]
slab2 = closed.difference(unary_union(shafts)) if shafts else closed
slab2 = slab2.difference(unary_union([footprint(w) for _, w, _ in sunk]).buffer(-0.01))
slab2 = unary_union([g for g in getattr(slab2, 'geoms', [slab2]) if g.geom_type == 'Polygon' and g.area > 2]).buffer(0)

def poly_out(g):
    out = []
    for p in getattr(g, 'geoms', [g]):
        p = p.simplify(0.02)
        out.append({"o": [[round(x, 3), round(z, 3)] for x, z in list(p.exterior.coords)[:-1]],
                    "h": [[[round(x, 3), round(z, 3)] for x, z in list(i.coords)[:-1]] for i in p.interiors if Polygon(i).area > 1.0]})
    return out

# ---- 中央曲線大廳屋頂 (示意) ----
s = open(f'{ROOT}/data/bh13_3d_data.js', encoding='utf-8').read()
D = json.loads(s[s.find('{'):s.rfind('}') + 1])
indoor = []
for sg in D['slabs']:
    if sg['Status'] == 'INDOOR' and sg['Sid'] == 'GL+135':
        for pl in sg['Polys']:
            p = Polygon(pl['o'], [h for h in (pl.get('h') or [])]).buffer(0)
            indoor.append(p)
lobby = unary_union(indoor).difference(slab2.buffer(0.05)).intersection(Polygon([(-12.5, 5), (14.5, 5), (14.5, 19), (-12.5, 19)]))
lobby = unary_union([g for g in getattr(lobby, 'geoms', [lobby]) if g.geom_type == 'Polygon' and g.area > 5])

# ---- A107 各段上緣 ----
sa = open(f'{ROOT}/data/bh13_a107_arch.js', encoding='utf-8').read()
A = json.loads(sa[sa.find('{'):sa.rfind('}') + 1])
beam_fp = [(footprint(w).buffer(0.03), float(w[:, 1].min())) for _, w, _ in beams]
sunk_fp = [(footprint(w).buffer(0.03), float(w[:, 1].min())) for _, w, _ in sunk]
SLAB_BOT, SLAB_TOP = 5.85, 6.00
LOBBY_BOT = 5.85
slab_prep = slab2.buffer(0.15)

def soffit(x, z):
    p = Point(x, z)
    c = [b for g, b in beam_fp + sunk_fp if g.contains(p)]
    if c:
        return round(min(c), 2), 'beam'
    if slab_prep.contains(p):
        return SLAB_BOT, 'slab'
    if lobby.buffer(0.3).contains(p):
        return LOBBY_BOT, 'lobby'
    return None, 'open'

# ---- 補縫：A107 各圖層端點未相接處 (門線內退、窗端至柱/牆) 自動補 L 形 RC 牆 ----
segs = [(k, i, sg) for k in ('walls', 'windows', 'curtains', 'doors') for i, sg in enumerate(A[k])
        if np.hypot(sg[2] - sg[0], sg[3] - sg[1]) >= 0.05]
ends = []
for si, (k, i, sg) in enumerate(segs):
    p0, p1 = np.array(sg[0:2]), np.array(sg[2:4])
    L = np.linalg.norm(p1 - p0)
    ends.append((si, p0, (p0 - p1) / L, L, np.array(sg[4:6])))
    ends.append((si, p1, (p1 - p0) / L, L, np.array(sg[4:6])))
GAP_MIN, GAP_MAX = 0.02, 1.25
def nearest(ei):
    si, p, *_ = ends[ei]
    best = None
    for ej, (sj, q, *_r) in enumerate(ends):
        if sj == si: continue
        d = np.linalg.norm(p - q)
        if best is None or d < best[0]: best = (d, ej)
    return best
fills, done = [], set()
for ei in range(len(ends)):
    d, ej = nearest(ei)
    if not (GAP_MIN < d <= GAP_MAX): continue
    key = tuple(sorted((ei, ej)))
    if key in done: continue
    done.add(key)
    a, b = ends[ei], ends[ej]
    if b[3] > a[3]: a, b = b, a          # 以較長段方向延伸
    pa, ua, pb = a[1], a[2], b[1]
    t = float(np.dot(pb - pa, ua))
    c = pa + ua * max(t, 0.0)
    for q0, q1 in ((pa, c), (c, pb)):
        v = q1 - q0; Lq = np.linalg.norm(v)
        if Lq < 0.03: continue
        n = np.array([-v[1], v[0]]) / Lq
        if np.dot(n, a[4]) < 0: n = -n
        fills.append([round(float(q0[0]), 3), round(float(q0[1]), 3), round(float(q1[0]), 3), round(float(q1[1]), 3),
                      round(float(n[0]), 3), round(float(n[1]), 3)])
A['fills'] = fills

spans = {}
for kind in ('walls', 'windows', 'curtains', 'doors', 'fills'):
    out = []
    for idx, sgm in enumerate(A[kind]):
        x1, z1, x2, z2, nx, nz = sgm
        L = float(np.hypot(x2 - x1, z2 - z1))
        if L < 0.05:
            continue
        n = max(2, int(np.ceil(L / 0.2)) + 1)
        ts = np.linspace(0, 1, n)
        # 取線兩側 ±0.12 m 中較低者 (牆/窗可能落於梁邊)
        vals = []
        for t in ts:
            px, pz = x1 + (x2 - x1) * t, z1 + (z2 - z1) * t
            cand = [soffit(px + nx * o, pz + nz * o) for o in (0.0, 0.12, -0.12)]
            hs = [h for h, _ in cand if h is not None]
            vals.append(min(hs) if hs else None)
        if kind == 'doors':
            hs = [v for v in vals if v is not None]
            out.append([x1, z1, x2, z2, nx, nz, min(hs) if hs else None, idx])
            continue
        # 合併相同上緣的連續子段
        start = 0
        for i in range(1, n + 1):
            if i == n or vals[i] != vals[start]:
                t0 = ts[start] if start == 0 else (ts[start - 1] + ts[start]) / 2
                t1 = ts[-1] if i == n else (ts[i - 1] + ts[i]) / 2
                if (t1 - t0) * L > 0.03:
                    out.append([round(x1 + (x2 - x1) * t0, 3), round(z1 + (z2 - z1) * t0, 3),
                                round(x1 + (x2 - x1) * t1, 3), round(z1 + (z2 - z1) * t1, 3), nx, nz, vals[start], idx])
                start = i
    spans[kind] = out

# ---- 1F 柱頭延伸：IFC 1F 柱頂 +460 → 建築 2F +600 ----
ext = []
for e, w, fa in cols:
    top = w[:, 1].max()
    hull = MultiPoint([(p[0], p[2]) for p in w[w[:, 1] > top - 0.02]]).convex_hull
    if hull.geom_type != 'Polygon':
        continue
    ring = list(hull.exterior.coords)[:-1]
    y0, y1 = top, SLAB_TOP
    T = []
    for i in range(len(ring)):
        (x1, z1), (x2, z2) = ring[i], ring[(i + 1) % len(ring)]
        T += [[(x1, y0, z1), (x2, y0, z2), (x2, y1, z2)], [(x1, y0, z1), (x2, y1, z2), (x1, y1, z1)]]
    for i in range(1, len(ring) - 1):
        T.append([(ring[0][0], y1, ring[0][1]), (ring[i][0], y1, ring[i][1]), (ring[i + 1][0], y1, ring[i + 1][1])])
    ext.append(np.array(T))
ext = np.concatenate(ext)
colext = {"elems": len(cols), "tris": len(ext), "minY": round(float(ext[:, :, 1].min()), 3), "maxY": round(float(ext[:, :, 1].max()), 3),
          "topArea": 0, "b64": base64.b64encode(np.round(ext.reshape(-1, 3) / SC).astype(np.int16).tobytes()).decode()}

res = {
    "meta": {"source": "BH13_軀體_20260103.ifc (全棟版 2026-12-10)", "scale": SC,
             "slab2Top": SLAB_TOP, "slab2Bot": SLAB_BOT, "lobbyTop": 6.00, "lobbyBot": LOBBY_BOT},
    "buckets": {"f2_beams": bucket(beams), "f2_slabs_sunk": bucket(sunk), "f1_cols_ext": colext},
    "slab2": {"area": round(slab2.area, 2), "shafts": len(shafts), "polys": poly_out(slab2)},
    "lobbyRoof": {"area": round(lobby.area, 2), "polys": poly_out(lobby)},
    "spans": spans,
}
with open(f'{ROOT}/data/bh13_1f_arch.js', 'w', encoding='utf-8') as fo:
    fo.write('// Auto-generated by tools/build_1f_arch.py — 1F 建築完成 (2FL 梁版 IFC 實模 + A107 門窗全高)\n')
    fo.write('window.BH13_1F_ARCH = ' + json.dumps(res, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('beams', len(beams), 'sunk', len(sunk), 'slab3', len(slab3), 'cols', len(cols))
print('slab2 area', round(slab2.area, 1), 'lobby area', round(lobby.area, 1))
for k, v in spans.items():
    c = {}
    for sp in v:
        key = 'open' if sp[6] is None else ('beam' if sp[6] < SLAB_BOT - 0.05 else 'slab')
        c[key] = c.get(key, 0) + np.hypot(sp[2] - sp[0], sp[3] - sp[1])
    print(k, len(v), {a: round(b, 1) for a, b in c.items()})
