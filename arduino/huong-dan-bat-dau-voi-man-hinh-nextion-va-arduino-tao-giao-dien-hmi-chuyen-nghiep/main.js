/*
 * Dự án điều khiển LED và cảm biến DHT11 với Nextion Display
 * Tài liệu hướng dẫn chi tiết tại AIOT Learning Hub
 */

#include "Nextion.h"
#include "DHT.h"

#define DHTPIN 4     // Chân kết nối cảm biến DHT
#define DHTTYPE DHT11   // Loại cảm biến DHT 11

DHT dht(DHTPIN, DHTTYPE);

// Chân điều khiển LED
const int led1 = 8;
const int led2 = 9;

// Khai báo các đối tượng Nextion - (Page ID, Component ID, "Tên đối tượng") 
NexText tState = NexText(0, 4, "tState"); 
NexButton bOn = NexButton(0, 2, "bOn");
NexButton bOff = NexButton(0, 3, "bOff");
NexSlider h0 = NexSlider(0, 5, "h0");
NexText tSlider = NexText(0, 6, "tSlider");
NexText tTempC = NexText(1, 5, "tTempC");
NexText tTempF = NexText(1, 4, "tTempF");
NexProgressBar jHumidity = NexProgressBar(1, 8, "jHumidity");
NexText tHumidity = NexText(1, 9, "tHumidity");
NexButton bUpdate = NexButton(1, 10, "bUpdate");

// Danh sách các đối tượng lắng nghe sự kiện chạm
NexTouch *nex_listen_list[] = {
  &bOn,
  &bOff,
  &h0,
  &bUpdate,
  NULL
};
 
/* Callback cho nút Bật LED */
void bOnPopCallback(void *ptr) {
  tState.setText("State: on");
  digitalWrite(led1, HIGH);
}

/* Callback cho nút Tắt LED */
void bOffPopCallback(void *ptr) {
  tState.setText("State: off");
  digitalWrite(led1, LOW);
}

/* Callback cho thanh trượt điều chỉnh độ sáng LED 2 */
void h0PopCallback(void *ptr) {
  uint32_t number = 0;
  char temp[10] = {0};
  h0.getValue(&number);
  utoa(number, temp, 10);
  tSlider.setText(temp);
  analogWrite(led2, number); 
}

/* Callback cập nhật dữ liệu từ cảm biến DHT11 */
void bUpdatePopCallback(void *ptr) {
  float h = dht.readHumidity();
  float t = dht.readTemperature();
  float f = dht.readTemperature(true);

  if (isnan(h) || isnan(t) || isnan(f)) {
    return;
  }
  
  // Cập nhật nhiệt độ Celsius
  static char temperatureCTemp[6];
  dtostrf(t, 6, 2, temperatureCTemp);
  tTempC.setText(temperatureCTemp);

  // Cập nhật độ ẩm
  char hTemp[10] = {0}; 
  utoa(int(h), hTemp, 10);
  tHumidity.setText(hTemp);
  jHumidity.setValue(int(h));

  // Cập nhật nhiệt độ Fahrenheit
  static char temperatureFTemp[6];
  dtostrf(f, 6, 2, temperatureFTemp);
  tTempF.setText(temperatureFTemp);
}

void setup(void) {    
  dht.begin();
  Serial.begin(9600);
  nexInit();

  // Gắn hàm callback cho các đối tượng
  bOn.attachPop(bOnPopCallback, &bOn);
  bOff.attachPop(bOffPopCallback, &bOff);
  h0.attachPop(h0PopCallback);
  bUpdate.attachPop(bUpdatePopCallback, &bUpdate);
    
  pinMode(led1, OUTPUT);
  pinMode(led2, OUTPUT);
}

void loop(void) {   
  nexLoop(nex_listen_list);
}