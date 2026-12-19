# 49 · Chip hoa tiêu: một bước tiếp theo

Ngày lập: 19/12/2026. Chủ dự án duyệt phần A (Chip hoa tiêu) và phần B (Chip đọc thành tiếng) cùng ngày. Nhánh: `claude/chip-navigator`. **Không có SQL**: chỉ dùng dữ liệu trên máy và API đã có.

> **Một câu:** hết một ván, trên thẻ kết quả Chip đưa **đúng một dòng** kiểu chỉ đường và **một nút lớn**, như đồng hồ trên cổ tay người lái chỉ hiện "rẽ phải 700 m". Khi đang chơi chỉ có game.

Ý tưởng lấy từ app chỉ đường G Navigation: người lái không phải cầm điện thoại, liếc là thấy một bước tiếp theo. Chip là chú cáo hoa tiêu nên làm theo cách đó.

Luật liên quan: `docs/quy-tac/01-san-pham.md` (P2, P6, P7, P12, **P15 mới**), `02-noi-dung-an-toan.md` (A7), `06-ky-thuat-va-quy-trinh.md`. Skill: `game9k-player-delight`, `game9k-mobile-check`, `game9k-screen-check`, `game9k-fast-load`, `game9k-english-urls`.

## 1. Ở đâu

- **Chỉ trên thẻ kết quả giữa các ván** (`src/components/play/result-card.tsx`, gọi từ `src/app/play/[id]/play-game-frame.tsx`). Không hiện trong lúc chơi, không hiện ở trang khác.
- Khối Chip nằm ngay trên nút "Chơi lại". Nút "Chơi lại", "Thách bạn", "Chia sẻ", nút đóng ✕ giữ như cũ.
- Mã: luật chọn dòng `src/lib/chip/next-step.ts` (hàm thuần, không gọi mạng); khối hiển thị `src/components/play/chip-navigator.tsx`, **tải lười** bằng `next/dynamic` khi ván kết thúc, không đi cùng game.

## 2. Luật chọn dòng

Chọn **một** dòng theo thứ tự, dòng đầu tiên thoả điều kiện thắng:

| # | Khi nào | Dòng (tiếng Việt) | Nút lớn |
|---|---|---|---|
| 1a | Dưới 18 đã hết giờ hôm nay (trạng thái `hit` của `use-time-guard.ts`) | → Hôm nay chơi đủ rồi. Mai gặp lại nhé | Nghỉ một chút (về trang chủ) |
| 1b | Dưới 18, còn ≤ 15 phút (`LIMIT_NOTE_MS`) theo giới hạn 60 phút/game, 180 phút/ngày hay giới hạn phụ huynh | → Gần đủ giờ chơi rồi. Nghỉ mắt 5 phút nhé | Nghỉ một chút |
| 1c | Bất kỳ ai chơi liền ≥ 45 phút (`REST_AFTER_MS`), hoặc màn nhắc nghỉ của khách đang hiện | → Nghỉ mắt 5 phút nhé | Nghỉ một chút |
| 2 | Kỷ lục sắp phá: điểm ván này cách kỷ lục **≤ 20%** kỷ lục, ván có điểm và **không phải điểm 0**, không phải kỷ lục mới | → Còn 120 điểm là phá kỷ lục (game tính giờ: → Nhanh hơn 3 giây là phá kỷ lục) | Chính nút **Chơi lại** (không thêm nút thứ hai) |
| 3 | Thử thách hôm nay (`/api/daily`) chưa chơi ván nào, không phải game đang chơi, còn trên kệ | → Thử thách hôm nay · 3 phút (mục tiêu chơi N phút) hoặc → Thử thách hôm nay · {tên game} | Chơi thử thách |
| 4 | Một game gợi ý: game đầu tiên trong hàng "Chơi tiếp" của trang mà **còn trên kệ**, **đúng tuổi**, **không phải game đã gỡ**, không phải game đang chơi | → Thử {tên game} | Chơi {tên game} (kèm ảnh nhỏ) |

Không dòng nào thoả thì không hiện khối Chip.

### 2.1 Chi tiết

