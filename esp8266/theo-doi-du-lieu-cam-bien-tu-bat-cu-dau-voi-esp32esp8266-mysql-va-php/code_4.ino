#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <Wire.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_BME280.h>

// Thông tin Wi-Fi
const char* ssid     = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

// URL dẫn đến file post-data.php trên server của bạn
const char* serverName = "https://example.com/post-data.php";

String apiKeyValue = "tPmAT5Ab3j7F9";

#define SEALEVELPRESSURE_HPA (1013.25)
Adafruit_BME280 bme; 

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, password);
  Serial.println("Connecting");
  while(WiFi.status() != WL_CONNECTED) { 
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nConnected to WiFi network");

  bool status = bme.begin(0x76);
  if (!status) {
    Serial.println("Không tìm thấy cảm biến BME280!");
    while (1);
  }
}

void loop() {
  if(WiFi.status()== WL_CONNECTED){
    WiFiClientSecure *client = new WiFiClientSecure;
    client->setInsecure(); 
    HTTPClient https;
    
    https.begin(*client, serverName);
    https.addHeader("Content-Type", "application/x-www-form-urlencoded");
    
    String httpRequestData = "api_key=" + apiKeyValue + "&value1=" + String(bme.readTemperature())
                           + "&value2=" + String(bme.readHumidity()) + "&value3=" + String(bme.readPressure()/100.0F) + "";
   
    Serial.print("Data: ");
    Serial.println(httpRequestData);
    
    int httpResponseCode = https.POST(httpRequestData);
     
    if (httpResponseCode>0) {
      Serial.print("HTTP Response code: ");
      Serial.println(httpResponseCode);
    } else {
      Serial.print("Error code: ");
      Serial.println(httpResponseCode);
    }
    https.end();
  }
  else {
    Serial.println("WiFi Disconnected");
  }
  delay(30000); // Gửi dữ liệu mỗi 30 giây
}