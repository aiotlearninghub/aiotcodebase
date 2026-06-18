/*
  Hướng dẫn từ AIOT Learning Hub
  Ví dụ điều khiển PWM bằng LEDC API trên ESP32
*/

// Định nghĩa chân LED kết nối với GPIO 16
const int ledPin = 16;  

// Thiết lập thông số PWM
const int freq = 5000;      // Tần số 5kHz
const int resolution = 8;   // Độ phân giải 8-bit (giá trị từ 0 - 255)
 
void setup(){
  // Cấu hình chân LED sử dụng PWM thông qua ledcAttach
  ledcAttach(ledPin, freq, resolution);
  
  // Nếu bạn muốn gắn vào một kênh cụ thể (ví dụ kênh 0), hãy dùng:
  // ledcAttachChannel(ledPin, freq, resolution, 0);
}
 
void loop(){
  // Tăng dần độ sáng của LED
  for(int dutyCycle = 0; dutyCycle <= 255; dutyCycle++){   
    // Điều khiển chu kỳ nhiệm vụ bằng ledcWrite
    ledcWrite(ledPin, dutyCycle);
    delay(15);
  }

  // Giảm dần độ sáng của LED
  for(int dutyCycle = 255; dutyCycle >= 0; dutyCycle--){
    // Điều khiển chu kỳ nhiệm vụ bằng ledcWrite
    ledcWrite(ledPin, dutyCycle);   
    delay(15);
  }
}