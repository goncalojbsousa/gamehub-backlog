# 18. Game Xe ủi tuyết 3D (luồng S6)

Lập ngày 16/12/2026. Luồng S6 của [kế hoạch song song v5](../ke-hoach/song-song-v5.md). Nhánh `claude/g9k-s6-xe-ui-tuyet`.

## 1. Mục tiêu

Đưa game 3D "Cozy Plow · 雪かき惑星" từ repo của chính chủ dự án (`xuankhanh1612/3D-Cozy-Snow-Plow-Game`, commit `cc7ec14`, ngày 17/12/2026) vào kho game nhà làm của Game9K, thành **game một người chơi** tên **"Xe ủi tuyết"**, giữ nguyên đồ hoạ 3D gốc (hành tinh tuyết hình cầu 135.000 cụm tuyết, 4 phi công thú, 6 đời máy ủi, trùm yêu quái, nhạc và tiếng động tạo bằng WebAudio).

Chủ dự án yêu cầu: "mang hầu như toàn bộ source code 3D vào cho đẹp và chân thực". Vì vậy mã 3D (cảnh, shader, mô hình nhân vật, máy ủi, trùm, hạt tuyết, camera, âm thanh) được giữ gần như nguyên văn; chỉ gỡ phần nhiều người chơi và thêm phần vỏ của Game9K.

## 2. Những gì lấy và không lấy

| Phần của repo gốc | Xử lý |
|---|---|
| `index.html`: CSS (~2.860 dòng) | Tách ra `public/g/snow-plow.css`, bỏ CSS của phòng chơi, mã QR, hộp nhiều người chơi |
| `index.html`: phần tử giao diện | Giữ trong `public/g/snow-plow.html`, chữ chuyển sang tiếng Việt; bỏ thanh mã phòng, thẻ QR, hộp "Play With Friends", nút "Room" |
| `index.html`: JS (~10.000 dòng) | Tách ra `public/g/snow-plow.js`. Giữ DOMAIN 1–10 (âm thanh, cảnh, tuyết, nhân vật, trùm, hạt, vật lý, chiến đấu, nâng cấp, giao diện). DOMAIN 11 (WebSocket, phòng, QR, đồng bộ) bị gỡ; chỉ giữ đoạn xếp lại giao diện cho điện thoại (ngăn kéo điều khiển) vốn nằm lẫn trong DOMAIN 11 |
| three.js r128 từ cdnjs | Tự lưu: `public/g/vendor/three-r128.min.js` lấy từ gói npm `three@0.128.0` (`build/three.min.js`), kèm giấy phép MIT `public/g/vendor/three-r128.LICENSE.txt`. Không thêm vào `package.json` (app dùng three 0.186 cho hành tinh nhóm) |
| `server.ts` (express + ws), `src/qr.ts`, `src/utils/roomInvite.ts`, Gemini, `.env.example` | **Không mang** |

Kiểm tra: không còn `WebSocket`, `fetch(`, `XMLHttpRequest`, `cdnjs`, `http://`/`https://` tới máy chủ lạ trong ba file game (test `tests/player/s6-snow-plow.test.ts`).

## 3. Luồng màn

```
Trang /play/g9k-snow-plow (iframe /g/snow-plow.html)
  └─ Màn bắt đầu: chọn phi công (4 thẻ, ←/→ hoặc chạm), xem phi công xoay 3D, cách chơi ngắn
       └─ [Bắt đầu dọn tuyết] (Enter / Space) ─► G9K.roundStart()
            └─ Đang chơi 3 phút: lái xe ủi, ném bóng tuyết, chiêu riêng, nâng cấp, màn tiếp
                 ├─ hết 3:00 ─────────────────┐
                 └─ [Kết thúc lượt] (Q) ──────┤
                                              ▼
                 Màn kết thúc: điểm, tuyết đã dọn, tốc độ/phút, trùm hạ, màn đạt ─► G9K.roundEnd(điểm)
                      ├─ [Chơi lại] (R / Enter) ─► lượt mới, cùng phi công
                      └─ [Đổi phi công] ─► màn bắt đầu
```

- Mỗi lượt bắt đầu lại từ màn 1, tuyết đầy, 120 sao, máy ủi đời 1: các lượt so được với nhau.
- Đồng hồ chỉ chạy khi thẻ trình duyệt đang hiện (`document.hidden` thì dừng), không tính lúc mở ngăn kéo menu trên điện thoại.
- Trong lượt: không có nút "Đổi phi công" (bỏ phím C giữa lượt) để không bỏ dở lượt ngoài ý muốn; đổi phi công ở màn kết thúc.
- Ba phi công còn lại do máy lái (bạn đồng hành AI như bản gốc) nên bảng điểm trong game vẫn có 4 hàng; không có người thật nào khác.

## 4. Điều khiển

| | Máy tính | Điện thoại / máy tính bảng |
|---|---|---|
| Lái | W A S D hoặc phím mũi tên | Cần điều khiển ảo góc dưới trái |
| Ném bóng tuyết | Space hoặc bấm chuột lên cảnh | Nút "Ném" hoặc chạm lên cảnh |
| Chiêu riêng | E | Nút chiêu |
| Nâng cấp lưỡi ủi / tốc độ | 1 / 2 | Chạm thẻ nâng cấp |
| Màn tiếp (khi đủ 90% tuyết và hạ trùm) | N | Nút "Màn tiếp" |
| Kết thúc lượt | Q | Nút "Kết thúc" trong menu ☰ |
| Tắt/bật nhạc | M | Nút trong menu |
| Ẩn giao diện | H | Nút trong menu |

Xoay ngang và dọc đều chơi được: bố cục gốc đã có hai kiểu (≤ 768 px dồn bảng điểm, nút điều khiển vào ngăn kéo); thêm `100dvh`, chừa `env(safe-area-inset-*)`, `touch-action: none` trên cảnh để vuốt không cuộn trang.

## 5. Điểm

Lượt chơi dài cố định **3 phút**. Gọi `T` là số khối tuyết người chơi tự dọn trong lượt (đơn vị của game gốc: cả hành tinh = 15.000 khối; gồm tuyết cày bằng lưỡi ủi, hố bóng tuyết và chiêu riêng, cộng dồn qua các màn; tuyết phi công máy dọn không tính). Gọi `t` là số giây đã chơi (≤ 180).

```
tốc độ  = T / max(t, 180) × 60      (khối mỗi phút)
điểm    = round(tốc độ × 3)  =  round(T × 180 / max(t, 180))
```

Vì `t` không vượt 180, điểm bằng đúng `T` khi chơi đủ lượt; kết thúc sớm vẫn chia cho đủ 3 phút nên **không có lợi khi bỏ ngang** (ai dừng ở giây 30 với 500 khối được 500 điểm, không được 3.000). Lý do chọn: điểm là "tốc độ dọn tuyết trung bình quy về 3 phút" đúng yêu cầu "lượng tuyết / thời gian", mà vẫn dễ hiểu trên thẻ sau lượt ("Bạn dọn 2.340 khối tuyết"). Hạ trùm không cộng điểm trực tiếp nhưng bóng tuyết ném trùm cũng đào tuyết, và qua màn mới thì có tuyết mới để dọn.

