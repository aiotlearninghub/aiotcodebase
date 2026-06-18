/*********
  Hướng dẫn bởi AIOT Learning Hub
*********/

// Load Wi-Fi library
#include <WiFi.h>

// Thay thế bằng thông tin mạng Wi-Fi của bạn
const char* ssid = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

// Thiết lập cổng web server là 80
WiFiServer server(80);

// Biến để lưu trữ yêu cầu HTTP
String header;

// Các biến phụ để lưu trạng thái hiện tại của đầu ra
String output26State = "off";
String output27State = "off";

// Gán các biến đầu ra cho chân GPIO tương ứng
const int output26 = 26;
const int output27 = 27;

// Thời gian hiện tại
unsigned long currentTime = millis();
// Thời gian trước đó
unsigned long previousTime = 0; 
// Định nghĩa thời gian timeout (ví dụ: 2000ms = 2s)
const long timeoutTime = 2000;

void setup() {
  Serial.begin(115200);
  // Khởi tạo các chân GPIO là OUTPUT
  pinMode(output26, OUTPUT);
  pinMode(output27, OUTPUT);
  // Thiết lập trạng thái ban đầu là LOW (tắt)
  digitalWrite(output26, LOW);
  digitalWrite(output27, LOW);

  // Kết nối với mạng Wi-Fi bằng SSID và password cung cấp
  Serial.print("Connecting to ");
  Serial.println(ssid);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  // In địa chỉ IP nội bộ và khởi động web server
  Serial.println("");
  Serial.println("WiFi connected.");
  Serial.println("IP address: ");
  Serial.println(WiFi.localIP());
  server.begin();
}

void loop(){
  WiFiClient client = server.available();   // Lắng nghe các yêu cầu từ client

  if (client) {                             // Nếu có một client mới kết nối,
    currentTime = millis();
    previousTime = currentTime;
    Serial.println("New Client.");          // In thông báo ra serial port
    String currentLine = "";                // Chuỗi để giữ dữ liệu đến từ client
    while (client.connected() && currentTime - previousTime <= timeoutTime) {  // Lặp khi client vẫn kết nối
      currentTime = millis();
      if (client.available()) {             // Nếu có byte cần đọc từ client,
        char c = client.read();             // Đọc một byte, sau đó
        Serial.write(c);                    // In nó ra serial monitor
        header += c;
        if (c == '\n') {                    // Nếu byte là ký tự xuống dòng
          // Nếu dòng hiện tại trống, nghĩa là đã có hai ký tự xuống dòng liên tiếp.
          // Đây là kết thúc của yêu cầu HTTP từ client, gửi phản hồi:
          if (currentLine.length() == 0) {
            // Header HTTP luôn bắt đầu bằng mã phản hồi và content-type
            client.println("HTTP/1.1 200 OK");
            client.println("Content-type:text/html");
            client.println("Connection: close");
            client.println();
            
            // Điều khiển bật tắt GPIO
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
            // CSS để định dạng các nút bấm on/off 
            client.println("<style>html { font-family: Helvetica; display: inline-block; margin: 0px auto; text-align: center;}");
            client.println(".button { background-color: #4CAF50; border: none; color: white; padding: 16px 40px;");
            client.println("text-decoration: none; font-size: 30px; margin: 2px; cursor: pointer;}");
            client.println(".button2 {background-color: #555555;}</style></head>");
            
            // Tiêu đề trang web
            client.println("<body><h1>ESP32 Web Server</h1>");
            
            // Hiển thị trạng thái và nút nhấn cho GPIO 26  
            client.println("<p>GPIO 26 - State " + output26State + "</p>");
            if (output26State=="off") {
              client.println("<p><a href=\"/26/on\"><button class=\"button\">ON</button></a></p>");
            } else {
              client.println("<p><a href=\"/26/off\"><button class=\"button button2\">OFF</button></a></p>");
            } 
               
            // Hiển thị trạng thái và nút nhấn cho GPIO 27  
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