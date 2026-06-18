/*********
  Project from AIOT Learning Hub
  Hiển thị khoảng cách HC-SR04 lên màn hình OLED SSD1306
*********/

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

#define SCREEN_WIDTH 128 // Chiều rộng OLED (pixels)
#define SCREEN_HEIGHT 64 // Chiều cao OLED (pixels)

// Khai báo đối tượng màn hình SSD1306 kết nối I2C
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, -1);

const int trigPin = 5;
const int echoPin = 18;

#define SOUND_SPEED 0.034
#define CM_TO_INCH 0.393701

long duration;
int distanceCm;
int distanceInch;

void setup() {
  Serial.begin(115200);
  pinMode(trigPin, OUTPUT); 
  pinMode(echoPin, INPUT); 

  // Khởi tạo OLED với địa chỉ I2C thường là 0x3C
  if(!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    Serial.println(F("SSD1306 allocation failed"));
    for(;;);
  }
  delay(500);
  display.clearDisplay();

  display.setTextSize(2); // Kích thước chữ
  display.setTextColor(WHITE); // Màu chữ trắng
}

void loop() {
  // Phát xung siêu âm
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);
  
  duration = pulseIn(echoPin, HIGH);
  distanceCm = duration * SOUND_SPEED/2;
  distanceInch = distanceCm * CM_TO_INCH;
  
  // In ra Serial để kiểm tra
  Serial.print("Distance (cm): ");
  Serial.println(distanceCm);

  // Hiển thị lên OLED
  display.clearDisplay(); // Xóa màn hình cho lần cập nhật mới
  display.setCursor(0, 25); // Đặt vị trí con trỏ
  display.print(distanceCm);
  display.print(" cm");
  display.display(); // Cập nhật thay đổi lên màn hình thực tế

  delay(500);  
}