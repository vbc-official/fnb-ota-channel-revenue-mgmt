# Quản trị kênh OTA (Booking, Agoda, Airbnb, Traveloka) tránh trùng phòng

> **Nhóm chuyên môn:** F&B, Nhà hàng, Khách sạn & Du lịch | **Kho độc lập:** `vbc-official/fnb-ota-channel-revenue-mgmt` | **Giấy phép:** MIT

Thiết lập hệ thống quản trị đa kênh bán phòng trực tuyến (OTA), kết nối Channel Manager và PMS để đồng bộ quỹ phòng theo thời gian thực (tránh Overbooking), tối ưu điểm hiển thị thuật toán OTA và cân bằng giá Parity.

---

## 1. Chức năng cốt lõi của Skill

Skill này giúp AI Agent và người dùng thực hiện trọn vẹn nghiệp vụ **Quản trị kênh OTA (Booking, Agoda, Airbnb, Traveloka) tránh trùng phòng** theo quy trình chuẩn hóa:
1. **Kiểm tra & thu thập đủ đầu vào bắt buộc:** Tự động rà soát 4 trường dữ liệu đầu vào trước khi xử lý.
2. **Thực thi theo quy trình 5 bước chuẩn:** Dẫn dắt từng bước từ phân tích điều kiện, áp dụng căn cứ pháp lý đến hoàn thiện hồ sơ/kết quả đầu ra.
3. **Kiểm soát rủi ro & nghiệm thu:** Áp dụng các quy tắc kiểm soát bắt buộc, cảnh báo lỗi thường gặp và xuất checklist nghiệm thu 4 điểm.

## 2. Khi nào kích hoạt & Câu lệnh gọi mẫu

- Khách sạn, homestay bán phòng đồng thời trên từ 2 kênh OTA trở lên (Booking.com, Agoda, Airbnb, Traveloka, Expedia).
- Thường xuyên xảy ra sự cố trùng phòng (Double Booking / Overbooking) vào cuối tuần hoặc mùa cao điểm do cập nhật số lượng phòng thủ công.
- Cần tăng thứ hạng hiển thị tự nhiên (Ranking) trên trang tìm kiếm của OTA mà không phải giảm giá bán quá sâu.

**Ví dụ câu lệnh gọi AI Agent (Prompt mẫu):**
- *"Áp dụng skill `fnb-ota-channel-revenue-mgmt` để thực hiện: Quản trị kênh OTA (Booking, Agoda, Airbnb, Traveloka) tránh trùng phòng."*
- *"Kiểm tra dữ liệu đầu vào và lập checklist nghiệm thu cho nghiệp vụ Quản trị kênh OTA (Booking, Agoda, Airbnb, Traveloka) tránh trùng phòng."*
- *"Hướng dẫn chi tiết từng bước và cảnh báo lỗi thường gặp khi làm Quản trị kênh OTA (Booking, Agoda, Airbnb, Traveloka) tránh trùng phòng."*

## 3. Căn cứ pháp lý & Chuẩn nghiệp vụ

- Cơ chế kết nối API hai chiều giữa PMS (Property Management System) - Channel Manager - Extranet các sàn OTA.
- Chính sách Rate Parity (ngang giá) và thuật toán xếp hạng tìm kiếm (Conversion Rate, Content Score, Review Score) của các sàn OTA.
- Quy định về hóa đơn, chứng từ khấu trừ thuế nhà thầu nước ngoài (FCT - Foreign Contractor Tax) khi thanh toán hoa hồng cho các sàn OTA nước ngoài.

## 4. Dữ liệu đầu vào cần chuẩn bị

| Trường dữ liệu | Mô tả & Yêu cầu cụ thể |
| :--- | :--- |
| **Cơ cấu hạng phòng & số lượng** | Danh sách chính xác từng hạng phòng (Room Type), số lượng phòng vật lý và các gói giá (Rate Plan: có ăn sáng, không hoàn hủy). |
| **Các kênh OTA đang mở bán** | Danh sách các sàn OTA hiện tại, mức hoa hồng từng sàn (thường 15-20%) và hình thức thu tiền (khách trả tại KS hay sàn thu hộ). |
| **Công cụ quản lý hiện tại** | Đã sử dụng phần mềm PMS/Channel Manager nào chưa hay đang cập nhật lịch phòng bằng tay/iCal. |
| **Tỷ lệ khách từ các kênh** | Tỷ trọng doanh thu từ OTA, khách walk-in, công ty lữ hành (TA) và khách đặt trực tiếp (Direct Booking). |

**Mẫu JSON đầu vào (`input.json`):**
```json
{
  "Cơ cấu hạng phòng & số lượng": "<Danh sách chính xác từng hạng phòng (Room Type),>",
  "Các kênh OTA đang mở bán": "<Danh sách các sàn OTA hiện tại, mức hoa hồng từn>",
  "Công cụ quản lý hiện tại": "<Đã sử dụng phần mềm PMS/Channel Manager nào chưa>",
  "Tỷ lệ khách từ các kênh": "<Tỷ trọng doanh thu từ OTA, khách walk-in, công t>"
}
```

## 5. Quy trình thực hiện chi tiết từng bước

### Bước 1: Chuẩn hóa mã hạng phòng (Room Mapping) và chọn công cụ đồng bộ
  - Đặt tên và quy định thống nhất số lượng phòng vật lý cho từng hạng phòng trên tất cả các kênh OTA để tránh sai lệch khi ánh xạ (Mapping).
  - Triển khai Channel Manager kết nối API 2 chiều (tránh dùng lịch iCal miễn phí cho khách sạn > 5 phòng vì độ trễ đồng bộ iCal có thể gây trùng phòng).

