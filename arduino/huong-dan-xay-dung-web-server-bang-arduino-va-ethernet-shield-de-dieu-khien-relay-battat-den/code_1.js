/*
 * Dự án: Arduino Ethernet Web Server with Relay
 * Được chia sẻ bởi AIOT Learning Hub
*/

#include <SPI.h>
#include <Ethernet.h>

// Nhập địa chỉ MAC và IP cho bộ điều khiển của bạn dưới đây.
// Địa chỉ IP sẽ phụ thuộc vào dải mạng nội bộ của bạn:
byte mac[] = { 
  0xDE, 0xAD, 0xBE, 0xEF, 0xFE, 0xED };
IPAddress ip(192,168,1, 111);

// Khởi tạo thư viện Ethernet server với địa chỉ IP và cổng mong muốn
// (Cổng 80 là mặc định cho giao thức HTTP):
EthernetServer server(80);

// Trạng thái relay và chân kết nối
String relay1State = "Off";
const int relay = 7;

// Biến lưu trữ client
char linebuf[80];
int charcount=0;

void setup() { 
  // Cấu hình module Relay
  pinMode(relay, OUTPUT);
  digitalWrite(relay, HIGH); // Tắt relay ban đầu (với relay kích mức thấp)
  
  // Mở giao tiếp Serial để theo dõi tại baud rate 9600
  Serial.begin(9600);
  
  // Bắt đầu kết nối Ethernet và khởi chạy server:
  Ethernet.begin(mac, ip);
  server.begin();
  Serial.print("Server đang chạy tại địa chỉ: ");
  Serial.println(Ethernet.localIP());
}

// Hàm hiển thị trang điều khiển (dashboard) với nút bấm On/Off cho relay
void dashboardPage(EthernetClient &client) {
  client.println("<!DOCTYPE HTML><html><head>");
  client.println("<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"></head><body style=\"font-family: Arial; text-align: center;\">");                                                             
  client.println("<h3>Arduino Web Server - <a href=\"/\">Refresh</a></h3>");
  // Hiển thị trạng thái hiện tại của relay
  client.println("<h4>Relay 1 - State: " + relay1State + "</h4>");
  // Nếu relay đang tắt, hiển thị nút BẬT
  if(relay1State == "Off"){
    client.println("<a href=\"/relay1on\"><button style=\"padding: 10px 20px; font-size: 20px;\">ON</button></a>");
  }
  // Nếu relay đang bật, hiển thị nút TẮT
  else if(relay1State == "On"){
    client.println("<a href=\"/relay1off\"><button style=\"padding: 10px 20px; font-size: 20px;\">OFF</button></a>");                                                                    
  }
  client.println("</body></html>"); 
}

void loop() {
  // Lắng nghe các client kết nối đến
  EthernetClient client = server.available();
  if (client) {
    Serial.println("Có client mới kết nối");
    memset(linebuf,0,sizeof(linebuf));
    charcount=0;
    // Một yêu cầu http kết thúc bằng một dòng trống
    boolean currentLineIsBlank = true;
    while (client.connected()) {
      if (client.available()) {
       char c = client.read();
       // Đọc yêu cầu HTTP từng ký tự một
        linebuf[charcount]=c;
        if (charcount<sizeof(linebuf)-1) charcount++;
        if (c == '\n' && currentLineIsBlank) {
          dashboardPage(client);
          break;
        }
        if (c == '\n') {
          if (strstr(linebuf,"GET /relay1off") > 0){
            digitalWrite(relay, HIGH);
            relay1State = "Off";
          }
          else if (strstr(linebuf,"GET /relay1on") > 0){
            digitalWrite(relay, LOW);
            relay1State = "On";
          }
          // Bắt đầu một dòng mới
          currentLineIsBlank = true;
          memset(linebuf,0,sizeof(linebuf));
          charcount=0;          
        } 
        else if (c != '\r') {
          // Đang đọc ký tự trên cùng một dòng
          currentLineIsBlank = false;
        }
      }
    }
    delay(1);
    // Đóng kết nối với client
    client.stop();
    Serial.println("Client đã ngắt kết nối");
  }
}