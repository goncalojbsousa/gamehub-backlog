# 58 · 9KShip ở góc trái

Chủ dự án duyệt 20/12/2026: bỏ thẻ "Chip bay tìm Game9K / Phóng Chip chọn game" khỏi `/play` (thẻ chiếm một đoạn màn hình), thay bằng phi thuyền 9KShip có Chip ngồi trên, cố định ở **góc dưới cùng bên trái**, trên cả trang chủ (`/`) và `/play`. Người chơi phóng sao từ phi thuyền tới các ô game đang thấy.

## Ở đâu

- `/` và `/play`: nút tròn 56px **nằm sát góc lúc nghỉ** (cách mép trái 32px, mép dưới 16px, cộng thêm vùng an toàn của iPhone `env(safe-area-inset-*)`; biến `--ship-left`, `--ship-bottom` trong `globals.css`), không che nội dung. **Chạm vào thì trượt ra chỗ ngắm** (mục "Trượt ra khi chạm" bên dưới). Ngón cái trái chạm tới; không đè nút chat của Chip (góc phải).
- ~~Tai "‹" để thu gọn~~ (bỏ 21/12/2026, xem mục cuối): phi thuyền luôn hiện.
- Khi một thanh hay lời nhắn chạm tới góc của phi thuyền (nhắc thử thách ngày trên điện thoại, dòng đổi ngôn ngữ, hỏi đồng ý đo cách dùng; các khối này mang `data-corner-busy`), phi thuyền **nhích lên ngay trên thanh đó**, không bị ẩn. Thanh không chạm góc (nhắc thử thách ngày nằm giữa màn hình máy tính) thì phi thuyền đứng yên. Chủ dự án 20/12/2026: trước đây phi thuyền bị ẩn mỗi khi thanh nhắc thử thách ngày hiện, nên người chơi gần như không thấy nó.
- **Không** có ở trang đang chơi (`/play/<id>`): khi chơi chỉ có game.
- **Giữ nguyên** nút 🚀 "Chip bay tìm Game9K" cạnh ô tìm kiếm, hộp thoại của nó, và thẻ trong Nhà của Chip (`/chip/home`). Xem `51-phong-chip-chon-game.md`.

## Cách chơi

- **Nhắm:** chạm vào phi thuyền rồi kéo ngược như ná cao su. Phi thuyền nghiêng theo ngón tay; một đường chấm vàng chỉ hướng bay. **Kéo càng dài, sao bay càng xa** (mục "Lực kéo" bên dưới); ô sao sẽ trúng sáng viền vàng. Bàn phím: Tab tới phi thuyền, mũi tên chọn ô (↑ ← vòng lên, ↓ → vòng xuống), **+ / − (hoặc PageUp / PageDown) để bay xa hơn hay gần hơn trên cùng đường**, Enter hoặc Space để phóng, Esc để thôi.
- **Phóng:** buông tay, một ngôi sao kèm vệt sáng bay từ góc trái tới ô đó. Chỉ nhắm được ô **đang thấy** trên màn hình (ít nhất 40% ô nằm trong khung nhìn, dưới thanh trên cùng, trong hàng cuộn ngang); cuộn trang là nhắm được ô khác.
- **Tới nơi:** ô game sáng lên, Chip vẫy tay (`chip-wave.svg`), hiện "Ngôi sao đã tới …!" với hai nút **"Chơi game này"** và **"Phóng lại"**. Trang **không tự chuyển**: người chơi tự bấm.
- **Không tới ô nào:** sao rơi nhẹ xuống rồi tắt, dòng "Ngôi sao rơi nhẹ xuống. Nhắm lại nhé!". Không phạt, không đếm lượt.
- **Chạm mà không kéo** (từ 21/12/2026): Chip chọn ngẫu nhiên một ô đang thấy, sao bay thẳng tới đó rồi vào game (mục cuối). Không có ô nào: "Chưa thấy ô game nào…".
- **Ít chuyển động** (`prefers-reduced-motion`): không canvas, không bay. Chạm (hoặc Enter/Space) chọn ngẫu nhiên một ô đang thấy và vào game ngay. ~~Danh sách link~~ bỏ 21/12/2026.

## Luật

- Gọi là **"phóng sao"**, không dùng chữ "bắn" ở bất kỳ ngôn ngữ nào. Ô game không bị phá, không nổ, không máu.
- Kéo để nhắm: người chơi thấy mọi ô trước khi nhắm; sao bay đúng nơi nhắm. Chạm: chọn ngẫu nhiên một game để chơi (21/12/2026), `Math.random` chỉ ở đúng chỗ chọn ô. Không quay số, không phần thưởng, không âm thanh, không đếm ngược.
- Chip là cáo hoa tiêu, tên "Chip" không dấu; phi thuyền là 9KShip (`chip-in-ship.svg`). Không đĩa bay, không UFO (luật A8).
- **Trẻ em (EMB-1):** khi `html[data-kid]`, ô của game mang `data-tp` (GamePix) không bao giờ được nhắm, sáng viền hay được chọn khi chạm.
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


