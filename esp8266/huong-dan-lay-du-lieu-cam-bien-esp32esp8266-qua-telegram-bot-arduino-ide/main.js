/*
  Hướng dẫn bởi AIOT Learning Hub
  Yêu cầu giá trị cảm biến qua Telegram cho ESP32/ESP8266
*/

#ifdef ESP32
  #include <WiFi.h>
#else
  #include <ESP8266WiFi.h>
#endif
#include <WiFiClientSecure.h>
#include <UniversalTelegramBot.h> 
#include <ArduinoJson.h>
#include <Adafruit_BME280.h>
#include <Adafruit_Sensor.h>

// Thay thế bằng thông tin WiFi của bạn
const char* ssid = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

// Nhập Chat ID lấy từ @myidbot
#define CHAT_ID "XXXXXXXXXX"

// Nhập Bot Token lấy từ @BotFather
#define BOTtoken "XXXXXXXXXX:XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"  

#ifdef ESP8266
  X509List cert(TELEGRAM_CERTIFICATE_ROOT);
#endif

WiFiClientSecure client;
UniversalTelegramBot bot(BOTtoken, client);

// Kiểm tra tin nhắn mới mỗi 1 giây
int botRequestDelay = 1000;
unsigned long lastTimeBotRan;

Adafruit_BME280 bme;         

// Hàm đọc dữ liệu từ BME280 và trả về chuỗi String
String getReadings(){
  float temperature, humidity;
  temperature = bme.readTemperature();
  humidity = bme.readHumidity();
  String message = "Nhiệt độ: " + String(temperature) + " ºC \n";
  message += "Độ ẩm: " + String (humidity) + " % \n";
  return message;
}

// Hàm xử lý các tin nhắn mới nhận được từ Bot
void handleNewMessages(int numNewMessages) {
  Serial.println("handleNewMessages");
  Serial.println(String(numNewMessages));

  for (int i=0; i<numNewMessages; i++) {
    String chat_id = String(bot.messages[i].chat_id);
    if (chat_id != CHAT_ID){
      bot.sendMessage(chat_id, "Người dùng không hợp lệ", "");
      continue;
    }
    
    String text = bot.messages[i].text;
    Serial.println(text);

    String from_name = bot.messages[i].from_name;

    if (text == "/start") {
      String welcome = "Chào mừng, " + from_name + ".\n";
      welcome += "Sử dụng lệnh sau để lấy dữ liệu cảm biến hiện tại:\n\n";
      welcome += "/readings \n";
      bot.sendMessage(chat_id, welcome, "");
    }

    if (text == "/readings") {
      String readings = getReadings();
      bot.sendMessage(chat_id, readings, "");
    }  
  }
}

void setup() {
  Serial.begin(115200);

  #ifdef ESP8266
    configTime(0, 0, "pool.ntp.org");      // Lấy giờ UTC qua NTP
    client.setTrustAnchors(&cert); // Thêm chứng chỉ gốc cho api.telegram.org
  #endif
  
  // Khởi tạo cảm biến BME280 (Địa chỉ I2C mặc định thường là 0x76)
  if (!bme.begin(0x76)) {
    Serial.println("Không tìm thấy cảm biến BME280, vui lòng kiểm tra dây nối!");
    while (1);
  }
  
  // Kết nối WiFi
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  #ifdef ESP32
    client.setCACert(TELEGRAM_CERTIFICATE_ROOT); // Thêm chứng chỉ gốc cho api.telegram.org
  #endif
  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.println("Đang kết nối WiFi..");
  }
  Serial.println("Địa chỉ IP cục bộ:");
  Serial.println(WiFi.localIP());
}

void loop() {
  if (millis() > lastTimeBotRan + botRequestDelay)  {
    int numNewMessages = bot.getUpdates(bot.last_message_received + 1);

    while(numNewMessages) {
      Serial.println("Nhận được phản hồi");
      handleNewMessages(numNewMessages);
      numNewMessages = bot.getUpdates(bot.last_message_received + 1);
    }
    lastTimeBotRan = millis();
  }
}