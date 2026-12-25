# 24. Game Đấu pháo tuyết (bắn tuyết theo lượt cho Noel)

Lập ngày 17/12/2026. Nhánh `claude/g9k-ban-tuyet-noel`. Cần lên kệ trước Noel 24/12/2026.

## 1. Mục tiêu

Một game tự làm theo mùa cho kệ Giáng Sinh: **"Đấu pháo tuyết"** (`g9k-dau-phao-tuyet`, tệp `public/g/snow-duel.html/.js`). Hai người tuyết đứng hai bên đồi, thay phiên ném bóng tuyết. Người chơi canh góc, lực và gió. Ai bị "lạnh cóng" trước (độ ấm về 0) thì thua. Có đấu máy ba mức và hai người chung một máy, hợp chơi cả nhà dịp Noel.

Game chuyển từ mã của repo TopoTanks (game pháo binh theo lượt trên địa hình thật). Phần cơ chế (địa hình phá được, đường đạn, gió, máy ngắm) được giữ gần nguyên văn. Phần chiến tranh và Google Maps bị bỏ hẳn.

## 2. Nguồn và xác nhận dùng mã

| | |
|---|---|
| Repo | `github.com/syntblockchain/TopoTanks`, commit `9212220` (17/12/2026) |
| Nguồn gốc | README gốc ghi đây là bản remix một demo dựng bằng **Google AI Studio**, dùng Google Maps Platform |
| Giấy phép | Repo **không có file LICENSE** |
| Xác nhận | **Ngày 17/12/2026 chủ dự án Game9K xác nhận repo syntblockchain/TopoTanks là của họ và đồng ý dùng mã cho Game9K.** |

Skill `game9k-own-game-quality` (cổng 3) không cho chuyển mã từ repo thiếu file giấy phép. Game này là ngoại lệ dựa trên xác nhận trên của chủ dự án. Xác nhận được ghi ở đầu `snow-duel.html`, đầu `snow-duel.js` và ở đây. Test `tests/player/ban-tuyet-noel.test.ts` kiểm tra cả ba chỗ. Đề nghị chủ dự án thêm file LICENSE vào repo gốc (xem §11).

Ghi chú về phần "remix demo Google AI Studio": Game9K không mang theo phần nào gắn với Google (Maps JavaScript API, Elevation API, ảnh vệ tinh, khoá API, `@vis.gl/react-google-maps`). Phần mã lấy về là logic game thuần toán học.

## 3. Vì sao làm game này (cổng 1: đèn xanh)

`G = 0,40·Nhu cầu + 0,25·Khoảng trống kho + 0,20·Có điểm/kỷ lục/Thách bạn tự nhiên + 0,15·Làm đẹp được trong một đợt` (mỗi mục 0–100, làm khi G ≥ 70).

Số liệu:

- **[N1]** Thể loại là tiêu chí số 1 khi chọn game mới (49%), kế đến **bạn bè/gia đình (40%)** (Facebook & GameRefinery, 13.000 người; GamesBeat). Chơi hai người chung một máy đánh trúng tiêu chí thứ hai.
- **[N2]** YouTube Playables (ước tính bên thứ ba, Playables Radar): Action 17,1% lượt chơi.
- **[N3]** CrazyGames có trang tag riêng "2 người chơi – một màn hình" (`docs/research/nguoi-choi-2026-12.md`): số người chơi là một trục lọc người chơi dùng.
- **[N4]** Bắn pháo theo lượt là thể loại lâu đời của game trình duyệt (Pocket Tanks, Tank Stars, Bowmasters đều thuộc nhóm này). Ghi nhận định tính; trang Poki/CrazyGames bị chặn trong môi trường làm việc nên chưa lấy được số lượt chơi.
- **[K]** Kho Game9K ngày 17/12/2026 (310 game hiện trên kệ, `src/data/playcombo-games.ts`): **0 game bắn theo lượt/pháo binh** ("Worms Zone" là game rắn .io). Kệ Giáng Sinh có 9 game, **chỉ 1 game nhà làm có điểm** (Xe ủi tuyết). Kho không có game chơi hai người chung máy nào theo chủ đề Noel.
- Số liệu chơi của chính Game9K theo thể loại chưa đủ mẫu; điểm Nhu cầu là **ước lượng**, hiệu chỉnh bằng cổng 5 sau 21 ngày.

