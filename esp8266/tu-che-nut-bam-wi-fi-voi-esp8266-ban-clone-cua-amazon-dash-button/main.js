/*
 * ESP8266 Wi-Fi Button
 * Được chia sẻ bởi AIOT Learning Hub
 */
 
#include <ESP8266WiFi.h>

// Thay thế SSID và Mật khẩu WiFi của bạn
const char* ssid     = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

// Thay thế bằng đường dẫn resource duy nhất từ IFTTT URL
const char* resource = "REPLACE_WITH_YOUR_IFTTT_URL_RESOURCE";

// Ví dụ về biến resource: 
// const char* resource = "/trigger/button_pressed/with/key/nAZjOphL3d-ZO4N3k64-1A7gTlNSrxMJdmqy";

// Server của Maker Webhooks IFTTT
const char* server = "maker.ifttt.com";

void setup() {
  Serial.begin(115200); 

  initWifi();
  makeIFTTTRequest();

  // Chế độ Deep sleep cho đến khi chân RESET được nối xuống mức LOW (khi nhấn nút)
  ESP.deepSleep(0);
}

void loop() {
  // Trạng thái ngủ sâu nên code sẽ không chạy đến đây
}

// Hàm thiết lập kết nối Wi-Fi
void initWifi() {
  Serial.print("Connecting to: "); 
  Serial.print(ssid);
  WiFi.begin(ssid, password);  

  int timeout = 10 * 4; // Thời gian chờ tối đa 10 giây
  while(WiFi.status() != WL_CONNECTED  && (timeout-- > 0)) {
    delay(250);
    Serial.print(".");
  }
  Serial.println("");

  if(WiFi.status() != WL_CONNECTED) {
     Serial.println("Failed to connect, going back to sleep");
  }

  Serial.print("WiFi connected in: "); 
  Serial.print(millis());
  Serial.print(", IP address: "); 
  Serial.println(WiFi.localIP());
}

// Hàm thực hiện yêu cầu HTTP gửi đến dịch vụ IFTTT
void makeIFTTTRequest() {
  Serial.print("Connecting to "); 
  Serial.print(server);
  
  WiFiClient client;
  int retries = 5;
  while(!!!client.connect(server, 80) && (retries-- > 0)) {
    Serial.print(".");
  }
  Serial.println();
  if(!!!client.connected()) {
     Serial.println("Failed to connect, going back to sleep");
  }
  
  Serial.print("Request resource: "); 
  Serial.println(resource);
  client.print(String("GET ") + resource + 
                  " HTTP/1.1\r\n" +
                  "Host: " + server + "\r\n" + 
                  "Connection: close\r\n\r\n");
                  
  int timeout = 5 * 10; // Thời gian chờ phản hồi 5 giây             
  while(!!!client.available() && (timeout-- > 0)){
    delay(100);
  }
  if(!!!client.available()) {
    Serial.println("No response, going back to sleep");
  }
  while(client.available()){
    Serial.write(client.read());
  }
  
  Serial.println("\nclosing connection");
  client.stop();
}