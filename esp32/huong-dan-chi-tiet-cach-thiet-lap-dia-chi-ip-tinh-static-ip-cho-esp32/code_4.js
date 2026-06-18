/*********
  AIOT Learning Hub
  Chi tiết dự án tại AIOT Learning Hub
*********/

#include <WiFi.h>

const char* ssid     = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

WiFiServer server(80);

void setup() {
  Serial.begin(115200);
  
  Serial.print("Connecting to ");
  Serial.println(ssid);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  
  Serial.println("");
  Serial.println("WiFi connected.");
  Serial.println("IP address: ");
  Serial.println(WiFi.localIP());
  server.begin();

  // In địa chỉ MAC của ESP32 ra Serial Monitor
  Serial.println("MAC address: ");
  Serial.println(WiFi.macAddress());
}

void loop() {
  // Không cần code trong vòng lặp cho bài test này
}