Báo cho Game9K: `G9K.roundStart()` khi bấm bắt đầu, `G9K.score(T)` mỗi giây, `G9K.roundEnd(điểm)` khi lượt kết thúc. `scoreOrder = DESC`.

## 6. Hiệu năng

| Mục | Cách làm |
|---|---|
| Phân hạng máy lúc mở | `low` nếu WebGL phần mềm, `saveData`, `deviceMemory ≤ 2` hoặc `hardwareConcurrency ≤ 2`; `phone` nếu ngón tay là cách trỏ chính và cạnh ngắn màn hình dưới 600 px; `mid` nếu là máy cảm ứng khác (máy tính bảng, laptop cảm ứng) hoặc `deviceMemory ≤ 4` / `hardwareConcurrency ≤ 4`; còn lại `high` |
| Theo hạng | high: 135.000 cụm tuyết × 80 tam giác, 4.500 bông tuyết rơi, pixel ratio ≤ 2, khử răng cưa · mid: 90.000 × 80 / 2.500 / ≤ 1,5 / không khử răng cưa · phone: 45.000 × 36 / 1.500 / ≤ 1,25 / không, không vân tuyết · low: 55.000 × 36 (điện thoại 45.000) / 1.200 / 1 / không. Cụm tuyết to lên theo √(135.000 / số cụm) để mặt tuyết vẫn kín; riêng cụm ở mép vệt ủi co về cỡ hạng mid để vệt không bị lấp hẹp lại |
| Tự hạ khi FPS thấp | Đo FPS mỗi 2 giây từ lúc đếm ngược; dưới 50 FPS (hai bậc đầu) hoặc dưới 40 FPS (các bậc sau) thì hạ một bậc: gỡ vân tuyết → đổi cụm tuyết sang hình ít mặt (80 xuống 36 tam giác; hạng đã dùng 36 thì xuống 20) → giảm pixel ratio (bước 0,25, thấp nhất 0,6) → giảm số bông tuyết vẽ còn một nửa (thấp nhất 600) → tắt viền hoạt hình và quầng khí quyển. Bậc đã hạ được nhớ 14 ngày (`localStorage`, khoá `g9k.snowPlow.qualityStep`), sau đó đo lại từ đầu. Trên 57 FPS liên tục 10 giây thì trả lại pixel ratio từng bậc, trừ điện thoại |
| Nhịp khung | Máy cảm ứng vẽ tối đa khoảng 60 khung/giây, kể cả màn 90 và 120 Hz |
| Kính mờ | Máy cảm ứng (`pointer: coarse`) bỏ hết `backdrop-filter`, thay bằng nền đặc hơi trong |
| Đẩy dữ liệu | Độ cao tuyết chỉ đẩy dải cụm vừa đổi (`updateRange`); bảng xếp hạng chỉ dựng lại khi thứ hạng hoặc người chơi đổi, điểm đổi thì thay chữ tại chỗ |
| Bóng | Game không dùng shadow map (đổ bóng bằng shader toon), nên bậc "bóng" là tắt viền outline (đỡ nửa số lần vẽ nhân vật) |
| Âm thanh | Toàn bộ nhạc và tiếng động tạo bằng WebAudio, không có tệp; `AudioContext` chỉ tạo sau lần chạm/phím đầu tiên |
| Ảnh | Game không tải ảnh nào. Ảnh bìa chỉ dùng ở thẻ game của Game9K |
| `preserveDrawingBuffer` | Tắt (gốc bật) cho đỡ tốn bộ nhớ trên điện thoại |
| Preload | `<link rel=preload as=script>` cho `vendor/three-r128.min.js` và `snow-plow.js` để tải song song với CSS |
| Trang chơi | Iframe chỉ tải khi người chơi mở trang chơi (như mọi game) |

- Thử hạng khác: thêm `?quality=low|phone|mid|high` vào địa chỉ game (dùng khi chụp ảnh bìa và kiểm tra). Khi ép hạng, game không đọc và không ghi bậc đã nhớ.
- Đồng hồ lượt cộng thời gian thật giữa hai khung hình (tối đa 3 giây một lần, để máy rất chậm không "ăn gian" được thời gian), dừng khi thẻ ẩn hoặc khi mở menu ☰ trên điện thoại.

### Đo trước và sau trên điện thoại (25/12/2026)

Góp ý ngày 21/12: game quá chậm trên điện thoại Samsung. Đo bằng `tools/perf/snow-plow-measure.cjs`: khung 390×844, CPU chậm 4 lần, `deviceMemory` 6, lái thẳng 14 giây.

| Số đo | Trước (hạng mid) | Sau (hạng phone) |
|---|---|---|
| Tam giác mỗi khung lúc mở | 7,27 triệu | 1,69 triệu (giảm 77%) |
| Tam giác mỗi khung khi đang chơi, đã tự hạ bậc | 7,29 triệu | 0,98–0,99 triệu (giảm 86%) |
| Lượt vẽ mỗi khung lúc mở | 236 | 236 |
| Lượt vẽ mỗi khung khi đang chơi | 403–406 | 312–408 |
| Dữ liệu đẩy lên card mỗi khung | 381 KB | 87–146 KB |
| Phần tử dùng kính mờ đang có trong trang | 32 | 0 |
| FPS (đồ hoạ phần mềm, chỉ để so) | 0,6–1,0 | 3,5–4,7 |

- **FPS trên là của Chromium vẽ bằng CPU (SwiftShader), không phải của điện thoại.** Chưa đo trên máy thật. Máy đo quá chậm nên cả hai bản đều hạ gần hết các bậc trong lúc đo.
- Lượt vẽ gần như không đổi: phần này là nhân vật, trùm và viền, không phải tuyết.
- Điểm: công thức không đổi. Mô phỏng ủi 40 giây ở 60 khung/giây, 45.000 cụm so với 90.000 cụm cho điểm lệch từ -2,5% đến +4%, do mỗi khung làm tròn số khối (đã có sẵn giữa các hạng máy).
- Màn 120 Hz trước đây được lợi: ở xe cấp 1, vẽ 120 khung/giây cho điểm cao hơn khoảng 70% so với 60 khung/giây, vì mỗi khung có tuyết được tính ít nhất 1 khối. Giới hạn 60 khung/giây bỏ phần lợi này trên máy cảm ứng. Máy tính màn 120 Hz vẫn còn.
- Ảnh 390×844: `anh/18-dien-thoai-chon-truoc-390.webp`, `…-chon-sau-390.webp`, `…-choi-truoc-390.webp`, `…-choi-sau-390.webp` (chụp trước khi tự hạ bậc).
- Để sau, nếu máy thật vẫn chậm: chia cụm tuyết theo vùng và ẩn vùng ở mặt khuất của hành tinh.

### Kích thước tải (đo 16/12/2026)

| Tệp | Gốc | gzip -9 |
|---|---|---|
| `snow-plow.html` | 18,7 KB | 4,9 KB |
| `snow-plow.css` | 58,9 KB (gốc 68,4 KB, đã bỏ CSS phòng chơi/QR) | 10,1 KB |
| `snow-plow.js` | 388,8 KB | 87,8 KB |
| `vendor/three-r128.min.js` | 603,4 KB | 148,7 KB |
| `g9k.js` (dùng chung) | 6,7 KB | 2,5 KB |
| **Tổng lần tải đầu** | **1,08 MB** | **≈ 254 KB** |
| `covers/snow-plow.png` (chỉ thẻ game, 600×450, 128 màu) | 50,3 KB | – |

