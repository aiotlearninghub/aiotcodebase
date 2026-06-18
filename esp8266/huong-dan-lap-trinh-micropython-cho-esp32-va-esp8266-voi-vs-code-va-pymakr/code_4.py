from machine import Pin
from time import sleep

# Khai báo chân LED (GPIO 2 cho hầu hết ESP32/ESP8266)
led = Pin(2, Pin.OUT)

while True:
  # Đảo trạng thái LED
  led.value(not led.value())
  # Chờ 0.5 giây
  sleep(0.5)