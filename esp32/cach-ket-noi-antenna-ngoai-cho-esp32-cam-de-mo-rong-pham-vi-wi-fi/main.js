#include "WiFi.h"

const char* ssid     = "REPLACE_WITH_YOUR_SSID"; // Thay bằng SSID wifi của bạn
const char* password = "REPLACE_WITH_YOUR_PASSWORD"; // Thay bằng mật khẩu wifi của bạn

void setup(){
  Serial.begin(115200);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("");
  Serial.println("WiFi connected.");
  delay(100);
}

void loop(){
  Serial.print("RSSI: ");
  Serial.println(WiFi.RSSI());
  delay(2000);
}