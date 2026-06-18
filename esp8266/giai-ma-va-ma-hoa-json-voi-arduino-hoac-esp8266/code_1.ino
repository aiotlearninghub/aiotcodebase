#include <ArduinoJson.h>

// Sử dụng StaticJsonBuffer để cấp phát bộ nhớ tĩnh cho cây JsonObject
StaticJsonBuffer<200> jsonBuffer;

void setup() {
  Serial.begin(9600);
  
  char json[] = "{\"sensor\":\"gps\",\"time\":1351824120,\"data\":[48.756080,2.302038]}";
  
  // Giải mã chuỗi JSON thành đối tượng root
  JsonObject& root = jsonBuffer.parseObject(json);

  if(!root.success()) {
    Serial.println("Giải mã thất bại!");
    return;
  }

  // Trích xuất dữ liệu từ đối tượng root
  const char* sensor = root["sensor"];
  long time = root["time"];
  double latitude = root["data"][0];
  double longitude = root["data"][1];

  Serial.print("Sensor: "); Serial.println(sensor);
  Serial.print("Time: "); Serial.println(time);
}

void loop() {}