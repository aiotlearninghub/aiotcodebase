// Biến trở được kết nối với GPIO 34 (Analog ADC1_CH6) 
const int potPin = 34;

// biến để lưu trữ giá trị đọc được từ biến trở
int potValue = 0;

void setup() {
  Serial.begin(115200);
  delay(1000);
}

void loop() {
  // Đọc giá trị analog từ chân potPin
  potValue = analogRead(potPin);
  
  // In giá trị ra Serial Monitor
  Serial.println(potValue);
  
  delay(500);
}