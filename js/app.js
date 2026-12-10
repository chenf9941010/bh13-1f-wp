/* BH13 1F 結構高程定案版 × 一次版防水施作介面 — Three.js 3D 簡報檢討引擎 */
(function () {
  'use strict';

  const D = window.BH13_DATA;
  if (!D) { alert('找不到 BH13 3D 資料檔 data/bh13_3d_data.js'); return; }

  // ===== 1. ELEVATION & WATERPROOFING METADATA (Vivid high-saturation hues unified 1-to-1 with 2D S207 CAD Plan!) =====
  const ELEV_META = {
    'GL+135':      { label: 'GL. +135',         color: '#ff1e7a', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 1.35, desc: 'A/B 棟南側、曲線大廳及西南 BC-0 梁頂（10/29定案修正）；南側室外段與室內零高差須設止水墩！' },
    'GL+130':      { label: 'GL. +130',         color: '#e52222', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 1.30, desc: 'B 棟東側店舖 6 及東南外緣區；與東南 GL.+0 落差達 130 cm。' },
    'GL+100':      { label: 'GL. +100',         color: '#ff521b', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 1.00, desc: 'B 棟北側店舖 3／店舖 5 樓板；與北側中庭 GL.-30 落差達 130 cm。' },
    'GL+95':       { label: 'GL. +95 (BA-3)',   color: '#f57c00', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 0.95, desc: 'B 棟北側 A 軸 BA-3 梁頂增築；與北側 GL.-30 落差 125 cm。' },
    'GL+55':       { label: 'GL. +55',          color: '#ffd000', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 0.55, desc: 'A 棟北側店舖 1／店舖 2 樓板；與中庭 GL.-30 落差 85 cm。' },
    'GL+50':       { label: 'GL. +50 (BA-2)',   color: '#c6e600', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 0.50, desc: 'A 棟北側 A 軸 BA-2 梁頂增築；與北側 GL.-30 落差 80 cm。' },
    'GL+45':       { label: 'GL. +45',          color: '#76d41c', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 0.45, desc: 'A 棟西北側管理員室／防災中心樓板；與 GL.-30 落差 75 cm。' },
    'GL+45~+135':  { label: '斜版 +45~+135',    color: '#ff3db4', wpColor: '#0096c7', indoorColor: '#8e95a0', y: 0.90, sloped: true, desc: 'A 棟西側順平斜板（北低 +45 至南高 +135）。' },
    'GL-30':       { label: 'GL. -30',          color: '#1e88e5', wpColor: '#0066dd', indoorColor: '#8e95a0', y: -0.30, desc: '中央中庭廣場＋北側帶狀最大深降版區（757.62 m²），全區必做一次版聚脲防水；與 A/B 棟 +135 垂直落差高達 165 cm！' },
    'GL+90':       { label: 'GL. +90',          color: '#ff9500', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 0.90, desc: '中庭南緣過渡帶＆東南角 b2 弧形梁南側區；與 GL.-30 落差 120 cm、與東南 GL.+0 落差 90 cm（弧形降版梁）。' },
    'GL+0':        { label: 'GL. +0',           color: '#00d4eb', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 0.00, desc: '西北車道前鋪面、東南茶亭北半及最南緣帶（170.89 m²），全區必做一次版聚脲防水。' },
    'GL+15':       { label: 'GL. +15 (樹穴)',    color: '#00e676', wpColor: '#00a8ff', indoorColor: '#8e95a0', y: 0.15, desc: '南中庭兩處降版深樹穴（14.93 m²），緊鄰室內曲線大廳 GL.+135，高差 120 cm 為全案最高漏水風險熱區！' },
    'GL+30':       { label: 'GL. +30 (梁頂)',    color: '#00bfa5', wpColor: '#0096c7', indoorColor: '#8e95a0', y: 0.30, desc: '西北車道前及西南南緣梁頂高程（13.49 m²）。' },
    'GL+85~+30':   { label: '斜版 +85~+30',     color: '#9c1de7', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 0.575, sloped: true, desc: '西南角大地曼陀羅順平斜版（北 +85 斜降至南 +30，117.68 m²）；北鄰 BC-0(+135)、西鄰 WB3(+125/+145) 反梁。' },
    'GL+168~+25':  { label: '斜版 +168~+25',    color: '#a15c38', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 0.965, sloped: true, desc: '東南角機車道頂板出地面順平斜版（28.26 m²），北高 +168 斜降至南 +25。' },
    'SLOPE_BEAM':  { label: '斜樑頂 (G1/G8/WB3)', color: '#3f51f5', wpColor: '#0088cc', indoorColor: '#8e95a0', y: 0.80, sloped: true, desc: '配合西南／東南斜版之順平斜梁頂面（19.28 m²）。' },
    'GL+125':      { label: 'GL. +125 (WB3斜段)', color: '#c2005c', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 1.25, desc: '★10/29定案版修正：西南斜角外牆 WB3 擋土反梁（7.24 m²），一次版防水須上翻至 +125 梁頂並向外牆下翻收頭。' },
    'GL+145':      { label: 'GL. +145 (WB3西段)', color: '#9e0046', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 1.45, desc: '★10/29定案版修正：西南西側外牆 WB3 擋土反梁（3.24 m²），與斜版落差達 60~115 cm。' },
    'GL+232':      { label: 'GL. +232 (BC-9反梁)', color: '#9e0046', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 2.32, desc: '東南角 BC-9 結構反梁（3.84 m²），高於相鄰斜版 64~207 cm。' },
    'RAMP':        { label: '車道斜坡 (RS1/1SD)', color: '#607d8b', wpColor: '#f59e0b', indoorColor: '#f59e0b', y: 0.00, sloped: true, desc: '西側汽車道：入口截水溝／防水閘門 +33，1/9 往南下坡（A303 車道剖面 2026/04/02）；東側機車道：A 軸防水閘門 +132，往南下坡至 −230 後轉向下 B1 −400（L-L 剖面＋機車坡道剖面 2026/11/25，坡度依比例量測約 1/7）。合計 247.55 m²，是否施作聚脲防水待 RFI 確認。' }
  };

  const IFACE_META = {
    'WP1_介面_超高落差立面_100至232cm': { name: '超高落差立面 (100~232cm)', color: '#ff2222', len: '139.04 m', area: '162.55 m²', desc: '中庭 165cm、中庭南 120cm、樹穴 120cm、B棟北 125~130cm、BC-0 50~105cm、WB3(+145)。立面滿噴聚脲＋陰陽角R角補強。' },
    'WP1_介面_中高落差立面_50至95cm':   { name: '中高落差立面 (50~95cm)',   color: '#ff8800', len: '66.22 m',  area: '45.36 m²',  desc: '東南 b2 弧形梁 90cm、A棟北 BA-2 80cm、西南 WB3(+125) 40~95cm。' },
    'WP1_介面_低落差與梁頂_15至45cm':   { name: '低落差與梁頂 (15~45cm)',   color: '#b43cff', len: '27.85 m',  area: '8.79 m²',   desc: '西北 GL.+0↔+30 梁頂、GL.-30↔+0、中庭南 +90↔+135。' },
    'WP1_介面_同高程室內外止水界線':    { name: '同高程室內外零落差 (止水墩)', color: '#ff2d78', len: '351.20 m', area: '105.36 m²', desc: '★最易漏水盲點！南側 GL.+135 達 160.65m 室內外零高差，外牆線必一次澆置 RC 止水墩(高≥20cm)＋上翻 30cm。' },
    'WP1_介面_B1F外牆下翻收頭線':       { name: 'B1F 外牆下翻 50cm 收頭',    color: '#00b4d8', len: '205.06 m', area: '102.53 m²', desc: '對原土層外牆邊界（北側 WB2 71.97m 跨騎 5 座花台），一次版聚脲須垂直下翻外牆 ≥50cm＋壓條保護板。' },
    'WP1_介面_車道與斜坡交界線':        { name: '車道與斜坡交界 (收頭30cm)',  color: '#ffd000', len: '57.35 m',  area: '17.21 m²',  desc: '西汽車道與東機車道側壁／截水溝交界，待 RFI 確認收頭工法。' }
  };

  // True 3D elevation evaluator matching S207 coordinates (tx, tz in meters relative to CX=60.95, CY=49.90)
  function evalSlabY(sid, tx, tz) {
    const xmm = tx * 1000.0 + 60950.0;
    const ymm = -tz * 1000.0 + 49900.0;
    if (sid === 'GL+85~+30') {
      const t = Math.max(0, Math.min(1, (ymm - 34500.0) / 9800.0));
      return 0.30 + 0.55 * t;
    }
    if (sid === 'GL+45~+135') {
      const t = Math.max(0, Math.min(1, (59000.0 - ymm) / 13700.0));
      return 0.45 + 0.90 * t;
    }
    if (sid === 'GL+168~+25') {
      const t = Math.max(0, Math.min(1, (ymm - 35350.0) / 9000.0));
      return 0.25 + 1.43 * t;
    }
    if (sid === 'RAMP') {
      // 汽車道 (west): crest +0.33 at north edge (tz = -12.4), falls 1/9 southward (A303 2026/04/02)
      if (tx < 0) return 0.33 - Math.max(0, tz + 12.4) / 9.0;
      // 機車道 (east): +1.32 flood-gate crest at grid A (tz = -12.65) → -2.30 at tz = +11.63 (L-L, scaled; 11/26 section -230)
      const t = Math.max(0, Math.min(1, (tz + 12.65) / 24.28));
      return 1.32 - 3.62 * t;
    }
    if (sid === 'SLOPE_BEAM') {
      if (xmm < 50000) {
        const t = Math.max(0, Math.min(1, (ymm - 34500.0) / 9800.0));
        return 0.30 + 0.55 * t;
      } else {
        // East slope beams stick out above the +168 scooter-ramp roof slab: west beam +223, east beam +228 at north end (機車坡道剖面 2026/11/25)
        const t = Math.max(0, Math.min(1, (ymm - 35350.0) / 9000.0));
        return 0.25 + 1.43 * t + (tx < 41.5 ? 0.55 : 0.60);
      }
    }
    return ELEV_META[sid] ? ELEV_META[sid].y : 0.0;
  }

  // ===== 2. THREE.JS SCENE, RENDERER, CAMERA & CLIPPING PLANES =====
  const canvas = document.getElementById('viewport');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.localClippingEnabled = false;
  renderer.shadowMap.enabled = false;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#000000');

  const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.2, 600);
  camera.position.set(-72, 52, 68);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.target.set(4, -5, 0);
  controls.maxDistance = 260;
  controls.minDistance = 6;

  // Crisp Architectural Studio Lighting (keeps vibrant colors saturated without washing out!)
  scene.add(new THREE.AmbientLight(0xffffff, 0.50));
  const hemi = new THREE.HemisphereLight(0xf5f9ff, 0x262b36, 0.34);
  scene.add(hemi);
  const dir1 = new THREE.DirectionalLight(0xffffff, 0.56);
  dir1.position.set(55, 95, 65);
  scene.add(dir1);
  const dir2 = new THREE.DirectionalLight(0xdbeafe, 0.28);
  dir2.position.set(-70, 50, -50);
  scene.add(dir2);

  // 5 Live Clipping Planes (XMin, XMax, ZMin, ZMax, YMax)
  const clipPlanes = [
    new THREE.Plane(new THREE.Vector3(1, 0, 0), 46),   // x >= -46
    new THREE.Plane(new THREE.Vector3(-1, 0, 0), 46),  // x <= 46
    new THREE.Plane(new THREE.Vector3(0, 0, 1), 26),   // z >= -26
    new THREE.Plane(new THREE.Vector3(0, 0, -1), 22),  // z <= 22
    new THREE.Plane(new THREE.Vector3(0, -1, 0), 8)    // y <= 8
  ];

  // State
  let currentMode = 'elev'; // 'elev' | 'wp' | 'iface'
  let zScale = 1.5;
  let isolatedElev = null;
  const ifaceVisible = {};
  Object.keys(IFACE_META).forEach(k => ifaceVisible[k] = true);

  // Anchor GL.-30 cleanly at y = -0.30 m (bottom at Y_BASE = -0.72 m) so Z-exaggeration lifts higher slabs
  // without pushing GL.-30 into the basement diaphragm wall, while keeping dZ = (y2 - y1) / zScale exact!
  const BASE_ELEV = -0.30;
  const Y_BASE = -0.72;
  function toWorldY(elevM) {
    return BASE_ELEV + (elevM - BASE_ELEV) * zScale;
  }

  // Root Groups
  const grpBase = new THREE.Group();
  const grpRamps = new THREE.Group();
  const grpSlabs = new THREE.Group();
  const grpIfaces = new THREE.Group();
  const grpLabels = new THREE.Group();
  const grpSoil = new THREE.Group();
  const grpBldgLine = new THREE.Group();
  const grpF1Wall = new THREE.Group();
  const grpGrids = new THREE.Group();
  const grpMeasure = new THREE.Group();
  scene.add(grpBase, grpRamps, grpSlabs, grpIfaces, grpLabels, grpSoil, grpBldgLine, grpF1Wall, grpGrids, grpMeasure);

  // Helper: create clipped material
  function makeMat(opts) {
    return new THREE.MeshStandardMaterial(Object.assign({
      roughness: 0.62, metalness: 0.05,
      clippingPlanes: clipPlanes, clipShadows: true,
      side: THREE.DoubleSide
    }, opts));
  }
  function makeLineMat(color, opacity = 0.85) {
    return new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity, clippingPlanes: clipPlanes });
  }

  // ===== 3. BUILD BASEMENT STRUCTURE (B5F~B1F + DIAPHRAGM WALL RIBS + COLUMNS + HELICAL RAMPS) =====
  function pointInPolyXZ(px, pz, poly) {
    let ins = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], zi = poly[i][1], xj = poly[j][0], zj = poly[j][1];
      if (((zi > pz) !== (zj > pz)) && (px < (xj - xi) * (pz - zi) / (zj - zi) + xi)) ins = !ins;
    }
    return ins;
  }

  function buildBasement() {
    const wallMat = makeMat({ color: 0x353941, roughness: 0.85, transparent: true, opacity: 0.32 });
    const ribMat  = makeMat({ color: 0x868c96, roughness: 0.62 });
    const ribEdge = makeLineMat(0xdce2ec, 0.48);
    const slabMat = makeMat({ color: 0x9aa0aa, roughness: 0.68 });
    const beamMat = makeMat({ color: 0x6f7580, roughness: 0.72 });
    const colMat  = makeMat({ color: 0x5f6570, roughness: 0.70 });
    const edgeMat = makeLineMat(0xe2e8f0, 0.52);

    const b1f = D.b1fLoop; // array of [x, z]
    const baseDepth = -18.5;
    const topY = Y_BASE;

    // Determine polygon winding in (x, z) so exterior normal ALWAYS points outward
    let signedA2 = 0;
    for (let i = 0; i < b1f.length; i++) {
      const a = b1f[i], b = b1f[(i + 1) % b1f.length];
      signedA2 += a[0] * b[1] - b[0] * a[1];
    }
    // For CCW in (x, z) (signedA2 > 0), right-hand normal (+dz, -dx) points outward; flip if CW
    const outSign = signedA2 >= 0 ? 1 : -1;

    // 3A. Diaphragm wall perimeter + bold vertical exterior ribs (Iconic Revit look from Images 1 & 2!)
    for (let i = 0; i < b1f.length; i++) {
      const p1 = b1f[i], p2 = b1f[(i + 1) % b1f.length];
      const dx = p2[0] - p1[0], dz = p2[1] - p1[1];
      const len = Math.hypot(dx, dz);
      if (len < 0.15) continue;
      const ang = Math.atan2(dz, dx);
      const h = topY - baseDepth;
      const mx = (p1[0] + p2[0]) * 0.5, mz = (p1[1] + p2[1]) * 0.5;
      const nx = (dz / len) * outSign, nz = (-dx / len) * outSign;

      // Subtle recessed diaphragm wall backing so B1F~B5F slabs peek cleanly between ribs (like Revit Images 1 & 2!)
      const wGeo = new THREE.BoxGeometry(len, h, 0.25);
      const wMesh = new THREE.Mesh(wGeo, wallMat);
      wMesh.position.set(mx - nx * 0.15, (topY + baseDepth) * 0.5, mz - nz * 0.15);
      wMesh.rotation.y = -ang;
      grpBase.add(wMesh);

      // Bold exterior diaphragm-wall panel ribs every 1.65 m
      const nRibs = Math.max(1, Math.floor(len / 1.65));
      for (let r = 0; r < nRibs; r++) {
        const t = (r + 0.5) / nRibs;
        const rx = p1[0] + dx * t, rz = p1[1] + dz * t;
        const ribGeo = new THREE.BoxGeometry(0.92, h, 0.42);
        const rib = new THREE.Mesh(ribGeo, ribMat);
        rib.position.set(rx + nx * 0.18, (topY + baseDepth) * 0.5, rz + nz * 0.18);
        rib.rotation.y = -ang;
        grpBase.add(rib);
        const re = new THREE.LineSegments(new THREE.EdgesGeometry(ribGeo), ribEdge);
        re.position.copy(rib.position); re.rotation.copy(rib.rotation);
        grpBase.add(re);
      }
    }

    // 3B. Five basement floor slabs (B1F, B2F, B3F, B4F, B5F) with crisp edges
    const bShape = new THREE.Shape();
    b1f.forEach((p, idx) => { if (idx === 0) bShape.moveTo(p[0], -p[1]); else bShape.lineTo(p[0], -p[1]); });
    bShape.closePath();

    // Carve out west car-ramp stairwell hole strictly inside b1fLoop (world X: -42.2..-31.2, world Z: -10.5..+4.2)
    const holeW = new THREE.Path();
    holeW.moveTo(-42.2, 10.5); holeW.lineTo(-31.2, 10.5); holeW.lineTo(-31.2, -4.2); holeW.lineTo(-42.2, -4.2); holeW.closePath();
    bShape.holes.push(holeW);

    const floorYs = [-4.4, -8.0, -11.4, -14.8, -18.5];
    const bSlabGeo = new THREE.ExtrudeGeometry(bShape, { depth: 0.35, bevelEnabled: false });
    bSlabGeo.rotateX(-Math.PI / 2);
    const bSlabEdgeGeo = new THREE.EdgesGeometry(bSlabGeo, 25);

    floorYs.forEach((fy, idx) => {
      const m = new THREE.Mesh(bSlabGeo, idx === 4 ? beamMat : slabMat);
      m.position.y = fy;
      grpBase.add(m);
      const ed = new THREE.LineSegments(bSlabEdgeGeo, edgeMat);
      ed.position.y = fy;
      grpBase.add(ed);

      // Clipped basement structural beam grid strictly inside b1fLoop (no protrusion past SW chamfer!)
      D.gridsX.forEach(gx => {
        const zStart = -17.0;
        const zEnd = (gx.x < -36.5) ? 7.8 : (gx.x < 0 ? 15.0 : 17.0);
        const lenZ = zEnd - zStart;
        if (lenZ < 2) return;
        const bg = new THREE.BoxGeometry(0.62, 0.72, lenZ);
        const bm = new THREE.Mesh(bg, beamMat);
        bm.position.set(gx.x, fy - 0.36, (zStart + zEnd) * 0.5);
        grpBase.add(bm);
      });
      D.gridsZ.forEach(gz => {
        const xStart = (gz.z > 9.0) ? -35.8 : -42.6;
        const xEnd = (gz.z < -11.5) ? 39.6 : (gz.z < -0.9 ? 41.4 : 42.8);
        const lenX = xEnd - xStart;
        if (lenX < 2) return;
        const bg = new THREE.BoxGeometry(lenX, 0.72, 0.62);
        const bm = new THREE.Mesh(bg, beamMat);
        bm.position.set((xStart + xEnd) * 0.5, fy - 0.36, gz.z);
        grpBase.add(bm);
      });
    });

    // 3C. Full-height structural columns (B5F -> underside of 1F deck Y_BASE), strictly inside b1fLoop!
    const colH = topY - baseDepth;
    const colGeo = new THREE.BoxGeometry(1.05, colH, 1.05);
    const colEdge = new THREE.EdgesGeometry(colGeo);
    D.gridsX.forEach(gx => {
      D.gridsZ.forEach(gz => {
        // Test all 4 corners of column footprint so no column pokes outside the SW chamfer
        if (!pointInPolyXZ(gx.x - 0.55, gz.z - 0.55, b1f) || !pointInPolyXZ(gx.x + 0.55, gz.z + 0.55, b1f) ||
            !pointInPolyXZ(gx.x - 0.55, gz.z + 0.55, b1f) || !pointInPolyXZ(gx.x + 0.55, gz.z - 0.55, b1f)) return;
        const cm = new THREE.Mesh(colGeo, colMat);
        cm.position.set(gx.x, baseDepth + colH * 0.5, gz.z);
        grpBase.add(cm);
        const ce = new THREE.LineSegments(colEdge, edgeMat);
        ce.position.copy(cm.position);
        grpBase.add(ce);
      });
    });
  }

  // ===== 4. BUILD HELICAL WEST CAR RAMP & EAST SCOOTER RAMP (Matching Images 3 & 4!) =====
  function buildRamps() {
    // Underground ramp segments shown semi-transparent; 1F ramp surfaces are drawn as sloped RAMP slabs
    const rampMat = makeMat({ color: 0x9aa0aa, roughness: 0.68, transparent: true, opacity: 0.45 });
    const coreMat = makeMat({ color: 0x565b64, roughness: 0.75, transparent: true, opacity: 0.45 });
    const edgeMat = makeLineMat(0xe5eaf2, 0.7);

    // 4A. West Car Spiral Ramp (RS1/1SD: X = -43..-31, Z = -11..+6, spiraling down from 1F 0.0m to B5F -18.0m!)
    const wCx = -36.8, wCz = -2.2, rIn = 2.4, rOut = 6.2;
    const coreCyl = new THREE.Mesh(new THREE.CylinderGeometry(rIn, rIn, 18.0, 28), coreMat);
    coreCyl.position.set(wCx, -9.2, wCz);
    grpRamps.add(coreCyl);

    const turns = 4.6, segs = 120, yTop = -2.70, yBot = -18.0; // starts below 1/9 straight ramp end (≈-2.4~-2.7 near grid D, A303)
    const pos = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const f = i / segs;
      const ang = -Math.PI * 0.5 + f * turns * Math.PI * 2;
      const y = yTop + (yBot - yTop) * f;
      const c = Math.cos(ang), s = Math.sin(ang);
      // 4 vertices per cross-section: inner top, outer top, outer bot, inner bot
      pos.push(wCx + c * rIn,  y,        wCz + s * rIn);
      pos.push(wCx + c * rOut, y,        wCz + s * rOut);
      pos.push(wCx + c * rOut, y - 0.35, wCz + s * rOut);
      pos.push(wCx + c * rIn,  y - 0.35, wCz + s * rIn);
      if (i < segs) {
        const a = i * 4, b = (i + 1) * 4;
        // top
        idx.push(a, b, b + 1, a, b + 1, a + 1);
        // outer side
        idx.push(a + 1, b + 1, b + 2, a + 1, b + 2, a + 2);
        // bottom
        idx.push(a + 2, b + 2, b + 3, a + 2, b + 3, a + 3);
        // inner side
        idx.push(a + 3, b + 3, b, a + 3, b, a);
      }
    }
    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    rGeo.setIndex(idx);
    rGeo.computeVertexNormals();
    grpRamps.add(new THREE.Mesh(rGeo, rampMat));
    grpRamps.add(new THREE.LineSegments(new THREE.EdgesGeometry(rGeo, 18), edgeMat));

    // 4B. East Scooter Ramp (1SD: strictly inside east B1F wall X <= 42.079, Z >= -11.83!)
    // 機車道：1F 段為 RAMP 斜版 (+132 → -122 @ z=4.35)；以下為地下段（L-L：續下至 -230；11/26 剖面：轉向西沿 8→13 軸下至 B1 -400，平面位置示意）
    const eX = 41.95, eW = 3.0;
    const eSegs = [
      { z1: 4.35, y1: -1.22, z2: 11.63, y2: -2.30 }
    ];
    eSegs.forEach(sg => {
      const dz = sg.z2 - sg.z1, dy = sg.y2 - sg.y1;
      const len = Math.hypot(dz, dy);
      const slopeAng = Math.atan2(dy, dz);
      const geo = new THREE.BoxGeometry(eW, 0.32, len);
      const mesh = new THREE.Mesh(geo, rampMat);
      mesh.position.set(eX, (sg.y1 + sg.y2) * 0.5, (sg.z1 + sg.z2) * 0.5);
      mesh.rotation.x = -slopeAng;
      grpRamps.add(mesh);
      const ed = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat);
      ed.position.copy(mesh.position); ed.rotation.copy(mesh.rotation);
      grpRamps.add(ed);
    });
    // Westward segment -230 → B1 -400 (13→8 軸, 11/26 section; z position schematic)
    {
      const x1 = 40.42, x2 = 25.3, y1 = -2.30, y2 = -4.00, zc = 13.0;
      const len = Math.hypot(x1 - x2, y1 - y2);
      const geo = new THREE.BoxGeometry(len, 0.32, eW);
      const mesh = new THREE.Mesh(geo, rampMat);
      mesh.position.set((x1 + x2) * 0.5, (y1 + y2) * 0.5, zc);
      mesh.rotation.z = Math.atan2(y1 - y2, x1 - x2);
      grpRamps.add(mesh);
      const ed = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat);
      ed.position.copy(mesh.position); ed.rotation.copy(mesh.rotation);
      grpRamps.add(ed);
    }
  }

  // ===== 5. BUILD 1F STRUCTURAL SLABS (TRUE 3D ELEVATIONS + TRUE SLOPED SURFACES) =====
  const slabRecords = []; // { mesh, edges, sid, status, areaM2, loop, mat }

  function buildSlopedGeometry(loop, sid, yBotOverride) {
    const pts2 = loop.map(p => new THREE.Vector2(p[0], p[1]));
    const tris = THREE.ShapeUtils.triangulateShape(pts2, []);
    const n = loop.length;
    const pos = [];
    const idx = [];
    const capT = 0.22;
    for (let i = 0; i < n; i++) {
      const yTop = toWorldY(evalSlabY(sid, loop[i][0], loop[i][1]));
      pos.push(loop[i][0], yTop, loop[i][1]);
    }
    for (let i = 0; i < n; i++) {
      const yTop = toWorldY(evalSlabY(sid, loop[i][0], loop[i][1]));
      const yBot = (yBotOverride !== null) ? Math.min(yTop - capT, yBotOverride) : (yTop - capT);
      pos.push(loop[i][0], yBot, loop[i][1]);
    }
    tris.forEach(t => idx.push(t[0], t[2], t[1]));
    tris.forEach(t => idx.push(n + t[0], n + t[1], n + t[2]));
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      idx.push(i, j, n + j, i, n + j, n + i);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  }

  function makeShapeFromPoly(polyObj) {
    const shape = new THREE.Shape();
    polyObj.o.forEach((p, idx) => { if (idx === 0) shape.moveTo(p[0], -p[1]); else shape.lineTo(p[0], -p[1]); });
    shape.closePath();
    if (polyObj.h && polyObj.h.length) {
      polyObj.h.forEach(hl => {
        const path = new THREE.Path();
        hl.forEach((p, idx) => { if (idx === 0) path.moveTo(p[0], -p[1]); else path.lineTo(p[0], -p[1]); });
        path.closePath();
        shape.holes.push(path);
      });
    }
    return shape;
  }

  function rebuildSlabs() {
    while (grpSlabs.children.length) grpSlabs.remove(grpSlabs.children[0]);
    slabRecords.length = 0;

    const edgeMatWhite = makeLineMat(0xffffff, 0.78);
    const edgeMatGray  = makeLineMat(0xd0d6e0, 0.45);
    const skirtMatBase = makeMat({ color: 0x767c87, roughness: 0.72, metalness: 0.04 });

    D.slabs.forEach(sg => {
      const meta = ELEV_META[sg.Sid] || { label: sg.Sid, color: '#aaaaaa', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 0, desc: '' };
      const polys = sg.Polys || (sg.Loops || []).map(l => ({ o: l, h: [] }));
      const isRamp = (sg.Sid === 'RAMP');
      const capThick = isRamp ? 0.30 : 0.18;

      polys.forEach(polyObj => {
        const loop = polyObj.o;
        if (!loop || loop.length < 3) return;
        const ud = { type: 'slab', sid: sg.Sid, status: sg.Status, areaM2: sg.AreaM2, meta };

        let capGeo, skirtMesh = null;
        if (meta.sloped) {
          capGeo = buildSlopedGeometry(loop, sg.Sid, null);
          if (!isRamp) {
          // Concrete skirt beneath sloped slab down to Y_BASE for solid Revit curb look
          const skGeo = buildSlopedGeometry(loop, sg.Sid, Y_BASE);
          skGeo.translate(0, -0.02, 0);
          skirtMesh = new THREE.Mesh(skGeo, skirtMatBase);
          skirtMesh.userData = ud;
          grpSlabs.add(skirtMesh);
          }
        } else {
          const shape = makeShapeFromPoly(polyObj);
          const yTop = toWorldY(meta.y);
          capGeo = new THREE.ExtrudeGeometry(shape, { depth: capThick, bevelEnabled: false });
          capGeo.rotateX(-Math.PI / 2);
          capGeo.translate(0, yTop - capThick, 0);

          // Solid Revit concrete structural drop-wall / sub-body from Y_BASE up to underside of colored cap
          const skirtH = (yTop - capThick) - Y_BASE;
          if (!isRamp && skirtH > 0.04) {
            const skGeo = new THREE.ExtrudeGeometry(shape, { depth: skirtH, bevelEnabled: false });
            skGeo.rotateX(-Math.PI / 2);
            skGeo.translate(0, Y_BASE, 0);
            skirtMesh = new THREE.Mesh(skGeo, skirtMatBase);
            skirtMesh.userData = ud;
            grpSlabs.add(skirtMesh);
            grpSlabs.add(new THREE.LineSegments(new THREE.EdgesGeometry(skGeo, 25), edgeMatGray));
          }
        }

        const isTreePit = (sg.Sid === 'GL+15');
        const mat = makeMat({
          color: meta.color, roughness: 0.44, metalness: 0.04, transparent: true, opacity: 0.96,
          emissive: isTreePit ? '#2ecc71' : '#000000', emissiveIntensity: isTreePit ? 0.24 : 0
        });
        const mesh = new THREE.Mesh(capGeo, mat);
        mesh.userData = ud;
        grpSlabs.add(mesh);

        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(capGeo, 18), edgeMatWhite);
        grpSlabs.add(edges);

        // Subtle Revit beam grid lines on top of GL.-30 courtyard (matching Image 1 & 2!)
        if (sg.Sid === 'GL-30' && sg.Status === 'WP_OUTDOOR') {
          const gridLines = [];
          const yGrid = toWorldY(meta.y) + 0.015;
          for (let gx = -12; gx <= 12; gx += 4) {
            gridLines.push(gx, yGrid, -17.5, gx, yGrid, 6.5);
          }
          for (let gz = -16; gz <= 6; gz += 4) {
            gridLines.push(-11, yGrid, gz, 12, yGrid, gz);
          }
          const gGeo = new THREE.BufferGeometry();
          gGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridLines, 3));
          grpSlabs.add(new THREE.LineSegments(gGeo, makeLineMat(0xffffff, 0.35)));
        }

        slabRecords.push({ mesh, skirtMesh, edges, sid: sg.Sid, status: sg.Status, areaM2: sg.AreaM2, mat, meta });
      });
    });

    applyVisualMode();
  }

  // ===== 6. BUILD 3D VERTICAL WATERPROOFING INTERFACE RIBBONS (612 SEGMENTS!) =====
  const ifaceGroups = {}; // cat -> Group

  function rebuildInterfaces() {
    while (grpIfaces.children.length) grpIfaces.remove(grpIfaces.children[0]);
    Object.keys(IFACE_META).forEach(cat => {
      const g = new THREE.Group();
      g.visible = ifaceVisible[cat];
      ifaceGroups[cat] = g;
      grpIfaces.add(g);
    });

    // Batch vertices per interface category for silky 60fps performance!
    const buckets = {};
    Object.keys(IFACE_META).forEach(cat => buckets[cat] = { pos: [], linePos: [] });

    D.interfaces.forEach(it => {
      // [cat, pairKey, x1, z1, x2, z2, yLo1, yHi1, yLo2, yHi2, lenM, dhMax]
      const cat = it[0];
      if (!buckets[cat]) return;
      const x1 = it[2], z1 = it[3], x2 = it[4], z2 = it[5];
      let yLo1 = toWorldY(it[6]), yHi1 = toWorldY(it[7]);
      let yLo2 = toWorldY(it[8]), yHi2 = toWorldY(it[9]);
      // Ensure minimum visible ribbon height (at least 0.25m * zScale)
      if (Math.abs(yHi1 - yLo1) < 0.22) yHi1 = yLo1 + 0.28 * Math.min(zScale, 1.6);
      if (Math.abs(yHi2 - yLo2) < 0.22) yHi2 = yLo2 + 0.28 * Math.min(zScale, 1.6);
      // Slight upward offset (+0.03m) so top crest gleams crisply above slabs
      const eps = 0.03;
      const b = buckets[cat];
      // Two triangles forming vertical ribbon quad
      b.pos.push(
        x1, yLo1 + eps, z1,  x2, yLo2 + eps, z2,  x2, yHi2 + eps, z2,
        x1, yLo1 + eps, z1,  x2, yHi2 + eps, z2,  x1, yHi1 + eps, z1
      );
      // Top crest glowing line
      b.linePos.push(x1, yHi1 + eps + 0.02, z1, x2, yHi2 + eps + 0.02, z2);
    });

    Object.keys(IFACE_META).forEach(cat => {
      const meta = IFACE_META[cat];
      const b = buckets[cat];
      if (b.pos.length === 0) return;

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
      geo.computeVertexNormals();
      const mat = new THREE.MeshStandardMaterial({
        color: meta.color, emissive: meta.color, emissiveIntensity: 0.35,
        roughness: 0.35, metalness: 0.05, side: THREE.DoubleSide,
        transparent: true, opacity: 0.92,
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
        clippingPlanes: clipPlanes
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData = { type: 'iface', cat, meta };
      ifaceGroups[cat].add(mesh);

      const lGeo = new THREE.BufferGeometry();
      lGeo.setAttribute('position', new THREE.Float32BufferAttribute(b.linePos, 3));
      const lMat = new THREE.LineBasicMaterial({ color: meta.color, clippingPlanes: clipPlanes });
      ifaceGroups[cat].add(new THREE.LineSegments(lGeo, lMat));
    });
  }

  // ===== 7. BUILD ORIGINAL SOIL ZONE (OUTSIDE B1F TO PROPERTY LINE) + A107 BUILDING WALL OUTLINE + GRIDS =====
  function buildContextLayers() {
    // 7A. Original soil ring (siteLoop with b1fLoop hole) — 免做防水區 1,255.46 m²
    const sShape = new THREE.Shape();
    D.siteLoop.forEach((p, idx) => { if (idx === 0) sShape.moveTo(p[0], -p[1]); else sShape.lineTo(p[0], -p[1]); });
    sShape.closePath();
    const bHole = new THREE.Path();
    D.b1fLoop.forEach((p, idx) => { if (idx === 0) bHole.moveTo(p[0], -p[1]); else bHole.lineTo(p[0], -p[1]); });
    bHole.closePath();
    sShape.holes.push(bHole);

    const sGeo = new THREE.ShapeGeometry(sShape);
    sGeo.rotateX(-Math.PI / 2);
    const sMat = makeMat({ color: 0x30d158, transparent: true, opacity: 0.32, roughness: 0.9 });
    const sMesh = new THREE.Mesh(sGeo, sMat);
    sMesh.position.y = -0.25;
    sMesh.userData = {
      type: 'slab', sid: '原土層', status: 'SOIL', areaM2: 1255.46,
      meta: { label: '地下室開挖線外原土層', color: '#30d158', desc: '位於 B1F 地下室開挖線外至地界（含北側 10M 開放空間與 5 座花台北半部），下方為原土層 → 免做防水、免二次版！' }
    };
    grpSoil.add(sMesh);

    // Site property line dashed border
    const sitePts = D.siteLoop.concat([D.siteLoop[0]]).map(p => new THREE.Vector3(p[0], -0.18, p[1]));
    const siteLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(sitePts), makeLineMat(0x4ade80, 0.9));
    grpSoil.add(siteLine);
    grpSoil.visible = false; // default off to match clean Revit look; toggleable!

    // 7B. A107 Building exterior wall outline (floating crisp white ribbon tracing indoor envelope)
    const bPts = D.bldgLoop.concat([D.bldgLoop[0]]).map(p => new THREE.Vector3(p[0], toWorldY(1.42), p[1]));
    const bLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(bPts), makeLineMat(0xffffff, 0.92));
    grpBldgLine.add(bLine);

    // 7C. Structural Gridlines (1~8, A~D) & Floating Circle Bubbles (matching Image 2!)
    const gridMat = new THREE.LineDashedMaterial({ color: 0x9aa4b2, dashSize: 1.4, gapSize: 0.8, transparent: true, opacity: 0.55 });
    const yG = -18.4;

    function makeBubble(text, x, y, z) {
      const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
      const ctx = cv.getContext('2d');
      ctx.beginPath(); ctx.arc(64, 64, 52, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(20,24,32,0.88)'; ctx.fill();
      ctx.lineWidth = 6; ctx.strokeStyle = '#e5e7eb'; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 54px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(text, 64, 67);
      const tex = new THREE.CanvasTexture(cv);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
      sp.position.set(x, y, z); sp.scale.set(2.8, 2.8, 1);
      return sp;
    }

    D.gridsX.forEach(gx => {
      const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(gx.x, yG, -22), new THREE.Vector3(gx.x, yG, 21)]);
      const ln = new THREE.Line(geo, gridMat); ln.computeLineDistances();
      grpGrids.add(ln);
      grpGrids.add(makeBubble(gx.lbl, gx.x, yG + 0.5, -23.5));
      grpGrids.add(makeBubble(gx.lbl, gx.x, yG + 0.5, 22.5));
    });
    D.gridsZ.forEach(gz => {
      const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-48, yG, gz.z), new THREE.Vector3(48, yG, gz.z)]);
      const ln = new THREE.Line(geo, gridMat); ln.computeLineDistances();
      grpGrids.add(ln);
      grpGrids.add(makeBubble(gz.lbl, -49.5, yG + 0.5, gz.z));
      grpGrids.add(makeBubble(gz.lbl, 49.5, yG + 0.5, gz.z));
    });
  }

  // ===== 8. SECTION BOX VISUAL WIREFRAME =====
  let clipBoxHelper = null;
  function updateClipPlanes() {
    const on = document.getElementById('cClipOn').checked;
    const showBox = document.getElementById('cClipBox').checked;
    const xMin = parseFloat(document.getElementById('rXMin').value);
    const xMax = parseFloat(document.getElementById('rXMax').value);
    const zMin = parseFloat(document.getElementById('rZMin').value);
    const zMax = parseFloat(document.getElementById('rZMax').value);
    const yMax = parseFloat(document.getElementById('rYMax').value);

    document.getElementById('vXMin').textContent = (xMin >= 0 ? '+' : '') + xMin.toFixed(1) + ' m';
    document.getElementById('vXMax').textContent = (xMax >= 0 ? '+' : '') + xMax.toFixed(1) + ' m';
    document.getElementById('vZMin').textContent = (zMin >= 0 ? '+' : '') + zMin.toFixed(1) + ' m';
    document.getElementById('vZMax').textContent = (zMax >= 0 ? '+' : '') + zMax.toFixed(1) + ' m';
    document.getElementById('vYMax').textContent = (yMax >= 0 ? '+' : '') + yMax.toFixed(1) + ' m';

    clipPlanes[0].constant = -xMin;
    clipPlanes[1].constant = xMax;
    clipPlanes[2].constant = -zMin;
    clipPlanes[3].constant = zMax;
    clipPlanes[4].constant = yMax;

    renderer.localClippingEnabled = on;
    document.getElementById('secBtn').classList.toggle('on', on);

    if (clipBoxHelper) { scene.remove(clipBoxHelper); clipBoxHelper = null; }
    if (on && showBox && xMax > xMin && zMax > zMin) {
      const yMin = -19.0;
      const w = xMax - xMin, h = Math.max(0.5, yMax - yMin), d = zMax - zMin;
      const boxGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d));
      clipBoxHelper = new THREE.LineSegments(boxGeo, new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 }));
      clipBoxHelper.position.set((xMin + xMax) * 0.5, (yMin + yMax) * 0.5, (zMin + zMax) * 0.5);
      scene.add(clipBoxHelper);
    }
    updateLabelVisibility();
  }

  // ===== 8B. FLAT SURFACE-STAMPED 3D ELEVATION LABELS (LYING DIRECTLY ON SLABS, TOGGLEABLE ON/OFF) =====
  // Rot: 0 = East-West text, PI/2 = North-South text (along narrow strips), -PI/4 = SW diagonal chamfer
  const ELEV_LABELS = [
    { sid: 'GL-30',       text: 'GL. -30',      x:   1.5, z:  -6.0, w: 11.5, d: 4.4, rot: 0 },
    { sid: 'GL+135',      text: 'GL. +135',     x:  21.0, z:   4.8, w:  9.6, d: 3.8, rot: 0 },
    { sid: 'GL+135',      text: 'GL. +135',     x: -18.5, z:   5.5, w:  9.6, d: 3.8, rot: 0 },
    { sid: 'GL+135',      text: '+135',         x:   1.2, z:  13.5, w:  6.0, d: 2.5, rot: 0 },
    { sid: 'GL+130',      text: 'GL. +130',     x:  35.1, z:  -3.6, w:  8.4, d: 3.4, rot: 0 },
    { sid: 'GL+100',      text: 'GL. +100',     x:  21.3, z:  -7.4, w:  8.8, d: 3.5, rot: 0 },
    { sid: 'GL+95',       text: '+95',          x:  25.5, z: -12.3, w:  3.8, d: 1.2, rot: 0 },
    { sid: 'GL+55',       text: 'GL. +55',      x: -18.4, z:  -7.4, w:  8.8, d: 3.5, rot: 0 },
    { sid: 'GL+50',       text: '+50',          x: -18.0, z: -12.3, w:  3.8, d: 1.2, rot: 0 },
    { sid: 'GL+90',       text: '+90',          x:   1.6, z:   7.2, w:  5.2, d: 2.1, rot: 0 },
    { sid: 'GL+45',       text: 'GL. +45',      x: -28.7, z:  -4.2, w:  7.8, d: 2.6, rot: Math.PI / 2 },
    { sid: 'GL+45~+135',  text: '+45~+135',     x: -31.1, z:  -2.5, w:  7.2, d: 1.5, rot: Math.PI / 2 },
    { sid: 'GL+0',        text: 'GL. +0',       x: -35.4, z: -15.1, w:  8.0, d: 3.1, rot: 0 },
    { sid: 'RAMP',        text: '汽車道 +33↘1/9', x: -37.8, z:  -3.8, w:  8.8, d: 3.4, rot: 0 },
    { sid: 'RAMP',        text: '機車道 +132↘',  x:  41.95, z: -4.5, w:  6.6, d: 2.1, rot: Math.PI / 2 },
    { sid: 'GL+85~+30',   text: '+85~+30',      x: -32.2, z:  10.2, w:  7.6, d: 3.0, rot: 0 },
    { sid: 'GL+135',      text: 'BC-0 +135',    x: -39.9, z:   5.1, w:  5.0, d: 0.95, rot: 0 },
    { sid: 'GL+125',      text: 'WB3 +125',     x: -39.8, z:  12.1, w:  5.6, d: 1.15, rot: -Math.PI / 4 },
    { sid: 'GL+145',      text: '+145',         x: -43.25, z:  6.9, w:  3.2, d: 0.85, rot: Math.PI / 2 },
    { sid: 'GL+90',       text: 'GL. +90',      x:  35.0, z:  12.8, w:  6.2, d: 2.6, rot: 0 },
    { sid: 'GL+0',        text: 'GL. +0',       x:  35.0, z:   8.2, w:  5.8, d: 2.4, rot: 0 },
    { sid: 'GL+168~+25',  text: '頂板 +168~+25', x:  41.55, z: 10.1, w:  6.6, d: 2.1, rot: Math.PI / 2 },
    { sid: 'GL+232',      text: '+232',         x:  42.0, z:   5.0, w:  2.7, d: 1.05, rot: 0 },
    { sid: 'GL+15',       text: '+15',          x:  -7.5, z:  12.9, w:  2.2, d: 1.4, rot: 0 },
    { sid: 'GL+15',       text: '+15',          x:   8.5, z:  13.5, w:  2.2, d: 1.4, rot: 0 }
  ];

  const labelRecords = [];

  function makeFlatTextTexture(text) {
    const cv = document.createElement('canvas');
    cv.width = 512; cv.height = 192;
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, cv.width, cv.height);

    // Auto-fit font size cleanly inside canvas
    let fs = 104;
    ctx.font = `900 ${fs}px "Segoe UI", "Microsoft JhengHei", Arial, sans-serif`;
    let tw = ctx.measureText(text).width;
    while (tw > 460 && fs > 42) {
      fs -= 6;
      ctx.font = `900 ${fs}px "Segoe UI", "Microsoft JhengHei", Arial, sans-serif`;
      tw = ctx.measureText(text).width;
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';

    // Crisp dark halo stroke + soft shadow so text pops cleanly on red/yellow/green/cyan/blue/periwinkle/gray
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
    ctx.shadowBlur = 10;
    ctx.lineWidth = Math.max(12, Math.round(fs * 0.18));
    ctx.strokeStyle = 'rgba(10, 14, 22, 0.92)';
    ctx.strokeText(text, cv.width * 0.5, cv.height * 0.52);
    ctx.restore();

    ctx.fillStyle = '#ffffff';
    ctx.fillText(text, cv.width * 0.5, cv.height * 0.52);

    const tex = new THREE.CanvasTexture(cv);
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    return tex;
  }

  function orientFlatLabel(mesh, item, camRightXZ) {
    const meta = ELEV_META[item.sid] || {};
    const y0 = toWorldY(evalSlabY(item.sid, item.x, item.z));
    // Compute true surface normal (exact for both horizontal & sloped slabs)
    const eps = 0.25;
    let nx = 0, ny = 1, nz = 0;
    if (meta.sloped) {
      const dydx = (toWorldY(evalSlabY(item.sid, item.x + eps, item.z)) - toWorldY(evalSlabY(item.sid, item.x - eps, item.z))) / (2 * eps);
      const dydz = (toWorldY(evalSlabY(item.sid, item.x, item.z + eps)) - toWorldY(evalSlabY(item.sid, item.x, item.z - eps))) / (2 * eps);
      const nVec = new THREE.Vector3(-dydx, 1, -dydz).normalize();
      nx = nVec.x; ny = nVec.y; nz = nVec.z;
    }
    const normal = new THREE.Vector3(nx, ny, nz);
    const desiredRight = new THREE.Vector3(Math.cos(item.rot), 0, -Math.sin(item.rot));
    // Auto-flip 180 deg whenever reading direction opposes camera screen-right so ALL flat/vertical/diagonal labels read right-side up!
    if (camRightXZ && desiredRight.dot(camRightXZ) < 0) desiredRight.negate();
    const right = desiredRight.clone().addScaledVector(normal, -desiredRight.dot(normal)).normalize();
    const up = new THREE.Vector3().crossVectors(normal, right).normalize();
    const basis = new THREE.Matrix4().makeBasis(right, up, normal);
    mesh.quaternion.setFromRotationMatrix(basis);
    mesh.position.set(item.x + normal.x * 0.05, y0 + normal.y * 0.05, item.z + normal.z * 0.05);
  }

  function getCamRightXZ() {
    const fwd = new THREE.Vector3().subVectors(controls.target, camera.position);
    fwd.y = 0;
    if (fwd.lengthSq() < 1e-4) return new THREE.Vector3(1, 0, 0);
    fwd.normalize();
    return new THREE.Vector3(-fwd.z, 0, fwd.x); // fwd x (0,1,0) = screen right in XZ
  }

  let lastCamDirKey = '';
  function updateFlatLabelFlip() {
    if (!grpLabels.visible || labelRecords.length === 0) return;
    const cr = getCamRightXZ();
    const key = Math.round(Math.atan2(cr.z, cr.x) * 6).toString();
    if (key === lastCamDirKey) return;
    lastCamDirKey = key;
    labelRecords.forEach(lr => orientFlatLabel(lr.mesh, lr.item, cr));
  }

  function rebuildLabels() {
    while (grpLabels.children.length) grpLabels.remove(grpLabels.children[0]);
    labelRecords.length = 0;
    lastCamDirKey = '';

    const cr = getCamRightXZ();

    ELEV_LABELS.forEach(item => {
      const tex = makeFlatTextTexture(item.text);
      const geo = new THREE.PlaneGeometry(item.w, item.d);
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4,
        side: THREE.DoubleSide,
        clippingPlanes: clipPlanes
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.renderOrder = 15;
      orientFlatLabel(mesh, item, cr);
      grpLabels.add(mesh);

      labelRecords.push({
        group: mesh,
        mesh,
        item,
        sid: item.sid,
        anchor: mesh.position.clone()
      });
    });

    updateLabelVisibility();
  }

  function updateLabelVisibility() {
    const clipOn = renderer.localClippingEnabled;
    labelRecords.forEach(lr => {
      let show = true;
      if (isolatedElev && currentMode === 'elev' && lr.sid !== isolatedElev) show = false;
      if (show && clipOn) {
        show = clipPlanes.every(pl => pl.distanceToPoint(lr.anchor) >= -0.05);
      }
      lr.group.visible = show;
    });
  }

  function setLabelsEnabled(on) {
    grpLabels.visible = on;
    document.getElementById('cLabels').checked = on;
    document.getElementById('lblBtn').classList.toggle('on', on);
    if (on) updateFlatLabelFlip();
  }

  // ===== 9. APPLY DISPLAY MODE (高程著色 / 一次版防水範圍 / 高低差介面高亮) =====
  function applyVisualMode() {
    slabRecords.forEach(r => {
      if (currentMode === 'elev') {
        r.mat.color.set(r.meta.color);
        const dim = isolatedElev && r.sid !== isolatedElev;
        r.mat.opacity = dim ? 0.14 : 0.96;
        r.edges.visible = !dim;
        if (r.skirtMesh) r.skirtMesh.visible = !dim;
      } else if (currentMode === 'wp') {
        if (r.skirtMesh) r.skirtMesh.visible = true;
        if (r.status === 'WP_OUTDOOR') {
          r.mat.color.set(r.sid === 'GL+135' || r.sid === 'GL+130' ? '#ff5c5c' : r.meta.wpColor);
          r.mat.opacity = 0.95;
        } else if (r.status === 'RAMP') {
          r.mat.color.set('#f59e0b');
          r.mat.opacity = 0.90;
        } else {
          r.mat.color.set('#6b7280');
          r.mat.opacity = 0.42;
        }
        r.edges.visible = true;
      } else { // 'iface' mode: dim slabs so 3D vertical interfaces glow dramatically!
        if (r.skirtMesh) r.skirtMesh.visible = true;
        if (r.status === 'WP_OUTDOOR') {
          r.mat.color.set('#1e3a5f');
          r.mat.opacity = 0.55;
        } else if (r.status === 'RAMP') {
          r.mat.color.set('#5a4218');
          r.mat.opacity = 0.45;
        } else {
          r.mat.color.set('#374151');
          r.mat.opacity = 0.28;
        }
        r.edges.visible = false;
      }
      r.mat.needsUpdate = true;
    });

    // In 'wp' mode, auto-hint original soil ring ON if user switched to WP mode; in 'iface' mode ensure interfaces ON
    if (currentMode === 'iface') {
      document.getElementById('cIfaces').checked = true;
      grpIfaces.visible = true;
    }
    updateLabelVisibility();
  }

  // ===== 10. SMOOTH CAMERA TRANSITIONS & PRESET VIEWPOINTS =====
  let camAnim = null;
  function flyTo(pos, tgt, dur = 650) {
    camAnim = {
      t0: performance.now(), dur,
      p0: camera.position.clone(), p1: new THREE.Vector3(...pos),
      g0: controls.target.clone(), g1: new THREE.Vector3(...tgt)
    };
  }

  function applySectionPreset(name) {
    document.querySelectorAll('#secPresets button').forEach(b => b.classList.toggle('on', b.dataset.sec === name));
    const setVals = (on, x0, x1, z0, z1, y1) => {
      document.getElementById('cClipOn').checked = on;
      document.getElementById('rXMin').value = x0;
      document.getElementById('rXMax').value = x1;
      document.getElementById('rZMin').value = z0;
      document.getElementById('rZMax').value = z1;
      document.getElementById('rYMax').value = y1;
      updateClipPlanes();
    };
    if (name === 'none') {
      setVals(false, -46, 46, -26, 22, 8);
    } else if (name === 'se') {
      // Matches Reference Image 3: Slice off east exterior wall (xMax=41.5) to expose East scooter ramp + curved b2 beam + B1F~B5F!
      setVals(true, 18, 41.5, -12.5, 18.5, 8);
      flyTo([66, 15, 16], [33, -4.5, 4]);
    } else if (name === 'sw') {
      // Matches Reference Image 4: Slice off south wall (zMax=5.8) to expose West 5-level spiral car ramp + BC-0 + sloped slab!
      setVals(true, -45.5, -14, -18, 5.8, 8);
      flyTo([-48, 12, 34], [-35, -7.5, -3]);
    } else if (name === 'court') {
      // Central courtyard GL.-30 <-> +135 (165cm) & GL.+15 tree pits (120cm) cutaway!
      setVals(true, -20, 22, -18, 16.5, 8);
      flyTo([4, 24, 38], [0, -1, 2]);
    }
  }

  const VIEWS = {
    sw:       () => { applySectionPreset('none'); flyTo([-72, 52, 68], [4, -5, 0]); },
    ne:       () => { applySectionPreset('none'); flyTo([72, 50, -64], [-2, -5, 0]); },
    seCut:    () => applySectionPreset('se'),
    swCut:    () => applySectionPreset('sw'),
    courtCut: () => applySectionPreset('court'),
    top:      () => { applySectionPreset('none'); flyTo([0, 108, 0.5], [0, 0, 0]); }
  };

  // ===== 11. INTERACTIVE CLICK-TO-INSPECT & 3D TWO-POINT MEASURE =====
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let measureMode = false;
  let measurePts = [];

  function clearMeasure() {
    measurePts = [];
    while (grpMeasure.children.length) grpMeasure.remove(grpMeasure.children[0]);
    if (measureMode) document.getElementById('measureHud').textContent = '點選模型上兩點以量測距離與高差 (ΔZ)';
  }

  function showInfo(ud) {
    const card = document.getElementById('infoCard');
    if (ud.type === 'slab') {
      document.getElementById('icTag').textContent = ud.meta.label;
      document.getElementById('icTag').style.background = ud.meta.color;
      document.getElementById('icTitle').textContent = ud.status === 'WP_OUTDOOR' ? '1F 一次版室外防水施作面' : (ud.status === 'RAMP' ? '1F 車道斜坡 (RS1/1SD)' : (ud.status === 'SOIL' ? '原土層室外區（免防水）' : '1F 建築物室內版面'));
      document.getElementById('icElev').textContent = ud.meta.label;
      document.getElementById('icArea').textContent = ud.areaM2.toFixed(2) + ' m²';
      document.getElementById('icWp').textContent = ud.status === 'WP_OUTDOOR' ? '必做聚脲防水' : (ud.status === 'RAMP' ? '待 RFI 確認' : '免做室外聚脲');
      document.getElementById('icSrc').textContent = 'S207 + 10/29定案';
      document.getElementById('icNote').textContent = ud.meta.desc;
    } else if (ud.type === 'iface') {
      document.getElementById('icTag').textContent = '3D 防水高低差介面';
      document.getElementById('icTag').style.background = ud.meta.color;
      document.getElementById('icTitle').textContent = ud.meta.name;
      document.getElementById('icElev').textContent = ud.meta.len;
      document.getElementById('icArea').textContent = ud.meta.area;
      document.getElementById('icWp').textContent = '立面／收頭重點';
      document.getElementById('icSrc').textContent = 'S207 一次版檢討';
      document.getElementById('icNote').textContent = ud.meta.desc;
    }
    card.classList.add('show');
  }

  let downPos = null;
  canvas.addEventListener('pointerdown', e => { downPos = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener('pointerup', e => {
    if (!downPos || Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 5) return;
    if (document.body.classList.contains('cam-mode')) return;

    const rect = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);

    const targets = [];
    if (grpIfaces.visible) grpIfaces.traverse(o => { if (o.isMesh && o.parent.visible) targets.push(o); });
    if (grpSlabs.visible)  grpSlabs.traverse(o => { if (o.isMesh) targets.push(o); });
    if (grpSoil.visible)   grpSoil.traverse(o => { if (o.isMesh) targets.push(o); });
    if (measureMode && grpBase.visible) grpBase.traverse(o => { if (o.isMesh) targets.push(o); });

    const hits = raycaster.intersectObjects(targets, false).filter(h => {
      if (!renderer.localClippingEnabled) return true;
      return clipPlanes.every(pl => pl.distanceToPoint(h.point) >= -0.05);
    });
    if (hits.length === 0) return;

    if (measureMode) {
      const p = hits[0].point.clone();
      if (measurePts.length >= 2) clearMeasure();
      measurePts.push(p);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 16), new THREE.MeshBasicMaterial({ color: 0x00f5ff }));
      dot.position.copy(p);
      grpMeasure.add(dot);
      if (measurePts.length === 2) {
        const a = measurePts[0], b = measurePts[1];
        const lGeo = new THREE.BufferGeometry().setFromPoints([a, b]);
        grpMeasure.add(new THREE.Line(lGeo, new THREE.LineBasicMaterial({ color: 0x00f5ff })));
        const dXY = Math.hypot(b.x - a.x, b.z - a.z);
        const dZ  = Math.abs(b.y - a.y) / zScale; // true unscaled elevation difference!
        const d3D = Math.hypot(dXY, dZ);
        document.getElementById('measureHud').textContent = `水平距 ΔXY = ${dXY.toFixed(2)} m ｜ 實際高差 ΔZ = ${(dZ * 100).toFixed(1)} cm ｜ 3D 斜距 = ${d3D.toFixed(2)} m`;
      } else {
        document.getElementById('measureHud').textContent = '已選第 1 點，請點選第 2 點...';
      }
      return;
    }

    const hit = hits[0].object;
    if (hit.userData && hit.userData.type) showInfo(hit.userData);
  });

  // ===== 12. BUILD LEGENDS & WIRE UI CONTROLS =====
  function buildLegends() {
    // Elevation Legend (Tab 2)
    const totals = {};
    D.slabs.forEach(sg => totals[sg.Sid] = (totals[sg.Sid] || 0) + sg.AreaM2);
    const order = ['GL+135','GL+130','GL+100','GL+95','GL+55','GL+50','GL+45','GL+45~+135','GL-30','GL+90','GL+0','GL+15','GL+30','GL+85~+30','GL+168~+25','SLOPE_BEAM','GL+125','GL+145','GL+232','RAMP'];
    const eDiv = document.getElementById('elevLegend');
    eDiv.innerHTML = '';
    order.forEach(sid => {
      if (!totals[sid]) return;
      const m = ELEV_META[sid];
      const row = document.createElement('div');
      row.className = 'leg-item';
      row.dataset.sid = sid;
      row.innerHTML = `<div class="leg-left"><span class="swatch" style="background:${m.color}"></span><div><div class="leg-name">${m.label}</div></div></div><div class="leg-val">${totals[sid].toFixed(1)} m²</div>`;
      row.addEventListener('click', () => {
        isolatedElev = (isolatedElev === sid) ? null : sid;
        if (currentMode !== 'elev') setMode('elev');
        document.querySelectorAll('#elevLegend .leg-item').forEach(el => el.classList.toggle('dim', isolatedElev && el.dataset.sid !== isolatedElev));
        applyVisualMode();
      });
      eDiv.appendChild(row);
    });

    // Waterproofing Interface Legend (Tab 3)
    const iDiv = document.getElementById('ifaceLegend');
    iDiv.innerHTML = '';
    Object.keys(IFACE_META).forEach(cat => {
      const m = IFACE_META[cat];
      const row = document.createElement('div');
      row.className = 'leg-item';
      row.innerHTML = `<div class="leg-left"><span class="line-sw" style="background:${m.color}"></span><div><div class="leg-name">${m.name}</div><div class="leg-sub">${m.len}</div></div></div><div class="leg-val">${m.area}</div>`;
      row.addEventListener('click', () => {
        ifaceVisible[cat] = !ifaceVisible[cat];
        if (ifaceGroups[cat]) ifaceGroups[cat].visible = ifaceVisible[cat];
        row.classList.toggle('dim', !ifaceVisible[cat]);
      });
      iDiv.appendChild(row);
    });
  }

  function setMode(mode) {
    currentMode = mode;
    document.querySelectorAll('#modeBar button').forEach(b => b.classList.toggle('on', b.dataset.mode === mode));
    const wantSoil = (mode === 'wp');
    const wantIface = (mode === 'iface');
    document.getElementById('cSoil').checked = wantSoil;
    grpSoil.visible = wantSoil;
    document.getElementById('cIfaces').checked = wantIface;
    grpIfaces.visible = wantIface;
    applyVisualMode();
  }

  // Event Listeners
  document.getElementById('themeBtn').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    scene.background = new THREE.Color(next === 'light' ? '#f2f4f8' : '#000000');
  });

  document.querySelectorAll('#modeBar button').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
  document.querySelectorAll('#viewBar button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('#viewBar button').forEach(x => x.classList.remove('on'));
    b.classList.add('on');
    if (VIEWS[b.dataset.v]) VIEWS[b.dataset.v]();
  }));
  document.querySelectorAll('#panelTabs button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('#panelTabs button').forEach(x => x.classList.remove('on'));
    document.querySelectorAll('.pane').forEach(p => p.classList.remove('on'));
    b.classList.add('on');
    document.querySelector(`.pane[data-pane="${b.dataset.tab}"]`).classList.add('on');
  }));
  document.getElementById('tg').addEventListener('click', () => document.getElementById('panel').classList.toggle('collapsed'));
  document.getElementById('icClose').addEventListener('click', () => document.getElementById('infoCard').classList.remove('show'));
  document.getElementById('elevReset').addEventListener('click', () => {
    isolatedElev = null;
    document.querySelectorAll('#elevLegend .leg-item').forEach(el => el.classList.remove('dim'));
    applyVisualMode();
  });

  // Layer toggles
  document.getElementById('cSlabs').addEventListener('change', e => grpSlabs.visible = e.target.checked);
  document.getElementById('cLabels').addEventListener('change', e => setLabelsEnabled(e.target.checked));
  document.getElementById('lblBtn').addEventListener('click', () => setLabelsEnabled(!grpLabels.visible));
  document.getElementById('cIfaces').addEventListener('change', e => grpIfaces.visible = e.target.checked);
  document.getElementById('cBase').addEventListener('change', e => grpBase.visible = e.target.checked);
  document.getElementById('cRamps').addEventListener('change', e => grpRamps.visible = e.target.checked);
  document.getElementById('cSoil').addEventListener('change', e => grpSoil.visible = e.target.checked);
  document.getElementById('cBldgLine').addEventListener('change', e => grpBldgLine.visible = e.target.checked);
  document.getElementById('cF1Wall').addEventListener('change', e => grpF1Wall.visible = e.target.checked);
  document.getElementById('cGrids').addEventListener('change', e => grpGrids.visible = e.target.checked);

  // Z-Scale exaggeration slider
  document.getElementById('zScale').addEventListener('input', e => {
    zScale = parseFloat(e.target.value);
    document.getElementById('zScaleVal').textContent = zScale.toFixed(1) + '×';
    rebuildSlabs();
    rebuildInterfaces();
    rebuildLabels();
    rebuildF1Walls();
    // Update building outline Y
    grpBldgLine.children.forEach(l => l.position.y = 0);
    while (grpBldgLine.children.length) grpBldgLine.remove(grpBldgLine.children[0]);
    const bPts = D.bldgLoop.concat([D.bldgLoop[0]]).map(p => new THREE.Vector3(p[0], toWorldY(1.42), p[1]));
    grpBldgLine.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(bPts), makeLineMat(0xffffff, 0.92)));
  });

  // Background quick pills
  document.querySelectorAll('#bgSeg button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('#bgSeg button').forEach(x => x.classList.remove('on'));
    b.classList.add('on');
    scene.background = new THREE.Color(b.dataset.bg);
  }));

  // Section Box listeners
  document.querySelectorAll('#secPresets button').forEach(b => b.addEventListener('click', () => applySectionPreset(b.dataset.sec)));
  ['cClipOn','cClipBox','rXMin','rXMax','rZMin','rZMax','rYMax'].forEach(id => {
    document.getElementById(id).addEventListener('input', updateClipPlanes);
    document.getElementById(id).addEventListener('change', updateClipPlanes);
  });
  document.getElementById('secBtn').addEventListener('click', () => {
    const chk = document.getElementById('cClipOn');
    chk.checked = !chk.checked;
    updateClipPlanes();
    if (chk.checked) {
      document.querySelector('#panelTabs button[data-tab="section"]').click();
      document.getElementById('panel').classList.remove('collapsed');
    }
  });

  // Measure listeners
  document.getElementById('mb').addEventListener('click', () => {
    measureMode = !measureMode;
    document.getElementById('mb').classList.toggle('on', measureMode);
    document.getElementById('measureHud').classList.toggle('show', measureMode);
    if (!measureMode) clearMeasure();
  });
  document.getElementById('mc').addEventListener('click', clearMeasure);

  // 16:9 Presentation Camera Mode
  document.getElementById('camBtn').addEventListener('click', () => {
    document.body.classList.add('cam-mode');
    document.getElementById('camHud').classList.add('show');
  });
  document.getElementById('camExit').addEventListener('click', () => {
    document.body.classList.remove('cam-mode');
    document.getElementById('camHud').classList.remove('show');
  });
  document.getElementById('camBgToggle').addEventListener('click', () => {
    const isDark = scene.background.getHex() < 0x555555;
    scene.background = new THREE.Color(isDark ? '#ffffff' : '#000000');
  });
  document.getElementById('camSnap').addEventListener('click', () => {
    // Render crisp 2560x1440 (16:9) high-res snapshot for PowerPoint!
    const oldW = window.innerWidth, oldH = window.innerHeight, oldPR = renderer.getPixelRatio();
    renderer.setPixelRatio(1);
    renderer.setSize(2560, 1440, false);
    camera.aspect = 16 / 9;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    const url = renderer.domElement.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `BH13_1F_3D簡報_${currentMode}_${Date.now()}.png`;
    a.click();
    // Restore
    renderer.setPixelRatio(oldPR);
    renderer.setSize(oldW, oldH, false);
    camera.aspect = oldW / oldH;
    camera.updateProjectionMatrix();
  });

  // Resize handler
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });


  // ===== 7D. 1F 結構外牆（沿 A107 室內外分界線，剖切高度示意）＋ 聚脲上翻 30cm 色帶 =====
  const F1_WALL_T = 0.25, F1_WALL_H = 1.6, WP_UP = 0.30;
  function pip(pt, loop) {
    let c = false;
    for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
      const [xi, zi] = loop[i], [xj, zj] = loop[j];
      if (((zi > pt[1]) !== (zj > pt[1])) && (pt[0] < (xj - xi) * (pt[1] - zi) / (zj - zi) + xi)) c = !c;
    }
    return c;
  }
  function indoorElevAt(x, z) {
    for (const sg of D.slabs) {
      if (sg.Status !== 'INDOOR') continue;
      for (const pl of (sg.Polys || [])) if (pip([x, z], pl.o)) return evalSlabY(sg.Sid, x, z);
    }
    return null;
  }
  function rebuildF1Walls() {
    while (grpF1Wall.children.length) grpF1Wall.remove(grpF1Wall.children[0]);
    const wallMat = makeMat({ color: 0xc9ccd2, roughness: 0.9, metalness: 0.0, transparent: true, opacity: 0.9 });
    const wpMat = makeMat({ color: 0x2b2f36, roughness: 0.35, metalness: 0.1 });
    const edgeMat = makeLineMat(0x5b6270, 0.6);
    const L = D.bldgLoop, n = L.length;
    for (let i = 0; i < n; i++) {
      const a = L[i], b = L[(i + 1) % n];
      const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
      if (len < 0.05) continue;
      const ux = dx / len, uz = dz / len;
      let nx = -uz, nz = ux;                       // 試算內側法向
      const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
      if (!pip([mx + nx * 0.3, mz + nz * 0.3], L)) { nx = -nx; nz = -nz; }
      let e = indoorElevAt(mx + nx * 0.6, mz + nz * 0.6);
      if (e === null) e = 1.35;
      const y0 = toWorldY(e), yW = toWorldY(e + F1_WALL_H), yB = toWorldY(e + WP_UP);
      const ang = Math.atan2(dz, dx);
      // 牆體（往室內側偏 t/2，長度加 t 讓轉角接合）
      const wg = new THREE.BoxGeometry(len + F1_WALL_T, yW - y0, F1_WALL_T);
      const wm = new THREE.Mesh(wg, wallMat);
      wm.position.set(mx + nx * F1_WALL_T / 2, (y0 + yW) / 2, mz + nz * F1_WALL_T / 2);
      wm.rotation.y = -ang;
      wm.userData = { type: 'f1wall', elev: e };
      grpF1Wall.add(wm);
      const el = new THREE.LineSegments(new THREE.EdgesGeometry(wg), edgeMat);
      el.position.copy(wm.position); el.rotation.copy(wm.rotation); grpF1Wall.add(el);
      // 外側聚脲上翻色帶
      const bg = new THREE.BoxGeometry(len + 0.06, yB - y0, 0.04);
      const bm = new THREE.Mesh(bg, wpMat);
      bm.position.set(mx - nx * 0.02, (y0 + yB) / 2, mz - nz * 0.02);
      bm.rotation.y = -ang;
      grpF1Wall.add(bm);
    }
  }

  // ===== 13. INITIALIZE, URL QUERY PARAMS & ANIMATE =====
  buildBasement();
  buildRamps();
  rebuildSlabs();
  rebuildInterfaces();
  rebuildLabels();
  buildContextLayers();
  rebuildF1Walls();
  buildLegends();
  updateClipPlanes();
  grpIfaces.visible = document.getElementById('cIfaces').checked;
  setLabelsEnabled(document.getElementById('cLabels').checked);

  // Support direct URL parameters for bookmarking / automated slide capture:
  // e.g. ?view=sw|ne|seCut|swCut|courtCut|top&mode=elev|wp|iface&soil=0|1&iface=0|1&labels=0|1&panel=0|1&hud=0|1
  const qp = new URLSearchParams(window.location.search);
  if (qp.get('mode') && ['elev', 'wp', 'iface'].includes(qp.get('mode'))) setMode(qp.get('mode'));
  if (qp.get('soil') === '1') { document.getElementById('cSoil').checked = true; grpSoil.visible = true; }
  if (qp.get('soil') === '0') { document.getElementById('cSoil').checked = false; grpSoil.visible = false; }
  if (qp.get('iface') === '0') { document.getElementById('cIfaces').checked = false; grpIfaces.visible = false; }
  if (qp.get('iface') === '1') { document.getElementById('cIfaces').checked = true; grpIfaces.visible = true; }
  if (qp.get('labels') === '0') setLabelsEnabled(false);
  if (qp.get('labels') === '1') setLabelsEnabled(true);
  if (qp.get('panel') === '0') document.getElementById('panel').classList.add('collapsed');
  if (qp.get('hud') === '0') {
    ['top', 'modeBar', 'dock', 'panel'].forEach(id => { const el = document.getElementById(id); if (el) el.style.display = 'none'; });
  }
  const initView = qp.get('view');
  if (initView && VIEWS[initView]) {
    document.querySelectorAll('#viewBar button').forEach(x => x.classList.toggle('on', x.dataset.v === initView));
    VIEWS[initView]();
    if (camAnim) {
      camera.position.copy(camAnim.p1);
      controls.target.copy(camAnim.g1);
      camAnim = null;
    }
  }
  controls.update();
  updateFlatLabelFlip();
  renderer.render(scene, camera);

  function animate(now) {
    requestAnimationFrame(animate);
    if (camAnim) {
      const t = Math.min(1, (now - camAnim.t0) / camAnim.dur);
      const ease = 1 - Math.pow(1 - t, 3);
      camera.position.lerpVectors(camAnim.p0, camAnim.p1, ease);
      controls.target.lerpVectors(camAnim.g0, camAnim.g1, ease);
      if (t >= 1) camAnim = null;
    }
    controls.update();
    updateFlatLabelFlip();
    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);
})();
