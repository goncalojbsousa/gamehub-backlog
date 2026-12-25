# 41 · Linh vật ChipFox và bộ phương tiện 9KShip, 9KCar, xe ủi tuyết (đề xuất, chờ duyệt)

Ngày: 19/12/2026. Trạng thái: **đã duyệt** (chủ dự án 19/12/2026): phương án A, Chip là chú cáo ở mọi nơi; tên xe ủi tuyết là **9KPlow**; **ChipFox chỉ là tên thương hiệu của linh vật**, không phải tên phương tiện nào. Đã làm: thẻ Hành trình trên trang chủ; ảnh Chip cáo ở Hỏi Chip và mọi chỗ dùng `Mascot`/`ChipAvatar`; câu chữ "robot" đổi thành "chú cáo" ở 12 ngôn ngữ; Họ nhà Cún ở cuối `/chip` và trang `/chip/family` (tài liệu 42).

Tài liệu đi kèm:

- Họ nhà Cún (gia phả của ChipFox): [`42-ho-nha-cun.md`](42-ho-nha-cun.md)
- Nghiên cứu mã nguồn mở cho linh vật và cây gia phả: [`docs/research/linh-vat-chip-open-source.md`](../research/linh-vat-chip-open-source.md)

## 0. Chủ dự án yêu cầu (19/12/2026, nguyên văn đã sửa chính tả nhẹ)

> "Tàu của bạn, Hành trình hệ mặt trời. Như vậy rất là khó hiểu. Tàu của bạn, trong khi xuyên suốt câu chuyện này chỉ mới có hành tinh thuộc hệ mặt trời, chưa có tàu của bạn. Và tôi cũng muốn bạn xây dựng một nhân vật hình giống con cáo trong game ủi tuyết, làm linh vật cho toàn bộ Game9K. Con cáo này có thể tên là Chip, nó sẽ lên một tàu vũ trụ. Rồi sau khi Trái Đất xây dựng xong, nó có thể đi du lịch liên hành tinh khác như Mặt Trăng và các hành tinh khác. Bạn đề xuất cho tôi."

Góp ý thêm trong ngày:

- "9kCar, 9KShip giống như SpaceShip của Elon Musk."
- "Xe ủi tuyết của Chip nữa. ChipFox"
- "Hãy nghiên cứu thêm open source để làm Linh Vật Chip cho hiệu quả hơn."
- "Hệ gia phả cho Linh Vật cún Chip ông bà, bố mẹ, anh chị em, cháu." Sau đó chủ dự án chốt: "Họ nhà Cún và dùng hình phiên đó đang design đẹp đó" (xem tài liệu 42).

## 1. Con cáo trong game Xe ủi tuyết: nguồn gốc và giấy phép

Đã kiểm tra repo `xuankhanh1612/3D-Cozy-Snow-Plow-Game` (bản 17/12/2026):

| Câu hỏi | Kết quả |
| --- | --- |
| Có tệp mô hình 3D (`.glb`, `.gltf`, `.fbx`, `.obj`) hay ảnh không? | **Không.** Repo chỉ có 16 tệp mã. |
| Có tải tài sản từ ngoài (Sketchfab, Quaternius, Kenney, Poly Pizza…) không? | **Không.** Thứ duy nhất tải từ ngoài là thư viện three.js r128 từ cdnjs. |
| Con cáo được làm thế nào? | Nhân vật **"Kon-Chan"** được dựng bằng khối hình học three.js (cầu, nón, trụ) viết thẳng trong `index.html` (khoảng dòng 6092–7740). Mã tự viết, có lẽ sinh bằng Google AI Studio (`metadata.json`: "Remix 3D Cozy Snow Plow Game"). |
| Giấy phép | Repo **không có tệp LICENSE**. Chỉ `src/App.tsx` (tệp rỗng của mẫu AI Studio) mang dòng `SPDX-License-Identifier: Apache-2.0`. Tác giả commit là chủ dự án. |

**Kết luận:** con cáo **không phải tài sản bên thứ ba**. Nó là mã trong repo của chủ dự án, nên không vướng giấy phép ngoài. Dù vậy, **không lấy hình Kon-Chan làm linh vật**, vì nhân vật này mâu thuẫn với luật đã duyệt:

