import machine, onewire, ds18x20, time

# Cấu hình chân GPIO kết nối với cảm biến
ds_pin = machine.Pin(4)
ds_sensor = ds18x20.DS18X20(onewire.OneWire(ds_pin))

# Quét tìm các địa chỉ của cảm biến DS18B20
roms = ds_sensor.scan()
print('Found DS devices: ', roms)

while True:
  # Yêu cầu tất cả các cảm biến chuyển đổi nhiệt độ
  ds_sensor.convert_temp()
  # Chờ 750ms để quá trình chuyển đổi hoàn tất
  time.sleep_ms(750)
  
  for rom in roms:
    print(rom)
    print(ds_sensor.read_temp(rom))
  
  time.sleep(5)