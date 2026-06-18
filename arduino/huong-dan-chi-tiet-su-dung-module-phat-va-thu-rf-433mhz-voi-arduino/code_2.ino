#include <RH_ASK.h>
#include <SPI.h> // Không thực sự sử dụng nhưng cần thiết để biên dịch

RH_ASK driver;

void setup()
{
    Serial.begin(9600);	// Dùng để gỡ lỗi (debug)
    if (!driver.init())
         Serial.println("Khởi tạo thất bại");
}

void loop()
{
    uint8_t buf[12];
    uint8_t buflen = sizeof(buf);
    if (driver.recv(buf, &buflen)) // Chế độ không chặn (non-blocking)
    {
      int i;
      // Khi nhận được tin nhắn có checksum hợp lệ, in ra màn hình.
      Serial.print("Message: ");
      Serial.println((char*)buf);         
    }
}