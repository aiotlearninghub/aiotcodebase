/*
  Hướng dẫn từ AIOT Learning Hub
  Chi tiết dự án tại: AIOT Learning Hub
*/
#include <WiFi.h>

// Thay thế bằng thông tin mạng Wi-Fi của bạn
const char* ssid = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

// Đặt tên hostname tùy chỉnh cho thiết bị của bạn tại đây
const char* hostname = "esp32-node-temperature";

void initWiFi() {
  WiFi.mode(WIFI_STA);
  
  // Cấu hình IP là NONE để đảm bảo setHostname hoạt động chính xác
  WiFi.config(INADDR_NONE, INADDR_NONE, INADDR_NONE, INADDR_NONE);
  
  // Thiết lập hostname tùy chỉnh
  WiFi.setHostname(hostname);

  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi...");
  while (WiFi.status() != WL_CONNECTED) {
    Serial.print('.');
    delay(1000);
  }
  
  Serial.print("\nESP32 IP Address: ");
  Serial.println(WiFi.localIP());
  Serial.print("ESP32 HostName: ");
  Serial.println(WiFi.getHostname());
  Serial.print("RRSI: ");
  Serial.println(WiFi.RSSI());
}

void setup() {
  Serial.begin(115200);
  initWiFi();
}

void loop() {
  // Thêm mã điều khiển chính của bạn ở đây
}