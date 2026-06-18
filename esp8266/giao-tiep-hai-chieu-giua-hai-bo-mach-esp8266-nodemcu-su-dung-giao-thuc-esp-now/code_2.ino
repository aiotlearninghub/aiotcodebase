#include <ESP8266WiFi.h>
#include <espnow.h>
#include <Adafruit_Sensor.h>
#include <DHT.h>

// THAY THẾ bằng địa chỉ MAC của bo mạch nhận dữ liệu
uint8_t broadcastAddress[] = {0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF};

// Chân kết nối cảm biến DHT
#define DHTPIN 5    

// Chọn loại cảm biến bạn sử dụng:
//#define DHTTYPE    DHT11     // DHT 11
#define DHTTYPE    DHT22     // DHT 22 (AM2302)
//#define DHTTYPE    DHT21     // DHT 21 (AM2301)

DHT dht(DHTPIN, DHTTYPE);

float temperature;
float humidity;
float incomingTemp;
float incomingHum;

const long interval = 10000; 
unsigned long previousMillis = 0;    

typedef struct struct_message {
    float temp;
    float hum;
} struct_message;

struct_message DHTReadings;
struct_message incomingReadings;

// Hàm gọi lại (Callback) khi dữ liệu được gửi đi
void OnDataSent(uint8_t *mac_addr, uint8_t sendStatus) {
  Serial.print("Trạng thái gửi gói tin: ");
  if (sendStatus == 0){
    Serial.println("Gửi thành công");
  }
  else{
    Serial.println("Gửi thất bại");
  }
}

// Hàm gọi lại khi nhận được dữ liệu
void OnDataRecv(uint8_t * mac, uint8_t *incomingData, uint8_t len) {
  memcpy(&incomingReadings, incomingData, sizeof(incomingReadings));
  Serial.print("Số bytes nhận được: ");
  Serial.println(len);
  incomingTemp = incomingReadings.temp;
  incomingHum = incomingReadings.hum;
}

void getReadings(){
  temperature = dht.readTemperature();
  if (isnan(temperature)){
    Serial.println("Lỗi đọc nhiệt độ từ DHT");
    temperature = 0.0;
  }
  humidity = dht.readHumidity();
  if (isnan(humidity)){
    Serial.println("Lỗi đọc độ ẩm từ DHT");
    humidity = 0.0;
  }
}

void printIncomingReadings(){
  Serial.println("DỮ LIỆU NHẬN ĐƯỢC:");
  Serial.print("Nhiệt độ: ");
  Serial.print(incomingTemp);
  Serial.println(" ºC");
  Serial.print("Độ ẩm: ");
  Serial.print(incomingHum);
  Serial.println(" %");
}
 
void setup() {
  Serial.begin(115200);
  dht.begin();
 
  WiFi.mode(WIFI_STA);
  WiFi.disconnect();

  if (esp_now_init() != 0) {
    Serial.println("Lỗi khởi tạo ESP-NOW");
    return;
  }

  esp_now_set_self_role(ESP_NOW_ROLE_COMBO);
  esp_now_register_send_cb(OnDataSent);
  esp_now_add_peer(broadcastAddress, ESP_NOW_ROLE_COMBO, 1, NULL, 0);
  esp_now_register_recv_cb(OnDataRecv);
}
 
void loop() {
  unsigned long currentMillis = millis();
  if (currentMillis - previousMillis >= interval) {
    previousMillis = currentMillis;

    getReadings();

    DHTReadings.temp = temperature;
    DHTReadings.hum = humidity;

    esp_now_send(broadcastAddress, (uint8_t *) &DHTReadings, sizeof(DHTReadings));
    printIncomingReadings();
  }
}