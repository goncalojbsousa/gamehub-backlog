# 09 · Brief logo và bộ nhận diện: hướng A "Ngôi sao chạm"

**Trạng thái:** chủ dự án duyệt hướng A ngày 17/12/2026. Bản phác 1 (có thêm chữ K theo yêu cầu của chủ dự án ngày 18/12) ở [`docs/brand/`](../brand/README.md), chờ duyệt. Logo hiện tại (`public/logo.png`, ô vuông tím "9K") vẫn dùng cho tới khi bản mới được duyệt.
**Bản đầy đủ gửi designer:** https://claude.ai/artifact/Ry2C5UpNfEagCUbL2c1TxT (10 mục: tóm tắt, tông giọng, logo, màu, chữ, biến thể mùa và Chíp, sản phẩm giao, điều cấm, quy trình duyệt, prompt AI).

## Tông giọng

Người bạn đồng hành **tò mò và tử tế**: ấm áp, tò mò, tử tế, vui tươi, đáng tin.
- Xưng "mình – bạn", câu ngắn bắt đầu bằng động từ, mỗi câu một ý.
- Không viết in hoa toàn bộ để hét.
- Không nói quá ("siêu đỉnh", "100%", "kiếm tiền").
- Không lên lớp, không giảng đạo.

## Logo

- Chữ "9" có phần tròn là một hành tinh nhỏ, có vòng quỹ đạo (cũng là vòng sóng khi chạm) và một ngôi sao bốn cánh vàng.
- Ba ý của logo: **thế giới**, **một chạm là chơi**, **ánh sao**. Gợi ý cho ý **cùng nhau**: hai chấm nhỏ trên quỹ đạo.
- Tối đa 2 màu; nét tròn đầu; không chuyển màu nhiều tầng; phải rõ ở 16 px.
- Ô vuông bo góc giữ làm khung icon ứng dụng.

## Màu

| Vai trò | Mã |
| --- | --- |
| Xanh trời đêm (màu chính) | #1E1B4B |
| Đêm sâu (nền tối) | #0B1026 |
| Vàng ánh sao (màu chữ ký) | #FBBF24 |
| Xanh Chíp (nút bấm, giữ) | #2563EB |
| San hô (màu ấm) | #F43F5E |
| Kem ấm (nền, giữ) | #F7F5F2 |
| Chữ (giữ) | #0F172A |

**Tương phản (WCAG):**
- Vàng trên đêm: 9,58.
- Đêm trên kem: 14,69.
- Xanh Chíp trên kem: 4,75.
- San hô trên kem: 3,37, chỉ dùng cho chữ ≥ 24 px hoặc hình.
- **Vàng trên kem: 1,53, không dùng làm chữ.** Cần chữ cam vàng trên nền sáng thì dùng #B45309 (4,61).

## Chữ

- Chữ thương hiệu và tiêu đề: **Be Vietnam Pro** (SIL OFL).
- Chữ giao diện: Inter (giữ).
- Cách viết: "Game9K". Trên nền sáng: "Game" màu đêm, "9K" xanh Chíp. Trên nền tối: "Game" trắng, "9K" vàng.

## Biến thể mùa

Khung logo giữ nguyên, chỉ đổi ngôi sao:

| Mùa | Biến thể |
| --- | --- |
| Mùa Giáng Sinh | Sao sáng có quầng, vài bông tuyết |
| Tết | Sao thành bông mai vàng |
| 40 ngày tử tế | Quỹ đạo thành 40 chấm |
| Mùa Hồi Sinh | Chồi non trên hành tinh |
| Mùa Kết Nối | Nhiều sao nhỏ nối nhau |

Không dùng biểu tượng tôn giáo (thánh giá, hào quang…), không dùng hình gợi cờ bạc (xu, đá quý, xúc xắc), không neon hay kiểu esport.

## Khi bản mới được duyệt

- Thay `public/logo.png`, `public/icon-512.png`, `public/apple-touch-icon.png`, `public/favicon.ico`.
- Cập nhật mục 5 file `00-boi-canh-thuong-hieu.md`.
- Đưa bảng mã màu vào CSS. Giữ nguyên xanh Chíp cho nút bấm để không phải sửa giao diện hàng loạt.
