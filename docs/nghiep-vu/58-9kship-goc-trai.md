# 58 · 9KShip ở góc trái

Chủ dự án duyệt 20/12/2026: bỏ thẻ "Chip bay tìm Game9K / Phóng Chip chọn game" khỏi `/play` (thẻ chiếm một đoạn màn hình), thay bằng phi thuyền 9KShip có Chip ngồi trên, cố định ở **góc dưới cùng bên trái**, trên cả trang chủ (`/`) và `/play`. Người chơi phóng sao từ phi thuyền tới các ô game đang thấy.

## Ở đâu

- `/` và `/play`: nút tròn 56px, **đứng cách góc để tay có chỗ kéo** (sửa 20/12/2026, xem mục dưới): cách mép trái 80px, mép dưới 80px, cộng thêm vùng an toàn của iPhone (`env(safe-area-inset-*)`); biến `--ship-left`, `--ship-bottom` trong `globals.css`. Ngón cái trái chạm tới; không đè nút chat của Chip (góc phải).
- Tai "‹" liền **bên trái** phi thuyền (vùng chạm 44px, ngang hàng với phi thuyền, mũi "‹" chỉ về mép mà phi thuyền thu vào) để **thu gọn** thành một nút tròn 44px nằm sát góc; lựa chọn nhớ trên máy (`localStorage` `g9k:chip-ship`), áp cho cả hai trang.
- Khi một thanh hay lời nhắn chạm tới góc của phi thuyền (nhắc thử thách ngày trên điện thoại, dòng đổi ngôn ngữ, hỏi đồng ý đo cách dùng; các khối này mang `data-corner-busy`), phi thuyền **nhích lên ngay trên thanh đó**, không bị ẩn. Thanh không chạm góc (nhắc thử thách ngày nằm giữa màn hình máy tính) thì phi thuyền đứng yên. Chủ dự án 20/12/2026: trước đây phi thuyền bị ẩn mỗi khi thanh nhắc thử thách ngày hiện, nên người chơi gần như không thấy nó.
- **Không** có ở trang đang chơi (`/play/<id>`): khi chơi chỉ có game.
- **Giữ nguyên** nút 🚀 "Chip bay tìm Game9K" cạnh ô tìm kiếm, hộp thoại của nó, và thẻ trong Nhà của Chip (`/chip/home`). Xem `51-phong-chip-chon-game.md`.

## Cách chơi

- **Nhắm:** chạm vào phi thuyền rồi kéo ngược như ná cao su. Phi thuyền nghiêng theo ngón tay; một đường chấm vàng chỉ hướng bay. **Kéo càng dài, sao bay càng xa** (mục "Lực kéo" bên dưới); ô sao sẽ trúng sáng viền vàng. Bàn phím: Tab tới phi thuyền, mũi tên chọn ô (↑ ← vòng lên, ↓ → vòng xuống), **+ / − (hoặc PageUp / PageDown) để bay xa hơn hay gần hơn trên cùng đường**, Enter hoặc Space để phóng, Esc để thôi.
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
| `src/components/play/chip-ship/aim.ts` | Hình học thuần: kéo ngược thành hướng, lực kéo thành tầm bay (`powerOf`, `reachOf`, `rangeOf`), chọn ô trên đường nhắm gần tầm bay nhất (`pickAimed`), thứ tự phím, điểm ra khỏi màn hình. |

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


## Sửa 20/12/2026: lực kéo quyết định tầm bay, phi thuyền rời sát góc, tai "‹" sang trái

Chủ dự án báo: nhắm vào ô ở xa thì sao luôn dừng ở ô đầu tiên nằm cản đường (`pickAimed` cũ chọn ô đầu tiên mà tia cắt qua). Yêu cầu: kéo mạnh hơn thì sao bay xa hơn, theo tỷ lệ.

### Lực kéo

