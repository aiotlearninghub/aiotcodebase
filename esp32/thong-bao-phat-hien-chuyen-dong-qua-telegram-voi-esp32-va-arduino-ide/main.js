/*
  Hướng dẫn bởi AIOT Learning Hub
  Dự án: Thông báo phát hiện chuyển động qua Telegram với ESP32
*/

#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <UniversalTelegramBot.h>
#include <ArduinoJson.h>

// Thay thế bằng thông tin mạng WiFi của bạn
const char* ssid = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

// Token Bot nhận được từ BotFather
#define BOTtoken "XXXXXXXXXX:XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX" 

// User ID nhận được từ IDBot
#define CHAT_ID "XXXXXXXXXX"

WiFiClientSecure client;
UniversalTelegramBot bot(BOTtoken, client);

const int motionSensor = 27; // Chân GPIO kết nối với cảm biến PIR
bool motionDetected = false;

// Hàm ngắt khi phát hiện chuyển động
void IRAM_ATTR detectsMovement() {
  motionDetected = true;
}

void setup() {
  Serial.begin(115200);

  // Cấu hình chân cảm biến là INPUT_PULLUP
  pinMode(motionSensor, INPUT_PULLUP);
  // Thiết lập ngắt (interrupt), gọi hàm detectsMovement khi tín hiệu chuyển từ LOW lên HIGH (RISING)
  attachInterrupt(digitalPinToInterrupt(motionSensor), detectsMovement, RISING);

  // Kết nối WiFi
  Serial.print("Connecting Wifi: ");
  Serial.println(ssid);

  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  client.setCACert(TELEGRAM_CERTIFICATE_ROOT); // Thêm chứng chỉ root cho api.telegram.org
  
  while (WiFi.status() != WL_CONNECTED) {
    Serial.print(".");
    delay(500);
  }

  Serial.println("");
  Serial.println("WiFi connected");
  Serial.print("IP address: ");
  Serial.println(WiFi.localIP());

  // Gửi tin nhắn báo hiệu bot đã hoạt động
  bot.sendMessage(CHAT_ID, "Bot started up", "");
}

void loop() {
  if(motionDetected){
    bot.sendMessage(CHAT_ID, "Motion detected!!", "");
    Serial.println("Motion Detected");
    motionDetected = false; // Reset trạng thái để chờ lần phát hiện tiếp theo
  }
}