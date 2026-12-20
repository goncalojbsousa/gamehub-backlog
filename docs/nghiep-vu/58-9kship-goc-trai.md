# 58 · 9KShip ở góc trái

Chủ dự án duyệt 20/12/2026: bỏ thẻ "Chip bay tìm Game9K / Phóng Chip chọn game" khỏi `/play` (thẻ chiếm một đoạn màn hình), thay bằng phi thuyền 9KShip có Chip ngồi trên, cố định ở **góc dưới cùng bên trái**, trên cả trang chủ (`/`) và `/play`. Người chơi phóng sao từ phi thuyền tới các ô game đang thấy.

## Ở đâu

- `/` và `/play`: nút tròn 56px, cách mép trái 12px, mép dưới 16px, cộng thêm vùng an toàn của iPhone (`env(safe-area-inset-*)`). Ngón cái trái chạm tới; không đè nút chat của Chip (góc phải).
- Tai "‹" liền bên phải phi thuyền (vùng chạm 44px, ngang hàng với phi thuyền) để **thu gọn** thành một nút tròn 44px; lựa chọn nhớ trên máy (`localStorage` `g9k:chip-ship`), áp cho cả hai trang.
- Khi một thanh hay lời nhắn chạm tới góc của phi thuyền (nhắc thử thách ngày trên điện thoại, dòng đổi ngôn ngữ, hỏi đồng ý đo cách dùng; các khối này mang `data-corner-busy`), phi thuyền **nhích lên ngay trên thanh đó**, không bị ẩn. Thanh không chạm góc (nhắc thử thách ngày nằm giữa màn hình máy tính) thì phi thuyền đứng yên. Chủ dự án 20/12/2026: trước đây phi thuyền bị ẩn mỗi khi thanh nhắc thử thách ngày hiện, nên người chơi gần như không thấy nó.
- **Không** có ở trang đang chơi (`/play/<id>`): khi chơi chỉ có game.
- **Giữ nguyên** nút 🚀 "Chip bay tìm Game9K" cạnh ô tìm kiếm, hộp thoại của nó, và thẻ trong Nhà của Chip (`/chip/home`). Xem `51-phong-chip-chon-game.md`.

## Cách chơi

- **Nhắm:** chạm vào phi thuyền rồi kéo ngược như ná cao su. Phi thuyền nghiêng theo ngón tay; một đường chấm vàng chỉ hướng bay; ô game nằm trên đường nhắm sáng viền vàng. Bàn phím: Tab tới phi thuyền, mũi tên chọn ô (↑ ← vòng lên, ↓ → vòng xuống), Enter hoặc Space để phóng, Esc để thôi.
- **Phóng:** buông tay, một ngôi sao kèm vệt sáng bay từ góc trái tới ô đó. Chỉ nhắm được ô **đang thấy** trên màn hình (ít nhất 40% ô nằm trong khung nhìn, dưới thanh trên cùng, trong hàng cuộn ngang); cuộn trang là nhắm được ô khác.
- **Tới nơi:** ô game sáng lên, Chip vẫy tay (`chip-wave.svg`), hiện "Ngôi sao đã tới …!" với hai nút **"Chơi game này"** và **"Phóng lại"**. Trang **không tự chuyển**: người chơi tự bấm.
- **Không tới ô nào:** sao rơi nhẹ xuống rồi tắt, dòng "Ngôi sao rơi nhẹ xuống. Nhắm lại nhé!". Không phạt, không đếm lượt.
- **Chạm mà không kéo:** hiện lời chỉ cách nhắm (hoặc "Chưa thấy ô game nào…" khi màn hình không có ô).
- **Ít chuyển động** (`prefers-reduced-motion`): không canvas, không bay. Chạm phi thuyền mở danh sách link các game đang thấy trên màn hình (tối đa 8).

## Luật

- Gọi là **"phóng sao"**, không dùng chữ "bắn" ở bất kỳ ngôn ngữ nào. Ô game không bị phá, không nổ, không máu.
- Người chơi thấy mọi ô trước khi nhắm; sao bay đúng nơi nhắm. Không quay số, không phần thưởng, không âm thanh, không đếm ngược, không `Math.random`.
- Chip là cáo hoa tiêu, tên "Chip" không dấu; phi thuyền là 9KShip (`chip-in-ship.svg`). Không đĩa bay, không UFO (luật A8).
- **Trẻ em (EMB-1):** khi `html[data-kid]`, ô của game mang `data-tp` (GamePix) không bao giờ được nhắm, sáng viền hay vào danh sách.
- **Không chạy cùng xe ủi tuyết** (`src/components/home/snow-plow`): chạm phi thuyền là đặt `html[data-chip-ship]` và phát sự kiện `g9k:chip-ship`; vòng ủi tuyết đang chạy dừng ngay, vòng mới chờ tới khi phi thuyền rảnh. Nút "Bỏ qua" của xe ủi dời sang bên phải phi thuyền để hai nút không chồng nhau.
- 12 ngôn ngữ: khoá `chipShip.*` (nút) và `chipShip.game.*` (phần chơi) trong `src/constants/i18n/*.ts`, lô `tools/i18n/batches/chip-ship.json`.

