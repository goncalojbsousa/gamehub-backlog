# 27 · Tuần lễ Ba Vật Thể (11–17/01/2027) · Chương 4 "Bùng nổ công nghệ" của Bốn tín hiệu

> Chủ dự án duyệt hướng ngày 17/12/2026. Code: `src/lib/astro/three-body.ts` (vật lý), `light-time.ts`, `moon-phase.ts`, `fermi.ts`, `three-body-server.ts`, `src/lib/events/three-body-week.ts`, `src/components/three-body/*`. Trang: `/events/tuan-le-ba-vat-the`, `/journey/system/lab`, `/friends/[id]/journey/system/lab`. API: `/api/three-body/{run,light,week,fermi}`. Dữ liệu: migration `20270107100000_three_body_week`. Test: `tests/player/three-body-week.test.ts`, `tools/db-test/three_body_week.test.sql`.

## 1. Vì sao có tuần này

> 17/12/2026: chủ dự án duyệt chiến dịch **"Bốn tín hiệu"** (21/12/2026–17/01/2027, tài liệu 28, nhánh `claude/four-signals`). Tuần này là **chương 4 "Bùng nổ công nghệ"**, khép mạch truyện **Khối Lạnh** (hư cấu, `docs/video/07-phim-60s-bon-tin-hieu.md`). Trang sự kiện có dòng "Chương 4 của Bốn tín hiệu" trỏ về `/events/bon-tin-hieu`. Tuần này không làm khung chiến dịch và không sửa trang đó.

Khoảng giữa tháng 1/2027 công chúng tò mò về vũ trụ. Game9K đón sự tò mò đó bằng **khoa học thật của mình**: bài toán ba vật thể (Newton, Poincaré), thời gian ánh sáng đi, và câu hỏi Fermi. Người xem tự liên tưởng; Game9K không tự nhận là có liên quan tới bất kỳ tác phẩm nào.

## 2. Luật cứng

| # | Luật | Cách giữ |
| --- | --- | --- |
| 1 | Không nhắc tên tác phẩm, tác giả, nền tảng chiếu, nhân vật hay thuật ngữ riêng của truyện ở bất kỳ đâu (mã, chữ, ảnh, meta, i18n) | Test quét chữ trong `tests/player/three-body-week.test.ts`: mọi file của tính năng, mọi chuỗi `tb.*` ở 12 ngôn ngữ, và toàn bộ `src/`, `prisma/`, `docs/nghiep-vu/`, `docs/quy-tac/`, `tools/i18n/` |
| 2 | "Bài toán ba vật thể" là thuật ngữ vật lý chung, được dùng | Tiếng Trung/Nhật/Hàn chỉ dùng **trọn thuật ngữ** (三体问题, 三体問題, 삼체 문제), không bao giờ để chữ "ba thể" đứng một mình vì đó là tên sách; test chặn |
| 3 | Không phí, không giải thưởng vật chất, không may rủi, không cá cược | Phần thưởng duy nhất: huy hiệu "Nhà quỹ đạo". Ai làm đủ 4 nhiệm vụ đều có. Code không dùng số ngẫu nhiên (test) |
| 4 | Giọng vui, tò mò, hợp cả gia đình (tối đa PEGI 12) | Không có chữ về xung đột, xâm chiếm, sinh tồn; test quét tiếng Việt và tiếng Anh. Kết quả mô phỏng gọi là "bay ra xa", "chạm nhau" |
| 5 | Câu Chíp ngắn | Mỗi câu ≤ 20 chữ (test đếm) |
| 6 | Khối Lạnh luôn ghi "hư cấu", vẽ tách khỏi dữ liệu JPL thật; không doạ, không cháy nổ, không vũ khí; luôn kết đẹp | Nhãn "Khối Lạnh (hư cấu)" trên hình, dòng "Khối Lạnh là câu chuyện hư cấu của Game9K. Sao chổi và số liệu thiên văn là thật." luôn hiện trên khung khi bài này mở; test kiểm mọi câu nhắc Khối Lạnh. Kết quả thắng là "thành sao chổi rồi bay đi" |

## 3. Nội dung

### 3.1 Phòng thí nghiệm ba vật thể

- Mở từ: trang Hệ Mặt Trời (của tàu một người và của nhóm), trung tâm Hành trình ("🧪 Phòng thí nghiệm"), trang sự kiện. Mở cả năm, không chỉ trong tuần.
- Ba hệ chọn sẵn:

