from machine import Pin
from time import sleep

# Cấu hình chân GPIO 5 làm đầu ra cho LED
led = Pin(5, Pin.OUT)
# Cấu hình chân GPIO 4 làm đầu vào cho nút nhấn
button = Pin(4, Pin.IN)

while True:
  # Gán giá trị của LED bằng chính giá trị đọc được từ nút nhấn
  led.value(button.value())
  # Tạm dừng một khoảng ngắn để ổn định hệ thống
  sleep(0.1)