# 60. Chip Taxi Xếp Xe: câu đố trượt xe, đưa taxi của Chip ra cổng

Lập ngày 20/12/2026. Nhánh `claude/chip-taxi-puzzle`. Chủ dự án gửi repo `khanhlegood11/ParkingTaxiPuzzle` và yêu cầu làm thành game của ChipFox trong Game9K.

- id `g9k-chip-taxi-puzzle`, tên **Chip Taxi Xếp Xe** (tiếng Anh **Chip Taxi Puzzle**), địa chỉ `/play/g9k-chip-taxi-puzzle` (id đã là tiếng Anh, không cần slug riêng).
- Tệp: `public/g/chip-taxi-puzzle.html` (trang, bảng màu), `chip-taxi-puzzle.js` (luật chơi trên màn hình, kéo xe, bàn 2D, lưu tiến độ, báo SDK), `chip-taxi-puzzle-core.js` (luật, bộ giải BFS, sao, điểm, 40 màn), `chip-taxi-puzzle-3d.js` (bàn 3D, chỉ tải khi chọn), `chip-taxi-puzzle-text.js` (chữ của game ở 12 ngôn ngữ, mục 7). Ảnh bìa `public/g/covers/chip-taxi-puzzle.{png,webp}` và `-320.webp`.
- Hình Chip lái taxi: `public/brand/chip-fox/chip-taxi-top.svg` (taxi nhìn từ trên) và `chip-taxi-head.svg` (đầu Chip cho bàn 3D), sinh bằng `node tools/brand/chip-fox/taxi.cjs` từ chân dung chuẩn của `make.cjs`. Game không giữ bản sao hình Chip nào.
- Màn chơi: `node tools/games/chip-taxi-levels.mjs` (xem mục 4).
- Migration `prisma/migrations/20270121100000_own_game_chip_taxi_puzzle/` (dòng `GameCuration`, kỹ năng LOGIC, điểm DESC), **chưa áp lên Supabase, chờ chủ dự án duyệt**. Test: `tests/player/chip-taxi-puzzle.test.ts`, `tools/db-test/own_game_chip_taxi_puzzle.test.sql`.

## 0. Nguồn cảm hứng và vì sao viết mới

Repo nguồn là bản remix một app demo của Google AI Studio ("Parking Bench"): hai mô hình Gemini đua giải 5 câu đố trượt xe 6x6 trên bàn 3D, có vết suy nghĩ của AI, gọi Gemini qua máy chủ, tải mô hình `.glb` (xe, khay gỗ, đồ bếp) và nhạc Lyria từ `storage.googleapis.com`.

Game9K **chỉ đọc mã để hiểu cơ chế** (lưới 6x6, xe đích ở hàng 3, cổng bên phải) và **không dùng gì của nó**:

| Không dùng | Lý do |
|---|---|
| Mã nguồn | Repo **không có file LICENSE** nên mặc định là "giữ mọi quyền". Luật cổng 3 chỉ cho chuyển mã MIT/Apache/BSD/zlib/CC0. |
| Mô hình `.glb`, texture, nhạc Lyria | Tài sản demo của Google, chưa rõ giấy phép; lại tải từ máy chủ ngoài (luật: game tự làm không gọi mạng). Luật file 05: không dùng thương hiệu công ty khác. |
| Gemini, máy chủ, vết suy nghĩ AI | Game tự làm không gọi mạng; chỉ người lớn đã đăng nhập mới được gửi chữ tới AI ngoài (luật A7). |
| Màn chơi | Repo xáo ngẫu nhiên 5 bãi mẫu, không có bộ giải, không biết số nước tối thiểu. Game9K tự sinh 40 màn và tự giải. |

Thể loại câu đố trượt xe (sliding block) là ý tưởng chung, không được bảo hộ. Không dùng tên thương hiệu nào của thể loại (tên, hình, màn của các game bán lẻ); tên game, hình xe, bãi đỗ, cổng, tiếng động đều do Game9K làm.

