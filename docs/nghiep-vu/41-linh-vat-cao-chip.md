# 41 · Linh vật cáo Chíp và tàu Hạt Dẻ (đề xuất, chờ duyệt)

Ngày: 19/12/2026. Trạng thái: **đề xuất**. Phần đã làm thử chỉ gồm thẻ Hành trình trên trang chủ và bộ ảnh phác. Nút "Hỏi Chíp" và các chỗ khác vẫn dùng robot Chíp cho tới khi chủ dự án duyệt.

## 0. Chủ dự án yêu cầu (19/12/2026)

> "Tàu của bạn, Hành trình hệ mặt trời. Như vậy rất là khó hiểu. Tàu của bạn, trong khi xuyên suốt câu chuyện này chỉ mới có hành tinh thuộc hệ mặt trời, chưa có tàu của bạn. Và tôi cũng muốn bạn xây dựng một nhân vật hình giống con cáo trong game ủi tuyết, làm linh vật cho toàn bộ Game9K. Con cáo này có thể tên là Chip, nó sẽ lên một tàu vũ trụ. Rồi sau khi Trái Đất xây dựng xong, nó có thể đi du lịch liên hành tinh khác như Mặt Trăng và các hành tinh khác. Bạn đề xuất cho tôi."

## 1. Con cáo trong game Xe ủi tuyết: nguồn gốc và giấy phép

Đã kiểm tra repo `xuankhanh1612/3D-Cozy-Snow-Plow-Game` (bản 17/12/2026):

| Câu hỏi | Kết quả |
| --- | --- |
| Có tệp mô hình 3D (`.glb`, `.gltf`, `.fbx`, `.obj`) hay ảnh không? | **Không.** Repo chỉ có 16 tệp mã. |
| Tải tài sản từ ngoài (Sketchfab, Quaternius, Kenney, Poly Pizza…)? | **Không.** Thứ duy nhất tải từ ngoài là thư viện three.js r128 từ cdnjs. |
| Con cáo được làm thế nào? | Nhân vật **"Kon-Chan"** được dựng bằng khối hình học three.js (cầu, nón, trụ) viết trực tiếp trong `index.html` (khoảng dòng 6092–7740). Đây là mã tự viết, có lẽ sinh bằng Google AI Studio (`metadata.json`: "Remix 3D Cozy Snow Plow Game"). |
| Giấy phép | Repo **không có tệp LICENSE**. Chỉ `src/App.tsx` (tệp rỗng của mẫu AI Studio) mang dòng `SPDX-License-Identifier: Apache-2.0`. Tác giả commit: chủ dự án. |

**Kết luận:** con cáo thuộc repo của chủ dự án, không phải tài sản bên thứ ba, nên không vướng giấy phép ngoài. Dù vậy, **không nên lấy hình Kon-Chan làm linh vật**, vì nhân vật này mâu thuẫn với luật đã duyệt:

- Kon-Chan là **cáo thần kitsune** "Shrine-Pilot", đeo **chuông Thần đạo** (`shintoBell`), có **"quả cầu linh hồn"** và chiêu "Foxfire" (lửa ma). Điều này vi phạm luật A6 (gắn với một tôn giáo) và A8 (chuyện siêu nhiên).
- Kon-Chan **không có mắt** (ghi chú trong mã: "ZERO eyes!"), nên không thể hiện được biểu cảm mà một người dẫn chuyện cần.
- Phong cách anime kiểu Nhật (tên "-Chan", chuông, đèn đá) khác bộ nhận diện Game9K: huy hiệu xanh Chíp, ngôi sao vàng chạm.

Vì vậy **Chíp cáo được vẽ mới hoàn toàn bằng mã** (`tools/brand/chip-fox/make.cjs`). Từ Kon-Chan chỉ giữ tinh thần "cáo cam dễ thương, thân thiện, hợp mùa đông". Không giữ hình khối, đường nét hay chi tiết nào. Chíp cũng được thiết kế để **không giống** Fox McCloud (không mũ phi công, kính, áo khoác), Tails (một đuôi, không màu vàng), Nick Wilde (không áo sơ mi, cà vạt) và logo Firefox (không ôm quả cầu, không đuôi lửa).

## 2. Chỗ nào đang gây khó hiểu

