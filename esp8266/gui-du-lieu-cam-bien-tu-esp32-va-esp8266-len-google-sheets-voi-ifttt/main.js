/*
 * Hướng dẫn từ AIOT Learning Hub
 */
 
#ifdef ESP32
  #include <WiFi.h>
#else
  #include <ESP8266WiFi.h>
#endif

#include <Wire.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_BME280.h>

// Thay thế bằng SSID và Mật khẩu WiFi của bạn
const char* ssid     = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

// Thay thế bằng URL resource IFTTT duy nhất của bạn
const char* resource = "REPLACE_WITH_YOUR_IFTTT_URL_RESOURCE";

// Ví dụ về biến resource: 
// const char* resource = "/trigger/bme280_readings/with/key/nAZjOphL3d-ZO4N3k64-1A7gTlNSrxMJdmqy3";

// Maker Webhooks IFTTT
const char* server = "maker.ifttt.com";

// Thời gian ngủ
uint64_t uS_TO_S_FACTOR = 1000000;  // Hệ số chuyển đổi micro giây sang giây
// Ngủ trong 30 phút = 1800 giây
uint64_t TIME_TO_SLEEP = 1800;

#define SEALEVELPRESSURE_HPA (1013.25)

Adafruit_BME280 bme; // Giao tiếp I2C

void setup() {
  Serial.begin(115200); 
  delay(2000);

  // Khởi tạo cảm biến BME280
  bool status;
  status = bme.begin(0x76);  
  if (!status) {
    Serial.println("Không tìm thấy cảm biến BME280 hợp lệ, hãy kiểm tra dây nối!");
    while (1);
  }

  initWifi();
  makeIFTTTRequest();
    
  #ifdef ESP32
    // Kích hoạt timer deep sleep cho ESP32
    esp_sleep_enable_timer_wakeup(TIME_TO_SLEEP * uS_TO_S_FACTOR);    
    Serial.println("Đang đi ngủ...");
    esp_deep_sleep_start();
  #else
    // Chế độ Deep sleep cho ESP8266
    Serial.println("Đang đi ngủ...");
    ESP.deepSleep(TIME_TO_SLEEP * uS_TO_S_FACTOR); 
  #endif
}

void loop() {
  // Chương trình sẽ không chạy đến đây vì ESP đã ngủ sâu
}

// Thiết lập kết nối Wi-Fi
void initWifi() {
  Serial.print("Đang kết nối tới: "); 
  Serial.print(ssid);
  WiFi.begin(ssid, password);  

  int timeout = 10 * 4; // 40 giây
  while(WiFi.status() != WL_CONNECTED  && (timeout-- > 0)) {
    delay(250);
    Serial.print(".");
  }
  Serial.println("");

  if(WiFi.status() != WL_CONNECTED) {
     Serial.println("Kết nối thất bại, quay lại chế độ ngủ");
  }

  Serial.print("WiFi đã kết nối trong: "); 
  Serial.print(millis());
  Serial.print(", Địa chỉ IP: "); 
  Serial.println(WiFi.localIP());
}

// Gửi yêu cầu HTTP tới dịch vụ IFTTT
void makeIFTTTRequest() {
  Serial.print("Đang kết nối đến "); 
  Serial.print(server);
  
  WiFiClient client;
  int retries = 5;
  while(!!!client.connect(server, 80) && (retries-- > 0)) {
    Serial.print(".");
  }
  Serial.println();
  if(!!!client.connected()) {
    Serial.println("Kết nối thất bại...");
  }
  
  Serial.print("Yêu cầu resource: "); 
  Serial.println(resource);

  // Dữ liệu Nhiệt độ (Celsius), Áp suất, Độ ẩm gửi dưới dạng JSON
  String jsonObject = String("{\"value1\":\"") + bme.readTemperature() + "\",\"value2\":\"" + (bme.readPressure()/100.0F)
                      + "\",\"value3\":\"" + bme.readHumidity() + "\"}";
                      
  // Nếu muốn dùng độ Fahrenheit, hãy comment dòng trên và bỏ comment dòng dưới:
  /*String jsonObject = String("{\"value1\":\"") + (1.8 * bme.readTemperature() + 32) + "\",\"value2\":\"" 
                      + (bme.readPressure()/100.0F) + "\",\"value3\":\"" + bme.readHumidity() + "\"}";*/
                      
  client.println(String("POST ") + resource + " HTTP/1.1");
  client.println(String("Host: ") + server); 
  client.println("Connection: close\r\nContent-Type: application/json");
  client.print("Content-Length: ");
  client.println(jsonObject.length());
  client.println();
  client.println(jsonObject);
        
  int timeout = 5 * 10; // 5 giây             
  while(!!!client.available() && (timeout-- > 0)){
    delay(100);
  }
  if(!!!client.available()) {
    Serial.println("Không có phản hồi...");
  }
  while(client.available()){
    Serial.write(client.read());
  }
  
  Serial.println("\nĐang đóng kết nối");
  client.stop(); 
}