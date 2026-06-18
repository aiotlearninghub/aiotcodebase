/*
  Hướng dẫn từ AIOT Learning Hub
  Ví dụ điều khiển PWM bằng analogWrite trên ESP32
*/

// Định nghĩa chân LED kết nối với GPIO 16
const int ledPin = 16;  

void setup() {
  // Cấu hình chân LED là đầu ra (Output)
  pinMode(ledPin, OUTPUT);
}

void loop(){
  // Tăng dần độ sáng của LED
  for(int dutyCycle = 0; dutyCycle <= 255; dutyCycle++){   
    // Thay đổi độ sáng bằng PWM thông qua analogWrite
    analogWrite(ledPin, dutyCycle);
    delay(15);
  }

  // Giảm dần độ sáng của LED
  for(int dutyCycle = 255; dutyCycle >= 0; dutyCycle--){
    // Thay đổi độ sáng bằng PWM thông qua analogWrite
    analogWrite(ledPin, dutyCycle);
    delay(15);
  }
}