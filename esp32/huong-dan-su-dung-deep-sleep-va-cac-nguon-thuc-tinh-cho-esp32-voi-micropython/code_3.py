import esp32
from machine import deepsleep
from machine import Pin
from time import sleep

# Định nghĩa các chân thức tỉnh là Input
wake1 = Pin(14, mode=Pin.IN)
wake2 = Pin(12, mode=Pin.IN)

# Thiết lập nguồn thức tỉnh ext1: Thức dậy khi BẤT KỲ chân nào trong danh sách lên mức CAO
esp32.wake_on_ext1(pins=(wake1, wake2), level=esp32.WAKEUP_ANY_HIGH)

# --- Phần mã thực hiện tác vụ chính của bạn đặt ở đây ---
print('Tôi đã thức dậy nhờ một trong các nút nhấn! Ngủ lại sau 10 giây.')
sleep(10)
print('Đang đi ngủ...')
deepsleep()