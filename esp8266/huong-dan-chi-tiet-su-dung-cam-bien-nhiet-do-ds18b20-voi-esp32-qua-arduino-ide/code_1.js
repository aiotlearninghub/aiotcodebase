/*********
  AIOT Learning Hub
  Project: Single DS18B20 Temperature Sensor
*********/

#include <OneWire.h>
#include <DallasTemperature.h>

// GPIO nơi kết nối chân dữ liệu của DS18B20
const int oneWireBus = 4;     

// Thiết lập instance OneWire để giao tiếp với các thiết bị OneWire
OneWire oneWire(oneWireBus);

// Truyền tham chiếu oneWire cho cảm biến Dallas Temperature 
DallasTemperature sensors(&oneWire);

void setup() {
  // Khởi tạo Serial Monitor
  Serial.begin(115200);
  // Khởi tạo cảm biến DS18B20
  sensors.begin();
}

void loop() {
  sensors.requestTemperatures(); // Yêu cầu đo nhiệt độ
  float temperatureC = sensors.getTempCByIndex(0); // Lấy nhiệt độ Celsius tại chỉ số 0
  float temperatureF = sensors.getTempFByIndex(0); // Lấy nhiệt độ Fahrenheit tại chỉ số 0
  
  Serial.print(temperatureC);
  Serial.println("ºC");
  Serial.print(temperatureF);
  Serial.println("ºF");
  
  delay(5000); // Cập nhật mỗi 5 giây
}