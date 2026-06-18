/*
  Project: Publish Sensor Data to Cloud via GPRS (SIM800L)
  Guided by AIOT Learning Hub
*/

// Thông tin GPRS của nhà mạng (ví dụ: vina.vn, mms.mobi.vn...)
const char apn[]      = ""; // APN (Ví dụ: internet.vodafone.pt)
const char gprsUser[] = ""; // GPRS User (để trống nếu không cần)
const char gprsPass[] = ""; // GPRS Password (để trống nếu không cần)

// PIN của thẻ SIM (để trống nếu SIM không có mã PIN)
const char simPIN[]   = ""; 

// Thông tin Server
const char server[] = "example.com"; // Tên miền của bạn hoặc dịch vụ như ThingSpeak, IFTTT
const char resource[] = "/post-data.php";         // Đường dẫn tài nguyên trên server
const int  port = 80;                             // Cổng server (thường là 80 cho HTTP)

// API Key để bảo mật dữ liệu khi gửi lên server
String apiKeyValue = "tPmAT5Ab3j7F9";

// Định nghĩa chân cho TTGO T-Call SIM800L
#define MODEM_RST            5
#define MODEM_PWKEY          4
#define MODEM_POWER_ON       23
#define MODEM_TX             27
#define MODEM_RX             26
#define I2C_SDA              21
#define I2C_SCL              22

// Định nghĩa chân cho cảm biến BME280 (Custom I2C)
#define I2C_SDA_2            18
#define I2C_SCL_2            19

// Cấu hình Serial Monitor và Serial AT
#define SerialMon Serial
#define SerialAT Serial1

// Cấu hình TinyGSM cho SIM800
#define TINY_GSM_MODEM_SIM800      
#define TINY_GSM_RX_BUFFER   1024  

#include <Wire.h>
#include <TinyGsmClient.h>

#include <Adafruit_Sensor.h>
#include <Adafruit_BME280.h>

// Khởi tạo I2C cho quản lý nguồn và cảm biến BME280
TwoWire I2CPower = TwoWire(0);
TwoWire I2CBME = TwoWire(1);
Adafruit_BME280 bme; 

// Khởi tạo TinyGSM Client
TinyGsm modem(SerialAT);
TinyGsmClient client(modem);

#define uS_TO_S_FACTOR 1000000UL   
#define TIME_TO_SLEEP  3600        /* Thời gian ngủ sâu: 3600 giây = 1 giờ */

#define IP5306_ADDR          0x75
#define IP5306_REG_SYS_CTL0  0x00

bool setPowerBoostKeepOn(int en){
  I2CPower.beginTransmission(IP5306_ADDR);
  I2CPower.write(IP5306_REG_SYS_CTL0);
  if (en) {
    I2CPower.write(0x37); 
  } else {
    I2CPower.write(0x35); 
  }
  return I2CPower.endTransmission() == 0;
}

void setup() {
  SerialMon.begin(115200);

  // Khởi động I2C
  I2CPower.begin(I2C_SDA, I2C_SCL, 400000);
  I2CBME.begin(I2C_SDA_2, I2C_SCL_2, 400000);

  // Giữ nguồn khi dùng pin
  bool isOk = setPowerBoostKeepOn(1);
  SerialMon.println(String("IP5306 KeepOn ") + (isOk ? "OK" : "FAIL"));

  // Cấu hình các chân điều khiển Modem
  pinMode(MODEM_PWKEY, OUTPUT);
  pinMode(MODEM_RST, OUTPUT);
  pinMode(MODEM_POWER_ON, OUTPUT);
  digitalWrite(MODEM_PWKEY, LOW);
  digitalWrite(MODEM_RST, HIGH);
  digitalWrite(MODEM_POWER_ON, HIGH);

  // Khởi tạo Serial AT cho SIM800L
  SerialAT.begin(115200, SERIAL_8N1, MODEM_RX, MODEM_TX);
  delay(3000);

  SerialMon.println("Initializing modem...");
  modem.restart();

  if (strlen(simPIN) && modem.getSimStatus() != 3 ) {
    modem.simUnlock(simPIN);
  }
  
  if (!bme.begin(0x76, &I2CBME)) {
    Serial.println("Could not find a valid BME280 sensor, check wiring!");
    while (1);
  }

  // Thiết lập nguồn đánh thức từ Timer cho chế độ Deep Sleep
  esp_sleep_enable_timer_wakeup(TIME_TO_SLEEP * uS_TO_S_FACTOR);
}

void loop() {
  SerialMon.print("Connecting to APN: ");
  SerialMon.print(apn);
  if (!modem.gprsConnect(apn, gprsUser, gprsPass)) {
    SerialMon.println(" fail");
  }
  else {
    SerialMon.println(" OK");
    
    SerialMon.print("Connecting to ");
    SerialMon.print(server);
    if (!client.connect(server, port)) {
      SerialMon.println(" fail");
    }
    else {
      SerialMon.println(" OK");
      
      SerialMon.println("Performing HTTP POST request...");
      // Tạo chuỗi dữ liệu gửi lên Cloud (API Key + Nhiệt độ + Độ ẩm + Áp suất)
      String httpRequestData = "api_key=" + apiKeyValue + "&value1=" + String(bme.readTemperature())
                             + "&value2=" + String(bme.readHumidity()) + "&value3=" + String(bme.readPressure()/100.0F) + "";
      
      client.print(String("POST ") + resource + " HTTP/1.1\r\n");
      client.print(String("Host: ") + server + "\r\n");
      client.println("Connection: close");
      client.println("Content-Type: application/x-www-form-urlencoded");
      client.print("Content-Length: ");
      client.println(httpRequestData.length());
      client.println();
      client.println(httpRequestData);

      unsigned long timeout = millis();
      while (client.connected() && millis() - timeout < 10000L) {
        while (client.available()) {
          char c = client.read();
          SerialMon.print(c);
          timeout = millis();
        }
      }
      SerialMon.println();
    
      client.stop();
      SerialMon.println(F("Server disconnected"));
      modem.gprsDisconnect();
      SerialMon.println(F("GPRS disconnected"));
    }
  }
  // Đi vào chế độ ngủ sâu để tiết kiệm pin
  esp_deep_sleep_start();
}