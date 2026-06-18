/* 
 * Dự án điều khiển LED bằng Remote IR
 * Được hướng dẫn bởi AIOT Learning Hub
*/
 
#include <IRremote.h>

const int RECV_PIN = 11;

const int bluePin = 10;
const int greenPin = 9;
const int yellowPin = 8;

void setup() {
  Serial.begin(9600); // Bắt đầu giao tiếp Serial
  IrReceiver.begin(RECV_PIN, ENABLE_LED_FEEDBACK); // Khởi động bộ thu

  pinMode(bluePin, OUTPUT);    // Thiết lập các chân LED là đầu ra
  pinMode(greenPin, OUTPUT);
  pinMode(yellowPin, OUTPUT);
}

void loop() {
  // Giải mã tín hiệu hồng ngoại đầu vào
  if (IrReceiver.decode()) {
    if (IrReceiver.decodedIRData.protocol == UNKNOWN) {
      IrReceiver.resume(); 
      return; 
    }

    // In lệnh nhận được để debug
    IrReceiver.printIRResultShort(&Serial);

    switch (IrReceiver.decodedIRData.command) {
      case 0x01: // Thay bằng mã Bật LED Xanh
        digitalWrite(bluePin, HIGH);
        Serial.println("Blue LED ON");
        break;

      case 0x02: // Thay bằng mã Bật LED Xanh Lá
        digitalWrite(greenPin, HIGH);
        Serial.println("Green LED ON");
        break;

      case 0x03: // Thay bằng mã Bật LED Vàng
        digitalWrite(yellowPin, HIGH);
        Serial.println("Yellow LED ON");
        break;

      case 0x04: // Thay bằng mã Tắt LED Xanh
        digitalWrite(bluePin, LOW);
        Serial.println("Blue LED OFF");
        break;

      case 0x05: // Thay bằng mã Tắt LED Xanh Lá
        digitalWrite(greenPin, LOW);
        Serial.println("Green LED OFF");
        break;

      case 0x06: // Thay bằng mã Tắt LED Vàng
        digitalWrite(yellowPin, LOW);
        Serial.println("Yellow LED OFF");
        break;

      default: // Lệnh không xác định
        Serial.println("Unknown Command");
        break;
    }

    IrReceiver.resume(); // Sẵn sàng nhận giá trị tiếp theo
  }
  delay(10);
}