/*********
  AIOT Learning Hub - Hướng dẫn DS18B20 cho ESP8266
*********/

#include <OneWire.h>
#include <DallasTemperature.h>

// Chân GPIO kết nối với DS18B20
const int oneWireBus = 4;     

// Thiết lập đối tượng OneWire để giao tiếp với các thiết bị OneWire
OneWire oneWire(oneWireBus);

// Truyền tham chiếu oneWire cho cảm biến Dallas Temperature 
DallasTemperature sensors(&oneWire);

void setup() {
  // Khởi tạo Serial Monitor
  Serial.begin(115200);
  // Khởi động cảm biến DS18B20
  sensors.begin();
}

void loop() {
  sensors.requestTemperatures(); // Yêu cầu cảm biến đo nhiệt độ
  float temperatureC = sensors.getTempCByIndex(0); // Lấy nhiệt độ Celsius của cảm biến thứ nhất (index 0)
  float temperatureF = sensors.getTempFByIndex(0); // Lấy nhiệt độ Fahrenheit
  
  Serial.print(temperatureC);
  Serial.println("ºC");
  Serial.print(temperatureF);
  Serial.println("ºF");
  delay(5000);
}