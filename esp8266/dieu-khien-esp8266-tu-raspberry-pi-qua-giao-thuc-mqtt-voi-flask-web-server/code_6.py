# 
# Dự án được chia sẻ bởi AIOT Learning Hub
# 

import paho.mqtt.client as mqtt
from flask import Flask, render_template, request
app = Flask(__name__)

mqttc=mqtt.Client()
mqttc.connect("localhost",1883,60)
mqttc.loop_start()

# Tạo một dictionary chứa thông tin chân pin, tên và trạng thái:
pins = {
   4 : {'name' : 'GPIO 4', 'board' : 'esp8266', 'topic' : 'esp8266/4', 'state' : 'False'},
   5 : {'name' : 'GPIO 5', 'board' : 'esp8266', 'topic' : 'esp8266/5', 'state' : 'False'}
   }

# Đưa dữ liệu pin vào dictionary template:
templateData = {
   'pins' : pins
   }

@app.route("/")
def main():
   # Truyền dữ liệu template sang file main.html và trả về cho người dùng
   return render_template('main.html', **templateData)

# Hàm này được thực thi khi có yêu cầu URL chứa số pin và hành động:
@app.route("/<board>/<changePin>/<action>")
def action(board, changePin, action):
   # Chuyển đổi số pin từ URL thành kiểu số nguyên:
   changePin = int(changePin)
   # Lấy tên thiết bị tương ứng với chân pin:
   devicePin = pins[changePin]['name']
   
   if action == "1" and board == 'esp8266':
      mqttc.publish(pins[changePin]['topic'],"1")
      pins[changePin]['state'] = 'True'

   if action == "0" and board == 'esp8266':
      mqttc.publish(pins[changePin]['topic'],"0")
      pins[changePin]['state'] = 'False'

   # Cập nhật lại template data:
   templateData = {
      'pins' : pins
   }

   return render_template('main.html', **templateData)

if __name__ == "__main__":
   app.run(host='0.0.0.0', port=8181, debug=True)