| Hệ | Số liệu | Nguồn | Đã đơn giản hoá |
| --- | --- | --- | --- |
| Mặt Trời – Trái Đất – Mặt Trăng (mặc định) | Vị trí thật lúc mở trang; vận tốc lấy từ cùng mô hình cách nhau vài giờ. Khối lượng (M☉): 1; 3,003489·10⁻⁶; 3,694303·10⁻⁸ (tỉ lệ Trái Đất/Mặt Trăng 81,30). G = k² (Gauss, AU³/(M☉·ngày²)) | Phần tử quỹ đạo NASA JPL "Approximate Positions of the Planets" (như mục 9a tài liệu 23); khối lượng IAU 2015 | Chỉ 3 vật (bỏ các hành tinh khác). "Trái Đất" của JPL là khối tâm Trái Đất–Mặt Trăng: code tách ra hai bên. Mặt Trăng từ chuỗi rút gọn (~1°), nên sau 1 năm mô phỏng lệch pha khoảng 120° so với lịch thật, khoảng cách vẫn 359–417 nghìn km (thật 356–407) |
| Hệ sao gần nhất: Alpha Centauri A, B, Proxima | A 1,0788 M☉, B 0,9092 M☉, quỹ đạo A–B: a = 23,3 AU, e = 0,5208, chu kỳ 79,91 năm. Proxima 0,1221 M☉, quanh cặp A–B: a ≈ 8 700 AU, e ≈ 0,50, chu kỳ ≈ 547 000 năm | Akeson và cộng sự 2021 (AJ 162:14); Kervella, Thévenin & Lovis 2017 (A&A 598:L7) | Cả ba trong một mặt phẳng (thật ra nghiêng nhau); A và B bắt đầu lúc xa nhau nhất (khoảng 1995), không phải vị trí hôm nay; Proxima ở điểm xa nhất (13 050 AU, gần chỗ hiện nay ~13 000 AU). Chạy 400 năm |
| Hình số 8 | G = m = 1; x₁ = (0,97000436; −0,24308753), x₂ = −x₁, x₃ = 0; v₃ = (−0,93240737; −0,86473146), v₁ = v₂ = −v₃/2; chu kỳ 6,32591398 | Moore 1993; Chenciner & Montgomery 2000 (chứng minh); giá trị của Simó | Đơn vị tự chọn. Chạy 3 vòng |

- Người chơi: chọn hệ, kéo một vật (hoặc nút ← ↑ ↓ →), đổi khối lượng (thanh trượt theo log: Mặt Trời–Trái Đất–Mặt Trăng ×0,1–×1000; Alpha Centauri ×0,1–×10; hình số 8 ×0,5–×2), bấm Chạy, Tạm dừng, Thử lại, Về vị trí ban đầu; tốc độ ×1/×2/×4; khung "Cả hệ" hoặc "Quanh Trái Đất"/"Quanh Alpha Centauri A".
- Trước khi chạy, ba vật được đưa về hệ khối tâm (khối tâm đứng yên ở gốc), nên đổi khối lượng hay kéo một vật không làm cả hệ trôi khỏi khung; máy chủ nhận đúng các vật đó.
- Kết quả: **Cả ba vẫn ở cùng nhau tới cuối** (không bay đi, không chạm; đường đi có thể gọn như hình số 8 hoặc rối, Chíp mời người chơi tự nhìn: code không gọi một quỹ đạo rối là "ổn định"), **Một vật bay ra xa** (cách khối tâm hai vật kia quá `escapeR` và năng lượng tương đối dương), **Hai vật chạm nhau** (khoảng cách nhỏ hơn tổng bán kính thật), **Dừng sớm** (quá 400 000 bước).
- **Trục X·Y·Z** dùng lại cách vẽ của trang Hệ Mặt Trời (X đỏ, Y xanh lá; Z ra khỏi màn hình ở 2D; 3D dùng đúng `axesGroup` của `solar-3d.tsx`). Gốc là **khối tâm** của ba vật (ghi trên hình), không phải Mặt Trời; ở khung "Quanh …" gốc là vật được theo.
- 2D (canvas) hiện ngay; three.js chỉ tải khi bấm "Xem 3D".

### 3.1b Lái Khối Lạnh về phía Mặt Trời (hệ thứ tư của phòng thí nghiệm)

