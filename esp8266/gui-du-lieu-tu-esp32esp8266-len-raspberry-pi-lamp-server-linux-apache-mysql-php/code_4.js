#ifdef ESP32
  #include <WiFi.h>
  #include <HTTPClient.h>
#else
  #include <ESP8266WiFi.h>
  #include <ESP8266HTTPClient.h>
  #include <WiFiClient.h>
#endif

#include <Wire.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_BME280.h>

// Thay thế thông tin WiFi của bạn
const char* ssid     = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Thay thế bằng IP của Raspberry Pi và đường dẫn file PHP
const char* serverName = "http://192.168.1.86/post-esp-data.php";

// API Key phải trùng với giá trị trong file post-esp-data.php
String apiKeyValue = "tPmAT5Ab3j7F9";

String sensorName = "BME280";
String sensorLocation = "Phong_Lam_Viec";

#define SEALEVELPRESSURE_HPA (1013.25)
Adafruit_BME280 bme; 

void setup() {
  Serial.begin(115200);
  
  WiFi.begin(ssid, password);
  Serial.println("Đang kết nối WiFi");
  while(WiFi.status() != WL_CONNECTED) { 
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nKết nối thành công! IP: " + WiFi.localIP().toString());

  if (!bme.begin(0x76)) {
    Serial.println("Không tìm thấy cảm biến BME280, vui lòng kiểm tra dây nối!");
    while (1);
  }
}

void loop() {
  if(WiFi.status()== WL_CONNECTED){
    WiFiClient client;
    HTTPClient http;
    
    http.begin(client, serverName);
    http.addHeader("Content-Type", "application/x-www-form-urlencoded");
    
    // Chuẩn bị dữ liệu gửi đi theo định dạng key=value
    String httpRequestData = "api_key=" + apiKeyValue + "&sensor=" + sensorName
                          + "&location=" + sensorLocation + "&value1=" + String(bme.readTemperature())
                          + "&value2=" + String(bme.readHumidity()) + "&value3=" + String(bme.readPressure()/100.0F) + "";
    
    Serial.print("Đang gửi dữ liệu: ");
    Serial.println(httpRequestData);
    
    int httpResponseCode = http.POST(httpRequestData);
     
    if (httpResponseCode > 0) {
      Serial.print("Mã phản hồi HTTP: ");
      Serial.println(httpResponseCode);
    } else {
      Serial.print("Lỗi kết nối: ");
      Serial.println(httpResponseCode);
    }
    http.end();
  } else {
    Serial.println("WiFi bị ngắt kết nối");
  }
  // Gửi dữ liệu mỗi 30 giây
  delay(30000);  
}