## 1. Vì sao làm game này (cổng 1: đèn xanh)

- **[N1]** Brain & Puzzle chiếm 23,6% lượt chơi YouTube Playables, nhóm lớn nhất (ước tính bên thứ ba, [Playables Radar](https://playablesradar.com/)).
- **[N2]** Thể loại xếp xe/đỗ xe ra bãi có những app lớn nhất trong nhóm câu đố trên điện thoại: Parking Jam 3D (Popcore) ở mức **100 triệu+ lượt cài** trên Google Play ([APKMirror](https://www.apkmirror.com/apk/popcore-games/parking-jam-3d), tracker [AppGoblin](https://appgoblin.info/apps/com.lszenlamzr.parkingjam) ước tính 141 triệu); một game trượt khối cổ điển tự công bố **160 triệu+ lượt tải tới năm 2018** trên trang App Store của mình ([App Store](https://apps.apple.com/gb/app/unblock-me/id315019111), số do nhà phát triển tự nêu, chưa kiểm độc lập).
- **[N3]** CrazyGames có hẳn một trang thể loại "Parking", với các game xếp xe ra bãi đứng đầu danh sách phổ biến ([crazygames.com/t/parking](https://crazygames.com/t/parking), [Parking Jam](https://www.crazygames.com/game/parking-jam-dqq), xếp hạng biên tập, không có số lượt chơi công khai).
- **[N4]** Game bứt phá 2025 của Poki đều đơn giản, hợp điện thoại ([Mobidictum](https://mobidictum.com/pokis-web-gaming-interview-michiel-van-amerongen/)); phiên chơi casual ở Việt Nam tăng mạnh nhất (+46%) ([PPC Land, dữ liệu Adjust](https://ppc.land/vietnams-app-market-hits-2-88b-downloads-what-the-data-really-shows/)). Một màn trượt xe dài 1–3 phút, chơi một tay.
- **[K]** Kho Game9K đã có 8 game cùng thể loại của nhà phát hành (`bus-parking-out`, `unblock-that`, `daily-traffic-jam`, `boat-parking-jam`, `car-parking`, `car-parking-2`, `my-parking-lot`, `sort-my-parking-area`, đếm trong `src/data/playcombo-games.json` ngày 20/12/2026): nhà phát hành tin thể loại này có người chơi. Chưa đọc số lượt chơi của chúng trong `PlayEvent` (phiên này không truy vấn production), nên chưa dùng con số nào của Game9K.
- **[G]** Cả 8 game đó là bản nhúng, **không báo điểm** (không có kỷ lục, không "Thách bạn"), chữ tiếng Anh, không cho biết số nước tối thiểu. Kho **chưa có game trượt xe nào có điểm, có số nước tối ưu được kiểm, có tiếng Việt và có Chip**.
- **[O]** Chủ dự án yêu cầu trực tiếp ngày 20/12/2026.

| Mục | Điểm | Lý do |
|---|---|---|
| Nhu cầu | 85 | Brain & Puzzle là nhóm lớn nhất [N1]; thể loại có app trên 100 triệu lượt cài [N2] và trang riêng trên CrazyGames [N3]; hợp điện thoại, phiên ngắn [N4]. Trừ điểm vì chưa có số lượt chơi của chính Game9K [K]. |
| Khoảng trống kho | 60 | Kho đã có 8 bản cùng thể loại [K], nhưng không bản nào có điểm, kỷ lục, tiếng Việt hay số nước tối thiểu [G]. |
| Điểm tự nhiên | 90 | Số nước so với tối thiểu là thước đo công bằng, dễ hiểu; 3 sao mỗi màn; 40 màn cho mục tiêu kế tiếp; "Thách bạn" cùng một màn là tự nhiên. |
| Làm đẹp được | 85 | Luật nhỏ, bộ giải BFS chạy dưới 0,1 giây; bàn 2D canvas nhẹ, bàn 3D dùng lại three r128 đã có; Chip lái taxi từ hình chuẩn. |
| **G** | **80** | **Đạt (≥ 70).** 0,40·85 + 0,25·60 + 0,20·90 + 0,15·85 = 34 + 15 + 18 + 12,75 = 79,75. Yêu cầu của chủ dự án [O] không cộng vào điểm. |

Cổng 5 sẽ so với 8 bản nhúng cùng thể loại: nếu Chip Taxi Xếp Xe dưới phân vị 40 sau 21 ngày và một lần sửa thì gỡ; nếu vượt hẳn thì cân nhắc cất bớt bản nhúng yếu nhất khỏi kệ.

## 2. Cách chơi

- Bãi đỗ 6x6. Mỗi xe chỉ trượt theo chiều dài của nó (xe ngang trượt ngang, xe dọc trượt dọc), không xoay, không đi xuyên xe khác hay thùng hàng.
- Taxi vàng của Chip (2 ô) ở hàng 3. Đưa taxi tới cổng bên phải là xong màn: cần chắn nâng lên, taxi bấm còi chạy ra.
- **Một nước = trượt một xe đi bao nhiêu ô cũng được.** Trượt cùng một xe hai lần liền nhau vẫn tính một nước (đúng như bộ giải đếm).
- Kéo bằng ngón tay hoặc chuột; vuốt nhanh thì xe trượt tới hết đường. Chạm xe khác thì xe nhún và kêu khẽ.
- Bàn phím (trên laptop): `Space` chọn xe, mũi tên đẩy xe, `Z` đi lùi, `R` làm lại, `H` gợi ý.
- **Đi lùi** (trả lại nước vừa đi), **Làm lại** (về thế đầu màn, vẫn là lượt đó), **Gợi ý** (bộ giải chỉ một nước trên một đường ngắn nhất từ thế hiện tại: viền vàng quanh xe, khung nét đứt ở chỗ đích, mũi tên). Gợi ý **miễn phí, không giới hạn, không đổi bằng gì cả**; màn đã dùng gợi ý thì tối đa 2 sao.

### 2.1. Sao và điểm

- **Sao** (`TaxiCore.stars`): 3 sao khi số nước bằng tối thiểu; 2 sao khi dư không quá max(3, nửa số tối thiểu); còn lại 1 sao. Có gợi ý thì tối đa 2.
- **Điểm gửi Game9K** (`TaxiCore.score`): **CAO HƠN LÀ TỐT HƠN** (`scoreOrder = DESC`).
  `điểm = làm tròn(100 × số thứ tự màn × tối thiểu / số nước đã đi × (0,75 nếu dùng gợi ý))`.
  Màn 1 giải tối ưu được 100, màn 40 giải tối ưu được 4.000. Màn càng sau và càng ít nước thì điểm càng cao.
- Mỗi màn là một lượt: `round_start` ở nước đi đầu tiên, `round_end` với điểm (số nguyên) **đúng một lần** khi taxi ra cổng. Rời màn giữa chừng (chọn màn khác): `round_end` không điểm. Đi lùi, làm lại không mở lượt mới.

### 2.2. Bốn chặng, mở dần

| Màn | Chặng | Mức | Màu |
|---|---|---|---|
| 1–10 | Phố nhỏ | Dễ | ngọc lam |
| 11–20 | Chợ đêm | Vừa | hồng san hô |
| 21–30 | Ga tàu | Khó | tím |
| 31–40 | Sân bay | Rất khó | xanh trời |

Giải xong màn k thì mở tới màn k+3: kẹt một màn vẫn chơi tiếp được. Tiến độ (số nước, sao, điểm tốt nhất từng màn) lưu trên máy trong cookie `g9k_taxi` (đường dẫn `/g/`), không gửi đi đâu. Chọn bàn 2D/3D lưu trong `g9k_taxi_view`.

## 3. Giao diện (cổng 2)

- Bảng màu riêng: nền đêm xanh tím than `#0d1a33`, mặt đường `#26324f`, khung bê tông `#53627f`, viền đậm `#1e1b4b` (cùng màu viền của Chip), vàng taxi `#fbbf24`, màu nhấn theo chặng. Xe con 10 màu tươi, xe dài 5 màu; mọi xe có viền đậm, đèn pha, đèn hậu, kính, độ dày và bóng đổ (giả 3D).
- Bàn 2D (mặc định trên điện thoại): canvas vẽ theo `devicePixelRatio` (tối đa 2), nền bãi vẽ sẵn một lần mỗi màn, vòng vẽ chỉ chạy khi có gì đang động (lò xo xe, cần chắn, gợi ý), dừng hẳn khi đứng yên và khi chuyển tab.
- Bàn 3D (mặc định trên máy có chuột và ≥ 4 nhân; nút "3D/2D" đổi được): bãi đồ chơi trên mặt bàn, xe khối bo tròn, bóng mềm, Chip ló đầu trên mui taxi. three r128 và `chip-taxi-puzzle-3d.js` chỉ tải khi chọn 3D. Không có WebGL thì ẩn nút.
- Độ nảy: xe nhấc lên khi kéo, nhún dây chun khi chạm xe khác, lò xo khi thả, cần chắn xoay lên, taxi tăng tốc chạy ra, dải chữ "Tối ưu!", pháo giấy, sao bật lần lượt, số nước nảy. Tiếng WebAudio tự tổng hợp (`fx.js`, thêm `horn` và `vroom`), có nút tắt, nhớ lựa chọn.
- Phút đầu: màn 1 chỉ 3 xe và 2 nước; dòng dẫn "Kéo xe chắn đường sang bên, rồi đưa taxi của Chip ra cổng →". Chip ngồi ngay trên taxi nên không thêm bong bóng gợi ý (bong bóng đè dải tiến độ khi game nằm trong khung trang chơi). Không popup chữ dài.
- 390x844: thanh trên (màn, chặng, số nước / tối thiểu, sao còn giữ được), bãi rộng hết bề ngang (ô khoảng 50 px), thanh nút dưới (Đi lùi, Làm lại, Gợi ý, 3D) cao 56 px. 1440x900: bãi lớn (ô khoảng 100 px), cột bên phải có tiến độ sao, kỷ lục trên máy, lưới 40 màn và phím tắt.
- Màn kết thúc: tiêu đề, 3 sao, điểm, "x nước · tối thiểu y", một câu nhắc cách lấy thêm sao, nút "Màn tiếp →", link "Chơi lại màn này", Chip ở thẻ kết quả (bộ khung tài liệu 43). Không phần thưởng, không đếm ngược, không tự chuyển màn.

### 3.1. So với game top cùng thể loại

Ảnh: [390 2D](anh/60-chip-taxi-390-2d.webp) · [390 3D](anh/60-chip-taxi-390-3d.webp) · [390 kết thúc](anh/60-chip-taxi-390-ket-thuc.webp) · [1440 2D](anh/60-chip-taxi-1440-2d.webp) · [1440 3D](anh/60-chip-taxi-1440-3d.webp) · [390 gợi ý](anh/60-chip-taxi-390-goi-y.webp).

So theo trang của [Parking Jam trên CrazyGames](https://www.crazygames.com/game/parking-jam-dqq) và trang thể loại [Parking](https://crazygames.com/t/parking) (xem trang và mô tả, chưa chơi lâu):

| | Game top (Parking Jam, Car Out…) | Chip Taxi Xếp Xe |
|---|---|---|
| Hình | 3D hoạt hình sáng, xe bo tròn nhìn chéo từ trên | 2D giả 3D có viền đậm kiểu sticker (cùng nét với Chip) và bàn 3D bo tròn tương tự; ngang tầm về độ sạch, kém hơn về chi tiết cảnh quanh bãi (họ có cây, vỉa hè) |
| Nhân vật | Thường không có | Chip lái taxi trên bãi, ở bìa và màn kết thúc |
| Độ khó | Tăng dần, không cho biết tối ưu | 40 màn, mỗi màn có số nước tối thiểu được bộ giải xác nhận, sao theo tối thiểu |
| Gợi ý | Thường phải xem quảng cáo | Miễn phí, không giới hạn, chỉ đúng một nước trên đường ngắn nhất |
| Quảng cáo, tiền ảo | Có quảng cáo giữa màn, đồng xu, mở khoá xe | Không có gì |

Còn kém: chưa có cảnh quanh bãi (cây, vỉa hè, người đi bộ) như bản top; chưa có màn hằng ngày. Ghi vào việc cổng 5.

## 4. Màn chơi: sinh và kiểm

`tools/games/chip-taxi-levels.mjs` (Game9K tự viết):

1. Đặt ngẫu nhiên (có hạt giống) taxi và 3–13 xe, đôi khi 1–2 thùng hàng. Không đặt xe ngang khác trên hàng của taxi (chặn cổng mãi mãi).
2. Duyệt **hết** các thế nối với bãi đó (tối đa 150.000 thế), rồi BFS ngược từ mọi thế taxi đã tới cổng: biết khoảng cách tới cổng của từng thế. Lấy thế xa cổng nhất làm màn.
3. Pha 2 "leo đồi": đổi nhẹ một bãi khó (bỏ, thêm, dời một xe), giữ nếu khó hơn hoặc bằng, để tìm màn 40+ nước.
4. Chuẩn hoá tên xe theo thứ tự đọc để bỏ màn trùng hình; chọn 40 màn có số nước tối thiểu tăng dần, số xe tăng dần (màn 1 khoảng 3 xe, màn 40 khoảng 11–13 xe).
5. Giải lại từng màn bằng `TaxiCore.solve` (bộ giải trong trình duyệt) và chỉ ghi khi hai bên khớp.

Test `tests/player/chip-taxi-puzzle.test.ts` giải lại cả 40 màn, kiểm số nước tối thiểu đúng bằng `n`, phát lại lời giải theo luật và kiểm không có màn trùng hình.

Bản đang dùng: 4 hạt giống (1–4) chạy song song, mỗi hạt giống 8 phút, gộp bằng `--merge`. Số nước tối thiểu của 40 màn: 2–36 tăng đúng 1 mỗi màn (màn 1 → 35), rồi 38, 40, 42, 45, 48 (màn 36 → 40). Số xe từ 3 (màn 1) tới 12 (màn 40); vài màn có thùng hàng.

## 5. Kỹ thuật (cổng 4)

- Tải đầu bàn 2D: **138 kB không nén, 41 kB gzip** (trang 12,8 kB, `chip-taxi-puzzle.js` 44 kB, lõi kèm 40 màn 10,7 kB, `g9k.js`, `shell.js`/`.css`, `fx.js`, hình taxi 5,8 kB, và `chip-kit.js` 35 kB tải sau khung hình đầu). Mục tiêu < 1 MB: đạt.
- Bàn 3D tải thêm: three r128 603 kB (150 kB gzip, đã có sẵn trong `public/g/vendor/`, trình duyệt giữ cache chung với Cờ vua 3D), `chip-taxi-puzzle-3d.js` 18 kB (5,7 kB gzip), đầu Chip 2,6 kB.
- Không gọi mạng ra ngoài: mọi tệp nằm trong `public/g/` và `public/brand/chip-fox/`. Test chặn `http(s)://`, `fetch(`, `XMLHttpRequest`, `WebSocket` trong các tệp game.
- Bộ giải BFS dùng khoá số (3 bit mỗi xe): màn khó nhất giải trong khoảng 0,1 giây trên máy chạy thử, nên gợi ý không cần Web Worker.
- Tạm dừng khi chuyển tab: vòng vẽ dùng `requestAnimationFrame` và không xin khung mới khi `document.hidden`; `fx.js` tạm dừng âm thanh.
- Nút chạm ≥ 44 px (thanh dưới 56 px, ô chọn màn 58 px), chữ ≥ 14 px (trừ sao nhỏ dưới số màn 12 px), `touch-action: none` trên bãi để kéo mượt.

## 6. Việc sau (không làm trong đợt này)

- Màn hằng ngày (cùng một màn cho mọi người, "Thách bạn" theo màn).
- Cảnh quanh bãi (cây, vỉa hè) theo chặng.
- Đọc lượt chơi 8 bản nhúng cùng thể loại trong `PlayEvent` để có số liệu [K] thật cho lần chấm cổng 5.

## 7. Đa ngôn ngữ

Chủ dự án yêu cầu ngày 20/12/2026: "cập nhật đa ngôn ngữ cho game". Trước đó game chỉ có tiếng Việt/Anh qua `T(vi, en)` của `shell.js`; nay đủ **12 ngôn ngữ Game9K**: vi, en, zh, es, hi, ar, fr, pt, ru, ja, ko, it (`src/constants/locales.ts`). Luật chơi, màn chơi, điểm và SDK không đổi.

- **Chọn ngôn ngữ**: `shell.js` có thêm `window.G9K_LANG` (mã 2 chữ trong 12 mã), theo đúng thứ tự của `language()`: `<html lang>` của trang Game9K bao ngoài (cùng origin), rồi cookie `language`, rồi ngôn ngữ trình duyệt; `<html lang>` rỗng thì xét bước sau; mã lạ (vd. `de`) dùng tiếng Anh. `T()` và `num()` **giữ nguyên** (tiếng Việt khi `vi`, còn lại tiếng Anh) vì các game tự làm khác đang dùng.
- **Bảng chữ** `public/g/chip-taxi-puzzle-text.js` (`TaxiText.make(lang)` → `t(khoá, tham số)`, `fmt(số)`): 54 khoá × 12 ngôn ngữ gồm tên game, tên 4 chặng và độ khó, câu dẫn, gợi ý, nút (Đi lùi, Làm lại, Gợi ý, 2D/3D), bảng tiến độ, kỷ lục, màn kết thúc, câu nói của Chip, mọi `aria-label`, bảng phím tắt và thông báo lỗi mới khi bàn 3D không tải được ("Chưa mở được bàn 3D, bạn vẫn chơi tiếp trên bàn 2D."). Câu ngắn, viết như người bản ngữ chơi game (vd. ja "手数 / 最短", ko "되돌리기 / 처음부터", ru "Отмена / Заново").
- **Nguồn bản dịch**: repo gốc [khanhlegood11/ParkingTaxiPuzzle](https://github.com/khanhlegood11/ParkingTaxiPuzzle), commit `0f6b9a0` "feat(i18n): add multilingual localization and language switcher" (`src/i18n.js`, 15 ngôn ngữ). Repo là của chủ dự án, chủ dự án đồng ý cho dùng ngày 20/12/2026. Chỉ đọc file, không chép mã. Bản gốc gần như toàn chữ của chế độ đua AI (Gemini, vòng đua, vết suy nghĩ); Game9K không có tính năng đó nên bỏ hết. Những chuỗi trùng thì theo cách gọi của bản gốc: đi lùi (ru "Отмена", hi "पूर्ववत", ja "戻す", ko "되돌리기", zh "撤销"), đóng, nước đi (ko "수", ar "حركة", ja "手", zh "步", fr "coups", it "mosse"). Bỏ de, th, id và zh-TW vì ngoài 12 mã Game9K. Chuỗi Game9K có mà bản gốc không có (chặng, sao, gợi ý, câu của Chip…) thì tự dịch. Tiếng Việt giữ chữ đã duyệt của Game9K ("Đi lùi", không theo "Hoàn tác" của bản gốc).
- **Số** theo `Intl.NumberFormat` của từng ngôn ngữ (4.000 / 4,000 / 4 000…); **số nhiều** theo `Intl.PluralRules` (ru: 21 ход, 22 хода, 25 ходов; en: 1 move, 2 moves). Tiếng Pháp tự thêm dấu cách không ngắt trước `! ? : ;`.
- **Tên linh vật** luôn là "Chip" (luật P12): test kiểm bằng `tools/i18n/chip-name.mjs`, và chỗ nào bản tiếng Việt có "Chip" thì 11 bản kia cũng có.
- **Câu của Chip ở màn kết thúc**: `chip-kit.js` nhận thêm tuỳ chọn `say(r)` (chỉ bổ sung; game khác không truyền nên không đổi). Chip Taxi truyền `say` để Chip nói đúng ngôn ngữ của game: kỷ lục mới, điểm đầu tiên, thắng, và câu rủ nghỉ khi Chip buồn ngủ.
- **Tiếng Ả Rập**: `<html dir="rtl">` cho phần chữ (thanh trên, thanh nút, cột bên, bảng chọn màn, đuôi bong bóng của Chip lật theo). **Bàn chơi không lật**: `#board, #view3d { direction: ltr }`, cổng ra vẫn ở bên phải hàng 3, câu dẫn giữ mũi tên → chỉ đúng phía cổng. CSS dùng cạnh logic (`text-align: start/end`, `margin-inline`) nên tiếng Việt/Anh trông y như cũ.
- **Font**: không tải font ngoài. Với zh/ja/ko/hi/ar, `html:lang(...)` chọn chuỗi font hệ thống (PingFang/Microsoft YaHei/Noto Sans CJK, Hiragino/Yu Gothic/Meiryo, Apple SD Gothic Neo/Malgun Gothic, Kohinoor Devanagari/Nirmala UI/Mangal, Geeza Pro/Segoe UI/Tahoma/Noto Sans Arabic) để không ra ô vuông.
- **Chữ dài**: nút dưới có `text-overflow: ellipsis` và `fitButtons()` thu cỡ chữ từng bước (tối thiểu 11 px) khi chữ rộng hơn nút; câu dẫn dùng `text-wrap: balance`. Test điện thoại kiểm cả 12 ngôn ngữ ở 390×844 và 1440×900: không nút nào tràn chữ, trang không cuộn ngang.
- **Tải đầu** bàn 2D sau khi thêm bảng chữ: 145,5 kB không nén / 48,6 kB gzip (bảng chữ 41,7 kB / 14,7 kB gzip), vẫn dưới mức 150 kB / 50 kB của test nhưng **sát trần**: nếu thêm chữ nữa thì tách bảng theo ngôn ngữ và chỉ tải ngôn ngữ đang dùng (cùng origin).
- **Test**: `tests/player/chip-taxi-i18n.test.ts` (đủ khoá ở 12 ngôn ngữ, không rỗng, cùng `{tham số}` và thẻ HTML như bản Việt, không sót chữ chỉ tiếng Việt có, không bản nào chép nguyên tiếng Việt, "Chip" đúng tên, Intl số và số nhiều, `G9K_LANG` theo đúng thứ tự mà `T()` không đổi, CSS RTL và font hệ thống); `tests/mobile/chip-taxi-i18n.test.mjs` (12 ngôn ngữ × 2 cỡ màn hình, chơi hết màn 1 bằng bàn phím ở en/ar/ja: đúng một `round_start` và một `round_end` 100 điểm, màn kết thúc và câu của Chip đúng ngôn ngữ). Chụp lại ảnh: `TAXI_SHOTS=<thư mục> node --test tests/mobile/chip-taxi-i18n.test.mjs` khi `next start -p 3005` đang chạy.

| 390×844, tiếng Anh | 390×844, tiếng Nhật | 390×844, tiếng Ả Rập | 390×844, tiếng Hindi |
|---|---|---|---|
| ![en](anh/60-chip-taxi-i18n-390-en.webp) | ![ja](anh/60-chip-taxi-i18n-390-ja.webp) | ![ar](anh/60-chip-taxi-i18n-390-ar.webp) | ![hi](anh/60-chip-taxi-i18n-390-hi.webp) |

1440×900, tiếng Anh và tiếng Trung:

![1440 en](anh/60-chip-taxi-i18n-1440-en.webp)
![1440 zh](anh/60-chip-taxi-i18n-1440-zh.webp)