- Kon-Chan là **cáo thần kitsune** "Shrine-Pilot", đeo **chuông Thần đạo** (`shintoBell`), có **"quả cầu linh hồn"** và chiêu "Foxfire" (lửa ma). Điều này vi phạm luật A6 (gắn với một tôn giáo) và A8 (chuyện siêu nhiên).
- Kon-Chan **không có mắt** (mã ghi "ZERO eyes!"), nên không thể hiện được cảm xúc mà một người dẫn chuyện cần.
- Phong cách anime kiểu Nhật (tên "-Chan", chuông, đèn đá) lệch với bộ nhận diện Game9K.

Vì vậy **ChipFox được vẽ mới hoàn toàn bằng mã** (`tools/brand/chip-fox/make.cjs`). Từ Kon-Chan chỉ giữ tinh thần "cáo cam dễ thương, thân thiện, hợp mùa đông", không giữ hình khối, đường nét hay chi tiết nào. ChipFox cũng được thiết kế để **không giống** Fox McCloud (không mũ phi công, kính, áo khoác), Tails (một đuôi, không màu vàng), Nick Wilde (không áo sơ mi, cà vạt) và logo Firefox (không ôm quả cầu, không đuôi lửa).

**Việc sau (cần chủ dự án duyệt, phiên này không sửa repo game):** muốn game Xe ủi tuyết dùng đúng ChipFox thì phải thay mô hình Kon-Chan trong game bằng ChipFox 3D dựng từ bản phác này. Đường làm 3D có ở tài liệu nghiên cứu, mục 3. Khi thay cũng bỏ chuông Thần đạo, quả cầu linh hồn và tên chiêu "Foxfire" cho đúng luật A6 và A8.

## 2. Chỗ nào đang gây khó hiểu

| Chỗ | Câu hiện tại | Vấn đề |
| --- | --- | --- |
| Thẻ trang chủ (`j3.home.title`) | "Tàu của bạn · Hành trình Hệ Mặt Trời" + ảnh quả Trái Đất | Đang ở Trái Đất, không thấy tàu nào, nhưng lại nói "tàu của bạn". |
| Trang /journey (`j3.me.title`) | "Tàu của bạn" | Như trên. |
| Hệ Mặt Trời 3D (`j2.ship.solo`, `j2.ship.group`) | "Tàu của bạn", "Tàu nhóm {name}" | Ổn khi đã rời Trái Đất, chưa ổn ở chặng 1. |
| Bảng xếp hạng (`lb.chip`) | "Chip: Tàu của bạn vừa bay tới vùng {zone}! 🚀" | "Vùng" ở đây là vùng điểm của bảng xếp hạng, không phải chặng: chữ "tàu" bị dùng với hai nghĩa. |
| Luật 03 và tài liệu 23 | "Mỗi người chơi… là một con tàu", "Chip là robot hoa tiêu" | Người chơi **là** tàu, nhưng trên trang không có hình tàu. Hoa tiêu là robot, không có nhà, không có lý do để rời Trái Đất. |

Gốc của vấn đề: câu chuyện có **hành tinh** nhưng thiếu **nhân vật** và thiếu **phương tiện** người chơi nhìn thấy được.

## 3. Tên: ChipFox và Chip

### Quy tắc dùng tên

| Viết | Khi nào | Ví dụ |
| --- | --- | --- |
| **ChipFox** | Tên thương hiệu và tên đầy đủ: logo chữ, tiêu đề trang giới thiệu, ảnh chia sẻ, video, tài liệu thương hiệu, metadata ảnh (`alt`) lần đầu xuất hiện, hàng hoá sau này | "Gặp ChipFox, linh vật của Game9K" |
| **Chip** (cả 12 ngôn ngữ) | Mọi câu chữ người chơi đọc hằng ngày: lời thoại, nút, thông báo, Hành trình. Luôn là chữ Latin "Chip", không dấu, không dịch, không phiên âm (quyết định 19/12/2026, luật P12 trong [docs/quy-tac/01-san-pham.md](../quy-tac/01-san-pham.md)) | "Hỏi Chip chơi gì", "Build Earth with Chip", "Chipと地球をつくろう", "Chip과 함께", "вместе с Chip", "ابنِ الأرض مع Chip" |

