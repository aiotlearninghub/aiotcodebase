/*********
  Author: Admin AIOT Learning Hub
  Project: Latching Power Circuit for Extreme Power Saving
*********/

// Định nghĩa chân chốt nguồn cho ESP32 / ESP8266 / Arduino (GPIO 5)
const int powerLatch = 5;
const int led = 4;

void setup() {
  // Cấu hình pin là OUTPUT
  pinMode(powerLatch, OUTPUT); 
  pinMode(led, OUTPUT);
  
  // Giữ cho mạch tiếp tục cấp điện (LATCH HIGH)
  digitalWrite(powerLatch, HIGH);
  
  // Bật LED thông báo hệ thống đang chạy
  digitalWrite(led, HIGH);

  // --- THÊM TÁC VỤ CỦA BẠN TẠI ĐÂY (Ví dụ: Gửi HTTP Request, MQTT, đọc cảm biến) ---
  
  // Chờ trong 10 giây để hoàn thành công việc
  delay(10000);
  
  // Ngắt nguồn mạch chốt (LATCH LOW) -> Vi điều khiển sẽ tắt hoàn toàn
  digitalWrite(powerLatch, LOW);
}

void loop() {
  // Không cần viết gì trong loop vì vi điều khiển sẽ tắt sau setup()
}