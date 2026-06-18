import machine

def deep_sleep(msecs):
  # Cấu hình RTC.ALARM0 để có thể đánh thức thiết bị
  rtc = machine.RTC()
  rtc.irq(trigger=rtc.ALARM0, wake=machine.DEEPSLEEP)
  # Thiết lập RTC.ALARM0 sẽ kích hoạt sau X mili giây, đánh thức thiết bị
  rtc.alarm(rtc.ALARM0, msecs)
  # Đưa thiết bị vào chế độ ngủ sâu
  machine.deepsleep()