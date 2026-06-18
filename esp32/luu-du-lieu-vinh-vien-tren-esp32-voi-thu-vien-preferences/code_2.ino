#include <Preferences.h>

Preferences preferences;

void setup() {
  Serial.begin(115200);
  Serial.println();

  // Mở namespace "my-app" ở chế độ đọc/ghi
  preferences.begin("my-app", false);

  // Đọc giá trị của khóa "counter", nếu không có thì mặc định là 0
  unsigned int counter = preferences.getUInt("counter", 0);

  // Tăng biến đếm thêm 1
  counter++;

  // In ra Serial Monitor
  Serial.printf("Current counter value: %u\n", counter);

  // Lưu giá trị mới vào Preferences
  preferences.putUInt("counter", counter);

  // Đóng Preferences
  preferences.end();

  Serial.println("Restarting in 10 seconds...");
  delay(10000);

  // Khởi động lại ESP32
  ESP.restart();
}

void loop() {
}