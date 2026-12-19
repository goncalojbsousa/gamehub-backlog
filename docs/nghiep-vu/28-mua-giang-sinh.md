# 28 · Sự kiện "Mùa Giáng Sinh" (21/12/2026 → 10/01/2027)

> **Thay đổi 18/12/2026 (chủ dự án):** sự kiện đổi tên thành **"Đêm Giáng Sinh"** và bắt đầu **23/12/2026** (chặng Ánh sáng 23–27/12; các chặng sau giữ nguyên). Mốc Đông chí 22/12 không còn nằm trong sự kiện. Tên "Mùa Giáng Sinh 2026" nay dùng cho sự kiện 14 game mỗi ngày (18–31/12). Lịch trong database đổi bằng migration `20270111090000_dem_giang_sinh_23_12`. Phần dưới giữ nguyên bản cũ để tra cứu.

> Chủ dự án duyệt 17/12/2026, theo sứ mệnh (`docs/quy-tac/01-san-pham.md`: "Chung tay chăm sóc thế giới con người được trao tặng, và thương yêu nhau."), bảng tên mốc hiển thị ở file 01 (commit a2b6469) và luật A6 (`docs/quy-tac/02-noi-dung-an-toan.md`). Thay hai bản trước của chiến dịch này (đã bỏ hẳn, không dùng lại chữ hay truyện nào của chúng; tên tạm "Mùa Yêu Thương" cũng đã bỏ).
>
> Code (tên thư mục nội bộ `love-season`, bảng `LoveSeason*`): `src/lib/love-season/*`, `src/components/love-season/*`, trang `/events/christmas-season`, API `/api/love-season` và `/api/love-season/quiz`. Dữ liệu: migration `20270107090000_mua_giang_sinh`. Test: `tests/player/love-season.test.ts`, `tools/db-test/mua_giang_sinh.test.sql`. Chữ 12 ngôn ngữ: `tools/i18n/batches/love-season.py`.

## 1. Ý chính

Ba tuần từ Đông chí (21/12) tới 10/01. Mỗi tuần, cùng nhóm bạn và gia đình làm một việc tốt. Tiến độ tính bằng **việc làm**: chơi cùng nhau, thử điều mới, rủ người thân.

| Chặng | Ngày (giờ VN) | Mốc | Lời nhắn (đại ý, lời thường) |
| --- | --- | --- | --- |
| 1 · **Ánh sáng** 🕯️ | 21–27/12 | Đông chí · Đêm dài nhất năm (22/12, 03:51 thiên văn thật), Đêm Giáng Sinh (24/12) | "Đêm dài nhất rồi cũng qua. Ánh sáng đến cho mọi người." |
| 2 · **Thương nhau** 🤝 | 28/12–02/01 | Năm mới | "Thương nhau bằng việc làm, không chỉ bằng lời." |
| 3 · **Theo ngôi sao** ⭐ | 03–10/01 (8 ngày) | "Theo ngôi sao · 03/01", Trái Đất cận nhật 03/01 06:36 | "Người khôn ngoan ngước nhìn bầu trời rồi lên đường tìm hiểu." |

Trên trang: ba ngọn đèn quanh một ngôi sao; xong chặng nào, đèn chặng đó sáng; xong cả ba, ngôi sao giữa sáng.

## 2. Luật (A6 và file 02)