- "Chip" cũng **giữ nguyên chữ Latin ở cả 12 ngôn ngữ**: không viết "Chíp", không phiên âm (奇普, チップ, 칩, Чип, चिप, تشيب). Viết hoa toàn bộ là "CHIP". Tiếng Nga không biến cách ("у Chip", "с Chip"); tiếng Hàn dùng trợ từ cho âm cuối phụ âm (Chip이, Chip과, Chip에게).
- "ChipFox" **giữ nguyên chữ Latin ở cả 12 ngôn ngữ**, không dịch và không phiên âm (giống "9KShip"). Viết liền, C và F hoa. Không viết "Chip Fox", "Chipfox" hay "CHIPFOX".
- Không ghép "ChipFox" với tên công ty hay sản phẩm khác.

### Kiểm tra trùng tên (19/12/2026)

Đã tìm trên web và cơ sở nhãn hiệu Mỹ (Justia, USPTO): **không thấy nhãn hiệu, sản phẩm hay nhân vật nổi tiếng nào tên "ChipFox".** Có vài tên gần giống: "CHICKYFOX" (đơn nộp 10/2025, đồ văn phòng phẩm), "KIPFOX" (quần áo), "CHIP" (hình con linh miêu chơi golf). Những tên này khác chữ, khác ngành, khác hình. Còn "Chip 'n' Dale" của Disney là hai con sóc chuột, không trùng với tên ghép "ChipFox".

Đây chỉ là tra nhanh, **không thay cho tra cứu của luật sư**. Trước khi in hàng hoá hay đăng ký, nên tra Cục Sở hữu trí tuệ Việt Nam (IP Việt Nam) và WIPO Global Brand Database ở nhóm 9, 28, 41.

## 4. Nhân vật: ChipFox, chú cáo hoa tiêu

### Tính cách

- **Tò mò và hay hỏi "vì sao?"**: hợp vai dẫn chuyện khoa học (mây, gió, thuỷ triều).
- **Ấm áp, rủ rê, không thúc ép**: nói "mình cùng…", không nói "bạn phải…", không dùng câu gây áp lực (luật chống dark pattern).
- **Khéo tay, mê lái xe**: lái 9KCar, lái xe ủi tuyết, phụ bố đóng 9KShip.
- **Hay ngủ trưa**: dùng cho lời nhắc nghỉ, "Chip đi ngủ rồi, mai chơi tiếp nhé".
- Xưng "mình", gọi người chơi là "bạn". Mỗi câu không quá 20 chữ (giữ luật tài liệu 23 mục 10).
- Không phải người ngoài hành tinh, không phép thuật, không lửa ma. Là một chú cáo đỏ Trái Đất thật, chỉ được nhân hoá để dẫn chuyện.

### Màu (7 màu chính và 1 màu đổ bóng)

| Tên | Mã | Dùng cho |
| --- | --- | --- |
| Cam lông | `#F97316` | Thân, đầu, đuôi; mũi tàu và sọc trên xe |
| Kem | `#FFF7ED` | Mõm, má, bụng, chóp đuôi, trong tai, hai chấm lông mày |
| Nâu | `#7C2D12` | Chóp tai, bàn chân |
| Xanh Chip | `#2563EB` | Khăn quàng, thân 9KCar và xe ủi, cánh 9KShip (cùng màu huy hiệu logo) |
| Vàng sao | `#FBBF24` | Ghim sao trên khăn, ánh sao trong mắt, sao trên ăng-ten, lưỡi ủi |
| San hô | `#FB7185` | Má hồng, miệng, lửa đẩy |
| Xanh đêm | `#1E1B4B` | Viền, mắt, mũi |
| (bóng) cam đậm | `#EA580C` | Dành cho bản động hoặc 3D |

Phương tiện dùng thêm màu thép `#E2E8F0`/`#CBD5E1` và xám `#64748B`.

### Hình khối

- Tỉ lệ chibi: **đầu chiếm khoảng 60% chiều cao**, thân tròn nhỏ, tay chân là những đoạn tròn ngắn có bàn nâu. Nhờ vậy ở cỡ 40 px vẫn nhận ra mặt.
- Đầu tròn, phình thành **hai chỏm má** nhọn mềm ở dưới. Hai tai tam giác lớn có chóp nâu.
- **Mắt to màu xanh đêm, có ánh sao vàng 4 cánh**: giữ từ robot Chip, nên người chơi cũ vẫn nhận ra "đôi mắt của Chip".
- **Hai chấm kem trên lông mày** và **khăn xanh có ghim sao vàng**: hai dấu riêng của Game9K.
- **Một đuôi xù lớn** có chóp kem.

