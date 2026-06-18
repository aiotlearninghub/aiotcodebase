/*
  Hướng dẫn từ AIOT Learning Hub
*/

#include <ESP8266WiFi.h>

// Thay thế bằng thông tin Wi-Fi của bạn
const char* ssid = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

WiFiEventHandler wifiConnectHandler;
WiFiEventHandler wifiDisconnectHandler;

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

// Hàm xử lý khi kết nối thành công
void onWifiConnect(const WiFiEventStationModeGotIP& event) {
  Serial.println("Đã kết nối Wi-Fi thành công.");
  Serial.print("Địa chỉ IP: ");
  Serial.println(WiFi.localIP());
}

// Hàm xử lý khi bị mất kết nối
void onWifiDisconnect(const WiFiEventStationModeDisconnected& event) {
  Serial.println("Mất kết nối Wi-Fi, đang thử kết nối lại...");
  WiFi.disconnect();
  WiFi.begin(ssid, password);
}

void setup() {
  Serial.begin(115200);

  // Đăng ký các trình xử lý sự kiện
  wifiConnectHandler = WiFi.onStationModeGotIP(onWifiConnect);
  wifiDisconnectHandler = WiFi.onStationModeDisconnected(onWifiDisconnect);
   
  initWiFi();
  Serial.print("RRSI: ");
  Serial.println(WiFi.RSSI());
}

void loop() {
  // Vòng lặp trống, không cần check Wi-Fi liên tục
  delay(1000);
}