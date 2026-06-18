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

# Thay thế bằng thông tin Wi-Fi của bạn
ssid = 'TÊN_WIFI_CỦA_BẠN'
password = 'MẬT_KHẨU_WIFI_CỦA_BẠN'

station = network.WLAN(network.STA_IF)

station.active(True)
station.connect(ssid, password)

while station.isconnected() == False:
  pass

print('Kết nối thành công!')
print(station.ifconfig())

# Cấu hình chân Relay
# ESP32 GPIO 26
relay = Pin(26, Pin.OUT)

# ESP8266 GPIO 5
# relay = Pin(5, Pin.OUT)