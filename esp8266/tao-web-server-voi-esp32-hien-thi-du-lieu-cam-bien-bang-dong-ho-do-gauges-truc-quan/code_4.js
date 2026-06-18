/*********
  Hướng dẫn chi tiết tại AIOT Learning Hub
*********/
#include <Arduino.h>
#include <WiFi.h>
#include <AsyncTCP.h>
#include <ESPAsyncWebServer.h>
#include "LittleFS.h"
#include <Arduino_JSON.h>
#include <Adafruit_BME280.h>
#include <Adafruit_Sensor.h>

// Thay thế thông tin WiFi của bạn
const char* ssid = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

// Tạo đối tượng AsyncWebServer trên cổng 80
AsyncWebServer server(80);

// Tạo một Event Source trên đường dẫn /events
AsyncEventSource events("/events");

// Biến Json để lưu giá trị cảm biến
JSONVar readings;

// Biến Timer
unsigned long lastTime = 0;
unsigned long timerDelay = 10000;

// Tạo đối tượng cảm biến
Adafruit_BME280 bme; // Kết nối I2C (GPIO 21 = SDA, GPIO 22 = SCL)

// Khởi tạo BME280
void initBME(){
  if (!bme.begin(0x76)) {
    Serial.println("Could not find a valid BME280 sensor, check wiring!");
    while (1);
  }
}

// Lấy dữ liệu cảm biến và trả về chuỗi JSON
String getSensorReadings(){
  readings["temperature"] = String(bme.readTemperature());
  readings["humidity"] =  String(bme.readHumidity());
  String jsonString = JSON.stringify(readings);
  return jsonString;
}

// Khởi tạo LittleFS
void initLittleFS() {
  if (!LittleFS.begin()) {
    Serial.println("An error has occurred while mounting LittleFS");
  }
  Serial.println("LittleFS mounted successfully");
}

// Khởi tạo WiFi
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

void setup() {
  // Serial để debug
  Serial.begin(115200);
  initBME();
  initWiFi();
  initLittleFS();

  // URL gốc của Web Server
  server.on("/", HTTP_GET, [](AsyncWebServerRequest *request){
    request->send(LittleFS, "/index.html", "text/html");
  });

  server.serveStatic("/", LittleFS, "/");

  // Yêu cầu lấy dữ liệu cảm biến mới nhất (cho lần tải trang đầu tiên)
  server.on("/readings", HTTP_GET, [](AsyncWebServerRequest *request){
    String json = getSensorReadings();
    request->send(200, "application/json", json);
    json = String();
  });

  events.onConnect([](AsyncEventSourceClient *client){
    if(client->lastId()){
      Serial.printf("Client reconnected! Last message ID that it got is: %u\n", client->lastId());
    }
    client->send("hello!", NULL, millis(), 10000);
  });
  server.addHandler(&events);

  // Bắt đầu server
  server.begin();
}

void loop() {
  if ((millis() - lastTime) > timerDelay) {
    // Gửi sự kiện đến client mỗi 10 giây để cập nhật dữ liệu
    events.send("ping",NULL,millis());
    events.send(getSensorReadings().c_str(),"new_readings" ,millis());
    lastTime = millis();
  }
}