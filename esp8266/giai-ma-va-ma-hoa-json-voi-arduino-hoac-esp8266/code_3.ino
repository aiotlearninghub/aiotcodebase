#include <ArduinoJson.h>

StaticJsonBuffer<200> jsonBuffer;

void setup() {
  Serial.begin(9600);

  JsonObject& root = jsonBuffer.createObject();
  root["sensor"] = "gps";
  root["time"] = 1351824120;

  JsonArray& data = root.createNestedArray("data");
  data.add(48.756080);
  data.add(2.302038);

  root.printTo(Serial); // In chuỗi JSON ra Serial monitor để kiểm tra
}

void loop() {}