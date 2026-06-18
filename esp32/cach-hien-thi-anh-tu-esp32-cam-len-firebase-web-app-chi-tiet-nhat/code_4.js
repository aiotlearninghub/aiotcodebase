const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  databaseURL: "https://your-project.firebaseio.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
};

// Khởi tạo Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();

// Lắng nghe sự thay đổi của đường dẫn ảnh trong Database
const imageRef = database.ref('esp32cam/last_image_url');
imageRef.on('value', (snapshot) => {
    const data = snapshot.val();
    if (data) {
        document.getElementById('cam-image').src = data;
        document.getElementById('timestamp').innerText = new Date().toLocaleString();
    }
});