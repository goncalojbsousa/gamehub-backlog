# Cốt truyện Game9K: Đa vũ trụ 9K

> **17/12/2026:** mạch "Chíp tìm 9 mảnh ký ức" (mục 1, 3, 4) được thay bằng **Hành trình Hệ Mặt Trời**, 10 chặng cố định, ở [tài liệu 23](23-hanh-trinh-he-mat-troi.md). Chỗ nào hai tài liệu khác nhau thì theo tài liệu 23.

> Bản đề xuất, 16/12/2026. Chưa code. Phần nào cần đổi database sẽ làm thành một migration riêng, theo đúng CLAUDE.md.
>
> Cập nhật cùng ngày: tài liệu 11 bổ sung số liệu về nhu cầu game thủ, "Bản sắc hành tinh" do người chơi tự tạo, và cấu trúc truyện ba tầng luôn mở. Chỗ nào hai tài liệu khác nhau thì theo tài liệu 11.

## 1. Một câu

**Chíp, robot hoa tiêu của Trạm 9K, bị vỡ thành 9 mảnh ký ức rơi khắp Đa vũ trụ 9K. Mỗi game bạn chơi thắp lại một chút ánh sáng, giúp Chíp tìm lại ký ức. Mỗi nhóm bạn, mỗi gia đình là một hành tinh nhỏ do chính các bạn cùng vun đắp.**

Vì sao câu chuyện này hợp với Game9K:

- **Không phải viết lại game.** Game9K là kho game HTML5 rời. Câu chuyện là lớp nằm *bên trên* các game, như Plot của Neopets, đảo của Poptropica hay huy hiệu của Kongregate. Người chơi vẫn chơi game của chúng ta, chỉ có thêm lý do để quay lại.
- **Dùng lại thứ đã có:** thử thách ngày, chuỗi ngày, XP, huy hiệu, sự kiện Giáng Sinh và Tết, nhóm bạn, nhóm gia đình, Chíp.
- **Hợp với Việt Nam và với gia đình:** Ngũ Hành, 12 Con Giáp, Tết, Trung Thu đã có sẵn trong 35 giao diện của Terrarium.
- **Sạch:** không quay thưởng, không hộp quà ngẫu nhiên, không tiền ảo mua bán được, không NFT.

## 2. Thế giới

### 2.1 Bản đồ XYZ

- **(0, 0, 0) là Trạm 9K**, trung tâm của cả cổng game và nhà của Chíp. Mọi người chơi đều xuất phát từ đây.
- Mọi điểm trong không gian có toạ độ nguyên `(x, y, z)` trong khối −99…99. Hành tinh chính thức của Game9K nằm sát tâm (bán kính dưới 9). Hành tinh của các nhóm nằm xa hơn, ở toạ độ ngẫu nhiên.
- **Toạ độ tự kể chuyện:** vị trí của một hành tinh quyết định vẻ ngoài mặc định của nó. Nhờ vậy người chơi khám phá được quy luật, và mỗi hành tinh mới tạo ra đều có "quê hương".

| Trục | Ý nghĩa | Dùng giao diện Terrarium |
|---|---|---|
| Góc quanh trục Z (mặt phẳng XY), chia 12 phần, mỗi phần 30° | **Cung Con Giáp** của vùng trời | 12 Con Giáp (Tý · Ngọc Thủy … Hợi · Phú Quý Đào Hoa) |
| Độ cao Z, chia 5 tầng | **Hành** của tầng trời | Ngũ Hành: Thủy (thấp nhất) → Mộc → Hỏa → Thổ → Kim (cao nhất) |
| Khoảng cách tới (0,0,0) | **Mùa**: gần tâm ấm hơn, xa tâm lạnh hơn | 4 Mùa: Hạ → Xuân → Thu → Đông |

Một hành tinh nhóm ở `(12, −4, 7)` sẽ mang sắc thái của cung, hành và mùa tại vị trí đó. Chủ nhóm có thể đổi sang giao diện khác **đã mở khoá** (xem mục 5).

### 2.2 Bốn loại hành tinh

