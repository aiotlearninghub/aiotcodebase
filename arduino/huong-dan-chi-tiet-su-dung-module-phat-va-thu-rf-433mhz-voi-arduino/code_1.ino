#include <RH_ASK.h>
#include <SPI.h> // Không thực sự sử dụng nhưng cần thiết để biên dịch

RH_ASK driver;

void setup()
{
    Serial.begin(9600);	  // Dùng để gỡ lỗi (debug)
    if (!driver.init())
         Serial.println("Khởi tạo thất bại");
}

void loop()
{
    const char *msg = "Hello World!";
    driver.send((uint8_t *)msg, strlen(msg));
    driver.waitPacketSent();
    delay(1000);
}