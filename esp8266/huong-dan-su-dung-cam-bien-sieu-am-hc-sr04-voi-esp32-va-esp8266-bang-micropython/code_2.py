from hcsr04 import HCSR04
from time import sleep

# Cấu hình cho ESP32 (Trigger Pin 5, Echo Pin 18)
sensor = HCSR04(trigger_pin=5, echo_pin=18, echo_timeout_us=10000)

# Nếu dùng ESP8266, hãy comment dòng trên và bỏ comment dòng dưới:
# sensor = HCSR04(trigger_pin=12, echo_pin=14, echo_timeout_us=10000)

while True:
    distance = sensor.distance_cm()
    print('Distance:', distance, 'cm')
    sleep(1)