/* 
 * Được chia sẻ bởi AIOT Learning Hub
 */

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

#define SCREEN_WIDTH 128 // Chiều rộng OLED
#define SCREEN_HEIGHT 64 // Chiều cao OLED

// Khai báo màn hình SSD1306 kết nối qua I2C (SDA, SCL)
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, -1);

const int sensorPin = A0; 
float sensorValue;
float voltageOut;
float temperatureC;
float temperatureF;

void setup() {
  pinMode(sensorPin, INPUT);
  Serial.begin(9600);

  if(!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    Serial.println(F("SSD1306 allocation failed"));
    for(;;);
  }
  
  delay(2000);
  display.clearDisplay();
  display.setTextColor(WHITE);
}

void loop() {
  sensorValue = analogRead(sensorPin);
  voltageOut = (sensorValue * 5000) / 1024;
  
  // Tính toán nhiệt độ cho LM35
  temperatureC = voltageOut / 10;
  temperatureF = (temperatureC * 1.8) + 32;

  // Xóa màn hình để cập nhật giá trị mới
  display.clearDisplay();

  // Hiển thị nhiệt độ Celsius
  display.setTextSize(1);
  display.setCursor(0,0);
  display.print("Temperature: ");
  display.setTextSize(2);
  display.setCursor(0,10);
  display.print(temperatureC);
  display.print(" ");
  display.setTextSize(1);
  display.cp437(true);
  display.write(167); // Ký hiệu độ (°)
  display.setTextSize(2);
  display.print("C");

  // Hiển thị nhiệt độ Fahrenheit
  display.setTextSize(1);
  display.setCursor(0, 35);
  display.print("Temperature: ");
  display.setTextSize(2);
  display.setCursor(0, 45);
  display.print(temperatureF);
  display.print(" ");
  display.setTextSize(1);
  display.cp437(true);
  display.write(167); // Ký hiệu độ (°)
  display.setTextSize(2);
  display.print("F");

  display.display();    
  delay(1000);
}