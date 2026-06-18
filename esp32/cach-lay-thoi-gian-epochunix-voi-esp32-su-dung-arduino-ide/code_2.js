/*
  Hướng dẫn từ AIOT Learning Hub
  Lấy thời gian Epoch/Unix trên ESP32
*/

#include <WiFi.h>
#include "time.h"

// Thay thế thông tin mạng Wi-Fi của bạn vào đây
const char* ssid = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

// Máy chủ NTP để yêu cầu thời gian epoch
const char* ntpServer = "pool.ntp.org";

// Biến lưu trữ thời gian epoch hiện tại
unsigned long epochTime; 

// Hàm lấy thời gian epoch hiện tại
unsigned long getTime() {
  time_t now;
  struct tm timeinfo;
  if (!getLocalTime(&timeinfo)) {
    //Serial.println("Failed to obtain time");
    return(0);
  }
  time(&now);
  return now;
}

// Khởi tạo kết nối WiFi
void initWiFi() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi ..");
  while (WiFi.status() != WL_CONNECTED) {
    Serial.print('.');
    delay(1000);
  }
  Serial.println("");
  Serial.println("Connected!");
  Serial.println(WiFi.localIP());
}

void setup() {
  Serial.begin(115200);
  initWiFi();
  
  // Cấu hình thời gian: GMT offset = 0, Daylight saving = 0
  configTime(0, 0, ntpServer);
}

void loop() {
  epochTime = getTime();
  Serial.print("Epoch Time: ");
  Serial.println(epochTime);
  delay(1000);
}