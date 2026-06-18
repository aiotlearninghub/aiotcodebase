from machine import Pin, I2C
from time import sleep
from bme680 import *

# Thiết lập chân cho ESP32
i2c = I2C(scl=Pin(22), sda=Pin(21))

# Thiết lập chân cho ESP8266 (Bỏ comment dòng dưới và comment dòng trên nếu dùng ESP8266)
# i2c = I2C(scl=Pin(5), sda=Pin(4))

bme = BME680_I2C(i2c=i2c)

while True:
  try:
    temp = str(round(bme.temperature, 2)) + ' C'
    hum = str(round(bme.humidity, 2)) + ' %'
    pres = str(round(bme.pressure, 2)) + ' hPa'
    gas = str(round(bme.gas/1000, 2)) + ' KOhms'

    print('Temperature:', temp)
    print('Humidity:', hum)
    print('Pressure:', pres)
    print('Gas:', gas)
    print('-------')
  except OSError as e:
    print('Failed to read sensor.')
 
  sleep(5)