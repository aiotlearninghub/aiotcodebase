/*
  Hoàn thiện dự án tại AIOT Learning Hub
*/

#include <WiFi.h>
#include <HTTPClient.h>

const char* ssid = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

// Tên miền và đường dẫn đầy đủ cho yêu cầu HTTP POST
const char* serverName = "http://api.thingspeak.com/update";
// API Key của dịch vụ
String apiKey = "REPLACE_WITH_YOUR_API_KEY";

// Timer mặc định là 10 giây để kiểm tra (Testing)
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
  randomSeed(analogRead(33));
}

void loop() {
  // Gửi yêu cầu HTTP POST mỗi 10 giây
  if ((millis() - lastTime) > timerDelay) {
    // Kiểm tra trạng thái kết nối WiFi
    if(WiFi.status()== WL_CONNECTED){
      WiFiClient client;
      HTTPClient http;
    
      // Bắt đầu kết nối tới serverName
      http.begin(client, serverName);
      
      // Chỉ định content-type header cho dạng URL encoded
      http.addHeader("Content-Type", "application/x-www-form-urlencoded");
      
      // Dữ liệu gửi đi kèm API Key và một giá trị ngẫu nhiên (field1)
      String httpRequestData = "api_key=" + apiKey + "&field1=" + String(random(40));           
      
      // Gửi yêu cầu HTTP POST
      int httpResponseCode = http.POST(httpRequestData);
      
      /*
      // Nếu bạn muốn gửi dữ liệu dạng JSON, hãy dùng đoạn code sau:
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