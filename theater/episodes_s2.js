// 皮倫特星球互動探究試片室 v3.1｜第二季《國一下學期生物全冊劇場》Ch1～Ch5 全 5 集劇本與 15 道映後探究題 (theater/episodes_s2.js)
// 100% 對齊 108 課綱自然第二冊（七下生物 Ch1～Ch5 全部 19 個單元核心觀念與高頻會考迷思）
// 採純電影無中斷播放 → 片尾自動進入「映後探究三問」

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

  window.PIERENT_EPISODES_S2 = {
    1: {
      id: 1,
      code: 'S2EP01',
      title: '七下 Ch1｜染色體雙軌戰場：細胞分裂 vs 減數分裂與生殖密碼',
      subtitle: '1-1～1-3 細胞與減數分裂 × 無性／有性生殖 × 雞蛋胚盤與開花植物',
      async play(ctx) {
        const { E, A, say, wait, setBadge } = ctx;
        const S = E.S;
        setBadge('🧬 第二季 Ch1｜細胞分裂、減數分裂與動植物生殖');
        E.resetAll(true);
        S.scene = 's2_ch1_repro';
        S.cam = { x: E.TX, y: 525, w: 1860 };
        S.s1Mode = 0; S.s1Prog = 0; S.s1Prog2 = 0;
        stageActors(E);
        S.fade = 1;
        A.setTheme('earth');

        await E.tween(S, { fade: 0 }, 420);
        E.mood('man', 'q');
        await say('man', '第二季開學啦！果果昨天問我：為什麼豌豆發芽長高跟產生花粉，細胞分裂的結果竟然不一樣？');

        // Animate Mitosis vs Meiosis
        A.SFX.pop();
        await E.tween(S, { s1Prog: 1 }, 950, 'out');
        E.mood('lian', 'h');
        await say('lian', '看左邊！長高、傷口癒合和無性生殖用的是「細胞分裂」——染色體複製 1 次、分裂 1 次，產出 2 個染色體數不變（2n）的體細胞！');
        A.SFX.ding(2);
        await E.tween(S, { s1Prog2: 1 }, 1100, 'out');
        E.mood('maple', 'n');
        await say('maple', '而產生精子與卵等配子時，必須進行「減數分裂」——同樣只複製 1 次，卻連續【分裂 2 次】，產生 4 個染色體減半（n）的配子，這樣受精後才不會每代染色體加倍喔！');

        // Mode 1: Asexual vs Sexual Reproduction
        S.s1Mode = 1;
        A.SFX.pop();
        E.mood('guo', 'h'); E.hop('guo', 32);
        await say('guo', '哇！落地生根的葉緣、馬鈴薯的「塊莖」芽眼、酵母菌出芽和渦蟲斷裂，通通是不必受精的【無性生殖】，能完美保留親代好吃的優良性狀！');
        await say('maple', '不過無性生殖缺乏基因變異，一旦爆發病蟲害容易全滅；而「有性生殖」經減數分裂與受精重組基因，更能適應劇烈環境變化！');

        // Mode 2: Chicken Egg + Flowering Plant!
        S.s1Mode = 2;
        A.SFX.ding(3);
        E.mood('man', 's');
        await say('man', '等等！我們早餐吃的這整顆雞蛋，是一個巨大的細胞嗎？');
        E.mood('lian', 'h');
        await say('lian', '小心大魔王！只有裡面的【蛋黃加上白色小點「胚盤」】才是真正的卵細胞！蛋白和蛋殼都是輸卵管後來分泌包上去的保護層喔！');
        await say('maple', '而開花植物靠「花粉管」把精細胞送進胚珠，完全不需要水當媒介；受精後「胚珠發育成種子、子房發育成果實」！');
        await E.takeSnapshot();
        await wait(620);
        E.tween(S, { stripAlpha: 0 }, 300);
        await E.tween(S, { fade: 1 }, 420);
      },
      inquiry: [
        {
          kicker: '🧬 Ch1 映後探究 1 / 3｜細胞分裂 vs 減數分裂（七下 1-1）',
          question: '人類體細胞有 46 條（23 對）染色體。請問產生精子的「減數分裂」過程中，染色體複製與分裂次數，及最後每個精子的染色體數目為？',
          options: [
            { label: 'A. 複製 2 次、分裂 2 次，最後產出 4 個 46 條染色體的精子。', correct: false, who: 'guo', reply: '如果複製 2 次就沒辦法減半囉！減數分裂和細胞分裂一樣，染色體都「只複製 1 次」喔！' },
            { label: 'B. 複製 1 次、分裂 2 次，產出 4 個各含 23 條（不成對）染色體的精子。', correct: true, who: 'maple', reply: '100 分！複製 1 次、分裂 2 次，染色體減半為 23 條不成對，與卵結合後恢復成 23 對（46 條）！' },
            { label: 'C. 複製 1 次、分裂 1 次，產出 2 個 46 條染色體的精子。', correct: false, who: 'lian', reply: '那是體細胞的「細胞分裂」喔！產生配子要經過減數分裂才能減半！' }
          ]
        },
        {
          kicker: '🥔 Ch1 映後探究 2 / 3｜無性生殖與有性生殖比較（七下 1-2）',
          question: '農夫為了完整保留超甜水蜜桃或馬鈴薯的優良風味，最適合採用哪種繁殖方式？原因為何？',
          options: [
            { label: 'A. 用馬鈴薯塊莖芽眼或果樹嫁接（無性生殖），不經減數分裂與受精，子代性狀與親代相同。', correct: true, who: 'guo', reply: '精準滿分！另外記得馬鈴薯是「塊莖」，地瓜（甘藷）才是「塊根」喔！' },
            { label: 'B. 播下種子（有性生殖），因為種子長出來的每棵果樹基因都 100% 完全相同。', correct: false, who: 'man', reply: '種子是有性生殖的產物，經過基因重組會出現性狀變異，不一定跟原本那棵一樣甜喔！' },
            { label: 'C. 無性生殖能大幅增加後代的遺傳變異，最能抵抗新型傳染病。', correct: false, who: 'maple', reply: '剛好相反！能增加遺傳變異、提升環境適應力的是「有性生殖」喔！' }
          ]
        },
        {
          kicker: '🥚 Ch1 映後探究 3 / 3｜雞蛋構造與開花植物受精（七下 1-3）',
          question: '關於市售未受精雞蛋與開花植物的受精敘述，下列哪一項完全正確？',
          options: [
            { label: 'A. 整顆雞蛋連蛋殼、蛋白、蛋黃合起來才算一個完整的卵細胞。', correct: false, who: 'lian', reply: '蛋白和蛋殼是輸卵管分泌的保護與養分層，只有「蛋黃＋小白點（胚盤）」才是卵細胞喔！' },
            { label: 'B. 雞蛋的「蛋黃與小白點（胚盤）」為卵細胞；開花植物藉花粉管送精細胞，受精不需水為媒介。', correct: true, who: 'maple', reply: '完美滿分！也因為花粉管不需水，種子植物才能成功征服廣大乾燥的陸地喔！' },
            { label: 'C. 未受精的雞蛋裡面一定沒有蛋黃，也不可能有小白點。', correct: false, who: 'guo', reply: '母雞不必交配就會排卵下蛋，未受精蛋一樣有蛋黃、繫帶和小白點（只是不會孵出小雞）！' }
          ]
        }
      ]
    },

    2: {
      id: 2,
      code: 'S2EP02',
      title: '七下 Ch2｜豌豆紫白花棋盤、生男生女機率 ＆ 生物科技大揭秘',
      subtitle: '2-1～2-4 孟德爾棋盤方格 × 性別與 ABO 血型 × 突變與複製羊桃莉',
      async play(ctx) {
        const { E, A, say, wait, setBadge } = ctx;
        const S = E.S;
        setBadge('🌸 第二季 Ch2｜孟德爾遺傳、人類性別血型與生物科技');
        E.resetAll(true);
        S.scene = 's2_ch2_genetics';
        S.cam = { x: E.TX, y: 525, w: 1860 };
        S.s1Mode = 0; S.s1Prog = 0;
        stageActors(E);
        S.fade = 1;
        A.setTheme('travel');

        await E.tween(S, { fade: 0 }, 420);
        A.SFX.ding(0);
        await E.tween(S, { s1Prog: 1 }, 1650, 'out');
        E.mood('man', 's');
        await say('man', '哇！我們院子裡兩株紫花豌豆（Tt × Tt）雜交，生出的下一代竟然開出「白花（tt）」！白花基因不是消失了嗎？');
        E.mood('maple', 'h');
        await say('maple', '這就是孟德爾的偉大發現！隱性等位基因 t 從未消失，在 Tt 時只是被顯性 T 遮蓋；填完棋盤方格，紫花與白花表現型比例正是經典的【3 : 1】！');

        // Mode 1: Human Sex Determination & ABO Blood Types!
        S.s1Mode = 1;
        A.SFX.pop();
        E.mood('guo', 'q');
        await say('guo', '那人類生男生女呢？如果一對夫妻前三胎都生女生，第四胎是不是一定輪到生男生了？');
        E.mood('lian', 'n');
        await say('lian', '才沒有輪流！媽媽卵子永遠只提供 X，胎兒性別由【爸爸的精子帶 X 還是 Y】決定——每一胎都是獨立事件，生男生女機率永遠各佔【1/2】！');
        await say('maple', '至於人類 ABO 血型，如果爸爸是 A 型（Iᴬi）、媽媽是 B 型（Iᴮi），竟然有機會生出 A、B、AB、O 四種血型的寶寶喔！');

        // Mode 2: Mutation & Biotechnology (Insulin + Dolly!)
        S.s1Mode = 2;
        A.SFX.bloom(2);
        E.mood('man', 'q');
        await say('man', '再問兩題超紅科技：皮膚曬傷引起的體細胞突變會遺傳嗎？還有複製羊桃莉長得像哪一隻母羊？');
        E.mood('maple', 'h');
        await say('maple', '體細胞突變【不會】遺傳給下一代，只有「生殖細胞突變」才可能遺傳！而複製羊桃莉屬於無性生殖，牠的基因與長相 100% 像【提供細胞核】的那隻母羊，跟代理孕母無關！');
        E.mood('guo', 'h'); E.hop('guo', 32);
        await say('guo', '還有把人類胰島素基因放進大腸桿菌量產救命藥物，那就是造福世界的「基因轉殖技術」！');
        await wait(360);
        await E.tween(S, { fade: 1 }, 420);
      },
      inquiry: [
        {
          kicker: '🌸 Ch2 映後探究 1 / 3｜孟德爾遺傳與性別機率（七下 2-1～2-2）',
          question: '一對夫妻皆為捲舌（基因型均為 Rr），且前三胎都是女生。請問第四胎生出「不捲舌（rr）男寶寶」的機率是多少？',
          options: [
            { label: 'A. 1/4 × 1/2 ＝ 1/8（不捲舌機率 1/4，生男獨立機率永遠 1/2）。', correct: true, who: 'maple', reply: '計算超神準！Rr × Rr 產出 rr 的機率是 1/4，生男獨立機率 1/2，相乘正好 1/8！' },
            { label: 'B. 1/4 × 1 ＝ 1/4，因為前三胎都女生，第四胎一定生男生。', correct: false, who: 'lian', reply: '小心賭徒謬誤！生男生女每一胎都是獨立事件，永遠是 1/2（且由父親精子決定）喔！' },
            { label: 'C. 3/4 × 1/2 ＝ 3/8。', correct: false, who: 'guo', reply: '3/4 是顯性「捲舌（RR 或 Rr）」的機率，題目問的是隱性「不捲舌（rr）」喔！' }
          ]
        },
        {
          kicker: '☢️ Ch2 映後探究 2 / 3｜基因突變與遺傳諮詢（七下 2-3）',
          question: '關於基因突變的敘述，下列哪一項完全正確？',
          options: [
            { label: 'A. 突變全都是人類接觸化學毒物才發生，自然界絕不會發生突變。', correct: false, who: 'man', reply: '自然界也會發生自然突變（只是機率極低），放射線與特定化學物質則是會「提高」突變率！' },
            { label: 'B. 大多數突變對個體有害；且只有發生在「生殖細胞（精子或卵）」的突變才可能遺傳給子代。', correct: true, who: 'maple', reply: '完全正確！體細胞突變只影響自己，不會傳給下一代喔！' },
            { label: 'C. 突變百分之百都能讓人類獲得超能力，絕無壞處。', correct: false, who: 'guo', reply: '漫畫裡才那樣演啦！真實世界中絕大多數突變對生物是有害或無影響的！' }
          ]
        },
        {
          kicker: '🐑 Ch2 映後探究 3 / 3｜複製羊桃莉與基因轉殖（七下 2-4）',
          question: '科學家取甲白面羊的乳腺「細胞核」，放入乙黑面羊「去核卵細胞」中，再植入丙花面代理孕母子宮生出複製羊桃莉。桃莉會長得像哪隻羊？',
          options: [
            { label: 'A. 像乙黑面羊，因為卵細胞質是乙提供的。', correct: false, who: 'man', reply: '控制遺傳性狀的 DNA 主要位在「細胞核」裡喔！找找誰提供了細胞核？' },
            { label: 'B. 像丙花面羊，因為是在丙的子宮裡長大的。', correct: false, who: 'guo', reply: '代理孕母只提供發育環境和養分，不會改變胚胎細胞核裡的基因喔！' },
            { label: 'C. 像甲白面羊，因為遺傳物質位於「細胞核」中（屬無性生殖）。', correct: true, who: 'lian', reply: '100 分！細胞核決定遺傳性狀，這就是複製動物最核心的考點！' }
          ]
        }
      ]
    },

    3: {
      id: 3,
      code: 'S2EP03',
      title: '七下 Ch3｜達爾文天擇說、拉丁二名法 ＆ 五界生物超級博覽會',
      subtitle: '3-1～3-5 演化與化石 × 命名分類階層 × 五界與動植物分類必考迷思',
      async play(ctx) {
        const { E, A, say, wait, setBadge } = ctx;
        const S = E.S;
        setBadge('🦕 第二季 Ch3｜達爾文演化、二名法與五界生物大巡禮');
        E.resetAll(true);
        S.scene = 's2_ch3_evo';
        S.cam = { x: E.TX, y: 525, w: 1860 };
        S.s1Mode = 0; S.s1Prog = 0;
        stageActors(E);
        S.fade = 1;
        A.setTheme('reel');

        await E.tween(S, { fade: 0 }, 420);
        A.SFX.ding(1);
        await E.tween(S, { s1Prog: 1 }, 1650, 'out');
        E.mood('guo', 'q');
        await say('guo', '長頸鹿的脖子這麼長，是因為牠們的祖先每天拼命拉長脖子吃高處葉子，結果越拉越長再遺傳下來嗎？');
        E.mood('maple', 'n'); A.SFX.hint();
        await say('maple', '那是拉馬克被推翻的「用進廢退說」！達爾文天擇說指出：族群裡【天生就有脖子長短的遺傳變異】，經過度繁殖與生存競爭，高樹環境篩選出長脖子個體留下更多後代！');
        await say('lian', '地層化石也印證了演化：越深越古老，由海洋單細胞、無脊椎→魚→兩生→爬蟲→鳥與哺乳類逐步演化！');

        // Mode 1: Linnaeus Binomial Nomenclature & 7 Taxa
        S.s1Mode = 1;
        A.SFX.pop();
        E.mood('lian', 'h');
        await say('lian', '林奈建立了拉丁斜體「二名法」：第一個大寫字是【屬名】、第二個小寫字是【種小名】！在界、門、綱、目、科、屬、種七階層中，階層越小親緣越近！');
        await say('maple', '記住「同種」的嚴格定義：自然界能交配並生下【具有生殖能力後代】！馬和驢生出的騾沒有生殖能力，所以馬和驢屬於不同種喔！');

        // Mode 2: 5 Kingdoms + Plants + Vertebrates!
        S.s1Mode = 2;
        A.SFX.ding(3);
        E.mood('man', 'h'); E.hop('man', 34);
        await say('man', '歡迎來到五界超級博覽會！原核無核膜、原生是真核藻類草履蟲、真菌有壁【沒有葉綠體】當分解者——還有【病毒】沒有細胞構造，根本不屬於任何一界！');
        E.mood('guo', 'h');
        await say('guo', '植物分四大類：蘚苔無維管束、蕨類靠孢子、裸子結毬果沒果實、被子才開花結果！動物界裡節肢動物種類最多，而且鯨魚、海豚和蝙蝠通通是【哺乳類】喔！');
        await E.takeSnapshot();
        await wait(620);
        E.tween(S, { stripAlpha: 0 }, 300);
        await E.tween(S, { fade: 1 }, 420);
      },
      inquiry: [
        {
          kicker: '🦒 Ch3 映後探究 1 / 3｜達爾文天擇說核心機制（七下 3-1）',
          question: '長久噴灑某殺蟲劑後，農田裡具抗藥性的害蟲比例大幅增加。依達爾文「天擇說」，最合理的科學解釋是？',
          options: [
            { label: 'A. 害蟲族群中原本就存在「隨機遺傳變異（少數天生具抗藥性）」，殺蟲劑篩選使抗藥個體大量存活繁衍。', correct: true, who: 'maple', reply: '滿分！口訣「先有變異，後有天擇」！環境只是篩子，不會主動幫生物製造出想要的好突變！' },
            { label: 'B. 害蟲被噴到殺蟲劑後，為了活命主動改變自己的基因長出抗藥性。', correct: false, who: 'lian', reply: '生物沒辦法依環境需求「主動決定」基因怎麼突變喔！那是拉馬克式的誤解，再選一次！' },
            { label: 'C. 殺蟲劑把害蟲全部變成無性生殖的細菌。', correct: false, who: 'guo', reply: '害蟲還是節肢動物昆蟲，不會變成細菌啦！想想族群內原本就有的個體差異！' }
          ]
        },
        {
          kicker: '📜 Ch3 映後探究 2 / 3｜林奈二名法與分類階層（七下 3-2）',
          question: '灰狼學名為 Canis lupus、郊狼為 Canis latrans、赤狐為 Vulpes vulpes。哪兩種親緣關係最近？同種的判準為何？',
          options: [
            { label: 'A. 灰狼與赤狐最近，因為兩者同科不同屬。', correct: false, who: 'man', reply: '比比看學名的第一個字「屬名」喔！屬名相同代表同屬，階層更小血緣更近！' },
            { label: 'B. 灰狼與郊狼最近（同屬 Canis）；同種須能在自然界交配產生「具生殖能力的後代」。', correct: true, who: 'lian', reply: '精準無誤！第一字「屬名」相同即同屬；同種必須能產生有生殖力的子代！' },
            { label: 'C. 只要學名第二個字（種小名）一樣就一定是同一種生物。', correct: false, who: 'maple', reply: '種小名只是形容詞（例如台灣特有種常叫 formosana），必須「屬名＋種小名」完全相同才是同種！' }
          ]
        },
        {
          kicker: '🐋 Ch3 映後探究 3 / 3｜五界與動植物分類必考陷阱（七下 3-3～3-5）',
          question: '下列關於五界與動植物分類的配對敘述，哪一項完全正確？',
          options: [
            { label: 'A. 病毒屬於原核生物界；香菇有細胞壁且能行光合作用屬植物界。', correct: false, who: 'guo', reply: '雙陷阱！病毒無細胞不屬五界；香菇是「真菌界」，沒有葉綠體不行光合作用喔！' },
            { label: 'B. 土馬騣（蘚苔）缺乏維管束長不高；鯨魚、海豚與蝙蝠皆屬「內溫胎生哺乳類」。', correct: true, who: 'maple', reply: '太強了！蘚苔無維管束、真菌無葉綠體、鯨豚蝙蝠是哺乳類——三大會考經典一次拿滿！' },
            { label: 'C. 企鵝會游泳所以屬於魚類，海龜有硬殼所以屬於兩生類。', correct: false, who: 'man', reply: '企鵝有羽毛屬「鳥類」，海龜有骨板鱗片屬「爬蟲類」喔！再選一次！' }
          ]
        }
      ]
    },

    4: {
      id: 4,
      code: 'S2EP04',
      title: '七下 Ch4｜抓放法點名、共生掠食戰 ＆ 10% 能量塔毒物警報',
      subtitle: '4-1～4-3 族群抓放法與層次 × 四大交互關係 × 能量流、物質循環與生物放大',
      async play(ctx) {
        const { E, A, say, wait, setBadge } = ctx;
        const S = E.S;
        setBadge('🔺 第二季 Ch4｜族群估算、交互關係、能量塔與生物放大');
        E.resetAll(true);
        S.scene = 's2_ch4_eco';
        S.cam = { x: E.TX, y: 525, w: 1860 };
        S.s1Mode = 0; S.s1Prog = 0;
        stageActors(E);
        S.fade = 1;
        A.setTheme('travel');

        await E.tween(S, { fade: 0 }, 420);
        A.SFX.wave();
        E.mood('lian', 'h');
        await say('lian', '想知道大池塘裡大約有幾隻魚，不必把水抽乾！用「抓放法」：先抓 40 隻做無害標記放回，混勻後再抓 50 隻發現有 10 隻帶標記，推估總數 N ＝ 40 × 50 ÷ 10 ＝ 200 隻！');
        await say('maple', '同時記牢生態四層次：同地同種叫「族群」、該區所有生物叫「群集」、加上陽光水土等非生物環境才叫做「生態系」！');

        // Mode 1: 4 Ecological Interactions
        S.s1Mode = 1;
        A.SFX.pop();
        E.mood('man', 'h'); E.hop('man', 32);
        await say('man', '自然界的鄰居關係超精采！豆科植物跟根瘤菌彼此幫忙是【互利共生（+/+）】，跳蚤吸狗血是【寄生（+/-）】，搶同種食物是【競爭（-/-）】，獵豹追羚羊就是【掠食（+/-）】！');

        // Mode 2: 10% Energy Pyramid vs Biomagnification!
        S.s1Mode = 2;
        A.SFX.surprise();
        E.mood('guo', 's');
        await say('guo', '等等！能量塔越往上越少（每層大約只有 10% 傳上去，其餘變成熱能散失不能循環），那為什麼螢幕右邊的老鷹體內，重金屬跟塑膠微粒反而【越往上越濃】？');
        E.mood('maple', 'n');
        await say('maple', '這就是可怕的【生物放大作用】！不易分解排出的重金屬與農藥，會隨著食物鏈一路累積放大——越頂端的高階消費者（老鷹、大型魚類與人類）體內毒素濃度最高，守護無毒環境就是保護我們自己！');
        await wait(360);
        await E.tween(S, { fade: 1 }, 420);
      },
      inquiry: [
        {
          kicker: '🐟 Ch4 映後探究 1 / 3｜抓放法估算與生態組成層次（七下 4-1）',
          question: '研究員在溪裡先捕獲 30 隻溪哥魚標記放回，隔天再捕獲 40 隻，其中 6 隻有標記。這群溪哥魚構成什麼層次？推估族群總數為？',
          options: [
            { label: 'A. 構成「族群」（同地同種），推估總數 N ＝ (30 × 40) ÷ 6 ＝ 200 隻。', correct: true, who: 'lian', reply: '算得又快又準！同地同種生物集合就是「族群」，抓放法公式 N = (M × n) / m 穩拿分！' },
            { label: 'B. 構成「生態系」，推估總數為 30 + 40 = 70 隻。', correct: false, who: 'guo', reply: '單一種魚是「族群」，要含多種生物＋水土環境才是生態系喔！再代一次抓放比例公式！' },
            { label: 'C. 構成「群集」，推估總數為 6 × 40 = 240 隻。', correct: false, who: 'maple', reply: '群集是指同一區域內「所有不同種生物」的總和，且抓放比例公式算錯囉，再試一次！' }
          ]
        },
        {
          kicker: '🤝 Ch4 映後探究 2 / 3｜生物交互關係判別（七下 4-2）',
          question: '豌豆等豆科植物的根瘤裡住著「根瘤菌」，根瘤菌幫植物固氮提供含氮養分，植物則提供糖類與居所給細菌。這屬於哪一種交互關係？',
          options: [
            { label: 'A. 互利共生（雙方皆獲益 +/+）。', correct: true, who: 'man', reply: '答對了！小丑魚與海葵、白蟻與腸道鞭毛蟲、地衣（藻類＋真菌）也全都是經典的互利共生！' },
            { label: 'B. 寄生（只有細菌獲利，植物生病受害）。', correct: false, who: 'guo', reply: '豆科植物也從根瘤菌那裡拿到了寶貴的氮肥喔，雙方都開心獲益！再選一次！' },
            { label: 'C. 競爭（雙方互相搶奪資源皆受損）。', correct: false, who: 'lian', reply: '競爭是 (-/-) 互相搶資源，根瘤菌跟豌豆是互幫互助喔！' }
          ]
        },
        {
          kicker: '☠️ Ch4 映後探究 3 / 3｜能量流、物質循環與生物放大（七下 4-3）',
          question: '在「藻類 → 小蝦 → 小魚 → 大型海鳥」食物鏈中，若海域遭不易分解的重金屬汞汙染，下列敘述何者完全正確？',
          options: [
            { label: 'A. 能量會在食物鏈裡 100% 循環回太陽，而且藻類體內汞濃度最高。', correct: false, who: 'man', reply: '能量單向遞減不能循環，而且重金屬會往高階消費者累積放大喔！' },
            { label: 'B. 能量單向遞減（每階約傳 10%），但重金屬經「生物放大作用」使頂端大型海鳥體內濃度最高！', correct: true, who: 'maple', reply: '100 分！記住雙箭頭口訣：「能量往上越來越少（10%），難分解毒素往上越來越濃（生物放大）」！' },
            { label: 'C. 食物鏈裡沒有分解者也沒關係，碳和氮元素會自己消失。', correct: false, who: 'guo', reply: '少了細菌和真菌這些分解者，遺體無法分解回歸土壤，物質循環就會中斷喔！' }
          ]
        }
      ]
    },

    5: {
      id: 5,
      code: 'S2EP05',
      title: '七下 Ch5｜陸水域大巡航、三層多樣性 ＆ 守護臺灣地球永續',
      subtitle: '5-1～5-2 陸水域生態系 × 遺傳／物種／生態系多樣性 × 外來種與保育大結局',
      async play(ctx) {
        const { E, A, say, wait, setBadge } = ctx;
        const S = E.S;
        setBadge('🌍 第二季 Ch5｜多元生態系、生物多樣性與地球永續（全學年大結局！）');
        E.resetAll(true);
        S.scene = 's2_ch5_bio';
        S.cam = { x: E.TX, y: 525, w: 1860 };
        S.s1Mode = 0; S.s1Prog = 0;
        stageActors(E);
        S.fade = 1;
        A.setTheme('earth');

        await E.tween(S, { fade: 0 }, 420);
        A.SFX.wave();
        E.mood('lian', 'h');
        await say('lian', '從雨量豐沛的森林、乾旱儲水的沙漠仙人掌，飛到淡水鹹水交會的「河口紅樹林」——那裡鹽度劇烈變化，卻有豐富營養鹽養活招潮蟹和彈塗魚！');
        await say('maple', '潛進海洋更有學問：水深 200 公尺以內的【淺海區】陽光充足、藻類與珊瑚礁生產者最多；而漆黑無光的深海區幾乎沒有生產者，全靠上層沉降的有機物維生！');

        // Mode 1: 3 Levels of Biodiversity
        S.s1Mode = 1;
        A.SFX.ding(2);
        E.mood('man', 'h'); E.hop('man', 34);
        await say('man', '地球最珍貴的寶藏叫「生物多樣性」，分成三大層次：同種內部的基因差異是【遺傳多樣性】、種類豐富食物網穩定是【物種多樣性】、多元棲地則是【生態系多樣性】！');

        // Mode 2: Invasive Species + Taiwan Conservation + Grand Year-End Finale!
        S.s1Mode = 2;
        A.SFX.dawn();
        E.mood('guo', 's');
        await say('guo', '也要特別小心福壽螺、綠鬣蜥、小花蔓澤蘭這些「外來入侵種」——牠們在臺灣缺乏天敵，會瘋狂繁殖排擠原生種，千萬不可以隨意棄養或放生喔！');
        ['guo', 'man', 'lian', 'maple'].forEach((k) => E.mood(k, 'h'));
        E.aimArm('man', 1, 610, E.GY - 260, 340);
        E.aimArm('guo', 0, 270, E.GY - 260, 340);
        E.hop('man', 44); E.hop('guo', 36);
        A.SFX.bloom(3);
        await say('maple', '守護臺灣石虎、黑面琵鷺與櫻花鉤吻鮭，從不破壞棲地、減塑減碳做起！恭喜大家完封【國一上下全學年生物 11 章 34 單元】，成為真正的星際生物學家！');
        await E.takeSnapshot();
        await wait(880);
        E.tween(S, { stripAlpha: 0 }, 320);
        await E.tween(S, { fade: 1 }, 520);
      },
      inquiry: [
        {
          kicker: '🌊 Ch5 映後探究 1 / 3｜河口與海洋生態系特徵（七下 5-1）',
          question: '比較「河口生態系」與「海洋生態系」，下列哪一項敘述完全正確？',
          options: [
            { label: 'A. 河口生態系鹽度隨潮汐劇烈變化但營養鹽豐富；海洋「淺海區（<200m）」陽光充足生產者最多。', correct: true, who: 'lian', reply: '100 分！紅樹林靠胎生苗與支持根適應河口軟泥潮汐；淺海大陸棚則是海洋最繁盛的生命搖籃！' },
            { label: 'B. 深海區雖然漆黑無光，卻長滿大量行光合作用的巨型海藻。', correct: false, who: 'man', reply: '深海沒有陽光無法行光合作用喔！深海生物多靠上層沉降下來的生物遺體或碎屑維生！' },
            { label: 'C. 河口生態系物種種類比熱帶雨林還要多十倍。', correct: false, who: 'guo', reply: '河口因為鹽度與水位劇烈變化，能耐受的物種種類反而「不算多」，但單一物種（如招潮蟹、水筆仔）數量很龐大喔！' }
          ]
        },
        {
          kicker: '🦋 Ch5 映後探究 2 / 3｜生物多樣性三大層次辨析（七下 5-2）',
          question: '同一片田裡種植了十幾種不同花色、抗病力各異的豌豆品系，這主要展現了生物多樣性中的哪一個層次？',
          options: [
            { label: 'A. 生態系多樣性。', correct: false, who: 'guo', reply: '生態系多樣性是指森林、濕地、珊瑚礁等「不同棲地類型」的豐富度喔！題目說的是「同一種豌豆」內部的差異！' },
            { label: 'B. 遺傳多樣性（基因多樣性）。', correct: true, who: 'maple', reply: '精準滿分！同一物種內個體間的基因與性狀差異，就是「遺傳多樣性」，能避免單一傳染病讓整種植物全滅！' },
            { label: 'C. 物種多樣性。', correct: false, who: 'lian', reply: '物種多樣性是指「不同種生物」的種類多寡（例如同時有豌豆、蜜蜂、麻雀、蚯蚓），再選一次！' }
          ]
        },
        {
          kicker: '🇹🇼 Ch5 映後探究 3 / 3｜外來入侵種與保育行動（七下 5-2）',
          question: '為什麼福壽螺、綠鬣蜥與小花蔓澤蘭等外來入侵種，往往會對臺灣原生生態系造成嚴重浩劫？我們最該怎麼做？',
          options: [
            { label: 'A. 因為牠們到了新環境「缺乏天敵」而大量繁殖、搶奪棲地食物排擠原生種；應絕不隨意棄養放生！', correct: true, who: 'maple', reply: '🏆 國一全學年大滿貫完封！守護棲地、不棄養不放生、節能減塑，就是每位星際生物學家給地球最棒的禮物！' },
            { label: 'B. 只要把家裡不想養的外來寵物放生到公園池塘，就是在做保育工作。', correct: false, who: 'man', reply: '隨意放生外來寵物（如巴西龜、琵琶鼠、綠鬣蜥）會嚴重破壞臺灣原生生態，千萬不可以喔！' },
            { label: 'C. 外來入侵種一定會自己演化成臺灣特有種，完全不必管牠們。', correct: false, who: 'guo', reply: '牠們會在短時間內把原生種逼向滅絕，造成不可逆的生態失衡喔！再選一次！' }
          ]
        }
      ]
    }
  };
})();
