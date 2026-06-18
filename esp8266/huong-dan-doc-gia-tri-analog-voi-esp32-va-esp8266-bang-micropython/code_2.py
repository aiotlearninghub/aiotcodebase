from machine import Pin, ADC
from time import sleep

# Khởi tạo đối tượng ADC trên chân A0 (chân 0)
pot = ADC(0)

while True:
  pot_value = pot.read() # Đọc giá trị analog
  print(pot_value)       # In giá trị ra màn hình console
  sleep(0.1)             # Tạm dừng 0.1 giây