/*
  Hướng dẫn từ AIOT Learning Hub
  Hệ thống phát hiện chuyển động gửi thông báo qua Telegram sử dụng ESP8266 NodeMCU.
*/

#include <ESP8266WiFi.h>
#include <WiFiClientSecure.h>
#include <UniversalTelegramBot.h>
#include <ArduinoJson.h>

// Thay thế bằng thông tin WiFi của bạn
const char* ssid = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

// Token của Bot nhận được từ BotFather
#define BOTtoken "XXXXXXXXXX:XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX" 

// Chat ID cá nhân nhận được từ IDBot
#define CHAT_ID "XXXXXXXXXX"

X509List cert(TELEGRAM_CERTIFICATE_ROOT);
WiFiClientSecure client;
UniversalTelegramBot bot(BOTtoken, client);

const int motionSensor = 14; // Chân kết nối cảm biến PIR (GPIO 14 - D5)
bool motionDetected = false;

// Hàm ngắt khi phát hiện chuyển động
void ICACHE_RAM_ATTR detectsMovement() {
  motionDetected = true;
}

void setup() {
  Serial.begin(115200);
  configTime(0, 0, "pool.ntp.org");      // Lấy thời gian UTC qua NTP
  client.setTrustAnchors(&cert); // Thêm chứng chỉ root cho api.telegram.org

  // Cấu hình chân cảm biến PIR là INPUT_PULLUP
  pinMode(motionSensor, INPUT_PULLUP);
  // Thiết lập ngắt: khi tín hiệu từ cảm biến chuyển lên mức CAO (RISING) sẽ gọi hàm detectsMovement
  attachInterrupt(digitalPinToInterrupt(motionSensor), detectsMovement, RISING);

  // Kết nối WiFi
  Serial.print("Connecting Wifi: ");
  Serial.println(ssid);

  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED) {
    Serial.print(".");
    delay(500);
  }

  Serial.println("");
  Serial.println("WiFi connected");
  Serial.print("IP address: ");
  Serial.println(WiFi.localIP());

  // Gửi tin nhắn xác nhận bot đã khởi động
  bot.sendMessage(CHAT_ID, "Bot started up", "");
}

void loop() {
  if(motionDetected){
    bot.sendMessage(CHAT_ID, "Motion detected!!", "");
    Serial.println("Motion Detected");
    motionDetected = false; // Reset trạng thái để tiếp tục phát hiện lượt mới
  }
}