- **Lực** = (độ dài kéo − `PULL_MIN` 14px) / (`PULL_MAX` 96px − 14px), kẹp trong 0..1, tăng đều theo độ dài kéo. 96px là quãng ngón cái kéo thoải mái trên điện thoại.
- **Tầm bay** = lực × khoảng cách từ phi thuyền tới tâm **ô xa nhất đang thấy** (không có ô thì tới góc màn hình xa nhất). Kéo hết cỡ là tới ô xa nhất trên mọi đường.
- **Ô trúng:** trong các ô mà đường nhắm đi qua, cộng các ô có tâm lệch đường không quá 7° (`AIM_SLACK`), chọn ô gần tầm bay nhất (tầm bay rơi vào trong ô thì chọn ngay, sau đó tới mép gần nhất, rồi tâm gần nhất). Sao bay vượt qua các ô gần hơn. Ô sáng và ô sao tới dùng cùng một phép tính, nên **ô sáng luôn là ô sao sẽ trúng**.
- **Lúc kéo thấy được lực:** dây ná vàng nối từ hai bên phi thuyền tới ngón tay, dày lên và ngả sang cam đậm khi căng; một vòng quanh phi thuyền đầy dần theo lực (đầy vòng là hết cỡ); một vòng nhỏ trên đường chấm đánh dấu chỗ sao rơi xuống; phi thuyền nghiêng theo ngón tay nhiều hơn khi kéo mạnh.
- **Bàn phím:** mũi tên nhắm thẳng một ô với lực vừa đủ tới ô đó; + / − (hoặc PageUp / PageDown) đổi lực từng nấc 1/8 trên cùng đường, để bay qua ô gần tới ô sau. Lời gợi ý và nhãn nút (12 ngôn ngữ, lô `tools/i18n/batches/chip-ship-power.json`) nói rõ "kéo càng dài, sao bay càng xa" và phím + / −.

### Vị trí phi thuyền và tai thu gọn

- Phi thuyền rời sát góc: tâm cách mép trái 108px và mép dưới 108px trên màn 390×844, hơn `PULL_MAX` cả hai phía, nên kéo hết cỡ sang trái hay xuống dưới vẫn trong màn hình và không chạm thanh Home của iPhone.
- Lời nhắn của phi thuyền (`.chip-ship-bubble`) nằm ngay trên chỗ mới (68px trên đáy dock), vẫn bắt đầu từ mép trái để giữ bề rộng.
- Thanh hay lời nhắn ở góc nâng phi thuyền khi nó bắt đầu trước **mép phải thật của phi thuyền** (đo từ dock, khoảng 136px trên điện thoại; trước đây là số cố định 110px). Thanh thấp hơn chỗ đứng của phi thuyền không kéo phi thuyền xuống (`max(--ship-bottom, --ship-lift)`).
- Tai "‹" chuyển **sang trái** phi thuyền. Lời nhắn gốc là "đang nằm bên tay phải nên chuyển sang tay phải"; phiên làm việc hiểu là sang trái vì tai thu phi thuyền về mép trái. Khi thu gọn, nút tròn 44px về lại sát góc (12px, 16px) cho gọn.

Test: `tests/player/chip-ship.test.ts` (lực tăng đều, kéo ngắn trúng ô gần, kéo dài vượt ô gần trúng ô sau, kéo hết cỡ tới ô xa nhất, không bao giờ trúng ô phía sau phi thuyền; đủ chỗ kéo trong CSS), `tests/mobile/chip-ship.test.mjs` (đủ chỗ kéo trên 390×844, tai bên trái, kéo yếu và kéo mạnh trên cùng một đường trúng hai ô khác nhau, phím + / −).

Ngân sách tải sau thay đổi: `/` 189,8 kB / 190 kB, `/play` 171,9 kB / 180 kB.

| | Nghỉ (tai ‹ bên trái) | Kéo yếu: ô gần sáng | Kéo mạnh: vượt ô gần, ô xa sáng |
| --- | --- | --- | --- |
| `/` 390 | ![](anh/58-9kship-power-home-390-1-rest.webp) | ![](anh/58-9kship-power-home-390-2-weak.webp) | ![](anh/58-9kship-power-home-390-3-strong.webp) |
| `/play` 390 | ![](anh/58-9kship-power-play-390-1-rest.webp) | ![](anh/58-9kship-power-play-390-2-weak.webp) | ![](anh/58-9kship-power-play-390-3-strong.webp) |
| `/` 1440 | ![](anh/58-9kship-power-home-1440-1-rest.webp) | ![](anh/58-9kship-power-home-1440-2-weak.webp) | ![](anh/58-9kship-power-home-1440-3-strong.webp) |
| `/play` 1440 | ![](anh/58-9kship-power-play-1440-1-rest.webp) | ![](anh/58-9kship-power-play-1440-2-weak.webp) | ![](anh/58-9kship-power-play-1440-3-strong.webp) |

Còn để chủ dự án xem: ở chỗ mới, phi thuyền nằm trên nội dung trang nhiều hơn trước; trên trang chủ 390×844 nó đè lên nút "⭐ Đêm Giáng Sinh" khi trang ở đầu (xem ảnh "Nghỉ").
