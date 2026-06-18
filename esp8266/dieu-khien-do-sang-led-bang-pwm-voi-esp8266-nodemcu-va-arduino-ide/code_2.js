/*********
  Hướng dẫn từ AIOT Learning Hub
*********/

const int ledPin = 2; // Sử dụng chân GPIO 2 (D4)

void setup() {
  // Không cần thiết lập đặc biệt cho analogWrite trong setup
}

void loop() {
  // Tăng dần độ sáng của LED
  for(int dutyCycle = 0; dutyCycle < 255; dutyCycle++){   
    // Thay đổi độ sáng LED bằng PWM
    analogWrite(ledPin, dutyCycle);
    delay(1);
  }

  // Giảm dần độ sáng của LED
  for(int dutyCycle = 255; dutyCycle > 0; dutyCycle--){
    // Thay đổi độ sáng LED bằng PWM
    analogWrite(ledPin, dutyCycle);
    delay(1);
  }
}