- **Mời mọi người:** ai cũng chơi được. Trang ghi ngay đầu: "Ai cũng tham gia được." (PM chốt 17/12, không nhắc chữ "đạo").
- **Tên hiển thị theo bảng ở file 01:** "Mùa Giáng Sinh", "Đêm Giáng Sinh", "Đông chí · Đêm dài nhất năm", "Theo ngôi sao", "Tết". Chữ người chơi thấy (trang, băng, thẻ chia sẻ, huy hiệu) **không dùng** tên lễ ("Lễ …", Hiển Linh, Mùa Chay, Phục Sinh, Ngũ Tuần), "Chúa", "Kinh Thánh" ở bất kỳ ngôn ngữ nào; test quét cả 12 ngôn ngữ. Mọi tên nằm trong bộ chữ i18n (`love.*`) để đổi một chỗ.
- **Không trích nguyên văn, không ghi chương câu.** Lời nhắn là đại ý bằng lời thường. Test chặn mọi chuỗi có dạng chương câu (ví dụ "Ga 13,34", "Mt 2:2") trong chữ người chơi đọc, ở cả 12 ngôn ngữ.
- **Không hỏi hay chấm điểm đức tin, không thưởng cho việc đạo, không chê đạo khác.** Ba chặng chỉ tính việc chơi game, rủ người thân, tham gia đọc tin về bầu trời. Test chặn các từ về việc đạo (cầu nguyện, đi lễ...) trong chữ người chơi đọc.
- **Lời nhắn chỉ ở trang sự kiện, băng rôn và thẻ chia sẻ**, không bao giờ trong lúc chơi game.
- **Miễn phí.** Chỉ có huy hiệu và đồ trang trí; ai làm đủ cũng đạt; không có gì ngẫu nhiên; không phạt. Test chặn các từ về thưởng hiện vật, bốc thăm, đặt cửa.
- **Không truyện hư cấu.** Mọi mốc là ngày lễ có thật hoặc hiện tượng thiên văn thật.
- **Trẻ em không phải thức khuya.** Hẹn giờ Đông chí và cận nhật là phần thêm (huy hiệu "Tôi đã ở đó" sẵn có ở `/events/sky/...`), không chặng nào cần có mặt đúng giờ. Giới hạn giờ dưới 18 tuổi giữ nguyên; sự kiện không gửi thông báo.

## 3. Luật từng chặng

Một "con tàu" là một nhóm (bạn bè hoặc gia đình) hoặc một người chơi lẻ. Người chơi có chặng khi **tàu của riêng họ hoặc bất kỳ nhóm nào họ ở** đã hoàn thành chặng đó. Người chơi lẻ vẫn tham gia và được mời lập nhóm.

**Chặng 1 · Ánh sáng.** Mỗi lượt chơi game bất kỳ (kể cả game sự kiện Giáng Sinh) thắp một đốm sáng, **tối đa 3 đốm một người một ngày** giờ VN, chỉ tính 21–27/12 (`PlayerDay.rounds`). Cần **10 đốm × số người được tính** (nhóm tính 2..6 người như mục tiêu chặng; người lẻ 1). Ví dụ: 2 người chơi 3 lượt trong 4 ngày là đủ. Đủ thì ngôi sao và đèn trên hành tinh của nhóm sáng. Cơ sở dữ liệu kiểm lại số đốm khi ghi.

**Chặng 2 · Thương nhau.** Mỗi điều sau là một bước, chỉ tính 28/12–02/01:
- mỗi thành viên **thử một game chưa từng chơi** (lượt đầu tiên của game đó): 1 bước mỗi người;
- **hai thành viên cùng chơi một game trong cùng một ngày** ("chơi cùng một người trong nhóm"). **Cách tính tạm, PM duyệt 17/12:** chưa có dữ liệu phòng chơi chung, nên đọc từ `PlayerGameDay` (hai người trong nhóm có lượt cùng game cùng ngày giờ VN). Khi có bảng phòng chơi chung thì đổi sang đó. 1 bước;
- **rủ một người thân vào nhóm**, tính khi người đó đã vào nhóm (`joinedAt`, không tính người tạo nhóm): 1 bước, **tối đa 1 lần mỗi nhóm**, mời bao nhiêu cũng không thêm.

Cần: người lẻ 1 bước; nhóm 2 bước (nhóm tính 2 người) hoặc 3 bước. Chỉ mời người thì không bao giờ đủ với nhóm 3 người trở lên.

