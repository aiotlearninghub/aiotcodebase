// Thiết lập số chân pin
const int touchPin = 4; 
const int ledPin = 16;

// Thay đổi giá trị ngưỡng tùy theo thực tế đo được
const int threshold = 20;
// Biến lưu trữ giá trị đọc từ chân touch
int touchValue;

void setup(){
  Serial.begin(115200);
  delay(1000); 
  // Khởi tạo chân LED là đầu ra (OUTPUT)
  pinMode (ledPin, OUTPUT);
}

void loop(){
  // Đọc giá trị từ cảm biến chạm:
  touchValue = touchRead(touchPin);
  Serial.print(touchValue);
  
  // Kiểm tra nếu giá trị nhỏ hơn ngưỡng xác định
  if(touchValue < threshold){
    // Bật LED
    digitalWrite(ledPin, HIGH);
    Serial.println(" - LED on");
  }
  else{
    // Tắt LED
    digitalWrite(ledPin, LOW);
    Serial.println(" - LED off");
  }
  delay(500);
}