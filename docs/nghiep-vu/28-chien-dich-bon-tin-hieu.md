# 28 · Chiến dịch "Bốn tín hiệu" (21/12/2026 → 17/01/2027)

> Chủ dự án duyệt 17/12/2026. Code: `src/lib/four-signals/*`, `src/components/four-signals/*`, trang `/events/bon-tin-hieu`, API `/api/four-signals`. Dữ liệu: migration `20270107090000_four_signals`. Test: `tests/player/four-signals.test.ts`, `tools/db-test/four_signals.test.sql`.

## 1. Câu chuyện

Đêm Đông chí, Chíp bắt được một tín hiệu lạ từ vũ trụ gồm 4 mảnh. Mỗi tuần nhóm giải mã một mảnh, tức một chữ:

| Chương | Ngày (giờ VN) | Chữ | Tên hoạt động |
| --- | --- | --- | --- |
| 1 | 21–27/12 (Đông chí, Noel) | **Sinh tồn** | Giữ lửa qua đêm dài nhất |
| 2 | 28/12–03/01 (giao thừa, cận nhật) | **Mở rộng** | Mở thêm điều mới |
| 3 | 04–10/01 | **Chuỗi nghi ngờ** | Chuỗi kiểm chứng |
| 4 | 11–17/01 | **Bùng nổ công nghệ** | Phòng thí nghiệm quỹ đạo (Tuần lễ Ba Vật Thể) |

Trên trang, 4 chữ nằm ở 4 góc, nối nét đứt vào dấu "?" ở giữa; chữ chưa giải mã thì mờ, có ổ khoá và **không lộ chữ**. Ngày **14/01** dấu "?" sáng lên thành câu hỏi: *"Vũ trụ rộng thế, sao chưa ai gọi mình?"* (nghịch lý Fermi, Enrico Fermi 1950), kèm liên kết tới ô trả lời trên trang Tuần lễ Ba Vật Thể.

Khẩu hiệu: **"Khoa học thật, không bịa"**. Bốn chữ giữ nguyên tiếng Việt ở mọi ngôn ngữ (chúng là "tín hiệu"); tên hoạt động được dịch.

## 1a. Mạch truyện "Khối Lạnh" (hư cấu, chủ dự án duyệt 17/12/2026)

Phim: `docs/video/07-phim-60s-bon-tin-hieu.md` (nhánh `claude/inspiring-clarke-b2ar3q`). Code: `src/lib/four-signals/story.ts`, `src/components/four-signals/story-map.tsx`, bộ chữ `signals.story.*`.

- **Khối Lạnh** là một hòn tuyết trắng khổng lồ, tròn không đều, có vân băng xanh nhạt và vệt bụi xám; không mặt, không vũ khí, không giọng nói. Nó nghe được mọi tín hiệu radio từ Trái Đất nhưng không nghe được điều con người nghĩ ("Một thế giới trong tim hay trong đầu").
- **Quy luật hòn tuyết lăn, hai chiều:** Khối Lạnh càng lăn càng to. Phần này hư cấu: trong không gian không có mặt đất để lăn, và trang ghi rõ điều đó. Phía người chơi, mỗi người rủ một người: ở chương 2, mỗi nhóm có "hòn tuyết của nhóm" lớn theo số thành viên. Nhiệm vụ vẫn chỉ tính một bạn mới đã vào nhóm, tối đa một lần mỗi nhóm.
- **Khoa học thật bên dưới:** nhân sao chổi là "quả cầu tuyết bẩn" bằng băng và bụi (Fred Whipple, 1950). Gần Mặt Trời, băng thăng hoa thành đầu và đuôi sao chổi; đuôi luôn chĩa ra xa Mặt Trời.
- **Theo chương:** (1) đêm Đông chí radar của Chíp bắt được Khối Lạnh ngoài quỹ đạo Sao Hải Vương, nhóm giữ lửa sưởi ấm hành tinh; (2) nó trôi chậm vào trong và to dần, nhóm cần thêm nhiều mắt nhìn; (3) nó nghe được radio Trái Đất nên tin đồn lan khắp nơi, nhóm kiểm chứng ("Kế hoạch thật thì giữ trong đầu"); (4) phòng thí nghiệm tính đường bay dùng lực hút Sao Mộc và Mặt Trời, mỗi người xong phòng thí nghiệm góp "1 mảnh kế hoạch".
- **Kết 17/01 luôn đẹp:** Sao Mộc kéo Khối Lạnh lệch hướng, nó bay gần Mặt Trời, tan dần thành một sao chổi rồi bay đi. Không có kết thúc "thua", bất kể con số nào. Ngày 14/01 vẫn là câu hỏi Fermi; sau đó vẫn hé lộ đêm Mùng 1 Tết.
- **Bộ đếm "mảnh kế hoạch"** là con số thật của cả Game9K (số người hoàn thành phòng thí nghiệm), đọc qua `planPiecesTotal()` trong `orbit-badge.ts` do phiên Ba Vật Thể gắn. Chưa gắn thì trang không hiện số (không bao giờ bịa). Không cần bảng mới.
- **Ghi "hư cấu" ở mọi chỗ có Khối Lạnh.** Vị trí của nó vẽ trên một **dải minh hoạ riêng** ("Câu chuyện · hư cấu", "không phải toạ độ thật"), tách khỏi bản đồ Hệ Mặt Trời toạ độ JPL; không trộn vào dữ liệu thật.
- **Giọng:** hồi hộp nhẹ, tò mò, hợp trẻ em. Không doạ, không đếm ngược kiểu sắp có chuyện xấu, không cháy nổ, không vật thể hay đoàn tàu giống trong phim/truyện. Test quét thêm các từ doạ nạt, tên nhân vật và tên sự kiện của truyện.

