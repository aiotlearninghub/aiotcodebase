/*********
  AIOT Learning Hub
  Hướng dẫn thiết lập IP tĩnh cho ESP8266 NodeMCU
*********/

// Load Wi-Fi library
#include <ESP8266WiFi.h>

// Thay thế bằng thông tin mạng của bạn
const char* ssid     = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

// Thiết lập cổng cho web server là 80
WiFiServer server(80);

// Biến lưu trữ yêu cầu HTTP
String header;

// Biến phụ trợ để lưu trạng thái đầu ra hiện tại
String output5State = "off";
String output4State = "off";

// Gán biến đầu ra cho các chân GPIO
const int output5 = 5;
const int output4 = 4;

// Thời gian hiện tại
unsigned long currentTime = millis();
// Thời gian trước đó
unsigned long previousTime = 0; 
// Định nghĩa thời gian timeout tính bằng mili giây (ví dụ: 2000ms = 2s)
const long timeoutTime = 2000;

// --- THIẾT LẬP ĐỊA CHỈ IP TĨNH TẠI ĐÂY ---
// Thiết lập địa chỉ IP tĩnh bạn mong muốn
IPAddress local_IP(192, 168, 1, 184);
// Thiết lập địa chỉ Gateway (thường là địa chỉ của router)
IPAddress gateway(192, 168, 1, 1);

IPAddress subnet(255, 255, 0, 0);
IPAddress primaryDNS(8, 8, 8, 8);   // tùy chọn
IPAddress secondaryDNS(8, 8, 4, 4); // tùy chọn

void setup() {
  Serial.begin(115200);
  // Khởi tạo các biến đầu ra là OUTPUT
  pinMode(output5, OUTPUT);
  pinMode(output4, OUTPUT);
  // Đặt trạng thái ban đầu là LOW
  digitalWrite(output5, LOW);
  digitalWrite(output4, LOW);
  
  // Cấu hình địa chỉ IP tĩnh cho ESP8266
  if (!WiFi.config(local_IP, gateway, subnet, primaryDNS, secondaryDNS)) {
    Serial.println("STA Failed to configure");
  }
  
  // Kết nối tới mạng Wi-Fi với SSID và password
  Serial.print("Connecting to ");
  Serial.println(ssid);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  // In địa chỉ IP cục bộ và bắt đầu web server
  Serial.println("");
  Serial.println("WiFi connected.");
  Serial.println("IP address: ");
  Serial.println(WiFi.localIP());
  server.begin();
}

void loop(){
  WiFiClient client = server.available();   // Lắng nghe các máy khách kết nối đến

  if (client) {                             // Nếu có một máy khách mới kết nối,
    Serial.println("New Client.");          // in thông báo ra cổng serial
    String currentLine = "";                // tạo một chuỗi để lưu dữ liệu đến từ client
    currentTime = millis();
    previousTime = currentTime;
    while (client.connected() && currentTime - previousTime <= timeoutTime) { // lặp khi client còn kết nối
      currentTime = millis();         
      if (client.available()) {             // nếu có byte để đọc từ client,
        char c = client.read();             // đọc một byte, sau đó
        Serial.write(c);                    // in nó ra serial monitor
        header += c;
        if (c == '\n') {                    // nếu byte là ký tự xuống dòng
          // nếu dòng hiện tại trống, tức là có hai ký tự xuống dòng liên tiếp.
          // đó là kết thúc của yêu cầu HTTP từ client, gửi phản hồi:
          if (currentLine.length() == 0) {
            // Header HTTP luôn bắt đầu bằng một mã phản hồi (ví dụ: HTTP/1.1 200 OK)
            // và content-type để client biết đó là gì, sau đó là một dòng trống:
            client.println("HTTP/1.1 200 OK");
            client.println("Content-type:text/html");
            client.println("Connection: close");
            client.println();
            
            // điều khiển các chân GPIO bật hoặc tắt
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
            // CSS để định dạng các nút on/off 
            client.println("<style>html { font-family: Helvetica; display: inline-block; margin: 0px auto; text-align: center;}");
            client.println(".button { background-color: #195B6A; border: none; color: white; padding: 16px 40px;");
            client.println("text-decoration: none; font-size: 30px; margin: 2px; cursor: pointer;}");
            client.println(".button2 {background-color: #77878A;}</style></head>");
            
            // Tiêu đề trang web
            client.println("<body><h1>ESP8266 Web Server</h1>");
            
            // Hiển thị trạng thái hiện tại và nút ON/OFF cho GPIO 5  
            client.println("<p>GPIO 5 - State " + output5State + "</p>");
            if (output5State=="off") {
              client.println("<p><a href=\"/5/on\"><button class=\"button\">ON</button></a></p>");
            } else {
              client.println("<p><a href=\"/5/off\"><button class=\"button button2\">OFF</button></a></p>");
            } 
               
            // Hiển thị trạng thái hiện tại và nút ON/OFF cho GPIO 4  
            client.println("<p>GPIO 4 - State " + output4State + "</p>");
            if (output4State=="off") {
              client.println("<p><a href=\"/4/on\"><button class=\"button\">ON</button></a></p>");
            } else {
              client.println("<p><a href=\"/4/off\"><button class=\"button button2\">OFF</button></a></p>");
            }
            client.println("</body></html>");
            
            // Kết thúc phản hồi HTTP bằng một dòng trống khác
            client.println();
            // Thoát khỏi vòng lặp while
            break;
          } else { // nếu nhận được ký tự xuống dòng, xóa currentLine
            currentLine = "";
          }
        } else if (c != '\r') {  // nếu không phải là ký tự về đầu dòng
          currentLine += c;      // thêm vào cuối chuỗi currentLine
        }
      }
    }
    // Xóa biến header
    header = "";
    // Đóng kết nối
    client.stop();
    Serial.println("Client disconnected.");
    Serial.println("");
  }
}