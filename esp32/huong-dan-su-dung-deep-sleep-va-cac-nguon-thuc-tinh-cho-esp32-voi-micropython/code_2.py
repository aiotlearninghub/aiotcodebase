import esp32
from machine import Pin
from machine import deepsleep
from time import sleep

# Định nghĩa chân thức tỉnh là GPIO 14, chế độ Input
wake1 = Pin(14, mode=Pin.IN)

# Thiết lập nguồn thức tỉnh ext0: Thức dậy khi chân wake1 lên mức CAO (HIGH)
esp32.wake_on_ext0(pin=wake1, level=esp32.WAKEUP_ANY_HIGH)

# --- Phần mã thực hiện tác vụ chính của bạn đặt ở đây ---
print('Tôi đã thức dậy nhờ nút nhấn! Tôi sẽ ngủ lại sau 10 giây.')
sleep(10)
print('Đang đi ngủ...')
deepsleep()