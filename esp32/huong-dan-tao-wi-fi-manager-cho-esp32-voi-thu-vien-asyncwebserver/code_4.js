/*********
  Hướng dẫn chi tiết tại AIOT Learning Hub
*********/
#include <Arduino.h>
#include <WiFi.h>
#include <ESPAsyncWebServer.h>
#include <AsyncTCP.h>
#include "LittleFS.h"

// Tạo đối tượng AsyncWebServer trên cổng 80
AsyncWebServer server(80);

// Các tham số tìm kiếm trong yêu cầu HTTP POST từ form
const char* PARAM_INPUT_1 = "ssid";
const char* PARAM_INPUT_2 = "pass";
const char* PARAM_INPUT_3 = "ip";
const char* PARAM_INPUT_4 = "gateway";

// Biến lưu giá trị từ HTML form
String ssid;
String pass;
String ip;
String gateway;

// Đường dẫn tệp tin để lưu giá trị vĩnh viễn trong LittleFS
const char* ssidPath = "/ssid.txt";
const char* passPath = "/pass.txt";
const char* ipPath = "/ip.txt";
const char* gatewayPath = "/gateway.txt";

IPAddress localIP;
IPAddress localGateway;
IPAddress subnet(255, 255, 0, 0);

// Biến điều khiển thời gian chờ kết nối Wi-Fi
unsigned long previousMillis = 0;
const long interval = 10000;  

// Cấu hình chân LED (GPIO 2)
const int ledPin = 2;
String ledState;

// Khởi tạo LittleFS
void initLittleFS() {
  if (!LittleFS.begin(true)) {
    Serial.println("Có lỗi xảy ra khi mount LittleFS");
  }
  Serial.println("LittleFS đã được mount thành công");
}

// Đọc tệp từ LittleFS
String readFile(fs::FS &fs, const char * path){
  Serial.printf("Đang đọc tệp: %s\r\n", path);

  File file = fs.open(path);
  if(!file || file.isDirectory()){
    Serial.println("- Không thể mở tệp để đọc");
    return String();
  }
  
  String fileContent;
  while(file.available()){
    fileContent = file.readStringUntil('\n');
    break;     
  }
  return fileContent;
}

// Ghi tệp vào LittleFS
void writeFile(fs::FS &fs, const char * path, const char * message){
  Serial.printf("Đang ghi tệp: %s\r\n", path);

  File file = fs.open(path, FILE_WRITE);
  if(!file){
    Serial.println("- Không thể mở tệp để ghi");
    return;
  }
  if(file.print(message)){
    Serial.println("- Ghi tệp thành công");
  } else {
    Serial.println("- Ghi tệp thất bại");
  }
}

// Khởi tạo Wi-Fi
bool initWiFi() {
  if(ssid=="" || ip==""){
    Serial.println("SSID hoặc địa chỉ IP chưa được xác định.");
    return false;
  }

  WiFi.mode(WIFI_STA);
  localIP.fromString(ip.c_str());
  localGateway.fromString(gateway.c_str());

  if (!WiFi.config(localIP, localGateway, subnet)){
    Serial.println("Cấu hình STA thất bại");
    return false;
  }
  WiFi.begin(ssid.c_str(), pass.c_str());
  Serial.println("Đang kết nối tới WiFi...");

  unsigned long currentMillis = millis();
  previousMillis = currentMillis;

  while(WiFi.status() != WL_CONNECTED) {
    currentMillis = millis();
    if (currentMillis - previousMillis >= interval) {
      Serial.println("Kết nối thất bại.");
      return false;
    }
  }

  Serial.println(WiFi.localIP());
  return true;
}

// Xử lý placeholder %STATE% trong HTML
String processor(const String& var) {
  if(var == "STATE") {
    if(digitalRead(ledPin)) {
      ledState = "ON";
    }
    else {
      ledState = "OFF";
    }
    return ledState;
  }
  return String();
}

void setup() {
  Serial.begin(115200);

  initLittleFS();

  pinMode(ledPin, OUTPUT);
  digitalWrite(ledPin, LOW);
  
  // Tải giá trị đã lưu từ LittleFS
  ssid = readFile(LittleFS, ssidPath);
  pass = readFile(LittleFS, passPath);
  ip = readFile(LittleFS, ipPath);
  gateway = readFile (LittleFS, gatewayPath);

  if(initWiFi()) {
    // Route cho trang chủ / điều khiển LED
    server.on("/", HTTP_GET, [](AsyncWebServerRequest *request) {
      request->send(LittleFS, "/index.html", "text/html", false, processor);
    });
    server.serveStatic("/", LittleFS, "/");
    
    server.on("/on", HTTP_GET, [](AsyncWebServerRequest *request) {
      digitalWrite(ledPin, HIGH);
      request->send(LittleFS, "/index.html", "text/html", false, processor);
    });

    server.on("/off", HTTP_GET, [](AsyncWebServerRequest *request) {
      digitalWrite(ledPin, LOW);
      request->send(LittleFS, "/index.html", "text/html", false, processor);
    });
    server.begin();
  }
  else {
    // Chuyển sang chế độ Access Point (AP)
    Serial.println("Đang thiết lập AP (Access Point)");
    WiFi.softAP("ESP-WIFI-MANAGER", NULL);

    IPAddress IP = WiFi.softAPIP();
    Serial.print("Địa chỉ IP của AP: ");
    Serial.println(IP); 

    server.on("/", HTTP_GET, [](AsyncWebServerRequest *request){
      request->send(LittleFS, "/wifimanager.html", "text/html");
    });
    
    server.serveStatic("/", LittleFS, "/");
    
    // Xử lý dữ liệu POST từ form cấu hình Wi-Fi
    server.on("/", HTTP_POST, [](AsyncWebServerRequest *request) {
      int params = request->params();
      for(int i=0;i<params;i++){
        const AsyncWebParameter* p = request->getParam(i);
        if(p->isPost()){
          if (p->name() == PARAM_INPUT_1) {
            ssid = p->value().c_str();
            writeFile(LittleFS, ssidPath, ssid.c_str());
          }
          if (p->name() == PARAM_INPUT_2) {
            pass = p->value().c_str();
            writeFile(LittleFS, passPath, pass.c_str());
          }
          if (p->name() == PARAM_INPUT_3) {
            ip = p->value().c_str();
            writeFile(LittleFS, ipPath, ip.c_str());
          }
          if (p->name() == PARAM_INPUT_4) {
            gateway = p->value().c_str();
            writeFile(LittleFS, gatewayPath, gateway.c_str());
          }
        }
      }
      request->send(200, "text/plain", "Hoàn tất. ESP sẽ khởi động lại, vui lòng kết nối tới router và truy cập IP: " + ip);
      delay(3000);
      ESP.restart();
    });
    server.begin();
  }
}

void loop() {
  // Không cần code trong loop vì dùng AsyncWebServer
}