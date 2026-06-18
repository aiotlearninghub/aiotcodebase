#include <ESP8266WiFi.h>
#include <espnow.h>

// Cấu trúc dữ liệu phải khớp hoàn toàn với bộ gửi
typedef struct test_struct {
    int x;
    int y;
} test_struct;

test_struct myData;

// Hàm callback khi nhận được dữ liệu
void OnDataRecv(uint8_t * mac, uint8_t *incomingData, uint8_t len) {
  memcpy(&myData, incomingData, sizeof(myData));
  Serial.print("Bytes received: ");
  Serial.println(len);
  Serial.print("x: ");
  Serial.println(myData.x);
  Serial.print("y: ");
  Serial.println(myData.y);
  Serial.println();
}
 
void setup() {
  Serial.begin(115200);
  
  WiFi.mode(WIFI_STA);
  WiFi.disconnect();

  if (esp_now_init() != 0) {
    Serial.println("Error initializing ESP-NOW");
    return;
  }
  
  // Thiết lập vai trò là SLAVE để nhận dữ liệu
  esp_now_set_self_role(ESP_NOW_ROLE_SLAVE);
  esp_now_register_recv_cb(OnDataRecv);
}

void loop() {
  // Bộ nhận không cần làm gì trong vòng lặp, mọi thứ xử lý ở hàm OnDataRecv
}