**Chặng 3 · Theo ngôi sao.** Mỗi ngày 03–10/01 có **3 tin về bầu trời, 1 tin sai**. Mỗi người chọn tin sai, rồi xem lời giải kèm nguồn và gợi ý tự kiểm trên bản đồ Hệ Mặt Trời (toạ độ JPL thật; gợi ý dặn kéo thời gian tới ngày cần xem). Bộ câu của một ngày mở từ 00:00 ngày đó (đồng hồ cơ sở dữ liệu) và mở tới hết 10/01, nên lỡ một ngày vẫn làm bù được. Một câu trả lời mỗi người mỗi ngày, không sửa. **Đáp án chỉ trả về sau khi đã chọn.** Nhóm hoàn thành khi các thành viên **cộng lại tham gia đủ 5/8 ngày**, đúng hay sai đều tính (cơ sở dữ liệu kiểm lại). Chặng này có nút sang **phòng thí nghiệm quỹ đạo** `/journey/system/lab` (phiên khác làm). Huy hiệu "Nhà quỹ đạo" của phòng thí nghiệm hiện cạnh chặng 3 như **phần thêm**, không phải điều kiện; đọc qua một hàm duy nhất `hasOrbitBadge` trong `src/lib/love-season/orbit-badge.ts`, nối vào `hasOrbitKeeperBadge` của phòng thí nghiệm (trả `false` khi migration của phòng thí nghiệm chưa áp).

**Kết thúc.** Đủ 3 chặng: huy hiệu **"Mùa Giáng Sinh"** (`loveSeason` trong `src/lib/player/badges.ts`, tính lại từ dữ liệu mỗi lần đọc) và **ngôi sao ⭐** trên Trái Đất của nhóm có đủ 3 chặng. Khi sự kiện kết thúc (hoặc ai xong cả ba sớm) trang hé lộ **đêm Mùng 1 Tết**: nhật thực hình khuyên 22:59 ngày 06/02/2027 giờ VN (Việt Nam không thấy), trỏ sang sự kiện Tết `/events/lunar-new-year-2027`.

Chặng đã xong không bao giờ mất. Dữ liệu của mỗi chặng chỉ lấy trong tuần của chặng đó; dòng "đã xong" vẫn ghi được tới hết 31/01/2027.

## 4. Giao diện

- `/events/christmas-season`: ba ngọn đèn quanh ngôi sao, tiến độ từng nhóm và của riêng mình, lời nhắn và câu khoa học của Chíp mỗi chặng, chặng đang chạy đứng đầu trên điện thoại, chặng sau khoá kèm giờ mở, hẹn giờ trên trời (không bắt buộc), nguồn số liệu. Máy tính: cột trái (đèn, tiến độ, hẹn giờ) dính khi cuộn, cột phải là các chặng.
- Băng sự kiện ở trang chủ (dưới lưới game đầu tiên). Trên `/events`, Mùa Giáng Sinh là **thẻ chính** (18/12 → 10/01) và sự kiện "Giáng Sinh 2026" (`christmas-2026`, 18–31/12, game mỗi ngày) hiện bên dưới.
- **Không tạo trùng với "Giáng Sinh 2026"**: trên trang Mùa Giáng Sinh nó là ô "Game mỗi ngày của Mùa Giáng Sinh" (tới 31/12) trỏ sang `/events/christmas-2026`; trang đó có dòng trỏ ngược về Mùa Giáng Sinh. Ngày, slug và huy hiệu `christmas2026` của sự kiện cũ không đổi. Lượt chơi game mỗi ngày cũng tính đốm sáng chặng 1.
- Thẻ trên trang nhóm (chỉ thành viên): ba ngọn đèn của nhóm, số của tuần này, ngôi sao khi đủ. Hiện tới 17/01.
- Thẻ chia sẻ mỗi chặng đã xong: loại link `SEASON` (`score` = số chặng) qua `/api/share` và `/s/[code]`; ảnh có ba ngọn đèn, sáng đèn của chặng được chia sẻ, kèm lời nhắn. Không bao giờ có tên thật.

## 5. Lịch và nguồn số liệu

| Mốc | Giờ VN | Nguồn |
| --- | --- | --- |
| Đông chí | 22/12/2026 03:51 (±5 phút) | `computeEvents` (`src/lib/astro`, phần tử JPL); USNO: 21/12 20:50 UTC |
| Trái Đất cận nhật | 03/01/2027 06:36 (±240 phút) | `computeEvents`; mô hình Kepler lệch vài giờ so với giá trị công bố (tài liệu 23 mục 18) |
| Mưa sao băng Quadrantids | đỉnh **khoảng 3–4/1** (không ghi giờ) | Lịch mưa sao băng IMO |
| Nhật thực hình khuyên (Tết) | 06/02/2027 22:59 | Bảng NASA GSFC (Espenak) trong `src/lib/astro/eclipses.ts` |