## 2. Luật cứng

- **Không nhắc** tên phim, truyện, tác giả, nền tảng phát hành hay thuật ngữ riêng của truyện ở bất kỳ đâu (mã, chữ, ảnh, meta, i18n). Danh sách đầy đủ và bản quét nằm trong `tests/player/four-signals.test.ts` (test "never names"). Tên hoạt động chương 3 và 4 được chọn để không dịch sát thuật ngữ của truyện ở ngôn ngữ nào.
- **Miễn phí.** Phần thưởng chỉ là huy hiệu và đồ trang trí; ai làm đủ cũng đạt; không có gì ngẫu nhiên; không phạt; không mất gì. Test quét mọi chữ của chiến dịch để chặn các từ về thưởng hiện vật, bốc thăm, đặt cửa (danh sách trong `tests/player/four-signals.test.ts`, test "only badges and decorations").
- **Giọng vui, tò mò, hợp gia đình.** Không từ ngữ bạo lực, không coi văn minh khác là mối nguy, không nhóm đấu nhóm, không bảng xếp hạng (test quét cả các từ này).
- **Trẻ em không phải thức khuya.** Hẹn giờ Đông chí và cận nhật là phần thêm (huy hiệu "Tôi đã ở đó" sẵn có ở `/events/sky/...`). Không chương nào cần có mặt đúng giờ. Giới hạn giờ chơi dưới 18 tuổi giữ nguyên; chiến dịch không gửi thông báo.
- **Không bịa số liệu** (mục 5).

## 3. Luật từng chương

Một "con tàu" là một nhóm (bạn bè hoặc gia đình) hoặc một người chơi lẻ. Người chơi có chữ khi **tàu của riêng họ hoặc bất kỳ nhóm nào họ ở** đã giải mã chữ đó. Người chơi lẻ vẫn xem, góp lửa cho riêng mình và được mời lập nhóm.

**Chương 1 · Sinh tồn.** Mỗi lượt chơi game bất kỳ (kể cả game sự kiện Giáng Sinh) là một đốm lửa, **tối đa 3 đốm một người một ngày** giờ VN, chỉ tính 21–27/12 (`PlayerDay.rounds`). Cần **10 đốm × số người được tính** (nhóm tính 2..6 người như mục tiêu chặng; người lẻ 1). Ví dụ: 2 người chơi 3 lượt trong 4 ngày là đủ. Cơ sở dữ liệu kiểm lại số đốm khi ghi.

**Chương 2 · Mở rộng.** Mỗi điều sau là một bước, chỉ tính 28/12–03/01:
- mỗi thành viên **thử một game chưa từng chơi** (lượt đầu tiên của game đó) **hoặc mở một chặng** trên tàu riêng: 1 bước mỗi người;
- Trái Đất của nhóm **mở thêm ít nhất một mục/menu** (so với số mục đã mở trước 28/12, lưu ở `FourSignalsEarthBase`): 1 bước;
- tàu nhóm **hoàn thành một chặng**: 1 bước;
- **có thêm một bạn mới đã vào nhóm** (tính theo `joinedAt`, không tính người tạo nhóm): 1 bước, **tối đa 1 lần mỗi nhóm**, mời bao nhiêu cũng không thêm.