### Tư thế, biểu cảm và phương tiện (đã phác)

Ảnh duyệt: `docs/brand/chip-fox/board-sang.png`, `board-toi.png`, `board-nho.png` (cỡ 40 và 64 px).

| Tệp (`docs/brand/chip-fox/`) | Dùng khi |
| --- | --- |
| `chip-chan-dung.svg` | Nút "Hỏi Chip", ảnh đại diện trong chat, tin nhắn Điện thoại của Chip |
| `chip-toan-than.svg` | Trang giới thiệu, trang Hành trình |
| `chip-vay-tay.svg` | Lời chào lần đầu, thông báo mới |
| `chip-chi-duong.svg` | Gợi ý "chơi game này tiếp", trang 404 ("lối này nè") |
| `chip-vui-mung.svg` | Xong chặng, nhận huy hiệu, thẻ chia sẻ |
| `chip-suy-nghi.svg` | Đang tìm game, câu đố khoa học, trang không có kết quả |
| `chip-ngu.svg` | Nhắc nghỉ, giới hạn giờ chơi của trẻ em, trang trống ban đêm |
| `9kship.svg`, `chip-trong-9kship.svg`, `chip-lai-9kcar.svg`, `chip-lai-xe-ui-tuyet.svg`, `chip-chang-1-trai-dat.svg` | **Bản tạm** cho thẻ thử; sẽ thay bằng bản vẽ của phiên phương tiện (mục 5) |

Biểu cảm ở mặt dùng chung 5 kiểu: cười (mặc định), vui (mắt cong), suy nghĩ (mắt nhìn lên), ngạc nhiên (mắt to, miệng tròn), ngủ (mắt nhắm). Năm kiểu này khớp với `mood` của `src/components/chat/mascot.tsx` (`vui`, `nghi`, `ngac-nhien`, `ngu`), nên khi thay hình, phần lời Hỏi Chip không phải đổi.

### Dùng ở đâu, không dùng ở đâu

- **Dùng:** nút Hỏi Chip, thẻ Hành trình, trang /journey, Điện thoại của Chip, trang trống, trang 404, thông báo, ảnh chia sẻ, video quảng cáo.
- **Không dùng:** favicon và icon app (giữ huy hiệu 9K đã duyệt 18/12/2026; cáo ở 16 px không đọc được). Không đặt cáo trong lúc đang chơi game (luật P2, P7). Không làm "quà ngẫu nhiên có Chip hiếm" (luật A2).

## 5. Bộ phương tiện của Chip

> **Bản vẽ phương tiện do phiên phương tiện làm** (nhánh `claude/9kship-art`, PM giao ngày 19/12/2026 sau khi chủ dự án chê bản tàu đầu còn thô). Hình 9KShip, 9KCar và xe ủi tuyết trong `docs/brand/chip-fox/` của PR này chỉ là **bản tạm** để thẻ thử có hình. Khung hình, điểm neo (`ANCHOR`, `DECAL_AT` cho Garage của Chip, tài liệu 44) sẽ ghi theo bản vẽ của phiên đó.

Tên phương tiện **giữ nguyên ở cả 12 ngôn ngữ**, không dịch. Chủ dự án đã chọn tên **9KShip** cho tàu.

| Tên | Là gì | Dùng ở |
| --- | --- | --- |
| **9KShip** | Tàu vũ trụ tái sử dụng, thiết kế riêng của Game9K | Bay giữa các chặng |
| **9KCar** | Xe tự hành 6 bánh, có chỗ cho Chip ngồi | Trái Đất; đáp xuống hành tinh nào thì thả ra khám phá. Trong Garage của Chip: nhận khi xong chặng 2 (tài liệu 44) |
| **9KPlow** (xe ủi tuyết) | Xe ủi nhỏ có Chip ngồi lái | Game "Xe ủi tuyết", sự kiện mùa đông |

