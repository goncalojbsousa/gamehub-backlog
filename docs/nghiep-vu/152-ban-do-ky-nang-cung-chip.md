# 152 · Bản đồ kỹ năng cùng Chip (đề xuất)

Ngày viết: 29/12/2026. Trạng thái: **bước 1 đã viết mã (chủ dự án đồng ý 29/12/2026); bước 2 còn là đề xuất. Không có migration.**

## 1. Ý tưởng

Giúp người chơi thấy mình **đã luyện gì** và để Chip gợi ý bước tiếp theo, tính từ cách chơi thật. Không dùng ngày sinh, thần số học hay "bói tính cách".

## 2. Đã có sẵn, không làm lại

| Phần | Ở đâu |
| --- | --- |
| 6 kỹ năng: Trí nhớ, Logic, Phản xạ, Ngôn ngữ, Tính nhẩm, Sáng tạo | `src/lib/player/skillMeta.ts` |
| Nhãn kỹ năng cho game nhà làm và theo kệ | `OWN_GAME_SKILLS`, `CATEGORY_SKILLS` |
| Hồ sơ 12 tuần, kỹ năng thấp nhất, 3 game chưa chơi | `/me/skills`, `GET /api/player/skills` |
| "Game này dạy mình điều gì?" | Hỏi Chip (tài liệu 39) |
| Tổng kết tuần có kỹ năng tiến bộ | `/me/recap` |

Vì vậy **không thêm bộ nhãn mới** (bản nháp ban đầu có 4 nhóm: Suy luận, Kế hoạch, Sáng tạo, Chia sẻ). Dùng đúng 6 kỹ năng hiện có.

## 3. Việc đề xuất

### Bước 1 · Gợi ý trong khung chat theo người chơi

Trước bước này, câu gợi ý kỹ năng trong khung "Hỏi Chip chơi gì" luôn là Logic. Nay danh sách ở `src/lib/chip/chat-starters.ts`.

- Khi mở khung chat, đọc `GET /api/player/skills` (cùng cách xác thực như `/me/skills`).
- Có `weakest`: thay `skill.LOGIC` bằng `skill.<weakest>`.
- Chưa đủ dữ liệu, khách chưa đăng ký thiết bị, lỗi mạng: giữ như hiện nay.
- Dùng câu gợi ý sẵn có `finder.say.skill.*` (đủ 12 ngôn ngữ), không thêm chữ mới, không dùng chữ "yếu", "kém".
- Chỉ gọi khi người chơi mở khung chat, để không nặng trang (P5).

Kiểm thử (`tests/player/chat-starters.test.ts`): có `weakest` thì câu gợi ý đổi; không có hoặc lỗi thì giữ Logic.

### Bước 2 · "Tuần này bạn đã luyện" ở `/me/recap`

- Đếm số ván trong tuần theo kỹ năng chính của game.
- Hiện tối đa 3 dòng, ví dụ "Logic: 5 ván".
- Chỉ nói đã luyện gì, không chấm năng lực, không so với người khác.

### Để sau · Phụ huynh xem

Chưa làm. Cần chủ dự án quyết trước: con có phải đồng ý không, phụ huynh thấy đến mức nào. Phải theo luật A7 và phần "parent view" trong `docs/gamification-xp-hp.md`.

## 4. Không làm

- Thu ngày sinh đầy đủ cho tính năng này.
- Gọi điểm chơi game là IQ, "tuổi não" hay đánh giá năng lực (B2 đã chốt không có chỉ số tổng).
- Đẩy gợi ý khi đang chơi, đếm ngược, ép chuỗi ngày (P6, P15).
