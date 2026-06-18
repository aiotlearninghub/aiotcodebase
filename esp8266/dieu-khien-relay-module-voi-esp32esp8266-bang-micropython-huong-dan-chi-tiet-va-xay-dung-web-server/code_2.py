try:
  import usocket as socket
except:
  import socket

from machine import Pin
import network

import esp
esp.osdebug(None)

import gc
gc.collect()

ssid = 'REPLACE_WITH_YOUR_SSID'
password = 'REPLACE_WITH_YOUR_PASSWORD'

station = network.WLAN(network.STA_IF)

station.active(True)
station.connect(ssid, password)

while station.isconnected() == False:
  pass

print('Kết nối thành công!')
print(station.ifconfig())

# Cấu hình chân Relay cho ESP32 GPIO 26
relay = Pin(26, Pin.OUT)

# Cấu hình cho ESP8266 GPIO 5 (Bỏ comment nếu dùng ESP8266)
# relay = Pin(5, Pin.OUT)