- **Điểm 0:** ván 0 điểm không bao giờ ra dòng kỷ lục (luật P1-3 của báo cáo game thủ 12/2026), rơi xuống thử thách ngày hoặc game gợi ý.
- **Kỷ lục mới:** không có dòng "còn N điểm"; thẻ lớn và dòng "Kỷ lục mới!" đã đủ.
- **Dòng kỷ lục không nói hai lần:** khi Chip nói "Còn N điểm là phá kỷ lục", thẻ bỏ dòng "Còn N điểm nữa là phá kỷ lục" cũ.
- **Game đã gỡ:** `isGoneGame` gộp `REMOVED_GAME_IDS` (A1/A2), `LORE_REMOVED_IDS` (A8) và `RETIRED_OWN_GAMES`. Danh sách gợi ý vốn do máy chủ lọc (ẩn bởi admin, tuổi không cao hơn game đang chơi); máy kiểm thêm một lần.
- **Tuổi:** mỗi game gợi ý mang tuổi tối thiểu (`minAge`, `src/data/age-ratings.ts`). Chỉ gợi ý game có tuổi ≤ tuổi người chơi. Tuổi lấy từ năm sinh tài khoản (`safeAge`). **Chưa biết tuổi** (khách, tài khoản chưa khai năm sinh) thì coi như kệ chung: ≤ 12. Game không rõ tuổi coi như 18+. Thử thách ngày luôn là game mọi lứa tuổi (`pickChallengeGame` chỉ chọn `ageRating ALL`, `minAge 0`).
- **Hỏi tuổi khách** (nhánh `claude/guest-age-check`, chưa có trên GitHub lúc viết): chỗ nối là `knownAge(accountAge, guestAge)` trong `src/lib/chip/next-step.ts`, gọi ở `navigatorInput()` của `play-game-frame.tsx`. Khi nhánh đó vào main, đưa câu trả lời lưu trên máy vào tham số thứ hai; tuổi tài khoản vẫn thắng. Nếu tính năng đó thêm giới hạn giờ cho khách dưới 18 qua `use-time-guard.ts`, luật 1a/1b tự áp vì chúng đọc `guard.state` và `guard.leftMs()`.
- **Dòng chọn một lần** khi thẻ mở, không đổi dưới ngón tay khi dữ liệu đồng bộ về.
- **Thử thách ngày chờ tối đa 2,5 giây**; mạng chậm hay lỗi thì chuyển sang game gợi ý. Trong lúc chờ giữ chỗ trống cùng chiều cao để thẻ không nhảy.

## 3. Thẻ nhẹ, thẻ lớn (gộp đề xuất 2 của Đội Game thủ)

`docs/kiem-thu/2026-12-game-thu.md`, vấn đề 13, đề xuất 2: thẻ kết quả che game sau mọi ván, kể cả ván 5 giây.

- **Thẻ nhẹ (mặc định):** nằm ở đáy màn hình, **không phủ tối, không làm mờ game**, chỉ thẻ nhận chạm; nhỏ hơn (chữ điểm 2xl, đệm ít hơn). Không chặn cuộn trang (không `aria-modal`).
- **Thẻ lớn:** chỉ khi **phá kỷ lục cũ** (`isBigResult`: kỷ lục mới, đã có kỷ lục trước, điểm khác 0). Giữ kiểu cũ: phủ tối, ở giữa trên máy tính.
- Cả hai: chữ ≥ 14 px (nhãn "Điểm lượt này", "Kỷ lục cá nhân" đổi từ 12 px lên 14 px), mọi nút cao ≥ 44 px (nút "Thách bạn", "Chia sẻ", nút ✕ đã nâng), cuộn được trong thẻ khi chữ 150%.
- Hàng "Chơi tiếp" riêng trên thẻ cũ (một game cùng loại) **bỏ đi**: game gợi ý giờ là bước 4 của Chip, để thẻ chỉ có một bước tiếp theo.

## 4. Chip đọc thành tiếng (phần B)

- **Tuỳ chọn, mặc định tắt.** Nút loa nhỏ 44×44 px cạnh dòng Chip (🔈 tắt, 🔊 bật, `aria-pressed`).
- Bật lên thì Chip đọc ngay dòng hiện tại; các thẻ sau tự đọc dòng mới một lần.
- Dùng lại `useChipVoice` (`src/components/chip-talk/use-voice.ts`): `speechSynthesis` với giọng có sẵn trong máy, không tải giọng hay thư viện ngoài, không gửi gì ra ngoài. Lựa chọn nhớ trên máy ở khoá riêng `g9k:chip-navi-voice`, tách khỏi giọng của "Hỏi Chip", để bật ở chat không làm thẻ kết quả tự nói.
- **Tuyệt đối không dùng micro, không nhận giọng nói** (`SpeechRecognition`, `webkitSpeechRecognition`, `getUserMedia` âm thanh). Lý do: Chrome gửi tiếng nói lên máy chủ Google để nhận dạng, vi phạm luật A7 với trẻ em và khách. Trang cũng gửi `Permissions-Policy: microphone=()`.

