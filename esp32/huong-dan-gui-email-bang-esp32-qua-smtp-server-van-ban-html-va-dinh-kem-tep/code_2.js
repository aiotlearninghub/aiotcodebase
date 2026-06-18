/*
  Hướng dẫn từ AIOT Learning Hub
  Gửi Email có tệp đính kèm bằng ESP32 và LittleFS
*/
#include <Arduino.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <FS.h>
#include <LittleFS.h>

#define ENABLE_SMTP 
#define ENABLE_DEBUG 
#define ENABLE_FS 
#define MY_FS LittleFS

#include <ReadyMail.h>

const char* ssid = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

#define SMTP_HOST "smtp.gmail.com"
#define SMTP_PORT 465
#define AUTHOR_EMAIL "your-email@gmail.com"
#define AUTHOR_APP_PASS "YOUR_APP_PASSWORD"
#define AUTHOR_NAME "ESP32 AIOT Hub"
#define RECIPIENT_EMAIL "recipient-email@gmail.com"
#define RECIPIENT_NAME "Người Nhận"

WiFiClientSecure ssl_client;
SMTPClient smtp(ssl_client);
File myFile;

// Hàm Callback để xử lý việc đọc/ghi tệp từ LittleFS
void fileCb(File &file, const char *filename, readymail_file_operating_mode mode) {
    switch (mode) {
    case readymail_file_mode_open_read:
        myFile = MY_FS.open(filename, FILE_OPEN_MODE_READ);
        break;
    case readymail_file_mode_open_write:
        myFile = MY_FS.open(filename, FILE_OPEN_MODE_WRITE);
        break;
    case readymail_file_mode_open_append:
        myFile = MY_FS.open(filename, FILE_OPEN_MODE_APPEND);
        break;
    case readymail_file_mode_remove:
        MY_FS.remove(filename);
        break;
    default:
        break;
    }
    file = myFile;
}

void initLittleFS() {
    if (!MY_FS.begin(true)){
        Serial.println("LittleFS Mount Failed");
        return;
    }
}

void smtpCb(SMTPStatus status){
    if (status.progress.available)
        ReadyMail.printf("ReadyMail[smtp][%d] Đang tải file %s, đã hoàn thành %d %%\n", status.state,
                         status.progress.filename.c_str(), status.progress.value);
    else
        ReadyMail.printf("ReadyMail[smtp][%d]%s\n", status.state, status.text.c_str());
}

void addFileAttachment(SMTPMessage &msg, const String &filename, const String &mime, const String &name, FileCallback cb, const String &filepath) {
    Attachment attachment;
    attachment.filename = filename;
    attachment.mime = mime;
    attachment.name = name;
    attachment.attach_file.callback = cb;
    attachment.attach_file.path = filepath;
    msg.attachments.add(attachment, attach_type_attachment);
}

void setup() {
    Serial.begin(115200);
    WiFi.begin(ssid, password);
    while (WiFi.status() != WL_CONNECTED) delay(500);

    initLittleFS();
    ssl_client.setInsecure();

    smtp.connect(SMTP_HOST, SMTP_PORT, smtpCb);
    if (!smtp.isConnected()) return;

    smtp.authenticate(AUTHOR_EMAIL, AUTHOR_APP_PASS, readymail_auth_password);
    if (!smtp.isAuthenticated()) return;

    SMTPMessage msg;
    msg.headers.add(rfc822_from, String(AUTHOR_NAME) + " <" + AUTHOR_EMAIL + ">");
    msg.headers.add(rfc822_to, String(RECIPIENT_NAME) + " <" + RECIPIENT_EMAIL + ">");
    msg.headers.add(rfc822_subject, "ESP32 - Tệp đính kèm từ AIOT Hub");

    String bodyText = "Xin chào! Vui lòng xem các tệp đính kèm bên dưới.";
    msg.text.body(bodyText);
    msg.html.body("<html><body style='color:#cc0066;'>" + bodyText + "</body></html>");

    configTime(7 * 3600, 0, "pool.ntp.org");
    while (time(nullptr) < 100000) delay(100);
    msg.timestamp = time(nullptr);

    // Thêm tệp đính kèm từ LittleFS
    addFileAttachment(msg, "image.png", "image/png", "image.png", fileCb, "/image.png");
    addFileAttachment(msg, "text_file.txt", "text/plain", "text_file.txt", fileCb, "/text_file.txt");

    Serial.println("Đang gửi email kèm đính kèm...");
    smtp.send(msg);
}

void loop(){}