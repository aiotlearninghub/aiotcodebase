# Cấu hình hệ thống bởi AIOT Learning Hub

try:
  import usocket as socket
except:
  import socket
  
from time import sleep
from machine import Pin, I2C
import network
import esp
esp.osdebug(None)
import gc
gc.collect()
from bme680 import *

# Cấu hình chân cho ESP32
i2c = I2C(scl=Pin(22), sda=Pin(21))
# Nếu dùng ESP8266, hãy comment dòng trên và bỏ comment dòng dưới:
# i2c = I2C(scl=Pin(5), sda=Pin(4))

ssid = 'TÊN_WIFI_CỦA_BẠN'
password = 'MẬT_KHẨU_WIFI_CỦA_BẠN'

station = network.WLAN(network.STA_IF)
station.active(True)
station.connect(ssid, password)

while station.isconnected() == False:
  pass

print('Kết nối WiFi thành công')
print(station.ifconfig())