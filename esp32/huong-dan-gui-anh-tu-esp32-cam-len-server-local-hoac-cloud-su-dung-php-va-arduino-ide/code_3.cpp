#include <WiFiClientSecure.h>
// ... (các định nghĩa pin giữ nguyên)
const int serverPort = 443;
WiFiClientSecure client;

String sendPhoto() {
  // ... (phần capture ảnh giống trên)
  client.setInsecure(); // Bỏ qua kiểm tra chứng chỉ SSL để đơn giản hóa
  if (client.connect(serverName.c_str(), serverPort)) {
    // ... (quy trình gửi dữ liệu HTTP POST tương tự như code ở mục 4.1)
  }
  // ...
}