| Loại | Ở đâu | Ai tạo | Có gì |
|---|---|---|---|
| **Trạm 9K** | (0,0,0) | Game9K | Trang chủ, thử thách ngày, Chíp, bản đồ |
| **Hành tinh Câu chuyện** (thay cho "đảo" của Poptropica) | Vòng trong, bán kính 1–8 | Game9K, mỗi mùa một hành tinh | Một mạch truyện chia chương, mỗi chương gắn với một game của thử thách ngày |
| **Hành tinh Học** | Vòng trong | Game9K | 8 hành tinh Hệ Mặt Trời thật: mỗi hành tinh một bộ game gắn với kiến thức (giờ trên Sao Kim dài hơn năm, Sao Mộc có hơn 90 mặt trăng…), dành cho phụ huynh và thầy cô |
| **Hành tinh Nhóm** | Toạ độ ngẫu nhiên | Người chơi, bằng "Tạo nhóm mới" | Một quả cầu Terrarium chung của nhóm: thành viên là dân, XP tuần là độ vui, chuỗi ngày là số ngày |

Hành tinh gia đình **mặc định ẩn khỏi bản đồ chung** vì có trẻ em. Hành tinh bạn bè thì chủ nhóm chọn có hiện hay không.

### 2.3 Vì sao có Màn Sương

Vũ trụ đang bị phủ bởi **Màn Sương Quên**: nó không đánh nhau, không doạ ai, chỉ làm các hành tinh *quên màu*. Chỗ nào lâu không có tiếng cười thì sương dày lên và màu nhạt dần.

- **Chơi game thắp sáng.** Mỗi ván chơi trọn vẹn đẩy lùi một chút sương.
- **Nghỉ ngơi cũng thắp sáng.** Đây là điểm khác biệt với các cổng game khác. Khi người chơi dưới 18 tuổi chạm giới hạn giờ, Chíp nói *"Hành tinh của bạn cần một đêm để mọc thêm hoa"*. Sáng hôm sau hành tinh đẹp hơn thật: có thêm một bông hoa vì đã nghỉ đúng giờ. Như vậy câu chuyện **thưởng cho việc dừng chơi đúng lúc** chứ không phạt. Phụ huynh sẽ thích điều này.
- Không có phe ác và không có bạo lực. Màn Sương là "sự buồn chán", không phải một nhân vật xấu.

## 3. Nhân vật

| Nhân vật | Vai | Ghi chú |
|---|---|---|
| **Chíp** | Robot hoa tiêu của Trạm 9K, người dẫn chuyện | Tên "Chíp" là chơi chữ với *con chip*: 9 mảnh ký ức là 9 con chip. Đã có linh vật và chatbot, chỉ cần thêm lời thoại theo chương |
| **Nhà thám hiểm** | Chính là người chơi | Hồ sơ hiện số mảnh ký ức đã giúp tìm, các hành tinh đã ghé |
| **12 Người giữ cung** | Mỗi Con Giáp là một người bạn của Chíp, gặp lần lượt theo năm âm lịch | Năm 2027 là **Đinh Mùi**: người giữ cung Mùi (Dê, *Cao Nguyên Mây*) dẫn chuyện Tết 2027 |
| **5 Thợ Ngũ Hành** | Mỗi Hành một người thợ dạy cách trang trí hành tinh | Họ "trao" vật trang trí (nhà, cối xay gió, ngọn hải đăng…) khi người chơi hoàn thành nhiệm vụ |
| **Đội bay** | Nhóm bạn, gia đình | Mỗi nhóm có một hành tinh và một "đèn hiệu" (link thách đấu) |

## 4. Mạch truyện: 9 Khúc

**9K = 9 Khúc.** Mỗi Khúc là một Hành tinh Câu chuyện, trả lại cho Chíp một mảnh ký ức. Một Khúc kéo dài 1–2 tuần, mỗi ngày mở **một chương** gắn với game của thử thách ngày.

