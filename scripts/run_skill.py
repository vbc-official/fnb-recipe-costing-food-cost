#!/usr/bin/env python3
"""Python runner and input validator for fnb-recipe-costing-food-cost."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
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
