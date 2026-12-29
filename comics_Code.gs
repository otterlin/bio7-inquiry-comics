/**
 * 皮倫特星球 8 頁探究式對話彩漫館｜每頁闖關迷思診斷 Google Sheet 四工作表雲端後端 (comics_Code.gs)
 * 作者：臺中市大雅國中林永祥老師（9502@tyjh.tc.edu.tw）
 *
 * 部署方式：
 * 1. 開啟任一 Google 試算表 → 擴充功能 → Apps Script → 貼上本程式儲存。
 * 2. 點「部署 → 新增部署作業 → 網頁應用程式」：執行身分「我」、存取權「所有人 (Anyone)」。
 * 3. 複製 /exec 網址，貼到彩漫館右上角「⚙️ 教師收集後台 / QR」即全班自動連動！
 */

var SHEET_RAW   = '探究彩漫通關明細';
var SHEET_ITEM  = '64頁迷思首答錯題統計';
var SHEET_STU   = '學生個人通關與達標';
var SHEET_CLASS = '班級單元進度總覽';

function ensureSheets_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var specs = [
    [SHEET_RAW,   ['時間戳記','班級','座號','姓名','單元ID','單元名稱','首答正確數','總題數','首答正確率(%)','首次答錯頁次','迷思錯題標籤','8頁首答明細JSON']],
    [SHEET_ITEM,  ['單元ID','頁次','迷思概念標籤','作答人次','首答正確人次','首答錯誤人次','首答答對率(%)','最常誤選選項']],
    [SHEET_STU,   ['班級','座號','姓名','累計通關單元數','已通關單元清單','累計首答正確','累計總題數','整體首答正確率(%)','最近更新時間']],
    [SHEET_CLASS, ['班級','單元ID','單元名稱','通關人數','平均首答正確率(%)','滿分人數','最近更新時間']]
  ];
  specs.forEach(function(sp) {
    var sh = ss.getSheetByName(sp[0]);
    if (!sh) {
      sh = ss.insertSheet(sp[0]);
      sh.appendRow(sp[1]);
      sh.getRange(1, 1, 1, sp[1].length)
        .setBackground('#143642')
        .setFontColor('#ffffff')
        .setFontWeight('bold');
      sh.setFrozenRows(1);
    }
  });
  return ss;
}

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) ? String(e.parameter.action) : 'ping';
  if (action === 'ping') {
    return jsonOut_({ ok: true, service: 'Pierent-8P-Comics-Gated-Quiz-Backend v1.0', time: new Date().toISOString() });
  }
  if (action === 'summary') {
    var ss = ensureSheets_();
    var sh = ss.getSheetByName(SHEET_ITEM);
    var vals = sh.getDataRange().getValues();
    var items = [];
    for (var i = 1; i < vals.length; i++) {
      items.push({
        unitId: vals[i][0], page: vals[i][1], tag: vals[i][2],
        total: Number(vals[i][3]) || 0, wrong: Number(vals[i][5]) || 0, rate: Number(vals[i][6]) || 0
      });
    }
    items.sort(function(a, b) { return b.wrong - a.wrong; });
    return jsonOut_({ ok: true, topMisconceptions: items.slice(0, 8), totalRecords: Math.max(0, ss.getSheetByName(SHEET_RAW).getLastRow() - 1) });
  }
  return jsonOut_({ ok: true, action: action });
}

function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) ? e.postData.contents : '{}');
    var ss = ensureSheets_();
    var rawSh = ss.getSheetByName(SHEET_RAW);
    var now = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm:ss');

    var cls = String(body.className || '未填班級').trim();
    var seat = String(body.seat || '').trim();
    var name = String(body.name || '匿名探索者').trim();
    var unitId = String(body.unitId || '').trim();
    var unitTitle = String(body.unitTitle || unitId).trim();
    var details = Array.isArray(body.details) ? body.details : [];
    var total = details.length || Number(body.total) || 8;
    var firstRight = 0;
    var missedPages = [];
    var missedTags = [];
    details.forEach(function(d) {
      if (d && d.firstCorrect) firstRight++;
      else if (d) {
        missedPages.push('P' + d.p);
        if (d.tag) missedTags.push(d.tag);
      }
    });
    var acc = total > 0 ? Math.round((firstRight / total) * 1000) / 10 : 0;

    rawSh.appendRow([
      now, cls, seat, name, unitId, unitTitle,
      firstRight, total, acc,
      missedPages.join(', ') || '全對無錯題',
      missedTags.join('、') || '全數精熟',
      JSON.stringify(details)
    ]);

    rebuildAggregates_(ss);
    return jsonOut_({ ok: true, savedAt: now, firstRight: firstRight, total: total, acc: acc });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  }
}