**Tên cho xe ủi tuyết:** chủ dự án đã chọn **9KPlow**. Các tên đã cân nhắc:

1. **9KPlow** (**chủ dự án chọn, 19/12/2026**): cùng kiểu với 9KShip và 9KCar, ngắn, "plow" là từ quốc tế chỉ xe ủi.
2. **9KSnow**: dễ hiểu hơn với trẻ nhỏ, nhưng là tên chất liệu, không phải tên xe.
3. **9KDozer**: gợi xe ủi nói chung, mất nét "mùa đông".

**Hướng thiết kế 9KShip** (để phiên phương tiện theo):

- Cảm hứng từ tàu tái sử dụng hiện đại, thân thép bóng, sọc cam màu Chip, chữ "9K" trên thân, cửa sổ tròn thấy Chip ngồi trong.
- Không chép hình dáng nhận diện của tàu thật nào. Không dùng tên, logo hay chữ của công ty nào. Trong trang và tài liệu công khai không nhắc tên người thật.
- **Không có dáng đĩa bay hay vành tròn quanh thân**, vì dễ bị hiểu là UFO (luật A8). Vì lý do này, bản tàu tròn có vành của bản phác 1 đã bị gỡ khỏi PR.

**Tên tàu đã cân nhắc rồi bỏ:** Bong Bóng (gợi cảm giác dễ vỡ), Chạm Sao (trẻ nhỏ khó hiểu), và một tên gắn với bản tàu tròn có vành vừa gỡ.

## 6. Câu chuyện liền mạch

> **ChipFox là chú cáo nhỏ sống ở Trái Đất. Chip và bạn cùng chơi game để góp XP và cùng xây Trái Đất. Chip lái 9KCar đi khắp nơi, còn 9KShip chờ trên bệ. Xây xong Trái Đất thì cả hai lên 9KShip, bay tới Mặt Trăng, thả 9KCar xuống khám phá, rồi đi tiếp tới Mặt Trời.**

