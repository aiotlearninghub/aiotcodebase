import picamera

# Khởi tạo camera
camera = picamera.PiCamera()

# Thiết lập độ phân giải cho video
camera.resolution = (640, 480)

# Bắt đầu ghi hình vào file test_video.h264
camera.start_recording('test_video.h264')

# Quay trong vòng 5 giây
camera.wait_recording(5)

# Dừng ghi hình
camera.stop_recording()

print('Hoàn tất quá trình quay video!')