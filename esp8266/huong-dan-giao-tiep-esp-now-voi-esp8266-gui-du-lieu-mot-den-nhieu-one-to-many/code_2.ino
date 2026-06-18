#include <ESP8266WiFi.h>
#include <espnow.h>

// THAY THẾ BẰNG ĐỊA CHỈ MAC CỦA BỘ NHẬN
uint8_t broadcastAddress1[] = {0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF};
uint8_t broadcastAddress2[] = {0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF};

// Cấu trúc dữ liệu gửi đi (Phải trùng khớp với bộ nhận)
typedef struct test_struct {
    int x;
    int y;
} test_struct;

test_struct test;

unsigned long lastTime = 0;  
unsigned long timerDelay = 2000; // Gửi mỗi 2 giây

// Hàm gọi lại (callback) khi dữ liệu được gửi đi
void OnDataSent(uint8_t *mac_addr, uint8_t sendStatus) {
  char macStr[18];
  Serial.print("Packet to:");
  snprintf(macStr, sizeof(macStr), "%02x:%02x:%02x:%02x:%02x:%02x",
         mac_addr[0], mac_addr[1], mac_addr[2], mac_addr[3], mac_addr[4], mac_addr[5]);
  Serial.print(macStr);
  Serial.print(" send status: ");
  if (sendStatus == 0){
    Serial.println("Delivery success");
  }
  else{
    Serial.println("Delivery fail");
  }
}
 
void setup() {
  Serial.begin(115200);
 
  WiFi.mode(WIFI_STA);
  WiFi.disconnect();

  if (esp_now_init() != 0) {
    Serial.println("Error initializing ESP-NOW");
    return;
  }

  esp_now_set_self_role(ESP_NOW_ROLE_CONTROLLER);
  esp_now_register_send_cb(OnDataSent);
  
  // Đăng ký các thiết bị nhận (peers)
  esp_now_add_peer(broadcastAddress1, ESP_NOW_ROLE_SLAVE, 1, NULL, 0);
  esp_now_add_peer(broadcastAddress2, ESP_NOW_ROLE_SLAVE, 1, NULL, 0);
}
 
void loop() {
  if ((millis() - lastTime) > timerDelay) {
    test.x = random(1, 50);
    test.y = random(1, 50);

    // Gửi cùng một thông điệp cho TẤT CẢ các peer đã đăng ký bằng cách truyền tham số là 0
    esp_now_send(0, (uint8_t *) &test, sizeof(test));

    lastTime = millis();
  }
}