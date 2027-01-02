// 皮倫特星球互動探究試片室 v3.0｜第一季《國一上學期生物全冊劇場》Ch1～Ch6 全 6 集劇本與 18 道映後探究題 (theater/episodes_s1.js)
// 100% 對齊 108 課綱自然第一冊（七上生物 Ch1～Ch6 全部 15 個單元核心觀念與高頻會考迷思）
// 延續《聽說，有一顆星球……》葉子屋定居後之日常探索，採純電影無中斷播放 → 映後探究三問

(function () {
  function stageActors(E) {
    E.resetActorsFor('pit');
    const pos = { guo: 335, man: 540, lian: 1380, maple: 1585 };
    Object.keys(pos).forEach((k) => {
      const a = E.S.actors[k];
      a.x = pos[k];
      a.scale = 0.64;
      a.y = 58;
      a.vis = 1;
    });
    E.S.cameraOnLian = 1;
  }

  window.PIERENT_EPISODES_S1 = {
    1: {
      id: 1,
      code: 'S1EP01',
      title: '七上 Ch1｜顯微鏡下的神祕來客：綠豆與倒立的 b→q',
      subtitle: '1-1～1-3 生命現象 × 科學方法（單一操縱變因）× 複式／解剖顯微鏡',
      async play(ctx) {
        const { E, A, say, wait, setBadge } = ctx;
        const S = E.S;
        setBadge('🔬 第一季 Ch1｜生命現象、科學方法與雙顯微鏡');
        E.resetAll(true);
        S.scene = 's1_ch1_lab';
        S.cam = { x: E.TX, y: 525, w: 1860 };
        S.s1Mode = 0; S.s1Prog = 0; S.s1Prog2 = 0;
        stageActors(E);
        S.fade = 1;
        A.setTheme('earth');

        await E.tween(S, { fade: 0 }, 420);
        E.mood('man', 'h');
        E.hop('man', 34);
        await say('man', '葉子屋實驗室開張啦！大家看，我撿到一顆被風吹就會滾動的圓石頭，它一定也是活著的地球生物！');

        E.mood('lian', 'q');
        E.gaze('lian', -0.7, -0.3, 240);
        await say('lian', '等一下喔蔓蔓！被風吹動只是受外力，並不是生物！要同時看「代謝、生長、感應、繁殖」四大生命現象才算！');

        // Grow mung beans with single manipulated variable
        E.mood('guo', 'q');
        A.SFX.water();
        await E.tween(S, { s1Prog: 1 }, 1600, 'out');
        await say('guo', '那我想知道綠豆發芽需不需要陽光！所以我把乙組放在暗箱、又故意不給水、還丟進冰箱——這樣對嗎？');

        E.mood('maple', 'n');
        A.SFX.hint();
        await say('maple', '不行喔果果！同時改變三個條件，你就不知道是誰影響發芽。實驗組和對照組之間，「操縱變因」永遠只能有 1 個！');
        E.mood('guo', 'h');
        await say('guo', '原來如此！甲乙兩組都要給一樣的水和室溫，只改變「光照」，這才叫公平對照！');

        // Switch to Mode 1: Compound Microscope b -> q & move top-right!
        S.s1Mode = 1; S.s1Prog = 0; S.s1Prog2 = 0;
        A.SFX.pop();
        E.camTo(1060, 470, 1520, 700, 'ease');
        E.mood('man', 's');
        await say('man', '哇！蓮把寫著「b」的載玻片放進複式顯微鏡，裡面竟然變成上下左右全顛倒的「q」，還跑到右上方去了！');

        E.mood('lian', 'h');
        E.aimArm('lian', 0, 1290, 560, 320);
        A.SFX.tick();
        await E.tween(S, { s1Prog: 1 }, 1250, 'ease');
        await say('lian', '別慌！口訣就是「偏哪移哪」——影像偏右上，只要把玻片往右上推，q 就會乖乖滑回視野正中央！');
        E.restArm('lian', 0, 240);

        // Zoom to high power -> only fine adjustment!
        A.SFX.ding(2);
        await E.tween(S, { s1Prog2: 1 }, 700, 'out');
        await say('maple', '而且切換到高倍物鏡時，視野會變暗、看到的範圍變小，此時千萬只能轉「細調節輪」微調，絕不可硬轉粗調節輪喔！');

        // Switch to Mode 2: Dissecting Microscope 3D upright flower!
        E.camTo(E.TX, 525, 1860, 680, 'ease');
        S.s1Mode = 2;
        A.SFX.ding(3);
        E.mood('man', 'h'); E.hop('man', 32);
        await say('man', '那想直接看整朵立體豌豆花和蝴蝶翅膀呢？就交給「解剖顯微鏡」——成正立立體像，操作方向完全不顛倒！');
        await E.takeSnapshot();
        await wait(650);
        E.tween(S, { stripAlpha: 0 }, 300);
        await E.tween(S, { fade: 1 }, 420);
      },
      inquiry: [
        {
          kicker: '🔬 Ch1 映後探究 1 / 3｜科學方法：單一操縱變因（七上 1-2）',
          question: '果果想測試「光照是否影響綠豆發芽」，甲組放在窗邊照光＋每天澆水 10 mL。乙組應該怎麼設計才最符合科學方法？',
          options: [
            { label: 'A. 放在暗箱（不照光），其餘溫度、水分 10 mL 與綠豆數量都與甲組完全相同。', correct: true, who: 'maple', reply: '滿分！只改變你要測試的「光照（操縱變因）」，其他控制變因全部保持一致，結論才可靠！' },
            { label: 'B. 放在暗箱、不澆水，而且順便放進冰箱裡冰鎮。', correct: false, who: 'lian', reply: '一次改了光照、水分和溫度三個條件，就無法判斷到底是誰影響發芽囉！再選一次！' },
            { label: 'C. 兩組都照光、都澆水，什麼條件都不必改變。', correct: false, who: 'guo', reply: '如果兩組完全一模一樣沒有操縱變因，就測不出光照的影響喔！再想想！' }
          ]
        },
        {
          kicker: '🔍 Ch1 映後探究 2 / 3｜複式顯微鏡成像與移動法則（七上 1-3）',
          question: '蓮用複式顯微鏡觀察載玻片上的小寫字母「b」，發現影像落在視野的「右上方」。它看起來像什麼字？玻片該往哪移才能置中？',
          options: [
            { label: 'A. 像「p」，玻片要往左下方移動。', correct: false, who: 'man', reply: '複式顯微鏡是「上下、左右同時顛倒」喔！把紙張旋轉 180 度看看 b 會變什麼字？' },
            { label: 'B. 像「q」，且應將載玻片往「右上方」移動（偏哪移哪）。', correct: true, who: 'lian', reply: '超精準！b 旋轉 180 度變成 q，而且影像偏右上、玻片就往右上推，立刻完美置中！' },
            { label: 'C. 還是正立的「b」，往左上方移動。', correct: false, who: 'maple', reply: '正立不顛倒的是「解剖顯微鏡」喔！複式顯微鏡會上下左右皆顛倒，再試一次！' }
          ]
        },
        {
          kicker: '🦋 Ch1 映後探究 3 / 3｜高倍鏡安全操作與雙顯微鏡選用（七上 1-3）',
          question: '下列關於複式顯微鏡與解剖顯微鏡的操作敘述，哪一項完全正確？',
          options: [
            { label: 'A. 複式顯微鏡轉到高倍鏡後視野變亮變大，要用力轉粗調節輪對焦。', correct: false, who: 'maple', reply: '危險！高倍鏡視野會「變暗變小」，且絕對只能轉「細調節輪」，轉粗調節輪會壓破玻片喔！' },
            { label: 'B. 觀察厚而不透光的立體豌豆花，最適合使用「解剖顯微鏡」看正立立體像。', correct: true, who: 'man', reply: '答對了！厚標本用解剖顯微鏡看 3D 立體正立像，薄而透光的細胞才用複式顯微鏡！' },
            { label: 'C. 解剖顯微鏡倍率比複式顯微鏡高好幾倍，可以看到細菌內部。', correct: false, who: 'lian', reply: '剛好相反喔！複式顯微鏡放大倍率高（可看細胞），解剖顯微鏡倍率低但具立體感，再選一次！' }
          ]
        }
      ]
    },

    2: {
      id: 2,
      code: 'S1EP02',
      title: '七上 Ch2｜細胞門衛與小黃瓜危機：植物少了哪一層？',
      subtitle: '2-1～2-4 細胞構造（洋蔥無葉綠體）× 擴散與滲透 × 組成層次',
      async play(ctx) {
        const { E, A, say, wait, setBadge } = ctx;
        const S = E.S;
        setBadge('🧬 第一季 Ch2｜細胞構造、擴散滲透與組成層次');
        E.resetAll(true);
        S.scene = 's1_ch2_cell';
        S.cam = { x: E.TX, y: 525, w: 1860 };
        S.s1Mode = 0; S.s1Prog = 0; S.s1Prog2 = 0; S.s1Val = 1;
        stageActors(E);
        S.fade = 1;
        A.setTheme('travel');

        await E.tween(S, { fade: 0 }, 420);
        E.mood('lian', 'h');
        await say('lian', '虎克和施旺幫我們打開了微觀大門！快看動植物細胞雙基地——細胞核管遺傳、細胞膜管進出、粒線體則是發電廠！');

        // Highlight Onion Epidermal Cell trap (has cell wall, NO chloroplasts!)
        A.SFX.surprise();
        await E.tween(S, { s1Prog2: 1 }, 900, 'ease');
        E.mood('man', 's');
        await say('man', '咦？我撕了一片洋蔥表皮細胞放上螢幕，它有堅固的細胞壁和大型液胞，怎麼找不到綠色的葉綠體？');
        E.mood('maple', 'n');
        await say('maple', '問得好！洋蔥鱗葉埋在地下不照光，所以「洋蔥表皮細胞」有細胞壁卻沒有葉綠體——別以為所有植物細胞都有葉綠體喔！');

        // Mode 1: Diffusion Equilibrium + RBC Burst vs Plant Cell Wall in Pure Water!
        S.s1Mode = 1; S.s1Prog = 0; S.s1Prog2 = 0; S.s1Val = 1;
        A.SFX.pop();
        await E.tween(S, { s1Prog: 1 }, 1500, 'ease');
        E.mood('guo', 'q');
        await say('guo', '紅墨水滴進溫水裡一下子就整杯變紅了！那擴散均勻之後，紅墨水分子是不是就全部靜止不動了？');
        E.mood('lian', 'n');
        await say('lian', '才沒有靜止！均勻後叫「動態平衡」，分子還是持續向四面八方雙向移動，只是進出速率剛好相等而已！');

        // Now demonstrate Pure Water Osmosis -> RBC bursts, Plant cell survives!
        A.SFX.water();
        await E.tween(S, { s1Prog2: 1 }, 1500, 'ease');
        A.SFX.thump();
        E.mood('man', 's'); E.hop('man', 34);
        await say('man', '天哪！把紅血球和植物細胞同時泡進清水，水分拚命湧進去——紅血球竟然「砰」一聲脹破了，植物細胞卻完好無損！');
        E.mood('maple', 'h');
        await say('maple', '這就是「細胞壁」的保護力量！反過來如果泡進濃鹽水，兩者都會失水萎縮喔！');

        // Mode 2: Animal 5 Levels vs Plant 4 Levels Building Blocks!
        S.s1Mode = 2; S.s1Prog = 0;
        A.SFX.ding(1);
        await E.tween(S, { s1Prog: 1 }, 1600, 'out');
        E.mood('guo', 'h'); E.hop('guo', 30);
        await say('guo', '最後排起「生命積木塔」！動物有細胞→組織→器官→器官系統→個體五層；植物直接少了一層——植物【沒有器官系統】！');
        await say('maple', '再記一筆會考秘訣：血液和木質部屬於「組織」，而皮膚、葉片、花、果實和種子通通屬於「器官」喔！');
        await wait(350);
        await E.tween(S, { fade: 1 }, 420);
      },
      inquiry: [
        {
          kicker: '🧅 Ch2 映後探究 1 / 3｜動植物細胞構造與洋蔥陷阱（七上 2-2）',
          question: '蔓蔓用複式顯微鏡比較「人類口腔皮膜細胞」與「洋蔥表皮細胞」，下列哪一項觀察結果完全正確？',
          options: [
            { label: 'A. 兩者都有滿滿的綠色葉綠體可以行光合作用。', correct: false, who: 'man', reply: '動物沒有葉綠體，而埋在地下的洋蔥表皮也沒有葉綠體喔！再仔細比對一次！' },
            { label: 'B. 兩者皆有細胞膜、細胞質、細胞核與粒線體，且洋蔥表皮多出細胞壁但「無葉綠體」。', correct: true, who: 'maple', reply: '100 分！這正是段考與會考最愛考的經典對照：洋蔥表皮有細胞壁、大型液胞，但沒有葉綠體！' },
            { label: 'C. 口腔皮膜細胞外面包著厚厚的細胞壁所以呈規則六角形。', correct: false, who: 'lian', reply: '動物細胞沒有細胞壁，形狀較不規則喔！呈規則方格狀的是有細胞壁的植物細胞！' }
          ]
        },
        {
          kicker: '🩸 Ch2 映後探究 2 / 3｜滲透作用與動態平衡（七上 2-3）',
          question: '把人類紅血球與水蘊草葉片細胞同時泡進「清水」中，過了 15 分鐘最可能觀察到什麼現象？',
          options: [
            { label: 'A. 水分湧入細胞：紅血球因無細胞壁而「脹破」，水蘊草細胞膨脹但因有細胞壁「不會破」。', correct: true, who: 'lian', reply: '超準確！這也是為什麼醫院點滴要用 0.9% 生理食鹽水，絕不能直接打純水進血管！' },
            { label: 'B. 兩者水分都會大量流出，同時乾癟萎縮成一團。', correct: false, who: 'guo', reply: '那是泡進「濃鹽水（高張溶液）」才會發生的事喔！清水裡水多，水會往細胞裡面滲透！' },
            { label: 'C. 達動態平衡後，所有水分子就完全停止進出細胞膜。', correct: false, who: 'maple', reply: '動態平衡時水分子依然持續雙向進出，只是「進來＝出去」喔！再選一次！' }
          ]
        },
        {
          kicker: '🧱 Ch2 映後探究 3 / 3｜生物體的組成層次（七上 2-4）',
          question: '果果吃了一顆豌豆種子，又看了一眼自己的手背皮膚與血管裡的血液。三者的組成層次依序分別是？',
          options: [
            { label: 'A. 種子＝細胞、皮膚＝組織、血液＝器官系統。', correct: false, who: 'guo', reply: '小心三個全掉進陷阱囉！種子和皮膚都是由多種組織構成的「器官」，血液才是「組織」喔！' },
            { label: 'B. 種子＝器官、皮膚＝器官、血液＝組織（且植物無器官系統）。', correct: true, who: 'maple', reply: '滿分通關！根莖葉花果實種子與皮膚都是器官，血液與木質部是組織，記牢就無敵！' },
            { label: 'C. 種子＝器官系統、皮膚＝個體、血液＝細胞。', correct: false, who: 'man', reply: '植物根本沒有器官系統喔！再重新對照一次生命積木塔！' }
          ]
        }
      ]
    },

    3: {
      id: 3,
      code: 'S1EP03',
      title: '七上 Ch3｜葉綠體太陽能工廠 ＆ 消化道七站大冒險',
      subtitle: '3-1～3-4 試劑與酵素活性 × 光合作用 × 人體消化系統與膽汁',
      async play(ctx) {
        const { E, A, say, wait, setBadge } = ctx;
        const S = E.S;
        setBadge('☀️ 第一季 Ch3｜養分酵素、光合作用與人體消化');
        E.resetAll(true);
        S.scene = 's1_ch3_digest';
        S.cam = { x: E.TX, y: 525, w: 1860 };
        S.s1Mode = 0; S.s1Prog = 0; S.s1Prog2 = 0;
        stageActors(E);
        S.fade = 1;
        A.setTheme('earth');

        await E.tween(S, { fade: 0 }, 420);
        E.mood('guo', 'h');
        await say('guo', '今天是美食科學日！用碘液免加熱就能讓澱粉變藍黑，用本氏液「隔水加熱」測葡萄糖會從藍變綠、黃、橘、紅！');

        // Animate Enzyme Temperature Curve (0°C vs 37°C vs 100°C)
        A.SFX.bubble();
        await E.tween(S, { s1Prog: 1 }, 1650, 'ease');
        E.mood('man', 'q');
        await say('man', '我把唾液澱粉酶分別放進 0°C 冰水跟 100°C 沸水裡都不作用了——把它們拿回 37°C 溫水裡，兩支都會復活嗎？');
        E.mood('maple', 'n');
        await say('maple', '只有 0°C 那支會復活！酵素是蛋白質，低溫只是暫時休眠（可逆）；100°C 高溫就像煮熟的雞蛋，已經永久變性再也救不回來囉！');

        // Mode 1: Leaf Chloroplast Solar Factory
        S.s1Mode = 1; S.s1Prog = 0; S.s1Prog2 = 0;
        A.SFX.ding(2);
        E.mood('lian', 'h');
        await say('lian', '接著鑽進豌豆葉片橫切面！白天葉綠體同時進行光反應（拆水放氧氣）與碳反應（把二氧化碳合成葡萄糖），表皮細胞裡只有「保衛細胞」有葉綠體！');
        await E.tween(S, { s1Prog2: 1 }, 520, 'out');
        A.SFX.surprise();
        await say('maple', '做葉片澱粉測定脫去葉綠素時，酒精易燃，務必「隔水加熱」，絕對禁止用酒精燈直接燒酒精杯！');

        // Mode 2: 7-Station Human Digestive Tract!
        S.s1Mode = 2; S.s1Prog = 0;
        A.SFX.pop();
        await E.tween(S, { s1Prog: 1 }, 2000, 'ease');
        E.mood('guo', 'h'); E.hop('guo', 34);
        await say('guo', '一口豌豆飯出發啦！口腔先切澱粉、胃用強酸初解蛋白質、小腸集齊消化液分解全部養分並靠「絨毛」大大增加吸收面積！');
        E.mood('man', 'q');
        await say('man', '那飯糰會順便逛一圈肝臟跟胰臟，讓裡面的膽汁酵素幫忙消化嗎？');
        E.mood('maple', 'n'); A.SFX.hint();
        await say('maple', '雙重陷阱抓包！第一，食物【絕不進入】肝臟、膽囊和胰臟；第二，肝臟造的膽汁【不含任何酵素】，它只是像洗碗精一樣把大油滴「物理乳化」成小油滴！');
        await E.takeSnapshot();
        await wait(620);
        E.tween(S, { stripAlpha: 0 }, 300);
        await E.tween(S, { fade: 1 }, 420);
      },
      inquiry: [
        {
          kicker: '🔥 Ch3 映後探究 1 / 3｜酵素溫度特性：低溫可逆 vs 高溫變性（七上 3-2）',
          question: '蔓蔓將甲（0°C 冰浴 10 分鐘）與乙（100°C 沸水煮 10 分鐘）兩管唾液澱粉酶都移回 37°C 溫水並加澱粉液，結果會如何？',
          options: [
            { label: 'A. 甲管恢復活性順利分解澱粉；乙管因高溫永久變性，無法分解澱粉。', correct: true, who: 'maple', reply: '滿分！酵素主要成分為蛋白質，低溫只是暫停活性（可逆），高溫破壞結構（不可逆）！' },
            { label: 'B. 甲、乙兩管回到 37°C 後都能 100% 復活分解澱粉。', correct: false, who: 'man', reply: '煮熟的蛋白放涼不會變回生蛋白喔！100°C 已經讓酵素永久變性了，再選一次！' },
            { label: 'C. 甲管會永久凍壞，反而 100°C 乙管活性最強。', correct: false, who: 'guo', reply: '剛好顛倒囉！人體唾液酵素最適合 37°C 左右，沸水會直接破壞它！' }
          ]
        },
        {
          kicker: '☀️ Ch3 映後探究 2 / 3｜葉片光合作用與澱粉測定（七上 3-3）',
          question: '關於綠色植物光合作用與葉片澱粉測定實驗，下列哪一項敘述完全正確？',
          options: [
            { label: 'A. 暗反應（碳反應）只能在半夜完全沒有光的時候進行。', correct: false, who: 'lian', reply: '大陷阱！碳反應不需要直接照光，但需要光反應提供的能量，所以平常在「白天同時進行」喔！' },
            { label: 'B. 葉片表皮中只有「保衛細胞」含葉綠體，且實驗中酒精脫色必須「隔水加熱」。', correct: true, who: 'maple', reply: '漂亮！保衛細胞控管氣孔開閉且具葉綠體，酒精隔水加熱則是必考安全鐵律！' },
            { label: 'C. 為了加速葉綠素溶出，應把裝酒精的小燒杯直接放在火焰上直火猛燒。', correct: false, who: 'guo', reply: '太危險啦！酒精燃點低容易起火，一定要放進熱水大燒杯裡隔水加熱喔！' }
          ]
        },
        {
          kicker: '🍱 Ch3 映後探究 3 / 3｜人體消化系統與膽汁大魔王（七上 3-4）',
          question: '關於人體的肝臟、膽囊與膽汁在消化作用中的角色，哪一項說明完全無誤？',
          options: [
            { label: 'A. 食物會依序流進胃→肝臟→膽囊→小腸被徹底消化。', correct: false, who: 'man', reply: '食物只走消化道（口→咽→食道→胃→小腸→大腸→肛門），絕不進入肝、膽、胰喔！' },
            { label: 'B. 膽囊自己製造膽汁，裡面富含超強脂質分解酵素。', correct: false, who: 'guo', reply: '小心雙陷阱！膽汁是「肝臟」製造、膽囊只是倉庫，而且膽汁裡面「沒有酵素」喔！' },
            { label: 'C. 肝臟製造膽汁、膽囊儲存並注入小腸；膽汁不含酵素，僅物理乳化脂質增加表面積。', correct: true, who: 'maple', reply: '完全破解大魔王！記住「肝造、膽存、無酵素、物理乳化脂質」，段考這題穩拿分！' }
          ]
        }
      ]
    },

    4: {
      id: 4,
      code: 'S1EP04',
      title: '七上 Ch4｜維管束雙向高鐵、紅血球快車 ＆ 白血球防衛戰',
      subtitle: '4-1～4-4 維管束與年輪 × 心肺雙重循環 × 免疫三道防線與抗體',
      async play(ctx) {
        const { E, A, say, wait, setBadge } = ctx;
        const S = E.S;
        setBadge('❤️ 第一季 Ch4｜植物運輸年輪、人體循環與免疫防線');
        E.resetAll(true);
        S.scene = 's1_ch4_circ';
        S.cam = { x: E.TX, y: 525, w: 1860 };
        S.s1Mode = 0; S.s1Prog = 0; S.s1Prog2 = 0;
        stageActors(E);
        S.fade = 1;
        A.setTheme('travel');

        await E.tween(S, { fade: 0 }, 420);
        E.mood('lian', 'h');
        await say('lian', '切開雙子葉豌豆莖看維管束雙向高鐵！內側「木質部」靠蒸散拉力單向運水往上；外側「韌皮部」則能上下雙向運送葉片造好的養分！');

        await E.tween(S, { s1Prog2: 1 }, 600, 'out');
        E.mood('guo', 'q');
        await say('guo', '如果把大樹樹幹繞一圈「環狀剝皮」，是葉子先枯死，還是根部先餓死？還有樹幹裡一圈圈的年輪是哪個構造變的？');
        E.mood('maple', 'n');
        await say('maple', '環狀剝皮先切斷最外側的「韌皮部」，養分送不到地下，所以是【根部先餓死】！而年輪 100% 全是「木質部」（中心最老、外側最新），由寬淺春材和窄深秋材交替組成！');

        // Mode 1: Beating 4-Chamber Heart & Double Circulation
        S.s1Mode = 1; S.s1Prog = 0;
        A.SFX.thump();
        E.mood('man', 's');
        await say('man', '咚咚、咚咚！心臟四腔室好有力喔！看解剖圖記得左右相反——螢幕右邊的「左心室」要把充氧血打向全身，所以肌肉壁最厚！');
        E.mood('lian', 'n');
        await say('lian', '小心一個超級反直覺的細節：動脈只是離開心臟的血管，所以「肺動脈」裡流的是準備去肺部換氣的【缺氧血】！而「微血管」總截面積最大、流速最慢，方便交換養分與氣體！');

        // Mode 2: Immune Defense — Phagocytes & Y-Shaped Specific Antibodies!
        S.s1Mode = 2; S.s1Prog = 0; S.s1Prog2 = 0;
        A.SFX.surprise();
        await E.tween(S, { s1Prog: 1 }, 1400, 'ease');
        E.mood('guo', 's');
        await say('guo', '警報警報！綠色病毒突破第一道皮膜防線了！看哪，白血球竟然變形穿出微血管壁，展開發炎與吞噬作戰！');

        A.SFX.bloom(1);
        await E.tween(S, { s1Prog2: 1 }, 1100, 'out');
        E.mood('maple', 'h');
        await say('maple', '發炎紅腫其實是身體的保護機制！緊接著第三道專一性防線啟動——淋巴球發射「Y 型專一性抗體」（像鑰匙配鎖一樣精準鎖定病毒），並留下免疫記憶，這正是打疫苗的原理！');
        await wait(360);
        await E.tween(S, { fade: 1 }, 420);
      },
      inquiry: [
        {
          kicker: '🪵 Ch4 映後探究 1 / 3｜維管束運輸與年輪（七上 4-1～4-2）',
          question: '關於木本雙子葉植物莖的環狀剝皮與年輪，下列哪一項敘述完全正確？',
          options: [
            { label: 'A. 環狀剝皮先切斷外側韌皮部導致根部缺養分先死亡；年輪全由「木質部」構成且中心最老。', correct: true, who: 'maple', reply: '全壘打！內木上水、外韌雙向運糖，年輪 100% 是木質部（竹子單子葉與熱帶雨林四季無變化故無年輪）！' },
            { label: 'B. 年輪一半是木質部、一半是韌皮部，而且最靠樹皮外側的木質部最老。', correct: false, who: 'lian', reply: '形成層往內不斷長出新木質部，所以「中心最老、外側最新」，且年輪全是木質部喔！' },
            { label: 'C. 環狀剝皮只會切斷木質部，養分完全不受影響。', correct: false, who: 'guo', reply: '韌皮部在最外側（樹皮內側），環狀剝皮第一個受傷斷掉的就是韌皮部喔！' }
          ]
        },
        {
          kicker: '❤️ Ch4 映後探究 2 / 3｜人體心臟四腔室與雙重循環（七上 4-3）',
          question: '比較人體心臟與各類血管的特性，下列哪一項描述完全正確？',
          options: [
            { label: 'A. 凡是名字叫「動脈」的血管，裡面一定全部流充氧鮮紅血。', correct: false, who: 'man', reply: '大魔王陷阱！「肺動脈」把右心室的血送去肺部換氣，裡面流的是「缺氧血」喔！' },
            { label: 'B. 左心室肌肉壁最厚、肺動脈流缺氧血、微血管流速最慢最利於物質交換。', correct: true, who: 'lian', reply: '三個核心考點一次收服！另外記得靜脈內有「瓣膜」防止血液逆流喔！' },
            { label: 'C. 微血管管徑最細，所以血液在微血管裡的流速是全身最快的。', correct: false, who: 'maple', reply: '微血管分支總截面積超大，反而讓血流變到「最慢」，紅血球才來得及慢慢交換氧氣和養分喔！' }
          ]
        },
        {
          kicker: '🛡️ Ch4 映後探究 3 / 3｜人體三道防線與疫苗原理（七上 4-4）',
          question: '關於白血球發炎吞噬與第三道防線產生抗體的敘述，哪一項正確？',
          options: [
            { label: 'A. 白血球無法離開血管，只能在血管裡等病毒自己跑進來。', correct: false, who: 'guo', reply: '白血球能做變形蟲運動「穿出微血管壁」衝到傷口現場吞噬病原體喔！' },
            { label: 'B. 發炎吞噬屬非專一性防禦；抗體具「專一性」，疫苗可激發免疫記憶讓再次感染時快速產生大量抗體。', correct: true, who: 'maple', reply: '完美滿分！專一性抗體就像一把鑰匙只開一把鎖，疫苗就是先讓免疫部隊看過通緝令！' },
            { label: 'C. 只要打過一次流感疫苗，就能順便對所有細菌與病毒永久免疫。', correct: false, who: 'man', reply: '抗體具有高度「專一性」，流感抗體認不出其他病毒喔！再選一次！' }
          ]
        }
      ]
    },

    5: {
      id: 5,
      code: 'S1EP05',
      title: '七上 Ch5｜閃電接尺特務、血糖雙煞 ＆ 歪頭的綠豆苗',
      subtitle: '5-1～5-4 神經意識 vs 反射 × 胰島素血糖恆定 × 向光性與含羞草膨壓',
      async play(ctx) {
        const { E, A, say, wait, setBadge } = ctx;
        const S = E.S;
        setBadge('⚡ 第一季 Ch5｜神經反應、內分泌血糖與植物感應');
        E.resetAll(true);
        S.scene = 's1_ch5_coord';
        S.cam = { x: E.TX, y: 525, w: 1860 };
        S.s1Mode = 0; S.s1Prog = 0; S.s1Prog2 = 0;
        stageActors(E);
        S.fade = 1;
        A.setTheme('reel');

        await E.tween(S, { fade: 0 }, 420);
        E.mood('guo', 'h'); E.hop('guo', 34);
        await say('guo', '葉子屋反應時間大賽開跑！我用眼睛盯著尺掉下來「啪」一聲夾住——這一定是最快的反射作用對吧？');
        E.mood('lian', 'n'); A.SFX.hint();
        await say('lian', '抓包！視覺接尺要經過「眼→大腦意識判斷→脊髓→手」，是標準的【大腦意識反應】，絕不是反射喔！');
        await say('maple', '真正不經大腦的是「手碰燙壺由脊髓直接下令縮回」！另外千萬別被名字騙了：腦神經（12 對）和脊神經（31 對）通通屬於【周圍神經】！');

        // Mode 1: Endocrine System & Post-Meal Blood Glucose Curve!
        S.s1Mode = 1; S.s1Prog = 0;
        A.SFX.ding(1);
        await E.tween(S, { s1Prog: 1 }, 1850, 'ease');
        E.mood('man', 'h');
        await say('man', '吃飽豌豆餐後血糖往上衝，胰島立刻派出全人體【唯一能降血糖】的「胰島素」，把多餘血糖變成肝糖存進肝臟和肌肉！');
        await say('maple', '等肚子餓血糖偏低，就換「升糖素」登場拉回平衡！記得內分泌腺「沒有導管」，微量激素全靠血液運輸；而胰臟既有消化液導管又有胰島，是內外雙重分泌器官！');

        // Mode 2: Phototropism (Shaded side grows faster) + Mimosa Turgor Pressure!
        S.s1Mode = 2; S.s1Prog = 0; S.s1Prog2 = 0;
        A.SFX.pop();
        await E.tween(S, { s1Prog: 1 }, 1500, 'ease');
        E.mood('guo', 'q');
        await say('guo', '窗邊這盆綠豆苗怎麼一直歪頭朝太陽彎過去？是因為「向光那一側」曬到太陽長得比較快嗎？');
        E.mood('lian', 'h');
        await say('lian', '剛好相反喔果果！生長素會躲到陰影處，所以是【背光側】生長素多、細胞伸長較快，才把莖往陽光方向推彎過去！');

        // Touch Mimosa -> rapid turgor closure!
        E.aimArm('man', 1, 1180, 480, 320);
        await wait(240);
        A.SFX.tick();
        await E.tween(S, { s1Prog2: 1 }, 420, 'out');
        E.restArm('man', 1, 260);
        E.mood('man', 's'); E.hop('man', 34);
        await say('man', '哇！我輕輕一碰含羞草，它一秒鐘就全部閉合了——這也是生長素嗎？');
        await say('maple', '不是喔！含羞草閉合與捕蠅草捕蟲如此神速，靠的是葉柄基部水分快速流失造成的【膨壓改變】，跟生長素和向觸性無關！');
        await E.takeSnapshot();
        await wait(600);
        E.tween(S, { stripAlpha: 0 }, 300);
        await E.tween(S, { fade: 1 }, 420);
      },
      inquiry: [
        {
          kicker: '🧠 Ch5 映後探究 1 / 3｜神經系統與意識 vs 反射（七上 5-1～5-2）',
          question: '關於神經系統分類與「視覺接尺」實驗，下列哪一項敘述完全正確？',
          options: [
            { label: 'A. 視覺接尺動作很快，屬於不經大腦的脊髓反射作用。', correct: false, who: 'lian', reply: '接尺必須經由大腦判斷尺掉落再命令手夾住，屬於「大腦意識反應」而非反射喔！' },
            { label: 'B. 視覺接尺屬大腦意識行為；12 對腦神經與 31 對脊神經皆屬於「周圍神經系統」。', correct: true, who: 'maple', reply: '精準滿分！中樞神經只有「腦（大腦、小腦、腦幹）與脊髓」，發出來的腦神經與脊神經都是周圍神經！' },
            { label: 'C. 小腦負責心跳與呼吸等生命中樞，腦幹負責身體平衡。', correct: false, who: 'guo', reply: '兩個剛好對調囉！小腦管平衡協調，腦幹才是呼吸心跳的生命中樞！' }
          ]
        },
        {
          kicker: '💉 Ch5 映後探究 2 / 3｜內分泌系統與血糖恆定（七上 5-3）',
          question: '關於人體血糖調節與內分泌激素，下列哪一項敘述完全正確？',
          options: [
            { label: 'A. 飯後血糖升高時，由胰島分泌「胰島素」（唯一能降血糖）促使細胞利用並儲存肝糖。', correct: true, who: 'maple', reply: '答對了！降血糖只有胰島素一位英雄，升血糖則有升糖素與緊張時的腎上腺素！' },
            { label: 'B. 內分泌激素需要大量分泌，並透過專屬導管直接倒進小腸裡。', correct: false, who: 'man', reply: '內分泌腺「無導管」且只需微量，全靠「血液」送到目標器官喔！有導管排進小腸的是胰液（外分泌）！' },
            { label: 'C. 飢餓血糖過低時，胰島會分泌更多胰島素來把肝糖分解成血糖。', correct: false, who: 'guo', reply: '飢餓時拉高血糖的是「升糖素」喔！胰島素是把血糖降下來的，再選一次！' }
          ]
        },
        {
          kicker: '🌱 Ch5 映後探究 3 / 3｜植物向光性與含羞草膨壓運動（七上 5-4）',
          question: '比較「綠豆幼苗莖向窗外陽光彎曲」與「手指輕碰含羞草葉片瞬間閉合」，兩者的機制分別是？',
          options: [
            { label: 'A. 莖「向光側」生長素多長較快；含羞草是向觸性造成的。', correct: false, who: 'lian', reply: '雙重陷阱！莖是「背光側」長較快，含羞草則是膨壓改變不是向觸性喔！' },
            { label: 'B. 莖「背光側」生長素多長較快（向光性）；含羞草是葉柄基部水分「膨壓改變」（觸發運動）。', correct: true, who: 'maple', reply: '100 分！記住「向性＝生長素慢速不可逆；膨壓＝水分進出快速可逆（觸發、睡眠、捕蟲）」！' },
            { label: 'C. 兩者全都是因為葉片失去膨壓才瞬間彎曲。', correct: false, who: 'man', reply: '綠豆幼苗彎向陽光需要好幾天慢慢生長，是生長素分布不均的向光性喔！' }
          ]
        }
      ]
    },

    6: {
      id: 6,
      code: 'S1EP06',
      title: '七上 Ch6｜恆定守護神：橫膈拉風箱、發抖散熱 ＆ 肝腎淨水廠',
      subtitle: '6-1～6-3 呼吸力學與 CO₂ 腦幹 × 體溫冷熱調節 × 肝腎排泄 vs 排遺',
      async play(ctx) {
        const { E, A, say, wait, setBadge } = ctx;
        const S = E.S;
        setBadge('🏆 第一季 Ch6｜生物體的恆定性（國一上大結局！）');
        E.resetAll(true);
        S.scene = 's1_ch6_homeo';
        S.cam = { x: E.TX, y: 525, w: 1860 };
        S.s1Mode = 0; S.s1Prog = 0; S.s1Val = 0;
        stageActors(E);
        S.fade = 1;
        A.setTheme('dawn');

        await E.tween(S, { fade: 0 }, 450);
        E.mood('guo', 'q');
        await say('guo', '呼、呼！剛跑完草地喘不過氣啦！是我們的肺自己用力收縮吸氣，還是氧氣不夠才讓大腦叫我快點喘氣？');
        E.mood('maple', 'n');
        await say('maple', '這兩件事都是超經典迷思！第一，肺部完全【沒有肌肉】，吸氣是靠「橫膈下降、肋骨上舉」把胸腔撐大讓空氣灌進來！');
        A.SFX.ding(2);
        await say('lian', '第二，跑步後真正刺激【腦幹】呼吸中樞加速呼吸的訊號，是血液裡濃度過高的【二氧化碳（CO₂）】，而不是缺氧喔！');

        // Mode 1: Hot vs Cold Thermoregulation
        S.s1Mode = 1;
        A.SFX.pop();
        E.mood('man', 'h'); E.hop('man', 32);
        await say('man', '難怪我跑完滿臉通紅又流汗！天熱時皮膚微血管會【擴張】加上流汗蒸發散熱；天冷時則【收縮】血管並靠肌肉顫抖產熱，把體溫穩穩鎖在 37°C！');

        // Mode 2: Liver -> Urea -> Kidney -> Urine vs Egestion (Poop!)
        S.s1Mode = 2;
        A.SFX.bloom(3);
        E.mood('maple', 'h');
        await say('maple', '最後來到體內淨水工廠！細胞分解蛋白質會產生劇毒的「氨」，先由【肝臟】轉化成低毒的【尿素】，再交給【腎臟】過濾血液製成【尿液】排出！');
        E.mood('guo', 's');
        await say('guo', '那每天早上上廁所排便，也是排泄作用對不對？');
        E.mood('lian', 'h'); A.SFX.ok();
        await say('lian', '錯囉！糞便只是食物沒消化完的殘渣，根本沒進入細胞代謝，所以排便叫做【排遺】，只有尿液、二氧化碳和汗水才屬於【排泄】！');

        // Grand Season 1 Celebration!
        ['guo', 'man', 'lian', 'maple'].forEach((k) => E.mood(k, 'h'));
        E.aimArm('man', 1, 610, E.GY - 260, 340);
        E.aimArm('guo', 0, 270, E.GY - 260, 340);
        E.hop('man', 42); E.hop('guo', 36);
        A.SFX.dawn();
        await say('maple', '恭喜大家！從顯微鏡、細胞、消化光合、循環免疫、神經內分泌到恆定性——國一上學期全 6 章生物大冒險圓滿完封！');
        await E.takeSnapshot();
        await wait(850);
        E.tween(S, { stripAlpha: 0 }, 320);
        await E.tween(S, { fade: 1 }, 520);
      },
      inquiry: [
        {
          kicker: '🫁 Ch6 映後探究 1 / 3｜呼吸運動力學與中樞調控（七上 6-1）',
          question: '運動完急促「吸氣」時，胸腔與神經調控的變化哪一項完全正確？',
          options: [
            { label: 'A. 肺部肌肉主動收縮拉大胸腔，且由大腦感測缺氧命令加速呼吸。', correct: false, who: 'guo', reply: '雙陷阱！肺部沒有肌肉，而且刺激呼吸中樞加速的是血液裡過多的 CO₂ 喔！' },
            { label: 'B. 橫膈下降、肋骨上舉使胸腔擴大吸氣；血液中過多「二氧化碳（CO₂）」刺激「腦幹」加快呼吸。', correct: true, who: 'maple', reply: '完美滿分！吸氣＝橫膈降、肋骨升、胸腔變大氣壓變小；CO₂ 刺激腦幹則是必考金律！' },
            { label: 'C. 吸氣時橫膈上升、肋骨下降，把外界空氣壓進肺裡。', correct: false, who: 'man', reply: '橫膈上升、肋骨下降會讓胸腔變小，那是把氣體擠出去的「吐氣」喔！' }
          ]
        },
        {
          kicker: '🌡️ Ch6 映後探究 2 / 3｜內溫動物體溫恆定調節（七上 6-2）',
          question: '寒流來襲氣溫降到 10°C 時，人類（內溫動物）的身體會自動啟動哪些恆定反應？',
          options: [
            { label: 'A. 皮膚微血管擴張、大量排汗，讓體溫快速跟著降到 10°C。', correct: false, who: 'man', reply: '血管擴張和流汗是天熱「散熱」用的！天冷再流汗可是會失溫的喔！' },
            { label: 'B. 皮膚微血管收縮（減少散熱），同時肌肉顫抖與食慾增加（增加產熱）以維持約 37°C。', correct: true, who: 'lian', reply: '答對了！天冷要「省熱＋產熱」（收縮血管＋發抖），天熱則要「散熱＋減產」（擴張血管＋流汗）！' },
            { label: 'C. 體溫完全隨環境氣溫自由起伏，跟青蛙和蛇一模一樣。', correct: false, who: 'guo', reply: '體溫隨環境大幅變化的是「外溫動物」（魚、兩生、爬蟲）；鳥類和哺乳類都是內溫動物喔！' }
          ]
        },
        {
          kicker: '💧 Ch6 映後探究 3 / 3｜含氮廢物排泄 vs 排遺（七上 6-3）',
          question: '關於人體排除含氮廢物與「排泄 vs 排遺」的區分，哪一項敘述完全正確？',
          options: [
            { label: 'A. 腎臟將氨轉變成尿素，再交給肝臟過濾形成尿液；排便也屬於排泄。', correct: false, who: 'maple', reply: '肝腎角色寫反囉，而且排便不是排泄！記得「肝造尿素、腎造尿液，大便叫排遺」！' },
            { label: 'B. 肝臟將劇毒氨轉為低毒「尿素」，腎臟過濾血液形成「尿液」；大腸排便屬於「排遺」而非排泄。', correct: true, who: 'maple', reply: '🏆 終極滿分！你已經 100% 掌握國一上學期生物全六章核心觀念與所有大魔王迷思！' },
            { label: 'C. 氨是完全無毒的物質，可以直接堆在肝臟裡不必排出。', correct: false, who: 'man', reply: '氨的毒性很高，必須立刻由肝臟轉化成毒性較低的尿素，再由腎臟隨尿液排出體外喔！' }
          ]
        }
      ]
    }
  };
})();
