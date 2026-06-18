import machine
from machine import Pin
from time import sleep

# Cấu hình chân LED (thường là GPIO 2 trên nhiều board ESP8266)
led = Pin(2, Pin.OUT)

def deep_sleep(msecs):
  # cấu hình RTC.ALARM0 để có thể đánh thức thiết bị
  rtc = machine.RTC()
  rtc.irq(trigger=rtc.ALARM0, wake=machine.DEEPSLEEP)

  # thiết lập RTC.ALARM0 sẽ kích hoạt sau X mili giây (đánh thức thiết bị)
  rtc.alarm(rtc.ALARM0, msecs)

  # đưa thiết bị vào chế độ ngủ sâu
  machine.deepsleep()
  
# Nhấp nháy LED khi vừa thức dậy
led.value(1)
sleep(1)
led.value(0)
sleep(1)

# Chờ 5 giây để người dùng có thể kết nối Serial và upload code mới nếu cần
# Bạn nên xóa dòng này trong phiên bản cuối cùng của dự án thực tế
sleep(5)

print('Im awake, but Im going to sleep')

# Ngủ trong 10 giây (10.000 mili giây)
deep_sleep(10000)