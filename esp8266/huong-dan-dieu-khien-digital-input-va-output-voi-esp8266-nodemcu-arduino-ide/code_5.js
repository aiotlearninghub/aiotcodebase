// Hướng dẫn chi tiết tại AIOT Learning Hub

// Thiết lập số chân pin
const int buttonPin = 4;     // Số chân GPIO nối với nút nhấn (D2)
const int ledPin =  5;       // Số chân GPIO nối với LED (D1)

// Biến lưu trữ trạng thái của nút nhấn
int buttonState = 0;

void setup() {
  // Khởi tạo chân nút nhấn là đầu vào (INPUT)
  pinMode(buttonPin, INPUT);
  // Khởi tạo chân LED là đầu ra (OUTPUT)
  pinMode(ledPin, OUTPUT);
}

void loop() {
  // Đọc giá trị trạng thái của nút nhấn
  buttonState = digitalRead(buttonPin);
  
  // Kiểm tra xem nút nhấn có được nhấn hay không.
  // Nếu nhấn, biến buttonState sẽ là HIGH
  if (buttonState == HIGH) {
    // Bật đèn LED
    digitalWrite(ledPin, HIGH);
  } else {
    // Tắt đèn LED
    digitalWrite(ledPin, LOW);
  }
}