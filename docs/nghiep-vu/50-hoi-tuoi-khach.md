# 50 · Hỏi tuổi khách

Ngày lập: 19/12/2026. Nhánh: `claude/guest-age-check`. Trạng thái: **đã làm**. Chủ dự án duyệt thiết kế ngày 19/12/2026.

> **Một câu:** khách đã chơi từ 10 phút trở lên thì thẻ kết quả hỏi "Bạn bao nhiêu tuổi?". Câu trả lời chỉ nằm trên máy. Khách dưới 18 tuổi có cùng giới hạn giờ như tài khoản dưới 18.

Luật liên quan: `docs/quy-tac/01-san-pham.md` (P2, P3, P6, P12), `02-noi-dung-an-toan.md` (A7). Mở rộng mục D3 của `02-nghiep-vu-giai-doan-1.md`. Skill: `game9k-player-delight`, `game9k-mobile-check`.

## 1. Vì sao

Trước đây chỉ tài khoản đã khai năm sinh mới bị giới hạn giờ cho người dưới 18 tuổi (60 phút mỗi game, 180 phút mỗi ngày, Nghị định 147/2024). Khách chưa đăng nhập không có chỗ khai tuổi, nên không bị giới hạn. Trẻ em lại thường chơi không cần tài khoản. Đội Game thủ đã nêu ở `docs/kiem-thu/2026-12-game-thu.md`, đề xuất 6.

## 2. Khi nào hỏi

Chỉ hỏi **khách** (chưa đăng nhập, kể cả chế độ riêng tư). Tài khoản vẫn dùng tấm "Bạn sinh năm nào?" của D3 (`src/components/age/birth-year-sheet.tsx`).

| Lần | Điều kiện | Ở đâu |
|---|---|---|
| 1 | Tổng thời gian chơi của khách trên máy này từ **10 phút** trở lên | Thẻ kết quả, ngay khi một ván vừa xong |
| 2, 3 | Lần hỏi trước bị bỏ qua (bấm "Đóng", "Không muốn nói" hoặc đóng cả thẻ). Đã qua **ít nhất 24 giờ** và đã sang ngày khác. Ván vừa xong là **ván đầu tiên của ngày** | Thẻ kết quả của ván đó |
| Sau 3 lần | Không hỏi nữa | Chỉ còn mục **"Tuổi của bạn"** trong menu |

- Không bao giờ hỏi trước khi chơi hay giữa ván. Ván dài thì không cắt ngang: câu hỏi chỉ hiện trên thẻ kết quả.
- "Ván đầu tiên của ngày" đếm theo ngày Việt Nam trên máy (`LocalDay.rounds`). Ví dụ: hỏi lúc 20:00 thứ Hai và khách bấm Đóng. Sáng thứ Ba ván đầu xong lúc 08:00, mới 12 giờ, nên không hỏi. Thứ Tư, ván đầu tiên xong thì hỏi lần 2.
- Một thẻ chỉ có một lời mời. Khi câu hỏi tuổi hiện, lời mời đăng nhập (A8), lời mời đánh giá (B6) và dòng "bước tiếp theo" của Chip hoa tiêu (`49-chip-hoa-tieu.md`) đều chờ ván sau. Việc có hỏi hay không được quyết trước khi thẻ mở, nên dòng của Chip không hiện ra rồi biến mất.
- Mục "Tuổi của bạn" trong menu không tính là một lần hỏi. Khách tự mở để khai, sửa hoặc xoá.

Luật nằm trong `guestAgeAskDue` (`src/lib/player/guest-age.ts`). Test ở `tests/player/guest-age.test.ts`.

## 3. Câu hỏi

- Tiêu đề: **"Bạn bao nhiêu tuổi?"**
- Ngay dưới: **"🔒 Chỉ lưu trên máy này, không gửi đi đâu."**
- Một dòng lý do: "Người dưới 18 tuổi có giới hạn giờ chơi theo luật."
- 6 nút, 2 cột, cùng cỡ, cùng kiểu: **Dưới 13 · 13–15 · 16–17 · 18+ · Không muốn nói · Đóng**. Hai nút thoát không nhỏ hơn, không mờ, không giấu. Mọi hàng cao bằng nhau, kể cả khi "Không muốn nói" xuống hai dòng.
- Chọn xong: "Đã lưu trên máy này." Nếu dưới 18 thì thêm "Bạn chơi tối đa 60 phút mỗi game, 180 phút mỗi ngày." Kèm cách sửa: "Sửa lúc nào cũng được ở menu, mục “Tuổi của bạn”."
- Trong menu, câu trả lời đang lưu được tô (nền `color_reverse`, `aria-pressed`). Bấm "Không muốn nói" ở đây thì **xoá** câu trả lời cũ.

Không có mẹo ép: không đếm ngược, không nút sáng màu dẫn dắt, không chặn game khi chưa trả lời (P6).

Giao diện: `src/components/age/guest-age-ask.tsx`. Kiểu `card` nằm trong thẻ kết quả, kiểu `sheet` mở từ menu (`src/components/navbar/navbar-links.tsx`, tải khi bấm). Chữ ở 12 ngôn ngữ: `tools/i18n/batches/guest-age.json`.

