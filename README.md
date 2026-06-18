# AIOT Learning Hub — Mã nguồn dự án

Kho mã nguồn mẫu từ các bài giảng IoT, Arduino, ESP và Raspberry Pi trên [AIOT Learning Hub](https://aiotlearninghub.com).

Mỗi thư mục con là một dự án độc lập: có **README** (link bài viết + mô tả) và **file code** đi kèm.

## Phân loại

| Thư mục | Số dự án | Mô tả |
|---------|----------|-------|
| [ESP32](./esp32/) | 122 | Dự án IoT, WiFi/BLE, cảm biến và tự động hóa với ESP32. |
| [ESP8266](./esp8266/) | 167 | Dự án NodeMCU, Wemos D1, MQTT và IoT giá rẻ với ESP8266. |
| [Raspberry Pi](./raspi/) | 22 | Dự án Python, GPIO, server và maker với Raspberry Pi. |
| [Arduino](./arduino/) | 70 | Dự án Uno, Nano, Mega — cảm biến, LED, motor và mạch cơ bản. |
| [Khác](./other/) | 9 | Dự án STM32, Processing, Visual Basic và các nền tảng khác. |

**Tổng cộng: 390 dự án**

## Cấu trúc thư mục

```
github-repos/
├── README.md          ← bạn đang đọc file này
├── esp32/             ← 122 dự án ESP32
├── esp8266/           ← 167 dự án ESP8266 / NodeMCU
├── raspi/             ← 22 dự án Raspberry Pi
├── arduino/           ← 70 dự án Arduino
├── other/             ← 9 dự án khác
└── <category>/<slug>/
    ├── README.md      ← link bài viết + mô tả
    └── *.ino / *.py … ← mã nguồn
```

## Đăng lên GitHub (một repo duy nhất)

```powershell
cd C:\github-repos
git init
git add .
git commit -m "Add AIOT Learning Hub source code collection"
git branch -M main
git remote add origin https://github.com/<username>/<repo>.git
git push -u origin main
```

## Đăng từng dự án riêng (tùy chọn)

Nếu muốn mỗi dự án là một repo GitHub riêng:

```powershell
cd C:\github-repos\esp8266\<ten-thu-muc>
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/<username>/<repo>.git
git push -u origin main
```

## Giấy phép & ghi chú

- Mã nguồn phục vụ mục đích học tập, tham khảo từ bài viết trên AIOT Learning Hub.
- Vui lòng đọc bài viết gốc trong README từng dự án để có sơ đồ mạch và hướng dẫn lắp ráp đầy đủ.
- Nguồn bài viết: [https://aiotlearninghub.com](https://aiotlearninghub.com)

---

_Tự động tạo bởi `scratch/generate_github_readmes.js`_