Cần: người lẻ 1 bước; nhóm 2 bước (nhóm tính 2 người) hoặc 3 bước. Chỉ mời người thì không bao giờ đủ với nhóm 3 người trở lên.

> Khác với bản duyệt: bản duyệt ghi "mỗi thành viên mở 1 chặng hoặc menu mới". Một chặng cần 1 500 XP mỗi người (khoảng 25 ngày ở mức 60 XP/ngày), nên trong một tuần gần như không ai mở được chặng; menu thì là của cả nhóm. Vì vậy thêm "thử một game chưa từng chơi" cho từng người và tính theo số bước chứ không bắt mọi thành viên, để nhóm có người ít chơi vẫn đạt. PM xem lại.

**Chương 3 · Chuỗi kiểm chứng.** Mỗi ngày 04–10/01 Chíp nhận 3 "tin" về vũ trụ, 1 tin sai. Mỗi thành viên chọn tin sai, rồi xem lời giải kèm nguồn và gợi ý tự kiểm bằng toạ độ thật trên trang Hệ Mặt Trời. Bộ câu của một ngày mở từ 00:00 ngày đó (đồng hồ cơ sở dữ liệu) và mở tới hết 10/01, nên ai lỡ một ngày vẫn làm bù được. Một câu trả lời mỗi người mỗi ngày, không sửa. **Đáp án chỉ trả về sau khi đã chọn.** Nhóm giải mã khi các thành viên **cộng lại tham gia đủ 5/7 ngày**, đúng hay sai đều tính (cơ sở dữ liệu kiểm lại). Ngân hàng câu: mục 6.

**Chương 4 · Bùng nổ công nghệ.** Do phiên "Tuần lễ Ba Vật Thể" làm (nhánh `claude/three-body-week`): trang `/events/tuan-le-ba-vat-the`, phòng thí nghiệm `/journey/system/lab`, huy hiệu "Nhà quỹ đạo". Chữ 4 giải mã khi người chơi có huy hiệu đó; nhóm có chữ 4 khi một thành viên có. Huy hiệu đọc qua **một hàm duy nhất** `hasOrbitBadge` trong `src/lib/four-signals/orbit-badge.ts` (khoá `ORBIT_BADGE_ID = 'orbitKeeper'`, cờ `ORBIT_BADGE_READY`). Chưa gắn thì trang ghi "Đang chuẩn bị", không chữ nào được ghi, test chương 4 bị skip kèm lý do.

**Kết thúc.** Đủ 4 chữ: huy hiệu **"Giải mã Bốn tín hiệu"** (`fourSignals` trong `src/lib/player/badges.ts`, tính lại từ dữ liệu mỗi lần đọc) và **chảo ăng-ten 📡** trên Trái Đất của nhóm có đủ 4 chữ. Khi chiến dịch kết thúc (hoặc ai đủ 4 chữ sớm), Chíp hé lộ **"Tín hiệu tiếp theo: đêm Mùng 1 Tết"**: nhật thực hình khuyên 22:59 ngày 06/02/2027 giờ VN (Việt Nam không thấy), trỏ sang sự kiện Tết `/events/lunar-new-year-2027` và trang hẹn giờ của nhật thực.

Chữ đã giải mã không bao giờ mất. Dữ liệu của mỗi chương chỉ lấy trong tuần của chương đó; dòng giải mã vẫn ghi được tới hết 31/01/2027 (người vào muộn vẫn thấy chữ của mình).

## 4. Giao diện

