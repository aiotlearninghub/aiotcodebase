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

unsigned long lastTime = 0;
unsigned long timerDelay = 30000;

float temperatureC;
float humidity;
float pressure;
String myStatus = "";

Adafruit_BME280 bme; 

void initBME(){
  if (!bme.begin(0x76)) {
    Serial.println("Could not find a valid BME280 sensor, check wiring!");
    while (1);
  }
}

void setup() {
  Serial.begin(115200); 
  initBME();
  WiFi.mode(WIFI_STA);   
  ThingSpeak.begin(client); 
}

void loop() {
  if ((millis() - lastTime) > timerDelay) {
    if(WiFi.status() != WL_CONNECTED){
      Serial.print("Attempting to connect");
      while(WiFi.status() != WL_CONNECTED){
        WiFi.begin(ssid, password); 
        delay(5000);     
      } 
      Serial.println("\nConnected.");
    }

    // Đọc tất cả các thông số từ BME280
    temperatureC = bme.readTemperature();
    humidity = bme.readHumidity();
    pressure = bme.readPressure() / 100.0F; // Chuyển đổi sang hPa

    Serial.print("Temp: "); Serial.println(temperatureC);
    Serial.print("Humid: "); Serial.println(humidity);
    Serial.print("Press: "); Serial.println(pressure);
    
    // Gán giá trị cho từng trường tương ứng
    ThingSpeak.setField(1, temperatureC);
    ThingSpeak.setField(2, humidity);
    ThingSpeak.setField(3, pressure);

    // Gửi tất cả các trường đã gán lên ThingSpeak cùng một lúc
    int x = ThingSpeak.writeFields(myChannelNumber, myWriteAPIKey);

    if(x == 200){
      Serial.println("Channel update successful.");
    }
    else{
      Serial.println("Problem updating channel. HTTP error code " + String(x));
    }
    lastTime = millis();
  }
}