const int buttonPin = 2;     // Chân kết nối với nút nhấn
const int ledPin = 13;       // Chân LED tích hợp trên board

void setup() {
  pinMode(ledPin, OUTPUT);    // Thiết lập chân LED là đầu ra
  
  // Kích hoạt điện trở kéo lên tích hợp sẵn bên trong Arduino
  pinMode(buttonPin, INPUT_PULLUP); 
}

void loop() {
  int buttonState = digitalRead(buttonPin);

  // Lưu ý: Vì dùng PULL-UP nên logic bị ngược
  // Nhấn nút -> LOW | Nhả nút -> HIGH
  if (buttonState == LOW) {
    digitalWrite(ledPin, HIGH); // Bật LED khi nhấn nút
  } else {
    digitalWrite(ledPin, LOW);  // Tắt LED khi nhả nút
  }
}