- `/events/bon-tin-hieu`: sơ đồ 4 chữ + "?", tiến độ của từng nhóm và của riêng mình theo chương, chương đang chạy đứng đầu trên điện thoại, chương sau khoá kèm giờ mở, hẹn giờ trên trời (không bắt buộc), nguồn số liệu. Trên máy tính: cột trái (sơ đồ, tiến độ, hẹn giờ) dính khi cuộn, cột phải là các chương.
- Băng chiến dịch ở trang chủ (dưới lưới game đầu tiên) và `/events`, từ 18/12 tới 17/01.
- Thẻ trên trang nhóm (chỉ thành viên): sơ đồ nhỏ, số của tuần này, chảo ăng-ten khi đủ.
- Thẻ chia sẻ mỗi chữ đã giải mã: loại link `SIGNAL` (`score` = số chương) qua `/api/share` và `/s/[code]`; ảnh chỉ sáng chữ được chia sẻ, chữ khác là dấu chấm. Không bao giờ có tên thật.
- 12 ngôn ngữ (bộ chữ `signals.*`, `badge.fourSignals.*`, nguồn ở `tools/i18n/batches/four-signals.py`).

## 5. Lịch và nguồn số liệu

| Mốc | Giờ VN | Nguồn |
| --- | --- | --- |
| Đông chí | 22/12/2026 03:51 (±5 phút) | `computeEvents` (`src/lib/astro`, phần tử JPL); USNO: 21/12 20:50 UTC |
| Trái Đất cận nhật | 03/01/2027 06:36 (±240 phút) | `computeEvents`; mô hình Kepler lệch vài giờ so với giá trị công bố (tài liệu 23 mục 18) |
| Mưa sao băng Quadrantids | đỉnh **khoảng 3–4/1** (không ghi giờ) | Lịch mưa sao băng IMO |
| Dấu "?" thành câu hỏi | 14/01/2027 | Lịch chiến dịch |
| Nhật thực hình khuyên (Tết) | 06/02/2027 22:59 | Bảng NASA GSFC (Espenak) trong `src/lib/astro/eclipses.ts` |

Trục Trái Đất nghiêng 23,44° (giá trị IAU, cũng có trong `FACTS` của `src/lib/journey/ephemeris.ts`). Test kiểm các giờ trên lấy đúng từ `computeEvents`.

## 6. Ngân hàng câu hỏi chương 3

Code: `src/lib/four-signals/quiz-bank.ts` (chỉ ở máy chủ; test `client-bundle` chặn nó khỏi trình duyệt). 7 ngày × 3 bộ, mỗi bộ 3 tin, đúng 1 tin sai, có lời giải, nguồn và (khi trang Hệ Mặt Trời cho xem được) cách tự kiểm bằng toạ độ JPL thật.

- **Chọn bộ theo ngày, cố định, không ngẫu nhiên:** ngày thứ *i* của chương dùng bộ 0 của ngày đó; bộ 1 và 2 là dự phòng, đổi tay qua bảng `SWAP` nếu phát hiện một bộ chưa rõ trước ngày của nó. Mỗi câu trả lời lưu số bộ của nó, nên đổi sau cũng không làm sai lời giải cũ.
- Câu tiếng Việt và tiếng Anh; 10 ngôn ngữ còn lại hiện bản tiếng Anh kèm một dòng ghi chú.
- Đường dẫn nguồn **chưa mở được từ máy build** (mạng chặn science.nasa.gov, iau.org, esawebb.org): cần mở thử từng link trước 04/01. Nếu link nào đã đổi, sửa URL trong `quiz-bank.ts` (không ảnh hưởng dữ liệu).
- Số liệu làm tròn như nguồn ghi: Mặt Trời 99,8% khối lượng; ánh sáng 8 phút 20 giây; Trái Đất – Mặt Trăng 384 400 km; Mặt Trăng lùi xa 3,8 cm/năm; Olympus Mons ≈ 2,5 lần Everest; Sao Hải Vương gió tới khoảng 2 000 km/h, năm 165 năm; Proxima Centauri 4,2 năm ánh sáng; Webb ở L2 khoảng 1,5 triệu km; hơn 5 000 ngoại hành tinh đã xác nhận.

### Ngày 1 · 04/01

**Bộ 0 (dùng)** · `d1-perihelion`

- A. Ánh sáng Mặt Trời mất khoảng 8 phút 20 giây để tới Trái Đất.
- B. Mặt Trời là một ngôi sao.
- C. Trái Đất gần Mặt Trời nhất vào tháng 7, nên tháng 7 là lúc nóng nhất. **← tin sai**
- Lời giải: Trái Đất gần Mặt Trời nhất vào đầu tháng 1 (cận nhật, năm nay 03/01/2027). Mùa nóng lạnh là do trục Trái Đất nghiêng, không phải do khoảng cách.
- Nguồn: NASA · Earth facts — https://science.nasa.gov/earth/facts/
- Tự kiểm: Mở bản đồ Hệ Mặt Trời, kéo thời gian tới 03/01 rồi tới 05/07 và so khoảng cách Trái Đất – Mặt Trời (AU).

