/*
  Hướng dẫn từ AIOT Learning Hub
  Xác thực Firebase bằng Email và Password cho ESP32/ESP8266
*/
#define ENABLE_USER_AUTH

#include <Arduino.h>
#if defined(ESP32)
  #include <WiFi.h>
#elif defined(ESP8266)
  #include <ESP8266WiFi.h>
#endif
#include <WiFiClientSecure.h>
#include <FirebaseClient.h>
#include "ExampleFunctions.h" // Cung cấp các hàm hỗ trợ cho ví dụ

// Thông tin mạng và Firebase
#define WIFI_SSID "THAY_THE_TEN_WIFI"
#define WIFI_PASSWORD "THAY_THE_MAT_KHAU_WIFI"

#define Web_API_KEY "THAY_THE_FIREBASE_PROJECT_API_KEY"

#define USER_EMAIL "THAY_THE_EMAIL_USER_FIREBASE"
#define USER_PASS "THAY_THE_MAT_KHAU_USER_FIREBASE"

// Hàm xử lý dữ liệu
void processData(AsyncResult &aResult);

// Đối tượng xác thực
UserAuth user_auth(Web_API_KEY, USER_EMAIL, USER_PASS);

// Thành phần Firebase
FirebaseApp app;
WiFiClientSecure ssl_client;
using AsyncClient = AsyncClientClass;
AsyncClient aClient(ssl_client);
AsyncResult dbResult;

bool taskComplete = false;

void setup(){
  Serial.begin(115200);

  // Kết nối Wi-Fi
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to Wi-Fi");
  while (WiFi.status() != WL_CONNECTED)    {
    Serial.print(".");
    delay(300);
  }
  Serial.println();
  Serial.print("Connected with IP: ");
  Serial.println(WiFi.localIP());
  Serial.println();

  // Cấu hình SSL client
  ssl_client.setInsecure();
  #if defined(ESP32)
    ssl_client.setConnectionTimeout(1000);
    ssl_client.setHandshakeTimeout(5);
  #elif defined(ESP8266)
    ssl_client.setTimeout(1000); // Thiết lập timeout kết nối
    ssl_client.setBufferSizes(4096, 1024); // Thiết lập buffer
  #endif

  // Khởi tạo Firebase
  initializeApp(aClient, app, getAuth(user_auth), processData, "🔐 authTask");
}

void loop(){
  // Duy trì xác thực và các tác vụ bất đồng bộ
  app.loop();

  // Kiểm tra nếu xác thực đã sẵn sàng
  if (app.ready() && !taskComplete){
    taskComplete = true;
    // In thông tin xác thực ra Serial Monitor
    Serial.println("Authentication Information");
    Firebase.printf("User UID: %s\n", app.getUid().c_str());
    Firebase.printf("Auth Token: %s\n", app.getToken().c_str());
    Firebase.printf("Refresh Token: %s\n", app.getRefreshToken().c_str());
    print_token_type(app);
  }
}

void processData(AsyncResult &aResult){
  if (!aResult.isResult())
    return;

  if (aResult.isEvent())
    Firebase.printf("Event task: %s, msg: %s, code: %d\n", aResult.uid().c_str(), aResult.eventLog().message().c_str(), aResult.eventLog().code());

  if (aResult.isDebug())
    Firebase.printf("Debug task: %s, msg: %s\n", aResult.uid().c_str(), aResult.debug().c_str());

  if (aResult.isError())
    Firebase.printf("Error task: %s, msg: %s, code: %d\n", aResult.uid().c_str(), aResult.error().message().c_str(), aResult.error().code());

  if (aResult.available())
    Firebase.printf("task: %s, payload: %s\n", aResult.uid().c_str(), aResult.c_str());
}