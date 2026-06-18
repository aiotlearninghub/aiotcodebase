#include "Keypad.h"
 
const byte ROWS = 4; // Số lượng hàng
const byte COLS = 3; // Số lượng cột

// Định nghĩa các ký tự tương ứng với từng phím trên bàn phím
char keys[ROWS][COLS] = {
{'1','2','3'},
{'4','5','6'},
{'7','8','9'},
{'#','0','*'}
};

// Khai báo chân kết nối của các hàng (R1=D8, R2=D7, R3=D6, R4=D5)
byte rowPins[ROWS] = {8, 7, 6, 5}; 
// Khai báo chân kết nối của các cột (C1=D4, C2=D3, C3=D2)
byte colPins[COLS] = {4, 3, 2};    

// Khởi tạo đối tượng keypad
Keypad keypad = Keypad(makeKeymap(keys), rowPins, colPins, ROWS, COLS);
 
void setup()
{
  Serial.begin(9600); // Mở cổng Serial để theo dõi kết quả trên máy tính
}
 
void loop()
{
  char key = keypad.getKey(); // Đọc phím đang được nhấn
  if (key != NO_KEY) {        // Nếu có một phím được nhấn
    Serial.println(key);      // In ký tự đó ra Serial Monitor
  }
}