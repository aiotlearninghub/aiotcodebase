#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>

// --- Cấu hình Wi-Fi và Bảo mật ---
const char* ssid = "TEN_WIFI_CUA_BAN";
const char* password = "MAT_KHAU_WIFI_CUA_BAN";
const char* www_username = "admin";        // Tên đăng nhập cho Web Server
const char* www_password = "12345678";    // Mật khẩu cho Web Server

ESP8266WebServer server(80); // Khởi tạo server tại cổng 80

// Hàm xử lý yêu cầu xác thực mật khẩu
bool isAuthorized() {
  if (server.requestHeader("Authorization") != "") {
    String auth = server.requestHeader("Authorization");
    // Định dạng Basic Auth là "Basic [base64(user:pass)]"
    // Ở đây chúng ta kiểm tra chuỗi mã hóa base64 của admin:12345678
    if (auth == "Basic YWRtaW46MTIzNDU2Nzg=") { 
      return true;
    }
  }
  return false;
}

// Trang chủ hiển thị khi đăng nhập thành công
void handleRoot() {
  if (!isAuthorized()) {
    server.sendHeader("WWW-Authenticate", "Basic realm=\"AIOT Learning Hub Access\"");
    server.send(401, "text/plain", "Yeu cau dang nhap!");
    return;
  }

  String html = "<html><head><meta charset='UTF-8'><title>AIOT Home Server</title>";
  html += "<style>body { font-family: Arial; text-align: center; margin-top: 50px; }";
  html += ".btn { padding: 15px 25px; font-size: 20px; cursor: pointer; }</style></head>";
  html += "<body><h1>Chào mừng bạn đến với AIOT Learning Hub</h1>";
  html += "<p>Bạn đã đăng nhập thành công vào hệ thống bảo mật.</p>";
  html += "<button class='btn' onclick=\"location.href='/ledOn'\">Bật Đèn</button>";
  html += "<button class='btn' onclick=\"location.href='/ledOff'\">Tắt Đèn</button>";
  html += "</body></html>";
  
  server.send(200, "text/html", html);
}

void handleLedOn() {
  if (!isAuthorized()) {
    server.sendHeader("WWW-Authenticate", "Basic realm=\"AIOT Learning Hub Access\"");
    server.send(401, "text/plain", "Yeu cau dang nhap!");
    return;
  }
  digitalWrite(LED_BUILTIN, LOW); // Bật LED trên board (Active Low)
  server.sendHeader("Location", "/");
  server.send(303);
}

void handleLedOff() {
  if (!isAuthorized()) {
    server.sendHeader("WWW-Authenticate", "Basic realm=\"AIOT Learning Hub Access\"");
    server.send(401, "text/plain", "Yeu cau dang nhap!");
    return;
  }
  digitalWrite(LED_BUILTIN, HIGH); // Tắt LED trên board
  server.sendHeader("Location", "/");
  server.send(303);
}

void setup() {
  Serial.begin(115200);
  pinMode(LED_BUILTIN, OUTPUT);

  WiFi.begin(ssid, password);
  Serial.print("Dang ket noi WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("");
  Serial.print("Ket noi thanh cong! Dia chi IP: ");
  Serial.println(WiFi.localIP());

  server.on("/", handleRoot);
  server.on("/ledOn", handleLedOn);
  server.on("/ledOff", handleLedOff);

  server.begin();
  Serial.println("HTTP server da bat dau...");
}

void loop() {
  server.handleClient();
}