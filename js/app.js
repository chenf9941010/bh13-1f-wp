/* BH13 Revit IFC 實模 × 景觀一次版＆車道防水檢討 — Three.js 3D 簡報檢討引擎 */
(function () {
  'use strict';

  const D = window.BH13_DATA;
  const IFC = window.BH13_IFC;
  if (!D || !IFC) { alert('找不到 BH13 3D 資料檔 (data/bh13_3d_data.js 或 data/bh13_ifc_mesh.js)'); return; }

  // ===== 1. ELEVATION, WATERPROOFING & RAMP METADATA =====
  const ELEV_META = {
    'GL+135':      { label: 'GL. +135',           color: '#ff1e7a', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 1.35, desc: 'A/B 棟南側、曲線大廳樓板；南側室外段與室內零高差須設一次吊模 RC 止水墩（模型採示意尺寸）並由一次版防水滾塗上翻至窗框崁縫！' },
    'GL+130':      { label: 'GL. +130',           color: '#e52222', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 1.30, desc: 'B 棟東側店舖 6 及東南外緣區；與東南 GL.+0 落差達 130 cm。' },
    'GL+100':      { label: 'GL. +100',           color: '#ff521b', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 1.00, desc: 'B 棟北側店舖 3／店舖 5 樓板；與北側中庭 GL.-30 落差達 130 cm。' },
    'GL+95':       { label: 'GL. +95 (BA-3)',     color: '#f57c00', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 0.95, desc: 'B 棟北側 A 軸 BA-3 梁頂增築；與北側 GL.-30 落差 125 cm。' },
    'GL+55':       { label: 'GL. +55',            color: '#ffd000', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 0.55, desc: 'A 棟北側店舖 1／店舖 2 樓板；與中庭 GL.-30 落差 85 cm。' },
    'GL+50':       { label: 'GL. +50 (BA-2)',     color: '#c6e600', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 0.50, desc: 'A 棟北側 A 軸 BA-2 梁頂增築；與北側 GL.-30 落差 80 cm。' },
    'GL+45':       { label: 'GL. +45',            color: '#76d41c', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 0.45, desc: 'A 棟西北側管理員室／防災中心樓板；與 GL.-30 落差 75 cm。' },
    'GL+45~+135':  { label: '斜版 +45~+135',      color: '#ff3db4', wpColor: '#0096c7', indoorColor: '#8e95a0', y: 0.90, sloped: true, desc: 'A 棟西側順平斜板與室外梯（Revit 實模 +25~+135，28.07 m²）。' },
    'GL-30':       { label: 'GL. -30',            color: '#1e88e5', wpColor: '#0066dd', indoorColor: '#8e95a0', y: -0.30, desc: '中央中庭廣場＋北側帶狀最大深降版區（S207 室外 757.62 m²），全區必做一次版聚脲防水；與 A/B 棟 +135 垂直落差達 165 cm！' },
    'GL+90':       { label: 'GL. +90',            color: '#ff9500', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 0.90, desc: '中庭南緣過渡帶＆東南角 b2 弧形梁南側區；與 GL.-30 落差 120 cm、與東南 GL.+0 落差 90 cm。' },
    'GL+0':        { label: 'GL. +0',             color: '#00d4eb', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 0.00, desc: '西北汽車道前鋪面、東南茶亭北半及最南緣帶（S207 室外 170.89 m²），全區必做一次版聚脲防水。' },
    'GL+15':       { label: 'GL. +15 (樹穴)',      color: '#00e676', wpColor: '#00a8ff', indoorColor: '#8e95a0', y: 0.15, desc: '南中庭兩處降版深樹穴（Revit 實模 20.18 m² / 室外淨面積 14.93 m²），緊鄰室內曲線大廳 GL.+135，高差 120 cm 為全案最高漏水風險熱區！' },
    'GL+30':       { label: 'GL. +30 (梁頂)',      color: '#00bfa5', wpColor: '#0096c7', indoorColor: '#8e95a0', y: 0.30, desc: '西北車道前及西南南緣梁頂高程（13.49 m²）。' },
    'GL+85~+30':   { label: '西南斜版 +85/+118~+30', color: '#9c1de7', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 0.65, sloped: true, desc: '西南角景觀順平斜版（Revit 實模 108.91 m²，覆蓋於西側汽車道轉彎段上方；北鄰 BC-0 梁 +155/+194.5、西鄰 WB3 反梁 +125/+145）。' },
    'GL+168~+25':  { label: '機車道頂板 +168~+25', color: '#a15c38', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 0.965, sloped: true, desc: '東南角機車道出地面頂板斜版（Revit 實模 27.78 m²，北高 +168 斜降至南 +25/0），上方屬 1F 一次版聚脲防水區，須上翻至 BC-9 (+232) 與兩側斜梁收頭！' },
    'SLOPE_BEAM':  { label: '斜樑頂 (G1/G8/WB3)',  color: '#3f51f5', wpColor: '#0088cc', indoorColor: '#8e95a0', y: 0.80, sloped: true, desc: '配合西南／東南斜版之順平斜梁頂面。' },
    'GL+125':      { label: 'GL. +125 (WB3斜段)',  color: '#c2005c', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 1.25, desc: '西南斜角外牆 WB3 擋土反梁（Revit 實模頂高 +125 cm），一次版防水須上翻至 +125 梁頂並向外牆下翻收頭。' },
    'GL+145':      { label: 'GL. +145 (WB3西段)',  color: '#9e0046', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 1.45, desc: '西南西側外牆 WB3 擋土反梁（Revit 實模頂高 +145 cm），與斜版落差達 60~115 cm。' },
    'GL+232':      { label: 'GL. +232 (BC-9反梁)', color: '#9e0046', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 2.32, desc: '東南角 BC-9 結構反梁（Revit 實模頂高 +232 cm），緊鄰機車道頂板北緣。' },
    'RAMP':        { label: '車道斜坡 (S207範圍)', color: '#607d8b', wpColor: '#f59e0b', indoorColor: '#f59e0b', y: 0.00, sloped: true, desc: 'S207 平面對應車道範圍（247.55 m²）；真實 3D 斜面積詳見 Revit 實模汽車道 (447.55 m²) 與機車道 (201.15 m²)。' }
  };

  const IFACE_META = {
    'WP1_介面_超高落差立面_100至232cm': { name: '超高落差立面 (100~232cm)', color: '#ff2222', len: '139.04 m', area: '162.55 m²', desc: '中庭 165cm、中庭南 120cm、樹穴 120cm、B棟北 125~130cm、BC-0、WB3(+145)。立面滿噴聚脲＋陰陽角R角補強。' },
    'WP1_介面_中高落差立面_50至95cm':   { name: '中高落差立面 (50~95cm)',   color: '#ff8800', len: '66.22 m',  area: '45.36 m²',  desc: '東南 b2 弧形梁 90cm、A棟北 BA-2 80cm、西南 WB3(+125) 40~95cm。' },
    'WP1_介面_低落差與梁頂_15至45cm':   { name: '低落差與梁頂 (15~45cm)',   color: '#b43cff', len: '27.85 m',  area: '8.79 m²',   desc: '西北 GL.+0↔+30 梁頂、GL.-30↔+0、中庭南 +90↔+135。' },
    'WP1_介面_同高程室內外止水界線':    { name: '同高程室內外零落差 (止水墩)', color: '#ff2d78', len: '351.20 m', area: '105.36 m²', desc: '★最易漏水盲點！南側 GL.+135 達 160.65m 室內外零高差，須於一次版防水前先完成一次吊模 RC 止水墩（模型採示意尺寸）與帷幕立框崁縫，再將一次版防水滾塗上翻止水墩外側至崁縫收頭。' },
    'WP1_介面_B1F外牆下翻收頭線':       { name: 'B1F 外牆下翻 50cm 收頭',    color: '#00b4d8', len: '205.06 m', area: '102.53 m²', desc: '對原土層外牆邊界（北側 WB2 71.97m 跨騎 5 座花台），一次版聚脲須垂直下翻外牆 ≥50cm＋壓條保護板。' },
    'WP1_介面_車道與斜坡交界線':        { name: '車道與斜坡交界 (收頭30cm)',  color: '#ffd000', len: '57.35 m',  area: '17.21 m²',  desc: '西汽車道與東機車道側壁／截水溝交界，防水上翻收頭 30 cm 並順接截水溝。' }
  };

  const RAMP_META = {
    'ramp_car_1f_entry':     { name: '西汽車道 1F 入口＋頂蓋下段', color: '#ff9500', elev: 'GL+28 → -256 cm', wp: '必做車道防水（1F→B1F）', src: 'IFC #76571', fly: [[-56, 14, -22], [-37, -1.5, -2]], desc: '1F→B1F 汽車道防水施作範圍上半段：自 1F 截水溝 (GL+28) 往南下坡至 BC-0 軸線（200.41 m²），須注意防水層與車道止滑耐磨層介面。' },
    'ramp_car_1f_curve':     { name: '西汽車道 西南轉彎→B1F 段',   color: '#eab308', elev: '-132 → -400 cm',  wp: '必做車道防水（止於 B1F）', src: 'IFC #76571', fly: [[-54, 10, 34], [-32, -3.0, 9]], desc: '1F→B1F 汽車道防水施作範圍下半段（247.14 m²）：弧形轉彎東行降至 B1FL (-400) 銜接 B1F 截水溝 (#72782) 為止；B2F 以下免施作。' },
    'ramp_car_canopy_slabs': { name: '西汽車道 4 階式頂蓋版面',     color: '#c026d3', elev: '+194.5 ~ +444.5 cm', wp: '露天頂蓋必做防水', src: 'IFC #79912~79981', fly: [[-58, 12, 6], [-40, 3.0, -1]], desc: '西汽車道上方 4 階階梯式 30cm RC 頂蓋（+194.5 / +264.5 / +334.5 / +444.5 cm，水平頂面 81.89 m²），全區直接露天淋雨，須施作屋面級防水＋滴水線收頭。' },
    'ramp_car_canopy_walls': { name: '西汽車道 階梯擋牆 (40cm)',    color: '#e879f9', elev: '+194.5 ~ +584.5 cm', wp: '階梯立面防水上翻', src: 'IFC #80026~80118', fly: [[-58, 12, 6], [-40, 3.5, -1]], desc: '連接 4 階頂蓋之 5 道 40cm 厚 RC 階梯垂直立面牆（高 40~80cm），陰陽角必做 R 角補強＋防水滿刷上翻，防止台階施工縫滲水滴入汽車道。' },
    'drain_1f':              { name: '1F 汽車道入口截水溝',         color: '#00f0ff', elev: 'GL-47.8 ~ +20.2 cm', wp: '截水溝槽體防水連續', src: 'IFC #76596', fly: [[-48, 9, -22], [-37.5, -0.2, -11.4]], desc: '真實 IFC 1F 車道截水溝（寬約 11.20 m × 溝深 68 cm），位於北側 GL+0 景觀鋪面與汽車道入口 GL+28 交界，截水溝內壁及與 1F 一次版聚脲接縫須連續施作防倒灌。' },
    'drain_b1f':             { name: 'B1F 汽車道底部截水溝',        color: '#22d3ee', elev: '-445.0 ~ -427.3 cm', wp: '底溝防水收頭（止於 B1F）', src: 'IFC #72782', fly: [[-30, 4, 24], [-19.2, -4.3, 10]], desc: '真實 IFC B1F 汽車道底部截水溝（長 8.92 m），即 1F→B1F 車道防水施作終點線；槽體防水須連續並與 B1F 地坪施工縫止水銜接。' },
    'ramp_scooter_1f_open':  { name: '東機車道 露天北段 (+130↘-150)', color: '#10b981', elev: 'GL+130 → -150 cm', wp: '必做車道防水（露天重點）', src: 'IFC #55333', fly: [[62, 14, -14], [40.5, 0.0, -2]], desc: '1F→B1F 東側機車道北段露天斜坡（106.28 m²，GL+130 → -150），BC-9 (+232) 以北無頂蓋直接淋雨，坡面防水與東西側壁上翻 ≥30cm 為重點。' },
    'ramp_scooter_1f_under': { name: '東機車道 東南轉彎→B1F 段',     color: '#06b6d4', elev: '-150 → -400 cm',  wp: '必做車道防水（止於 B1F）', src: 'IFC #55333 (20段)', fly: [[58, 10, 26], [35.0, -2.5, 12]], desc: '1F→B1F 東側機車道東南轉彎至 B1FL (-400) 段（94.88 m²），與北段合計機車道防水施作面積 201.15 m²。' },
    'ramp_scooter_curb':     { name: '機車道頂板 (+168~+25)＋BC-9/斜梁', color: '#ff453a', elev: '+0 ~ +232 cm', wp: '景觀一次版聚脲＋反梁上翻', src: 'IFC #66630/#72569', fly: [[58, 12, 20], [41.0, 1.2, 9]], desc: '東南角機車道頂板斜版 (27.78 m²)＋北緣 BC-9 反梁 (+232 cm)＋西斜梁 (+222 cm)＋東斜梁 (+168 cm)，一次版聚脲防水須完整上翻至三側反梁頂面收頭！' },
    'ramp_car_b2b5':         { name: 'B2F～B5F 地下車道（免施作）',   color: '#475569', elev: '-410 → -1790 cm', wp: '免做車道防水（僅參考）', src: 'IFC 4層×53段', fly: [[-54, 4, 34], [-24, -11, 9]], desc: 'B2F～B5F 地下室迴轉車道（769.91 m²）不在車道防水施作範圍內，車道防水模式預設隱藏，僅供結構參考（點擊圖例可手動開啟）。' }
  };

  // 簡報模式：1F 結構高程收斂為 4 區（面積＝S207 室外一次版水平面積，合計 1,486.26 m²）
  const BANDS = [
    { name: 'GL -30', sub: '中庭、北側帶狀深降版', color: '#2563eb', area: '757.62', sids: ['GL-30'] },
    { name: 'GL +0 ～ +30', sub: '西北、東南、樹穴、梁頂', color: '#14b8a6', area: '199.31', sids: ['GL+0', 'GL+15', 'GL+30'] },
    { name: 'GL +45 ～ +100', sub: 'A／B 棟北側、中庭南緣、斜版', color: '#e08600', area: '267.19', sids: ['GL+45', 'GL+50', 'GL+55', 'GL+90', 'GL+95', 'GL+100', 'GL+85~+30', 'SLOPE_BEAM', 'GL+168~+25'] },
    { name: 'GL +125 以上', sub: 'A／B 棟南側、曲線大廳、WB3、BC-9', color: '#e11d48', area: '262.13', sids: ['GL+125', 'GL+130', 'GL+135', 'GL+145', 'GL+232', 'GL+45~+135'] }
  ];
  function bandColor(sid) { const b = BANDS.find(x => x.sids.includes(sid)); return b ? b.color : null; }
  const RS1_COLOR = '#7c3aed';

  // True 3D elevation evaluator for S207 overlay polygons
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
      if (tx < 0) return 0.28 - Math.max(0, tz + 11.29) * 0.14;
      const t = Math.max(0, Math.min(1, (tz + 12.75) / 21.07));
      return 1.30 - 2.80 * t;
    }
    if (sid === 'SLOPE_BEAM') {
      if (xmm < 50000) {
        const t = Math.max(0, Math.min(1, (ymm - 34500.0) / 9800.0));
        return 0.30 + 0.55 * t;
      } else {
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
  camera.position.set(-74, 48, 66);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.target.set(2, -5.5, 0);
  controls.maxDistance = 280;
  controls.minDistance = 5;

  // Crisp Architectural Studio Lighting
  scene.add(new THREE.AmbientLight(0xffffff, 0.54));
  scene.add(new THREE.HemisphereLight(0xf5f9ff, 0x262b36, 0.36));
  const dir1 = new THREE.DirectionalLight(0xffffff, 0.58);
  dir1.position.set(55, 95, 65);
  scene.add(dir1);
  const dir2 = new THREE.DirectionalLight(0xdbeafe, 0.30);
  dir2.position.set(-70, 50, -50);
  scene.add(dir2);

  // 5 Live Clipping Planes (XMin, XMax, ZMin, ZMax, YMax)
  const clipPlanes = [
    new THREE.Plane(new THREE.Vector3(1, 0, 0), 46),
    new THREE.Plane(new THREE.Vector3(-1, 0, 0), 46),
    new THREE.Plane(new THREE.Vector3(0, 0, 1), 26),
    new THREE.Plane(new THREE.Vector3(0, 0, -1), 22),
    new THREE.Plane(new THREE.Vector3(0, -1, 0), 7)
  ];

  // State
  let currentMode = 'elev'; // 'elev' | 'wp' | 'iface' | 'ramp' | 'arch'
  let zScale = 1.0;         // Default 1.0x = exact 1:1 Revit scale!
  let curbH = 0.15;         // Schematic 1F RC curb height in meters (15cm default, adjustable 5~25cm)
  let isolatedElev = null;
  let present = false;      // 簡報模式：只留結構一次版、高程 4 區、介面與車道斜版
  const ifaceVisible = {};
  Object.keys(IFACE_META).forEach(k => ifaceVisible[k] = true);
  const rampVisible = {};
  Object.keys(RAMP_META).forEach(k => rampVisible[k] = true);

  const BASE_ELEV = -0.30;
  function toWorldY(elevM) {
    if (zScale === 1.0 || elevM <= BASE_ELEV) return elevM;
    return BASE_ELEV + (elevM - BASE_ELEV) * zScale;
  }

  // Root Groups
  const grpBase        = new THREE.Group(); // Real IFC BBS + B5F..B1F slabs, beams, cols, walls + B2~B5 ramps
  const grpIfc1F       = new THREE.Group(); // Real IFC 1F slabs (by elev) + 1F beams + 1F 增築梁
  const grpF1Cols      = new THREE.Group(); // Real IFC 1F columns
  const grpCarRamp     = new THREE.Group(); // Real IFC West Car Ramp 1F->B1F + drains + 4-step canopy + ramp walls
  const grpScooterRamp = new THREE.Group(); // Real IFC East Scooter Ramp 1F->B1F + sloped roof + BC-9/slope beams
  const grpClearance   = new THREE.Group(); // Optional 2.2m headroom clearance envelope (#79178)
  const grpSlabs       = new THREE.Group(); // S207 + A107 1F indoor/outdoor WP overlay polygons
  const grpIfaces      = new THREE.Group(); // 612 3D vertical WP interface ribbons
  const grpLabels      = new THREE.Group(); // Flat surface-stamped 3D elevation labels
  const grpSoil        = new THREE.Group(); // Original soil ring (1,255.46 m²)
  const grpCurb        = new THREE.Group(); // Step 1: Schematic 1F cast-in-place RC waterproof curb (先已完成)
  const grpCurtain     = new THREE.Group(); // Step 2: Completed 1F curtain wall / floor-to-ceiling window + mortar seam
  const grpCurbWp      = new THREE.Group(); // Step 3: 1F primary-slab waterproofing rolled up curb outer face to window seam
  const grpGrids       = new THREE.Group(); // Exact IFC structural grids (1~8, A~D)
  const grpMeasure     = new THREE.Group();
  scene.add(
    grpBase, grpIfc1F, grpF1Cols, grpCarRamp, grpScooterRamp, grpClearance,
    grpSlabs, grpIfaces, grpLabels, grpSoil, grpCurb, grpCurtain, grpCurbWp, grpGrids, grpMeasure
  );

  // Helpers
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

  // Decode Base64 Int16 quantized positions from BH13_IFC into Float32Array (cached)
  const rawPosCache = {};
  function getRawPos(bucketKey) {
    if (rawPosCache[bucketKey]) return rawPosCache[bucketKey];
    const b = IFC.buckets[bucketKey];
    if (!b || !b.b64) return null;
    const bin = atob(b.b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const i16 = new Int16Array(bytes.buffer);
    const f32 = new Float32Array(i16.length);
    const sc = IFC.meta.scale || 0.002;
    for (let i = 0; i < i16.length; i++) f32[i] = i16[i] * sc;
    rawPosCache[bucketKey] = f32;
    return f32;
  }

  function makeIfcGeometry(bucketKey, applyZScale) {
    const raw = getRawPos(bucketKey);
    if (!raw) return null;
    const arr = new Float32Array(raw.length);
    if (applyZScale && zScale !== 1.0) {
      for (let i = 0; i < raw.length; i += 3) {
        arr[i]     = raw[i];
        arr[i + 1] = toWorldY(raw[i + 1]);
        arr[i + 2] = raw[i + 2];
      }
    } else {
      arr.set(raw);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    geo.computeVertexNormals();
    return geo;
  }

  // Tracked IFC mesh records for instant mode/isolation/ramp styling
  const ifcBaseRecords = []; // { mesh, edges, mat, edgeMat, baseColor, baseOp, key }
  const ifc1FRecords   = []; // { mesh, edges, mat, edgeMat, sid, key, isBeam, isBuildup, areaM2 }
  const ifcRampRecords = []; // { mesh, edges, mat, edgeMat, key, parentGrp, meta, areaM2 }

  // ===== 3. BUILD REAL IFC BASEMENT (BBS + B5F..B1F + B2~B5 CAR RAMPS) =====
  function buildIfcBasement() {
    const specs = [
      { key: 'base_bbs',         color: 0x5c6370, edge: 0x9aa4b2, edgeOp: 0.28, edgeAng: 30, op: 0.96, label: 'BBS 基礎大底 (-20.4m)' },
      { key: 'base_slabs',       color: 0x8b929e, edge: 0xd0d7e2, edgeOp: 0.35, edgeAng: 28, op: 0.94, label: 'B5F～B1F 地下室結構樓板' },
      { key: 'base_beams',       color: 0x6b7280, edge: 0xb8c0cc, edgeOp: 0.22, edgeAng: 35, op: 0.94, label: 'B5F～B1F 地下室結構大梁' },
      { key: 'base_cols',        color: 0x59606c, edge: 0xcbd5e1, edgeOp: 0.32, edgeAng: 35, op: 0.96, label: 'BBS～B1F 地下室結構柱' },
      { key: 'base_walls_lower', color: 0x4b525e, edge: 0x9aa4b2, edgeOp: 0.24, edgeAng: 32, op: 0.80, label: 'BBS～B5F 地下室牆體' },
      { key: 'base_walls_b1',    color: 0x646c7a, edge: 0xcbd5e1, edgeOp: 0.32, edgeAng: 32, op: 0.85, label: 'B1F 結構牆體' }
    ];

    specs.forEach(sp => {
      const geo = makeIfcGeometry(sp.key, false);
      if (!geo) return;
      const mat = makeMat({ color: sp.color, roughness: 0.72, transparent: true, opacity: sp.op });
      const mesh = new THREE.Mesh(geo, mat);
      const b = IFC.buckets[sp.key];
      mesh.userData = {
        type: 'ifc', key: sp.key, title: sp.label, tag: 'Revit 地下室實模', color: '#6b7280',
        elev: `${(b.minY * 100).toFixed(0)} ~ ${(b.maxY * 100).toFixed(0)} cm`,
        area: `${b.topArea.toFixed(1)} m² (${b.elems} 件)`,
        wp: '地下結構參考', src: 'BH13_軀體_20260103.ifc',
        desc: `真實 Revit 結構體（${b.elems} 件、${b.tris} 三角面），高程為真實 B5F(-17.6m)～B1F(-4.0m) 結構標高。`
      };
      grpBase.add(mesh);
      const edgeMat = makeLineMat(sp.edge, sp.edgeOp);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, sp.edgeAng), edgeMat);
      grpBase.add(edges);
      ifcBaseRecords.push({ mesh, edges, mat, edgeMat, baseColor: sp.color, baseOp: sp.op, baseEdgeOp: sp.edgeOp, key: sp.key });
    });

    // B2F~B5F real car ramps inside grpBase (also controlled by rampLegend!)
    {
      const key = 'ramp_car_b2b5';
      const geo = makeIfcGeometry(key, false);
      if (geo) {
        const meta = RAMP_META[key];
        const b = IFC.buckets[key];
        const mat = makeMat({ color: 0x9ca3af, roughness: 0.58, transparent: true, opacity: 0.92 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.userData = { type: 'ramp', key, meta, areaM2: b.topArea };
        grpBase.add(mesh);
        const edgeMat = makeLineMat(0xe2e8f0, 0.55);
        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 22), edgeMat);
        grpBase.add(edges);
        ifcRampRecords.push({ mesh, edges, mat, edgeMat, key, parentGrp: grpBase, meta, areaM2: b.topArea, elevColor: 0x9ca3af });
      }
    }

    // Subtle B1F excavation perimeter dashed line at GL-30
    const b1Pts = D.b1fLoop.concat([D.b1fLoop[0]]).map(p => new THREE.Vector3(p[0], -0.32, p[1]));
    grpBase.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(b1Pts), makeLineMat(0x64748b, 0.5)));
  }

  // ===== 4. BUILD REAL IFC 1F STRUCTURE (SLABS BY ELEVATION + BEAMS + 增築梁 + COLS) =====
  function rebuildIfc1F() {
    while (grpIfc1F.children.length) grpIfc1F.remove(grpIfc1F.children[0]);
    while (grpF1Cols.children.length) grpF1Cols.remove(grpF1Cols.children[0]);
    ifc1FRecords.length = 0;

    // 4A. Real IFC 1F slabs per elevation bucket
    Object.keys(IFC.buckets).forEach(key => {
      if (!key.startsWith('f1_slab_')) return;
      const sid = key.replace('f1_slab_', '');
      // Skip scooter roof slab here — built inside grpScooterRamp so it toggles with East Scooter Ramp!
      if (sid === 'GL+168~+25') return;
      const geo = makeIfcGeometry(key, true);
      if (!geo) return;
      const meta = ELEV_META[sid] || { label: sid, color: '#aaaaaa', wpColor: '#0077e6', y: 0, desc: '' };
      const b = IFC.buckets[key];
      const isTreePit = (sid === 'GL+15');
      const mat = makeMat({
        color: meta.color, roughness: 0.46, metalness: 0.04, transparent: true, opacity: 0.96,
        emissive: isTreePit ? '#2ecc71' : '#000000', emissiveIntensity: isTreePit ? 0.25 : 0
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData = { type: 'ifc1f_slab', sid, key, areaM2: b.topArea, elems: b.elems, minY: b.minY, maxY: b.maxY, meta };
      grpIfc1F.add(mesh);

      const edgeMat = makeLineMat(0xffffff, 0.72);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 22), edgeMat);
      grpIfc1F.add(edges);
      ifc1FRecords.push({ mesh, edges, mat, edgeMat, sid, key, isBeam: false, isBuildup: false, areaM2: b.topArea, meta });
    });

    // 4B. Real IFC 1F structural beams
    {
      const geo = makeIfcGeometry('f1_beams', true);
      if (geo) {
        const b = IFC.buckets['f1_beams'];
        const mat = makeMat({ color: 0xb0b8c5, roughness: 0.62, transparent: true, opacity: 0.96 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.userData = {
          type: 'ifc', key: 'f1_beams', title: '1F 結構大梁與反梁 (Revit 實模)', tag: '1F 結構梁', color: '#64748b',
          elev: `${(b.minY * 100).toFixed(0)} ~ ${(b.maxY * 100).toFixed(0)} cm`,
          area: `${b.topArea.toFixed(1)} m² (${b.elems} 支)`,
          wp: '梁頂隨相鄰降版施作防水', src: 'BH13_軀體_20260103.ifc',
          desc: '包含全案 1F 結構主次梁、西南 WB3 (+125/+145) 擋土反梁與 BC-0 (+155) 梁；梁頂與降版側壁高差即一次版防水立面施作處。'
        };
        grpIfc1F.add(mesh);
        const edgeMat = makeLineMat(0xe2e8f0, 0.45);
        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 28), edgeMat);
        grpIfc1F.add(edges);
        ifc1FRecords.push({ mesh, edges, mat, edgeMat, sid: 'BEAM', key: 'f1_beams', isBeam: true, isBuildup: false, areaM2: b.topArea });
      }
    }

    // 4C. Real IFC 1F 增築梁 (29 elements: BA-1/2/7/8, BC-0/8, BD-8, G2~G8, b9-2)
    {
      const geo = makeIfcGeometry('f1_buildup', true);
      if (geo) {
        const b = IFC.buckets['f1_buildup'];
        const mat = makeMat({ color: 0xf59e0b, roughness: 0.50, transparent: true, opacity: 0.96 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.userData = {
          type: 'ifc', key: 'f1_buildup', title: '1F 梁頂增築結構體 (增築1F_*)', tag: '梁頂增築', color: '#f59e0b',
          elev: `${(b.minY * 100).toFixed(0)} ~ ${(b.maxY * 100).toFixed(0)} cm`,
          area: `${b.topArea.toFixed(1)} m² (${b.elems} 件)`,
          wp: '增築立面與頂面防水上翻', src: 'BH13_軀體_20260103.ifc',
          desc: '包含 BA-1/2/7/8、BC-0(+194.5)、BC-8、BD-8、G2~G8 及 b9-2 等 1F 梁頂增築；增築區多位於室內外高差邊界，防水須連續包覆增築立面與頂面。'
        };
        grpIfc1F.add(mesh);
        const edgeMat = makeLineMat(0xffffff, 0.72);
        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 24), edgeMat);
        grpIfc1F.add(edges);
        ifc1FRecords.push({ mesh, edges, mat, edgeMat, sid: 'BUILDUP', key: 'f1_buildup', isBeam: false, isBuildup: true, areaM2: b.topArea });
      }
    }

    // 4D. Real IFC 1F Columns (31 solid RC columns — ON by default so every perimeter column & canopy support is true solid!)
    {
      const geo = makeIfcGeometry('f1_cols', true);
      if (geo) {
        const b = IFC.buckets['f1_cols'];
        const mat = makeMat({ color: 0x9aa4b2, roughness: 0.58, metalness: 0.04, transparent: true, opacity: 0.96 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.userData = {
          type: 'ifc', key: 'f1_cols', title: '1F 實心結構柱 (Revit 實模 31 支)', tag: '1F 實心柱', color: '#64748b',
          elev: 'GL+0/+40 ~ +460 cm', area: `${b.elems} 支`, wp: '柱邊防水上翻 30cm',
          src: 'BH13_軀體_20260103.ifc', desc: '1F 全部 31 支實心 RC 柱（含西汽車道階梯頂蓋支撐柱 #80142 與 1 軸柱）；室外柱位周邊均須施作聚脲防水上翻 ≥30cm。'
        };
        grpF1Cols.add(mesh);
        grpF1Cols.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 28), makeLineMat(0xe2e8f0, 0.58)));
      }
    }
  }

  // ===== 5. BUILD REAL IFC CAR RAMP, SCOOTER RAMP, DRAINS, CANOPY & RAMP WALLS =====
  function rebuildIfcRamps() {
    while (grpCarRamp.children.length) grpCarRamp.remove(grpCarRamp.children[0]);
    while (grpScooterRamp.children.length) grpScooterRamp.remove(grpScooterRamp.children[0]);
    while (grpClearance.children.length) grpClearance.remove(grpClearance.children[0]);
    // Keep only B2~B5 record in ifcRampRecords; rebuild 1F ramp records
    for (let i = ifcRampRecords.length - 1; i >= 0; i--) {
      if (ifcRampRecords[i].key !== 'ramp_car_b2b5') ifcRampRecords.splice(i, 1);
    }

    const addRampPart = (key, parentGrp, elevColor, applyZ, isEmissive) => {
      const geo = makeIfcGeometry(key, applyZ);
      if (!geo) return;
      const meta = RAMP_META[key];
      const b = IFC.buckets[key];
      const mat = makeMat({
        color: elevColor, roughness: 0.48, metalness: 0.06, transparent: true, opacity: 0.96,
        emissive: isEmissive ? meta.color : '#000000', emissiveIntensity: isEmissive ? 0.25 : 0
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData = { type: 'ramp', key, meta, areaM2: b.topArea };
      mesh.visible = rampVisible[key] !== false;
      parentGrp.add(mesh);

      const edgeMat = makeLineMat(0xffffff, 0.72);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 22), edgeMat);
      edges.visible = mesh.visible;
      parentGrp.add(edges);
      ifcRampRecords.push({ mesh, edges, mat, edgeMat, key, parentGrp, meta, areaM2: b.topArea, elevColor, isEmissive });
    };

    // West Car Ramp system
    addRampPart('ramp_car_1f_entry',     grpCarRamp, 0xe08a2e, false, false);
    addRampPart('ramp_car_1f_curve',     grpCarRamp, 0xc29336, false, false);
    addRampPart('ramp_car_canopy_slabs', grpCarRamp, 0x9b6bcc, true,  false);
    addRampPart('ramp_car_canopy_walls', grpCarRamp, 0xb589d6, true,  false);
    addRampPart('drain_1f',              grpCarRamp, 0x00e5ff, false, true);
    addRampPart('drain_b1f',             grpCarRamp, 0x00bcd4, false, true);

    // Real B1F ramp perimeter/side walls (put in grpCarRamp? Actually spans both west & east ramps; put in grpBase or dedicated)
    {
      const geo = makeIfcGeometry('ramp_walls', false);
      if (geo) {
        const b = IFC.buckets['ramp_walls'];
        const mat = makeMat({ color: 0x7c8594, roughness: 0.68, transparent: true, opacity: 0.65 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.userData = {
          type: 'ifc', key: 'ramp_walls', title: '車道側牆與擋土外牆 (B1F 實模)', tag: '車道側壁', color: '#7c8594',
          elev: `${(b.minY * 100).toFixed(0)} ~ ${(b.maxY * 100).toFixed(0)} cm`,
          area: `${b.elems} 道牆`, wp: '車道側壁防水上翻 ≥30cm', src: 'BH13_軀體_20260103.ifc',
          desc: '包圍西汽車道與東機車道之真實 B1F 擋土外牆及車道內側 RC 牆；露天段坡道防水須沿此側壁上翻並壓條收頭。'
        };
        grpCarRamp.add(mesh);
        const edgeMat = makeLineMat(0xdbeafe, 0.38);
        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 28), edgeMat);
        grpCarRamp.add(edges);
        ifcBaseRecords.push({ mesh, edges, mat, edgeMat, baseColor: 0x7c8594, baseOp: 0.65, baseEdgeOp: 0.38, key: 'ramp_walls' });
      }
    }

    // East Scooter Ramp system
    addRampPart('ramp_scooter_1f_open',  grpScooterRamp, 0x10b981, false, false);
    addRampPart('ramp_scooter_1f_under', grpScooterRamp, 0x0e93a8, false, false);
    addRampPart('ramp_scooter_curb',     grpScooterRamp, 0xc22b4a, true,  false);

    // East Scooter Roof Slab (#66630, GL+168~+25) inside grpScooterRamp AND also linked to ELEV_META['GL+168~+25']
    {
      const key = 'f1_slab_GL+168~+25';
      const geo = makeIfcGeometry(key, true);
      if (geo) {
        const meta = ELEV_META['GL+168~+25'];
        const b = IFC.buckets[key];
        const mat = makeMat({ color: meta.color, roughness: 0.46, transparent: true, opacity: 0.96 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.userData = { type: 'ifc1f_slab', sid: 'GL+168~+25', key, areaM2: b.topArea, elems: b.elems, minY: b.minY, maxY: b.maxY, meta };
        mesh.visible = rampVisible['ramp_scooter_curb'] !== false;
        grpScooterRamp.add(mesh);
        const edgeMat = makeLineMat(0xffffff, 0.78);
        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 22), edgeMat);
        edges.visible = mesh.visible;
        grpScooterRamp.add(edges);
        ifc1FRecords.push({ mesh, edges, mat, edgeMat, sid: 'GL+168~+25', key, isBeam: false, isBuildup: false, areaM2: b.topArea, meta, rampKey: 'ramp_scooter_curb' });
      }
    }

    // Optional West Car Ramp 2.2m Headroom Clearance Envelope (#79178)
    {
      const geo = makeIfcGeometry('ramp_car_clearance', false);
      if (geo) {
        const mat = makeMat({ color: 0x38bdf8, roughness: 0.3, transparent: true, opacity: 0.22, depthWrite: false });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.userData = {
          type: 'ifc', key: 'ramp_car_clearance', title: '西汽車道 2.2m 淨高檢討包絡面', tag: '淨高檢核', color: '#38bdf8',
          elev: '-215 ~ +248 cm (+220cm)', area: '447.55 m²', wp: '檢討保護層與梁底淨高',
          src: 'IFC #79178', desc: 'Revit 內建高於汽車道版面 2.20 m 之淨高檢討體，可用來檢核防水保護層／止滑層增厚後是否影響梁底淨高。'
        };
        grpClearance.add(mesh);
        grpClearance.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), makeLineMat(0x38bdf8, 0.65)));
      }
    }
  }

  // ===== 6. BUILD S207 + A107 1F WATERPROOFING OVERLAY POLYGONS (EXACT INDOOR/OUTDOOR SPLIT) =====
  const slabRecords = [];

  function buildSlopedOverlayGeo(loop, sid) {
    const pts2 = loop.map(p => new THREE.Vector2(p[0], p[1]));
    const tris = THREE.ShapeUtils.triangulateShape(pts2, []);
    const n = loop.length;
    const pos = [], idx = [];
    const lift = 0.035;
    for (let i = 0; i < n; i++) {
      const yTop = toWorldY(evalSlabY(sid, loop[i][0], loop[i][1])) + lift;
      pos.push(loop[i][0], yTop, loop[i][1]);
    }
    tris.forEach(t => idx.push(t[0], t[2], t[1]));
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
    const edgeMatWhite = makeLineMat(0xffffff, 0.65);

    D.slabs.forEach(sg => {
      // Skip procedural RAMP overlay — real IFC 3D ramps replace it!
      if (sg.Sid === 'RAMP') return;
      const meta = ELEV_META[sg.Sid] || { label: sg.Sid, color: '#aaaaaa', wpColor: '#0077e6', indoorColor: '#8e95a0', y: 0, desc: '' };
      const polys = sg.Polys || (sg.Loops || []).map(l => ({ o: l, h: [] }));

      polys.forEach(polyObj => {
        const loop = polyObj.o;
        if (!loop || loop.length < 3) return;
        const ud = { type: 'slab', sid: sg.Sid, status: sg.Status, areaM2: sg.AreaM2, meta };

        let capGeo;
        if (meta.sloped) {
          capGeo = buildSlopedOverlayGeo(loop, sg.Sid);
        } else {
          const shape = makeShapeFromPoly(polyObj);
          const yTop = toWorldY(meta.y) + 0.035;
          capGeo = new THREE.ShapeGeometry(shape);
          capGeo.rotateX(-Math.PI / 2);
          capGeo.translate(0, yTop, 0);
        }

        const mat = makeMat({
          color: meta.color, roughness: 0.42, metalness: 0.04, transparent: true, opacity: 0.90,
          polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3
        });
        const mesh = new THREE.Mesh(capGeo, mat);
        mesh.userData = ud;
        grpSlabs.add(mesh);

        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(capGeo, 20), edgeMatWhite);
        grpSlabs.add(edges);
        slabRecords.push({ mesh, edges, sid: sg.Sid, status: sg.Status, areaM2: sg.AreaM2, mat, meta });
      });
    });
  }

  // 6B. 簡報模式：S207 車道斜版 RS1 範圍（水平 247.55 m² × 斜長係數 1.014 = 250.96 m²）
  const grpRS1 = new THREE.Group();
  grpRS1.visible = false;
  scene.add(grpRS1);
  function rebuildRS1() {
    while (grpRS1.children.length) grpRS1.remove(grpRS1.children[0]);
    D.slabs.forEach(sg => {
      if (sg.Sid !== 'RAMP') return;
      (sg.Polys || []).forEach(polyObj => {
        const loop = polyObj.o;
        if (!loop || loop.length < 3) return;
        const geo = buildSlopedOverlayGeo(loop, 'RAMP');
        geo.translate(0, 0.04, 0);
        const mat = makeMat({ color: RS1_COLOR, roughness: 0.42, transparent: true, opacity: 0.92, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.userData = { type: 'ifc', key: 'rs1', title: '車道斜版 RS1（S207 範圍）', tag: 'PU 5mm', color: RS1_COLOR,
          elev: '1F → 地下室', area: '250.96 m²（水平 247.55 × 1.014）', wp: 'PU 5mm＋混凝土壓層 6cm', src: 'S207 115/10/02',
          desc: '西側 207.31 m²、東側 40.24 m²（水平投影）；斜長係數依汽車坡道坡度上限 1:6 取 1.014。' };
        grpRS1.add(mesh);
        grpRS1.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 20), makeLineMat(0xffffff, 0.8)));
      });
    });
  }

  // ===== 7. BUILD 3D VERTICAL WATERPROOFING INTERFACE RIBBONS (612 SEGMENTS) =====
  const ifaceGroups = {};

  function rebuildInterfaces() {
    while (grpIfaces.children.length) grpIfaces.remove(grpIfaces.children[0]);
    Object.keys(IFACE_META).forEach(cat => {
      const g = new THREE.Group();
      g.visible = ifaceVisible[cat];
      ifaceGroups[cat] = g;
      grpIfaces.add(g);
    });

    const buckets = {};
    Object.keys(IFACE_META).forEach(cat => buckets[cat] = { pos: [], linePos: [] });

    D.interfaces.forEach(it => {
      const cat = it[0];
      if (!buckets[cat]) return;
      const x1 = it[2], z1 = it[3], x2 = it[4], z2 = it[5];
      let yLo1 = toWorldY(it[6]), yHi1 = toWorldY(it[7]);
      let yLo2 = toWorldY(it[8]), yHi2 = toWorldY(it[9]);
      if (Math.abs(yHi1 - yLo1) < 0.22) yHi1 = yLo1 + 0.28 * Math.min(zScale, 1.6);
      if (Math.abs(yHi2 - yLo2) < 0.22) yHi2 = yLo2 + 0.28 * Math.min(zScale, 1.6);
      const eps = 0.04;
      const b = buckets[cat];
      b.pos.push(
        x1, yLo1 + eps, z1,  x2, yLo2 + eps, z2,  x2, yHi2 + eps, z2,
        x1, yLo1 + eps, z1,  x2, yHi2 + eps, z2,  x1, yHi1 + eps, z1
      );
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
        color: meta.color, emissive: meta.color, emissiveIntensity: 0.38,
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
      ifaceGroups[cat].add(new THREE.LineSegments(lGeo, new THREE.LineBasicMaterial({ color: meta.color, clippingPlanes: clipPlanes })));
    });
  }

  // ===== 8. BUILD ORIGINAL SOIL ZONE + EXACT IFC STRUCTURAL GRIDS + A107 1F EXTERIOR WALLS =====
  function buildContextLayers() {
    // Original soil ring (siteLoop with b1fLoop hole) — 免做防水區 1,255.46 m²
    const sShape = new THREE.Shape();
    D.siteLoop.forEach((p, idx) => { if (idx === 0) sShape.moveTo(p[0], -p[1]); else sShape.lineTo(p[0], -p[1]); });
    sShape.closePath();
    const bHole = new THREE.Path();
    D.b1fLoop.forEach((p, idx) => { if (idx === 0) bHole.moveTo(p[0], -p[1]); else bHole.lineTo(p[0], -p[1]); });
    bHole.closePath();
    sShape.holes.push(bHole);

    const sGeo = new THREE.ShapeGeometry(sShape);
    sGeo.rotateX(-Math.PI / 2);
    const sMesh = new THREE.Mesh(sGeo, makeMat({ color: 0x30d158, transparent: true, opacity: 0.32, roughness: 0.9 }));
    sMesh.position.y = -0.26;
    sMesh.userData = {
      type: 'slab', sid: '原土層', status: 'SOIL', areaM2: 1255.46,
      meta: { label: '地下室開挖線外原土層', color: '#30d158', desc: '位於 B1F 地下室開挖線外至地界（含北側 10M 開放空間與 5 座花台北半部），下方為原土層 → 免做防水、免二次版！' }
    };
    grpSoil.add(sMesh);
    const sitePts = D.siteLoop.concat([D.siteLoop[0]]).map(p => new THREE.Vector3(p[0], -0.20, p[1]));
    grpSoil.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(sitePts), makeLineMat(0x4ade80, 0.9)));
    grpSoil.visible = false;

    // Exact IFC Structural Grids (1~8, A~D) at BBS level (-20.6m)
    const gridMat = new THREE.LineDashedMaterial({ color: 0x9aa4b2, dashSize: 1.4, gapSize: 0.8, transparent: true, opacity: 0.55 });
    const yG = -20.6;
    const gxList = (IFC.gridsX && IFC.gridsX.length) ? IFC.gridsX : D.gridsX;
    const gzList = (IFC.gridsZ && IFC.gridsZ.length) ? IFC.gridsZ : D.gridsZ;

    function makeBubble(text, x, y, z) {
      const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
      const ctx = cv.getContext('2d');
      ctx.beginPath(); ctx.arc(64, 64, 52, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(20,24,32,0.88)'; ctx.fill();
      ctx.lineWidth = 6; ctx.strokeStyle = '#e5e7eb'; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 54px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(text, 64, 67);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true }));
      sp.position.set(x, y, z); sp.scale.set(2.8, 2.8, 1);
      return sp;
    }

    gxList.forEach(gx => {
      const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(gx.x, yG, -22), new THREE.Vector3(gx.x, yG, 21)]), gridMat);
      ln.computeLineDistances(); grpGrids.add(ln);
      grpGrids.add(makeBubble(gx.lbl, gx.x, yG + 0.5, -23.5));
      grpGrids.add(makeBubble(gx.lbl, gx.x, yG + 0.5, 22.5));
    });
    gzList.forEach(gz => {
      const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-48, yG, gz.z), new THREE.Vector3(48, yG, gz.z)]), gridMat);
      ln.computeLineDistances(); grpGrids.add(ln);
      grpGrids.add(makeBubble(gz.lbl, -49.5, yG + 0.5, gz.z));
      grpGrids.add(makeBubble(gz.lbl, 49.5, yG + 0.5, gz.z));
    });
  }

  // ===== 8B. 1F SCHEMATIC RC CURB + COMPLETED CURTAIN WALL/WINDOW + PRIMARY-SLAB WP ROLL-UP =====
  // Real field sequence:
  //   Step 1 (grpCurb):    一次吊模 RC 止水墩先已完成（示意寬 15cm × 可調高 5~25cm，實際尺寸待會圖定案）
  //   Step 2 (grpCurtain): 帷幕／落地窗框與下緣泥漿崁縫(3cm)坐落於止水墩上已完成（早於一次版防水）
  //   Step 3 (grpCurbWp):  一次版防水(5mm PU/聚脲)由室外一次版連續滾塗上翻降版側壁＋止水墩外側，陰角內滾 R 角並收頭於窗框崁縫處
  const CURB_W = 0.15;     // 示意止水墩寬度 15 cm
  const GROUT_H = 0.03;    // 下緣泥漿崁縫高 3 cm（防水上翻收頭線）
  const SILL_H = 0.07;     // 窗框下橫料高 7 cm
  const CURTAIN_H = 2.00;  // 帷幕／落地窗剖切示意總高 2.0 m

  function pip(pt, loop) {
    let c = false;
    for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
      const [xi, zi] = loop[i], [xj, zj] = loop[j];
      if (((zi > pt[1]) !== (zj > pt[1])) && (pt[0] < (xj - xi) * (pt[1] - zi) / (zj - zi) + xi)) c = !c;
    }
    return c;
  }
  function slabElevAtStatus(x, z, targetStatus) {
    for (const sg of D.slabs) {
      if (sg.Status !== targetStatus || sg.Sid === 'RAMP') continue;
      for (const pl of (sg.Polys || [])) {
        if (pip([x, z], pl.o)) {
          let inHole = false;
          if (pl.h) {
            for (const hl of pl.h) { if (pip([x, z], hl)) { inHole = true; break; } }
          }
          if (!inHole) return evalSlabY(sg.Sid, x, z);
        }
      }
    }
    return null;
  }
  function indoorElevAt(x, z) {
    return slabElevAtStatus(x, z, 'INDOOR');
  }
  function outdoorElevAt(x, z) {
    return slabElevAtStatus(x, z, 'WP_OUTDOOR');
  }

  function pushQuad(arr, a, b, c, d) {
    arr.push(
      a[0], a[1], a[2],  b[0], b[1], b[2],  c[0], c[1], c[2],
      a[0], a[1], a[2],  c[0], c[1], c[2],  d[0], d[1], d[2]
    );
  }
  function pushBoxPrism(arr, cx, cy, cz, w, h, d, ux, uz, nx, nz) {
    const hw = w * 0.5, hh = h * 0.5, hd = d * 0.5;
    const pt = (su, sy, sn) => [
      cx + ux * (su * hw) + nx * (sn * hd),
      cy + sy * hh,
      cz + uz * (su * hw) + nz * (sn * hd)
    ];
    const p000 = pt(-1, -1, -1), p100 = pt(1, -1, -1), p101 = pt(1, -1, 1), p001 = pt(-1, -1, 1);
    const p010 = pt(-1,  1, -1), p110 = pt(1,  1, -1), p111 = pt(1,  1, 1), p011 = pt(-1,  1, 1);
    pushQuad(arr, p000, p100, p110, p010); // outer
    pushQuad(arr, p101, p001, p011, p111); // inner
    pushQuad(arr, p010, p110, p111, p011); // top
    pushQuad(arr, p001, p101, p100, p000); // bottom
    pushQuad(arr, p001, p000, p010, p011); // start cap
    pushQuad(arr, p100, p101, p111, p110); // end cap
  }
  function makeMergedMesh(posArr, mat, ud) {
    if (!posArr.length) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(posArr, 3));
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    if (ud) mesh.userData = ud;
    return mesh;
  }

  let curtainGlassMatRef = null;
  function rebuildF1CurbAndCurtain() {
    while (grpCurb.children.length) grpCurb.remove(grpCurb.children[0]);
    while (grpCurtain.children.length) grpCurtain.remove(grpCurtain.children[0]);
    while (grpCurbWp.children.length) grpCurbWp.remove(grpCurbWp.children[0]);

    const A107 = window.BH13_A107;
    if (!A107) return;

    const curbPos = [], curbTopLines = [];
    const groutPos = [], framePos = [], glassPos = [];
    const wallPos = [], wallEdgeLines = [];
    const doorFramePos = [], doorGlassPos = [];
    const wpOuterPos = [], wpTopLines = [], wpInnerPos = [], wpWallPos = [];

    const curbCm = Math.round(curbH * 100);
    const WALL_T = 0.20, WALL_H = 1.80, WALL_WP_UP = 0.30;

    // Helper: sample indoor SL & outdoor primary-slab elevation on either side of a real A107 span
    function sampleElevs(mx, mz, nx, nz) {
      let eIn = indoorElevAt(mx + nx * 0.45, mz + nz * 0.45);
      if (eIn === null) eIn = indoorElevAt(mx + nx * 0.95, mz + nz * 0.95);
      if (eIn === null) eIn = indoorElevAt(mx + nx * 0.20, mz + nz * 0.20);
      if (eIn === null) eIn = 1.35;

      let eOut = outdoorElevAt(mx - nx * 0.50, mz - nz * 0.50);
      if (eOut === null) eOut = outdoorElevAt(mx - nx * 0.25, mz - nz * 0.25);
      if (eOut === null) eOut = outdoorElevAt(mx - nx * 1.15, mz - nz * 1.15);
      const hasOutdoorWp = (eOut !== null);
      if (eOut === null || eOut > eIn) eOut = eIn;
      return { eIn, eOut, hasOutdoorWp };
    }

    // ---- PART A: REAL A107 CURTWALL + WINDOW SPANS (Gets Step 1 RC Curb + Step 2 Window/Curtain + Step 3 WP Roll-Up!) ----
    const glazedSpans = (A107.curtains || []).concat(A107.windows || []);
    let glazedLen = 0;

    glazedSpans.forEach(s => {
      const x1 = s[0], z1 = s[1], x2 = s[2], z2 = s[3], nx = s[4], nz = s[5];
      const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
      if (len < 0.08) return;
      glazedLen += len;
      const ux = dx / len, uz = dz / len;
      const mx = (x1 + x2) * 0.5, mz = (z1 + z2) * 0.5;
      const { eIn, eOut, hasOutdoorWp } = sampleElevs(mx, mz, nx, nz);

      const yIn      = toWorldY(eIn) + 0.012;
      const yCurbTop = toWorldY(eIn + curbH) + 0.012;
      const yGrout   = toWorldY(eIn + curbH + GROUT_H) + 0.012;
      const ySillTop = toWorldY(eIn + curbH + GROUT_H + SILL_H) + 0.012;
      const yTop     = toWorldY(eIn + curbH + CURTAIN_H) + 0.012;
      const yTopRailBot = yTop - 0.06;
      const yOut     = toWorldY(eOut) + 0.042;

      const halfW = CURB_W * 0.5;
      // Outer face = centerline - n * halfW; Inner face = centerline + n * halfW
      const ox1 = x1 - nx * halfW, oz1 = z1 - nz * halfW;
      const ox2 = x2 - nx * halfW, oz2 = z2 - nz * halfW;
      const ix1 = x1 + nx * halfW, iz1 = z1 + nz * halfW;
      const ix2 = x2 + nx * halfW, iz2 = z2 + nz * halfW;

      // Step 1: Solid Schematic RC Curb centered on the real window/curtain line
      pushBoxPrism(curbPos, mx, (yIn + yCurbTop) * 0.5, mz, len + 0.02, yCurbTop - yIn, CURB_W, ux, uz, nx, nz);
      curbTopLines.push(ox1, yCurbTop + 0.006, oz1, ox2, yCurbTop + 0.006, oz2);
      curbTopLines.push(ix1, yCurbTop + 0.006, iz1, ix2, yCurbTop + 0.006, iz2);

      // Step 2a: Mortar grout seam (3cm) sitting on top of RC curb
      pushBoxPrism(groutPos, mx, (yCurbTop + yGrout) * 0.5, mz, len + 0.01, yGrout - yCurbTop, CURB_W - 0.03, ux, uz, nx, nz);

      // Step 2b: Metallic window/curtain frame (sill rail + cutaway top rail + end & intermediate mullions)
      pushBoxPrism(framePos, mx, (yGrout + ySillTop) * 0.5, mz, len + 0.01, ySillTop - yGrout, CURB_W - 0.04, ux, uz, nx, nz);
      pushBoxPrism(framePos, mx, (yTopRailBot + yTop) * 0.5, mz, len + 0.01, yTop - yTopRailBot, CURB_W - 0.04, ux, uz, nx, nz);

      // Vertical mullions: end posts + intermediate posts every ~1.6m
      const nBays = Math.max(1, Math.round(len / 1.65));
      for (let k = 0; k <= nBays; k++) {
        // Avoid doubled end posts on tiny curved segments (<0.7m)
        if (len < 0.75 && k === 1) continue;
        const t = k / nBays;
        const px = x1 + dx * t, pz = z1 + dz * t;
        pushBoxPrism(framePos, px, (ySillTop + yTopRailBot) * 0.5, pz, 0.065, yTopRailBot - ySillTop, CURB_W - 0.03, ux, uz, nx, nz);
      }

      // Step 2c: Translucent glass pane centered on window/curtain line
      pushQuad(glassPos, [x1, ySillTop, z1], [x2, ySillTop, z2], [x2, yTopRailBot, z2], [x1, yTopRailBot, z1]);

      // Step 3a: Outdoor 1F primary-slab waterproofing rolling up drop wall + RC curb outer face to grout seam!
      const wOff = halfW + 0.022;
      const wx1 = x1 - nx * wOff, wz1 = z1 - nz * wOff;
      const wx2 = x2 - nx * wOff, wz2 = z2 - nz * wOff;
      const yWpTop = yGrout;
      pushQuad(wpOuterPos, [wx1, yOut, wz1], [wx2, yOut, wz2], [wx2, yWpTop, wz2], [wx1, yWpTop, wz1]);
      // Top return lip into mortar grout joint
      pushQuad(wpOuterPos, [wx1, yWpTop, wz1], [wx2, yWpTop, wz2], [ox2 + nx * 0.02, yWpTop, oz2 + nz * 0.02], [ox1 + nx * 0.02, yWpTop, oz1 + nz * 0.02]);
      wpTopLines.push(wx1, yWpTop + 0.008, wz1, wx2, yWpTop + 0.008, wz2);

      if (hasOutdoorWp) {
        const rOff = wOff + 0.055, lapOff = wOff + 0.28;
        const rx1 = x1 - nx * rOff, rz1 = z1 - nz * rOff, rx2 = x2 - nx * rOff, rz2 = z2 - nz * rOff;
        const lx1 = x1 - nx * lapOff, lz1 = z1 - nz * lapOff, lx2 = x2 - nx * lapOff, lz2 = z2 - nz * lapOff;
        pushQuad(wpOuterPos, [rx1, yOut, rz1], [rx2, yOut, rz2], [wx2, yOut + 0.055, wz2], [wx1, yOut + 0.055, wz1]);
        pushQuad(wpOuterPos, [lx1, yOut, lz1], [lx2, yOut, lz2], [rx2, yOut, rz2], [rx1, yOut, rz1]);
      }

      // Step 3b: Indoor aqueous PU corner upturn (東源 09-02-07)
      const inOff = halfW + 0.016, inLap = halfW + 0.16;
      const ax1 = x1 + nx * inOff, az1 = z1 + nz * inOff, ax2 = x2 + nx * inOff, az2 = z2 + nz * inOff;
      const bx1 = x1 + nx * inLap, bz1 = z1 + nz * inLap, bx2 = x2 + nx * inLap, bz2 = z2 + nz * inLap;
      pushQuad(wpInnerPos, [ax2, yIn + 0.02, az2], [ax1, yIn + 0.02, az1], [ax1, yCurbTop, az1], [ax2, yCurbTop, az2]);
      pushQuad(wpInnerPos, [ax1, yIn + 0.02, az1], [ax2, yIn + 0.02, az2], [bx2, yIn + 0.02, bz2], [bx1, yIn + 0.02, bz1]);
    });

    // ---- PART B: REAL A107 EXTERIOR SOLID RC WALLS (Solid concrete wall + 30cm outdoor WP upturn, NO glass/curb!) ----
    let wallLen = 0;
    (A107.walls || []).forEach(s => {
      const x1 = s[0], z1 = s[1], x2 = s[2], z2 = s[3], nx = s[4], nz = s[5];
      const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
      if (len < 0.12) return;
      wallLen += len;
      const ux = dx / len, uz = dz / len;
      const mx = (x1 + x2) * 0.5, mz = (z1 + z2) * 0.5;
      const { eIn, eOut } = sampleElevs(mx, mz, nx, nz);

      const yIn = toWorldY(eIn) + 0.01;
      const yW  = toWorldY(eIn + WALL_H) + 0.01;
      const yOut = toWorldY(eOut) + 0.042;
      const yWpTop = toWorldY(eIn + WALL_WP_UP) + 0.01;

      pushBoxPrism(wallPos, mx, (yIn + yW) * 0.5, mz, len + 0.02, yW - yIn, WALL_T, ux, uz, nx, nz);
      wallEdgeLines.push(x1 - nx * WALL_T * 0.5, yW, z1 - nz * WALL_T * 0.5, x2 - nx * WALL_T * 0.5, yW, z2 - nz * WALL_T * 0.5);
      wallEdgeLines.push(x1 + nx * WALL_T * 0.5, yW, z1 + nz * WALL_T * 0.5, x2 + nx * WALL_T * 0.5, yW, z2 + nz * WALL_T * 0.5);

      // Direct 30cm outdoor waterproofing roll-up onto RC wall outer face
      const wOff = WALL_T * 0.5 + 0.02;
      pushQuad(
        wpWallPos,
        [x1 - nx * wOff, yOut,   z1 - nz * wOff],
        [x2 - nx * wOff, yOut,   z2 - nz * wOff],
        [x2 - nx * wOff, yWpTop, z2 - nz * wOff],
        [x1 - nx * wOff, yWpTop, z1 - nz * wOff]
      );
    });

    // ---- PART C: REAL A107 EXTERIOR DOORS / SHOP ENTRANCES (Door frame flush on SL, NO raised RC curb!) ----
    (A107.doors || []).forEach(s => {
      const x1 = s[0], z1 = s[1], x2 = s[2], z2 = s[3], nx = s[4], nz = s[5];
      const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
      if (len < 0.50) return;
      const ux = dx / len, uz = dz / len;
      const mx = (x1 + x2) * 0.5, mz = (z1 + z2) * 0.5;
      const { eIn } = sampleElevs(mx, mz, nx, nz);

      const yIn = toWorldY(eIn) + 0.015;
      const yHead = toWorldY(eIn + 2.10) + 0.015;
      // Flush threshold strip (amber-bronze marker showing NO raised RC curb —地鉸鏈/刮泥墊區!)
      pushBoxPrism(doorFramePos, mx, yIn + 0.015, mz, len, 0.03, 0.14, ux, uz, nx, nz);
      // Left & right jambs + top transom
      pushBoxPrism(doorFramePos, x1, (yIn + yHead) * 0.5, z1, 0.08, yHead - yIn, 0.12, ux, uz, nx, nz);
      pushBoxPrism(doorFramePos, x2, (yIn + yHead) * 0.5, z2, 0.08, yHead - yIn, 0.12, ux, uz, nx, nz);
      pushBoxPrism(doorFramePos, mx, yHead - 0.04, mz, len + 0.08, 0.08, 0.12, ux, uz, nx, nz);
      // Subtle translucent amber-tinted door glass so entrances are visually distinct from fixed windows
      pushQuad(doorGlassPos, [x1, yIn + 0.03, z1], [x2, yIn + 0.03, z2], [x2, yHead - 0.08, z2], [x1, yHead - 0.08, z1]);
    });

    // ---- Mount Step 1: Schematic RC Curb (ONLY under real A107 windows & curtain walls!) ----
    const curbMat = makeMat({ color: 0xe7e5e4, roughness: 0.78, metalness: 0.02, transparent: true, opacity: 0.98 });
    const curbMesh = makeMergedMesh(curbPos, curbMat, {
      type: 'curb_rc',
      tag: 'Step 1｜示意 RC 止水墩',
      color: '#f97316',
      title: `1F 一次吊模 RC 止水墩（示意高 ${curbCm} cm × 寬 15 cm）`,
      elev: `示意高 ${curbCm} cm`,
      area: `A107 真實落地窗＋帷幕線 ${glazedLen.toFixed(1)} m`,
      wp: '早於帷幕與一次版防水完成（避開柱位與門扇）',
      src: 'A107_1151125 DXF 實圖定位＋示意尺寸',
      desc: `精準依 A107 實圖僅建置於落地窗（W35~W43/W13/DW4）與曲線帷幕（W44）下緣，完全避開 RC 柱、RC 實牆與通行門扇！目前以高 ${curbCm} cm 示意（可於圖層頁拉桿調 5~25 cm），`
    });
    if (curbMesh) grpCurb.add(curbMesh);
    if (curbTopLines.length) {
      const lGeo = new THREE.BufferGeometry();
      lGeo.setAttribute('position', new THREE.Float32BufferAttribute(curbTopLines, 3));
      grpCurb.add(new THREE.LineSegments(lGeo, makeLineMat(0xf97316, 0.95)));
    }

    // ---- Mount Step 2: Real A107 Curtain Walls, Windows, Solid RC Walls, & Doors ----
    const groutMat = makeMat({ color: 0x78716c, roughness: 0.90, metalness: 0.0 });
    const frameMat = makeMat({ color: 0x334155, roughness: 0.36, metalness: 0.45 });
    const glassMat = makeMat({ color: 0x7dd3fc, roughness: 0.14, metalness: 0.15, transparent: true, opacity: 0.26, depthWrite: false });
    curtainGlassMatRef = glassMat;
    const curtainUd = {
      type: 'curtain_frame',
      tag: 'Step 2｜帷幕／落地窗已完成',
      color: '#38bdf8',
      title: '1F 帷幕／落地窗框＋下緣泥漿崁縫（A107 實圖定位）',
      elev: `坐落於止水墩頂 (+${curbCm} cm)＋崁縫 3 cm`,
      area: `真實窗牆總長 ${glazedLen.toFixed(1)} m`,
      wp: '於一次版防水進場前完成立框崁縫',
      src: 'A107_1151125 DXF (CURTWALL + WINDOW)',
      desc: '依 A107 建築圖真實窗位繪製，呈現正常工進：1F 一次版防水進場前，止水墩與帷幕／落地窗框均已安裝固定並完成泥漿崁縫，防水即滾塗上翻至本窗框崁縫線收頭。'
    };
    const mGrout = makeMergedMesh(groutPos, groutMat, curtainUd);
    const mFrame = makeMergedMesh(framePos, frameMat, curtainUd);
    const mGlass = makeMergedMesh(glassPos, glassMat, curtainUd);
    if (mGrout) grpCurtain.add(mGrout);
    if (mFrame) grpCurtain.add(mFrame);
    if (mGlass) grpCurtain.add(mGlass);

    // Solid exterior RC walls (A107 WALL layer)
    const wallMat = makeMat({ color: 0xcbd5e1, roughness: 0.85, metalness: 0.02, transparent: true, opacity: 0.86 });
    const mWall = makeMergedMesh(wallPos, wallMat, {
      type: 'ifc',
      tag: 'A107 1F 實牆',
      color: '#94a3b8',
      title: '1F 建築外實牆（核心筒／大廳南側圓牆／店鋪實牆）',
      elev: '1F 結構面＋剖切示意高 180 cm',
      area: `外牆實牆總長 ${wallLen.toFixed(1)} m`,
      wp: '一次版防水直接上翻 RC 實牆 30 cm',
      src: 'A107_1151125 DXF (WALL)',
      desc: '依 A107 建築圖提取之 1F 室外 RC 實牆（非玻璃帷幕，亦非柱體），一次版防水直接沿實牆外側垂直上翻 30 cm 收頭。'
    });
    if (mWall) grpCurtain.add(mWall);
    if (wallEdgeLines.length) {
      const weGeo = new THREE.BufferGeometry();
      weGeo.setAttribute('position', new THREE.Float32BufferAttribute(wallEdgeLines, 3));
      grpCurtain.add(new THREE.LineSegments(weGeo, makeLineMat(0x64748b, 0.55)));
    }

    // Exterior doors / shop entrances (NO raised RC curb!)
    const doorFrameMat = makeMat({ color: 0xd97706, roughness: 0.42, metalness: 0.35 });
    const doorGlassMat = makeMat({ color: 0xfbbf24, roughness: 0.20, transparent: true, opacity: 0.16, depthWrite: false });
    const doorUd = {
      type: 'curtain_frame',
      tag: '通行門扇（無凸起止水墩）',
      color: '#f59e0b',
      title: '1F 出入口大門／店鋪門／摺疊落地門（不設凸起止水墩）',
      elev: '門檻順平結構面（配地鉸鏈／刮泥墊）',
      area: '含 W53 主入口、D11 店鋪門、DW3 開門段',
      wp: '改採室外降版／刮泥墊防水＋室內斷水硬底',
      src: 'A107 + A7-19 / A7-24 / AH2 SOP',
      desc: '通行門扇與店鋪出入口有 DORMA-80V 地鉸鏈、刮泥墊與無障礙動線要求，絕不可施作凸起 RC 止水墩；須靠室外降版截水溝、刮泥墊坑防水上翻與室內第一片石材斷水硬底防滲。'
    };
    const mDFrame = makeMergedMesh(doorFramePos, doorFrameMat, doorUd);
    const mDGlass = makeMergedMesh(doorGlassPos, doorGlassMat, doorUd);
    if (mDFrame) grpCurtain.add(mDFrame);
    if (mDGlass) grpCurtain.add(mDGlass);

    // ---- Mount Step 3: 1F Primary-Slab Waterproofing Roll-Up onto RC Curb + RC Wall ----
    const wpOuterMat = makeMat({
      color: 0x00c8ff, emissive: 0x0088ee, emissiveIntensity: 0.28,
      roughness: 0.32, metalness: 0.05, transparent: true, opacity: 0.94,
      polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3
    });
    const wpOuterMesh = makeMergedMesh(wpOuterPos, wpOuterMat, {
      type: 'curb_wp',
      tag: 'Step 3｜防水滾塗上翻止水墩',
      color: '#00c8ff',
      title: '1F 一次版防水上翻止水墩外側（聚脲 2mm）',
      elev: `由室外一次版連續上翻至止水墩頂＋崁縫 (+${curbCm + 3} cm)`,
      area: `落地窗／帷幕防水上翻總長 ${glazedLen.toFixed(1)} m`,
      wp: '收頭於窗框下緣泥漿崁縫處',
      src: '東源標準圖 09-02-07 (CE-QA-C-01-F504)',
      desc: '檢討重點介面！止水墩與帷幕門窗皆完成後，1F 室外一次版防水自版面起經陰角內滾 R 角，連續滾塗上翻過高低差降版側壁與止水墩外側立面，密實收頭於窗框下緣泥漿崁縫處。'
    });
    if (wpOuterMesh) grpCurbWp.add(wpOuterMesh);

    if (wpTopLines.length) {
      const wGeo = new THREE.BufferGeometry();
      wGeo.setAttribute('position', new THREE.Float32BufferAttribute(wpTopLines, 3));
      grpCurbWp.add(new THREE.LineSegments(wGeo, makeLineMat(0x7df9ff, 1.0)));
    }

    const wpWallMat = makeMat({
      color: 0x0284c7, emissive: 0x0369a1, emissiveIntensity: 0.20,
      roughness: 0.38, transparent: true, opacity: 0.90,
      polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3
    });
    const wpWallMesh = makeMergedMesh(wpWallPos, wpWallMat, {
      type: 'curb_wp',
      tag: '實牆外牆上翻 30cm',
      color: '#0284c7',
      title: '1F 建築實牆外側防水上翻 30 cm',
      elev: '由室外一次版連續上翻實牆外側 30 cm',
      area: `1F 實牆上翻總長 ${wallLen.toFixed(1)} m`,
      wp: '直接於 RC 實牆外側滿刷／噴塗上翻 30 cm',
      src: 'A107 WALL + 一次版防水規範',
      desc: '1F 非門窗區之 RC 實牆外側，一次版聚脲／PU 防水由室外地坪連續垂直上翻 30 cm 收頭。'
    });
    if (wpWallMesh) grpCurbWp.add(wpWallMesh);

    const wpInnerMat = makeMat({
      color: 0xa855f7, emissive: 0x7e22ce, emissiveIntensity: 0.22,
      roughness: 0.42, transparent: true, opacity: 0.86,
      polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3
    });
    const wpInnerMesh = makeMergedMesh(wpInnerPos, wpInnerMat, {
      type: 'curb_wp',
      tag: '室內陰角水性 PU',
      color: '#a855f7',
      title: '止水墩室內側陰角水性 PU 上翻（東源 09-02-07 建設新增）',
      elev: `室內 1F 結構面＋上翻止水墩內側 ${curbCm} cm`,
      area: '1F 落地窗／帷幕室內側陰角加強帶',
      wp: '雙道防線＋配合第一片石材斷水硬底',
      src: '東源 09-02-07 + AH2 VIP 五道斷水',
      desc: '依東源 09-02-07 規定，於止水墩室內側地坪陰角增設水性 PU 上翻至止水墩內側，並搭配 AH2 第一片石材斷水硬底，雙重防堵室內滲水與石材返鹼。'
    });
    if (wpInnerMesh) grpCurbWp.add(wpInnerMesh);
  }

  // ===== 8B. 1F 建築完成模型：2FL 梁版 (IFC 實模) + A107 全高 RC 外牆／落地窗／帷幕／門扇 =====
  //   上緣高程由 tools/build_1f_arch.py 依每段正上方 2FL 梁底／2F 版底 (+585，依建築剖面 2F +600) 計算；
  //   下緣取 S207 室內樓板高程 (indoorElevAt)。中央曲線大廳屋頂 IFC 無構件 → 示意版 (可關閉)。
  const ARCH = window.BH13_1F_ARCH || null;
  const grpArch      = new THREE.Group(); // 1F 牆＋門窗＋帷幕
  const grpArchRoof  = new THREE.Group(); // 2FL 梁＋2F 樓板＋大廳示意屋頂
  const GLB1F = window.BH13_1F_GLB || null;
  const grpArchGlb   = new THREE.Group(); // 1F 門窗與 RC 牆體（bh13-3d-G0758 GLB 對位；已移除外牆包版）
  const grpLobbySteel = new THREE.Group(); // 中央曲線大廳鋼構（S207/S208/S911 SC1/SC2/BR1/SJ1/DS1）＋全高帷幕＋A724 主入口門
  scene.add(grpArch, grpArchRoof, grpArchGlb, grpLobbySteel);
  grpArch.visible = false;
  grpArchRoof.visible = false;
  grpArchGlb.visible = false;
  grpLobbySteel.visible = false;
  const GLB_STYLE = {
    glass:        { color: 0x2b4a63, opacity: 0.78, roughness: 0.06, metalness: 0.35, glass: true },  // 同 G0758 原材質：深藍灰玻璃（原為不透明）
    lobby_canopy: { metalness: 0.18, roughness: 0.42 },
    lobby_roof:   { roughness: 0.8 },
    dark:         { metalness: 0.15, roughness: 0.45 },
    rcwall:       { roughness: 0.82 },
    door:         { roughness: 0.5 },
    stair:        { roughness: 0.75 },
    misc:         { roughness: 0.4 }
  };
  function rebuildArchGlb() {
    while (grpArchGlb.children.length) grpArchGlb.remove(grpArchGlb.children[0]);
    if (!GLB1F) return;
    const sc = GLB1F.meta.scale || 0.002;
    Object.keys(GLB1F.buckets).forEach(key => {
      const bk = GLB1F.buckets[key];
      const bin = atob(bk.b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const i16 = new Int16Array(bytes.buffer);
      const arr = new Float32Array(i16.length);
      for (let i = 0; i < i16.length; i += 3) {
        arr[i] = i16[i] * sc; arr[i + 1] = toWorldY(i16[i + 1] * sc); arr[i + 2] = i16[i + 2] * sc;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      geo.computeVertexNormals();
      const st = GLB_STYLE[key] || {};
      const mat = makeMat({
        color: st.color !== undefined ? st.color : bk.color,
        roughness: st.roughness !== undefined ? st.roughness : 0.6,
        metalness: st.metalness || 0.02,
        transparent: !!st.glass, opacity: st.glass ? st.opacity : 1,
        depthWrite: !st.glass
      });
      const mesh = new THREE.Mesh(geo, mat);
      if (st.glass) mesh.renderOrder = 10;   // 玻璃最後畫：否則後方構件會蓋掉玻璃（玻璃不寫深度）
      const isLobbyTop = key === 'lobby_canopy' || key === 'lobby_roof';
      mesh.userData = {
        type: 'ifc', tag: isLobbyTop ? '中央大廳上方包版' : '1F 門窗與 RC 牆', color: '#' + mat.color.getHexString(),
        title: isLobbyTop ? `${bk.label}（${bk.mats.join('、')}）` : `1F ${bk.label}（${bk.mats.join('、')}）`,
        elev: isLobbyTop ? 'GL +685 ～ +905 cm（中央大廳雙翼雨遮＋圓筒屋頂）' : `原尺寸；棟內於 2F 版底 +${Math.round(GLB1F.meta.cut * 100)} cm 截切`,
        area: `${bk.tris.toLocaleString()} 三角面`, wp: key === 'glass' || key === 'dark' ? '框下崁縫為防水收頭' : (key === 'rcwall' ? '防水直接施作於 RC 牆面' : (isLobbyTop ? '高處造型雨遮，不影響 1F 防水施作' : '—')),
        src: 'bh13-3d-G0758 / bh13.glb（已移除 A／B 棟外牆包版，保留中央大廳上方包版）',
        desc: isLobbyTop
          ? '中央曲線大廳上方圓筒造型包版與兩側弧形雨遮（Y ≥ +685 cm），位於高處不影響 1F 防水施作，予以保留呈現大廳整體輪廓。'
          : 'GLB 建築模型 1F 門窗與 RC 牆構件，平面以 A107 外牆線＋柱位最小平方對位（旋轉 59.83°）。A／B 棟外牆包版（石材、外牆磚、玫瑰金鋁包板、外牆飾條、欄杆）已依現場施工順序移除，防水施作於裸露 RC 柱梁牆面。'
      };
      grpArchGlb.add(mesh);
      if (!st.glass && key !== 'lobby_canopy') grpArchGlb.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 35), makeLineMat(0x1f2937, 0.25)));
    });
  }
  const ARCH_STATS = { wall: 0, fill: 0, win: 0, cw: 0, door: 0, doorN: 0 };

  function archGeoFromBucket(key) {
    const b = ARCH && ARCH.buckets[key];
    if (!b || !b.b64) return null;
    const bin = atob(b.b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const i16 = new Int16Array(bytes.buffer);
    const sc = ARCH.meta.scale || 0.002;
    const arr = new Float32Array(i16.length);
    for (let i = 0; i < i16.length; i += 3) {
      arr[i] = i16[i] * sc;
      arr[i + 1] = toWorldY(i16[i + 1] * sc);
      arr[i + 2] = i16[i + 2] * sc;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    geo.computeVertexNormals();
    return geo;
  }
  function archSlabGeo(polys, topM, botM) {
    const geos = [];
    polys.forEach(p => {
      const sh = new THREE.Shape(p.o.map(q => new THREE.Vector2(q[0], q[1])));
      (p.h || []).forEach(h => sh.holes.push(new THREE.Path(h.map(q => new THREE.Vector2(q[0], q[1])))));
      const yT = toWorldY(topM), yB = toWorldY(botM);
      const EG = THREE.ExtrudeBufferGeometry || THREE.ExtrudeGeometry;
      let g = new EG(sh, { depth: yT - yB, bevelEnabled: false });
      g.rotateX(Math.PI / 2);          // shape(x,z) → world(x, -depth, z)
      g.translate(0, yT, 0);
      if (g.index) g = g.toNonIndexed();
      geos.push(g);
    });
    if (!geos.length) return null;
    let n = 0; geos.forEach(g => n += g.attributes.position.count * 3);
    const arr = new Float32Array(n); let o = 0;
    geos.forEach(g => { arr.set(g.attributes.position.array, o); o += g.attributes.position.array.length; g.dispose(); });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    geo.computeVertexNormals();
    return geo;
  }

  function archPosGeo(posArr) {
    if (!posArr.length) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(posArr, 3));
    geo.computeVertexNormals();
    return geo;
  }
  function rebuildArch1F() {
    [grpArch, grpArchRoof].forEach(g => { while (g.children.length) g.remove(g.children[0]); });
    if (!ARCH) return;
    Object.keys(ARCH_STATS).forEach(k => ARCH_STATS[k] = 0);
    const SRC = 'BH13_軀體_20260103.ifc（全棟）＋A107';
    const addMesh = (grp, geo, mat, ud, edgeAng, edgeCol, edgeOp) => {
      if (!geo) return null;
      const m = new THREE.Mesh(geo, mat);
      m.userData = ud;
      if (mat.transparent && mat.depthWrite === false) m.renderOrder = 10;
      grp.add(m);
      if (edgeAng) { m._edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, edgeAng), makeLineMat(edgeCol, edgeOp)); grp.add(m._edges); }
      return m;
    };

    // --- A. 2FL 結構梁 (IFC 實模 79 支) ---
    {
      const b = ARCH.buckets.f2_beams;
      addMesh(grpArchRoof, archGeoFromBucket('f2_beams'),
        makeMat({ color: 0xbfc5ce, roughness: 0.7, transparent: true, opacity: 0.97 }),
        { type: 'ifc', tag: '2FL 結構梁', color: '#64748b', title: `2FL 結構大梁／小梁（Revit 實模 ${b.elems} 支）`,
          elev: `梁底 ${(b.minY * 100).toFixed(0)} ～ 梁頂 ${(b.maxY * 100).toFixed(0)} cm`,
          area: `${b.elems} 支（70×100、75×100、80×100 轉換大梁等）`, wp: '1F 天花／牆頂收頭位置', src: SRC,
          desc: '新版全棟 IFC 之 2FL 樓層梁（即 1F 天花結構），1F 外牆與門窗上緣依正上方梁底高程收頭（大梁底約 +500 cm、小梁底約 +530~550 cm）。IFC (20260103) 2FL 為 +460，已依建築剖面 A301／A302 上移 140 cm 至 2F +600。' },
        28, 0xe2e8f0, 0.5);
    }
    // --- B. 2FL 降版 (IFC 實模 21 片) ---
    {
      const b = ARCH.buckets.f2_slabs_sunk;
      addMesh(grpArchRoof, archGeoFromBucket('f2_slabs_sunk'),
        makeMat({ color: 0xa8b0bb, roughness: 0.75, transparent: true, opacity: 0.97 }),
        { type: 'ifc', tag: '2FL 降版', color: '#64748b', title: `2FL 降版（Revit 實模 ${b.elems} 片，15/18 cm）`,
          elev: `${(b.minY * 100).toFixed(0)} ～ ${(b.maxY * 100).toFixed(0)} cm`, area: `${b.topArea.toFixed(1)} m²`,
          wp: '2F 浴廁／陽台降版（上方防水另案）', src: SRC, desc: 'IFC 2FL 樓層實際建模之降版（已隨 2FL 上移 140 cm，頂高約 +500~+520 cm）。' },
        25, 0xe2e8f0, 0.5);
    }
    // --- B2. 1F 柱頭延伸 (IFC 1F 柱頂 +460 → 建築 2F +600) ---
    if (ARCH.buckets.f1_cols_ext) {
      const b = ARCH.buckets.f1_cols_ext;
      addMesh(grpArchRoof, archGeoFromBucket('f1_cols_ext'), makeMat({ color: 0xc9ccd1, roughness: 0.8 }),
        { type: 'ifc', tag: '1F 柱頭延伸', color: '#94a3b8', title: `1F 結構柱延伸段（${b.elems} 支）`,
          elev: `+${Math.round(b.minY * 100)} → +${Math.round(b.maxY * 100)} cm`, area: `${b.elems} 支`, wp: '—', src: 'IFC 1F 柱斷面 ＋ 建築剖面 A301／A302',
          desc: 'IFC 1F 柱頂為 2FL +460；建築剖面 2F 為 +600，依原柱斷面延伸至 2F 版頂。' }, 28, 0x64748b, 0.45);
    }
    // --- C. 2F 樓板 (IFC 未建 → 依 2FL 梁格封閉＋3FL 版型開口推估) ---
    {
      const geo = archSlabGeo(ARCH.slab2.polys, ARCH.meta.slab2Top, ARCH.meta.slab2Bot);
      addMesh(grpArchRoof, geo,
        makeMat({ color: 0xd4d7dc, roughness: 0.8, transparent: true, opacity: 0.97 }),
        { type: 'ifc', tag: '2F 樓板（推估）', color: '#94a3b8', title: '2F 樓板 15 cm（2FL 梁格封閉推估）',
          elev: `版頂 +${(ARCH.meta.slab2Top * 100).toFixed(0)} / 版底 +${(ARCH.meta.slab2Bot * 100).toFixed(0)} cm`,
          area: `${ARCH.slab2.area.toFixed(1)} m²（保留 ${ARCH.slab2.shafts} 處梯廳／電梯開口）`,
          wp: '—', src: 'IFC 2FL 梁格 ＋ 3FL 版型',
          desc: '新版 IFC 之 2FL 僅建梁與 21 片降版，主樓板未建；此處依 2FL 梁格外框封閉、扣除 3FL 樓板之梯廳／電梯開口及降版範圍推估 15 cm 樓板（版頂 = 建築 2F +600）。厚度以 3FL 樓板 15 cm 為準，正式請以結構圖為準。' },
        30, 0xf1f5f9, 0.55);
    }
    // --- D. 中央曲線大廳屋頂 (IFC 無構件 → 示意) ---
    if (ARCH.lobbyRoof && ARCH.lobbyRoof.polys.length) {
      const geo = archSlabGeo(ARCH.lobbyRoof.polys, ARCH.meta.lobbyTop, ARCH.meta.lobbyBot);
      lobbyRoofMesh = addMesh(grpArchRoof, geo,
        makeMat({ color: 0xfcd9a8, roughness: 0.7, transparent: true, opacity: 0.55 }),
        { type: 'ifc', tag: '示意', color: '#f59e0b', title: '中央曲線大廳屋頂（示意）',
          elev: `示意與 2F 版同高 +${(ARCH.meta.lobbyBot * 100).toFixed(0)}~+${(ARCH.meta.lobbyTop * 100).toFixed(0)} cm`,
          area: `${ARCH.lobbyRoof.area.toFixed(1)} m²（S207 室內 GL+135 扣除 2F 樓板）`, wp: '屋面防水另案檢討', src: 'S207 室內範圍（IFC 無此構件）',
          desc: '新版全棟 IFC 於兩棟之間的曲線大廳無屋頂構件，為使 1F 外殼完整先以半透明示意版表示，高程與範圍待建築／結構圖確認。' },
        30, 0xf59e0b, 0.6);
    }

    // --- E. A107 外殼：全高 RC 牆、落地窗、曲線帷幕、門扇 ---
    const wallPos = [], curbPos = [], framePos = [], glassPos = [], leafFramePos = [], leafGlassPos = [], handlePos = [], sillPos = [];
    const WALL_T = 0.20, FR = 0.06, FR_D = 0.12;
    const DEF_OPEN_TOP_WALL = 1.80; // 上方無結構之圍牆段：沿用既有示意牆高
    const sp = ARCH.spans;

    function spanBase(s) {
      const x1 = s[0], z1 = s[1], x2 = s[2], z2 = s[3], nx = s[4], nz = s[5];
      const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
      const ux = dx / len, uz = dz / len, mx = (x1 + x2) / 2, mz = (z1 + z2) / 2;
      let eIn = indoorElevAt(mx + nx * 0.45, mz + nz * 0.45);
      if (eIn === null) eIn = indoorElevAt(mx - nx * 0.45, mz - nz * 0.45);
      if (eIn === null) eIn = indoorElevAt(mx + nx * 1.0, mz + nz * 1.0);
      if (eIn === null) eIn = 1.35;
      return { x1, z1, x2, z2, nx, nz, dx, dz, len, ux, uz, mx, mz, eIn, top: s[6] };
    }
    const vbox = (arr, cx, y0, y1, cz, w, d, ux, uz, nx, nz) => pushBoxPrism(arr, cx, (y0 + y1) / 2, cz, w, y1 - y0, d, ux, uz, nx, nz);

    // E1. RC 外牆（地坪 → 梁底／版底；中央圓廳南側圓弧牆通頂至圓筒包版底 +705 並補齊 W9A 缺口）
    const southDrumExtra = [
      [5.11, 16.40, 5.82, 16.05, -0.45, -0.89, 7.05],
      [5.82, 16.05, 6.35, 15.54, -0.69, -0.72, 7.05],
      [6.35, 15.54, 6.88, 14.85, -0.79, -0.61, 7.05]
    ];
    (sp.walls || []).concat(southDrumExtra).concat((sp.fills || []).map(f => Object.assign(f.slice(), { isFill: true }))).forEach(s => {
      const g = spanBase(s);
      if (g.len < 0.05) return;
      const isSouthDrumWall = !s.isFill && g.mx > -3.1 && g.mx < 7.4 && g.mz > 13.0 && g.mz < 18.2;
      const topE = isSouthDrumWall ? 7.05 : ((g.top === null) ? g.eIn + DEF_OPEN_TOP_WALL : g.top);
      if (topE <= g.eIn + 0.1) return;
      if (s.isFill) ARCH_STATS.fill += g.len; else ARCH_STATS.wall += g.len;
      vbox(wallPos, g.mx, toWorldY(g.eIn), toWorldY(topE), g.mz, g.len + 0.02, WALL_T, g.ux, g.uz, g.nx, g.nz);
    });

    // E2. 落地窗 / 帷幕（RC 止水墩 → 下框 → 玻璃 → 上框；直料、橫料）
    function glazing(s, isCW) {
      const g = spanBase(s);
      if (g.len < 0.05) return;
      const isLobbyCW = isCW && g.mx > -9.45 && g.mx < 12.75 && g.mz > 6.80;
      const topE = isLobbyCW ? 6.95 : ((g.top === null) ? ARCH.meta.lobbyBot : g.top);
      const yIn = toWorldY(g.eIn), yCurb = toWorldY(g.eIn + curbH), ySill = toWorldY(g.eIn + curbH + GROUT_H + SILL_H);
      const yHead = toWorldY(topE), yHeadBot = toWorldY(topE - 0.10);
      if (yHeadBot - ySill < 0.3) return;
      if (isCW) ARCH_STATS.cw += g.len; else ARCH_STATS.win += g.len;
      vbox(curbPos, g.mx, yIn, yCurb, g.mz, g.len + 0.02, WALL_T, g.ux, g.uz, g.nx, g.nz);
      vbox(sillPos, g.mx, yCurb, ySill, g.mz, g.len + 0.01, FR_D, g.ux, g.uz, g.nx, g.nz);
      vbox(framePos, g.mx, yHeadBot, yHead, g.mz, g.len + 0.01, FR_D, g.ux, g.uz, g.nx, g.nz);
      const bay = isCW ? 1.25 : 1.50;
      const nB = Math.max(1, Math.round(g.len / bay));
      for (let k = 0; k <= nB; k++) {
        if (g.len < 0.75 && k > 0 && k < nB) continue;
        const t = k / nB;
        vbox(framePos, g.x1 + g.dx * t, ySill, yHeadBot, g.z1 + g.dz * t, 0.05, FR_D, g.ux, g.uz, g.nx, g.nz);
      }
      // 橫料：落地窗於 +240 設一道氣窗橫料；帷幕每 ~1.5 m 一道
      const hTot = (topE - 0.10) - (g.eIn + curbH + GROUT_H + SILL_H);
      const tr = [];
      if (isCW) { const n = Math.max(1, Math.round(hTot / 1.5)); for (let k = 1; k < n; k++) tr.push(k / n); }
      else if (hTot > 2.7) tr.push(2.40 / hTot);
      tr.forEach(t => {
        const y = ySill + (yHeadBot - ySill) * t;
        vbox(framePos, g.mx, y - 0.03, y + 0.03, g.mz, g.len + 0.01, FR_D * 0.8, g.ux, g.uz, g.nx, g.nz);
      });
      pushQuad(glassPos, [g.x1, ySill, g.z1], [g.x2, ySill, g.z2], [g.x2, yHeadBot, g.z2], [g.x1, yHeadBot, g.z1]);
    }
    (sp.windows || []).forEach(s => glazing(s, false));
    (sp.curtains || []).forEach(s => glazing(s, true));

    // E3. 門：平接地坪門檻、門樘、玻璃門扇 (≥1.5m 雙開)、+240 上方氣窗至梁底
    (sp.doors || []).forEach(s => {
      const g = spanBase(s);
      if (g.len < 0.5) return;
      const topE = (g.top === null) ? g.eIn + 3.0 : g.top;
      const doorH = Math.min(2.40, topE - g.eIn - 0.15);
      const yIn = toWorldY(g.eIn), yDoor = toWorldY(g.eIn + doorH), yHead = toWorldY(topE), yHeadBot = toWorldY(topE - 0.10);
      ARCH_STATS.door += g.len; ARCH_STATS.doorN++;
      vbox(sillPos, g.mx, yIn, yIn + 0.02, g.mz, g.len, 0.16, g.ux, g.uz, g.nx, g.nz);
      vbox(framePos, g.x1 + g.ux * 0.04, yIn, yHead, g.z1 + g.uz * 0.04, 0.08, FR_D, g.ux, g.uz, g.nx, g.nz);
      vbox(framePos, g.x2 - g.ux * 0.04, yIn, yHead, g.z2 - g.uz * 0.04, 0.08, FR_D, g.ux, g.uz, g.nx, g.nz);
      vbox(framePos, g.mx, yDoor, yDoor + 0.08, g.mz, g.len, FR_D, g.ux, g.uz, g.nx, g.nz);
      vbox(framePos, g.mx, yHeadBot, yHead, g.mz, g.len, FR_D, g.ux, g.uz, g.nx, g.nz);
      if (yHeadBot - (yDoor + 0.08) > 0.1) {
        const a = [g.x1, yDoor + 0.08, g.z1], b = [g.x2, yDoor + 0.08, g.z2];
        pushQuad(glassPos, a, b, [g.x2, yHeadBot, g.z2], [g.x1, yHeadBot, g.z1]);
      }
      const inner = g.len - 0.16;
      const nLeaf = inner >= 1.5 ? 2 : 1;
      const lw = (inner - 0.01 * (nLeaf - 1)) / nLeaf;
      for (let k = 0; k < nLeaf; k++) {
        const c0 = -inner / 2 + k * (lw + 0.01) + lw / 2;
        const cx = g.mx + g.ux * c0, cz = g.mz + g.uz * c0;
        const y0 = yIn + 0.02, y1 = yDoor;
        // 門扇外框（上下冒頭＋左右豎框）
        vbox(leafFramePos, cx, y0, y0 + 0.10, cz, lw, 0.05, g.ux, g.uz, g.nx, g.nz);
        vbox(leafFramePos, cx, y1 - 0.06, y1, cz, lw, 0.05, g.ux, g.uz, g.nx, g.nz);
        [-1, 1].forEach(sg => vbox(leafFramePos, cx + g.ux * sg * (lw / 2 - 0.03), y0, y1, cz + g.uz * sg * (lw / 2 - 0.03), 0.06, 0.05, g.ux, g.uz, g.nx, g.nz));
        const l0 = [cx - g.ux * (lw / 2 - 0.06), cz - g.uz * (lw / 2 - 0.06)], l1 = [cx + g.ux * (lw / 2 - 0.06), cz + g.uz * (lw / 2 - 0.06)];
        pushQuad(leafGlassPos, [l0[0], y0 + 0.10, l0[1]], [l1[0], y0 + 0.10, l1[1]], [l1[0], y1 - 0.06, l1[1]], [l0[0], y1 - 0.06, l0[1]]);
        // 長型門把（靠中縫側，室內外各一）
        const hs = nLeaf === 2 ? (k === 0 ? 1 : -1) : 1;
        const hx = cx + g.ux * hs * (lw / 2 - 0.14), hz = cz + g.uz * hs * (lw / 2 - 0.14);
        [-1, 1].forEach(sd => vbox(handlePos, hx + g.nx * sd * 0.07, yIn + 0.75, yIn + 1.65, hz + g.nz * sd * 0.07, 0.03, 0.03, g.ux, g.uz, g.nx, g.nz));
      }
    });

    const T = toWorldY;
    addMesh(grpArch, archPosGeo(wallPos), makeMat({ color: 0xd6d3d1, roughness: 0.85, transparent: true, opacity: 0.98 }),
      { type: 'ifc', tag: '1F RC 外牆', color: '#a8a29e', title: '1F RC 外牆（A107 實牆線，全高至梁底／版底）',
        elev: '室內 SL ～ 2FL 梁底 (+500) / 版底 (+585)', area: `A107 實牆 ${ARCH_STATS.wall.toFixed(1)} m＋門側壁／窗端補牆 ${ARCH_STATS.fill.toFixed(1)} m，厚 20 cm`,
        wp: '外側一次版防水上翻 30 cm', src: SRC,
        desc: '依 A107 WALL 圖層外牆線，牆底取 S207 室內樓板高程，牆頂取正上方 2FL 梁底（轉換大梁約 +500 cm）或 2F 版底（+585 cm）。牆厚 20 cm 為示意（A107 為單線）。A107 門線多內退約 38 cm（入口凹進），門側壁與窗端至柱間 A107 未繪線，已依端點自動補 L 形 RC 牆封閉。' },
      30, 0x78716c, 0.55);
    addMesh(grpArch, archPosGeo(curbPos), makeMat({ color: 0xe7e5e4, roughness: 0.8, transparent: true, opacity: 0.98 }),
      { type: 'ifc', tag: 'RC 止水墩', color: '#a8a29e', title: `落地窗／帷幕下 RC 止水墩（示意 ${Math.round(curbH * 100)} cm）`,
        elev: `室內 SL + ${Math.round(curbH * 100)} cm`, area: `窗 ${ARCH_STATS.win.toFixed(1)} m ＋ 帷幕 ${ARCH_STATS.cw.toFixed(1)} m`,
        wp: '外側一次版防水上翻至崁縫', src: 'A107 + 止水墩示意參數', desc: '高度可於「圖層」頁之止水墩參數滑桿調整（5～25 cm）。' },
      30, 0xa8a29e, 0.5);
    const alu = makeMat({ color: 0x3f4650, roughness: 0.38, metalness: 0.55, transparent: true, opacity: 0.99 });
    const frameUd = { type: 'curtain_frame', tag: '鋁框（全高）', color: '#475569', title: '1F 落地窗／帷幕／門 鋁框',
      elev: '止水墩頂 ～ 2FL 梁底／版底', area: `落地窗 ${ARCH_STATS.win.toFixed(1)} m、帷幕 ${ARCH_STATS.cw.toFixed(1)} m、門 ${ARCH_STATS.doorN} 樘`,
      wp: '框下泥漿崁縫為防水收頭線', src: 'A107 WINDOW / CURTWALL / DOOR 圖層',
      desc: '落地窗直料間距約 1.5 m＋於 +240 cm 設氣窗橫料；曲線帷幕直料約 1.25 m、橫料約每 1.5 m；上框收至正上方梁底或版底。分割為示意，正式依門窗詳圖。' };
    addMesh(grpArch, archPosGeo(framePos), alu, frameUd, 30, 0x94a3b8, 0.35);
    addMesh(grpArch, archPosGeo(sillPos), alu, frameUd);
    const glass = makeMat({ color: 0x8ec5e8, roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.30, depthWrite: false });
    addMesh(grpArch, archPosGeo(glassPos), glass,
      { type: 'curtain_frame', tag: '玻璃', color: '#38bdf8', title: '1F 落地窗／帷幕玻璃（全高）', elev: '止水墩 ～ 梁底／版底',
        area: `窗 ${ARCH_STATS.win.toFixed(1)} m ＋ 帷幕 ${ARCH_STATS.cw.toFixed(1)} m`, wp: '—', src: 'A107', desc: '半透明玻璃，方便透視室內柱位。' });
    addMesh(grpArch, archPosGeo(leafFramePos), makeMat({ color: 0x8a6a3a, roughness: 0.4, metalness: 0.45, transparent: true, opacity: 0.99 }),
      { type: 'curtain_frame', tag: '門扇', color: '#b45309', title: `1F 出入口玻璃門扇（A107 DOOR ${ARCH_STATS.doorN} 樘）`,
        elev: '門高 240 cm（上方氣窗至梁底）', area: `門寬合計 ${ARCH_STATS.door.toFixed(1)} m（≥150 cm 為雙開）`,
        wp: '門檻平接地坪，無凸出止水墩', src: 'A107 DOOR 圖層', desc: '門扇高度 240 cm、雙開判定 ≥150 cm 為示意；門口無止水墩，須配合截水溝／刮泥墊與門檻止水。' },
      30, 0xd6a35c, 0.4);
    addMesh(grpArch, archPosGeo(leafGlassPos), makeMat({ color: 0xf0c987, roughness: 0.08, transparent: true, opacity: 0.32, depthWrite: false }),
      { type: 'curtain_frame', tag: '門扇玻璃', color: '#f59e0b', title: '1F 玻璃門扇', elev: '門高 240 cm', area: `${ARCH_STATS.doorN} 樘`, wp: '—', src: 'A107 DOOR', desc: '琥珀色玻璃以區分可開啟門扇與固定窗。' });
    addMesh(grpArch, archPosGeo(handlePos), makeMat({ color: 0xe5e7eb, roughness: 0.2, metalness: 0.9 }),
      { type: 'curtain_frame', tag: '門把', color: '#94a3b8', title: '門扇長型把手', elev: '+75 ～ +165 cm', area: '—', wp: '—', src: '示意', desc: '' });

    archGlassMats = [glass];
    const el = document.getElementById('archStat');
    if (el) el.textContent = `RC 外牆 ${ARCH_STATS.wall.toFixed(1)} m（＋補牆 ${ARCH_STATS.fill.toFixed(1)} m）｜落地窗 ${ARCH_STATS.win.toFixed(1)} m｜帷幕 ${ARCH_STATS.cw.toFixed(1)} m｜門 ${ARCH_STATS.doorN} 樘｜2FL 梁 ${ARCH.buckets.f2_beams.elems} 支｜2F 版 ${ARCH.slab2.area.toFixed(0)} m²`;
  }
  let archGlassMats = [];
  let lobbyRoofMesh = null;
  function syncLobbyRoof() {  // GLB 或中央大廳鋼構已含屋頂 → 顯示時隱藏示意屋頂
    if (!lobbyRoofMesh) return;
    lobbyRoofMesh.visible = !grpArchGlb.visible && !grpLobbySteel.visible;
    if (lobbyRoofMesh._edges) lobbyRoofMesh._edges.visible = lobbyRoofMesh.visible;
  }

  // ===== 8B2. 中央曲線大廳鋼構＋全高帷幕＋A724 主入口門（依 S207/S208/S911/A201/A309/A724 實圖座標建置） =====
  function rebuildLobbySteel() {
    while (grpLobbySteel.children.length) grpLobbySteel.remove(grpLobbySteel.children[0]);
    const UP_V = new THREE.Vector3(0, 1, 0);
    const steelMat  = makeMat({ color: 0x3b4859, roughness: 0.34, metalness: 0.62 });
    const plateMat  = makeMat({ color: 0x263140, roughness: 0.42, metalness: 0.68 });
    const deckMat   = makeMat({ color: 0x8b95a5, roughness: 0.68, metalness: 0.25 });
    const mullMat   = makeMat({ color: 0x2f3742, roughness: 0.36, metalness: 0.55 });
    const portalMat = makeMat({ color: 0xb8967c, roughness: 0.42, metalness: 0.28 });
    const doorAlu   = makeMat({ color: 0x9e7d62, roughness: 0.38, metalness: 0.45 });
    const handleMat = makeMat({ color: 0xe5e7eb, roughness: 0.18, metalness: 0.90 });

    function addPipe(p0, p1, r, mat, ud, segs) {
      const a = new THREE.Vector3(p0[0], toWorldY(p0[1]), p0[2]);
      const b = new THREE.Vector3(p1[0], toWorldY(p1[1]), p1[2]);
      const dir = new THREE.Vector3().subVectors(b, a);
      const len = dir.length();
      if (len < 0.02) return;
      const geo = new THREE.CylinderGeometry(r, r, len, segs || 16);
      const m = new THREE.Mesh(geo, mat);
      m.position.addVectors(a, b).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(UP_V, dir.normalize());
      m.userData = ud;
      grpLobbySteel.add(m);
    }
    function pushBasePlate(arr, x, z, y0, sz) {
      const yB = toWorldY(y0);
      // 柱底鋼板 + 5cm 無收縮水泥砂漿墊層 + 十字加勁肋 (S911 詳圖 1 / 8A)
      pushBoxPrism(arr, x, yB + 0.025, z, sz + 0.04, 0.05, sz + 0.04, 1, 0, 0, 1);
      pushBoxPrism(arr, x, yB + 0.066, z, sz, 0.032, sz, 1, 0, 0, 1);
      pushBoxPrism(arr, x, yB + 0.17, z, sz * 0.92, 0.18, 0.018, 1, 0, 0, 1);
      pushBoxPrism(arr, x, yB + 0.17, z, 0.018, 0.18, sz * 0.92, 1, 0, 0, 1);
    }
    function pushIBeam(arr, x1, z1, x2, z2, yTopM, H, B, tf, tw) {
      const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
      if (len < 0.05) return;
      const ux = dx / len, uz = dz / len, nx = -uz, nz = ux;
      const mx = (x1 + x2) * 0.5, mz = (z1 + z2) * 0.5;
      const yT = toWorldY(yTopM), yB = toWorldY(yTopM - H);
      const hW = yT - yB;
      const tfW = Math.max(0.014, hW * (tf / H));
      // 上翼板、下翼板、腹板（真正 RH-350×175 H 型鋼斷面）
      pushBoxPrism(arr, mx, yT - tfW * 0.5, mz, len + 0.04, tfW, B, ux, uz, nx, nz);
      pushBoxPrism(arr, mx, yB + tfW * 0.5, mz, len + 0.04, tfW, B, ux, uz, nx, nz);
      pushBoxPrism(arr, mx, (yT + yB) * 0.5, mz, len + 0.04, Math.max(0.02, hW - 2 * tfW), tw, ux, uz, nx, nz);
    }
    const vbox = (arr, cx, y0, y1, cz, w, d, ux, uz, nx, nz) => pushBoxPrism(arr, cx, (y0 + y1) * 0.5, cz, w, y1 - y0, d, ux, uz, nx, nz);

    const platePos = [];
    const sj1WingPos = [];
    const sj1DrumPos = [];
    const mullPos = [];
    const wingGlassPos = [];
    const drumWallPos = [];
    const w9aGlassPos = [];
    const portalPos = [];
    const doorAluPos = [];
    const handlePos = [];

    // ---- 1. 8 支 SC1 圓形鋼管柱 (Φ356×12 STK490, S207/S208/S911 詳圖 1) ----
    // 依 A309 剖面：圓廳鋼構柱與 SJ1 環梁位於玫瑰金鋁板包版＋骨架內側約 25 cm，依 GLB 圓廳中心 (1.87, 12.99) 對位內縮不外露
    const DRUM_CX = 1.87, DRUM_CZ = 12.99;
    const fitDrum = ([x, z]) => [
      DRUM_CX + ((x - 0.28) - DRUM_CX) * 0.915,
      DRUM_CZ + ((z + 0.16) - DRUM_CZ) * 0.915
    ];
    const D_SC1 = [
      fitDrum([-1.475, 9.281]),
      fitDrum([ 5.029, 9.281]),
      fitDrum([-2.834, 13.029]),
      fitDrum([ 7.125, 12.825]),
      fitDrum([ 0.717, 17.653]),
      fitDrum([ 5.308, 16.408])
    ];
    const sc1WingUd = {
      type: 'ifc', tag: '鋼構柱 SC1', color: '#3b4859',
      title: '中央大廳兩翼圓形鋼管柱 SC1（Φ356×12 STK490）',
      elev: '1F 結構面 +135 → 兩翼鋼梁頂 +725 cm（H = 5.90 m）',
      area: '2 支（東西翼南側，底板 PL 32×550×550 ＋ 12-M28 錨栓）',
      wp: '柱底 5cm 無收縮砂漿＋防水上翻收頭',
      src: 'S207_1151002 ／ S208 ／ S911 詳圖 1、1A',
      desc: '依 S207／S208 實圖座標建置，承托東西兩翼 SJ1（RH-350×175）鋼構屋頂與 DS1（150 mm）鋼承板。'
    };
    const sc1DrumUd = {
      type: 'ifc', tag: '鋼構柱 SC1', color: '#3b4859',
      title: '中央圓廳高屋頂圓形鋼管柱 SC1（Φ356×12 STK490）',
      elev: '1F 結構面 +135 → 圓廳高屋頂鋼梁頂 +870 cm（H = 7.35 m）',
      area: '6 支環繞中央圓廳（底板 PL 32×550×550 ＋ 12-M28 錨栓）',
      wp: '柱底位於 1F 室內／南側圓牆邊界',
      src: 'S207_1151002 ／ S208 右下圓廳大樣 ／ S911 詳圖 1、2、4、5',
      desc: '依 S208 圓廳放大詳圖對位之 6 支 Φ356×12 圓形鋼柱，收於上方玫瑰金圓筒鋁板包版內側，支撐橢圓形 SJ1 鋼構環梁與 DS1 鋼承板。'
    };
    [[-5.882, 11.949], [9.932, 11.720]].forEach(([x, z]) => {
      addPipe([x, 1.35, z], [x, 7.25, z], 0.178, steelMat, sc1WingUd, 18);
      pushBasePlate(platePos, x, z, 1.35, 0.55);
    });
    D_SC1.forEach(([x, z]) => {
      addPipe([x, 1.35, z], [x, 8.68, z], 0.178, steelMat, sc1DrumUd, 18);
      pushBasePlate(platePos, x, z, 1.35, 0.55);
    });

    // ---- 2. 2 座 SC2＋BR1 樹狀 Y 型鋼管柱 (S207/S208/S911 詳圖 8/A201) ----
    const sc2Ud = {
      type: 'ifc', tag: '樹狀鋼柱 SC2+BR1', color: '#475569',
      title: '中央大廳兩翼樹狀 Y 型鋼柱 SC2 ＋ 斜撐 BR1',
      elev: '1F +135 → 分叉節點 +285 → 抵 SJ1 鋼梁底 +690 cm',
      area: '2 座（西翼・東翼北向帷幕內側；主幹 Φ318×8/Φ216×8.2 ＋ 三叉 Φ191×8.2/Φ114×6）',
      wp: '柱底基板 PL 32×520×520 ＋ 12-M25 錨栓，位於 1F 室內側',
      src: 'S207 ／ S208（BR1 位置調整）／ S911 詳圖 8、8A、8B ／ A201 立面圖',
      desc: '依 S911 詳圖 8 與 A201 西北立面圖繪製：下段直立鋼管 SC2 升至 +285 cm 節點後，向上分叉出 1 支中央直管（Φ191×8.2）與 2 支左右對稱斜撐 BR1（Φ114×6／Φ191×8.2），以高張力螺栓端板（PL 12×320×175）斜撐承托上方 SJ1（RH-350×175）弧形鋼梁。'
    };
    const SC2_TREES = [
      { base: [-4.644, 8.512], leftEnd: [-8.24, 7.00], rightEnd: D_SC1[0] },
      { base: [ 8.516, 8.411], leftEnd: D_SC1[1],       rightEnd: [11.55, 7.07] }
    ];
    SC2_TREES.forEach(tr => {
      const [bx, bz] = tr.base;
      pushBasePlate(platePos, bx, bz, 1.35, 0.52);
      // 主幹 SC2 (S911 詳圖 8: Φ318×8，自 +135 至節點 +285)
      addPipe([bx, 1.35, bz], [bx, 2.85, bz], 0.159, steelMat, sc2Ud, 18);
      // 節點鋼環接頭
      addPipe([bx, 2.74, bz], [bx, 2.94, bz], 0.185, plateMat, sc2Ud, 18);
      // 左右斜撐 BR1 精準落點於前方 SJ1 鋼梁軸線 (t = 0.60)，零偏心抵接下翼板
      const mkArm = (endPt, t) => {
        const dx = endPt[0] - bx, dz = endPt[1] - bz, L = Math.hypot(dx, dz) || 1;
        return { pt: [bx + dx * t, bz + dz * t], ux: dx / L, uz: dz / L };
      };
      const armL = mkArm(tr.leftEnd, 0.60);
      const armR = mkArm(tr.rightEnd, 0.60);
      const cUx = (armL.ux - armR.ux), cUz = (armL.uz - armR.uz), cL = Math.hypot(cUx, cUz) || 1;
      const armList = [
        { pt: armL.pt, ux: armL.ux, uz: armL.uz, r: 0.072 },
        { pt: [bx, bz], ux: cUx / cL, uz: cUz / cL, r: 0.096 },
        { pt: armR.pt, ux: armR.ux, uz: armR.uz, r: 0.072 }
      ];
      armList.forEach(a => {
        addPipe([bx, 2.85, bz], [a.pt[0], 6.91, a.pt[1]], a.r, steelMat, sc2Ud, 14);
        // 頂端接合端板沿 SJ1 鋼梁軸向對位 (S911 詳圖 8B: PL 12×320×175)
        pushBoxPrism(platePos, a.pt[0], toWorldY(6.905), a.pt[1], 0.34, 0.024, 0.19, a.ux, a.uz, -a.uz, a.ux);
      });
    });

    // ---- 3. 東西兩翼鋼構屋頂梁 SJ1 (RH-350×175) ＋ 鋼承板 DS1 (150 mm) (S208 / S303 +740 T.O.S.) ----
    const SJ1_WINGS = [
      // 西翼（與 A 棟 G4-1 留 20cm 伸縮縫）
      [[-8.24, 7.00], [-8.24, 10.59]],
      [[-8.24, 7.00], [-4.644, 8.512]],
      [[-4.644, 8.512], D_SC1[0]],
      [[-8.24, 10.59], [-5.882, 11.949]],
      [[-5.882, 11.949], D_SC1[2]],
      [[-4.644, 8.512], [-5.882, 11.949]],
      [D_SC1[0], D_SC1[2]],
      // 東翼（與 B 棟 G5-1 留 20cm 伸縮縫）
      [[11.55, 7.07], [11.55, 10.28]],
      [D_SC1[1], [8.516, 8.411]],
      [[8.516, 8.411], [11.55, 7.07]],
      [D_SC1[3], [9.932, 11.720]],
      [[9.932, 11.720], [11.55, 10.28]],
      [[8.516, 8.411], [9.932, 11.720]],
      [D_SC1[1], D_SC1[3]]
    ];
    SJ1_WINGS.forEach(([a, b]) => pushIBeam(sj1WingPos, a[0], a[1], b[0], b[1], 7.25, 0.35, 0.175, 0.014, 0.011));

    // ---- 4. 中央圓廳高屋頂鋼構架 SJ1 (RH-350×175) ＋ 鋼承板 DS1 (150 mm) (S208 右下大樣, +885 T.O.S.) ----
    const DRUM_RING = [
      [-1.475, 9.281], [-0.947, 8.781], [-0.554, 8.527], [-0.135, 8.311], [0.310, 8.146], [0.767, 8.019], [1.263, 7.943],
      [1.758, 7.905], [2.850, 8.032], [3.295, 8.159], [3.714, 8.324], [4.121, 8.540], [4.502, 8.781], [5.029, 9.281],
      [5.556, 9.772], [5.899, 10.204], [6.217, 10.649], [6.496, 11.119], [6.737, 11.614], [6.953, 12.122], [7.125, 12.825],
      [7.271, 13.532], [7.258, 13.888], [7.195, 14.257], [7.106, 14.612], [6.953, 14.955], [6.763, 15.286], [6.534, 15.590],
      [6.267, 15.870], [5.962, 16.111], [5.308, 16.408], [4.654, 16.696], [4.260, 16.835], [3.155, 17.166], [2.025, 17.445],
      [0.894, 17.661], [0.717, 17.653], [0.247, 17.737], [-0.427, 17.686], [-1.163, 17.432], [-1.811, 17.013], [-2.319, 16.454],
      [-2.675, 15.794], [-2.853, 15.070], [-2.878, 14.701], [-2.878, 13.748], [-2.834, 13.029], [-2.802, 12.300], [-2.688, 11.640],
      [-2.561, 11.170], [-2.395, 10.712], [-2.180, 10.268], [-1.926, 9.861]
    ].map(fitDrum);
    for (let i = 0; i < DRUM_RING.length; i++) {
      const a = DRUM_RING[i], b = DRUM_RING[(i + 1) % DRUM_RING.length];
      pushIBeam(sj1DrumPos, a[0], a[1], b[0], b[1], 8.68, 0.35, 0.175, 0.014, 0.011);
    }
    // 圓廳內部井字鋼梁 (2 道東西向主 SJ1 + 2 道南北向次 SJ1 + 北弧短梁)
    [
      [[-1.475, 9.281], [5.029, 9.281]],
      [[-2.834, 13.029], [7.125, 12.825]],
      [[0.75, 9.281], [0.73, 12.95]],
      [[0.73, 12.95], [0.717, 17.653]],
      [[2.96, 9.281], [4.05, 12.88]],
      [[4.05, 12.88], [5.308, 16.408]],
      [[0.75, 9.281], [0.767, 8.019]],
      [[2.96, 9.281], [2.850, 8.032]]
    ].forEach(([a, b]) => {
      const fa = fitDrum(a), fb = fitDrum(b);
      pushIBeam(sj1DrumPos, fa[0], fa[1], fb[0], fb[1], 8.68, 0.35, 0.175, 0.014, 0.011);
    });

    // 鋼承板 DS1 (150 mm)：西翼 + 東翼 (+725~+740) 與 中央圓廳 (+868~+883)
    const wingDeckPolys = [
      { o: [[-8.24, 7.00], [-4.644, 8.512], D_SC1[0], D_SC1[2], [-5.882, 11.949], [-8.24, 10.59]], h: [] },
      { o: [D_SC1[1], [8.516, 8.411], [11.55, 7.07], [11.55, 10.28], [9.932, 11.720], D_SC1[3]], h: [] }
    ];
    const wingDeckGeo = archSlabGeo(wingDeckPolys, 7.40, 7.25);
    if (wingDeckGeo) {
      const m = new THREE.Mesh(wingDeckGeo, deckMat);
      m.userData = {
        type: 'ifc', tag: '鋼承板 DS1', color: '#8b95a5',
        title: '中央大廳兩翼鋼承板屋頂 DS1（厚 150 mm）',
        elev: '板底 +725 → 板頂 +740 cm T.O.S.（2FL +600 上移 +140 cm）',
        area: '西翼＋東翼（與 A／B 棟間設 20 cm 伸縮縫）', wp: '上方為大廳屋面防水與玫瑰金包版',
        src: 'S208 ／ S303 ／ S304 ／ S702 鋼承板配筋詳圖',
        desc: '依 S208 與 S303／S304 構架立面圖，中央大廳東西雙翼採鋼承板 DS1（150 mm）鋪設於 SJ1（RH-350×175）H 型鋼梁上，屋頂面高程 +740 cm，並於與 A／B 棟交界留設 20 cm 地震伸縮縫。'
      };
      grpLobbySteel.add(m);
      grpLobbySteel.add(new THREE.LineSegments(new THREE.EdgesGeometry(wingDeckGeo, 25), makeLineMat(0x475569, 0.45)));
    }
    const drumDeckGeo = archSlabGeo([{ o: DRUM_RING, h: [] }], 8.68, 8.53);
    if (drumDeckGeo) {
      const m = new THREE.Mesh(drumDeckGeo, deckMat);
      m.userData = {
        type: 'ifc', tag: '鋼承板 DS1', color: '#8b95a5',
        title: '中央圓廳高屋頂鋼承板 DS1（厚 150 mm）',
        elev: '板底 +870 → 板頂 +885 cm T.O.S.（包版女兒牆至 +905）',
        area: '中央橢圓屋頂（6 支 SC1 鋼柱＋SJ1 鋼梁承托）', wp: '上方為圓廳屋面防水與三道分縫玫瑰金鋁板包版',
        src: 'S208 右下大樣 ／ A309 大廳入口外牆剖面圖 ／ S702',
        desc: '中央圓廳高屋頂採 DS1（150 mm）鋼承板鋪設於 SJ1 橢圓環梁與井字鋼梁上方，四周以玫瑰金鋁板包版（85+5+33+5+33+20+20 = 201 cm）包覆。'
      };
      grpLobbySteel.add(m);
      grpLobbySteel.add(new THREE.LineSegments(new THREE.EdgesGeometry(drumDeckGeo, 25), makeLineMat(0x475569, 0.45)));
    }

    // ---- 5. 全高弧形玻璃帷幕立柱與橫料 (A107 + A201 + A309，一路通頂密接 +700 鋼梁／包版底！) ----
    // 主入口門框精準中心與方位（依 Revit GLB 石材門框＋A201 立面＋A724 實測：W=3.700 m，沿圓廳西偏北切線）
    const PORTAL_CX = 0.062, PORTAL_CZ = 8.223;
    const PORTAL_UX = 0.9539, PORTAL_UZ = -0.3000;   // 切線方向（西→東）
    const PORTAL_NX = -0.3000, PORTAL_NZ = -0.9539;  // 朝外法線（向西北／基地前側）

    const A107 = window.BH13_A107;
    if (A107 && A107.curtains) {
      const TRANSOMS = [2.85, 4.35, 5.85];
      // 補齊東西兩翼與 A／B 棟交界（伸縮縫收頭處）A107 DXF 缺口段（同步補玻璃＋全高立柱橫料，消除接縫縫隙）
      const WING_CLOSURES = [
        [11.52, 10.84, 11.93, 10.59, -0.52, -0.85, true],   // 東翼南側伸縮縫缺口
        [12.39, 10.26, 12.74, 10.00, -0.60, -0.80, true],   // 東翼南側抵 B 棟柱面收頭
        [11.53,  7.68, 11.92,  7.48,  0.46,  0.89, true],   // 東翼北側伸縮縫缺口
        [-8.23, 10.68, -8.63, 10.41,  0.56, -0.83, true],   // 西翼南側伸縮縫缺口
        [-8.23,  7.55, -8.63,  7.34, -0.46,  0.89, true]    // 西翼北側伸縮縫缺口
      ];
      const allCurtains = A107.curtains.map(s => [s[0], s[1], s[2], s[3], s[4], s[5], false]).concat(WING_CLOSURES);
      allCurtains.forEach(s => {
        const x1 = s[0], z1 = s[1], x2 = s[2], z2 = s[3], nx = s[4], nz = s[5], addGlass = s[6];
        const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
        const mx = (x1 + x2) * 0.5, mz = (z1 + z2) * 0.5;
        // 過濾 <0.25 m 之 DXF 端點垂直短線段（避免柱旁出現浮空黑條），僅保留中央大廳主體弧線
        if (len < 0.25 || mx < -9.45 || mx > 12.78 || mz < 6.80 || mz > 18.0) return;
        const ux = dx / len, uz = dz / len;
        const eIn = 1.35;
        // 兩翼包版底 +695、中央圓廳包版底 +705 → 頂框精準密接包版下緣不外露
        const isDrumFront = mx > -2.2 && mx < 5.6 && mz < 10.2;
        const cwTop = isDrumFront ? 7.04 : 6.96;
        const ySill = toWorldY(eIn + curbH + GROUT_H);
        const yTop  = toWorldY(cwTop);
        const yHeadBot = toWorldY(cwTop - 0.12);
        // 檢查是否位於中央主入口門範圍（沿門框局部座標 |u| < 1.88 m, |n| < 1.15 m）→ 門上方 (+5.02 ~ +7.04) 仍佈設氣窗立柱與頂框
        const du = (mx - PORTAL_CX) * PORTAL_UX + (mz - PORTAL_CZ) * PORTAL_UZ;
        const dn = (mx - PORTAL_CX) * PORTAL_NX + (mz - PORTAL_CZ) * PORTAL_NZ;
        const inEntrance = Math.abs(du) < 1.88 && Math.abs(dn) < 1.15;
        const yBotUse = inEntrance ? toWorldY(5.02) : ySill;

        // 下框 (非主入口門處) & 連續頂框 (直接收頭於上方包版底)
        if (!inEntrance) vbox(mullPos, mx, ySill, ySill + 0.09, mz, len + 0.02, 0.15, ux, uz, nx, nz);
        vbox(mullPos, mx, yHeadBot, yTop, mz, len + 0.03, 0.16, ux, uz, nx, nz);

        // 全高垂直立柱（每 ~1.25 m 一支，通頂抵包版／鋼梁底，徹底消除橘色區域空隙）
        const nB = Math.max(1, Math.round(len / 1.25));
        for (let k = 0; k <= nB; k++) {
          if (len < 0.75 && k > 0 && k < nB) continue;
          const t = k / nB;
          vbox(mullPos, x1 + dx * t, yBotUse, yHeadBot, z1 + dz * t, 0.065, 0.16, ux, uz, nx, nz);
        }
        // 水平橫料 (+285 / +435 / +585)
        TRANSOMS.forEach(ty => {
          if (inEntrance && ty < 5.05) return;
          const yM = toWorldY(ty);
          vbox(mullPos, mx, yM - 0.035, yM + 0.035, mz, len + 0.02, 0.12, ux, uz, nx, nz);
        });
        // 兩翼收頭補位段同步補齊全高玻璃（與 GLB 玻璃色一致，消除東／西翼接縫透光空隙）
        if (addGlass) {
          pushQuad(wingGlassPos, [x1, ySill + 0.09, z1], [x2, ySill + 0.09, z2], [x2, yHeadBot, z2], [x1, yHeadBot, z1]);
        }
      });
    }

    // ---- 5B. 中央圓廳南側全高弧形 RC 實牆 (+135 → +705) ＋ 2 處 W9A 狹長窗 (A107 / A202) ----
    // 依 A107_20261125 與 A202 東南立面圖：南側為連續封閉圓弧實牆通頂抵圓筒包版底 (+705)，無大缺口，僅左右對稱開 2 樘 W9A (70×180 cm) 窗
    {
      const SOUTH_DRUM_ARC = [
        [-2.81, 13.22], [-2.81, 14.69], [-2.82, 15.00], [-2.77, 15.30], [-2.69, 15.60], [-2.59, 15.88],
        [-2.46, 16.15], [-2.30, 16.41], /* W9A-L */ [-1.85, 16.92], [-1.50, 17.19], [-1.11, 17.41],
        [-0.70, 17.57], [-0.27, 17.66], [ 0.17, 17.70], [ 0.61, 17.66], [ 0.90, 17.59], [ 1.61, 17.41],
        [ 2.32, 17.25], [ 3.02, 17.08], [ 3.73, 16.88], [ 4.42, 16.65], [ 5.11, 16.40],
        [ 5.78, 16.06], /* W9A-R */ [ 6.32, 15.56], [ 6.88, 14.85], [ 6.98, 14.59], [ 7.06, 14.33],
        [ 7.12, 14.06], [ 7.14, 13.79], [ 7.15, 13.52], [ 7.05, 13.10]
      ];
      const yWBot = toWorldY(1.35), yWTop = toWorldY(7.06);
      const yWin0 = toWorldY(1.85), yWin1 = toWorldY(3.65); // W9A: 寬 70 × 高 180 cm (+185 ~ +365)
      for (let i = 0; i < SOUTH_DRUM_ARC.length - 1; i++) {
        const [x1, z1] = SOUTH_DRUM_ARC[i], [x2, z2] = SOUTH_DRUM_ARC[i + 1];
        const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
        if (len < 0.05) continue;
        const ux = dx / len, uz = dz / len, nx = -uz, nz = ux;
        const mx = (x1 + x2) * 0.5, mz = (z1 + z2) * 0.5;
        const isW9A = (i === 7 || i === 22);
        if (isW9A) {
          // 窗台以下實牆 (+135~+185) + 窗頂以上實牆 (+365~+706)
          vbox(drumWallPos, mx, yWBot, yWin0, mz, len + 0.03, 0.24, ux, uz, nx, nz);
          vbox(drumWallPos, mx, yWin1, yWTop, mz, len + 0.03, 0.24, ux, uz, nx, nz);
          // W9A 鋁窗外框（略凸牆面 3 cm 形成俐落窗框陰影）+ 內扇 + 橫料 + 玻璃
          vbox(mullPos, mx, yWin0, yWin0 + 0.06, mz, len, 0.27, ux, uz, nx, nz);
          vbox(mullPos, mx, yWin1 - 0.06, yWin1, mz, len, 0.27, ux, uz, nx, nz);
          vbox(mullPos, x1 + ux * 0.03, yWin0, yWin1, z1 + uz * 0.03, 0.06, 0.27, ux, uz, nx, nz);
          vbox(mullPos, x2 - ux * 0.03, yWin0, yWin1, z2 - uz * 0.03, 0.06, 0.27, ux, uz, nx, nz);
          const yMid = toWorldY(2.35);
          vbox(mullPos, mx, yMid - 0.025, yMid + 0.025, mz, len - 0.08, 0.14, ux, uz, nx, nz);
          pushQuad(w9aGlassPos, [x1 + ux * 0.05, yWin0 + 0.05, z1 + uz * 0.05], [x2 - ux * 0.05, yWin0 + 0.05, z2 - uz * 0.05], [x2 - ux * 0.05, yWin1 - 0.05, z2 - uz * 0.05], [x1 + ux * 0.05, yWin1 - 0.05, z1 + uz * 0.05]);
        } else {
          vbox(drumWallPos, mx, yWBot, yWTop, mz, len + 0.03, 0.24, ux, uz, nx, nz);
        }
      }
      // 東西兩肩 D5 (100 cm) 維修門（門高 220 cm + 上方實牆至 +706）
      [[-2.67, 12.88, 0, 1], [6.94, 12.72, 0, 1]].forEach(([dx0, dz0, ux, uz]) => {
        const nx = -uz, nz = ux;
        const yDTop = toWorldY(3.55);
        vbox(drumWallPos, dx0, yDTop, yWTop, dz0, 1.00, 0.22, ux, uz, nx, nz);
        vbox(mullPos, dx0, yWBot, yDTop, dz0 - 0.47, 0.06, 0.16, ux, uz, nx, nz);
        vbox(mullPos, dx0, yWBot, yDTop, dz0 + 0.47, 0.06, 0.16, ux, uz, nx, nz);
        vbox(mullPos, dx0, yDTop - 0.06, yDTop, dz0, 1.00, 0.16, ux, uz, nx, nz);
        vbox(doorAluPos, dx0, yWBot + 0.02, yDTop - 0.06, dz0, 0.88, 0.06, ux, uz, nx, nz);
      });
    }

    // ---- 6. A724 / A724-1 主入口門框與雙開玻璃門 (寬 3700 × 高 3650 mm, +137 ~ +502，精準對位圓廳西偏北開口) ----
    {
      const ux = PORTAL_UX, uz = PORTAL_UZ, nx = PORTAL_NX, nz = PORTAL_NZ;
      const pAt = (du, dn) => [PORTAL_CX + ux * du + nx * dn, PORTAL_CZ + uz * du + nz * dn];
      const W_TOT = 3.70, H_TOT = 3.65, PIER_W = 0.54, HEAD_H = 0.50, DOOR_H = 2.40, PORTAL_D = 1.15;
      const y0 = toWorldY(1.37), yDoor = toWorldY(1.37 + DOOR_H), yTrans = toWorldY(1.37 + H_TOT - HEAD_H), yTop = toWorldY(1.37 + H_TOT);
      // 外門框左右寬柱腳 (540×1150 穿透圓弧帷幕密接) + 上方 500mm 門頭箱型梁框 (A724 / A724-1)
      const [lx, lz] = pAt(-(W_TOT - PIER_W) * 0.5, 0);
      const [rx, rz] = pAt( (W_TOT - PIER_W) * 0.5, 0);
      const [hx, hz] = pAt(0, 0);
      vbox(portalPos, lx, y0, yTrans, lz, PIER_W, PORTAL_D, ux, uz, nx, nz);
      vbox(portalPos, rx, y0, yTrans, rz, PIER_W, PORTAL_D, ux, uz, nx, nz);
      vbox(portalPos, hx, yTrans, yTop, hz, W_TOT, PORTAL_D + 0.04, ux, uz, nx, nz);
      // 門框內建不鏽鋼門樘 + 橫料 + 雙開門扇外框 (淨寬 1680 + 兩側邊窗，對位 GLB 門扇平面 dn = -0.08)
      const clearW = W_TOT - 2 * PIER_W;
      const dnDoor = -0.08;
      const [dx0, dz0] = pAt(0, dnDoor);
      const [dlx, dlz] = pAt(-0.86, dnDoor);
      const [drx, drz] = pAt( 0.86, dnDoor);
      vbox(doorAluPos, dx0, yDoor, yDoor + 0.08, dz0, clearW, 0.14, ux, uz, nx, nz);
      vbox(doorAluPos, dlx, y0, yTrans, dlz, 0.06, 0.14, ux, uz, nx, nz);
      vbox(doorAluPos, drx, y0, yTrans, drz, 0.06, 0.14, ux, uz, nx, nz);
      // 雙開玻璃門扇冒頭與豎框 (每扇 820×2395 mm)
      [-1, 1].forEach(sg => {
        const duLeaf = sg * 0.415;
        const [fx, fz] = pAt(duLeaf, dnDoor);
        const [s1x, s1z] = pAt(duLeaf - 0.38, dnDoor);
        const [s2x, s2z] = pAt(duLeaf + 0.38, dnDoor);
        vbox(doorAluPos, fx, y0 + 0.01, y0 + 0.11, fz, 0.81, 0.055, ux, uz, nx, nz);
        vbox(doorAluPos, fx, yDoor - 0.07, yDoor, fz, 0.81, 0.055, ux, uz, nx, nz);
        vbox(doorAluPos, s1x, y0 + 0.01, yDoor, s1z, 0.055, 0.055, ux, uz, nx, nz);
        vbox(doorAluPos, s2x, y0 + 0.01, yDoor, s2z, 0.055, 0.055, ux, uz, nx, nz);
        // 1240 mm 不鏽鋼長把手 (A724 標註把杆 1240，內外各一支)
        [-1, 1].forEach(sd => {
          const [px, pz] = pAt(sg * 0.12, dnDoor + sd * 0.08);
          vbox(handlePos, px, toWorldY(2.00), toWorldY(3.24), pz, 0.032, 0.032, ux, uz, nx, nz);
        });
      });
    }

    // 合併並掛載各類鋼構與帷幕 Mesh
    const mount = (pos, mat, ud, edgeAng) => {
      const geo = archPosGeo(pos);
      if (!geo) return;
      const m = new THREE.Mesh(geo, mat);
      m.userData = ud;
      grpLobbySteel.add(m);
      if (edgeAng) grpLobbySteel.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, edgeAng), makeLineMat(0x1e293b, 0.35)));
    };
    mount(platePos, plateMat, {
      type: 'ifc', tag: '鋼柱基板／端板', color: '#263140',
      title: 'SC1／SC2 鋼柱柱底基板與加勁肋（S911 詳圖 1、8A、8B）',
      elev: '1F +135 柱底（5cm 無收縮砂漿＋PL 32×550×550／520×520）',
      area: '10 處鋼柱基板 ＋ 6 處 BR1 頂端接合板', wp: '防水須繞柱基收頭並防銹處理',
      src: 'S911 鋼構接合詳圖(一)', desc: '依 S911 繪製柱底鋼板、十字加勁肋與 BR1 斜撐頂端高張力螺栓端板。'
    }, 30);
    mount(sj1WingPos, steelMat, {
      type: 'ifc', tag: '屋頂鋼梁 SJ1', color: '#3b4859',
      title: '中央大廳兩翼屋頂 H 型鋼梁 SJ1（RH-350×175×7×11）',
      elev: '梁底 +690 → 梁頂 +725 cm（上方 DS1 鋼承板頂 +740）',
      area: '東西雙翼共 14 支 SJ1 鋼梁（與 A／B 棟留 20 cm 伸縮縫）', wp: '梁底銜接全高帷幕頂框',
      src: 'S208 二層結構平面圖 ／ S303 ／ S304',
      desc: '依 S208 實圖座標繪製真正 RH-350×175 工字 H 型鋼斷面，承托兩翼 150 mm 鋼承板屋頂與弧形玫瑰金雨遮包版。'
    }, 28);
    mount(sj1DrumPos, steelMat, {
      type: 'ifc', tag: '圓廳鋼梁 SJ1', color: '#3b4859',
      title: '中央圓廳高屋頂 H 型鋼架 SJ1（RH-350×175×7×11）',
      elev: '梁底 +835 → 梁頂 +870 cm（上方 DS1 鋼承板頂 +885）',
      area: '橢圓弧形環梁 ＋ 內部井字鋼梁（6 支 SC1 柱承托）', wp: '高屋頂鋼構架，外側包覆玫瑰金圓筒包版',
      src: 'S208 右下中央圓廳放大圖 ／ A309',
      desc: '依 S208 圓廳放大圖精準繪製橢圓外環弧形 H 型鋼梁與內部 2×2 井字鋼構架。'
    }, 28);
    mount(mullPos, mullMat, {
      type: 'curtain_frame', tag: '大廳全高帷幕', color: '#334155',
      title: '中央大廳全高弧形玻璃帷幕鋁框系統（通頂抵 SJ1 鋼梁／包版底）',
      elev: `1F 止水墩頂 (+${Math.round(curbH * 100)} cm) → 頂框 +700 cm（H ≈ 5.50 m）`,
      area: '西翼＋中央圓廳＋東翼全高立柱（間距 ~1.25 m）＋三道橫料',
      wp: '下緣泥漿崁縫為 1F 一次版防水收頭線；上緣密接鋼構包版底',
      src: 'A107 ／ A201 ／ A202 ／ A309 大廳入口外牆剖面圖',
      desc: '補齊原先 +585 至 +700 間之空隙，依 A201／A309 繪製通頂全高弧形帷幕立柱、橫料與連續頂框，完整收頭至上方鋼構雨遮包版下緣。'
    }, 35);
    mount(portalPos, portalMat, {
      type: 'curtain_frame', tag: 'A724 主入口門框', color: '#b8967c',
      title: '中央大廳主入口門框（A724：寬 3700 × 高 3650 mm）',
      elev: '+137 門檻 → +502 cm 門頭頂（上方接全高帷幕氣窗至 +700）',
      area: '門框寬 3.70 m × 高 3.65 m（門頭 500 mm 內含箱型鋼梁）',
      wp: '門檻順平 +137（DORMA-80V 地鉸鏈／刮泥墊區，無凸起止水墩）',
      src: 'A7-24 主入口門詳圖 ／ A7-24-1 ／ A309',
      desc: '依 A724／A724-1 實圖尺寸繪製 3700×3650 mm 主入口門框與內置鋼框構造。'
    }, 30);
    mount(doorAluPos, doorAlu, {
      type: 'curtain_frame', tag: 'A724 主入口雙開門', color: '#9e7d62',
      title: '主入口雙開玻璃門扇（2400 mm 高 ＋ 750 mm 氣窗）',
      elev: '+137 → +377 cm 門扇；+377 → +452 cm 氣窗',
      area: '雙開門淨寬 1680 mm（每扇 820×2395 mm）', wp: '無障礙順平門檻',
      src: 'A7-24 主入口門詳圖', desc: '配 DORMA-80V 地鉸鏈與 MIWA 鎖具。'
    }, 30);
    mount(handlePos, handleMat, {
      type: 'curtain_frame', tag: '主入口門把', color: '#94a3b8',
      title: '不鏽鋼長型把手（把杆長 1240 mm）', elev: '+200 ～ +324 cm', area: '雙開內外共 4 支', wp: '—', src: 'A7-24', desc: ''
    }, 0);
    mount(drumWallPos, makeMat({ color: 0xd4d2ce, roughness: 0.85, metalness: 0.02 }), {
      type: 'ifc', tag: '大廳南側圓弧 RC 牆', color: '#a8a29e',
      title: '中央圓廳南側全高圓弧 RC 實牆（含 W9A 狹長窗×2、D5 門×2）',
      elev: '1F +135 → 圓筒包版底 +706 cm（連續無缺口）',
      area: '依 A107／A202 實圖全高封閉，涵蓋南側圓弧與兩側肩部',
      wp: '室外側一次版防水直接上翻 RC 圓弧牆面 30 cm',
      src: 'A107_20261125 ／ A202_20261125 東南立面圖',
      desc: '依 A107 與 A202 東南立面圖補齊南側全高弧形 RC 牆（通頂抵玫瑰金圓筒包版底 +706，封閉原缺失之弧牆缺口），並依實圖開設左右兩處 W9A (70×180 cm) 狹長窗與兩肩 D5 (100 cm) 維修門。'
    }, 35);
    const lobbyGlassMat = makeMat({ color: 0x2b4a63, roughness: 0.06, metalness: 0.35, transparent: true, opacity: 0.78, depthWrite: false });
    const wingGGeo = archPosGeo(wingGlassPos.concat(w9aGlassPos));
    if (wingGGeo) {
      const m = new THREE.Mesh(wingGGeo, lobbyGlassMat);
      m.renderOrder = 10;
      m.userData = {
        type: 'curtain_frame', tag: '大廳帷幕／W9A 玻璃', color: '#38bdf8',
        title: '東西翼伸縮縫補齊玻璃 ＋ 南側 W9A 窗玻璃',
        elev: '1F 止水墩頂 → 包版底 +696 cm／W9A +185~+365',
        area: '東西翼 4 處收頭封閉 ＋ 2 樘 W9A 窗', wp: '框下崁縫收頭',
        src: 'A107_20261125 ／ A202_20261125',
        desc: '補齊東西翼帷幕與 A／B 棟柱體間之伸縮縫玻璃收頭，並裝設南側圓弧牆 2 樘 W9A 狹長窗玻璃。'
      };
      grpLobbySteel.add(m);
    }
  }

  // ===== 8C. 2F～3F：RC 結構體 (IFC 實模) ＋ 門窗／RC 牆 (G0758 GLB；已移除外牆包版) =====
  //   樓層高程依建築剖面 A301/A302：2F +600、3F +1020、4F +1360（IFC 為 +460/+800/+1140，已調整）
  //   2F：2FL 柱 (+600→+1020)、天花 = 3FL 梁＋版 (IFC 2F 無牆 → RC 牆用 GLB)
  //   3F：3FL 柱＋RC 牆 369 道 (+1020→+1360)、天花 = 4FL 梁＋版
  //   GLB 各層層底對齊 IFC 樓層，原尺寸，於上層版底截切 (GLB 2F 樓高 4.2 m > IFC 3.4 m)
  const UP = window.BH13_2F3F || null;
  const grpUp = { 2: { ifc: new THREE.Group(), glb: new THREE.Group() }, 3: { ifc: new THREE.Group(), glb: new THREE.Group() } };
  [2, 3].forEach(n => { scene.add(grpUp[n].ifc, grpUp[n].glb); grpUp[n].ifc.visible = false; grpUp[n].glb.visible = false; });
  let archTop = 1; // 預設：1F 實寸（0=僅地坪, 1=1F 實寸, 2=至 2F, 3=至 3F）
  const UP_STYLE = Object.assign({}, GLB_STYLE, {
    part: { roughness: 0.85 }
  });
  function b64Geo(b64, sc) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const i16 = new Int16Array(bytes.buffer);
    const arr = new Float32Array(i16.length);
    for (let i = 0; i < i16.length; i += 3) { arr[i] = i16[i] * sc; arr[i + 1] = toWorldY(i16[i + 1] * sc); arr[i + 2] = i16[i + 2] * sc; }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    geo.computeVertexNormals();
    return geo;
  }
  function rebuildUpper() {
    [2, 3].forEach(n => ['ifc', 'glb'].forEach(k => { const g = grpUp[n][k]; while (g.children.length) g.remove(g.children[0]); }));
    if (!UP) return;
    const sc = UP.meta.scale || 0.002;
    const SRC = 'BH13_軀體_20260103.ifc（全棟）';
    const IFC_DEF = {
      f2_cols:   [2, 0xc9ccd1, '2F 結構柱', '2FL 柱', '柱底 2F +600 → 柱頂 3F +1020（2F 樓高 420 cm；IFC 原 340 cm 已拉伸）'],
      f3_beams:  [2, 0xbfc5ce, '3FL 結構梁（2F 天花）', '3FL 梁', '梁底 +930~+970 → 梁頂 +1020'],
      f3_slabs:  [2, 0xd4d7dc, '3FL 樓板（2F 天花／3F 地坪）', '3FL 版', '版底 +1002 → 版頂 +1020（18 cm）'],
      f3_cols:   [3, 0xc9ccd1, '3F 結構柱', '3FL 柱', '柱底 3F +1020 → 柱頂 4F +1360'],
      f3_walls:  [3, 0xd6d3d1, '3F RC 牆', '3FL 牆', '牆底 +1020 → 牆頂 +1360'],
      f3_frames: [3, 0xbfc5ce, '3F 結構構架', '3FL 構架', '+1300 → +1360'],
      f4_beams:  [3, 0xbfc5ce, '4FL 結構梁（3F 天花）', '4FL 梁', '梁底 +1270~+1310 → 梁頂 +1360'],
      f4_slabs:  [3, 0xd4d7dc, '4FL 樓板（3F 天花）', '4FL 版', '版底 +1337 → 版頂 +1360']
    };
    Object.keys(IFC_DEF).forEach(k => {
      const b = UP.ifc[k]; if (!b) return;
      const [fl, col, title, tag, elev] = IFC_DEF[k];
      const geo = b64Geo(b.b64, sc);
      const m = new THREE.Mesh(geo, makeMat({ color: col, roughness: 0.8 }));
      m.userData = { type: 'ifc', tag, color: '#94a3b8', title: `${title}（Revit 實模 ${b.elems} ${k.includes('slab') ? '片' : k.includes('wall') ? '道' : '支'}）`,
        elev, area: k === 'f3_walls' ? `牆長約 ${b.len} m` : k.includes('slab') ? `${b.topArea.toFixed(1)} m²` : `${b.elems} 支`,
        wp: '—', src: SRC, desc: '新版全棟 IFC 依樓層歸屬擷取之結構實模，平面尺寸未改；樓層高程依建築剖面 A301／A302（2026-08-06）調整：IFC 2FL +460／3FL +800／4FL +1140 → 2F +600／3F +1020／4F +1360（3FL 以上整體上移 220 cm、2F 柱拉伸為 420 cm）。IFC 2F 未建牆，2F RC 牆改以 G0758 建築模型顯示。' };
      grpUp[fl].ifc.add(m);
      grpUp[fl].ifc.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 28), makeLineMat(0x64748b, 0.45)));
    });
    [['f2', 2], ['f3', 3]].forEach(([fk, n]) => {
      const F = UP.glb[fk]; if (!F) return;
      Object.keys(F.buckets).forEach(key => {
        const bk = F.buckets[key];
        const st = UP_STYLE[key] || {};
        const geo = b64Geo(bk.b64, sc);
        const mat = makeMat({ color: st.color !== undefined ? st.color : bk.color, roughness: st.roughness !== undefined ? st.roughness : 0.6,
          metalness: st.metalness || 0.02, transparent: !!st.glass, opacity: st.glass ? st.opacity : 1, depthWrite: !st.glass });
        const mesh = new THREE.Mesh(geo, mat);
        if (st.glass) mesh.renderOrder = 10;
        mesh.userData = { type: 'ifc', tag: `${n}F 門窗與 RC 牆`, color: '#' + mat.color.getHexString(), title: `${n}F ${bk.label}（${bk.mats.join('、')}）`,
          elev: `GLB 層底 ${F.glbBase.toFixed(2)} m → IFC ${n}FL +${Math.round(F.base * 100)}；上層版底 +${Math.round(F.cut * 100)} 截切`,
          area: `${bk.tris.toLocaleString()} 三角面`, wp: key === 'rcwall' ? 'RC 結構牆（無外牆包版）' : '—', src: `bh13-3d-G0758 / bh13.glb（A|${n + 1}、B|${n + 1}；已移除外牆包版）`,
          desc: n === 2
            ? 'GLB 2F 樓高 4.2 m 與建築剖面一致，層底對齊 2F +600（−5 cm），於 3F 版底 +1002 截切。已移除外牆石材／鋁板／外牆磚／欄杆等包版，僅留門窗與 RC 牆。'
            : 'GLB 3F 樓高 3.4 m 與建築剖面一致，層底對齊 3F +1020（−5 cm）。已移除外牆包版、欄杆與家具，僅留門窗、隔間與樓梯。' };
        grpUp[n].glb.add(mesh);
        if (!st.glass && key !== 'frame' && key !== 'rail') grpUp[n].glb.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 35), makeLineMat(0x1f2937, 0.22)));
      });
      // --- 2F／3F 門窗細部構件（由真實 GLB 玻璃片分平面自動建置：外框、滴水窗台、立柱、橫料、錯位橫拉窗扇、內推扇與把手） ---
      if (F.buckets.glass) buildUpperWinDetails(n, F.buckets.glass, sc);
    });
    const el = document.getElementById('archUpStat');
    if (el) el.textContent = `2F：柱 ${UP.ifc.f2_cols.elems}｜3FL 梁 ${UP.ifc.f3_beams.elems}＋版 ${UP.ifc.f3_slabs.elems}　3F：柱 ${UP.ifc.f3_cols.elems}｜RC 牆 ${UP.ifc.f3_walls.elems} 道（約 ${UP.ifc.f3_walls.len} m）｜4FL 梁 ${UP.ifc.f4_beams.elems}＋版 ${UP.ifc.f4_slabs.elems}`;
  }

  // ===== 8C2. 2F 商辦公設落地帷幕 ＋ 3F 住宅鋁門窗細部（依 A201/A202 立面分割與實模玻璃片精準對位） =====
  function buildUpperWinDetails(floorNum, glassBucket, sc) {
    const bin = atob(glassBucket.b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const i16 = new Int16Array(bytes.buffer);

    // 1. 解析每個垂直玻璃三角面並依「法向量同向＋共頂點」分組為獨立平面玻璃片（自動拆開 90° L 形轉角玻璃！）
    const tris = [];
    for (let i = 0; i < i16.length; i += 9) {
      const p0 = [i16[i] * sc, i16[i + 1] * sc, i16[i + 2] * sc];
      const p1 = [i16[i + 3] * sc, i16[i + 4] * sc, i16[i + 5] * sc];
      const p2 = [i16[i + 6] * sc, i16[i + 7] * sc, i16[i + 8] * sc];
      const ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2];
      const bx = p2[0] - p0[0], by = p2[1] - p0[1], bz = p2[2] - p0[2];
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
      const nl = Math.hypot(nx, ny, nz);
      if (nl < 1e-4) continue;
      nx /= nl; ny /= nl; nz /= nl;
      if (Math.abs(ny) > 0.35) continue; // 略過水平面
      const hLen = Math.hypot(nx, nz) || 1;
      nx /= hLen; nz /= hLen;
      // 統一法向符號便於比對共面
      if (nx < -0.01 || (Math.abs(nx) <= 0.01 && nz < 0)) { nx = -nx; nz = -nz; }
      const dPlane = p0[0] * nx + p0[2] * nz;
      tris.push({ pts: [p0, p1, p2], nx, nz, dPlane });
    }
    if (!tris.length) return;

    const parent = tris.map((_, i) => i);
    const find = i => parent[i] === i ? i : (parent[i] = find(parent[i]));
    const unite = (a, b) => { a = find(a); b = find(b); if (a !== b) parent[a] = b; };
    const vmap = new Map();
    tris.forEach((tr, ti) => {
      const nBin = `${Math.round(tr.nx * 10)}_${Math.round(tr.nz * 10)}_${Math.round(tr.dPlane * 5)}`;
      tr.pts.forEach(([x, y, z]) => {
        const k = `${nBin}|${Math.round(x * 16)},${Math.round(y * 16)},${Math.round(z * 16)}`;
        if (vmap.has(k)) unite(ti, vmap.get(k)); else vmap.set(k, ti);
      });
    });
    const groups = new Map();
    tris.forEach((tr, ti) => {
      const r = find(ti);
      if (!groups.has(r)) groups.set(r, []);
      groups.get(r).push(tr);
    });

    const outerPos = [];
    const sashPos = [];
    const handlePos = [];
    const vbox = (arr, cx, y0, y1, cz, w, d, ux, uz, nx, nz) => pushBoxPrism(arr, cx, (y0 + y1) * 0.5, cz, w, y1 - y0, d, ux, uz, nx, nz);
    let panelCount = 0;

    groups.forEach(tlist => {
      // 平均法向與切向
      let nx = 0, nz = 0;
      tlist.forEach(t => { nx += t.nx; nz += t.nz; });
      const nl = Math.hypot(nx, nz) || 1;
      nx /= nl; nz /= nl;
      const ux = -nz, uz = nx;

      // 投影到 (u, y, n) 取得精準矩形窗面邊界
      let uMin = 1e9, uMax = -1e9, yMin = 1e9, yMax = -1e9, nSum = 0, nCnt = 0;
      tlist.forEach(t => t.pts.forEach(([x, y, z]) => {
        const u = x * ux + z * uz;
        const n = x * nx + z * nz;
        if (u < uMin) uMin = u; if (u > uMax) uMax = u;
        if (y < yMin) yMin = y; if (y > yMax) yMax = y;
        nSum += n; nCnt++;
      }));
      const W = uMax - uMin, H = yMax - yMin;
      if (W < 0.35 || H < 0.35) return;
      // 2F 略過 1F 中央大廳弧形翼玻璃頂段（Y ∈ [6.00, 6.95] 已由 grpLobbySteel 建置全高帷幕）
      if (floorNum === 2 && yMax < 7.05 && yMin < 6.08) return;

      const uMid = (uMin + uMax) * 0.5;
      const nMid = nSum / nCnt;
      const pt = (u, dn) => [ux * u + nx * (nMid + dn), uz * u + nz * (nMid + dn)];
      const y0 = toWorldY(yMin), y1 = toWorldY(yMax);
      panelCount++;

      // --- A. 2F 商辦／公設大面落地帷幕與鋁門窗（依 A201/A202 分割） ---
      if (floorNum === 2) {
        const F = 0.075, FD = 0.145;
        const [cx, cz] = pt(uMid, 0);
        const [lx, lz] = pt(uMin + F * 0.5, 0);
        const [rx, rz] = pt(uMax - F * 0.5, 0);
        // 外框（上框、下框＋窗台滴水壓條、左右豎框）
        vbox(outerPos, cx, y1 - F, y1, cz, W + 0.02, FD, ux, uz, nx, nz);
        vbox(outerPos, cx, y0, y0 + F, cz, W + 0.02, FD + 0.03, ux, uz, nx, nz);
        vbox(outerPos, lx, y0, y1, lz, F, FD, ux, uz, nx, nz);
        vbox(outerPos, rx, y0, y1, rz, F, FD, ux, uz, nx, nz);

        // 依寬度與高度建立立柱與橫料（北向 8.5m 大跨度依 A201 採左右側窗＋中央 360cm 展示窗分割）
        const yBotIn = y0 + F, yTopIn = y1 - F;
        if (W >= 2.0) {
          // 計算立柱相對座標 uRel ∈ [-W/2, +W/2]
          let mullU = [];
          if (Math.abs(W - 8.5) < 0.4 && Math.abs(uz) < 0.15 && (cz < -10.5)) {
            // A201 北向店鋪 2F 標準 850 cm 門窗分割：左右各 125+120 cm，中央 360 cm 大景觀窗
            mullU = [-3.00, -1.80, 1.80, 3.00];
          } else {
            const nBay = Math.max(2, Math.round(W / 1.65));
            for (let k = 1; k < nBay; k++) mullU.push(-W * 0.5 + (W * k) / nBay);
          }
          mullU.forEach(du => {
            const [mx, mz] = pt(uMid + du, 0);
            vbox(outerPos, mx, yBotIn, yTopIn, mz, 0.065, FD * 0.92, ux, uz, nx, nz);
          });

          // 上方氣窗／推射窗橫料（距頂 65 cm，對應 A201 2F 頂部開啟扇）
          if (H >= 2.2) {
            const yTr = toWorldY(yMax - 0.65);
            vbox(outerPos, cx, yTr - 0.032, yTr + 0.032, cz, W - F * 2, FD * 0.80, ux, uz, nx, nz);
            // 落地全高帷幕增設腰線安全橫料 (+95 cm，避免整片落地玻璃無防撞分格)
            if (H >= 3.05 && yMin <= 6.26) {
              const yWaist = toWorldY(yMin + 0.95);
              vbox(sashPos, cx, yWaist - 0.024, yWaist + 0.024, cz, W - F * 2, FD * 0.62, ux, uz, nx, nz);
            }
            // 上方氣窗內建推射窗內扇框（間隔配置，增添立體層次）
            const edges = [-W * 0.5 + F, ...mullU, W * 0.5 - F];
            for (let b = 0; b < edges.length - 1; b++) {
              const bw = edges[b + 1] - edges[b];
              if (bw < 0.75 || bw > 2.2 || (edges.length > 4 && b % 2 === 1)) continue;
              const bu = uMid + (edges[b] + edges[b + 1]) * 0.5;
              const [bx, bz] = pt(bu, 0.018);
              const [blx, blz] = pt(uMid + edges[b] + 0.055, 0.018);
              const [brx, brz] = pt(uMid + edges[b + 1] - 0.055, 0.018);
              vbox(sashPos, bx, yTr + 0.04, yTr + 0.085, bz, bw - 0.08, 0.05, ux, uz, nx, nz);
              vbox(sashPos, bx, yTopIn - 0.045, yTopIn, bz, bw - 0.08, 0.05, ux, uz, nx, nz);
              vbox(sashPos, blx, yTr + 0.04, yTopIn, blz, 0.045, 0.05, ux, uz, nx, nz);
              vbox(sashPos, brx, yTr + 0.04, yTopIn, brz, 0.045, 0.05, ux, uz, nx, nz);
            }
          }
        } else {
          // 窄窗（如 0.70×1.95 m 梯廳／浴廁窗）：內扇＋水平橫料＋把手
          const yTr = toWorldY(yMin + H * 0.38);
          vbox(outerPos, cx, yTr - 0.028, yTr + 0.028, cz, W - F * 2, FD * 0.75, ux, uz, nx, nz);
          const [sx, sz] = pt(uMid, 0.014);
          vbox(sashPos, sx, yTr + 0.04, yTr + 0.08, sz, W - F * 2.2, 0.045, ux, uz, nx, nz);
          vbox(sashPos, sx, yTopIn - 0.04, yTopIn, sz, W - F * 2.2, 0.045, ux, uz, nx, nz);
          const [hx, hz] = pt(uMid + (W * 0.5 - F - 0.05), 0.05);
          vbox(handlePos, hx, yTr + 0.18, yTr + 0.34, hz, 0.022, 0.025, ux, uz, nx, nz);
        }
        return;
      }

      // --- B. 3F 住宅鋁門窗／陽台落地橫拉門細部（依 A201/A202 分割：外框＋錯位雙拉扇＋氣窗／防墜橫料＋把手） ---
      const F = 0.055, FD = 0.105;
      const [cx, cz] = pt(uMid, 0);
      const [lx, lz] = pt(uMin + F * 0.5, 0);
      const [rx, rz] = pt(uMax - F * 0.5, 0);
      // 鋁窗外框四邊（下框略突出作滴水窗台）
      vbox(outerPos, cx, y1 - F, y1, cz, W + 0.02, FD, ux, uz, nx, nz);
      vbox(outerPos, cx, y0, y0 + F, cz, W + 0.02, FD + 0.025, ux, uz, nx, nz);
      vbox(outerPos, lx, y0, y1, lz, F, FD, ux, uz, nx, nz);
      vbox(outerPos, rx, y0, y1, rz, F, FD, ux, uz, nx, nz);

      const yBotIn = y0 + F, yTopIn = y1 - F;
      const innerW = W - F * 2;

      if (H >= 2.75 && W >= 1.80) {
        // 1. 陽台落地雙開橫拉門（如 2.65×3.10 m）：上方固定氣窗 (55 cm) + 下方兩扇錯位橫拉落地門＋長把手
        const yTr = toWorldY(yMax - 0.55);
        vbox(outerPos, cx, yTr - 0.03, yTr + 0.03, cz, innerW, FD * 0.85, ux, uz, nx, nz);
        vbox(outerPos, cx, yTr + 0.03, yTopIn, cz, 0.045, FD * 0.72, ux, uz, nx, nz); // 氣窗中直料
        const lw = innerW * 0.5 + 0.03;
        [-1, 1].forEach(sg => {
          const dn = sg * 0.018; // 前後軌道錯位 36 mm
          const duC = sg * (innerW * 0.25 - 0.01);
          const [sx, sz] = pt(uMid + duC, dn);
          const [s1x, s1z] = pt(uMid + duC - lw * 0.5 + 0.025, dn);
          const [s2x, s2z] = pt(uMid + duC + lw * 0.5 - 0.025, dn);
          vbox(sashPos, sx, yBotIn, yBotIn + 0.075, sz, lw, 0.042, ux, uz, nx, nz);
          vbox(sashPos, sx, yTr - 0.085, yTr - 0.03, sz, lw, 0.042, ux, uz, nx, nz);
          vbox(sashPos, s1x, yBotIn, yTr - 0.03, s1z, 0.05, 0.042, ux, uz, nx, nz);
          vbox(sashPos, s2x, yBotIn, yTr - 0.03, s2z, 0.05, 0.042, ux, uz, nx, nz);
          // 落地門拉把（靠兩側豎框或中縫）
          const [hx, hz] = pt(uMid + duC - sg * (lw * 0.5 - 0.07), dn + sg * 0.045);
          vbox(handlePos, hx, toWorldY(yMin + 0.92), toWorldY(yMin + 1.26), hz, 0.024, 0.028, ux, uz, nx, nz);
        });
      } else if (W >= 1.28) {
        // 2. 住宅橫拉氣密窗（1.30~2.50 m）：高窗 (H ≥ 1.95 m) 依 A201/A202 下方設 60 cm 防墜固定窗橫料 + 上方兩扇錯位橫拉窗扇
        let ySash0 = yBotIn;
        if (H >= 1.95) {
          const yFix = toWorldY(yMin + 0.62);
          vbox(outerPos, cx, yFix - 0.028, yFix + 0.028, cz, innerW, FD * 0.85, ux, uz, nx, nz);
          ySash0 = yFix + 0.028;
        }
        const lw = innerW * 0.5 + 0.025;
        [-1, 1].forEach(sg => {
          const dn = sg * 0.015;
          const duC = sg * (innerW * 0.25 - 0.008);
          const [sx, sz] = pt(uMid + duC, dn);
          const [s1x, s1z] = pt(uMid + duC - lw * 0.5 + 0.02, dn);
          const [s2x, s2z] = pt(uMid + duC + lw * 0.5 - 0.02, dn);
          vbox(sashPos, sx, ySash0, ySash0 + 0.045, sz, lw, 0.036, ux, uz, nx, nz);
          vbox(sashPos, sx, yTopIn - 0.045, yTopIn, sz, lw, 0.036, ux, uz, nx, nz);
          vbox(sashPos, s1x, ySash0, yTopIn, s1z, 0.04, 0.036, ux, uz, nx, nz);
          vbox(sashPos, s2x, ySash0, yTopIn, s2z, 0.04, 0.036, ux, uz, nx, nz);
          const yH = (ySash0 + yTopIn) * 0.5;
          const [hx, hz] = pt(uMid + duC - sg * (lw * 0.5 - 0.055), dn + sg * 0.036);
          vbox(handlePos, hx, yH - 0.08, yH + 0.08, hz, 0.018, 0.022, ux, uz, nx, nz);
        });
      } else {
        // 3. 窄窗／推射窗／衛浴窗（W < 1.28 m）：外框＋內推窗扇（高窗含下方固定分隔橫料）＋執手
        let ySash0 = yBotIn + 0.01;
        if (H >= 1.65) {
          const yFix = toWorldY(yMin + 0.62);
          vbox(outerPos, cx, yFix - 0.026, yFix + 0.026, cz, innerW, FD * 0.80, ux, uz, nx, nz);
          ySash0 = yFix + 0.03;
        }
        const [sx, sz] = pt(uMid, 0.012);
        const [s1x, s1z] = pt(uMin + F + 0.022, 0.012);
        const [s2x, s2z] = pt(uMax - F - 0.022, 0.012);
        vbox(sashPos, sx, ySash0, ySash0 + 0.038, sz, innerW - 0.015, 0.04, ux, uz, nx, nz);
        vbox(sashPos, sx, yTopIn - 0.038, yTopIn, sz, innerW - 0.015, 0.04, ux, uz, nx, nz);
        vbox(sashPos, s1x, ySash0, yTopIn, s1z, 0.038, 0.04, ux, uz, nx, nz);
        vbox(sashPos, s2x, ySash0, yTopIn, s2z, 0.038, 0.04, ux, uz, nx, nz);
        const yH = (ySash0 + yTopIn) * 0.5;
        const [hx, hz] = pt(uMax - F - 0.045, 0.042);
        vbox(handlePos, hx, yH - 0.07, yH + 0.07, hz, 0.018, 0.024, ux, uz, nx, nz);
      }
    });

    const outerMat = makeMat({ color: 0x2a313b, roughness: 0.36, metalness: 0.52 });
    const sashMat  = makeMat({ color: 0x3b4452, roughness: 0.34, metalness: 0.56 });
    const hdlMat   = makeMat({ color: 0xd1d5db, roughness: 0.20, metalness: 0.88 });
    const ud = {
      type: 'curtain_frame', tag: `${floorNum}F 門窗細部`, color: '#334155',
      title: floorNum === 2 ? `2F 落地帷幕與鋁門窗細部（${panelCount} 面窗框／立柱／氣窗扇）` : `3F 住宅鋁門窗與陽台落地門細部（${panelCount} 樘外框／錯位拉扇／把手）`,
      elev: floorNum === 2 ? '2F +600 ～ 3FL 梁底 +945 cm' : '3F +1020 ～ 4FL 梁底 +1337 cm',
      area: `依真實玻璃窗位建置 ${panelCount} 處鋁門窗細部`,
      wp: '外牆無包版，窗框直接崁縫於 RC 結構開口',
      src: floorNum === 2 ? 'A108 ／ A201 ／ A202 ＋ G0758 2F 玻璃實模對位' : 'A109 ／ A201 ／ A202 ＋ G0758 3F 玻璃實模對位',
      desc: floorNum === 2
        ? '依 A201／A202 建築立面分割補齊 2F 商辦與公設大面落地帷幕外框、直料立柱、上方推射氣窗橫料與安全腰線橫料，解決原移除包版後 2F 門窗無框分割問題。'
        : '依 A201／A202 立面於 3F 全數 83 處住宅門窗補繪鋁窗外框、滴水窗台、防墜固定下窗橫料、前後軌錯位雙開橫拉窗扇、陽台落地門與金屬把手。'
    };
    [[outerPos, outerMat, 35], [sashPos, sashMat, 0], [handlePos, hdlMat, 0]].forEach(([arr, mat, ang]) => {
      const geo = archPosGeo(arr);
      if (!geo) return;
      const m = new THREE.Mesh(geo, mat);
      m.userData = ud;
      grpUp[floorNum].glb.add(m);
      if (ang) grpUp[floorNum].glb.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, ang), makeLineMat(0x111827, 0.28)));
    });
  }
  function syncUpper() {
    const f1ArchOn = document.getElementById('cF1Arch').checked;
    const showF1Struct = archTop >= 1;
    const showF1Arch = showF1Struct && f1ArchOn;
    grpF1Cols.visible = showF1Struct && !present;
    grpArchGlb.visible = showF1Arch && !!GLB1F;
    grpLobbySteel.visible = showF1Arch;
    grpArch.visible = false;
    grpCurtain.visible = false;
    const roofChk = document.getElementById('cArchRoof');
    const showRoof = archTop >= 2 ? true : (archTop === 1 && roofChk.checked);
    grpArchRoof.visible = showRoof;
    if (archTop >= 2) roofChk.checked = true;
    else if (archTop === 0) roofChk.checked = false;
    [2, 3].forEach(n => {
      grpUp[n].ifc.visible = archTop >= n;
      grpUp[n].glb.visible = archTop >= n && f1ArchOn;
    });
    syncLobbyRoof();
    document.querySelectorAll('#archTopSeg button').forEach(b => b.classList.toggle('on', +b.dataset.top === archTop));
  }
  function setArchTop(n) {
    archTop = Math.max(0, Math.min(3, n));
    if (archTop === 1) document.getElementById('cArchRoof').checked = false;
    syncUpper();
  }

  // ===== 9. FLAT SURFACE-STAMPED 3D ELEVATION LABELS =====
  const ELEV_LABELS = [
    { sid: 'GL-30',       text: 'GL. -30',           x:   1.5, z:  -6.0, w: 11.5, d: 4.4, rot: 0 },
    { sid: 'GL+135',      text: 'GL. +135',          x:  21.0, z:   4.8, w:  9.6, d: 3.8, rot: 0 },
    { sid: 'GL+135',      text: 'GL. +135',          x: -18.5, z:   5.5, w:  9.6, d: 3.8, rot: 0 },
    { sid: 'GL+135',      text: '+135',              x:   1.2, z:  13.5, w:  6.0, d: 2.5, rot: 0 },
    { sid: 'GL+130',      text: 'GL. +130',          x:  35.1, z:  -3.6, w:  8.4, d: 3.4, rot: 0 },
    { sid: 'GL+100',      text: 'GL. +100',          x:  21.3, z:  -7.4, w:  8.8, d: 3.5, rot: 0 },
    { sid: 'GL+55',       text: 'GL. +55',           x: -18.4, z:  -7.4, w:  8.8, d: 3.5, rot: 0 },
    { sid: 'GL+90',       text: '+90',               x:   1.6, z:   8.4, w:  5.2, d: 2.1, rot: 0 },
    { sid: 'GL+45',       text: 'GL. +45',           x: -29.5, z:  -4.2, w:  7.4, d: 2.5, rot: Math.PI / 2 },
    { sid: 'GL+0',        text: 'GL. +0',            x: -35.4, z: -14.8, w:  8.0, d: 3.1, rot: 0 },
    { sid: 'RAMP',        text: '1F截水溝 +20',       x: -37.5, z: -11.4, w:  7.8, d: 1.9, rot: 0, yOverride: 0.36 },
    { sid: 'RAMP',        text: '階梯頂蓋 +195~445',  x: -40.0, z:  -4.0, w:  8.8, d: 2.2, rot: Math.PI / 2, yOverride: 4.56 },
    { sid: 'RAMP',        text: '機車道 +130↘露天',   x:  41.3, z:  -3.5, w:  8.6, d: 2.2, rot: Math.PI / 2, yOverride: 0.65 },
    { sid: 'GL+85~+30',   text: '斜版 +85/+118~+30',  x: -34.2, z:  10.2, w:  8.4, d: 2.8, rot: 0, yOverride: 1.15 },
    { sid: 'GL+135',      text: 'BC-0 +155/+195',    x: -40.0, z:   5.1, w:  5.8, d: 1.15, rot: 0, yOverride: 2.05 },
    { sid: 'GL+125',      text: 'WB3 +125',          x: -39.8, z:  12.1, w:  5.6, d: 1.15, rot: -Math.PI / 4 },
    { sid: 'GL+145',      text: '+145',              x: -43.25, z:  6.9, w:  3.2, d: 0.85, rot: Math.PI / 2 },
    { sid: 'GL+90',       text: 'GL. +90',           x:  35.0, z:  12.8, w:  6.2, d: 2.6, rot: 0 },
    { sid: 'GL+0',        text: 'GL. +0',            x:  35.0, z:   8.2, w:  5.8, d: 2.4, rot: 0 },
    { sid: 'GL+168~+25',  text: '頂板 +168~+25',      x:  41.5, z:  10.1, w:  6.6, d: 2.1, rot: Math.PI / 2 },
    { sid: 'GL+232',      text: 'BC-9 +232',         x:  41.6, z:   5.0, w:  3.8, d: 1.1, rot: 0 },
    { sid: 'GL+15',       text: '樹穴 +15',           x:  -7.5, z:  12.9, w:  3.2, d: 1.4, rot: 0 },
    { sid: 'GL+15',       text: '樹穴 +15',           x:   8.5, z:  12.9, w:  3.2, d: 1.4, rot: 0 }
  ];

  const labelRecords = [];
  function makeFlatTextTexture(text) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 192;
    const ctx = cv.getContext('2d');
    let fs = 100;
    ctx.font = `900 ${fs}px "Segoe UI", "Microsoft JhengHei", Arial, sans-serif`;
    while (ctx.measureText(text).width > 460 && fs > 40) {
      fs -= 6;
      ctx.font = `900 ${fs}px "Segoe UI", "Microsoft JhengHei", Arial, sans-serif`;
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 10;
    ctx.lineWidth = Math.max(12, Math.round(fs * 0.18));
    ctx.strokeStyle = 'rgba(10,14,22,0.94)';
    ctx.strokeText(text, cv.width * 0.5, cv.height * 0.52);
    ctx.restore();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(text, cv.width * 0.5, cv.height * 0.52);
    const tex = new THREE.CanvasTexture(cv);
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return tex;
  }

  function orientFlatLabel(mesh, item, camRightXZ) {
    const meta = ELEV_META[item.sid] || {};
    const rawY = (item.yOverride !== undefined) ? item.yOverride : evalSlabY(item.sid, item.x, item.z);
    const y0 = toWorldY(rawY);
    let nx = 0, ny = 1, nz = 0;
    if (meta.sloped && item.yOverride === undefined) {
      const eps = 0.25;
      const dydx = (toWorldY(evalSlabY(item.sid, item.x + eps, item.z)) - toWorldY(evalSlabY(item.sid, item.x - eps, item.z))) / (2 * eps);
      const dydz = (toWorldY(evalSlabY(item.sid, item.x, item.z + eps)) - toWorldY(evalSlabY(item.sid, item.x, item.z - eps))) / (2 * eps);
      const nVec = new THREE.Vector3(-dydx, 1, -dydz).normalize();
      nx = nVec.x; ny = nVec.y; nz = nVec.z;
    }
    const normal = new THREE.Vector3(nx, ny, nz);
    const desiredRight = new THREE.Vector3(Math.cos(item.rot), 0, -Math.sin(item.rot));
    if (camRightXZ && desiredRight.dot(camRightXZ) < 0) desiredRight.negate();
    const right = desiredRight.clone().addScaledVector(normal, -desiredRight.dot(normal)).normalize();
    const up = new THREE.Vector3().crossVectors(normal, right).normalize();
    mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up, normal));
    mesh.position.set(item.x + normal.x * 0.08, y0 + normal.y * 0.08, item.z + normal.z * 0.08);
  }

  function getCamRightXZ() {
    const fwd = new THREE.Vector3().subVectors(controls.target, camera.position);
    fwd.y = 0;
    if (fwd.lengthSq() < 1e-4) return new THREE.Vector3(1, 0, 0);
    fwd.normalize();
    return new THREE.Vector3(-fwd.z, 0, fwd.x);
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
      const mat = new THREE.MeshBasicMaterial({
        map: makeFlatTextTexture(item.text), transparent: true, depthWrite: false,
        polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
        side: THREE.DoubleSide, clippingPlanes: clipPlanes
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(item.w, item.d), mat);
      mesh.renderOrder = 15;
      orientFlatLabel(mesh, item, cr);
      grpLabels.add(mesh);
      labelRecords.push({ group: mesh, mesh, item, sid: item.sid, anchor: mesh.position.clone() });
    });
    // Adjust curtain glass opacity per mode so interfaces & slabs stay crisp
    if (curtainGlassMatRef) {
      curtainGlassMatRef.opacity = (currentMode === 'iface') ? 0.16 : 0.24;
      curtainGlassMatRef.needsUpdate = true;
    }

    updateLabelVisibility();
  }

  function updateLabelVisibility() {
    const clipOn = renderer.localClippingEnabled;
    labelRecords.forEach(lr => {
      let show = true;
      if (isolatedElev && currentMode === 'elev' && lr.sid !== isolatedElev) show = false;
      if (currentMode === 'ramp' && lr.sid !== 'RAMP' && lr.sid !== 'GL+168~+25' && lr.sid !== 'GL+232' && lr.sid !== 'GL+85~+30' && lr.sid !== 'GL+125' && lr.sid !== 'GL+145') show = false;
      if (present && /^(1F截水溝|階梯頂蓋)/.test(lr.item.text)) show = false;
      if (present && currentMode === 'ramp') show = false;
      if (show && clipOn) show = clipPlanes.every(pl => pl.distanceToPoint(lr.anchor) >= -0.05);
      lr.group.visible = show;
    });
  }

  function setLabelsEnabled(on) {
    grpLabels.visible = on;
    document.getElementById('lblBtn').classList.toggle('on', on);
    if (on) updateFlatLabelFlip();
  }

  // ===== 10. SECTION BOX CLIPPING =====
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
      const yMin = -21.2;
      const w = xMax - xMin, h = Math.max(0.5, yMax - yMin), d = zMax - zMin;
      clipBoxHelper = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 }));
      clipBoxHelper.position.set((xMin + xMax) * 0.5, (yMin + yMax) * 0.5, (zMin + zMax) * 0.5);
      scene.add(clipBoxHelper);
    }
    // Adjust curtain glass opacity per mode so interfaces & slabs stay crisp
    if (curtainGlassMatRef) {
      curtainGlassMatRef.opacity = (currentMode === 'iface') ? 0.16 : 0.24;
      curtainGlassMatRef.needsUpdate = true;
    }

    updateLabelVisibility();
  }

  // ===== 11. APPLY PRESENTATION MODE (elev | wp | iface | ramp) =====
  function applyVisualMode() {
    // 11A. Basement structure opacity/tone
    ifcBaseRecords.forEach(r => {
      if (currentMode === 'arch') {
        r.mat.color.setHex(0x6b7280);
        r.mat.opacity = 0.14;
        r.edgeMat.opacity = 0.06;
      } else if (currentMode === 'ramp') {
        r.mat.color.setHex(r.key === 'ramp_walls' ? 0x94a3b8 : 0x4b5563);
        r.mat.opacity = r.key === 'ramp_walls' ? 0.52 : 0.22;
        r.edgeMat.opacity = r.key === 'ramp_walls' ? 0.45 : 0.14;
      } else if (currentMode === 'iface') {
        r.mat.color.setHex(0x4b5563);
        r.mat.opacity = 0.40;
        r.edgeMat.opacity = 0.18;
      } else {
        r.mat.color.setHex(r.baseColor);
        r.mat.opacity = r.baseOp;
        r.edgeMat.opacity = r.baseEdgeOp;
      }
      r.mat.needsUpdate = true;
    });

    // 11B. Real IFC 1F Slabs, Beams, 增築梁
    ifc1FRecords.forEach(r => {
      if (currentMode === 'elev') {
        if (r.isBeam) {
          r.mat.color.setHex(present ? 0x7b8494 : 0xb0b8c5);
          r.mat.opacity = isolatedElev ? 0.22 : 0.96;
          r.edges.visible = !isolatedElev;
        } else if (r.isBuildup) {
          r.mat.color.setHex(0xf59e0b);
          r.mat.opacity = isolatedElev ? 0.22 : 0.96;
          r.edges.visible = !isolatedElev;
        } else {
          r.mat.color.set((present && bandColor(r.sid)) || r.meta.color);
          const dim = isolatedElev && r.sid !== isolatedElev;
          r.mat.opacity = dim ? 0.14 : 0.96;
          r.edges.visible = !dim;
        }
      } else if (currentMode === 'wp') {
        // Outdoor sloped slabs (#70735 SW + #66630 SE) share outdoor WP blue so zero gray poke-through!
        if (r.sid === 'GL+85~+30' || r.sid === 'GL+168~+25') {
          r.mat.color.set('#0077e6');
          r.mat.opacity = 0.94;
          r.edges.visible = true;
        } else {
          r.mat.color.setHex(r.isBuildup ? 0x9ca3af : (r.isBeam ? 0x7a828f : 0x6b7280));
          r.mat.opacity = 0.86;
          r.edges.visible = !r.isBeam;
        }
      } else if (currentMode === 'iface') {
        const bc = present && !r.isBeam && !r.isBuildup && bandColor(r.sid);
        if (bc) {
          r.mat.color.set(bc);
          r.mat.opacity = 0.55;
          r.edges.visible = true;
        } else {
          r.mat.color.setHex(0x374151);
          r.mat.opacity = 0.36;
          r.edges.visible = false;
        }
      } else if (currentMode === 'arch') {
        // 建築完成：1F 樓板改清水混凝土色、梁與增築同色系
        r.mat.color.setHex(r.isBeam ? 0xb0b8c5 : (r.isBuildup ? 0xc4b9a8 : 0xcfd3d8));
        r.mat.opacity = 0.98;
        r.edges.visible = !r.isBeam;
      } else if (currentMode === 'ramp') {
        if (present) {
          r.mat.color.setHex(0x9ca3af);
          r.mat.opacity = r.isBeam ? 0.10 : 0.14;
          r.edges.visible = !r.isBeam;
        } else if (r.rampKey === 'ramp_scooter_curb') {
          r.mat.color.set(RAMP_META['ramp_scooter_curb'].color);
          r.mat.opacity = 0.96;
          r.edges.visible = true;
        } else if (r.sid === 'GL+85~+30') {
          // Semi-transparent SW sloped slab so you can see the car ramp curving underneath!
          r.mat.color.set('#9c1de7');
          r.mat.opacity = 0.36;
          r.edges.visible = true;
        } else {
          r.mat.color.setHex(0x374151);
          r.mat.opacity = 0.22;
          r.edges.visible = false;
        }
      }
      r.mat.needsUpdate = true;
    });

    // 11B2. Solid 1F columns & glass opacity per mode (crisp solid in elev/wp, lighter in ramp/iface so waterproofing shines through)
    grpF1Cols.traverse(o => {
      if (o.isMesh && o.material) {
        o.material.opacity = (currentMode === 'ramp' || currentMode === 'iface') ? 0.28 : 0.96;
        o.material.needsUpdate = true;
      }
    });
    grpArchGlb.traverse(o => {
      if (o.isMesh && o.material && o.material.transparent) {
        o.material.opacity = (currentMode === 'iface' || currentMode === 'ramp') ? 0.24 : (currentMode === 'wp' ? 0.45 : 0.72);
        o.material.needsUpdate = true;
      }
    });

    // 11C. Real IFC Ramps, Drains & Canopy (B2F~B5F auto-hidden in ramp WP mode unless manually toggled)
    ifcRampRecords.forEach(r => {
      const show = rampVisible[r.key] !== false;
      r.mesh.visible = show;
      r.edges.visible = show;
      if (currentMode === 'ramp' && present) {
        // 簡報模式：1F→B1F 汽、機車道斜版（Revit 實際斜面積 648.70 m²）上色，其餘淡化
        const wpRamp = ['ramp_car_1f_entry', 'ramp_car_1f_curve', 'ramp_scooter_1f_open', 'ramp_scooter_1f_under'].includes(r.key);
        r.mat.color.set(wpRamp ? RS1_COLOR : '#6b7280');
        r.mat.opacity = wpRamp ? 0.95 : 0.35;
        r.mat.emissiveIntensity = 0;
        r.edgeMat.opacity = wpRamp ? 0.8 : 0.35;
      } else if (currentMode === 'ramp') {
        r.mat.color.set(r.meta.color);
        r.mat.opacity = (r.key === 'ramp_car_b2b5') ? 0.25 : 0.96;
        r.mat.emissive.set(r.key.startsWith('drain_') ? r.meta.color : '#000000');
        r.mat.emissiveIntensity = r.key.startsWith('drain_') ? 0.45 : 0.08;
        r.edgeMat.opacity = (r.key === 'ramp_car_b2b5') ? 0.22 : 0.85;
      } else if (currentMode === 'wp' && present) {
        r.mat.color.set(r.key === 'ramp_scooter_curb' ? '#0077e6' : RS1_COLOR);
        r.mat.opacity = 0.92;
        r.mat.emissiveIntensity = 0;
      } else if (currentMode === 'wp') {
        r.mat.color.set(r.key === 'ramp_car_b2b5' ? '#6b7280' : r.meta.color);
        r.mat.opacity = r.key === 'ramp_car_b2b5' ? 0.55 : 0.92;
        r.mat.emissive.set(r.key.startsWith('drain_') ? r.meta.color : '#000000');
        r.mat.emissiveIntensity = r.key.startsWith('drain_') ? 0.30 : 0;
      } else if (currentMode === 'iface') {
        r.mat.color.setHex(0x4b5563);
        r.mat.opacity = 0.38;
        r.mat.emissiveIntensity = 0;
      } else if (currentMode === 'arch') {
        r.mat.color.setHex(r.key === 'ramp_car_b2b5' ? 0x6b7280 : 0xb8bec7);
        r.mat.opacity = r.key === 'ramp_car_b2b5' ? 0.30 : 0.92;
        r.mat.emissiveIntensity = 0;
      } else if (present) { // elev（簡報模式：車道結構灰色參考）
        r.mat.color.setHex(0x9ca3af);
        r.mat.opacity = 0.9;
        r.mat.emissiveIntensity = 0;
      } else { // elev
        r.mat.color.setHex(r.elevColor);
        r.mat.opacity = (r.key === 'ramp_car_b2b5') ? 0.88 : 0.95;
        r.mat.emissive.set(r.isEmissive ? r.meta.color : '#000000');
        r.mat.emissiveIntensity = r.isEmissive ? 0.25 : 0;
      }
      r.mat.needsUpdate = true;
    });

    // 11D. S207+A107 1F WP overlay polygons
    slabRecords.forEach(r => {
      if (currentMode === 'wp') {
        if (r.status === 'WP_OUTDOOR') {
          r.mat.color.set(present ? (bandColor(r.sid) || '#0077e6') : (r.sid === 'GL+135' || r.sid === 'GL+130' ? '#ff5c5c' : r.meta.wpColor));
          r.mat.opacity = 0.92;
        } else {
          r.mat.color.set('#6b7280');
          r.mat.opacity = 0.34;
        }
        r.edges.visible = true;
      } else if (currentMode === 'elev') {
        r.mat.color.set((present && bandColor(r.sid)) || r.meta.color);
        const dim = isolatedElev && r.sid !== isolatedElev;
        r.mat.opacity = dim ? 0.14 : 0.90;
        r.edges.visible = !dim;
      } else if (present && currentMode === 'iface') {
        r.mat.color.set(bandColor(r.sid) || '#374151');
        r.mat.opacity = r.status === 'WP_OUTDOOR' ? 0.6 : 0.3;
        r.edges.visible = true;
      } else {
        r.mat.color.set(r.status === 'WP_OUTDOOR' ? '#1e3a5f' : '#374151');
        r.mat.opacity = 0.35;
        r.edges.visible = false;
      }
      r.mat.needsUpdate = true;
    });

    // Adjust curtain glass opacity per mode so interfaces & slabs stay crisp
    if (curtainGlassMatRef) {
      curtainGlassMatRef.opacity = (currentMode === 'iface') ? 0.16 : 0.24;
      curtainGlassMatRef.needsUpdate = true;
    }

    grpRS1.visible = false;
    grpIfc1F.visible = !(present && currentMode === 'ramp');  // 簡報車道頁：拿掉 1F 版，直接看到 1F→B1F 斜版
    ifcBaseRecords.forEach(r => { if (r.key === 'ramp_walls' && present && currentMode === 'ramp') { r.mat.opacity = 0.18; r.edgeMat.opacity = 0.25; } });  // 改用 Revit 實際斜面（RS1 水平投影範圍僅留資料）
    // 簡報模式：白底上改用深色邊線，版塊分界清楚
    const edgeStyle = (m, op) => {
      if (!m) return;
      if (m._c0 === undefined) { m._c0 = m.color.getHex(); m._o0 = m.opacity; }
      if (present) { m.color.setHex(0x1f2937); m.opacity = op; } else { m.color.setHex(m._c0); m.opacity = m._o0; }
      m.transparent = true; m.needsUpdate = true;
    };
    ifc1FRecords.forEach(r => edgeStyle(r.edgeMat, r.isBeam ? 0.55 : 0.7));
    if (present && currentMode === 'elev') { grpCurb.visible = false; document.getElementById('cCurb').checked = false; }
    slabRecords.forEach(r => edgeStyle(r.edges.material, 0.6));
    updatePresentLegend();
    updateLabelVisibility();
  }

  // ===== 12. CAMERA TRANSITIONS & SECTION PRESETS =====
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
      setVals(false, -46, 46, -26, 22, 14);
    } else if (name === 'sw') {
      // Real West Car Ramp + 1F/B1F Trench Drains + 4-step Canopy + B1~B5 U-shaped Car Ramps!
      setVals(true, -45.5, -10.5, -18.5, 18.5, 8);
      flyTo([-64, 18, 36], [-32, -5.0, 2]);
    } else if (name === 'se') {
      // Real 21-segment East Scooter Ramp + Sloped Roof + BC-9 +232 + SE Turn to B1F!
      setVals(true, 22.0, 44.5, -16.0, 18.5, 8);
      flyTo([66, 20, 28], [36, -1.5, 4]);
    } else if (name === 'courtSec') {
      // 中庭剖面：沿 Z=+1 m 切開，由南向北看 GL+135 ↔ GL-30（165 cm）兩側立面
      setVals(true, -24, 26, -26, 1.0, 3.0);
      flyTo([1.5, 9.5, 27], [1.5, -0.8, -1]);
    } else if (name === 'pitSec') {
      // 樹穴剖面：沿 Z=+13.4 m 切過兩處樹穴，由南向北看 GL+135 ↔ GL+15（120 cm）
      setVals(true, -16, 17, -26, 13.4, 3.0);
      flyTo([0.6, 5.2, 31], [0.6, 0.2, 12.5]);
    } else if (name === 'court') {
      // Central Courtyard GL.-30 <-> +135 (165cm) & GL.+15 Tree Pits (120cm)
      setVals(true, -20, 22, -18, 17.5, 9.5);
      flyTo([4, 24, 38], [0, -1, 2]);
    }
  }

  const VIEWS = {
    sw:       () => { applySectionPreset('none'); flyTo([-74, 48, 66], [2, -5.5, 0]); },
    ne:       () => { applySectionPreset('none'); flyTo([72, 48, -64], [-2, -5.5, 0]); },
    swCut:    () => applySectionPreset('sw'),
    courtSec: () => applySectionPreset('courtSec'),
    pitSec:   () => applySectionPreset('pitSec'),
    rampRS1:  () => { applySectionPreset('none'); flyTo([-66, 30, 40], [-22, -1.5, 2]); },
    seCut:    () => applySectionPreset('se'),
    courtCut: () => applySectionPreset('court'),
    curbZoom: () => {
      if (currentMode !== 'wp' && currentMode !== 'iface') setMode('wp');
      applySectionPreset('none');
      flyTo([-5.5, 5.8, -1.5], [1.5, 1.35, 9.5]);
    },
    curbSouth: () => {
      if (currentMode !== 'wp' && currentMode !== 'iface') setMode('wp');
      applySectionPreset('none');
      flyTo([-15.5, 4.8, 22.0], [-16.0, 1.45, 11.5]);
    },
    top:      () => { applySectionPreset('none'); flyTo([0, 108, 0.5], [0, 0, 0]); },
    arch:     () => {
      applySectionPreset('none');
      document.getElementById('cF1Arch').checked = true;
      setArchTop(3);
      flyTo([-62, 40, 66], [0, 4.0, 2]);
    },
    archIn:   () => {
      applySectionPreset('none');
      document.getElementById('cF1Arch').checked = true;
      setArchTop(1);
      flyTo([4, 64, 50], [0, 0.5, 2]);
    }
  };

  // ===== 13. INTERACTIVE CLICK-TO-INSPECT & 3D TWO-POINT MEASURE =====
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
    if (ud.type === 'ramp') {
      document.getElementById('icTag').textContent = 'Revit 車道實模';
      document.getElementById('icTag').style.background = ud.meta.color;
      document.getElementById('icTitle').textContent = ud.meta.name;
      document.getElementById('icElev').textContent = ud.meta.elev;
      document.getElementById('icArea').textContent = ud.areaM2.toFixed(2) + ' m²';
      document.getElementById('icWp').textContent = ud.meta.wp;
      document.getElementById('icSrc').textContent = ud.meta.src;
      document.getElementById('icNote').textContent = ud.meta.desc;
    } else if (ud.type === 'ifc1f_slab') {
      document.getElementById('icTag').textContent = ud.meta.label;
      document.getElementById('icTag').style.background = ud.meta.color;
      document.getElementById('icTitle').textContent = `1F Revit 結構樓板 (${ud.elems} 塊)`;
      document.getElementById('icElev').textContent = `${(ud.minY * 100).toFixed(0)} ~ ${(ud.maxY * 100).toFixed(0)} cm`;
      document.getElementById('icArea').textContent = ud.areaM2.toFixed(2) + ' m²';
      document.getElementById('icWp').textContent = '詳見一次版防水分區';
      document.getElementById('icSrc').textContent = 'BH13_軀體_20260103.ifc';
      document.getElementById('icNote').textContent = ud.meta.desc;
    } else if (ud.type === 'ifc' || ud.type === 'curb_rc' || ud.type === 'curtain_frame' || ud.type === 'curb_wp') {
      document.getElementById('icTag').textContent = ud.tag;
      document.getElementById('icTag').style.background = ud.color;
      document.getElementById('icTitle').textContent = ud.title;
      document.getElementById('icElev').textContent = ud.elev;
      document.getElementById('icArea').textContent = ud.area;
      document.getElementById('icWp').textContent = ud.wp;
      document.getElementById('icSrc').textContent = ud.src;
      document.getElementById('icNote').textContent = ud.desc;
    } else if (ud.type === 'slab') {
      document.getElementById('icTag').textContent = ud.meta.label;
      document.getElementById('icTag').style.background = ud.meta.color;
      document.getElementById('icTitle').textContent = ud.status === 'WP_OUTDOOR' ? '1F 一次版室外防水施作面' : (ud.status === 'SOIL' ? '原土層室外區（免防水）' : '1F 建築物室內版面');
      document.getElementById('icElev').textContent = ud.meta.label;
      document.getElementById('icArea').textContent = ud.areaM2.toFixed(2) + ' m²';
      document.getElementById('icWp').textContent = ud.status === 'WP_OUTDOOR' ? '必做聚脲防水' : '免做室外聚脲';
      document.getElementById('icSrc').textContent = 'S207 + A107 分區';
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
    const collect = g => { if (g.visible) g.traverse(o => { if (o.isMesh && o.visible && o.parent.visible) targets.push(o); }); };
    collect(grpCurbWp);
    collect(grpCurb);
    collect(grpCurtain);
    collect(grpIfaces);
    collect(grpCarRamp);
    collect(grpScooterRamp);
    collect(grpSlabs);
    collect(grpIfc1F);
    collect(grpSoil);
    collect(grpClearance);
    collect(grpLobbySteel);
    collect(grpArchGlb);
    collect(grpArchRoof);
    collect(grpUp[2].glb);
    collect(grpUp[2].ifc);
    collect(grpUp[3].glb);
    collect(grpUp[3].ifc);
    if (measureMode) collect(grpBase);

    const hits = raycaster.intersectObjects(targets, false).filter(h => {
      if (!renderer.localClippingEnabled) return true;
      return clipPlanes.every(pl => pl.distanceToPoint(h.point) >= -0.05);
    });
    if (hits.length === 0) return;

    if (measureMode) {
      const p = hits[0].point.clone();
      if (measurePts.length >= 2) clearMeasure();
      measurePts.push(p);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), new THREE.MeshBasicMaterial({ color: 0x00f5ff }));
      dot.position.copy(p);
      grpMeasure.add(dot);
      if (measurePts.length === 2) {
        const a = measurePts[0], b = measurePts[1];
        grpMeasure.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), new THREE.LineBasicMaterial({ color: 0x00f5ff })));
        const dXY = Math.hypot(b.x - a.x, b.z - a.z);
        const unscaleY = y => (zScale === 1.0 || y <= BASE_ELEV) ? y : BASE_ELEV + (y - BASE_ELEV) / zScale;
        const dZ  = Math.abs(unscaleY(b.y) - unscaleY(a.y));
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

  // ===== 14. BUILD LEGENDS & WIRE UI CONTROLS =====
  function buildLegends() {
    // Tab 2: 1F Elevation Legend (IFC real slab areas + S207 reference)
    const totals = {};
    Object.keys(IFC.buckets).forEach(k => {
      if (k.startsWith('f1_slab_')) totals[k.replace('f1_slab_', '')] = IFC.buckets[k].topArea;
    });
    const order = ['GL+135','GL+130','GL+100','GL+55','GL+45','GL+45~+135','GL-30','GL+90','GL+0','GL+15','GL+85~+30','GL+168~+25'];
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

    // Tab 3: Waterproofing Interface Legend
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

    // Tab 4: Ramp Waterproofing Legend (Revit IFC real areas!)
    const rDiv = document.getElementById('rampLegend');
    rDiv.innerHTML = '';
    Object.keys(RAMP_META).forEach(key => {
      const m = RAMP_META[key];
      const b = IFC.buckets[key];
      let valTxt = b ? `${b.topArea.toFixed(1)} m²` : '';
      if (key === 'ramp_scooter_curb' && IFC.buckets['f1_slab_GL+168~+25']) {
        valTxt = `${(b.topArea + IFC.buckets['f1_slab_GL+168~+25'].topArea).toFixed(1)} m²`;
      }
      if (key === 'drain_1f') valTxt = 'L=11.2 m';
      if (key === 'drain_b1f') valTxt = 'L=8.9 m';
      if (key === 'ramp_car_b2b5') valTxt = '免施作';
      const row = document.createElement('div');
      row.className = 'leg-item';
      row.dataset.rkey = key;
      row.title = '單擊開關顯示｜雙擊鏡頭飛近檢視';
      row.innerHTML = `<div class="leg-left"><span class="swatch" style="background:${m.color}"></span><div><div class="leg-name">${m.name}</div><div class="leg-sub">${m.elev}</div></div></div><div class="leg-val">${valTxt}</div>`;
      row.addEventListener('click', () => {
        rampVisible[key] = !rampVisible[key];
        row.classList.toggle('dim', !rampVisible[key]);
        ifcRampRecords.forEach(r => { if (r.key === key) { r.mesh.visible = rampVisible[key]; r.edges.visible = rampVisible[key]; } });
        ifc1FRecords.forEach(r => { if (r.rampKey === key) { r.mesh.visible = rampVisible[key]; r.edges.visible = rampVisible[key]; } });
      });
      row.addEventListener('dblclick', () => {
        if (m.fly) { applySectionPreset('none'); flyTo(m.fly[0], m.fly[1]); }
      });
      rDiv.appendChild(row);
    });
  }

  function openTab(tabName) {
    document.querySelectorAll('#panelTabs button').forEach(x => x.classList.toggle('on', x.dataset.tab === tabName));
    document.querySelectorAll('.pane').forEach(p => p.classList.toggle('on', p.dataset.pane === tabName));
  }

  function setMode(mode) {
    const prevMode = currentMode;
    currentMode = mode;
    document.querySelectorAll('#modeBar button').forEach(b => b.classList.toggle('on', b.dataset.mode === mode));
    { const ob = document.querySelector('#modeBar button.on'); if (ob && ob.scrollIntoView && prevMode !== mode) ob.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
    const wantSlabs   = (mode === 'wp');
    const wantSoil    = (mode === 'wp');
    const wantIface   = (mode === 'iface' || mode === 'ramp');
    const wantCurb    = (mode === 'elev' || mode === 'wp' || mode === 'iface');
    const wantCurbWp  = (mode === 'wp' || mode === 'iface');

    document.getElementById('cSlabs').checked = wantSlabs;
    grpSlabs.visible = wantSlabs;
    document.getElementById('cSoil').checked = wantSoil;
    grpSoil.visible = wantSoil;
    document.getElementById('cIfaces').checked = wantIface;
    grpIfaces.visible = wantIface;
    document.getElementById('cCurb').checked = wantCurb;
    grpCurb.visible = wantCurb;
    document.getElementById('cCurbWp').checked = wantCurbWp;
    grpCurbWp.visible = wantCurbWp;
    // 車道模式預設隱藏實寸門窗以便專注斜坡，切回其他模式即恢復 1F 實寸門窗
    if (mode === 'ramp') {
      document.getElementById('cF1Arch').checked = false;
    } else if (prevMode === 'ramp') {
      document.getElementById('cF1Arch').checked = true;
    }
    syncUpper();

    // In ramp mode, focus strictly on 1F->B1F ramps (auto-hide B2F~B5F ramps which do not need WP!)
    if (mode === 'ramp') {
      rampVisible['ramp_car_b2b5'] = false;
      const b2Row = document.querySelector('#rampLegend .leg-item[data-rkey="ramp_car_b2b5"]');
      if (b2Row) b2Row.classList.add('dim');
      Object.keys(IFACE_META).forEach(cat => {
        const show = (cat === 'WP1_介面_車道與斜坡交界線');
        if (ifaceGroups[cat]) ifaceGroups[cat].visible = show;
      });
      openTab('ramp');
    } else {
      rampVisible['ramp_car_b2b5'] = true;
      const b2Row = document.querySelector('#rampLegend .leg-item[data-rkey="ramp_car_b2b5"]');
      if (b2Row) b2Row.classList.remove('dim');
      if (mode === 'iface') {
        Object.keys(IFACE_META).forEach(cat => {
          if (ifaceGroups[cat]) ifaceGroups[cat].visible = ifaceVisible[cat];
        });
        openTab('iface');
      } else if (mode === 'wp') {
        openTab('iface');
      }
    }
    enforcePresent();
    applyVisualMode();
  }

  // ===== 13B. 簡報模式（不刪原資料，只切換顯示） =====
  function enforcePresent() {
    if (!present) return;
    document.getElementById('cBase').checked = false;
    grpBase.visible = false;
    document.getElementById('cF1Arch').checked = false;
    document.getElementById('cArchRoof').checked = false;
    document.getElementById('cClearance').checked = false;
    grpClearance.visible = false;
    if (archTop !== 1) archTop = 1;
    // 簡報模式：版面用 S207 高程分區面（連續覆蓋梁頂，梁上同樣有防水）
    const ovl = currentMode !== 'ramp';
    document.getElementById('cSlabs').checked = ovl;
    grpSlabs.visible = ovl;
    ['ramp_car_canopy_slabs', 'ramp_car_canopy_walls', 'drain_1f', 'drain_b1f', 'ramp_car_b2b5'].forEach(k => {
      rampVisible[k] = false;
      const row = document.querySelector(`#rampLegend .leg-item[data-rkey="${k}"]`);
      if (row) row.classList.add('dim');
    });
    syncUpper();
  }
  function setPresent(on) {
    present = !!on;
    grpGrids.position.y = present ? 20.25 : 0;  // 軸線由 BBS 提高到 1F（約 GL-35）
    document.body.classList.toggle('present', present);
    document.getElementById('presentBtn').classList.toggle('on', present);
    if (present) {
      enforcePresent();
    } else {
      document.getElementById('cBase').checked = true;
      grpBase.visible = true;
      document.getElementById('cF1Arch').checked = currentMode !== 'ramp';
      ['ramp_car_canopy_slabs', 'ramp_car_canopy_walls', 'drain_1f', 'drain_b1f'].forEach(k => {
        rampVisible[k] = true;
        const row = document.querySelector(`#rampLegend .leg-item[data-rkey="${k}"]`);
        if (row) row.classList.remove('dim');
      });
      rampVisible['ramp_car_b2b5'] = currentMode !== 'ramp';
      grpSlabs.visible = currentMode === 'wp';
      document.getElementById('cSlabs').checked = grpSlabs.visible;
      syncUpper();
    }
    applyVisualMode();
  }
  function updatePresentLegend() {
    const el = document.getElementById('presentLegend');
    if (!el) return;
    if (!present) { el.innerHTML = ''; return; }
    const row = (c, name, sub, val, line) => `<div class="pl-row"><span class="pl-sw${line ? ' line' : ''}" style="background:${c}"></span><div class="pl-txt"><b>${name}</b>${sub ? `<small>${sub}</small>` : ''}</div><span class="pl-val">${val}</span></div>`;
    let h = '';
    if (currentMode === 'elev') {
      h = '<div class="pl-title">1F 結構高程分區<small>S207 115/10/02＋東源定案版 10/29</small></div>' +
        BANDS.map(b => row(b.color, b.name, b.sub, b.area + ' m²')).join('') +
        '<div class="pl-foot">室外一次版水平面積合計 <b>1,486.26 m²</b></div>';
    } else if (currentMode === 'wp') {
      h = '<div class="pl-title">1F 一次版防水範圍（室外聚脲 1,486.26 m²）</div>' +
        BANDS.map(b => row(b.color, '室外 ' + b.name, b.sub, b.area + ' m²')).join('') +
        row('#6b7280', '室內（有頂蓋）', '免做', '1,262.93 m²') +
        row('#86efac', '開挖線外原土層', '免做', '1,255.46 m²') +
        row(RS1_COLOR, '車道 1F→B1F　PU 5mm', 'Revit 實際斜面，另計', '648.70 m²');
    } else if (currentMode === 'iface') {
      h = '<div class="pl-title">高低差防水介面（立面收頭）</div>' +
        Object.keys(IFACE_META).map(k => { const m = IFACE_META[k]; return row(m.color, m.name, m.len, m.area, true); }).join('') +
        '<div class="pl-foot">合計 <b>846.72 m／441.80 m²</b></div>';
    } else if (currentMode === 'ramp') {
      h = '<div class="pl-title">車道斜版防水（PU 5mm，Revit 實際斜面）</div>' +
        row(RS1_COLOR, '西側汽車道 1F→B1F', '入口＋頂蓋下段 200.41／轉彎至 B1F 247.14', '447.55 m²') +
        row(RS1_COLOR, '東側機車道 1F→B1F', '北段露天 106.28／轉彎至 B1F 94.88', '201.15 m²') +
        '<div class="pl-foot">合計 <b>648.70 m²</b>（B2F 以下免做）</div>';
    }
    el.innerHTML = h;
  }
  document.getElementById('presentBtn').addEventListener('click', () => setPresent(!present));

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
  document.querySelectorAll('#panelTabs button').forEach(b => b.addEventListener('click', () => openTab(b.dataset.tab)));
  document.getElementById('tg').addEventListener('click', () => document.getElementById('panel').classList.toggle('collapsed'));
  document.getElementById('icClose').addEventListener('click', () => document.getElementById('infoCard').classList.remove('show'));
  document.getElementById('elevReset').addEventListener('click', () => {
    isolatedElev = null;
    document.querySelectorAll('#elevLegend .leg-item').forEach(el => el.classList.remove('dim'));
    applyVisualMode();
  });

  document.getElementById('btnFlyCar').addEventListener('click', () => {
    setMode('ramp');
    applySectionPreset('sw');
  });
  document.getElementById('btnFlyScooter').addEventListener('click', () => {
    setMode('ramp');
    applySectionPreset('se');
  });
  document.getElementById('btnFlyCurbCourt').addEventListener('click', () => VIEWS.curbZoom());
  document.getElementById('btnFlyCurbSouth').addEventListener('click', () => VIEWS.curbSouth());

  // Layer toggles (精簡統一版)
  document.getElementById('cF1Arch').addEventListener('change', () => syncUpper());
  document.getElementById('cArchRoof').addEventListener('change', e => {
    if (e.target.checked && archTop === 0) archTop = 1;
    syncUpper();
  });
  document.getElementById('cSlabs').addEventListener('change', e => grpSlabs.visible = e.target.checked);
  document.getElementById('lblBtn').addEventListener('click', () => setLabelsEnabled(!grpLabels.visible));
  document.getElementById('cIfaces').addEventListener('change', e => grpIfaces.visible = e.target.checked);
  document.getElementById('cCarRamp').addEventListener('change', e => grpCarRamp.visible = e.target.checked);
  document.getElementById('cScooterRamp').addEventListener('change', e => grpScooterRamp.visible = e.target.checked);
  document.getElementById('cBase').addEventListener('change', e => grpBase.visible = e.target.checked);
  document.getElementById('cCurb').addEventListener('change', e => grpCurb.visible = e.target.checked);
  document.getElementById('cCurbWp').addEventListener('change', e => grpCurbWp.visible = e.target.checked);
  document.getElementById('cSoil').addEventListener('change', e => grpSoil.visible = e.target.checked);
  document.getElementById('cClearance').addEventListener('change', e => grpClearance.visible = e.target.checked);
  document.getElementById('cGrids').addEventListener('change', e => grpGrids.visible = e.target.checked);

  // Schematic RC Curb height slider (5~25 cm, pending RFI finalization)
  document.getElementById('curbH').addEventListener('input', e => {
    const cm = parseInt(e.target.value, 10);
    curbH = cm / 100.0;
    document.getElementById('curbHVal').textContent = cm + ' cm';
    rebuildF1CurbAndCurtain();
    rebuildArch1F();
    rebuildArchGlb(); rebuildLobbySteel(); rebuildUpper();
    syncUpper();
    applyVisualMode();
  });

  // Z-Scale slider
  document.getElementById('zScale').addEventListener('input', e => {
    zScale = parseFloat(e.target.value);
    document.getElementById('zScaleVal').textContent = zScale.toFixed(1) + '×';
    rebuildIfc1F();
    rebuildIfcRamps();
    rebuildSlabs();
    rebuildRS1();
    rebuildInterfaces();
    rebuildLabels();
    rebuildF1CurbAndCurtain();
    rebuildArch1F();
    rebuildArchGlb(); rebuildLobbySteel(); rebuildUpper();
    syncUpper();
    applyVisualMode();
  });

  document.querySelectorAll('#archTopSeg button').forEach(b => b.addEventListener('click', () => setArchTop(+b.dataset.top)));
  document.querySelectorAll('#bgSeg button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('#bgSeg button').forEach(x => x.classList.remove('on'));
    b.classList.add('on');
    scene.background = new THREE.Color(b.dataset.bg);
  }));

  document.querySelectorAll('#secPresets button').forEach(b => b.addEventListener('click', () => applySectionPreset(b.dataset.sec)));
  ['cClipOn','cClipBox','rXMin','rXMax','rZMin','rZMax','rYMax'].forEach(id => {
    document.getElementById(id).addEventListener('input', updateClipPlanes);
    document.getElementById(id).addEventListener('change', updateClipPlanes);
  });
  document.getElementById('secBtn').addEventListener('click', () => {
    const chk = document.getElementById('cClipOn');
    chk.checked = !chk.checked;
    updateClipPlanes();
    if (chk.checked) { openTab('section'); document.getElementById('panel').classList.remove('collapsed'); }
  });

  document.getElementById('mb').addEventListener('click', () => {
    measureMode = !measureMode;
    document.getElementById('mb').classList.toggle('on', measureMode);
    document.getElementById('measureHud').classList.toggle('show', measureMode);
    if (!measureMode) clearMeasure();
  });
  document.getElementById('mc').addEventListener('click', clearMeasure);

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
    const oldW = window.innerWidth, oldH = window.innerHeight, oldPR = renderer.getPixelRatio();
    renderer.setPixelRatio(1);
    renderer.setSize(2560, 1440, false);
    camera.aspect = 16 / 9;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    const a = document.createElement('a');
    a.href = renderer.domElement.toDataURL('image/png');
    a.download = `BH13_Revit實模_防水檢討_${currentMode}_${Date.now()}.png`;
    a.click();
    renderer.setPixelRatio(oldPR);
    renderer.setSize(oldW, oldH, false);
    camera.aspect = oldW / oldH;
    camera.updateProjectionMatrix();
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // ===== 15. INITIALIZE, URL QUERY PARAMS & ANIMATE =====
  buildIfcBasement();
  rebuildIfc1F();
  rebuildIfcRamps();
  rebuildSlabs();
  rebuildRS1();
  rebuildInterfaces();
  rebuildLabels();
  buildContextLayers();
  rebuildF1CurbAndCurtain();
  rebuildArch1F();
  rebuildArchGlb(); rebuildLobbySteel(); rebuildUpper(); syncUpper();
  buildLegends();
  updateClipPlanes();

  grpSlabs.visible = document.getElementById('cSlabs').checked;
  grpCurb.visible = document.getElementById('cCurb').checked;
  grpCurbWp.visible = document.getElementById('cCurbWp').checked;
  grpClearance.visible = document.getElementById('cClearance').checked;
  grpIfaces.visible = document.getElementById('cIfaces').checked;
  setLabelsEnabled(true);
  syncUpper();
  applyVisualMode();

  const qp = new URLSearchParams(window.location.search);
  if (qp.get('curbh')) {
    const cm = Math.max(5, Math.min(25, parseInt(qp.get('curbh'), 10) || 15));
    curbH = cm / 100.0;
    document.getElementById('curbH').value = cm;
    document.getElementById('curbHVal').textContent = cm + ' cm';
    rebuildF1CurbAndCurtain();
    rebuildLobbySteel();
  }
  if (qp.get('mode') && ['elev', 'wp', 'iface', 'ramp'].includes(qp.get('mode'))) setMode(qp.get('mode'));
  if (qp.get('present') === '1') setPresent(true);
  if (qp.get('curb') === '1') { document.getElementById('cCurb').checked = true; grpCurb.visible = true; }
  if (qp.get('curb') === '0') { document.getElementById('cCurb').checked = false; grpCurb.visible = false; }
  if (qp.get('curbwp') === '1') { document.getElementById('cCurbWp').checked = true; grpCurbWp.visible = true; }
  if (qp.get('curbwp') === '0') { document.getElementById('cCurbWp').checked = false; grpCurbWp.visible = false; }
  if (qp.get('soil') === '1') { document.getElementById('cSoil').checked = true; grpSoil.visible = true; }
  if (qp.get('soil') === '0') { document.getElementById('cSoil').checked = false; grpSoil.visible = false; }
  if (qp.get('iface') === '0') { document.getElementById('cIfaces').checked = false; grpIfaces.visible = false; }
  if (qp.get('iface') === '1') { document.getElementById('cIfaces').checked = true; grpIfaces.visible = true; }
  if (qp.get('f1arch') === '0' || qp.get('glb') === '0') document.getElementById('cF1Arch').checked = false;
  if (qp.get('top') !== null) setArchTop(Math.max(0, Math.min(3, +qp.get('top'))));
  if (qp.get('roof') === '1') document.getElementById('cArchRoof').checked = true;
  if (qp.get('roof') === '0') document.getElementById('cArchRoof').checked = false;
  syncUpper();
  if (qp.get('labels') === '0') setLabelsEnabled(false);
  if (qp.get('labels') === '1') setLabelsEnabled(true);
  if (qp.get('panel') === '0') document.getElementById('panel').classList.add('collapsed');
  if (qp.get('hud') === '0') {
    ['top', 'modeBar', 'dock', 'panel'].forEach(id => { const el = document.getElementById(id); if (el) el.style.display = 'none'; });
    document.body.classList.add('hud-off');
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
  const camQ = (qp.get('cam') || '').split(',').map(Number);
  if (camQ.length === 6 && camQ.every(v => isFinite(v))) {
    camAnim = null;
    camera.position.set(camQ[0], camQ[1], camQ[2]);
    controls.target.set(camQ[3], camQ[4], camQ[5]);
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