Không có ảnh, âm thanh hay phông chữ tải thêm. Lần tải đầu của trang `/play/[id]` không đổi (game nằm trong iframe): `perf:budget` vẫn 214,5 / 235 kB.

## 7. Dữ liệu

- `src/data/own-games.ts`: thêm 1 mục `g9k-xe-ui-tuyet`, url `/g/snow-plow.html`, ảnh `/g/covers/snow-plow.png`, nhóm `arcade`; thêm `OWN_GAME_SKILLS['g9k-xe-ui-tuyet'] = ['REFLEX', 'LOGIC']` (phản xạ lái và né trùm; tính đường cày và cách tiêu sao nâng cấp).
- Migration `prisma/migrations/20261224090000_own_game_snow_plow/migration.sql`: 1 hàng `GameCuration` (`SHELF`, tuổi `ALL`, `REFLEX` + `LOGIC`, `DESC`, `hasResultSdk = true`), `ON CONFLICT DO NOTHING` để không đè chỉnh sửa của admin. Không có bảng mới nên không có RLS mới.
- Test `tools/db-test/s6_snow_plow.test.sql`.
- Không model Prisma mới, không khoá dịch mới (tên và mô tả game nằm trong `own-games.ts` như 4 game trước).

Tuổi `ALL`: đánh trùm bằng bóng tuyết kiểu hoạt hình, không máu, không vũ khí thật, không chữ thô.

## 8. Quyền và riêng tư

- Chơi một mình: game không gọi mạng, không đọc gì của người chơi. Bản gốc lưu "callsign" vào `localStorage` và mã tab vào `sessionStorage`: đã gỡ cùng DOMAIN 11.
- Chơi cùng bạn (S11, mục 13): chỉ lưu một biệt danh (`localStorage` khoá `g9k-snowplow-name`), chỉ gửi trạng thái game và biệt danh lên kênh Realtime của phòng; đọc `/api/friends` (cùng nguồn) để biết người chơi có nhóm bạn không. Không có trò chuyện.
- Lưu trên máy bậc chất lượng hình đã hạ (`localStorage` khoá `g9k.snowPlow.qualityStep`: hạng máy, số bậc, thời điểm), không gửi đi đâu.
- Không có tên người chơi khi chơi một mình: hàng của người chơi trên bảng điểm ghi "Bạn".
- Không quảng cáo, không mua bán; "sao" chỉ dùng để nâng cấp máy ủi trong lượt và mất khi lượt kết thúc.

## 9. Ca lỗi

| Ca | Xử lý |
|---|---|
| Máy không có WebGL | Hiện thông báo "Máy này chưa chạy được đồ hoạ 3D" thay cho màn đen; không gọi `roundStart` |
| Mất ngữ cảnh WebGL (điện thoại hết bộ nhớ) | Lắng nghe `webglcontextlost`: kết thúc lượt đang chơi (gửi điểm đã có), hiện thông báo tải lại |
| Mở trực tiếp `/g/snow-plow.html` (không trong Game9K) | Chơi bình thường; `g9k.js` không gửi gì khi không nằm trong khung |
| Chuyển thẻ / khoá máy giữa lượt | Vòng lặp vẽ dừng theo trình duyệt, đồng hồ lượt dừng |
| WebGL phần mềm (máy ảo, Playwright) | Hạng `low`, nhịp khung theo `fenceSync` như bản gốc |

## 10. Sửa file ngoài phần của S6

- `tests/player/s6-snow-plow.test.ts`: test mới (ai cũng được thêm).
- `tools/db-test/s6_snow_plow.test.sql`: test mới.
- `tools/db-test/own_games.test.sql` **không sửa**: test đó chỉ đếm 4 game của migration C2 theo tên, không vỡ khi có game thứ 5.

## 11. Kết quả kiểm tra (16/12/2026)

| Lệnh | Kết quả |
|---|---|
| `npx prisma generate`, `npx tsc --noEmit`, `npm run lint` | Đạt, không cảnh báo |
| `npm run test:db` | 54 migration; `s6_snow_plow.test.sql`, `own_games.test.sql` đạt |
| `npm run test:player` | 192/192 đạt (5 test mới trong `s6-snow-plow.test.ts`) |
| `npm run build` | Đạt |
| `npm run perf:budget` | Đạt mọi trang (`/play/[id]` 214,5 / 235 kB) |
| `npm run test:mobile` | 60/60 đạt |
| Playwright, Chromium headless + SwiftShader, 390×844 (dọc), 844×390 (ngang), 1366×768 | Màn bắt đầu → chơi (lái W, ném) → menu ☰ → Kết thúc lượt → màn kết thúc có điểm. Không lỗi console (chỉ cảnh báo hiệu năng của driver SwiftShader), không request nào ra ngoài máy chủ |
| Trong iframe, đồng hồ tăng tốc | `g9k:round_start` → hết 3:00 → `g9k:round_end` kèm điểm → "Chơi lại" gửi `round_start` mới |
| `tools/screens/shot.cjs /play/g9k-snow-plow@phone @desktop` | `h1` "Xe ủi tuyết", không lỗi |

Sửa thêm một lỗi của bản gốc: CSS ẩn nút ☰ và ngăn kéo menu đặt sau media query nên trên điện thoại menu không bao giờ mở được; nay mở được, và cảnh điện thoại xoay ngang (cao ≤ 500 px) dùng bố cục điện thoại.

Ảnh bìa chụp bằng Playwright (`?quality=high`, 600×450, ẩn hai khung chữ của màn bắt đầu) rồi giảm còn 128 màu bằng PIL.

## 12. Việc cần PM nối

1. **Địa chỉ tiếng Anh (tuỳ chọn).** Các game nhà làm có id tiếng Việt đều có địa chỉ tiếng Anh (`g9k-lat-the` → `/play/g9k-memory-match`). Nếu muốn, thêm cặp `['g9k-xe-ui-tuyet', 'g9k-snow-plow']` vào **cả** `OWN_GAME_SLUGS` trong `next.config.mjs` (file chung, không thuộc S6) **và** `PUBLIC_SLUGS` trong `src/data/own-games.ts` cùng lúc (test `addresses.test.ts` so hai nơi). S6 chưa thêm để không sửa `next.config.mjs`; hiện địa chỉ là `/play/g9k-snow-plow` và chạy bình thường.
2. **Chơi offline (tuỳ chọn).** `public/sw.js` đang lưu sẵn 4 game nhà làm (~300 KB). Thêm Xe ủi tuyết thì cộng ≈ 1,1 MB chưa nén (`snow-plow.html/.css/.js`, `vendor/three-r128.min.js`, ảnh bìa) và phải đổi tên bản `OFFLINE`. Đề xuất: chưa thêm, vì tải trước 1 MB cho mọi người dùng là nặng trên điện thoại.
3. **Áp migration** `20261224090000_own_game_snow_plow` lên Supabase ở đợt cuối (1 lệnh INSERT, `ON CONFLICT DO NOTHING`), ghi `_prisma_migrations` kèm SHA-256.
4. **Ngôn ngữ.** Game chỉ có tiếng Việt (bản gốc tiếng Anh). 4 game nhà làm trước có thêm tiếng Anh qua `shell.js`; muốn tiếng Anh cho Xe ủi tuyết thì làm ở luồng sau (khoảng 120 chuỗi trong `snow-plow.html/.js`).

