from time import sleep
from picamera import PiCamera

# Khởi tạo đối tượng camera
camera = PiCamera()

# Thiết lập độ phân giải cho ảnh chụp
camera.resolution = (1024, 768)

# Bắt đầu chế độ xem trước (preview) trên màn hình
camera.start_preview()

# Đợi 2 giây để camera điều chỉnh ánh sáng và tiêu cự
sleep(2)

# Chụp ảnh và lưu vào file test_photo.jpg
camera.capture('test_photo.jpg')

print("Đã chụp ảnh thành công!")