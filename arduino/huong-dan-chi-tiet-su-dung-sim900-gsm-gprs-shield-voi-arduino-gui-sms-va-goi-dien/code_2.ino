#include <SoftwareSerial.h>

SoftwareSerial SIM900(7, 8);
char incoming_char=0;

void setup() {
  SIM900.begin(19200);
  Serial.begin(19200); 
  delay(20000);

  // Thiết lập chế độ văn bản
  SIM900.print("AT+CMGF=1\r"); 
  delay(100);
  // Cấu hình module gửi dữ liệu SMS ra Serial ngay khi nhận được
  SIM900.print("AT+CNMI=2,2,0,0,0\r");
  delay(100);
}

void loop() {
  if(SIM900.available() > 0) {
    incoming_char = SIM900.read(); 
    Serial.print(incoming_char); 
  }
}