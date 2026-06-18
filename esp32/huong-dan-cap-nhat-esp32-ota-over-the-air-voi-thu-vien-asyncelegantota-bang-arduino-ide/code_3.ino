#include <Arduino.h>
#include <WiFi.h>
#include <AsyncTCP.h>
#include <ESPAsyncWebServer.h>
#include "SPIFFS.h"
#include <Arduino_JSON.h>
#include <AsyncElegantOTA.h>

const char* ssid = "TÊN_WIFI_CỦA_BẠN";
const char* password = "MẬT_KHẨU_WIFI";

AsyncWebServer server(80);
AsyncWebSocket ws("/ws");

#define NUM_OUTPUTS 4
int outputGPIOs[NUM_OUTPUTS] = {2, 4, 12, 14};

void initSPIFFS() {
  if (!SPIFFS.begin(true)) Serial.println("SPIFFS mount failed");
}

void initWiFi() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) { delay(1000); }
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

void handleWebSocketMessage(void *arg, uint8_t *data, size_t len) {
  AwsFrameInfo *info = (AwsFrameInfo*)arg;
  if (info->final && info->index == 0 && info->len == len && info->opcode == WS_TEXT) {
    data[len] = 0;
    if (strcmp((char*)data, "states") == 0) ws.textAll(getOutputStates());
    else {
      int gpio = atoi((char*)data);
      digitalWrite(gpio, !digitalRead(gpio));
      ws.textAll(getOutputStates());
    }
  }
}

void onEvent(AsyncWebSocket *server, AsyncWebSocketClient *client, AwsEventType type, void *arg, uint8_t *data, size_t len) {
  if (type == WS_EVT_DATA) handleWebSocketMessage(arg, data, len);
}

void setup(){
  Serial.begin(115200);
  for (int i =0; i<NUM_OUTPUTS; i++) pinMode(outputGPIOs[i], OUTPUT);
  initSPIFFS();
  initWiFi();
  ws.onEvent(onEvent);
  server.addHandler(&ws);

  server.on("/", HTTP_GET, [](AsyncWebServerRequest *request){
    request->send(SPIFFS, "/index.html", "text/html", false);
  });
  server.serveStatic("/", SPIFFS, "/");

  AsyncElegantOTA.begin(&server);
  server.begin();
}

void loop() { ws.cleanupClients(); }