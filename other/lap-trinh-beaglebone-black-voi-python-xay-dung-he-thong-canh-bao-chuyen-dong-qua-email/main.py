#!/usr/bin/python
 
# Import các thư viện cần thiết
import smtplib
import Adafruit_BBIO.GPIO as GPIO
import time
 
# Tạo một biến gọi là PIR, tham chiếu đến chân P8_11
PIR = "P8_11"
 
# Khởi tạo chân pin là đầu vào (INPUT)
GPIO.setup(PIR, GPIO.IN)
GPIO.add_event_detect(PIR, GPIO.RISING)

def send_email():
    # Cấu hình máy chủ SMTP của Gmail
    server = smtplib.SMTP('smtp.gmail.com', 587)
    server.ehlo()
    server.starttls()
    server.ehlo()
    
    # Thông tin tài khoản gửi và nhận (Thay thế bằng thông tin cá nhân của bạn)
    my_email = "your_email@gmail.com" 
    my_password = "REPLACE_WITH_YOUR_PASSWORD" # Sử dụng App Password nếu dùng Gmail
    destination = "receiver_email@gmail.com"
    text = "Canh bao: Da phat hien chuyen dong tai nha ban!"
    
    server.login(my_email, my_password)
    server.sendmail(my_email, destination, text)
    server.quit()
    print("Email thong bao da duoc gui thanh cong!")
       
# Vòng lặp chạy vô hạn để theo dõi cảm biến
while True:
    # Gửi email khi phát hiện sự kiện chuyển động (tín hiệu RISING)
    if GPIO.event_detected(PIR):
        send_email() 
    time.sleep(0.05) # Nghỉ 50 mili giây để tránh quá tải CPU