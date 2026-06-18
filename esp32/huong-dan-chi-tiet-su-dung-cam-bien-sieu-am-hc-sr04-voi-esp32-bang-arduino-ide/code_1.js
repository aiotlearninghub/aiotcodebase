/*********
  Project from AIOT Learning Hub
  Hướng dẫn sử dụng ESP32 với cảm biến HC-SR04
*********/

const int trigPin = 5;
const int echoPin = 18;

//định nghĩa vận tốc âm thanh tính theo cm/uS
#define SOUND_SPEED 0.034
#define CM_TO_INCH 0.393701

long duration;
float distanceCm;
float distanceInch;

void setup() {
  Serial.begin(115200); // Bắt đầu giao tiếp nối tiếp
  pinMode(trigPin, OUTPUT); // Thiết lập chân trigPin là Output
  pinMode(echoPin, INPUT); // Thiết lập chân echoPin là Input
}

void loop() {
  // Xóa chân trigPin để đảm bảo xung sạch
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);
  
  // Tạo xung HIGH trong 10 micro giây để kích hoạt cảm biến
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);
  
  // Đọc chân echoPin, trả về thời gian sóng truyền đi và quay về (micro giây)
  duration = pulseIn(echoPin, HIGH);
  
  // Tính toán khoảng cách bằng cm
  distanceCm = duration * SOUND_SPEED/2;
  
  // Chuyển đổi sang inch
  distanceInch = distanceCm * CM_TO_INCH;
  
  // In kết quả ra Serial Monitor
  Serial.print("Distance (cm): ");
  Serial.println(distanceCm);
  Serial.print("Distance (inch): ");
  Serial.println(distanceInch);
  
  delay(1000);
}