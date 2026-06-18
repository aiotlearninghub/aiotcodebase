const char* hostname = "ESP32_Node_Temperature";

void initWiFi() {
  WiFi.mode(WIFI_STA);
  WiFi.config(INADDR_NONE, INADDR_NONE, INADDR_NONE, INADDR_NONE); 
  WiFi.setHostname(hostname);
  WiFi.begin(ssid, password);
}