| Mục | Điểm | Lý do |
|---|---|---|
| Nhu cầu | 70 | [N1] chơi cùng gia đình 40%, [N2] Action, [N4] thể loại quen; game theo mùa nên lượt chơi dồn vào 20/12–5/1 |
| Khoảng trống kho | 90 | [K] chưa có game bắn theo lượt nào, kệ Noel thiếu game nhà làm có điểm |
| Điểm tự nhiên | 75 | thắng máy ở mức khó hơn là điểm cao hơn, có Thách bạn; chế độ 2 người không có điểm |
| Làm đẹp được trong một đợt | 80 | logic có sẵn trong repo, chỉ vẽ lại hình và viết lại giao diện |

G = 0,40·70 + 0,25·90 + 0,20·75 + 0,15·80 = 77,5, làm tròn **G = 78** (≥ 70, làm). Câu hỏi "có studio nào làm được không": kho không có game cùng loại nào gửi điểm, và đây là game theo mùa, một trong ba trường hợp game tự làm được phép.

## 4. Lấy gì, bỏ gì

| Phần của repo gốc | Xử lý |
|---|---|
| `src/services/elevationService.ts` → `generateProceduralTerrain` | Giữ nguyên văn công thức bốn kiểu đồi (đồi lượn, khe, miệng hồ, núi răng cưa) và hạt giống theo id |
| `src/game/terrain.ts` | Giữ: dựng cột độ cao 1000×650, hố tròn, đắp đất, sạt lở theo góc nghỉ, tìm chỗ ít dốc |
| `src/game/physics.ts` | Giữ: trọng lực 380, gió × 3,6, tách 5 ở đỉnh, đào 14 bước, nảy-lăn 3 lần (hệ số 0,65/0,82), trúng giữa không, sát thương giảm theo khoảng cách |
| `src/game/ai.ts` | Giữ: thử bắn nhiều góc/lực, chọn điểm rơi gần đối thủ nhất, lệch ngẫu nhiên theo mức (Dễ ±7°/±9, Vừa ±2,5°/±3,5, Khó ±0,75°/±1,25), chọn kiểu ném theo xác suất. Game9K sửa ba chỗ vì máy mức Khó ném trượt liên tục khi có đồi cao ở giữa: mô phỏng bước 1/60 giây như vòng lặp thật (gốc 0,04 giây), đo khoảng cách theo hai chiều (cú chạm vách đồi trước mặt không còn bị coi là gần), mức Vừa/Khó dò tinh quanh cú tốt nhất và thử lực tới 100 |
| `src/App.tsx` (vòng lặp) | Giữ: rơi xuống hố có mất độ ấm khi rơi sâu, hết lượt khi mọi thứ đã yên, gió đổi ±12 sau mỗi lượt |
| `src/services/audioService.ts` | Viết lại gọn theo cùng cách (oscillator + nhiễu lọc), tiếng vui hơn: "phụt" tuyết, "boing" khi nảy, chuông khi tách, nhạc thắng |
| `GameCanvas.tsx` | Viết lại phần vẽ: trời đêm có trăng, cực quang, rừng thông, tuyết rơi; người tuyết thay xe tăng; mây tuyết thay quả cầu lửa |
| Google Maps, Elevation API, ảnh vệ tinh, `presetArenas.ts` (Phú Sĩ, Grand Canyon, Everest…), `DeploymentMap`, `SatelliteMiniMap`, `ElevationProfileCard` | **Bỏ hẳn** |
| React, Vite, Tailwind, lucide-react, các modal | **Bỏ**; giao diện viết lại bằng HTML/JS thuần theo `shell.js` |

Toàn bộ chuyển thành hai tệp tĩnh `public/g/snow-duel.html` (HTML + CSS) và `public/g/snow-duel.js` (JS thuần, một hàm tự chạy), dùng chung `g9k.js`, `shell.js`, `shell.css`, `fx.js`.

## 5. Nội dung: người tuyết, đạn, đồi

- **Xe tăng → người tuyết** đội mũ len, quàng khăn (Đỏ bên trái, Xanh lá bên phải), cầm ống phóng tuyết bằng gỗ quấn sọc màu đội. Người tuyết chớp mắt, run khi trúng. Khi lạnh cóng thì có nhũ băng, mắt nhắm, không có gì đau đớn.
- **Máu → "độ ấm"** 0–100 (thanh cam ở HUD và trên đầu). Trúng thì hiện "Brrr −12", hết ấm thì "Lạnh cóng!".
- **Nổ → tuyết bắn tung**: mây tuyết phồng rồi tan, cục tuyết rơi theo trọng lực, lấp lánh. Mặt đất phủ lớp tuyết dày, có vân tuyết nén bên trong.

Sáu kiểu ném (thay sáu loại đạn chiến tranh, giữ nguyên thông số cơ chế):

