/*
 * Dự án: Hệ thống điểm danh RFID - AIOT Learning Hub
 */

#include <MFRC522.h> // cho RFID
#include <SPI.h> // cho RFID và module thẻ SD
#include <SD.h> // cho thẻ SD
#include <RTClib.h> // cho RTC

// định nghĩa các chân cho RFID
#define CS_RFID 10
#define RST_RFID 9
// định nghĩa chân chọn (CS) cho module thẻ SD
#define CS_SD 4 

// Tạo file để lưu trữ dữ liệu
File myFile;

// Khởi tạo đối tượng RFID
MFRC522 rfid(CS_RFID, RST_RFID); 

// Biến lưu UID của thẻ
String uidString;

// Khởi tạo đối tượng RTC
RTC_DS1307 rtc;

// Định nghĩa thời gian điểm danh quy định (ví dụ: 9 giờ 5 phút)
const int checkInHour = 9;
const int checkInMinute = 5;

// Biến lưu thời gian điểm danh thực tế của người dùng
int userCheckInHour;
int userCheckInMinute;

// Chân cho LED và còi Buzzer
const int redLED = 6;
const int greenLED = 7;
const int buzzer = 5;

void setup() {
  
  // Thiết lập LED và buzzer là đầu ra (OUTPUT)
  pinMode(redLED, OUTPUT);  
  pinMode(greenLED, OUTPUT);
  pinMode(buzzer, OUTPUT);
  
  // Khởi tạo cổng Serial
  Serial.begin(9600);
  while(!Serial); // cho Leonardo/Micro/Zero
  
  // Khởi tạo bus SPI
  SPI.begin(); 
  // Khởi tạo MFRC522 
  rfid.PCD_Init(); 

  // Thiết lập thẻ SD
  Serial.print("Initializing SD card...");
  if(!SD.begin(CS_SD)) {
    Serial.println("initialization failed!");
    return;
  }
  Serial.println("initialization done.");

  // Thiết lập RTC  
  if(!rtc.begin()) {
    Serial.println("Couldn't find RTC");
    while(1);
  }
  else {
    // Dòng dưới đây thiết lập RTC theo ngày giờ lúc biên dịch code này
    rtc.adjust(DateTime(F(__DATE__), F(__TIME__)));
  }
  if(!rtc.isrunning()) {
    Serial.println("RTC is NOT running!");
  }
}

void loop() {
  // Kiểm tra xem có thẻ mới xuất hiện hay không
  if(rfid.PICC_IsNewCardPresent()) {
    readRFID();
    logCard();
    verifyCheckIn();
  }
  delay(10);
}

void readRFID() {
  rfid.PICC_ReadCardSerial();
  Serial.print("Tag UID: ");
  uidString = String(rfid.uid.uidByte[0]) + " " + String(rfid.uid.uidByte[1]) + " " + 
    String(rfid.uid.uidByte[2]) + " " + String(rfid.uid.uidByte[3]);
  Serial.println(uidString);
 
  // Kêu còi Buzzer khi đọc thẻ thành công
  tone(buzzer, 2000); 
  delay(100);        
  noTone(buzzer);
  
  delay(100);
}

void logCard() {
  // Kích hoạt chân chọn chip của thẻ SD
  digitalWrite(CS_SD,LOW);
  
  // Mở file DATA.txt để ghi thêm dữ liệu
  myFile=SD.open("DATA.txt", FILE_WRITE);

  // Nếu mở file thành công, tiến hành ghi
  if (myFile) {
    Serial.println("File opened ok");
    myFile.print(uidString);
    myFile.print(", ");   
    
    // Lưu thời gian hiện tại từ RTC vào thẻ SD
    DateTime now = rtc.now();
    myFile.print(now.year(), DEC);
    myFile.print('/');
    myFile.print(now.month(), DEC);
    myFile.print('/');
    myFile.print(now.day(), DEC);
    myFile.print(',');
    myFile.print(now.hour(), DEC);
    myFile.print(':');
    myFile.println(now.minute(), DEC);
    
    // In thời gian ra Serial Monitor để kiểm tra
    Serial.print(now.year(), DEC);
    Serial.print('/');
    Serial.print(now.month(), DEC);
    Serial.print('/');
    Serial.print(now.day(), DEC);
    Serial.print(' ');
    Serial.print(now.hour(), DEC);
    Serial.print(':');
    Serial.println(now.minute(), DEC);
    Serial.println("sucessfully written on SD card");
    myFile.close();

    // Lưu giờ và phút điểm danh để so sánh
    userCheckInHour = now.hour();
    userCheckInMinute = now.minute();
  }
  else {
    Serial.println("error opening data.txt");  
  }
  // Ngắt kết nối chọn chip thẻ SD
  digitalWrite(CS_SD,HIGH);
}

void verifyCheckIn(){
  // So sánh giờ điểm danh thực tế với giờ quy định
  if((userCheckInHour < checkInHour)||((userCheckInHour==checkInHour) && (userCheckInMinute <= checkInMinute))){
    digitalWrite(greenLED, HIGH); // Đúng giờ -> LED xanh
    delay(2000);
    digitalWrite(greenLED,LOW);
    Serial.println("You're welcome!");
  }
  else{
    digitalWrite(redLED, HIGH); // Muộn -> LED đỏ
    delay(2000);
    digitalWrite(redLED,LOW);
    Serial.println("You are late...");
  }
}