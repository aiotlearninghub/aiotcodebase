/*
  Hướng dẫn từ AIOT Learning Hub
  Web Server phục vụ file từ LittleFS với hỗ trợ OTA
*/

#include <Arduino.h>
#include <ESP8266WiFi.h>
#include <ESPAsyncTCP.h>
#include <ESPAsyncWebServer.h>
#include "LittleFS.h"
#include <Arduino_JSON.h>
#include <AsyncElegantOTA.h>

const char* ssid = "TÊN_WIFI_CỦA_BẠN";
const char* password = "MẬT_KHẨU_WIFI_CỦA_BẠN";

AsyncWebServer server(80);
AsyncWebSocket ws("/ws");

#define NUM_OUTPUTS 4
int outputGPIOs[NUM_OUTPUTS] = {2, 4, 12, 14};

void initLittleFS() {
  if (!LittleFS.begin()) { Serial.println("Lỗi mount LittleFS"); }
  else { Serial.println("LittleFS đã mount thành công"); }
}

void initWiFi() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) { delay(1000); Serial.print('.'); }
  Serial.println(WiFi.localIP());
}

String getOutputStates(){
  JSONVar myArray;
  for (int i =0; i<NUM_OUTPUTS; i++){
    myArray["gpios"][i]["output"] = String(outputGPIOs[i]);
    myArray["gpios"][i]["state"] = String(digitalRead(outputGPIOs[i]));
  }
  return JSON.stringify(myArray);
}

void notifyClients(String state) { ws.textAll(state); }

void handleWebSocketMessage(void *arg, uint8_t *data, size_t len) {
    AwsFrameInfo *info = (AwsFrameInfo*)arg;
  if (info->final && info->index == 0 && info->len == len && info->opcode == WS_TEXT) {
    data[len] = 0;
    if (strcmp((char*)data, "states") == 0) { notifyClients(getOutputStates()); }
    else{
      int gpio = atoi((char*)data);
      digitalWrite(gpio, !digitalRead(gpio));
      notifyClients(getOutputStates());
    }
  }
}

void onEvent(AsyncWebSocket *server, AsyncWebSocketClient *client, AwsEventType type, void *arg, uint8_t *data, size_t len) {
  if (type == WS_EVT_DATA) handleWebSocketMessage(arg, data, len);
}

void initWebSocket() {
  ws.onEvent(onEvent);
  server.addHandler(&ws);
}

void setup(){
  Serial.begin(115200);
  for (int i =0; i<NUM_OUTPUTS; i++){ pinMode(outputGPIOs[i], OUTPUT); }
  initLittleFS();
  initWiFi();
  initWebSocket();

  server.on("/", HTTP_GET, [](AsyncWebServerRequest *request){
    request->send(LittleFS, "/index.html", "text/html", false);
  });

  server.serveStatic("/", LittleFS, "/");
  AsyncElegantOTA.begin(&server);
  server.begin();
}

void loop() { ws.cleanupClients(); }