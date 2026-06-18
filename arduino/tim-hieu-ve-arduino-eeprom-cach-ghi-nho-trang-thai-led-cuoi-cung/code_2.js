/*
 * Hướng dẫn từ AIOT Learning Hub
 */

#include <EEPROM.h>

const int buttonPin = 8;    // Chân nối nút nhấn
const int ledPin = 4;       // Chân nối LED

int ledState;                // Biến lưu trạng thái LED
int buttonState;             // Giá trị đọc hiện tại từ chân input
int lastButtonState = LOW;   // Giá trị đọc lần trước của nút nhấn

long lastDebounceTime = 0;  // Thời điểm cuối cùng chân output bị thay đổi
long debounceDelay = 50;    // Thời gian chống dội (debounce)

void setup() {
  // Thiết lập chế độ input/output
  pinMode(buttonPin, INPUT);
  pinMode(ledPin, OUTPUT);

  // Đặt trạng thái LED ban đầu
  digitalWrite(ledPin, ledState);

  // Khởi tạo Serial monitor để theo dõi
  Serial.begin (9600);

  // Kiểm tra và khôi phục trạng thái LED từ EEPROM khi khởi động
  checkLedState(); 
}

void loop() {
  // Đọc trạng thái nút nhấn vào biến cục bộ
  int reading = digitalRead(buttonPin);

  if(reading != lastButtonState) {
    // Reset bộ đếm thời gian chống dội
    lastDebounceTime = millis();
  }

  if((millis() - lastDebounceTime) > debounceDelay) {
    // Nếu trạng thái nút nhấn thay đổi:
    if(reading != buttonState) {
      buttonState = reading;

      // Chỉ đảo trạng thái LED nếu nút được nhấn (HIGH)
      if(buttonState == HIGH) {
        ledState = !ledState;
      }
    }
  }

  // Cập nhật trạng thái cho LED
  digitalWrite(ledPin, ledState);
  
  // Lưu trạng thái hiện tại của LED vào địa chỉ 0 trong EEPROM
  EEPROM.update(0, ledState);
  
  // Lưu lại giá trị đọc để so sánh cho lần lặp sau
  lastButtonState = reading;
}

// Hàm in và cập nhật trạng thái LED khi Arduino khởi động lại
void checkLedState() {
   Serial.println("Trạng thái LED sau khi khởi động: ");
   ledState = EEPROM.read(0); // Đọc giá trị từ địa chỉ 0
   if(ledState == 1) {
    Serial.println ("BẬT (ON)");
    digitalWrite(ledPin, HIGH);
   } 
   if(ledState == 0) {
    Serial.println ("TẮT (OFF)");
    digitalWrite(ledPin, LOW);
   }
}