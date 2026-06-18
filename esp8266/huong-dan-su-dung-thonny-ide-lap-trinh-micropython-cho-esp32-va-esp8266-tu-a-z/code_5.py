from machine import Pin
from time import sleep

# Khai báo chân LED (chân số 2 thường là LED tích hợp)
led = Pin(2, Pin.OUT)

while True:
    # Đảo trạng thái đèn LED
    led.value(not led.value())
    # Chờ 0.5 giây
    sleep(0.5)