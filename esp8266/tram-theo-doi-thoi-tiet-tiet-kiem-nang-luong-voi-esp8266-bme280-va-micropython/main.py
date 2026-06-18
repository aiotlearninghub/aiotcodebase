# Chi tiết dự án tại AIOT Learning Hub
import machine
from machine import Pin, I2C

import BME280
import network
import urequests
from time import sleep

import esp
esp.osdebug(None)

import gc
gc.collect()

ssid = 'THAY_THE_TEN_WIFI_CUA_BAN'
password = 'THAY_THE_MAT_KHAU_WIFI_CUA_BAN'

api_key = 'THAY_THE_API_KEY_IFTTT_CUA_BAN'

ms_sleep_time = 600000 # Ngủ trong 10 phút (miligiây)

station = network.WLAN(network.STA_IF)

station.active(True)
station.connect(ssid, password)

while station.isconnected() == False:
  pass

print('Kết nối thành công')
print(station.ifconfig())

def deep_sleep(msecs) :
  # Cấu hình RTC.ALARM0 để đánh thức thiết bị
  rtc = machine.RTC()
  rtc.irq(trigger=rtc.ALARM0, wake=machine.DEEPSLEEP)

  # Thiết lập báo thức sau X miligiây
  rtc.alarm(rtc.ALARM0, msecs)

  # Đưa thiết bị vào chế độ ngủ sâu
  machine.deepsleep()

# Cấu hình chân cho ESP8266
i2c = I2C(scl=Pin(5),sda=Pin(4), freq=10000)

# Nếu dùng ESP32, hãy comment dòng trên và mở comment dòng dưới:
#i2c = I2C(scl=Pin(22),sda=Pin(21), freq=10000)

try:
  bme = BME280.BME280(i2c=i2c)
  temp = bme.temperature
  hum = bme.humidity
  pres = bme.pressure

  # Loại bỏ đơn vị (C, %, hPa) để chỉ lấy số cho dễ phân tích dữ liệu
  sensor_readings = {'value1':temp[:-1], 'value2':hum[:-1], 'value3':pres[:-3]}
  print(sensor_readings)

  request_headers = {'Content-Type': 'application/json'}

  request = urequests.post(
    'http://maker.ifttt.com/trigger/bme_280_readings/with/key/' + api_key,
    json=sensor_readings,
    headers=request_headers)
  print(request.text)
  request.close()

except OSError as e:
  print('Lỗi đọc hoặc gửi dữ liệu cảm biến.')

sleep(10)

# Cho ESP8266 đi ngủ sâu
deep_sleep(ms_sleep_time)

# Nếu dùng ESP32, hãy comment dòng trên và mở comment dòng dưới:
#machine.deepsleep(ms_sleep_time)