"""BH13 2F～3F 模型資料產生器（RC 結構體 IFC 實模 ＋ G0758 GLB 門窗外飾）
用法: python3 -I tools/build_2f3f.py <BH13 全棟 IFC> <bh13.glb> <repo 根目錄>
輸出: data/bh13_2f3f.js
 IFC (BH13_軀體_20260103.ifc, 依樓層歸屬):
   2F：2FL 柱 (+460→+800)；2F 天花 = 3FL 梁＋3FL 樓板 (IFC 2F 無牆)
   3F：3FL 柱、3FL RC 牆 (+800→+1140)、3FL 結構構架；3F 天花 = 4FL 梁＋4FL 樓板
 GLB (bh13-3d-G0758): A|3、B|3 → 2F；A|4、B|4 → 3F
   GLB 樓高 1F 6.0 / 2F 4.2 / 3F 3.4 m，IFC 為 1F 4.2 / 2F 3.4 / 3F 3.4 m (設計版次不同)
   → 各層以 GLB 層底對齊 IFC 樓層 (2F +460、3F +800)，構件保持原尺寸，於上層版底截切。
座標: x = X + 10.3110685, z = -Y - 2.9143074, y = Z (m)；GLB 平面對位同 build_1f_glb.py
"""
import sys, json, struct, base64, numpy as np, DracoPy, ifcopenshell, ifcopenshell.geom

IFC_PATH, GLB, ROOT = sys.argv[1], sys.argv[2], sys.argv[3]
OX, OZ, SC = 10.3110685, -2.9143074, 0.002
ANG, TX, TZ = 59.83497878, 0.70913776, -4.56234238

# ---------------- IFC ----------------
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
    return np.column_stack([v[:, 0] + OX, v[:, 2], -v[:, 1] + OZ]), fa

SEL = {  # bucket: (storey, ifc class)
    'f2_cols':   ('2FL', 'IfcColumn'),
    'f3_beams':  ('3FL', 'IfcBeam'),
    'f3_slabs':  ('3FL', 'IfcSlab'),
    'f3_cols':   ('3FL', 'IfcColumn'),
    'f3_walls':  ('3FL', 'IfcWall'),
    'f3_frames': ('3FL', 'IfcBuildingElementProxy'),
    'f4_beams':  ('4FL', 'IfcBeam'),
    'f4_slabs':  ('4FL', 'IfcSlab'),
}
# 排除：BIMify_Col_Arch 800x650 (2FL, 汽車道頂蓋西北角)：S207/S208/S209 與 A108 均無此柱 → 轉檔殘留
SKIP = {'03hhhin1z6v94QRSVo99fZ'}
items = {k: [] for k in SEL}
for e in f.by_type('IfcElement'):
    if e.GlobalId in SKIP:
        continue
    s = storey_of(e)
    for k, (sn, cls) in SEL.items():
        if s == sn and e.is_a(cls):
            try:
                items[k].append((e, *shape(e)))
            except Exception:
                pass

def bucket(its):
    tris = np.concatenate([w[fa].reshape(-1, 3) for _, w, fa in its])
    q = np.round(tris / SC).astype(np.int16)
    top = 0.0
    for _, w, fa in its:
        t = w[fa]; n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])
        top += 0.5 * n[:, 1][n[:, 1] > 0].sum()
    return {"elems": len(its), "tris": int(len(tris) // 3), "topArea": round(float(top), 2),
            "minY": round(float(tris[:, 1].min()), 3), "maxY": round(float(tris[:, 1].max()), 3),
            "b64": base64.b64encode(q.tobytes()).decode()}

# ---- 樓層高程改依建築剖面 A301/A302 (2026-08-06)：2F +600、3F +1020、4F +1360 ----
#   IFC：2FL +460、3FL +800、4FL +1140 (1F 420／2F 340)；建築：1F 460／2F 420
#   2F 柱：+460~+800 線性拉伸為 +600~+1020；3FL、4FL 梁版牆柱整體上移 2.20 m
def remap(its, fn):
    out = []
    for e, w, fa in its:
        w = w.copy(); w[:, 1] = fn(w[:, 1]); out.append((e, w, fa))
    return out
items['f2_cols'] = remap(items['f2_cols'], lambda y: 6.00 + (y - 4.60) * (4.20 / 3.40))
for k in ('f3_beams', 'f3_slabs', 'f3_cols', 'f3_walls', 'f3_frames', 'f4_beams', 'f4_slabs'):
    items[k] = remap(items[k], lambda y: y + 2.20)
ifc_out = {k: bucket(v) for k, v in items.items() if v}
# 牆長（中心線 ≈ 平面周長/2）
from shapely.geometry import MultiPoint
wall_len = sum(MultiPoint([(p[0], p[2]) for p in w]).convex_hull.length / 2 for _, w, _ in items['f3_walls'])
ifc_out['f3_walls']['len'] = round(wall_len, 1)

# ---------------- GLB ----------------
import io
def load_glb(path):
    b = open(path, 'rb').read()
    L = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + L])
    o = 20 + L; L2 = struct.unpack('<I', b[o:o + 4])[0]
    return j, b[o + 8:o + 8 + L2]
