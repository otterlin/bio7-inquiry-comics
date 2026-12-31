// 皮倫特星球互動探究試片室 v2.1｜全 7 段精雕電影分鏡 ＆ 21 道映後探究題 (theater/episodes_v2.js)
// 純電影無中斷播放（完整重現 7 部曲運鏡、微表情、IK 手臂、嚼豆、四季旅行、三排豌豆田、35mm 膠卷與深夜藤蔓點亮古書）→ 片尾進入「映後探究三問」

(function () {
  window.PIERENT_EPISODES_V2 = {
    1: {
      id: 1,
      code: 'EP01',
      title: '第 1 段｜皮倫特星：一本沒有畫清楚的古書',
      subtitle: '七上 1-1 科學方法（破除傳聞→提出假說）× 四大生命現象預告',
      async play(ctx) {
        const { E, A, say, wait, setBadge } = ctx;
        const S = E.S;
        setBadge('🎬 第 1 段｜皮倫特星：一本沒有畫清楚的古書');
        E.resetAll();
        S.scene = 'pit';
        S.cam = { x: E.TX, y: 510, w: 2040 };
        A.setTheme('pit');

        // Smooth establishing zoom into the ancient book pedestal
        E.camTo(E.TX, 520, 1740, 1800, 'out');
        E.lookAtAll(E.TX, E.GY - 180);
        await wait(450);

        // Open the ancient leather book with golden light cone
        A.SFX.page();
        await E.tween(S, { bookOpen: 1 }, 900, 'out');
        A.SFX.ding(0);
        E.lookAtAll(E.TX, 400);

        // 4 morphing mystery gems rise out of the book
        E.tween(S, { gemsAlpha: 1 }, 2200, 'out');
        await say('maple', '古書上說，宇宙裡藏著四種寶石。');

        // Reveal all 4 legendary gem names one by one with chimes
        for (let i = 0; i < 4; i++) {
          S.gemNames[i] = 1;
          A.SFX.ding(i);
          await wait(420);
        }
        await wait(350);

        E.mood('guo', 'h');
        await say('guo', '聽說湊齊四種，就能得到永恆的力量。');

        E.mood('guo', 'n');
        E.mood('lian', 'q');
        E.tween(S.actors.lian, { head: -0.05 }, 260, 'out');
        await say('lian', '那是什麼樣的力量？寶石又長什麼樣子？');

        E.tween(S.actors.lian, { head: 0 }, 240);
        E.lookAtAll(S.actors.maple.x, E.GY - 300);
        await say('maple', '書上沒有寫。也沒有人真的看過。');

        // Manman lights up — Blue Planet Earth hologram appears!
        E.mood('lian', 'n');
        E.mood('man', 'h');
        A.SFX.pop();
        E.hop('man', 40);
        E.tween(S, { earthAlpha: 1 }, 950, 'out');
        E.lookAtAll(E.TX, 355);
        await say('man', '我聽說有一顆藍色的星球，上面什麼都有！一定也有寶石！');

        E.mood('guo', 'q');
        E.gaze('guo', 0.85, 0, 220);
        await say('guo', '聽誰說的？');

        E.hop('man', 28);
        E.gaze('man', -0.8, 0, 220);
        await say('man', '大家都這樣說啊！');

        // Lian slings camera & grabs vintage suitcase — ready to explore!
        E.mood('guo', 'n');
        E.mood('lian', 'h');
        S.cameraOnLian = 1;
        S.suitcaseOnLian = 1;
        A.SFX.shutter();
        E.camTo(E.TX + 120, 540, 1620, 700, 'ease');
        E.walkTo('lian', 1170, 820);
        await wait(320);
        E.gaze('maple', -0.8, 0, 250);
        await say('lian', '反正也不急，去看看吧。找到了就拍下來！');

        // All four board the docked spaceship and blast off into starry space!
        E.camTo(1260, 520, 1780, 900, 'ease');
        await Promise.all([
          E.walkTo('guo', 1480, 1050),
          E.walkTo('man', 1500, 1000),
          E.walkTo('lian', 1540, 850),
          E.walkTo('maple', 1580, 650)
        ]);
        await Promise.all(['guo', 'man', 'lian', 'maple'].map((k) => E.tween(S.actors[k], { vis: 0 }, 300)));

        A.SFX.scrape();
        E.tween(S, { shipFire: 1 }, 300, 'out');
        await E.tween(S, { shipY: -780 }, 1450, 'in');
        await E.tween(S, { fade: 1 }, 420);

        // Interstellar cruise: Pierent Planet -> Blue Planet Earth!
        S.scene = 'space';
        S.cam = { x: E.TX, y: 540, w: 1920 };
        S.spaceTrip = 0;
        S.spaceFly = 0.04;
        A.setTheme('space');
        await E.tween(S, { fade: 0 }, 420);
        A.SFX.ding(3);
        await E.tween(S, { spaceFly: 0.96 }, 2400, 'ease');
        await wait(240);
        await E.tween(S, { fade: 1 }, 420);
      },
      inquiry: [
        {
          kicker: '🔍 映後探究 1 / 3｜科學方法：區分「傳聞」與「證據」',
          question: '蔓蔓說「大家都這樣說，藍色星球一定有寶石！」如果你是科學小偵探，面對「聽說」來的說法，第一步最應該怎麼做？',
          options: [
            { label: 'A. 大家都這樣說就一定對，直接相信並照著挖寶！', correct: false, who: 'lian', reply: '「大家都說」只是傳聞，不能直接當成科學事實喔！再想想更嚴謹的科學第一步！' },
            { label: 'B. 先將傳聞視為「待驗證的假說」，親自設計觀察或實驗來蒐集證據。', correct: true, who: 'maple', reply: '太棒了！不盲信「聽說」，用實地觀察與客觀證據去驗證假說，正是科學方法最重要的起點！' },
            { label: 'C. 古書都沒畫清楚，太麻煩了乾脆放棄不要探索。', correct: false, who: 'guo', reply: '保持好奇心並動手驗證，才是所有科學發現的起點喔！再選一次吧！' }
          ]
        },
        {
          kicker: '🌱 映後探究 2 / 3｜生命現象預告：如何分辨「生物」與「石頭」？',
          question: '古書留下四個神祕名字（長明・無影・流轉・沉眠）。明天降落地球後，哪一項特徵最能證明撿到的東西是「有生命的生物」？',
          options: [
            { label: 'A. 外表圓圓亮亮、在陽光下會反光。', correct: false, who: 'man', reply: '玻璃珠和水晶石在陽光下也會閃亮反光喔！外表發亮不等於有生命，再試一次！' },
            { label: 'B. 被風吹或用手推的時候會滾動。', correct: false, who: 'guo', reply: '那是受外力推動，並不是生物主動的感應或代謝喔！再想想生命現象的判準！' },
            { label: 'C. 能吸收水分與養分、發芽生長、對環境產生感應並繁殖後代。', correct: true, who: 'lian', reply: '滿分！「代謝、生長、感應、繁殖」正是國中生物判斷生命現象的四大核心判準！' }
          ]
        },
        {
          kicker: '📷 映後探究 3 / 3｜科學態度：蓮為何堅持背相機出發？',
          question: '蓮出發前背上照相機說「找到了就拍下來！」。在科學探究中，保留客觀影像與文字紀錄最重要的目的是什麼？',
          options: [
            { label: 'A. 保留可重複檢驗的客觀證據，避免事後憑模糊記憶猜測或以偏概全。', correct: true, who: 'maple', reply: '完全正確！真實客觀的觀察紀錄，能讓整個團隊反覆核對、找出藏在細節裡的科學規律！' },
            { label: 'B. 只拍自己喜歡的漂亮照片，不符合猜想的畫面通通刪掉。', correct: false, who: 'maple', reply: '科學家絕不挑選或隱瞞證據喔！不符合預期的現象，往往藏著更驚人的真相，再選一次！' },
            { label: 'C. 其實沒必要記錄，靠大腦背起來就永遠不會忘。', correct: false, who: 'lian', reply: '記憶久了容易失真，當場拍照並記下時間與環境條件才最可靠喔！再試一次！' }
          ]
        }
      ]
    },

    2: {
      id: 2,
      code: 'EP02',
      title: '第 2 段｜第一次到地球：圓圓的、綠綠的',
      subtitle: '七上 1-1 觀察 vs 推論 × 2-1 食物中的養分與試劑檢測',
      async play(ctx) {
        const { E, A, say, wait, setBadge } = ctx;
        const S = E.S;
        setBadge('🌍 第 2 段｜第一次到地球：圓圓的、綠綠的');
        E.resetAll(true);
        S.scene = 'earth_wild';
        S.cam = { x: E.TX, y: 515, w: 1860 };
        S.shipY = -640;
        S.shipFire = 1;
        S.shipDoor = 0;
        S.cameraOnLian = 1;
        E.resetActorsFor('earth_hidden');
        S.fade = 1;
        A.setTheme('earth');

        // Spaceship descends smoothly onto the sunny green Earth meadow!
        E.tween(S, { fade: 0 }, 500);
        A.SFX.scrape();
        await E.tween(S, { shipY: 0 }, 1550, 'out');
        S.shipFire = 0;
        A.SFX.thump();
        await wait(280);

        // Cabin door slides open and all four step out onto the grass
        A.SFX.door();
        await E.tween(S, { shipDoor: 1 }, 360, 'out');
        await Promise.all(['man', 'lian', 'guo', 'maple'].map((k) => E.tween(S.actors[k], { vis: 1 }, 240)));

        // Walk out to their meadow marks
        await Promise.all([
          E.walkTo('lian', 520, 1250),
          E.walkTo('man', 780, 1100),
          E.walkTo('guo', 970, 950),
          E.walkTo('maple', 1430, 620)
        ]);
        await wait(250);

        // Look up at the bright blue sky!
        ['guo', 'man', 'lian', 'maple'].forEach((k) => E.gaze(k, 0, -0.95, 320));
        E.mood('lian', 'h');
        E.hop('lian', 34);
        await say('lian', '天是藍的！');

        // Manman spots the wild pea bush, runs over, reaches out with IK arm & plucks a pod!
        E.mood('lian', 'n');
        E.mood('man', 'q');
        E.gaze('man', 0.9, 0.35, 220);
        E.tween(S.actors.guo, { x: 810 }, 550, 'ease');
        await E.walkTo('man', 1055, 520);
        E.gaze('man', 0.85, 0.55, 180);
        await E.aimArm('man', 1, 1155, E.GY - 150, 320);
        await wait(240);
        A.SFX.pop();
        S.podPicked = 1;
        await E.restArm('man', 1, 240);

        // CLOSE-UP SHOT #1: Manman holds up the SHIMMERING OPEN 5-PEA POD!
        await E.aimArm('man', 0, 995, E.GY - 210, 360);
        A.SFX.ding(2);
        E.mood('man', 'h');
        E.gaze('man', -0.8, 0.35, 200);
        E.tween(S, { podOpen: 1 }, 380, 'out');
        await E.camTo(940, 610, 1080, 720, 'ease');
        E.lookAtAll(960, E.GY - 230);
        await say('man', '找到了！圓圓的、綠綠的，一定是寶石！');

        // CLOSE-UP SHOT #2: Tight zoom on Guoguo plucking 1 pea, inspecting it, lifting to mouth, CHEWING!
        await E.camTo(885, 600, 820, 780, 'ease');
        E.mood('guo', 'q');
        E.gaze('guo', 0.85, 0.5, 220);
        const [podX, podY] = E.getManPodPos();
        // Guoguo reaches right hand into Manman's open pod and plucks leftmost pea!
        await E.aimArm('guo', 1, podX - 38, podY + 4, 580);
        await wait(130);
        A.SFX.tick();
        S.peaTaken = 1;
        S.guoPea = 1;
        await wait(180);

        // Guoguo brings the single green pea close to his face to inspect curiously
        E.aimArm('man', 0, 1005, E.GY - 165, 520);
        E.tween(S.actors.guo, { head: 0.06 }, 420, 'ease');
        await E.aimArm('guo', 1, 882, E.GY - 282, 560);
        E.gaze('guo', 0.75, 0.25, 260);
        await wait(260);
        await say('guo', '這個……');

        // Guoguo pops pea into his mouth and CHEWS 5 times with cheek bulge + crunch foley!
        E.tween(S.actors.guo, { head: 0 }, 240);
        await E.aimArm('guo', 1, 818, E.GY - 295, 380);
        E.tween(S, { guoPea: 0 }, 120);
        await wait(140);
        A.SFX.pop();
        E.gaze('guo', 0, 0, 200);
        E.restArm('guo', 1, 360);

        // 5 rhythmic chews!
        S.chewPh = 0.25;
        E.tween(S, { chewOn: 1 }, 160, 'out');
        for (let i = 0; i < 5; i++) {
          setTimeout(() => {
            A.SFX.crunch(i);
            E.tween(S.actors.guo, { hy: 7 }, 140, 'out').then(() => E.tween(S.actors.guo, { hy: 0 }, 170, 'ease'));
          }, i * 410);
        }
        await E.tween(S, { chewPh: 2.25 }, 2050, 'lin');
        await E.tween(S, { chewOn: 0 }, 200);
        E.mood('guo', 'q');
        await wait(480);

        // EUREKA DELICIOUS! Golden sparkles + double happy hop!
        E.mood('guo', 'h');
        A.SFX.ding(4);
        E.tween(S, { sparkle: 1 }, 280, 'out');
        E.hop('guo', 52).then(() => E.hop('guo', 26));
        await say('guo', '好好吃！');
        E.tween(S, { sparkle: 0 }, 300);

        // Manman shocked: "咦？寶石可以吃嗎？"
        E.mood('man', 's');
        A.SFX.surprise();
        await say('man', '咦？寶石可以吃嗎？');

        E.mood('guo', 'n');
        await say('guo', '寶石才不是拿來吃的！');

        // Pull back to wide meadow shot; bring out filled burlap pea sack!
        E.tween(S, { podOpen: 0 }, 260);
        E.restArm('man', 0, 320);
        E.mood('man', 'n');
        await E.camTo(E.TX, 520, 1740, 760, 'ease');
        S.sackN = 6;
        A.SFX.rustle();
        E.tween(S, { sackAlpha: 1 }, 340, 'out');
        E.mood('guo', 'h');
        await say('guo', '不是寶石也沒關係，多帶一些回去！');

        // Maple reminds everyone to document; group poses happily for SNAPSHOT #1!
        E.walkTo('lian', 575, 540);
        await say('maple', '大家記得把發生的事記錄下來。');

        ['guo', 'lian', 'man'].forEach((k) => E.mood(k, 'h'));
        E.lookAtAll(E.TX, 520);
        // Manman & Guoguo raise hands cheering for the camera!
        E.aimArm('man', 1, 1110, E.GY - 340, 360);
        E.aimArm('guo', 0, 735, E.GY - 340, 360);
        await wait(360);

        // LIVE CANVAS POLAROID SNAPSHOT & FILMSTRIP CAPTURE!
        await E.takeSnapshot();
        await wait(950);

        // Pack up & fly home to Pierent Planet with the first sack of peas!
        E.tween(S, { stripAlpha: 0 }, 350);
        await E.tween(S, { fade: 1 }, 420);
        S.scene = 'space';
        S.cam = { x: E.TX, y: 540, w: 1920 };
        S.spaceTrip = 1;
        S.spaceFly = 0.04;
        A.setTheme('space');
        await E.tween(S, { fade: 0 }, 380);
        A.SFX.scrape();
        await E.tween(S, { spaceFly: 0.96 }, 2100, 'ease');
        await wait(240);
        await E.tween(S, { fade: 1 }, 420);
      },
      inquiry: [
        {
          kicker: '🔍 映後探究 1 / 3｜科學方法：分辨「客觀觀察」與「主觀推論」',
          question: '蔓蔓剝開豆莢大喊「圓圓的、綠綠的，一定是寶石！」這句話裡，哪一部分是「客觀觀察」，哪一部分是「主觀推論」？',
          options: [
            { label: 'A. 「圓圓的、綠綠的」是感官觀察；「一定是寶石」是尚未驗證的推論。', correct: true, who: 'lian', reply: '答對了！形狀與顏色是眼睛直接看到的「觀察」；認定它是寶石只是推論，還需要用證據驗證！' },
            { label: 'B. 整句話都是百分之百的客觀觀察，因為蔓蔓親眼看到了。', correct: false, who: 'maple', reply: '眼睛只能看到「圓圓、綠綠」，看不到它是不是「寶石」喔！記得把觀察和猜想分開，再選一次！' },
            { label: 'C. 「一定是寶石」才是觀察，「圓圓綠綠」反而是推論。', correct: false, who: 'guo', reply: '剛好相反囉！透過視覺直接得到的描述叫觀察，猜測它的身分才叫推論，再試一次！' }
          ]
        },
        {
          kicker: '🍱 映後探究 2 / 3｜食物中的養分與能量（七上 2-1）',
          question: '果果吃了新鮮豌豆直呼「好好吃！」。豌豆含有多種養分，其中哪一組屬於「能提供熱量（能量）」的產能養分？',
          options: [
            { label: 'A. 水、礦物質、維生素（這三種熱量最高）。', correct: false, who: 'man', reply: '小心會考陷阱！水、礦物質和維生素對生理機能超重要，但它們「不能提供熱量」喔！再選一次！' },
            { label: 'B. 醣類、蛋白質、脂質（三大產能養分）。', correct: true, who: 'maple', reply: '精準滿分！醣類（4 大卡/克）、蛋白質（4 大卡/克）與脂質（9 大卡/克）才是提供生物能量的三大養分！' },
            { label: 'C. 只有喝純水能產生熱量，植物種子都沒有能量。', correct: false, who: 'guo', reply: '純水沒有熱量喔！豌豆裡頭儲存了豐富的澱粉（醣類）與蛋白質，再想想三大產能養分！' }
          ]
        },
        {
          kicker: '🧪 映後探究 3 / 3｜野外實驗安全：如何安全檢驗未知植物養分？',
          question: '真實野外調查時不可像果果隨意把未知植物放進嘴裡！若要在實驗室安全檢驗豌豆是否含「澱粉」與「葡萄糖」，應選哪組試劑？',
          options: [
            { label: 'A. 全部丟進清水裡，浮起來就是澱粉、沉下去就是糖。', correct: false, who: 'lian', reply: '丟進清水只能看密度浮沉，測不出裡頭的化學養分成分喔！再想想課本的兩大檢驗試劑！' },
            { label: 'B. 滴稀鹽酸，有冒氣泡就代表富含葡萄糖。', correct: false, who: 'maple', reply: '稀鹽酸是用來檢驗碳酸鈣（如貝殼、石灰岩）的，不能測澱粉和葡萄糖喔！再選一次！' },
            { label: 'C. 用「碘液」測澱粉（變藍黑色），用「本氏液隔水加熱」測葡萄糖（藍→綠黃橘紅）。', correct: true, who: 'maple', reply: '漂亮！碘液免加熱測澱粉、本氏液必隔水加熱測葡萄糖——用科學試劑既安全又準確！' }
          ]
        }
      ]
    },

    3: {
      id: 3,
      code: 'EP03',
      title: '第 3 段｜豌豆快吃完了：補貨，順便找寶石',
      subtitle: '七下 5-1 多元生態系適應 × 七上 1-3 細胞滲透作用 × 長期定點觀察',
      async play(ctx) {
        const { E, A, say, wait, setBadge } = ctx;
        const S = E.S;
        setBadge('🎒 第 3 段｜豌豆快吃完了：補貨，順便找寶石');
        E.resetAll(true);
        S.scene = 'pit';
        S.cam = { x: 760, y: 550, w: 1580 };
        S.sackAlpha = 1;
        S.sackN = 1;
        S.cameraOnLian = 1;
        S.fade = 1;
        A.setTheme('pit');

        await E.tween(S, { fade: 0 }, 420);
        E.lookAtAll(680, E.GY - 80);
        E.mood('guo', 'q');
        await say('guo', '帶回來的豌豆，快吃完了。');

        E.mood('man', 'h');
        E.hop('man', 38);
        A.SFX.pop();
        await say('man', '那就再去補貨！順便到地球各個角落找寶石！');

        // Montage 1: Sunny Ocean Beach!
        await E.tween(S, { fade: 1 }, 360);
        S.scene = 'travel_beach';
        S.cam = { x: E.TX, y: 530, w: 1840 };
        S.sackAlpha = 1; S.sackN = 5;
        E.resetActorsFor('pit');
        S.actors.guo.x = 560; S.actors.man.x = 770; S.actors.lian.x = 1040; S.actors.maple.x = 1280;
        S.cameraOnLian = 1;
        A.setTheme('travel');
        await E.tween(S, { fade: 0 }, 380);
        A.SFX.wave();
        ['guo', 'man', 'lian'].forEach((k) => E.mood(k, 'h'));
        E.aimArm('man', 1, 860, E.GY - 340, 340);
        E.hop('man', 36);
        await say('lian', '我們先飛去了陽光燦爛的海邊沙灘——連螃蟹跟貝殼都和外星完全不一樣！');
        await E.takeSnapshot();
        await wait(520);
        E.tween(S, { stripAlpha: 0 }, 280);

        // Montage 2: Snowy Pine Forest & Snowman!
        await E.tween(S, { fade: 1 }, 360);
        S.scene = 'travel_snow';
        S.cam = { x: E.TX, y: 530, w: 1820 };
        E.resetActorsFor('pit');
        S.actors.guo.x = 640; S.actors.man.x = 850; S.actors.lian.x = 1360; S.actors.maple.x = 1560;
        S.cameraOnLian = 1;
        await E.tween(S, { fade: 0 }, 380);
        A.SFX.snow();
        E.mood('guo', 'h'); E.mood('man', 'h');
        E.lookAtAll(1140, E.GY - 180);
        E.aimArm('guo', 1, 950, E.GY - 260, 340);
        E.hop('guo', 30);
        await say('man', '又飛去冰天雪地的松樹林堆了大雪人！地球的氣候差異竟然這麼大！');
        await E.takeSnapshot();
        await wait(500);
        E.tween(S, { stripAlpha: 0 }, 260);

        // Montage 3: Rainy Path with Umbrellas -> Dash into Spaceship!
        await E.tween(S, { fade: 1 }, 340);
        S.scene = 'travel_rain';
        S.cam = { x: E.TX, y: 535, w: 1840 };
        S.umbrellaOn = 1;
        E.resetActorsFor('pit');
        S.actors.guo.x = 460; S.actors.man.x = 690; S.actors.lian.x = 920; S.actors.maple.x = 1150;
        await E.tween(S, { fade: 0 }, 360);
        A.SFX.rain();
        await Promise.all([
          E.walkTo('guo', 780, 950),
          E.walkTo('man', 980, 950),
          E.walkTo('lian', 1180, 950),
          E.walkTo('maple', 1360, 950)
        ]);
        await say('man', '遇上大雨趕緊撐傘跑回飛船——今天就在飛船廚房開伙吧！');

        // Montage 4: Cozy Spaceship Kitchen (Steaming Pea Soup + Salted Cucumber Osmosis!)
        await E.tween(S, { fade: 1 }, 360);
        S.scene = 'travel_kitchen';
        S.cam = { x: 960, y: 560, w: 1620 };
        S.cucumberSalt = 0;
        E.resetActorsFor('kitchen');
        await E.tween(S, { fade: 0 }, 380);
        A.SFX.bubble();
        E.mood('guo', 'h'); E.mood('man', 'h');
        E.lookAtAll(630, E.GY - 190);
        await say('man', '哇，一大鍋熱騰騰的豌豆湯好香！果果還切了小黃瓜撒鹽涼拌耶！');

        // Zoom in on salted cucumber osmosis bowl!
        await E.camTo(1010, 620, 1180, 720, 'ease');
        E.mood('guo', 'q');
        E.lookAtAll(1045, E.GY - 190);
        A.SFX.rustle();
        await E.tween(S, { cucumberSalt: 1 }, 1400, 'ease');
        A.SFX.surprise();
        await say('guo', '奇怪！我一滴水都沒倒進碗裡，撒完鹽沒多久，小黃瓜怎麼自己縮水變軟、碗底還積了一大灘水？');

        E.mood('maple', 'n');
        await say('maple', '這就是細胞裡的「滲透作用」——地球的廚房裡都藏著科學奧秘呢。');

        // Climax: Back on Pierent Planet with a HUGE mountain of luggage!
        await E.tween(S, { fade: 1 }, 380);
        S.scene = 'pit';
        S.cam = { x: 1020, y: 530, w: 1780 };
        S.luggagePile = 1;
        S.sackAlpha = 1; S.sackN = 6;
        E.resetActorsFor('pit');
        S.actors.guo.x = 420; S.actors.man.x = 640; S.actors.lian.x = 870; S.actors.maple.x = 1560;
        A.setTheme('pit');
        await E.tween(S, { fade: 0 }, 380);
        A.SFX.thump();
        E.lookAtAll(1230, E.GY - 130);
        E.mood('maple', 'q');
        await say('maple', '大家看看飛船旁邊——每補一次貨，我們的行李怎麼越帶越多？');

        E.mood('guo', 'h');
        E.hop('guo', 36);
        await say('guo', '乾脆住下來吧！');

        E.mood('man', 'h');
        E.hop('man', 44);
        A.SFX.ding(3);
        await say('man', '好耶！把葉子房子也運去地球，這樣找寶石跟研究生命都方便多了！');
        await wait(240);
        await E.tween(S, { fade: 1 }, 420);
      },
      inquiry: [
        {
          kicker: '🌍 映後探究 1 / 3｜生態多樣性：不同環境的生物適應（七下 5-1）',
          question: '四人逛過溫暖海邊與寒冷雪地，發現兩地的動植物構造截然不同！這最主要是因為什麼原因？',
          options: [
            { label: 'A. 各地溫度、水分與光照不同，生物經長期演化發展出適應該棲地的構造與行為。', correct: true, who: 'maple', reply: '完全正確！從海邊螃蟹貝殼到極地厚毛動物，環境篩選塑造了豐富繽紛的「生態系與物種多樣性」！' },
            { label: 'B. 所有生物都能住在任何氣候，只是牠們剛好隨機抽籤決定住處。', correct: false, who: 'lian', reply: '把熱帶珊瑚搬到雪地可是活不了的喔！生物構造和環境條件密不可分，再選一次！' },
            { label: 'C. 因為地球上的生物每天都會隨心情自己變身換造型。', correct: false, who: 'man', reply: '哈哈要是我也能隨心情變身就好玩了！但真實生物的適應特徵是漫長世代演化而來的喔，再試一次！' }
          ]
        },
        {
          kicker: '🥒 映後探究 2 / 3｜細胞所需物質：滲透作用（七上 1-3）',
          question: '飛船廚房裡，涼拌小黃瓜撒上鹽巴後「縮水變軟、碗底冒出大量水分」，這背後的細胞學原理是什麼？',
          options: [
            { label: 'A. 鹽巴碰到空氣會化學反應直接變出一整碗水。', correct: false, who: 'guo', reply: '食鹽不會憑空變出那麼多水喔！那些水其實是從小黃瓜細胞裡面跑出來的，再想想水分移動的方向！' },
            { label: 'B. 細胞外鹽水濃度高，水分透過「細胞膜」由細胞內往外滲透流失（滲透作用）。', correct: true, who: 'maple', reply: '超精準！水由低濃度（水多）往高濃度（水少）穿過細胞膜的現象就是「滲透作用」，細胞失水萎縮才變軟！' },
            { label: 'C. 因為鹽巴把小黃瓜堅硬的細胞壁全部溶解破掉了。', correct: false, who: 'lian', reply: '植物有堅固的細胞壁不會被鹽巴溶化喔！是水分穿透細胞膜流失造成細胞膜與細胞壁分離萎縮，再選一次！' }
          ]
        },
        {
          kicker: '📅 映後探究 3 / 3｜科學研究方法：為何決定定居地球長期觀察？',
          question: '四人決定運來葉子房子定居地球！在生物學研究中，「長期定點觀察」最大的科學價值是什麼？',
          options: [
            { label: 'A. 可以省下寫紀錄的時間，因為自然界每天長得都一樣。', correct: false, who: 'lian', reply: '每天的氣溫、花朵、昆蟲和植物高度都在悄悄改變喔！長期駐點反而是為了完整記錄變化，再試一次！' },
            { label: 'B. 只是為了多煮幾鍋豌豆湯，跟科學探究沒有關係。', correct: false, who: 'guo', reply: '雖然我很愛喝豌豆湯，但駐點在科學上有更重要的價值喔！想想生命週期和季節變化！' },
            { label: 'C. 能連續追蹤生物隨日夜、季節與世代演變的完整生命週期，不易以偏概全。', correct: true, who: 'maple', reply: '太讚了！從發芽、開花結莢到四季更迭，唯有長期駐點追蹤才能看見大自然最真實的規律！' }
          ]
        }
      ]
    },

    4: {
      id: 4,
      code: 'EP04',
      title: '第 4 段｜住下來：自己種',
      subtitle: '七上 2-3 光合作用原料 × 七下 1-2 開花結果與有性生殖遺傳伏筆',
      async play(ctx) {
        const { E, A, say, wait, setBadge } = ctx;
        const S = E.S;
        setBadge('🏡 第 4 段｜住下來：自己種');
        E.resetAll(true);
        S.scene = 'earth_farm';
        S.cam = { x: E.TX, y: 515, w: 1840 };
        S.tod = 0.30;
        S.houseAlpha = 1;
        S.houseDropY = -520;
        S.farmGrow = 0;
        S.cameraOnLian = 1;
        E.resetActorsFor('farm');
        S.fade = 1;
        A.setTheme('earth');

        // Leaf House gently lands onto the sunny Earth hill!
        E.tween(S, { fade: 0 }, 420);
        A.SFX.scrape();
        await E.tween(S, { houseDropY: 0 }, 1250, 'out');
        A.SFX.thump();
        E.mood('guo', 'h'); E.mood('man', 'h');
        E.hop('guo', 32);
        await say('guo', '葉子房子安頓好了！既然住下來，我們就自己種豌豆吧！');

        E.hop('man', 42);
        E.aimArm('man', 1, 980, E.GY - 260, 320);
        await say('man', '種多一點！我要種滿滿三大排！');
        E.restArm('man', 1, 260);

        // Watering + Time-Lapse Growth (Sprouts -> Tall Vines -> Sun Arcing!)
        A.SFX.water();
        E.tween(S, { watering: 1 }, 260);
        E.lookAtAll(960, E.GY - 90);
        await E.tween(S, { farmGrow: 0.56, tod: 0.44 }, 2200, 'ease');
        E.tween(S, { watering: 0 }, 260);
        A.SFX.ding(1);

        // Zoom slightly toward the lush 3-row pea field
        await E.camTo(1000, 560, 1520, 760, 'ease');
        E.mood('man', 's');
        await say('man', '哇！才過沒幾天，小小的種子曬了太陽、喝了水，竟然長成比我還高的翠綠藤蔓！');

        // Bloom purple & white blossoms + Fluttering Butterfly + Plump Pods!
        S.butterflyAlpha = 1; S.butterflyT = 0;
        A.SFX.ding(3);
        E.tween(S, { butterflyT: 1 }, 3200, 'ease');
        await E.tween(S, { farmGrow: 1.0, tod: 0.52 }, 2000, 'out');
        E.mood('lian', 'h');
        E.lookAtAll(1060, E.GY - 200);
        await say('lian', '快看！一隻蝴蝶剛飛過紫色的豌豆花，花謝後枝條上就掛滿了一串串飽滿的綠色豆莢！');

        E.tween(S, { butterflyAlpha: 0 }, 400);
        E.mood('guo', 'h');
        await say('guo', '剝開豆莢，裡面又是一顆顆飽滿的新豌豆！原來花朵不只是好看，還是植物的生殖器官呀！');

        E.mood('maple', 'q');
        await say('maple', '仔細看這三排豌豆——有的開紫花、有的開白花；為什麼同一種植物會有這麼多不同的性狀呢？');

        // Harvest group photo!
        await E.camTo(E.TX, 520, 1780, 680, 'ease');
        ['guo', 'man', 'lian'].forEach((k) => E.mood(k, 'h'));
        E.aimArm('man', 1, 930, E.GY - 340, 320);
        E.aimArm('guo', 0, 570, E.GY - 340, 320);
        await wait(260);
        await E.takeSnapshot();
        await wait(780);
        E.tween(S, { stripAlpha: 0 }, 320);
        await E.tween(S, { fade: 1 }, 420);
      },
      inquiry: [
        {
          kicker: '☀️ 映後探究 1 / 3｜光合作用：植物長大的有機物從哪裡來？（七上 2-3）',
          question: '豌豆從小小一顆種子長成高大藤蔓，增加的有機物（澱粉、纖維素）主要原料是從哪裡來的？',
          options: [
            { label: 'A. 全部都是根部直接從泥土裡把大塊澱粉和泥巴吃進去的。', correct: false, who: 'maple', reply: '泥土只提供水分和少量礦物質喔！海爾蒙特的柳樹實驗就證明土重幾乎沒減少，再想想光合作用原料！' },
            { label: 'B. 葉綠體利用光能，將空氣中的「二氧化碳」與根部吸收的「水」合成葡萄糖等養分。', correct: true, who: 'maple', reply: '完全正確！光合作用把看不見的二氧化碳與水轉化為葡萄糖並釋放氧氣，植物就是地球的太陽能工廠！' },
            { label: 'C. 只要關在全黑櫃子裡多澆水，就能靠光合作用越長越胖。', correct: false, who: 'lian', reply: '沒有光照就無法啟動光反應喔！綠色植物需要陽光才能行光合作用製造養分，再選一次！' }
          ]
        },
        {
          kicker: '🌺 映後探究 2 / 3｜有性生殖：花如何變成豆莢與豌豆？（七下 1-2）',
          question: '當豌豆花完成授粉與受精後，我們吃到的「一顆顆豌豆種子」與外面的「整個豆莢」，分別由花的哪個構造發育而來？',
          options: [
            { label: 'A. 花瓣捲起來變成豆莢，葉子縮成裡面的豌豆。', correct: false, who: 'man', reply: '花瓣授粉後通常會枯萎掉落喔！發育成果實和種子的是花朵中心雌蕊的構造，再選一次！' },
            { label: 'B. 胚珠發育成「種子（豌豆）」，子房發育成「果實（豆莢）」。', correct: true, who: 'lian', reply: '記超牢！一條豆莢裡有 5 顆豌豆，就代表原本子房裡至少有 5 個胚珠成功受精發育成種子喔！' },
            { label: 'C. 雄蕊的花藥直接膨大變成豆莢。', correct: false, who: 'guo', reply: '花藥是產生花粉（內含精細胞）的地方，孕育種子與果實的是雌蕊的子房與胚珠喔，再試一次！' }
          ]
        },
        {
          kicker: '🧬 映後探究 3 / 3｜遺傳變異：開花結果（有性生殖）的演化優勢（七下 Ch2）',
          question: '比起剪枝扦插（無性生殖），豌豆透過「開花結果的有性生殖」產生後代，在演化上最大的優勢是什麼？',
          options: [
            { label: 'A. 經減數分裂與受精重新組合基因，後代變異較多，更能適應環境劇變。', correct: true, who: 'maple', reply: '太精彩了！這正是孟德爾用豌豆紫花與白花解開「顯隱性遺傳法則」的起點！' },
            { label: 'B. 每個後代的基因都和親代百分之百完全一模一樣，絕不改變。', correct: false, who: 'lian', reply: '基因完全一模一樣那是「無性生殖」的特徵喔！有性生殖會帶來豐富的性狀組合，再選一次！' },
            { label: 'C. 不需要精細胞與卵結合，剪一片葉子插土就會開出不同顏色的花。', correct: false, who: 'guo', reply: '剪葉子插土屬於營養器官繁殖（無性生殖），有性生殖需要配子結合喔，再試一次！' }
          ]
        }
      ]
    },

    5: {
      id: 5,
      code: 'EP05',
      title: '第 5 段｜膠卷：後來發生的好多故事',
      subtitle: '國中生物全冊大串聯：組成層次 × 反射 vs 意識 × 10% 能量金字塔',
      async play(ctx) {
        const { E, A, say, wait, setBadge } = ctx;
        const S = E.S;
        setBadge('🎞️ 第 5 段｜膠卷：後來發生的好多故事');
        E.resetAll(true);
        S.scene = 'film_reel';
        S.cam = { x: E.TX, y: 540, w: 1920 };
        S.reelPos = 0;
        S.reelFocus = 0;
        S.cameraOnLian = 1;
        E.resetActorsFor('reel');
        S.fade = 1;
        A.setTheme('reel');

        await E.tween(S, { fade: 0 }, 420);
        ['guo', 'man', 'lian', 'maple'].forEach((k) => E.gaze(k, 0, -0.75, 280));
        E.mood('lian', 'h');
        E.hop('lian', 26);
        await say('lian', '定居地球後，我們從顯微鏡下的細胞、神經反射到整座菜園生態系，竟然拍了滿滿一大捲 56 格底片！');

        // Scroll to Frame 1 (Plant vs Animal Levels of Organization)
        A.SFX.reel();
        S.reelFocus = 1;
        await E.tween(S, { reelPos: 0.14 }, 1100, 'ease');
        E.mood('man', 'q');
        E.aimArm('man', 1, 860, 560, 320);
        await say('man', '你看這幾格！用複式顯微鏡看過洋蔥表皮細胞後才發現——植物竟然比動物少了一個「器官系統」層次！');
        E.restArm('man', 1, 240);

        // Scroll to Frame 4 (Hot Pot Spinal Reflex vs Ruler Catch)
        A.SFX.reel();
        S.reelFocus = 4;
        await E.tween(S, { reelPos: 0.56 }, 1450, 'ease');
        E.mood('guo', 'h');
        E.hop('guo', 28);
        await say('guo', '哈哈這格我也記得！手不小心碰到燙鍋子「咻」一聲瞬間縮回，比我們玩接尺遊戲快上好幾倍呢！');

        // Scroll to Frame 6 (Garden Food Chain & 10% Energy Pyramid)
        A.SFX.reel();
        S.reelFocus = 6;
        await E.tween(S, { reelPos: 0.92 }, 1400, 'ease');
        E.mood('maple', 'n');
        await say('maple', '再看最後這幾格菜園底片：豌豆養活了菜青蟲，菜青蟲被麻雀吃掉，麻雀又被老鷹捕食——每一層能量都在悄悄流動。');

        E.mood('lian', 'n');
        await say('lian', '拍了這麼多精彩的故事，把底片收好，天色也快暗了，我們出去看看豌豆田吧。');
        await wait(240);
        await E.tween(S, { fade: 1 }, 420);
      },
      inquiry: [
        {
          kicker: '🔬 映後探究 1 / 3｜生物體的組成層次（七上 1-4）',
          question: '底片對照了「動物（如人類）」與「植物（如豌豆）」的組成層次——植物比動物少了哪一個層次？',
          options: [
            { label: 'A. 植物沒有「細胞」，直接從組織開始。', correct: false, who: 'lian', reply: '所有生物（除病毒外）的基本單位都是細胞喔！洋蔥表皮就是滿滿的植物細胞，再選一次！' },
            { label: 'B. 植物沒有「器官」，葉子和花都不算器官。', correct: false, who: 'guo', reply: '根、莖、葉、花、果實、種子全都是植物的「器官」喔！想想更高一層是什麼？' },
            { label: 'C. 植物沒有「器官系統」，由根莖葉花果實種子等器官直接組成個體。', correct: true, who: 'maple', reply: '滿分！動物五層次（細胞→組織→器官→器官系統→個體），植物四層次【無器官系統】！' }
          ]
        },
        {
          kicker: '🧠 映後探究 2 / 3｜協調作用：脊髓反射 vs 大腦意識反應（七上 4-2）',
          question: '比較「手碰熱鍋瞬間縮回」與「看到尺掉落伸手接尺」兩格底片，哪一項敘述完全正確？',
          options: [
            { label: 'A. 兩者都是大腦下達指令的意識反應，只是縮手比較快。', correct: false, who: 'man', reply: '手碰熱鍋為了保護身體免於燙傷，來不及等大腦思考喔！再想想哪個中樞負責頸部以下反射！' },
            { label: 'B. 「碰熱鍋縮手」由脊髓控制屬反射作用；「視覺接尺」需經大腦意識判斷。', correct: true, who: 'lian', reply: '精準無誤！縮手反射不經大腦反應最快，接著訊號才傳到大腦感覺痛；接尺則是完整的意識神經傳導路徑！' },
            { label: 'C. 兩者都是完全不經大腦的反射作用。', correct: false, who: 'maple', reply: '接尺必須用眼睛看、大腦判斷再命令手指夾住，屬於意識行為而非反射喔！再試一次！' }
          ]
        },
        {
          kicker: '🔺 映後探究 3 / 3｜生態系能量流動與 10% 能量金字塔（七下 4-3）',
          question: '在「豌豆 → 菜青蟲 → 麻雀 → 老鷹」食物鏈中，能量往上一階層傳遞時會呈現什麼規律？',
          options: [
            { label: 'A. 單向流動且逐層遞減（約只有 10% 傳到下一階，其餘多以熱能散失）。', correct: true, who: 'maple', reply: '答對了！能量單向流動無法循環回收，因此生態系必須靠太陽能與生產者不斷補充電力，才能維持生生不息！' },
            { label: 'B. 能量會 100% 全部保留，老鷹死後會把同樣的能量完美循環回太陽。', correct: false, who: 'guo', reply: '「物質（碳、氮）」可以循環，但「能量」在呼吸作用裡會以熱能散失，不能循環喔！再選一次！' },
            { label: 'C. 越往高階消費者能量越多，所以老鷹數量一定比豌豆多。', correct: false, who: 'lian', reply: '底層生產者總能量最多，越往上可支撐的生物量越少，才形成金字塔喔！再試一次！' }
          ]
        }
      ]
    },

    6: {
      id: 6,
      code: 'EP06',
      title: '第 6 段｜傍晚：還是沒有找到',
      subtitle: '高頻迷思「乾燥種子休眠」× 科學本質反思 × 生命流轉伏筆',
      async play(ctx) {
        const { E, A, say, wait, setBadge } = ctx;
        const S = E.S;
        setBadge('🌇 第 6 段｜傍晚：還是沒有找到');
        E.resetAll(true);
        S.scene = 'earth_farm';
        S.cam = { x: E.TX, y: 520, w: 1780 };
        S.tod = 0.74; // Warm golden sunset!
        S.houseAlpha = 1;
        S.farmGrow = 1;
        S.cameraOnLian = 1;
        E.resetActorsFor('farm');
        S.fade = 1;
        A.setTheme('sunset');

        await E.tween(S, { fade: 0 }, 480);
        // Gentle twilight transition during sunset reflection
        E.tween(S, { tod: 0.86 }, 9000, 'lin');

        // Guoguo holds up dried pea seeds for next planting
        S.seedHandAlpha = 1;
        await E.aimArm('guo', 1, 735, E.GY - 260, 420);
        E.mood('guo', 'h');
        E.lookAtAll(735, E.GY - 250);
        await say('guo', '留幾顆乾燥的種子再種下去，明年又會長出一大片。');
        E.restArm('guo', 1, 360);
        E.tween(S, { seedHandAlpha: 0 }, 300);

        // Lian looks down at her fan of Polaroid photos wistfully
        S.photoFanAlpha = 1;
        await E.aimArm('lian', 0, 1020, E.GY - 250, 420);
        E.mood('lian', 'n');
        E.tween(S.actors.lian, { head: -0.05 }, 300);
        E.gaze('lian', -0.45, 0.55, 280);
        await say('lian', '照片也拍了好多好多。可是……沒有一張是寶石。');
        E.tween(S.actors.lian, { head: 0 }, 260);
        E.restArm('lian', 0, 320);
        E.tween(S, { photoFanAlpha: 0 }, 300);

        // Manman cheers everyone up with boundless optimism!
        E.mood('man', 'h');
        A.SFX.pop();
        E.hop('man', 42);
        await say('man', '明天！明天一定找到！');

        E.mood('guo', 'h');
        E.hop('guo', 22);
        await say('guo', '好，先吃飯。');

        // Maple pauses quietly, glancing toward the open ancient book on the wooden crate...
        E.gaze('maple', 0.9, 0.45, 360);
        await say('maple', '或許，我們一直在找的寶石，從來就不長得像大家想像中冰冷的石頭……');

        // All four walk gently back into the warm glowing Leaf House for dinner
        E.camTo(620, 530, 1620, 1100, 'ease');
        await Promise.all([
          E.walkTo('guo', 360, 1100),
          E.walkTo('man', 370, 1250),
          E.walkTo('lian', 380, 1450),
          E.walkTo('maple', 390, 1650)
        ]);
        A.SFX.door();
        await Promise.all(['guo', 'man', 'lian', 'maple'].map((k) => E.tween(S.actors[k], { vis: 0 }, 380)));
        await wait(320);
        await E.tween(S, { fade: 1 }, 520);
      },
      inquiry: [
        {
          kicker: '🌱 映後探究 1 / 3｜高頻會考迷思：乾燥靜止的種子算生物嗎？',
          question: '果果留了一把「乾燥靜止的豌豆種子」準備以後再種——這些一動也不動的乾燥種子算不算「生物」？',
          options: [
            { label: 'A. 算生物！它們只是處於「休眠」狀態，遇適當水分、溫度與空氣就會萌發生長。', correct: true, who: 'maple', reply: '精準破解會考大魔王迷思！乾燥種子內含活的胚，只是代謝極慢進入休眠（就像古書裡的「沉眠石」呢！）。' },
            { label: 'B. 不算生物，因為放在袋子裡完全不會動、也不會變大。', correct: false, who: 'man', reply: '可是果果只要澆水種進土裡，它們馬上就發芽長出一大片耶！別被休眠騙了，再選一次！' },
            { label: 'C. 要等開出花才算生物，種子和幼苗都還不算。', correct: false, who: 'lian', reply: '只要具有活細胞與生命潛能，從受精卵、種子到成株通通都是生物喔！再試一次！' }
          ]
        },
        {
          kicker: '🧭 映後探究 2 / 3｜科學本質：沒找到原本猜的東西，算研究失敗嗎？',
          question: '在科學探究中，如果田野調查或實驗「沒有找到原本假設的東西」，科學家通常會怎麼看待這個結果？',
          options: [
            { label: 'A. 徹底失敗，應該把所有照片與筆記全部銷毀假裝沒發生。', correct: false, who: 'lian', reply: '千萬別燒掉我的底片呀！真實客觀的觀測紀錄永遠有價值，再想想科學史上的大發現！' },
            { label: 'B. 珍貴的科學進程！排除舊假說、重新檢視真實證據，往往能發現比預期更驚人的真相。', correct: true, who: 'maple', reply: '說得太好了！科學史上許多劃時代突破，都是因為沒找到原本以為的東西，回頭細看證據才迎來頓悟！' },
            { label: 'C. 自己畫一顆假寶石貼在照片上交差就好。', correct: false, who: 'guo', reply: '造假數據會誤導所有人喔！誠實面對觀察證據才是真正的科學精神，再選一次！' }
          ]
        },
        {
          kicker: '💎 映後探究 3 / 3｜伏筆推理：生生不息呼應哪顆古書寶石？',
          question: '想想果果說的「留幾顆再種下去，又會長出一大片」——這種代代延續的現象，最呼應古書四寶石中的哪一個特質？',
          options: [
            { label: 'A. 永遠固定不變、絕不繁衍的冰冷石頭。', correct: false, who: 'man', reply: '冰冷石頭種進土裡可不會長出一大片小石頭喔！再想想能代代延續的特性！' },
            { label: 'B. 透過「生殖與遺傳」讓生命與基因代代相傳、永不中斷的「流轉」力量！', correct: true, who: 'maple', reply: '好敏銳的洞察力！帶著這個念頭——夜深人靜、沒有人看見的時候，奇蹟就要發生了……' },
            { label: 'C. 純粹是泥土自己憑空變出新的豌豆。', correct: false, who: 'guo', reply: '泥土可不會自己憑空變出豌豆（巴斯德早已推翻自然發生說喔！），是種子讓生命代代流轉！' }
          ]
        }
      ]
    },

    7: {
      id: 7,
      code: 'EP07',
      title: '第 7 段｜沒有人看見的時候（最終彩蛋）',
      subtitle: '全劇終極揭曉：長明・無影・流轉・沉眠＝地球生命的四大永續奧秘',
      async play(ctx) {
        const { E, A, say, wait, setBadge } = ctx;
        const S = E.S;
        setBadge('🌌 第 7 段｜沒有人看見的時候（終極彩蛋）');
        E.resetAll(true);
        S.scene = 'night_book_vine';
        S.cam = { x: E.TX, y: 580, w: 1580 };
        S.vineProg = 0;
        S.gemBloom = [0, 0, 0, 0];
        S.dawn = 0;
        S.endCaptionAlpha = 0;
        E.resetActorsFor('hidden_all');
        S.fade = 1;
        A.setTheme('night');

        await E.tween(S, { fade: 0 }, 650);
        // Slow intimate zoom onto the open ancient book on the wooden crate
        E.camTo(E.TX, 610, 1260, 1800, 'ease');
        await say('maple', '（旁白）夜深了，大家都在溫暖的葉子屋裡熟睡。田邊木箱上，攤開著那本來自皮倫特星的古書……');

        // Silently, a tender green pea vine climbs onto the open book!
        A.SFX.rustle();
        await E.tween(S, { vineProg: 1 }, 2600, 'ease');

        // As the vine reaches each faded gem outline, 4 luminous blossoms ignite one by one!
        for (let i = 0; i < 4; i++) {
          A.SFX.bloom(i);
          await E.tween(S.gemBloom, { [i]: 1 }, 720, 'out');
          await wait(240);
        }
        await say('maple', '（旁白）就在沒有人看見的時候，豌豆藤蔓悄悄爬上書頁——在長明、無影、流轉、沉眠四個空白輪廓裡，綻放出生命的光芒！');

        // Pull back & let golden rose dawn rise over the Earth hills!
        A.setTheme('dawn');
        A.SFX.dawn();
        E.camTo(E.TX, 520, 1840, 2200, 'ease');
        await E.tween(S, { dawn: 1 }, 2400, 'ease');

        // Manman bursts out of the Leaf House into the sunlit morning!
        S.actors.man.x = 340; S.actors.man.vis = 1;
        S.actors.man.ex = 'h';
        A.SFX.door();
        await E.walkTo('man', 760, 1050);
        E.hop('man', 48).then(() => E.hop('man', 28));
        A.SFX.pop();
        await say('man', '早安！今天一定要找到寶石！');

        // Poetic closing title card matching ang7946.github.io/demo/!
        A.SFX.ding(4);
        await E.tween(S, { endCaptionAlpha: 1 }, 950, 'out');
        await say('maple', '「寶石還沒有找到。——真的嗎？」只要張開科學的雙眼，最閃耀的寶石就在你身邊每一處生命裡。');
        await wait(1100);
        await E.tween(S, { fade: 1 }, 650);
      },
      inquiry: [
        {
          kicker: '✨ 終極解碼 1 / 3｜彩蛋揭曉：四種寶石真正的秘密',
          question: '深夜豌豆藤蔓點亮了古書上的「長明石・無影石・流轉石・沉眠石」！古書所說「永恆的力量」真正隱喻的是什麼？',
          options: [
            { label: 'A. 地球地底下真的埋了四顆能賣很多錢的巨型鑽石。', correct: false, who: 'maple', reply: '再仔細看書頁上綻放的豌豆花與嫩葉——那不是冰冷的鑽石，而是比鑽石更珍貴的生命奇蹟喔！再選一次！' },
            { label: 'B. 地球生命靠「能量代謝、感應恆定、生殖遺傳、休眠適應」在數十億年裡生生不息的永續力量！', correct: true, who: 'maple', reply: '沒錯！原來「永恆的力量」不在冰冷石頭裡，而在每一株發芽的植物、每一顆跳動的心臟與延續不斷的生命裡！' },
            { label: 'C. 古書壞掉了，只是螢火蟲剛好停在書上發光。', correct: false, who: 'guo', reply: '你看藤蔓剛好沿著四個寶石輪廓開出四朵光之花，這正是大自然給我們的終極解答喔！再試一次！' }
          ]
        },
        {
          kicker: '🧬 終極解碼 2 / 3｜全冊大統合：四寶石 × 國中生物核心脈絡',
          question: '若把古書四寶石與整學年國中生物核心概念配對，下列哪一組詮釋最完整貼切？',
          options: [
            { label: 'A. 長明(光合與呼吸能量)｜無影(感應與恆定調控)｜流轉(繁殖、遺傳與生態循環)｜沉眠(種子休眠與環境適應)', correct: true, who: 'lian', reply: '完美串聯整整一年的國中生物！我們以為一直沒找到寶石，其實每天都在親手照顧、吃進肚子、也用相機拍下了它們！' },
            { label: 'B. 四種寶石全都是在形容不會呼吸也不會生長的石塊。', correct: false, who: 'man', reply: '如果是不會生長的石塊，就不會跟豌豆藤蔓產生共鳴囉！再看看最完整的生命四核心配對！' },
            { label: 'C. 四種寶石只跟太空船引擎有關，跟地球生命完全無關。', correct: false, who: 'guo', reply: '點亮古書的是地球上的豌豆藤蔓，正揭示了生命代代相傳的四大奧秘喔！再試一次！' }
          ]
        },
        {
          kicker: '🏆 終極印記 3 / 3｜星際生物學家宣言（任選一句印在你的完封認證上！）',
          question: '完成了皮倫特星人全 7 段地球探索旅程，你想帶著哪一句「科學探究精神」繼續觀察真實世界？',
          options: [
            { label: 'A. 「不盲信聽說，用眼睛觀察、用實驗驗證！」（騎士・蓮的實證派）', correct: true, who: 'lian', reply: '敬禮！帶著實證的眼光出發，你已經是最可靠的星際生物學家了！' },
            { label: 'B. 「對每一株小草與日常食物保持好奇，平凡裡藏著宇宙奇蹟！」（果果＆蔓蔓的探索派）', correct: true, who: 'guo', reply: '太暖心了！一顆小豌豆就能看見整個生命宇宙，我們一起繼續探索吧！' },
            { label: 'C. 「用系統思考連結微觀細胞與宏觀生態，守護地球生命的永續！」（先知・楓公爵的統整派）', correct: true, who: 'maple', reply: '格局滿分！願這份對生命的敬畏與好奇，陪伴你走過每一場科學冒險！' }
          ]
        }
      ]
    }
  };
})();