## Kỹ thuật

| Tệp | Việc |
| --- | --- |
| `src/components/play/chip-ship/chip-ship.tsx` | Vỏ trong lần tải đầu: nút, nút thu gọn, ghi lại ngón tay từ lần chạm đầu (`gesture.ts`) để cú kéo đầu tiên không mất khi phần chơi còn đang tải. Kiểu dáng ở `globals.css` (`.chip-ship-*`) để không tốn ngân sách JS. |
| `src/components/play/chip-ship/ship-play.tsx` | Phần chơi, `import()` khi chạm, focus hay bấm phím trên phi thuyền: canvas `fixed inset-0`, `pointer-events: none`, vẽ theo `devicePixelRatio` (tối đa 2), chỉ chạy vòng khung hình khi có chuyển động. |
| `src/components/play/chip-ship/aim.ts` | Hình học thuần: kéo ngược thành hướng, ô đầu tiên trên đường nhắm (hoặc gần đường trong 7°), thứ tự phím, điểm ra khỏi màn hình. |

- Ô game lấy theo dấu `data-snow-tile` mà xe ủi tuyết đã dùng (thẻ `PlayComboCard`, ô ở trang chủ, kệ mùa lễ).
- Không gây CLS: nút là `fixed` và chỉ hiện sau khi trang chạy. Không cuộn ngang. Không SQL, không migration.

### Ngân sách tải (gzip, `npm run perf:budget`)

| Trang | Trước | Sau | Trần |
| --- | --- | --- | --- |
| `/` | 186,9 kB | 188,9 kB | 190 kB |
| `/play` | 172,7 kB | 170,9 kB | 180 kB |
| `/play/[id]` | 209,8 kB | 209,8 kB | 210 kB |

Phần chơi (canvas, đường bay, kết quả) là một chunk riêng khoảng 4,9 kB, chỉ tải khi chạm phi thuyền.

## Ảnh

Trang chủ và `/play`, 390×844 và 1440×900: lúc nghỉ, lúc nhắm, lúc tới nơi.

| | Nghỉ | Nhắm | Tới nơi |
| --- | --- | --- | --- |
| `/` 390 | ![](anh/58-9kship-home-390-1-rest.webp) | ![](anh/58-9kship-home-390-2-aim.webp) | ![](anh/58-9kship-home-390-3-hit.webp) |
| `/play` 390 | ![](anh/58-9kship-play-390-1-rest.webp) | ![](anh/58-9kship-play-390-2-aim.webp) | ![](anh/58-9kship-play-390-3-hit.webp) |
| `/` 1440 | ![](anh/58-9kship-home-1440-1-rest.webp) | ![](anh/58-9kship-home-1440-2-aim.webp) | ![](anh/58-9kship-home-1440-3-hit.webp) |
| `/play` 1440 | ![](anh/58-9kship-play-1440-1-rest.webp) | ![](anh/58-9kship-play-1440-2-aim.webp) | ![](anh/58-9kship-play-1440-3-hit.webp) |

Test: `tests/player/chip-ship.test.ts`, `tests/mobile/chip-ship.test.mjs` (thẻ cũ: `tests/mobile/chip-launch.test.mjs` nay chạy ở `/chip/home`).

## Sửa 20/12/2026: nút thu gọn không đè chữ

Bản đầu đặt dấu ✕ thu gọn ở góc trên bên phải phi thuyền, nhô lên trên; trên điện thoại nó đè lên chữ của nút nằm ngay đó ("⭐ Đêm Giáng Sinh" ở trang chủ). Nay nút thu gọn là một **tai "‹" liền với phi thuyền, ngang hàng và nằm dưới vành phi thuyền** (vùng chạm vẫn 44px, cao không quá phi thuyền), nên không còn gì nhô lên trên trang. Test: `tests/mobile/chip-ship.test.mjs` kiểm nút thu gọn nằm trong chiều cao của phi thuyền.

| Trước | Sau |
| --- | --- |
| ![](anh/58-9kship-tuck-home-390-before.webp) | ![](anh/58-9kship-tuck-home-390-after.webp) |
| ![](anh/58-9kship-tuck-play-390-before.webp) | ![](anh/58-9kship-tuck-play-390-after.webp) |

Cận cảnh góc trái (trái: trước, phải: sau): ![](anh/58-9kship-tuck-home-390-compare.webp)
