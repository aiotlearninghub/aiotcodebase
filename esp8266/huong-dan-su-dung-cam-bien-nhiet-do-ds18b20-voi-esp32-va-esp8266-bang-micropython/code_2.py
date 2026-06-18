try:
  import usocket as socket
except:
  import socket
  
from time import sleep
from machine import Pin
import onewire, ds18x20
import network
import esp
import gc

esp.osdebug(None)
gc.collect()

# Cấu hình cảm biến
ds_pin = Pin(4)
ds_sensor = ds18x20.DS18X20(onewire.OneWire(ds_pin))

# Thay thế bằng thông tin Wi-Fi của bạn
ssid = 'TEN_WIFI_CUA_BAN'
password = 'MAT_KHAU_WIFI_CUA_BAN'

station = network.WLAN(network.STA_IF)
station.active(True)
station.connect(ssid, password)

while station.isconnected() == False:
  pass

print('Kết nối thành công!')
print(station.ifconfig())