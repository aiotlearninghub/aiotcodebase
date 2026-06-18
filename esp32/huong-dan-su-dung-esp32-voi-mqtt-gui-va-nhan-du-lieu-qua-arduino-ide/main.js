/*********
  AIOT Learning Hub - ESP32 MQTT Project
*********/

#include <WiFi.h>
#include <PubSubClient.h>
#include <Wire.h>
#include <Adafruit_BME280.h>
#include <Adafruit_Sensor.h>

// Thay thế bằng SSID và Password WiFi của bạn
const char* ssid = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

// Địa chỉ IP của MQTT Broker (Raspberry Pi)
const char* mqtt_server = "YOUR_MQTT_BROKER_IP_ADDRESS";

WiFiClient espClient;
PubSubClient client(espClient);
long lastMsg = 0;
char msg[50];
int value = 0;

Adafruit_BME280 bme; // I2C
float temperature = 0;
float humidity = 0;

// Chân điều khiển LED
const int ledPin = 4;

void setup() {
  Serial.begin(115200);
  
  if (!bme.begin(0x76)) {
    Serial.println("Không tìm thấy cảm biến BME280, vui lòng kiểm tra lại dây nối!");
    while (1);
  }
  setup_wifi();
  client.setServer(mqtt_server, 1883);
  client.setCallback(callback);

  pinMode(ledPin, OUTPUT);
}

void setup_wifi() {
  delay(10);
  Serial.println();
  Serial.print("Đang kết nối tới ");
  Serial.println(ssid);

  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("");
  Serial.println("WiFi đã kết nối");
  Serial.println("Địa chỉ IP: ");
  Serial.println(WiFi.localIP());
}

void callback(char* topic, byte* message, unsigned int length) {
  Serial.print("Tin nhắn đến trên chủ đề: ");
  Serial.print(topic);
  Serial.print(". Nội dung: ");
  String messageTemp;
  
  for (int i = 0; i < length; i++) {
    Serial.print((char)message[i]);
    messageTemp += (char)message[i];
  }
  Serial.println();

  // Điều khiển LED dựa trên chủ đề esp32/output
  if (String(topic) == "esp32/output") {
    Serial.print("Thay đổi trạng thái đầu ra thành ");
    if(messageTemp == "on"){
      Serial.println("ON");
      digitalWrite(ledPin, HIGH);
    }
    else if(messageTemp == "off"){
      Serial.println("OFF");
      digitalWrite(ledPin, LOW);
    }
  }
}

void reconnect() {
  while (!client.connected()) {
    Serial.print("Đang thử kết nối MQTT...");
    if (client.connect("ESP32Client")) {
      Serial.println("Kết nối thành công");
      // Đăng ký nhận tin nhắn từ chủ đề điều khiển LED
      client.subscribe("esp32/output");
    } else {
      Serial.print("Thất bại, rc=");
      Serial.print(client.state());
      Serial.println(" thử lại sau 5 giây");
      delay(5000);
    }
  }
}

void loop() {
  if (!client.connected()) {
    reconnect();
  }
  client.loop();

  long now = millis();
  if (now - lastMsg > 5000) { // Gửi dữ liệu mỗi 5 giây
    lastMsg = now;
    
    temperature = bme.readTemperature();   
    char tempString[8];
    dtostrf(temperature, 1, 2, tempString);
    Serial.print("Nhiệt độ: ");
    Serial.println(tempString);
    client.publish("esp32/temperature", tempString);

    humidity = bme.readHumidity();
    char humString[8];
    dtostrf(humidity, 1, 2, humString);
    Serial.print("Độ ẩm: ");
    Serial.println(humString);
    client.publish("esp32/humidity", humString);
  }
}