**Bộ 1 (dự phòng)** · `d1-solstice`

- A. Trục Trái Đất nghiêng khoảng 23,4°.
- B. Ngày Đông chí, ở Việt Nam ban ngày dài nhất năm. **← tin sai**
- C. Trái Đất đi hết một vòng quanh Mặt Trời trong khoảng 365,25 ngày.
- Lời giải: Đông chí là ngày có ban ngày NGẮN nhất năm ở nửa bắc Trái Đất, trong đó có Việt Nam. Ban ngày dài nhất là Hạ chí, khoảng 21/6.
- Nguồn: NASA · Earth facts — https://science.nasa.gov/earth/facts/

**Bộ 2 (dự phòng)** · `d1-sun-mass`

- A. Mặt Trời chiếm khoảng 99,8% khối lượng của cả Hệ Mặt Trời.
- B. Mặt Trời quay quanh Trái Đất mỗi ngày một vòng. **← tin sai**
- C. Khoảng cách trung bình từ Trái Đất tới Mặt Trời là khoảng 150 triệu km, gọi là 1 AU.
- Lời giải: Mặt Trời mọc và lặn vì Trái Đất tự quay quanh trục mỗi ngày một vòng. Còn Trái Đất thì đi quanh Mặt Trời, mỗi năm một vòng.
- Nguồn: NASA · Sun facts — https://science.nasa.gov/sun/facts/
- Tự kiểm: Trên bản đồ Hệ Mặt Trời, Mặt Trời luôn ở gốc toạ độ (0, 0, 0); Trái Đất đi một vòng quanh nó trong một năm.

### Ngày 2 · 05/01

**Bộ 0 (dùng)** · `d2-moonlight`

- A. Mặt Trăng luôn quay một mặt về phía Trái Đất.
- B. Mặt Trăng tự phát ra ánh sáng giống Mặt Trời. **← tin sai**
- C. Ánh sáng đi từ Mặt Trăng tới Trái Đất mất khoảng 1,3 giây.
- Lời giải: Mặt Trăng không tự phát sáng: nó phản chiếu ánh sáng Mặt Trời. Vì vậy mới có trăng tròn, trăng khuyết.
- Nguồn: NASA · Moon facts — https://science.nasa.gov/moon/facts/

**Bộ 1 (dự phòng)** · `d2-air`

- A. Khoảng cách trung bình từ Trái Đất tới Mặt Trăng là khoảng 384 400 km.
- B. Năm 1969, con người lần đầu đặt chân lên Mặt Trăng (Apollo 11).
- C. Trên Mặt Trăng có lớp không khí dày như trên Trái Đất. **← tin sai**
- Lời giải: Mặt Trăng gần như không có không khí, nên phi hành gia phải mặc đồ có bình dưỡng khí, và trên đó không có gió hay mây.
- Nguồn: NASA · Moon facts — https://science.nasa.gov/moon/facts/

**Bộ 2 (dự phòng)** · `d2-size`

- A. Mặt Trăng to bằng khoảng một nửa Trái Đất. **← tin sai**
- B. Mặt Trăng đang xa dần Trái Đất, khoảng 3,8 cm mỗi năm.
- C. Thuỷ triều lên xuống chủ yếu do lực hút của Mặt Trăng.
- Lời giải: Đường kính Mặt Trăng khoảng 3 475 km, chỉ hơn một phần tư đường kính Trái Đất (khoảng 12 750 km).
- Nguồn: NASA · Moon facts — https://science.nasa.gov/moon/facts/

### Ngày 3 · 06/01

**Bộ 0 (dùng)** · `d3-mars-far`

- A. Sao Hoả có hai mặt trăng nhỏ là Phobos và Deimos.
- B. Sao Hoả ở gần Mặt Trời hơn Trái Đất. **← tin sai**
- C. Núi lửa Olympus Mons trên Sao Hoả cao gấp khoảng 2,5 lần đỉnh Everest.
- Lời giải: Sao Hoả là hành tinh thứ tư, xa Mặt Trời hơn Trái Đất: trung bình khoảng 1,5 AU, còn Trái Đất 1 AU.
- Nguồn: NASA · Mars facts — https://science.nasa.gov/mars/facts/
- Tự kiểm: Trên bản đồ Hệ Mặt Trời, so khoảng cách tới Mặt Trời (AU) của Trái Đất và Sao Hoả ở cùng một thời điểm.

