/*
  Hướng dẫn bởi AIOT Learning Hub
  Chi tiết dự án tại: AIOT Learning Hub
  
  Cho phép thiết lập Hostname tùy chỉnh cho ESP8266 NodeMCU
*/

#include <ESP8266WiFi.h>

// Thay thế thông tin mạng Wi-Fi của bạn (CHẾ ĐỘ STATION)
const char* ssid = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

// Định nghĩa tên Hostname mới mà bạn muốn đặt
String newHostname = "ESP8266Node";

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);

  // Lấy và in ra Hostname hiện tại (mặc định)
  Serial.printf("Default hostname: %s\n", WiFi.hostname().c_str());

  // Thiết lập Hostname mới
  WiFi.hostname(newHostname.c_str());

  // Kiểm tra lại Hostname sau khi thiết lập
  Serial.printf("New hostname: %s\n", WiFi.hostname().c_str());
  
  // Bắt đầu kết nối Wi-Fi
  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi ..");
  while (WiFi.status() != WL_CONNECTED) {
    Serial.print('.');
    delay(1000);
  }
  
  // In địa chỉ IP mà thiết bị nhận được từ Router
  Serial.println(WiFi.localIP());
  Serial.print("RRSI: ");
  Serial.println(WiFi.RSSI());
}

void loop() {
  // Code chính của bạn chạy lặp lại ở đây
}