Bảng món lắp theo chặng dưới đây **lấy theo tài liệu 44** (Hệ vật phẩm của Chip, PR #192, mục 3.2), là bảng chuẩn PM chốt ngày 19/12/2026.

1. **Chặng 1 · Trái Đất: "Cùng Chip xây Trái Đất".** Mở cối xay gió, mây, mưa… như hiện nay. Chip lái 9KCar tới từng chỗ vừa mở. Cùng lúc, thân 9KShip được đóng dần theo mốc XP của chặng:

| Mốc | Món |
| --- | --- |
| 25% | Khung tàu |
| 50% | Vỏ thân |
| 75% | Động cơ |
| 100% | Mũi tàu, rồi phim cất cánh 30 giây (tài liệu 23 mục 10) |

2. **Chặng 2 đến 10:** mỗi chặng 9KShip lắp thêm một món, đúng khoa học thật (chuyên gia kiểm câu chữ như mọi nội dung khác):

| Chặng | Món | Vì sao |
| --- | --- | --- |
| 2 Mặt Trăng | Chân đáp lò xo | Trọng lực bằng 1/6 Trái Đất; đế rộng để không lún bụi |
| 3 Sao Hỏa | Dù hãm | Không khí rất loãng; tàu đáp bung dù rồi bật động cơ |
| 4 Sao Kim | Khiên nhiệt | Mặt đất khoảng 465 °C |
| 5 Sao Thủy | Tấm che nắng | Gần Mặt Trời nhất |
| 6 Sao Mộc | Cánh pin Mặt Trời | Nắng chỉ khoảng 1/25 Trái Đất |
| 7 Sao Thổ | Ăng-ten chảo | Tin nhắn về Trái Đất mất hơn một giờ |
| 8 Sao Thiên Vương | Đèn pha | Trục nghiêng khoảng 98°; mỗi cực có hàng chục năm đêm |
| 9 Sao Hải Vương | Chăn cách nhiệt vàng | Rất lạnh; tàu thật cũng quấn chăn nhiều lớp |
| 10 Mặt Trời | Kính lọc sáng | Không bao giờ nhìn thẳng Mặt Trời |

Các món này là **đồ trang trí**, nhận khi xong chặng, không mua được, không ngẫu nhiên, không khoá lại. Bánh xe thuộc về 9KCar, không lắp lên tàu.

3. **Tàu nhóm:** mỗi nhóm cũng có một 9KShip, khác nhau ở màu cờ nhóm và tên nhóm trên thân tàu. Chip là hoa tiêu của mọi tàu, giống luật hiện nay.
4. **Xe ủi tuyết** không nằm trên đường 10 chặng. Nó thuộc mùa đông trên Trái Đất (đồ trang trí theo mùa, luật 03) và game "Xe ủi tuyết".

### Câu chữ mới (đã làm thử ở thẻ trang chủ)

| Khoá | Chặng | Tiếng Việt |
| --- | --- | --- |
| `j3.home.titleEarth` (mới) | 1 | Cùng Chip xây Trái Đất |
| `j3.home.title` (sửa) | 2–10, vừa xong chặng, xong mùa | Chip và bạn trên 9KShip |
| `j3.home.line` (giữ) | mọi chặng | Chặng 1/10 · Trái Đất |

Thẻ đọc từ trên xuống thành "Cùng Chip xây Trái Đất · Chặng 1/10 · Trái Đất", hoặc "Chip và bạn trên 9KShip · Chặng 2/10 · Mặt Trăng". Câu ngắn, không cắt chữ ở 390 px.

Đủ 12 ngôn ngữ trong `src/constants/i18n/*.ts`:

| | `j3.home.titleEarth` | `j3.home.title` |
| --- | --- | --- |
| vi | Cùng Chip xây Trái Đất | Chip và bạn trên 9KShip |
| en | Build Earth with Chip | You and Chip aboard 9KShip |
| es | Construye la Tierra con Chip | Tú y Chip a bordo de la 9KShip |
| fr | Construis la Terre avec Chip | Toi et Chip à bord du 9KShip |
| it | Costruisci la Terra con Chip | Tu e Chip a bordo della 9KShip |
| pt | Construa a Terra com o Chip | Você e o Chip a bordo da 9KShip |
| ru | Строим Землю вместе с Chip | Вы и Chip на борту 9KShip |
| ja | Chipと地球をつくろう | Chipといっしょに 9KShip で |
| ko | Chip과 함께 지구 만들기 | Chip과 함께 9KShip을 타고 |
| zh | 和 Chip 一起建设地球 | 和 Chip 一起乘坐 9KShip |
| hi | Chip के साथ पृथ्वी बनाएँ | Chip के साथ 9KShip पर |
| ar | ابنِ الأرض مع Chip | أنت وChip على متن 9KShip |

Các chỗ còn lại, sửa ở bước 3 của kế hoạch nếu được duyệt:

- `j3.me.title` "Tàu của bạn" → "9KShip của bạn và Chip".
- `j2.ship.solo` → "9KShip của bạn". `j2.ship.group` → "9KShip nhóm {name}".
- `lb.chip` → "Chip: Bạn vừa lên vùng {zone}! 🚀" (bỏ chữ "tàu" ở bảng xếp hạng cho khỏi lẫn với Hành trình).
- Luật 03 và tài liệu 23: "ChipFox (Chip) là **chú cáo** hoa tiêu", thêm đoạn 9KCar ở chặng 1, 9KShip từ chặng 2.

## 7. Robot Chip hiện tại: đổi hẳn hay giữ làm trợ lý?

| | A. Đổi hẳn sang cáo (khuyến nghị) | B. Cáo là Chip, robot thành trợ lý trên tàu |
| --- | --- | --- |
| Tên gọi | Một Chip duy nhất, đúng luật "một người dẫn chuyện" | Phải đặt tên mới cho robot và chia ai nói câu nào |
| Câu chữ cũ "Chip nói…", "Hỏi Chip" | Giữ nguyên | Giữ nguyên, nhưng người cũ dễ hỏi "robot Chip đâu?" |
| Trẻ em | Dễ nhớ, một nhân vật (cộng Họ nhà Cún ở tài liệu 42) | Thêm một nhân vật nữa |
| Di sản robot | Mắt sao vàng, khăn xanh Chip, sao trên ăng-ten 9KShip và 9KCar đều lấy từ robot, nên người cũ vẫn thấy quen | Giữ nguyên hình robot |
| Công sức | Thay một component (`Mascot`) là đổi khắp nơi | Thay hình và viết thêm lời cho nhân vật thứ hai |

**Đã chọn phương án A (chủ dự án 19/12/2026).** Từ nay Chip là chú cáo ChipFox. Robot hành tinh xanh không còn là nhân vật, nhưng các nét của nó sống tiếp trên Chip và các phương tiện.

## 8. Kế hoạch triển khai

| Bước | Việc | SQL? |
| --- | --- | --- |
| 1 (PR này) | Tài liệu 41, 42 và bài nghiên cứu; bộ ảnh phác `docs/brand/chip-fox/` (Chip, 3 phương tiện bản tạm, 10 nhân vật Họ nhà Cún, sơ đồ gia phả); mã vẽ `tools/brand/chip-fox/`; bản thử thẻ trang chủ (ảnh và 2 câu mới × 12 ngôn ngữ) | Không |
| 2 | Chủ dự án duyệt: hình ChipFox, tên xe ủi tuyết, phương án A/B, gia phả | — |
| 3 | Thay `src/components/chat/mascot.tsx` bằng ChipFox SVG nội tuyến có hoạt hình CSS (theo kết luận bài nghiên cứu; giữ API `mood`, `talking`, `mouthOpen`; giữ tĩnh khi người dùng chọn giảm chuyển động; dưới 30 kB). Mọi nơi dùng `Mascot`/`ChipAvatar` đổi theo. Sửa các câu "tàu" ở mục 6 cho 12 ngôn ngữ | Không |
| 4 | Trang /journey: 9KCar ở chặng 1, phim cất cánh, món lắp thêm mỗi chặng (tính từ `JourneyStage.completedAt` đã có) | **Không cần.** Suy ra từ chặng và % đã lưu |
| 5 | Ảnh chia sẻ "đã tới …" có Chip trong 9KShip; trang 404 và trang trống có Chip; trang gia phả (tài liệu 42) | Không |
| 6 | Cập nhật luật 03, tài liệu 23 và 31, kịch bản `docs/video/` | Không |
| 7 (việc sau) | Thay Kon-Chan trong game Xe ủi tuyết bằng ChipFox 3D lái 9KPlow (repo game, cần duyệt riêng) | Không |
| (tuỳ chọn) | Nếu sau này cho nhóm **tự đặt tên 9KShip** thì cần thêm một cột tên tàu nhóm. Gom thành một migration, test bằng `npm run test:db` trên PGlite, **không áp lên Supabase**: phiên PM xin duyệt | Có, chỉ khi được duyệt |

PR này **không có SQL**.

## 9. Quyết định của chủ dự án (19/12/2026)

1. Hình ChipFox: giữ nét vẽ bản phác 1 (dáng cáo, má tròn, hai chấm lông mày, khăn xanh ghim sao).
2. Tên tàu: **9KShip**. Bản vẽ phương tiện do phiên phương tiện làm.
3. Tên xe ủi tuyết: **9KPlow**. ChipFox chỉ là tên thương hiệu linh vật.
4. Phương án **A**: Hỏi Chip và mọi chỗ khác dùng chú cáo, bỏ robot hành tinh.
5. Họ nhà Cún: duyệt 10 nhân vật, hiện ở cuối `/chip` và trang `/chip/family` (tài liệu 42).
6. Thay Kon-Chan trong game Xe ủi tuyết: đã làm ở PR #189.

## Phụ lục: tệp

- Mã vẽ: `tools/brand/chip-fox/make.cjs`. Bảng duyệt: `tools/brand/chip-fox/board.cjs`. Chạy `node tools/brand/chip-fox/make.cjs --board` (cần Playwright, không gọi mạng).
- Ảnh phác: `docs/brand/chip-fox/*.svg`, `docs/brand/chip-fox/gia-pha/*.svg`. Bảng duyệt: `board-sang.png`, `board-toi.png`, `board-nho.png`, `gia-pha/board.png`, `gia-pha/so-do.png`.
- Hình cho thẻ thử: `public/brand/chip-fox/card-stage-1.svg` (chặng 1, khoảng 7 kB) và `card-flying.svg` (từ chặng 2, khoảng 5 kB). Chỉ tải cùng thẻ Hành trình.
- Ảnh chụp thẻ trên trang: `docs/brand/chip-fox/the-trang-chu-*.png`.
