from machine import Pin, ADC
from time import sleep

# Khởi tạo đối tượng ADC trên chân GPIO 34
pot = ADC(Pin(34))

# Thiết lập mức suy giảm (attenuation) để đọc toàn dải điện áp từ 0V đến 3.3V
pot.atten(ADC.ATTN_11DB)       # Full range: 3.3v

while True:
  pot_value = pot.read() # Đọc giá trị analog
  print(pot_value)       # In giá trị ra màn hình console
  sleep(0.1)             # Tạm dừng 0.1 giây