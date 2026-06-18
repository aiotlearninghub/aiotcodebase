import machine, neopixel

n = 48 # Số lượng bóng LED trong chuỗi
p = 5  # Chân GPIO điều khiển

np = neopixel.NeoPixel(machine.Pin(p), n)

# Thiết lập màu sắc (Đỏ, Xanh lá, Xanh dương) theo giá trị từ 0-255
np[0] = (255, 0, 0)       # Bóng thứ nhất: Màu đỏ
np[3] = (125, 204, 223)   # Bóng thứ tư: Màu xanh nhạt
np[7] = (120, 153, 23)    # Bóng thứ tám: Màu vàng chanh
np[10] = (255, 0, 153)    # Bóng thứ mười một: Màu hồng

np.write() # Cập nhật thay đổi lên LED