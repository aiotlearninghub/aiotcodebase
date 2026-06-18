/*********
  AIOT Learning Hub
*********/

// Chân kết nối LED
const int ledPin = 26;      

int ledState = LOW;             
unsigned long previousMillis = 0;        // Lưu thời điểm cuối cùng cập nhật LED
const long interval = 1000;           // Khoảng thời gian chớp tắt (1 giây)

void setup() {
  pinMode(ledPin, OUTPUT);
}

void loop() {
  unsigned long currentMillis = millis();

  if (currentMillis - previousMillis >= interval) {
    previousMillis = currentMillis;

    if (ledState == LOW) {
      ledState = HIGH;
    } else {
      ledState = LOW;
    }

    digitalWrite(ledPin, ledState);
  }
}