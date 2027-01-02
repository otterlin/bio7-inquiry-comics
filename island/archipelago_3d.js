// 皮倫特生物探險群島｜Three.js 互動動態 3D 五島群島引擎 (island/archipelago_3d.js)
// 支援：即時動態波浪海洋、5 座專屬 3D 地標浮島、自動巡航帆船、飛鳥雲朵、
// 3 種即時 3D 氛圍（☀️ 陽光海景／🌙 星空夜航／📖 紙雕立體）、滑鼠拖曳旋轉＋點擊飛往島嶼！

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const ISLAND_SPECS = [
  {
    id: 's0',
    name: '皮倫特星古書島',
    shortName: '🌌 古書島',
    tag: '序幕篇・7 段・21 題',
    desc: '《聽說，有一顆星球……》完整七部曲：古書四寶石、豌豆初遇、四季旅行與深夜彩蛋！',
    href: '../theater/?season=s0',
    pos: [-13.5, 0.2, 4.2],
    color: '#7c3aed',
    ctaGrad: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
    progressText: '0/7 段'
  },
  {
    id: 's1',
    name: '葉子屋生命探索島',
    shortName: '🧬 葉子屋島',
    tag: '國一上・Ch1～6・18 題',
    desc: '七上全 15 單元：雙顯微鏡、動植物細胞滲透、酵素光合消化、循環免疫、神經血糖與恆定！',
    href: '../theater/?season=s1',
    pos: [-6.5, 0.2, -7.8],
    color: '#2563eb',
    ctaGrad: 'linear-gradient(135deg,#2563eb,#0284c7)',
    progressText: '0/6 集'
  },
  {
    id: 's2',
    name: '演化遺傳生態群島',
    shortName: '🌱 演化生態島',
    tag: '國一下・Ch1～5・15 題',
    desc: '七下全 19 單元：分裂生殖、孟德爾遺傳複製羊、達爾文天擇五界分類、10% 能量塔與保育！',
    href: '../theater/?season=s2',
    pos: [6.8, 0.2, -7.5],
    color: '#16a34a',
    ctaGrad: 'linear-gradient(135deg,#16a34a,#0d9488)',
    progressText: '0/5 集'
  },
  {
    id: 'comics',
    name: '皮倫特探究彩漫館',
    shortName: '📖 64 頁彩漫館',
    tag: '彩漫島・64 頁・64 題',
    desc: '8 大單元 × 8 頁全彩角色對話深度探究漫畫，每頁 1 題迷思鎖頁闖關＋66 頁全彩 PDF 免費下載！',
    href: '../',
    pos: [13.5, 0.2, 4.4],
    color: '#ea580c',
    ctaGrad: 'linear-gradient(135deg,#f59e0b,#ea580c)',
    progressText: '64 頁全開'
  },
  {
    id: 'quiz',
    name: '素養搶答競技島',
    shortName: '⚡ 搶答競技島',
    tag: '仿 Quizizz・191 場・1,910 題',
    desc: '國中 33 大章節 4 回連戰（132 場）＋ 59 單一單元！皮倫特四角色出題＋實驗圖表＋加倍限時迷霧干擾！',
    href: '../quiz-battle/',
    pos: [0.0, 0.35, 8.6],
    color: '#ec4899',
    ctaGrad: 'linear-gradient(135deg,#7c3aed,#ec4899)',
    progressText: '191 場開打'
  }
];

