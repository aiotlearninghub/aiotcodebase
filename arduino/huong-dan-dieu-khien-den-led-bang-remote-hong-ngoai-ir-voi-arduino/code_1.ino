#include <IRremote.h>

const int RECV_PIN = 11;

void setup() {
  Serial.begin(9600);
  IrReceiver.begin(RECV_PIN, ENABLE_LED_FEEDBACK); // Khởi tạo bộ thu
}

void loop() {
  if (IrReceiver.decode()) { // Kiểm tra nếu có dữ liệu được nhận
    // Loại bỏ các giao thức không xác định
    if (IrReceiver.decodedIRData.protocol == UNKNOWN) {
      IrReceiver.resume(); // Tiếp tục nhận tín hiệu tiếp theo
      return; // Bỏ qua vòng lặp này
    }

    // In dữ liệu nhận được ra Serial Monitor
    IrReceiver.printIRResultShort(&Serial); 

    IrReceiver.resume(); // Tiếp tục nhận tín hiệu tiếp theo
  }
  delay(100);
}