| Chỗ | Câu hiện tại | Vấn đề |
| --- | --- | --- |
| Thẻ trang chủ (`j3.home.title`) | "Tàu của bạn · Hành trình Hệ Mặt Trời" + ảnh quả Trái Đất | Đang ở Trái Đất, chưa thấy tàu nào, nhưng tiêu đề lại nói "tàu của bạn". |
| Trang /journey (`j3.me.title`) | "Tàu của bạn" | Như trên. |
| Hệ Mặt Trời 3D (`j2.ship.solo`, `j2.ship.group`) | "Tàu của bạn", "Tàu nhóm {name}" | Chấp nhận được khi đã rời Trái Đất, chưa ổn ở chặng 1. |
| Bảng xếp hạng (`lb.chip`) | "Chíp: Tàu của bạn vừa bay tới vùng {zone}! 🚀" | Ở đây "vùng" là vùng điểm của bảng xếp hạng, không phải chặng. Dùng chữ "tàu" lẫn hai nghĩa. |
| Luật 03 và tài liệu 23 | "Mỗi người chơi… là một con tàu", "Chíp là robot hoa tiêu" | Người chơi **là** tàu, nhưng trên trang lại không có hình tàu. Hoa tiêu là robot, không có nhà, không có lý do để rời Trái Đất. |

Gốc của vấn đề: câu chuyện có **hành tinh** nhưng thiếu **nhân vật** và thiếu **phương tiện** người chơi nhìn thấy được.

## 3. Nhân vật: Chíp, chú cáo hoa tiêu

### Tính cách

- **Tò mò và hay hỏi "vì sao?"**: hợp vai dẫn chuyện khoa học (mây, gió, thuỷ triều).
- **Ấm áp, rủ rê, không thúc ép**: nói "mình cùng…", không nói "bạn phải…", không dùng câu gây áp lực (luật chống dark pattern).
- **Khéo tay**: thích sửa và lắp đồ. Chính Chíp đóng tàu Hạt Dẻ ở chặng 1.
- **Hay ngủ trưa**: dùng cho lời nhắc nghỉ, "Chíp đi ngủ rồi, mai chơi tiếp nhé".
- Xưng "mình", gọi người chơi là "bạn". Mỗi câu không quá 20 chữ (giữ luật tài liệu 23 mục 10).
- Không phải người ngoài hành tinh, không phép thuật, không lửa ma. Là một chú cáo đỏ Trái Đất thật, chỉ được nhân hoá để dẫn chuyện.

### Màu (7 màu chính và 1 màu đổ bóng)

| Tên | Mã | Dùng cho |
| --- | --- | --- |
| Cam lông | `#F97316` | Thân, đầu, đuôi |
| Kem | `#FFF7ED` | Mõm, má, bụng, chóp đuôi, trong tai, hai chấm lông mày |
| Nâu hạt dẻ | `#7C2D12` | Chóp tai, bàn chân, vỏ tàu |
| Xanh Chíp | `#2563EB` | Khăn quàng, khung cửa sổ tàu (cùng màu huy hiệu logo) |
| Vàng sao | `#FBBF24` | Ghim sao trên khăn, ánh sao trong mắt, vòng quỹ đạo tàu |
| San hô | `#FB7185` | Má hồng, miệng, lửa đẩy |
| Xanh đêm | `#1E1B4B` | Viền, mắt, mũi |
| (bóng) cam đậm | `#EA580C` | Dành cho bản động hoặc 3D sau này |

### Hình khối

- Tỉ lệ chibi: **đầu chiếm khoảng 60% chiều cao**, thân tròn nhỏ, tay chân là những đoạn tròn ngắn có bàn nâu. Nhờ vậy ở cỡ 40 px vẫn nhận ra mặt.
- Đầu tròn, phình thành **hai chỏm má** nhọn mềm ở dưới. Hai tai tam giác lớn có chóp nâu.
- **Mắt to màu xanh đêm, có ánh sao vàng 4 cánh**: giữ từ robot Chíp, nên người chơi cũ vẫn nhận ra "đôi mắt của Chíp".
- **Hai chấm kem trên lông mày** và **khăn xanh có ghim sao vàng**: hai dấu riêng của Game9K, không con cáo hoạt hình nào khác có.
- **Một đuôi xù lớn** có chóp kem, cong lên phía sau bên phải.

### Tư thế và biểu cảm (đã phác)

