/*
  Hướng dẫn từ AIOT Learning Hub
  Dự án: Gửi dữ liệu BME280 lên Firebase RTDB với xác thực người dùng.
*/
#define ENABLE_USER_AUTH
#define ENABLE_DATABASE

#include <Arduino.h>
#if defined(ESP32)
  #include <WiFi.h>
#elif defined(ESP8266)
  #include <ESP8266WiFi.h>
#endif
#include <WiFiClientSecure.h>
#include <FirebaseClient.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_BME280.h>

// Thông tin mạng và Firebase (HÃY THAY THẾ BẰNG THÔNG TIN CỦA BẠN)
#define WIFI_SSID "YOUR_WIFI_SSID"
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"

#define Web_API_KEY "YOUR_FIREBASE_API_KEY"
#define DATABASE_URL "YOUR_DATABASE_URL"
#define USER_EMAIL "YOUR_USER_EMAIL"
#define USER_PASSWORD "YOUR_USER_PASSWORD"

// Hàm xử lý dữ liệu không đồng bộ
void processData(AsyncResult &aResult);

// Xác thực người dùng
UserAuth user_auth(Web_API_KEY, USER_EMAIL, USER_PASSWORD);

// Các thành phần Firebase
FirebaseApp app;
WiFiClientSecure ssl_client;
using AsyncClient = AsyncClientClass;
AsyncClient aClient(ssl_client);
RealtimeDatabase Database;

// Biến điều khiển thời gian gửi dữ liệu (10 giây một lần)
unsigned long lastSendTime = 0;
const unsigned long sendInterval = 10000;

// Biến lưu trữ User UID và đường dẫn database
String uid;
String databasePath;
String tempPath;
String humPath;
String presPath;

// Cảm biến BME280
Adafruit_BME280 bme; // I2C
float temperature;
float humidity;
float pressure;

// Khởi tạo cảm biến BME280
void initBME(){
  if (!bme.begin(0x76)) {
    Serial.println("Không tìm thấy cảm biến BME280, vui lòng kiểm tra dây nối!");
    while (1);
  }
  Serial.println("Khởi tạo BME280 thành công");
}

void setup(){
  Serial.begin(115200);

  initBME();

  // Kết nối WiFi
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Đang kết nối Wi-Fi");
  while (WiFi.status() != WL_CONNECTED)    {
    Serial.print(".");
    delay(300);
  }
  Serial.println("\nĐã kết nối WiFi thành công!");

  ssl_client.setInsecure();
  #if defined(ESP32)
    ssl_client.setConnectionTimeout(1000);
    ssl_client.setHandshakeTimeout(5);
  #elif defined(ESP8266)
    ssl_client.setTimeout(1000); 
    ssl_client.setBufferSizes(4096, 1024); 
  #endif

  // Khởi tạo Firebase App với xác thực
  initializeApp(aClient, app, getAuth(user_auth), processData, "🔐 authTask");
  app.getApp<RealtimeDatabase>(Database);
  Database.url(DATABASE_URL);
}

void loop(){
  // Duy trì các tác vụ không đồng bộ của Firebase
  app.loop();

  // Kiểm tra xem xác thực đã sẵn sàng chưa
  if (app.ready()){

    unsigned long currentTime = millis();
    if (currentTime - lastSendTime >= sendInterval){
      lastSendTime = currentTime;
        
      // Lấy User UID từ Firebase sau khi login thành công
      uid = app.getUid().c_str();
      Firebase.printf("User UID: %s\n", uid.c_str());
      databasePath = "UsersData/" + uid;

      // Thiết lập đường dẫn cụ thể cho từng loại dữ liệu
      tempPath = databasePath + "/temperature"; 
      humPath = databasePath + "/humidity"; 
      presPath = databasePath + "/pressure"; 

      // Đọc giá trị từ cảm biến
      temperature = bme.readTemperature();
      humidity = bme.readHumidity();
      pressure = bme.readPressure()/100.0F;
        
      Serial.println("Đang ghi dữ liệu lên: " + tempPath);

      // Gửi dữ liệu kiểu float lên Realtime Database
      Database.set<float>(aClient, tempPath, temperature, processData, "RTDB_Send_Temperature");
      Database.set<float>(aClient, humPath, humidity, processData, "RTDB_Send_Humidity");
      Database.set<float>(aClient, presPath, pressure, processData, "RTDB_Send_Pressure");
    }
  }
}

// Hàm callback để xử lý kết quả trả về từ Firebase
void processData(AsyncResult &aResult){
  if (!aResult.isResult())
    return;

  if (aResult.isEvent())
    Firebase.printf("Sự kiện: %s, msg: %s, code: %d\n", aResult.uid().c_str(), aResult.eventLog().message().c_str(), aResult.eventLog().code());

  if (aResult.isDebug())
    Firebase.printf("Debug: %s, msg: %s\n", aResult.uid().c_str(), aResult.debug().c_str());

  if (aResult.isError())
    Firebase.printf("Lỗi: %s, msg: %s, code: %d\n", aResult.uid().c_str(), aResult.error().message().c_str(), aResult.error().code());

  if (aResult.available())
    Firebase.printf("Kết quả tác vụ %s: payload: %s\n", aResult.uid().c_str(), aResult.c_str());
}