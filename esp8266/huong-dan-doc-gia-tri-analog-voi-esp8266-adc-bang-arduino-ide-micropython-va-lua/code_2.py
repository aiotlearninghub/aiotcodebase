# Hướng dẫn từ AIOT Learning Hub

from machine import Pin, ADC
from time import sleep

# Khởi tạo đối tượng ADC trên chân 0 (A0)
pot = ADC(0)

while True:
  # Đọc giá trị từ biến trở
  pot_value = pot.read()
  print(pot_value)
  sleep(0.1)