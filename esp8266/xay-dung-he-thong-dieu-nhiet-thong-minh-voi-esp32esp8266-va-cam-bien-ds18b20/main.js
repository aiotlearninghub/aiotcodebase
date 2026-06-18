/*********
  AIOT Learning Hub - Dự án Thermostat Web Server
  Hướng dẫn chi tiết tại AIOT Learning Hub
*********/

#ifdef ESP32
  #include <WiFi.h>
  #include <AsyncTCP.h>
#else
  #include <ESP8266WiFi.h>
  #include <ESPAsyncTCP.h>
#endif
#include <ESPAsyncWebServer.h>
#include <Wire.h>
#include <OneWire.h>
#include <DallasTemperature.h>

// THAY THẾ THÔNG TIN WIFI CỦA BẠN
const char* ssid = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

// Giá trị ngưỡng nhiệt độ mặc định
String inputMessage = "25.0";
String lastTemperature;
String enableArmChecked = "checked";
String inputMessage2 = "true";

// HTML web page để xử lý 2 trường nhập liệu (ngưỡng nhiệt, kích hoạt trigger)
const char index_html[] PROGMEM = R"rawliteral(
<!DOCTYPE HTML><html><head>
  <title>Điều Khiển Ngưỡng Nhiệt Độ - AIOT Hub</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  </head><body style="font-family: Arial; text-align: center;">
  <h2>Nhiệt độ DS18B20</h2> 
  <h3 style="color: red;">%TEMPERATURE% &deg;C</h3>
  <h2>Cấu hình Trigger ESP</h2>
  <form action="/get">
    Ngưỡng nhiệt độ <input type="number" step="0.1" name="threshold_input" value="%THRESHOLD%" required><br><br>
    Kích hoạt tự động <input type="checkbox" name="enable_arm_input" value="true" %ENABLE_ARM_INPUT%><br><br>
    <input type="submit" value="Cập nhật">
  </form>
</body></html>)rawliteral";

void notFound(AsyncWebServerRequest *request) {
  request->send(404, "text/plain", "Không tìm thấy trang");
}

AsyncWebServer server(80);

// Thay thế các placeholder trong HTML bằng giá trị thực tế
String processor(const String& var){
  if(var == "TEMPERATURE"){
    return lastTemperature;
  }
  else if(var == "THRESHOLD"){
    return inputMessage;
  }
  else if(var == "ENABLE_ARM_INPUT"){
    return enableArmChecked;
  }
  return String();
}

bool triggerActive = false;
const char* PARAM_INPUT_1 = "threshold_input";
const char* PARAM_INPUT_2 = "enable_arm_input";

unsigned long previousMillis = 0;     
const long interval = 5000;    

// GPIO cho thiết bị đầu ra (LED)
const int output = 2;

// GPIO kết nối với DS18B20
const int oneWireBus = 4;     
OneWire oneWire(oneWireBus);
DallasTemperature sensors(&oneWire);

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  if (WiFi.waitForConnectResult() != WL_CONNECTED) {
    Serial.println("Kết nối WiFi thất bại!");
    return;
  }
  Serial.println();
  Serial.print("Địa chỉ IP của ESP: http://");
  Serial.println(WiFi.localIP());
  
  pinMode(output, OUTPUT);
  digitalWrite(output, LOW);
  
  sensors.begin();
  
  server.on("/", HTTP_GET, [](AsyncWebServerRequest *request){
    request->send(200, "text/html", index_html, processor);
  });

  server.on("/get", HTTP_GET, [] (AsyncWebServerRequest *request) {
    if (request->hasParam(PARAM_INPUT_1)) {
      inputMessage = request->getParam(PARAM_INPUT_1)->value();
      if (request->hasParam(PARAM_INPUT_2)) {
        inputMessage2 = request->getParam(PARAM_INPUT_2)->value();
        enableArmChecked = "checked";
      }
      else {
        inputMessage2 = "false";
        enableArmChecked = "";
      }
    }
    Serial.println("Ngưỡng mới: " + inputMessage);
    Serial.println("Trạng thái Arm: " + inputMessage2);
    request->send(200, "text/html", "Đã gửi yêu cầu thành công.<br><a href=\"/\">Quay lại trang chủ</a>");
  });
  server.onNotFound(notFound);
  server.begin();
}

void loop() {
  unsigned long currentMillis = millis();
  if (currentMillis - previousMillis >= interval) {
    previousMillis = currentMillis;
    sensors.requestTemperatures();
    float temperature = sensors.getTempCByIndex(0);
    Serial.print(temperature);
    Serial.println(" *C");
    
    lastTemperature = String(temperature);
    
    // Logic điều khiển đầu ra dựa trên ngưỡng và trạng thái kích hoạt
    if(temperature > inputMessage.toFloat() && inputMessage2 == "true" && !triggerActive){
      Serial.println("Nhiệt độ vượt ngưỡng! Bật thiết bị.");
      triggerActive = true;
      digitalWrite(output, HIGH);
    }
    else if((temperature < inputMessage.toFloat()) && inputMessage2 == "true" && triggerActive) {
      Serial.println("Nhiệt độ đã giảm dưới ngưỡng. Tắt thiết bị.");
      triggerActive = false;
      digitalWrite(output, LOW);
    }
  }
}