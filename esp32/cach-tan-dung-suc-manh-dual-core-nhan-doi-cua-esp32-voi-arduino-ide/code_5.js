/*********
  AIOT Learning Hub
  Hướng dẫn chạy Dual Core ESP32 nhấp nháy LED
*********/

TaskHandle_t Task1;
TaskHandle_t Task2;

// Định nghĩa chân GPIO cho LED
const int led1 = 2;
const int led2 = 4;

void setup() {
  Serial.begin(115200); 
  pinMode(led1, OUTPUT);
  pinMode(led2, OUTPUT);

  // Tạo Task 1: Chạy hàm Task1code(), ưu tiên 1, ghim vào Core 0
  xTaskCreatePinnedToCore(
                    Task1code,   /* Hàm tác vụ */
                    "Task1",     /* Tên task */
                    10000,       /* Kích thước Stack */
                    NULL,        /* Tham số */
                    1,           /* Độ ưu tiên */
                    &Task1,      /* Handle quản lý */
                    0);          /* Ghim vào Core 0 */                  
  delay(500); 

  // Tạo Task 2: Chạy hàm Task2code(), ưu tiên 1, ghim vào Core 1
  xTaskCreatePinnedToCore(
                    Task2code,   /* Hàm tác vụ */
                    "Task2",     /* Tên task */
                    10000,       /* Kích thước Stack */
                    NULL,        /* Tham số */
                    1,           /* Độ ưu tiên */
                    &Task2,      /* Handle quản lý */
                    1);          /* Ghim vào Core 1 */
    delay(500); 
}

// Task 1: Nhấp nháy LED 1 mỗi 1000 ms (Core 0)
void Task1code( void * pvParameters ){
  Serial.print("Task1 đang chạy trên core ");
  Serial.println(xPortGetCoreID());

  for(;;){
    digitalWrite(led1, HIGH);
    delay(1000);
    digitalWrite(led1, LOW);
    delay(1000);
  } 
}

// Task 2: Nhấp nháy LED 2 mỗi 700 ms (Core 1)
void Task2code( void * pvParameters ){
  Serial.print("Task2 đang chạy trên core ");
  Serial.println(xPortGetCoreID());

  for(;;){
    digitalWrite(led2, HIGH);
    delay(700);
    digitalWrite(led2, LOW);
    delay(700);
  }
}

void loop() {
  // Để trống vì các tác vụ đã được điều phối bởi FreeRTOS
}