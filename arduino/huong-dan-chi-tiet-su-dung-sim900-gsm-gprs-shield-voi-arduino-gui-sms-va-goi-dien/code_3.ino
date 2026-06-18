#include <SoftwareSerial.h>

SoftwareSerial SIM900(7, 8); 

void setup() {
  SIM900.begin(19200);
  delay(20000);

  callSomeone();
}

void loop() { }

void callSomeone() {
  // THAY X BẰNG SỐ ĐIỆN THOẠI CẦN GỌI (Định dạng quốc tế)
  SIM900.println("ATD+84XXXXXXXXX;"); 
  delay(100);
  SIM900.println();
  
  // Cuộc gọi kéo dài 30 giây rồi tự ngắt
  delay(30000);
  // Lệnh gác máy
  SIM900.println("ATH"); 
}