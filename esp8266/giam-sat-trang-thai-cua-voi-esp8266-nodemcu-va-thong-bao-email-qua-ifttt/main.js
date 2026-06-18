/*********
  Hướng dẫn chi tiết tại AIOT Learning Hub
*********/

#include <ESP8266WiFi.h>

// Thiết lập GPIO cho công tắc từ và LED
const int reedSwitch = 4;
const int led = 2; // Tùy chọn: sử dụng LED trên bo mạch

// Biến phát hiện thay đổi trạng thái cửa
bool changeState = false;

// Lưu trữ trạng thái công tắc (1=mở, 0=đóng)
bool state;
String doorState;

// Biến phụ để chống rung (debounce), chỉ nhận thay đổi cách nhau ít nhất 1500ms
unsigned long previousMillis = 0; 
const long interval = 1500;

// Thông tin kết nối WiFi và IFTTT
const char* ssid = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";
const char* host = "maker.ifttt.com";
const char* apiKey = "REPLACE_WITH_YOUR_IFTTT_API_KEY";

// Hàm ngắt chạy khi trạng thái công tắc từ thay đổi
ICACHE_RAM_ATTR void changeDoorStatus() {
  Serial.println("State changed");
  changeState = true;
}

void setup() {
  // Cổng Serial để debug
  Serial.begin(115200);

  // Đọc trạng thái cửa hiện tại, sử dụng INPUT_PULLUP
  pinMode(reedSwitch, INPUT_PULLUP);
  state = digitalRead(reedSwitch);

  // Thiết lập LED theo trạng thái cửa
  pinMode(led, OUTPUT);
  digitalWrite(led, state);
  
  // Cài đặt ngắt cho chân reedSwitch với chế độ CHANGE (thay đổi giá trị)
  attachInterrupt(digitalPinToInterrupt(reedSwitch), changeDoorStatus, CHANGE);

  // Kết nối WiFi
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("");
  Serial.println("WiFi connected");  
}

void loop() {
  if (changeState){
    unsigned long currentMillis = millis();
    if(currentMillis - previousMillis >= interval) {
      previousMillis = currentMillis;
      
      // Đảo trạng thái hiện tại của cửa
      state = !state;
      if(state) {
        doorState = "closed";
      }
      else{
        doorState = "open";
      }
      digitalWrite(led, state);
      changeState = false;
      Serial.println(state);
      Serial.println(doorState);
        
      // Gửi yêu cầu đến IFTTT để gửi email
      Serial.print("connecting to ");
      Serial.println(host);
      WiFiClient client;
      const int httpPort = 80;
      if (!client.connect(host, httpPort)) {
        Serial.println("connection failed");
        return;
      }
    
      String url = "/trigger/door_status/with/key/";
      url += apiKey;
          
      Serial.print("Requesting URL: ");
      Serial.println(url);
      client.print(String("POST ") + url + " HTTP/1.1\r\n" +
                          "Host: " + host + "\r\n" + 
                          "Content-Type: application/x-www-form-urlencoded\r\n" + 
                          "Content-Length: 13\r\n\r\n" +
                          "value1=" + doorState + "\r\n");
    }  
  }
}