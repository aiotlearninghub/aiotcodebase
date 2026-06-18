/*
  Adapted from WriteSingleField Example from ThingSpeak Library (Mathworks)
  Hướng dẫn thực hiện bởi AIOT Learning Hub
*/

#include <ESP8266WiFi.h>
#include "ThingSpeak.h"
#include <Adafruit_BME280.h>
#include <Adafruit_Sensor.h>

const char* ssid = "REPLACE_WITH_YOUR_SSID";   // Tên WiFi của bạn 
const char* password = "REPLACE_WITH_YOUR_PASSWORD";   // Mật khẩu WiFi của bạn

WiFiClient  client;

unsigned long myChannelNumber = X; // Thay X bằng số Channel ID của bạn
const char * myWriteAPIKey = "XXXXXXXXXXXXXXXX"; // Thay bằng Write API Key của bạn

// Biến điều khiển thời gian
unsigned long lastTime = 0;
unsigned long timerDelay = 30000; // Gửi dữ liệu mỗi 30 giây

// Biến lưu giá trị nhiệt độ
float temperatureC;

// Tạo đối tượng cảm biến
Adafruit_BME280 bme; // Kết nối I2C (GPIO 4 = SDA, GPIO 5 = SCL)

void initBME(){
  if (!bme.begin(0x76)) {
    Serial.println("Could not find a valid BME280 sensor, check wiring!");
    while (1);
  }
}

void setup() {
  Serial.begin(115200);  // Khởi tạo Serial monitor
  initBME();
  
  WiFi.mode(WIFI_STA);   
  
  ThingSpeak.begin(client);  // Khởi tạo ThingSpeak
}

void loop() {
  if ((millis() - lastTime) > timerDelay) {
    
    // Kết nối hoặc kết nối lại WiFi nếu bị mất
    if(WiFi.status() != WL_CONNECTED){
      Serial.print("Attempting to connect");
      while(WiFi.status() != WL_CONNECTED){
        WiFi.begin(ssid, password); 
        delay(5000);     
      } 
      Serial.println("\nConnected.");
    }

    // Đọc giá trị nhiệt độ từ cảm biến
    temperatureC = bme.readTemperature();
    Serial.print("Temperature (ºC): ");
    Serial.println(temperatureC);
    
    // Ghi dữ liệu vào Field 1 của ThingSpeak
    int x = ThingSpeak.writeField(myChannelNumber, 1, temperatureC, myWriteAPIKey);

    if(x == 200){
      Serial.println("Channel update successful.");
    }
    else{
      Serial.println("Problem updating channel. HTTP error code " + String(x));
    }
    lastTime = millis();
  }
}