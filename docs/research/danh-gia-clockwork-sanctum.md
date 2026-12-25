# Đánh giá: Clockwork Sanctum có dễ đưa lên kệ Game9K không?

Ngày 19/12/2026 · Repo `xuankhanh1612/3DDoiKhangClockworkSanctumKXL3`, commit `bc376b2` (15/11/2026) · Chỉ đánh giá, chưa đưa lên kệ, không sửa repo game.

**Kết luận: Đưa lên sau khi sửa.** Sửa 4 việc trước: (1) thêm LICENSE và ghi nguồn tài nguyên, (2) gỡ Firebase, đăng nhập Google, Chợ Đảo, bảng xếp hạng và trình tạo màn bằng Gemini ra khỏi bản cho Game9K, (3) sửa hiệu năng (đang 2–4 FPS, cùng máy đo cờ vua 3D của Game9K được 61 FPS), (4) sửa HUD trên điện thoại. Chọn **đường (a), nộp như game studio**. Điểm đèn xanh G ≈ 61 (dưới 70) nên không làm theo kiểu game tự làm.

> Lưu ý về tên gọi: repo có chữ "Đối kháng" nhưng game **không phải game đối kháng**. Đây là game giải đố theo lượt trên bàn cờ 3D nhìn chéo: xoay gương để tia nắng phá tượng đá, còn Sát thủ Bóng tiến một ô sau mỗi bước của mình (`README.md`). Vì vậy bài này so với game giải đố, không so với game đánh nhau.

## Bảng cổng

| Cổng | Kết quả | Lý do chính |
| --- | --- | --- |
| 1 · Đèn xanh | **Trượt nhẹ (G ≈ 61/70)** | Giải đố có nhu cầu cao, nhưng kho đã có 287 game giải đố. Chỉ có 4 màn. |
| 2 · Giao diện | **Đạt ở máy tính, trượt ở điện thoại dọc** | Hình 3D đẹp, đúng phong cách, ngang game giải đố top. Trên 390x844: HUD trên cùng bị cắt, có 12 nút nhỏ hơn 44px (nhỏ nhất 20x17), 57 đoạn chữ dưới 12px. |
| 3 · Luật cứng | **Trượt (sửa được)** | Không có file LICENSE. Nhân vật Miko dùng điều khoản riêng, không phải giấy phép mở. Có đăng nhập Google riêng và chợ mua bán màn chơi bằng Xu. Gọi Firebase và Gemini ra ngoài. Nội dung thì sạch: không máu me, không cờ bạc. |
| 4 · Kỹ thuật | **Trượt** | 2–4 FPS trong trình duyệt không GPU. Tải đầu 4,14 MB, kho build nặng 24 MB. Chưa gọi `g9k.js`. Nhúng iframe thì được, tắt tiếng khi chuyển tab cũng đã có. |

## 1. Giấy phép và nguồn gốc

| Thứ | Nguồn | Giấy phép | Đánh giá |
| --- | --- | --- | --- |
| Mã game | `public/js/*.js` (~1 MB viết tay), `src/` (React) | **Không có file LICENSE** ở gốc repo | Trượt. Chủ repo cần thêm MIT hoặc Apache-2.0. |
| Three.js | `public/lib/three.min.js` (601 KB, 2021) | MIT (dòng 1–4 của file) | Đạt |
| `mesh-avatar` 0.8.0 | npm | MIT (`node_modules/mesh-avatar/package.json`) | Đạt |
| Nhân vật Miko (`public/avatars/miko*`, 3,2 MB) | AITuber OnAir, © Yuki Shindo | Điều khoản riêng (`public/avatars/MIKO_ASSET_TERMS.md`): được dùng thương mại khi gắn trong game, cấm phân phối riêng lẻ, cấm ngụ ý là sản phẩm chính thức | **Không phải giấy phép mở.** Theo luật 05, game tự làm sẽ trượt. Đường studio vẫn chấp nhận được nếu ghi công (G9K-1), nhưng gỡ đi là gọn nhất. |
| Logo, 3 nhân vật, nút (`public/assets/welcome/*.png`, ~1,5 MB) | Không ghi nguồn. Trông như ảnh do AI tạo trong AI Studio. | Không rõ | Chủ repo cần khai nguồn (tự tạo bằng công cụ nào) trong file CREDITS. |
| `public/assets/aistudio/*` (~17 MB) | Ảnh chụp màn hình và ảnh dán trong lúc làm | Không rõ | **Không được mã nào dùng** (grep `aistudio/` không ra kết quả nào trong `src`, `public/js`). Nên xoá. |
| Âm thanh | Tổng hợp bằng WebAudio (`public/js/audio.js:228`, `createOscillator`) | Do chính mã tạo | Đạt, không có file âm thanh. |
| Font | Font hệ thống: Trebuchet MS, Nunito… (`src/style.css:23`), không tải font | — | Đạt |
| Nhái game thương hiệu? | Lối chơi đi theo lượt kèm kẻ đuổi theo, cộng xoay gương dẫn tia sáng. Đây là **thể loại**, không chép tên, nhân vật hay hình của game nào. | — | Đạt (G9K-2). Tên "Clockwork Sanctum" không trùng thương hiệu lớn nào mà mình biết. |

