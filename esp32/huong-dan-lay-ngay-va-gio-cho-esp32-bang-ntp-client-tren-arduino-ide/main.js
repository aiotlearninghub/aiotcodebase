/*********
  AIOT Learning Hub - Hướng dẫn lấy ngày giờ với ESP32
  Dựa trên thư viện NTP Client
*********/

#include <WiFi.h>
#include <NTPClient.h>
#include <WiFiUdp.h>

// Thay thế bằng thông tin WiFi của bạn
const char* ssid     = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

// Định nghĩa NTP Client để lấy thời gian
WiFiUDP ntpUDP;
NTPClient timeClient(ntpUDP);

// Các biến lưu trữ ngày và giờ
String formattedDate;
String dayStamp;
String timeStamp;

void setup() {
  // Khởi tạo Serial Monitor
  Serial.begin(115200);
  Serial.print("Connecting to ");
  Serial.println(ssid);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  // In địa chỉ IP cục bộ khi kết nối thành công
  Serial.println("");
  Serial.println("WiFi connected.");
  Serial.println("IP address: ");
  Serial.println(WiFi.localIP());

// Khởi tạo NTPClient để lấy thời gian
  timeClient.begin();
  // Thiết lập độ lệch thời gian tính bằng giây để điều chỉnh theo múi giờ của bạn.
  // Ví dụ: 
  // GMT +1 = 3600
  // GMT +7 (Việt Nam) = 7 * 3600 = 25200
  // GMT -1 = -3600
  // GMT 0 = 0
  timeClient.setTimeOffset(3600); // Thay đổi thành 25200 cho múi giờ Việt Nam
}

void loop() {
  while(!timeClient.update()) {
    timeClient.forceUpdate();
  }
  // formattedDate sẽ có định dạng: 2018-05-28T16:00:13Z
  // Chúng ta cần tách ngày và giờ ra riêng biệt
  formattedDate = timeClient.getFormattedDate();
  Serial.println(formattedDate);

  // Trích xuất ngày
  int splitT = formattedDate.indexOf("T");
  dayStamp = formattedDate.substring(0, splitT);
  Serial.print("DATE: ");
  Serial.println(dayStamp);
  
  // Trích xuất giờ
  timeStamp = formattedDate.substring(splitT+1, formattedDate.length()-1);
  Serial.print("HOUR: ");
  Serial.println(timeStamp);
  delay(1000);
}