| Kiểu ném | Số lượng | Cơ chế (giữ từ bản gốc) | Thay cho |
|---|---|---|---|
| Bóng tuyết | vô hạn | bung bán kính 36, tối đa 40 | HE Shell |
| Chùm bông | 3 | tới đỉnh đường bay tách 5 bông nhỏ (22/22) | MIRV |
| Tuyết lăn | 3 | nảy và lăn theo dốc 3 lần rồi bung (34/42) | Bouncer |
| Đắp tường | 3 | đắp thêm một gò tuyết (46), gần như không làm lạnh | Dirt Bomb |
| Nhũ băng | 2 | cắm xuống tuyết, đào 14 bước rồi bung (40/48) | Mountain Digger |
| Khổng lồ | 1 | bung rất to (82/80) | Tectonic Nuke |

Bốn đồi tuyết (thay bản đồ thật, hình do công thức gốc tạo):

| Đồi | Kiểu địa hình gốc | Hạt giống | Trời |
|---|---|---|---|
| Đồi Thông | đồi lượn (valley) | `doi-thong-6` | đêm xanh, cực quang ngọc |
| Khe Tuần Lộc | khe sâu giữa hai vách (canyon) | `khe-tuan-loc` | hoàng hôn tím hồng |
| Hồ Băng | vành cao, lòng trũng (caldera) | `ho-bang-1` | xanh mòng két |
| Đỉnh Gió Bấc | núi răng cưa (alpine) | `dinh-gio-bac` | chàm, cực quang tím |

Hạt giống được chọn bằng mô phỏng: với mọi hướng gió từ −35 đến +35, cả hai bên đều còn đường ném trúng nhau, và hai bên đứng gần cùng độ cao. Hạt `doi-thong` ban đầu đặt người bên trái trong hố sau một vách cao 210 đơn vị: gió ngược thì không còn đường ném nào, kể cả với người chơi.

Tỉ lệ trúng của máy sau khi sửa (mô phỏng 60 cú mỗi ô, gió ngẫu nhiên, ném từ phải sang trái):

| Mức | Đồi Thông | Khe Tuần Lộc | Hồ Băng | Đỉnh Gió Bấc |
|---|---|---|---|---|
| Dễ | 48% | 30% | 23% | 22% |
| Vừa | 70% | 68% | 60% | 68% |
| Khó | 88% | 95% | 95% | 72% |

Không vũ khí chiến tranh, không máu me, không may rủi trả tiền, không tên/nhân vật thương hiệu (không Worms, không ông già Noel có thương hiệu). Test kiểm tra mã game không còn các chữ đó.

## 6. Luồng màn và điều khiển

```
/play/g9k-snow-duel (iframe /g/snow-duel.html)
  └─ Màn bắt đầu: hình hai người tuyết, 1 câu cách chơi, chọn "Đấu với" (Máy Dễ/Vừa/Khó, 2 người chung máy) và đồi (4 hình thu nhỏ)
       └─ [Bắt đầu] ─► round_start
            └─ Ván: thay phiên ném tới khi một bên hết độ ấm
                 └─ Màn kết thúc: tiêu đề thắng/thua, điểm, chọn lại chế độ và đồi ─► round_end
                      └─ [Chơi lại] ─► round_start (ván mới)
```

| | Điện thoại (chạm) | Máy tính |
|---|---|---|
| Ngắm | chạm và kéo trên sân: hướng từ người tuyết tới ngón tay là góc, khoảng cách là lực | kéo chuột như vậy; ←/→ đổi góc, ↑/↓ đổi lực (Shift: bước 5) |
| Chỉnh nhỏ | nút − / + (giữ để chạy nhanh) | như vậy |
| Kiểu ném | 6 nút hình ở hàng dưới | 1–6 |
| Đường bay đầy đủ | nút "🎯 Ngắm xa" (3 lần mỗi ván, như "Cadet aim" gốc) | A |
| Ném | nút "Ném!" | Space / Enter |
| Tắt tiếng | nút 🔊 góc sân (nhớ bằng cookie `g9k_sound` của `fx.js`) | như vậy |

Hướng dẫn lồng trong ván đầu, mỗi bước một bong bóng ngắn trên đầu người tuyết, không popup:

1. "👆 Kéo trên sân để ngắm" (lượt đầu hiện cả đường bay và điểm rơi; gió lượt đầu nhẹ ±5).
2. "Đường chấm là đường bay. Bấm Ném!" và nút Ném nhấp nháy.
3. Lượt sau: "💨 Gió đẩy bóng tuyết lệch theo mũi tên", ô gió nhấp nháy.
4. Lượt sau nữa: "Thử kiểu ném khác ở hàng dưới", hàng kiểu ném nhấp nháy.

