// 皮倫特星球互動探究試片室 v3.1｜第二季《國一下學期生物全冊劇場》五大科學動畫舞台 (theater/engine_s2.js)
// 完整覆蓋七下生物 Ch1～Ch5（全部 19 個單元核心原理與高頻會考迷思動態視覺化）

(function () {
  const E = window.PIERENT_ENGINE;
  if (!E || !E.registerScene) return;

  function drawLabRoom(now, ctx, accentTop, accentMid, titleTxt) {
    const { g, GY, TX, glow } = ctx;
    const bg = g.createLinearGradient(0, -160, 0, GY + 180);
    bg.addColorStop(0, accentTop);
    bg.addColorStop(0.65, accentMid);
    bg.addColorStop(1, '#1a2033');
    g.fillStyle = bg; g.fillRect(-600, -400, 3120, 1800);

    g.save();
    g.strokeStyle = 'rgba(255, 255, 255, 0.05)'; g.lineWidth = 2;
    for (let x = -200; x <= 2120; x += 80) { g.beginPath(); g.moveTo(x, -100); g.lineTo(x, GY); g.stroke(); }
    for (let y = 0; y <= GY; y += 80) { g.beginPath(); g.moveTo(-200, y); g.lineTo(2120, y); g.stroke(); }
    g.restore();

    g.fillStyle = '#3b2e2a'; g.fillRect(-600, GY - 48, 3120, 560);
    g.fillStyle = '#52403a'; g.fillRect(-600, GY - 48, 3120, 14);

    glow(TX, 385, 560, '#a7f3d0', 0.14);
    g.fillStyle = 'rgba(13, 21, 42, 0.89)';
    g.beginPath(); g.roundRect(230, 118, 1460, 520, 26); g.fill();
    g.strokeStyle = 'rgba(134, 239, 172, 0.65)'; g.lineWidth = 5; g.stroke();

    g.fillStyle = 'rgba(134, 239, 172, 0.14)';
    g.beginPath(); g.roundRect(250, 134, 1420, 48, 14); g.fill();
    g.fillStyle = '#bbf7d0'; g.font = '900 26px "Noto Sans TC", sans-serif';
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
  // S2-EP01: Ch1 細胞分裂 vs 減數分裂 × 無性／有性生殖 × 雞蛋與開花植物
  // =========================================================================
  E.registerScene('s2_ch1_repro', (now, ctx) => {
    const { g, S, TX, el, glow, tube, clamp, drawActor, drawPeaFlower } = ctx;
    const mode = Math.round(S.s1Mode);
    const titles = [
      '七下 Ch1｜細胞分裂（複製1次・分裂1次→2個2n）vs 減數分裂（分裂2次→4個n）',
      '七下 Ch1｜無性生殖（保留優良性狀）vs 有性生殖（基因重組增變異）',
      '七下 Ch1｜雞蛋構造（蛋黃＋胚盤才是卵細胞！）＆ 開花植物雙重對照'
    ];
    drawLabRoom(now, ctx, '#182242', '#263963', titles[mode] || titles[0]);

    if (mode === 0) {
      // Left: Mitosis (1x DNA dup, 1x divide -> 2 identical 2n cells)
      g.fillStyle = 'rgba(37, 99, 235, 0.22)'; g.beginPath(); g.roundRect(275, 206, 650, 395, 18); g.fill();
      badge(g, 600, 240, 440, 40, '#2563eb', '#fff', '🔄 細胞分裂（生長・修復・無性生殖）');
      el(410, 385, 58, 58, '#60a5fa');
      g.fillStyle = '#0f172a'; g.font = '900 22px sans-serif'; g.textAlign = 'center'; g.fillText('2n', 410, 387);
      arrow(g, 480, 385, 585, 385, '#93c5fd', 6);
      g.fillStyle = '#fde68a'; g.font = '800 16px "Noto Sans TC", sans-serif'; g.fillText('複製 1 次', 532, 358);
      g.fillText('分裂 1 次', 532, 414);
      const p1 = clamp(S.s1Prog);
      [322, 448].forEach((cy) => {
        g.save(); g.globalAlpha = 0.25 + 0.75 * p1;
        el(730, cy, 52, 52, '#38bdf8');
        g.fillStyle = '#0f172a'; g.font = '900 22px sans-serif'; g.fillText('2n', 730, cy + 2);
        g.restore();
      });
      g.fillStyle = '#e0f2fe'; g.font = '800 19px "Noto Sans TC", sans-serif';
      g.fillText('產出 2 個「染色體數不變 (2n)」子細胞！', 600, 565);

      // Right: Meiosis (1x DNA dup, 2x divide -> 4 haploid n gametes!)
      g.fillStyle = 'rgba(124, 58, 237, 0.24)'; g.beginPath(); g.roundRect(985, 206, 660, 395, 18); g.fill();
      badge(g, 1315, 240, 440, 40, '#7c3aed', '#fff', '🧬 減數分裂（產生精子・卵等配子）');
      el(1080, 385, 52, 52, '#c084fc');
      g.fillStyle = '#0f172a'; g.font = '900 21px sans-serif'; g.fillText('2n', 1080, 387);
      arrow(g, 1142, 385, 1218, 385, '#e9d5ff', 5);
      [330, 440].forEach((cy) => {
        el(1275, cy, 40, 40, '#a855f7');
        g.fillStyle = '#fff'; g.font = '900 18px sans-serif'; g.fillText('n', 1275, cy + 2);
      });
      arrow(g, 1326, 330, 1412, 300, '#fde047', 4); arrow(g, 1326, 330, 1412, 360, '#fde047', 4);
      arrow(g, 1326, 440, 1412, 412, '#fde047', 4); arrow(g, 1326, 440, 1412, 472, '#fde047', 4);
      const p2 = clamp(S.s1Prog2);
      [292, 354, 416, 478].forEach((cy) => {
        g.save(); g.globalAlpha = 0.2 + 0.8 * p2;
        el(1475, cy, 28, 28, '#f472b6');
        g.fillStyle = '#0f172a'; g.font = '900 18px sans-serif'; g.fillText('n', 1475, cy + 1);
        g.restore();
      });
      g.fillStyle = '#f3e8ff'; g.font = '800 19px "Noto Sans TC", sans-serif';
      g.fillText('複製 1 次・分裂 2 次 → 4 個減半 (n) 配子！', 1315, 565);
    } else if (mode === 1) {
      // Asexual vs Sexual Gallery
      const asexual = [
        { x: 420, y: 310, title: '🌿 落地生根', sub: '葉緣長新芽（營養器官）' },
        { x: 750, y: 310, title: '🥔 馬鈴薯塊莖', sub: '芽眼發芽（非根！）' },
        { x: 420, y: 455, title: '🍞 酵母菌出芽', sub: '無配子結合・一模一樣' },
        { x: 750, y: 455, title: '🪱 渦蟲斷裂', sub: '切段再生完整個體' }
      ];
      badge(g, 585, 224, 520, 40, '#15803d', '#fff', '🌱 無性生殖：不經配子結合・保留優良性狀');
      asexual.forEach((a) => {
        g.fillStyle = 'rgba(22, 163, 74, 0.22)'; g.beginPath(); g.roundRect(a.x - 148, a.y - 46, 296, 94, 14); g.fill();
        g.strokeStyle = '#4ade80'; g.lineWidth = 2.5; g.stroke();
        g.fillStyle = '#fff'; g.font = '900 22px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
        g.fillText(a.title, a.x, a.y - 10);
        g.fillStyle = '#bbf7d0'; g.font = '700 17px "Noto Sans TC", sans-serif';
        g.fillText(a.sub, a.x, a.y + 24);
      });
      badge(g, 585, 568, 560, 38, '#78350f', '#fde68a', '⚠️ 缺點：缺乏遺傳變異，遇環境劇變易全滅！', '800 18px "Noto Sans TC", sans-serif');

      // Right: Sexual Reproduction Highlights
      g.fillStyle = 'rgba(219, 39, 119, 0.20)'; g.beginPath(); g.roundRect(980, 206, 650, 392, 18); g.fill();
      badge(g, 1305, 240, 460, 40, '#be185d', '#fff', '🌸 有性生殖：減數分裂 ＋ 受精作用');
      const items = [
        '🐟 體外受精（魚類・兩生類）：產卵多、需水為媒介',
        '🦅 體內受精（爬蟲・鳥・哺乳）：脫離水限制、受精率高',
        '🤰 胎生哺乳類：母體藉「胎盤與臍帶」供給胎兒養分氧氣',
        '✨ 最大優勢：基因重新組合，後代變異多、適應力強！'
      ];
      items.forEach((t, i) => {
        g.fillStyle = i === 3 ? '#fde68a' : '#fce7f3';
        g.font = i === 3 ? '900 20px "Noto Sans TC", sans-serif' : '800 19px "Noto Sans TC", sans-serif';
        g.textAlign = 'left';
        g.fillText(t, 1020, 318 + i * 68);
      });
    } else {
      // Chicken Egg Cross-Section + Flower Fruit/Seed Map!
      const ex = 620, ey = 408;
      el(ex, ey, 228, 152, '#f5e6d3'); // Shell
      el(ex, ey, 212, 136, '#fff8ed'); // Albumen (egg white)
      // Air sac on blunt left end
      g.fillStyle = '#cbd5e1'; g.beginPath(); g.arc(ex - 186, ey, 32, -Math.PI * 0.45, Math.PI * 0.45); g.fill();
      // Chalaza ropes
      tube([ex - 155, ey], [ex - 88, ey], 8, 8, '#e2e8f0');
      tube([ex + 88, ey], [ex + 155, ey], 8, 8, '#e2e8f0');
      // Egg yolk + White Germinal Disc (Blastodisc = nucleus!)
      el(ex, ey, 84, 82, '#f59e0b');
      glow(ex + 18, ey - 28, 36, '#ffffff', 0.9);
      el(ex + 18, ey - 28, 14, 14, '#ffffff');
      badge(g, ex, 224, 460, 40, '#b45309', '#fff', '🥚 雞蛋解剖：蛋黃＋小白點(胚盤)＝卵細胞！');
      g.fillStyle = '#fde68a'; g.font = '800 18px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('蛋白與蛋殼由輸卵管分泌保護｜繫帶固定蛋黃｜鈍端為氣室', ex, 588);

      // Right: Flower Fertilization (Pollen tube needs NO water!)
      const fx = 1320, fy = 385;
      drawPeaFlower(fx, fy - 42, 2.5, 0);
      badge(g, fx, 224, 440, 40, '#16a34a', '#fff', '🌺 開花植物：花粉管送精細胞（不需水！）');
      badge(g, fx, 465, 380, 44, '#0284c7', '#fff', '胚珠 → 發育成【種子（豌豆）】');
      badge(g, fx, 530, 380, 44, '#15803d', '#fff', '子房 → 發育成【果實（豆莢）】');
    }

    ['guo', 'man', 'lian', 'maple'].forEach((k) => drawActor(k, now));
  });

  // =========================================================================
  // S2-EP02: Ch2 孟德爾棋盤方格 × 人類性別與血型 × 突變與複製羊生物科技
  // =========================================================================
  E.registerScene('s2_ch2_genetics', (now, ctx) => {
    const { g, S, TX, el, glow, clamp, drawActor } = ctx;
    const mode = Math.round(S.s1Mode);
    const titles = [
      '七下 Ch2｜孟德爾遺傳法則：Tt × Tt 棋盤方格（表現型 3:1・基因型 1:2:1）',
      '七下 Ch2｜人類性別決定（父親 XY 決定・每胎獨立 1/2）＆ ABO 血型遺傳',
      '七下 Ch2｜突變（生殖細胞才遺傳）× 基因轉殖造胰島素 ＆ 複製羊桃莉'
    ];
    drawLabRoom(now, ctx, '#261840', '#3d255e', titles[mode] || titles[0]);

    if (mode === 0) {
      // Interactive Punnett Square (Tt x Tt)
      const px = 420, py = 265, cs = 148;
      g.fillStyle = '#fde68a'; g.font = '900 28px sans-serif'; g.textAlign = 'center';
      g.fillText('T', px + cs * 0.5, py - 20); g.fillText('t', px + cs * 1.5, py - 20);
      g.fillText('T', px - 32, py + cs * 0.5 + 8); g.fillText('t', px - 32, py + cs * 1.5 + 8);
      const cells = [
        { r: 0, c: 0, gen: 'TT', phen: '紫花(顯)', col: '#7c3aed' },
        { r: 0, c: 1, gen: 'Tt', phen: '紫花(顯)', col: '#8b5cf6' },
        { r: 1, c: 0, gen: 'Tt', phen: '紫花(顯)', col: '#8b5cf6' },
        { r: 1, c: 1, gen: 'tt', phen: '白花(隱)', col: '#f1f5f9', dark: true }
      ];
      cells.forEach((ce, i) => {
        const vis = clamp(S.s1Prog * 4 - i * 0.7);
        const x = px + ce.c * cs, y = py + ce.r * cs;
        g.save(); g.globalAlpha = 0.15 + 0.85 * vis;
        g.fillStyle = ce.col; g.beginPath(); g.roundRect(x + 6, y + 6, cs - 12, cs - 12, 16); g.fill();
        g.fillStyle = ce.dark ? '#1e293b' : '#ffffff';
        g.font = '900 38px sans-serif'; g.textAlign = 'center'; g.fillText(ce.gen, x + cs / 2, y + cs / 2 - 12);
        g.font = '800 20px "Noto Sans TC", sans-serif'; g.fillText(ce.phen, x + cs / 2, y + cs / 2 + 30);
        g.restore();
      });

      // Right explanation cards
      badge(g, 1240, 260, 560, 46, '#6d28d9', '#fff', '📊 紫花(顯性) : 白花(隱性) ＝ 3 : 1');
      badge(g, 1240, 340, 560, 46, '#1e40af', '#fff', '🧬 基因型比例 TT : Tt : tt ＝ 1 : 2 : 1');
      badge(g, 1240, 426, 620, 52, 'rgba(245,158,11,0.22)', '#fde68a', '💡 隱性等位基因 t 沒有消失，只是在 Tt 時被顯性 T 遮住！', '800 19px "Noto Sans TC", sans-serif');
      badge(g, 1240, 512, 620, 48, 'rgba(34,197,94,0.2)', '#86efac', '🌱 孟德爾成功關鍵：選自花授粉豌豆＋大量統計數據！', '800 19px "Noto Sans TC", sans-serif');
    } else if (mode === 1) {
      // Sex Determination (XX mom x XY dad -> 1/2 boy, 1/2 girl independently!)
      g.fillStyle = 'rgba(236, 72, 153, 0.20)'; g.beginPath(); g.roundRect(280, 210, 650, 385, 18); g.fill();
      badge(g, 605, 246, 460, 40, '#db2777', '#fff', '👶 性別遺傳：由【父親精子 X / Y】決定！');
      badge(g, 460, 325, 210, 44, '#f472b6', '#fff', '媽媽卵子：全為 X');
      badge(g, 750, 325, 230, 44, '#38bdf8', '#0f172a', '爸爸精子：50% X・50% Y');
      badge(g, 460, 420, 220, 56, '#be185d', '#fff', 'XX 女生（50%）', '900 22px "Noto Sans TC", sans-serif');
      badge(g, 750, 420, 220, 56, '#0284c7', '#fff', 'XY 男生（50%）', '900 22px "Noto Sans TC", sans-serif');
      g.fillStyle = '#fde68a'; g.font = '800 19px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('⚠️ 前三胎都是女生，第四胎生男生機率依然是「1/2」！', 605, 535);

      // Right: ABO Blood Type (I^A i x I^B i -> A, B, AB, O!)
      g.fillStyle = 'rgba(37, 99, 235, 0.22)'; g.beginPath(); g.roundRect(980, 210, 650, 385, 18); g.fill();
      badge(g, 1305, 246, 480, 40, '#2563eb', '#fff', '🩸 人類 ABO 血型（複對偶基因 Iᴬ・Iᴮ・i）');
      g.fillStyle = '#e0f2fe'; g.font = '800 20px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('A型 (Iᴬi) × B型 (Iᴮi) → 四種血型皆可能生出！', 1305, 318);
      [['A型', 'Iᴬi', '#ef4444'], ['B型', 'Iᴮi', '#3b82f6'], ['AB型', 'IᴬIᴮ', '#8b5cf6'], ['O型', 'ii', '#10b981']].forEach(([t, g2, c], i) => {
        const bx = 1090 + i * 145;
        el(bx, 422, 54, 54, c);
        g.fillStyle = '#fff'; g.font = '900 22px "Noto Sans TC", sans-serif'; g.fillText(t, bx, 414);
        g.font = '800 16px sans-serif'; g.fillText(g2, bx, 442);
      });
      g.fillStyle = '#bae6fd'; g.font = '800 18px "Noto Sans TC", sans-serif';
      g.fillText('Iᴬ 與 Iᴮ 為等顯性（共同表現出 AB 型），i 為隱性！', 1305, 535);
    } else {
      // Mutation + Gene Transfer Insulin + Cloned Sheep Dolly!
      g.fillStyle = 'rgba(225, 29, 72, 0.20)'; g.beginPath(); g.roundRect(280, 210, 620, 385, 18); g.fill();
      badge(g, 590, 246, 440, 40, '#e11d48', '#fff', '☢️ 基因突變（輻射・化學物質・自然發生）');
      badge(g, 590, 330, 520, 48, 'rgba(255,255,255,0.1)', '#fca5a5', '❌ 體細胞突變（如曬傷皮膚癌）：不遺傳給後代', '800 19px "Noto Sans TC", sans-serif');
      badge(g, 590, 410, 520, 48, 'rgba(255,255,255,0.1)', '#fde68a', '⚠️ 生殖細胞突變（精子／卵）：才可能遺傳子代！', '800 19px "Noto Sans TC", sans-serif');
      g.fillStyle = '#fecdd3'; g.font = '800 18px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('自然突變機率極低且多數有害，但偶爾提供演化新變異！', 590, 520);

      g.fillStyle = 'rgba(16, 185, 129, 0.22)'; g.beginPath(); g.roundRect(960, 210, 670, 385, 18); g.fill();
      badge(g, 1295, 246, 480, 40, '#059669', '#fff', '🧪 生物科技：基因轉殖 ＆ 複製羊桃莉');
      badge(g, 1295, 338, 590, 58, '#0f766e', '#ccfbf1', '💉 基因轉殖：把人類胰島素基因轉入大腸桿菌量產！', '800 19px "Noto Sans TC", sans-serif');
      badge(g, 1295, 434, 590, 64, '#1e3a8a', '#dbeafe', '🐑 複製羊桃莉（無性生殖）：性狀與【提供細胞核】母羊完全相同！', '800 18.5px "Noto Sans TC", sans-serif');
      g.fillStyle = '#86efac'; g.font = '800 18px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('代理孕母只提供子宮發育環境，不決定複製羊的基因！', 1295, 536);
    }

    ['guo', 'man', 'lian', 'maple'].forEach((k) => drawActor(k, now));
  });

  // =========================================================================
  // S2-EP03: Ch3 達爾文天擇說與化石 × 林奈二名法 × 五界生物大博覽會
  // =========================================================================
  E.registerScene('s2_ch3_evo', (now, ctx) => {
    const { g, S, TX, el, clamp, drawActor } = ctx;
    const mode = Math.round(S.s1Mode);
    const titles = [
      '七下 Ch3｜達爾文天擇說（先有遺傳變異→環境篩選）＆ 地層化石演化史',
      '七下 Ch3｜林奈二名法學名（屬名＋種小名）× 界門綱目科屬種七階層',
      '七下 Ch3｜五界生物 × 植物四大類 × 五大脊椎動物必考總整理'
    ];
    drawLabRoom(now, ctx, '#241e18', '#3e3226', titles[mode] || titles[0]);

    if (mode === 0) {
      // Darwin Natural Selection 4 Steps + Strata Fossil Layers
      const steps = ['1. 個體差異', '2. 過度繁殖', '3. 生存競爭', '4. 適者生存'];
      steps.forEach((st, i) => {
        const x = 420 + i * 360;
        const vis = clamp(S.s1Prog * 4 - i * 0.6);
        g.save(); g.globalAlpha = 0.2 + 0.8 * vis;
        badge(g, x, 250, 260, 52, ['#b45309', '#d97706', '#ea580c', '#16a34a'][i], '#fff', st, '900 22px "Noto Sans TC", sans-serif');
        if (i < 3) arrow(g, x + 142, 250, x + 215, 250, '#fde047', 6);
        g.restore();
      });
      badge(g, TX, 330, 1180, 44, 'rgba(225,29,72,0.24)', '#fecdd3', '⚠️ 長頸鹿不是「伸長脖子練出來」(拉馬克用進廢退❌) → 而是天生脖子長短變異經【天擇】篩選！', '800 19px "Noto Sans TC", sans-serif');

      // Rock Strata (Deep = Old -> Shallow = Young)
      const layers = [
        { y: 540, col: '#57534e', txt: '最深最老古生代：三葉蟲・海生無脊椎 → 魚類 → 兩生類' },
        { y: 478, col: '#78716c', txt: '中生代岩層：恐龍（爬蟲類盛行）・始祖鳥・裸子植物' },
        { y: 416, col: '#a8a29e', txt: '最淺最新新生代：哺乳類・鳥類・被子植物大繁盛' }
      ];
      layers.forEach((L) => {
        g.fillStyle = L.col; g.beginPath(); g.roundRect(330, L.y - 24, 1260, 52, 8); g.fill();
        g.fillStyle = '#fff'; g.font = '800 20px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
        g.fillText(L.txt, TX, L.y + 2);
      });
    } else if (mode === 1) {
      // Linnaeus Binomial Nomenclature + 7 Taxa
      badge(g, TX, 244, 920, 54, '#1e3a8a', '#fde68a', '📜 林奈二名法（拉丁斜體）：Canis lupus ＝ 屬名(大寫) ＋ 種小名(小寫)', 'italic 900 23px Georgia, "Noto Sans TC", sans-serif');
      const taxa = ['界', '門', '綱', '目', '科', '屬', '種'];
      taxa.forEach((tx, i) => {
        const x = 390 + i * 190;
        const r = 56 - i * 4.5;
        el(x, 382, r, r, ['#1d4ed8', '#2563eb', '#0284c7', '#0d9488', '#16a34a', '#ca8a04', '#dc2626'][i]);
        g.fillStyle = '#fff'; g.font = '900 28px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
        g.fillText(tx, x, 384);
        if (i < 6) arrow(g, x + r + 10, 382, x + 190 - (r - 4) - 10, 382, '#cbd5e1', 4);
      });
      badge(g, TX, 494, 1180, 44, 'rgba(34,197,94,0.22)', '#86efac', '✅ 階層越低（如「同屬」），包含生物種類越少、親緣關係越近！', '800 20px "Noto Sans TC", sans-serif');
      badge(g, TX, 558, 1180, 44, 'rgba(245,158,11,0.22)', '#fde68a', '🐴 同種判準：自然界可交配並產生「具生殖能力後代」（馬×驢→騾無生殖力＝不同種！）', '800 19px "Noto Sans TC", sans-serif');
    } else {
      // 5 Kingdoms + Plants + Vertebrates Super Grid!
      const kingdoms = [
        { x: 390, name: '原核生物界', sub: '無核膜(細菌/藍綠菌)', col: '#0ea5e9' },
        { x: 675, name: '原生生物界', sub: '真核(藻類/草履蟲)', col: '#14b8a6' },
        { x: 960, name: '真菌界', sub: '無葉綠體/分解者', col: '#a855f7' },
        { x: 1245, name: '植物界', sub: '蘚苔→蕨→裸子→被子', col: '#22c55e' },
        { x: 1530, name: '動物界', sub: '節肢最多/五大脊椎', col: '#f97316' }
      ];
      kingdoms.forEach((k) => {
        g.fillStyle = k.col; g.beginPath(); g.roundRect(k.x - 130, 218, 260, 118, 16); g.fill();
        g.fillStyle = '#fff'; g.font = '900 23px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
        g.fillText(k.name, k.x, 258);
        g.font = '800 16.5px "Noto Sans TC", sans-serif'; g.fillText(k.sub, k.x, 304);
      });
      badge(g, TX, 392, 1340, 48, 'rgba(225,29,72,0.26)', '#ffe4e6', '🦠 病毒不屬任何一界（無細胞構造，須寄生活細胞才能繁殖）！真菌「沒有葉綠體」不行光合！', '800 19px "Noto Sans TC", sans-serif');
      badge(g, TX, 464, 1340, 48, 'rgba(22,163,74,0.24)', '#dcfce7', '🌿 植物進化：蘚苔【無維管束】→ 蕨類【孢子】→ 裸子【毬果無果實】→ 被子【開花結果】', '800 19px "Noto Sans TC", sans-serif');
      badge(g, TX, 536, 1340, 48, 'rgba(37,99,235,0.24)', '#dbeafe', '🐋 脊椎必考陷阱：鯨魚・海豚・蝙蝠皆為胎生哺乳【哺乳類】；企鵝【鳥類】；烏龜蛇【爬蟲類】！', '800 19px "Noto Sans TC", sans-serif');
    }

    ['guo', 'man', 'lian', 'maple'].forEach((k) => drawActor(k, now));
  });

  // =========================================================================
  // S2-EP04: Ch4 族群抓放法 × 四大交互關係 × 能量塔與生物放大作用
  // =========================================================================
  E.registerScene('s2_ch4_eco', (now, ctx) => {
    const { g, S, TX, el, poly, clamp, drawActor } = ctx;
    const mode = Math.round(S.s1Mode);
    const titles = [
      '七下 Ch4｜抓放法估算族群大小 × 生態四層次（個體→族群→群集→生態系）',
      '七下 Ch4｜生物四大交互關係：互利共生・寄生・競爭・掠食',
      '七下 Ch4｜10% 能量金字塔（單向遞減）× 物質循環 × 重金屬生物放大！'
    ];
    drawLabRoom(now, ctx, '#132a24', '#1d453b', titles[mode] || titles[0]);

    if (mode === 0) {
      // Pond Mark-Recapture Simulation + 4 Eco Levels
      el(560, 395, 250, 145, '#0369a1');
      el(560, 395, 224, 122, '#0ea5e9');
      // Swimming fish (some tagged golden!)
      for (let i = 0; i < 12; i++) {
        const fx = 420 + ((i * 53 + now * 0.04) % 280);
        const fy = 330 + (i % 4) * 42 + Math.sin(now / 420 + i) * 6;
        el(fx, fy, 18, 9, i < 4 ? '#facc15' : '#e0f2fe');
      }
      badge(g, 560, 224, 420, 40, '#0284c7', '#fff', '🐟 抓放法估算池塘魚族群 N');
      badge(g, 1260, 245, 580, 48, '#1e3a8a', '#fde68a', '標記 40 隻放回 → 再抓 50 隻見 10 隻標記', '800 20px "Noto Sans TC", sans-serif');
      badge(g, 1260, 326, 520, 56, '#15803d', '#fff', 'N ＝ (40 × 50) ÷ 10 ＝ 200 隻！', '900 26px "Noto Sans TC", sans-serif');

      // 4 Eco Levels at bottom
      const lvls = ['個體', '族群(同地同種)', '群集(所有生物)', '生態系(生物＋環境)'];
      lvls.forEach((l, i) => {
        const x = 395 + i * 375;
        badge(g, x, 545, 290, 48, ['#0d9488', '#16a34a', '#ca8a04', '#2563eb'][i], '#fff', l, '800 18.5px "Noto Sans TC", sans-serif');
        if (i < 3) arrow(g, x + 154, 545, x + 216, 545, '#fde047', 5);
      });
    } else if (mode === 1) {
      // 4 Ecological Interactions Cards
      const cards = [
        { x: 600, y: 300, title: '🤝 互利共生 (+/+)', sub: '豆科植物×根瘤菌・小丑魚×海葵・白蟻×鞭毛蟲', col: '#15803d' },
        { x: 1310, y: 300, title: '🦟 寄生 (+/-)', sub: '跳蚤×狗・菟絲子吸取寄主養分（不立刻殺死）', col: '#b45309' },
        { x: 600, y: 475, title: '⚔️ 競爭 (-/-)', sub: '草履蟲搶食・獅子與鬣狗爭奪相同獵物與棲地', col: '#dc2626' },
        { x: 1310, y: 475, title: '🦅 掠食 (+/-)', sub: '獵豹捕羚羊・麻雀吃菜青蟲（維持數量平衡）', col: '#7c3aed' }
      ];
      cards.forEach((c) => {
        g.fillStyle = c.col; g.beginPath(); g.roundRect(c.x - 310, c.y - 64, 620, 128, 18); g.fill();
        g.fillStyle = '#fff'; g.font = '900 25px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
        g.fillText(c.title, c.x, c.y - 16);
        g.fillStyle = '#fef9c3'; g.font = '800 18px "Noto Sans TC", sans-serif';
        g.fillText(c.sub, c.x, c.y + 26);
      });
    } else {
      // Left: 10% Energy Pyramid vs Right: Bioaccumulation / Biomagnification Warning!
      const pCols = ['#84cc16', '#facc15', '#fb923c', '#ef4444'];
      const pLbls = ['生產者(豌豆) 100%', '初級(菜青蟲) 10%', '次級(麻雀) 1%', '高階(老鷹) 0.1%'];
      badge(g, 620, 224, 440, 40, '#15803d', '#fff', '🔺 能量金字塔：單向流動・逐層僅傳約 10%');
      for (let i = 0; i < 4; i++) {
        const w = 230 - i * 44, y = 550 - i * 70;
        poly([[620 - w, y], [620 + w, y], [620 + w - 32, y - 62], [620 - w + 32, y - 62]], pCols[i]);
        g.fillStyle = '#0f172a'; g.font = '900 19px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
        g.fillText(pLbls[i], 620, y - 24);
      }

      // Right: Biomagnification (Inverted Toxin Pyramid!)
      badge(g, 1320, 224, 460, 40, '#dc2626', '#fff', '☠️ 生物放大作用：高階消費者毒素濃度最高！');
      const tox = [
        { y: 310, w: 420, txt: '🦅 老鷹／大型鮪魚：重金屬・戴奧辛濃度最高！', col: '#991b1b' },
        { y: 388, w: 320, txt: '🐦 麻雀／中魚：累積數百倍', col: '#dc2626' },
        { y: 466, w: 220, txt: '🐛 蟲／小蝦：累積數十倍', col: '#f97316' },
        { y: 544, w: 150, txt: '🌿 藻／草：微量', col: '#facc15', dark: true }
      ];
      tox.forEach((t) => {
        badge(g, 1320, t.y, t.w, 50, t.col, t.dark ? '#0f172a' : '#fff', t.txt, '800 17.5px "Noto Sans TC", sans-serif');
      });
    }

    ['guo', 'man', 'lian', 'maple'].forEach((k) => drawActor(k, now));
  });

  // =========================================================================
  // S2-EP05: Ch5 陸水域生態系 × 生物多樣性三層次 × 外來入侵種與臺灣永續大結局
  // =========================================================================
  E.registerScene('s2_ch5_bio', (now, ctx) => {
    const { g, S, TX, el, glow, drawActor } = ctx;
    const mode = Math.round(S.s1Mode);
    const titles = [
      '七下 Ch5｜陸域與水域生態系巡航（河口紅樹林・海洋淺海區生產者最多！）',
      '七下 Ch5｜生物多樣性三大層次：遺傳 × 物種 × 生態系多樣性',
      '七下 Ch5｜拒絕外來入侵種 × 守護臺灣石虎與黑面琵鷺（國一全學年完封！）'
    ];
    drawLabRoom(now, ctx, '#0e293d', '#194961', titles[mode] || titles[0]);

    if (mode === 0) {
      const ecos = [
        { x: 440, y: 300, title: '🌳 森林生態系', sub: '雨量豐沛・高大喬木・物種最豐富', col: '#15803d' },
        { x: 960, y: 300, title: '🌾 草原＆🌵沙漠', sub: '草食奔跑 vs 仙人掌針葉儲水耐旱', col: '#ca8a04' },
        { x: 1480, y: 300, title: '🦀 河口生態系', sub: '淡鹹交會鹽度劇變・紅樹林胎生苗', col: '#0d9488' },
        { x: 640, y: 485, title: '🐠 海洋淺海區（<200m）', sub: '陽光充足・藻類與珊瑚礁生產者最多！', col: '#0284c7' },
        { x: 1280, y: 485, title: '🦑 大洋深海區（無光）', sub: '無生產者！靠上層沉降有機物維生', col: '#1e3a8a' }
      ];
      ecos.forEach((ec) => {
        const w = ec.y > 400 ? 580 : 470;
        g.fillStyle = ec.col; g.beginPath(); g.roundRect(ec.x - w / 2, ec.y - 62, w, 124, 18); g.fill();
        g.fillStyle = '#fff'; g.font = '900 23px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
        g.fillText(ec.title, ec.x, ec.y - 14);
        g.fillStyle = '#fef9c3'; g.font = '800 18px "Noto Sans TC", sans-serif';
        g.fillText(ec.sub, ec.x, ec.y + 26);
      });
    } else if (mode === 1) {
      const divs = [
        { x: 470, title: '1. 遺傳多樣性', sub: '同種生物的不同基因變異\n（紫花白花・不同抗病力）', col: '#7c3aed' },
        { x: 960, title: '2. 物種多樣性', sub: '棲地內物種種類越豐富\n食物網越複雜越穩定！', col: '#0284c7' },
        { x: 1450, title: '3. 生態系多樣性', sub: '森林・濕地・珊瑚礁・高山\n提供生物多元棲息環境！', col: '#15803d' }
      ];
      divs.forEach((d) => {
        g.fillStyle = d.col; g.beginPath(); g.roundRect(d.x - 210, 235, 420, 270, 22); g.fill();
        g.fillStyle = '#fff'; g.font = '900 28px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
        g.fillText(d.title, d.x, 300);
        const lines = d.sub.split('\n');
        g.fillStyle = '#fef9c3'; g.font = '800 20px "Noto Sans TC", sans-serif';
        lines.forEach((ln, idx) => g.fillText(ln, d.x, 382 + idx * 42));
      });
      badge(g, TX, 565, 980, 42, 'rgba(245,158,11,0.24)', '#fde68a', '🌍 關鍵連結：基因多樣性高，物種才不怕單一傳染病或氣候巨變！', '800 20px "Noto Sans TC", sans-serif');
    } else {
      // Invasive Species Warning + Taiwan Conservation Grand Finale!
      g.fillStyle = 'rgba(220, 38, 38, 0.24)'; g.beginPath(); g.roundRect(285, 215, 620, 355, 18); g.fill();
      badge(g, 595, 254, 460, 42, '#dc2626', '#fff', '🚨 外來入侵種危機（缺乏天敵・排擠原生種！）');
      g.fillStyle = '#fecaca'; g.font = '800 21px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('🐌 福壽螺・🦎 綠鬣蜥・🌿 小花蔓澤蘭・🐟 吳郭魚', 595, 345);
      g.fillStyle = '#fff'; g.font = '800 20px "Noto Sans TC", sans-serif';
      g.fillText('原則：不隨意飼養棄養、不任意放生外來生物！', 595, 425);
      g.fillText('不破壞棲地（棲地破壞是滅絕最大主因！）', 595, 485);

      g.fillStyle = 'rgba(22, 163, 74, 0.24)'; g.beginPath(); g.roundRect(965, 215, 670, 355, 18); g.fill();
      badge(g, 1300, 254, 480, 42, '#16a34a', '#fff', '🇹🇼 守護臺灣特有與保育生物・邁向永續地球');
      g.fillStyle = '#dcfce7'; g.font = '800 21px "Noto Sans TC", sans-serif'; g.textAlign = 'center';
      g.fillText('🐱 石虎・🐦 黑面琵鷺・🐟 櫻花鉤吻鮭・🦋 寬尾鳳蝶', 1300, 345);
      glow(1300, 455, 140, '#fde047', 0.35);
      badge(g, 1300, 455, 560, 64, '#f59e0b', '#451a03', '🏆 國一上下全學年生物 11 章 34 單元完封！', '900 23px "Noto Sans TC", sans-serif');
    }

    ['guo', 'man', 'lian', 'maple'].forEach((k) => drawActor(k, now));
  });
})();
