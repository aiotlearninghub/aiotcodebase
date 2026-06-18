/*
  Adapted from Example from ThingSpeak Library (Mathworks) 
  Project details at AIOT Learning Hub
*/

#include <WiFi.h>
#include "ThingSpeak.h"
#include <Adafruit_BME280.h>
#include <Adafruit_Sensor.h>

const char* ssid = "REPLACE_WITH_YOUR_SSID";   // Tên WiFi 
const char* password = "REPLACE_WITH_YOUR_PASSWORD";   // Mật khẩu WiFi

WiFiClient  client;

unsigned long myChannelNumber = X;
const char * myWriteAPIKey = "XXXXXXXXXXXXXXXX";

unsigned long lastTime = 0;
unsigned long timerDelay = 30000;

float temperatureC;
float humidity;
float pressure;

Adafruit_BME280 bme; // Kết nối I2C (GPIO 21 = SDA, GPIO 22 = SCL)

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

    // Đọc toàn bộ thông số từ BME280
    temperatureC = bme.readTemperature();
    humidity = bme.readHumidity();
    pressure = bme.readPressure() / 100.0F; // Chuyển sang hPa

    Serial.print("Temperature (ºC): "); Serial.println(temperatureC);
    Serial.print("Humidity (%): "); Serial.println(humidity);
    Serial.print("Pressure (hPa): "); Serial.println(pressure);
    
    // Gán giá trị cho từng field tương ứng
    ThingSpeak.setField(1, temperatureC);
    ThingSpeak.setField(2, humidity);
    ThingSpeak.setField(3, pressure);
    
    // Gửi tất cả các fields cùng một lúc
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