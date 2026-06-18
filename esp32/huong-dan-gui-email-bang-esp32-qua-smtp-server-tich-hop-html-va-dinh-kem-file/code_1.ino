#include <Arduino.h>
#include <WiFi.h>
#include <ESP_Mail_Client.h>

// Thông tin WiFi
#define WIFI_SSID "Tên_WiFi_Của_Bạn"
#define WIFI_PASSWORD "Mật_Khẩu_WiFi"

// Thông tin SMTP Server
#define SMTP_HOST "smtp.gmail.com"
#define SMTP_PORT 465 // Cổng cho SSL

// Thông tin tài khoản gửi
#define AUTHOR_EMAIL "email_cua_ban@gmail.com"
#define AUTHOR_PASSWORD "mat_khau_ung_dung_16_ky_tu"

// Thông tin người nhận
#define RECIPIENT_EMAIL "nguoi_nhan@gmail.com"

SMTPSession smtp;

void setup() {
  Serial.begin(115200);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nKết nối WiFi thành công!");

  // Cấu hình SMTP
  ESP_Mail_Session session;
  session.server.host_name = SMTP_HOST;
  session.server.port = SMTP_PORT;
  session.login.email = AUTHOR_EMAIL;
  session.login.password = AUTHOR_PASSWORD;
  session.login.user_domain = "";

  SMTP_Message message;
  message.sender.name = "AIOT Learning Hub System";
  message.sender.email = AUTHOR_EMAIL;
  message.subject = "Thông báo từ Hệ thống ESP32";
  message.addRecipient("Người nhận", RECIPIENT_EMAIL);

  // 1. Gửi nội dung văn bản thuần túy (Plain Text)
  String textMsg = "Chào bạn, đây là email thông báo tự động từ thiết bị ESP32 của AIOT Learning Hub!";
  message.text.content = textMsg.c_str();

  // 2. Gửi nội dung HTML chuyên nghiệp
  String htmlMsg = "<div style='color: #2e6da4; font-family: Arial;'>";
  htmlMsg += "<h2>Cảnh báo Hệ thống</h2>";
  htmlMsg += "<p>Thiết bị ESP32 đã phát hiện <b>sự cố</b> tại khu vực A.</p>";
  htmlMsg += "<hr><p style='font-size: 12px;'>Gửi từ hệ thống AIOT Learning Hub</p></div>";
  message.html.content = htmlMsg.c_str();

  // Gửi email
  if (!smtp.connect(&session)) return;
  if (!MailClient.sendMail(&smtp, &message)) {
    Serial.println("Lỗi gửi Email");
  } else {
    Serial.println("Email đã được gửi thành công!");
  }
}

void loop() {
  // Không thực hiện lặp lại trong ví dụ này
}