export function initPierentArchipelago3D(opts) {
  const container = document.getElementById(opts.containerId || 'arch3dCanvasWrap');
  const labelsLayer = document.getElementById(opts.labelsId || 'arch3dLabels');
  const cardEl = document.getElementById(opts.cardId || 'arch3dInspectCard');
  if (!container) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch (e) {
    container.innerHTML = '<div style="padding:36px;text-align:center;color:#fde68a;font-weight:800;">⚠️ 此裝置瀏覽器未啟用 WebGL 3D，請直接使用下方五座島嶼快速入口卡片！</div>';
    return null;
  }

  const W = Math.max(320, container.clientWidth);
  const H = Math.max(360, container.clientHeight);
  renderer.setSize(W, H);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0c4a6e);
  scene.fog = new THREE.FogExp2(0x136a8a, 0.014);

  const camera = new THREE.PerspectiveCamera(44, W / H, 0.5, 220);
  const DEFAULT_CAM_POS = new THREE.Vector3(0, 18.5, 28.5);
  const DEFAULT_TARGET = new THREE.Vector3(0, 0.8, 0.8);
  camera.position.copy(DEFAULT_CAM_POS);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI * 0.455;
  controls.minPolarAngle = 0.28;
  controls.minDistance = 9;
  controls.maxDistance = 48;
  controls.target.copy(DEFAULT_TARGET);
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.42;

  // Lighting
  const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x0c4a6e, 1.15);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff7ed, 2.0);
  sunLight.position.set(22, 30, 18);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 90;
  sunLight.shadow.camera.left = -28;
  sunLight.shadow.camera.right = 28;
  sunLight.shadow.camera.top = 28;
  sunLight.shadow.camera.bottom = -28;
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.75);
  rimLight.position.set(-20, 12, -18);
  scene.add(rimLight);

  // Sun / Moon Sky Orb + Starfield
  const skyOrb = new THREE.Mesh(
    new THREE.SphereGeometry(3.2, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  skyOrb.position.set(34, 28, -42);
  scene.add(skyOrb);

  const starGeo = new THREE.BufferGeometry();
  const starCount = 420;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 68 + Math.random() * 45;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.44;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi) + 8;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xfef9c3, size: 0.48, transparent: true, opacity: 0.15 });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // Dynamic Living 3D Ocean (Vertex-Displaced Waves!)
  const oceanGeo = new THREE.PlaneGeometry(160, 160, 56, 56);
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanBaseY = new Float32Array(oceanGeo.attributes.position.count);
  for (let i = 0; i < oceanBaseY.length; i++) oceanBaseY[i] = oceanGeo.attributes.position.getY(i);
  const oceanMat = new THREE.MeshStandardMaterial({
    color: 0x0e7490,
    roughness: 0.28,
    metalness: 0.18,
    flatShading: true
  });
  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.receiveShadow = true;
  oceanMesh.position.y = -0.55;
  scene.add(oceanMesh);

  // Reusable flat-shaded material factory (also tracked for Papercraft edge toggle!)
  const islandEdgeLines = [];
  function mat(hex, opts2 = {}) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: opts2.roughness ?? 0.65,
      metalness: opts2.metalness ?? 0.08,
      flatShading: true,
      emissive: opts2.emissive ?? 0x000000,
      emissiveIntensity: opts2.emissiveIntensity ?? 0
    });
  }
  function addMesh(parent, geo, material, pos = [0, 0, 0], rot = [0, 0, 0], cast = true) {
    const m = new THREE.Mesh(geo, material);
    m.position.set(pos[0], pos[1], pos[2]);
    m.rotation.set(rot[0], rot[1], rot[2]);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
    // Optional hidden papercraft cut-edge lines (shown in 'paper' atmosphere!)
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(geo, 26),
      new THREE.LineBasicMaterial({ color: 0x451a03, transparent: true, opacity: 0.55 })
    );
    edges.visible = false;
    m.add(edges);
    islandEdgeLines.push(edges);
    return m;
  }

  // Helper: Sculpt tiered 3D island landmass + sandy beach + glowing water ripple ring
  function buildIslandBase(topHex, cliffHex, beachHex, radius = 3.5) {
    const g = new THREE.Group();
    // Underwater cliff cone
    addMesh(g, new THREE.CylinderGeometry(radius * 1.05, radius * 0.55, 2.2, 9), mat(cliffHex, { roughness: 0.85 }), [0, -1.15, 0], [0, 0.2, 0], false);
    // Sandy / rocky rim
    addMesh(g, new THREE.CylinderGeometry(radius * 0.98, radius * 1.08, 0.45, 9), mat(beachHex, { roughness: 0.8 }), [0, 0.12, 0]);
    // Lush elevated meadow terrace
    addMesh(g, new THREE.CylinderGeometry(radius * 0.84, radius * 0.94, 0.58, 9), mat(topHex, { roughness: 0.72 }), [0, 0.56, 0]);
    // Pulsing foam ring on water surface
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius * 1.06, radius * 1.32, 32),
      new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.42, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -0.32;
    g.add(ring);
    g.userData.foamRing = ring;
    return g;
  }

  function addTree(parent, x, y, z, scale = 1, leafHex = 0x22c55e) {
    addMesh(parent, new THREE.CylinderGeometry(0.11 * scale, 0.16 * scale, 0.75 * scale, 6), mat(0x78350f), [x, y + 0.35 * scale, z]);
    addMesh(parent, new THREE.ConeGeometry(0.58 * scale, 1.25 * scale, 7), mat(leafHex), [x, y + 1.15 * scale, z]);
    addMesh(parent, new THREE.ConeGeometry(0.42 * scale, 0.92 * scale, 7), mat(leafHex), [x, y + 1.65 * scale, z]);
  }

  // Build All 5 Signature 3D Islands!
  const islandGroups = [];
  const hitMeshes = [];
  const animHooks = [];

  ISLAND_SPECS.forEach((spec, idx) => {
    const root = new THREE.Group();
    root.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    root.userData = { spec, baseY: spec.pos[1], phase: idx * 1.35 };

    if (spec.id === 's0') {
      // 1. 皮倫特星古書島: Amethyst terrace + Stone Pedestal + Open Glowing Book + 4 Orbiting Gems
      const base = buildIslandBase(0x7c3aed, 0x3b0764, 0xc4b5fd, 3.6);
      root.add(base);
      // Stone altar
      addMesh(root, new THREE.CylinderGeometry(1.1, 1.35, 0.7, 6), mat(0xe2e8f0), [0, 1.18, 0]);
      // Open Ancient Book
      addMesh(root, new THREE.BoxGeometry(0.95, 0.12, 1.2), mat(0x7c2d12), [-0.42, 1.62, 0], [0, 0, 0.22]);
      addMesh(root, new THREE.BoxGeometry(0.95, 0.12, 1.2), mat(0x7c2d12), [0.42, 1.62, 0], [0, 0, -0.22]);
      addMesh(root, new THREE.BoxGeometry(0.86, 0.1, 1.08), mat(0xfef3c7, { emissive: 0xfde68a, emissiveIntensity: 0.3 }), [-0.4, 1.7, 0], [0, 0, 0.22]);
      addMesh(root, new THREE.BoxGeometry(0.86, 0.1, 1.08), mat(0xfef3c7, { emissive: 0xfde68a, emissiveIntensity: 0.3 }), [0.4, 1.7, 0], [0, 0, -0.22]);
      // 4 Orbiting Four-Gem Crystals
      const gemRig = new THREE.Group();
      gemRig.position.y = 2.85;
      root.add(gemRig);
      const gemColors = [0xfacc15, 0x38bdf8, 0x4ade80, 0xe879f9];
      gemColors.forEach((gc, gi) => {
        const a = (gi / 4) * Math.PI * 2;
        addMesh(gemRig, new THREE.OctahedronGeometry(0.36, 0), mat(gc, { emissive: gc, emissiveIntensity: 0.45, roughness: 0.2 }), [Math.cos(a) * 1.45, (gi % 2) * 0.25, Math.sin(a) * 1.45]);
      });
      // Crystal spires
      addMesh(root, new THREE.ConeGeometry(0.35, 1.5, 5), mat(0xa855f7, { emissive: 0x7e22ce, emissiveIntensity: 0.2 }), [-2.0, 1.4, -0.9], [0, 0, 0.18]);
      addMesh(root, new THREE.ConeGeometry(0.28, 1.2, 5), mat(0x38bdf8, { emissive: 0x0284c7, emissiveIntensity: 0.25 }), [2.1, 1.3, 0.8], [0, 0, -0.16]);
      animHooks.push((t) => {
        gemRig.rotation.y = t * 0.9;
        gemRig.position.y = 2.85 + Math.sin(t * 2.1) * 0.22;
      });
    } else if (spec.id === 's1') {
      // 2. 葉子屋生命探索島: Lush Green Terrace + Iconic 3D Leaf House + Microscope Beacon
      const base = buildIslandBase(0x65a30d, 0x3f6212, 0xfde68a, 3.7);
      root.add(base);
      // Leaf House dome + cozy glowing door/window
      addMesh(root, new THREE.SphereGeometry(1.45, 9, 7, 0, Math.PI * 2, 0, Math.PI * 0.62), mat(0x15803d), [-0.3, 0.82, -0.2]);
      addMesh(root, new THREE.ConeGeometry(1.25, 1.8, 8), mat(0x16a34a), [-0.3, 2.35, -0.2]);
      addMesh(root, new THREE.BoxGeometry(0.55, 0.85, 0.25), mat(0xfef08a, { emissive: 0xfacc15, emissiveIntensity: 0.55 }), [-0.3, 1.25, 1.1]);
      addMesh(root, new THREE.SphereGeometry(0.26, 8, 8), mat(0xfef9c3, { emissive: 0xfde047, emissiveIntensity: 0.6 }), [-1.15, 1.55, 0.72]);
      // Golden Microscope monument
      const micro = new THREE.Group();
      micro.position.set(1.75, 0.95, 0.75);
      addMesh(micro, new THREE.BoxGeometry(0.7, 0.16, 0.8), mat(0x1e293b), [0, 0.08, 0]);
      addMesh(micro, new THREE.CylinderGeometry(0.12, 0.15, 1.1, 8), mat(0xf59e0b, { metalness: 0.4 }), [0, 0.65, -0.15], [0.22, 0, 0]);
      addMesh(micro, new THREE.CylinderGeometry(0.16, 0.16, 0.85, 8), mat(0xe2e8f0, { metalness: 0.35 }), [0, 1.15, 0.15], [-0.45, 0, 0]);
      root.add(micro);
      addTree(root, -2.15, 0.82, 0.85, 0.95, 0x22c55e);
      addTree(root, 1.7, 0.82, -1.45, 1.05, 0x4ade80);
      addTree(root, -1.8, 0.82, -1.55, 0.78, 0x84cc16);
      animHooks.push((t) => { micro.rotation.y = Math.sin(t * 0.9) * 0.45; });
    } else if (spec.id === 's2') {
      // 3. 演化遺傳生態群島: Teal Island + Rotating 3D DNA Double Helix + Evolution Tree
      const base = buildIslandBase(0x14b8a6, 0x115e59, 0xfef3c7, 3.7);
      root.add(base);
      // Rotating 3D DNA Helix
      const dna = new THREE.Group();
      dna.position.set(-0.9, 1.15, 0.1);
      const rungColors = [0xf43f5e, 0x38bdf8, 0xfacc15, 0x4ade80];
      for (let i = 0; i < 9; i++) {
        const y = i * 0.34;
        const ang = i * 0.62;
        const r = 0.62;
        const x1 = Math.cos(ang) * r, z1 = Math.sin(ang) * r;
        addMesh(dna, new THREE.SphereGeometry(0.16, 8, 8), mat(0x38bdf8, { emissive: 0x0284c7, emissiveIntensity: 0.35 }), [x1, y, z1]);
        addMesh(dna, new THREE.SphereGeometry(0.16, 8, 8), mat(0xc084fc, { emissive: 0x9333ea, emissiveIntensity: 0.35 }), [-x1, y, -z1]);
        addMesh(dna, new THREE.CylinderGeometry(0.06, 0.06, r * 2, 6), mat(rungColors[i % 4]), [0, y, 0], [0, -ang, Math.PI / 2]);
      }
      root.add(dna);
      // Big Evolution Canopy Tree
      addMesh(root, new THREE.CylinderGeometry(0.24, 0.34, 1.35, 7), mat(0x78350f), [1.35, 1.5, -0.45]);
      addMesh(root, new THREE.DodecahedronGeometry(1.05, 0), mat(0x22c55e), [1.35, 2.55, -0.45]);
      addMesh(root, new THREE.DodecahedronGeometry(0.7, 0), mat(0x4ade80), [0.65, 2.2, 0.15]);
      addMesh(root, new THREE.DodecahedronGeometry(0.68, 0), mat(0x16a34a), [2.05, 2.15, -0.15]);
      addTree(root, -2.0, 0.82, -1.2, 0.85, 0x10b981);
      animHooks.push((t) => { dna.rotation.y = t * 1.1; });
    } else if (spec.id === 'comics') {
      // 4. 皮倫特探究彩漫館: Warm Amber Island + Crimson Library Pavilion + Orbiting Comic Pages
      const base = buildIslandBase(0xf59e0b, 0x92400e, 0xfef3c7, 3.6);
      root.add(base);
      // Comic Pavilion
      addMesh(root, new THREE.BoxGeometry(2.3, 1.35, 1.85), mat(0xfffbeb), [0, 1.52, 0]);
      addMesh(root, new THREE.ConeGeometry(2.15, 1.25, 4), mat(0xe11d48), [0, 2.78, 0], [0, Math.PI / 4, 0]);
      addMesh(root, new THREE.BoxGeometry(0.65, 0.52, 0.12), mat(0x38bdf8, { emissive: 0x0ea5e9, emissiveIntensity: 0.35 }), [-0.55, 1.55, 0.94]);
      addMesh(root, new THREE.BoxGeometry(0.65, 0.52, 0.12), mat(0xa78bfa, { emissive: 0x7c3aed, emissiveIntensity: 0.35 }), [0.55, 1.55, 0.94]);
      // Orbiting colorful comic page panels
      const pagesRig = new THREE.Group();
      pagesRig.position.y = 2.65;
      root.add(pagesRig);
      const pCols = [0xfde047, 0xf472b6, 0x38bdf8, 0x4ade80];
      pCols.forEach((pc, pi) => {
        const a = (pi / 4) * Math.PI * 2;
        addMesh(pagesRig, new THREE.BoxGeometry(0.62, 0.82, 0.06), mat(pc, { emissive: pc, emissiveIntensity: 0.25 }), [Math.cos(a) * 2.15, 0, Math.sin(a) * 2.15], [0, -a, 0.14]);
      });
      animHooks.push((t) => {
        pagesRig.rotation.y = -t * 0.72;
        pagesRig.position.y = 2.65 + Math.sin(t * 2.3) * 0.16;
      });
    } else if (spec.id === 'quiz') {
      // 5. 素養搶答競技島: Electric Violet Arena + 3-Tier Olympic Podium + Giant Golden Lightning Trophy!
      const base = buildIslandBase(0x9333ea, 0x4c1d95, 0xf5d0fe, 4.0);
      root.add(base);
      // 3-Tier Olympic Podium
      addMesh(root, new THREE.BoxGeometry(1.15, 1.15, 1.15), mat(0xe2e8f0), [-1.25, 1.42, 0]);
      addMesh(root, new THREE.BoxGeometry(1.3, 1.85, 1.3), mat(0xfacc15, { emissive: 0xca8a04, emissiveIntensity: 0.25 }), [0, 1.77, 0]);
      addMesh(root, new THREE.BoxGeometry(1.15, 0.82, 1.15), mat(0xfb923c), [1.25, 1.26, 0]);
      // Giant Floating Lightning Trophy (2 angled golden shards)
      const boltRig = new THREE.Group();
      boltRig.position.set(0, 3.65, 0);
      const boltMat = mat(0xfde047, { emissive: 0xf59e0b, emissiveIntensity: 0.65, metalness: 0.35, roughness: 0.25 });
      addMesh(boltRig, new THREE.ConeGeometry(0.45, 1.35, 4), boltMat, [0.14, 0.42, 0], [0, 0, -0.32]);
      addMesh(boltRig, new THREE.ConeGeometry(0.45, 1.35, 4), boltMat, [-0.14, -0.42, 0], [Math.PI, 0, -0.32]);
      root.add(boltRig);
      // Glowing Neon Arena Ring
      const neonRing = new THREE.Mesh(
        new THREE.TorusGeometry(2.55, 0.08, 10, 42),
        new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.82 })
      );
      neonRing.rotation.x = Math.PI * 0.42;
      neonRing.position.y = 2.3;
      root.add(neonRing);
      animHooks.push((t) => {
        boltRig.rotation.y = t * 1.4;
        boltRig.position.y = 3.65 + Math.sin(t * 3.0) * 0.24;
        neonRing.rotation.z = t * 0.7;
        neonRing.rotation.y = t * 0.5;
      });
    }

    // Invisible spacious hit sphere for effortless mobile & mouse picking
    const hit = new THREE.Mesh(
      new THREE.SphereGeometry(4.2, 12, 12),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.y = 1.8;
    hit.userData.islandId = spec.id;
    root.add(hit);
    hitMeshes.push(hit);

    scene.add(root);
    islandGroups.push(root);
  });

  // Dotted Glowing Sea Route Beads connecting the 5 islands in a scenic loop
  const routePts = ISLAND_SPECS.map((s) => new THREE.Vector3(s.pos[0], 0.05, s.pos[2]));
  const loopCurve = new THREE.CatmullRomCurve3(routePts, true, 'catmullrom', 0.55);
  const routeBeads = [];
  const beadGeo = new THREE.SphereGeometry(0.14, 8, 8);
  const beadMat = new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.75 });
  for (let i = 0; i < 65; i++) {
    const pt = loopCurve.getPoint(i / 65);
    const b = new THREE.Mesh(beadGeo, beadMat);
    b.position.set(pt.x, -0.15, pt.z);
    scene.add(b);
    routeBeads.push(b);
  }

  // Animated 3D Origami Exploration Sailboat cruising between islands!
  const boat = new THREE.Group();
  addMesh(boat, new THREE.ConeGeometry(0.62, 1.8, 4), mat(0xfffbeb), [0, 0.15, 0], [Math.PI / 2, Math.PI / 4, 0]);
  addMesh(boat, new THREE.BoxGeometry(0.5, 0.35, 0.6), mat(0xf59e0b), [0, 0.42, 0.05]);
  addMesh(boat, new THREE.CylinderGeometry(0.05, 0.05, 1.85, 6), mat(0x78350f), [0, 1.12, -0.08]);
  addMesh(boat, new THREE.ConeGeometry(0.68, 1.35, 3), mat(0xfef08a, { emissive: 0xf59e0b, emissiveIntensity: 0.15 }), [0.1, 1.32, 0.05], [0, 0, -0.15]);
  // Cute tiny Origami Otter Captain head on deck!
  addMesh(boat, new THREE.DodecahedronGeometry(0.24, 0), mat(0xb45309), [0, 0.74, 0.18]);
  addMesh(boat, new THREE.SphereGeometry(0.11, 6, 6), mat(0xfef3c7), [0, 0.72, 0.36]);
  scene.add(boat);

  // Fluffy Drifting 3D Low-Poly Clouds
  const clouds = [];
  for (let i = 0; i < 8; i++) {
    const cg = new THREE.Group();
    const cm = mat(0xffffff, { roughness: 0.95 });
    for (let k = 0; k < 3; k++) {
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1 + (k === 1 ? 0.55 : 0), 0), cm);
      puff.position.set((k - 1) * 1.15, k === 1 ? 0.35 : 0, (k % 2) * 0.25);
      cg.add(puff);
    }
    const ang = (i / 8) * Math.PI * 2;
    const rad = 18 + (i % 3) * 7;
    cg.position.set(Math.cos(ang) * rad, 11.5 + (i % 3) * 2.1, Math.sin(ang) * rad);
    cg.userData = { ang, rad, spd: 0.03 + (i % 3) * 0.012, baseY: cg.position.y };
    scene.add(cg);
    clouds.push(cg);
  }

  // Flapping 3D Seabirds circling over the archipelago
  const birds = [];
  const wingGeo = new THREE.BoxGeometry(0.55, 0.04, 0.22);
  const birdMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  for (let i = 0; i < 6; i++) {
    const bg = new THREE.Group();
    const lw = new THREE.Mesh(wingGeo, birdMat); lw.position.x = -0.26;
    const rw = new THREE.Mesh(wingGeo, birdMat); rw.position.x = 0.26;
    bg.add(lw, rw);
    bg.userData = { lw, rw, ang: i * 1.05, rad: 10 + (i % 3) * 4.5, y: 7.2 + (i % 3) * 1.4, spd: 0.28 + (i % 2) * 0.1 };
    scene.add(bg);
    birds.push(bg);
  }

  // 2D Projected Floating HTML Labels synced over each 3D Island
  const labelEls = {};
  if (labelsLayer) {
    labelsLayer.innerHTML = '';
    ISLAND_SPECS.forEach((spec) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'i3d-label';
      btn.style.borderColor = spec.color;
      btn.innerHTML = `<span class="i3d-l-name">${spec.shortName}</span><span class="i3d-l-sub" id="lblSub-${spec.id}">${spec.progressText}</span>`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        focusIsland(spec.id);
      });
      btn.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        window.location.href = spec.href;
      });
      labelsLayer.appendChild(btn);
      labelEls[spec.id] = btn;
    });
  }

  // Camera Fly-To & Selected Island Inspector Card
  let selectedId = null;
  let flyFromPos = null, flyToPos = null, flyFromTgt = null, flyToTgt = null, flyStart = 0, flyDur = 850;
  let boatTargetT = null;
  let boatT = 0;

  function flyTo(camPos, tgtPos) {
    flyFromPos = camera.position.clone();
    flyToPos = camPos.clone();
    flyFromTgt = controls.target.clone();
    flyToTgt = tgtPos.clone();
    flyStart = performance.now();
  }

  function showInspectCard(spec) {
    if (!cardEl) return;
    const subEl = document.getElementById('lblSub-' + spec.id);
    const progNow = subEl ? subEl.textContent : spec.progressText;
    cardEl.innerHTML = `
      <div class="i3d-card-info">
        <span class="i3d-card-tag" style="background:${spec.color};">${spec.tag}｜${progNow}</span>
        <h3>${spec.name}</h3>
        <p>${spec.desc}</p>
      </div>
      <div class="i3d-card-acts">
        <a class="i3d-go-btn" style="background:${spec.ctaGrad};" href="${spec.href}">⛵ 立即登島啟航</a>
        <button type="button" class="i3d-close-btn" id="i3dCloseBtn">✕ 回到總覽</button>
      </div>
    `;
    cardEl.classList.add('show');
    const cbtn = document.getElementById('i3dCloseBtn');
    if (cbtn) cbtn.onclick = resetOverview;
  }

  function focusIsland(id) {
    const idx = ISLAND_SPECS.findIndex((s) => s.id === id);
    if (idx < 0) return;
    const spec = ISLAND_SPECS[idx];
    selectedId = id;
    controls.autoRotate = false;
    const p = new THREE.Vector3(spec.pos[0], 1.6, spec.pos[2]);
    const dir = p.clone().setY(0).normalize();
    if (dir.lengthSq() < 0.01) dir.set(0, 0, 1);
    const camGoal = p.clone().add(dir.multiplyScalar(9.2)).add(new THREE.Vector3(0, 5.4, 0));
    flyTo(camGoal, p);
    boatTargetT = idx / ISLAND_SPECS.length;
    showInspectCard(spec);
    Object.entries(labelEls).forEach(([k, el]) => el.classList.toggle('active', k === id));
  }

  function resetOverview() {
    selectedId = null;
    boatTargetT = null;
    flyTo(DEFAULT_CAM_POS, DEFAULT_TARGET);
    if (cardEl) cardEl.classList.remove('show');
    Object.values(labelEls).forEach((el) => el.classList.remove('active'));
  }

  // 3 Live 3D Atmosphere Modes: 'day' (☀️ 陽光) | 'night' (🌙 星空) | 'paper' (📖 紙雕)
  let curTheme = 'day';
  function setAtmosphere(mode) {
    curTheme = mode;
    const isPaper = mode === 'paper';
    islandEdgeLines.forEach((e) => { e.visible = isPaper; });

    if (mode === 'night') {
      scene.background.setHex(0x06132b);
      scene.fog.color.setHex(0x081a38);
      oceanMat.color.setHex(0x0c3459);
      oceanMat.roughness = 0.2;
      hemiLight.color.setHex(0x60a5fa);
      hemiLight.intensity = 0.68;
      sunLight.color.setHex(0xbfdbfe);
      sunLight.intensity = 1.15;
      skyOrb.material.color.setHex(0xe0f2fe);
      starMat.opacity = 0.95;
    } else if (mode === 'paper') {
      scene.background.setHex(0xfef3c7);
      scene.fog.color.setHex(0xfde68a);
      oceanMat.color.setHex(0x38bdf8);
      oceanMat.roughness = 0.92;
      hemiLight.color.setHex(0xfffbeb);
      hemiLight.intensity = 1.35;
      sunLight.color.setHex(0xffedd5);
      sunLight.intensity = 1.65;
      skyOrb.material.color.setHex(0xfb923c);
      starMat.opacity = 0.0;
    } else {
      scene.background.setHex(0x0c4a6e);
      scene.fog.color.setHex(0x136a8a);
      oceanMat.color.setHex(0x0e7490);
      oceanMat.roughness = 0.28;
      hemiLight.color.setHex(0xdbeafe);
      hemiLight.intensity = 1.15;
      sunLight.color.setHex(0xfff7ed);
      sunLight.intensity = 2.0;
      skyOrb.material.color.setHex(0xfef08a);
      starMat.opacity = 0.15;
    }
  }

  // Pointer Raycasting (Click to focus, Double-Click to enter, Hover cursor)
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downXY = null;
  let hoveredId = null;

  function pickAtEvent(ev) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(hitMeshes, false);
    return hits.length ? hits[0].object.userData.islandId : null;
  }

  renderer.domElement.addEventListener('pointerdown', (ev) => {
    downXY = { x: ev.clientX, y: ev.clientY };
    flyToPos = null; // User manual orbit takes over smoothly
  });
  renderer.domElement.addEventListener('pointermove', (ev) => {
    hoveredId = pickAtEvent(ev);
    renderer.domElement.style.cursor = hoveredId ? 'pointer' : 'grab';
  });
  renderer.domElement.addEventListener('pointerup', (ev) => {
    if (!downXY) return;
    const dist = Math.hypot(ev.clientX - downXY.x, ev.clientY - downXY.y);
    downXY = null;
    if (dist < 7) {
      const hitId = pickAtEvent(ev);
      if (hitId) {
        if (selectedId === hitId) {
          const sp = ISLAND_SPECS.find((s) => s.id === hitId);
          if (sp) window.location.href = sp.href;
        } else {
          focusIsland(hitId);
        }
      }
    }
  });

  // Resize observer
  const onResize = () => {
    const nw = Math.max(320, container.clientWidth);
    const nh = Math.max(360, container.clientHeight);
    camera.aspect = nw / nh;
    camera.updateProjectionMatrix();
    renderer.setSize(nw, nh);
  };
  window.addEventListener('resize', onResize);

  // Main 60FPS Living Animation Loop
  const projVec = new THREE.Vector3();
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // 1. Live Ocean Waves
    const posAttr = oceanGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const wave = Math.sin(x * 0.16 + t * 1.45) * 0.28 + Math.cos(z * 0.18 + t * 1.15) * 0.24;
      posAttr.setY(i, oceanBaseY[i] + wave);
    }
    posAttr.needsUpdate = true;

    // 2. Bobbing 3D Islands + Hover Lift + Foam Pulse
    islandGroups.forEach((grp) => {
      const id = grp.userData.spec.id;
      const isHi = (id === hoveredId || id === selectedId);
      const bob = Math.sin(t * 1.55 + grp.userData.phase) * 0.24;
      const lift = isHi ? 0.45 : 0;
      grp.position.y += ((grp.userData.baseY + bob + lift) - grp.position.y) * 0.12;
      const targetScale = isHi ? 1.06 : 1.0;
      grp.scale.x += (targetScale - grp.scale.x) * 0.12;
      grp.scale.y = grp.scale.x;
      grp.scale.z = grp.scale.x;
      const ring = grp.children[0]?.userData?.foamRing;
      if (ring) {
        const s = 1 + Math.sin(t * 2.2 + grp.userData.phase) * 0.08;
        ring.scale.set(s, s, 1);
      }
    });

    // 3. Per-Island Landmark Animations
    animHooks.forEach((fn) => fn(t));

    // 4. Origami Sailboat Cruising
    if (boatTargetT !== null) {
      let diff = boatTargetT - boatT;
      if (diff > 0.5) diff -= 1;
      if (diff < -0.5) diff += 1;
      boatT = (boatT + diff * 0.03 + 1) % 1;
    } else {
      boatT = (boatT + 0.00055) % 1;
    }
    const bPos = loopCurve.getPoint(boatT);
    const bNext = loopCurve.getPoint((boatT + 0.01) % 1);
    boat.position.set(bPos.x, -0.18 + Math.sin(t * 3.1) * 0.1, bPos.z);
    boat.lookAt(bNext.x, boat.position.y, bNext.z);
    boat.rotation.z = Math.sin(t * 2.6) * 0.08;

    // 5. Drifting Clouds & Flapping Seabirds
    clouds.forEach((c) => {
      c.userData.ang += c.userData.spd * 0.012;
      c.position.x = Math.cos(c.userData.ang) * c.userData.rad;
      c.position.z = Math.sin(c.userData.ang) * c.userData.rad;
      c.position.y = c.userData.baseY + Math.sin(t * 0.8 + c.userData.ang) * 0.35;
    });
    birds.forEach((b) => {
      b.userData.ang += b.userData.spd * 0.014;
      const nx = Math.cos(b.userData.ang) * b.userData.rad;
      const nz = Math.sin(b.userData.ang) * b.userData.rad;
      b.position.set(nx, b.userData.y + Math.sin(t * 2 + b.userData.ang) * 0.35, nz);
      b.rotation.y = -b.userData.ang;
      const flap = Math.sin(t * 8.5 + b.userData.ang * 3) * 0.55;
      b.userData.lw.rotation.z = flap;
      b.userData.rw.rotation.z = -flap;
    });

    // 6. Camera Smooth Fly-To Interpolation
    if (flyToPos && flyToTgt) {
      const k = Math.min(1, (performance.now() - flyStart) / flyDur);
      const ease = 1 - Math.pow(1 - k, 3);
      camera.position.lerpVectors(flyFromPos, flyToPos, ease);
      controls.target.lerpVectors(flyFromTgt, flyToTgt, ease);
      if (k >= 1) { flyToPos = null; flyToTgt = null; }
    }

    controls.update();
    renderer.render(scene, camera);

    // 7. Sync 2D Floating Labels Over 3D Islands
    if (labelsLayer) {
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      islandGroups.forEach((grp) => {
        const el = labelEls[grp.userData.spec.id];
        if (!el) return;
        projVec.set(grp.position.x, grp.position.y + 4.35, grp.position.z);
        projVec.project(camera);
        if (projVec.z > 1) {
          el.style.display = 'none';
        } else {
          el.style.display = 'inline-flex';
          const sx = (projVec.x * 0.5 + 0.5) * cw;
          const sy = (-projVec.y * 0.5 + 0.5) * ch;
          el.style.transform = `translate(-50%, -50%) translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
        }
      });
    }
  }
  animate();

  return {
    focusIsland,
    resetOverview,
    setAtmosphere,
    toggleAutoRotate: () => {
      controls.autoRotate = !controls.autoRotate;
      return controls.autoRotate;
    },
    updateProgress: (map) => {
      Object.entries(map || {}).forEach(([id, txt]) => {
        const el = document.getElementById('lblSub-' + id);
        if (el) el.textContent = txt;
      });
    },
    getTheme: () => curTheme
  };
}
