from machine import Pin
from time import sleep

# Đối với ESP32 sử dụng GPIO 26
relay = Pin(26, Pin.OUT)

# Đối với ESP8266 hãy bỏ comment dòng dưới và comment dòng trên
# relay = Pin(5, Pin.OUT)

while True:
  # BẬT RELAY (Kích mức thấp)
  relay.value(0)
  print("Relay ON")
  sleep(10)
  
  # TẮT RELAY
  relay.value(1)
  print("Relay OFF")
  sleep(10)