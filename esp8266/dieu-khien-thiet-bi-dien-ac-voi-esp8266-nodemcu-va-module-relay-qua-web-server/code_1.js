/*********
  AIOT Learning Hub - Hướng dẫn điều khiển Relay với ESP8266
*********/

const int relay = 5;

void setup() {
  Serial.begin(115200);
  pinMode(relay, OUTPUT);
}

void loop() {
  // Cấu hình Thường Mở (NO), gửi tín hiệu LOW để cho phép dòng điện chạy qua
  digitalWrite(relay, LOW);
  Serial.println("Đang bật đèn...");
  delay(5000); 
  
  // Gửi tín hiệu HIGH để ngắt dòng điện
  digitalWrite(relay, HIGH);
  Serial.println("Đang tắt đèn...");
  delay(5000);
}