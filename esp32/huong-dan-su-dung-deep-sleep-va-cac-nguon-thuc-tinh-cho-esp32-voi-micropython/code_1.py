from machine import deepsleep
from machine import Pin
from time import sleep

# Cấu hình chân LED onboard (thường là GPIO 2)
led = Pin(2, Pin.OUT)

# Nháy LED để thông báo thiết bị đã thức dậy
led.value(1)
sleep(1)
led.value(0)
sleep(1)

# Tạm dừng 5 giây để bạn có thể kịp kết nối Serial Monitor và nạp code mới nếu cần
sleep(5)

print('Tôi đã thức dậy, nhưng tôi chuẩn bị đi ngủ đây!')

# Ngủ sâu trong 10 giây (10.000 mili giây)
deepsleep(10000)