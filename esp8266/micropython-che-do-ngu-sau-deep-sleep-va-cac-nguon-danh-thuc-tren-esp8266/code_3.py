from machine import deepsleep
from machine import Pin
from time import sleep

led = Pin (2, Pin.OUT)

# Nhấp nháy LED báo hiệu thiết bị vừa thức dậy
led.value(0)
sleep(1)
led.value(1)
sleep(1)

# Chờ 5 giây để có thể kết nối nạp code mới nếu cần
sleep(5)
print('Im awake, but Im going to sleep')
sleep(1)

# Đi vào chế độ ngủ sâu vô thời hạn (Indefinite Sleep)
deepsleep()