/*
  Dự án xây dựng tại AIOT Learning Hub
  Truyền dữ liệu BME680 qua MQTT bằng ESP8266
*/

#include <ESP8266WiFi.h>
#include <Ticker.h>
#include <AsyncMqttClient.h>
#include <Wire.h>
#include <SPI.h>
#include <Adafruit_Sensor.h>
#include "Adafruit_BME680.h"

#define WIFI_SSID "REPLACE_WITH_YOUR_SSID"
#define WIFI_PASSWORD "REPLACE_WITH_YOUR_PASSWORD"

// Raspberry Pi Mosquitto MQTT Broker
#define MQTT_HOST IPAddress(192, 168, 1, XXX)
// Đối với broker cloud, hãy nhập domain name
//#define MQTT_HOST "example.com"
#define MQTT_PORT 1883

// Các Topic MQTT để gửi dữ liệu
#define MQTT_PUB_TEMP "esp/bme680/temperature"
#define MQTT_PUB_HUM  "esp/bme680/humidity"
#define MQTT_PUB_PRES "esp/bme680/pressure"
#define MQTT_PUB_GAS  "esp/bme680/gas"

Adafruit_BME680 bme; // Sử dụng I2C

// Biến lưu trữ giá trị cảm biến
float temperature;
float humidity;
float pressure;
float gasResistance;

AsyncMqttClient mqttClient;
Ticker mqttReconnectTimer;

WiFiEventHandler wifiConnectHandler;
WiFiEventHandler wifiDisconnectHandler;
Ticker wifiReconnectTimer;

unsigned long previousMillis = 0;   // Lưu thời điểm cuối cùng gửi dữ liệu
const long interval = 10000;        // Khoảng thời gian gửi (10 giây)

void getBME680Readings(){
  unsigned long endTime = bme.beginReading();
  if (endTime == 0) {
    Serial.println(F("Không thể bắt đầu đọc cảm biến :("));
    return;
  }
  if (!bme.endReading()) {
    Serial.println(F("Không thể hoàn tất việc đọc :("));
    return;
  }
  temperature = bme.temperature;
  pressure = bme.pressure / 100.0;
  humidity = bme.humidity;
  gasResistance = bme.gas_resistance / 1000.0;
}

void connectToWifi() {
  Serial.println("Đang kết nối Wi-Fi...");
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
}

void onWifiConnect(const WiFiEventStationModeGotIP& event) {
  Serial.println("Đã kết nối Wi-Fi.");
  connectToMqtt();
}

void onWifiDisconnect(const WiFiEventStationModeDisconnected& event) {
  Serial.println("Mất kết nối Wi-Fi.");
  mqttReconnectTimer.detach(); 
  wifiReconnectTimer.once(2, connectToWifi);
}

void connectToMqtt() {
  Serial.println("Đang kết nối tới MQTT Broker...");
  mqttClient.connect();
}

void onMqttConnect(bool sessionPresent) {
  Serial.println("Đã kết nối thành công với MQTT.");
  Serial.print("Session present: ");
  Serial.println(sessionPresent);
}

void onMqttDisconnect(AsyncMqttClientDisconnectReason reason) {
  Serial.println("Ngắt kết nối MQTT.");

  if (WiFi.isConnected()) {
    mqttReconnectTimer.once(2, connectToMqtt);
  }
}

void onMqttPublish(uint16_t packetId) {
  Serial.print("Đã gửi dữ liệu thành công. ");
  Serial.print("packetId: ");
  Serial.println(packetId);
}

void setup() {
  Serial.begin(115200);
  Serial.println();

  if (!bme.begin()) {
    Serial.println(F("Không tìm thấy cảm biến BME680, vui lòng kiểm tra dây nối!"));
    while (1);
  }
  
  wifiConnectHandler = WiFi.onStationModeGotIP(onWifiConnect);
  wifiDisconnectHandler = WiFi.onStationModeDisconnected(onWifiDisconnect);
  
  mqttClient.onConnect(onMqttConnect);
  mqttClient.onDisconnect(onMqttDisconnect);
  mqttClient.onPublish(onMqttPublish);
  mqttClient.setServer(MQTT_HOST, MQTT_PORT);
  
  // Nếu Broker yêu cầu user/pass, hãy bỏ comment dòng dưới:
  // mqttClient.setCredentials("USERNAME", "PASSWORD");
  
  connectToWifi();
  
  // Cấu hình cảm biến BME680
  bme.setTemperatureOversampling(BME680_OS_8X);
  bme.setHumidityOversampling(BME680_OS_2X);
  bme.setPressureOversampling(BME680_OS_4X);
  bme.setIIRFilterSize(BME680_FILTER_SIZE_3);
  bme.setGasHeater(320, 150); // 320*C trong 150 ms
}

void loop() {
  unsigned long currentMillis = millis();
  if (currentMillis - previousMillis >= interval) {
    previousMillis = currentMillis;
    
    getBME680Readings();
    Serial.println();
    Serial.printf("Temperature = %.2f ºC \n", temperature);
    Serial.printf("Humidity = %.2f % \n", humidity);
    Serial.printf("Pressure = %.2f hPa \n", pressure);
    Serial.printf("Gas Resistance = %.2f KOhm \n", gasResistance);
    
    // Gửi dữ liệu lên các topic tương ứng với QoS 1
    mqttClient.publish(MQTT_PUB_TEMP, 1, true, String(temperature).c_str());
    mqttClient.publish(MQTT_PUB_HUM, 1, true, String(humidity).c_str());
    mqttClient.publish(MQTT_PUB_PRES, 1, true, String(pressure).c_str());
    mqttClient.publish(MQTT_PUB_GAS, 1, true, String(gasResistance).c_str());
  }
}