**Bộ 1 (dự phòng)** · `d3-venus`

- A. Sao Kim nóng hơn Sao Thuỷ, dù ở xa Mặt Trời hơn.
- B. Sao Kim tự quay một vòng lâu hơn thời gian nó đi một vòng quanh Mặt Trời.
- C. Sao Kim có nhiều mặt trăng nhất Hệ Mặt Trời. **← tin sai**
- Lời giải: Sao Kim không có mặt trăng nào (Sao Thuỷ cũng vậy). Các hành tinh khí khổng lồ như Sao Thổ, Sao Mộc mới có rất nhiều mặt trăng.
- Nguồn: NASA · Venus facts — https://science.nasa.gov/venus/facts/

**Bộ 2 (dự phòng)** · `d3-opposition`

- A. Sao Hoả có màu đỏ vì bụi chứa sắt bị gỉ (ôxít sắt).
- B. "Sao Hoả xung đối" nghĩa là Sao Hoả va vào Mặt Trời. **← tin sai**
- C. Ánh sáng Mặt Trời tới Sao Hoả mất khoảng 12–13 phút.
- Lời giải: Xung đối là lúc Trái Đất nằm giữa Mặt Trời và Sao Hoả, ba thiên thể gần thẳng một hàng; Sao Hoả sáng và dễ nhìn cả đêm. Lần tới: 19/02/2027 (có trong lịch Hẹn giờ thiên văn).
- Nguồn: NASA · Mars facts — https://science.nasa.gov/mars/facts/
- Tự kiểm: Trên bản đồ Hệ Mặt Trời, kéo thời gian tới 19/02/2027: Mặt Trời, Trái Đất, Sao Hoả gần thẳng hàng.

### Ngày 4 · 07/01

**Bộ 0 (dùng)** · `d4-jupiter-gas`

- A. Sao Mộc là hành tinh lớn nhất Hệ Mặt Trời.
- B. Vết Đỏ Lớn trên Sao Mộc là một cơn bão lớn hơn cả Trái Đất.
- C. Sao Mộc có mặt đất bằng đá cứng để tàu vũ trụ đáp xuống. **← tin sai**
- Lời giải: Sao Mộc là hành tinh khí khổng lồ, chủ yếu là hydro và heli; nó không có mặt đất cứng để đáp xuống.
- Nguồn: NASA · Jupiter facts — https://science.nasa.gov/jupiter/facts/

**Bộ 1 (dự phòng)** · `d4-rings`

- A. Chỉ có Sao Thổ là có vành đai. **← tin sai**
- B. Vành đai Sao Thổ chủ yếu là băng và đá.
- C. Sao Thổ nhẹ đến mức khối lượng riêng trung bình của nó nhỏ hơn nước.
- Lời giải: Sao Mộc, Sao Thiên Vương và Sao Hải Vương cũng có vành đai, chỉ mờ hơn nhiều nên khó thấy hơn.
- Nguồn: NASA · Saturn facts — https://science.nasa.gov/saturn/facts/

**Bộ 2 (dự phòng)** · `d4-jupiter-far`

- A. Titan, mặt trăng lớn nhất của Sao Thổ, có bầu khí quyển dày.
- B. Một năm của Sao Mộc dài khoảng 12 năm Trái Đất.
- C. Sao Mộc ở gần Trái Đất hơn Sao Hoả. **← tin sai**
- Lời giải: Sao Mộc cách Mặt Trời khoảng 5,2 AU, xa hơn Sao Hoả nhiều (khoảng 1,5 AU), nên lúc nào cũng xa Trái Đất hơn Sao Hoả.
- Nguồn: NASA · Jupiter facts — https://science.nasa.gov/jupiter/facts/
- Tự kiểm: Trên bản đồ Hệ Mặt Trời, đọc toạ độ AU của Sao Hoả và Sao Mộc rồi so với Trái Đất.

### Ngày 5 · 08/01

**Bộ 0 (dùng)** · `d5-neptune-found`

