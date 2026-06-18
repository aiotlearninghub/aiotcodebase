import time
from umqttsimple import MQTTClient
import ubinascii
import machine
import micropython
import network
import esp
import BME280
from machine import Pin, I2C

esp.osdebug(None)
import gc
gc.collect()

# Cấu hình mạng và Broker
ssid = 'TEN_WIFI_CUA_BAN'
password = 'MAT_KHAU_WIFI_CUA_BAN'
mqtt_server = '192.168.1.XXX' # Thay bằng IP của Raspberry Pi

client_id = ubinascii.hexlify(machine.unique_id())

# Các Topic publish dữ liệu
topic_pub_temp = b'esp/bme280/temperature'
topic_pub_hum = b'esp/bme280/humidity'
topic_pub_pres = b'esp/bme280/pressure'

last_message = 0
message_interval = 5 # Gửi dữ liệu mỗi 5 giây

# Kết nối WiFi
station = network.WLAN(network.STA_IF)
station.active(True)
station.connect(ssid, password)

while station.isconnected() == False:
  pass

print('Kết nối WiFi thành công')

# Cấu hình I2C cho ESP32 (SCL=22, SDA=21)
i2c = I2C(scl=Pin(22), sda=Pin(21), freq=10000)
# Đối với ESP8266 hãy dùng: i2c = I2C(scl=Pin(5), sda=Pin(4), freq=10000)

bme = BME280.BME280(i2c=i2c)

def connect_mqtt():
  global client_id, mqtt_server
  client = MQTTClient(client_id, mqtt_server)
  client.connect()
  print('Đã kết nối tới MQTT broker: %s' % (mqtt_server))
  return client

def restart_and_reconnect():
  print('Kết nối Broker thất bại. Đang khởi động lại...')
  time.sleep(10)
  machine.reset()

def read_bme_sensor():
  try:
    temp = b'%s' % bme.temperature[:-1]
    hum = b'%s' % bme.humidity[:-1]
    pres = b'%s'% bme.pressure[:-3]
    return temp, hum, pres
  except OSError as e:
    return ('Lỗi đọc cảm biến', '', '')

try:
  client = connect_mqtt()
except OSError as e:
  restart_and_reconnect()

while True:
  try:
    if (time.time() - last_message) > message_interval:
      temp, hum, pres = read_bme_sensor()
      print(f"Temp: {temp}, Hum: {hum}, Pres: {pres}")
      client.publish(topic_pub_temp, temp)
      client.publish(topic_pub_hum, hum)      
      client.publish(topic_pub_pres, pres)

      last_message = time.time()
  except OSError as e:
    restart_and_reconnect()