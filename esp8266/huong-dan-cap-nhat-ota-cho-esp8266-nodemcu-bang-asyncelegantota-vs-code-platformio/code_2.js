/*
  Hướng dẫn từ AIOT Learning Hub
  Ví dụ cơ bản về AsyncElegantOTA cho ESP8266
*/

#include <Arduino.h>
#include <ESP8266WiFi.h>
#include <ESPAsyncTCP.h>
#include <ESPAsyncWebServer.h>
#include <AsyncElegantOTA.h>

const char* ssid = "TÊN_WIFI_CỦA_BẠN";
const char* password = "MẬT_KHẨU_WIFI_CỦA_BẠN";

AsyncWebServer server(80);

void setup(void) {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  Serial.println("");

  // Chờ kết nối Wi-Fi
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("");
  Serial.print("Đã kết nối tới ");
  Serial.println(ssid);
  Serial.print("Địa chỉ IP: ");
  Serial.println(WiFi.localIP());

  // Trang chủ hiển thị lời chào
  server.on("/", HTTP_GET, [](AsyncWebServerRequest *request) {
    request->send(200, "text/plain", "Hi! I am ESP8266.");
  });

  AsyncElegantOTA.begin(&server);    // Khởi động ElegantOTA
  server.begin();
  Serial.println("HTTP server đã bắt đầu");
}

void loop(void) {
  // Không cần viết gì trong loop cho ví dụ này
}