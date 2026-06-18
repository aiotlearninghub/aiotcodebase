from machine import Pin
from time import sleep

# Cấu hình cho ESP32 GPIO 26
relay = Pin(26, Pin.OUT)

# Cấu hình cho ESP8266 GPIO 5 (Bỏ comment dòng dưới nếu dùng ESP8266)
# relay = Pin(5, Pin.OUT)

while True:
  # BẬT RELAY (Vì là Active Low nên gửi giá trị 0 để bật)
  relay.value(0)
  sleep(10)
  
  # TẮT RELAY (Gửi giá trị 1 để tắt)
  relay.value(1)
  sleep(10)