// 皮倫特生物探險群島｜Three.js 高精細 3D 動態五島群島引擎 v3.0 (island/archipelago_3d.js)
// v3.0 美化與精細線條全面升級：
// 1. 2048×2048 高解析軟陰影 + 原生高 DPI 抗鋸齒 + 精密折線演算法（32° 脊線精描，告別粗鋸齒！）
// 2. 4 套手繪印刷卡紙紋理：2048 古航海圖等深線羅盤海面、草地葉脈、瓦片屋頂、迷你四格漫畫面板
// 3. 五座精雕建築微縮地標：六柱古書渾天儀神殿、葉脈小屋＋煙囪＋精雕顯微鏡、雙絲帶 16 階 DNA＋拱橋、
//    八角紅瓦彩漫展覽館＋6 張實繪彩漫懸浮頁、競技場圓柱看台＋彩旗＋雙環閃電獎盃！
// 4. 摺紙阿特船長雙帆紙船（附尾浪水紋與船頭提燈）＋ 細緻摺紙鶴群 ＋ 緩升星塵螢火微粒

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
    pos: [-13.8, 0.15, 4.3],
    color: '#7c3aed',
    ctaGrad: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
    progressText: '0/7 段'
  },
  {
    id: 's1',
    name: '葉子屋生命探索島',
    shortName: '🧬 葉子屋島',
    tag: '第一季・6 集（涵蓋七上 Ch1–6・18 題）',
    desc: '6 集動畫貫穿七上 Ch1–6：雙顯微鏡、動植物細胞滲透、酵素光合消化、循環免疫、神經血糖與恆定！',
    href: '../theater/?season=s1',
    pos: [-6.8, 0.15, -8.2],
    color: '#2563eb',
    ctaGrad: 'linear-gradient(135deg,#2563eb,#0284c7)',
    progressText: '0/6 集'
  },
  {
    id: 's2',
    name: '演化遺傳生態群島',
    shortName: '🌱 演化生態島',
    tag: '第二季・5 集（涵蓋七下 Ch1–5・15 題）',
    desc: '5 集動畫貫穿七下 Ch1–5：分裂生殖、孟德爾遺傳複製羊、達爾文天擇五界分類、10% 能量塔與保育！',
    href: '../theater/?season=s2',
    pos: [7.0, 0.15, -7.8],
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
    pos: [13.8, 0.15, 4.5],
    color: '#ea580c',
    ctaGrad: 'linear-gradient(135deg,#f59e0b,#ea580c)',
    progressText: '64 頁全開'
  },
  {
    id: 'quiz',
    name: '素養搶答競技島',
    shortName: '⚡ 搶答競技島',
    tag: '仿 Quizizz・191 場（1,910 題）',
    desc: '33 章 × 4 回（132 場）＋ 59 單一單元（59 場）＝ 191 場！皮倫特四角色出題＋實驗圖表＋加倍限時迷霧干擾！',
    href: '../quiz-battle/',
    pos: [0.0, 0.28, 9.0],
    color: '#ec4899',
    ctaGrad: 'linear-gradient(135deg,#7c3aed,#ec4899)',
    progressText: '191 場開打'
  }
];

// Soft Web Audio Paper Fold & Page-Turn SFX
function playPaperFlap(delaySec = 0, pitch = 1.0) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!window._pcAudioCtx) window._pcAudioCtx = new AC();
    const ctx = window._pcAudioCtx;
    if (ctx.state === 'suspended') ctx.resume();
    const now = ctx.currentTime + delaySec;
    const dur = 0.15;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.sin((i / ch.length) * Math.PI) * 0.42;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(980 * pitch, now);
    filt.frequency.exponentialRampToValueAtTime(430 * pitch, now + dur);
    filt.Q.value = 1.6;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filt).connect(gain).connect(ctx.destination);
    src.start(now);
  } catch (e) {}
}

