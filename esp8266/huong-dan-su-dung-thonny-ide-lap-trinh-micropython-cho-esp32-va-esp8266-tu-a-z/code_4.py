from machine import Pin
led = Pin(2, Pin.OUT)
led.value(1) # Bật đối với ESP32, tắt đối với ESP8266 (logic ngược)