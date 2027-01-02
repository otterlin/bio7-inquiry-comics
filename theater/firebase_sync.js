// 皮倫特生物探險群島｜Firebase Google 帳號登入 ＋ Cloud Firestore 作答雲端同步引擎 (theater/firebase_sync.js)
// 支援：1) 官方 Firebase v10 Modular SDK（Google Auth + Firestore 即時同步）
//       2) URL ?fb=<base64> 免設定自動帶入（老師掃碼派發給全班手機）
//       3) 未設定 Firebase 金鑰時自動切換本機體驗資料庫（確保零報錯、可立即完整試玩與預覽教師儀表板）

(function () {
  const CFG_KEY = 'pierent_fb_config_v1';
  const PROF_KEY = 'pierent_fb_profile_v1';
  const TEACHERS_KEY = 'pierent_fb_teachers_v1';
  const LOCAL_ATTEMPTS_KEY = 'pierent_fb_local_attempts_v1';
  const GUEST_KEY = 'pierent_fb_guest_user_v1';
  const FB_VER = '10.14.1';

  const state = {
    mode: 'local', // 'firebase' | 'local'
    ready: false,
    config: null,
    user: null,    // { uid, email, displayName, photoURL, isGuest }
    profile: { className: '', seat: '', studentName: '', role: 'student' },
    error: ''
  };

  const listeners = new Set();
  function emit() {
    listeners.forEach((fn) => { try { fn(state); } catch (e) { console.error(e); } });
  }

  function loadJson(key, def) {
    try { return JSON.parse(localStorage.getItem(key) || 'null') ?? def; } catch (e) { return def; }
  }
  function saveJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  // Decode base64url ?fb=... config if teacher shared a QR link!
  function decodeFbParam(str) {
    try {
      const b64 = str.replace(/-/g, '+').replace(/_/g, '/');
      const pad = b64 + '==='.slice((b64.length + 3) % 4);
      const bin = atob(pad);
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      const txt = new TextDecoder().decode(bytes);
      const obj = JSON.parse(txt);
      if (obj && obj.apiKey && obj.projectId) return obj;
    } catch (e) {}
    return null;
  }

  function encodeFbParam(cfg) {
    try {
      const slim = {
        apiKey: cfg.apiKey,
        authDomain: cfg.authDomain || `${cfg.projectId}.firebaseapp.com`,
        projectId: cfg.projectId,
        storageBucket: cfg.storageBucket || '',
        messagingSenderId: cfg.messagingSenderId || '',
        appId: cfg.appId || ''
      };
      const bytes = new TextEncoder().encode(JSON.stringify(slim));
      let bin = '';
      bytes.forEach((b) => (bin += String.fromCharCode(b)));
      return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    } catch (e) {
      return '';
    }
  }

  function isValidConfig(c) {
    if (!c || typeof c !== 'object') return false;
    const key = String(c.apiKey || '').trim();
    const pid = String(c.projectId || '').trim();
    if (!key || !pid || key.length < 15) return false;
    if (/請至|YOUR_|REPLACE|填入/i.test(key) || /請至|YOUR_|REPLACE|填入/i.test(String(c.appId || ''))) return false;
    return true;
  }

  function resolveConfig() {
    const sp = new URLSearchParams(location.search);
    const fbParam = sp.get('fb');
    if (fbParam) {
      const decoded = decodeFbParam(fbParam);
      if (isValidConfig(decoded)) {
        saveJson(CFG_KEY, decoded);
        return decoded;
      }
    }
    const saved = loadJson(CFG_KEY, null);
    if (isValidConfig(saved)) return saved;
    if (isValidConfig(window.PIERENT_FIREBASE_CONFIG)) return window.PIERENT_FIREBASE_CONFIG;
    return null;
  }

  function getTeacherEmails() {
    const base = Array.isArray(window.PIERENT_TEACHER_EMAILS) ? window.PIERENT_TEACHER_EMAILS : ['9502@tyjh.tc.edu.tw'];
    const extra = loadJson(TEACHERS_KEY, []);
    const all = new Set([...base, ...extra].map((e) => String(e || '').trim().toLowerCase()).filter(Boolean));
    return Array.from(all);
  }

  function setExtraTeacherEmails(list) {
    const clean = list.map((e) => String(e || '').trim().toLowerCase()).filter(Boolean);
    saveJson(TEACHERS_KEY, clean);
    emit();
  }

  function isTeacherEmail(email) {
    if (!email) return false;
    const list = getTeacherEmails();
    return list.includes(String(email).trim().toLowerCase());
  }

  // Firebase SDK runtime handles
  let fbApp = null, fbAuth = null, fbDb = null;
  let modApp = null, modAuth = null, modFs = null;

  async function initFirebaseSDK(cfg) {
    modApp = await import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-app.js`);
    modAuth = await import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-auth.js`);
    modFs = await import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-firestore.js`);

    const existing = modApp.getApps();
    fbApp = existing.length ? existing[0] : modApp.initializeApp(cfg);
    fbAuth = modAuth.getAuth(fbApp);
    fbDb = modFs.getFirestore(fbApp);

    // Handle redirect sign-in on mobile browsers
    try { await modAuth.getRedirectResult(fbAuth); } catch (e) { console.warn('Redirect auth:', e.message); }

    modAuth.onAuthStateChanged(fbAuth, async (u) => {
      if (u) {
        state.user = {
          uid: u.uid,
          email: u.email || '',
          displayName: u.displayName || '探索者',
          photoURL: u.photoURL || '',
          isGuest: false
        };
        await loadUserProfile(u.uid, state.user);
      } else {
        const guest = loadJson(GUEST_KEY, null);
        state.user = guest || null;
      }
      state.ready = true;
      emit();
    });
  }

  async function loadUserProfile(uid, userObj) {
    const localP = loadJson(PROF_KEY, { className: '', seat: '', studentName: '', role: 'student' });
    state.profile = {
      className: localP.className || '',
      seat: localP.seat || '',
      studentName: localP.studentName || (userObj ? userObj.displayName : ''),
      role: isTeacherEmail(userObj?.email) ? 'teacher' : (localP.role || 'student')
    };
    if (state.mode === 'firebase' && fbDb && uid && !userObj?.isGuest) {
      try {
        const ref = modFs.doc(fbDb, 'users', uid);
        const snap = await modFs.getDoc(ref);
        if (snap.exists()) {
          const d = snap.data();
          state.profile = {
            className: d.className || state.profile.className,
            seat: d.seat || state.profile.seat,
            studentName: d.studentName || userObj.displayName || state.profile.studentName,
            role: isTeacherEmail(userObj.email) ? 'teacher' : (d.role || 'student')
          };
          saveJson(PROF_KEY, state.profile);
        }
      } catch (e) {
        console.warn('Load Firestore profile fallback:', e.message);
      }
    }
  }

  async function init() {
    state.profile = loadJson(PROF_KEY, { className: '', seat: '', studentName: '', role: 'student' });
    const cfg = resolveConfig();
    state.config = cfg;

    if (cfg) {
      try {
        await initFirebaseSDK(cfg);
        state.mode = 'firebase';
        state.error = '';
      } catch (e) {
        console.error('Firebase init error:', e);
        state.mode = 'local';
        state.error = 'Firebase 初始化失敗，已切換本機模式：' + e.message;
        state.user = loadJson(GUEST_KEY, null);
        state.ready = true;
      }
    } else {
      state.mode = 'local';
      state.user = loadJson(GUEST_KEY, null);
      state.ready = true;
    }
    emit();
    return state;
  }

  async function signInGoogle(roleHint = 'student') {
    if (state.mode !== 'firebase' || !fbAuth || !modAuth) {
      throw new Error('尚未設定 Firebase 專案金鑰！請老師先於「⚙️ Firebase 連線設定」貼上 firebaseConfig，或先點「本機體驗模式」試玩。');
    }
    const provider = new modAuth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      const res = await modAuth.signInWithPopup(fbAuth, provider);
      localStorage.removeItem(GUEST_KEY);
      const u = res.user;
      const role = isTeacherEmail(u.email) ? 'teacher' : roleHint;
      await saveProfile({
        className: state.profile.className,
        seat: state.profile.seat,
        studentName: state.profile.studentName || u.displayName || '',
        role
      });
      return u;
    } catch (e) {
      if (e.code === 'auth/popup-blocked' || e.code === 'auth/cancelled-popup-request') {
        await modAuth.signInWithRedirect(fbAuth, provider);
        return null;
      }
      throw e;
    }
  }

  async function signInGuest(prof = {}) {
    const role = prof.role || 'student';
    const uid = 'guest_' + (role === 'teacher' ? 'teacher' : (prof.className || '000') + '_' + (prof.seat || '00'));
    const guest = {
      uid,
      email: role === 'teacher' ? '9502@tyjh.tc.edu.tw（本機體驗）' : 'guest@pierent.local',
      displayName: prof.studentName || (role === 'teacher' ? '林永祥老師（預覽）' : '皮倫特訪客探索者'),
      photoURL: '',
      isGuest: true
    };
    saveJson(GUEST_KEY, guest);
    state.user = guest;
    await saveProfile({
      className: prof.className || state.profile.className || '',
      seat: prof.seat || state.profile.seat || '',
      studentName: guest.displayName,
      role
    });
    emit();
    return guest;
  }

  async function signOutUser() {
    localStorage.removeItem(GUEST_KEY);
    if (state.mode === 'firebase' && fbAuth && modAuth) {
      try { await modAuth.signOut(fbAuth); } catch (e) {}
    }
    state.user = null;
    emit();
  }

  async function saveProfile(prof) {
    state.profile = {
      className: String(prof.className || '').trim(),
      seat: String(prof.seat || '').trim(),
      studentName: String(prof.studentName || '').trim(),
      role: prof.role || state.profile.role || 'student'
    };
    saveJson(PROF_KEY, state.profile);

    if (state.mode === 'firebase' && fbDb && state.user && !state.user.isGuest) {
      try {
        const ref = modFs.doc(fbDb, 'users', state.user.uid);
        await modFs.setDoc(ref, {
          uid: state.user.uid,
          email: state.user.email,
          displayName: state.user.displayName,
          photoURL: state.user.photoURL,
          ...state.profile,
          updatedAt: modFs.serverTimestamp()
        }, { merge: true });
      } catch (e) {
        console.warn('Firestore saveProfile failed:', e.message);
      }
    }
    emit();
  }

  // Save a quiz / theater / comics attempt to Cloud Firestore (and mirror locally!)
  async function saveAttempt(payload) {
    const u = state.user || { uid: 'anon', email: '', displayName: '匿名探索者', photoURL: '', isGuest: true };
    const p = state.profile || {};
    const record = {
      uid: u.uid,
      email: u.email || '',
      displayName: u.displayName || '',
      photoURL: u.photoURL || '',
      className: payload.className || p.className || '未填',
      seat: payload.seat || p.seat || '00',
      studentName: payload.studentName || p.studentName || u.displayName || '匿名探索者',
      source: payload.source || 'theater',
      season: payload.season || 's2',
      unitId: payload.unitId || '',
      unitTitle: payload.unitTitle || '',
      score: Number(payload.score || 0),
      firstTryOk: Number(payload.firstTryOk || 0),
      totalQ: Number(payload.totalQ || 0),
      wrongTags: Array.isArray(payload.wrongTags) ? payload.wrongTags : [],
      reflection: String(payload.reflection || '').trim().slice(0, 400),
      completed: payload.completed !== false,
      details: Array.isArray(payload.details) ? payload.details : [],
      clientTime: new Date().toISOString()
    };

    // Always append to local cache for instant offline continuity
    const localList = loadJson(LOCAL_ATTEMPTS_KEY, []);
    localList.unshift({ id: 'loc_' + Date.now(), ...record });
    saveJson(LOCAL_ATTEMPTS_KEY, localList.slice(0, 300));

    // Write to Cloud Firestore when signed into Firebase!
    if (state.mode === 'firebase' && fbDb && state.user && !state.user.isGuest) {
      const colRef = modFs.collection(fbDb, 'attempts');
      const docRef = await modFs.addDoc(colRef, {
        ...record,
        createdAt: modFs.serverTimestamp()
      });
      // Also update user's best score summary on users/{uid}
      try {
        const uRef = modFs.doc(fbDb, 'users', state.user.uid);
        await modFs.setDoc(uRef, {
          uid: state.user.uid,
          email: state.user.email,
          displayName: state.user.displayName,
          photoURL: state.user.photoURL,
          className: record.className,
          seat: record.seat,
          studentName: record.studentName,
          lastActiveAt: modFs.serverTimestamp()
        }, { merge: true });
      } catch (e) {}
      return { ok: true, cloud: true, id: docRef.id, record };
    }
    return { ok: true, cloud: false, id: localList[0].id, record };
  }

  // Real-time subscription for Teacher Dashboard (all attempts) or Student Passport (own attempts)
  function subscribeAttempts(opts, onData, onErr) {
    const mineOnly = !!(opts && opts.mineOnly);
    const uid = state.user?.uid;

    if (state.mode === 'firebase' && fbDb && state.user && !state.user.isGuest) {
      try {
        const colRef = modFs.collection(fbDb, 'attempts');
        const q = mineOnly && uid
          ? modFs.query(colRef, modFs.where('uid', '==', uid), modFs.orderBy('createdAt', 'desc'), modFs.limit(100))
          : modFs.query(colRef, modFs.orderBy('createdAt', 'desc'), modFs.limit(500));
        return modFs.onSnapshot(q, (snap) => {
          const rows = snap.docs.map((d) => {
            const data = d.data();
            const ts = data.createdAt && data.createdAt.toDate ? data.createdAt.toDate().toISOString() : (data.clientTime || '');
            return { id: d.id, ...data, timeIso: ts };
          });
          onData(rows, true);
        }, (err) => {
          console.warn('Firestore snapshot error:', err.message);
          if (onErr) onErr(err);
          // Fallback to local records
          const loc = loadJson(LOCAL_ATTEMPTS_KEY, []).map((r) => ({ ...r, timeIso: r.clientTime || '' }));
          onData(mineOnly && uid ? loc.filter((r) => r.uid === uid) : loc, false);
        });
      } catch (e) {
        if (onErr) onErr(e);
      }
    }

    // Local mode (immediately delivers local attempts)
    const loc = loadJson(LOCAL_ATTEMPTS_KEY, []).map((r) => ({ ...r, timeIso: r.clientTime || '' }));
    onData(mineOnly && uid ? loc.filter((r) => r.uid === uid) : loc, false);
    return () => {};
  }

  function saveConfigText(rawText) {
    // Allow pasting either pure JSON or full JS snippet `const firebaseConfig = { ... };`
    let txt = String(rawText || '').trim();
    const braceStart = txt.indexOf('{');
    const braceEnd = txt.lastIndexOf('}');
    if (braceStart >= 0 && braceEnd > braceStart) {
      txt = txt.slice(braceStart, braceEnd + 1);
    }
    // Convert unquoted JS object keys (apiKey: "...") to valid JSON ("apiKey": "...")
    const jsonLike = txt
      .replace(/\/\/.*$/gm, '')
      .replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":')
      .replace(/'/g, '"')
      .replace(/,\s*}/g, '}');
    const parsed = JSON.parse(jsonLike);
    if (!isValidConfig(parsed)) throw new Error('設定中缺少 apiKey 或 projectId，請確認貼上完整的 firebaseConfig！');
    saveJson(CFG_KEY, parsed);
    state.config = parsed;
    return parsed;
  }

  function clearConfig() {
    localStorage.removeItem(CFG_KEY);
    state.config = null;
  }

  function buildShareUrl(baseUrl, extraParams = {}) {
    const u = new URL(baseUrl, location.href);
    Object.keys(extraParams).forEach((k) => {
      if (extraParams[k]) u.searchParams.set(k, extraParams[k]);
    });
    if (isValidConfig(state.config) && (!isValidConfig(window.PIERENT_FIREBASE_CONFIG) || state.config.projectId !== window.PIERENT_FIREBASE_CONFIG.projectId)) {
      u.searchParams.set('fb', encodeFbParam(state.config));
    }
    return u.toString();
  }

  window.PIERENT_FIREBASE = {
    state,
    init,
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    signInGoogle,
    signInGuest,
    signOutUser,
    saveProfile,
    saveAttempt,
    subscribeAttempts,
    getTeacherEmails,
    setExtraTeacherEmails,
    isTeacherEmail,
    saveConfigText,
    clearConfig,
    buildShareUrl,
    clearLocalData: () => {
      try {
        [LOCAL_ATTEMPTS_KEY, GUEST_KEY, PROF_KEY, 'pierent_theater_prog_v2', 'pierent_8p_gate_state_v1', 'pierent_8p_student_profile_v1'].forEach((k) => localStorage.removeItem(k));
      } catch (e) {}
      state.user = null;
      state.profile = { className: '', seat: '', studentName: '', role: 'student' };
      emit();
    }
  };
})();