## 2. Nội dung (luật cứng)

- **Bạo lực:** kiểu hoạt hình nhẹ. Tia nắng làm "vỡ" tượng đá; Sát thủ cầm dao găm nhưng chỉ đứng trên ô cờ. Không có máu, không có xác. Tương đương PEGI 7, **đạt** mức PEGI 12 của kệ chung. Từ "kill" không xuất hiện trong mã game (grep `-w kill`).
- **Cờ bạc, hộp quà ngẫu nhiên:** không có. Xu (`coins`) được thưởng cố định khi tạo màn (`CREATION_REWARD_COINS`, `src/services/firebaseSyncService.ts:1009`) và dùng để mua màn của người khác ở **Chợ Đảo** (`src/components/hub/MarketplacePanel.tsx`, giá 0–50.000 Xu, dòng 189). Không có may rủi và không quy ra tiền thật, nên không phạm A2. Nhưng đây là chợ nội dung do người chơi tạo, kèm tên người bán công khai. Nó vướng G9K-6 (đăng nhập riêng, dữ liệu người chơi) và cần kiểm duyệt nội dung. **Nên gỡ khỏi bản Game9K.**
- **Crypto/NFT:** không có. **Tôn giáo:** không có. **Người ngoài hành tinh, kỳ bí:** không có. Pháp sư, "Astral Aid", tượng gargoyle là giả tưởng thần thoại rõ ràng, giống mọi game fantasy, không trình bày như chuyện có thật.
- **Mô tả:** `index.html` có `<title>` "…KXL2" còn `metadata.json` ghi "…KXL3", và mặc định là tiếng Anh. Cần tên tiếng Việt và bỏ chữ "Đối kháng" (G9K-12: mô tả phải đúng game).

## 3. Kỹ thuật

- **Stack:** Three.js r1xx (bản 2021, nạp bằng thẻ script theo thứ tự ở `src/App.tsx:36-49`), React 19, Vite 8, Tailwind 4, Firebase 13. Có `server.ts` (Express) để làm proxy Gemini cho trình tạo màn. Đây là applet tạo từ Google AI Studio (`metadata.json`: `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API`).
- **Build:** `npm install && npx vite build` chạy được trong 0,7 giây. Kết quả: `index.js` 1.218 KB (gzip 374 KB), CSS 83 KB, và `dist/` **24 MB** vì Vite chép nguyên `public/`.
- **Tải đầu (đo bằng Playwright, tính byte đã nhận):** **4,14 MB.** Lớn nhất: `index.js` 1.189 KB, một blob 865 KB (avatar), `three.min.js` 601 KB, các file `js/` khoảng 900 KB. Mục tiêu cho game 3D nên dưới 2,5 MB.
- **Gọi mạng ra ngoài:** có, ngay khi mở game:
  - `identitytoolkit.googleapis.com` (đăng nhập ẩn danh Firebase, `firebaseSyncService.ts:162`)
  - `firestore.googleapis.com` (bảng xếp hạng, đồng bộ màn)
  - Đăng nhập Google qua popup (`firebaseSyncService.ts:268`)
  - Gemini gọi thẳng từ trình duyệt, khoá API đi trong URL (`src/services/clientGeminiService.ts:10,42`)
  - API key Firebase nằm trong `firebase-applet-config.json`. Key web của Firebase vốn công khai, nhưng nó gắn game với dự án Firebase của AI Studio.
