# Author: Emmanuel Odunlade - Edited for AIOT Learning Hub
import time
import serial
import string
import pynmea2
import smtplib
from email.MIMEMultipart import MIMEMultipart
from email.MIMEText import MIMEText

# Thiết lập thông tin Email
fromaddr = "DIA_CHI_EMAIL_CUA_BAN@gmail.com"
pword = "MAT_KHAU_UNG_DUNG_CUA_BAN"
toaddr = "DIA_CHI_EMAIL_NHAN_THONG_BAO@gmail.com"

msg = MIMEMultipart()
msg['From'] = fromaddr
msg['To'] = toaddr
msg['Subject'] = "Cảnh báo thay đổi vị trí!"

# Cấu hình cổng Serial cho GPS
port = "/dev/ttyAMA0"
ser = serial.Serial(port, baudrate=9600, timeout=0.5)
dataout  = pynmea2.NMEAStreamReader()

while True:
    newdata = ser.readline()
    print ("Đang đọc dữ liệu vị trí...")
    if newdata[0:6] == '$GPGGA':
        newmsg = pynmea2.parse(newdata)
        newlat = newmsg.latitude
        print(f"Vĩ độ: {newlat}")
        newlong = newmsg.longitude
        print(f"Kinh độ: {newlong}")
        
        lat  = str(newlat)
        lon = str(newlong)
        content = "Phát hiện thay đổi vị trí! Xem trên Google Maps: http://maps.google.com/maps?q=" + lat + "," + lon
        Email = content
        msg.attach(MIMEText(Email, 'plain'))
        try:
            server = smtplib.SMTP('smtp.gmail.com', 587)
            server.starttls()
            server.login(fromaddr, pword)
            text = msg.as_string()
            server.sendmail(fromaddr, toaddr, text)
            server.quit()
            print ("Đã gửi email cảnh báo thành công!")
        except:
            print("Lỗi: Không thể gửi mail. Hãy kiểm tra lại cấu hình bảo mật Gmail.")

        time.sleep(3)