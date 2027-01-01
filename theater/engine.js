// 皮倫特星球互動探究試片室 v2.1｜全 7 段電影級 2D 骨架、運鏡與場景渲染引擎 (theater/engine.js)
// 1920x1080 虛擬攝影機 ＋ Hybrid Sprite-Rig（動態雙眼/眨眼/4種微表情 ＋ 2關節 IK 手臂 ＋ 嚼豆臉頰）
// ＋ 全 9 大精雕場景（皮倫特星、星際航道、地球野生草地、海邊、雪地、雨天、飛船廚房、葉子屋豌豆田、35mm 膠卷長廊、深夜古書藤蔓＆破曉）

(function () {
  const W = 1920, H = 1080, GY = 892, TX = 960;
  const RIG = window.PIERENT_RIG_METRICS || {};

  // Load Hybrid Rig PNGs
  const IMGS = {};
  ['maple', 'lian', 'guo', 'man'].forEach((k) => {
    const im = new Image();
    im.src = `./sprites/rig/${k}_body.png`;
    IMGS[k] = im;
  });
  const MONOCLE_IMG = new Image();
  MONOCLE_IMG.src = './sprites/rig/maple_monocle.png';

  // Character default colors & bubble tints
  const CHAR_UI = {
    maple: { name: '楓公爵', color: '#c96009' },
    guo:   { name: '果果',   color: '#557a1c' },
    man:   { name: '蔓蔓',   color: '#675c8c' },
    lian:  { name: '蓮',     color: '#c85a7c' }
  };

  // Easing functions
  const EASE = {
    lin: (t) => t,
    ease: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    out: (t) => 1 - Math.pow(1 - t, 3),
    in: (t) => t * t * t,
    back: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
  };

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a = 0, b = 1) { return Math.max(a, Math.min(b, v)); }

  function makeActor(x, scale = 0.78) {
    return {
      x, y: 0, hop: 0, vis: 1, scale,
      ex: 'n',         // 'n' | 'h' | 'q' | 's'
      gx: 0, gy: 0,    // pupil gaze offset (-1..1)
      head: 0,         // subtle tilt (radians)
      hy: 0,           // head chew bounce
      run: 0,          // walking bounce 0/1
      la: 0.14, lb: 0.10, // left arm (screen-left) [upper angle from down, forearm relative]
      ra: 0.14, rb: 0.10, // right arm (screen-right)
      showLA: 1, showRA: 1,
      blinkAt: performance.now() + 2000 + Math.random() * 2500,
      blinkDur: 130
    };
  }

  // Master Stage State
  const S = {
    scene: 'pit', // 'pit' | 'space' | 'earth_wild' | 'travel_beach' | 'travel_snow' | 'travel_rain' | 'travel_kitchen' | 'earth_farm' | 'film_reel' | 'night_book_vine'
    cam: { x: TX, y: 540, w: 1920 },
    fade: 0,
    flash: 0,
    speaking: null,
    // Segment 1 props
    bookOpen: 0,
    gemsAlpha: 0,
    gemNames: [0, 0, 0, 0],
    earthAlpha: 0,
    // Spaceship & Space Flight
    shipY: 0,
    shipFire: 0,
    shipDoor: 0,
    spaceTrip: 0, // 0: Pierent -> Earth, 1: Earth -> Pierent
    spaceFly: 0,
    spaceLoad: 0,
    // Segment 2 props (Earth Wild Pea Meadow)
    tod: 0.34,
    wildAlpha: 1,
    podPicked: 0,  // wild pod plucked from vine
    podOpen: 0,    // 0..1 shimmering open pea pod in Manman's hand
    peaTaken: 0,   // 0/1 first pea removed from pod
    guoPea: 0,     // 0..1 green pea held in Guoguo's right fingers
    chewOn: 0,     // 0..1 cheek bulge visibility
    chewPh: 0,     // chewing cycle phase
    sparkle: 0,    // 0..1 golden sparkle stars around Guoguo
    sackAlpha: 0,  // burlap pea sack visibility
    sackN: 6,
    cameraOnLian: 0,
    suitcaseOnLian: 0,
    // Segment 3 props (Travel & Kitchen & Luggage)
    luggagePile: 0,     // 0..1 growing luggage mountain on Pierent Planet
    cucumberSalt: 0,    // 0..1 osmosis cucumber water pooling in kitchen bowl
    umbrellaOn: 0,      // 0..1 umbrellas during rain
    // Segment 4 & 6 props (Leaf House Farm & Sunset)
    houseAlpha: 1,      // 0..1 transplanted Leaf House
    houseDropY: 0,      // landing drop offset
    farmGrow: 0,        // 0..1 pea rows sprouting -> climbing -> flowering -> fruiting
    watering: 0,        // 0..1 watering shower particles
    butterflyAlpha: 0,  // 0..1 butterfly fluttering across blossoms
    butterflyT: 0,
    seedHandAlpha: 0,   // 0..1 dried pea seeds in Guoguo's palm (Ep 6)
    photoFanAlpha: 0,   // 0..1 fan of Polaroid photos in Lian's hand (Ep 6)
    // Segment 5 props (35mm Film Reel)
    reelPos: 0,         // 0..1 scrolling position across 12 biology frames
    reelFocus: -1,      // highlighted frame index
    // Segment 7 props (Midnight Book + Vine + 4 Gem Blooms + Dawn)
    vineProg: 0,        // 0..1 pea vine climbing onto open ancient book
    gemBloom: [0, 0, 0, 0], // 0..1 each of the 4 gem outlines blooming with light
    dawn: 0,            // 0..1 starry night -> golden rose sunrise
    endCaptionAlpha: 0, // 0..1 poetic closing caption
    // Season 1 (Grade 7 Sem 1 Biology Ch1-Ch6) live animation parameters
    s1Mode: 0,          // sub-stage switcher (0, 1, 2)
    s1Prog: 0,          // 0..1 primary animated science progress
    s1Prog2: 0,         // 0..1 secondary animated science progress
    s1Val: 0,           // numeric gauge / temperature / angle / glucose
    s1Highlight: 0,     // 0..1 spotlight cue
    // Polaroid filmstrip
    stripAlpha: 0,
    photoFly: 1,
    photos: [],
    actors: {
      guo:   makeActor(330, 0.78),
      man:   makeActor(545, 0.76),
      lian:  makeActor(1375, 0.78),
      maple: makeActor(1590, 0.80)
    }
  };

  // Maple keeps arms tucked inside cape unless explicitly raised
  function resetActorsFor(preset) {
    S.actors.guo   = makeActor(330, 0.78);
    S.actors.man   = makeActor(545, 0.76);
    S.actors.lian  = makeActor(1375, 0.78);
    S.actors.maple = makeActor(1590, 0.80);
    S.actors.maple.showLA = 0; S.actors.maple.showRA = 0;
    if (preset === 'earth_hidden') {
      S.actors.guo.x = 1480; S.actors.guo.vis = 0;
      S.actors.man.x = 1420; S.actors.man.vis = 0;
      S.actors.lian.x = 1540; S.actors.lian.vis = 0;
      S.actors.maple.x = 1600; S.actors.maple.vis = 0;
    } else if (preset === 'farm') {
      S.actors.guo.x = 640; S.actors.man.x = 850;
      S.actors.lian.x = 1120; S.actors.maple.x = 1360;
    } else if (preset === 'kitchen') {
      S.actors.guo.x = 760; S.actors.man.x = 520;
      S.actors.lian.x = 1160; S.actors.maple.x = 1400;
    } else if (preset === 'reel') {
      S.actors.guo.x = 540; S.actors.man.x = 790;
      S.actors.lian.x = 1070; S.actors.maple.x = 1330;
      ['guo', 'man', 'lian', 'maple'].forEach((k) => { S.actors[k].scale = 0.66; S.actors[k].y = 85; });
    } else if (preset === 'hidden_all') {
      ['guo', 'man', 'lian', 'maple'].forEach((k) => { S.actors[k].vis = 0; });
    }
  }

  function resetAll(keepPhotos = false) {
    tweens.length = 0;
    S.scene = 'pit';
    S.cam = { x: TX, y: 540, w: 1920 };
    S.fade = 0; S.flash = 0; S.speaking = null;
    S.bookOpen = 0; S.gemsAlpha = 0; S.gemNames = [0, 0, 0, 0]; S.earthAlpha = 0;
    S.shipY = 0; S.shipFire = 0; S.shipDoor = 0;
    S.spaceTrip = 0; S.spaceFly = 0; S.spaceLoad = 0;
    S.tod = 0.34; S.wildAlpha = 1; S.podPicked = 0; S.podOpen = 0;
    S.peaTaken = 0; S.guoPea = 0; S.chewOn = 0; S.chewPh = 0; S.sparkle = 0;
    S.sackAlpha = 0; S.sackN = 6; S.cameraOnLian = 0; S.suitcaseOnLian = 0;
    S.luggagePile = 0; S.cucumberSalt = 0; S.umbrellaOn = 0;
    S.houseAlpha = 1; S.houseDropY = 0; S.farmGrow = 0; S.watering = 0;
    S.butterflyAlpha = 0; S.butterflyT = 0; S.seedHandAlpha = 0; S.photoFanAlpha = 0;
    S.reelPos = 0; S.reelFocus = -1;
    S.vineProg = 0; S.gemBloom = [0, 0, 0, 0]; S.dawn = 0; S.endCaptionAlpha = 0;
    S.s1Mode = 0; S.s1Prog = 0; S.s1Prog2 = 0; S.s1Val = 0; S.s1Highlight = 0;
    S.stripAlpha = 0; S.photoFly = 1;
    if (!keepPhotos) S.photos = [];
    resetActorsFor('pit');
  }

  // ── Tween Engine ──
  const tweens = [];
  function tween(obj, target, ms, easeName = 'ease') {
    const fn = typeof easeName === 'function' ? easeName : (EASE[easeName] || EASE.ease);
    const start = {};
    for (const k in target) start[k] = obj[k];
    return new Promise((resolve) => {
      tweens.push({ obj, start, target, ms: Math.max(16, ms), t0: performance.now(), fn, resolve });
    });
  }
  function clearTweens() { tweens.length = 0; }

  function camTo(x, y, w, ms = 900, easeName = 'ease') {
    return tween(S.cam, { x, y, w }, ms, easeName);
  }
  function mood(who, ex) { if (S.actors[who]) S.actors[who].ex = ex; }
  function gaze(who, gx, gy, ms = 260) {
    if (!S.actors[who]) return Promise.resolve();
    return tween(S.actors[who], { gx, gy }, ms, 'out');
  }
  function lookAtAll(worldX, worldY) {
    ['guo', 'man', 'lian', 'maple'].forEach((k) => {
      const a = S.actors[k];
      if (!a || a.vis < 0.05) return;
      const dx = clamp((worldX - a.x) / 360, -1, 1);
      const dy = clamp((worldY - (GY - 310)) / 260, -1, 1);
      gaze(k, dx, dy, 320);
    });
  }
  async function hop(who, height = 44) {
    const a = S.actors[who];
    if (!a) return;
    await tween(a, { hop: height }, 180, 'out');
    await tween(a, { hop: 0 }, 200, 'in');
  }
  async function walkTo(who, tx, ms = 900) {
    const a = S.actors[who];
    if (!a) return;
    a.run = 1;
    const steps = Math.max(2, Math.round(ms / 220));
    for (let i = 0; i < steps; i++) {
      setTimeout(() => { if (a.run && window.PIERENT_AUDIO) window.PIERENT_AUDIO.SFX.pad(); }, i * 210);
    }
    await tween(a, { x: tx }, ms, 'ease');
    a.run = 0;
  }

  // ── 2-Joint Arm Kinematics (Shoulder -> Elbow -> Wrist/Palm) ──
  function getShoulderWorld(who, side) {
    const a = S.actors[who], m = RIG[who];
    if (!a || !m) return [a ? a.x : 0, GY - 200];
    const sh = side === 0 ? m.shL : m.shR;
    const sx = a.x + (sh[0] - m.w / 2) * a.scale;
    const sy = GY + a.y - a.hop - (m.h - sh[1]) * a.scale;
    return [sx, sy];
  }

  function getArmPointsWorld(who, side) {
    const a = S.actors[who], m = RIG[who];
    const [sx, sy] = getShoulderWorld(who, side);
    const L1 = m.armLen[0] * a.scale, L2 = m.armLen[1] * a.scale;
    const dir = side === 0 ? -1 : 1; // left arm angles outward left (-), right arm (+)
    const uAng = side === 0 ? a.la : a.ra;
    const fAng = side === 0 ? a.lb : a.rb;
    const a1 = uAng * dir;
    const a2 = (uAng + fAng) * dir;
    const ex = sx + Math.sin(a1) * L1;
    const ey = sy + Math.cos(a1) * L1;
    const wx = ex + Math.sin(a2) * L2;
    const wy = ey + Math.cos(a2) * L2;
    return [[sx, sy], [ex, ey], [wx, wy]];
  }

  // Solve 2-bone IK so wrist reaches (tx, ty) in world coords!
  function solveArmAngles(who, side, tx, ty) {
    const a = S.actors[who], m = RIG[who];
    const [sx, sy] = getShoulderWorld(who, side);
    const L1 = m.armLen[0] * a.scale, L2 = m.armLen[1] * a.scale;
    const dir = side === 0 ? -1 : 1;
    const dx = (tx - sx) * dir;
    const dy = ty - sy;
    const dist = clamp(Math.hypot(dx, dy), Math.abs(L1 - L2) + 4, L1 + L2 - 2);
    const baseAng = Math.atan2(dx, dy);
    const cosA = clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1);
    const cosB = clamp((L1 * L1 + L2 * L2 - dist * dist) / (2 * L1 * L2), -1, 1);
    // Elbow bends outward (+cosA)
    const uAng = baseAng + Math.acos(cosA);
    const fAng = -(Math.PI - Math.acos(cosB));
    return [uAng, fAng];
  }

  function aimArm(who, side, tx, ty, ms = 420) {
    const a = S.actors[who];
    if (!a) return Promise.resolve();
    if (who === 'maple') { if (side === 0) a.showLA = 1; else a.showRA = 1; }
    const [ua, fa] = solveArmAngles(who, side, tx, ty);
    return tween(a, side === 0 ? { la: ua, lb: fa } : { ra: ua, rb: fa }, ms, 'ease');
  }

  function restArm(who, side, ms = 360) {
    const a = S.actors[who];
    if (!a) return Promise.resolve();
    const target = side === 0 ? { la: 0.14, lb: 0.10 } : { ra: 0.14, rb: 0.10 };
    return tween(a, target, ms, 'ease').then(() => {
      if (who === 'maple') { if (side === 0) a.showLA = 0; else a.showRA = 0; }
    });
  }

  // ── Canvas Primitives ──
  let cv = null, g = null;
  function glow(x, y, r, col, alpha = 0.6) {
    const gr = g.createRadialGradient(x, y, 2, x, y, r);
    gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.save(); g.globalAlpha *= alpha; g.fillStyle = gr;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  function el(x, y, rx, ry, col, rot = 0) {
    g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fill();
  }
  function tube(p1, p2, w1, w2, col) {
    g.strokeStyle = col; g.lineWidth = (w1 + w2) / 2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.stroke();
  }
  function poly(pts, col) {
    g.fillStyle = col; g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.closePath(); g.fill();
  }

  // ── Draw Articulated Hybrid Sprite-Rig Character ──
  function drawArmLayer(who, side, isForeground) {
    const a = S.actors[who], m = RIG[who];
    if (!a || !m) return;
    if (side === 0 && !a.showLA) return;
    if (side === 1 && !a.showRA) return;
    // Draw Guoguo's right arm in foreground when reaching/holding pea so it doesn't clip behind body!
    const wantFg = (who === 'guo' && side === 1 && (S.guoPea > 0.01 || S.peaTaken > 0)) ||
                   (who === 'man' && side === 0 && S.podOpen > 0.05);
    if (wantFg !== isForeground) return;

    const [s, e, w] = getArmPointsWorld(who, side);
    const w1 = m.armW[0] * a.scale, w2 = m.armW[1] * a.scale;
    g.save();
    tube(s, e, w1, w2, m.skin);
    tube(e, w, w2, w2 * 0.9, m.skin);
    // Soft palm + delicate fingers
    el(w[0], w[1], w2 * 0.68, w2 * 0.68, m.skin);
    const ang = Math.atan2(w[1] - e[1], w[0] - e[0]);
    const fx = w[0] + Math.cos(ang) * (w2 * 0.72), fy = w[1] + Math.sin(ang) * (w2 * 0.72);
    el(fx, fy, w2 * 0.45, w2 * 0.35, m.skin, ang);

    // If Guoguo is pinching the green pea in his right fingers!
    if (who === 'guo' && side === 1 && S.guoPea > 0.02) {
      const pr = 11.5 * S.guoPea;
      const px = w[0] + Math.cos(ang) * (w2 * 1.1), py = w[1] + Math.sin(ang) * (w2 * 1.1);
      el(px, py, pr, pr, '#8cc44f');
      el(px - pr * 0.3, py - pr * 0.32, pr * 0.34, pr * 0.24, '#e6f8c2', -0.4);
      // Pinching fingertips over pea
      el(px - Math.sin(ang) * pr * 0.78, py + Math.cos(ang) * pr * 0.78, 3.8, 3.8, m.skin);
      el(px + Math.sin(ang) * pr * 0.78, py - Math.cos(ang) * pr * 0.78, 3.8, 3.8, m.skin);
    }
    g.restore();
  }

  function drawDynamicEyes(who, ox, oy, a, m, now) {
    // Check automatic blink
    let blink = false;
    if (now > a.blinkAt) {
      if (now < a.blinkAt + a.blinkDur) blink = true;
      else a.blinkAt = now + 2800 + Math.random() * 2800;
    }

    const s = a.scale;
    const gxOff = a.gx * 5.2 * s;
    const gyOff = a.gy * 3.8 * s;
    const col = m.eye;

    [m.eyeL, m.eyeR].forEach((pt, idx) => {
      const ex = ox + pt[0] * s;
      const ey = oy + pt[1] * s;
      const r = m.eyeR_rad * s;

      g.save();
      g.strokeStyle = col; g.fillStyle = col; g.lineCap = 'round';

      if (blink) {
        g.lineWidth = 4.2 * s;
        g.beginPath(); g.moveTo(ex - r * 0.95, ey + 1); g.quadraticCurveTo(ex, ey + r * 0.25, ex + r * 0.95, ey + 1); g.stroke();
      } else if (a.ex === 'h') {
        // Signature happy Pierent crescent smile eyes ◠ ◠ + rosy cheeks!
        g.lineWidth = 5.4 * s;
        g.beginPath();
        g.arc(ex, ey + r * 0.35, r * 0.92, Math.PI * 1.12, Math.PI * 1.88);
        g.stroke();
        // Rosy blush
        g.fillStyle = 'rgba(243, 152, 138, 0.42)';
        g.beginPath(); g.ellipse(ex + (idx === 0 ? -r * 0.7 : r * 0.7), oy + m.cheekY * s, r * 0.85, r * 0.46, 0, 0, Math.PI * 2); g.fill();
      } else if (a.ex === 'q') {
        // Curious wide-ish pupil + gentle asymmetrical brow
        el(ex + gxOff, ey + gyOff, r * 0.72, r * 0.76, col);
        el(ex + gxOff - r * 0.25, ey + gyOff - r * 0.28, r * 0.26, r * 0.26, 'rgba(255,255,255,0.88)');
        g.lineWidth = 3.6 * s;
        const lift = idx === 1 ? -4.5 * s : 1.5 * s;
        g.beginPath();
        g.moveTo(ex - r * 0.85, ey - r * 1.25 + lift);
        g.quadraticCurveTo(ex, ey - r * 1.55 + lift, ex + r * 0.85, ey - r * 1.18 + lift);
        g.stroke();
      } else if (a.ex === 's') {
        // Surprised bright wide eyes!
        el(ex + gxOff * 0.6, ey + gyOff * 0.6, r * 0.9, r * 0.98, col);
        el(ex + gxOff * 0.6 - r * 0.28, ey + gyOff * 0.6 - r * 0.32, r * 0.34, r * 0.34, '#fff');
      } else {
        // Neutral expressive gazing eyes (softly rounded, matching Pierent gentle art style)
        el(ex + gxOff, ey + gyOff, r * 0.76, r * 0.82, col);
        el(ex + gxOff - r * 0.24, ey + gyOff - r * 0.28, r * 0.28, r * 0.28, 'rgba(255,255,255,0.85)');
      }
      g.restore();
    });
  }

  function drawChewingCheek(who, ox, oy, a, m) {
    if (who !== 'guo' || S.chewOn < 0.02) return;
    const s = a.scale;
    const cx = ox + (m.w * 0.5) * s;
    const cy = oy + (m.cheekY + 6) * s;
    const f = clamp(Math.sin(S.chewPh * Math.PI * 2) * 1.65, -1, 1);
    const k = Math.abs(f);
    const rx = cx + f * 30 * s;
    const ry = cy + (1 - f * f) * 6 * s;
    const rad = (9 + 8 * k) * s * S.chewOn;
    g.save();
    g.globalAlpha *= S.chewOn;
    el(rx, ry, rad * 1.06, rad, m.skin);
    el(rx - f * rad * 0.14, ry + rad * 0.06, rad * 0.76, rad * 0.7, '#fbd4ad');
    el(rx - f * rad * 0.22, ry - rad * 0.12, rad * 0.56, rad * 0.46, '#fee2c6');
    g.restore();
  }

  function drawSparkles(who, ox, oy, a, m, now) {
    if (who !== 'guo' || S.sparkle < 0.02) return;
    const s = a.scale;
    const cx = ox + (m.w * 0.5) * s;
    const cy = oy + (m.h * 0.26) * s;
    g.save(); g.globalAlpha *= S.sparkle;
    [[-115, -120], [118, -130], [-132, -36], [134, -44], [0, -172]].forEach(([dx, dy], i) => {
      const k = (0.62 + 0.38 * Math.sin(now / 150 + i * 1.7)) * 18 * S.sparkle;
      const sx = cx + dx * s * (0.72 + 0.28 * S.sparkle);
      const sy = cy + dy * s * (0.72 + 0.28 * S.sparkle);
      poly([
        [sx, sy - k], [sx + k * 0.28, sy - k * 0.28], [sx + k, sy], [sx + k * 0.28, sy + k * 0.28],
        [sx, sy + k], [sx - k * 0.28, sy + k * 0.28], [sx - k, sy], [sx - k * 0.28, sy - k * 0.28]
      ], '#ffd75e');
    });
    g.restore();
  }

  function drawActor(who, now) {
    const a = S.actors[who], m = RIG[who], img = IMGS[who];
    if (!a || a.vis < 0.02 || !m || !img || !img.complete) return;

    const isSpk = S.speaking === who;
    const runBob = a.run ? Math.abs(Math.sin(now / 105)) * 16 : 0;
    const talkBob = isSpk ? Math.sin(now / 165) * 4.5 : Math.sin(now / 680 + who.length) * 2.0;
    const drawW = m.w * a.scale, drawH = m.h * a.scale;
    const feetX = a.x, feetY = GY + a.y - a.hop - runBob;
    const ox = feetX - drawW / 2;
    const oy = feetY - drawH + talkBob + a.hy;

    g.save();
    g.globalAlpha = a.vis;

    // Ground contact shadow
    el(feetX, GY + a.y + 4, drawW * 0.34, 11, 'rgba(18, 28, 22, 0.28)');

    // Subtle speaker halo
    if (isSpk) glow(feetX, feetY - drawH * 0.52, drawH * 0.55, CHAR_UI[who].color, 0.28);

    // Back-layer arms (behind torso/sleeves so sleeve hems cleanly overlap shoulders!)
    drawArmLayer(who, 0, false);
    drawArmLayer(who, 1, false);

    // Body Sprite with slight head/torso tilt
    g.save();
    g.translate(feetX, feetY);
    if (a.head) g.rotate(a.head);
    g.drawImage(img, -drawW / 2, -drawH + talkBob + a.hy, drawW, drawH);

    // Live Dynamic Eyes + Micro-Expressions
    drawDynamicEyes(who, -drawW / 2, -drawH + talkBob + a.hy, a, m, now);

    // Maple's Golden Monocle foreground layer cleanly over his live left eye!
    if (who === 'maple' && MONOCLE_IMG.complete) {
      g.drawImage(MONOCLE_IMG, -drawW / 2, -drawH + talkBob + a.hy, drawW, drawH);
    }

    // Guoguo's Chewing Cheek Bulge & Sparkles
    drawChewingCheek(who, -drawW / 2, -drawH + talkBob + a.hy, a, m);
    drawSparkles(who, -drawW / 2, -drawH + talkBob + a.hy, a, m, now);
    g.restore();

    // Foreground arms (Guoguo holding pea, Manman holding open pod)
    drawArmLayer(who, 0, true);
    drawArmLayer(who, 1, true);

    // Lian's Camera slung across chest
    if (who === 'lian' && S.cameraOnLian > 0.02) {
      g.save(); g.globalAlpha = a.vis * S.cameraOnLian;
      const kx = feetX + 4, ky = oy + drawH * 0.52;
      g.strokeStyle = '#5a4636'; g.lineWidth = 4.5;
      g.beginPath(); g.moveTo(kx - 34, ky - 56); g.lineTo(kx - 18, ky - 10); g.moveTo(kx + 32, ky - 56); g.lineTo(kx + 18, ky - 10); g.stroke();
      g.fillStyle = '#4d5b78'; g.beginPath(); g.roundRect(kx - 14, ky - 28, 28, 12, 4); g.fill();
      g.fillStyle = '#5f6f92'; g.beginPath(); g.roundRect(kx - 34, ky - 18, 68, 44, 9); g.fill();
      g.fillStyle = '#4d5b78'; g.fillRect(kx - 34, ky - 4, 68, 9);
      el(kx, ky + 4, 15, 15, '#e9eef2');
      el(kx, ky + 4, 10, 10, '#2f3a52');
      el(kx - 4, ky, 3.5, 3.5, '#ffffffaa');
      el(kx + 24, ky - 10, 3.5, 3.5, '#f0c25a');
      g.restore();
    }

    // Lian's Vintage Suitcase in right hand
    if (who === 'lian' && S.suitcaseOnLian > 0.02) {
      g.save(); g.globalAlpha = a.vis * S.suitcaseOnLian;
      const [, , w] = getArmPointsWorld('lian', 1);
      const lx = w[0] + 6, ly = w[1] + 82;
      g.strokeStyle = '#6e4531'; g.lineWidth = 8;
      g.beginPath(); g.arc(lx, ly - 76, 18, Math.PI, 0); g.stroke();
      g.fillStyle = '#8a5a40'; g.beginPath(); g.roundRect(lx - 72, ly - 76, 144, 78, 11); g.fill();
      g.fillStyle = '#6e4531'; g.fillRect(lx - 72, ly - 48, 144, 9);
      g.fillStyle = '#e0b45a';
      g.fillRect(lx - 44, ly - 76, 12, 78); g.fillRect(lx + 32, ly - 76, 12, 78);
      g.beginPath(); g.roundRect(lx - 12, ly - 54, 24, 18, 4); g.fill();
      g.restore();
    }

    g.restore();
  }

  // ── Shared Props: Leaf House, Spaceship, Earth, Pea Vine, Shimmering Open Pod, Sack ──
  const STARS = Array.from({ length: 110 }, (_, i) => ({
    x: (i * 239 + 61) % 2400 - 240,
    y: (i * 157 + 23) % 620 - 60,
    r: 1.5 + (i % 3) * 1.1,
    ph: i * 0.77
  }));

  function drawLeafHouse(x, y, s, c1, c2, rot = 0) {
    g.save(); g.translate(x, y); g.scale(s, s); g.rotate(rot);
    g.fillStyle = c1;
    g.beginPath(); g.moveTo(-86, 0); g.bezierCurveTo(-150, -120, -70, -250, 10, -330); g.bezierCurveTo(70, -240, 140, -120, 86, 0); g.closePath(); g.fill();
    g.fillStyle = c2;
    g.beginPath(); g.moveTo(6, 0); g.lineTo(10, -330); g.bezierCurveTo(70, -240, 140, -120, 86, 0); g.closePath(); g.fill();
    glow(-34, -110, 70, '#ffdf90', 0.55);
    el(-34, -110, 22, 26, '#ffe9ab');
    g.strokeStyle = c1; g.lineWidth = 4;
    g.beginPath(); g.moveTo(-34, -134); g.lineTo(-34, -86); g.moveTo(-54, -110); g.lineTo(-14, -110); g.stroke();
    g.fillStyle = '#ffdf90'; g.beginPath(); g.roundRect(14, -84, 48, 84, [24, 24, 0, 0]); g.fill();
    g.restore();
  }

  function drawLumPlant(x, y, s, col, idx, now) {
    g.save(); g.translate(x, y); g.scale(s, s);
    const b = 0.55 + 0.45 * Math.sin(now / 880 + idx * 1.7);
    [-1, 0, 1].forEach((d) => {
      const tx = d * 24 + Math.sin(now / 1200 + idx) * 3;
      const ty = -54 - (d ? 0 : 14);
      g.strokeStyle = '#3c6a72'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(d * 8, -26, tx, ty); g.stroke();
      glow(tx, ty, 34, col, 0.8 * b);
      el(tx, ty, 7, 9, col);
    });
    g.restore();
  }

  function drawSpaceship(x, y, s, fire, door, now) {
    g.save(); g.translate(x, y); g.scale(s, s);
    if (fire > 0.02) {
      glow(0, 62, 160 * fire, '#ffb84d', 0.85 * fire);
      g.fillStyle = '#ffe58f';
      g.beginPath(); g.moveTo(-64, 18); g.quadraticCurveTo(0, 180 * fire + Math.sin(now / 42) * 22, 64, 18); g.closePath(); g.fill();
    }
    [[-180, -56, -238, 40], [180, -56, 238, 40], [0, -56, 0, 50]].forEach(([x1, y1, x2, y2]) => {
      tube([x1, y1], [x2, y2], 22, 22, '#7d8f9c');
      el(x2, y2 + 4, 38, 12, '#647684');
    });
    g.fillStyle = '#c4d3d6'; g.beginPath(); g.arc(0, -182, 166, Math.PI, 0); g.fill();
    g.fillStyle = '#e8f5ef'; g.beginPath(); g.arc(-30, -188, 114, Math.PI * 1.03, Math.PI * 1.52); g.lineTo(-30, -188); g.fill();
    el(0, -120, 340, 92, '#9aaeb8');
    el(0, -138, 294, 62, '#b9cbd3');
    // Glowing door ramp when landed
    if (door > 0.02) {
      g.save(); g.globalAlpha = door;
      g.fillStyle = '#fff0b8'; g.beginPath(); g.roundRect(-36, -128, 72, 74, [24, 24, 6, 6]); g.fill();
      poly([[-36, -54], [36, -54], [70, 44], [-70, 44]], '#c8d6dc');
      g.restore();
    }
    for (let i = -3; i <= 3; i++) {
      if (door > 0.2 && i === 0) continue;
      glow(i * 78, -118, 34, '#ffe09a', 0.55);
      el(i * 78, -118, 14, 14, '#fff0b8');
    }
    g.restore();
  }

  function drawEarthGlobe(x, y, r, now) {
    glow(x, y, r * 2.1, '#8bdcf6', 0.55);
    g.save(); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.clip();
    const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    gr.addColorStop(0, '#5ec6e8'); gr.addColorStop(1, '#1d5b96');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    const drift = ((now / 65) % (r * 3)) - r * 1.5;
    g.fillStyle = '#6ec278';
    [[-0.32, -0.25, 0.42, 0.28], [0.35, 0.14, 0.36, 0.32], [-0.15, 0.48, 0.32, 0.18]].forEach(([dx, dy, rx, ry]) => {
      el(x + dx * r + drift * 0.2, y + dy * r, rx * r, ry * r, '#6ec278', 0.3);
    });
    g.fillStyle = 'rgba(255,255,255,0.6)';
    [[-0.2, -0.5, 0.48, 0.08], [0.25, 0.3, 0.44, 0.07]].forEach(([dx, dy, rx, ry]) => {
      el(x + dx * r - drift * 0.15, y + dy * r, rx * r, ry * r, 'rgba(255,255,255,0.6)');
    });
    g.restore();
    g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 3;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
  }

  function drawPeaFlower(x, y, s, rot = 0) {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
    el(0, -14, 18, 16, '#9c6bb8');
    el(-11, 2, 11, 13, '#b888d4', -0.35);
    el(11, 2, 11, 13, '#b888d4', 0.35);
    el(0, 6, 8, 9, '#d8b4ec');
    g.restore();
  }

  function drawHangingPod(x, y, s, rot = 0) {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
    tube([0, -12], [0, 3], 4, 4, '#7fae5a');
    g.fillStyle = '#93c35c';
    g.beginPath(); g.moveTo(0, 2); g.bezierCurveTo(-22, 9, -23, 72, -5, 88); g.quadraticCurveTo(0, 94, 3, 98); g.quadraticCurveTo(6, 92, 9, 86); g.bezierCurveTo(24, 70, 21, 9, 0, 2); g.fill();
    g.strokeStyle = '#5f8c3c'; g.lineWidth = 2.4; g.stroke();
    el(-6, 44, 5, 30, '#b7dc86', 0.05);
    g.restore();
  }

  function drawWildPeaBush(x, y, now) {
    if (S.wildAlpha < 0.02) return;
    el(x, y + 6, 115, 16, '#6f9f4d');
    const sw = Math.sin(now / 1300) * 5;
    // Two organic pea vines with bamboo-like stems, leaves, purple blossoms & hanging pods
    [[-34, 310, 0], [38, 275, 1.4]].forEach(([dx, h, ph], idx) => {
      g.save(); g.translate(x + dx, y);
      g.strokeStyle = '#73a550'; g.lineWidth = 7; g.lineCap = 'round';
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-14, -h * 0.35, 18 + sw, -h * 0.7, sw * 1.4, -h); g.stroke();
      for (let i = 1; i <= 5; i++) {
        const t = i / 5.4, py = -h * t, px = Math.sin(t * 6 + ph) * 10 + sw * t;
        const dir = i % 2 ? 1 : -1;
        el(px + dir * 24, py - 4, 24, 10, i % 2 ? '#88bc5e' : '#73a84f', dir * -0.35);
        if (i === 3 && !(idx === 0 && S.podPicked)) drawHangingPod(px - dir * 18, py + 6, 0.72, dir * 0.16);
        if (i >= 4) drawPeaFlower(px + dir * 20, py - 24, 0.72, dir * 0.15);
      }
      g.restore();
    });
  }

  // Close-Up Open Pea Pod in Manman's Left Hand (5 Shimmering Green Peas!)
  function getManPodPos() {
    const [, , w] = getArmPointsWorld('man', 0);
    return [w[0] - 26, w[1] - 18];
  }

  function drawOpenPeaPod(now) {
    if (S.podOpen < 0.02) return;
    const [X, Y] = getManPodPos();
    const sc = 0.56 * (0.35 + 0.65 * S.podOpen);
    g.save(); g.globalAlpha = S.podOpen;
    g.translate(X, Y); g.scale(sc, sc); g.rotate(-0.08);
    // Top & bottom pod shells
    [1, -1].forEach((d) => {
      g.fillStyle = d < 0 ? '#7fb356' : '#9ccf70';
      g.beginPath(); g.moveTo(-186, 0); g.quadraticCurveTo(-150, d * 72, 0, d * 68); g.quadraticCurveTo(150, d * 70, 190, -6); g.quadraticCurveTo(0, d * 10, -186, 0); g.fill();
    });
    tube([188, -6], [224, -22], 9, 9, '#7fa04e');
    el(0, 0, 164, 42, '#e0f0b8');
    // 5 plump shiny green peas (leftmost disappears when Guoguo plucks it!)
    [-116, -58, 0, 58, 116].forEach((dx, i) => {
      if (i === 0 && S.peaTaken) return;
      const r = 30 - Math.abs(i - 2) * 2.2;
      el(dx, 0, r, r, '#8cc44f');
      el(dx - 9, -9, 9, 6.5, '#d8f4a6', -0.45);
      // Gem-like sparkle glint!
      const sp = Math.max(0, Math.sin(now / 300 + i * 1.35)) * (1 - S.peaTaken * 0.5);
      if (sp > 0.1) {
        g.strokeStyle = `rgba(255, 254, 236, ${(sp * 0.95).toFixed(2)})`; g.lineWidth = 3.2;
        g.beginPath();
        g.moveTo(dx + 8 - 9 * sp, -18); g.lineTo(dx + 8 + 9 * sp, -18);
        g.moveTo(dx + 8, -18 - 9 * sp); g.lineTo(dx + 8, -18 + 9 * sp);
        g.stroke();
      }
    });
    g.restore();
  }

  function drawPeaSack(x, y) {
    if (S.sackAlpha < 0.02) return;
    g.save(); g.globalAlpha = S.sackAlpha;
    el(x, y + 2, 74, 10, 'rgba(0,0,0,0.22)');
    g.translate(x, y);
    // Back sack
    g.fillStyle = '#d8b57e';
    g.beginPath(); g.moveTo(-50, -106); g.bezierCurveTo(-92, -40, -80, 0, -52, 0); g.lineTo(52, 0); g.bezierCurveTo(80, 0, 92, -40, 50, -106); g.fill();
    el(0, -106, 52, 14, '#8a6640');
    // Sticking-out green pea pods
    for (let i = 0; i < S.sackN; i++) {
      const dx = (i - (S.sackN - 1) / 2) * 14;
      drawHangingPod(dx, -148 - (i % 2) * 10, 0.58, dx * 0.015);
    }
    // Front burlap lip
    g.fillStyle = '#deb982';
    g.beginPath(); g.moveTo(-52, -104); g.quadraticCurveTo(0, -78, 52, -104); g.bezierCurveTo(92, -40, 80, 0, 52, 0); g.lineTo(-52, 0); g.bezierCurveTo(-80, 0, -92, -40, -52, -104); g.fill();
    g.restore();
  }

  // ── WORLD 1: Pierent Planet Night (Ancient Book + 4 Morphing Gems + Earth Holo) ──
  const GEM_NAMES = ['長明石', '無影石', '流轉石', '沉眠石'];
  const GEM_COLS  = ['#ffdf8a', '#dfeef2', '#8cc6ea', '#d6a67e'];
  const GEM_POS   = [[TX - 262, 438], [TX - 92, 370], [TX + 92, 370], [TX + 262, 438]];

  function drawWorldPit(now) {
    const sky = g.createLinearGradient(0, -200, 0, GY);
    sky.addColorStop(0, '#1c1846'); sky.addColorStop(0.65, '#64467d'); sky.addColorStop(1, '#a9709a');
    g.fillStyle = sky; g.fillRect(-600, -400, 3120, 1800);

    STARS.forEach((s) => {
      const a = 0.42 + 0.58 * Math.abs(Math.sin(now / 740 + s.ph));
      el(s.x, s.y, s.r, s.r, `rgba(255,243,214,${a.toFixed(2)})`);
    });

    // Twin Moons
    glow(1470, 120, 310, '#ffe9b8', 0.35); el(1470, 120, 102, 102, '#fbe7bd');
    [[1436, 98, 19], [1498, 150, 26], [1512, 82, 11]].forEach(([mx, my, mr]) => el(mx, my, mr, mr, '#ecd09a'));
    glow(1690, 240, 150, '#b8f0dc', 0.42); el(1690, 240, 42, 42, '#bfeede');

    // Distant Mountains
    [[-240, 330, '#4d3f78'], [560, 405, '#463a72'], [1350, 340, '#4d3f78'], [2200, 385, '#463a72']].forEach(([hx, hh, col]) => {
      g.fillStyle = col; g.beginPath(); g.moveTo(hx - 760, GY - 110);
      g.quadraticCurveTo(hx, GY - hh - 60, hx + 760, GY - 110); g.closePath(); g.fill();
    });

    // 5 Leaf Houses
    drawLeafHouse(-40, GY - 150, 0.80, '#4f7f78', '#447069', -0.07);
    drawLeafHouse(330, GY - 142, 1.00, '#b5654f', '#9d5444', 0.05);
    drawLeafHouse(650, GY - 170, 0.62, '#6f8f4e', '#5f7f43', -0.04);
    drawLeafHouse(1140, GY - 170, 0.66, '#8a6aa8', '#775995', 0.07);
    drawLeafHouse(1960, GY - 142, 0.94, '#6f8f4e', '#5f7f43', -0.05);

    // Alien Ground
    g.fillStyle = '#3a5563'; g.fillRect(-600, GY - 160, 3120, 900);
    el(TX, GY + 16, 480, 56, '#55757a'); el(TX, GY + 16, 400, 42, '#5f8285');

    // Docked Spaceship on right
    drawSpaceship(1560, GY - 186 + S.shipY, 0.72, S.shipFire, 0, now);

    // Glowing Plants
    [[90, -56, 1.05, '#ffd98a'], [520, -84, 0.88, '#a5f0dc'], [1295, -90, 0.88, '#ffb8d0'], [1875, -48, 1.15, '#a5f0dc']].forEach(([px, py, ps, pc], i) => {
      drawLumPlant(px, GY + py, ps, pc, i, now);
    });

    // Pedestal & Ancient Book
    el(TX, GY - 8, 170, 20, 'rgba(0,0,0,0.28)');
    poly([[TX - 96, GY - 8], [TX - 66, GY - 150], [TX + 66, GY - 150], [TX + 96, GY - 8]], '#7d8f96');
    g.fillStyle = '#93a5aa'; g.beginPath(); g.roundRect(TX - 120, GY - 172, 240, 30, 10); g.fill();
    if (S.bookOpen > 0.02) {
      g.save(); g.globalAlpha = S.bookOpen;
      const cone = g.createLinearGradient(0, GY - 190, 0, GY - 650);
      cone.addColorStop(0, 'rgba(255,236,176,0.75)'); cone.addColorStop(1, 'rgba(255,236,176,0)');
      g.fillStyle = cone;
      poly([[TX - 120, GY - 190], [TX + 120, GY - 190], [TX + 390, GY - 650], [TX - 390, GY - 650]], cone);
      g.restore();
    }
    g.save(); g.translate(TX, GY - 174);
    const bw = 30 + 130 * S.bookOpen;
    g.fillStyle = '#7a3f33'; g.beginPath(); g.roundRect(-bw - 8, -26, bw * 2 + 16, 28, 6); g.fill();
    [-1, 1].forEach((d) => {
      g.fillStyle = d < 0 ? '#f7edd2' : '#efe2c0';
      g.beginPath(); g.moveTo(0, -22); g.quadraticCurveTo(d * bw * 0.5, -54, d * bw, -34); g.lineTo(d * bw, -8); g.quadraticCurveTo(d * bw * 0.5, -26, 0, -6); g.fill();
    });
    g.restore();

    // 4 Morphing Mystery Gems
    if (S.gemsAlpha > 0.02) {
      GEM_POS.forEach(([gx, gy], i) => {
        const u = clamp(S.gemsAlpha * 1.4 - i * 0.14) * (1 - S.earthAlpha);
        if (u < 0.02) return;
        const x = lerp(TX, gx, u), y = lerp(GY - 220, gy, u) + Math.sin(now / 900 + i * 1.6) * 8;
        g.save(); g.globalAlpha = u;
        glow(x, y, 120, GEM_COLS[i], 0.52);
        const pts = [];
        for (let j = 0; j < 9; j++) {
          const ang = (j / 9) * Math.PI * 2 + (now / 5800) * (i % 2 ? 1 : -1);
          const rad = 42 + 9 * Math.sin(j * 2.1 + i * 1.9 + now / 1080) + 6 * Math.sin(j * 3.7 - now / 760 + i);
          pts.push([x + Math.cos(ang) * rad, y + Math.sin(ang) * rad * 1.06]);
        }
        g.save(); g.globalAlpha *= 0.22; poly(pts, GEM_COLS[i]); g.restore();
        g.strokeStyle = '#fff8e6'; g.lineWidth = 4; g.setLineDash([10, 9]);
        g.beginPath(); pts.forEach((p, idx) => (idx ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.stroke();
        g.setLineDash([]);
        g.fillStyle = '#fff8e6'; g.font = '900 44px "Noto Sans TC", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText('？', x, y + 2);
        if (S.gemNames[i] > 0.02) {
          g.save(); g.globalAlpha = u * S.gemNames[i];
          g.fillStyle = 'rgba(43, 36, 88, 0.85)'; g.beginPath(); g.roundRect(x - 66, y + 58, 132, 38, 19); g.fill();
          g.strokeStyle = GEM_COLS[i]; g.lineWidth = 2; g.stroke();
          g.fillStyle = '#fff'; g.font = '800 24px "Noto Sans TC", sans-serif'; g.fillText(GEM_NAMES[i], x, y + 78);
          g.restore();
        }
        g.restore();
      });
    }

    // Blue Earth Hologram
    if (S.earthAlpha > 0.02) {
      g.save(); g.globalAlpha = S.earthAlpha;
      drawEarthGlobe(TX, 355 + Math.sin(now / 1000) * 7, 122, now);
      g.restore();
    }

    // Optional Pea Sack & Growing Luggage Mountain on Pierent Planet (Segment 3!)
    drawPeaSack(680, GY + 10);
    if (S.luggagePile > 0.02) {
      g.save(); g.globalAlpha = S.luggagePile;
      const lx = 1230, ly = GY + 6;
      el(lx, ly + 4, 210, 22, 'rgba(0,0,0,0.28)');
      // Stack of travel trunks, pea sacks, beach umbrella, saucepan, snow shovel, watering can!
      const boxes = [
        [-140, -76, 130, 76, '#8a5a40', '#e0b45a'],
        [-15, -88, 145, 88, '#4e6f8c', '#f5c768'],
        [108, -70, 118, 70, '#7c5385', '#f2d394'],
        [-92, -148, 116, 72, '#a86448', '#f0cf86'],
        [16, -154, 112, 66, '#5c8c68', '#f7df9c'],
        [-36, -214, 96, 60, '#b57b42', '#fff0be']
      ];
      boxes.forEach(([dx, dy, bw, bh, c1, c2]) => {
        g.fillStyle = c1; g.beginPath(); g.roundRect(lx + dx, ly + dy, bw, bh, 9); g.fill();
        g.fillStyle = c2; g.fillRect(lx + dx + bw * 0.22, ly + dy, 9, bh); g.fillRect(lx + dx + bw * 0.72, ly + dy, 9, bh);
      });
      // Sticking-out red-white beach umbrella & green pea pod!
      tube([lx + 96, ly - 150], [lx + 158, ly - 252], 7, 7, '#d9b583');
      g.fillStyle = '#e06055';
      g.beginPath(); g.moveTo(lx + 122, ly - 228); g.quadraticCurveTo(lx + 168, ly - 275, lx + 206, ly - 216); g.closePath(); g.fill();
      drawHangingPod(lx - 102, ly - 208, 0.7, -0.25);
      // Shimmering saucepan on top
      g.fillStyle = '#cfd9df'; g.beginPath(); g.roundRect(lx - 16, ly - 250, 56, 36, 7); g.fill();
      tube([lx + 40, ly - 236], [lx + 84, ly - 246], 7, 7, '#64748b');
      g.restore();
    }

    // Actors
    ['guo', 'man', 'lian', 'maple'].forEach((k) => drawActor(k, now));
  }

  // ── WORLD 2: Interstellar Space Flight ──
  function drawWorldSpace(now) {
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#0f1130'); gr.addColorStop(1, '#2c2358');
    g.fillStyle = gr; g.fillRect(-400, -400, 2720, 1880);
    STARS.forEach((s) => {
      const a = 0.4 + 0.6 * Math.abs(Math.sin(now / 700 + s.ph));
      el(s.x, (s.y * 1.9 + 100) % H, s.r, s.r, `rgba(255,246,220,${a.toFixed(2)})`);
    });
    const px = 380, py = 740, pr = 210;
    const ex = 1540, ey = 320, er = 200;
    glow(px, py, pr * 1.7, '#c79ae0', 0.42);
    g.save(); g.beginPath(); g.arc(px, py, pr, 0, Math.PI * 2); g.clip();
    g.fillStyle = '#7a62a8'; g.fillRect(px - pr, py - pr, pr * 2, pr * 2);
    el(px - 60, py - 50, 96, 48, '#5f9a86', 0.35); el(px + 70, py + 24, 74, 58, '#6fae8f', -0.35);
    g.restore();
    drawEarthGlobe(ex, ey, er, now);

    const mx = 960, my = S.spaceTrip === 0 ? 340 : 700;
    const ptAt = (u) => { const v = 1 - u; return [v*v*px + 2*v*u*mx + u*u*ex, v*v*py + 2*v*u*my + u*u*ey]; };
    const uCur = S.spaceTrip === 0 ? S.spaceFly : 1 - S.spaceFly;
    const dots = Math.floor(S.spaceFly * 26);
    for (let i = 1; i < dots; i++) {
      const u = S.spaceTrip === 0 ? i / 26 : 1 - i / 26;
      const [dx, dy] = ptAt(u);
      el(dx, dy, 6, 6, '#ffe6a3');
    }
    const [sx, sy] = ptAt(uCur);
    const sc = 0.44 * (0.42 + 0.58 * Math.sin(Math.PI * clamp(0.12 + S.spaceFly * 0.76)));
    drawSpaceship(sx, sy + Math.sin(now / 240) * 8, sc, 0.85, 0, now);
  }

  // ── WORLD 3: Earth Blue-Sky Wild Pea Meadow (Segment 2!) ──
  function drawCloud(x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    el(0, 0, 74, 28, '#ffffffdd'); el(-42, 6, 46, 22, '#ffffffdd'); el(44, 8, 42, 20, '#ffffffdd'); el(-14, -14, 44, 24, '#ffffffea');
    g.restore();
  }

  function drawWorldEarthWild(now) {
    // Crisp blue daytime Earth sky! ("天是藍的！")
    const sky = g.createLinearGradient(0, -200, 0, GY);
    sky.addColorStop(0, '#6bb8df'); sky.addColorStop(0.68, '#b9e3ec'); sky.addColorStop(1, '#f3efd4');
    g.fillStyle = sky; g.fillRect(-600, -400, 3120, 1800);

    // Warm sun
    glow(360, 180, 290, '#fff2bc', 0.8);
    el(360, 180, 62, 62, '#fde083');

    // Drifting soft clouds
    for (let i = 0; i < 5; i++) {
      const cx = ((now / 42 + i * 540) % 2700) - 350;
      drawCloud(cx, 140 + (i * 63) % 180, 1.15 + (i % 3) * 0.25);
    }

    // Rolling soft green hills
    [[-220, 240, '#a8cf91'], [640, 320, '#a8cf91'], [1520, 265, '#a8cf91'], [2280, 310, '#a8cf91']].forEach(([hx, hh, col]) => {
      g.fillStyle = col; g.beginPath(); g.moveTo(hx - 820, GY - 60); g.quadraticCurveTo(hx, GY - hh - 160, hx + 820, GY - 60); g.closePath(); g.fill();
    });
    [[-160, 180, '#92c274'], [900, 165, '#92c274'], [1780, 200, '#92c274']].forEach(([hx, hh, col]) => {
      g.fillStyle = col; g.beginPath(); g.moveTo(hx - 820, GY - 50); g.quadraticCurveTo(hx, GY - hh - 130, hx + 820, GY - 50); g.closePath(); g.fill();
    });

    // Lush meadow ground
    g.fillStyle = '#8abf66'; g.fillRect(-600, GY - 105, 3120, 800);
    for (let i = 0; i < 42; i++) {
      const gx = -400 + i * 66 + (i * 29) % 30;
      const sway = Math.sin(now / 640 + gx * 0.01) * 9 + 10;
      const gy = GY - 88 + (i * 53) % 110;
      g.strokeStyle = i % 2 ? '#a5d07c' : '#74ab54'; g.lineWidth = 4.5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(gx, gy); g.quadraticCurveTo(gx + sway * 0.4, gy - 24, gx + sway, gy - 40); g.stroke();
    }
    [[220, 12], [610, 56], [1160, 48], [1410, 6], [1760, 28], [410, 96]].forEach(([fx, fy], i) => {
      el(fx, GY + fy - 24, 9, 9, ['#fff6e6', '#f0c25a', '#e58a9a'][i % 3]);
      el(fx, GY + fy - 24, 4, 4, '#e0906a');
    });

    // Spaceship landing shadow & ship on right
    el(1640, GY - 82, 195 * clamp(1 + S.shipY / 700, 0.3, 1), 36, 'rgba(36, 64, 31, 0.22)');
    drawSpaceship(1640, GY - 142 + S.shipY, 0.84, S.shipFire, S.shipDoor, now);

    // Wild Pea Bush!
    drawWildPeaBush(1185, GY - 8, now);

    // Actors
    ['guo', 'man', 'lian', 'maple'].forEach((k) => drawActor(k, now));

    // Pea Sack & Close-Up Shimmering Open Pea Pod in Foreground!
    drawPeaSack(930, GY + 8);
    drawOpenPeaPod(now);
  }

  // ── WORLD 4: Sunny Ocean Beach (Segment 3a) ──
  function drawWorldBeach(now) {
    const sky = g.createLinearGradient(0, -180, 0, GY);
    sky.addColorStop(0, '#44b4e6'); sky.addColorStop(0.62, '#a7e4f2'); sky.addColorStop(1, '#fff3d4');
    g.fillStyle = sky; g.fillRect(-600, -400, 3120, 1800);
    glow(1540, 165, 310, '#fff2b2', 0.85);
    el(1540, 165, 68, 68, '#ffe27a');
    for (let i = 0; i < 4; i++) drawCloud(((now / 38 + i * 620) % 2700) - 350, 155 + (i % 2) * 70, 1.15);

    // Sparkling turquoise sea & gentle waves
    const sea = g.createLinearGradient(0, 540, 0, 745);
    sea.addColorStop(0, '#1e88b5'); sea.addColorStop(1, '#4dc7d9');
    g.fillStyle = sea; g.fillRect(-600, 540, 3120, 220);
    for (let i = 0; i < 9; i++) {
      const wx = -300 + i * 290 + Math.sin(now / 720 + i) * 28;
      const wy = 590 + (i % 3) * 44;
      g.strokeStyle = 'rgba(255,255,255,0.68)'; g.lineWidth = 6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(wx - 58, wy); g.quadraticCurveTo(wx, wy - 10, wx + 58, wy); g.stroke();
    }
    // White surf foam line
    g.fillStyle = 'rgba(255,255,255,0.78)';
    g.beginPath(); g.moveTo(-600, 738);
    for (let x = -600; x <= 2520; x += 120) g.quadraticCurveTo(x + 60, 718 + Math.sin(now / 520 + x * 0.01) * 12, x + 120, 738);
    g.lineTo(2520, 790); g.lineTo(-600, 790); g.closePath(); g.fill();

    // Warm golden sandy shore
    const sand = g.createLinearGradient(0, 735, 0, 1200);
    sand.addColorStop(0, '#f5dca4'); sand.addColorStop(1, '#dfb874');
    g.fillStyle = sand; g.fillRect(-600, 735, 3120, 620);

    // Swaying Palm Tree on left
    const sway = Math.sin(now / 1100) * 10;
    g.strokeStyle = '#996b45'; g.lineWidth = 34; g.lineCap = 'round';
    g.beginPath(); g.moveTo(220, GY + 15); g.quadraticCurveTo(170, 560, 275 + sway, 310); g.stroke();
    [-2.4, -1.6, -0.7, 0.2, 0.9].forEach((a) => {
      g.save(); g.translate(275 + sway, 310); g.rotate(a + sway * 0.008);
      g.fillStyle = '#5fa852';
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(95, -45, 195, 14); g.quadraticCurveTo(95, -8, 0, 14); g.closePath(); g.fill();
      g.restore();
    });

    // Beach Umbrella & Starfish & Scuttling Crab
    tube([1560, GY - 15], [1595, GY - 275], 12, 12, '#e2d1b3');
    g.fillStyle = '#ef6b5b';
    g.beginPath(); g.arc(1595, GY - 265, 145, Math.PI, 0); g.fill();
    g.fillStyle = '#fff5df';
    g.beginPath(); g.moveTo(1595, GY - 410); g.quadraticCurveTo(1555, GY - 320, 1525, GY - 265); g.lineTo(1665, GY - 265); g.quadraticCurveTo(1635, GY - 320, 1595, GY - 410); g.fill();
    // Cute crab scuttling near right foreground
    const crabX = 1280 + Math.sin(now / 900) * 55;
    el(crabX, GY + 34, 24, 15, '#e85d4a');
    el(crabX - 9, GY + 20, 4, 4, '#1e293b'); el(crabX + 9, GY + 20, 4, 4, '#1e293b');
    // Seashells
    el(420, GY + 32, 18, 12, '#fff0d8', 0.2);
    el(1080, GY + 46, 15, 10, '#f7c5cc', -0.3);

    ['guo', 'man', 'lian', 'maple'].forEach((k) => drawActor(k, now));
    drawPeaSack(1450, GY + 12);
  }

  // ── WORLD 5: Snowy Pine Forest & Snowman (Segment 3b) ──
  const FLAKES = Array.from({ length: 90 }, (_, i) => ({
    x: (i * 211) % 2400 - 200,
    y: (i * 137) % 1080,
    r: 2.5 + (i % 4) * 1.4,
    sp: 0.045 + (i % 5) * 0.014
  }));

  function drawWorldSnow(now) {
    const sky = g.createLinearGradient(0, -180, 0, GY);
    sky.addColorStop(0, '#5a80ad'); sky.addColorStop(0.65, '#b6d2e8'); sky.addColorStop(1, '#eaf4fb');
    g.fillStyle = sky; g.fillRect(-600, -400, 3120, 1800);

    // Snow-capped peaks
    [[-120, 420], [580, 500], [1340, 460], [2020, 430]].forEach(([mx, mh]) => {
      poly([[mx - 420, GY - 90], [mx, GY - 90 - mh], [mx + 420, GY - 90]], '#98b4d0');
      poly([[mx - 150, GY - 90 - mh * 0.64], [mx, GY - 90 - mh], [mx + 150, GY - 90 - mh * 0.64], [mx + 45, GY - 90 - mh * 0.56], [mx - 40, GY - 90 - mh * 0.68]], '#f4f9fd');
    });

    // Snow-dusted pine trees
    [120, 310, 1580, 1790].forEach((px, idx) => {
      const h = 240 + (idx % 2) * 55;
      g.fillStyle = '#6d4c3d'; g.fillRect(px - 14, GY - 110, 28, 70);
      for (let t = 0; t < 3; t++) {
        const y0 = GY - 105 - t * (h * 0.28);
        const w = 105 - t * 22;
        poly([[px - w, y0], [px, y0 - h * 0.42], [px + w, y0]], '#3f6e5c');
        poly([[px - w * 0.52, y0 - h * 0.20], [px, y0 - h * 0.42], [px + w * 0.52, y0 - h * 0.20]], '#f2f8fc');
      }
    });

    // Snowy ground hills
    g.fillStyle = '#eef6fc'; g.fillRect(-600, GY - 100, 3120, 720);
    el(TX, GY + 15, 920, 70, '#e0eef8');

    // Adorable 3-tier Snowman in center-right!
    const smX = 1140, smY = GY + 4;
    el(smX, smY + 4, 82, 16, 'rgba(65,98,132,0.2)');
    el(smX, smY - 58, 66, 60, '#ffffff');
    el(smX, smY - 142, 48, 46, '#ffffff');
    el(smX, smY - 208, 34, 32, '#ffffff');
    // Red knitted scarf & carrot nose & coal eyes
    g.fillStyle = '#e05353'; g.beginPath(); g.roundRect(smX - 38, smY - 182, 76, 16, 8); g.fill();
    g.beginPath(); g.roundRect(smX + 12, smY - 172, 16, 48, 7); g.fill();
    poly([[smX, smY - 208], [smX + 34, smY - 202], [smX, smY - 196]], '#f58220');
    el(smX - 11, smY - 216, 4.5, 4.5, '#1e293b'); el(smX + 11, smY - 216, 4.5, 4.5, '#1e293b');
    tube([smX - 44, smY - 148], [smX - 96, smY - 186], 6, 5, '#6b4c3b');
    tube([smX + 44, smY - 148], [smX + 94, smY - 180], 6, 5, '#6b4c3b');

    ['guo', 'man', 'lian', 'maple'].forEach((k) => drawActor(k, now));

    // Gently falling snowflakes
    g.fillStyle = 'rgba(255,255,255,0.88)';
    FLAKES.forEach((f) => {
      const fy = (f.y + now * f.sp) % (H + 80) - 40;
      const fx = f.x + Math.sin(now / 700 + f.y) * 24;
      el(fx, fy, f.r, f.r, 'rgba(255,255,255,0.88)');
    });
  }

  // ── WORLD 6a: Rainy Path with Umbrellas (Segment 3c) ──
  function drawWorldRain(now) {
    const sky = g.createLinearGradient(0, -180, 0, GY);
    sky.addColorStop(0, '#3a4e68'); sky.addColorStop(0.65, '#698099'); sky.addColorStop(1, '#9ab0bf');
    g.fillStyle = sky; g.fillRect(-600, -400, 3120, 1800);
    // Rain clouds
    for (let i = 0; i < 6; i++) {
      const cx = ((now / 55 + i * 440) % 2600) - 300;
      el(cx, 130 + (i % 2) * 45, 160, 56, 'rgba(72, 90, 114, 0.72)');
    }
    // Wet green hillside & rain path
    g.fillStyle = '#53785a'; g.fillRect(-600, GY - 110, 3120, 740);
    el(TX, GY + 24, 880, 56, '#6e7c82');
    // Spaceship waiting on right
    drawSpaceship(1650, GY - 140, 0.80, 0, 1, now);
    // Expanding rain ripples in puddles
    [460, 820, 1190].forEach((px, i) => {
      const rp = ((now / 900 + i * 0.35) % 1);
      g.strokeStyle = `rgba(218, 238, 250, ${(1 - rp) * 0.65})`; g.lineWidth = 3;
      g.beginPath(); g.ellipse(px, GY + 26 + (i % 2) * 14, 18 + rp * 54, 6 + rp * 16, 0, 0, Math.PI * 2); g.stroke();
    });

    ['guo', 'man', 'lian', 'maple'].forEach((k) => drawActor(k, now));

    // Colorful Umbrellas hovering over characters!
    if (S.umbrellaOn > 0.05) {
      const uCols = { guo: '#7eb856', man: '#a682d6', lian: '#e87696', maple: '#e89d3c' };
      ['guo', 'man', 'lian', 'maple'].forEach((k) => {
        const a = S.actors[k];
        if (!a || a.vis < 0.1) return;
        const ux = a.x, uy = GY + a.y - a.hop - 395;
        g.save(); g.globalAlpha = S.umbrellaOn * a.vis;
        tube([ux, uy], [ux, uy + 145], 6, 6, '#334155');
        g.fillStyle = uCols[k];
        g.beginPath(); g.arc(ux, uy + 16, 108, Math.PI, 0); g.fill();
        g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 3; g.stroke();
        g.restore();
      });
    }

    // Slanted falling rain streaks
    g.strokeStyle = 'rgba(215, 236, 252, 0.56)'; g.lineWidth = 2.6;
    g.beginPath();
    for (let i = 0; i < 110; i++) {
      const rx = ((i * 193 + now * 0.18) % 2400) - 200;
      const ry = ((i * 127 + now * 1.15) % 1200) - 100;
      g.moveTo(rx, ry); g.lineTo(rx - 14, ry + 38);
    }
    g.stroke();
  }

  // ── WORLD 6b: Cozy Spaceship Kitchen — Pea Soup & Salted Cucumber Osmosis! (Segment 3d) ──
  function drawWorldKitchen(now) {
    // Warm curved spaceship cabin interior
    const wall = g.createLinearGradient(0, 0, 0, H);
    wall.addColorStop(0, '#302744'); wall.addColorStop(0.55, '#4c3e66'); wall.addColorStop(1, '#3c3152');
    g.fillStyle = wall; g.fillRect(-600, -400, 3120, 1800);
    // Warm overhead pendant lamps
    [600, 1320].forEach((lx) => {
      tube([lx, -20], [lx, 120], 6, 6, '#8c7ea6');
      glow(lx, 175, 240, '#ffdf9a', 0.45);
      g.fillStyle = '#f2c166'; g.beginPath(); g.arc(lx, 155, 48, Math.PI, 0); g.fill();
    });
    // Round Starry Porthole Window in center-back
    g.save();
    g.beginPath(); g.arc(TX, 320, 145, 0, Math.PI * 2); g.fillStyle = '#141736'; g.fill();
    g.clip();
    STARS.slice(0, 35).forEach((s) => el(TX - 145 + (s.x % 290), 175 + (s.y % 290), s.r, s.r, '#fff5d6'));
    drawEarthGlobe(TX + 46, 360, 72, now);
    g.restore();
    g.strokeStyle = '#9aaeb8'; g.lineWidth = 18; g.beginPath(); g.arc(TX, 320, 148, 0, Math.PI * 2); g.stroke();

    // Wooden Cabin Floor
    g.fillStyle = '#5e463a'; g.fillRect(-600, GY - 90, 3120, 700);

    // Actors standing behind the kitchen counter
    ['guo', 'man', 'lian', 'maple'].forEach((k) => drawActor(k, now));

    // Foreground Kitchen Island Counter
    g.fillStyle = '#b9cbd3'; g.beginPath(); g.roundRect(380, GY - 155, 1160, 195, 18); g.fill();
    g.fillStyle = '#e0ebf0'; g.fillRect(380, GY - 155, 1160, 26);

    // Left: Steaming Pea Soup Pot!
    const potX = 630, potY = GY - 155;
    // Rising steam curls
    for (let i = 0; i < 4; i++) {
      const ph = ((now / 1400 + i * 0.25) % 1);
      g.save(); g.globalAlpha = (1 - ph) * 0.55;
      el(potX - 36 + i * 24 + Math.sin(now / 360 + i) * 12, potY - 90 - ph * 110, 16 + ph * 14, 14 + ph * 10, '#fff7e6');
      g.restore();
    }
    g.fillStyle = '#64748b'; g.beginPath(); g.roundRect(potX - 88, potY - 92, 176, 92, [8, 8, 22, 22]); g.fill();
    el(potX, potY - 92, 88, 18, '#8cc44f');
    // Bubbling green peas on soup surface
    [-46, -16, 18, 48].forEach((dx, i) => {
      const bob = Math.sin(now / 260 + i * 1.4) * 4;
      el(potX + dx, potY - 92 + bob, 11, 9, '#b5e374');
    });

    // Center-Right: Salted Cucumber Osmosis Bowl!
    const bx = 1045, by = GY - 155;
    // Glass bowl with pooled osmosis water rising as S.cucumberSalt -> 1!
    g.fillStyle = 'rgba(186, 230, 253, 0.36)';
    g.beginPath(); g.arc(bx, by - 58, 78, 0, Math.PI); g.closePath(); g.fill();
    if (S.cucumberSalt > 0.02) {
      g.save();
      g.beginPath(); g.arc(bx, by - 58, 73, 0, Math.PI); g.clip();
      const wh = 48 * S.cucumberSalt;
      g.fillStyle = 'rgba(125, 211, 252, 0.72)';
      g.fillRect(bx - 80, by - wh + 14, 160, wh + 10);
      g.restore();
    }
    // Cucumber slices shrinking slightly as salt pulls out water!
    const shrink = 1 - S.cucumberSalt * 0.24;
    [-34, -10, 14, 36].forEach((dx, i) => {
      el(bx + dx, by - 46 + (i % 2) * 12, 20 * shrink, 13 * shrink, '#4d9a4c', (i - 1.5) * 0.25);
      el(bx + dx, by - 46 + (i % 2) * 12, 13 * shrink, 8 * shrink, '#c9f0b4', (i - 1.5) * 0.25);
    });
    // Salt crystals glittering on top
    if (S.cucumberSalt > 0.05) {
      for (let i = 0; i < 12; i++) el(bx - 42 + (i * 19) % 86, by - 64 + (i * 11) % 26, 2.8, 2.8, '#ffffff');
    }
    g.strokeStyle = 'rgba(255,255,255,0.68)'; g.lineWidth = 4;
    g.beginPath(); g.arc(bx, by - 58, 78, 0, Math.PI); g.stroke();
    // Salt shaker next to bowl
    g.fillStyle = '#f8fafc'; g.beginPath(); g.roundRect(bx + 102, by - 54, 28, 54, 7); g.fill();
    g.fillStyle = '#94a3b8'; g.beginPath(); g.roundRect(bx + 100, by - 64, 32, 12, 4); g.fill();
  }

  // ── WORLD 7: Leaf House Settlement & 3-Row Pea Field (Segments 4 & 6, Dynamic Time-of-Day!) ──
  function rgbLerp(c1, c2, t) {
    const r = Math.round(lerp(c1[0], c2[0], t));
    const gr = Math.round(lerp(c1[1], c2[1], t));
    const b = Math.round(lerp(c1[2], c2[2], t));
    return `rgb(${r},${gr},${b})`;
  }

  function drawWorldFarm(now) {
    // S.tod: 0.30 = bright morning/day, 0.78 = golden amber sunset, 1.0 = twilight night
    const sunMix = clamp((S.tod - 0.36) / 0.42);
    const nightMix = clamp((S.tod - 0.76) / 0.24);
    const topCol = nightMix > 0.01
      ? rgbLerp([186, 102, 118], [26, 24, 68], nightMix)
      : rgbLerp([96, 178, 224], [186, 102, 118], sunMix);
    const midCol = nightMix > 0.01
      ? rgbLerp([244, 166, 114], [74, 58, 118], nightMix)
      : rgbLerp([184, 228, 238], [244, 166, 114], sunMix);
    const botCol = nightMix > 0.01
      ? rgbLerp([255, 214, 148], [116, 86, 138], nightMix)
      : rgbLerp([242, 238, 208], [255, 214, 148], sunMix);

    const sky = g.createLinearGradient(0, -180, 0, GY);
    sky.addColorStop(0, topCol); sky.addColorStop(0.62, midCol); sky.addColorStop(1, botCol);
    g.fillStyle = sky; g.fillRect(-600, -400, 3120, 1800);

    // Stars emerge during twilight
    if (nightMix > 0.08) {
      STARS.forEach((s) => {
        const a = nightMix * (0.4 + 0.6 * Math.abs(Math.sin(now / 740 + s.ph)));
        el(s.x, s.y, s.r, s.r, `rgba(255,244,214,${a.toFixed(2)})`);
      });
    }

    // Arcing Sun / Sunset Disc
    const sunX = lerp(340, 1520, clamp((S.tod - 0.2) / 0.72));
    const sunY = 420 - Math.sin(clamp((S.tod - 0.12) / 0.8) * Math.PI) * 280;
    if (nightMix < 0.85) {
      const sa = 1 - nightMix;
      glow(sunX, sunY, 320, sunMix > 0.4 ? '#ffae66' : '#fff0b2', 0.82 * sa);
      el(sunX, sunY, 68, 68, sunMix > 0.4 ? '#ffb868' : '#fde283');
    }

    for (let i = 0; i < 4; i++) {
      const cx = ((now / 48 + i * 560) % 2700) - 350;
      g.save(); g.globalAlpha = 0.85 - nightMix * 0.55;
      drawCloud(cx, 150 + (i % 2) * 65, 1.15);
      g.restore();
    }

    // Rolling hills tinted by time of day
    const hill1 = nightMix > 0.01 ? rgbLerp([148, 146, 102], [58, 76, 86], nightMix) : rgbLerp([166, 206, 144], [148, 146, 102], sunMix);
    const hill2 = nightMix > 0.01 ? rgbLerp([128, 134, 86], [46, 66, 74], nightMix) : rgbLerp([142, 192, 114], [128, 134, 86], sunMix);
    [[-200, 240], [660, 315], [1560, 265], [2280, 300]].forEach(([hx, hh]) => {
      g.fillStyle = hill1; g.beginPath(); g.moveTo(hx - 820, GY - 60); g.quadraticCurveTo(hx, GY - hh - 150, hx + 820, GY - 60); g.closePath(); g.fill();
    });
    [[-120, 175], [960, 165], [1820, 195]].forEach(([hx, hh]) => {
      g.fillStyle = hill2; g.beginPath(); g.moveTo(hx - 820, GY - 50); g.quadraticCurveTo(hx, GY - hh - 125, hx + 820, GY - 50); g.closePath(); g.fill();
    });

    // Meadow ground
    const gnd = nightMix > 0.01 ? rgbLerp([124, 142, 82], [44, 68, 66], nightMix) : rgbLerp([138, 190, 102], [124, 142, 82], sunMix);
    g.fillStyle = gnd; g.fillRect(-600, GY - 105, 3120, 760);

    // Transplanted Pierent Leaf House on the left hill!
    if (S.houseAlpha > 0.02) {
      g.save(); g.globalAlpha = S.houseAlpha;
      // Soft chimney hearth puffs
      for (let i = 0; i < 3; i++) {
        const ph = ((now / 2200 + i * 0.33) % 1);
        g.save(); g.globalAlpha *= (1 - ph) * 0.45;
        el(365 + ph * 45, GY - 480 - ph * 110, 18 + ph * 22, 14 + ph * 16, '#fff3dc');
        g.restore();
      }
      drawLeafHouse(330, GY - 56 + S.houseDropY, 1.38, '#588d67', '#467454', -0.02);
      g.restore();
    }

    // Wooden Garden Fence in back
    g.fillStyle = '#9a714f';
    g.fillRect(580, GY - 118, 860, 10); g.fillRect(580, GY - 90, 860, 10);
    for (let x = 600; x <= 1420; x += 90) g.fillRect(x, GY - 134, 16, 62);

    // 3 Rows of Pea Garden Beds (Growing from 0 -> 1!)
    const rows = [
      { y: GY - 42, x0: 660, cnt: 5, sc: 0.72 },
      { y: GY - 10, x0: 630, cnt: 6, sc: 0.85 },
      { y: GY + 24, x0: 600, cnt: 6, sc: 0.96 }
    ];
    rows.forEach((row, rIdx) => {
      // Tilled dark soil bed
      el(row.x0 + row.cnt * 64, row.y + 8, row.cnt * 76, 15, '#6e4e38');
      for (let i = 0; i < row.cnt; i++) {
        const px = row.x0 + i * 128;
        const gProg = clamp((S.farmGrow - rIdx * 0.06 - i * 0.015) * 1.25);
        if (gProg < 0.03) {
          // Planted seed mound
          el(px, row.y + 2, 10, 5, '#593d2b');
          continue;
        }
        // Bamboo trellis stake
        if (gProg > 0.25) tube([px, row.y + 4], [px, row.y - 210 * row.sc * clamp(gProg * 1.2)], 5, 4, '#c4a673');
        const vh = 205 * row.sc * gProg;
        const sw = Math.sin(now / 1100 + i + rIdx) * 6 * gProg;
        g.strokeStyle = '#6da84b'; g.lineWidth = 6 * row.sc; g.lineCap = 'round';
        g.beginPath(); g.moveTo(px, row.y + 2); g.quadraticCurveTo(px + sw, row.y - vh * 0.5, px + sw * 1.2, row.y - vh); g.stroke();
        // Leaves
        const nLeaves = Math.floor(gProg * 5);
        for (let l = 1; l <= nLeaves; l++) {
          const lt = l / 5.2, dir = l % 2 ? 1 : -1;
          el(px + sw * lt + dir * 18 * row.sc, row.y - vh * lt, 18 * row.sc, 8 * row.sc, l % 2 ? '#84be5a' : '#6fa848', dir * -0.35);
        }
        // Purple & White Mendelian Pea Blossoms!
        if (gProg > 0.65) {
          const fSc = clamp((gProg - 0.65) / 0.25) * 0.62 * row.sc;
          if ((i + rIdx) % 3 === 0) {
            // White pea flower
            g.save(); g.translate(px + 16 * row.sc, row.y - vh * 0.84); g.scale(fSc, fSc);
            el(0, -10, 16, 14, '#fffdf5'); el(-9, 2, 10, 11, '#f4f0e0', -0.3); el(9, 2, 10, 11, '#f4f0e0', 0.3);
            g.restore();
          } else {
            drawPeaFlower(px + 16 * row.sc, row.y - vh * 0.84, fSc, 0.15);
          }
        }
        // Plump Hanging Pods!
        if (gProg > 0.82) {
          const pSc = clamp((gProg - 0.82) / 0.18) * 0.58 * row.sc;
          drawHangingPod(px - 15 * row.sc, row.y - vh * 0.58, pSc, -0.18);
        }
      }
    });

    // Wooden Crate with Open Ancient Book on right side of field (foreshadows Segment 7!)
    const cx = 1585, cy = GY + 6;
    g.fillStyle = '#8b6240'; g.beginPath(); g.roundRect(cx - 72, cy - 84, 144, 84, 8); g.fill();
    g.strokeStyle = '#69472c'; g.lineWidth = 4; g.strokeRect(cx - 64, cy - 76, 128, 68);
    // Open book resting on crate
    g.fillStyle = '#7a3f33'; g.beginPath(); g.roundRect(cx - 58, cy - 96, 116, 16, 4); g.fill();
    g.fillStyle = '#f6ebd0'; g.beginPath(); g.moveTo(cx, cy - 94); g.quadraticCurveTo(cx - 28, cy - 110, cx - 54, cy - 98); g.lineTo(cx - 54, cy - 86); g.lineTo(cx + 54, cy - 86); g.lineTo(cx + 54, cy - 98); g.quadraticCurveTo(cx + 28, cy - 110, cx, cy - 94); g.fill();

    // Actors
    ['guo', 'man', 'lian', 'maple'].forEach((k) => drawActor(k, now));

    // Watering shower droplets when S.watering > 0
    if (S.watering > 0.05) {
      g.save(); g.globalAlpha = S.watering;
      g.strokeStyle = '#7dd3fc'; g.lineWidth = 3.5; g.lineCap = 'round';
      for (let i = 0; i < 24; i++) {
        const dp = ((now / 420 + i * 0.13) % 1);
        const wx = 720 + (i * 27) % 340;
        const wy = GY - 230 + dp * 220;
        g.beginPath(); g.moveTo(wx, wy); g.lineTo(wx + 6, wy + 18); g.stroke();
      }
      g.restore();
    }

    // Fluttering Butterfly visiting the purple pea flowers!
    if (S.butterflyAlpha > 0.02) {
      const bx = lerp(520, 1460, S.butterflyT);
      const by = GY - 235 + Math.sin(S.butterflyT * Math.PI * 5) * 44;
      const flap = Math.abs(Math.sin(now / 72));
      g.save(); g.globalAlpha = S.butterflyAlpha;
      g.translate(bx, by);
      el(-12 * flap, -8, 18 * flap, 13, '#f7c244', -0.4);
      el(12 * flap, -8, 18 * flap, 13, '#f7c244', 0.4);
      el(-9 * flap, 8, 12 * flap, 10, '#f09436', 0.3);
      el(9 * flap, 8, 12 * flap, 10, '#f09436', -0.3);
      el(0, 0, 3.5, 13, '#3b2416');
      g.restore();
    }

    // Segment 6: Dried Pea Seeds in Guoguo's Hand & Photo Fan in Lian's Hand
    if (S.seedHandAlpha > 0.05) {
      const [, , w] = getArmPointsWorld('guo', 1);
      g.save(); g.globalAlpha = S.seedHandAlpha;
      [[-10, -8], [4, -12], [14, -4], [-2, 4]].forEach(([dx, dy]) => {
        el(w[0] + dx, w[1] + dy, 8, 8, '#c5be74');
        el(w[0] + dx - 2.5, w[1] + dy - 2.5, 2.5, 2, '#f4f0c4');
      });
      g.restore();
    }
    if (S.photoFanAlpha > 0.05) {
      const [, , w] = getArmPointsWorld('lian', 0);
      g.save(); g.globalAlpha = S.photoFanAlpha;
      [-0.28, -0.05, 0.20].forEach((rot, i) => {
        g.save(); g.translate(w[0] - 8, w[1] - 10); g.rotate(rot);
        g.fillStyle = '#fffdf5'; g.fillRect(-24, -34, 48, 56);
        g.fillStyle = ['#7ec8e3', '#95c972', '#f4b47c'][i]; g.fillRect(-20, -30, 40, 36);
        g.restore();
      });
      g.restore();
    }
  }

  // ── WORLD 8: 35mm Cinema Film Reel Gallery (Segment 5!) ──
  const REEL_FRAMES = [
    { tag: '七上 1-2', title: '複式顯微鏡觀察細胞', bg: '#203a52', icon: 'microscope' },
    { tag: '七上 1-4', title: '植物無「器官系統」', bg: '#254a3c', icon: 'levels' },
    { tag: '七上 2-3', title: '葉綠體光合作用工廠', bg: '#1e4d34', icon: 'photo' },
    { tag: '七上 3-4', title: '心肺雙循環與紅血球', bg: '#4e2436', icon: 'heart' },
    { tag: '七上 4-2', title: '脊髓縮手反射 vs 接尺', bg: '#3e2c59', icon: 'reflex' },
    { tag: '七下 2-2', title: '孟德爾豌豆紫白花遺傳', bg: '#452b54', icon: 'mendel' },
    { tag: '七下 4-3', title: '菜園食物網 10% 能量塔', bg: '#2c4728', icon: 'pyramid' },
    { tag: '七下 5-2', title: '生物多樣性與永續地球', bg: '#1d4356', icon: 'earth' }
  ];

  function drawReelArt(icon, cx, cy, now) {
    if (icon === 'microscope') {
      // Onion skin cell grid with stained nuclei
      for (let r = -1; r <= 1; r++) for (let c = -1; c <= 1; c++) {
        const x = cx + c * 74 + (r % 2) * 18, y = cy + r * 46;
        g.strokeStyle = '#9be3a8'; g.lineWidth = 3; g.strokeRect(x - 34, y - 20, 68, 40);
        el(x + 8, y, 8, 8, '#fde083');
      }
    } else if (icon === 'levels') {
      ['細胞', '組織', '器官', '個體'].forEach((lbl, i) => {
        const x = cx - 105 + i * 70;
        el(x, cy, 24, 24, ['#7dd3fc', '#86efac', '#fde083', '#f9a8d4'][i]);
        g.fillStyle = '#0f172a'; g.font = '800 15px "Noto Sans TC", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(lbl, x, cy + 1);
      });
    } else if (icon === 'photo') {
      el(cx, cy, 92, 54, '#5fa852');
      el(cx - 26, cy - 8, 22, 12, '#86efac'); el(cx + 20, cy + 10, 22, 12, '#86efac');
      glow(cx - 75, cy - 52, 48, '#fde083', 0.85); el(cx - 75, cy - 52, 18, 18, '#fde083');
      g.fillStyle = '#fff'; g.font = '800 16px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('光能 + CO₂ + H₂O → 葡萄糖 + O₂', cx, cy + 68);
    } else if (icon === 'heart') {
      el(cx - 22, cy - 6, 30, 34, '#e11d48'); el(cx + 22, cy - 6, 30, 34, '#2563eb');
      g.strokeStyle = '#fda4af'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy - 2, 68, 0, Math.PI * 2); g.stroke();
      const ang = now / 450;
      el(cx + Math.cos(ang) * 68, cy - 2 + Math.sin(ang) * 68, 9, 9, '#ff5c77');
    } else if (icon === 'reflex') {
      // Steaming hot pot + lightning bolt reflex arc!
      g.fillStyle = '#94a3b8'; g.beginPath(); g.roundRect(cx - 98, cy - 10, 74, 46, 8); g.fill();
      poly([[cx - 10, cy - 20], [cx + 18, cy - 42], [cx + 6, cy - 6], [cx + 38, cy - 16], [cx - 2, cy + 28], [cx + 8, cy - 2]], '#fde047');
      g.fillStyle = '#f8fafc'; g.font = '800 16px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('脊髓瞬間縮手 ⚡', cx + 56, cy + 44);
    } else if (icon === 'mendel') {
      drawPeaFlower(cx - 56, cy - 8, 1.35, -0.1);
      g.save(); g.translate(cx + 56, cy - 8); g.scale(1.35, 1.35);
      el(0, -14, 18, 16, '#fffdf5'); el(-11, 2, 11, 13, '#efeae0', -0.35); el(11, 2, 11, 13, '#efeae0', 0.35);
      g.restore();
      g.fillStyle = '#fde68a'; g.font = '800 17px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('Tt × Tt → 3 : 1', cx, cy + 56);
    } else if (icon === 'pyramid') {
      const cols = ['#84cc16', '#facc15', '#fb923c', '#f87171'];
      const lbls = ['豌豆 100%', '菜青蟲 10%', '麻雀 1%', '老鷹 0.1%'];
      for (let i = 0; i < 4; i++) {
        const w = 115 - i * 24, y = cy + 46 - i * 32;
        poly([[cx - w, y], [cx + w, y], [cx + w - 18, y - 28], [cx - w + 18, y - 28]], cols[i]);
        g.fillStyle = '#0f172a'; g.font = '800 13.5px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
        g.fillText(lbls[i], cx, y - 10);
      }
    } else {
      drawEarthGlobe(cx, cy, 56, now);
    }
  }

  function drawWorldFilmReel(now) {
    // Warm darkroom screening backdrop
    const bg = g.createRadialGradient(TX, 400, 80, TX, 460, 1150);
    bg.addColorStop(0, '#3e2948'); bg.addColorStop(0.65, '#1e1429'); bg.addColorStop(1, '#100a18');
    g.fillStyle = bg; g.fillRect(-600, -400, 3120, 1800);

    // Spinning Cinema Projector Reels in top corners
    [[210, 150, 1], [1710, 150, -1]].forEach(([rx, ry, dir]) => {
      g.save(); g.translate(rx, ry); g.rotate((now / 1200) * dir);
      g.strokeStyle = 'rgba(246, 198, 103, 0.35)'; g.lineWidth = 10;
      g.beginPath(); g.arc(0, 0, 86, 0, Math.PI * 2); g.stroke();
      for (let i = 0; i < 4; i++) {
        g.rotate(Math.PI / 2);
        el(42, 0, 18, 18, 'rgba(246, 198, 103, 0.22)');
      }
      g.restore();
    });

    // Giant Horizontal 35mm Cinema Filmstrip Band!
    const bandY = 230, bandH = 380;
    g.fillStyle = '#120f17'; g.fillRect(-400, bandY, 2720, bandH);
    // Sprocket holes moving with S.reelPos
    const scrollPx = S.reelPos * 2380;
    for (let sx = -400 - (scrollPx % 64); sx < 2400; sx += 64) {
      g.fillStyle = '#efe2c6';
      g.beginPath(); g.roundRect(sx, bandY + 14, 34, 20, 4); g.fill();
      g.beginPath(); g.roundRect(sx, bandY + bandH - 34, 34, 20, 4); g.fill();
    }

    // Filmstrip Frames (Illustrated Curriculum Frames + Any Live Captured Polaroids!)
    const fw = 360, fh = 282, gap = 42;
    const baseX = 240 - scrollPx;
    REEL_FRAMES.forEach((fr, idx) => {
      const fx = baseX + idx * (fw + gap);
      const fy = bandY + 49;
      if (fx + fw < -200 || fx > 2120) return;
      const isFocus = Math.round(S.reelFocus) === idx;
      g.save();
      if (isFocus) glow(fx + fw / 2, fy + fh / 2, 240, '#f6c667', 0.45);
      g.fillStyle = fr.bg; g.beginPath(); g.roundRect(fx, fy, fw, fh, 12); g.fill();
      g.strokeStyle = isFocus ? '#fde047' : 'rgba(255,244,218,0.45)'; g.lineWidth = isFocus ? 6 : 3; g.stroke();
      // Frame number + tag
      g.fillStyle = 'rgba(0,0,0,0.45)'; g.beginPath(); g.roundRect(fx + 14, fy + 12, 108, 28, 14); g.fill();
      g.fillStyle = '#fde68a'; g.font = '800 16px "Noto Sans TC", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(`#${String(idx * 7 + 1).padStart(2, '0')} ${fr.tag}`, fx + 68, fy + 26);
      // Bespoke science illustration
      drawReelArt(fr.icon, fx + fw / 2, fy + fh / 2 - 4, now);
      // Caption strip
      g.fillStyle = 'rgba(14, 10, 22, 0.72)'; g.fillRect(fx, fy + fh - 44, fw, 44);
      g.fillStyle = '#fff'; g.font = '800 20px "Noto Sans TC", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(fr.title, fx + fw / 2, fy + fh - 22);
      g.restore();
    });

    // Subtle darkroom wooden floor & characters watching the film reel!
    g.fillStyle = '#241932'; g.fillRect(-600, GY - 15, 3120, 420);
    ['guo', 'man', 'lian', 'maple'].forEach((k) => drawActor(k, now));
  }

  // ── WORLD 9: Midnight Quietude, Climbing Pea Vine Lighting 4 Gems & Golden Dawn Finale (Segment 7!) ──
  function drawWorldNightBookVine(now) {
    const d = S.dawn; // 0 = starry midnight, 1 = golden rose morning
    const topC = rgbLerp([14, 16, 48], [108, 174, 226], d);
    const midC = rgbLerp([38, 34, 84], [244, 194, 164], d);
    const botC = rgbLerp([64, 54, 102], [255, 240, 198], d);
    const sky = g.createLinearGradient(0, -180, 0, GY);
    sky.addColorStop(0, topC); sky.addColorStop(0.62, midC); sky.addColorStop(1, botC);
    g.fillStyle = sky; g.fillRect(-600, -400, 3120, 1800);

    // Stars fade as dawn rises
    if (d < 0.85) {
      STARS.forEach((s) => {
        const a = (1 - d) * (0.45 + 0.55 * Math.abs(Math.sin(now / 720 + s.ph)));
        el(s.x, s.y, s.r, s.r, `rgba(255,244,218,${a.toFixed(2)})`);
      });
    }

    // Rising Dawn Sun behind hills!
    if (d > 0.05) {
      const sy = lerp(GY - 30, 260, d);
      glow(TX, sy, 460 * d, '#ffe49e', 0.85 * d);
      el(TX, sy, 86 * d, 86 * d, '#fff1b8');
    } else {
      // Crescent moon at midnight
      glow(1560, 170, 190, '#fff2c4', 0.32);
      el(1560, 170, 56, 56, '#fbf0cc');
      el(1582, 156, 48, 48, topC);
    }

    // Rolling hills & cozy Leaf House in background
    const hc = rgbLerp([34, 54, 62], [148, 196, 120], d);
    g.fillStyle = hc; g.fillRect(-600, GY - 150, 3120, 820);
    drawLeafHouse(310, GY - 120, 1.15, d > 0.4 ? '#5c9168' : '#3a6258', d > 0.4 ? '#4b7a56' : '#2d4f48', -0.02);

    // Hero Wooden Crate & Close-Up Open Ancient Pierent Book in Center!
    const bx = TX, by = GY - 30;
    g.fillStyle = rgbLerp([76, 52, 38], [148, 102, 68], d);
    g.beginPath(); g.roundRect(bx - 390, by - 120, 780, 210, 14); g.fill();
    g.strokeStyle = rgbLerp([54, 36, 26], [112, 74, 48], d); g.lineWidth = 6;
    g.strokeRect(bx - 372, by - 104, 744, 178);

    // Open Leather Book Cover & Large Cream Parchment Spread!
    g.fillStyle = '#6c342a';
    g.beginPath(); g.roundRect(bx - 320, by - 390, 640, 300, 14); g.fill();
    // Left & Right Parchment Pages
    g.fillStyle = rgbLerp([224, 210, 178], [250, 240, 214], d);
    g.beginPath(); g.roundRect(bx - 300, by - 374, 294, 268, 8); g.fill();
    g.fillStyle = rgbLerp([212, 197, 164], [244, 232, 202], d);
    g.beginPath(); g.roundRect(bx + 6, by - 374, 294, 268, 8); g.fill();
    // Center book spine shadow
    g.fillStyle = 'rgba(72, 42, 28, 0.25)'; g.fillRect(bx - 8, by - 374, 16, 268);

    // 4 Faded Gem Outlines inside the Open Book Pages!
    const pageGems = [
      { x: bx - 210, y: by - 260, name: '長明石', sub: '光合能量', col: '#ffdf78' },
      { x: bx - 88,  y: by - 210, name: '無影石', sub: '感應恆定', col: '#8ff0e4' },
      { x: bx + 92,  y: by - 210, name: '流轉石', sub: '遺傳循環', col: '#7ec8ff' },
      { x: bx + 214, y: by - 260, name: '沉眠石', sub: '休眠適應', col: '#f5b57c' }
    ];
    pageGems.forEach((pg, i) => {
      const bl = S.gemBloom[i] || 0;
      g.save();
      if (bl > 0.02) {
        glow(pg.x, pg.y, 118 * bl, pg.col, 0.85 * bl);
      }
      // Dashed ancient outline
      g.strokeStyle = bl > 0.2 ? pg.col : 'rgba(110, 82, 58, 0.55)';
      g.lineWidth = bl > 0.2 ? 4 : 2.5;
      g.setLineDash(bl > 0.6 ? [] : [6, 5]);
      g.beginPath(); g.arc(pg.x, pg.y, 38, 0, Math.PI * 2); g.stroke();
      g.setLineDash([]);
      // Glowing botanical blossom blooming right inside the gem outline!
      if (bl > 0.05) {
        g.save(); g.translate(pg.x, pg.y); g.scale(bl, bl);
        for (let p = 0; p < 5; p++) {
          const ang = (p / 5) * Math.PI * 2 + now / 2600;
          el(Math.cos(ang) * 16, Math.sin(ang) * 16, 13, 10, pg.col, ang);
        }
        el(0, 0, 12, 12, '#ffffff');
        g.restore();
      }
      // Ancient ink label + awakened biology meaning!
      g.fillStyle = bl > 0.4 ? '#3b2010' : 'rgba(92, 66, 46, 0.72)';
      g.font = '900 18px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText(pg.name, pg.x, pg.y + 62);
      if (bl > 0.5) {
        g.save(); g.globalAlpha = clamp((bl - 0.5) * 2);
        g.fillStyle = '#5b21b6'; g.font = '800 14.5px "Noto Sans TC", sans-serif';
        g.fillText(pg.sub, pg.x, pg.y + 84);
        g.restore();
      }
      g.restore();
    });

    // Silently Climbing Pea Vine Weaving Across the Open Book! (S.vineProg 0 -> 1)
    if (S.vineProg > 0.02) {
      const pts = [
        [bx - 420, by + 40], [bx - 340, by - 90], [bx - 270, by - 190],
        [bx - 210, by - 260], [bx - 140, by - 245], [bx - 88, by - 210],
        [bx, by - 188], [bx + 92, by - 210], [bx + 155, by - 238], [bx + 214, by - 260], [bx + 285, by - 295]
      ];
      const maxSeg = (pts.length - 1) * S.vineProg;
      g.save();
      g.strokeStyle = '#6db852'; g.lineWidth = 8; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        if (i <= maxSeg) {
          g.lineTo(pts[i][0], pts[i][1]);
        } else if (i - 1 < maxSeg) {
          const frac = maxSeg - (i - 1);
          g.lineTo(lerp(pts[i - 1][0], pts[i][0], frac), lerp(pts[i - 1][1], pts[i][1], frac));
        }
      }
      g.stroke();
      // Little fresh green leaves popping out along the vine
      for (let i = 1; i < Math.floor(maxSeg); i++) {
        const [vx, vy] = pts[i];
        const dir = i % 2 ? 1 : -1;
        el(vx + dir * 16, vy - 12, 16, 8, '#8ad468', dir * -0.4);
      }
      g.restore();
    }

    // Floating fireflies in midnight quietude
    if (d < 0.7) {
      for (let i = 0; i < 16; i++) {
        const fx = 280 + ((i * 117) % 1360) + Math.sin(now / 950 + i) * 32;
        const fy = 260 + ((i * 89) % 480) + Math.cos(now / 820 + i) * 24;
        const fa = (1 - d) * (0.35 + 0.65 * Math.abs(Math.sin(now / 520 + i * 1.4)));
        glow(fx, fy, 24, '#ffe88a', fa);
        el(fx, fy, 4, 4, `rgba(255,250,210,${fa.toFixed(2)})`);
      }
    }

    // Morning Actors (Manman bursts out at dawn!)
    ['guo', 'man', 'lian', 'maple'].forEach((k) => drawActor(k, now));
  }

  // ── Live Polaroid Snapshot & Bottom 35mm Cinema Filmstrip ──
  let pendingSnap = false;
  function capturePolaroid() {
    if (!cv) return;
    const snap = document.createElement('canvas');
    snap.width = 800; snap.height = 450;
    snap.getContext('2d').drawImage(cv, 0, 0, cv.width, cv.height, 0, 0, 800, 450);
    S.photos.push(snap);
  }

  function drawFilmstripOverlay(cw, ch) {
    if (S.stripAlpha < 0.02 || !S.photos.length) return;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = S.stripAlpha;
    const pw = Math.min(cw * 0.17, ch * 0.30);
    const ph = pw * 9 / 16;
    const pad = ph * 0.18;
    const Y = ch - ph - pad * 2 - ch * 0.02;
    // Black 35mm filmstrip track
    g.fillStyle = 'rgba(18, 14, 20, 0.92)';
    g.fillRect(0, Y - pad, cw, ph + pad * 2);
    for (let x = 8; x < cw; x += pad * 2.1) {
      g.fillStyle = '#efe6d2';
      g.beginPath(); g.roundRect(x, Y - pad * 0.74, pad * 1.05, pad * 0.48, 3); g.fill();
      g.beginPath(); g.roundRect(x, Y + ph + pad * 0.24, pad * 1.05, pad * 0.48, 3); g.fill();
    }
    const n = S.photos.length;
    const gap = pw * 0.08;
    const xStart = (cw - (n * pw + (n - 1) * gap)) / 2;
    S.photos.forEach((p, idx) => {
      const tx = xStart + idx * (pw + gap);
      const u = idx === n - 1 ? S.photoFly : 1;
      const startW = cw * 0.72, startH = startW * 9 / 16;
      const curW = lerp(startW, pw, u), curH = lerp(startH, ph, u);
      const curX = lerp((cw - startW) / 2, tx, u), curY = lerp((ch - startH) / 2, Y, u);
      if (u < 0.99) {
        const brd = 14 * (1 - u) + 3;
        g.fillStyle = '#fffdf6';
        g.fillRect(curX - brd, curY - brd, curW + brd * 2, curH + brd * 2.4);
      }
      g.drawImage(p, curX, curY, curW, curH);
    });
    g.restore();
  }

  async function takeSnapshot() {
    if (window.PIERENT_AUDIO) window.PIERENT_AUDIO.SFX.shutter();
    S.photoFly = 0;
    pendingSnap = true;
    await new Promise((r) => setTimeout(r, 60));
    S.flash = 1;
    tween(S, { flash: 0 }, 420, 'out');
    tween(S, { stripAlpha: 1 }, 220, 'out');
    await tween(S, { photoFly: 1 }, 760, 'ease');
    if (window.PIERENT_AUDIO) window.PIERENT_AUDIO.SFX.tick();
  }

  // Convert World Coordinates -> Screen Percentage (for dynamic speech bubble anchor!)
  function worldToPct(wx, wy) {
    const camH = S.cam.w * (H / W);
    const left = S.cam.x - S.cam.w / 2;
    const top = S.cam.y - camH / 2;
    return [((wx - left) / S.cam.w) * 100, ((wy - top) / camH) * 100];
  }

  // External Scene Plugin Registry (used by Season 1 Grade 7 Biology modules!)
  const EXTRA_SCENES = {};
  function registerScene(name, drawFn) { EXTRA_SCENES[name] = drawFn; }
  function getCtx() { return g; }

  function renderLoop(now) {
    for (let i = tweens.length - 1; i >= 0; i--) {
      const tw = tweens[i];
      const u = clamp((now - tw.t0) / tw.ms);
      const e = tw.fn(u);
      for (const k in tw.target) tw.obj[k] = lerp(tw.start[k], tw.target[k], e);
      if (u >= 1) { tweens.splice(i, 1); tw.resolve(); }
    }

    if (cv && g) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = cv.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const cw = Math.round(rect.width * dpr), ch = Math.round(rect.height * dpr);
        if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }

        // Camera projection transform
        const scale = cw / S.cam.w;
        const camH = ch / scale;
        g.setTransform(scale, 0, 0, scale, cw / 2 - S.cam.x * scale, ch / 2 - S.cam.y * scale);

        if (EXTRA_SCENES[S.scene]) EXTRA_SCENES[S.scene](now, { g, S, W, H, GY, TX, lerp, clamp, el, glow, tube, poly, drawActor, drawLeafHouse, drawCloud, drawPeaFlower, drawHangingPod });
        else if (S.scene === 'space') drawWorldSpace(now);
        else if (S.scene === 'earth_wild') drawWorldEarthWild(now);
        else if (S.scene === 'travel_beach') drawWorldBeach(now);
        else if (S.scene === 'travel_snow') drawWorldSnow(now);
        else if (S.scene === 'travel_rain') drawWorldRain(now);
        else if (S.scene === 'travel_kitchen') drawWorldKitchen(now);
        else if (S.scene === 'earth_farm') drawWorldFarm(now);
        else if (S.scene === 'film_reel') drawWorldFilmReel(now);
        else if (S.scene === 'night_book_vine') drawWorldNightBookVine(now);
        else drawWorldPit(now);

        if (pendingSnap) { pendingSnap = false; capturePolaroid(); }

        // Screen-space overlays (filmstrip, poetic finale caption, camera flash, scene fade)
        drawFilmstripOverlay(cw, ch);
        if (S.endCaptionAlpha > 0.02) {
          g.save();
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.globalAlpha = S.endCaptionAlpha;
          const bw = cw * 0.68, bh = ch * 0.16;
          g.fillStyle = 'rgba(20, 12, 32, 0.78)';
          g.beginPath(); g.roundRect((cw - bw) / 2, ch * 0.11, bw, bh, 18); g.fill();
          g.strokeStyle = 'rgba(246, 198, 103, 0.85)'; g.lineWidth = 3; g.stroke();
          g.fillStyle = '#fff5d6'; g.font = `900 ${Math.round(ch * 0.052)}px "Noto Sans TC", sans-serif`;
          g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText('「寶石還沒有找到。——真的嗎？」', cw / 2, ch * 0.19);
          g.restore();
        }
        if (S.flash > 0.01) {
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.fillStyle = `rgba(255, 254, 246, ${S.flash.toFixed(3)})`;
          g.fillRect(0, 0, cw, ch);
        }
        if (S.fade > 0.01) {
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.fillStyle = `rgba(14, 8, 22, ${S.fade.toFixed(3)})`;
          g.fillRect(0, 0, cw, ch);
        }
      }
    }
    requestAnimationFrame(renderLoop);
  }

  function mount(canvasEl) {
    cv = canvasEl;
    g = cv.getContext('2d');
    resetAll();
    requestAnimationFrame(renderLoop);
  }

  window.PIERENT_ENGINE = {
    W, H, GY, TX,
    S, CHAR_UI,
    mount,
    resetAll,
    resetActorsFor,
    clearTweens,
    tween,
    camTo,
    mood,
    gaze,
    lookAtAll,
    hop,
    walkTo,
    aimArm,
    restArm,
    getManPodPos,
    takeSnapshot,
    worldToPct,
    registerScene,
    getCtx
  };
})();
