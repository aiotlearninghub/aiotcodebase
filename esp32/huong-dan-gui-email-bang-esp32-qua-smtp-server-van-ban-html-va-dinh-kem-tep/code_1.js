/*
  Hướng dẫn từ AIOT Learning Hub
  Gửi Email bằng ESP32 qua SMTP Server
*/
#include <Arduino.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>

#define ENABLE_SMTP
#define ENABLE_DEBUG
#include <ReadyMail.h>

// THAY THẾ THÔNG TIN WIFI CỦA BẠN
const char* ssid = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

// Cấu hình SMTP (Ví dụ cho GMAIL)
#define SMTP_HOST "smtp.gmail.com"
#define SMTP_PORT 465

// Thông tin người gửi, mật khẩu ứng dụng và tên hiển thị
#define AUTHOR_EMAIL "your-email@gmail.com"
#define AUTHOR_APP_PASS "YOUR_APP_PASSWORD"
#define AUTHOR_NAME "ESP32 AIOT Hub"

// Thông tin người nhận
#define RECIPIENT_EMAIL "recipient-email@gmail.com"
#define RECIPIENT_NAME "Người Nhận"

WiFiClientSecure ssl_client;
SMTPClient smtp(ssl_client);

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) delay(500);

  ssl_client.setInsecure(); // Bỏ qua kiểm tra chứng chỉ SSL để đơn giản hóa

  auto statusCallback = [](SMTPStatus status) {
    Serial.println(status.text);
  };

  smtp.connect(SMTP_HOST, SMTP_PORT, statusCallback);

  if (smtp.isConnected()) {
    smtp.authenticate(AUTHOR_EMAIL, AUTHOR_APP_PASS, readymail_auth_password);

    SMTPMessage msg;

    msg.headers.add(rfc822_from, String(AUTHOR_NAME) + " <" + AUTHOR_EMAIL + ">");
    msg.headers.add(rfc822_to, String(RECIPIENT_NAME) + " <" + RECIPIENT_EMAIL + ">");
    msg.headers.add(rfc822_subject, "Xin chào từ ESP32 AIOT Hub");
    
    // Gửi văn bản thuần (bỏ comment nếu dùng)
    // msg.text.body("Đây là tin nhắn dạng văn bản đơn giản.");
    
    // Gửi định dạng HTML
    msg.html.body("<html><body style='font-family: Arial;'><h1 style='color: blue;'>Chào bạn!</h1><p>Email này được gửi tự động từ <b>ESP32</b> thông qua AIOT Learning Hub.</p></body></html>");
     
    // Cấu hình thời gian NTP để email có dấu mốc thời gian chính xác
    const int gmtOffset_sec = 7 * 3600; // GMT+7 cho Việt Nam
    const int daylightOffset_sec = 0;

    configTime(gmtOffset_sec, daylightOffset_sec, "pool.ntp.org");
    while (time(nullptr) < 100000) delay(100);
    msg.timestamp = time(nullptr);

    smtp.send(msg);
  }
}

void loop() {
  // Không thực hiện gì trong vòng lặp để tránh gửi email liên tục
}