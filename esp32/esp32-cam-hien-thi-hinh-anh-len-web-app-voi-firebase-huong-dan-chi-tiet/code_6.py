import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, signInWithEmailAndPassword } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getStorage, ref, getDownloadURL, getMetadata } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-storage.js';

// Cấu hình Firebase của bạn
const firebaseConfig = {
  apiKey: "REPLACE_WITH_YOUR_Firebase_CONFIGURATION",
  authDomain: "REPLACE_WITH_YOUR_Firebase_CONFIGURATION",
  databaseURL: "REPLACE_WITH_YOUR_Firebase_CONFIGURATION",
  projectId: "REPLACE_WITH_YOUR_Firebase_CONFIGURATION",
  storageBucket: "REPLACE_WITH_YOUR_Firebase_CONFIGURATION",
  messagingSenderId: "REPLACE_WITH_YOUR_Firebase_CONFIGURATION",
  appId: "REPLACE_WITH_YOUR_Firebase_CONFIGURATION"
};

const email = 'AUTHORIZED_USER_EMAIL'; // Email tài khoản Firebase của bạn
const password = 'PASSWORD'; // Mật khẩu tài khoản Firebase của bạn

// Khởi tạo Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const storage = getStorage(app);

// Hàm định dạng ngày giờ
const formatDateTime = (date) => {
  const pad = (num) => String(num).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())} vào ${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

// Xác thực người dùng
const authenticate = async () => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    document.getElementById('date-time').textContent = `Lỗi xác thực: ${error.message}`;
    throw error;
  }
};

// Tải hình ảnh và metadata
const loadImageData = async (user) => {
  try {
    // Lưu ý: Nếu ảnh không hiển thị, hãy kiểm tra xem đuôi file là .jpg hay .jp trong Storage của bạn
    const storageRef = ref(storage, 'data/photo.jpg'); 
    const url = await getDownloadURL(storageRef);
    document.querySelector('#img').src = url;

    const metadata = await getMetadata(storageRef);
    document.getElementById('date-time').textContent = formatDateTime(new Date(metadata.timeCreated));
  } catch (error) {
    document.getElementById('date-time').textContent = `Lỗi: ${error.message}`;
  }
};

// Khởi chạy khi trang web tải xong
document.addEventListener('DOMContentLoaded', async () => {
  const user = await authenticate();
  await loadImageData(user);

  document.querySelector('#refreshBtn').addEventListener('click', async () => {
    const user = await authenticate();
    await loadImageData(user);
  });
});