## Sửa 20/12/2026: lực kéo quyết định tầm bay, tai "‹" sang trái

Chủ dự án báo: nhắm vào ô ở xa thì sao luôn dừng ở ô đầu tiên nằm cản đường (`pickAimed` cũ chọn ô đầu tiên mà tia cắt qua). Yêu cầu: kéo mạnh hơn thì sao bay xa hơn, theo tỷ lệ.

### Lực kéo

- **Lực** = (độ dài kéo − `PULL_MIN` 14px) / (`PULL_MAX` 96px − 14px), kẹp trong 0..1, tăng đều theo độ dài kéo. 96px là quãng ngón cái kéo thoải mái trên điện thoại.
- **Tầm bay** = lực × khoảng cách từ phi thuyền tới tâm **ô xa nhất đang thấy** (không có ô thì tới góc màn hình xa nhất). Kéo hết cỡ là tới ô xa nhất trên mọi đường.
- **Ô trúng:** trong các ô mà đường nhắm đi qua, cộng các ô có tâm lệch đường không quá 7° (`AIM_SLACK`), chọn ô gần tầm bay nhất (tầm bay rơi vào trong ô thì chọn ngay, sau đó tới mép gần nhất, rồi tâm gần nhất). Sao bay vượt qua các ô gần hơn. Ô sáng và ô sao tới dùng cùng một phép tính, nên **ô sáng luôn là ô sao sẽ trúng**.
- **Lúc kéo thấy được lực:** dây ná vàng nối từ hai bên phi thuyền tới ngón tay, dày lên và ngả sang cam đậm khi căng; một vòng quanh phi thuyền đầy dần theo lực (đầy vòng là hết cỡ); một vòng nhỏ trên đường chấm đánh dấu chỗ sao rơi xuống; phi thuyền nghiêng theo ngón tay nhiều hơn khi kéo mạnh.
- **Bàn phím:** mũi tên nhắm thẳng một ô với lực vừa đủ tới ô đó; + / − (hoặc PageUp / PageDown) đổi lực từng nấc 1/8 trên cùng đường, để bay qua ô gần tới ô sau. Lời gợi ý (12 ngôn ngữ, lô `tools/i18n/batches/chip-ship-power.json`) nói rõ "kéo càng dài, sao bay càng xa" và phím + / −.

### Tai thu gọn

- Tai "‹" chuyển **sang trái** phi thuyền. Lời nhắn gốc là "đang nằm bên tay phải nên chuyển sang tay phải"; phiên làm việc hiểu là sang trái vì tai thu phi thuyền về mép trái. Để tai còn nằm trọn trong màn hình, phi thuyền lúc nghỉ cách mép trái 32px (trước là 12px).

Test: `tests/player/chip-ship.test.ts` (lực tăng đều, kéo ngắn trúng ô gần, kéo dài vượt ô gần trúng ô sau, kéo hết cỡ tới ô xa nhất, không bao giờ trúng ô phía sau phi thuyền), `tests/mobile/chip-ship.test.mjs` (kéo yếu và kéo mạnh trên cùng một đường trúng hai ô khác nhau, phím + / −).

## Sửa 21/12/2026: trượt ra khi chạm

Chủ dự án xem ảnh bản 20/12: phi thuyền đứng xa góc thì che nút "⭐ Đêm Giáng Sinh" trên điện thoại. Chủ dự án chọn kiểu **trượt ra khi chạm**.

