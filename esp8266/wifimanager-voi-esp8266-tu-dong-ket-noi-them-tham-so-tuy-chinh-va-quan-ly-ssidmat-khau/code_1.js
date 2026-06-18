/*********
  Hướng dẫn từ AIOT Learning Hub
*********/

#include <ESP8266WiFi.h>
#include <DNSServer.h>
#include <ESP8266WebServer.h>
#include <WiFiManager.h>         

// Thiết lập cổng web server là 80
WiFiServer server(80);

// Biến lưu trữ yêu cầu HTTP
String header;

// Biến phụ trợ để lưu trạng thái đầu ra hiện tại
String output5State = "off";
String output4State = "off";

// Gán biến đầu ra cho các chân GPIO
const int output5 = 5;
const int output4 = 4;

void setup() {
  Serial.begin(115200);
  
  // Khởi tạo các biến đầu ra là OUTPUT
  pinMode(output5, OUTPUT);
  pinMode(output4, OUTPUT);
  // Thiết lập trạng thái ban đầu là LOW
  digitalWrite(output5, LOW);
  digitalWrite(output4, LOW);

  // WiFiManager
  // Khởi tạo cục bộ. Sau khi hoàn thành công việc, không cần giữ nó trong bộ nhớ
  WiFiManager wifiManager;
  
  // Bỏ chú thích dòng dưới và chạy một lần nếu bạn muốn xóa tất cả thông tin đã lưu
  //wifiManager.resetSettings();
  
  // Tự động kết nối hoặc tạo điểm truy cập với tên "AutoConnectAP"
  wifiManager.autoConnect("AutoConnectAP");
  
  // Nếu chạy đến đây, nghĩa là đã kết nối thành công với WiFi
  Serial.println("Connected.");
  
  server.begin();
}

void loop(){
  WiFiClient client = server.available();   // Lắng nghe các client kết nối đến

  if (client) {                             // Nếu có client mới kết nối
    Serial.println("New Client.");          
    String currentLine = "";                // Biến lưu dữ liệu gửi đến từ client
    while (client.connected()) {            // Vòng lặp trong khi client còn kết nối
      if (client.available()) {             // Nếu có byte để đọc
        char c = client.read();             // Đọc một byte
        Serial.write(c);                    // In ra serial monitor
        header += c;
        if (c == '\n') {                    // Nếu gặp ký tự xuống dòng
          if (currentLine.length() == 0) {
            // Header HTTP bắt đầu bằng mã phản hồi (ví dụ: HTTP/1.1 200 OK)
            client.println("HTTP/1.1 200 OK");
            client.println("Content-type:text/html");
            client.println("Connection: close");
            client.println();
            
            // Bật/Tắt các chân GPIO dựa trên yêu cầu
            if (header.indexOf("GET /5/on") >= 0) {
              Serial.println("GPIO 5 on");
              output5State = "on";
              digitalWrite(output5, HIGH);
            } else if (header.indexOf("GET /5/off") >= 0) {
              Serial.println("GPIO 5 off");
              output5State = "off";
              digitalWrite(output5, LOW);
            } else if (header.indexOf("GET /4/on") >= 0) {
              Serial.println("GPIO 4 on");
              output4State = "on";
              digitalWrite(output4, HIGH);
            } else if (header.indexOf("GET /4/off") >= 0) {
              Serial.println("GPIO 4 off");
              output4State = "off";
              digitalWrite(output4, LOW);
            }
            
            // Hiển thị trang web HTML
            client.println("<!DOCTYPE html><html>");
            client.println("<head><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">");
            client.println("<link rel=\"icon\" href=\"data:,\">");
            // CSS để định dạng nút bấm
            client.println("<style>html { font-family: Helvetica; display: inline-block; margin: 0px auto; text-align: center;}");
            client.println(".button { background-color: #195B6A; border: none; color: white; padding: 16px 40px;");
            client.println("text-decoration: none; font-size: 30px; margin: 2px; cursor: pointer;}");
            client.println(".button2 {background-color: #77878A;}</style></head>");
            
            // Tiêu đề trang web
            client.println("<body><h1>ESP8266 Web Server</h1>");
            
            // Hiển thị trạng thái và nút bấm cho GPIO 5  
            client.println("<p>GPIO 5 - State " + output5State + "</p>");
            if (output5State=="off") {
              client.println("<p><a href=\"/5/on\"><button class=\"button\">ON</button></a></p>");
            } else {
              client.println("<p><a href=\"/5/off\"><button class=\"button button2\">OFF</button></a></p>");
            } 
               
            // Hiển thị trạng thái và nút bấm cho GPIO 4  
            client.println("<p>GPIO 4 - State " + output4State + "</p>");
            if (output4State=="off") {
              client.println("<p><a href=\"/4/on\"><button class=\"button\">ON</button></a></p>");
            } else {
              client.println("<p><a href=\"/4/off\"><button class=\"button button2\">OFF</button></a></p>");
            }
            client.println("</body></html>");
            
            client.println(); // Kết thúc phản hồi HTTP bằng một dòng trống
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