Không cần khoá dịch hay model Prisma mới; không sửa file của luồng khác.

## 13. Game Noel nổi bật và chơi cùng bạn (luồng S11, 17/12/2026)

Nhánh `claude/g9k-s11-xe-ui-tuyet-noel`. Chủ dự án: "giao phiên con làm chế độ chơi chung cho Xe ủi tuyết, và đưa game này vào game Highline nhất cho mùa Noel".

### 13.1 Game Noel nổi bật

| Chỗ | Hiện gì |
|---|---|
| `src/lib/events/seasonal.ts` | `CHRISTMAS_2026.picks[0] = 'g9k-xe-ui-tuyet'`; `featured = { id, cover (16:9, 640/1200), coop }`; `seasonFeature(today)` trả game nổi bật chỉ khi banner mùa đang hiện (từ 7 ngày báo trước tới hết ngày cuối, theo ngày VN). Tết 2027 không có `featured` nên hết Noel mọi thứ về như cũ |
| Trang chủ, ô lớn của lưới đầu (`FeaturedMosaic`) | "🎄 Game Noel nổi bật · Xe ủi tuyết", nút "Chơi ngay" và "Chơi cùng bạn" (`/play/g9k-snow-plow?room=new`). Game của ngày lùi về ô nhỏ đầu tiên. Dựng theo `today` của server (trang ISR 10 phút) nên có sẵn trong HTML, cùng khung với ô cũ: không xê dịch bố cục |
| Hàng Giáng Sinh (`SeasonRail`, vẫn nhận `initialDay`) và hàng game của `EventShowcase` | Bỏ game nổi bật để không lặp |
| `/events` | Thẻ nổi bật rộng ở đầu, trên `EventShowcase`; dựng từ `initialDay` của server rồi theo đồng hồ máy |
| `/events/christmas-2026` | Thẻ nổi bật dưới phần đầu trang; trang thêm `revalidate = 600` để ngày của server đúng |

Component: `src/components/season/season-feature.tsx` (`SeasonFeatureTile`, `SeasonFeatureCard`). Ảnh bìa rộng chụp từ chính game: `public/g/covers/snow-plow-wide-{640,1200}.webp` (11 / 26 kB). Khoá dịch 12 ngôn ngữ: `event.xmas.featured`, `snowplow.{name,pitch,tags,playTogether,coopHint}` (`tools/i18n/batches/s11-snow-plow-noel.json`). Lịch thử thách ngày trong DB không đổi, nên không có migration.

### 13.2 Chơi cùng bạn: cách chạy

Vercel không giữ WebSocket, nên không có máy chủ phòng: các máy nói chuyện qua **Supabase Realtime** (broadcast + presence) của dự án Game9K.

| Phần | File |
|---|---|
| Cấu hình (URL + khoá publishable, được phép ở trình duyệt; không bao giờ service key) | `public/g/realtime-config.js` → `window.G9K_REALTIME` |
| Client giao thức Phoenix viết tay (~150 dòng thay cho `@supabase/realtime-js`), phòng, presence, chủ phòng, phòng đầy | `public/g/snow-plow-net.js` |
| Mã QR | `public/g/vendor/qrcode-generator.min.js` (+ `.LICENSE.txt`, MIT, thu gọn từ gói npm `qrcode-generator` 2.0.4 đã có trong `package.json`) |
| Nối vào game (DOMAIN 11 mới), bảng "Chơi cùng bạn", pill phòng trong lúc chơi | `public/g/snow-plow.{js,html,css}` |

Ba file đầu **chỉ tải khi người chơi bấm "Chơi cùng bạn"** hoặc mở link có `?room=`; chơi một mình tải đúng như trước.

- **Vào phòng.** Mã 8 ký tự ngẫu nhiên bằng `crypto.getRandomValues` trên bảng 32 ký tự không có 0/O/1/I (≈ 1,1 nghìn tỉ mã). Link `/play/g9k-snow-plow?room=MÃ`, mã QR của link, nút "Sao chép link", "Gửi cho bạn" (khi trình duyệt có Web Share), ô "Vào phòng bằng mã". Game trong iframe cùng nguồn đọc `?room=` của trang `/play/...` bên ngoài và giữ `?room=MÃ` trên thanh địa chỉ (tải lại trang là vào lại phòng); không sửa `src/app/play/**`.
- **Chơi cùng nhóm.** Nếu `/api/friends` trả nhóm, hiện nút "Chơi cùng nhóm": gửi/chép link phòng kèm tên nhóm ("Nhóm X: vào phòng Xe ủi tuyết, mã …") qua Zalo/Messenger của máy; biệt danh mặc định là biệt danh trong nhóm. Không bảng DB mới.
- **Kênh:** `realtime:snowplow-<MÃ>`, kênh công khai (`private: false`), `broadcast.self = false`.
- **Presence** mỗi người: `{ id, n: biệt danh, p: phi công, t: lúc vào }`. Mọi máy xếp theo `t` (rồi `id`) nên cùng kết luận:
  - 4 người đầu giữ chỗ; người thứ 5 thấy "Phòng đã đủ 4 người", rời kênh ngay, chơi một mình;
  - **chủ phòng** = người đầu danh sách (vào sớm nhất còn ở lại); chủ rời thì người kế tiếp thành chủ, không cần bầu;
  - mỗi người lái phi công mình chọn nếu người vào trước chưa lấy, không thì chỗ trống đầu tiên; phi công đã xếp được ghi lại vào presence để không ai bị đổi xe giữa lượt.
- **Tin (broadcast), giữ tên của `server.ts`, gộp lại cho hạn mức Realtime (mục 13.4):**

| Tin | Ai gửi | Nhịp | Nội dung |
|---|---|---|---|
| `room:join` | người mới (không phải chủ) | 1 lần | xin trạng thái hành tinh |
| `room:init` | chủ phòng, gửi riêng (`to`) | khi có `room:join` | màn, vòng, cảnh, máu trùm, tối đa 1.800 chỗ tuyết đã dọn (900 chỗ một gói) |
| `player:update` | mỗi người | **4 lần/giây** khi đang chơi; ở màn chờ mỗi 2 giây và chỉ khi có gì đổi | vị trí/hướng (3 chữ số), tốc độ, cấp máy, bóng tuyết, điểm; **gộp luôn** `snow:carve` (trường `c`, ≤ 40 chỗ `[x, y, z, r]`), `player:action` (trường `x`: `SMASH`/`SPECIAL`) và `boss:damage` (trường `h`: `[trùm, sát thương, phản đòn]`) của nhịp đó |
| `world:sync` | **chỉ chủ phòng** (máy khác bỏ qua nếu không phải chủ) | **1 lần/giây**, chỉ phần đổi (gửi đủ khi có người vào/ra) | trùm (máu, trạng thái, vị trí) + phi công máy |
| `stage:change` | người qua màn / đổi cảnh | khi xảy ra | màn, vòng, cảnh, có làm lại tuyết không |
| `player:select_pilot` | (cập nhật presence) | khi vào phòng, khi dừng chọn phi công 0,7 giây, khi đổi biệt danh | |

  Phía nhận **nội suy**: xe của bạn đi từ chỗ đang thấy tới chỗ mới trong đúng một nhịp (250 ms; phi công máy theo chủ phòng: 1 giây), trùm được kéo dần về chỗ chủ phòng thấy. Nhịp gửi chạy theo đồng hồ (`setInterval`), không theo khung hình: máy yếu vẫn đủ nhịp, máy 120 Hz không gửi nhiều hơn.
  Tin nhận được đều kiểm tra: người gửi phải nằm trong 4 người của phòng, số phải hữu hạn và trong khoảng, mảng bị cắt độ dài.