Màn hình dọc (390×844): sân vẽ đủ chiều cao, thấy ít nhất 880/1000 chiều ngang (cả hai người tuyết), camera đi theo quả tuyết khi bay. Phần trời dư phía trên dùng cho đường bay cao. Màn hình ngang: cả sân, hai bên kéo dài đồi và trời, không có viền đen.

## 7. Điểm (cao hơn là tốt hơn, `scoreOrder` DESC)

Một lượt G9K là một ván. `round_start` khi bấm Bắt đầu/Chơi lại, `round_end` một lần khi ván kết thúc (sau 1,6 giây xem cảnh lạnh cóng). `Round` của `shell.js` chặn gửi hai lần.

**Đấu với máy:**

| Kết quả | Điểm |
|---|---|
| Thắng | `nền theo mức + 5 × độ ấm còn lại + 30 × max(0, 15 − số lần bạn ném)`, nền: Dễ 500, Vừa 1000, Khó 1500 |
| Hoà (cả hai cùng lạnh cóng trong một cú ném) | 250 |
| Thua | độ lạnh bạn đã gây cho máy, tối đa 99 |

Ví dụ: thắng mức Vừa, còn 64 ấm, ném 7 lần: 1000 + 320 + 240 = **1560**. Tối đa: Dễ 1420, Vừa 1920, Khó 2420. Thua luôn dưới 100, hoà 250, thắng thấp nhất 505: thắng luôn hơn thua. Thắng mức Khó luôn hơn thắng mức Dễ. Điểm thưởng cho thắng nhanh, còn ấm nhiều, nên Thách bạn có ý nghĩa.

**Hai người chung máy** (sửa 23/12/2026: nay không gửi `round_end`, nên không có XP): `round_end` **không kèm điểm** (`round.end()` không số, màn kết thúc ghi "Chơi 2 người không tính điểm kỷ lục"). Một điểm của ván hai người không thuộc về riêng ai trong tài khoản đang đăng nhập, nên không tính kỷ lục. Xem §11.

Kỷ lục và Thách bạn tính chung mọi mức và mọi đồi, như Sudoku 4 mức (tài liệu 21 §3).

## 8. Cổng 2: giao diện (tự chấm 17/12/2026)

Ảnh chụp (deviceScaleFactor 1, tiếng Việt, không đưa vào repo), mỗi cỡ 390×844 và 1440×900 có 9 ảnh: màn bắt đầu, lượt đầu có hướng dẫn, đang ngắm, đang bay, tuyết bung, màn kết thúc, chế độ 2 người, trang `/play` trước khi chơi và khi đang chơi.

Trong khung trang `/play`: trên điện thoại khung game 356×591, nút "Bắt đầu" nằm trong khung không cần cuộn (màn bắt đầu tự gọn khi khung thấp hơn 760px); trên laptop khung 902×630, hàng kiểu ném có tên ở trên, Góc/Lực/Ngắm xa/Ném ở dưới.

So với game bắn pháo theo lượt top trên Poki/CrazyGames (Tank Stars, Pocket Tanks, Bowmasters; không mở được trang trong môi trường làm việc, so theo hình đã biết của các game này):

| Tiêu chí | Đấu pháo tuyết | Game top cùng thể loại | Đạt |
|---|---|---|---|
| Phong cách nhất quán | bảng màu đêm Noel 7 màu (chàm, xanh băng, trắng tuyết, đỏ, xanh lá, vàng, cam), bo góc 14–18px, bóng đổ, chữ system-ui đậm | hoạt hình phẳng nhiều màu | ✔ |
| Nhân vật | người tuyết vẽ tay có mặt, chớp mắt, run khi trúng, lạnh cóng có nhũ băng | xe tăng/nhân vật có hoạt hình riêng, nhiều skin | ✔ (ít hoạt hình hơn) |
| Độ nảy | mây tuyết, cục tuyết rơi, lấp lánh, rung màn, "Brrr −n" bay lên, thanh ấm rung, pháo giấy khi thắng, tiếng WebAudio | tương tự, thêm hiệu ứng chậm khi trúng | ✔ |
| Phút đầu | 1 câu + hình; lượt đầu hiện cả đường bay, bong bóng "Kéo để ngắm" | thường có màn hướng dẫn kéo-thả | ✔ |
| Hai cỡ màn hình | dọc: sân thấy đủ hai người, nút ≥ 44px, chữ ≥ 14px; ngang: một hàng điều khiển | thường chỉ chơi ngang | ✔ |
| Ảnh bìa | hai người tuyết to, quả tuyết bay, cây thông, trăng; không chữ; 600×450, 20 KB | có nhân vật và hành động | ✔ |