| Tệp (`docs/brand/chip-fox/`) | Dùng khi |
| --- | --- |
| `chip-chan-dung.svg` | Nút "Hỏi Chíp", ảnh đại diện trong chat, tin nhắn Điện thoại của Chíp |
| `chip-toan-than.svg` | Trang giới thiệu, trang Hành trình |
| `chip-vay-tay.svg` | Lời chào lần đầu, thông báo mới |
| `chip-chi-duong.svg` | Gợi ý "chơi game này tiếp", trang 404 ("lối này nè") |
| `chip-vui-mung.svg` | Xong chặng, nhận huy hiệu, thẻ chia sẻ |
| `chip-suy-nghi.svg` | Đang tìm game, câu đố khoa học, trang không có kết quả |
| `chip-ngu.svg` | Nhắc nghỉ, giới hạn giờ chơi của trẻ em, trang trống ban đêm |
| `tau-hat-de.svg` | Tàu khi không có người lái (trang Hành trình, bản đồ) |
| `chip-trong-tau.svg` | Thẻ Hành trình từ chặng 2, ảnh chia sẻ "đã tới …" |
| `chip-dong-tau.svg` | Thẻ Hành trình ở chặng 1 |

Biểu cảm ở mặt dùng chung 5 kiểu: cười (mặc định), vui (mắt cong), suy nghĩ (mắt nhìn lên), ngạc nhiên (mắt to, miệng tròn), ngủ (mắt nhắm). Năm kiểu này khớp với `mood` của `src/components/chat/mascot.tsx` (`vui`, `nghi`, `ngac-nhien`, `ngu`), nên khi thay hình, phần lời Hỏi Chíp không phải đổi.

### Dùng ở đâu, không dùng ở đâu

- **Dùng:** nút Hỏi Chíp, thẻ Hành trình, trang /journey, Điện thoại của Chíp, trang trống, trang 404, thông báo, ảnh chia sẻ, video quảng cáo.
- **Không dùng:** favicon và icon app (giữ huy hiệu 9K đã duyệt 18/12/2026; cáo ở 16 px không đọc được). Không đặt cáo trong lúc đang chơi game (luật P2, P7). Không làm "quà ngẫu nhiên có Chíp hiếm" (luật A2).

## 4. Câu chuyện liền mạch

> **Chíp là chú cáo nhỏ sống ở Trái Đất. Chíp và bạn cùng chơi game để góp XP, dùng XP chăm Trái Đất và đóng con tàu Hạt Dẻ. Trái Đất xong là tàu cất cánh: Mặt Trăng, Sao Hỏa… cho tới Mặt Trời.**

1. **Chặng 1 · Trái Đất: "Cùng Chíp đóng tàu Hạt Dẻ".** Mở cối xay gió, mây, mưa… như hiện nay. Ngoài ra, mỗi mốc XP (25%, 50%, 75%) gắn thêm một phần tàu trong vườn nhà Chíp: khung, cửa sổ, vòng quỹ đạo. Ở 100% là phim cất cánh 30 giây (tài liệu 23 mục 10). Nhờ vậy chữ "tàu" xuất hiện cùng lúc với hình tàu.
2. **Từ chặng 2:** tàu Hạt Dẻ bay. Ở mỗi chặng tàu **lắp thêm một món** để thích nghi, đúng với khoa học thật của hành tinh đó (chuyên gia kiểm câu chữ như mọi nội dung khác):

| Chặng | Tàu lắp thêm | Vì sao (khoa học thật) |
| --- | --- | --- |
| 2 Mặt Trăng | Chân đáp lò xo | Trọng lực chỉ bằng 1/6 Trái Đất, đáp nhẹ trên bụi |
| 3 Sao Hỏa | Bánh xe đi trên cát đỏ | Bề mặt đá bụi, có bão bụi |
| 4 Sao Kim | Lớp vỏ chịu nóng màu trắng | Khoảng 465 °C, mây axit dày |
| 5 Sao Thủy | Tấm che nắng | Gần Mặt Trời nhất |
| 6 Sao Mộc | Ăng-ten lớn | Không có mặt đất để đáp, tàu chỉ bay quanh |
| 7 Sao Thổ | Kính ngắm vành đai | Vành đai băng đá |
| 8 Sao Thiên Vương | Đèn pha nghiêng | Hành tinh quay nghiêng gần 98° |
| 9 Sao Hải Vương | Áo ấm cho Chíp | Gió mạnh nhất Hệ Mặt Trời, rất lạnh |
| 10 Mặt Trời | Kính lọc sáng | Không bao giờ nhìn thẳng Mặt Trời |

