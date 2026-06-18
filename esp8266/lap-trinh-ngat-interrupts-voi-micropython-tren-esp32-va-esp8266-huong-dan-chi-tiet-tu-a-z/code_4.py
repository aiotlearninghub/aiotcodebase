from machine import Pin
from time import sleep

# Biến toàn cục để theo dõi trạng thái chuyển động
motion = False

# Hàm xử lý ngắt: được gọi khi cảm biến PIR phát hiện chuyển động
def handle_interrupt(pin):
    global motion
    motion = True
    global interrupt_pin
    interrupt_pin = pin 

# Cấu hình chân LED (GPIO 12) và chân Cảm biến PIR (GPIO 14)
led = Pin(12, Pin.OUT)
pir = Pin(14, Pin.IN)

# Thiết lập ngắt: Kích hoạt khi tín hiệu từ THẤP lên CAO (IRQ_RISING)
pir.irq(trigger=Pin.IRQ_RISING, handler=handle_interrupt)

while True:
    if motion:
        print('Motion detected! Interrupt caused by:', interrupt_pin)
        led.value(1)      # Bật LED
        sleep(20)         # Giữ LED sáng trong 20 giây
        led.value(0)      # Tắt LED
        print('Motion stopped!')
        motion = False    # Reset trạng thái để chờ lần ngắt tiếp theo