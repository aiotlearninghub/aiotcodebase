/*********
  Hướng dẫn từ AIOT Learning Hub
*********/

// Định nghĩa chân chốt nguồn cho ESP32 (GPIO 5) / ESP8266 (GPIO 5) / Arduino (Digital 5)
const int powerLatch = 5;

void setup() {
  // Cấu hình chân là OUTPUT
  pinMode(powerLatch, OUTPUT); 
  
  // Giữ cho mạch luôn bật bằng cách xuất mức HIGH
  digitalWrite(powerLatch, HIGH);
  
  // Đợi trong 10 giây (Thay thế phần này bằng tác vụ thực tế của bạn)
  delay(10000);
  
  // Tắt mạch chốt nguồn để ngắt điện hoàn toàn
  digitalWrite(powerLatch, LOW);
}

void loop() {
  // Vòng lặp trống vì thiết bị sẽ tắt trước khi chạy đến đây
}