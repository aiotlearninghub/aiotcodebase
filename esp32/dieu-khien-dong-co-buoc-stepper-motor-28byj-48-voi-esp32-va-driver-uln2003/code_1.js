/*
  Hướng dẫn từ AIOT Learning Hub
  Điều khiển động cơ bước 28BYJ-48 với ESP32 và ULN2003
*/
#include <Stepper.h>

const int stepsPerRevolution = 2048;  // Số bước cho một vòng quay hoàn chỉnh

// Định nghĩa các chân kết nối Driver ULN2003
#define IN1 19
#define IN2 18
#define IN3 5
#define IN4 17

// Khởi tạo thư viện Stepper
// Lưu ý: Thứ tự chân cho 28BYJ-48 là IN1, IN3, IN2, IN4
Stepper myStepper(stepsPerRevolution, IN1, IN3, IN2, IN4);

void setup() {
  // Thiết lập tốc độ quay là 5 vòng/phút (rpm)
  myStepper.setSpeed(5);
  
  // Khởi tạo cổng Serial để theo dõi
  Serial.begin(115200);
}

void loop() {
  // Quay một vòng theo chiều kim đồng hồ:
  Serial.println("clockwise");
  myStepper.step(stepsPerRevolution);
  delay(1000);

  // Quay một vòng ngược chiều kim đồng hồ:
  Serial.println("counterclockwise");
  myStepper.step(-stepsPerRevolution);
  delay(1000);
}