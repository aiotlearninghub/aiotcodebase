/* 
    Blink without Delay - Hướng dẫn từ AIOT Learning Hub
*/

// Các hằng số không thay đổi
const int ledPin = 13;      // Số chân kết nối LED

// Các biến sẽ thay đổi trong quá trình chạy
int ledState = LOW;             // Trạng thái hiện tại của LED

// Sử dụng "unsigned long" cho các biến lưu trữ thời gian 
// vì giá trị này sẽ tăng lên rất nhanh và vượt quá khả năng lưu trữ của kiểu int
unsigned long previousMillis = 0;        // Lưu thời gian cuối cùng LED được cập nhật

// Khoảng thời gian nhấp nháy (mili giây)
const long interval = 1000;           

void setup() {
  // Thiết lập chân digital là đầu ra (OUTPUT)
  pinMode(ledPin, OUTPUT);
}

void loop() {
  // Tại đây bạn có thể đặt các đoạn code cần chạy liên tục mà không bị gián đoạn.

  // Lấy thời gian hiện tại
  unsigned long currentMillis = millis();

  // Kiểm tra xem khoảng cách giữa thời gian hiện tại và lần cập nhật cuối cùng 
  // đã lớn hơn hoặc bằng khoảng thời gian mong muốn (interval) hay chưa
  if (currentMillis - previousMillis >= interval) {
    // Lưu lại thời gian hiện tại làm mốc cho lần tiếp theo
    previousMillis = currentMillis;

    // Đảo trạng thái LED: Nếu đang TẮT thì BẬT, và ngược lại
    if (ledState == LOW) {
      ledState = HIGH;
    } else {
      ledState = LOW;
    }

    // Cập nhật trạng thái ra chân LED
    digitalWrite(ledPin, ledState);
  }
}