- **Điểm vẫn của từng người.** Mỗi máy chơi lượt 3 phút của mình, điểm là tuyết **chính mình** dọn (tuyết bạn dọn đến qua mạng không tính), báo `G9K.roundStart/score/roundEnd` như cũ: kỷ lục, Thách bạn, thử thách ngày đều chạy như chơi một mình. Bắt đầu lượt trong phòng có bạn thì vào đúng hành tinh cả phòng đang dọn (không làm lại từ màn 1).
- **Mất mạng.** Kênh đóng → ngay lập tức xe của bạn thành phi công máy, mình chơi tiếp, đồng hồ và điểm không đổi; thử nối lại 3 lần (1, 2, 4 giây), được thì vào lại phòng với chỗ cũ (giữ `t`), không được thì báo "bạn chơi tiếp một mình".
- **Hết hạn mức.** Realtime từ chối hoặc ngắt vì hạn mức (lý do có `too_many_*`, `rate limit`, `ChannelRateLimitReached`, `ConnectionRateLimitReached`, `tenant_events`… trong `phx_reply`, `phx_error`/`phx_close`, tin `system` hay lý do đóng WebSocket) → báo "Phòng chơi chung đang đông, bạn chơi tiếp một mình nhé", chơi một mình, **không nối lại**; 2 phút sau mới cho mở phòng lại.
- **Công tắc.** `coopEnabled` trong `public/g/realtime-config.js` (file này nạp cùng game, vài dòng, không gọi mạng; Next cũng import nó). `false` → ẩn "Chơi cùng bạn" trong game (màn bắt đầu, màn kết thúc) và ở ô "Game Noel nổi bật" (trang chủ, `/events`, trang sự kiện); link `?room=` mở game chơi một mình. Sửa rồi deploy lại.
- **Biệt danh:** chữ cái mọi ngôn ngữ, số, khoảng trắng, `. _ -`; tối đa 16 ký tự; không có ô trò chuyện nào.

### 13.3 Kiểm tra

- `tests/coop/snow-plow-coop.test.mjs` (`node --test --test-concurrency=1 tests/coop/*.test.mjs`, 4 test): tự mở máy chủ tĩnh cho `public/`, transport giả `?net=local` (BroadcastChannel). Hai trang game 3D cùng phòng: thấy nhau (tên, phi công khác nhau, chủ phòng là người vào trước), xe của người kia đi đúng chỗ (lệch < 0,15 đơn vị trên mặt cầu bán kính 1), tuyết ủi xuất hiện bên kia; giả mất mạng → về chơi một mình, lượt vẫn chạy, rồi nối lại; thêm 2 người (chỉ mô-đun mạng) → 4/4 với 4 phi công khác nhau, người thứ 5 bị từ chối; chủ phòng đóng trang → người vào sớm nhất còn lại thành chủ; một máy bị từ chối vì hạn mức → rời phòng, không nối lại. Trong game: hết hạn mức → toast "Phòng chơi chung đang đông…", lượt vẫn chạy, bấm lại không mở phòng; `coopEnabled: false` → không có nút, `?room=` không vào phòng.
- **Đo lưu lượng (17/12/2026)**: 4 trang game cùng phòng, cả 4 đang chơi, lái và ném bóng tuyết, đo 8 giây (bỏ bước vẽ bằng `draw=0`, chỉ có tác dụng với `net=local`; 4 cảnh WebGL phần mềm dùng chung một tiến trình GPU nên nếu vẽ thì máy chạy thử không đủ nhịp):

| Máy | Tin gửi/giây | Chi tiết | Presence (cả buổi) |
|---|---|---|---|
| An (chủ phòng) | 4,67 | `player:update` 3,69 + `world:sync` 0,98 | 1 |
| Bình | 3,69 | `player:update` | 2 |
| Chi | 3,81 | `player:update` | 2 |
| Dũng | 3,81 | `player:update` | 2 |
| **Cả phòng** | **15,98** (mục tiêu ≤ 18) | × 4 (1 gửi + 3 người nhận) ≈ **64 tin tính phí/giây** (mục tiêu ≤ 70) | người vào sau: 1 lần vào phòng + 1 lần nhận phi công được xếp |

  Lần đo thứ hai: 14,61 tin/giây (≈ 58 tin tính phí/giây); `world:sync` chỉ 0,25/giây vì trùm và phi công máy ít đổi trong lúc đo. (Trước khi gộp: ~65 tin gửi/giây, ~260 tin tính phí/giây.) Test báo lỗi nếu cả phòng vượt 18 tin/giây.
- `tests/player/s6-snow-plow.test.ts`: phần mạng chỉ tải khi cần, chỉ nói với dự án Supabase trong `realtime-config.js`, khoá là `sb_publishable_`, giữ đủ tên tin của bản gốc, chỉ có hai ô nhập (biệt danh ≤ 16, mã phòng).

### 13.4 Chưa thử được với Supabase thật (máy chạy thử không ra được `*.supabase.co`)

PM kiểm sau khi deploy, hai máy (hoặc hai trình duyệt) mở `/play/g9k-snow-plow?room=new`:

1. Kết nối `wss://dqvyocmurgutmcksexts.supabase.co/realtime/v1/websocket?apikey=sb_publishable_…&vsn=1.0.0` được nhận (khoá publishable mới; client không gửi `access_token`). Nếu `phx_join` trả lỗi: trong Supabase → Realtime → Settings, tắt "Private channels only" (kênh phòng là kênh công khai).
2. Presence: máy B vào bằng link thấy máy A trong "Trong phòng · 2/4"; A là "Chủ phòng".
3. Lái trên A, B thấy xe A chạy mượt; tuyết A ủi hiện bên B; trùm và phi công máy khớp hai bên.
4. Mở thêm 3 thẻ: thẻ thứ 5 báo "Phòng đã đủ 4 người".
5. Đóng thẻ của A: B thành chủ phòng (toast "Bạn là chủ phòng mới"), trùm vẫn chạy.
6. Tắt mạng máy B vài giây: B chơi tiếp một mình; bật lại thì vào lại phòng.
7. Hết hạn mức: nếu Realtime trả lỗi hạn mức, máy đó phải hiện "Phòng chơi chung đang đông, bạn chơi tiếp một mình nhé" và không nối lại liên tục (xem log Realtime của dự án để biết chuỗi lỗi thật; mẫu nhận diện ở `BUSY` trong `snow-plow-net.js`).

