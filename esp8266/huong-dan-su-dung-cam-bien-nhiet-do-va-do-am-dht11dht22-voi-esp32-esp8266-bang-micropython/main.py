# Bài hướng dẫn chi tiết tại AIOT Learning Hub

from machine import Pin
from time import sleep
import dht 

# Khởi tạo cảm biến DHT22 trên chân GPIO 14
sensor = dht.DHT22(Pin(14))
# Nếu dùng DHT11, hãy comment dòng trên và bỏ comment dòng dưới:
#sensor = dht.DHT11(Pin(14))

while True:
  try:
    sleep(2) # Chờ 2 giây giữa mỗi lần đo (DHT22 cần tối thiểu 2s)
    sensor.measure()
    temp = sensor.temperature()
    hum = sensor.humidity()
    
    # Công thức chuyển đổi sang độ F
    temp_f = temp * (9/5) + 32.0
    
    print('Temperature: %3.1f C' %temp)
    print('Temperature: %3.1f F' %temp_f)
    print('Humidity: %3.1f %%' %hum)
  except OSError as e:
    print('Failed to read sensor.')