### Bước 2: Thiết lập cấu trúc gói giá (Rate Plans) và chính sách hủy phòng thông minh
  - Tạo tối thiểu 2 gói giá cho mỗi hạng phòng: Giá linh hoạt (Free Cancellation trước 3-7 ngày) và Giá không hoàn hủy (Non-refundable rẻ hơn 10-15%) để khóa doanh thu sớm.
  - Áp dụng quy tắc đóng phòng tự động (Stop-sell Threshold) khi quỹ phòng chỉ còn 1-2 phòng cuối cùng để phòng ngừa rủi ro trùng phòng vào giờ cao điểm.

### Bước 3: Tối ưu điểm nội dung (Content Score) để tăng thứ hạng OTA
  - Hoàn thiện 100% thông tin tiện ích, ảnh chụp độ phân giải cao (tối thiểu 2048px, đủ góc phòng, nhà tắm, sảnh, view) và mô tả chuẩn SEO trên Extranet.
  - Đảm bảo tốc độ phản hồi tin nhắn khách hàng trên OTA dưới 15-30 phút và giữ tỷ lệ hủy phòng từ phía khách sạn ở mức 0%.

### Bước 4: Quản trị cân bằng giá (Rate Parity) và chuyển đổi khách Direct
  - Kiểm tra giá hiển thị cuối cùng trên các sàn OTA (sau khi sàn tự giảm giá hoặc cộng thuế phí) để không bị phá giá so với website/fanpage chính thức.
  - Thiết kế ưu đãi phi giá cho khách đặt trực tiếp (Direct Booking) như tặng nhận phòng sớm, trả phòng muộn hoặc miễn phí đồ uống chào mừng.

### Bước 5: Quy trình xử lý sự cố Overbooking (nếu không may xảy ra) và đối soát OTA
  - Xây dựng sẵn thỏa thuận 'Walk-in Partner' với 1-2 khách sạn tương đương hoặc cao hơn gần kề để chuyển khách sang nếu lỡ trùng phòng, chịu phí chênh lệch và miễn phí xe di chuyển.
  - Đối chiếu hóa đơn hoa hồng hằng tháng với các sàn OTA, kiểm tra No-show (khách không đến) để báo hủy đúng hạn trên hệ thống tránh bị thu oan hoa hồng.

## 6. Công thức, Định mức & Quy tắc kiểm soát

- Giá bán trên OTA = Giá Net mục tiêu thu về / (1 - % Hoa hồng OTA).
- Tỷ lệ chuyển đổi trên OTA (Conversion Rate) = (Số lượt đặt phòng / Số lượt xem trang khách sạn trên OTA) x 100%.
- Quy tắc báo No-show: Phải thực hiện thao tác đánh dấu 'No-show' trên Extranet của OTA đúng khung giờ quy định (thường trong vòng 24-48h sau ngày check-in) để được miễn hoa hồng.

## 7. Lỗi thường gặp & Checklist nghiệm thu

### Lỗi thực tế cần tránh
- [!] Dùng tính năng đồng bộ lịch iCal miễn phí cho cơ sở có nhiều phòng bán cùng lúc trên Booking, Agoda, Airbnb dẫn đến độ trễ 30-60 phút gây trùng phòng liên tục.
- [!] Quên đánh dấu No-show hoặc khách hủy phòng trên Extranet khiến cuối tháng vẫn bị sàn OTA xuất hóa đơn thu 15-20% hoa hồng.
- [!] Để sàn OTA tự động bật các chương trình giảm giá xếp chồng (Genius + Mobile Rate + Country Rate) làm giá thu về thực tế thấp hơn cả chi phí vận hành.

### Checklist đầu ra bắt buộc
- [ ] Bảng ánh xạ hạng phòng (Room & Rate Plan Mapping Sheet) đồng nhất trên toàn bộ các kênh OTA.
- [ ] Bảng tính giá bán OTA bù trừ hoa hồng và kiểm soát giảm giá xếp chồng.
- [ ] Quy trình xử lý khách No-show, đối soát công nợ OTA và kịch bản xử lý Overbooking khẩn cấp.
- [ ] Checklist tối ưu điểm Content Score 100% trên Booking.com, Agoda, Airbnb và Traveloka.

## 8. Hướng dẫn Cài đặt & Cấu trúc Kho

### Cài đặt trực tiếp vào dự án / công cụ AI
```bash
git clone https://github.com/vbc-official/fnb-ota-channel-revenue-mgmt.git
```

- **Antigravity Plugin:** chép thư mục này vào `%USERPROFILE%\.gemini\config\plugins\fnb-ota-channel-revenue-mgmt` (Windows) hoặc `~/.gemini/config/plugins/fnb-ota-channel-revenue-mgmt` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** chép `skills/fnb-ota-channel-revenue-mgmt/` vào `.agents/skills/fnb-ota-channel-revenue-mgmt` hoặc `.claude/skills/fnb-ota-channel-revenue-mgmt`.

### Cấu trúc tệp trong Repository
```text
fnb-ota-channel-revenue-mgmt/
├── SKILL.md                              # Hướng dẫn chuẩn cho AI Agent (YAML + 6 mục)
├── skills/fnb-ota-channel-revenue-mgmt/SKILL.md         # Bản tương thích Plugin/Agents
├── plugin.json                           # Metadata Antigravity Plugin
├── README.md                             # Tài liệu hướng dẫn đầy đủ
└── assets/icon.svg
```

## Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
