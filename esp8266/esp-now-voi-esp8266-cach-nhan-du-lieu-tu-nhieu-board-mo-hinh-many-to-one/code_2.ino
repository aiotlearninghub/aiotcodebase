#include <ESP8266WiFi.h>
#include <espnow.h>

// THAY THẾ BẰNG ĐỊA CHỈ MAC CỦA BOARD NHẬN
uint8_t broadcastAddress[] = {0x5C, 0xCF, 0x7F, 0x99, 0xA1, 0x70};

// Thiết lập ID cho board (Board gửi 1 = ID 1, Board gửi 2 = ID 2, ...)
#define BOARD_ID 1

// Cấu trúc dữ liệu để gửi - Phải trùng khớp với cấu trúc bên bộ nhận
typedef struct struct_message {
    int id;
    int x;
    int y;
} struct_message;

// Tạo biến myData kiểu struct_message để lưu giá trị cần gửi
struct_message myData;

unsigned long lastTime = 0;
unsigned long timerDelay = 10000;

// Hàm callback khi dữ liệu được gửi đi
void OnDataSent(uint8_t *mac_addr, uint8_t sendStatus) {
  Serial.print("\r\nLast Packet Send Status: ");
  if (sendStatus == 0){
    Serial.println("Delivery success");
  }
  else{
    Serial.println("Delivery fail");
  }
}
 
void setup() {
  // Khởi tạo Serial Monitor
  Serial.begin(115200);
 
  // Thiết lập thiết bị là Wi-Fi Station và ngắt kết nối Wi-Fi
  WiFi.mode(WIFI_STA);
  WiFi.disconnect();

  // Khởi tạo ESP-NOW
  if (esp_now_init() != 0) {
    Serial.println("Error initializing ESP-NOW");
    return;
  } 
  // Thiết lập vai trò cho board là CONTROLLER (Bộ điều khiển/Gửi)
  esp_now_set_self_role(ESP_NOW_ROLE_CONTROLLER);

  // Đăng ký hàm callback để theo dõi trạng thái gửi gói tin
  esp_now_register_send_cb(OnDataSent);
  
  // Thêm thiết bị nhận (peer) vào danh sách
  esp_now_add_peer(broadcastAddress, ESP_NOW_ROLE_SLAVE, 1, NULL, 0);

}
 
void loop() {
  if ((millis() - lastTime) > timerDelay) {
    // Gán giá trị để gửi
    myData.id = BOARD_ID;
    myData.x = random(1, 50);
    myData.y = random(1, 50);

    // Gửi tin nhắn qua ESP-NOW
    esp_now_send(0, (uint8_t *) &myData, sizeof(myData));
    lastTime = millis();
  }
}