Các món này là **đồ trang trí tàu**, nhận khi xong chặng, không mua được, không ngẫu nhiên, không khoá lại.

3. **Tàu nhóm:** mỗi nhóm cũng có một tàu Hạt Dẻ, khác nhau ở màu cờ nhóm và tên nhóm trên thân tàu. Chíp ngồi lái tàu nào cũng được, vì Chíp là hoa tiêu của mọi tàu, giống luật hiện nay.

### Tên tàu (đề xuất 3, khuyến nghị số 1)

1. **Hạt Dẻ** (khuyến nghị): tàu có hình hạt dẻ (chóp nâu bóng, đáy kem như hạt dẻ thật), hợp màu cáo, hợp mùa đông ấm áp, trẻ con nhìn là hiểu. Dễ dịch: Chestnut, Castaña, マロン号, 栗子号, 밤톨호…
2. **Bong Bóng**: tàu tròn như bong bóng, vui tai, nhưng gợi cảm giác "dễ vỡ".
3. **Chạm Sao**: lấy từ ý tưởng logo "Ngôi sao chạm", nhưng trẻ nhỏ khó hiểu hơn.

### Câu chữ mới (đã làm thử ở thẻ trang chủ)

| Khoá | Chặng | Tiếng Việt | English |
| --- | --- | --- | --- |
| `j3.home.titleEarth` (mới) | 1 | Cùng Chíp đóng tàu Hạt Dẻ | Build the Chestnut ship with Chip |
| `j3.home.title` (sửa) | 2–10, vừa xong chặng, xong mùa | Chíp và bạn trên tàu Hạt Dẻ | You and Chip aboard the Chestnut |
| `j3.home.line` (giữ) | mọi chặng | Chặng 1/10 · Trái Đất | Stage 1/10 · Earth |

Đủ 12 ngôn ngữ trong `src/constants/i18n/*.ts`:

| | `j3.home.titleEarth` | `j3.home.title` |
| --- | --- | --- |
| vi | Cùng Chíp đóng tàu Hạt Dẻ | Chíp và bạn trên tàu Hạt Dẻ |
| en | Build the Chestnut ship with Chip | You and Chip aboard the Chestnut |
| es | Construye la nave Castaña con Chip | Tú y Chip a bordo de la Castaña |
| fr | Construis le vaisseau Châtaigne avec Chip | Toi et Chip à bord de la Châtaigne |
| it | Costruisci la nave Castagna con Chip | Tu e Chip a bordo della Castagna |
| pt | Construa a nave Castanha com o Chip | Você e o Chip a bordo da Castanha |
| ru | Строим корабль «Каштан» вместе с Чипом | Вы и Чип на корабле «Каштан» |
| ja | チップとマロン号をつくろう | チップといっしょにマロン号で |
| ko | 칩과 함께 밤톨호 만들기 | 칩과 함께 밤톨호를 타고 |
| zh | 和 Chip 一起造栗子号 | 和 Chip 一起乘坐栗子号 |
| hi | Chip के साथ चेस्टनट यान बनाएँ | Chip के साथ चेस्टनट यान पर |
| ar | ابنِ مركبة الكستناء مع تشيب | أنت وتشيب على متن مركبة الكستناء |

Các chỗ còn lại, sửa ở bước 3 của kế hoạch nếu được duyệt:

- `j3.me.title` "Tàu của bạn" → "Tàu Hạt Dẻ của bạn và Chíp".
- `j2.ship.solo` → "Tàu Hạt Dẻ của bạn". `j2.ship.group` giữ "Tàu nhóm {name}".
- `lb.chip` → "Chíp: Bạn vừa lên vùng {zone}! 🚀" (bỏ chữ "tàu" ở bảng xếp hạng cho khỏi lẫn với Hành trình).
- Luật 03 và tài liệu 23: "Chíp là **chú cáo** hoa tiêu", thêm đoạn "chặng 1 đóng tàu Hạt Dẻ".

## 5. Robot Chíp hiện tại: đổi hẳn hay giữ làm trợ lý trên tàu?

