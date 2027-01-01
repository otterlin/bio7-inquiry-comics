// 皮倫特星球素養搶答大作戰｜Firebase Cloud Firestore 即時房間連線引擎 (quiz-battle/battle_net.js)
// 直接串聯 otterlin-bedbc Firebase Firestore（quiz_rooms/{code} + players/{pid}）
// 並內建同裝置 BroadcastChannel 備援與 AI 模擬機器人（方便老師課前 1 人完整預演！）

(function () {
  const FB_VER = '10.14.1';
  const LOCAL_PREFIX = 'pierent_qb_room_';

  let modApp = null, modFs = null, db = null;
  let mode = 'local'; // 'firebase' | 'local'
  let lastError = '';
  const bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('pierent_quiz_battle_v1') : null;

  function resolveConfig() {
    try {
      const saved = JSON.parse(localStorage.getItem('pierent_fb_config_v1') || 'null');
      if (saved && saved.apiKey && saved.projectId && saved.apiKey.length > 15) return saved;
    } catch (e) {}
    const def = window.PIERENT_FIREBASE_CONFIG;
    if (def && def.apiKey && def.projectId && def.apiKey.length > 15) return def;
    return null;
  }

  async function init() {
    const cfg = resolveConfig();
    if (!cfg) {
      mode = 'local';
      return { mode, projectId: '' };
    }
    try {
      modApp = await import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-app.js`);
      modFs = await import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-firestore.js`);
      const apps = modApp.getApps();
      const app = apps.length ? apps[0] : modApp.initializeApp(cfg);
      db = modFs.getFirestore(app);
      mode = 'firebase';
      lastError = '';
      return { mode, projectId: cfg.projectId };
    } catch (e) {
      mode = 'local';
      lastError = e.message;
      return { mode, projectId: '', error: e.message };
    }
  }

  // Local fallback store (for offline / rules-not-yet-published fallback)
  function localRead(code) {
    try { return JSON.parse(localStorage.getItem(LOCAL_PREFIX + code) || 'null'); } catch (e) { return null; }
  }
  function localWrite(code, data) {
    try { localStorage.setItem(LOCAL_PREFIX + code, JSON.stringify(data)); } catch (e) {}
    if (bc) bc.postMessage({ type: 'room', code });
  }
  function localReadPlayers(code) {
    try { return JSON.parse(localStorage.getItem(LOCAL_PREFIX + code + '_p') || '{}'); } catch (e) { return {}; }
  }
  function localWritePlayer(code, pid, pdata) {
    const all = localReadPlayers(code);
    const prev = all[pid] || {};
    const mergedAnswers = pdata.answers ? { ...(prev.answers || {}), ...pdata.answers } : (prev.answers || {});
    all[pid] = { ...prev, ...pdata, answers: mergedAnswers, id: pid };
    try { localStorage.setItem(LOCAL_PREFIX + code + '_p', JSON.stringify(all)); } catch (e) {}
    if (bc) bc.postMessage({ type: 'players', code });
  }

  function genRoomCode() {
    return String(Math.floor(100000 + Math.random() * 900000));
  }

  async function createRoom(roomObj) {
    const code = roomObj.code || genRoomCode();
    const docData = {
      ...roomObj,
      code,
      status: 'lobby',
      qIdx: 0,
      qStartAt: 0,
      effect: { id: 0, type: 'none', target: 'all', targetIds: [], issuedAt: 0, expiresAt: 0 },
      createdAtMs: Date.now(),
      updatedAtMs: Date.now()
    };

    if (mode === 'firebase' && db) {
      try {
        await modFs.setDoc(modFs.doc(db, 'quiz_rooms', code), docData);
        return { ok: true, cloud: true, code, data: docData };
      } catch (e) {
        lastError = e.message;
        mode = 'local';
        localWrite(code, docData);
        return { ok: true, cloud: false, code, data: docData, fallbackReason: e.message };
      }
    }
    localWrite(code, docData);
    return { ok: true, cloud: false, code, data: docData };
  }

  async function updateRoom(code, patch) {
    const merged = { ...patch, updatedAtMs: Date.now() };
    if (mode === 'firebase' && db) {
      try {
        await modFs.updateDoc(modFs.doc(db, 'quiz_rooms', code), merged);
        return true;
      } catch (e) {
        lastError = e.message;
      }
    }
    const cur = localRead(code) || { code };
    localWrite(code, { ...cur, ...merged });
    return true;
  }

  async function getRoomOnce(code) {
    if (mode === 'firebase' && db) {
      try {
        const snap = await modFs.getDoc(modFs.doc(db, 'quiz_rooms', code));
        if (snap.exists()) return { exists: true, cloud: true, data: snap.data() };
      } catch (e) {
        lastError = e.message;
      }
    }
    const loc = localRead(code);
    return { exists: !!loc, cloud: false, data: loc };
  }

  async function joinPlayer(code, playerObj) {
    const pid = playerObj.id || ('p_' + Math.random().toString(36).slice(2, 10));
    const pData = {
      id: pid,
      nickname: String(playerObj.nickname || '皮倫特玩家').trim().slice(0, 14),
      avatar: playerObj.avatar || 'man',
      isBot: !!playerObj.isBot,
      score: 0,
      streak: 0,
      maxStreak: 0,
      correctCount: 0,
      answeredCount: 0,
      lastQIdx: -1,
      lastCorrect: false,
      lastDelta: 0,
      finished: false,
      answers: {},
      joinedAtMs: Date.now(),
      updatedAtMs: Date.now()
    };

    if (mode === 'firebase' && db) {
      try {
        await modFs.setDoc(modFs.doc(db, 'quiz_rooms', code, 'players', pid), pData);
        return { ok: true, cloud: true, player: pData };
      } catch (e) {
        lastError = e.message;
      }
    }
    localWritePlayer(code, pid, pData);
    return { ok: true, cloud: false, player: pData };
  }

  async function updatePlayer(code, pid, patch) {
    const merged = { ...patch, updatedAtMs: Date.now() };
    if (mode === 'firebase' && db) {
      try {
        await modFs.setDoc(modFs.doc(db, 'quiz_rooms', code, 'players', pid), merged, { merge: true });
        return true;
      } catch (e) {
        lastError = e.message;
      }
    }
    localWritePlayer(code, pid, merged);
    return true;
  }

  function subscribeRoom(code, onRoom, onPlayers) {
    const unsubs = [];
    if (mode === 'firebase' && db) {
      try {
        const u1 = modFs.onSnapshot(modFs.doc(db, 'quiz_rooms', code), (snap) => {
          if (snap.exists()) onRoom(snap.data());
        }, (err) => { lastError = err.message; });
        const u2 = modFs.onSnapshot(modFs.collection(db, 'quiz_rooms', code, 'players'), (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          onPlayers(list);
        }, (err) => { lastError = err.message; });
        unsubs.push(u1, u2);
        return () => unsubs.forEach((u) => { try { u(); } catch (e) {} });
      } catch (e) {
        lastError = e.message;
      }
    }

    // Local BroadcastChannel + storage sync
    const fireLocal = () => {
      const r = localRead(code);
      if (r) onRoom(r);
      const pm = localReadPlayers(code);
      onPlayers(Object.values(pm));
    };
    fireLocal();
    const onMsg = (ev) => { if (ev.data && ev.data.code === code) fireLocal(); };
    const onSt = (ev) => { if (ev.key && ev.key.startsWith(LOCAL_PREFIX + code)) fireLocal(); };
    if (bc) bc.addEventListener('message', onMsg);
    window.addEventListener('storage', onSt);
    const iv = setInterval(fireLocal, 1200);
    return () => {
      clearInterval(iv);
      if (bc) bc.removeEventListener('message', onMsg);
      window.removeEventListener('storage', onSt);
    };
  }

  window.BATTLE_NET = {
    init,
    getMode: () => mode,
    getLastError: () => lastError,
    genRoomCode,
    createRoom,
    updateRoom,
    getRoomOnce,
    joinPlayer,
    updatePlayer,
    subscribeRoom
  };
})();
