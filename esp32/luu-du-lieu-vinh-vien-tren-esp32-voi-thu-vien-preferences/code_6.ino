#include <nvs_flash.h>

void setup() {
  nvs_flash_erase(); // Xóa toàn bộ phân vùng NVS
  nvs_flash_init();  // Khởi tạo lại phân vùng NVS
  while(true);
}

void loop() {
}