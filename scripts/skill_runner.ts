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
  "id": "302",
  "slug": "fnb-recipe-costing-food-cost",
  "title": "Tính định lượng món ăn (Recipe Costing) và kiểm soát tỷ lệ Food Cost",
  "description": "Xây dựng bảng định lượng chuẩn (Standard Recipe Card) cho từng món ăn và đồ uống, tính toán chi phí nguyên vật liệu thực tế sau hao hụt sơ chế (Yield), định giá bán mục tiêu và kiểm soát chênh lệch Food Cost lý thuyết với thực tế.",
  "category": "F&B, Nhà hàng, Khách sạn & Du lịch",
  "language": "vi",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Thành phần & định lượng món",
      "detail": "Danh sách toàn bộ nguyên liệu chính, phụ, gia vị và bao bì mang đi (nếu có) cho 01 phần ăn chuẩn."
    },
    {
      "field": "Bảng giá nhập & quy cách",
      "detail": "Đơn giá mua chưa VAT/có VAT theo từng nhà cung cấp và đơn vị quy đổi (kg, lít, chai, hộp) sang đơn vị dùng trong bếp (gram, ml)."
    },
    {
      "field": "Tỷ lệ hao hụt sơ chế (Yield %)",
      "detail": "Tỷ lệ phần ăn được sau khi làm sạch, lột vỏ, lọc xương, cắt tỉa của từng nguyên liệu tươi sống."
    },
    {
      "field": "Mục tiêu Food Cost % & giá bán",
      "detail": "Ngưỡng tỷ lệ giá vốn mục tiêu theo mô hình (ví dụ: 25-32% cho món ăn, 18-25% cho đồ uống) và giá bán dự kiến trên menu."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Chuẩn hóa đơn vị đo lường và quy đổi giá nhập",
      "actions": [
        "Quy đổi toàn bộ đơn giá mua theo thùng, bao, chai sang đơn vị sử dụng nhỏ nhất trong công thức (gram, ml, cái) để tránh sai số thập phân.",
        "Tách riêng chi phí bao bì dùng một lần (hộp, ly, ống hút, túi) nếu quán bán mang đi để tính vào Total Cost per Portion hoặc Packaging Cost."
      ]
    },
    {
      "stepTitle": "Áp dụng hệ số hao hụt sơ chế (Yield Factor) vào giá thành nguyên liệu",
      "actions": [
        "Tính giá vốn thực tế trên 1 kg thành phẩm đã sơ chế (EP Cost = AP Price / Yield %) cho các nguyên liệu có hao hụt như thịt, cá, hải sản, rau củ.",
        "Bổ sung định mức gia vị và dầu ăn (Spice Factor thường từ 3% đến 5% tổng chi phí nguyên liệu chính hoặc cân đo trực tiếp cho các loại sốt đặc trưng)."
      ]
    },
    {
      "stepTitle": "Lập thẻ công thức chuẩn (Standard Recipe Card) và tính giá vốn món",
      "actions": [
        "Nhân định lượng sử dụng (EP Quantity) với đơn giá đã tính hao hụt (EP Cost) cho từng thành phần và cộng tổng để ra Total Recipe Cost.",
        "Chụp ảnh thành phẩm chuẩn, ghi rõ dụng cụ múc (muôi, cân, jigger) và định lượng từng thành phần để bếp/bar thực hiện đồng nhất."
      ]
    },
    {
      "stepTitle": "Định giá bán đề xuất và kiểm tra biên lợi nhuận gộp",
      "actions": [
        "Tính giá bán gợi ý theo công thức Food Cost mục tiêu (Suggested Price = Recipe Cost / Target Food Cost %), sau đó điều chỉnh theo mức giá tâm lý và đối thủ cạnh tranh.",
        "Tính lợi nhuận gộp bằng tiền (Contribution Margin = Giá bán chưa VAT - Recipe Cost) để đảm bảo món vừa có % tốt vừa mang lại tiền mặt cao."
      ]
    },
    {
      "stepTitle": "Đối soát Food Cost lý thuyết (Theoretical) và Thực tế (Actual) cuối kỳ",
      "actions": [
        "Tính Theoretical Food Cost từ số lượng món bán ra trên POS nhân với giá vốn chuẩn trên thẻ công thức.",
        "So sánh với Actual Food Cost (Tồn đầu + Nhập trong kỳ - Tồn cuối) để khoanh vùng chênh lệch (Variance) do sai định lượng, tăng giá nhập hay thất thoát kho."
      ]
    }
  ],
  "rules": [
    "Giá nguyên liệu sau hao hụt (EP Cost) = Giá mua ban đầu (AP Price) / Tỷ lệ thu hồi (Yield %).",
    "Tỷ lệ Food Cost (%) = (Tổng giá vốn nguyên liệu 1 phần ăn / Giá bán chưa VAT) x 100%.",
    "Giá bán chưa VAT đề xuất = Giá vốn 1 phần ăn / Tỷ lệ Food Cost mục tiêu; nếu niêm yết giá đã gồm VAT (ví dụ 8% hoặc 10%), Giá menu = Giá chưa VAT x (1 + Thuế suất VAT).",
    "Chênh lệch giá vốn (Cost Variance %) = Actual Food Cost % - Theoretical Food Cost % (ngưỡng chấp nhận thông thường <= 1.5%)."
  ],
  "pitfalls": [
    "Lấy giá mua thô (AP Price) để nhân với định lượng đã làm sạch (EP Weight) làm đánh giá thấp giá vốn thực tế từ 15% đến 35% đối với hải sản, thịt có xương.",
    "Quên tách thuế VAT khi tính Food Cost % trên giá bán niêm yết đã bao gồm VAT, dẫn đến tính sai biên lợi nhuận thực tế.",
    "Bỏ sót chi phí các loại sốt nền, dầu chiên, topping đi kèm, đồ trang trí (garnish) và chi phí hao hụt trong quá trình bảo quản."
  ],
  "checklist": [
    "Bộ thẻ công thức chuẩn (Standard Recipe Card) cho 100% món ăn và đồ uống trên thực đơn.",
    "Bảng tính Recipe Costing tự động quy đổi đơn vị, tính Yield % và cảnh báo khi giá nhập tăng.",
    "Bảng đề xuất giá bán mới kèm phân tích biên lợi nhuận gộp theo từng nhóm món.",
    "Báo cáo đối soát Theoretical vs Actual Food Cost cuối tháng kèm nguyên nhân chênh lệch."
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
