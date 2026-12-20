# 59. Chip Giao Hàng: game giao hàng 3D cho ChipFox

Lập ngày 20/12/2026. Nhánh `claude/chip-courier`. Chủ dự án yêu cầu lấy game ở repo [`khanhlegood11/CourierFieldGiaoHang`](https://github.com/khanhlegood11/CourierFieldGiaoHang) và làm thành game của ChipFox, đưa vào Game9K như một game tự làm.

- id `g9k-chip-courier`, tên **Chip Giao Hàng** (tiếng Anh **Chip Courier**, đủ 12 ngôn ngữ trong `tools/i18n/batches/chip-courier.json`), thể loại `racing`, kỹ năng REFLEX + LOGIC, điểm **càng cao càng tốt**.
- Trang chơi `/play/g9k-chip-courier`, khung game `public/g/chip-courier/index.html`, ảnh bìa `public/g/covers/chip-courier.png` (+ `.webp`, `-320.webp`).
- Mã nguồn bản Game9K: `games/chip-courier/` (React viết như cũ, build bằng Vite, Preact thay React lúc build). Build: `cd games/chip-courier && npm install && npm run build` ghi đè `public/g/chip-courier/`.
- Migration `prisma/migrations/20270121110000_own_game_chip_courier/` (một dòng `GameCuration`), **chưa áp lên Supabase**. Test: `tests/player/chip-courier.test.ts`, `tools/db-test/own_game_chip_courier.test.sql`.

## 0. Nguồn và giấy phép

**Repo của chủ dự án Game9K, dùng với sự đồng ý của chủ dự án ngày 20/12/2026.** Chủ dự án xác nhận `khanhlegood11/CourierFieldGiaoHang` là repo của chính mình (chuyển lời qua phiên điều phối cùng ngày). Vì vậy cổng giấy phép (cổng 3 của skill `game9k-own-game-quality`, luật 05) **đạt**: mã là của chủ dự án, không phải mã bên thứ ba cần giấy phép mở.

| Điểm | Hiện trạng |
|---|---|
| Chủ sở hữu mã | Chủ dự án Game9K (xác nhận 20/12/2026) |
| File LICENSE trong repo nguồn | Không có (kiểm ngày 20/12/2026, commit `a5ce1e7`); không cần, vì chủ dự án là chủ mã. Nếu sau này mở mã cho người khác dùng, nên thêm `LICENSE`. |
| Nguồn gốc | Làm trên Google AI Studio: `metadata.json` ghi "Remix Courier Field", `.env.example` là khuôn của AI Studio, `package.json` có `@google/genai` nhưng mã không dùng. Tên cũ trong `index.html` là "Poko Parcel Express". |
| Tài sản bên thứ ba | Không dùng: bỏ Google Fonts tải ngoài, bỏ `@google/genai`. Không có tệp ảnh, mô hình `.glb` hay âm thanh: hình 3D dựng bằng mã (three.js, MIT), tiếng tổng hợp bằng Web Audio. Font Baloo 2 và Plus Jakarta Sans (OFL) tự host; three.js và Preact (MIT). |

Luật vẫn giữ nguyên dù mã là của chủ dự án: không vòng quay hay quay thưởng, không gọi mạng ra ngoài, không tài sản không rõ giấy phép (test `tests/player/chip-courier.test.ts` chặn).

Ghi nguồn được giữ ở ba chỗ: chú thích đầu `index.html`, `public/g/chip-courier/licenses.txt` (kèm giấy phép đầy đủ của three.js, Preact, Baloo 2, Plus Jakarta Sans) và tài liệu này.

## 1. Vì sao làm game này (cổng 1)

**Nhu cầu (số liệu ngành và của Game9K):**

- Game bứt phá năm 2025 của Poki đều đơn giản, hợp điện thoại, trong đó có game lái xe **Drive Mad** ([Mobidictum](https://mobidictum.com/pokis-web-gaming-interview-michiel-van-amerongen/), đã dẫn trong `reports/Thị trường và mô hình Game9K.md`).
- Trên YouTube Playables, Simulation chiếm 22,3% và Action 17,1% lượt chơi ([Playables Radar](https://playablesradar.com/), ước tính bên thứ ba). Giao hàng lái xe nằm giữa hai nhóm này.
- Thể loại là tiêu chí số 1 khi chọn game mới (49%) ([GamesBeat](https://gamesbeat.com/gamerefinery-facebook-heres-why-gamers-will-pick-up-a-new-game)).
- Việt Nam: casual tăng phiên chơi mạnh nhất (+46%), phiên trung bình 30,05 phút ([PPC Land, dữ liệu Adjust](https://ppc.land/vietnams-app-market-hits-2-88b-downloads-what-the-data-really-shows/)). Một màn Chip Giao Hàng dài 2 phút, hợp phiên ngắn và chơi nhiều lượt.
- Người chơi thử của Game9K (12/2026, `docs/research/game-tester-2026-12/README.md` mục 5 và `minh-hoc-sinh-dien-thoai.md`): học sinh dùng điện thoại muốn game đua xe; kệ "Đua xe" chỉ có khoảng 20 game, "đây là lý do chính để vẫn mở Poki". Đề xuất: "Cần thêm game đua xe và hành động không bạo lực máu me qua cổng chọn game."

**Khoảng trống kho:** kho có 163 game `racing` của nhà phát hành (`src/data/playcombo-games.json`), nhưng **chưa có game lái xe nào của Game9K**, nên chưa có game lái xe nào có điểm, kỷ lục và Thách bạn (game nhà phát hành không gửi điểm).

**Điểm G** (chấm 20/12/2026):

| Mục | Trọng số | Điểm | Lý do |
|---|---|---|---|
| Nhu cầu | 0,40 | 75 | Lái xe đơn giản là hit trên Poki 2025; người chơi thử hỏi đua xe; số liệu Playables là ước tính nên không chấm cao hơn |
| Khoảng trống kho | 0,25 | 85 | 0 game lái xe có điểm; kệ Đua xe mỏng |
| Điểm, kỷ lục, Thách bạn tự nhiên | 0,20 | 85 | Mỗi màn có điểm, sao 1–3, kỷ lục theo màn |
| Làm được đẹp trong một đợt | 0,15 | 70 | Bản gốc đã đẹp; rủi ro là giấy phép và tốc độ trên máy yếu |

`G = 0,40·75 + 0,25·85 + 0,20·85 + 0,15·70 = 30 + 21,25 + 17 + 10,5 =` **78,75 ≥ 70: đèn xanh**.

## 2. Đã sửa gì so với bản gốc

| Việc | Bản gốc | Bản Game9K |
|---|---|---|
| Vòng quay | Tab "LUCKY SPIN" trong Garage, 6 ô thưởng ngẫu nhiên (tới "+500 JACKPOT"), vé quay miễn phí sau mỗi màn thắng, chấm đỏ nhắc quay | **Bỏ hẳn**: `SPIN_WHEEL_SLICES`, `executeLuckySpin`, `spinTokens`, `earnedSpinToken`, `SPIN_COST_COINS`, chữ "lucky spin" ở HUD và màn chờ. Nút tăng tốc bên trái vẽ hình bánh xe nhiều màu như vòng quay: đổi thành tia chớp. |
| Tiền | "Coins", hình đồng xu có ký hiệu "$", đồng xu vàng 3D bay lên nóc xe | **Tem giao hàng** (`stamps`): hình con tem răng cưa, lõi cam, ngôi sao kem, cả bản 2D (`StampIcon`) lẫn 3D. Không chữ "coin" ở đâu (test chặn). |
| Phần thưởng | Thưởng màn, nhiệm vụ cố định | Giữ nguyên, đều **xác định trước** theo thành tích: điểm, số kiện giao, vé phạt, thời gian còn lại. Xe và đồ trang trí giá cố định, mua bằng tem kiếm được. |
| Tên, nhân vật | "Courier Field", "Poko Parcel Express", không có người lái | **Chip Giao Hàng**. **Chip** (cáo ChipFox, mõm kem, chóp tai nâu, khăn xanh có sao vàng) ló đầu khỏi cửa nóc cabin (`createChipDriverMesh`), hình Chip chuẩn (từ `chip-kit.js`) ở màn chờ và thẻ kết quả. Đồ trang trí chuyển xuống nắp ca-pô. |
| Mạng | Google Fonts CDN; `@google/genai`, `express`, `dotenv`, `motion`, `lucide-react` trong package.json | Font tự host chỉ woff2. Không còn gói nào kể trên. Test chặn mọi URL ngoài, `fetch`, WebSocket. |
| Font | Lilita One, Skranji (không có chữ tiếng Việt), Plus Jakarta Sans | **Baloo 2** (OFL, có tiếng Việt) thay Lilita One và Skranji; giữ **Plus Jakarta Sans** (OFL). Chỉ tải phần Latin và tiếng Việt. |
| Ngôn ngữ | Tiếng Anh | Tiếng Việt có dấu là chính, tiếng Anh cho 11 ngôn ngữ còn lại (giống `shell.js`: lấy `<html lang>` của trang Game9K, cookie `language`, rồi trình duyệt). Mọi chữ qua `t(vi, en)` trong `src/i18n.ts`. |
| Xem thử tự lái 45 giây | Nút đồng hồ trên HUD và phím T | Bỏ khỏi HUD; chỉ mở bằng `?demo=1` để chụp ảnh, và không báo lượt chơi. |
| Điện thoại tầm trung | Tỉ lệ điểm ảnh tới 2, bóng PCF mềm | Màn cảm ứng: tối đa 1,5, bóng PCF thường; tự hạ độ phân giải khi trung bình khung hình chậm hơn ~45 fps trong 3 giây. |
| Chuyển tab | Chỉ nhả phím | Tự **tạm dừng** (hiện màn tạm dừng), tắt nhạc; vòng vẽ dừng theo trình duyệt. |

## 3. Báo lượt chơi (cổng 4)

`games/chip-courier/src/sdk.ts`, gọi `window.G9K` của `public/g/g9k.js` (nạp đầu `<head>`, cùng site):

| Lúc | Gửi |
|---|---|
| Màn chờ vẽ xong khung hình đầu | `G9K.ready()` |
| Bấm Bắt đầu, Chơi lại, Màn tiếp | `round_start` (lượt cũ còn mở thì đóng trước, không kèm điểm) |
| Xong màn: giao hết, hết giờ hoặc hỏng xe | `round_end` với điểm của màn (số nguyên ≥ 0), đúng một lần |
| Về màn chờ giữa lượt | `round_end` không kèm điểm (lượt bỏ dở không thành kỷ lục) |

Chiều điểm: **DESC** (cao hơn tốt hơn), khớp `GameCuration.scoreOrder` và không nằm trong `OWN_GAMES_LOWER_IS_BETTER`. Kỷ lục theo màn lưu trên máy (`g9k_chip_courier_best_v1`) chỉ để Chip chọn câu ở thẻ kết quả (luật P15: một câu, không giục, không doạ).

## 4. Kích thước (cổng 4, skill `game9k-fast-load`)

| Tệp | Trước (bản gốc build) | Sau |
|---|---|---|
| JS | 1.066 kB, **295 kB gzip** | `game.js` 876 kB, **237 kB gzip** |
| CSS | 46 kB, 8,4 kB gzip | `game.css` 47 kB, 8,8 kB gzip |
| Font | Google Fonts (3 họ, ngoài site) | 6 tệp woff2, **56 kB** (trình duyệt chỉ tải phần cần) |
| Tổng tải đầu | ~305 kB + CDN ngoài | **~302 kB**, tất cả trên site |

Game chỉ tải khi người chơi mở `/play/g9k-chip-courier` (iframe), không chạm tới bundle của các trang Next.js (`npm run perf:budget`). Test giữ `game.js` dưới 260 kB gzip.

## 5. Giao diện (cổng 2)

Ảnh trong `docs/nghiep-vu/anh/chip-giao-hang/` (390×844 và 1440×900, tỉ lệ điểm ảnh 2):

| | 390×844 | 1440×900 |
|---|---|---|
| Trang chơi Game9K (khung game) | ![](anh/chip-giao-hang/phone-0-play-page.webp) | ![](anh/chip-giao-hang/desktop-0-play-page.webp) |
| Màn chờ | ![](anh/chip-giao-hang/phone-1-title.webp) | ![](anh/chip-giao-hang/desktop-1-title.webp) |
| Đang chơi | ![](anh/chip-giao-hang/phone-2-play.webp) | ![](anh/chip-giao-hang/desktop-2-play.webp) |
| Gara (đổi tem) | ![](anh/chip-giao-hang/phone-3-garage.webp) | ![](anh/chip-giao-hang/desktop-3-garage.webp) |
| Nhiệm vụ | ![](anh/chip-giao-hang/phone-4-quests.webp) | ![](anh/chip-giao-hang/desktop-4-quests.webp) |
| Thẻ kết quả (hết giờ) | ![](anh/chip-giao-hang/phone-5-result.webp) | |

Màn chờ khi khung thấp hoặc hẹp (trang chơi trên điện thoại) chỉ giữ tiêu đề ba thẻ, để nút **Bắt đầu** luôn nằm trong màn đầu.

Đã chơi thử bằng Playwright một màn trọn vẹn tới hết giờ: SDK nhận đúng `ready`, `round_start`, một `round_end` với điểm 265; không lỗi JavaScript, không yêu cầu mạng nào ra ngoài site.

Tự so với game lái xe, giao hàng top trên Poki/CrazyGames (Drive Mad, các game giao hàng/đỗ xe 3D low-poly):

- **Ngang hoặc hơn:** thị trấn đồ chơi pastel 3D có kênh, cầu gỗ, thuyền, người đi bộ, đèn giao thông; HUD kiểu arcade viền đậm; nhiều "độ nảy" (combo x2, chữ nổi, pháo giấy, rung camera khi va, đếm ngược 3-2-1 có xuất phát tên lửa); bản đồ nhỏ GPS; điều khiển cảm ứng riêng cho điện thoại.
- **Chưa bằng:** người lái nhỏ khi nhìn từ trên cao (Chip chỉ thấy rõ tai và đầu); HUD điện thoại khá dày, dòng kiện hàng bị cắt "…" ở 390 px; chưa đo thật 60 fps trên máy Android tầm trung (máy chạy thử chỉ có WebGL phần mềm). Cần thử trên máy thật trước khi đưa lên kệ nổi bật.
- So sánh dựa trên hiểu biết chung về các game đó; phiên làm việc không tải ảnh của Poki/CrazyGames.

## 6. SQL chờ duyệt (không áp lên Supabase trong phiên này)

```sql
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill", "scoreOrder", "hasResultSdk")
VALUES ('g9k-chip-courier', 'SHELF', 'ALL', 'REFLEX', 'LOGIC', 'DESC', true)
ON CONFLICT ("gameSlug") DO NOTHING;
```

Đã chạy `npm run test:db` trên PGlite (qua). Chỉ áp khi chủ dự án duyệt SQL.
