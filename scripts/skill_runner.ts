import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

export function buildDetailedAuditReport(payload: Record<string, unknown>): string {
  const summary = validateSkillInput(payload);
  const lines: string[] = [
    `# Audit Report: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `- Ready: ${summary.ready}`,
    `- Readiness: ${summary.readinessPercent}%`,
    `- Missing: ${summary.missingFields.join(", ") || "None"}`,
    "",
    "## Workflow Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((step, idx) => {
    lines.push(`${idx + 1}. **${step.stepTitle}**`);
    step.actions.forEach((a) => lines.push(`   - ${a}`));
  });
  lines.push("", "## Guardrails");
  SKILL_SPEC.rules.forEach((r) => lines.push(`- ${r}`));
  return lines.join("\n");
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
