#!/usr/bin/env python3
"""Python runner and input validator for fnb-ota-channel-revenue-mgmt."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "312",
  "slug": "fnb-ota-channel-revenue-mgmt",
  "title": "Quản trị kênh OTA (Booking, Agoda, Airbnb, Traveloka) tránh trùng phòng",
  "description": "Thiết lập hệ thống quản trị đa kênh bán phòng trực tuyến (OTA), kết nối Channel Manager và PMS để đồng bộ quỹ phòng theo thời gian thực (tránh Overbooking), tối ưu điểm hiển thị thuật toán OTA và cân bằng giá Parity.",
  "category": "F&B, Nhà hàng, Khách sạn & Du lịch",
  "language": "vi",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Cơ cấu hạng phòng & số lượng",
      "detail": "Danh sách chính xác từng hạng phòng (Room Type), số lượng phòng vật lý và các gói giá (Rate Plan: có ăn sáng, không hoàn hủy)."
    },
    {
      "field": "Các kênh OTA đang mở bán",
      "detail": "Danh sách các sàn OTA hiện tại, mức hoa hồng từng sàn (thường 15-20%) và hình thức thu tiền (khách trả tại KS hay sàn thu hộ)."
    },
    {
      "field": "Công cụ quản lý hiện tại",
      "detail": "Đã sử dụng phần mềm PMS/Channel Manager nào chưa hay đang cập nhật lịch phòng bằng tay/iCal."
    },
    {
      "field": "Tỷ lệ khách từ các kênh",
      "detail": "Tỷ trọng doanh thu từ OTA, khách walk-in, công ty lữ hành (TA) và khách đặt trực tiếp (Direct Booking)."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Chuẩn hóa mã hạng phòng (Room Mapping) và chọn công cụ đồng bộ",
      "actions": [
        "Đặt tên và quy định thống nhất số lượng phòng vật lý cho từng hạng phòng trên tất cả các kênh OTA để tránh sai lệch khi ánh xạ (Mapping).",
        "Triển khai Channel Manager kết nối API 2 chiều (tránh dùng lịch iCal miễn phí cho khách sạn > 5 phòng vì độ trễ đồng bộ iCal có thể gây trùng phòng)."
      ]
    },
    {
      "stepTitle": "Thiết lập cấu trúc gói giá (Rate Plans) và chính sách hủy phòng thông minh",
      "actions": [
        "Tạo tối thiểu 2 gói giá cho mỗi hạng phòng: Giá linh hoạt (Free Cancellation trước 3-7 ngày) và Giá không hoàn hủy (Non-refundable rẻ hơn 10-15%) để khóa doanh thu sớm.",
        "Áp dụng quy tắc đóng phòng tự động (Stop-sell Threshold) khi quỹ phòng chỉ còn 1-2 phòng cuối cùng để phòng ngừa rủi ro trùng phòng vào giờ cao điểm."
      ]
    },
    {
      "stepTitle": "Tối ưu điểm nội dung (Content Score) để tăng thứ hạng OTA",
      "actions": [
        "Hoàn thiện 100% thông tin tiện ích, ảnh chụp độ phân giải cao (tối thiểu 2048px, đủ góc phòng, nhà tắm, sảnh, view) và mô tả chuẩn SEO trên Extranet.",
        "Đảm bảo tốc độ phản hồi tin nhắn khách hàng trên OTA dưới 15-30 phút và giữ tỷ lệ hủy phòng từ phía khách sạn ở mức 0%."
      ]
    },
    {
      "stepTitle": "Quản trị cân bằng giá (Rate Parity) và chuyển đổi khách Direct",
      "actions": [
        "Kiểm tra giá hiển thị cuối cùng trên các sàn OTA (sau khi sàn tự giảm giá hoặc cộng thuế phí) để không bị phá giá so với website/fanpage chính thức.",
        "Thiết kế ưu đãi phi giá cho khách đặt trực tiếp (Direct Booking) như tặng nhận phòng sớm, trả phòng muộn hoặc miễn phí đồ uống chào mừng."
      ]
    },
    {
      "stepTitle": "Quy trình xử lý sự cố Overbooking (nếu không may xảy ra) và đối soát OTA",
      "actions": [
        "Xây dựng sẵn thỏa thuận 'Walk-in Partner' với 1-2 khách sạn tương đương hoặc cao hơn gần kề để chuyển khách sang nếu lỡ trùng phòng, chịu phí chênh lệch và miễn phí xe di chuyển.",
        "Đối chiếu hóa đơn hoa hồng hằng tháng với các sàn OTA, kiểm tra No-show (khách không đến) để báo hủy đúng hạn trên hệ thống tránh bị thu oan hoa hồng."
      ]
    }
  ],
  "rules": [
    "Giá bán trên OTA = Giá Net mục tiêu thu về / (1 - % Hoa hồng OTA).",
    "Tỷ lệ chuyển đổi trên OTA (Conversion Rate) = (Số lượt đặt phòng / Số lượt xem trang khách sạn trên OTA) x 100%.",
    "Quy tắc báo No-show: Phải thực hiện thao tác đánh dấu 'No-show' trên Extranet của OTA đúng khung giờ quy định (thường trong vòng 24-48h sau ngày check-in) để được miễn hoa hồng."
  ],
  "pitfalls": [
    "Dùng tính năng đồng bộ lịch iCal miễn phí cho cơ sở có nhiều phòng bán cùng lúc trên Booking, Agoda, Airbnb dẫn đến độ trễ 30-60 phút gây trùng phòng liên tục.",
    "Quên đánh dấu No-show hoặc khách hủy phòng trên Extranet khiến cuối tháng vẫn bị sàn OTA xuất hóa đơn thu 15-20% hoa hồng.",
    "Để sàn OTA tự động bật các chương trình giảm giá xếp chồng (Genius + Mobile Rate + Country Rate) làm giá thu về thực tế thấp hơn cả chi phí vận hành."
  ],
  "checklist": [
    "Bảng ánh xạ hạng phòng (Room & Rate Plan Mapping Sheet) đồng nhất trên toàn bộ các kênh OTA.",
    "Bảng tính giá bán OTA bù trừ hoa hồng và kiểm soát giảm giá xếp chồng.",
    "Quy trình xử lý khách No-show, đối soát công nợ OTA và kịch bản xử lý Overbooking khẩn cấp.",
    "Checklist tối ưu điểm Content Score 100% trên Booking.com, Agoda, Airbnb và Traveloka."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
