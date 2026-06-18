#include <Wire.h>
#include <Adafruit_APDS9960.h>

Adafruit_APDS9960 apds;

void setup() {
  Serial.begin(115200);
  
  if(!apds.begin()){
    Serial.println("Không tìm thấy cảm biến APDS9960! Vui lòng kiểm tra lại dây nối.");
    while(1); 
  }
  Serial.println("APDS9960 đã sẵn sàng!");

  // Bật tính năng đọc cử chỉ
  apds.enableGesture();
}

void loop() {
  // 1. Đọc giá trị tiệm cận (Proximity)
  uint8_t proximity = apds.readProximity();
  Serial.print("Tiệm cận: "); Serial.print(proximity);

  // 2. Đọc cường độ ánh sáng (Light)
  uint16_t light = apds.readAmbientLight();
  Serial.print(" | Ánh sáng: "); Serial.print(light);

  // 3. Đọc màu sắc (RGB)
  uint16_t r, g, b;
  apds.readColor(r, g, b);
  Serial.print(" | R: "); Serial.print(r);
  Serial.print(" G: "); Serial.print(g);
  Serial.print(" B: "); Serial.println(b);

  // 4. Kiểm tra cử chỉ (Gesture)
  if (apds.gestureAvailable()) {
    int gesture = apds.readGesture();
    switch (gesture) {
      case APDS9960_LEFT:
        Serial.println("=> Cử chỉ: VUỐT TRÁI");
        break;
      case APDS9960_RIGHT:
        Serial.println("=> Cử chỉ: VUỐT PHẢI");
        break;
      case APDS9960_UP:
        Serial.println("=> Cử chỉ: VUỐT LÊN");
        break;
      case APDS9960_DOWN:
        Serial.println("=> Cử chỉ: VUỐT XUỐNG");
        break;
      default:
        Serial.println("=> Không xác định được cử chỉ");
        break;
    }
  }
  
  delay(200); // Tạm dừng ngắn để dữ liệu dễ quan sát hơn
}