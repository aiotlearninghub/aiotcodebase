/*********
  AIOT Learning Hub
  Chi tiết dự án tại AIOT Learning Hub
*********/

// Load Wi-Fi library
#include <WiFi.h>

// Thay thế bằng thông tin mạng của bạn
const char* ssid     = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

// Thiết lập cổng server là 80
WiFiServer server(80);

// Biến lưu trữ yêu cầu HTTP
String header;

// Các biến phụ trợ lưu trạng thái đầu ra
String output26State = "off";
String output27State = "off";

// Gán các biến đầu ra cho chân GPIO
const int output26 = 26;
const int output27 = 27;

// --- THIẾT LẬP IP TĨNH ---
// Thiết lập địa chỉ IP tĩnh bạn muốn sử dụng
IPAddress local_IP(192, 168, 1, 184);
// Thiết lập địa chỉ Gateway (thường là địa chỉ của Router)
IPAddress gateway(192, 168, 1, 1);

IPAddress subnet(255, 255, 0, 0);
IPAddress primaryDNS(8, 8, 8, 8);   // Tùy chọn
IPAddress secondaryDNS(8, 8, 4, 4); // Tùy chọn

void setup() {
  Serial.begin(115200);
  // Khởi tạo các chân GPIO là đầu ra
  pinMode(output26, OUTPUT);
  pinMode(output27, OUTPUT);
  // Đặt trạng thái ban đầu là LOW
  digitalWrite(output26, LOW);
  digitalWrite(output27, LOW);

  // Cấu hình địa chỉ IP tĩnh cho ESP32
  if (!WiFi.config(local_IP, gateway, subnet, primaryDNS, secondaryDNS)) {
    Serial.println("STA Failed to configure");
  }
  
  // Kết nối tới mạng Wi-Fi
  Serial.print("Connecting to ");
  Serial.println(ssid);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  // In địa chỉ IP cục bộ và khởi động web server
  Serial.println("");
  Serial.println("WiFi connected.");
  Serial.println("IP address: ");
  Serial.println(WiFi.localIP());
  server.begin();
}

void loop(){
  WiFiClient client = server.available();   // Lắng nghe các client kết nối tới

  if (client) {                             // Nếu có một client mới kết nối
    Serial.println("New Client.");          // In thông báo ra Serial port
    String currentLine = "";                // Biến lưu trữ dữ liệu truyền đến từ client
    while (client.connected()) {            // Lặp khi client vẫn còn kết nối
      if (client.available()) {             // Nếu có bytes cần đọc từ client
        char c = client.read();             // Đọc một byte
        Serial.write(c);                    // In ra Serial monitor
        header += c;
        if (c == '\n') {                    // Nếu byte là ký tự xuống dòng
          if (currentLine.length() == 0) {
            // Header HTTP luôn bắt đầu bằng mã phản hồi (ví dụ: HTTP/1.1 200 OK)
            client.println("HTTP/1.1 200 OK");
            client.println("Content-type:text/html");
            client.println("Connection: close");
            client.println();
            
            // Bật/tắt các chân GPIO dựa trên yêu cầu GET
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
            
            // Hiển thị trang HTML web page
            client.println("<!DOCTYPE html><html>");
            client.println("<head><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">");
            client.println("<link rel=\"icon\" href=\"data:,\">");
            // CSS để tạo kiểu cho các nút bật/tắt 
            client.println("<style>html { font-family: Helvetica; display: inline-block; margin: 0px auto; text-align: center;}");
            client.println(".button { background-color: #4CAF50; border: none; color: white; padding: 16px 40px;");
            client.println("text-decoration: none; font-size: 30px; margin: 2px; cursor: pointer;}");
            client.println(".button2 {background-color: #555555;}</style></head>");
            
            // Tiêu đề trang Web
            client.println("<body><h1>ESP32 Web Server</h1>");
            
            // Hiển thị trạng thái hiện tại và các nút cho GPIO 26  
            client.println("<p>GPIO 26 - State " + output26State + "</p>");
            if (output26State=="off") {
              client.println("<p><a href=\"/26/on\"><button class=\"button\">ON</button></a></p>");
            } else {
              client.println("<p><a href=\"/26/off\"><button class=\"button button2\">OFF</button></a></p>");
            } 
               
            // Hiển thị trạng thái hiện tại và các nút cho GPIO 27  
            client.println("<p>GPIO 27 - State " + output27State + "</p>");
            if (output27State=="off") {
              client.println("<p><a href=\"/27/on\"><button class=\"button\">ON</button></a></p>");
            } else {
              client.println("<p><a href=\"/27/off\"><button class=\"button button2\">OFF</button></a></p>");
            }
            client.println("</body></html>");
            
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