| | A. Đổi hẳn sang cáo (khuyến nghị) | B. Cáo là Chíp, robot thành trợ lý trên tàu |
| --- | --- | --- |
| Tên gọi | Một Chíp duy nhất, đúng luật "một người dẫn chuyện" | Phải đặt tên mới cho robot (vd "Bíp") và chia ai nói câu nào |
| Câu chữ cũ "Chíp nói…", "Hỏi Chíp" | Giữ nguyên | Giữ nguyên, nhưng người cũ dễ hỏi "robot Chíp đâu?" |
| Trẻ em | Dễ nhớ, một nhân vật | Hai nhân vật, khó nhớ hơn |
| Di sản robot | Mắt sao vàng, khăn xanh Chíp và vòng quỹ đạo vàng trên tàu đều lấy từ robot, nên người cũ vẫn thấy quen | Giữ nguyên hình robot |
| Công sức | Thay 1 component (`Mascot`) là đổi khắp nơi | Thay hình và viết thêm lời cho nhân vật thứ hai |

**Khuyến nghị: phương án A.** Chíp từ nay là chú cáo. Robot hành tinh xanh không còn là nhân vật, nhưng các nét của nó sống tiếp trên tàu Hạt Dẻ: vòng quỹ đạo vàng có hai chấm "cùng nhau", ngôi sao vàng trên ăng-ten, ánh sao trong mắt Chíp. Câu chuyện gọn: một chú cáo, một con tàu, mười chặng.

## 6. Kế hoạch triển khai

| Bước | Việc | SQL? |
| --- | --- | --- |
| 1 (PR này) | Tài liệu này, bộ ảnh phác `docs/brand/chip-fox/`, mã vẽ `tools/brand/chip-fox/`, bản thử thẻ trang chủ (ảnh và 2 câu mới × 12 ngôn ngữ) | Không |
| 2 | Chủ dự án duyệt: hình Chíp (sửa theo góp ý), tên tàu, phương án A/B | — |
| 3 | Thay `src/components/chat/mascot.tsx` bằng Chíp cáo (giữ API `mood`, `talking`, `mouthOpen`; thở và chớp mắt; giữ tĩnh khi người dùng chọn giảm chuyển động). Mọi nơi dùng `Mascot`/`ChipAvatar` đổi theo: nút Hỏi Chíp, chat, Điện thoại của Chíp, truyện nhóm, xưởng hành tinh. Sửa các câu "tàu" ở mục 4 cho 12 ngôn ngữ | Không |
| 4 | Trang /journey: hình tàu Hạt Dẻ theo mốc 25/50/75/100% ở chặng 1, phim cất cánh, món lắp thêm mỗi chặng (tính từ `JourneyStage.completedAt` đã có) | **Không cần.** Phần tàu và món lắp suy ra từ chặng và % đã lưu |
| 5 | Ảnh chia sẻ "đã tới …" có Chíp trong tàu, trang 404 và trang trống có Chíp | Không |
| 6 | Cập nhật luật 03, tài liệu 23 và 31, kịch bản `docs/video/` (Chíp cáo) | Không |
| (tuỳ chọn) | Nếu sau này cho nhóm **tự đặt tên tàu** thì cần thêm một cột tên tàu nhóm. Gom thành một migration, test bằng `npm run test:db` trên PGlite, **không áp lên Supabase**: phiên PM xin duyệt | Có, chỉ khi được duyệt |

PR này **không có SQL**.

## 7. Chủ dự án cần quyết

1. Hình Chíp cáo ở bản phác 1 có ổn không? Cần sửa gì (tai, đuôi, khăn, mặt)?
2. Tên tàu: **Hạt Dẻ** (khuyến nghị), Bong Bóng hay Chạm Sao?
3. Phương án **A** (đổi hẳn sang cáo, khuyến nghị) hay **B** (giữ robot làm trợ lý)?
4. Có cho chặng 1 gắn từng phần tàu theo mốc 25/50/75% không?

## Phụ lục: tệp

- Mã vẽ: `tools/brand/chip-fox/make.cjs`, bảng duyệt: `tools/brand/chip-fox/board.cjs`. Chạy `node tools/brand/chip-fox/make.cjs --board` (cần Playwright, không gọi mạng).
- Ảnh phác: `docs/brand/chip-fox/*.svg`. Bảng duyệt: `board-sang.png`, `board-toi.png`, `board-nho.png` (cỡ 40 và 64 px, nền sáng và tối).
- Hình cho thẻ thử: `public/brand/chip-fox/the-tram-1.svg` (chặng 1), `the-dang-bay.svg` (từ chặng 2). Mỗi hình khoảng 5–7 kB, chỉ tải cùng thẻ Hành trình.
- Ảnh chụp thẻ trên trang: `docs/brand/chip-fox/the-trang-chu-*.png`.
