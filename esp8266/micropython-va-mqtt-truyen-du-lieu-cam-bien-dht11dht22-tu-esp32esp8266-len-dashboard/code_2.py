import time
from umqttsimple import MQTTClient
import ubinascii
import machine
import micropython
import network
import esp
from machine import Pin
import dht
esp.osdebug(None)
import gc
gc.collect()

# THAY ĐỔI THÔNG TIN TẠI ĐÂY
ssid = 'REPLACE_WITH_YOUR_SSID' 
password = 'REPLACE_WITH_YOUR_PASSWORD'
mqtt_server = '192.168.1.XXX' # IP của Raspberry Pi cài Mosquitto

client_id = ubinascii.hexlify(machine.unique_id())

topic_pub_temp = b'esp/dht/temperature'
topic_pub_hum = b'esp/dht/humidity'

last_message = 0
message_interval = 5 # Gửi dữ liệu mỗi 5 giây

station = network.WLAN(network.STA_IF)

station.active(True)
station.connect(ssid, password)

while station.isconnected() == False:
  pass

print('Kết nối WiFi thành công')

# Sử dụng DHT22 (Thay bằng dht.DHT11 nếu bạn dùng DHT11)
sensor = dht.DHT22(Pin(14)) 

def connect_mqtt():
  global client_id, mqtt_server
  client = MQTTClient(client_id, mqtt_server)
  client.connect()
  print('Đã kết nối tới MQTT broker: %s' % (mqtt_server))
  return client

def restart_and_reconnect():
  print('Kết nối MQTT thất bại. Đang khởi động lại...')
  time.sleep(10)
  machine.reset()

def read_sensor():
  try:
    sensor.measure()
    temp = sensor.temperature()
    hum = sensor.humidity()
    if (isinstance(temp, float) and isinstance(hum, float)) or (isinstance(temp, int) and isinstance(hum, int)):
      temp = (b'{0:3.1f},'.format(temp))
      hum =  (b'{0:3.1f},'.format(hum))
      return temp, hum
    else:
      return('Giá trị cảm biến không hợp lệ.')
  except OSError as e:
    return('Lỗi đọc cảm biến.')

try:
  client = connect_mqtt()
except OSError as e:
  restart_and_reconnect()

while True:
  try:
    if (time.time() - last_message) > message_interval:
      temp, hum = read_sensor()
      print(temp)
      print(hum)
      client.publish(topic_pub_temp, temp)
      client.publish(topic_pub_hum, hum)
      last_message = time.time()
  except OSError as e:
    restart_and_reconnect()