Mốc hiển thị: Đêm Giáng Sinh 24/12; "Theo ngôi sao · 03/01"; sự kiện kết thúc 10/01/2027 (theo bảng tên ở file 01). Trục Trái Đất nghiêng 23,44°.

## 6. Ngân hàng câu hỏi chặng 3

Code: `src/lib/love-season/quiz-bank.ts` (chỉ ở máy chủ; test `client-bundle` chặn nó khỏi trình duyệt). 8 ngày × 3 bộ, mỗi bộ 3 tin, đúng 1 tin sai, có lời giải, nguồn và (khi xem được) cách tự kiểm trên bản đồ Hệ Mặt Trời.

- **Chỉ về bầu trời thật**: Mặt Trời, Mặt Trăng, các hành tinh, sao băng, giao hội, sao chổi, siêu tân tinh, Đông chí. Không có bộ nào về sự sống ngoài Trái Đất, cũng không có giả thuyết "ngôi sao" trong tích truyện nào (test chặn).
- **Chọn bộ theo ngày, cố định, không ngẫu nhiên:** ngày thứ *i* dùng bộ 0 của ngày đó; bộ 1 và 2 là dự phòng, đổi tay qua bảng `SWAP` nếu phát hiện một bộ chưa rõ trước ngày của nó. Mỗi câu trả lời lưu số bộ của nó.
- Câu tiếng Việt và tiếng Anh; 10 ngôn ngữ còn lại hiện bản tiếng Anh kèm một dòng ghi chú.
- Nguồn: link NASA dạng `science.nasa.gov/<thiên thể>/facts/`, Voyager... PM đã dò qua tìm kiếm web; link IAU đã thay bằng trang kết quả biểu quyết 2006. Xem mục 9 "Cần kiểm trước 03/01".

### Ngày 1 · 03/01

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

### Ngày 2 · 04/01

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

### Ngày 3 · 05/01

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

### Ngày 4 · 06/01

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

### Ngày 5 · 07/01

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
- Nguồn: IAU · 2006 General Assembly: result of the votes — https://www.iau.org/IAU/Iau/News/PR2006/iau-2006-general-assembly-resolution-votes.aspx
- Tự kiểm: Bản đồ Hệ Mặt Trời trên Game9K vẽ đúng 8 hành tinh quanh Mặt Trời.

**Bộ 2 (dự phòng)** · `d5-ice`

- A. Sao Hải Vương có những cơn gió rất mạnh, tới khoảng 2 000 km/h.
- B. Một năm của Sao Hải Vương dài khoảng 165 năm Trái Đất.
- C. Sao Thiên Vương và Sao Hải Vương là hành tinh đá giống Trái Đất. **← tin sai**
- Lời giải: Sao Thiên Vương và Sao Hải Vương là "hành tinh băng khổng lồ": phần lớn là nước, amoniac và mêtan ở dạng đặc, không có mặt đất đá như Trái Đất.
- Nguồn: NASA · Uranus facts — https://science.nasa.gov/uranus/facts/

### Ngày 6 · 08/01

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

### Ngày 7 · 09/01

**Bộ 0 (dùng)** · `d7-supernova`

- A. Năm 1054, các nhà thiên văn Trung Quốc ghi lại một "sao khách" sáng tới mức thấy được cả ban ngày.
- B. Ngôi sao lớn có thể bùng sáng rất mạnh lúc cuối đời; các nhà thiên văn gọi đó là siêu tân tinh.
- C. Đêm nào cũng có một siêu tân tinh trong dải Ngân Hà mà ai cũng thấy bằng mắt thường. **← tin sai**
- Lời giải: Siêu tân tinh nhìn thấy bằng mắt thường trong dải Ngân Hà rất hiếm: lần gần nhất là năm 1604. "Sao khách" năm 1054 để lại Tinh vân Con Cua mà kính thiên văn vẫn chụp được. Kính hiện đại bắt được nhiều siêu tân tinh ở các thiên hà rất xa mỗi năm.
- Nguồn: NASA · Stars — https://science.nasa.gov/universe/stars/