- **Chạy offline:** được. Khi Firestore lỗi, game vẫn vào màn và chơi bình thường (lượt đo không có `pageerror`).
- **Iframe:** chạy được trong iframe cùng gốc (`clockwork-iframe` đo được, không lỗi). Popup đăng nhập Google trong iframe sẽ hỏng, thêm một lý do để gỡ.
- **Cảm ứng:** game chơi bằng chạm vào ô sáng (`touch-action: none` trên canvas, `index.html`). Hai chế độ 390x844 dọc và 844x390 ngang đều vào màn được và không cuộn ngang (`scrollWidth` bằng chiều rộng màn hình).
- **FPS** (Chromium không GPU của máy đo, cùng một máy):

  | Trang | 390x844 | 844x390 | 1440x900 |
  | --- | --- | --- | --- |
  | Clockwork Sanctum, màn 1 | **3** | **4** | **2** |
  | Cờ vua 3D Game9K (`public/g/co-vua-3d.html`), đối chứng | 61 | — | — |

  Máy đo không có GPU nên số tuyệt đối thấp hơn điện thoại thật. Nhưng cùng máy đó game Three.js của Game9K đạt 61 FPS, còn game này chậm hơn khoảng 20 lần. Nguyên nhân có thể nằm ở `antialias: true`, `shadowMap.enabled` (`public/js/main.js:1415,1425`), lớp hậu kỳ `vfx-post.js` và pixel ratio 2 (`main.js:1420`). Cần đo lại trên điện thoại tầm trung thật trước khi kết luận.
- **Tạm dừng khi chuyển tab:** âm thanh có (`public/js/audio.js:1938`), vòng vẽ chưa thấy dừng.
- **SDK Game9K:** chưa có. Game đã có `parTurns` và `parSteps` cho từng màn (`public/js/levels.js:191-193`), nên báo điểm rất tự nhiên.

## 4. Chất lượng (cổng 2)

Ảnh chụp (Chromium, deviceScaleFactor 1, đã giảm còn 256 màu cho nhẹ):

| | Màn chào | Trong màn |
| --- | --- | --- |
| 390x844 dọc | ![](anh/clockwork-mobile-doc-1-vao.png) | ![](anh/clockwork-mobile-doc-2-choi.png) |
| 1440x900 | ![](anh/clockwork-desktop-1-vao.png) | ![](anh/clockwork-desktop-2-choi.png) |
| 844x390 ngang | | ![](anh/clockwork-mobile-ngang-2-choi.png) |

So với game giải đố top trên Poki/CrazyGames (kiểu bàn cờ 3D nhìn chéo, chạm ô để đi):

- **Đẹp:** đảo nổi, bánh răng, đuốc lửa, thẻ nhân vật có bảng màu ấm và thống nhất. Ở 1440x900, hình ngang hoặc hơn mặt bằng game giải đố top. **Đạt.**
- **Điện thoại dọc:** thanh trên cùng bị cắt ("Mà…", tên nhân vật bị che). 4 thẻ quái ở đáy chiếm khoảng 15% màn hình, chữ trong thẻ bị cắt ("Sát Thủ B…"). Nút ngôn ngữ, tắt tiếng, về nhà, chọn màn chỉ 20–39 x 17–19 px. **Trượt.**
- **Hiểu trong 10 giây:** chưa. Màn chào có ba lựa chọn (PLAY, 4 SKY ISLANDS, TẠO MÀN CHƠI MỚI) cùng nút Tài khoản, Chợ Đảo, Xếp hạng. Vào màn thì có dòng mục tiêu "Dẫn tia nắng xuyên qua cả 3 Quái Tượng" và các ô sáng để chạm. Nhưng muốn hiểu luật gương và Sát thủ đuổi theo thì phải thử vài lượt hoặc đọc mục Hướng dẫn. Màn chào còn lẫn tiếng Anh ("PLAY", "SHATTER GARGOYLES") dù đã chọn Tiếng Việt, vì chữ nằm trong ảnh.
- **Lượng nội dung:** chỉ 4 màn. Ngưỡng launchpad là trung bình ≥ 3 phút mỗi người, nên 4 màn có thể đủ hoặc thiếu, tuỳ độ khó.