- A. Trục quay của Sao Thiên Vương nghiêng gần như nằm ngang (khoảng 98°).
- B. Sao Hải Vương được nhìn thấy bằng mắt thường từ thời cổ đại. **← tin sai**
- C. Ánh sáng Mặt Trời tới Sao Hải Vương mất khoảng 4 giờ.
- Lời giải: Sao Hải Vương quá mờ để thấy bằng mắt thường. Nó được tìm ra năm 1846 nhờ tính toán bằng toán học rồi mới nhìn thấy qua kính thiên văn.
- Nguồn: NASA · Neptune facts — https://science.nasa.gov/neptune/facts/

**Bộ 1 (dự phòng)** · `d5-eight`

- A. Từ năm 2006, Diêm Vương Tinh được xếp vào nhóm hành tinh lùn.
- B. Hệ Mặt Trời hiện có 9 hành tinh. **← tin sai**
- C. Tàu New Horizons bay ngang Diêm Vương Tinh năm 2015.
- Lời giải: Theo Hiệp hội Thiên văn Quốc tế (IAU), Hệ Mặt Trời có 8 hành tinh: Thuỷ, Kim, Trái Đất, Hoả, Mộc, Thổ, Thiên Vương, Hải Vương.
- Nguồn: IAU · Pluto and the planets — https://www.iau.org/public/themes/pluto/
- Tự kiểm: Bản đồ Hệ Mặt Trời trên Game9K vẽ đúng 8 hành tinh quanh Mặt Trời.

**Bộ 2 (dự phòng)** · `d5-ice`

- A. Sao Hải Vương có những cơn gió rất mạnh, tới khoảng 2 000 km/h.
- B. Một năm của Sao Hải Vương dài khoảng 165 năm Trái Đất.
- C. Sao Thiên Vương và Sao Hải Vương là hành tinh đá giống Trái Đất. **← tin sai**
- Lời giải: Sao Thiên Vương và Sao Hải Vương là "hành tinh băng khổng lồ": phần lớn là nước, amoniac và mêtan ở dạng đặc, không có mặt đất đá như Trái Đất.
- Nguồn: NASA · Uranus facts — https://science.nasa.gov/uranus/facts/

### Ngày 6 · 09/01

**Bộ 0 (dùng)** · `d6-light-year`

- A. Ngôi sao gần Mặt Trời nhất là Proxima Centauri, cách khoảng 4,2 năm ánh sáng.
- B. "Năm ánh sáng" là một đơn vị đo thời gian. **← tin sai**
- C. Ánh sáng đi khoảng 300 000 km mỗi giây.
- Lời giải: Năm ánh sáng là đơn vị đo KHOẢNG CÁCH: quãng đường ánh sáng đi trong một năm, khoảng 9 460 tỉ km.
- Nguồn: NASA JPL · Astronomical constants (speed of light) — https://ssd.jpl.nasa.gov/astro_par.html

**Bộ 1 (dự phòng)** · `d6-meteors`

- A. Sao băng là những hạt bụi đá bốc cháy sáng khi lao vào khí quyển.
- B. Mưa sao băng Quadrantids là lúc các ngôi sao thật rơi xuống Trái Đất. **← tin sai**
- C. Đỉnh mưa sao băng Quadrantids vào khoảng 3–4/1 hằng năm.
- Lời giải: Sao băng không phải ngôi sao. Quadrantids là bụi của tiểu hành tinh 2003 EH1 mà Trái Đất đi xuyên qua mỗi đầu tháng 1. Một ngôi sao thật lớn hơn Trái Đất rất nhiều.
- Nguồn: NASA · Meteors & meteorites; IMO calendar — https://science.nasa.gov/solar-system/meteors-meteorites/

**Bộ 2 (dự phòng)** · `d6-daytime-stars`

- A. Mặt Trời là một ngôi sao cỡ trung bình.
- B. Khi nhìn một ngôi sao xa, ta thấy ánh sáng nó phát ra từ rất lâu trước đây.
- C. Ban ngày các ngôi sao biến mất khỏi bầu trời. **← tin sai**
- Lời giải: Các ngôi sao vẫn ở đó cả ban ngày; ta không thấy vì bầu trời được Mặt Trời chiếu quá sáng. Lúc nhật thực toàn phần, trời tối lại và có thể thấy vài ngôi sao.
- Nguồn: NASA · Sun facts — https://science.nasa.gov/sun/facts/

