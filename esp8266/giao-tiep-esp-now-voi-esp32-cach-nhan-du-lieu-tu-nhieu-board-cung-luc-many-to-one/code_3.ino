#include <esp_now.h>
#include <WiFi.h>

// Cấu trúc nhận dữ liệu - Phải khớp hoàn toàn với board gửi
typedef struct struct_message {
  int id;
  int x;
  int y;
}struct_message;

struct_message myData;

// Tạo các biến lưu trữ cho từng board
struct_message board1;
struct_message board2;
struct_message board3;

// Gom tất cả vào một mảng để dễ quản lý
struct_message boardsStruct[3] = {board1, board2, board3};

// Hàm callback chạy khi nhận được dữ liệu
void OnDataRecv(const uint8_t * mac_addr, const uint8_t *incomingData, int len) {
  char macStr[18];
  Serial.print("Packet received from: ");
  snprintf(macStr, sizeof(macStr), "%02x:%02x:%02x:%02x:%02x:%02x",
           mac_addr[0], mac_addr[1], mac_addr[2], mac_addr[3], mac_addr[4], mac_addr[5]);
  Serial.println(macStr);
  
  memcpy(&myData, incomingData, sizeof(myData));
  Serial.printf("Board ID %u: %u bytes\n", myData.id, len);

  // Cập nhật dữ liệu vào mảng tương ứng (ID bắt đầu từ 1 nên trừ đi 1 để lấy index mảng)
  boardsStruct[myData.id-1].x = myData.x;
  boardsStruct[myData.id-1].y = myData.y;

  Serial.printf("x value: %d \n", boardsStruct[myData.id-1].x);
  Serial.printf("y value: %d \n", boardsStruct[myData.id-1].y);
  Serial.println();
}
 
void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);

  if (esp_now_init() != ESP_OK) {
    Serial.println("Error initializing ESP-NOW");
    return;
  }
  
  esp_now_register_recv_cb(esp_now_recv_cb_t(OnDataRecv));
}
 
void loop() {
  // Bạn có thể truy cập dữ liệu bất cứ lúc nào, ví dụ:
  // int valX = boardsStruct[0].x; // Lấy giá trị x của board 1
  delay(10000);  
}