| Khúc | Thời gian (dự kiến) | Hành tinh (giao diện Terrarium) | Chíp nhớ lại |
|---|---|---|---|
| 0 · Khởi hành | 24/12/2026 | Trạm 9K, giao diện *Giáng Sinh · Noel* | Lần đầu Chíp thức dậy. Hướng dẫn chơi và tạo hành tinh nhóm |
| 1 · Mây Đầu Năm | 30/01–12/02/2027 (khớp sự kiện Tết đã có) | *Mùi (Dê) · Cao Nguyên Mây* và *Tết Nguyên Đán* | Chíp được làm ra để làm gì: để mọi người chơi *cùng nhau* |
| 2 · Đảo Hoa Hồng | 14/02/2027 (một tuần ngắn) | *Valentine · Đảo Hoa Hồng* | Tình bạn. Nhiệm vụ: gửi game cho một người trong nhóm |
| 3 · Mầm Xuân | Tháng 3/2027 | *Mùa Xuân · Hoa Đào*, *Hành Mộc* | Kiên nhẫn: các game xếp hình, trồng cây |
| 4 · Biển Nắng | Hè (tháng 6–7/2027) | *Mùa Hè · Biển Nắng*, *Hành Thủy* | Tò mò: hè là lúc mở 8 Hành tinh Học |
| 5 · Mặt Trăng Rằm | Trung Thu (rằm tháng 8 âm lịch 2027) | *Tết Trung Thu* | Gia đình: chương chỉ mở khi chơi cùng nhóm gia đình |
| 6 · Đêm Bí Ngô | 31/10/2027 | *Halloween · Đêm Bí Ngô* | Dũng cảm (vui, không kinh dị) |
| 7 · Rừng Lá Đỏ | Tháng 11/2027 | *Mùa Thu*, *Hành Thổ* | Biết ơn: tháng của thầy cô (20/11) |
| 8 · Băng Tuyết | Giáng Sinh 2027 | *Mùa Đông · Băng Tuyết*, *Hành Kim* | Mảnh cuối: Chíp nhớ ra *ai đã tạo ra mình*: chính là cộng đồng người chơi |

Sau Khúc 8, năm 2028 (Mậu Thân) mở "Mùa 2" với người giữ cung Thân. Mạch truyện có thể kéo dài 12 năm theo 12 Con Giáp.

**Quy tắc chương:**

1. Mỗi chương gồm 2–4 câu Chíp kể, **một game** của thử thách ngày, và một câu kết.
2. Bỏ lỡ chương **không bị mất**. Chương cũ vẫn chơi được trong *Thư viện truyện* sau khi sự kiện kết thúc. Huy hiệu sự kiện chỉ có trong thời gian sự kiện, nhưng câu chuyện thì luôn đọc được. Như vậy tránh được cảm giác sợ bỏ lỡ (FOMO).
3. Một chương có thể là "chương nhóm": cần 3 thành viên cùng nhóm chơi trong ngày, như Plot của Neopets nhưng ở quy mô gia đình.

## 5. Phần thưởng (không may rủi)

| Có được bằng | Nhận gì | Giống |
|---|---|---|
| Chơi xong chương | 1 vật trang trí cho hành tinh nhóm (nhà, cây, đèn lồng, cầu vồng… từ 25+ công cụ của Terrarium) | Credits của Poptropica, nhưng không mua bán được |
| Xong một Khúc | Mảnh ký ức của Chíp, kèm 1 **giao diện hành tinh** mở khoá | — |
| "Huy hiệu trong ngày": một huy hiệu dễ, đổi mỗi ngày | Gấp đôi XP của game đó trong ngày | Badge of the Day của Kongregate |
| Chuỗi 7 ngày | 1 trang phục của Chíp theo tuần | Kongpanions của Kongregate |
| Nghỉ đúng giờ (dưới 18 tuổi) | 1 bông hoa mọc trên hành tinh sáng hôm sau | Riêng của Game9K |

**Không bao giờ có:** vòng quay, hộp quà ngẫu nhiên, vé cào, tiền ảo đổi được ra tiền thật, NFT, mua vật phẩm bằng tiền thật để vượt người khác. Đây là quy tắc cố định của Game9K: không game bài, không cờ bạc, đỏ đen.

