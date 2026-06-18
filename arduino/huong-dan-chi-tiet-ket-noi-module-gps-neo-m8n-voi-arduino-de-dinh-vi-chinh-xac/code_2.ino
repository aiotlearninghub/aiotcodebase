#include <TinyGPS++.h>
#include <SoftwareSerial.h>

static const int RXPin = 6, TXPin = 5;
static const uint32_t GPSBaud = 9600;

// Khởi tạo đối tượng TinyGPS++
TinyGPSPlus gps;

// Thiết lập kết nối Serial ảo
SoftwareSerial gpsSerial(RXPin, TXPin);

void setup() {
  Serial.begin(9600);
  gpsSerial.begin(GPSBaud);
  Serial.println("He thong bat dau tai toc do 9600 baud");
}

void loop() {
  unsigned long start = millis();

  while (millis() - start < 2000) {
    while (gpsSerial.available() > 0) {
      gps.encode(gpsSerial.read());
    }
    if (gps.location.isUpdated()) {
      Serial.print("Vi do (LAT): ");
      Serial.println(gps.location.lat(), 6);
      Serial.print("Kinh do (LONG): "); 
      Serial.println(gps.location.lng(), 6);
      Serial.print("Toc do (km/h) = "); 
      Serial.println(gps.speed.kmph()); 
      Serial.print("Do cao (m)= "); 
      Serial.println(gps.altitude.meters());
      Serial.print("HDOP = "); 
      Serial.println(gps.hdop.value() / 100.0); 
      Serial.print("So ve tinh = "); 
      Serial.println(gps.satellites.value()); 
      Serial.print("Thoi gian UTC: ");
      Serial.println(String(gps.date.year()) + "/" + String(gps.date.month()) + "/" + String(gps.date.day()) + "," + String(gps.time.hour()) + ":" + String(gps.time.minute()) + ":" + String(gps.time.second()));
      Serial.println("");
    }
  }
}