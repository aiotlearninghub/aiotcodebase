/*********
  AIOT Learning Hub
*********/

#define timeSeconds 10 // Thời gian LED sáng (giây)

// Thiết lập chân GPIO cho LED và Cảm biến PIR
const int led = 12;
const int motionSensor = 14;

// Biến hỗ trợ Timer
unsigned long now = millis();
unsigned long lastTrigger = 0;
boolean startTimer = false;

// Hàm ISR: Kiểm tra chuyển động, bật LED và bắt đầu đếm giờ
ICACHE_RAM_ATTR void detectsMovement() {
  Serial.println("PHÁT HIỆN CHUYỂN ĐỘNG!!!");
  digitalWrite(led, HIGH);
  startTimer = true;
  lastTrigger = millis();
}

void setup() {
  // Cổng Serial để debug
  Serial.begin(115200);
  
  // Thiết lập chân cảm biến là INPUT_PULLUP
  pinMode(motionSensor, INPUT_PULLUP);
  
  // Gán ngắt cho chân motionSensor, gọi hàm detectsMovement khi có tín hiệu RISING (LOW -> HIGH)
  attachInterrupt(digitalPinToInterrupt(motionSensor), detectsMovement, RISING);

  // Thiết lập LED là OUTPUT và khởi tạo trạng thái LOW
  pinMode(led, OUTPUT);
  digitalWrite(led, LOW);
}

void loop() {
  // Cập nhật thời gian hiện tại liên tục
  now = millis();
  
  // Kiểm tra nếu timer đang chạy và đã quá thời gian quy định thì tắt LED
  if(startTimer && (now - lastTrigger > (timeSeconds * 1000))) {
    Serial.println("Kết thúc chuyển động...");
    digitalWrite(led, LOW);
    startTimer = false;
  }
}