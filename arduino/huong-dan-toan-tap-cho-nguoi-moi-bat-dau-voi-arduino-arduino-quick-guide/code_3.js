const int potPin = A0; // Chân Analog nối với biến trở
const int ledPin = 9;  // Chân Digital có hỗ trợ PWM (có dấu ~)

int potValue = 0;      // Biến lưu giá trị đọc từ biến trở

void setup() {
  pinMode(ledPin, OUTPUT);
}

void loop() {
  potValue = analogRead(potPin);          // Đọc giá trị từ 0 đến 1023
  int brightness = map(potValue, 0, 1023, 0, 255); // Chuyển đổi sang thang đo PWM (0-255)
  analogWrite(ledPin, brightness);       // Xuất giá trị ra đèn LED
}