// ── Procedural Fine-Line Illustrated Cardstock Textures ──
function makeFinePaperTexture(mode = 'plain') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#fdfaf2';
  g.fillRect(0, 0, 512, 512);

  // Ultra-fine warm cotton rag paper fibres
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * 512, y = Math.random() * 512;
    const v = 236 + Math.floor(Math.random() * 18);
    g.fillStyle = `rgb(${v},${v - 4},${v - 11})`;
    g.fillRect(x, y, 1.5, 1.5);
  }
  g.strokeStyle = 'rgba(130, 92, 54, 0.06)';
  g.lineWidth = 0.65;
  for (let i = 0; i < 240; i++) {
    const x = Math.random() * 512, y = Math.random() * 512;
    const a = Math.random() * Math.PI * 2;
    const len = 5 + Math.random() * 14;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); g.stroke();
  }

  if (mode === 'shingle') {
    // Crisp scalloped hand-inked architectural roof tiles
    g.strokeStyle = 'rgba(92, 48, 28, 0.22)';
    g.lineWidth = 1.4;
    for (let row = 0; row < 540; row += 28) {
      const off = (Math.floor(row / 28) % 2) * 18;
      for (let col = -18; col < 540; col += 36) {
        g.beginPath();
        g.arc(col + off, row, 18, 0, Math.PI);
        g.stroke();
        g.strokeStyle = 'rgba(255, 250, 235, 0.35)';
        g.beginPath();
        g.arc(col + off, row - 2, 16, 0.15, Math.PI - 0.15);
        g.stroke();
        g.strokeStyle = 'rgba(92, 48, 28, 0.22)';
      }
    }
  } else if (mode === 'meadow') {
    // Delicate botanical cross-hatch & tiny cream wildflowers
    g.strokeStyle = 'rgba(255, 252, 235, 0.22)';
    g.lineWidth = 1.1;
    for (let i = 0; i < 220; i++) {
      const x = Math.random() * 512, y = Math.random() * 512;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y - 8); g.moveTo(x, y); g.lineTo(x + 3, y - 7); g.stroke();
    }
    for (let i = 0; i < 55; i++) {
      g.fillStyle = i % 3 === 0 ? 'rgba(254, 240, 138, 0.55)' : 'rgba(255, 255, 255, 0.45)';
      g.beginPath(); g.arc(Math.random() * 512, Math.random() * 512, 2.2, 0, Math.PI * 2); g.fill();
    }
  } else if (mode === 'stone') {
    // Fine classical ashlar stone block joints
    g.strokeStyle = 'rgba(84, 64, 48, 0.18)';
    g.lineWidth = 1.1;
    for (let row = 0; row < 512; row += 32) {
      g.beginPath(); g.moveTo(0, row); g.lineTo(512, row); g.stroke();
      const off = (Math.floor(row / 32) % 2) * 32;
      for (let col = off; col < 512; col += 64) {
        g.beginPath(); g.moveTo(col, row); g.lineTo(col, row + 32); g.stroke();
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = 8;
  return tex;
}

// Mini 4-Panel Illustrated Comic Page Card Texture (for Comic Conservatory orbiting cards!)
function makeMiniComicPageTexture(accentHex) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 340;
  const g = c.getContext('2d');
  g.fillStyle = '#fffdf7';
  g.fillRect(0, 0, 256, 340);
  g.strokeStyle = '#3e2723';
  g.lineWidth = 7;
  g.strokeRect(8, 8, 240, 324);

  // Header strip
  g.fillStyle = accentHex;
  g.fillRect(16, 16, 224, 34);
  g.fillStyle = '#fffdf7';
  g.fillRect(28, 28, 120, 10);

  // 4 neat comic frames with stylized sky/ground & speech bubbles
  const frames = [
    [16, 58, 106, 120], [134, 58, 106, 120],
    [16, 190, 224, 134]
  ];
  frames.forEach(([x, y, w, h], idx) => {
    g.fillStyle = idx === 2 ? '#fef3c7' : (idx === 0 ? '#e0f2fe' : '#f3e8ff');
    g.fillRect(x, y, w, h);
    g.fillStyle = accentHex;
    g.globalAlpha = 0.25;
    g.beginPath(); g.arc(x + w * 0.4, y + h * 0.65, Math.min(w, h) * 0.32, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1;
    // Cute speech bubble
    g.fillStyle = '#ffffff';
    g.beginPath(); g.ellipse(x + w * 0.68, y + 26, 28, 14, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#3e2723'; g.lineWidth = 2.5; g.stroke();
    g.strokeStyle = '#3e2723'; g.lineWidth = 3.5; g.strokeRect(x, y, w, h);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

// 2048×2048 Ultra-Crisp Printed Nautical Chart Sea Texture (Bathymetry + 16-Pt Compass Rose + Centerfold!)
function makeFineNauticalChartTexture() {
  const S = 2048;
  const c = document.createElement('canvas');
  c.width = S; c.height = S;
  const g = c.getContext('2d');

  const grad = g.createRadialGradient(S / 2, S / 2, 120, S / 2, S / 2, S * 0.62);
  grad.addColorStop(0, '#a3dce3');
  grad.addColorStop(0.5, '#7bc0cc');
  grad.addColorStop(1, '#5599a8');
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);

  // Delicate cotton paper grain
  for (let i = 0; i < 14000; i++) {
    const x = Math.random() * S, y = Math.random() * S;
    g.fillStyle = i % 2 === 0 ? 'rgba(255,252,240,0.065)' : 'rgba(36,68,82,0.05)';
    g.fillRect(x, y, 2, 2);
  }

  // Fine hairline latitude / longitude cartography grid
  g.strokeStyle = 'rgba(254, 249, 231, 0.22)';
  g.lineWidth = 1.2;
  for (let k = 64; k < S; k += 64) {
    g.beginPath(); g.moveTo(k, 0); g.lineTo(k, S); g.stroke();
    g.beginPath(); g.moveTo(0, k); g.lineTo(S, k); g.stroke();
  }

  // Fine scalloped hand-engraved wave arcs
  g.strokeStyle = 'rgba(255, 253, 244, 0.34)';
  g.lineWidth = 1.6;
  for (let row = 64; row < S - 64; row += 78) {
    for (let col = (row % 156 === 64 ? 48 : 96); col < S - 48; col += 108) {
      g.beginPath(); g.arc(col, row, 18, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
      g.beginPath(); g.arc(col + 18, row + 7, 13, Math.PI * 1.18, Math.PI * 1.82); g.stroke();
    }
  }

  // Delicate Bathymetry Contour Rings mapped precisely around all 5 Islands!
  const worldToUv = (wx, wz) => [((wx / 160) + 0.5) * S, ((wz / 160) + 0.5) * S];
  ISLAND_SPECS.forEach((sp) => {
    const [ux, uy] = worldToUv(sp.pos[0], sp.pos[2]);
    [68, 92, 118, 148].forEach((rad, ri) => {
      g.strokeStyle = `rgba(254, 249, 231, ${0.48 - ri * 0.1})`;
      g.lineWidth = ri === 0 ? 2.2 : 1.3;
      g.setLineDash(ri % 2 === 1 ? [8, 8] : []);
      g.beginPath(); g.arc(ux, uy, rad, 0, Math.PI * 2); g.stroke();
    });
    g.setLineDash([]);
  });

  // Ornate 16-Point Hand-Inked Compass Rose + Rhumb Rays!
  g.save();
  g.translate(S * 0.31, S * 0.67);
  // Subtle rhumb lines radiating outward
  g.strokeStyle = 'rgba(254, 243, 199, 0.18)';
  g.lineWidth = 1.1;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 520, Math.sin(a) * 520); g.stroke();
  }
  // Concentric compass bezel rings
  g.strokeStyle = 'rgba(254, 243, 199, 0.65)';
  g.lineWidth = 2.6;
  g.beginPath(); g.arc(0, 0, 128, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 1.4;
  g.beginPath(); g.arc(0, 0, 112, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(0, 0, 96, 0, Math.PI * 2); g.stroke();
  // Degree ticks
  for (let d = 0; d < 72; d++) {
    const a = (d / 72) * Math.PI * 2;
    g.beginPath();
    g.moveTo(Math.cos(a) * 112, Math.sin(a) * 112);
    g.lineTo(Math.cos(a) * 128, Math.sin(a) * 128);
    g.stroke();
  }
  // 16 fine origami star points (split light/dark halves!)
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const len = i % 4 === 0 ? 124 : (i % 2 === 0 ? 92 : 66);
    const hw = i % 4 === 0 ? 18 : 11;
    // Light half
    g.fillStyle = 'rgba(255, 251, 235, 0.78)';
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(Math.cos(a) * len, Math.sin(a) * len);
    g.lineTo(Math.cos(a + 0.18) * hw, Math.sin(a + 0.18) * hw);
    g.closePath(); g.fill();
    // Dark sepia half
    g.fillStyle = 'rgba(69, 26, 3, 0.34)';
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(Math.cos(a) * len, Math.sin(a) * len);
    g.lineTo(Math.cos(a - 0.18) * hw, Math.sin(a - 0.18) * hw);
    g.closePath(); g.fill();
  }
  g.font = 'bold 26px Georgia, serif';
  g.fillStyle = 'rgba(255, 251, 235, 0.85)';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('N', 0, -148); g.fillText('S', 0, 148);
  g.fillText('E', 148, 0); g.fillText('W', -148, 0);
  g.restore();

  // Pop-Up Book Centerfold Spine Crease
  const spGrad = g.createLinearGradient(S / 2 - 28, 0, S / 2 + 28, 0);
  spGrad.addColorStop(0, 'rgba(69, 26, 3, 0)');
  spGrad.addColorStop(0.46, 'rgba(69, 26, 3, 0.2)');
  spGrad.addColorStop(0.5, 'rgba(255, 251, 235, 0.45)');
  spGrad.addColorStop(0.54, 'rgba(69, 26, 3, 0.16)');
  spGrad.addColorStop(1, 'rgba(69, 26, 3, 0)');
  g.fillStyle = spGrad;
  g.fillRect(S / 2 - 28, 0, 56, S);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 8;
  return tex;
}

// Organic Sculpted Contour Extrusion (Smooth Multi-Curve Shoreline instead of coarse cylinder!)
function makeOrganicIslandGeo(radius, height, seed = 0, bevel = 0.08) {
  const shape = new THREE.Shape();
  const segs = 36;
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const r = radius * (1 + 0.09 * Math.sin(a * 3 + seed) + 0.055 * Math.cos(a * 5 - seed * 1.4));
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.9,
    bevelSegments: 2,
    curveSegments: 24
  });
  geo.rotateX(Math.PI / 2);
  return geo;
}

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
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0c4a6e);
  scene.fog = new THREE.FogExp2(0x136a8a, 0.012);

  const camera = new THREE.PerspectiveCamera(40, W / H, 0.4, 240);
  const DEFAULT_CAM_POS = new THREE.Vector3(0, 19.2, 29.0);
  const DEFAULT_TARGET = new THREE.Vector3(0, 0.9, 0.9);
  camera.position.copy(DEFAULT_CAM_POS);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.055;
  controls.maxPolarAngle = Math.PI * 0.455;
  controls.minPolarAngle = 0.25;
  controls.minDistance = 8.5;
  controls.maxDistance = 48;
  controls.target.copy(DEFAULT_TARGET);
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.36;

  // Refined Studio Three-Point Lighting with 2048×2048 Crisp Soft Shadows
  const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x0c4a6e, 1.12);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff7ed, 1.95);
  sunLight.position.set(24, 30, 19);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.bias = -0.00045;
  sunLight.shadow.normalBias = 0.025;
  sunLight.shadow.camera.near = 6;
  sunLight.shadow.camera.far = 92;
  sunLight.shadow.camera.left = -28;
  sunLight.shadow.camera.right = 28;
  sunLight.shadow.camera.top = 28;
  sunLight.shadow.camera.bottom = -28;
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.65);
  rimLight.position.set(-22, 14, -20);
  scene.add(rimLight);

  // Sky Sun/Moon Orb + Layered Halo + Starfield
  const skyOrb = new THREE.Mesh(
    new THREE.SphereGeometry(3.0, 28, 28),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  skyOrb.position.set(36, 29, -46);
  scene.add(skyOrb);

  const starGeo = new THREE.BufferGeometry();
  const starCount = 520;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 70 + Math.random() * 48;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.44;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi) + 8;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xfef9c3, size: 0.42, transparent: true, opacity: 0.14 });
  scene.add(new THREE.Points(starGeo, starMat));

  // Procedural Fine-Line Illustrated Textures
  const texPlain = makeFinePaperTexture('plain');
  const texMeadow = makeFinePaperTexture('meadow');
  const texShingle = makeFinePaperTexture('shingle');
  const texStone = makeFinePaperTexture('stone');
  const nauticalSeaTex = makeFineNauticalChartTexture();

  // Dynamic Living 3D Ocean (High-density 72×72 grid for silky-smooth subtle wave undulations)
  const oceanGeo = new THREE.PlaneGeometry(160, 160, 72, 72);
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanBaseY = new Float32Array(oceanGeo.attributes.position.count);
  for (let i = 0; i < oceanBaseY.length; i++) oceanBaseY[i] = oceanGeo.attributes.position.getY(i);
  const oceanMat = new THREE.MeshStandardMaterial({
    color: 0x0e7490,
    roughness: 0.24,
    metalness: 0.16,
    flatShading: false
  });
  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.receiveShadow = true;
  oceanMesh.position.y = -0.52;
  scene.add(oceanMesh);

  // Refined Hairline Ink Edge System (subtle crisp architectural outlines, zero jagged clutter!)
  const fineEdgeLines = [];
  const cardstockMats = [];

  function mat(hex, o = {}) {
    const baseRough = o.roughness ?? 0.68;
    const baseMetal = o.metalness ?? 0.06;
    const baseEmissive = o.emissiveIntensity ?? 0;
    const texKind = o.tex || 'plain';
    const customMap = o.customMap || null;
    const m = new THREE.MeshStandardMaterial({
      color: hex,
      roughness: baseRough,
      metalness: baseMetal,
      flatShading: o.flat ?? false,
      emissive: o.emissive ?? 0x000000,
      emissiveIntensity: baseEmissive,
      map: customMap
    });
    m.userData = { baseRough, baseMetal, baseEmissive, texKind, customMap };
    cardstockMats.push(m);
    return m;
  }

  function addMesh(parent, geo, material, pos = [0, 0, 0], rot = [0, 0, 0], o = {}) {
    const m = new THREE.Mesh(geo, material);
    m.position.set(pos[0], pos[1], pos[2]);
    m.rotation.set(rot[0], rot[1], rot[2]);
    m.castShadow = o.cast ?? true;
    m.receiveShadow = o.receive ?? true;
    parent.add(m);
    if (o.edge !== false) {
      // High angle threshold (34° default) keeps ONLY razor-clean architectural creases!
      const thresh = o.edgeAngle ?? 34;
      const edgeMat = new THREE.LineBasicMaterial({
        color: o.edgeColor ?? 0x5c3d2e,
        transparent: true,
        opacity: o.edgeOpacity ?? 0.36
      });
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, thresh), edgeMat);
      edges.userData = { paperOp: o.edgeOpacity ?? 0.36, normalOp: o.normalEdgeOp ?? 0.14 };
      edges.visible = true;
      m.add(edges);
      fineEdgeLines.push(edges);
    }
    return m;
  }

  // Sculpted Multi-Tiered Organic Island Base + Wooden Pier + Double Concentric Ripple Rings!
  function buildSculptedIsland(topHex, midHex, cliffHex, beachHex, radius, seed) {
    const g = new THREE.Group();
    // 1. Deep rocky underside
    addMesh(g, makeOrganicIslandGeo(radius * 0.96, 1.85, seed, 0.12), mat(cliffHex, { tex: 'stone', roughness: 0.88 }), [0, 0.05, 0], [0, 0, 0], { cast: false, edgeAngle: 48, edgeOpacity: 0.22 });
    // 2. Sandy beach stratum
    addMesh(g, makeOrganicIslandGeo(radius * 1.02, 0.34, seed + 0.3, 0.07), mat(beachHex, { tex: 'plain', roughness: 0.82 }), [0, 0.34, 0], [0, 0, 0], { edgeAngle: 42, edgeOpacity: 0.3 });
    // 3. Lower lush paper-cut contour tier
    addMesh(g, makeOrganicIslandGeo(radius * 0.88, 0.38, seed + 0.6, 0.06), mat(midHex, { tex: 'meadow', roughness: 0.78 }), [0, 0.7, 0], [0, 0, 0], { edgeAngle: 42, edgeOpacity: 0.32 });
    // 4. Elevated crown terrace
    addMesh(g, makeOrganicIslandGeo(radius * 0.72, 0.28, seed + 1.0, 0.05), mat(topHex, { tex: 'meadow', roughness: 0.74 }), [0, 0.96, 0], [0, 0, 0], { edgeAngle: 42, edgeOpacity: 0.32 });

    // Delicate Wooden Pier / Jetty extending to the shore
    const pier = new THREE.Group();
    pier.rotation.y = seed * 1.2 + 0.4;
    for (let k = 0; k < 5; k++) {
      addMesh(pier, new THREE.BoxGeometry(0.16, 0.06, 0.68), mat(0x92400e, { tex: 'plain' }), [radius * 0.88 + k * 0.2, 0.16, 0], [0, 0, 0], { edgeAngle: 40, edgeOpacity: 0.35 });
    }
    addMesh(pier, new THREE.CylinderGeometry(0.05, 0.06, 0.55, 8), mat(0x78350f), [radius * 0.88 + 0.82, -0.05, -0.28], [0, 0, 0], { edge: false });
    addMesh(pier, new THREE.CylinderGeometry(0.05, 0.06, 0.55, 8), mat(0x78350f), [radius * 0.88 + 0.82, -0.05, 0.28], [0, 0, 0], { edge: false });
    // Tiny warm harbor bollard lantern at end of pier!
    addMesh(pier, new THREE.SphereGeometry(0.09, 10, 10), mat(0xfef08a, { emissive: 0xf59e0b, emissiveIntensity: 0.85 }), [radius * 0.88 + 0.82, 0.28, 0.28], [0, 0, 0], { edge: false });
    g.add(pier);

    // Double Concentric Hairline Water Ripples
    const ring1 = new THREE.Mesh(
      new THREE.RingGeometry(radius * 1.08, radius * 1.15, 48),
      new THREE.MeshBasicMaterial({ color: 0xfef9c3, transparent: true, opacity: 0.48, side: THREE.DoubleSide })
    );
    ring1.rotation.x = -Math.PI / 2;
    ring1.position.y = -0.34;
    g.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.RingGeometry(radius * 1.24, radius * 1.28, 48),
      new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.3, side: THREE.DoubleSide })
    );
    ring2.rotation.x = -Math.PI / 2;
    ring2.position.y = -0.35;
    g.add(ring2);

    g.userData.ripples = [ring1, ring2];
    return g;
  }

  // Refined Multi-Layered Storybook Origami Tree (fine tiered cones + tiny blossom accents)
  function addFineTree(parent, x, y, z, scale = 1, leafHex = 0x22c55e, accentHex = 0x4ade80) {
    const tg = new THREE.Group();
    tg.position.set(x, y, z);
    addMesh(tg, new THREE.CylinderGeometry(0.07 * scale, 0.12 * scale, 0.65 * scale, 8), mat(0x78350f), [0, 0.32 * scale, 0], [0, 0, 0], { edge: false });
    addMesh(tg, new THREE.ConeGeometry(0.52 * scale, 0.92 * scale, 7), mat(leafHex, { tex: 'meadow', flat: true }), [0, 0.92 * scale, 0], [0, 0.2, 0], { edgeAngle: 28, edgeOpacity: 0.32 });
    addMesh(tg, new THREE.ConeGeometry(0.4 * scale, 0.78 * scale, 7), mat(accentHex, { tex: 'meadow', flat: true }), [0, 1.38 * scale, 0], [0, 0.65, 0], { edgeAngle: 28, edgeOpacity: 0.3 });
    addMesh(tg, new THREE.ConeGeometry(0.26 * scale, 0.62 * scale, 7), mat(leafHex, { tex: 'meadow', flat: true }), [0, 1.76 * scale, 0], [0, 1.1, 0], { edgeAngle: 28, edgeOpacity: 0.28 });
    parent.add(tg);
  }

  function addLanternPost(parent, x, y, z) {
    addMesh(parent, new THREE.CylinderGeometry(0.03, 0.04, 0.68, 6), mat(0x334155), [x, y + 0.34, z], [0, 0, 0], { edge: false });
    addMesh(parent, new THREE.OctahedronGeometry(0.11, 0), mat(0xfef08a, { emissive: 0xf59e0b, emissiveIntensity: 0.9 }), [x, y + 0.72, z], [0, 0, 0], { edgeAngle: 30, edgeOpacity: 0.3 });
  }

  // Build All 5 Museum-Grade Sculpted 3D Islands!
  const islandGroups = [];
  const hitMeshes = [];
  const animHooks = [];

  ISLAND_SPECS.forEach((spec, idx) => {
    const root = new THREE.Group();
    root.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);

    const foldPivot = new THREE.Group();
    root.add(foldPivot);
    root.userData = { spec, baseY: spec.pos[1], phase: idx * 1.35, foldPivot };

    if (spec.id === 's0') {
      // ── ISLAND 1: 皮倫特星古書島 (6-Column Astral Sanctuary + Armillary Four Gems) ──
      const base = buildSculptedIsland(0x8b5cf6, 0x6d28d9, 0x3b0764, 0xddd6fe, 3.7, 0.7);
      foldPivot.add(base);

      // Stepped circular marble sanctuary plinth
      addMesh(foldPivot, new THREE.CylinderGeometry(1.75, 1.95, 0.22, 24), mat(0xf1f5f9, { tex: 'stone' }), [0, 1.07, 0], [0, 0, 0], { edgeAngle: 38 });
      addMesh(foldPivot, new THREE.CylinderGeometry(1.45, 1.6, 0.2, 24), mat(0xf8fafc, { tex: 'stone' }), [0, 1.26, 0], [0, 0, 0], { edgeAngle: 38 });

      // 6 Slender Classical Columns + Delicate Golden Astral Crown Ring
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const cx = Math.cos(a) * 1.32, cz = Math.sin(a) * 1.32;
        addMesh(foldPivot, new THREE.CylinderGeometry(0.08, 0.1, 1.35, 10), mat(0xfefce8, { tex: 'stone' }), [cx, 2.02, cz], [0, 0, 0], { edgeAngle: 45, edgeOpacity: 0.22 });
        addMesh(foldPivot, new THREE.BoxGeometry(0.24, 0.08, 0.24), mat(0xfde68a), [cx, 2.7, cz], [0, -a, 0], { edgeOpacity: 0.35 });
      }
      addMesh(foldPivot, new THREE.TorusGeometry(1.32, 0.065, 10, 36), mat(0xf59e0b, { metalness: 0.45, roughness: 0.35 }), [0, 2.76, 0], [Math.PI / 2, 0, 0], { edge: false });

      // Central Stone Lectern + Illuminated Open Grimoire
      addMesh(foldPivot, new THREE.CylinderGeometry(0.45, 0.58, 0.55, 8), mat(0xe2e8f0, { tex: 'stone' }), [0, 1.62, 0]);
      addMesh(foldPivot, new THREE.BoxGeometry(0.74, 0.07, 0.96), mat(0x7c2d12), [-0.34, 1.94, 0], [0, 0, 0.24]);
      addMesh(foldPivot, new THREE.BoxGeometry(0.74, 0.07, 0.96), mat(0x7c2d12), [0.34, 1.94, 0], [0, 0, -0.24]);
      addMesh(foldPivot, new THREE.BoxGeometry(0.68, 0.07, 0.88), mat(0xfffbeb, { emissive: 0xfde68a, emissiveIntensity: 0.32 }), [-0.32, 2.0, 0], [0, 0, 0.24]);
      addMesh(foldPivot, new THREE.BoxGeometry(0.68, 0.07, 0.88), mat(0xfffbeb, { emissive: 0xfde68a, emissiveIntensity: 0.32 }), [0.32, 2.0, 0], [0, 0, -0.24]);

      // Precision Golden Armillary Gyro Rings + 4 Orbiting Faceted Gems
      const armRig = new THREE.Group();
      armRig.position.y = 3.25;
      foldPivot.add(armRig);
      const gRing1 = addMesh(armRig, new THREE.TorusGeometry(1.18, 0.028, 8, 48), mat(0xfacc15, { metalness: 0.5, roughness: 0.3, emissive: 0xca8a04, emissiveIntensity: 0.25 }), [0, 0, 0], [0.45, 0, 0], { edge: false });
      const gRing2 = addMesh(armRig, new THREE.TorusGeometry(0.92, 0.024, 8, 48), mat(0x7dd3fc, { emissive: 0x0284c7, emissiveIntensity: 0.45 }), [0, 0, 0], [-0.65, 0.4, 0], { edge: false });
      [0xfacc15, 0x38bdf8, 0x4ade80, 0xe879f9].forEach((gc, gi) => {
        const a = (gi / 4) * Math.PI * 2;
        addMesh(armRig, new THREE.OctahedronGeometry(0.28, 0), mat(gc, { flat: true, emissive: gc, emissiveIntensity: 0.5, roughness: 0.2 }), [Math.cos(a) * 1.48, (gi % 2) * 0.22 - 0.1, Math.sin(a) * 1.48], [0.3, a, 0.2], { edgeAngle: 20, edgeOpacity: 0.45 });
      });

      // Faceted Amethyst Crystal Clusters + Lanterns
      addMesh(foldPivot, new THREE.ConeGeometry(0.26, 1.25, 5), mat(0xa855f7, { flat: true, emissive: 0x7e22ce, emissiveIntensity: 0.22 }), [-2.3, 1.22, -0.7], [0.1, 0, 0.22], { edgeAngle: 24 });
      addMesh(foldPivot, new THREE.ConeGeometry(0.18, 0.85, 5), mat(0xc084fc, { flat: true }), [-2.0, 1.05, -1.1], [-0.15, 0.4, -0.18], { edgeAngle: 24 });
      addMesh(foldPivot, new THREE.ConeGeometry(0.22, 1.05, 5), mat(0x38bdf8, { flat: true, emissive: 0x0284c7, emissiveIntensity: 0.28 }), [2.25, 1.15, 0.85], [0, 0, -0.2], { edgeAngle: 24 });
      addLanternPost(foldPivot, -1.8, 0.96, 1.4);
      addLanternPost(foldPivot, 1.85, 0.96, -1.2);

      animHooks.push((t) => {
        armRig.rotation.y = t * 0.72;
        armRig.position.y = 3.25 + Math.sin(t * 2.0) * 0.18;
        gRing1.rotation.z = t * 0.85;
        gRing2.rotation.x = -t * 1.05;
      });
    } else if (spec.id === 's1') {
      // ── ISLAND 2: 葉子屋生命探索島 (Sculpted Leaf Villa + Chimney Smoke + Brass Microscope) ──
      const base = buildSculptedIsland(0x84cc16, 0x65a30d, 0x3f6212, 0xfef3c7, 3.85, 1.9);
      foldPivot.add(base);

      // Storybook Leaf Cottage (cream plastered walls + layered petal-leaf roof + mullioned window!)
      const house = new THREE.Group();
      house.position.set(-0.45, 0.96, -0.25);
      addMesh(house, new THREE.CylinderGeometry(1.12, 1.24, 1.05, 16), mat(0xfffbeb, { tex: 'plain' }), [0, 0.52, 0], [0, 0, 0], { edgeAngle: 42 });
      // Multi-petal sculpted leaf roof dome
      addMesh(house, new THREE.ConeGeometry(1.52, 1.55, 8), mat(0x15803d, { tex: 'shingle', flat: true }), [0, 1.72, 0], [0, 0.2, 0], { edgeAngle: 26, edgeOpacity: 0.38 });
      addMesh(house, new THREE.ConeGeometry(0.95, 0.88, 8), mat(0x22c55e, { tex: 'meadow', flat: true }), [0, 2.38, 0], [0, 0.6, 0], { edgeAngle: 26, edgeOpacity: 0.34 });
      // Arched timber door + glowing warm cottage windows with frames
      addMesh(house, new THREE.BoxGeometry(0.52, 0.72, 0.14), mat(0x92400e), [0, 0.38, 1.16]);
      addMesh(house, new THREE.BoxGeometry(0.36, 0.56, 0.16), mat(0xfef08a, { emissive: 0xfacc15, emissiveIntensity: 0.65 }), [0, 0.4, 1.17], [0, 0, 0], { edge: false });
      [-0.86, 0.86].forEach((wx) => {
        addMesh(house, new THREE.BoxGeometry(0.36, 0.36, 0.12), mat(0x78350f), [wx, 0.58, 0.76], [0, wx > 0 ? 0.65 : -0.65, 0]);
        addMesh(house, new THREE.BoxGeometry(0.26, 0.26, 0.14), mat(0xfef9c3, { emissive: 0xfde047, emissiveIntensity: 0.7 }), [wx, 0.58, 0.77], [0, wx > 0 ? 0.65 : -0.65, 0], { edge: false });
      });
      // Tiny stone chimney + rising paper-puff smoke
      addMesh(house, new THREE.BoxGeometry(0.26, 0.85, 0.26), mat(0x94a3b8, { tex: 'stone' }), [0.72, 1.65, -0.45]);
      const puffs = [];
      for (let i = 0; i < 3; i++) {
        const pf = addMesh(house, new THREE.DodecahedronGeometry(0.14 + i * 0.03, 0), mat(0xffffff, { roughness: 0.95 }), [0.72, 2.25 + i * 0.42, -0.45], [0, 0, 0], { cast: false, edge: false });
        puffs.push(pf);
      }
      foldPivot.add(house);

      // Precision Brass & Ivory 3D Compound Microscope Sculpture
      const micro = new THREE.Group();
      micro.position.set(1.65, 0.98, 0.75);
      addMesh(micro, new THREE.CylinderGeometry(0.45, 0.52, 0.14, 16), mat(0x1e293b), [0, 0.07, 0]);
      addMesh(micro, new THREE.BoxGeometry(0.54, 0.06, 0.48), mat(0x334155), [0, 0.52, 0.08]); // stage
      addMesh(micro, new THREE.TorusGeometry(0.48, 0.085, 10, 20, Math.PI * 0.95), mat(0xf59e0b, { metalness: 0.45, roughness: 0.3 }), [0, 0.66, -0.22], [0, Math.PI / 2, -Math.PI / 2]); // curved arm
      addMesh(micro, new THREE.CylinderGeometry(0.11, 0.12, 0.92, 12), mat(0xf8fafc, { metalness: 0.2 }), [0, 1.24, 0.12], [-0.42, 0, 0]); // optical tube
      addMesh(micro, new THREE.CylinderGeometry(0.14, 0.11, 0.22, 12), mat(0xd97706, { metalness: 0.5 }), [0, 1.66, -0.06], [-0.42, 0, 0]); // eyepiece
      addMesh(micro, new THREE.CylinderGeometry(0.15, 0.15, 0.1, 12), mat(0x0ea5e9, { emissive: 0x0284c7, emissiveIntensity: 0.35 }), [0, 0.86, 0.22]); // nosepiece
      foldPivot.add(micro);

      addFineTree(foldPivot, -2.2, 0.92, 0.85, 0.95, 0x16a34a, 0x4ade80);
      addFineTree(foldPivot, 1.65, 0.92, -1.45, 1.05, 0x15803d, 0x86efac);
      addFineTree(foldPivot, -1.85, 0.92, -1.55, 0.8, 0x65a30d, 0xa3e635);
      addLanternPost(foldPivot, 0.55, 0.96, 1.55);

      animHooks.push((t) => {
        micro.rotation.y = Math.sin(t * 0.75) * 0.42;
        puffs.forEach((pf, i) => {
          const cyc = (t * 0.45 + i * 0.33) % 1;
          pf.position.y = 2.15 + cyc * 1.15;
          pf.position.x = 0.72 + Math.sin(t * 1.5 + i) * 0.14;
          const s = 0.65 + cyc * 0.75;
          pf.scale.set(s, s, s);
        });
      });
    } else if (spec.id === 's2') {
      // ── ISLAND 3: 演化遺傳生態群島 (16-Rung Dual-Ribbon DNA Tower + Arch Bridge + Blossom Tree) ──
      const base = buildSculptedIsland(0x2dd4bf, 0x14b8a6, 0x115e59, 0xfef3c7, 3.85, 3.1);
      foldPivot.add(base);

      // High-Precision 16-Rung Rotating 3D DNA Double Helix with Dual Smooth Helical Backbones!
      const dna = new THREE.Group();
      dna.position.set(-0.92, 1.08, 0.05);
      const rungCols = [0xf43f5e, 0x38bdf8, 0xfacc15, 0x4ade80];
      const strandPts1 = [], strandPts2 = [];
      for (let i = 0; i < 14; i++) {
        const y = i * 0.25, ang = i * 0.52, r = 0.64;
        const x1 = Math.cos(ang) * r, z1 = Math.sin(ang) * r;
        strandPts1.push(new THREE.Vector3(x1, y, z1));
        strandPts2.push(new THREE.Vector3(-x1, y, -z1));
        if (i % 1 === 0) {
          addMesh(dna, new THREE.SphereGeometry(0.11, 10, 10), mat(0x38bdf8, { emissive: 0x0284c7, emissiveIntensity: 0.4 }), [x1, y, z1], [0, 0, 0], { edge: false });
          addMesh(dna, new THREE.SphereGeometry(0.11, 10, 10), mat(0xc084fc, { emissive: 0x9333ea, emissiveIntensity: 0.4 }), [-x1, y, -z1], [0, 0, 0], { edge: false });
          // Split paired A-T / C-G base rungs!
          addMesh(dna, new THREE.CylinderGeometry(0.042, 0.042, r * 0.92, 8), mat(rungCols[i % 4]), [x1 * 0.46, y, z1 * 0.46], [0, -ang, Math.PI / 2], { edge: false });
          addMesh(dna, new THREE.CylinderGeometry(0.042, 0.042, r * 0.92, 8), mat(rungCols[(i + 2) % 4]), [-x1 * 0.46, y, -z1 * 0.46], [0, -ang, Math.PI / 2], { edge: false });
        }
      }
      const tube1 = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strandPts1), 40, 0.055, 8, false);
      const tube2 = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strandPts2), 40, 0.055, 8, false);
      addMesh(dna, tube1, mat(0x7dd3fc, { emissive: 0x0ea5e9, emissiveIntensity: 0.25 }), [0, 0, 0], [0, 0, 0], { edge: false });
      addMesh(dna, tube2, mat(0xd8b4fe, { emissive: 0xa855f7, emissiveIntensity: 0.25 }), [0, 0, 0], [0, 0, 0], { edge: false });
      foldPivot.add(dna);

      // Multi-Canopy Bonsai Evolution Tree with Pink-Gold Blossoms
      addMesh(foldPivot, new THREE.CylinderGeometry(0.18, 0.32, 1.45, 10), mat(0x78350f), [1.32, 1.65, -0.4], [0, 0, -0.08], { edgeAngle: 42 });
      addMesh(foldPivot, new THREE.IcosahedronGeometry(0.95, 1), mat(0x16a34a, { tex: 'meadow', flat: true }), [1.4, 2.68, -0.42], [0, 0, 0], { edgeAngle: 28, edgeOpacity: 0.24 });
      addMesh(foldPivot, new THREE.IcosahedronGeometry(0.65, 1), mat(0x4ade80, { tex: 'meadow', flat: true }), [0.68, 2.35, 0.16], [0, 0, 0], { edgeAngle: 28, edgeOpacity: 0.22 });
      addMesh(foldPivot, new THREE.IcosahedronGeometry(0.62, 1), mat(0x22c55e, { tex: 'meadow', flat: true }), [2.05, 2.28, -0.1], [0, 0, 0], { edgeAngle: 28, edgeOpacity: 0.22 });
      // Tiny blossoms on canopy
      [[1.0, 2.95, 0.35], [1.85, 2.8, 0.25], [1.35, 3.35, -0.25], [0.5, 2.65, 0.55]].forEach(([bx, by, bz]) => {
        addMesh(foldPivot, new THREE.OctahedronGeometry(0.11, 0), mat(0xfda4af, { emissive: 0xf43f5e, emissiveIntensity: 0.25 }), [bx, by, bz], [0, 0, 0], { edge: false });
      });

      // Delicate Arched Timber Footbridge
      const bridge = new THREE.Group();
      bridge.position.set(0.32, 1.0, 1.35);
      bridge.rotation.y = 0.25;
      addMesh(bridge, new THREE.TorusGeometry(0.75, 0.06, 8, 20, Math.PI), mat(0x92400e), [0, -0.18, -0.26], [0, 0, 0], { edge: false });
      addMesh(bridge, new THREE.TorusGeometry(0.75, 0.06, 8, 20, Math.PI), mat(0x92400e), [0, -0.18, 0.26], [0, 0, 0], { edge: false });
      addMesh(bridge, new THREE.BoxGeometry(1.35, 0.07, 0.55), mat(0xd97706), [0, 0.25, 0], [0, 0, 0], { edgeOpacity: 0.35 });
      foldPivot.add(bridge);

      addFineTree(foldPivot, -2.05, 0.92, -1.25, 0.85, 0x0d9488, 0x2dd4bf);
      animHooks.push((t) => { dna.rotation.y = t * 0.92; });
    } else if (spec.id === 'comics') {
      // ── ISLAND 4: 皮倫特探究彩漫館 (Octagonal Shingle Conservatory + 6 Illustrated Comic Cards!) ──
      const base = buildSculptedIsland(0xfbbf24, 0xf59e0b, 0x92400e, 0xfef3c7, 3.7, 4.4);
      foldPivot.add(base);

      // Elegant Octagonal Storybook Gallery Pavilion
      addMesh(foldPivot, new THREE.CylinderGeometry(1.55, 1.65, 0.22, 8), mat(0xfef3c7, { tex: 'stone' }), [0, 1.07, 0]);
      addMesh(foldPivot, new THREE.CylinderGeometry(1.32, 1.38, 1.28, 8), mat(0xfffbeb, { tex: 'plain' }), [0, 1.82, 0], [0, Math.PI / 8, 0], { edgeAngle: 32 });
      // Hand-Inked Crimson Two-Tier Shingle Roof + Golden Finial Spire
      addMesh(foldPivot, new THREE.ConeGeometry(1.88, 0.95, 8), mat(0xe11d48, { tex: 'shingle', flat: true }), [0, 2.86, 0], [0, Math.PI / 8, 0], { edgeAngle: 26, edgeOpacity: 0.42 });
      addMesh(foldPivot, new THREE.ConeGeometry(1.05, 0.72, 8), mat(0xbe123c, { tex: 'shingle', flat: true }), [0, 3.48, 0], [0, Math.PI / 8, 0], { edgeAngle: 26, edgeOpacity: 0.38 });
      addMesh(foldPivot, new THREE.SphereGeometry(0.16, 12, 12), mat(0xfacc15, { metalness: 0.5, roughness: 0.25 }), [0, 3.92, 0], [0, 0, 0], { edge: false });

      // Glowing Arched Gallery Windows around octagon
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        addMesh(foldPivot, new THREE.BoxGeometry(0.46, 0.62, 0.08), mat(0x7c2d12), [Math.cos(a) * 1.32, 1.82, Math.sin(a) * 1.32], [0, -a + Math.PI / 2, 0]);
        addMesh(foldPivot, new THREE.BoxGeometry(0.36, 0.52, 0.1), mat(0xfef08a, { emissive: 0xf59e0b, emissiveIntensity: 0.55 }), [Math.cos(a) * 1.33, 1.82, Math.sin(a) * 1.33], [0, -a + Math.PI / 2, 0], { edge: false });
      }

      // 6 Orbiting Real Mini-Illustrated 4-Panel Comic Page Cards!
      const pagesRig = new THREE.Group();
      pagesRig.position.y = 2.68;
      foldPivot.add(pagesRig);
      const cardAccents = ['#e11d48', '#2563eb', '#16a34a', '#9333ea', '#ea580c', '#0d9488'];
      cardAccents.forEach((hex, pi) => {
        const a = (pi / 6) * Math.PI * 2;
        const pageTex = makeMiniComicPageTexture(hex);
        const pageMat = mat(0xffffff, { customMap: pageTex, roughness: 0.9 });
        addMesh(pagesRig, new THREE.BoxGeometry(0.62, 0.82, 0.045), pageMat, [Math.cos(a) * 2.25, (pi % 2) * 0.2 - 0.1, Math.sin(a) * 2.25], [0, -a + Math.PI / 2, 0.12], { edgeAngle: 35, edgeOpacity: 0.45 });
      });

      addLanternPost(foldPivot, -1.9, 0.96, 1.25);
      addLanternPost(foldPivot, 1.9, 0.96, 1.25);
      addFineTree(foldPivot, -2.15, 0.92, -1.0, 0.82, 0xd97706, 0xfbbf24);

      animHooks.push((t) => {
        pagesRig.rotation.y = -t * 0.58;
        pagesRig.position.y = 2.68 + Math.sin(t * 2.1) * 0.15;
      });
    } else if (spec.id === 'quiz') {
      // ── ISLAND 5: 素養搶答競技島 (Mini Colosseum + Fluttering Pennants + Dual-Gyro Lightning Trophy!) ──
      const base = buildSculptedIsland(0xa855f7, 0x7e22ce, 0x3b0764, 0xf5d0fe, 4.15, 5.6);
      foldPivot.add(base);

      // Stepped Arena Floor + Delicate Semi-Circle Colonnade Wall & Colorful Pennant Flags!
      addMesh(foldPivot, new THREE.CylinderGeometry(2.55, 2.75, 0.22, 32), mat(0xf3e8ff, { tex: 'stone' }), [0, 1.08, 0], [0, 0, 0], { edgeAngle: 40 });
      const flagColors = [0xfacc15, 0xf43f5e, 0x38bdf8, 0x4ade80, 0xfb923c];
      for (let i = 0; i < 10; i++) {
        const a = Math.PI * 0.88 + (i / 9) * Math.PI * 1.24;
        const rx = Math.cos(a) * 2.38, rz = Math.sin(a) * 2.38;
        addMesh(foldPivot, new THREE.CylinderGeometry(0.065, 0.08, 1.05, 8), mat(0xfefce8, { tex: 'stone' }), [rx, 1.68, rz], [0, 0, 0], { edge: false });
        // Fluttering tiny pennant flag on each pillar!
        addMesh(foldPivot, new THREE.ConeGeometry(0.16, 0.42, 3), mat(flagColors[i % 5]), [rx, 2.36, rz], [0, -a, Math.PI / 2], { edgeOpacity: 0.35 });
      }
      addMesh(foldPivot, new THREE.TorusGeometry(2.38, 0.08, 8, 32, Math.PI * 1.24), mat(0xfde68a, { tex: 'stone' }), [0, 2.2, 0], [Math.PI / 2, 0, Math.PI * 0.88], { edge: false });

      // Gleaming 3-Tier Marble & Gold Olympic Podium
      addMesh(foldPivot, new THREE.BoxGeometry(1.02, 1.05, 1.02), mat(0xe2e8f0, { tex: 'stone' }), [-1.1, 1.68, 0.15]);
      addMesh(foldPivot, new THREE.BoxGeometry(1.18, 1.68, 1.18), mat(0xfacc15, { tex: 'stone', emissive: 0xca8a04, emissiveIntensity: 0.2 }), [0, 2.0, 0.15]);
      addMesh(foldPivot, new THREE.BoxGeometry(1.02, 0.76, 1.02), mat(0xfb923c, { tex: 'stone' }), [1.1, 1.54, 0.15]);
      // Subtle top gold bevel trim on #1 block
      addMesh(foldPivot, new THREE.BoxGeometry(1.26, 0.09, 1.26), mat(0xfef08a), [0, 2.86, 0.15], [0, 0, 0], { edgeOpacity: 0.4 });

      // Sculpted Precision Golden Origami Lightning Crest + Dual Counter-Rotating Gyro Rings!
      const boltRig = new THREE.Group();
      boltRig.position.set(0, 3.92, 0.15);
      const boltShape = new THREE.Shape();
      boltShape.moveTo(0.18, 0.95);
      boltShape.lineTo(-0.42, 0.05);
      boltShape.lineTo(0.05, 0.05);
      boltShape.lineTo(-0.22, -0.95);
      boltShape.lineTo(0.45, -0.02);
      boltShape.lineTo(-0.02, -0.02);
      boltShape.closePath();
      const boltGeo = new THREE.ExtrudeGeometry(boltShape, { depth: 0.18, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
      boltGeo.center();
      addMesh(boltRig, boltGeo, mat(0xfde047, { emissive: 0xf59e0b, emissiveIntensity: 0.62, metalness: 0.42, roughness: 0.22 }), [0, 0, 0], [0, 0, 0], { edgeAngle: 25, edgeOpacity: 0.45 });
      foldPivot.add(boltRig);

      const neon1 = new THREE.Mesh(
        new THREE.TorusGeometry(1.75, 0.036, 10, 48),
        new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.82 })
      );
      neon1.position.set(0, 3.7, 0.15);
      foldPivot.add(neon1);
      const neon2 = new THREE.Mesh(
        new THREE.TorusGeometry(1.38, 0.028, 10, 48),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78 })
      );
      neon2.position.set(0, 3.7, 0.15);
      foldPivot.add(neon2);

      animHooks.push((t) => {
        boltRig.rotation.y = t * 1.25;
        boltRig.position.y = 3.92 + Math.sin(t * 2.8) * 0.2;
        neon1.rotation.x = Math.PI * 0.36 + Math.sin(t * 0.9) * 0.18;
        neon1.rotation.y = t * 0.7;
        neon2.rotation.x = -Math.PI * 0.32;
        neon2.rotation.y = -t * 1.05;
      });
    }

    const hit = new THREE.Mesh(
      new THREE.SphereGeometry(4.3, 14, 14),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.y = 1.9;
    hit.userData.islandId = spec.id;
    root.add(hit);
    hitMeshes.push(hit);

    scene.add(root);
    islandGroups.push(root);
  });

  // Fine Golden Sea-Route Dotted Line (crisp tiny beads + smooth dashed curve)
  const routePts = ISLAND_SPECS.map((s) => new THREE.Vector3(s.pos[0], 0.04, s.pos[2]));
  const loopCurve = new THREE.CatmullRomCurve3(routePts, true, 'catmullrom', 0.55);
  const beadGeo = new THREE.OctahedronGeometry(0.11, 0);
  const beadMat = new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.72 });
  for (let i = 0; i < 84; i++) {
    const pt = loopCurve.getPoint(i / 84);
    const b = new THREE.Mesh(beadGeo, beadMat);
    b.position.set(pt.x, -0.18, pt.z);
    scene.add(b);
  }

  // Rising Golden Firefly / Stardust Micro-Particles floating softly over the archipelago!
  const moteCount = 90;
  const moteGeo = new THREE.BufferGeometry();
  const motePos = new Float32Array(moteCount * 3);
  const moteSeeds = new Float32Array(moteCount);
  for (let i = 0; i < moteCount; i++) {
    const sp = ISLAND_SPECS[i % ISLAND_SPECS.length];
    const ang = Math.random() * Math.PI * 2;
    const rad = 1.2 + Math.random() * 3.8;
    motePos[i * 3] = sp.pos[0] + Math.cos(ang) * rad;
    motePos[i * 3 + 1] = 1.0 + Math.random() * 5.0;
    motePos[i * 3 + 2] = sp.pos[2] + Math.sin(ang) * rad;
    moteSeeds[i] = Math.random() * Math.PI * 2;
  }
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const moteMat = new THREE.PointsMaterial({ color: 0xfef08a, size: 0.22, transparent: true, opacity: 0.75 });
  const motes = new THREE.Points(moteGeo, moteMat);
  scene.add(motes);

  // Hand-Folded Twin-Sail Origami Paper Boat + Detailed Origami Otter Captain + V-Wake Foam!
  const boat = new THREE.Group();
  // Sleek folded origami boat hull + warm crimson trim band
  addMesh(boat, new THREE.ConeGeometry(0.62, 2.05, 4), mat(0xfffbeb, { flat: true }), [0, 0.16, 0], [Math.PI / 2, Math.PI / 4, 0], { edgeAngle: 26, edgeOpacity: 0.42 });
  addMesh(boat, new THREE.BoxGeometry(0.68, 0.12, 1.15), mat(0xd97706), [0, 0.26, 0], [0, 0, 0], { edgeOpacity: 0.35 });
  addMesh(boat, new THREE.CylinderGeometry(0.036, 0.045, 2.15, 8), mat(0x78350f), [0, 1.22, -0.05], [0, 0, 0], { edge: false });
  // Twin crisp triangular origami sails (main + jib)
  addMesh(boat, new THREE.ConeGeometry(0.68, 1.48, 3), mat(0xfef9c3, { flat: true }), [0.08, 1.38, -0.18], [0, 0, -0.14], { edgeAngle: 24, edgeOpacity: 0.4 });
  addMesh(boat, new THREE.ConeGeometry(0.42, 0.98, 3), mat(0xfde68a, { flat: true }), [-0.04, 1.12, 0.42], [0.18, 0, 0.12], { edgeAngle: 24, edgeOpacity: 0.38 });
  // Masthead fluttering crimson pennant
  addMesh(boat, new THREE.ConeGeometry(0.11, 0.36, 3), mat(0xe11d48), [0, 2.26, -0.22], [-Math.PI / 2, 0, 0], { edge: false });
  // Bow glowing mini-lantern
  addMesh(boat, new THREE.SphereGeometry(0.075, 8, 8), mat(0xfef08a, { emissive: 0xf59e0b, emissiveIntensity: 0.9 }), [0, 0.46, 0.95], [0, 0, 0], { edge: false });
  // Origami Otter Captain (ears, face, teal vest, explorer bow-tie!)
  addMesh(boat, new THREE.CylinderGeometry(0.16, 0.2, 0.34, 6), mat(0x0d9488, { flat: true }), [0, 0.52, 0.24], [0, 0, 0], { edgeAngle: 30 });
  addMesh(boat, new THREE.DodecahedronGeometry(0.22, 0), mat(0xb45309, { flat: true }), [0, 0.82, 0.24], [0, 0, 0], { edgeAngle: 32, edgeOpacity: 0.32 });
  addMesh(boat, new THREE.ConeGeometry(0.065, 0.12, 4), mat(0x92400e), [-0.15, 1.0, 0.22], [0, 0, 0.25], { edge: false });
  addMesh(boat, new THREE.ConeGeometry(0.065, 0.12, 4), mat(0x92400e), [0.15, 1.0, 0.22], [0, 0, -0.25], { edge: false });
  addMesh(boat, new THREE.OctahedronGeometry(0.095, 0), mat(0xfef3c7), [0, 0.79, 0.42], [0, 0, 0], { edge: false });
  // Subtle V-wake ripples behind stern
  const wake = new THREE.Mesh(
    new THREE.RingGeometry(0.35, 0.85, 3, 1, Math.PI * 0.75, Math.PI * 0.5),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.38, side: THREE.DoubleSide })
  );
  wake.rotation.x = -Math.PI / 2;
  wake.position.set(0, -0.05, -0.85);
  boat.add(wake);
  scene.add(boat);

  // Soft Sculpted Layered Paper Clouds
  const clouds = [];
  for (let i = 0; i < 8; i++) {
    const cg = new THREE.Group();
    const cm = mat(0xfffdf8, { roughness: 0.96, flat: true });
    for (let k = 0; k < 4; k++) {
      const r = k === 1 ? 1.45 : (k === 2 ? 1.15 : 0.88);
      addMesh(cg, new THREE.IcosahedronGeometry(r, 1), cm, [(k - 1.5) * 0.92, k === 1 ? 0.32 : 0.05, (k % 2) * 0.22], [0, k, 0], { cast: false, edgeAngle: 44, edgeOpacity: 0.16 });
    }
    const ang = (i / 8) * Math.PI * 2;
    const rad = 19 + (i % 3) * 7.5;
    cg.position.set(Math.cos(ang) * rad, 12.2 + (i % 3) * 2.2, Math.sin(ang) * rad);
    cg.userData = { ang, rad, spd: 0.025 + (i % 3) * 0.01, baseY: cg.position.y };
    scene.add(cg);
    clouds.push(cg);
  }

  // Graceful Multi-Part Origami Paper Cranes
  const birds = [];
  const wingGeo = new THREE.ConeGeometry(0.24, 0.78, 3);
  wingGeo.rotateZ(Math.PI / 2);
  const birdMat = mat(0xfffdf7, { roughness: 0.95, flat: true });
  for (let i = 0; i < 6; i++) {
    const bg = new THREE.Group();
    addMesh(bg, new THREE.ConeGeometry(0.11, 0.75, 4), birdMat, [0, 0, 0], [Math.PI / 2, 0, 0], { cast: false, edgeAngle: 35, edgeOpacity: 0.25 });
    const lw = addMesh(bg, wingGeo, birdMat, [-0.34, 0.02, 0], [0, 0, 0], { cast: false, edgeAngle: 32, edgeOpacity: 0.28 });
    const rw = addMesh(bg, wingGeo, birdMat, [0.34, 0.02, 0], [0, Math.PI, 0], { cast: false, edgeAngle: 32, edgeOpacity: 0.28 });
    bg.userData = { lw, rw, ang: i * 1.05, rad: 10.5 + (i % 3) * 4.5, y: 7.5 + (i % 3) * 1.4, spd: 0.24 + (i % 2) * 0.08 };
    scene.add(bg);
    birds.push(bg);
  }

  // 2D Projected Floating HTML Labels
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
        if (curTheme === 'paper') playPaperFlap(0, 1.15);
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

  // Pop-Up Book Spring Unfolding Animation
  let foldAnimStart = -1;
  function replayPaperFold() {
    foldAnimStart = performance.now();
    islandGroups.forEach((_, idx) => playPaperFlap(idx * 0.11, 0.92 + idx * 0.08));
  }

  let selectedId = null;
  let flyFromPos = null, flyToPos = null, flyFromTgt = null, flyToTgt = null, flyStart = 0, flyDur = 880;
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
    const p = new THREE.Vector3(spec.pos[0], 1.7, spec.pos[2]);
    const dir = p.clone().setY(0).normalize();
    if (dir.lengthSq() < 0.01) dir.set(0, 0, 1);
    const camGoal = p.clone().add(dir.multiplyScalar(9.0)).add(new THREE.Vector3(0, 5.2, 0));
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

  const TEX_MAP = { plain: texPlain, meadow: texMeadow, shingle: texShingle, stone: texStone };

  let curTheme = 'paper';
  function setAtmosphere(mode, triggerFold = true) {
    curTheme = mode;
    const isPaper = mode === 'paper';

    // Adjust hairline ink edge subtlety per atmosphere
    fineEdgeLines.forEach((e) => {
      if (isPaper) {
        e.material.color.setHex(0x5c3d2e);
        e.material.opacity = e.userData.paperOp;
      } else if (mode === 'night') {
        e.material.color.setHex(0x93c5fd);
        e.material.opacity = e.userData.normalOp * 1.15;
      } else {
        e.material.color.setHex(0x334155);
        e.material.opacity = e.userData.normalOp;
      }
      e.material.needsUpdate = true;
    });

    // Update Cardstock Surface Maps & Dead-Matte Finish
    cardstockMats.forEach((m) => {
      if (m.userData.customMap) {
        m.map = m.userData.customMap;
      } else {
        m.map = isPaper ? (TEX_MAP[m.userData.texKind] || texPlain) : (m.userData.texKind === 'shingle' || m.userData.texKind === 'stone' ? TEX_MAP[m.userData.texKind] : null);
      }
      if (isPaper) {
        m.roughness = 0.94;
        m.metalness = 0.0;
        m.emissiveIntensity = Math.min(0.22, m.userData.baseEmissive);
      } else {
        m.roughness = m.userData.baseRough;
        m.metalness = m.userData.baseMetal;
        m.emissiveIntensity = m.userData.baseEmissive;
      }
      m.needsUpdate = true;
    });

    if (mode === 'night') {
      scene.background.setHex(0x051026);
      scene.fog.color.setHex(0x081a38);
      oceanMat.map = null;
      oceanMat.color.setHex(0x0c3459);
      oceanMat.roughness = 0.18;
      oceanMat.metalness = 0.24;
      oceanMat.needsUpdate = true;
      hemiLight.color.setHex(0x60a5fa);
      hemiLight.groundColor.setHex(0x051026);
      hemiLight.intensity = 0.72;
      sunLight.color.setHex(0xc7d2fe);
      sunLight.intensity = 1.2;
      skyOrb.material.color.setHex(0xe0f2fe);
      starMat.opacity = 0.96;
      beadMat.color.setHex(0xfde68a);
      moteMat.opacity = 0.95;
    } else if (mode === 'paper') {
      scene.background.setHex(0xf6ead0);
      scene.fog.color.setHex(0xf3e5c5);
      oceanMat.map = nauticalSeaTex;
      oceanMat.color.setHex(0xffffff);
      oceanMat.roughness = 0.95;
      oceanMat.metalness = 0.0;
      oceanMat.needsUpdate = true;
      hemiLight.color.setHex(0xfffdf7);
      hemiLight.groundColor.setHex(0xd6b98c);
      hemiLight.intensity = 1.32;
      sunLight.color.setHex(0xfff2d8);
      sunLight.intensity = 1.62;
      skyOrb.material.color.setHex(0xea580c);
      starMat.opacity = 0.0;
      beadMat.color.setHex(0x9a3412);
      moteMat.opacity = 0.52;
      if (triggerFold) replayPaperFold();
    } else {
      scene.background.setHex(0x0b486b);
      scene.fog.color.setHex(0x136a8a);
      oceanMat.map = null;
      oceanMat.color.setHex(0x0e7490);
      oceanMat.roughness = 0.24;
      oceanMat.metalness = 0.16;
      oceanMat.needsUpdate = true;
      hemiLight.color.setHex(0xe0f2fe);
      hemiLight.groundColor.setHex(0x0c4a6e);
      hemiLight.intensity = 1.15;
      sunLight.color.setHex(0xfff8eb);
      sunLight.intensity = 1.95;
      skyOrb.material.color.setHex(0xfef08a);
      starMat.opacity = 0.12;
      beadMat.color.setHex(0xfde68a);
      moteMat.opacity = 0.65;
    }
  }

  // Pointer Raycasting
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
    flyToPos = null;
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
        if (curTheme === 'paper') playPaperFlap(0, 1.12);
        if (selectedId === hitId) {
          const sp = ISLAND_SPECS.find((s) => s.id === hitId);
          if (sp) window.location.href = sp.href;
        } else {
          focusIsland(hitId);
        }
      }
    }
  });

  window.addEventListener('resize', () => {
    const nw = Math.max(320, container.clientWidth);
    const nh = Math.max(360, container.clientHeight);
    camera.aspect = nw / nh;
    camera.updateProjectionMatrix();
    renderer.setSize(nw, nh);
  });

  const projVec = new THREE.Vector3();
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // 1. Silky Ocean Wave Surface
    const waveAmp = curTheme === 'paper' ? 0.065 : 0.24;
    const posAttr = oceanGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const wave = Math.sin(x * 0.15 + t * 1.35) * waveAmp + Math.cos(z * 0.17 + t * 1.1) * (waveAmp * 0.85);
      posAttr.setY(i, oceanBaseY[i] + wave);
    }
    posAttr.needsUpdate = true;

    // 2. Gentle Island Float + Pop-Up Spring Unfold + Double Shoreline Ripples
    const nowMs = performance.now();
    islandGroups.forEach((grp, idx) => {
      const id = grp.userData.spec.id;
      const isHi = (id === hoveredId || id === selectedId);
      const bobAmp = curTheme === 'paper' ? 0.09 : 0.2;
      const bob = Math.sin(t * 1.45 + grp.userData.phase) * bobAmp;
      const lift = isHi ? 0.42 : 0;
      grp.position.y += ((grp.userData.baseY + bob + lift) - grp.position.y) * 0.11;
      const targetScale = isHi ? 1.05 : 1.0;
      grp.scale.x += (targetScale - grp.scale.x) * 0.11;
      grp.scale.y = grp.scale.x;
      grp.scale.z = grp.scale.x;

      const fp = grp.userData.foldPivot;
      if (foldAnimStart > 0 && fp) {
        const dt = (nowMs - foldAnimStart - idx * 110) / 1000;
        if (dt <= 0) {
          fp.rotation.x = -Math.PI * 0.48;
        } else if (dt < 1.15) {
          const damp = Math.exp(-5.4 * dt) * Math.cos(12.2 * dt);
          fp.rotation.x = -Math.PI * 0.48 * damp;
        } else {
          fp.rotation.x = 0;
          if (idx === islandGroups.length - 1) foldAnimStart = -1;
        }
      }

      const ripples = fp?.children[0]?.userData?.ripples;
      if (ripples) {
        ripples.forEach((rg, ri) => {
          const s = 1 + Math.sin(t * 1.9 + grp.userData.phase + ri * 1.6) * 0.055;
          rg.scale.set(s, s, 1);
        });
      }
    });

    // 3. Landmark Micro-Animations
    animHooks.forEach((fn) => fn(t));

    // 4. Gently Rising Golden Firefly / Stardust Motes
    const mAttr = moteGeo.attributes.position;
    for (let i = 0; i < moteCount; i++) {
      let y = mAttr.getY(i) + 0.012;
      if (y > 6.6) y = 1.0;
      mAttr.setY(i, y);
      mAttr.setX(i, mAttr.getX(i) + Math.sin(t * 1.2 + moteSeeds[i]) * 0.004);
    }
    mAttr.needsUpdate = true;

    // 5. Origami Sailboat Cruising + Wake Pulse
    if (boatTargetT !== null) {
      let diff = boatTargetT - boatT;
      if (diff > 0.5) diff -= 1;
      if (diff < -0.5) diff += 1;
      boatT = (boatT + diff * 0.032 + 1) % 1;
    } else {
      boatT = (boatT + 0.0005) % 1;
    }
    const bPos = loopCurve.getPoint(boatT);
    const bNext = loopCurve.getPoint((boatT + 0.01) % 1);
    boat.position.set(bPos.x, -0.18 + Math.sin(t * 3.0) * 0.08, bPos.z);
    boat.lookAt(bNext.x, boat.position.y, bNext.z);
    boat.rotation.z = Math.sin(t * 2.5) * 0.065;
    wake.scale.setScalar(0.92 + Math.sin(t * 5.2) * 0.14);

    // 6. Clouds & Graceful Origami Paper Cranes
    clouds.forEach((c) => {
      c.userData.ang += c.userData.spd * 0.011;
      c.position.x = Math.cos(c.userData.ang) * c.userData.rad;
      c.position.z = Math.sin(c.userData.ang) * c.userData.rad;
      c.position.y = c.userData.baseY + Math.sin(t * 0.75 + c.userData.ang) * 0.3;
    });
    birds.forEach((b) => {
      b.userData.ang += b.userData.spd * 0.013;
      const nx = Math.cos(b.userData.ang) * b.userData.rad;
      const nz = Math.sin(b.userData.ang) * b.userData.rad;
      b.position.set(nx, b.userData.y + Math.sin(t * 1.9 + b.userData.ang) * 0.32, nz);
      b.rotation.y = -b.userData.ang;
      const flap = Math.sin(t * 7.8 + b.userData.ang * 3) * 0.52;
      b.userData.lw.rotation.z = flap;
      b.userData.rw.rotation.z = -flap;
    });

    // 7. Smooth Fly-To Camera
    if (flyToPos && flyToTgt) {
      const k = Math.min(1, (performance.now() - flyStart) / flyDur);
      const ease = 1 - Math.pow(1 - k, 3);
      camera.position.lerpVectors(flyFromPos, flyToPos, ease);
      controls.target.lerpVectors(flyFromTgt, flyToTgt, ease);
      if (k >= 1) { flyToPos = null; flyToTgt = null; }
    }

    controls.update();
    renderer.render(scene, camera);

    // 8. Sync 2D Projected Floating Labels
    if (labelsLayer) {
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      islandGroups.forEach((grp) => {
        const el = labelEls[grp.userData.spec.id];
        if (!el) return;
        projVec.set(grp.position.x, grp.position.y + 4.55, grp.position.z);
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
    replayPaperFold,
    playPaperFlap,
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
