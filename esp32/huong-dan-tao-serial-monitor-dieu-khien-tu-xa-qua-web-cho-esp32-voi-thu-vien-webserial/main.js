/*
  Hướng dẫn được cung cấp bởi AIOT Learning Hub
  Dựa trên thư viện WebSerial của ayushsharma82
*/

#include <Arduino.h>
#include <WiFi.h>
#include <AsyncTCP.h>
#include <ESPAsyncWebServer.h>
#include <WebSerial.h>

#define LED 2

AsyncWebServer server(80);

const char* ssid = "TEN_WIFI_CUA_BAN";          // Thay bằng SSID Wifi của bạn
const char* password = "MAT_KHAU_WIFI_CUA_BAN";  // Thay bằng mật khẩu Wifi của bạn

// Hàm xử lý khi nhận được tin nhắn từ Web Serial
void recvMsg(uint8_t *data, size_t len){
  WebSerial.println("Received Data...");
  String d = "";
  for(int i=0; i < len; i++){
    d += char(data[i]);
  }
  WebSerial.println(d);
  if (d == "ON"){
    digitalWrite(LED, HIGH);
  }
  if (d=="OFF"){
    digitalWrite(LED, LOW);
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  if (WiFi.waitForConnectResult() != WL_CONNECTED) {
    Serial.printf("WiFi Failed!\n");
    return;
  }
  Serial.print("IP Address: ");
  Serial.println(WiFi.localIP());
  
  // WebSerial có thể truy cập tại địa chỉ "<Địa chỉ IP>/webserial" trên trình duyệt
  WebSerial.begin(&server);
  WebSerial.msgCallback(recvMsg);
  server.begin();
}

void loop() {
  WebSerial.println("Hello!");
  delay(2000);
}