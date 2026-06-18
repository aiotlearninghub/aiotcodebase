#include <SoftwareSerial.h>

// Cấu hình cổng serial ảo: Pin 7 (RX), Pin 8 (TX)
SoftwareSerial SIM900(7, 8); 

void setup() {
  // Tốc độ baud mặc định của module là 19200
  SIM900.begin(19200);
  // Chờ 20 giây để module đăng ký mạng di động
  delay(20000);   
  
  // Thực hiện gửi SMS
  sendSMS();
}

void loop() { 
  // Không thực hiện gì trong vòng lặp
}

void sendSMS() {
  // Lệnh AT thiết lập chế độ SMS văn bản
  SIM900.print("AT+CMGF=1\r"); 
  delay(100);

  // THAY THẾ X BẰNG SỐ ĐIỆN THOẠI NHẬN (Định dạng quốc tế)
  SIM900.println("AT+CMGS=\"+84XXXXXXXXXX\""); 
  delay(100);
  
  // NỘI DUNG TIN NHẮN
  SIM900.println("Chào bạn! Đây là tin nhắn tự động từ Arduino qua AIOT Learning Hub."); 
  delay(100);

  // Kết thúc lệnh gửi SMS bằng ký tự ASCII 26 (^Z)
  SIM900.println((char)26); 
  delay(100);
  SIM900.println();
  
  // Chờ module hoàn tất quá trình truyền tin
  delay(5000); 
}