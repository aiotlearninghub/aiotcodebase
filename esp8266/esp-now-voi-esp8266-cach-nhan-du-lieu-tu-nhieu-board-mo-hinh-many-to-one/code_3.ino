#include <ESP8266WiFi.h>
#include <espnow.h>

// Cấu trúc dữ liệu để nhận - Phải trùng khớp hoàn toàn với bộ gửi
typedef struct struct_message {
    int id;
    int x;
    int y;
} struct_message;

struct_message myData;

// Tạo cấu trúc lưu trữ riêng cho từng board (ví dụ 2 board)
struct_message board1;
struct_message board2;

// Tạo mảng chứa tất cả các cấu trúc trên
struct_message boardsStruct[2] = {board1, board2};

// Hàm callback được gọi khi nhận được dữ liệu
void OnDataRecv(uint8_t * mac_addr, uint8_t *incomingData, uint8_t len) {
  char macStr[18];
  Serial.print("Packet received from: ");
  snprintf(macStr, sizeof(macStr), "%02x:%02x:%02x:%02x:%02x:%02x",
           mac_addr[0], mac_addr[1], mac_addr[2], mac_addr[3], mac_addr[4], mac_addr[5]);
  Serial.println(macStr);
  
  // Sao chép dữ liệu nhận được vào biến myData
  memcpy(&myData, incomingData, sizeof(myData));
  
  Serial.printf("Board ID %u: %u bytes\n", myData.id, len);
  
  // Cập nhật giá trị vào mảng boardsStruct dựa trên ID (ID-1 vì mảng bắt đầu từ 0)
  boardsStruct[myData.id-1].x = myData.x;
  boardsStruct[myData.id-1].y = myData.y;
  
  Serial.printf("x value: %d \n", boardsStruct[myData.id-1].x);
  Serial.printf("y value: %d \n", boardsStruct[myData.id-1].y);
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
  
  // Thiết lập vai trò cho board là SLAVE (Bộ nhận)
  esp_now_set_self_role(ESP_NOW_ROLE_SLAVE);
  
  // Đăng ký hàm callback khi có dữ liệu đến
  esp_now_register_recv_cb(OnDataRecv);
}

void loop(){
  // Bạn có thể truy cập giá trị của bất kỳ board nào tại đây, ví dụ:
  // int valX = boardsStruct[0].x; // Lấy giá trị x của Board 1
}