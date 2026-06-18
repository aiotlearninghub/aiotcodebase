#include <Arduino.h>
#include <WiFi.h>
#include <AsyncTCP.h>
#include <ESPAsyncWebServer.h>
#include <AsyncElegantOTA.h>

const char* ssid = "TEN_WIFI_CUA_BAN";
const char* password = "MAT_KHAU_WIFI";

bool ledState = 0;
const int ledPin = 2;

AsyncWebServer server(80);
AsyncWebSocket ws("/ws");

const char index_html[] PROGMEM = R"rawliteral(
<!DOCTYPE HTML><html>
<head>
  <title>ESP Web Server</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    html { font-family: Arial; text-align: center; }
    .topnav { background-color: #143642; color: white; padding: 10px; }
    .button { padding: 15px 50px; font-size: 24px; color: #fff; background-color: #0f8b8d; border: none; border-radius: 5px; cursor: pointer; }
  </style>
</head>
<body>
  <div class="topnav"><h1>ESP WebSocket Server</h1></div>
  <div style="padding:30px;">
    <div style="background:#F8F7F9; box-shadow: 2px 2px 12px rgba(0,0,0,.5); padding:20px; display:inline-block;">
      <h2>Output - GPIO 2</h2>
      <p>state: <span id="state">%STATE%</span></p>
      <button id="button" class="button">Toggle</button>
    </div>
  </div>
<script>
  var gateway = `ws://${window.location.hostname}/ws`;
  var websocket;
  window.addEventListener('load', () => {
    websocket = new WebSocket(gateway);
    websocket.onmessage = (event) => {
      document.getElementById('state').innerHTML = event.data == "1" ? "ON" : "OFF";
    };
    document.getElementById('button').addEventListener('click', () => websocket.send('toggle'));
  });
</script>
</body></html>)rawliteral";

void notifyClients() { ws.textAll(String(ledState)); }

void handleWebSocketMessage(void *arg, uint8_t *data, size_t len) {
  AwsFrameInfo *info = (AwsFrameInfo*)arg;
  if (info->final && info->index == 0 && info->len == len && info->opcode == WS_TEXT) {
    data[len] = 0;
    if (strcmp((char*)data, "toggle") == 0) {
      ledState = !ledState;
      notifyClients();
    }
  }
}

void onEvent(AsyncWebSocket *server, AsyncWebSocketClient *client, AwsEventType type, void *arg, uint8_t *data, size_t len) {
  if (type == WS_EVT_DATA) handleWebSocketMessage(arg, data, len);
}

String processor(const String& var){
  if(var == "STATE") return ledState ? "ON" : "OFF";
  return String();
}

void setup(){
  Serial.begin(115200);
  pinMode(ledPin, OUTPUT);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) delay(1000);
  
  ws.onEvent(onEvent);
  server.addHandler(&ws);

  server.on("/", HTTP_GET, [](AsyncWebServerRequest *request){
    request->send(200, "text/html", index_html, processor);
  });

  AsyncElegantOTA.begin(&server);
  server.begin();
}

void loop() {
  ws.cleanupClients();
  digitalWrite(ledPin, ledState);
}