---
name: fnb-recipe-costing-food-cost
description: >-
  Kích hoạt khi: Chuẩn bị ra mắt thực đơn mới hoặc mở quán mới cần tính giá vốn từng món để định giá bán có lãi. Xây dựng bảng định lượng chuẩn (Standard Recipe Card) cho từng món ăn và đồ uống, tính toán chi phí nguyên vật liệu thực tế sau hao hụt sơ chế (Yield), định giá bán mục tiêu và kiểm soát chênh lệch Food Cost lý thuyết với thực tế. Đầu ra: Bộ thẻ công thức chuẩn (Standard Recipe Card) cho 100% món ăn và đồ uống trên thực đơn.
---

# Tính định lượng món ăn (Recipe Costing) và kiểm soát tỷ lệ Food Cost

> **Nhóm chuyên môn:** F&B, Nhà hàng, Khách sạn & Du lịch | **Repository:** `vbc-official/fnb-recipe-costing-food-cost`

## 1. Khi nào kích hoạt
- Chuẩn bị ra mắt thực đơn mới hoặc mở quán mới cần tính giá vốn từng món để định giá bán có lãi.
- Giá nguyên liệu đầu vào (thịt, hải sản, rau củ, sữa, cà phê) biến động mạnh cần rà soát lại biên lợi nhuận gộp của từng món.
- Tỷ lệ Food Cost thực tế cuối tháng cao hơn mức mục tiêu từ 2% trở lên nhưng chưa xác định được nguyên nhân từ định lượng hay thất thoát.

## 2. Căn cứ pháp lý & Chuẩn nghiệp vụ
- Hệ thống tài khoản và báo cáo quản trị ngành nhà hàng khách sạn chuẩn USALI (Uniform System of Accounts for the Lodging Industry).
- Chuẩn mực kiểm soát chi phí F&B (F&B Cost Control): Standard Recipe, Standard Portion Size và Variance Analysis.
- Thông tư 200/2014/TT-BTC / Thông tư 133/2016/TT-BTC về hạch toán giá vốn hàng bán (TK 632) và chi phí nguyên vật liệu trực tiếp.

## 3. Dữ liệu đầu vào cần thu thập
| Thông tin cần có | Mô tả & Yêu cầu cụ thể |
| :--- | :--- |
| **Thành phần & định lượng món** | Danh sách toàn bộ nguyên liệu chính, phụ, gia vị và bao bì mang đi (nếu có) cho 01 phần ăn chuẩn. |
| **Bảng giá nhập & quy cách** | Đơn giá mua chưa VAT/có VAT theo từng nhà cung cấp và đơn vị quy đổi (kg, lít, chai, hộp) sang đơn vị dùng trong bếp (gram, ml). |
| **Tỷ lệ hao hụt sơ chế (Yield %)** | Tỷ lệ phần ăn được sau khi làm sạch, lột vỏ, lọc xương, cắt tỉa của từng nguyên liệu tươi sống. |
| **Mục tiêu Food Cost % & giá bán** | Ngưỡng tỷ lệ giá vốn mục tiêu theo mô hình (ví dụ: 25-32% cho món ăn, 18-25% cho đồ uống) và giá bán dự kiến trên menu. |

## 4. Quy trình thực hiện từng bước
### Bước 1: Chuẩn hóa đơn vị đo lường và quy đổi giá nhập
  - Quy đổi toàn bộ đơn giá mua theo thùng, bao, chai sang đơn vị sử dụng nhỏ nhất trong công thức (gram, ml, cái) để tránh sai số thập phân.
  - Tách riêng chi phí bao bì dùng một lần (hộp, ly, ống hút, túi) nếu quán bán mang đi để tính vào Total Cost per Portion hoặc Packaging Cost.

