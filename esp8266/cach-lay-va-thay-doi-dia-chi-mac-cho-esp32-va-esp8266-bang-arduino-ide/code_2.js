/*
  Hướng dẫn từ AIOT Learning Hub
  Chi tiết dự án tại AIOT Learning Hub
*/
#include <WiFi.h>
#include <esp_wifi.h>

// Thiết lập địa chỉ MAC mới của bạn
uint8_t newMACAddress[] = {0x32, 0xAE, 0xA4, 0x07, 0x0D, 0x66};

// Thay thế thông tin WiFi của bạn
const char* ssid     = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

void readMacAddress(){
  uint8_t baseMac[6];
  esp_err_t ret = esp_wifi_get_mac(WIFI_IF_STA, baseMac);
  if (ret == ESP_OK) {
    Serial.printf("%02x:%02x:%02x:%02x:%02x:%02x\n",
                  baseMac[0], baseMac[1], baseMac[2],
                  baseMac[3], baseMac[4], baseMac[5]);
  } else {
    Serial.println("Failed to read MAC address");
  }
}

void setup(){
  Serial.begin(115200);
  Serial.println();
  
  WiFi.mode(WIFI_STA);
  WiFi.STA.begin();
  
  Serial.print("[DEFAULT] ESP32 Board MAC Address: ");
  readMacAddress();

  // Thay đổi địa chỉ Mac cho ESP32
  esp_err_t err = esp_wifi_set_mac(WIFI_IF_STA, &newMACAddress[0]);
  if (err == ESP_OK) {
    Serial.println("Success changing Mac Address");
  }

  // Đọc lại địa chỉ MAC mới
  Serial.print("[NEW] ESP32 Board MAC Address: ");
  readMacAddress();

  // Kết nối tới Wi-Fi
  WiFi.begin(ssid, password);
  Serial.println("Connecting to WiFi...");
  while (WiFi.status() != WL_CONNECTED) {
    Serial.print(".");
    delay(1000);
  }
  Serial.println("Connected");
}
 
void loop(){

}