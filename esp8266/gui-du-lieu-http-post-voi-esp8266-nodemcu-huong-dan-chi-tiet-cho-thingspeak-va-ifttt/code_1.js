/*
  Hướng dẫn từ AIOT Learning Hub
  Gửi dữ liệu HTTP POST đến ThingSpeak
*/

#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <WiFiClient.h>

const char* ssid = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

// Tên miền và đường dẫn đầy đủ cho yêu cầu HTTP POST
const char* serverName = "http://api.thingspeak.com/update";
// API Key của dịch vụ ThingSpeak
String apiKey = "7HQJM49R8JAPR";

// Thiết lập timer 10 giây để thử nghiệm
unsigned long lastTime = 0;
unsigned long timerDelay = 10000;

void setup() {
  Serial.begin(115200);

  WiFi.begin(ssid, password);
  Serial.println("Connecting");
  while(WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("");
  Serial.print("Connected to WiFi network with IP Address: ");
  Serial.println(WiFi.localIP());
 
  Serial.println("Timer set to 10 seconds (timerDelay variable), it will take 10 seconds before publishing the first reading.");

  // Khởi tạo số ngẫu nhiên
  randomSeed(analogRead(0));
}

void loop() {
  // Gửi yêu cầu HTTP POST mỗi 10 giây
  if ((millis() - lastTime) > timerDelay) {
    // Kiểm tra kết nối WiFi
    if(WiFi.status()== WL_CONNECTED){
      WiFiClient client;
      HTTPClient http;
      
      // Bắt đầu kết nối với server và đường dẫn
      http.begin(client, serverName);
      
      // Chỉ định header content-type
      http.addHeader("Content-Type", "application/x-www-form-urlencoded");
      
      // Dữ liệu gửi đi (URL encoded)
      String httpRequestData = "api_key=" + apiKey + "&field1=" + String(random(40));           
      
      // Gửi yêu cầu HTTP POST
      int httpResponseCode = http.POST(httpRequestData);
      
      /* 
      // Nếu muốn gửi dạng JSON, hãy dùng đoạn code sau:
      http.addHeader("Content-Type", "application/json");
      String httpRequestData = "{\"api_key\":\"" + apiKey + "\",\"field1\":\"" + String(random(40)) + "\"}";           
      int httpResponseCode = http.POST(httpRequestData);
      */
     
      Serial.print("HTTP Response code: ");
      Serial.println(httpResponseCode);
        
      // Giải phóng tài nguyên
      http.end();
    }
    else {
      Serial.println("WiFi Disconnected");
    }
    lastTime = millis();
  }
}