#include <esp_now.h>
#include <WiFi.h>

// THAY THẾ BẰNG ĐỊA CHỈ MAC CỦA BOARD THU
uint8_t broadcastAddress[] = {0x30, 0xAE, 0xA4, 0x15, 0xC7, 0xFC};

// Cấu trúc dữ liệu gửi đi - Phải khớp hoàn toàn với cấu trúc ở board thu
typedef struct struct_message {
    int id; // ID duy nhất cho mỗi board gửi
    int x;
    int y;
} struct_message;

struct_message myData;
esp_now_peer_info_t peerInfo;

// Hàm callback khi dữ liệu được gửi đi
void OnDataSent(const uint8_t *mac_addr, esp_now_send_status_t status) {
  Serial.print("\r\nLast Packet Send Status:\t");
  Serial.println(status == ESP_NOW_SEND_SUCCESS ? "Delivery Success" : "Delivery Fail");
}
 
void setup() {
  Serial.begin(115200);

  WiFi.mode(WIFI_STA);

  if (esp_now_init() != ESP_OK) {
    Serial.println("Error initializing ESP-NOW");
    return;
  }

  esp_now_register_send_cb(esp_now_send_cb_t(OnDataSent));
  
  memcpy(peerInfo.peer_addr, broadcastAddress, 6);
  peerInfo.channel = 0;  
  peerInfo.encrypt = false;
  
  if (esp_now_add_peer(&peerInfo) != ESP_OK){
    Serial.println("Failed to add peer");
    return;
  }
}
 
void loop() {
  // Gán ID riêng cho mỗi board (Thay đổi số này thành 1, 2, 3... tương ứng)
  myData.id = 1; 
  myData.x = random(0,50);
  myData.y = random(0,50);

  esp_err_t result = esp_now_send(broadcastAddress, (uint8_t *) &myData, sizeof(myData));
   
  if (result == ESP_OK) {
    Serial.println("Sent with success");
  }
  else {
    Serial.println("Error sending the data");
  }
  delay(10000); // Gửi mỗi 10 giây
}