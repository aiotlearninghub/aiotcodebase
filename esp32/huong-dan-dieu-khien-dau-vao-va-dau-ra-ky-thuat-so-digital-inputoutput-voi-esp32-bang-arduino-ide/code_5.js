// Hướng dẫn chi tiết tại AIOT Learning Hub

// Định nghĩa số chân GPIO
const int buttonPin = 4;  // Chân kết nối với nút nhấn
const int ledPin = 5;     // Chân kết nối với LED

// Biến lưu trữ trạng thái của nút nhấn
int buttonState = 0;

void setup() {
  Serial.begin(115200);  
  
  // Thiết lập chân nút nhấn là INPUT
  pinMode(buttonPin, INPUT);
  
  // Thiết lập chân LED là OUTPUT
  pinMode(ledPin, OUTPUT);
}

void loop() {
  // Đọc giá trị từ nút nhấn
  buttonState = digitalRead(buttonPin);
  
  // In trạng thái ra Serial Monitor để theo dõi
  Serial.println(buttonState);
  
  // Kiểm tra nếu nút nhấn được nhấn (trạng thái HIGH)
  if (buttonState == HIGH) {
    // Bật đèn LED
    digitalWrite(ledPin, HIGH);
  } else {
    // Tắt đèn LED
    digitalWrite(ledPin, LOW);
  }
}