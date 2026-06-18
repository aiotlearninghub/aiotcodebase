/*
  AIOT Learning Hub - SMS Notification System with DS18B20
*/

const char simPIN[]   = ""; 
#define SMS_TARGET  "+84XXXXXXXXX" // Thay bằng số điện thoại của bạn

float temperatureThreshold = 28.0; // Ngưỡng nhiệt độ cảnh báo (28°C)
bool smsSent = false;              // Cờ đánh dấu để tránh gửi tin nhắn liên tục

#define TINY_GSM_MODEM_SIM800      
#define TINY_GSM_RX_BUFFER   1024  

#include <Wire.h>
#include <TinyGsmClient.h>
#include <OneWire.h>
#include <DallasTemperature.h>

const int oneWireBus = 13;     
OneWire oneWire(oneWireBus);
DallasTemperature sensors(&oneWire);

#define MODEM_RST            5
#define MODEM_PWKEY          4
#define MODEM_POWER_ON       23
#define MODEM_TX             27
#define MODEM_RX             26
#define I2C_SDA              21
#define I2C_SCL              22

#define SerialMon Serial
#define SerialAT  Serial1

TinyGsm modem(SerialAT);

#define IP5306_ADDR          0x75
#define IP5306_REG_SYS_CTL0  0x00

bool setPowerBoostKeepOn(int en){
  Wire.beginTransmission(IP5306_ADDR);
  Wire.write(IP5306_REG_SYS_CTL0);
  if (en) { Wire.write(0x37); } else { Wire.write(0x35); }
  return Wire.endTransmission() == 0;
}

void setup() {
  SerialMon.begin(115200);
  Wire.begin(I2C_SDA, I2C_SCL);
  setPowerBoostKeepOn(1);

  pinMode(MODEM_PWKEY, OUTPUT);
  pinMode(MODEM_RST, OUTPUT);
  pinMode(MODEM_POWER_ON, OUTPUT);
  digitalWrite(MODEM_PWKEY, LOW);
  digitalWrite(MODEM_RST, HIGH);
  digitalWrite(MODEM_POWER_ON, HIGH);

  SerialAT.begin(115200, SERIAL_8N1, MODEM_RX, MODEM_TX);
  delay(3000);

  SerialMon.println("Initializing modem...");
  modem.restart();

  if (strlen(simPIN) && modem.getSimStatus() != 3 ) {
    modem.simUnlock(simPIN);
  }
  
  sensors.begin();
}

void loop() {
  sensors.requestTemperatures();
  float temperature = sensors.getTempCByIndex(0);
  SerialMon.print("Nhiệt độ hiện tại: ");
  SerialMon.print(temperature);
  SerialMon.println("*C");
  
  // Kiểm tra nếu nhiệt độ vượt ngưỡng và chưa gửi cảnh báo
  if((temperature > temperatureThreshold) && !smsSent){
    String smsMessage = String("Canh bao! Nhiet do vuot nguong: ") + 
           String(temperature) + String("C");
    if(modem.sendSMS(SMS_TARGET, smsMessage)){
      SerialMon.println("Đã gửi cảnh báo cao!");
      smsSent = true;
    }
  }
  // Kiểm tra nếu nhiệt độ đã giảm xuống dưới ngưỡng và trước đó đã gửi cảnh báo
  else if((temperature < temperatureThreshold) && smsSent){
    String smsMessage = String("Thong bao: Nhiet do da tro lai binh thuong: ") + 
           String(temperature) + String("C");
    if(modem.sendSMS(SMS_TARGET, smsMessage)){
      SerialMon.println("Đã gửi thông báo an toàn!");
      smsSent = false;
    }
  }
  delay(5000); // Kiểm tra mỗi 5 giây
}