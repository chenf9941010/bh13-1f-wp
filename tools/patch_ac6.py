"""AC6／BC6 1F 柱斷面修正（依 S208 構件尺寸表 1400x1400、S601~ 柱配筋詳圖 2F 列 140x140）
IFC 1F 柱為舊版 1200x1400，往 2F 柱 (100x130) 外側加寬 200 mm，使 2F 柱面與 1F 柱面齊平。
用法: python3 -I tools/patch_ac6.py <repo 根目錄>   (可重複執行)
"""
import sys, re, base64, numpy as np
SC = 0.002
# (原外側面 x, 新外側面 x, 柱中心 x 範圍)
AC6 = [(-20.10, -20.30, (-20.4, -18.8)), (23.40, 23.60, (22.1, 23.7))]
Z_RNG = (4.2, 5.66)

def widen(P, y_rng):
    """P: (N,3) world coords; 回傳修改頂點數"""
    n = 0
    for x_old, x_new, _ in AC6:
        m = (np.abs(P[:, 0] - x_old) < 0.003) & (P[:, 2] > Z_RNG[0]) & (P[:, 2] < Z_RNG[1]) \
            & (P[:, 1] >= y_rng[0] - 0.01) & (P[:, 1] <= y_rng[1] + 0.01)
        P[m, 0] = x_new; n += int(m.sum())
    return n

if __name__ == '__main__':
    path = sys.argv[1] + '/data/bh13_ifc_mesh.js'
    s = open(path, encoding='utf-8').read()
    m = re.search(r'("f1_cols": \{[^}]*?"b64":")([A-Za-z0-9+/=]+)(")', s)
    P = np.frombuffer(base64.b64decode(m.group(2)), dtype=np.int16).reshape(-1, 3).astype(np.float64) * SC
    n = widen(P, (0.0, 4.60))
    q = np.round(P / SC).astype(np.int16)
    s = s[:m.start(2)] + base64.b64encode(q.tobytes()).decode() + s[m.end(2):]
    open(path, 'w', encoding='utf-8').write(s)
    print('f1_cols vertices moved:', n)
