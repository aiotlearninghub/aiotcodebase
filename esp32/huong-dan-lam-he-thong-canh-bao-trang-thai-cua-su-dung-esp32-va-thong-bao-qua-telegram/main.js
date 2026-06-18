/* 
  Project: ESP32 Door Status Monitor with Telegram Notifications
  Developed for AIOT Learning Hub
*/

#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <UniversalTelegramBot.h>
#include <ArduinoJson.h>

// Cấu hình chân GPIO cho công tắc từ và LED
const int reedSwitch = 4;
const int led = 2; // LED tích hợp trên board ESP32 (tùy chọn)

// Biến phát hiện thay đổi trạng thái cửa
bool changeState = false;

// Lưu trạng thái hiện tại của cửa (1=mở, 0=đóng)
bool state;
String doorState;

// Biến hỗ trợ chống rung cho nút nhấn/công tắc
unsigned long previousMillis = 0; 
const long interval = 1500;

// Thay thế bằng thông tin Wi-Fi của bạn
const char* ssid = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

// Token nhận được từ BotFather
#define BOTtoken "XXXXXXXXXX:XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX" 

// Chat ID nhận được từ @myidbot
#define CHAT_ID "XXXXXXXXXX"

WiFiClientSecure client;
UniversalTelegramBot bot(BOTtoken, client);

// Hàm ngắt chạy khi trạng thái cửa thay đổi
ICACHE_RAM_ATTR void changeDoorStatus() {
  Serial.println("State changed");
  changeState = true;
}

void setup() {
  // Mở cổng Serial để debug
  Serial.begin(115200);  

  // Cấu hình chân đọc trạng thái cửa
  pinMode(reedSwitch, INPUT_PULLUP);
  state = digitalRead(reedSwitch);

  // Cấu hình LED thông báo
  pinMode(led, OUTPUT);
  digitalWrite(led, !state);
  
  // Thiết lập ngắt cho chân reedSwitch, chế độ CHANGE (thay đổi mức logic)
  attachInterrupt(digitalPinToInterrupt(reedSwitch), changeDoorStatus, CHANGE);

  // Kết nối Wi-Fi
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  client.setCACert(TELEGRAM_CERTIFICATE_ROOT); // Thêm chứng chỉ gốc cho api.telegram.org
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("");
  Serial.println("WiFi connected");  

  bot.sendMessage(CHAT_ID, "Bot started up", "");
}

void loop() {
  if (changeState){
    unsigned long currentMillis = millis();
    // Kiểm tra khoảng thời gian giữa 2 lần thay đổi để tránh báo giả (debounce)
    if(currentMillis - previousMillis >= interval) {
      previousMillis = currentMillis;
      
      // Đảo trạng thái cửa
        state = !state;
        if(state) {
          doorState = "closed";
        }
        else{
          doorState = "open";
        }
        digitalWrite(led, !state);
        changeState = false;
        Serial.println(state);
        Serial.println(doorState);
        
        // Gửi thông báo qua Telegram Bot
        bot.sendMessage(CHAT_ID, "The door is " + doorState, "");
    }  
  }
}