def decode_prim(j, BIN, p):
    bv = j['bufferViews'][p['extensions']['KHR_draco_mesh_compression']['bufferView']]
    dm = DracoPy.decode(BIN[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']])
    return np.array(dm.points, dtype=float).reshape(-1, 3), np.array(dm.faces).reshape(-1, 3)
def clip_tris(T, ymax):
    """三角形 (n,3,3) 以 y<=ymax 截切"""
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
    return np.concatenate(out)
def decimate(T, cell):
    q = np.round(T.reshape(-1, 3) / cell).astype(np.int64)
    _, inv = np.unique(q, axis=0, return_inverse=True)
    inv = inv.reshape(-1)
    P = np.zeros((inv.max() + 1, 3)); n = np.zeros(inv.max() + 1)
    np.add.at(P, inv, T.reshape(-1, 3)); np.add.at(n, inv, 1); P /= n[:, None]
    I = inv.reshape(-1, 3)
    ok = (I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2])
    I = np.unique(np.sort(I[ok], 1), axis=0)
    return P[I]
def mat_color(j, BIN, mi):
    m = j['materials'][mi]; p = m.get('pbrMetallicRoughness', {})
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
GROUPS = {
    'glass':  (['WINDOW玻璃'], '玻璃'),
    'frame':  (['BR 309玫瑰金'], '玫瑰金鋁框／飾板'),
    'dark':   (['深灰窗框', '深灰格柵', '深色鏡面金屬'], '深灰窗框／格柵'),
    'alu':    (['霧銀鋁板'], '霧銀鋁板'),
    'rail':   (['欄杆金屬'], '陽台／露台欄杆'),
    'stone':  (['暮冬石材', '暖灰石材', '暖粉石材'], '外牆石材'),
    'brick':  (['豎磚', '橫磚'], '外牆磚'),
    'paint':  (['米白牆面'], '米白塗裝牆'),
    'part':   (['室內隔間牆'], '室內隔間牆'),
    'rcwall': (['RC結構牆'], 'RC 牆（GLB）'),
    'door':   (['木紋房門'], '木紋房門'),
    'stair':  (['樓梯踏階'], '樓梯'),
}
MAT2G = {m: g for g, (ms, _) in GROUPS.items() for m in ms}
FLOORS = {
    'f2': {'nodes': ['A|3|預設值', 'B|3|預設值'], 'gbase': 6.05, 'ifl': 6.00,
           'cut': round(float(np.percentile(np.concatenate([w[:, 1] for _, w, _ in items['f3_slabs']]), 1)), 2),
           'skip': set()},
    'f3': {'nodes': ['A|4|預設值', 'B|4|預設值'], 'gbase': 10.25, 'ifl': 10.20,
           'cut': round(float(np.percentile(np.concatenate([w[:, 1] for _, w, _ in items['f4_slabs']]), 1)), 2),
           'skip': {'rcwall'}},   # 3F 已有 IFC RC 牆 369 道，GLB RC 牆不重複
}
j, BIN = load_glb(GLB)
mats = j['materials']
th = np.radians(ANG); cA, sA = np.cos(th), np.sin(th)
glb_out = {}
for fk, F in FLOORS.items():
    bk = {g: [] for g in GROUPS}; cols = {g: [] for g in GROUPS}
    for node in j['nodes']:
        if node.get('name') not in F['nodes']:
            continue
        for p in j['meshes'][node['mesh']]['primitives']:
            g = MAT2G.get(mats[p['material']]['name'])
            if not g or g in F['skip']:
                continue
            v, fa = decode_prim(j, BIN, p)
            w = np.c_[cA * v[:, 0] - sA * v[:, 2] + TX, v[:, 1] - F['gbase'] + F['ifl'], sA * v[:, 0] + cA * v[:, 2] + TZ]
            T = clip_tris(w[fa], F['cut'])
            if g == 'rail':   # 欄杆面數過大 → 5 cm 頂點合併簡化（保留扶手與立柱外形）
                T = decimate(T, 0.05)
            if not len(T):
                continue
            bk[g].append(T.reshape(-1, 3)); cols[g].append((mat_color(j, BIN, p['material']), len(T)))
    out = {}
    for g, arrs in bk.items():
        if not arrs:
            continue
        t = np.concatenate(arrs)
        q = np.round(t / SC).astype(np.int16)
        ws = sum(n for _, n in cols[g])
        col = np.sum([np.array(c) * n for c, n in cols[g]], axis=0) / ws
        out[g] = {"label": GROUPS[g][1], "mats": GROUPS[g][0], "tris": int(len(t) // 3),
                  "color": '#%02x%02x%02x' % tuple(int(round(min(1, x) * 255)) for x in col),
                  "b64": base64.b64encode(q.tobytes()).decode()}
    glb_out[fk] = {"base": F['ifl'], "cut": F['cut'], "glbBase": F['gbase'], "buckets": out}

res = {"meta": {"source": "BH13_軀體_20260103.ifc ＋ bh13-3d-G0758/bh13.glb", "scale": SC,
                "levels": {"2F": 6.00, "3F": 10.20, "4F": 13.60}, "levelSrc": "A301/A302 建築剖面 (2026-08-06)"},
       "ifc": ifc_out, "glb": glb_out}
with open(f'{ROOT}/data/bh13_2f3f.js', 'w', encoding='utf-8') as fo:
    fo.write('// Auto-generated by tools/build_2f3f.py — 2F～3F RC 結構體 (IFC) ＋ 門窗外飾 (G0758 GLB)\n')
    fo.write('window.BH13_2F3F = ' + json.dumps(res, ensure_ascii=False, separators=(',', ':')) + ';\n')
print({k: (v['elems'], v['tris'], v['minY'], v['maxY']) for k, v in ifc_out.items()}, 'wall len', round(wall_len, 1))
for fk, F in glb_out.items():
    print(fk, 'cut', F['cut'], {g: v['tris'] for g, v in F['buckets'].items()})
