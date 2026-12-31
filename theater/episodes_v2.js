// 皮倫特星球互動探究試片室 v2.0｜第 1～2 段精雕細琢電影分鏡 ＆ 映後探究三問 (theater/episodes_v2.js)
// 純電影無中斷播放（完整重現原片運鏡、微表情、IK 手臂取物、嚼豆與拍立得膠卷）→ 片尾進入「映後探究三問」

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
        E.resetAll();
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
    }
  };
})();
