/*
  Dự án hướng dẫn tại AIOT Learning Hub
  Điều khiển động cơ bước 28BYJ-48 với ULN2003 bằng ESP8266 NodeMCU
*/

#include <AccelStepper.h>

const int stepsPerRevolution = 2048;  // Số bước cho mỗi vòng quay đầy đủ

// Định nghĩa các chân kết nối Driver ULN2003
#define IN1 5
#define IN2 4
#define IN3 14
#define IN4 12

// Khởi tạo đối tượng stepper với chế độ HALF4WIRE (nửa bước, 4 dây)
// Lưu ý: Thứ tự chân cho 28BYJ-48 thường là IN1, IN3, IN2, IN4
AccelStepper stepper(AccelStepper::HALF4WIRE, IN1, IN3, IN2, IN4);

void setup() {
  // Khởi tạo cổng Serial để theo dõi qua máy tính
  Serial.begin(115200);
  
  // Thiết lập tốc độ tối đa và gia tốc cho động cơ
  stepper.setMaxSpeed(500);     // Tốc độ tối đa (bước/giây)
  stepper.setAcceleration(100); // Gia tốc (bước/giây^2)
  
  // Đặt vị trí đích ban đầu là một vòng quay đầy đủ
  stepper.moveTo(stepsPerRevolution);
}

void loop() {
  // Kiểm tra xem động cơ đã đến vị trí đích chưa
  if (stepper.distanceToGo() == 0){
    // Nếu đã tới đích, đảo ngược vị trí để quay ngược lại
    stepper.moveTo(-stepper.currentPosition());
    Serial.println("Đang thay đổi hướng quay...");
  }
  
  // Thực hiện di chuyển động cơ (gọi hàm này liên tục trong loop)
  stepper.run();
}