/*
 * ESP8266 Daily Task - AIOT Learning Hub
 */
 
#include <ESP8266WiFi.h>
#include <ESPDailyTask.h>
#include "DHT.h"

// Chọn loại cảm biến DHT bạn đang dùng!
#define DHTTYPE DHT11   // DHT 11
//#define DHTTYPE DHT21   // DHT 21 (AM2301)
//#define DHTTYPE DHT22   // DHT 22  (AM2302), AM2321

// Thay thế bằng SSID và Password Wi-Fi của bạn
const char* ssid     = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

// Thay thế bằng Write API Key duy nhất từ ThingSpeak của bạn
const char* apiKey = "REPLACE_WITH_YOUR_ThingSpeak_WRITE_API_KEY";

const char* resource = "/update?api_key=";

// Server API của Thing Speak 
const char* server = "api.thingspeak.com";

// Thiết lập thời gian thực hiện tác vụ hàng ngày (ví dụ: 11:15 sáng)
ESPDailyTask dailyTask(11*60 + 15); // 11:15am

// Cấu hình cảm biến DHT
const int DHTPin = 5;
DHT dht(DHTPin, DHTTYPE);

// Biến tạm lưu trữ giá trị
static char temperatureTemp[7];
static char humidityTemp[7];

void setup() {
  // Khởi tạo Serial để debug
  Serial.begin(115200);
  delay(10);
  
  dailyTask.sleep1Day();
  
  // Đoạn code thực hiện tác vụ hàng ngày nằm ở đây...
  dht.begin();
  
  initWifi();
  makeHTTPRequest();

  // Sau khi hoàn thành, quay lại chế độ ngủ sâu cho đến ngày hôm sau
  dailyTask.backToSleep();
}

void loop() {
  // Không viết gì trong loop vì ESP luôn ở chế độ Deep Sleep
}

// Hàm kết nối Wi-Fi
void initWifi() {
  Serial.print("Connecting to: "); 
  Serial.print(ssid);
  WiFi.begin(ssid, password);  

  int timeout = 10 * 4; // Thời gian chờ tối đa 40 giây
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

// Hàm gửi yêu cầu HTTP GET đến ThingSpeak
void makeHTTPRequest() {
  float h = dht.readHumidity();
  float t = dht.readTemperature();
  float f = dht.readTemperature(true);
  
  if (isnan(h) || isnan(t) || isnan(f)) {
    Serial.println("Failed to read from DHT sensor!");
    strcpy(temperatureTemp,"Failed");
    strcpy(humidityTemp, "Failed");
    return;    
  }
  else {
    float hic = dht.computeHeatIndex(t, h, false); 
    dtostrf(hic, 6, 2, temperatureTemp);
                 
    float hif = dht.computeHeatIndex(f, h);
    // dtostrf(hif, 6, 2, temperatureTemp); // Sử dụng nếu muốn đơn vị Fahrenheit
          
    dtostrf(h, 6, 2, humidityTemp);

    Serial.print("Humidity: ");
    Serial.print(h);
    Serial.print(" %\t Temperature: ");
    Serial.print(t);
    Serial.println(" *C");
  }
  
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
  client.print(String("GET ") + resource + apiKey + "&field1=" + humidityTemp + "&field2=" + temperatureTemp +
                  " HTTP/1.1\r\n" +
                  "Host: " + server + "\r\n" + 
                  "Connection: close\r\n\r\n");
                  
  int timeout = 5 * 10; // Chờ phản hồi trong 50 giây             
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