**Bộ 1 (dự phòng)** · `d7-conjunction-touch`

- A. Khi giao hội, hai hành tinh thật sự chạm vào nhau. **← tin sai**
- B. Ngày 21/12/2020, Sao Mộc và Sao Thổ trông gần nhau nhất kể từ năm 1623.
- C. Sao Mộc và Sao Thổ "gặp nhau" trên bầu trời khoảng 20 năm một lần.
- Lời giải: Giao hội chỉ là nhìn từ Trái Đất hai hành tinh nằm gần cùng một hướng. Năm 2020, Sao Mộc và Sao Thổ vẫn cách nhau hơn 700 triệu km.
- Nguồn: NASA · Jupiter facts — https://science.nasa.gov/jupiter/facts/
- Tự kiểm: Trên bản đồ Hệ Mặt Trời ngày 21/12/2020, đọc toạ độ AU của Sao Mộc và Sao Thổ: chúng cách xa nhau.

**Bộ 2 (dự phòng)** · `d7-wanderers`

- A. Chữ "hành tinh" (planet) bắt nguồn từ tiếng Hy Lạp nghĩa là "kẻ lang thang", vì chúng di chuyển giữa các ngôi sao.
- B. Các hành tinh luôn đứng yên một chỗ trên bầu trời đêm. **← tin sai**
- C. Sao Kim sáng đến mức thường được gọi là sao Mai hoặc sao Hôm.
- Lời giải: Ngày qua ngày, các hành tinh đổi chỗ so với các ngôi sao phía sau, vì chúng và Trái Đất đều đang đi quanh Mặt Trời.
- Nguồn: NASA · Venus facts — https://science.nasa.gov/venus/facts/
- Tự kiểm: Trên bản đồ Hệ Mặt Trời, kéo thời gian vài tuần: các hành tinh đổi vị trí.

### Ngày 8 · 10/01

**Bộ 0 (dùng)** · `d8-comet-tail`

- A. Nhân sao chổi là khối băng trộn bụi, thường rộng vài km.
- B. Đuôi sao chổi luôn kéo ra phía sau theo hướng nó đang bay. **← tin sai**
- C. Sao chổi Halley ghé gần Mặt Trời khoảng 76 năm một lần.
- Lời giải: Đuôi sao chổi luôn chĩa ra XA Mặt Trời, vì ánh sáng và gió Mặt Trời đẩy hơi và bụi. Khi sao chổi đi ra xa Mặt Trời, đuôi còn đi trước nó.
- Nguồn: NASA · Comets — https://science.nasa.gov/solar-system/comets/

**Bộ 1 (dự phòng)** · `d8-moon-phases`

- A. Trăng tròn là lúc Mặt Trăng ở phía đối diện Mặt Trời, nhìn từ Trái Đất.
- B. Từ trăng non tới trăng non tiếp theo mất khoảng 29,5 ngày.
- C. Trăng khuyết là do bóng Trái Đất che Mặt Trăng mỗi đêm. **← tin sai**
- Lời giải: Trăng khuyết là do ta nhìn phần được Mặt Trời chiếu sáng của Mặt Trăng từ các góc khác nhau. Bóng Trái Đất chỉ che Mặt Trăng khi có nguyệt thực, vài lần một năm.
- Nguồn: NASA · Moon facts — https://science.nasa.gov/moon/facts/

**Bộ 2 (dự phòng)** · `d8-solstice-date`

- A. Sau Đông chí, ở Việt Nam ban ngày bắt đầu dài dần.
- B. Năm nào Đông chí cũng rơi đúng vào ngày 25/12. **← tin sai**
- C. Sao Bắc Cực gần như đứng yên ở hướng bắc trên bầu trời đêm.
- Lời giải: Đông chí thường rơi vào 21 hoặc 22/12. Năm nay là 03:51 ngày 22/12/2026 giờ Việt Nam (tính bằng mã Hẹn giờ thiên văn của Game9K).
- Nguồn: NASA · Earth facts — https://science.nasa.gov/earth/facts/


