"""BH13 1F 細緻門窗／外飾 — 由 bh13-3d-G0758 之 bh13.glb 擷取 A|2、B|2、C|2 (= 1F) 構件
用法: python3 -I tools/build_1f_glb.py <bh13.glb> <repo 根目錄>
輸出: data/bh13_1f_glb.js（Int16 量化 b64 三角面，分材質群組）
對位: GLB 平面 (x, z) 旋轉 59.835° + 平移 (0.709, -4.562) → 本案世界座標 (以 A107 外牆線＋柱位最小平方對位)
垂直: GLB 樓層高程與建築剖面 A301/A302 (2026-08-06) 一致 (GLB 2F 6.05 ≈ 建築 2F +600)，構件沿用 GLB 絕對高程 −5 cm。
      兩棟 (A|2、B|2) 於 2F 版底 +585 截切 (上方為 IFC 梁版，已上移至建築 2F +600)；中央大廳 (C|2、C|3) 不截切。
需要: numpy, scipy, DracoPy, shapely, Pillow
"""
import sys, json, struct, base64, io, numpy as np, DracoPy
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from shapely.geometry import Polygon, Point
from shapely.prepared import prep

def decimate(T, cell):
    """頂點群聚簡化（欄杆面數過大用）"""
    if not len(T): return T
    q = np.round(T.reshape(-1, 3) / cell).astype(np.int64)
    _, inv = np.unique(q, axis=0, return_inverse=True); inv = inv.reshape(-1)
    P = np.zeros((inv.max() + 1, 3)); n = np.zeros(inv.max() + 1)
    np.add.at(P, inv, T.reshape(-1, 3)); np.add.at(n, inv, 1); P /= n[:, None]
    I = inv.reshape(-1, 3)
    ok = (I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2])
    return P[np.unique(np.sort(I[ok], 1), axis=0)]

def clip_tris(T, ymax):
    """三角形 (n,3,3) 以 y<=ymax 截切 (Sutherland-Hodgman)"""
    keep = T[:, :, 1].max(1) <= ymax
    out = [T[keep]]
    for t in T[~keep]:
        if t[:, 1].min() >= ymax: continue
        poly = []
        for i in range(3):
            a, b = t[i], t[(i + 1) % 3]
            ina, inb = a[1] <= ymax, b[1] <= ymax
            if ina: poly.append(a)
            if ina != inb:
                k = (ymax - a[1]) / (b[1] - a[1]); poly.append(a + (b - a) * k)
        for i in range(1, len(poly) - 1):
            out.append(np.array([[poly[0], poly[i], poly[i + 1]]]))
    return np.concatenate(out) if out else np.zeros((0, 3, 3))

GLB, ROOT = sys.argv[1], sys.argv[2]
ANG, TX, TZ = 59.83497878, 0.70913776, -4.56234238
G_FLOOR = 0.23
CUT = 5.85     # 2F 版底（建築 2F +600、版厚 15 cm）
DY = 0.05      # GLB 2F 6.05 → 建築 2F +600
SC = 0.002
NODES = ['A|2|預設值', 'B|2|預設值', 'C|2|預設值', 'C|3|預設值']
ABS_NODES = {'C|2|預設值', 'C|3|預設值'}
GROUPS = {   # bucket: (材質清單, 說明)
    'glass':  (['WINDOW玻璃'], '店面／大廳玻璃'),
    'frame':  (['BR 309玫瑰金'], '玫瑰金鋁框／店面飾框'),
    'dark':   (['深灰窗框', '深灰格柵'], '深灰窗框／格柵'),
    'stone':  (['暮冬石材', '暖灰石材', '暖粉石材'], '柱包石材／外牆石材'),
    'brick':  (['豎磚', '橫磚'], '外牆磚'),
    'paint':  (['米白牆面'], '米白塗裝牆／天花'),
    'rcwall': (['RC結構牆', '室內隔間牆'], '室內 RC 牆／隔間'),
    'door':   (['木紋房門'], '木紋門扇'),
    'stair':  (['樓梯踏階'], '樓梯'),
    'misc':   (['衛浴陶瓷', '車道出標誌', '車道進標誌', '機車標誌'], '衛浴／標誌'),
    'rail':   (['欄杆金屬'], '欄杆（5 cm 頂點合併簡化）'),
}
MAT2G = {m: g for g, (ms, _) in GROUPS.items() for m in ms}

b = open(GLB, 'rb').read()
L = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + L])
o = 20 + L; L2 = struct.unpack('<I', b[o:o + 4])[0]; BIN = b[o + 8:o + 8 + L2]
mats = j['materials']

