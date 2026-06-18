# Chi tiết dự án tại AIOT Learning Hub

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
import BME280

# ESP32 - Phân bổ chân
i2c = I2C(scl=Pin(22), sda=Pin(21), freq=10000)
# ESP8266 - Phân bổ chân
#i2c = I2C(scl=Pin(5), sda=Pin(4), freq=10000)

ssid = 'THAY_TEN_WIFI_CUA_BAN'
password = 'THAY_MAT_KHAU_WIFI_CUA_BAN'

station = network.WLAN(network.STA_IF)
station.active(True)
station.connect(ssid, password)

while station.isconnected() == False:
  pass

print('Kết nối WiFi thành công!')
print(station.ifconfig())