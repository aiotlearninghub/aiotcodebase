#include <SoftwareSerial.h>

SoftwareSerial SIM900(7, 8); 
char incoming_char=0;

void setup() {
  SIM900.begin(19200);
  Serial.begin(19200); 
  delay(20000); 
  
  SIM900.print("AT+CLIP=1\r"); // Bật thông báo số điện thoại gọi đến (Caller ID)
  delay(100);
}

void loop() {
  if(SIM900.available() > 0) {
    incoming_char = SIM900.read();
    // Kiểm tra nếu nhận được chuỗi "RING"
    if (incoming_char == 'R') {
      delay(10);
      Serial.print(incoming_char);
      incoming_char = SIM900.read();
      if (incoming_char == 'I') {
        delay(10);
        Serial.print(incoming_char);
        incoming_char = SIM900.read();
        if (incoming_char == 'N') {
          delay(10);
          Serial.print(incoming_char);
          incoming_char = SIM900.read();
          if (incoming_char == 'G') {
            delay(10);
            Serial.print(incoming_char);
            // Gửi lệnh trả lời cuộc gọi
            SIM900.print("ATA\r");
          }
        }
      }
    }
  }
}