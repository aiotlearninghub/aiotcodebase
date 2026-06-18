/*********
  Hướng dẫn chi tiết tại AIOT Learning Hub
  Đoạn code này điều khiển đèn flash của ESP32-CAM (GPIO 4) nhấp nháy.
*********/

// ledPin tương ứng với GPIO 4 của ESP32-CAM (đèn Flash)
const int ledPin = 4;

void setup() {
  // Khởi tạo chân ledPin là đầu ra (OUTPUT)
  pinMode(ledPin, OUTPUT);
}

void loop() {
  digitalWrite(ledPin, HIGH); // Bật đèn Flash
  delay(2000);               // Chờ 2 giây
  digitalWrite(ledPin, LOW);  // Tắt đèn Flash
  delay(2000);               // Chờ 2 giây
}