**Hạn mức và chi phí** (theo docs/guides/realtime/limits; mỗi broadcast tính 1 tin gửi + 1 tin cho mỗi người nhận):

| | Free (dự án đang dùng) | Pro |
|---|---|---|
| Tin/giây cả dự án | 100 | 2.500 |
| Presence | 20 tin/giây | cao hơn |
| Kết nối đồng thời | 200 | 500 |
| Tin/tháng | 2 triệu | 5 triệu, vượt thì 2,5 USD mỗi triệu tin |
| Phòng 4 người chơi cùng lúc (64 tin tính phí/giây một phòng) | **khoảng 1 phòng** (2 phòng = 128 > 100) | khoảng 39 phòng (giới hạn tin/giây), 125 phòng theo số kết nối |

Một ván 10 phút, 4 người cùng chơi: 64 × 600 ≈ **38.400 tin tính phí** (cộng vài chục tin vào phòng, presence, `room:init`: làm tròn ~40.000). Gói Free (2 triệu/tháng) ≈ 50 ván như vậy mỗi tháng; gói Pro 5 triệu ≈ 125 ván, mỗi ván thêm ≈ 0,1 USD. Phòng 2 người: mỗi tin tới 1 người nên ≈ 2 × 4 × 2 + 2 ≈ 18 tin tính phí/giây, ~11.000 tin mỗi 10 phút. Khi gần hết hạn mức: đặt `coopEnabled: false` rồi deploy.

Không có CSP trong `next.config.mjs`, nên không cần thêm `connect-src` cho `wss://*.supabase.co`; nếu sau này thêm CSP phải có dòng đó.

### 13.5 Sửa giao diện theo hai game tester (17/12/2026)

| Lỗi | Nguyên nhân | Sửa |
|---|---|---|
| Laptop 1440×900: chữ trên HUD đè lên đồng hồ | Trang `/play` cho game khung ~900×630; khối trái (tên game + cảnh hành tinh, rộng ~335 px), khối giữa (đồng hồ, tối thiểu 320 px) và khối phải không đủ chỗ trên một hàng | `fitHud()` (mỗi 0,5 giây và khi đổi cỡ): nếu khối giữa chạm theo chiều ngang vào khối trái/phải thì thêm `body.hud-stacked`, hai khối đó xuống dưới khối giữa (`--hud-center-bottom`). Chỉ so chiều ngang nên không bật tắt qua lại; màn rộng vẫn như cũ |
| Điện thoại 390×844: thanh nâng cấp bị cắt ở mép phải | Thanh dưới một hàng `nowrap` rộng ~358 px trong khung 338 px, `overflow-x: auto` nên phần cuối (nút chiêu) bị cắt | ≤ 480 px: thanh xuống hai hàng (sao + 2 nâng cấp, rồi Ném + chiêu), cần điều khiển và pill phòng lên trên thanh. Dòng trạng thái trên cùng: chữ ngắn "Tuyết x% / 90%" và cắt bằng "…" nếu vẫn dài, "Trùm" không bị đẩy ra ngoài |
| Đối thủ là máy nhưng không ghi | Bảng điểm chỉ có biểu tượng; tên chỉ nằm trong `title` | Mỗi hàng bảng điểm ghi "Bạn", biệt danh của bạn chơi cùng, hoặc nhãn "máy"; trên đầu mỗi xe máy lái có nhãn "🐻 máy". Trong phòng: "Bảng điểm phòng · 2 người + 2 máy" |

Ảnh trước/sau (khung game trong `/play/g9k-snow-plow`, đang chơi): `docs/nghiep-vu/anh/s11-hud-1440x900-truoc.webp` → `s11-hud-1440x900.webp`, `s11-hud-390x844-truoc.webp` → `s11-hud-390x844.webp`.

Test: `tests/mobile/mobile.test.mjs` thêm "Xe ủi tuyết: HUD không tràn, không chồng" (Chromium + SwiftShader) cho iPhone SE, iPhone 13, Galaxy A55 và laptop 1440×900: mở game thật trong `/play`, vào lượt, kiểm tra 4 khối HUD nằm trong khung, không khối nào bị cắt (`scrollWidth`), từng nút của thanh dưới và từng ô của dòng trạng thái nằm trong khối của nó, và ba khối phía trên không chồng nhau. Test đỏ trên code cũ (cả 4 màn), xanh sau khi sửa.

### 13.6 Thử công tắc `coopEnabled: false` (17/12/2026)

Build với `coopEnabled: false`: trang chủ, `/events` và `/events/christmas-2026` vẫn có ô "Game Noel nổi bật" và nút "Chơi ngay", không còn nút "Chơi cùng bạn" nào dẫn tới `?room=new` (chữ "Chơi cùng bạn" còn lại trên trang chủ là tên kệ game `/games?shelf=friends`, không liên quan). Ảnh: `docs/nghiep-vu/anh/s11-noel-coop-off-390x844.webp`. Trong game: test coop "công tắc tắt thì không có nút". Bật lại `true` rồi build lại.

### 13.7 Đường kết nối thẳng WebRTC (P2P), đường chính từ 17/12/2026

Chủ dự án duyệt. Đánh giá trước đó: `docs/research/xe-ui-tuyet-2d-va-multiplayer.md` mục 3–4. Cách làm học từ TankMates (`syntblockchain/tankmates`, `public/net.js`, chỉ đọc; repo chưa có LICENSE nên **viết lại từ đầu**, không chép mã, không dùng khoá Metered của họ).

**Cách chạy** (`public/g/snow-plow-net.js`, transport thứ ba `'p2p'` cạnh `'supabase'` và `'local'`):

