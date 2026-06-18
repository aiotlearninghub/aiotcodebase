/*********
  Hướng dẫn từ AIOT Learning Hub
*********/

// Load Wi-Fi library
#include <WiFi.h>

// Thay thế bằng tên mạng và mật khẩu bạn muốn đặt
const char* ssid     = "ESP32-Access-Point";
const char* password = "123456789";

// Thiết lập cổng cho web server là 80
WiFiServer server(80);

// Biến lưu trữ yêu cầu HTTP
String header;

// Biến phụ trợ để lưu trạng thái đầu ra
String output26State = "off";
String output27State = "off";

// Gán các biến đầu ra cho chân GPIO
const int output26 = 26;
const int output27 = 27;

void setup() {
  Serial.begin(115200);
  // Khởi tạo các chân GPIO là OUTPUT
  pinMode(output26, OUTPUT);
  pinMode(output27, OUTPUT);
  // Đặt trạng thái ban đầu là LOW (tắt)
  digitalWrite(output26, LOW);
  digitalWrite(output27, LOW);

  // Kết nối Wi-Fi với vai trò Access Point (SSID và password)
  Serial.print("Setting AP (Access Point)…");
  // Nếu muốn mạng mở (không mật khẩu), hãy xóa tham số password
  WiFi.softAP(ssid, password);

  IPAddress IP = WiFi.softAPIP();
  Serial.print("AP IP address: ");
  Serial.println(IP);
  
  server.begin();
}

void loop(){
  WiFiClient client = server.available();   // Lắng nghe các client kết nối đến

  if (client) {                             // Nếu có một client mới kết nối
    Serial.println("New Client.");          // In thông báo ra Serial Monitor
    String currentLine = "";                // Tạo chuỗi để giữ dữ liệu gửi từ client
    while (client.connected()) {            // Vòng lặp khi client vẫn đang kết nối
      if (client.available()) {             // Nếu có dữ liệu đọc được từ client
        char c = client.read();             // Đọc một byte
        Serial.write(c);                    // In ra serial monitor
        header += c;
        if (c == '\n') {                    // Nếu byte là ký tự xuống dòng
          // Nếu dòng hiện tại trống, có nghĩa là kết thúc yêu cầu HTTP của client
          if (currentLine.length() == 0) {
            // Gửi phản hồi HTTP header
            client.println("HTTP/1.1 200 OK");
            client.println("Content-type:text/html");
            client.println("Connection: close");
            client.println();
            
            // Điều khiển bật tắt các chân GPIO dựa trên URL yêu cầu
            if (header.indexOf("GET /26/on") >= 0) {
              Serial.println("GPIO 26 on");
              output26State = "on";
              digitalWrite(output26, HIGH);
            } else if (header.indexOf("GET /26/off") >= 0) {
              Serial.println("GPIO 26 off");
              output26State = "off";
              digitalWrite(output26, LOW);
            } else if (header.indexOf("GET /27/on") >= 0) {
              Serial.println("GPIO 27 on");
              output27State = "on";
              digitalWrite(output27, HIGH);
            } else if (header.indexOf("GET /27/off") >= 0) {
              Serial.println("GPIO 27 off");
              output27State = "off";
              digitalWrite(output27, LOW);
            }
            
            // Hiển thị trang HTML giao diện web
            client.println("<!DOCTYPE html><html>");
            client.println("<head><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">");
            client.println("<link rel=\"icon\" href=\"data:,\">");
            // CSS để định dạng các nút bấm ON/OFF 
            client.println("<style>html { font-family: Helvetica; display: inline-block; margin: 0px auto; text-align: center;}");
            client.println(".button { background-color: #4CAF50; border: none; color: white; padding: 16px 40px;");
            client.println("text-decoration: none; font-size: 30px; margin: 2px; cursor: pointer;}");
            client.println(".button2 {background-color: #555555;}</style></head>");
            
            // Tiêu đề trang Web
            client.println("<body><h1>ESP32 Web Server</h1>");
            
            // Hiển thị trạng thái và nút bấm cho GPIO 26  
            client.println("<p>GPIO 26 - State " + output26State + "</p>");
            if (output26State=="off") {
              client.println("<p><a href=\"/26/on\"><button class=\"button\">ON</button></a></p>");
            } else {
              client.println("<p><a href=\"/26/off\"><button class=\"button button2\">OFF</button></a></p>");
            } 
               
            // Hiển thị trạng thái và nút bấm cho GPIO 27  
            client.println("<p>GPIO 27 - State " + output27State + "</p>");
            if (output27State=="off") {
              client.println("<p><a href=\"/27/on\"><button class=\"button\">ON</button></a></p>");
            } else {
              client.println("<p><a href=\"/27/off\"><button class=\"button button2\">OFF</button></a></p>");
            }
            client.println("</body></html>");
            
            // Kết thúc phản hồi HTTP bằng một dòng trống
            client.println();
            break;
          } else { 
            currentLine = "";
          }
        } else if (c != '\r') {  
          currentLine += c;      
        }
      }
    }
    header = "";
    client.stop();
    Serial.println("Client disconnected.");
    Serial.println("");
  }
}