## 6. Hành tinh nhóm: cách chơi

- **Tạo nhóm mới:** tên nhóm chính là **tên hành tinh**. Hệ thống cấp toạ độ ngẫu nhiên không trùng. Giao diện mặc định lấy theo vị trí (mục 2.1).
- **Vào nhóm:** vẫn bằng **mã mời** (chìa khoá). Toạ độ chỉ là **địa chỉ**: mã QR mời mang cả hai thông tin.
  - Lý do: toạ độ không phải bí mật. Nếu chỉ cần toạ độ là vào được nhóm thì người lạ có thể dò vào hành tinh gia đình có trẻ em. Toạ độ cũng không thu hồi được như mã mời.
- **Ghé thăm:** người ngoài chỉ được xem hành tinh bạn bè *đã bật hiện trên bản đồ*, và không thấy tên hay email thành viên. Hành tinh gia đình không cho ghé thăm.
- **Chỉ số sống:**
  - dân số = số thành viên;
  - độ vui = XP tuần của nhóm (bảng XP đã có);
  - số ngày = chuỗi ngày dài nhất trong nhóm;
  - trời ngày hoặc đêm theo giờ Việt Nam.
- **Trang trí chung:** mỗi thành viên đặt vật trang trí mình mở khoá được. Chủ nhóm có thể xoá. Tất cả đều được ghi lại.

## 7. Kỹ thuật

### 7.1 Dữ liệu (một migration)

- `FriendGroup`: thêm `x`, `y`, `z` (`smallint`, −99…99, `UNIQUE (x, y, z)`, `CHECK` không phải (0,0,0) và nằm ngoài bán kính 9). Thêm `onMap boolean default false` và `theme text null`.
- `PlanetItem(groupId, kind, x, y, z trên mặt cầu, placedByPlayerId, createdAt)`: các vật trang trí đã đặt.
- `StoryProgress(playerId, chapterId, doneAt)`: các chương đã xong.
- Các nhóm đã có được cấp toạ độ ngẫu nhiên ngay trong migration.
- Chương truyện và hành tinh chính thức để trong code, giống `seasonal.ts`, không nằm trong database.

### 7.2 Hiển thị