- **Bắt tay** qua máy chủ PeerJS công cộng (`0.peerjs.com`, miễn phí, chỉ để hai máy tìm nhau). Dữ liệu game đi thẳng giữa các máy qua WebRTC DataChannel. `public/g/vendor/peerjs.min.js` (PeerJS 1.5.5, MIT, kèm `peerjs.LICENSE.txt`) chỉ tải khi bấm "Chơi cùng bạn" hoặc mở link `?room=`; không tải từ CDN.
- **Hình sao.** Người giữ peer id `g9k-snowplow-v1-<MÃ>` là **trạm**; người khác nối DataChannel tới trạm. Trạm giữ danh sách presence và phát lại (`ps`), chuyển tiếp tin của người này cho người kia. Các tin game (`player:update`, `world:sync`, `stage:change`, `room:join`/`room:init`) và luật phòng (4 người đầu theo thứ tự vào, chủ phòng = người vào sớm nhất còn ở lại, người thứ 5 bị từ chối) giữ nguyên như 13.2: lớp `Room` không đổi, chỉ thay đường đi.
- **Vào phòng.** Người mở phòng mới (mã vừa tạo, chưa ai biết) làm trạm ngay. Người vào bằng link dò **cùng lúc** 3 id `MÃ`, `MÃ_2`, `MÃ_3`: id nào mở kênh trước là trạm. Không id nào có người thì làm trạm ở id trống đầu tiên (máy chủ PeerJS báo "không có ai" sau khoảng 5 giây, nên vào phòng chưa có ai mất ~5 giây). Hai người cùng giành id: người chậm hơn nhận `unavailable-id`, chờ 0,7–1,4 giây rồi vào phòng của người kia.
- **Chuyển trạm.** Trạm rời (đóng trang: `pagehide` huỷ Peer nên kênh đóng ngay): người vào sớm nhất còn lại giành id ngay (sau 0,2 giây, không dò), những người khác chờ 1,2–3 giây rồi dò và nối tới trạm mới. Trạm cũ treo mà id còn bị giữ: dùng id dự phòng `_2`, `_3` (cách của TankMates). Trong lúc chuyển (vài giây) mỗi máy chơi tiếp một mình, lượt không mất.
- **Đường dự phòng.** Không tới được máy chủ PeerJS trong 8 giây, hoặc có trạm mà ICE không nối được trong 8 giây → máy đó dùng đường Supabase như trước (13.2). Supabase báo bận (mẫu `BUSY`) → chơi một mình (13.4). Máy chủ PeerJS không tới được thì cả phiên đó đi thẳng Supabase, không chờ lại.
- **Cầu.** Trạm mở thêm một kết nối Supabase cho phòng (1 lần báo có mặt). Nếu có người phải đi đường Supabase, trạm chuyển tin qua lại hai bên và đưa cả danh sách người P2P vào presence của mình (trường `g`), nên mọi người vẫn ở **một phòng**. Bên kia cầu không có ai thì cầu không gửi gì.
- **Cấu hình** (`public/g/realtime-config.js`): `p2p: true` (false = chỉ Supabase như trước), `iceServers` chỉ STUN (`stun:stun.cloudflare.com:3478`, `stun:stun.l.google.com:19302`), `turnCredentialsUrl: ''` (một API của Game9K trả mật khẩu TURN tạm thời nếu sau này cần; không đặt khoá TURN cố định trong file tĩnh), `peerServer: null` (máy chủ PeerJS công cộng; test dùng máy chủ cục bộ), `bridge: true`.
- **Đo đường đã vào.** Mỗi lần vào phòng (và khi đường đổi), game gửi `{type:'g9k:coop', via, players}` cho trang `/play`; trang ghi sự kiện `coop_join` (`via`: `p2p-host`, `p2p`, `supabase`, `local`). Sửa `src/lib/player/playSession.ts` (`parseSdkMessage`, chỉ nhận 4 giá trị) và `src/components/play/use-play-session.ts` (ghi sự kiện). Ngoài ranh giới ban đầu của S11, sửa tối thiểu để đo theo yêu cầu.

**Chi phí** (đo bằng `tests/coop/snow-plow-p2p.test.mjs`, 4 máy cùng chơi qua P2P thật trên Chromium, 8 giây):

| | Qua P2P | Qua Supabase |
|---|---|---|
| Tin game cả phòng | 15,94/giây (An giữ trạm 4,82, ba người kia 3,6–3,8) | **0** |
| Khung P2P (trạm chuyển tiếp cho 3 người) | trạm 36,7/giây, mỗi khách 3,6–3,8/giây | |
| Presence | | 1 lần mỗi phòng (trạm báo có mặt ở cầu) |

Một ván 10 phút 4 người qua P2P: **khoảng 2–5 tin Supabase** (cầu báo có mặt, vài lần presence khi có người qua cầu), so với khoảng 38.400 tin khi đi đường Supabase (13.4). Gói Free (100 tin/giây, 2 triệu tin/tháng, 200 kết nối) khi đó đủ cho **khoảng 200 phòng cùng lúc** (mỗi trạm giữ một kết nối cầu); giới hạn thật là số máy phải đi đường dự phòng (4G có CGNAT, mạng công ty, VPN): mỗi máy như vậy tốn lại khoảng 16 tin tính phí/giây khi chơi. Máy chủ PeerJS công cộng và STUN: 0 đ. Bản thử thêm TURN (Cloudflare, 1.000 GB/tháng miễn phí) chỉ khi số liệu `coop_join` cho thấy nhiều máy rơi xuống Supabase.

**Riêng tư.** Khi nối thẳng P2P, các máy trong phòng thấy địa chỉ IP của nhau (WebRTC cần thế để nối). Chấp nhận được vì phòng chỉ vào được bằng link mời hay mã 8 ký tự do người chơi tự gửi cho người quen; **không có sảnh ghép người lạ**, mặc định vẫn chơi một mình, tối đa 4 người. Máy chủ PeerJS công cộng thấy peer id (tiền tố + mã phòng) và IP lúc bắt tay, không thấy nội dung game. Không có chat; tin chỉ là trạng thái game và biệt danh đã lọc.

**Test** (`node --test --test-concurrency=1 tests/coop/*.test.mjs`, máy chủ PeerJS cục bộ bằng gói `peer` (devDependency, MIT), ICE không STUN, đường dự phòng `local` đóng vai Supabase):

- 2 trang nối P2P thật: trạm và khách, thấy nhau, xe đi đúng chỗ, tuyết đồng bộ, 0 tin qua đường dự phòng;
- 4 trang cùng chơi: đo tin như bảng trên, người thứ 5 (chỉ mô-đun mạng) bị từ chối, trạm đóng trang → ba người còn lại tự chuyển, người vào sớm nhất giữ trạm mới, lượt vẫn chạy;
- P2P hỏng: một máy không tới được máy chủ PeerJS → đi đường dự phòng, vẫn thấy và chơi cùng trạm qua cầu.

**Chưa thử với mạng thật**: máy chủ PeerJS công cộng, STUN Cloudflare/Google, hai máy khác mạng (Wi-Fi nhà ↔ 4G). PM thử sau deploy: hai điện thoại khác mạng mở cùng link; xem sự kiện `coop_join` để biết tỉ lệ `p2p` so với `supabase`.

### 13.8 Chờ PM

- PM đồng ý bỏ nhãn "sắp có" (17/12/2026): `src/lib/planet/unlocks.ts` giữ id `soon:multiplayer` (để không đổi id đã lưu) và mức `COOP_XP = 30.000`, nhưng nay **mở theo XP nhóm** như mọi mục; không tính vào tiến độ "mở khoá toàn hành tinh" (là một game, không phải công cụ). Khi mở, nút trong xưởng hành tinh (`src/features/pocket-world/ui/world-panel.tsx`) dẫn tới `COOP_PATH = /play/g9k-snow-plow?room=new`; biểu tượng 🚜 thay 🚧 (`labels.ts`); chữ `workshop.soon.multiplayer`/`workshop.soon.note` đổi ở 12 ngôn ngữ (`tools/i18n/batches/s11-snow-plow-coop-unlock.json`). Hai file trong `pocket-world/ui` là ngoài ranh giới ban đầu của S11, sửa tối thiểu theo yêu cầu của PM.
- `src/data/own-games.ts`: sau khi S10 gộp, PM nhờ S11 thêm câu "Chơi một mình hoặc chơi cùng tối đa 4 bạn" vào `description` của `g9k-xe-ui-tuyet` (mô tả game nhà làm chỉ nằm trong file này, không có trong i18n).