## 5. Những gì không làm, và lý do

| Không làm | Lý do |
|---|---|
| Hiện Chip trong lúc chơi | Luật cứng của chủ dự án và P2, P7: khi đang chơi chỉ có game. |
| Tự chuyển game, tự chơi tiếp | P6: không tự phát game kế tiếp. Mọi bước đi chỉ xảy ra khi người chơi bấm. |
| Đếm ngược ("ván mới sau 5… 4…", số phút nhảy) | Tạo cảm giác hối thúc. Dòng giờ chơi không ghi số phút còn lại, chỉ "gần đủ giờ". |
| Thêm nút phụ cạnh nút chính | Một bước, một nút. Bước kỷ lục dùng chính nút "Chơi lại". |
| Câu ép ("đừng bỏ lỡ", "chỉ còn…", "nhanh lên") | P6, skill `game9k-player-delight`. Test chặn các cụm này trong mọi bản dịch. |
| Gợi ý game đã gỡ, game quá tuổi | A1, A2, A4, A8. |
| Thêm bảng, cột hay SQL | Không cần: giờ chơi có ở `use-time-guard`, kỷ lục ở IndexedDB, thử thách ở `/api/daily`, gợi ý ở trang. |
| Micro, nhận giọng nói, giọng tải về | A7 (mục 4). |

## 6. Ví dụ câu ở 12 ngôn ngữ

Tên linh vật luôn là "Chip", chữ Latin, không dấu (P12). Toàn bộ chữ ở `tools/i18n/batches/chip-hoa-tieu.json` (khoá `navi.*`), thêm bằng `node tools/i18n/add-keys.mjs`.

| Ngôn ngữ | Kỷ lục | Nghỉ |
|---|---|---|
| vi | Còn 120 điểm là phá kỷ lục | Nghỉ mắt 5 phút nhé |
| en | 120 points to your record | Rest your eyes for 5 minutes |
| ja | あと 120 点で自己ベスト | 5 分間、目を休めよう |
| ko | 기록까지 120점 | 5분 동안 눈을 쉬어요 |
| ru | 120 очков до рекорда | Дай глазам отдохнуть 5 минут |

## 7. Ảnh (390×844 và 1440×900)

Chụp bằng `node tools/screens/result-card-shots.cjs <thư mục>` trên bản build chạy máy, không mạng ngoài; ván kết thúc bằng tin nhắn SDK `g9k:round_end` của game tự làm Ghép số 2048, nên là thẻ thật.

| | Kỷ lục sắp phá | Thử thách ngày | Nhắc nghỉ |
|---|---|---|---|
| 390×844 | ![](anh/49-chip-hoa-tieu-390-ky-luc.webp) | ![](anh/49-chip-hoa-tieu-390-thu-thach.webp) | ![](anh/49-chip-hoa-tieu-390-nghi.webp) |
| 1440×900 | ![](anh/49-chip-hoa-tieu-1440-ky-luc.webp) | ![](anh/49-chip-hoa-tieu-1440-thu-thach.webp) | ![](anh/49-chip-hoa-tieu-1440-nghi.webp) |

## 8. Test

- `tests/player/chip-navigator.test.ts`: thứ tự ưu tiên, điểm 0, game đã gỡ, tuổi, thẻ nhẹ/lớn, chữ 12 ngôn ngữ không có câu ép, không tự chuyển trang, khối Chip tải lười, **không micro** (quét `src/` và `public/g/`: không `SpeechRecognition`, không `getUserMedia` xin âm thanh).
- `tests/mobile/chip-navigator.test.mjs` (390×844, Chromium và WebKit trên CI): thẻ nhẹ không phủ tối game, nút ≥ 44 px, chữ ≥ 14 px, không tràn ngang, chữ 150% vẫn đọc được, 3 giây sau thẻ không tự đi đâu, bật loa thì đọc đúng dòng, **không lần nào gọi micro hay nhận giọng nói**.
