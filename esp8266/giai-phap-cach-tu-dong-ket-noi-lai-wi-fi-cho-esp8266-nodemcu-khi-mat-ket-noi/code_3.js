/*
  Hướng dẫn từ AIOT Learning Hub
*/

#include <ESP8266WiFi.h>

// Thay thế bằng thông tin Wi-Fi của bạn
const char* ssid = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

unsigned long previousMillis = 0;
unsigned long interval = 30000;

void initWiFi() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi ..");
  while (WiFi.status() != WL_CONNECTED) {
    Serial.print('.');
    delay(1000);
  }
  Serial.println(WiFi.localIP());
}

void setup() {
  Serial.begin(115200);
  initWiFi();
  Serial.print("RRSI: ");
  Serial.println(WiFi.RSSI());
}

void loop() {
  unsigned long currentMillis = millis();
  // Nếu Wi-Fi bị ngắt, thử kết nối lại sau mỗi khoảng thời gian 'interval'
  if ((WiFi.status() != WL_CONNECTED) && (currentMillis - previousMillis >=interval)) {
    Serial.print(millis());
    Serial.println("Đang thử kết nối lại WiFi...");
    WiFi.disconnect();
    WiFi.begin(ssid, password);
    Serial.println(WiFi.localIP());
    
    // Một lựa chọn khác là khởi động lại board:
    // ESP.restart();
    
    Serial.println(WiFi.RSSI());
    previousMillis = currentMillis;
  }
}