#include <ESP8266WiFi.h>

void setup(){
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.disconnect();
  delay(100);

  Serial.print("Địa chỉ MAC của bo mạch này là: ");
  Serial.println(WiFi.macAddress());
}

void loop(){
}