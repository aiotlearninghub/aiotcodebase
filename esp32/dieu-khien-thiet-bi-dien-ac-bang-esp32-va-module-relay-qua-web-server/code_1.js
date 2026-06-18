/*********
  Hướng dẫn từ AIOT Learning Hub
*********/

const int relay = 26;

void setup() {
  Serial.begin(115200);
  pinMode(relay, OUTPUT);
}

void loop() {
  // Cấu hình Normally Open (NO), gửi tín hiệu LOW để cho dòng điện chạy qua
  digitalWrite(relay, LOW);
  Serial.println("Thiết bị đang BẬT");
  delay(5000); 
  
  // Gửi tín hiệu HIGH để ngắt dòng điện
  digitalWrite(relay, HIGH);
  Serial.println("Thiết bị đang TẮT");
  delay(5000);
}