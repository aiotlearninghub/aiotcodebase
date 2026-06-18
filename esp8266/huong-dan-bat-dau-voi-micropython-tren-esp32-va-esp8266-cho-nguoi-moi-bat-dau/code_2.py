from machine import Pin
from time import sleep

# Khai báo chân LED (thường là chân số 2 trên ESP32/ESP8266)
led = Pin(2, Pin.OUT)

while True:
  led.value(not led.value()) # Đảo trạng thái LED
  sleep(0.5)                 # Nghỉ 0.5 giây