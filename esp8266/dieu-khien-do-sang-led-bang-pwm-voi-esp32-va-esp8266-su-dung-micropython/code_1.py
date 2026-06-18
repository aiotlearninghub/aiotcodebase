from machine import Pin, PWM
from time import sleep

# Thiết lập tần số xung nhịp (Hz)
frequency = 5000
# Khởi tạo đối tượng PWM trên chân GPIO 5 với tần số đã chọn
led = PWM(Pin(5), frequency)

while True:
  # Vòng lặp tăng dần Duty Cycle từ 0 đến 1023
  for duty_cycle in range(0, 1024):
    led.duty(duty_cycle) # Thay đổi độ sáng của LED
    sleep(0.005)         # Tạm dừng ngắn để tạo hiệu ứng mượt mà