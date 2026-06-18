import time
from umqttsimple import MQTTClient
import ubinascii
import machine
import micropython
import network
import esp
esp.osdebug(None)
import gc
gc.collect()

ssid = 'REPLACE_WITH_YOUR_SSID' # Thay bằng SSID WiFi của bạn
password = 'REPLACE_WITH_YOUR_PASSWORD' # Thay bằng mật khẩu WiFi của bạn
mqtt_server = 'REPLACE_WITH_YOUR_MQTT_BROKER_IP' # IP của Raspberry Pi chạy Mosquitto
mqtt_user = 'REPLACE_WITH_YOUR_MQTT_USERNAME' # Username của Broker (nếu có)
mqtt_pass = 'REPLACE_WITH_YOUR_MQTT_PASSWORD' # Password của Broker (nếu có)

client_id = ubinascii.hexlify(machine.unique_id())
topic_sub = b'notification'
topic_pub = b'hello'

last_message = 0
message_interval = 5
counter = 0

station = network.WLAN(network.STA_IF)
station.active(True)
station.connect(ssid, password)

while station.isconnected() == False:
  pass

print('Connection successful')
print(station.ifconfig())