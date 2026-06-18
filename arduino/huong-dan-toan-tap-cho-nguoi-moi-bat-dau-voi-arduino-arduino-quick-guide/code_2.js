const int buttonPin = 2;     // Chân nối với nút nhấn
const int ledPin =  13;      // Chân nối với LED

int buttonState = 0;         // Biến lưu trạng thái nút nhấn

void setup() {
  pinMode(ledPin, OUTPUT);
  pinMode(buttonPin, INPUT);
}

void loop() {
  buttonState = digitalRead(buttonPin); // Đọc giá trị từ nút nhấn

  if (buttonState == HIGH) {
    digitalWrite(ledPin, HIGH); // Bật LED nếu nút được nhấn
  } else {
    digitalWrite(ledPin, LOW);  // Tắt LED nếu không nhấn
  }
}