## 14. Cập nhật 19/12/2026: Chip thay Kon-Chan, gỡ yếu tố tôn giáo

Chủ dự án yêu cầu: "thay Kon-Chan bằng Chip". Nhân vật cũ là cáo thần kitsune có chuông Thần đạo, áo khoác kiểu áo miko (người hầu đền), "quả cầu linh hồn" và lửa ma. Cảnh có cổng torii, bảng đền và đèn đá Yukimi có "lửa linh hồn". Tất cả trái luật Game9K: không tôn giáo, không chuyện kỳ bí, ma quỷ (`docs/quy-tac/`).

**Nhân vật lái xe số 0: Chip** (`buildChipRacerMesh`, `updateChipAnimatronics` trong `snow-plow.js`). Dựng lại hoàn toàn bằng khối three.js theo bản vẽ chuẩn của Chip (nhánh `claude/linh-vat-cao-chip`, `tools/brand/chip-fox/make.cjs`). Mã chỉ đọc thông số, không chép tệp nào từ nhánh đó.
- Màu lấy đúng bảng màu của Chip: lông cam `#F97316`, mặt và bụng kem `#FFF7ED`, đầu tai và bàn chân nâu `#7C2D12`, khăn xanh `#2563EB`, sao vàng `#FBBF24`, má hồng `#FB7185`, viền và mắt màu đêm `#1E1B4B`.
- Hình khối gồm đầu tròn, mặt nạ kem từ má tới cằm, hai túm lông má và tai tam giác cao (trong kem, chóp nâu). Mắt to có ánh sao vàng 4 cánh và chấm trắng. Trên mắt có hai chấm lông mày kem; mũi nhỏ, miệng hình "w", má hồng.
- Thân tròn kiểu chibi, bụng kem, tay và chân cam, bàn chân nâu. Khăn quàng xanh có ghim ngôi sao 4 cánh vàng và hai đuôi khăn bay theo gió. Một đuôi cáo lớn đầu trắng.
- Hoạt hình giữ đủ: chớp mắt (thỉnh thoảng chớp hai lần), mắt liếc, đầu lắc lư, lông mày nhích theo trạng thái, tai giật, đuôi uốn sóng hai khớp. Tay vẫn vung khi lao/ném, chân bước, sao choáng khi bị hất, vòng hào quang khi dùng chiêu và vòng tăng tốc. Chuông và tua đỏ thay bằng hai đuôi khăn bay. Ba lô nồi hơi của Kon-Chan bỏ, vì Chip không có trong bản vẽ.
- Chữ hiển thị: thẻ chọn phi công "Chip", vai trò "Xoáy lửa sưởi · 🔥", lời giải thích "Chiêu của Chip: vòng xoáy lửa sưởi 360° làm tan cả vùng tuyết rộng và đánh trùm ở gần!". Bỏ chữ "lửa cáo" (hồ hoả là chuyện kỳ bí). Chiêu, sát thương và hồi chiêu không đổi.

**Vật trang trí trên hành tinh** (cùng 18 chỗ đặt như cũ):
- 5 đèn đá Yukimi đổi thành 5 **cột đèn đường phủ tuyết**: cột sắt sọc đỏ trắng, hộp đèn ấm, mái nhỏ có tuyết. Bóng đèn vàng nhấp nháy nhẹ thay cho "lửa linh hồn" xoay.
- 3 cổng torii (có bảng đền) đổi thành **cổng vòm băng** có sao trên đỉnh, **người tuyết** (mũi cà rốt, khăn đỏ, mũ đen) và **biển chỉ đường gỗ** phủ tuyết.
- Cây thông phủ tuyết giữ nguyên.

**Rà thêm cùng đợt**:
- Tên hành tinh bỏ chữ Nhật: "Hành tinh Hoa anh đào", "Hành tinh Trà xanh", "Hành tinh Cực quang". Dòng đầu tệp đổi thành "Cozy Plow" (bỏ 雪かき惑星).
- Trùm mang tên yêu quái Nhật được đổi tên và biểu tượng:
  - Oni-Dozer 👹 → **Trùm Sừng Đỏ** 🐂;
  - Frost-Golem → **Khổng Lồ Băng** 🧊;
  - Kuro-Tengu 👺 → **Trùm Cánh Bão** 🦅;
  - Dai-Shogun → **Đại Tướng Tuyết** 👑.

  Chuỗi tràng hạt (juzu) trên ngực trùm thay bằng khăn len to. Dây "shimenawa" chỉ còn là thắt lưng dây trắng (chỉ đổi tên trong mã). Máu, độ khó và hình dáng trùm không đổi.
- Phi công số 3 "Gama-Sennin" (sennin là tiên nhân, nhân vật thần tiên) đổi tên thành **Gama-Kaze** (kaze là gió, hợp chiêu lốc xoáy). Hình và chiêu không đổi; cuộn giấy sau lưng chỉ đổi tên biến.
- Tiếng chuông trong nhạc ("celesta bell", "winter bell") là nhạc cụ, giữ nguyên.
- Grep `snow-plow.js`, `.html`, `.css`, `-net.js` không còn torii, shrine, spirit, kitsune, shinto, Kon-Chan, foxfire, sennin, yokai, tengu, juzu, sacred hay chữ Nhật. Tên biến nội bộ của trùm còn tiền tố `oni` (như `oniSkinMat`, `buildOniDozerBossMesh`); người chơi không thấy, nên không đổi cho đỡ rủi ro.

**Ảnh bìa** `public/g/covers/snow-plow.png`: chụp lại trong game bằng Playwright (camera đặt trước Chip, ẩn giao diện), cùng cỡ 600×450, 256 màu. Ảnh vẫn rõ khi thu về 200×150.

**Dung lượng** (byte, `gzip -9` trong ngoặc):

| Tệp | Trước | Sau |
|---|---|---|
| `snow-plow.js` | 429.912 (99.526) | 413.885 (96.230) |
| `snow-plow.html` | 21.844 (5.655) | 21.851 (5.670) |
| `covers/snow-plow.png` | 50.316 | 35.802 |

Game nhẹ hơn khoảng 16 KB (khoảng 3,3 KB gzip). Chip có ít khối hơn Kon-Chan vì bỏ ba lô nồi hơi, ba đuôi và quả cầu.

**Ảnh chụp** (`docs/nghiep-vu/anh/`):
- cận cảnh Chip: `18-chip-can-canh-1440.webp`, `18-chip-can-canh-390.webp`;
- toàn cảnh khi lái: `18-chip-toan-canh-1440.webp`, `18-chip-toan-canh-390.webp`;
- màn chọn phi công: `18-chip-chon-phi-cong-1440.webp`, `18-chip-chon-phi-cong-390.webp`;
- vật trang trí mới: `18-chip-vat-trang-tri.webp`.

**Chưa đổi**: repo gốc `xuankhanh1612/3D-Cozy-Snow-Plow-Game` vẫn còn Kon-Chan; PM sẽ hỏi chủ dự án. Hai phi công Kuma-Tetsu và Usagi-Nova giữ tên tiếng Nhật trung tính (gấu sắt, thỏ tân tinh). Trùm vẫn có sừng và chày gai, là quái vật tuyết, không gắn với tôn giáo.