- **Bản đồ 2D trước** (SVG, nhẹ, chạy tốt trên máy yếu): nhìn từ trên xuống mặt phẳng XY, Z thể hiện bằng màu tầng Hành.
- **Hành tinh 3D sau:** đưa code Terrarium (Three.js) vào **một route riêng**, chỉ tải khi mở hành tinh. Phải giữ đúng ngân sách bundle của skill `game9k-fast-load`. Có nút "Xem 2D" cho máy yếu.
- **Ngắt Gemini:** Terrarium đang gọi Gemini ở phía server. Game9K đã chuyển sang mô hình miễn phí, nên bỏ phần này hoặc nối sang mô hình đang dùng.
- **Lời thoại các chương:** viết bằng [ink](https://github.com/inkle/ink) (`inkjs` chạy trên web), hoặc đơn giản hơn là JSON + khoá i18n cho đủ 12 ngôn ngữ. Đề xuất bắt đầu bằng JSON vì ink chưa có sẵn cách dịch tốt.
- **Toạ độ quyết định hình dáng:** seed địa hình = hash của `(x, y, z)`, giống cách [The Atlas](https://discourse.threejs.org/t/the-atlas-a-procedural-universe-simulation-built-in-python-threejs/87119) tạo cả vũ trụ từ toán, không cần lưu dữ liệu.
- **Test điện thoại:** mọi trang mới đều thêm vào `tests/mobile` (skill `game9k-mobile-check`).

### 7.3 Mã nguồn mở tham khảo

| Dự án | Học gì |
|---|---|
| [3DPocketWorldTerrarium](https://github.com/xuankhanh1612/3DPocketWorldTerrarium) (của bạn) | Hành tinh trong quả cầu, 25+ công cụ trang trí, 35 giao diện, bảng điều hướng. Là **nền của hành tinh nhóm** |
| [tiny-planets](https://github.com/flo-bit/tiny-planets) | Sinh hành tinh nhỏ bằng web worker, không làm giật giao diện trên điện thoại |
| [Lagrange](https://github.com/EepyBerry/lagrange) | Trình dựng hành tinh bằng Three.js, nhiều tuỳ chọn màu, khí quyển |
| [PlanetTech](https://github.com/InterstellarJS/PlanetTech/blob/main/README.md) | Hành tinh lớn có LOD (quadtree), nếu sau này cho đi bộ trên bề mặt |
| [Cosmos Journeyer](https://github.com/BarthPaleologue/CosmosJourneyer) | Game khám phá vũ trụ trên trình duyệt (Babylon.js): cách bay giữa các hệ |
| [Kosmos](https://github.com/danielk1031/kosmos) | Khám phá vũ trụ sinh bằng máy ngay trên trình duyệt |
| [Third Room](https://awesome.ecosyste.ms/projects/github.com%2Fmatrix-org%2Fthirdroom) và [Hyperfy](https://awesome.ecosyste.ms/projects/github.com%2Fhyperfy-xyz%2Fhyperfy) | Cách "đổi phòng là đổi thế giới". Chỉ học ý tưởng, chưa cần nhiều người cùng đi trong một không gian 3D |
| [ink](https://github.com/inkle/ink) và [Twine](https://github.com/klembot/twinejs/wiki) | Viết truyện rẽ nhánh cho các chương |
| [Spacetime-Meta](https://github.com/Spacetime-Meta) | Bản đồ "khối không gian". **Không lấy phần NFT/Cardano** |

## 8. Lộ trình

| Giai đoạn | Việc | Ước lượng |
|---|---|---|
| 1 | Toạ độ cho hành tinh nhóm (migration, hiển thị, QR có toạ độ và mã) | 1 ngày |
| 2 | Khúc 0 và Khúc 1: lời thoại Chíp theo chương, gắn vào sự kiện Giáng Sinh và Tết đã có; Thư viện truyện | 2–3 ngày |
| 3 | Bản đồ 2D: Trạm 9K, hành tinh câu chuyện, hành tinh bạn bè đã bật hiện | 2 ngày |
| 4 | Hành tinh nhóm 3D (Terrarium) và vật trang trí mở khoá khi chơi | 1 tuần |
| 5 | Huy hiệu trong ngày, trang phục Chíp theo tuần, hoa khi nghỉ đúng giờ | 2 ngày |
| 6 | 8 Hành tinh Học (hè 2027) | 1 tuần |

## 9. Đo lường

- **Tỉ lệ đọc chương:** số người mở chương chia cho số người chơi thử thách ngày.
- **D7 và D30** của người đã tạo hoặc vào hành tinh nhóm, so với người không có nhóm. Đây là chỉ số chính.
- **Số thành viên trung bình** mỗi hành tinh, và **tỉ lệ mời thành công** (mã mời được dùng).
- **Tỉ lệ dừng đúng giờ** của người chơi dưới 18 tuổi. Chỉ số này phải **tăng**, không được giảm.

## 10. Rủi ro

| Rủi ro | Cách giữ |
|---|---|
| Three.js làm trang chậm trên máy yếu | Route riêng, tải lười, có bản 2D, ngân sách bundle, test điện thoại |
| Câu chuyện thành "nghĩa vụ", gây áp lực chơi mỗi ngày | Chương không mất; không phạt khi đứt chuỗi; thưởng cho việc nghỉ đúng giờ |
| Người lạ tìm tới hành tinh gia đình | Gia đình ẩn khỏi bản đồ; vào nhóm cần mã mời; ghé thăm không lộ tên hay email |
| Bị kéo về hướng NFT hay tiền ảo | Ghi rõ trong tài liệu này: không làm |
| Viết truyện cho 12 ngôn ngữ tốn công | Bắt đầu bằng tiếng Việt và tiếng Anh, các ngôn ngữ khác dịch dần |