## 5. Đèn xanh (cổng 1)

| Mục | Trọng số | Điểm | Căn cứ |
| --- | --- | --- | --- |
| Nhu cầu | 0,40 | 72 | Brain & Puzzle chiếm 23,6% lượt chơi trên YouTube Playables, cao nhất ([Playables Radar](https://playablesradar.com/), dẫn trong skill `game9k-own-game-quality`). Trừ điểm vì đây là giải đố chiến thuật 3D, khó hơn kiểu "đơn giản, hợp điện thoại" của các hit trên Poki ([Mobidictum](https://mobidictum.com/pokis-web-gaming-interview-michiel-van-amerongen/)). |
| Khoảng trống kho | 0,25 | 45 | `src/data/playcombo-games.json`: 287/2.177 game là `puzzle`, nhóm lớn nhất. Ô hẹp "gương, tia sáng" chỉ khoảng 2 game (God of Light, Laser Marathon). Kiểu "đi theo lượt kèm kẻ đuổi theo" thì chưa có. Game tự làm loại puzzle đã có 7 (`src/data/own-games.ts`). |
| Có điểm, kỷ lục, Thách bạn | 0,20 | 65 | Mỗi màn có số bước chuẩn (`parSteps`) và sao (4 màn x 3 sao), nên Thách bạn theo màn rất tự nhiên ("xong màn 2 trong 5 bước"). Nhưng không có điểm liên tục cho kỷ lục dài hạn. |
| Làm đẹp được trong một đợt | 0,15 | 55 | Hình đã đẹp. Phần khó là hiệu năng và HUD điện thoại trên ~1 MB mã viết tay, ngoài ra phải gỡ 4 hệ thống phụ (Firebase, chợ, xếp hạng, Gemini). |
| **G** | | **≈ 61** | 0,40·72 + 0,25·45 + 0,20·65 + 0,15·55 = 28,8 + 11,25 + 13 + 8,25 |

G dưới 70, nên **không đáng để Game9K tự bỏ công làm** (đường b). Đường studio (a) không cần đèn xanh, chỉ cần qua QA và launchpad, rồi số liệu thật sẽ quyết định.

**Game đối kháng đang có trong kho** (để trả lời câu hỏi gốc): lọc tên và mô tả trong `playcombo-games.json` bằng `fight|brawl|beat 'em|kombat|boxing|duel` ra 105 kết quả, phần lớn là stickman hoặc bắn súng. Game đối kháng thực thụ gồm Duelers, Samurai Brawling, Ace Brawl Battle 3D, Stick Brawl, Stick Man Battle Fighting, Stickman Fighter Training, Boxing Stars. Game tự làm chưa có game đối kháng nào; Đấu Pháo Tuyết (`g9k-dau-phao-tuyet`) là arcade. Kho trong database không được truy vấn vì việc này không đụng Supabase.

## 6. Hai đường lên kệ

Chủ repo game cũng là chủ dự án Game9K (tác giả commit: Le Xuan Khanh), nên "studio" ở đây chính là chủ dự án hoặc người được giao sửa repo game.

### (a) Nộp như game studio: **đề xuất**

Game có server riêng, dùng React và Firebase. Đường này giữ game ở repo riêng, chạy trên tên miền riêng (luật 05), và Game9K chỉ nhúng vào. 4 cam kết QA hiện tại:

| Cam kết | Hiện tại | Việc cần sửa (người làm: chủ repo game) | Giờ |
| --- | --- | --- | --- |
| Pháp lý và nội dung | Trượt: không LICENSE, ảnh không rõ nguồn, Miko có điều khoản riêng | Thêm `LICENSE` (MIT) và `CREDITS.md` ghi nguồn logo, nhân vật, nút. Xoá `public/assets/aistudio/` (17 MB, không dùng). Gỡ Miko hoặc ghi công đúng điều khoản. | 1,5 |
| An toàn | Trượt: đăng nhập Google riêng, Firebase ẩn danh, chợ nội dung người chơi, bảng xếp hạng công khai, Gemini | Thêm cờ build `VITE_G9K=1` để tắt các nút Tài khoản, Chợ Đảo, Xếp hạng, Tạo màn, và không import `firebase`/Gemini. Lưu tiến trình bằng IndexedDB (đã có `indexedDbService.ts`). | 4–6 |
| Công bằng | Đạt: không quảng cáo, không loot box | — | 0 |
| Kỹ thuật | Trượt: FPS, HUD điện thoại, tải 4,14 MB, chưa có SDK | Xem bảng dưới | 12–19 |

Việc kỹ thuật (chủ repo game):

| Việc | Giờ |
| --- | --- |
| Hiệu năng: trên điện thoại tắt hậu kỳ và bóng đổ, giới hạn pixel ratio 1,5, dừng vòng vẽ khi tab ẩn, đo lại trên điện thoại tầm trung thật (mục tiêu ≥ 50 FPS) | 4–8 |
| HUD 390x844: thanh trên không bị cắt, nút ≥ 44px, chữ ≥ 12–14px, thẻ quái gọn lại thành một hàng biểu tượng | 3–5 |
| Gắn `g9k.js`: `G9K.ready()` sau khi vẽ xong màn, `round_start` khi vào màn, `round_end` một lần với điểm nguyên (ví dụ số bước, chiều "ít hơn tốt hơn"), `G9K.loading(pct)` khi nạp script | 2 |
| Giảm tải đầu: tách code React hub ra (dynamic import), bỏ avatar 865 KB khỏi lần tải đầu, mục tiêu < 2,5 MB | 2–3 |
| Tiếng Việt mặc định, chữ "PLAY" và tagline không nằm cứng trong ảnh, sửa `<title>` (KXL2/KXL3), tên không có "Đối kháng", hướng dẫn lồng vào màn 1 | 1 |
| Deploy bản tĩnh `dist/` lên tên miền https riêng (không cần `server.ts` khi đã tắt Gemini) rồi nộp `/studio/submit` | 1 |
| **Tổng đường (a)** | **≈ 19–27 giờ** |

Phía Game9K: QA chấm 4 cam kết và chơi thử hai cỡ màn hình (1 giờ), rồi đưa vào launchpad 7 ngày hoặc 300 lượt.

### (b) Như game tự làm trong `public/g/`: **không đề xuất**

Cần làm toàn bộ việc ở (a), cộng thêm:

| Việc thêm | Giờ |
| --- | --- |
| Chép bản build vào `public/g/clockwork/` (24 MB thành khoảng 3 MB sau khi xoá ảnh thừa), chuyển React và Tailwind sang dạng tĩnh hoặc giữ bundle | 3–4 |
| Test trong `tests/player/` (gọi SDK, không gọi mạng ngoài, có giấy phép) và chạy Playwright hai cỡ | 2 |
| Ảnh bìa `public/g/covers/`, dòng `own-games.ts`, migration `GameCuration` (một migration cho cả đợt) | 2 |
| Bảo trì ~1 MB mã viết tay trong repo Game9K về lâu dài | liên tục |
| **Tổng đường (b)** | **≈ 26–35 giờ + bảo trì** |

Lý do không chọn (b): G ≈ 61 < 70. Game9K là cổng chọn lọc, không phải xưởng game. Kho game giải đố đã dày. Game lại kéo theo React, Firebase và Gemini, khác hẳn kiểu HTML và JS nhẹ của `public/g/`.

## Cách đo (để chạy lại)

1. Clone nông repo game, chép sang thư mục nháp, `npm install --ignore-scripts && npx vite build`.
2. Phục vụ `dist/` bằng máy chủ tĩnh cục bộ. Playwright Chromium (bản cài sẵn) mở ở 390x844 (có cảm ứng, isMobile), 844x390 và 1440x900. Ghi tổng byte phản hồi và các host bên ngoài, chờ 5–6 giây, chụp ảnh, bấm `#cs-welcome-play-btn`, đếm `requestAnimationFrame` trong 3 giây.
3. Đối chứng FPS bằng `public/g/co-vua-3d.html` của Game9K trên cùng trình duyệt.
4. Iframe: trang cha cùng gốc nhúng `index.html` toàn màn hình.