function rebuildAggregates_(ss) {
  var raw = ss.getSheetByName(SHEET_RAW).getDataRange().getValues();
  var itemMap = {};
  var stuMap = {};
  var clsMap = {};
  var LETTERS = ['A', 'B', 'C', 'D'];

  for (var i = 1; i < raw.length; i++) {
    var r = raw[i];
    var ts = r[0], cls = String(r[1]), seat = String(r[2]), name = String(r[3]);
    var uid = String(r[4]), utitle = String(r[5]);
    var fr = Number(r[6]) || 0, tot = Number(r[7]) || 8, acc = Number(r[8]) || 0;
    var det = [];
    try { det = JSON.parse(r[11] || '[]'); } catch (e) {}

    // 1. Item / Misconception stats
    det.forEach(function(d) {
      var k = uid + '|P' + d.p;
      if (!itemMap[k]) itemMap[k] = { uid: uid, p: d.p, tag: d.tag || '', tot: 0, ok: 0, wrong: 0, wrongPick: [0,0,0,0] };
      var it = itemMap[k];
      it.tot++;
      if (d.firstCorrect) it.ok++;
      else {
        it.wrong++;
        var pIdx = Number(d.firstChoice);
        if (pIdx >= 0 && pIdx < 4) it.wrongPick[pIdx]++;
      }
    });

    // 2. Student summary
    var sk = cls + '|' + seat + '|' + name;
    if (!stuMap[sk]) stuMap[sk] = { cls: cls, seat: seat, name: name, units: {}, ok: 0, tot: 0, last: ts };
    var st = stuMap[sk];
    st.units[uid] = true;
    st.ok += fr;
    st.tot += tot;
    st.last = ts;

    // 3. Class-unit summary
    var ck = cls + '|' + uid;
    if (!clsMap[ck]) clsMap[ck] = { cls: cls, uid: uid, utitle: utitle, cnt: 0, sumAcc: 0, perfect: 0, last: ts };
    var cm = clsMap[ck];
    cm.cnt++;
    cm.sumAcc += acc;
    if (fr === tot) cm.perfect++;
    cm.last = ts;
  }

  writeTable_(ss.getSheetByName(SHEET_ITEM), Object.keys(itemMap).sort().map(function(k) {
    var it = itemMap[k];
    var rate = it.tot ? Math.round((it.ok / it.tot) * 1000) / 10 : 0;
    var maxW = 0, maxIdx = -1;
    for (var j = 0; j < 4; j++) { if (it.wrongPick[j] > maxW) { maxW = it.wrongPick[j]; maxIdx = j; } }
    return [it.uid, 'P' + it.p, it.tag, it.tot, it.ok, it.wrong, rate, maxIdx >= 0 ? LETTERS[maxIdx] + ' (' + maxW + '人)' : '-'];
  }));

  writeTable_(ss.getSheetByName(SHEET_STU), Object.keys(stuMap).sort().map(function(k) {
    var s = stuMap[k];
    var uList = Object.keys(s.units).sort();
    var rate = s.tot ? Math.round((s.ok / s.tot) * 1000) / 10 : 0;
    return [s.cls, s.seat, s.name, uList.length, uList.join(', '), s.ok, s.tot, rate, s.last];
  }));

  writeTable_(ss.getSheetByName(SHEET_CLASS), Object.keys(clsMap).sort().map(function(k) {
    var c = clsMap[k];
    return [c.cls, c.uid, c.utitle, c.cnt, Math.round((c.sumAcc / c.cnt) * 10) / 10, c.perfect, c.last];
  }));
}

function writeTable_(sh, rows) {
  var last = sh.getLastRow();
  if (last > 1) sh.getRange(2, 1, last - 1, sh.getLastColumn()).clearContent();
  if (rows.length) sh.getRange(2, 1, rows.length, rows[0].length).setValues(rows);
}
