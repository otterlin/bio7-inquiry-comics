// 皮倫特星球互動探究試片室 v3.0｜第一季《國一上學期生物全冊劇場》六大科學動畫舞台 (theater/engine_s1.js)
// 完整覆蓋七上生物 Ch1～Ch6（15 單元核心原理與高頻迷思動態視覺化）

(function () {
  const E = window.PIERENT_ENGINE;
  if (!E || !E.registerScene) return;

  // Shared Lab Room Backdrop (Cozy Earth Leaf-House Science Observatory)
  function drawLabRoom(now, ctx, accentTop, accentMid, titleTxt) {
    const { g, GY, TX, el, glow, drawActor } = ctx;
    const bg = g.createLinearGradient(0, -160, 0, GY + 180);
    bg.addColorStop(0, accentTop);
    bg.addColorStop(0.65, accentMid);
    bg.addColorStop(1, '#1a2033');
    g.fillStyle = bg; g.fillRect(-600, -400, 3120, 1800);

    // Subtle scientific coordinate grid
    g.save();
    g.strokeStyle = 'rgba(255, 255, 255, 0.05)'; g.lineWidth = 2;
    for (let x = -200; x <= 2120; x += 80) { g.beginPath(); g.moveTo(x, -100); g.lineTo(x, GY); g.stroke(); }
    for (let y = 0; y <= GY; y += 80) { g.beginPath(); g.moveTo(-200, y); g.lineTo(2120, y); g.stroke(); }
    g.restore();

    // Warm wooden observatory floor
    g.fillStyle = '#3b2e2a'; g.fillRect(-600, GY - 48, 3120, 560);
    g.fillStyle = '#52403a'; g.fillRect(-600, GY - 48, 3120, 14);

    // Large Glowing Science Holo-Board Frame in Center!
    glow(TX, 385, 560, '#7dd3fc', 0.14);
    g.fillStyle = 'rgba(13, 21, 42, 0.88)';
    g.beginPath(); g.roundRect(230, 118, 1460, 520, 26); g.fill();
    g.strokeStyle = 'rgba(246, 198, 103, 0.65)'; g.lineWidth = 5; g.stroke();

    // Board top title bar
    g.fillStyle = 'rgba(246, 198, 103, 0.14)';
    g.beginPath(); g.roundRect(250, 134, 1420, 48, 14); g.fill();
    g.fillStyle = '#fde68a'; g.font = '900 26px "Noto Sans TC", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(titleTxt, TX, 158);
  }

  function badge(g, x, y, w, h, bg, fg, text, font = '800 20px "Noto Sans TC", sans-serif') {
    g.fillStyle = bg; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h / 2); g.fill();
    g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, x, y + 1);
  }

  function arrow(g, x1, y1, x2, y2, col, lw = 6) {
    const ang = Math.atan2(y2 - y1, x2 - x1);
    g.strokeStyle = col; g.fillStyle = col; g.lineWidth = lw; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    g.beginPath();
    g.moveTo(x2, y2);
    g.lineTo(x2 - Math.cos(ang - 0.45) * 18, y2 - Math.sin(ang - 0.45) * 18);
    g.lineTo(x2 - Math.cos(ang + 0.45) * 18, y2 - Math.sin(ang + 0.45) * 18);
    g.closePath(); g.fill();
  }

  // =========================================================================
  // S1-EP01: Ch1 生命現象、科學方法（單一操縱變因）與複式／解剖顯微鏡
  // =========================================================================
  E.registerScene('s1_ch1_lab', (now, ctx) => {
    const { g, S, TX, el, glow, tube, poly, lerp, clamp, drawActor, drawPeaFlower } = ctx;
    const mode = Math.round(S.s1Mode);
    const titles = [
      'Ch1｜四大生命現象 × 綠豆發芽「單一操縱變因」對照實驗',
      'Ch1｜複式顯微鏡倒立平面像（b → q）＆ 偏哪移哪法則',
      'Ch1｜複式顯微鏡 vs 解剖顯微鏡（立體正立像）終極對照'
    ];
    drawLabRoom(now, ctx, '#142442', '#1f3a5f', titles[mode] || titles[0]);

    if (mode === 0) {
      // Left: 4 Life Phenomena Pills vs Rolling Pebble
      badge(g, 460, 224, 340, 42, '#166534', '#dcfce7', '🌱 生物四大生命現象');
      const pills = ['⚡ 代謝', '📈 生長', '👀 感應', '🌸 繁殖'];
      pills.forEach((p, i) => {
        const px = 375 + (i % 2) * 170, py = 290 + Math.floor(i / 2) * 62;
        badge(g, px, py, 152, 44, 'rgba(34,197,94,0.22)', '#86efac', p, '800 22px "Noto Sans TC", sans-serif');
      });
      // Rolling pebble (non-living)
      const rx = 430 + Math.sin(now / 600) * 55;
      el(rx, 468, 42, 28, '#94a3b8'); el(rx - 10, 460, 14, 8, '#cbd5e1');
      badge(g, 460, 535, 340, 38, 'rgba(239,68,68,0.22)', '#fca5a5', '🪨 鵝卵石滾動＝外力非生命', '800 18px "Noto Sans TC", sans-serif');

      // Right: 3 Mung Bean Petri Dishes (Single Manipulated Variable!)
      badge(g, 1180, 224, 620, 42, '#1e40af', '#dbeafe', '🔬 實驗組 vs 對照組：操縱變因「只能有 1 個」');
      const dishes = [
        { x: 860,  lbl: '甲組：照光＋給水', sprout: 1.0,  col: '#86efac', tag: '對照基準' },
        { x: 1180, lbl: '乙組：黑暗＋給水', sprout: 0.92, col: '#fde047', tag: '只改光照（單一變因✓）' },
        { x: 1500, lbl: '丙組：照光＋無水', sprout: 0.04, col: '#fca5a5', tag: '缺水不萌發' }
      ];
      dishes.forEach((d, idx) => {
        const sp = d.sprout * clamp(S.s1Prog);
        // Dish base
        el(d.x, 488, 108, 26, 'rgba(148,163,184,0.45)');
        el(d.x, 482, 96, 18, idx === 2 ? '#a1887f' : '#38bdf8');
        // 3 beans + growing sprouts
        [-36, 0, 36].forEach((bx, bi) => {
          el(d.x + bx, 476, 12, 9, '#4d7c0f');
          if (sp > 0.05) {
            const h = (110 + (bi % 2) * 24) * sp;
            tube([d.x + bx, 472], [d.x + bx + Math.sin(now / 700 + bi) * 6, 472 - h], 6, 4, d.col);
            el(d.x + bx - 12, 472 - h, 14, 7, d.col, -0.4);
            el(d.x + bx + 12, 472 - h, 14, 7, d.col, 0.4);
          }
        });
        g.fillStyle = '#f8fafc'; g.font = '800 20px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
        g.fillText(d.lbl, d.x, 542);
        g.fillStyle = d.col; g.font = '700 17px "Noto Sans TC", sans-serif';
        g.fillText(d.tag, d.x, 576);
      });
    } else if (mode === 1) {
      // Compound Microscope: Slide 'b' -> Inverted Image 'q' moving from Top-Right to Center!
      // Left: Glass Slide showing 'b'
      g.fillStyle = 'rgba(186, 230, 253, 0.25)'; g.beginPath(); g.roundRect(350, 330, 340, 130, 12); g.fill();
      g.strokeStyle = '#7dd3fc'; g.lineWidth = 4; g.stroke();
      g.fillStyle = '#ffffff'; g.font = '900 96px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('b', 520, 395);
      badge(g, 520, 276, 280, 40, '#1e3a8a', '#e0f2fe', '載玻片實物：正立「b」');
      badge(g, 520, 515, 310, 42, '#78350f', '#fde68a', '⚠️ 偏哪移哪：玻片往「右上」推！', '800 18px "Noto Sans TC", sans-serif');
      arrow(g, 710, 395, 835, 395, '#f6c667', 8);

      // Right: Glowing Circular Microscope Field of View
      const cx = 1140, cy = 405, r = 185;
      glow(cx, cy, r + 40, '#bae6fd', 0.35);
      g.save();
      g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2);
      g.fillStyle = '#f8fafc'; g.fill(); g.clip();
      // Crosshair
      g.strokeStyle = 'rgba(148,163,184,0.45)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(cx - r, cy); g.lineTo(cx + r, cy); g.moveTo(cx, cy - r); g.lineTo(cx, cy + r); g.stroke();
      // 'q' moves from top-right (cx+85, cy-72) smoothly to center (cx, cy) as S.s1Prog -> 1!
      const qx = lerp(cx + 86, cx, clamp(S.s1Prog));
      const qy = lerp(cy - 72, cy, clamp(S.s1Prog));
      g.fillStyle = '#1e293b'; g.font = `900 ${Math.round(lerp(96, 138, clamp(S.s1Prog2)))}px Georgia, serif`;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('q', qx, qy);
      g.restore();
      g.strokeStyle = '#334155'; g.lineWidth = 12; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();

      // Right callouts
      badge(g, 1490, 310, 310, 44, '#0f766e', '#ccfbf1', '上下左右皆顛倒 (b → q)');
      badge(g, 1490, 385, 310, 44, '#b45309', '#fef3c7', '高倍鏡：視野變暗變小');
      badge(g, 1490, 460, 310, 44, '#9f1239', '#ffe4e6', '高倍鏡只能轉「細調節輪」');
    } else {
      // Mode 2: Compound vs Dissecting Microscope Side-by-Side
      // Left: Compound (2D thin onion skin, inverted)
      g.fillStyle = 'rgba(30, 58, 138, 0.35)'; g.beginPath(); g.roundRect(310, 215, 590, 385, 18); g.fill();
      badge(g, 605, 254, 420, 42, '#2563eb', '#fff', '🔬 複式顯微鏡（平面・上下左右顛倒）');
      for (let rr = 0; rr < 3; rr++) for (let cc = 0; cc < 4; cc++) {
        const x = 445 + cc * 105 + (rr % 2) * 20, y = 340 + rr * 60;
        g.strokeStyle = '#93c5fd'; g.lineWidth = 3; g.strokeRect(x - 46, y - 24, 92, 48);
        el(x + 12, y, 8, 8, '#fde047');
      }
      g.fillStyle = '#e0f2fe'; g.font = '800 20px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('適用：薄而透光標本（洋蔥表皮、血球、草履蟲）', 605, 560);

      // Right: Dissecting Microscope (3D upright pea flower!)
      g.fillStyle = 'rgba(22, 101, 52, 0.35)'; g.beginPath(); g.roundRect(990, 215, 620, 385, 18); g.fill();
      badge(g, 1300, 254, 440, 42, '#16a34a', '#fff', '🦋 解剖顯微鏡（3D 立體・與實物同向正立）');
      glow(1300, 405, 135, '#d8b4fe', 0.35);
      drawPeaFlower(1300, 412, 3.4 + Math.sin(now / 700) * 0.15, Math.sin(now / 1100) * 0.08);
      g.fillStyle = '#dcfce7'; g.font = '800 20px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('適用：不透光厚標本（花朵、昆蟲翅膀、葉表毛）', 1300, 560);
    }

    ['guo', 'man', 'lian', 'maple'].forEach((k) => drawActor(k, now));
  });

  // =========================================================================
  // S1-EP02: Ch2 動植物細胞基地 × 擴散與滲透作用 × 生物體組成層次
  // =========================================================================
  E.registerScene('s1_ch2_cell', (now, ctx) => {
    const { g, S, TX, el, glow, lerp, clamp, drawActor } = ctx;
    const mode = Math.round(S.s1Mode);
    const titles = [
      'Ch2｜動植物細胞雙基地對照（洋蔥表皮有壁無葉綠體！）',
      'Ch2｜擴散動態平衡 × 紅血球泡清水脹破 vs 植物細胞有壁不破',
      'Ch2｜生命積木塔：動物 5 層次 vs 植物 4 層次（無器官系統！）'
    ];
    drawLabRoom(now, ctx, '#132a2e', '#1c444d', titles[mode] || titles[0]);

    if (mode === 0) {
      // Left: Animal Cell (Oral epithelial)
      const ax = 590, ay = 408;
      el(ax, ay, 210, 148, '#fda4af');
      el(ax, ay, 198, 136, '#ffe4e6');
      el(ax - 22, ay - 10, 46, 42, '#9f1239'); // Nucleus
      // Mitochondria
      el(ax + 86, ay - 42, 34, 18, '#ea580c', 0.3);
      el(ax - 95, ay + 52, 32, 17, '#ea580c', -0.4);
      badge(g, ax, 224, 340, 40, '#be123c', '#fff', '🐾 動物細胞（無細胞壁・無葉綠體）');
      g.fillStyle = '#fff'; g.font = '800 18px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('細胞核（DNA）', ax - 22, ay - 6);
      g.fillStyle = '#7c2d12'; g.fillText('⚡ 粒線體', ax + 88, ay - 68);
      g.fillStyle = '#fda4af'; g.fillText('細胞膜（控制進出）＋ 細胞質', ax, 588);

      // Right: Plant Cell (Hexagonal wall + Large vacuole + Optional chloroplasts)
      const px = 1310, py = 408;
      g.fillStyle = '#15803d'; g.beginPath(); g.roundRect(px - 225, py - 146, 450, 292, 34); g.fill();
      g.fillStyle = '#dcfce7'; g.beginPath(); g.roundRect(px - 205, py - 128, 410, 256, 26); g.fill();
      // Large Central Vacuole
      el(px + 25, py + 10, 128, 76, '#bae6fd');
      g.fillStyle = '#0369a1'; g.font = '800 19px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('💧 大型液胞', px + 25, py + 12);
      // Nucleus
      el(px - 115, py - 42, 40, 36, '#7c3aed');
      g.fillStyle = '#fff'; g.font = '800 16px "Noto Sans TC", sans-serif'; g.fillText('細胞核', px - 115, py - 40);
      // Chloroplasts fade out when highlighting Onion Epidermal Cell (S.s1Prog2 -> 1)!
      const chAlpha = 1 - clamp(S.s1Prog2);
      if (chAlpha > 0.05) {
        g.save(); g.globalAlpha = chAlpha;
        [[-110, 68], [135, -72], [-25, -86]].forEach(([dx, dy]) => el(px + dx, py + dy, 34, 18, '#16a34a', 0.2));
        g.restore();
      }
      badge(g, px, 224, 420, 40, '#15803d', '#fff', S.s1Prog2 > 0.5 ? '🧅 洋蔥表皮細胞：有細胞壁・無葉綠體！' : '🌿 葉肉植物細胞（壁＋大液胞＋葉綠體）');
      g.fillStyle = '#86efac'; g.font = '800 18px "Noto Sans TC", sans-serif'; g.fillText('外層堅固「細胞壁」支撐保護', px, 588);
    } else if (mode === 1) {
      // Left: Red Ink Diffusion -> Dynamic Equilibrium
      g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.roundRect(300, 250, 440, 310, 18); g.fill();
      g.strokeStyle = '#7dd3fc'; g.lineWidth = 4; g.stroke();
      badge(g, 520, 220, 380, 38, '#0369a1', '#e0f2fe', '💧 擴散作用：達動態平衡仍持續雙向移動');
      const spread = clamp(S.s1Prog);
      for (let i = 0; i < 36; i++) {
        const ang = i * 2.399 + now / 1200;
        const rad = (12 + ((i * 19) % 145)) * (0.15 + 0.85 * spread);
        const mx = 520 + Math.cos(ang) * rad * 1.15;
        const my = 405 + Math.sin(ang) * rad * 0.72;
        el(mx, my, 9, 9, '#fb7185');
      }
      g.fillStyle = '#fde68a'; g.font = '800 18px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText(spread > 0.7 ? '均勻後分子依然四處碰撞運動！' : '高濃度 → 低濃度自然擴散（免耗能）', 520, 588);

      // Right: RBC vs Plant Cell in Pure Water (Hypotonic) vs Concentrated Salt (Hypertonic)
      const isSalt = S.s1Val < 0; // <0: salt water (shrink), >0: pure water (swell/burst!)
      const p = clamp(S.s1Prog2);
      badge(g, 1220, 220, 580, 38, isSalt ? '#b45309' : '#0f766e', '#fff', isSalt ? '🧂 泡濃鹽水（高張）：水分滲出細胞萎縮' : '💧 泡清水（低張）：紅血球脹破 vs 植物細胞不破！');

      // RBC
      const rbcX = 1020, rbcY = 415;
      if (!isSalt && p > 0.75) {
        // Bursting RBC fragments!
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          el(rbcX + Math.cos(a) * (76 + (p - 0.75) * 80), rbcY + Math.sin(a) * (76 + (p - 0.75) * 80), 22, 14, '#e11d48', a);
        }
        badge(g, rbcX, rbcY, 190, 42, '#dc2626', '#fff', '💥 脹破！');
      } else {
        const rr = isSalt ? lerp(86, 52, p) : lerp(86, 118, p);
        el(rbcX, rbcY, rr, rr * 0.88, '#e11d48');
        el(rbcX, rbcY, rr * 0.45, rr * 0.38, '#9f1239');
      }
      g.fillStyle = '#fecdd3'; g.font = '800 20px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('🩸 紅血球（無細胞壁）', rbcX, 565);

      // Plant Cell
      const plX = 1430, plY = 415;
      g.fillStyle = '#15803d'; g.beginPath(); g.roundRect(plX - 118, plY - 96, 236, 192, 22); g.fill();
      const inW = isSalt ? lerp(206, 134, p) : lerp(206, 214, p);
      const inH = isSalt ? lerp(164, 108, p) : lerp(164, 172, p);
      g.fillStyle = '#bbf7d0'; g.beginPath(); g.roundRect(plX - inW / 2, plY - inH / 2, inW, inH, 16); g.fill();
      badge(g, plX, plY, 190, 40, isSalt ? '#d97706' : '#16a34a', '#fff', isSalt ? '膜壁分離萎縮' : '🛡️ 膨脹不破！');
      g.fillStyle = '#86efac'; g.font = '800 20px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('🌿 植物細胞（有細胞壁）', plX, 565);
    } else {
      // Mode 2: Animal 5 Levels vs Plant 4 Levels Building Blocks!
      const anim = ['1. 細胞', '2. 組織', '3. 器官', '4. 器官系統', '5. 個體'];
      const plant = ['1. 細胞', '2. 組織', '3. 器官', '❌ 無器官系統', '4. 個體'];
      badge(g, 590, 224, 380, 40, '#2563eb', '#fff', '🐾 動物組成：完整五層次');
      badge(g, 1320, 224, 420, 40, '#16a34a', '#fff', '🌱 植物組成：四層次（缺系統！）');
      for (let i = 0; i < 5; i++) {
        const y = 550 - i * 68;
        const vis = clamp(S.s1Prog * 5 - i);
        if (vis < 0.05) continue;
        g.save(); g.globalAlpha = vis;
        badge(g, 590, y, 360 - i * 24, 48, ['#0284c7', '#2563eb', '#4f46e5', '#7c3aed', '#db2777'][i], '#fff', anim[i], '900 22px "Noto Sans TC", sans-serif');
        if (i === 3) {
          g.strokeStyle = '#fb7185'; g.lineWidth = 4; g.setLineDash([8, 6]);
          g.strokeRect(1165, y - 24, 310, 48); g.setLineDash([]);
          g.fillStyle = '#fda4af'; g.font = '900 21px "Noto Sans TC", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText('❌ 植物沒有器官系統！', 1320, y);
        } else {
          badge(g, 1320, y, 360 - i * 24, 48, ['#15803d', '#16a34a', '#65a30d', '#000', '#0d9488'][i], '#fff', plant[i], '900 22px "Noto Sans TC", sans-serif');
        }
        g.restore();
      }
      badge(g, TX, 608, 720, 36, 'rgba(245,158,11,0.22)', '#fde68a', '📌 會考必背：血液／木質部＝組織｜皮膚／葉片／花／果實／種子＝器官', '800 18px "Noto Sans TC", sans-serif');
    }

    ['guo', 'man', 'lian', 'maple'].forEach((k) => drawActor(k, now));
  });

  // =========================================================================
  // S1-EP03: Ch3 養分試劑與酵素活性 × 光合作用太陽能工廠 × 人體消化道七站
  // =========================================================================
  E.registerScene('s1_ch3_digest', (now, ctx) => {
    const { g, S, TX, el, glow, tube, lerp, clamp, drawActor } = ctx;
    const mode = Math.round(S.s1Mode);
    const titles = [
      'Ch3｜碘液／本氏液測定 × 唾液澱粉酶溫度活性（0°C可逆 vs 100°C變性）',
      'Ch3｜葉綠體太陽能工廠（酒精必隔水加熱・碳反應白天同時進行）',
      'Ch3｜人體消化道七站大冒險（膽汁無酵素・食物不進肝臟與胰臟！）'
    ];
    drawLabRoom(now, ctx, '#261b3a', '#3c2a54', titles[mode] || titles[0]);

    if (mode === 0) {
      // Left: Iodine + Benedict's Color Ladder
      badge(g, 520, 224, 380, 40, '#6d28d9', '#f3e8ff', '🧪 兩大養分檢驗試劑');
      badge(g, 520, 294, 380, 48, '#1e1b4b', '#c4b5fd', '碘液（免加熱）：澱粉 → 藍黑色', '800 20px "Noto Sans TC", sans-serif');
      badge(g, 520, 360, 380, 42, '#0f766e', '#ccfbf1', '本氏液（必隔水加熱）：測葡萄糖');
      const bCols = ['#3b82f6', '#22c55e', '#eab308', '#f97316', '#ef4444'];
      const bLbls = ['無糖', '微量', '少量', '中量', '高濃'];
      bCols.forEach((c, i) => {
        const bx = 360 + i * 80;
        g.fillStyle = c; g.beginPath(); g.roundRect(bx - 22, 412, 44, 108, [6, 6, 22, 22]); g.fill();
        g.fillStyle = '#fff'; g.font = '800 16px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
        g.fillText(bLbls[i], bx, 545);
      });

      // Right: Enzyme Bell Curve (0°C Reversible vs 37°C Peak vs 100°C Denatured!)
      badge(g, 1240, 224, 580, 40, '#b45309', '#fef3c7', '🔥 酵素（蛋白質）溫度活性曲線');
      const ox = 940, oy = 540, gw = 600, gh = 250;
      arrow(g, ox, oy, ox + gw, oy, '#cbd5e1', 4);
      arrow(g, ox, oy, ox, oy - gh, '#cbd5e1', 4);
      g.strokeStyle = '#38bdf8'; g.lineWidth = 7; g.beginPath();
      const maxX = Math.floor(gw * clamp(S.s1Prog));
      for (let dx = 0; dx <= maxX; dx += 8) {
        const t = (dx / gw) * 100; // 0..100°C
        const act = t < 65 ? Math.exp(-Math.pow((t - 37) / 18, 2)) : 0;
        const py = oy - act * (gh - 35);
        if (dx === 0) g.moveTo(ox + dx, py); else g.lineTo(ox + dx, py);
      }
      g.stroke();
      // 3 key points
      el(ox + 12, oy - 12, 12, 12, '#38bdf8');
      el(ox + gw * 0.37, oy - (gh - 35), 14, 14, '#22c55e');
      el(ox + gw * 0.92, oy - 4, 12, 12, '#ef4444');
      g.fillStyle = '#7dd3fc'; g.font = '800 17px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('0°C 暫時休眠(可恢復)', ox + 88, oy + 30);
      g.fillStyle = '#86efac'; g.fillText('37°C 活性最高', ox + gw * 0.37, oy - gh + 10);
      g.fillStyle = '#fca5a5'; g.fillText('100°C 永久變性(不可逆!)', ox + gw * 0.85, oy + 30);
    } else if (mode === 1) {
      // Leaf Cross-Section Solar Factory!
      g.fillStyle = '#14532d'; g.beginPath(); g.roundRect(300, 215, 1320, 355, 22); g.fill();
      // Upper epidermis (no chloroplasts!)
      g.fillStyle = '#a7f3d0'; g.fillRect(320, 232, 1280, 44);
      g.fillStyle = '#064e3b'; g.font = '800 20px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('上表皮細胞（無葉綠體，僅保護透光）', TX, 255);
      // Mesophyll chloroplasts with spinning light + carbon reaction gears!
      for (let i = 0; i < 6; i++) {
        const cx = 420 + i * 215, cy = 372;
        el(cx, cy, 82, 54, '#22c55e');
        el(cx - 22, cy - 8, 22, 12, '#86efac'); el(cx + 22, cy + 12, 22, 12, '#86efac');
        // Rising O2 bubbles
        const by = cy - 40 - ((now / 14 + i * 35) % 90);
        el(cx + 35, by, 9, 9, 'rgba(186, 230, 253, 0.85)');
      }
      // Sun rays hitting top left
      glow(390, 200, 120, '#fde047', 0.8);
      badge(g, 640, 372, 340, 46, 'rgba(234,179,8,0.9)', '#422006', '☀️ 光反應：水分解 → 釋放 O₂');
      badge(g, 1280, 372, 420, 46, 'rgba(56,189,248,0.9)', '#082f49', '🌿 碳反應（白天同步）：CO₂ → 葡萄糖');
      // Lower epidermis + Guard Cells (ONLY epidermis cells with chloroplasts!)
      g.fillStyle = '#a7f3d0'; g.fillRect(320, 496, 560, 44); g.fillRect(1040, 496, 560, 44);
      el(915, 518, 34, 24, '#15803d'); el(1005, 518, 34, 24, '#15803d');
      g.fillStyle = '#fde68a'; g.font = '800 19px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('氣孔 ＆ 保衛細胞（表皮唯一有葉綠體！）', TX, 594);
      if (S.s1Prog2 > 0.3) badge(g, TX, 452, 540, 42, '#dc2626', '#fff', '🔥 澱粉測定安全律：酒精脫色必「隔水加熱」禁直火！');
    } else {
      // 7-Station Digestive Tract Track!
      const stations = [
        { x: 350, lbl: '1.口腔', sub: '初解澱粉', col: '#f59e0b' },
        { x: 540, lbl: '2.食道', sub: '蠕動運送', col: '#94a3b8' },
        { x: 740, lbl: '3.胃', sub: '初解蛋白(酸)', col: '#ef4444' },
        { x: 1010, lbl: '4.小腸', sub: '全分解＋絨毛吸收', col: '#22c55e' },
        { x: 1320, lbl: '5.大腸', sub: '吸收水分', col: '#3b82f6' },
        { x: 1550, lbl: '6.肛門', sub: '排遺(非排泄)', col: '#8b5cf6' }
      ];
      tube([350, 355], [1550, 355], 16, 16, '#475569');
      // Animated food bolus traveling along tract!
      const fx = lerp(350, 1550, clamp(S.s1Prog));
      glow(fx, 355, 42, '#fde047', 0.85); el(fx, 355, 22, 22, '#facc15');
      stations.forEach((st) => {
        el(st.x, 355, 46, 46, st.col);
        g.fillStyle = '#fff'; g.font = '900 18px "Noto Sans TC", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(st.lbl, st.x, 355);
        g.fillStyle = '#e2e8f0'; g.font = '800 16px "Noto Sans TC", sans-serif';
        g.fillText(st.sub, st.x, 424);
      });
      // Separate Accessory Glands Box (Liver/Gallbladder/Pancreas -> Food NEVER enters!)
      g.fillStyle = 'rgba(225, 29, 72, 0.22)'; g.beginPath(); g.roundRect(440, 470, 1040, 126, 16); g.fill();
      g.strokeStyle = '#fb7185'; g.lineWidth = 3; g.stroke();
      g.fillStyle = '#ffe4e6'; g.font = '900 22px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('⚠️ 消化大魔王：食物絕不進入【肝臟、膽囊、胰臟】！', TX, 508);
      g.fillStyle = '#fde68a'; g.font = '800 20px "Noto Sans TC", sans-serif';
      g.fillText('肝臟製造「膽汁」→ 膽囊儲存 → 注入小腸：膽汁【不含酵素】，只負責物理乳化脂質！', TX, 558);
    }

    ['guo', 'man', 'lian', 'maple'].forEach((k) => drawActor(k, now));
  });

  // =========================================================================
  // S1-EP04: Ch4 維管束雙向高鐵與年輪 × 心肺雙循環 × 白血球免疫三道防線
  // =========================================================================
  E.registerScene('s1_ch4_circ', (now, ctx) => {
    const { g, S, TX, el, glow, tube, poly, clamp, drawActor } = ctx;
    const mode = Math.round(S.s1Mode);
    const titles = [
      'Ch4｜維管束雙向高鐵（內木上水・外韌雙向運糖）＆ 神木木質部年輪',
      'Ch4｜心臟四腔室 × 體肺雙循環（左心室壁最厚・肺動脈流缺氧血！）',
      'Ch4｜人體三道防線：白血球穿血管吞噬 ＆ Y 型專一性抗體免疫記憶'
    ];
    drawLabRoom(now, ctx, '#1f1633', '#362044', titles[mode] || titles[0]);

    if (mode === 0) {
      // Left: Vascular Bundle Cross-Section & Transport Highways
      const vx = 580, vy = 408;
      // Outer phloem (orange bidirectional)
      g.fillStyle = '#9a3412'; g.beginPath(); g.roundRect(vx - 190, vy - 150, 380, 300, 24); g.fill();
      // Inner xylem (blue upward only!)
      g.fillStyle = '#1e3a8a'; g.beginPath(); g.roundRect(vx - 95, vy - 150, 190, 300, 12); g.fill();
      // Upward blue water beads in xylem
      for (let i = 0; i < 5; i++) {
        const wy = vy + 130 - ((now / 10 + i * 62) % 260);
        el(vx - 26, wy, 12, 16, '#38bdf8');
        el(vx + 26, wy - 20, 12, 16, '#7dd3fc');
      }
      // Bidirectional orange sugar beads in phloem
      for (let i = 0; i < 4; i++) {
        const sy1 = vy - 120 + ((now / 13 + i * 70) % 240);
        const sy2 = vy + 120 - ((now / 13 + i * 70) % 240);
        el(vx - 142, sy1, 13, 13, '#fb923c');
        el(vx + 142, sy2, 13, 13, '#fde047');
      }
      badge(g, vx, 224, 420, 38, '#0284c7', '#fff', '內木質部(單向運水↑)｜外韌皮部(雙向運糖↕)');
      if (S.s1Prog2 > 0.3) badge(g, vx, 588, 450, 38, '#dc2626', '#fff', '🪓 環狀剝皮先斷「韌皮部」→ 根部沒養分先餓死！', '800 18px "Noto Sans TC", sans-serif');

      // Right: Tree Rings (100% Xylem, Spring wide light / Autumn narrow dark!)
      const rx = 1320, ry = 408;
      [158, 134, 110, 84, 58, 30].forEach((r, i) => {
        el(rx, ry, r, r, i % 2 === 0 ? '#92400e' : '#f3d299');
      });
      badge(g, rx, 224, 440, 38, '#92400e', '#fef3c7', '🪵 年輪 100% 全是「木質部」（中心最老・外側最新）');
      g.fillStyle = '#fde68a'; g.font = '800 18px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('春材(雨多寬淺) ＋ 秋材(冷乾窄深)｜竹子與熱帶雨林無年輪', rx, 588);
    } else if (mode === 1) {
      // Beating 4-Chamber Heart + Pulmonary & Systemic Loop!
      const beat = 1 + Math.sin(now / 150) * 0.045;
      const hx = TX, hy = 405;
      // Lung (top) & Body Tissue (bottom)
      badge(g, hx, 232, 340, 42, '#0ea5e9', '#fff', '🫁 肺泡微血管（CO₂出・O₂入）');
      badge(g, hx, 582, 420, 42, '#d97706', '#fff', '🏃 全身組織微血管（流速最慢・交換物質）');
      // Loops
      g.strokeStyle = '#3b82f6'; g.lineWidth = 10;
      g.beginPath(); g.moveTo(hx - 120, hy - 40); g.bezierCurveTo(hx - 320, hy - 140, hx - 220, 232, hx - 140, 232); g.stroke();
      g.strokeStyle = '#ef4444'; g.lineWidth = 10;
      g.beginPath(); g.moveTo(hx + 140, 232); g.bezierCurveTo(hx + 240, 232, hx + 320, hy - 140, hx + 120, hy - 40); g.stroke();
      // Systemic loop
      g.strokeStyle = '#ef4444'; g.lineWidth = 12;
      g.beginPath(); g.moveTo(hx + 110, hy + 55); g.bezierCurveTo(hx + 360, hy + 130, hx + 300, 582, hx + 180, 582); g.stroke();
      g.strokeStyle = '#3b82f6'; g.lineWidth = 12;
      g.beginPath(); g.moveTo(hx - 180, 582); g.bezierCurveTo(hx - 300, 582, hx - 360, hy + 130, hx - 110, hy + 55); g.stroke();

      // Heart 4 chambers (Anatomical left is screen-RIGHT!)
      g.save(); g.translate(hx, hy); g.scale(beat, beat);
      g.fillStyle = '#2563eb'; g.beginPath(); g.roundRect(-124, -84, 120, 76, 16); g.fill(); // RA
      g.fillStyle = '#1d4ed8'; g.beginPath(); g.roundRect(-124, -2, 120, 90, 16); g.fill();  // RV
      g.fillStyle = '#dc2626'; g.beginPath(); g.roundRect(4, -84, 120, 76, 16); g.fill();    // LA
      g.fillStyle = '#991b1b'; g.beginPath(); g.roundRect(4, -2, 124, 96, 18); g.fill();     // LV (thickest!)
      g.strokeStyle = '#fecaca'; g.lineWidth = 8; g.strokeRect(8, 2, 116, 88);
      g.fillStyle = '#fff'; g.font = '800 19px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('右心房', -64, -40); g.fillText('右心室', -64, 46);
      g.fillText('左心房', 64, -40); g.fillText('左心室(最厚)', 66, 46);
      g.restore();

      badge(g, 490, 315, 290, 40, '#1d4ed8', '#dbeafe', '⚠️ 肺動脈流「缺氧血」');
      badge(g, 1430, 315, 290, 40, '#dc2626', '#fee2e2', '肺靜脈流「充氧血」');
    } else {
      // 3 Lines of Immune Defense!
      // Capillary at bottom with White Blood Cell squeezing through!
      g.fillStyle = 'rgba(220, 38, 38, 0.35)'; g.fillRect(280, 470, 1360, 100);
      g.strokeStyle = '#f87171'; g.lineWidth = 5; g.strokeRect(280, 470, 1360, 100);
      // Viruses invading from top left
      const vx = lerp(420, 820, clamp(S.s1Prog));
      [0, 1, 2].forEach((i) => {
        const x = vx + i * 70, y = 305 + Math.sin(now / 320 + i) * 18;
        el(x, y, 24, 24, '#22c55e');
        for (let s = 0; s < 6; s++) {
          const a = (s / 6) * Math.PI * 2 + now / 900;
          tube([x, y], [x + Math.cos(a) * 34, y + Math.sin(a) * 34], 4, 4, '#86efac');
        }
      });
      // Phagocyte WBC squeezing out of capillary
      const wy = lerp(520, 340, clamp(S.s1Prog));
      glow(620, wy, 72, '#e0f2fe', 0.45);
      el(620, wy, 48, 42, '#f8fafc');
      el(612, wy, 18, 14, '#7c3aed');
      badge(g, 520, 224, 420, 40, '#b45309', '#fef3c7', '🛡️ 第 1、2 道（非專一）：皮膜・發炎・白血球吞噬');

      // Y-shaped Specific Antibodies + Memory Shield on right!
      if (S.s1Prog2 > 0.05) {
        g.save(); g.globalAlpha = clamp(S.s1Prog2);
        [1140, 1290, 1440].forEach((ax, i) => {
          const ay = 340 + Math.sin(now / 350 + i) * 16;
          glow(ax, ay, 58, '#fde047', 0.45);
          tube([ax, ay + 36], [ax, ay], 8, 8, '#facc15');
          tube([ax, ay], [ax - 28, ay - 28], 8, 8, '#facc15');
          tube([ax, ay], [ax + 28, ay - 28], 8, 8, '#facc15');
        });
        badge(g, 1300, 224, 440, 40, '#7c3aed', '#f3e8ff', '🔑 第 3 道（專一性）：Y 型抗體 ＋ 疫苗免疫記憶');
        g.restore();
      }
      g.fillStyle = '#fecdd3'; g.font = '800 20px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('血管通道：白血球可變形穿出微血管壁吞噬病原體！', TX, 522);
    }

    ['guo', 'man', 'lian', 'maple'].forEach((k) => drawActor(k, now));
  });

  // =========================================================================
  // S1-EP05: Ch5 神經接尺 vs 反射 × 胰島素升糖素血糖恆定 × 向光與含羞草膨壓
  // =========================================================================
  E.registerScene('s1_ch5_coord', (now, ctx) => {
    const { g, S, TX, el, glow, tube, lerp, clamp, drawActor } = ctx;
    const mode = Math.round(S.s1Mode);
    const titles = [
      'Ch5｜神經系統：視覺接尺（大腦意識）vs 燙壺縮手（脊髓反射）',
      'Ch5｜內分泌系統（無導管）：胰島素（唯一降血糖）× 升糖素恆定調節',
      'Ch5｜植物感應對決：莖向光性（背光側生長素）vs 含羞草（膨壓改變）'
    ];
    drawLabRoom(now, ctx, '#181c3e', '#2b2d5c', titles[mode] || titles[0]);

    if (mode === 0) {
      // Left: Central Nervous System Map
      el(560, 285, 88, 62, '#f472b6'); // Cerebrum
      el(620, 340, 38, 28, '#a78bfa'); // Cerebellum
      el(555, 365, 26, 40, '#38bdf8'); // Brainstem
      g.fillStyle = '#fde047'; g.beginPath(); g.roundRect(542, 402, 26, 155, 10); g.fill(); // Spinal cord
      g.fillStyle = '#fff'; g.font = '800 18px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('大腦(意識)', 560, 285);
      g.fillText('小腦(平衡)', 715, 342);
      g.fillText('腦幹(生命)', 455, 368);
      g.fillText('脊髓(反射)', 455, 480);

      // Right: Two Path Comparison Cards!
      g.fillStyle = 'rgba(37, 99, 235, 0.28)'; g.beginPath(); g.roundRect(860, 224, 760, 140, 16); g.fill();
      g.strokeStyle = '#60a5fa'; g.lineWidth = 4; g.stroke();
      g.fillStyle = '#dbeafe'; g.font = '900 22px "Noto Sans TC", sans-serif'; g.textAlign = 'left';
      g.fillText('📏 視覺接尺（意識反應・非反射！）', 895, 264);
      g.fillStyle = '#fff'; g.font = '800 19px "Noto Sans TC", sans-serif';
      g.fillText('眼受器 → 感覺神經 →【大腦意識判斷】→ 脊髓 → 運動神經 → 手夾尺', 895, 318);
      const p1 = lerp(900, 1580, (now / 1800) % 1);
      glow(p1, 318, 24, '#60a5fa', 0.9); el(p1, 318, 8, 8, '#fff');

      g.fillStyle = 'rgba(234, 88, 12, 0.28)'; g.beginPath(); g.roundRect(860, 392, 760, 140, 16); g.fill();
      g.strokeStyle = '#fb923c'; g.lineWidth = 4; g.stroke();
      g.fillStyle = '#ffedd5'; g.font = '900 22px "Noto Sans TC", sans-serif';
      g.fillText('⚡ 手碰燙壺瞬間縮手（脊髓反射・不經大腦！）', 895, 432);
      g.fillStyle = '#fff'; g.font = '800 19px "Noto Sans TC", sans-serif';
      g.fillText('手受器 → 感覺神經 →【脊髓立即下令】→ 運動神經 → 手瞬間縮回', 895, 486);
      const p2 = lerp(900, 1580, (now / 750) % 1);
      glow(p2, 486, 24, '#facc15', 0.95); el(p2, 486, 8, 8, '#fff');

      badge(g, TX, 588, 660, 38, '#4c1d95', '#ede9fe', '📌 必考迷思：腦神經（12對）與脊神經（31對）皆屬「周圍神經」！', '800 18px "Noto Sans TC", sans-serif');
    } else if (mode === 1) {
      // Blood Glucose Curve Dashboard!
      const ox = 360, oy = 540, gw = 1200, gh = 270;
      arrow(g, ox, oy, ox + gw, oy, '#cbd5e1', 4);
      arrow(g, ox, oy, ox, oy - gh, '#cbd5e1', 4);
      // Normal glucose band
      g.fillStyle = 'rgba(34, 197, 94, 0.18)'; g.fillRect(ox, oy - 145, gw, 52);
      g.fillStyle = '#86efac'; g.font = '800 17px "Noto Sans TC", sans-serif'; g.textAlign = 'left';
      g.fillText('正常血糖平衡帶 (90 mg/dL)', ox + 16, oy - 118);

      // Animated post-meal surge -> insulin drop -> hunger dip -> glucagon rise
      g.strokeStyle = '#fde047'; g.lineWidth = 7; g.beginPath();
      const maxX = Math.floor(gw * clamp(S.s1Prog));
      for (let dx = 0; dx <= maxX; dx += 10) {
        const u = dx / gw;
        const val = 120 + Math.sin(u * Math.PI * 2.15) * 96 * Math.exp(-u * 0.55);
        const py = oy - val;
        if (dx === 0) g.moveTo(ox + dx, py); else g.lineTo(ox + dx, py);
      }
      g.stroke();
      badge(g, 660, 265, 360, 44, '#0284c7', '#fff', '💉 飯後血糖高 → 胰島素（唯一降血糖！）');
      badge(g, 1280, 265, 380, 44, '#ea580c', '#fff', '⚡ 飢餓／運動 → 升糖素＆腎上腺素升血糖');
      badge(g, TX, 590, 760, 38, 'rgba(139,92,246,0.28)', '#ede9fe', '📌 內分泌腺「無導管」靠血液運輸微量激素｜胰臟兼具內外雙重分泌！', '800 18px "Noto Sans TC", sans-serif');
    } else {
      // Left: Phototropism (Unilateral Sun -> Shaded Side Grows Faster!)
      glow(360, 250, 95, '#fde047', 0.85); el(360, 250, 36, 36, '#facc15');
      const bend = clamp(S.s1Prog);
      g.fillStyle = '#854d0e'; g.beginPath(); g.roundRect(520, 500, 160, 70, 10); g.fill();
      g.strokeStyle = '#4ade80'; g.lineWidth = 18; g.lineCap = 'round';
      g.beginPath(); g.moveTo(600, 500); g.quadraticCurveTo(600 + 25 * bend, 380, 600 - 110 * bend, 295); g.stroke();
      el(600 - 122 * bend, 286, 26, 14, '#86efac', -0.6);
      el(600 - 94 * bend, 286, 26, 14, '#86efac', 0.4);
      badge(g, 610, 224, 430, 40, '#15803d', '#fff', '☀️ 莖向光性：【背光側】生長素多長較快！');
      g.fillStyle = '#fde68a'; g.font = '800 18px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('生長素分布不均（慢速、不可逆生長）', 610, 594);

      // Right: Mimosa Turgor Pressure Closure!
      const close = clamp(S.s1Prog2);
      tube([1260, 540], [1260, 310], 8, 6, '#4ade80');
      for (let i = 0; i < 6; i++) {
        const ly = 480 - i * 30;
        const spread = lerp(52, 8, close);
        const tilt = lerp(0.15, 1.15, close);
        el(1260 - spread, ly - close * 16, 32, 9, '#22c55e', -tilt);
        el(1260 + spread, ly - close * 16, 32, 9, '#22c55e', tilt);
      }
      badge(g, 1310, 224, 440, 40, '#7c3aed', '#fff', '👆 含羞草觸發運動：【水分膨壓改變】非向觸！');
      g.fillStyle = '#ddd6fe'; g.font = '800 18px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText(close > 0.5 ? '葉柄基部水分瞬間流出 → 葉片快速閉合（可逆！）' : '輕輕一碰就會瞬間收合！', 1310, 594);
    }

    ['guo', 'man', 'lian', 'maple'].forEach((k) => drawActor(k, now));
  });

  // =========================================================================
  // S1-EP06: Ch6 呼吸力學與CO2腦幹 × 體溫冷熱調節 × 肝造尿素腎造尿液（排泄vs排遺）
  // =========================================================================
  E.registerScene('s1_ch6_homeo', (now, ctx) => {
    const { g, S, TX, el, glow, tube, lerp, clamp, drawActor } = ctx;
    const mode = Math.round(S.s1Mode);
    const titles = [
      'Ch6｜呼吸力學：橫膈下降・肋骨上舉吸氣 × CO₂ 刺激腦幹加速呼吸',
      'Ch6｜體溫恆定：天熱血管擴張流汗散熱 vs 天冷血管收縮顫抖產熱',
      'Ch6｜含氮排泄淨水廠：肝造尿素 → 腎造尿液（排便屬排遺非排泄！）'
    ];
    drawLabRoom(now, ctx, '#13273d', '#1c4057', titles[mode] || titles[0]);

    if (mode === 0) {
      // Dynamic Breathing Thorax Model!
      const inh = 0.5 + 0.5 * Math.sin(now / 520); // 0=exhale, 1=inhale
      const cx = 640, cy = 385;
      // Ribcage frame expanding with inhale
      const rw = lerp(185, 224, inh), rh = lerp(150, 178, inh);
      g.strokeStyle = '#cbd5e1'; g.lineWidth = 6;
      g.beginPath(); g.roundRect(cx - rw, cy - rh * 0.72, rw * 2, rh * 1.45, 50); g.stroke();
      // Left & Right Lungs inflating passively!
      el(cx - 72, cy - 10, lerp(58, 78, inh), lerp(82, 102, inh), '#fda4af');
      el(cx + 72, cy - 10, lerp(58, 78, inh), lerp(82, 102, inh), '#fda4af');
      // Diaphragm moving DOWN on inhale, UP on exhale!
      const dy = lerp(cy + 88, cy + 126, inh);
      g.strokeStyle = '#fb923c'; g.lineWidth = 12; g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx - rw + 16, cy + 118); g.quadraticCurveTo(cx, dy - 38 * (1 - inh), cx + rw - 16, cy + 118); g.stroke();
      badge(g, cx, 578, 380, 40, inh > 0.5 ? '#0284c7' : '#0f766e', '#fff', inh > 0.5 ? '⬇️ 吸氣：橫膈下降・肋骨上舉・肺脹大' : '⬆️ 吐氣：橫膈上升・肋骨下降・氣壓大排出');

      // Right: CO2 -> Brainstem Controller
      el(1320, 320, 88, 66, '#f472b6');
      el(1320, 400, 38, 52, '#38bdf8');
      glow(1320, 400, 85, '#38bdf8', 0.4 + 0.4 * Math.abs(Math.sin(now / 320)));
      g.fillStyle = '#fff'; g.font = '900 20px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('腦幹', 1320, 402);
      // Red CO2 particles triggering brainstem
      for (let i = 0; i < 4; i++) {
        const px = lerp(1040, 1275, ((now / 1100 + i * 0.25) % 1));
        el(px, 400 + Math.sin(i * 2) * 28, 16, 16, '#ef4444');
        g.fillStyle = '#fff'; g.font = '800 12px sans-serif'; g.fillText('CO₂', px, 401);
      }
      badge(g, 1320, 224, 460, 40, '#dc2626', '#fff', '⚠️ 刺激腦幹加速呼吸的關鍵是【血液 CO₂ 過多】！');
      g.fillStyle = '#fde68a'; g.font = '800 19px "Noto Sans TC", sans-serif';
      g.fillText('肺部沒有肌肉，完全靠肋骨與橫膈製造胸腔壓差！', 1320, 565);
    } else if (mode === 1) {
      // Hot vs Cold Thermoregulation Balance
      g.fillStyle = 'rgba(239, 68, 68, 0.22)'; g.beginPath(); g.roundRect(300, 220, 610, 360, 20); g.fill();
      badge(g, 605, 260, 380, 42, '#dc2626', '#fff', '☀️ 天氣炎熱／運動後（增加散熱）');
      // Dilated wide red skin capillary + sweat drops
      tube([420, 370], [790, 370], 38, 38, '#ef4444');
      for (let i = 0; i < 5; i++) el(460 + i * 75, 445 + Math.sin(now / 260 + i) * 10, 10, 15, '#38bdf8');
      g.fillStyle = '#fecaca'; g.font = '800 20px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('皮膚微血管【擴張】＋ 流汗蒸發帶走熱量', 605, 515);
      g.fillText('食慾減退・活動減少（減少產熱）', 605, 552);

      g.fillStyle = 'rgba(56, 189, 248, 0.22)'; g.beginPath(); g.roundRect(1010, 220, 610, 360, 20); g.fill();
      badge(g, 1315, 260, 380, 42, '#0284c7', '#fff', '❄️ 天氣寒冷（減少散熱＋增加產熱）');
      // Constricted thin blue-red capillary + shivering bar
      tube([1130, 370], [1500, 370], 11, 11, '#60a5fa');
      const shiv = Math.sin(now / 35) * 6;
      badge(g, 1315 + shiv, 445, 240, 40, '#f59e0b', '#451a03', '⚡ 肌肉顫抖產熱！');
      g.fillStyle = '#bae6fd'; g.font = '800 20px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('皮膚微血管【收縮】＋ 食慾增加産熱', 1315, 515);
      g.fillText('內溫動物（鳥類、哺乳類）維持恆定 37°C！', 1315, 552);
    } else {
      // Liver -> Urea -> Kidney -> Urine Pipeline vs Egestion (Poop!)
      const nodes = [
        { x: 390, lbl: '細胞代謝', sub: '產生劇毒 氨(NH₃)', col: '#ef4444' },
        { x: 740, lbl: '🟤 肝臟', sub: '將氨轉為低毒「尿素」', col: '#b45309' },
        { x: 1120, lbl: '🫘 腎臟', sub: '過濾血液形成「尿液」', col: '#0284c7' },
        { x: 1470, lbl: '💧 膀胱排出', sub: '完成含氮排泄！', col: '#16a34a' }
      ];
      for (let i = 0; i < 3; i++) arrow(g, nodes[i].x + 108, 355, nodes[i + 1].x - 108, 355, '#fde047', 8);
      nodes.forEach((n) => {
        g.fillStyle = n.col; g.beginPath(); g.roundRect(n.x - 102, 290, 204, 130, 20); g.fill();
        g.fillStyle = '#fff'; g.font = '900 24px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
        g.fillText(n.lbl, n.x, 342);
        g.font = '800 17px "Noto Sans TC", sans-serif'; g.fillText(n.sub, n.x, 386);
      });
      // Highlight Egestion vs Excretion Trap!
      g.fillStyle = 'rgba(225, 29, 72, 0.25)'; g.beginPath(); g.roundRect(360, 468, 1200, 124, 18); g.fill();
      g.strokeStyle = '#fb7185'; g.lineWidth = 4; g.stroke();
      g.fillStyle = '#fff'; g.font = '900 23px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('🏆 七上大結局必考分水嶺：「肝造尿素・腎造尿液」vs「排便＝排遺！」', TX, 510);
      g.fillStyle = '#fde68a'; g.font = '800 20px "Noto Sans TC", sans-serif';
      g.fillText('排泄＝排出細胞代謝廢物（尿液・CO₂・汗）｜排遺＝排出未消化食物殘渣（糞便）！', TX, 558);
    }

    ['guo', 'man', 'lian', 'maple'].forEach((k) => drawActor(k, now));
  });
})();