- Mở bằng nút "Lái Khối Lạnh" hoặc `/journey/system/lab#lai-khoi-lanh` (nhiệm vụ COMET trên trang sự kiện trỏ tới đây).
- **Thật:** Mặt Trời ở gốc, Sao Mộc ở vị trí JPL lúc mở trang, khối lượng 1/1047,35 M☉ (IAU). **Hư cấu:** Khối Lạnh, quả cầu tuyết bẩn khổng lồ, coi như không có khối lượng; "càng lăn càng to" là hư cấu. Khoa học thật bên dưới: nhân sao chổi là quả cầu tuyết bẩn (Whipple 1950); gần Mặt Trời băng thăng hoa, đuôi luôn chĩa ra xa Mặt Trời.
- Khối Lạnh xuất phát cách Sao Mộc 0,5 AU (hướng 210° tính từ đường Mặt Trời–Sao Mộc), bay về phía Sao Mộc. Người chơi chỉnh **hướng bay** (−10° … +10°, bước 0,1°, mặc định −4°) và **tốc độ so với Sao Mộc** (4–10 km/s, mặc định 8). Không kéo thả, không đổi khối lượng.
- **Đạt** ("thành sao chổi rồi bay đi") khi Khối Lạnh đi qua trong **0,35 AU quanh Sao Mộc** (khoảng bán kính Hill) rồi vào trong **1 AU quanh Mặt Trời** (bên trong quỹ đạo Trái Đất, nơi sao chổi sáng và có đuôi rõ). Kết quả khác: "Chưa tới gần Mặt Trời", "Hai vật chạm nhau" (đâm vào Sao Mộc), "Một vật bay ra xa". Chạy 4 năm.
- Đã kiểm (test, 17/12/2026): không có Sao Mộc thì **mọi** cách đặt thanh trượt đều không tới gần Mặt Trời hơn 4 AU, nên chỉ trọng lực Sao Mộc làm được (hỗ trợ trọng lực như Voyager). Ngày 21/12, 11/01, 14/01, 17/01: có từ 3 tới 20 hướng thắng trên lưới 0,25° (khoảng 0° tới +1° ở 8 km/s), hướng mặc định thì trượt. Trang hiện "Gần Sao Mộc nhất: … AU · gần Mặt Trời nhất: … AU" để người chơi tự dò.
- Hình: Khối Lạnh trắng ngà có vệt bụi xám; khi cách Mặt Trời dưới 3 AU thì nhỏ dần và mọc đuôi chĩa đúng hướng ra xa Mặt Trời (tính từ vị trí thật lúc đó). Ống ngắm 0,35 AU không vẽ; khung "Quanh Sao Mộc" để xem lúc đi ngang.
- Máy chủ không nhận toạ độ cho bài này: trang gửi ngày giờ dựng (trong ±3 ngày so với đồng hồ máy chủ), hướng và tốc độ; máy chủ tự dựng ba vật và tự tính kết quả.

### 3.2 Tích phân số và sai số

- **Velocity Verlet** (kick–drift–kick), bậc 2, symplectic. **Bước thích nghi**: dt = 0,01 × thời gian rơi tự do ngắn nhất giữa hai vật √(r³ / G(mᵢ+mⱼ)), không quá `dtMax`. Thuần toán, không DOM, không mạng, không số ngẫu nhiên: trang, máy chủ và ảnh chia sẻ chạy cùng một code, cùng kết quả.
- Đo ngày 17/12/2026 (Node 22): hình số 8, 3 vòng (bước tối đa 0,003): 6 600 bước, năng lượng lệch tối đa 5,3·10⁻⁶ (test đòi < 10⁻⁵, và sau 1 chu kỳ các vật về chỗ cũ trong 2·10⁻³); Mặt Trời–Trái Đất–Mặt Trăng 1 năm: 8 500 bước, lệch 2·10⁻¹¹; Alpha Centauri 400 năm: 3 606 bước, lệch 2·10⁻⁶. Mỗi hệ dưới 25 ms trên máy build.
- Mỗi khung hình tối đa 2 500 bước để điện thoại tầm trung giữ mượt; máy chậm thì mô phỏng chạy chậm lại chứ không giật. Trang ghi năng lượng lệch bao nhiêu phần trăm.

### 3.3 Ánh sáng đi bao lâu

