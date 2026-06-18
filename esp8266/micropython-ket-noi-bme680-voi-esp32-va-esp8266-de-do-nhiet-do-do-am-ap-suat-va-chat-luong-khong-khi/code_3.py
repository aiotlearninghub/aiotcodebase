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

# Thiết lập chân cho ESP32 (Thay đổi nếu dùng ESP8266)
i2c = I2C(scl=Pin(22), sda=Pin(21))

ssid = 'TEN_WIFI_CUA_BAN'
password = 'MAT_KHAU_WIFI_CUA_BAN'

station = network.WLAN(network.STA_IF)
station.active(True)
station.connect(ssid, password)

while station.isconnected() == False:
  pass

print('Connection successful')
print(station.ifconfig())