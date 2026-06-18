/*
  AIOT Learning Hub - ESP32 SIM800L Simple SMS
*/

// SIM card PIN (để trống nếu không có mã PIN)
const char simPIN[]   = "";

// Số điện thoại nhận tin nhắn: định dạng quốc tế (+ và mã quốc gia, ví dụ Việt Nam +84)
#define SMS_TARGET  "+84XXXXXXXXX"

// Cấu hình thư viện TinyGSM
#define TINY_GSM_MODEM_SIM800      // Modem là SIM800
#define TINY_GSM_RX_BUFFER   1024  // Buffer RX 1Kb

#include <Wire.h>
#include <TinyGsmClient.h>

// TTGO T-Call pins
#define MODEM_RST            5
#define MODEM_PWKEY          4
#define MODEM_POWER_ON       23
#define MODEM_TX             27
#define MODEM_RX             26
#define I2C_SDA              21
#define I2C_SCL              22

// Thiết lập serial để debug (Serial Monitor)
#define SerialMon Serial
// Thiết lập serial cho lệnh AT (đến module SIM800)
#define SerialAT  Serial1

#ifdef DUMP_AT_COMMANDS
  #include <StreamDebugger.h>
  StreamDebugger debugger(SerialAT, SerialMon);
  TinyGsm modem(debugger);
#else
  TinyGsm modem(SerialAT);
#endif

#define IP5306_ADDR          0x75
#define IP5306_REG_SYS_CTL0  0x00

bool setPowerBoostKeepOn(int en){
  Wire.beginTransmission(IP5306_ADDR);
  Wire.write(IP5306_REG_SYS_CTL0);
  if (en) {
    Wire.write(0x37); // Bật boost keep on
  } else {
    Wire.write(0x35); 
  }
  return Wire.endTransmission() == 0;
}

void setup() {
  SerialMon.begin(115200);

  // Giữ nguồn khi chạy bằng pin
  Wire.begin(I2C_SDA, I2C_SCL);
  bool isOk = setPowerBoostKeepOn(1);
  SerialMon.println(String("IP5306 KeepOn ") + (isOk ? "OK" : "FAIL"));

  // Cấu hình các chân điều khiển modem
  pinMode(MODEM_PWKEY, OUTPUT);
  pinMode(MODEM_RST, OUTPUT);
  pinMode(MODEM_POWER_ON, OUTPUT);
  digitalWrite(MODEM_PWKEY, LOW);
  digitalWrite(MODEM_RST, HIGH);
  digitalWrite(MODEM_POWER_ON, HIGH);

  // Bắt đầu giao tiếp UART với SIM800L
  SerialAT.begin(115200, SERIAL_8N1, MODEM_RX, MODEM_TX);
  delay(3000);

  SerialMon.println("Initializing modem...");
  modem.restart();

  if (strlen(simPIN) && modem.getSimStatus() != 3 ) {
    modem.simUnlock(simPIN);
  }

  String smsMessage = "Hello from ESP32!";
  if(modem.sendSMS(SMS_TARGET, smsMessage)){
    SerialMon.println("Tin nhắn đã gửi: " + smsMessage);
  }
  else{
    SerialMon.println("Gửi SMS thất bại");
  }
}

void loop() {
  delay(1);
}