Còn kém game top (để cổng 5): chưa có nhạc nền; người tuyết chưa có hoạt hình ném (chỉ ống phóng xoay); trên điện thoại cầm dọc người tuyết khá nhỏ (khoảng 30px) vì phải thấy cả hai bên; chưa có nâng cấp/skin giữa các ván.

## 9. Cổng 4: kỹ thuật

- Tải đầu khi mở trang (không tính khung trang `/play`): `snow-duel.html` 11,5 KB + `snow-duel.js` 66,6 KB + `shell.js` 4,4 KB + `shell.css` 2,6 KB + `fx.js` 7,5 KB + `g9k.js` 6,7 KB = **99 KB chưa nén, khoảng 32 KB gzip**. Không ảnh, không phông chữ, không thư viện. Ảnh bìa 20 KB chỉ dùng ở thẻ. Xa mục tiêu < 1 MB.
- Vẽ canvas theo `devicePixelRatio` (tối đa 2), nền trời vẽ sẵn mỗi lần đổi cỡ.
- Vòng lặp `requestAnimationFrame` dừng khi `document.hidden`; máy suy nghĩ theo thời gian của vòng lặp nên cũng dừng; âm thanh `suspend()` khi ẩn thẻ.
- `prefers-reduced-motion`: không tuyết rơi, ít hạt, không rung.
- Không `fetch`, XHR, WebSocket, `localStorage`, CDN hay địa chỉ tuyệt đối nào.

## 10. Kệ và dữ liệu

- `src/data/own-games.ts`: mục `g9k-dau-phao-tuyet` (category `arcade`), kỹ năng `['LOGIC', 'MATH']` (ước lượng góc, lực, gió).
- `src/lib/events/seasonal.ts`: thêm vào `picks` của kệ Giáng Sinh ngay sau `g9k-xe-ui-tuyet`. Game nổi bật của sự kiện vẫn là Xe ủi tuyết.
- **Không có migration** (theo brief): chưa có dòng `GameCuration` cho game này. Xem §11.

## 11. Việc còn lại và chỗ cần PM quyết

1. **Dòng `GameCuration`** (`SHELF`, tuổi `ALL`, `LOGIC`/`MATH`, `scoreOrder` `DESC`, `hasResultSdk = true`): skill yêu cầu đi trong một migration, nhưng brief đợt này không cho làm migration. Game vẫn hiện trên kệ và gửi điểm. Cần PM giao một phiên viết migration nếu muốn admin chỉnh được và kỷ lục theo `scoreOrder` có dòng riêng.
2. **Chế độ 2 người không gửi điểm.** Nếu PM muốn tính (ví dụ điểm của người thắng), sửa một dòng trong `finish()`.
3. **Kệ "Chơi cùng bạn" / bộ tìm game "2 người"**: game có chế độ 2 người chung máy nhưng chưa nằm trong `TOGETHER_IDS` (`src/lib/shelves/lobby.ts`, ngoài phạm vi đợt này). Tên game không có chữ "2 players" nên bộ tìm game chưa nhận ra.
4. **File LICENSE cho repo TopoTanks**: đề nghị chủ dự án thêm (ví dụ MIT) để sau này không phải dựa vào xác nhận miệng.
5. Nhạc nền, hoạt hình ném, kệ nổi bật: làm sau nếu cổng 5 cho thấy game được chơi nhiều.

## 12. Kiểm tra

- `tests/player/ban-tuyet-noel.test.ts`: mục trên kệ, tệp và bìa, vị trí trên kệ Giáng Sinh, `g9k.js` nạp trước, đúng một `Round` và `round.end` có số (đấu máy)/không số (2 người), dừng khi ẩn thẻ, vẽ theo DPR, nút tắt tiếng, không mạng/Google Maps/khoá API/địa chỉ ngoài/React, không chữ chiến tranh/cờ bạc/thương hiệu, nguồn và xác nhận có trong tệp và tài liệu.
- Chơi thử bằng Playwright trong iframe ở 390×844 (chạm) và 1440×900 (chuột): nhận đúng `g9k:round_start` rồi `g9k:round_end` với điểm là số; không lỗi console; không yêu cầu mạng ngoài localhost; `scrollWidth` bằng bề ngang.