- **Lúc nghỉ:** phi thuyền nằm sát góc như cũ (cách mép trái 32px để tai "‹" còn trong màn hình, mép dưới 16px, cộng vùng an toàn). Ngưỡng nâng phi thuyền khi có thanh ở góc (`[data-corner-busy]`) đo mép phải thật của phi thuyền ở chỗ nghỉ (88px trên điện thoại). Lời nhắn nằm ngay trên phi thuyền, dù phi thuyền đang nghỉ hay đang ở ngoài.
- **Chạm, nhấn phím, Tab tới phi thuyền, hoặc mục "⭐ Phóng sao" trong menu Chip** (PR #249; mục này focus phi thuyền): phi thuyền và tai cùng trượt ra chỗ ngắm, cách chỗ nghỉ 48px sang phải và 64px lên trên (`SHIP_OUT` trong `gesture.ts`, `--ship-out-x/y` trong `globals.css`). Tâm chỗ ngắm cách mép trái và mép dưới 108px trên 390×844. Phi thuyền ở yên đó suốt lúc ngắm. Chỉ khối `.chip-ship-arm` trượt (transform 0,22 giây); dock, canvas và lời nhắn không dịch chuyển. Khi bật "giảm chuyển động", phi thuyền đổi chỗ ngay, không trượt.
- **Về góc** khi sao đã phóng, khi chạm phi thuyền lúc nó đang ở ngoài, khi chạm chỗ khác trên trang, khi nhấn Esc, khi focus rời phi thuyền, khi thả tay lúc kéo bị huỷ, hoặc sau 4 giây không có gì xảy ra (`SHIP_REST_MS`). Phần trượt ra nằm trong vỏ (`chip-ship.tsx`). Phần hẹn giờ, chạm chỗ khác và focus rời đi nằm trong `ship-play.tsx`, tải cùng lần chạm đầu, để trang chủ vẫn trong ngân sách tải.
- **Không bắn nhầm**, chọn cách **(b) kèm (a)**:
  - Lực tính theo **độ dời của ngón tay so với điểm chạm đầu** (`pullPoint` trong `aim.ts`), không tính theo khoảng cách từ chỗ ngắm tới ngón tay. Ngón tay đặt ở góc cũ đã nằm dưới bên trái chỗ ngắm mới, nên nếu đo kiểu đó thì vừa chạm đã gần hết lực. Đo theo độ dời thì ngón tay để yên luôn bằng 0.
  - Dời dưới 10px (`TAP_SLOP`) là một cú chạm, không bao giờ phóng, kể cả khi tay rung.
  - **Kéo ngay từ góc:** độ dời được tính gấp 3 (`CORNER_GAIN`). Dời 32px là đủ lực tối đa, vừa với khoảng trống ở góc trên 390×844.
  - **Chạm rồi kéo:** chạm ở góc chỉ đưa phi thuyền ra và hiện lời chỉ cách nhắm. Sau đó kéo từ phi thuyền ở chỗ mới thì tính 1:1, kéo 96px là đủ lực tối đa, và chỗ trống ở đó đủ cho quãng kéo này.
  - Lỗi thật đã gặp và đã sửa: phi thuyền trượt khỏi chỗ ngón tay, nên cú click mà trình duyệt tự sinh lúc nhấc tay rơi xuống ô game bên dưới và mở trang game. Nay phi thuyền chặn `touchend` (`preventDefault`), nên cú chạm không mở gì.
- Nhãn nút (aria-label) giữ bản cũ để trang chủ vẫn trong ngân sách tải. Phím + / − được ghi trong lời gợi ý.

Test: `tests/player/chip-ship.test.ts` (ngón tay để yên thì không có lực; tay rung dưới `TAP_SLOP` không phóng; kéo ngay từ góc đủ lực trong 32px; từ chỗ ngắm thì tính 1:1; CSS khớp `SHIP_OUT`; tắt hiệu ứng trượt khi giảm chuyển động), `tests/mobile/chip-ship.test.mjs`:
- chạm rồi kéo: chạm rung 6px chỉ đưa phi thuyền ra, không phóng, không chuyển trang; kéo yếu trúng ô gần, kéo hết cỡ trúng ô xa;
- kéo ngay: từ góc kéo đủ lực tới ô xa, kéo yếu trúng ô gần hơn;
- về góc mà không phóng: chạm phi thuyền lúc ở ngoài, chạm chỗ khác, để yên 4 giây;
- bàn phím: Tab đưa ra, phóng xong thì về, Esc và blur cũng về.

Ngân sách tải (sau khi merge #249): `/` 189,8 kB / 190 kB, `/play` 171,9 kB / 180 kB. `tests/mobile/chip-menu.test.mjs` kiểm thêm: "Phóng sao" đưa phi thuyền ra chỗ ngắm.

| | Nghỉ ở góc | Trượt ra | Kéo nhẹ: ô gần sáng | Kéo mạnh: vượt ô gần, ô xa sáng |
| --- | --- | --- | --- | --- |
| `/` 390 | ![](anh/58-9kship-slide-home-390-1-rest.webp) | ![](anh/58-9kship-slide-home-390-2-out.webp) | ![](anh/58-9kship-slide-home-390-3-weak.webp) | ![](anh/58-9kship-slide-home-390-4-strong.webp) |
| `/play` 390 | ![](anh/58-9kship-slide-play-390-1-rest.webp) | ![](anh/58-9kship-slide-play-390-2-out.webp) | ![](anh/58-9kship-slide-play-390-3-weak.webp) | ![](anh/58-9kship-slide-play-390-4-strong.webp) |
| `/` 1440 | ![](anh/58-9kship-slide-home-1440-1-rest.webp) | ![](anh/58-9kship-slide-home-1440-2-out.webp) | ![](anh/58-9kship-slide-home-1440-3-weak.webp) | ![](anh/58-9kship-slide-home-1440-4-strong.webp) |
| `/play` 1440 | ![](anh/58-9kship-slide-play-1440-1-rest.webp) | ![](anh/58-9kship-slide-play-1440-2-out.webp) | ![](anh/58-9kship-slide-play-1440-3-weak.webp) | ![](anh/58-9kship-slide-play-1440-4-strong.webp) |

Ảnh điện thoại là luồng chạm rồi kéo (kéo nhẹ 24px, kéo mạnh 104px từ chỗ ngắm). Ảnh máy tính: Tab đưa phi thuyền ra, còn kéo nhẹ và kéo mạnh là kéo ngay từ góc bằng chuột (12px và 36px).


## Sửa 21/12/2026: chạm là phóng tới một game ngẫu nhiên, bỏ nút thu gọn

Chủ dự án nói: nút "‹" sát phi thuyền không có ý nghĩa, nên xoá cho khỏi vướng; trên điện thoại chạm lần đầu mà mở danh sách tên game là không hợp lý, nên đổi thành **chạm vào phi thuyền thì sao tự bay tới một game ngẫu nhiên rồi vào game đó**.

- **Bỏ nút thu gọn** (`chip-ship-tuck`, `chip-ship-untuck`, `localStorage` `g9k:chip-ship`, khoá `chipShip.fold` / `chipShip.unfold`). Phi thuyền luôn hiện, kể cả với máy đã lưu "thu gọn" trước đây. Mục "⭐ Phóng sao" trong menu Chip (61) chỉ còn focus phi thuyền.
- **Chạm (không kéo), mọi thiết bị, phi thuyền ở góc hay đang ở ngoài:** chọn ngẫu nhiên **một** ô trong các ô đang thấy (`tilesOnScreen()`, đã lọc EMB-1). Ngôi sao bay **một đường thẳng** từ chỗ phi thuyền đang đứng tới ô đó (cùng nét sao và vệt sáng), ô sáng 0,65 giây (`DASH_GLOW_MS`), rồi `router.push` bằng `useRouter` của `locale-router` (ở `/en/play` thì vào `/en/play/<id>`). Không nhảy qua nhiều ô, không vòng quay, không hồi hộp. Lời đọc màn hình: "Chip phóng sao tới {title}" (`chipShip.game.dash`, 12 ngôn ngữ).
- **Huỷ:** chạm chỗ khác, Esc hoặc rời focus (phi thuyền hay cửa sổ) trong lúc bay/sáng thì dừng, không chuyển trang (`toIdle` xoá hẹn giờ).
- **Giảm chuyển động:** không bay, chọn rồi vào game ngay. Bỏ hẳn danh sách tên game (`chip-ship-list`, `chipShip.game.list`).
- **Giữ nguyên:** kéo ná để tự nhắm (kết quả "Chơi game này" / "Phóng lại", người chơi tự bấm), bàn phím (mũi tên, + / −, Enter phóng). Lời gợi ý cũ (`chipShip.game.hint`) nay được đọc cho trình đọc màn hình ở phím đầu tiên khi nhắm bằng bàn phím.
- **Nhãn** `chipShip.label` (12 ngôn ngữ): chạm để phóng sao tới một game bất kỳ, kéo ngược rồi thả để tự nhắm, hoặc phím mũi tên và Enter. Lô: `tools/i18n/batches/chip-ship-tap.json`.
- **Vì sao không phải cờ bạc (luật A2):** chạm chỉ chọn một game để chơi, giống nút "🎲 Chơi ngẫu nhiên"; không giải thưởng, không đặt cược, không vòng quay, không đếm lượt.

Ngân sách tải: `/` 189,8 kB / 190 kB (nhẹ hơn main 0,9 kB gzip), `/play` 171,9 kB / 180 kB (nhẹ hơn 0,8 kB).

Test: `tests/player/chip-ship.test.ts` (một chỗ `Math.random` duy nhất ở chỗ chọn ô; một `router.push`; huỷ bằng chạm chỗ khác/Esc/blur; không còn nút thu gọn, danh sách hay khoá cũ), `tests/mobile/chip-ship.test.mjs` (chạm trên điện thoại ở `/` và `/play` vào `/play/<id>` của một ô đang thấy; `/en/play` → `/en/play/<id>`; chạm chỗ khác lúc sao bay thì ở lại; giảm chuyển động vào game ngay, Enter cũng vậy; dưới 18 tuổi chạm 6 lần không lần nào vào game GamePix), `tests/mobile/chip-menu.test.mjs` ("Phóng sao" đưa phi thuyền ra, chạm vào đó cũng vào game).
