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
Trang /play/g9k-xe-ui-tuyet (iframe /g/snow-plow.html)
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
| Phân hạng máy lúc mở | `low` nếu WebGL phần mềm, `saveData`, `deviceMemory ≤ 2` hoặc `hardwareConcurrency ≤ 2`; `mid` nếu là máy cảm ứng hoặc `deviceMemory ≤ 4` / `hardwareConcurrency ≤ 4`; còn lại `high` |
| Theo hạng | high: 135.000 cụm tuyết, 4.500 bông tuyết rơi, pixel ratio ≤ 2, khử răng cưa · mid: 90.000 / 2.500 / ≤ 1,5 / không khử răng cưa · low: 55.000 / 1.200 / 1 / không. Cụm tuyết to lên theo √(135.000 / số cụm) để mặt tuyết vẫn kín |
| Tự hạ khi FPS thấp | Đo FPS mỗi 2 giây khi đang chơi; dưới 40 FPS thì hạ một bậc: giảm pixel ratio (bước 0,25, thấp nhất 0,6) → giảm số bông tuyết vẽ còn một nửa (thấp nhất 600) → tắt viền hoạt hình (outline) và quầng khí quyển. Trên 57 FPS liên tục 10 giây thì trả lại pixel ratio từng bậc, không vượt mức của hạng |
| Bóng | Game không dùng shadow map (đổ bóng bằng shader toon), nên bậc "bóng" là tắt viền outline (đỡ nửa số lần vẽ nhân vật) |
| Âm thanh | Toàn bộ nhạc và tiếng động tạo bằng WebAudio, không có tệp; `AudioContext` chỉ tạo sau lần chạm/phím đầu tiên |
| Ảnh | Game không tải ảnh nào. Ảnh bìa chỉ dùng ở thẻ game của Game9K |
| `preserveDrawingBuffer` | Tắt (gốc bật) cho đỡ tốn bộ nhớ trên điện thoại |
| Preload | `<link rel=preload as=script>` cho `vendor/three-r128.min.js` và `snow-plow.js` để tải song song với CSS |
| Trang chơi | Iframe chỉ tải khi người chơi mở trang chơi (như mọi game) |

- Thử hạng khác: thêm `?quality=low|mid|high` vào địa chỉ game (dùng khi chụp ảnh bìa và kiểm tra).
- Đồng hồ lượt cộng thời gian thật giữa hai khung hình (tối đa 3 giây một lần, để máy rất chậm không "ăn gian" được thời gian), dừng khi thẻ ẩn hoặc khi mở menu ☰ trên điện thoại.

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

- Game chạy trong iframe cùng nguồn, không gọi mạng, không đọc gì của người chơi. Bản gốc lưu "callsign" vào `localStorage` và mã tab vào `sessionStorage`: đã gỡ cùng DOMAIN 11.
- Không có tên người chơi trong game: hàng của người chơi trên bảng điểm ghi "Bạn".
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
| `tools/screens/shot.cjs /play/g9k-xe-ui-tuyet@phone @desktop` | `h1` "Xe ủi tuyết", không lỗi |

Sửa thêm một lỗi của bản gốc: CSS ẩn nút ☰ và ngăn kéo menu đặt sau media query nên trên điện thoại menu không bao giờ mở được; nay mở được, và cảnh điện thoại xoay ngang (cao ≤ 500 px) dùng bố cục điện thoại.

Ảnh bìa chụp bằng Playwright (`?quality=high`, 600×450, ẩn hai khung chữ của màn bắt đầu) rồi giảm còn 128 màu bằng PIL.

## 12. Việc cần PM nối

1. **Địa chỉ tiếng Anh (tuỳ chọn).** Các game nhà làm có id tiếng Việt đều có địa chỉ tiếng Anh (`g9k-lat-the` → `/play/g9k-memory-match`). Nếu muốn, thêm cặp `['g9k-xe-ui-tuyet', 'g9k-snow-plow']` vào **cả** `OWN_GAME_SLUGS` trong `next.config.mjs` (file chung, không thuộc S6) **và** `PUBLIC_SLUGS` trong `src/data/own-games.ts` cùng lúc (test `addresses.test.ts` so hai nơi). S6 chưa thêm để không sửa `next.config.mjs`; hiện địa chỉ là `/play/g9k-xe-ui-tuyet` và chạy bình thường.
2. **Chơi offline (tuỳ chọn).** `public/sw.js` đang lưu sẵn 4 game nhà làm (~300 KB). Thêm Xe ủi tuyết thì cộng ≈ 1,1 MB chưa nén (`snow-plow.html/.css/.js`, `vendor/three-r128.min.js`, ảnh bìa) và phải đổi tên bản `OFFLINE`. Đề xuất: chưa thêm, vì tải trước 1 MB cho mọi người dùng là nặng trên điện thoại.
3. **Áp migration** `20261224090000_own_game_snow_plow` lên Supabase ở đợt cuối (1 lệnh INSERT, `ON CONFLICT DO NOTHING`), ghi `_prisma_migrations` kèm SHA-256.
4. **Ngôn ngữ.** Game chỉ có tiếng Việt (bản gốc tiếng Anh). 4 game nhà làm trước có thêm tiếng Anh qua `shell.js`; muốn tiếng Anh cho Xe ủi tuyết thì làm ở luồng sau (khoảng 120 chuỗi trong `snow-plow.html/.js`).

Không cần khoá dịch hay model Prisma mới; không sửa file của luồng khác.