### Ngày 7 · 10/01

**Bộ 0 (dùng)** · `d7-golden-record`

- A. Tàu Voyager 1 là vật do con người làm ra đang ở xa Trái Đất nhất.
- B. Trạm Vũ trụ Quốc tế bay một vòng quanh Trái Đất trong khoảng 90 phút.
- C. Tàu Voyager mang theo một chiếc đĩa vàng chứa phim hoạt hình. **← tin sai**
- Lời giải: Đĩa vàng của Voyager chứa âm thanh Trái Đất, lời chào bằng 55 ngôn ngữ, âm nhạc và hơn 100 hình ảnh, không có phim. Đó là lời chào gửi tới bất kỳ ai tìm thấy nó.
- Nguồn: NASA JPL · Voyager golden record — https://science.nasa.gov/mission/voyager/golden-record-contents/

**Bộ 1 (dự phòng)** · `d7-webb`

- A. Kính viễn vọng James Webb quan sát chủ yếu bằng ánh sáng hồng ngoại.
- B. Kính James Webb bay quanh Trái Đất ở cùng độ cao với Trạm Vũ trụ Quốc tế. **← tin sai**
- C. Các nhà khoa học đã xác nhận hơn 5 000 hành tinh quanh những ngôi sao khác.
- Lời giải: Kính James Webb ở gần điểm L2, cách Trái Đất khoảng 1,5 triệu km, xa gấp khoảng 4 lần Mặt Trăng. Trạm Vũ trụ chỉ cao khoảng 400 km.
- Nguồn: ESA/NASA · Webb — https://esawebb.org/about/

**Bộ 2 (dự phòng)** · `d7-no-call-yet`

- A. Kính thiên văn vô tuyến dùng để thu sóng vô tuyến từ vũ trụ.
- B. Các nhà khoa học đã nhận được một tín hiệu được xác nhận là do sinh vật ngoài Trái Đất gửi. **← tin sai**
- C. Sóng vô tuyến đi nhanh bằng ánh sáng.
- Lời giải: Tới nay chưa có tín hiệu nào được xác nhận là của sinh vật ngoài Trái Đất. Các nhà khoa học vẫn đang lắng nghe, và câu hỏi "sao chưa ai gọi mình?" là dấu hỏi ở giữa Bốn tín hiệu.
- Nguồn: NASA · Search for life — https://science.nasa.gov/astrobiology/



## 7. Dữ liệu (một migration)

`20270107090000_four_signals`:
- `FourSignalsDecode`: một dòng mỗi tàu mỗi chương; `decodedAt` luôn là `now()` của cơ sở dữ liệu; không ghi được trước khi chương mở hay sau 31/01/2027; không sửa. Chương 1 và 3 được cơ sở dữ liệu kiểm lại điều kiện.
- `FourSignalsEarthBase`: số mục Trái Đất đã mở trước 28/12 (đổi được tới 27/12, từ 28/12 chỉ ghi lần đầu, đóng từ 04/01).
- `FourSignalsAnswer`: một câu trả lời mỗi người mỗi ngày 04–10/01, không trước ngày của nó, đóng khi hết 10/01, không sửa. Không lưu điểm đúng sai.
- `ShareLink.kind` thêm `SIGNAL`. Danh sách loại được đọc từ ràng buộc đang có rồi thêm vào, nên migration khác thêm loại cùng lúc không bị mất.
- Lịch nằm trong một hàm `app_private.four_signals_start(n)`; test SQL dời lịch quanh hôm nay trong giao dịch rồi hoàn lại.
- RLS bật, không cấp quyền cho `anon`. Không xoá bảng hay cột. Khoá ngoại tới `Player`/`FriendGroup` chỉ ở SQL (model Prisma dùng chung không đổi).
- Thử trên PGlite (`npm run test:db`). **PM áp Supabase.**

## 8. Kiểm thử bằng giờ giả

Chỉ khi máy chủ chạy với `G9K_TEST_CLOCK=1` (không bao giờ đặt trên Vercel): `?at=<giờ ISO>` đổi đồng hồ của trang và API, `?demo=<0..4>` hiện tiến độ mẫu để chụp ảnh. Khi đó không ghi gì vào cơ sở dữ liệu. Trên production hai tham số này bị bỏ qua.
