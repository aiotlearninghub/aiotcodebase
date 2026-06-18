#include <Arduino.h>

// ledPin kết nối với ESP32 GPIO 23
const int ledPin = 23;

void setup() {
    // Cấu hình chân ledPin là đầu ra (OUTPUT)
    pinMode(ledPin, OUTPUT);
}

void loop() {
    digitalWrite(ledPin, HIGH);   // Bật LED
    delay(1000);                  // Chờ 1 giây
    digitalWrite(ledPin, LOW);    // Tắt LED
    delay(1000);                  // Chờ 1 giây
}