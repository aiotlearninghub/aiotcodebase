#include <SoftwareSerial.h>

static const int RXPin = 6, TXPin = 5;
static const uint32_t GPSBaud = 9600;

// Thiết lập kết nối Serial với module GPS
SoftwareSerial gpsSerial(RXPin, TXPin);

void setup(){
  Serial.begin(9600);
  gpsSerial.begin(GPSBaud);
}

void loop(){
  while (gpsSerial.available() > 0){
    // Đọc từng byte dữ liệu từ GPS và in ra Serial Monitor
    byte gpsData = gpsSerial.read();
    Serial.write(gpsData);
  }
}