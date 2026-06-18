/*********
  Hướng dẫn từ AIOT Learning Hub
*********/

const int analogInPin = A0;  // Chân Analog ADC0 của ESP8266 là A0

int sensorValue = 0;  // Biến lưu giá trị đọc được từ biến trở

void setup() {
  // Khởi tạo giao tiếp Serial ở tốc độ 115200
  Serial.begin(115200);
}

void loop() {
  // Đọc giá trị analog từ chân A0
  sensorValue = analogRead(analogInPin);
 
  // In kết quả ra Serial Monitor
  Serial.print("sensor = ");
  Serial.print(sensorValue);
  
  delay(1000);
}