### Bước 2: Áp dụng hệ số hao hụt sơ chế (Yield Factor) vào giá thành nguyên liệu
  - Tính giá vốn thực tế trên 1 kg thành phẩm đã sơ chế (EP Cost = AP Price / Yield %) cho các nguyên liệu có hao hụt như thịt, cá, hải sản, rau củ.
  - Bổ sung định mức gia vị và dầu ăn (Spice Factor thường từ 3% đến 5% tổng chi phí nguyên liệu chính hoặc cân đo trực tiếp cho các loại sốt đặc trưng).

### Bước 3: Lập thẻ công thức chuẩn (Standard Recipe Card) và tính giá vốn món
  - Nhân định lượng sử dụng (EP Quantity) với đơn giá đã tính hao hụt (EP Cost) cho từng thành phần và cộng tổng để ra Total Recipe Cost.
  - Chụp ảnh thành phẩm chuẩn, ghi rõ dụng cụ múc (muôi, cân, jigger) và định lượng từng thành phần để bếp/bar thực hiện đồng nhất.

### Bước 4: Định giá bán đề xuất và kiểm tra biên lợi nhuận gộp
  - Tính giá bán gợi ý theo công thức Food Cost mục tiêu (Suggested Price = Recipe Cost / Target Food Cost %), sau đó điều chỉnh theo mức giá tâm lý và đối thủ cạnh tranh.
  - Tính lợi nhuận gộp bằng tiền (Contribution Margin = Giá bán chưa VAT - Recipe Cost) để đảm bảo món vừa có % tốt vừa mang lại tiền mặt cao.

### Bước 5: Đối soát Food Cost lý thuyết (Theoretical) và Thực tế (Actual) cuối kỳ
  - Tính Theoretical Food Cost từ số lượng món bán ra trên POS nhân với giá vốn chuẩn trên thẻ công thức.
  - So sánh với Actual Food Cost (Tồn đầu + Nhập trong kỳ - Tồn cuối) để khoanh vùng chênh lệch (Variance) do sai định lượng, tăng giá nhập hay thất thoát kho.

## 5. Công thức & Quy tắc kiểm soát
- Giá nguyên liệu sau hao hụt (EP Cost) = Giá mua ban đầu (AP Price) / Tỷ lệ thu hồi (Yield %).
- Tỷ lệ Food Cost (%) = (Tổng giá vốn nguyên liệu 1 phần ăn / Giá bán chưa VAT) x 100%.
- Giá bán chưa VAT đề xuất = Giá vốn 1 phần ăn / Tỷ lệ Food Cost mục tiêu; nếu niêm yết giá đã gồm VAT (ví dụ 8% hoặc 10%), Giá menu = Giá chưa VAT x (1 + Thuế suất VAT).
- Chênh lệch giá vốn (Cost Variance %) = Actual Food Cost % - Theoretical Food Cost % (ngưỡng chấp nhận thông thường <= 1.5%).

## 6. Lỗi thường gặp & Checklist nghiệm thu
### Lỗi thực tế cần tránh
- [!] Lấy giá mua thô (AP Price) để nhân với định lượng đã làm sạch (EP Weight) làm đánh giá thấp giá vốn thực tế từ 15% đến 35% đối với hải sản, thịt có xương.
- [!] Quên tách thuế VAT khi tính Food Cost % trên giá bán niêm yết đã bao gồm VAT, dẫn đến tính sai biên lợi nhuận thực tế.
- [!] Bỏ sót chi phí các loại sốt nền, dầu chiên, topping đi kèm, đồ trang trí (garnish) và chi phí hao hụt trong quá trình bảo quản.

### Checklist đầu ra bắt buộc
- [ ] Bộ thẻ công thức chuẩn (Standard Recipe Card) cho 100% món ăn và đồ uống trên thực đơn.
- [ ] Bảng tính Recipe Costing tự động quy đổi đơn vị, tính Yield % và cảnh báo khi giá nhập tăng.
- [ ] Bảng đề xuất giá bán mới kèm phân tích biên lợi nhuận gộp theo từng nhóm món.
- [ ] Báo cáo đối soát Theoretical vs Actual Food Cost cuối tháng kèm nguyên nhân chênh lệch.
