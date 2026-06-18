/*********
  AIOT Learning Hub Project
*********/

#include <ESP8266WiFi.h>
#include <PubSubClient.h>

const char* ssid = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";
const char* mqtt_server = "REPLACE_WITH_YOUR_MQTT_BROKER_IP";

WiFiClient espClient;
PubSubClient client(espClient);

const int ledPin5 = 5;
const int ledPin4 = 4;

void setup_wifi() {
  delay(10);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) { delay(500); }
}

void callback(String topic, byte* message, unsigned int length) {
  String messageTemp;
  for (int i = 0; i < length; i++) { messageTemp += (char)message[i]; }
  
  if(topic=="office/workbench"){
      if(messageTemp == "true") digitalWrite(ledPin5, HIGH);
      else if(messageTemp == "false") digitalWrite(ledPin5, LOW);
  } else if(topic=="office/toplight"){
      if(messageTemp == "true") digitalWrite(ledPin4, HIGH);
      else if(messageTemp == "false") digitalWrite(ledPin4, LOW);
  }
}

void reconnect() {
  while (!client.connected()) {
    if (client.connect("ESP2_Office")) {
      client.subscribe("office/workbench");
      client.subscribe("office/toplight");              
    } else { delay(5000); }
  }
}

void setup(void) { 
  pinMode(ledPin5, OUTPUT);
  pinMode(ledPin4, OUTPUT);
  setup_wifi();
  client.setServer(mqtt_server, 1883);
  client.setCallback(callback);
}

void loop(void){   
  if (!client.connected()) { reconnect(); }
  if(!client.loop()) client.connect("ESP2_Office");
}