- Thời gian = khoảng cách thật hôm nay (JPL) / 299 792,458 km/s. Hiện ở: thẻ "Ánh sáng đi bao lâu" (trang sự kiện), dòng 📡 trên trung tâm Hành trình ("Tín hiệu của nhóm bạn từ Sao Hỏa mất … mới về Trái Đất"; tàu một người là "tàu bạn"; ở Trái Đất: "về ngay lập tức"), và từng ô hộ chiếu (💡).
- Kiểm (test): Mặt Trời 8,1–8,25 phút giữa tháng 1 (cận nhật); Mặt Trăng 1,15–1,4 giây; Sao Hỏa 2018–2033: ngắn nhất ~3,0–3,4 phút, dài nhất ~21,5–22,6 phút (trang ghi "khoảng 3 đến 22 phút"); 2026–2028: 5,6–20,1 phút; Sao Hải Vương ~4,2 giờ.
- Sai số: theo mô hình JPL xấp xỉ (vài phần nghìn AU ở các hành tinh trong), tức vài giây ánh sáng; trang làm tròn tới giây.

### 3.4 Chíp hỏi nghịch lý Fermi

- Câu hỏi: **"Vũ trụ rộng thế, sao chưa ai gọi mình?"** Ở trang sự kiện và ở trung tâm Hành trình khi tàu tới chặng cuối (Mặt Trời) hoặc đã xong mùa.
- Trả lời bằng chữ tự do, một mình hoặc trong một nhóm mình là thành viên. **Không đúng/sai, không chấm điểm.** Luật chữ như chữ người dùng khác (lời chào hành tinh): một dòng, 2–280 ký tự, bỏ đường link (máy chủ làm sạch, cơ sở dữ liệu chặn lại lần nữa). Chỉ người viết và thành viên nhóm đó đọc được; không bao giờ công khai. Admin có cột `hidden` để gỡ; sửa câu đã bị ẩn vẫn ẩn.
- Bốn giả thuyết để đọc thêm, giọng lạc quan: xa quá (sao gần nhất 4,2 năm ánh sáng); tín hiệu chưa tới (mình mới dùng radio ~100 năm); sự sống thông minh hiếm (Trái Đất càng quý); mình mới nghe một chút (mới dò phần rất nhỏ bầu trời).

### 3.5 Trang sự kiện

- `/events/tuan-le-ba-vat-the`, tiêu đề **"Tuần lễ Ba Vật Thể: bài toán Newton chưa giải xong"**. Trên `/events`: một thẻ riêng, nằm đầu trang từ khi báo trước (04/01) tới hết 17/01, ngoài thời gian đó nằm sau các sự kiện mùa. Các sự kiện mùa (Giáng Sinh, Tết) dựa trên thử thách game hằng ngày nên tuần này **không** nằm trong `SEASONAL_EVENTS`; nó có module riêng `src/lib/events/three-body-week.ts` cùng kiểu ngày giờ VN.
- **Bầu trời thật trong tuần:** `src/lib/astro/moon-phase.ts` tính ra **trăng thượng huyền** 15/01/2027 16:35 UTC (23:35 giờ VN). Giá trị công bố (USNO): 20:34 UTC (03:34 ngày 16/01 giờ VN), tức lệch khoảng 4 giờ; trang ghi "sai số khoảng ±6 giờ". Không có xung đối, diễu hành hay nhật/nguyệt thực nào trong tuần (lịch `src/lib/astro/events.ts`: cận nhật 03/01, nhật thực 06/02, Sao Mộc xung đối 11/02), nên không bịa thêm. Đây không phải hẹn "Tôi đã ở đó" (không có huy hiệu riêng).
- **Bốn nhiệm vụ** (chỉ tính 11–17/01 giờ VN, theo đồng hồ cơ sở dữ liệu):

| Mã | Nhiệm vụ | Bằng chứng DB đòi |
| --- | --- | --- |
| LAB | Chạy một quỹ đạo tới cuối (ổn định hay vỡ đều được) | Một dòng `ThreeBodyRun` của người chơi trong tuần |
| LIGHT | Chạm một thiên thể trong thẻ "Ánh sáng đi bao lâu" | Không (chỉ là xem) |
| FERMI | Trả lời câu hỏi của Chíp | Một `FermiAnswer` viết/sửa trong tuần |
| COMET | Lái Khối Lạnh (hư cấu) về phía Mặt Trời | Một `ThreeBodyRun` preset `cold-block`, kết quả `comet`, trong tuần (cũng là "1 mảnh kế hoạch" của Bốn tín hiệu) |

