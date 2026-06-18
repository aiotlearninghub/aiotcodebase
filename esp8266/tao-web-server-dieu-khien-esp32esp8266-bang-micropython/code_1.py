# Dự án chi tiết tại AIOT Learning Hub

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

ssid = 'REPLACE_WITH_YOUR_SSID' # Thay bằng SSID Wi-Fi của bạn
password = 'REPLACE_WITH_YOUR_PASSWORD' # Thay bằng Password Wi-Fi của bạn

station = network.WLAN(network.STA_IF)

station.active(True)
station.connect(ssid, password)

while station.isconnected() == False:
  pass

print('Connection successful')
print(station.ifconfig())

led = Pin(2, Pin.OUT)