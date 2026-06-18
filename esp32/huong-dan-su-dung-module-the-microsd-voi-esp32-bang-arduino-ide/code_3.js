#include "FS.h"
#include "SD.h"
#include <SPI.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_BME280.h>
#include <WiFi.h>
#include "time.h"

const char* ssid     = "YOUR_SSID";
const char* password = "YOUR_PASSWORD";
unsigned long lastTime = 0;
unsigned long timerDelay = 30000; // Ghi dữ liệu mỗi 30 giây

Adafruit_BME280 bme;
const char* ntpServer = "pool.ntp.org";
unsigned long epochTime; 

unsigned long getTime() {
  time_t now;
  struct tm timeinfo;
  if (!getLocalTime(&timeinfo)) return(0);
  time(&now);
  return now;
}

void initWiFi() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) delay(1000);
  Serial.println(WiFi.localIP());
}

void initBME(){
  if (!bme.begin(0x76)) {
    Serial.println("Could not find BME280!");
    while (1);
  }
}

void initSDCard(){
   if (!SD.begin()) {
    Serial.println("Card Mount Failed");
    return;
  }
}

void appendFile(fs::FS &fs, const char * path, const char * message) {
  File file = fs.open(path, FILE_APPEND);
  if(!file) return;
  file.print(message);
  file.close();
}

void setup() {
  Serial.begin(115200);
  initWiFi();
  initBME();
  initSDCard();
  configTime(0, 0, ntpServer);
  
  File file = SD.open("/data.txt");
  if(!file) {
    File f = SD.open("/data.txt", FILE_WRITE);
    f.println("Epoch Time, Temperature, Humidity, Pressure");
    f.close();
  } else {
    file.close();
  }
}

void loop() {
  if ((millis() - lastTime) > timerDelay) {
    epochTime = getTime();
    float temp = bme.readTemperature();
    float hum = bme.readHumidity();
    float pres = bme.readPressure()/100.0F;

    String dataMessage = String(epochTime) + "," + String(temp) + "," + String(hum) + "," + String(pres)+ "\r\n";
    Serial.print("Saving: "); Serial.println(dataMessage);
    appendFile(SD, "/data.txt", dataMessage.c_str());
    lastTime = millis();
  }
}