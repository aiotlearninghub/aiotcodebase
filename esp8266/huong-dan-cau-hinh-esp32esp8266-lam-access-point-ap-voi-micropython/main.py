# Hướng dẫn từ AIOT Learning Hub

try:
  import usocket as socket
except:
  import socket

import network

import esp
esp.osdebug(None)

import gc
gc.collect()

# Cấu hình tên Wi-Fi và mật khẩu cho Access Point
ssid = 'MicroPython-AP'
password = '123456789'

# Khởi tạo giao diện mạng ở chế độ Access Point
ap = network.WLAN(network.AP_IF)
ap.active(True)
ap.config(essid=ssid, password=password)

while ap.active() == False:
  pass

print('Kết nối thành công!')
print(ap.ifconfig())

# Hàm tạo nội dung trang web HTML
def web_page():
  html = """<html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head>
  <body><h1 style="text-align: center;">Hello, World!</h1><p style="text-align: center;">Chào mừng bạn đến với AIOT Learning Hub</p></body></html>"""
  return html

# Tạo Socket Server để lắng nghe yêu cầu HTTP
s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
s.bind(('', 80))
s.listen(5)

while True:
  conn, addr = s.accept()
  print('Có một kết nối từ %s' % str(addr))
  request = conn.recv(1024)
  print('Nội dung yêu cầu = %s' % str(request))
  response = web_page()
  conn.send(response)
  conn.close()