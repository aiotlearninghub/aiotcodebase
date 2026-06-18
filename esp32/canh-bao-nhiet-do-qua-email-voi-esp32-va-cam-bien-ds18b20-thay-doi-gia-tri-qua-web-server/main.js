/*********
  Hướng dẫn từ AIOT Learning Hub
  Dự án: ESP32 Email Alert Based on Temperature Threshold
*********/

#include <WiFi.h>
#include <AsyncTCP.h>
#include <ESPAsyncWebServer.h>
#include <OneWire.h>
#include <DallasTemperature.h>
#include <ESP_Mail_Client.h>

// THAY THẾ THÔNG TIN WIFI CỦA BẠN
const char* ssid = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

// Cấu hình gửi Email qua Gmail (Port 465 SSL)
#define emailSenderAccount    "your_email@gmail.com"
#define emailSenderPassword   "your_app_password"
#define smtpServer            "smtp.gmail.com"
#define smtpServerPort        465
#define emailSubject          "[ALERT] ESP32 Temperature"

// Giá trị mặc định cho người nhận, trạng thái và ngưỡng nhiệt độ
String inputMessage = "recipient_email@gmail.com";
String enableEmailChecked = "checked";
String inputMessage2 = "true"; 
String inputMessage3 = "25.0";
String lastTemperature;

// Giao diện HTML cho Web Server
const char index_html[] PROGMEM = R"rawliteral(
<!DOCTYPE HTML><html><head>
  <title>Email Notification with Temperature</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  </head><body style="font-family: Arial; text-align: center;">
  <h2>DS18B20 Temperature</h2> 
  <h3 style="color: red;">%TEMPERATURE% C</h3>
  <h2>ESP Email Notification</h2>
  <form action="/get" style="display: inline-block; text-align: left;">
    Email Address <input type="email" name="email_input" value="%EMAIL_INPUT%" required><br><br>
    Enable Email Notification <input type="checkbox" name="enable_email_input" value="true" %ENABLE_EMAIL%><br><br>
    Temperature Threshold <input type="number" step="0.1" name="threshold_input" value="%THRESHOLD%" required><br><br>
    <input type="submit" value="Submit">
  </form>
</body></html>)rawliteral";

void notFound(AsyncWebServerRequest *request) {
  request->send(404, "text/plain", "Not found");
}

AsyncWebServer server(80);

// Hàm thay thế các placeholder trong HTML bằng giá trị thực tế
String processor(const String& var){
  if(var == "TEMPERATURE"){
    return lastTemperature;
  }
  else if(var == "EMAIL_INPUT"){
    return inputMessage;
  }
  else if(var == "ENABLE_EMAIL"){
    return enableEmailChecked;
  }
  else if(var == "THRESHOLD"){
    return inputMessage3;
  }
  return String();
}

bool emailSent = false;
const char* PARAM_INPUT_1 = "email_input";
const char* PARAM_INPUT_2 = "enable_email_input";
const char* PARAM_INPUT_3 = "threshold_input";

unsigned long previousMillis = 0;     
const long interval = 5000;    

const int oneWireBus = 4;     
OneWire oneWire(oneWireBus);
DallasTemperature sensors(&oneWire);

SMTPSession smtp;

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  if (WiFi.waitForConnectResult() != WL_CONNECTED) {
    Serial.println("WiFi Failed!");
    return;
  }
  Serial.print("ESP IP Address: http://");
  Serial.println(WiFi.localIP());
  
  sensors.begin();

  server.on("/", HTTP_GET, [](AsyncWebServerRequest *request){
    request->send(200, "text/html", index_html, processor);
  });

  server.on("/get", HTTP_GET, [] (AsyncWebServerRequest *request) {
    if (request->hasParam(PARAM_INPUT_1)) {
      inputMessage = request->getParam(PARAM_INPUT_1)->value();
      if (request->hasParam(PARAM_INPUT_2)) {
        inputMessage2 = request->getParam(PARAM_INPUT_2)->value();
        enableEmailChecked = "checked";
      }
      else {
        inputMessage2 = "false";
        enableEmailChecked = "";
      }
      if (request->hasParam(PARAM_INPUT_3)) {
        inputMessage3 = request->getParam(PARAM_INPUT_3)->value();
      }
    }
    else {
      inputMessage = "No message sent";
    }
    request->send(200, "text/html", "HTTP GET request sent to your ESP.<br><a href=\"/\">Return to Home Page</a>");
  });

  server.onNotFound(notFound);
  server.begin();

  MailClient.networkReconnect(true);
}

void loop() {
  unsigned long currentMillis = millis();
  if (currentMillis - previousMillis >= interval) {
    previousMillis = currentMillis;
    sensors.requestTemperatures();
    float temperature = sensors.getTempCByIndex(0);
    Serial.print(temperature);
    Serial.println(" *C");
    
    lastTemperature = String(temperature);
    
    // Gửi cảnh báo khi nhiệt độ vượt ngưỡng
    if(temperature > inputMessage3.toFloat() && inputMessage2 == "true" && !emailSent){
      String emailMessage = String("Warning: Temperature above threshold. Current temperature: ") + 
                            String(temperature) + String("C");
      if(sendEmailNotification(emailMessage)) {
        emailSent = true;
      }
    }
    // Gửi cảnh báo khi nhiệt độ quay trở lại dưới ngưỡng
    else if((temperature < inputMessage3.toFloat()) && inputMessage2 == "true" && emailSent) {
      String emailMessage = String("Info: Temperature below threshold. Current temperature: ") + 
                            String(temperature) + String(" C");
      if(sendEmailNotification(emailMessage)) {
        emailSent = false;
      }
    }
  }
}

bool sendEmailNotification(String emailMessage) {
  ESP_Mail_Session session;
  session.server.host_name = smtpServer;
  session.server.port = smtpServerPort;
  session.login.email = emailSenderAccount;
  session.login.password = emailSenderPassword;

  SMTP_Message message;
  message.sender.name = "AIOT Learning Hub ESP32";
  message.sender.email = emailSenderAccount;
  message.subject = emailSubject;
  message.addRecipient("Admin", inputMessage);
  message.text.content = emailMessage.c_str();

  smtp.callback(smtpCallback);

  if (!smtp.connect(&session)) {
    Serial.println("Failed to connect to SMTP server");
    return false;
  }

  if (!MailClient.sendMail(&smtp, &message)) {
    smtp.closeSession();
    return false;
  }

  smtp.closeSession();
  return true;
}

void smtpCallback(SMTP_Status status) {
  Serial.println(status.info());
}