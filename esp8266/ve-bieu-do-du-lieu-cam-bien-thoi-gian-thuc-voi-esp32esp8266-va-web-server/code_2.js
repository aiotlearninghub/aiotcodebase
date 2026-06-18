/*********
  AIOT Learning Hub - Tutorial: Plot Sensor Readings in Real Time Charts
*********/
#ifdef ESP32
  #include <WiFi.h>
  #include <ESPAsyncWebServer.h>
  #include <LittleFS.h>
#else
  #include <Arduino.h>
  #include <ESP8266WiFi.h>
  #include <Hash.h>
  #include <ESPAsyncTCP.h>
  #include <ESPAsyncWebServer.h>
  #include <LittleFS.h>
  #include <FS.h>
#endif
#include <Wire.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_BME280.h>

Adafruit_BME280 bme; // I2C

// Thay thế bằng thông tin WiFi của bạn
const char* ssid = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

// Tạo đối tượng AsyncWebServer trên cổng 80
AsyncWebServer server(80);

String readBME280Temperature() {
  float t = bme.readTemperature();
  if (isnan(t)) {    
    Serial.println("Lỗi đọc cảm biến BME280!");
    return "";
  }
  else {
    Serial.println(t);
    return String(t);
  }
}

String readBME280Humidity() {
  float h = bme.readHumidity();
  if (isnan(h)) {
    Serial.println("Lỗi đọc cảm biến BME280!");
    return "";
  }
  else {
    Serial.println(h);
    return String(h);
  }
}

String readBME280Pressure() {
  float p = bme.readPressure() / 100.0F;
  if (isnan(p)) {
    Serial.println("Lỗi đọc cảm biến BME280!");
    return "";
  }
  else {
    Serial.println(p);
    return String(p);
  }
}

void setup(){
  Serial.begin(115200);
  
  bool status; 
  status = bme.begin(0x76);  
  if (!status) {
    Serial.println("Không tìm thấy cảm biến BME280, hãy kiểm tra dây nối!");
    while (1);
  }

  // Khởi tạo LittleFS
  if(!LittleFS.begin()){
    Serial.println("Đã xảy ra lỗi khi mount LittleFS");
        return;
  }

  // Kết nối WiFi
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.println("Đang kết nối tới WiFi...");
  }

  // In địa chỉ IP của ESP
  Serial.println(WiFi.localIP());

  // Route cho trang chủ - Gửi file index.html từ LittleFS
  server.on("/", HTTP_GET, [](AsyncWebServerRequest *request){
    request->send(LittleFS, "/index.html");
  });

  // Route lấy dữ liệu nhiệt độ
  server.on("/temperature", HTTP_GET, [](AsyncWebServerRequest *request){
    request->send(200, "text/plain", readBME280Temperature().c_str());
  });

  // Route lấy dữ liệu độ ẩm
  server.on("/humidity", HTTP_GET, [](AsyncWebServerRequest *request){
    request->send(200, "text/plain", readBME280Humidity().c_str());
  });

  // Route lấy dữ liệu áp suất
  server.on("/pressure", HTTP_GET, [](AsyncWebServerRequest *request){
    request->send(200, "text/plain", readBME280Pressure().c_str());
  });

  // Bắt đầu server
  server.begin();
}
 
void loop(){
  // Server bất đồng bộ không cần viết gì trong loop()
}