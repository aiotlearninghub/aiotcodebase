#include <Arduino.h>

// Định nghĩa chân GPIO cho LED và Cảm biến PIR
const uint8_t led = 26;
const uint8_t motionSensor = 27;

// Biến cho Bộ định thời (Timer)
unsigned long now;
volatile unsigned long lastTrigger = 0;
volatile bool startTimer = false;

bool printMotion = false;

// Thời gian đèn sáng: 20 giây (đổi ra mili giây)
const unsigned long timeSeconds = 20 * 1000UL; 

// Hàm ngắt ISR khi phát hiện chuyển động
void ARDUINO_ISR_ATTR motionISR() {
  lastTrigger = millis();
  startTimer = true;
}

void setup() {
  Serial.begin(115200);
  
  // Thiết lập chân cảm biến là INPUT và cấu hình ngắt RISING
  pinMode(motionSensor, INPUT_PULLUP);
  attachInterrupt(motionSensor, motionISR, RISING);

  // Thiết lập LED ban đầu tắt
  pinMode(led, OUTPUT);
  digitalWrite(led, LOW);
}

void loop() {
  now = millis();

  // Bật LED ngay lập tức khi có tín hiệu ngắt mới
  if (startTimer && !printMotion) {
    digitalWrite(led, HIGH);
    Serial.println("MOTION DETECTED!!!");
    printMotion = true;
  }

  // Tắt LED sau khi hết thời gian timeout
  if (startTimer && (now - lastTrigger > timeSeconds)) {
    Serial.println("Motion stopped...");
    digitalWrite(led, LOW);
    startTimer = false;
    printMotion = false;
  }
}