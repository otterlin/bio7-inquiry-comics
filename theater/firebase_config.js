// 皮倫特生物探險群島｜Firebase 預設設定檔 (theater/firebase_config.js)
// 若老師想永久內建自己的 Firebase 專案，可直接將 Firebase Console 產生的 config 填入下方物件並重新部署；
// 或免改程式碼，直接在「👩‍🏫 老師控制台 → ⚙️ Firebase 連線設定」貼上設定 JSON 並產生學生免設定 QR Code！

window.PIERENT_FIREBASE_CONFIG = {
  // 範例格式（留空時系統自動啟用本機體驗模式，貼入真實金鑰立即切換 Google 登入＋Cloud Firestore 雲端同步）：
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};

// 預設授權教師 Google 帳號白名單（可於老師控制台隨時新增協同教師 Email）
window.PIERENT_TEACHER_EMAILS = [
  "9502@tyjh.tc.edu.tw"
];
