---
name: fnb-ota-channel-revenue-mgmt
description: >-
  Kích hoạt khi: Khách sạn, homestay bán phòng đồng thời trên từ 2 kênh OTA trở lên (Booking.com, Agoda, Airbnb, Traveloka, Expedia). Thiết lập hệ thống quản trị đa kênh bán phòng trực tuyến (OTA), kết nối Channel Manager và PMS để đồng bộ quỹ phòng theo thời gian thực (tránh Overbooking), tối ưu điểm hiển thị thuật toán OTA và cân bằng giá Parity. Đầu ra: Bảng ánh xạ hạng phòng (Room & Rate Plan Mapping Sheet) đồng nhất trên toàn bộ các kênh OTA.
---

# Quản trị kênh OTA (Booking, Agoda, Airbnb, Traveloka) tránh trùng phòng

> **Nhóm chuyên môn:** F&B, Nhà hàng, Khách sạn & Du lịch | **Repository:** `vbc-official/fnb-ota-channel-revenue-mgmt`

## 1. Khi nào kích hoạt
- Khách sạn, homestay bán phòng đồng thời trên từ 2 kênh OTA trở lên (Booking.com, Agoda, Airbnb, Traveloka, Expedia).
- Thường xuyên xảy ra sự cố trùng phòng (Double Booking / Overbooking) vào cuối tuần hoặc mùa cao điểm do cập nhật số lượng phòng thủ công.
- Cần tăng thứ hạng hiển thị tự nhiên (Ranking) trên trang tìm kiếm của OTA mà không phải giảm giá bán quá sâu.

## 2. Căn cứ pháp lý & Chuẩn nghiệp vụ
- Cơ chế kết nối API hai chiều giữa PMS (Property Management System) - Channel Manager - Extranet các sàn OTA.
- Chính sách Rate Parity (ngang giá) và thuật toán xếp hạng tìm kiếm (Conversion Rate, Content Score, Review Score) của các sàn OTA.
- Quy định về hóa đơn, chứng từ khấu trừ thuế nhà thầu nước ngoài (FCT - Foreign Contractor Tax) khi thanh toán hoa hồng cho các sàn OTA nước ngoài.

## 3. Dữ liệu đầu vào cần thu thập
| Thông tin cần có | Mô tả & Yêu cầu cụ thể |
| :--- | :--- |
| **Cơ cấu hạng phòng & số lượng** | Danh sách chính xác từng hạng phòng (Room Type), số lượng phòng vật lý và các gói giá (Rate Plan: có ăn sáng, không hoàn hủy). |
| **Các kênh OTA đang mở bán** | Danh sách các sàn OTA hiện tại, mức hoa hồng từng sàn (thường 15-20%) và hình thức thu tiền (khách trả tại KS hay sàn thu hộ). |
| **Công cụ quản lý hiện tại** | Đã sử dụng phần mềm PMS/Channel Manager nào chưa hay đang cập nhật lịch phòng bằng tay/iCal. |
| **Tỷ lệ khách từ các kênh** | Tỷ trọng doanh thu từ OTA, khách walk-in, công ty lữ hành (TA) và khách đặt trực tiếp (Direct Booking). |

## 4. Quy trình thực hiện từng bước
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

## 5. Công thức & Quy tắc kiểm soát
- Giá bán trên OTA = Giá Net mục tiêu thu về / (1 - % Hoa hồng OTA).
- Tỷ lệ chuyển đổi trên OTA (Conversion Rate) = (Số lượt đặt phòng / Số lượt xem trang khách sạn trên OTA) x 100%.
- Quy tắc báo No-show: Phải thực hiện thao tác đánh dấu 'No-show' trên Extranet của OTA đúng khung giờ quy định (thường trong vòng 24-48h sau ngày check-in) để được miễn hoa hồng.

## 6. Lỗi thường gặp & Checklist nghiệm thu
### Lỗi thực tế cần tránh
- [!] Dùng tính năng đồng bộ lịch iCal miễn phí cho cơ sở có nhiều phòng bán cùng lúc trên Booking, Agoda, Airbnb dẫn đến độ trễ 30-60 phút gây trùng phòng liên tục.
- [!] Quên đánh dấu No-show hoặc khách hủy phòng trên Extranet khiến cuối tháng vẫn bị sàn OTA xuất hóa đơn thu 15-20% hoa hồng.
- [!] Để sàn OTA tự động bật các chương trình giảm giá xếp chồng (Genius + Mobile Rate + Country Rate) làm giá thu về thực tế thấp hơn cả chi phí vận hành.

### Checklist đầu ra bắt buộc
- [ ] Bảng ánh xạ hạng phòng (Room & Rate Plan Mapping Sheet) đồng nhất trên toàn bộ các kênh OTA.
- [ ] Bảng tính giá bán OTA bù trừ hoa hồng và kiểm soát giảm giá xếp chồng.
- [ ] Quy trình xử lý khách No-show, đối soát công nợ OTA và kịch bản xử lý Overbooking khẩn cấp.
- [ ] Checklist tối ưu điểm Content Score 100% trên Booking.com, Agoda, Airbnb và Traveloka.
