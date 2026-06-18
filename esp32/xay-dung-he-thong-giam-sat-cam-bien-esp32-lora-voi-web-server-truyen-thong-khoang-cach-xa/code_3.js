/*********
  AIOT Learning Hub - Tutorial
  ESP32 LoRa Receiver + Web Server
*********/
#include <WiFi.h>
#include "ESPAsyncWebServer.h"
#include <LittleFS.h>
#include <SPI.h>
#include <LoRa.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <NTPClient.h>
#include <WiFiUdp.h>

#define SCK 5
#define MISO 19
#define MOSI 27
#define SS 18
#define RST 14
#define DIO0 26
#define BAND 866E6

#define OLED_SDA 4
#define OLED_SCL 15 
#define OLED_RST 16
#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64

const char* ssid     = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

WiFiUDP ntpUDP;
NTPClient timeClient(ntpUDP);

String formattedDate, day, hour, timestamp;
int rssi;
String loRaMessage, temperature, humidity, pressure, readingID;

AsyncWebServer server(80);
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RST);

String processor(const String& var){
  if(var == "TEMPERATURE") return temperature;
  else if(var == "HUMIDITY") return humidity;
  else if(var == "PRESSURE") return pressure;
  else if(var == "TIMESTAMP") return timestamp;
  else if (var == "RRSI") return String(rssi);
  return String();
}

void startOLED(){
  pinMode(OLED_RST, OUTPUT);
  digitalWrite(OLED_RST, LOW);
  delay(20);
  digitalWrite(OLED_RST, HIGH);
  Wire.begin(OLED_SDA, OLED_SCL);
  if(!display.begin(SSD1306_SWITCHCAPVCC, 0x3c, false, false)) {
    Serial.println(F("SSD1306 allocation failed"));
    for(;;);
  }
  display.clearDisplay();
  display.setTextColor(WHITE);
  display.setTextSize(1);
  display.setCursor(0,0);
  display.print("LORA RECEIVER");
}

void startLoRA(){
  SPI.begin(SCK, MISO, MOSI, SS);
  LoRa.setPins(SS, RST, DIO0);
  if (!LoRa.begin(BAND)) {
    Serial.println("Starting LoRa failed!"); 
  } else {
    Serial.println("LoRa Initialization OK!");
  }
}

void connectWiFi(){
  Serial.print("Connecting to "); Serial.println(ssid);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  Serial.println("\nWiFi connected.");
  Serial.println("IP address: "); Serial.println(WiFi.localIP());
  display.setCursor(0,20);
  display.print("Access web server at: ");
  display.setCursor(0,30);
  display.print(WiFi.localIP());
  display.display();
}

void getLoRaData() {
  while (LoRa.available()) {
    String LoRaData = LoRa.readString();
    int pos1 = LoRaData.indexOf('/');
    int pos2 = LoRaData.indexOf('&');
    int pos3 = LoRaData.indexOf('#');
    readingID = LoRaData.substring(0, pos1);
    temperature = LoRaData.substring(pos1 +1, pos2);
    humidity = LoRaData.substring(pos2+1, pos3);
    pressure = LoRaData.substring(pos3+1, LoRaData.length());    
  }
  rssi = LoRa.packetRssi();
}

void getTimeStamp() {
  while(!timeClient.update()) { timeClient.forceUpdate(); }
  formattedDate = timeClient.getFormattedDate();
  int splitT = formattedDate.indexOf("T");
  day = formattedDate.substring(0, splitT);
  hour = formattedDate.substring(splitT+1, formattedDate.length()-1);
  timestamp = day + " " + hour;
}

void setup() { 
  Serial.begin(115200);
  startOLED();
  startLoRA();
  connectWiFi();
  if(!LittleFS.begin()){
    Serial.println("An Error has occurred while mounting LittleFS");
    return;
  }
  server.on("/", HTTP_GET, [](AsyncWebServerRequest *request){
    request->send(LittleFS, "/index.html", String(), false, processor);
  });
  server.on("/temperature", HTTP_GET, [](AsyncWebServerRequest *request){ request->send(200, "text/plain", temperature.c_str()); });
  server.on("/humidity", HTTP_GET, [](AsyncWebServerRequest *request){ request->send(200, "text/plain", humidity.c_str()); });
  server.on("/pressure", HTTP_GET, [](AsyncWebServerRequest *request){ request->send(200, "text/plain", pressure.c_str()); });
  server.on("/timestamp", HTTP_GET, [](AsyncWebServerRequest *request){ request->send(200, "text/plain", timestamp.c_str()); });
  server.on("/rssi", HTTP_GET, [](AsyncWebServerRequest *request){ request->send(200, "text/plain", String(rssi).c_str()); });
  server.on("/winter", HTTP_GET, [](AsyncWebServerRequest *request){ request->send(LittleFS, "/winter.jpg", "image/jpg"); });
  server.begin();
  timeClient.begin();
  timeClient.setTimeOffset(0); // Điều chỉnh múi giờ tại đây (ví dụ GMT+7 là 25200)
}

void loop() {
  int packetSize = LoRa.parsePacket();
  if (packetSize) {
    getLoRaData();
    getTimeStamp();
  }
}