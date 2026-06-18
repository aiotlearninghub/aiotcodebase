/*********
  AIOT Learning Hub Project
*********/

#include <ESP8266WiFi.h>
#include <PubSubClient.h>
#include "Nextion.h"
#include <RCSwitch.h>

const char* ssid = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";
const char* mqtt_server = "REPLACE_WITH_YOUR_MQTT_BROKER_IP";

WiFiClient espClient;
PubSubClient client(espClient);
RCSwitch mySwitch = RCSwitch();

NexButton b0on = NexButton(0, 2, "b0on");
NexButton b0off = NexButton(0, 4, "b0off");
NexButton b1on = NexButton(0, 8, "b1on");
NexButton b1off = NexButton(0, 9, "b1off");
NexButton b2on = NexButton(0, 10, "b2on");
NexButton b2off = NexButton(0, 11, "b2off");
NexButton b3on = NexButton(0, 12, "b3on");
NexButton b3off = NexButton(0, 13, "b3off");

NexTouch *nex_listen_list[] = {
  &b0on, &b0off, &b1on, &b1off, &b2on, &b2off, &b3on, &b3off, NULL
};

void b0onPushCallback(void *ptr) { client.publish("office/workbench/buttonState", "true"); }
void b0offPushCallback(void *ptr) { client.publish("office/workbench/buttonState", "false"); }
void b1onPushCallback(void *ptr) { client.publish("office/toplight/buttonState", "true"); }
void b1offPushCallback(void *ptr) { client.publish("office/toplight/buttonState", "false"); }
void b2onPushCallback(void *ptr) { client.publish("office/outlet1/buttonState", "true"); }
void b2offPushCallback(void *ptr) { client.publish("office/outlet1/buttonState", "false"); }
void b3onPushCallback(void *ptr) { client.publish("office/outlet2/buttonState", "true"); }
void b3offPushCallback(void *ptr) { client.publish("office/outlet2/buttonState", "false"); }

void setup_wifi() {
  delay(10);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) { delay(500); }
}

void callback(String topic, byte* message, unsigned int length) {
  String messageTemp;
  for (int i = 0; i < length; i++) { messageTemp += (char)message[i]; }
  
  if(topic=="office/outlet1"){
      if(messageTemp == "true") mySwitch.send(4527445, 24);
      else if(messageTemp == "false") mySwitch.send(4527444, 24);
  } else if(topic=="office/outlet2"){
      if(messageTemp == "true") mySwitch.send(4539733, 24);
      else if(messageTemp == "false") mySwitch.send(4539732, 24);
  }
}

void reconnect() {
  while (!client.connected()) {
    if(client.connect("ESP1_Office")) {
      client.subscribe("office/outlet1");  
      client.subscribe("office/outlet2");             
    } else { delay(5000); }
  }
}

void setup(void) {    
  nexInit();
  b0on.attachPush(b0onPushCallback, &b0on);
  b0off.attachPush(b0offPushCallback, &b0off);
  b1on.attachPush(b1onPushCallback, &b1on);
  b1off.attachPush(b1offPushCallback, &b1off);
  b2on.attachPush(b2onPushCallback, &b2on);
  b2off.attachPush(b2offPushCallback, &b2off);
  b3on.attachPush(b3onPushCallback, &b3on);
  b3off.attachPush(b3offPushCallback, &b3off);
    
  setup_wifi();
  client.setServer(mqtt_server, 1883);
  client.setCallback(callback); 
  mySwitch.enableTransmit(5);
  mySwitch.setPulseLength(REPLACE_WITH_YOUR_PULSE_LENGTH);
  mySwitch.setProtocol(REPLACE_WITH_YOUR_PROTOCOL);
  mySwitch.setRepeatTransmit(20);
}

void loop(void){   
  nexLoop(nex_listen_list);
  if (!client.connected()) { reconnect(); }
  if(!client.loop()) client.connect("ESP1_Office");
}