- **Huy hiệu "Nhà quỹ đạo"** (`orbitKeeper`, mốc 4): đếm từ `ThreeBodyStep`, hiện trong bảng huy hiệu từ 11/01. Không XP, không lợi thế.
- **Thẻ chia sẻ quỹ đạo:** loại link mới `ORBIT` (`score` = id `ThreeBodyRun`), chỉ tạo khi người chơi bấm "Chia sẻ quỹ đạo này". Ảnh thẻ: máy chủ chạy lại đúng lượt đó từ vị trí ban đầu đã lưu và vẽ đường đi của ba vật; tên chỉ là tên người dùng tự đặt hoặc "Bạn của bạn".

## 4. Dữ liệu (một migration)

`20270107100000_three_body_week`:

- `ThreeBodyRun`: lượt chạy (preset, 3 vật ban đầu dạng JSON, kết quả **máy chủ tự tính lại**, thời gian mô phỏng). `createdAt` luôn là `now()`. Tối đa 200 lượt/ngày/người. Không sửa được.
- `FermiAnswer`: câu trả lời; duy nhất theo (người chơi, nhóm hoặc "một mình"); trong nhóm thì phải là thành viên; kiểm độ dài, một dòng, không link.
- `ThreeBodyStep`: (người chơi, LAB|LIGHT|FERMI|COMET); chỉ nhận trong tuần theo `app_private.three_body_week()`; LAB/FERMI/COMET cần bằng chứng (COMET: một lượt `cold-block` có kết quả `comet` do máy chủ tính); không sửa được.
- `ThreeBodyRun.preset` thêm `cold-block`, `outcome` thêm `comet`, `missed`.
- `ShareLink.kind` thêm `ORBIT` (+ ràng buộc `score` > 0, không `gameSlug`). Danh sách kind **đọc từ ràng buộc đang có** rồi thêm `ORBIT`, nên áp trước hay sau `20270107090000_four_signals` (`SIGNAL`) đều không mất kind nào (đã thử cả hai thứ tự trên PGlite). Tên thư mục đổi từ `…090000…` sang `20270107100000_three_body_week` để không trùng giờ với migration của Bốn tín hiệu (chưa áp nên đổi được).
- RLS bật, không cấp quyền cho `anon`/`authenticated`. Không xoá bảng hay cột nào. Thử trên PGlite (`npm run test:db`). **PM áp Supabase.**

## 6. Cho khung chiến dịch "Bốn tín hiệu" gọi

| Cần | Khoá / hàm | Ở đâu |
| --- | --- | --- |
| Người chơi có "Nhà quỹ đạo" (giải chữ thứ tư) | `hasOrbitBadge(playerId): Promise<boolean \| null>`, `orbitBadgeHolders(playerIds)`, `ORBIT_BADGE_ID = 'orbitKeeper'`, `ORBIT_BADGE_READY = true` | `src/lib/four-signals/orbit-badge.ts` (cùng chữ ký với nhánh `claude/four-signals`; khi gộp giữ bản này) |
| Bên dưới | `hasOrbitKeeper(playerId)`, `orbitKeepers(playerIds)`: đủ 4 dòng `ThreeBodyStep` | `src/lib/astro/three-body-server.ts` |
| "Đã lái Khối Lạnh thành công" = 1 mảnh kế hoạch | `coldBlockSteered(playerId, since?)`, `coldBlockPilots(playerIds, since?)`; khoá nhiệm vụ `COLD_BLOCK_STEP = 'COMET'`. Đúng khi có một `ThreeBodyRun` preset `cold-block`, outcome `comet` (máy chủ tính), sau `since` nếu truyền | `src/lib/astro/three-body-server.ts` |
| Câu hỏi Fermi 14/01 | Ô trả lời ở `/events/tuan-le-ba-vat-the#cau-hoi` (`id="cau-hoi"`) | `src/components/three-body/week-view.tsx` |

## 5. Còn mở

- Giờ trăng thượng huyền lệch ~4 giờ do mô hình Mặt Trăng rút gọn; muốn tới phút thì thêm các số hạng evection/variation hoặc bảng JPL Horizons.
- Khách (chưa có tài khoản) gộp vào tài khoản sau đó: lượt chạy, câu trả lời và nhiệm vụ của khách chưa được chuyển sang (giống `AstroPresence`); cần thêm vào `app_private.link_player` nếu muốn.
- Gửi lại đúng y câu trả lời đã viết trước tuần thì `updatedAt` không đổi nên nhiệm vụ FERMI chưa tính; sửa một chữ là được.
- Trang chủ chưa có băng rôn riêng cho tuần này (băng rôn mùa dành cho sự kiện game hằng ngày).
