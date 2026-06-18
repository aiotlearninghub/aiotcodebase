/*********
  Hướng dẫn từ AIOT Learning Hub
*********/

// Import required libraries
#include "WiFi.h"
#include "ESPAsyncWebServer.h"
#include "SPIFFS.h"

// Thay thế bằng thông tin WiFi của bạn
const char* ssid = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

// Thiết lập chân LED
const int ledPin = 2;
// Biến lưu trạng thái LED
String ledState;

// Tạo đối tượng AsyncWebServer chạy trên cổng 80
AsyncWebServer server(80);

// Hàm xử lý thay thế placeholder %STATE% trong file HTML
String processor(const String& var){
  Serial.println(var);
  if(var == "STATE"){
    if(digitalRead(ledPin)){
      ledState = "ON";
    }
    else{
      ledState = "OFF";
    }
    Serial.print(ledState);
    return ledState;
  }
  return String();
}
 
void setup(){
  // Serial port để debug
  Serial.begin(115200);
  pinMode(ledPin, OUTPUT);

  // Khởi tạo hệ thống tệp SPIFFS
  if(!SPIFFS.begin(true)){
    Serial.println("An Error has occurred while mounting SPIFFS");
    return;
  }

  // Kết nối Wi-Fi
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.println("Connecting to WiFi..");
  }

  // In địa chỉ IP của ESP32 ra Serial Monitor
  Serial.println(WiFi.localIP());

  // Route cho trang chủ /
  server.on("/", HTTP_GET, [](AsyncWebServerRequest *request){
    request->send(SPIFFS, "/index.html", String(), false, processor);
  });
  
  // Route để load file style.css
  server.on("/style.css", HTTP_GET, [](AsyncWebServerRequest *request){
    request->send(SPIFFS, "/style.css", "text/css");
  });

  // Route bật GPIO HIGH
  server.on("/on", HTTP_GET, [](AsyncWebServerRequest *request){
    digitalWrite(ledPin, HIGH);    
    request->send(SPIFFS, "/index.html", String(), false, processor);
  });
  
  // Route tắt GPIO LOW
  server.on("/off", HTTP_GET, [](AsyncWebServerRequest *request){
    digitalWrite(ledPin, LOW);    
    request->send(SPIFFS, "/index.html", String(), false, processor);
  });

  // Bắt đầu server
  server.begin();
}
 
void loop(){
  // Vì là Async Server nên không cần viết code trong loop()
}