| 390×844 | 1440×900 |
|---|---|
| ![Thẻ kết quả hỏi tuổi trên điện thoại](anh/hoi-tuoi-khach-390.jpg) | ![Thẻ kết quả hỏi tuổi trên máy tính](anh/hoi-tuoi-khach-1440.jpg) |
| ![Mục Tuổi của bạn trong menu](anh/hoi-tuoi-khach-menu-390.jpg) | ![Đã lưu, dưới 18](anh/hoi-tuoi-khach-da-luu-390.jpg) |

## 4. Lưu ở đâu

- Chỉ `localStorage`, khoá `game9k.guestAge.v1`: `{ band, asks, lastAskedAt }`. `band` là `under13`, `13-15`, `16-17`, `18+` hoặc `null`.
- **Không** gửi lên máy chủ, **không** cho vào sự kiện đo (`TrackEvent`), **không** cho vào outbox IndexedDB, **không** API nào đọc. Không có sự kiện đo nào về câu hỏi này, kể cả "đã xem" hay "đã bỏ qua".
- Với khách dưới 18, giới hạn giờ chỉ tính từ số liệu trên máy (`LocalDay` trong IndexedDB). Trang chơi **không** gọi `/api/player/time` cho khách, vì chính việc gọi đã cho máy chủ biết khách dưới 18.
- Xoá dữ liệu trình duyệt là mất câu trả lời. Khách sẽ được hỏi lại theo luật ở mục 2.

Test chứng minh (`tests/player/guest-age.test.ts`, `tests/mobile/guest-age.test.mjs`):

- Đọc và ghi khoảng tuổi không gọi `fetch`, `XMLHttpRequest`, `WebSocket` hay `sendBeacon`, và chỉ ghi đúng một khoá `localStorage`.
- Chỉ 4 file phía trình duyệt được nhập module `guest-age`. Không file nào trong `src/app/api/`, sync, outbox hay bộ ghi sự kiện nhắc tới nó.
- Đoạn hỏi tuổi trong `use-play-session.ts` không gọi `track`, `record` hay `fetch`.
- Trên điện thoại giả lập 390×844: chơi xong một ván, chọn "Dưới 13", chờ outbox đồng bộ rồi sang trang khác. Không request nào (URL hay thân) chứa khoảng tuổi.

## 5. Áp dụng theo khoảng tuổi

| Khoảng tuổi | Giới hạn | Ghi chú |
|---|---|---|
| Dưới 13, 13–15, 16–17 | Như tài khoản dưới 18: 60 phút mỗi game, 180 phút mỗi ngày; nhắc khi còn 10 phút; hết giờ thì màn nghỉ, không có "chơi thêm" | Dùng lại `use-time-guard.ts` và `use-play-session.ts`. Game có nhãn tuổi cao hơn khoảng tuổi (tính phía an toàn: dưới 13 coi như 11, 13–15 coi như 13, 16–17 coi như 16) thì chặn như tài khoản |
| Chưa biết (chưa trả lời, "Không muốn nói", "Đóng") | Không khoá. Chơi 60 phút liền thì Chip nhắc một dòng nhẹ ở đầu khung game: "Chip nhắc: bạn chơi 60 phút liền rồi. Nghỉ mắt chút nhé." Bấm "Đã hiểu" thì 60 phút sau mới nhắc lại | Game 18+ vẫn ẩn như hiện nay. Trước đây khách gặp màn nghỉ che game; nay chỉ là một dòng |
| 18+ | Không giới hạn, không nhắc, như tài khoản người lớn | Tuổi tự khai. Chủ dự án chốt tạm giữ cách tự khai (19/12/2026) |

### Nối với Chip hoa tiêu

- Bước 1 của Chip (giờ chơi, nhắc nghỉ) tự áp cho khách dưới 18, vì `use-time-guard.ts` coi họ là dưới 18 và trả `leftMs()`. Với khách chưa rõ tuổi, `breakDue` đọc trạng thái dòng nhắc nghỉ mắt (`nudge`).
- Gợi ý game theo tuổi: `knownAge(accountAge, guard.guestAge)`. `guestAgeForNavigator` chỉ trả tuổi cho khoảng dưới 18 (dưới 13 → 11, 13–15 → 13, 16–17 → 16); khách 18+ hoặc chưa rõ tuổi dùng kệ chung (12). Tuổi tài khoản vẫn được ưu tiên.

## 6. Khi khách đăng nhập hoặc tạo tài khoản

- Khoảng tuổi **không** được gửi lên. Luồng liên kết khách vào tài khoản không mang nó theo.
- Luồng D3 vẫn hỏi năm sinh như cũ.
- Năm sinh trong tài khoản luôn thắng. Riêng lúc tài khoản chưa có năm sinh, nếu khoảng tuổi trên máy là dưới 18 thì máy vẫn áp giới hạn (phía an toàn). Máy chủ không biết việc này.
- Mục "Tuổi của bạn" chỉ hiện cho khách.

## 7. Câu hỏi còn mở

- Luật sư: khoảng tuổi lưu trên máy, không thu về, có cần đồng ý của cha mẹ không (câu 15, `47-luat-du-lieu-ca-nhan-2026.md`).
- Không đo được tỉ lệ khách trả lời, vì cố ý không có sự kiện đo. Nếu sau này cần, chỉ đếm số lần hiện câu hỏi (không kèm câu trả lời), và phải hỏi chủ dự án trước.
