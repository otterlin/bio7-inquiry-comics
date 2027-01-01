// 皮倫特生物探險群島｜Firebase 預設設定檔 (theater/firebase_config.js)
// 若老師想永久內建自己的 Firebase 專案，可直接將 Firebase Console 產生的 config 填入下方物件並重新部署；
// 或免改程式碼，直接在「👩‍🏫 老師控制台 → ⚙️ Firebase 連線設定」貼上設定 JSON 並產生學生免設定 QR Code！

window.PIERENT_FIREBASE_CONFIG = {
  apiKey: "AIzaSyCRXGvLxFKCd_fY44yRG87rDl5Kfbd_ehw",
  authDomain: "otterlin-bedbc.firebaseapp.com",
  projectId: "otterlin-bedbc",
  storageBucket: "otterlin-bedbc.firebasestorage.app",
  messagingSenderId: "11539457019",
  appId: "1:11539457019:web:4a1c3b09f43edffa8de15e"
};

// 預設授權教師 Google 帳號白名單（可於老師控制台隨時新增協同教師 Email）
window.PIERENT_TEACHER_EMAILS = [
  "9502@tyjh.tc.edu.tw",
  "yongsianglin1206@gmail.com"
];