## 7. Dữ liệu (một migration)

`20270107090000_mua_giang_sinh` (tên bảng `LoveSeason*` giữ nguyên, nội bộ):
- `LoveSeasonChapter`: một dòng mỗi tàu mỗi chặng; `doneAt` luôn là `now()` của cơ sở dữ liệu; không ghi được trước khi chặng mở hay sau 31/01/2027; không sửa. Chặng 1 và 3 được cơ sở dữ liệu kiểm lại điều kiện.
- `LoveSeasonAnswer`: một câu trả lời mỗi người mỗi ngày 03–10/01, không trước ngày của nó, đóng khi hết 10/01, không sửa. Không lưu điểm đúng sai.
- `ShareLink.kind` thêm `SEASON`; danh sách loại được đọc từ ràng buộc đang có rồi thêm vào, nên migration khác thêm loại cùng lúc không bị mất.
- Lịch nằm trong một hàm `app_private.love_season_start(n)`; test SQL dời lịch quanh hôm nay trong giao dịch rồi hoàn lại.
- RLS bật, không cấp quyền cho `anon`. Không xoá bảng hay cột. Khoá ngoại tới `Player`/`FriendGroup` chỉ ở SQL.
- Thử trên PGlite (`npm run test:db`). **PM áp Supabase.**

## 8. Kiểm thử bằng giờ giả

Chỉ khi máy chủ chạy với `G9K_TEST_CLOCK=1` (không bao giờ đặt trên Vercel): `?at=<giờ ISO>` đổi đồng hồ của trang và API, `?demo=<0..3>` hiện tiến độ mẫu để chụp ảnh. Khi đó không ghi gì vào cơ sở dữ liệu. Trên production hai tham số này bị bỏ qua.

## 9. Cần kiểm trước 03/01

Máy build bị chặn mạng tới science.nasa.gov, iau.org, rmg.co.uk nên chưa mở được các link nguồn sau; PM dò:
- `https://science.nasa.gov/solar-system/comets/` (bộ `d8-comet-tail`)
- `https://science.nasa.gov/solar-system/meteors-meteorites/` (bộ `d6-meteors`)
- `https://science.nasa.gov/universe/stars/` (bộ `d7-supernova`)

Link nào hỏng thì sửa URL trong `src/lib/love-season/quiz-bank.ts`, không ảnh hưởng dữ liệu. (Bộ về ngôi sao Bêlem và link Royal Museums Greenwich đã bỏ.)

## 10. Tên dịch cần chủ dự án duyệt

Tiếng Anh theo PM: "Christmas Season"; các ngôn ngữ khác dịch theo "Mùa Giáng Sinh". Sửa ở `tools/i18n/batches/love-season.py` rồi chạy lại hai lệnh ở đầu file đó.

| Ngôn ngữ | Tên sự kiện | Ánh sáng | Thương nhau | Theo ngôi sao |
| --- | --- | --- | --- | --- |
| vi | Mùa Giáng Sinh | Ánh sáng | Thương nhau | Theo ngôi sao |
| en | Christmas Season | Light | Care for each other | Follow the star |
| zh | 圣诞季 | 光 | 彼此关爱 | 追随星星 |
| es | Temporada Navideña | Luz | Cuidarnos | Seguir la estrella |
| hi | क्रिसमस का मौसम | रोशनी | एक-दूसरे का ख़याल | तारे के पीछे |
| ar | موسم عيد الميلاد | النور | نهتم ببعضنا | اتبع النجمة |
| fr | Saison de Noël | Lumière | Prendre soin les uns des autres | Suivre l'étoile |
| pt | Temporada de Natal | Luz | Cuidar uns dos outros | Seguir a estrela |
| ru | Рождественский сезон | Свет | Заботиться друг о друге | Идти за звездой |
| ja | クリスマスシーズン | ひかり | 思いやる | 星をたどって |
| ko | 성탄 시즌 | 빛 | 서로 아끼기 | 별을 따라 |
| it | Stagione di Natale | Luce | Volersi bene | Seguire la stella |
