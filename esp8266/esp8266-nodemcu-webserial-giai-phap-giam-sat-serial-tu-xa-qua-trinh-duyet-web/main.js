/*
  Hướng dẫn bởi Admin AIOT - AIOT Learning Hub
  Dự án: ESP8266 WebSerial Remote Monitor
*/

#include <Arduino.h>
#include <ESP8266WiFi.h>
#include <ESPAsyncTCP.h>
#include <ESPAsyncWebServer.h>
#include <WebSerial.h>

#define LED 2 // Chân LED tích hợp trên NodeMCU (GPIO2)

AsyncWebServer server(80);

const char* ssid = "REPLACE_WITH_YOUR_SSID";          // Thay bằng SSID WiFi của bạn
const char* password = "REPLACE_WITH_YOUR_PASSWORD";  // Thay bằng Mật khẩu WiFi của bạn

// Hàm xử lý khi nhận được tin nhắn từ Web Serial
void recvMsg(uint8_t *data, size_t len){
  WebSerial.println("Received Data...");
  String d = "";
  for(int i=0; i < len; i++){
    d += char(data[i]);
  }
  WebSerial.println(d);
  
  if (d == "ON"){
    digitalWrite(LED, LOW); // Bật LED (Logic ngược trên ESP8266)
  }
  if (d=="OFF"){
    digitalWrite(LED, HIGH); // Tắt LED
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  digitalWrite(LED, HIGH); // Mặc định tắt LED
  
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  
  if (WiFi.waitForConnectResult() != WL_CONNECTED) {
    Serial.printf("Kết nối WiFi thất bại!\n");
    return;
  }
  
  Serial.println("Địa chỉ IP của thiết bị: ");
  Serial.println(WiFi.localIP());
  
  // Khởi tạo WebSerial gắn với server
  WebSerial.begin(&server);
  // Đăng ký hàm callback để xử lý dữ liệu nhận được từ web
  WebSerial.msgCallback(recvMsg);
  
  server.begin();
}

void loop() {
  // Gửi thông báo Hello mỗi 2 giây lên trình duyệt
  WebSerial.println("Hello!");
  delay(2000);
}