def mat_color(mi):
    m = mats[mi]; p = m.get('pbrMetallicRoughness', {})
    c = p.get('baseColorFactor', [1, 1, 1, 1])[:3]
    if 'baseColorTexture' in p:
        try:
            from PIL import Image
            img = j['images'][j['textures'][p['baseColorTexture']['index']]['source']]
            bv = j['bufferViews'][img['bufferView']]
            im = Image.open(io.BytesIO(BIN[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']])).convert('RGB')
            a = np.asarray(im.resize((32, 32))).reshape(-1, 3).mean(0) / 255
            c = [c[k] * a[k] for k in range(3)]
        except Exception:
            pass
    return c

# ---- S207 樓板高程 ----
s = open(f'{ROOT}/data/bh13_3d_data.js', encoding='utf-8').read()
D = json.loads(s[s.find('{'):s.rfind('}') + 1])
a = open(f'{ROOT}/js/app.js', encoding='utf-8').read()
import re
EY = {m.group(1): float(m.group(2)) for m in re.finditer(r"'([^']+)':\s*\{ label:[^}]*?\by: (-?[\d.]+)", a)}
zones = {'INDOOR': [], 'WP_OUTDOOR': []}
for sg in D['slabs']:
    if sg['Status'] in zones and sg['Sid'] != 'RAMP':
        for pl in sg['Polys']:
            P = Polygon(pl['o'], [h for h in (pl.get('h') or [])]).buffer(0)
            zones[sg['Status']].append((prep(P), EY.get(sg['Sid'], 0.0)))
def floor_at(x, z, st):
    pt = Point(x, z)
    for P, y in zones[st]:
        if P.contains(pt): return y
    return None
def comp_floor(cx, cz):
    vals = [floor_at(cx + dx, cz + dz, 'INDOOR') for dx, dz in ((0, 0), (0.6, 0), (-0.6, 0), (0, 0.6), (0, -0.6))]
    vals = [v for v in vals if v is not None]
    if vals: return max(vals)
    v = floor_at(cx, cz, 'WP_OUTDOOR')
    return 0.0 if v is None else v

s2 = open(f'{ROOT}/data/bh13_1f_arch.js', encoding='utf-8').read()
AR = json.loads(s2[s2.find('{'):s2.rfind('}') + 1])
from shapely.ops import unary_union
SLAB2 = prep(unary_union([Polygon(p['o'], p['h']).buffer(0) for p in AR['slab2']['polys']]).buffer(0.6))
th = np.radians(ANG); cA, sA = np.cos(th), np.sin(th)
dropped = 0
buckets = {g: [] for g in GROUPS}
colors = {g: [] for g in GROUPS}
stat = {g: 0 for g in GROUPS}
for node in j['nodes']:
    if node['name'] not in NODES: continue
    for p in j['meshes'][node['mesh']]['primitives']:
        mn = mats[p['material']]['name']
        g = MAT2G.get(mn)
        if not g: continue
        bv = j['bufferViews'][p['extensions']['KHR_draco_mesh_compression']['bufferView']]
        dm = DracoPy.decode(BIN[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']])
        v = np.array(dm.points, dtype=float).reshape(-1, 3); f = np.array(dm.faces).reshape(-1, 3)
        w = np.c_[cA * v[:, 0] - sA * v[:, 2] + TX, v[:, 1], sA * v[:, 0] + cA * v[:, 2] + TZ]
        # 連通構件 → 各取底板高程
        n = len(w)
        A = coo_matrix((np.ones(len(f) * 2), (np.r_[f[:, 0], f[:, 1]], np.r_[f[:, 1], f[:, 2]])), shape=(n, n))
        nc, lab = connected_components(A, directed=False)
        y = w[:, 1].copy()
        incut = np.zeros(nc, bool)
        for c in (range(0) if node['name'] in ABS_NODES else range(nc)):
            m = lab == c
            cx, cz = w[m, 0].mean(), w[m, 2].mean()
            # 建築剖面 A301/A302：2F +600 = GLB 6.05 − 0.05 → 構件沿用 GLB 絕對高程 (−5 cm)，不再以 S207 樓板重設底高
            incut[c] = SLAB2.contains(Point(cx, cz))
        w[:, 1] = y - DY
        T = w[f]
        cut = incut[lab[f[:, 0]]]
        if cut.any(): T = np.concatenate([T[~cut], clip_tris(T[cut], CUT)])
        if g == 'rail': T = decimate(T, 0.05)
        buckets[g].append(T.reshape(-1, 3))
        colors[g].append((mat_color(p['material']), len(T)))
        stat[g] += len(f)

out = {"meta": {"source": "bh13-3d-G0758 / bh13.glb (A|2, B|2, C|2)", "scale": SC, "rot": ANG, "tx": TX, "tz": TZ,
                "cut": CUT}, "buckets": {}}
for g, arrs in buckets.items():
    if not arrs: continue
    t = np.concatenate(arrs)
    q = np.round(t / SC).astype(np.int16)
    wsum = sum(nf for _, nf in colors[g])
    col = np.sum([np.array(c) * nf for c, nf in colors[g]], axis=0) / wsum
    out['buckets'][g] = {"label": GROUPS[g][1], "mats": GROUPS[g][0], "tris": int(len(t) // 3),
                         "color": '#%02x%02x%02x' % tuple(int(round(min(1, x) * 255)) for x in col),
                         "b64": base64.b64encode(q.tobytes()).decode()}
with open(f'{ROOT}/data/bh13_1f_glb.js', 'w', encoding='utf-8') as fo:
    fo.write('// Auto-generated by tools/build_1f_glb.py — 1F 細緻門窗／外飾 (bh13-3d-G0758 GLB 對位)\n')
    fo.write('window.BH13_1F_GLB = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
print({g: (v['tris'], v['color']) for g, v in out['buckets'].items()})
