# 11. Nhịp chơi cuốn hút và các Khu Văn hóa Tín ngưỡng trong 9K Metaverse

> Bản đề xuất, ngày 16/12/2026. Nối tiếp tài liệu 10 (cốt truyện 9K Metaverse).
> Nguồn tham khảo kỹ thuật: hai repo của chủ dự án, `Game9KIsland3D` (commit 37cc668) và `3DPocketWorldTerrarium` (commit 7567ee4).

## 0. Tóm tắt một trang

- **Câu hỏi của game thủ là "vào đây làm gì cho đã?"** Câu trả lời là vòng chơi **Khám phá → Chơi → Xây → Khoe**:
  - bay giữa các hành tinh theo tọa độ XYZ;
  - mỗi hành tinh có mini-game đặc trưng với bảng điểm kỹ năng;
  - cùng nhóm xây hành tinh của mình;
  - chụp ảnh và khoe con dấu.
- **Các khu tín ngưỡng là "Khu Văn hóa – Lễ hội", không phải nơi hành lễ.** Mỗi khu là một hành tinh quanh Trạm 9K: Thiên Chúa giáo, Phật giáo, Hồi giáo, và Phố Lễ Hội cho các đạo khác (Cao Đài, Hòa Hảo, Ấn Độ giáo, Sikh, Do Thái giáo, tín ngưỡng thờ cúng tổ tiên…). Ở giữa là **Quảng trường Hòa Hợp**, nơi mọi khu cùng góp sức.
  - Người chơi học kiến trúc, âm nhạc, ẩm thực, lễ hội và câu chuyện về lòng tốt.
  - Không ai bị kêu gọi theo đạo, không so sánh đúng sai, không chính trị.
- **Chủ đề chung là "Mùa Ánh Sáng".** Gần như mọi truyền thống đều có lễ hội ánh sáng: nến Giáng Sinh, hoa đăng Phật Đản, lồng đèn Ramadan, đèn dầu Diwali, nến Hanukkah. Mỗi khu thắp ngọn đèn của mình, và mọi ngọn đèn cùng thắp sáng Quảng trường. Đây là sự kiện hợp tác, không phải cuộc đua giữa các đạo.
- **Năm luật cứng:**
  1. Tự chọn vào, có thể ẩn.
  2. Mọi khu ngang nhau về phần thưởng và vị trí.
  3. Công trình tôn giáo do đội ngũ dựng sẵn, không do AI sinh hay người chơi sửa.
  4. Không bán vật phẩm tôn giáo.
  5. Mỗi khu có cố vấn của chính cộng đồng đó duyệt trước khi mở.
- **Về kỹ thuật:**
  - Dùng lại SpacePlanets và tọa độ XYZ của Terrarium cho bản đồ, và engine voxel của Island cho bên trong khu.
  - Bỏ Gemini; thay WebSocket bằng Supabase Realtime vì Vercel không chạy WebSocket lâu dài.
  - Làm mini-game 2D HTML5 trước (nhẹ, chạy tốt trên điện thoại), 3D đến sau.

> Ghi chú: bản thiết kế v2 (15/12/2026) đã bỏ các tính năng đức tin kiểu v1 dành cho trẻ em. Đề xuất này làm theo yêu cầu mới của chủ dự án, nhưng ở dạng **văn hóa – lễ hội cho mọi người**, không khôi phục thẻ Lời Chúa, cổng phụ huynh hay hình phạt HP.

---

## 1. Hai repo đang có gì để dùng lại

| Repo | Có sẵn | Dùng cho Game9K | Phải sửa |
|---|---|---|---|
| **3DPocketWorldTerrarium** | 35 theme (4 mùa, Ngũ Hành, 8 hành tinh, 5 ngày lễ, 12 con giáp); 25+ công cụ xây (nhà, cối xay gió, hải đăng, lồng đèn, cầu vồng…); **mới:** `SpacePlanets.ts`, `SpaceCoordinatePanel.tsx`, trục tọa độ, đặt hành tinh theo X,Y,Z | Bản đồ 9K Metaverse, hành tinh nhóm, khung camera "toàn hệ tọa độ" | Lời gọi Gemini phía server; gói Three.js lớn nên phải tải lười |
| **Game9KIsland3D** | Đảo voxel nhiều người chơi (`multiplayer_hub.ts`, đồng bộ tư thế, giới hạn 2KB mỗi gói, 26 tư thế mỗi cửa sổ); khoảng 40 công trình cộng đồng "an toàn" dựng tay (bệnh viện, thư viện, đài thiên văn, tiệm bánh, xưởng gốm, thủy cung…); dân làng, xe cộ, nội thất, phương tiện; mini-game cờ ca-rô 3×3 và Connect Four; `content_policy.ts` chặn nội dung chính trị, kích động, thương hiệu | Engine bên trong các khu, cách viết blueprint voxel (`voxel_dsl.ts`), danh sách chặn nội dung | Đối thủ AI của mini-game gọi Gemini Flash-Lite → thay bằng AI cục bộ (minimax); "Neon Sculptor" sinh công trình bằng Gemini → không dùng cho khu tín ngưỡng; `meadow_engine.js` khoảng 7.600 dòng → chỉ tải khi vào khu |

Điểm đáng giữ nhất của Island là **triết lý trong `content_policy.ts`**: đảo "trung lập, phi chính trị, không thương hiệu, thân thiện gia đình", có danh sách đen đã gỡ các công trình như sân khấu mít-tinh, trại biểu tình và tòa quốc hội. Khu tín ngưỡng của Game9K mở rộng đúng tinh thần này.

---

## 2. Vì sao game thủ sẽ hào hứng: vòng chơi chính

### 2.1 Vòng 5 phút: Khám phá → Chơi → Xây → Khoe

1. **Khám phá.** Mở bản đồ 9K, thấy hành tinh mới sáng lên ở một tọa độ, rồi bay tới. Chuyến bay ngắn, có cảnh đẹp, bấm là tới, không bắt chờ.
2. **Chơi.** Mỗi hành tinh có **một mini-game đặc trưng** chơi xong trong 1–3 phút, có chế độ Dễ, Thường và Khó. Khó là cho người thích thử thách thật.
3. **Xây.** Phần thưởng là **vật liệu và mẫu trang trí** mang về hành tinh của nhóm (Terrarium). Không có hộp quà ngẫu nhiên, không có tỉ lệ rơi.
4. **Khoe.** Chế độ chụp ảnh, con dấu "Hộ chiếu Văn hóa", bảng điểm kỹ năng theo tuần, và thẻ chia sẻ có QR.

### 2.2 Bảy cái móc giữ game thủ (không dùng chiêu tối)

| Móc | Cách làm | Vì sao không phải dark pattern |
|---|---|---|
| **Làm chủ kỹ năng** | Mỗi mini-game có độ khó tăng dần, bảng điểm tuần, bóng ma (ghost) của bạn bè để đua lại | Thắng bằng tay nghề, không bằng tiền |
| **Bí mật để khám phá** | Mỗi khu giấu 9 "Mảnh Ký Ức" của Chíp (nối với tài liệu 10); có gợi ý nếu bí quá | Không khóa nội dung sau tường trả phí |
| **Hợp tác nhóm** | Mục tiêu chung của hành tinh nhóm: cả nhóm góp điểm để mở công trình mới | Tôn vinh việc cùng nhau, không chì chiết người nghỉ |
| **Sáng tạo** | Xây hành tinh bằng 25+ công cụ của Terrarium và mẫu nhặt được ở các khu | Không có tiền ảo để mua |
| **Sự kiện theo mùa** | Lịch lễ hội cả năm (mục 5), công bố trước | Không có FOMO: sự kiện qua rồi thì nội dung vào thư viện |
| **Danh tính** | Nhân vật voxel tự tạo (`character_builder.js`), danh hiệu theo con dấu | Trang phục không bán |
| **Người dẫn đường** | Chíp có câu thoại theo từng Khúc, nói ngắn, có thể tắt | Không spam thông báo |

### 2.3 Thể loại mini-game cho đa dạng gu chơi

- **Nhịp điệu:** ca đoàn, chuông chùa, trống lễ hội.
- **Giải đố hình học:** hoa văn ngàn sao, rangoli, hồ sen.
- **Vật lý và điều khiển:** dẫn hoa đăng xuôi dòng, đua thuyền đèn.
- **Hợp tác nấu ăn:** bữa chung, căng thẳng nhẹ nhưng không hỗn loạn gây cáu.
- **Khám phá và định hướng:** theo ngôi sao dẫn đường qua nhiều hành tinh.
- **Xây dựng hợp tác:** dựng hang đá, dựng cổng lễ hội.

Mọi mini-game có **bảng điểm kỹ năng** (thời gian, độ chính xác, combo). Không có xúc xắc, vòng quay hay cược. Riêng con quay dreidel của lễ Hanukkah gắn với trò cá cược nên **không đưa vào**.

---

## 3. Bản đồ: các khu nằm ở đâu trong hệ tọa độ

```
                 Z (tầng Ngũ Hành)
                 │
   Khu Phật giáo ●          ● Khu Thiên Chúa giáo
                 │
     ────────────●──────────── X
           Trạm 9K (0,0,0)
          + Quảng trường Hòa Hợp
                 │
   Phố Lễ Hội    ●          ● Khu Hồi giáo
                 │
                 Y
```

- Bốn khu **cách đều Trạm 9K** (cùng khoảng cách, lệch nhau 90°). Không khu nào "gần trung tâm hơn" hay "cao hơn". Hình học thể hiện sự ngang hàng.
- Vị trí xoay vòng theo năm (mỗi năm quay 90°), để không khu nào luôn ở "phía trên".
- Quảng trường Hòa Hợp nằm ngay cạnh Trạm 9K, đi tới mọi khu dễ như nhau.
- Hành tinh của nhóm bạn và gia đình giữ nguyên quy tắc của tài liệu 10: mã mời vẫn còn, tọa độ là địa chỉ, hành tinh gia đình bị ẩn.

---

## 4. Từng khu: kiến trúc, mini-game, lễ hội

> Tên khu là tên tạm; **cố vấn của từng cộng đồng sẽ chốt tên, hình ảnh và nội dung** (mục 6).
> Kiến trúc lấy **cảm hứng chung** từ phong cách truyền thống, không sao chép một công trình có thật cụ thể.

### 4.1 Khu Thiên Chúa giáo: "Làng Sao Sáng"

- **Kiến trúc:** nhà thờ voxel mái nhọn, cửa sổ kính màu (ánh sáng đổi theo giờ trong ngày), tháp chuông, quảng trường có hang đá, vườn ô-liu.
- **Mini-game đặc trưng:**
  - **"Ngôi Sao Dẫn Đường"** (khám phá): theo ánh sao qua 3 hành tinh để tìm đến hang đá; có giải đố định hướng và bảng thời gian. Đây là nhiệm vụ liên hành tinh đầu tiên, rất hợp để ra mắt.
  - **"Ca Đoàn Đêm Thánh"** (nhịp điệu): bấm theo nốt các bài thánh ca phổ thông đã hết bản quyền; chơi được 4 người.
  - **"Dựng Hang Đá"** (xây hợp tác): nhóm cùng dựng hang đá theo bản mẫu; chấm điểm theo tinh thần hợp tác, không theo tốc độ.
- **Câu chuyện giá trị** (cố vấn chọn): Người Samari nhân hậu (giúp người lạ), Con chiên lạc (không bỏ ai lại). Chúng xuất hiện dưới dạng nhiệm vụ giúp dân làng voxel.
- **Lễ hội:** Giáng Sinh, Phục Sinh (tìm trứng trang trí, có gợi ý), mùa Tạ Ơn.
- **Lưu ý:** gồm cả Công giáo và Tin Lành; nội dung chọn phần chung (Giáng Sinh, Phục Sinh, lòng bác ái), tránh khác biệt giáo lý giữa các hệ phái.

### 4.2 Khu Phật giáo: "Vườn Sen An Lạc"

- **Kiến trúc:** chùa voxel mái cong, cổng tam quan, hồ sen, cây bồ đề, tháp chuông, vườn thiền đá sỏi.
- **Mini-game đặc trưng:**
  - **"Hoa Đăng Xuôi Dòng"** (vật lý, hợp tác): dẫn đèn hoa đăng qua dòng nước, tránh đá và giữ lửa không tắt. Nhóm 2–4 người, mỗi người giữ một khúc sông.
  - **"Hồ Sen Tĩnh"** (giải đố dòng chảy): nối lá sen để nước chảy tới mọi bông sen; có 100 màn sinh theo thuật toán.
  - **"Chuông Sớm"** (nhịp điệu chậm): giữ nhịp thở và nhịp chuông. Đây là mini-game "thả lỏng" duy nhất có thưởng cho việc **dừng nghỉ** (nối với cơ chế nghỉ ngơi ở tài liệu 10).
- **Câu chuyện giá trị:** các chuyện tiền thân phổ biến (con khỉ chúa che chở bầy, chú thỏ biết sẻ chia), Vu Lan và lòng biết ơn cha mẹ (cài hoa hồng).
- **Lễ hội:** Phật Đản, Vu Lan.
- **Lưu ý:**
  - Tượng Phật chỉ là công trình tĩnh, đặt trang nghiêm; không làm nhân vật điều khiển được, không làm vật phẩm ném hay phá được, không đặt ở chỗ ngồi hay giẫm lên.
  - Nội dung chung cho các truyền thống Phật giáo; tránh nghi lễ riêng của một tông phái.

### 4.3 Khu Hồi giáo: "Ốc Đảo Trăng Non"

- **Kiến trúc:** vòm và tháp kiểu truyền thống, sân có đài nước, vườn chà là, chợ đèn lồng, **hoa văn hình học** phủ tường. Hoa văn hình học là điểm sáng thẩm mỹ, rất hợp voxel.
- **Mini-game đặc trưng:**
  - **"Hoa Văn Ngàn Sao"** (giải đố hình học): ghép các mảnh để hoàn thành hoa văn sao 8, 10, 12 cánh. Sinh màn theo thuật toán, chế độ Khó dành cho người mê giải đố. Đây có thể là mini-game **"nghiện" nhất** của cả hệ.
  - **"Mạch Nước Ốc Đảo"** (giải đố dẫn nước): chia nước công bằng cho vườn cây. Giá trị là chia sẻ và không lãng phí.
  - **"Bữa Chiều Chung"** (nấu ăn hợp tác): chuẩn bị bữa ăn chung lúc hoàng hôn cho cả làng. Chỉ dùng món halal.
- **Câu chuyện giá trị:** lòng hiếu khách, chia sẻ với người thiếu thốn, tôn trọng hàng xóm.
- **Lễ hội:** Ramadan (lồng đèn, bữa chiều chung), Eid al-Fitr, Eid al-Adha (chủ đề sẻ chia, không mô tả cảnh giết mổ).
- **Luật bắt buộc:**
  - **Không** có hình ảnh Nhà tiên tri Muhammad hay các vị tiên tri.
  - **Không** đặt hình người hay động vật bên trong nơi cầu nguyện.
  - **Không** dùng chữ Kinh Qur'an làm vật phẩm trang trí mà người chơi có thể nhặt, vứt hay phá. Chỉ dùng hoa văn hình học và thực vật.
  - **Không** biến giờ cầu nguyện thành cơ chế game.
- **Bối cảnh Việt Nam:** cộng đồng Chăm và người Hồi giáo ở An Giang, Ninh Thuận, TP.HCM. Nên mời đại diện cộng đồng tại Việt Nam làm cố vấn.

### 4.4 Phố Lễ Hội: các đạo và tín ngưỡng khác

Mỗi gian là một phần riêng, xoay vòng nổi bật theo mùa lễ:

| Truyền thống | Điểm nhấn văn hóa | Mini-game | Lưu ý |
|---|---|---|---|
| **Cao Đài** | Kiến trúc nhiều màu đặc trưng Tây Ninh | Tham quan kiến trúc, săn chi tiết | Biểu tượng Thiên Nhãn chỉ dùng khi tổ chức Cao Đài đồng ý |
| **Phật giáo Hòa Hảo** | Đời sống nông thôn Nam Bộ, tinh thần tương trợ | "Mùa Nước Nổi": dựng nhà sàn, giúp hàng xóm | Đơn giản, không nghi lễ |
| **Ấn Độ giáo** | Diwali, đèn dầu, rangoli | "Rangoli": tô hoa văn đối xứng, chế độ thi tốc độ | Không làm hình tượng thần thành nhân vật điều khiển được |
| **Sikh** | Bếp ăn chung miễn phí (langar) | Nấu ăn hợp tác phục vụ khách | Chủ đề phục vụ cộng đồng |
| **Do Thái giáo** | Hanukkah, 8 ngọn nến | "Tám Ngọn Nến": giải đố ánh sáng 8 màn, chơi lúc nào cũng được | **Không** dùng con quay dreidel (gắn với cá cược) |
| **Thờ cúng tổ tiên / Tết** | Bàn thờ gia tiên, mâm ngũ quả, bánh chưng | "Gói Bánh Chưng" (đã có ở Khúc 1 Tết) | Tôn trọng; không biến thành trò mê tín hay xin xăm |

Thêm truyền thống mới qua **mẫu đề xuất có kiểm duyệt**: cộng đồng gửi, cố vấn duyệt, rồi mới dựng.

### 4.5 Quảng trường Hòa Hợp (cạnh Trạm 9K)

- Không có biểu tượng của riêng đạo nào. Chỉ có **giếng nước chung, cây lớn, bảng đèn và bàn ăn dài**.
- **"Bảng Biết Ơn":** chỉ dùng câu chọn sẵn ("Cảm ơn vì đã giúp mình", "Chúc bạn bình an"…), không gõ tự do, để không bị dùng làm chỗ tranh luận.
- **Sự kiện hợp tác liên khu**, ví dụ "Nồi Cháo Chung":
  - Mỗi khu góp một nguyên liệu bằng cách chơi mini-game của khu đó.
  - Khi đủ, cả server được một ngày trang trí đặc biệt.
  - Không có bảng "khu nào góp nhiều nhất".

---

## 5. "Mùa Ánh Sáng" và lịch 2027

Ánh sáng là ẩn dụ chung, không thuộc riêng ai, và hợp với cốt truyện "Màn Sương Quên" ở tài liệu 10: mỗi lễ hội thắp một ngọn đèn, Màn Sương lùi lại một chút. Không có phe xấu, không có đạo nào là "người cứu".

**Lịch dự kiến.** Ngày theo âm lịch hay lịch Hồi giáo phải **kiểm tra lại** với cố vấn trước khi chốt.

| Thời điểm 2027 (khoảng) | Lễ hội | Khu | Khớp với Khúc (tài liệu 10) |
|---|---|---|---|
| 24–25/12/2026 | Giáng Sinh | Làng Sao Sáng | Khúc 0 |
| Cuối tháng 1 – giữa tháng 2 | Tết Nguyên Đán | Phố Lễ Hội, Trạm 9K | Khúc 1 |
| ~8/2 – ~9/3 | Ramadan, rồi Eid al-Fitr | Ốc Đảo Trăng Non | Trùng Khúc 1: hai lễ chạy song song (Tết ban ngày, bữa chiều chung lúc hoàng hôn) |
| 28/3 | Phục Sinh | Làng Sao Sáng | Khúc 2 |
| Khoảng tháng 5 | Phật Đản | Vườn Sen An Lạc | Khúc 3 |
| Khoảng tháng 5 | Eid al-Adha | Ốc Đảo Trăng Non | Khúc 3 |
| Khoảng tháng 8 | Vu Lan | Vườn Sen An Lạc | Khúc 5 |
| Cuối tháng 10 – đầu tháng 11 | Diwali | Phố Lễ Hội | Khúc 7 |
| Tháng 12 | Hanukkah, Giáng Sinh | Phố Lễ Hội, Làng Sao Sáng | Khúc 8: **đêm Mùa Ánh Sáng**, mọi ngọn đèn cùng sáng |

**Về công bằng:** Giáng Sinh 2026 chỉ còn khoảng 8 ngày. Nếu Làng Sao Sáng ra trước, hãy **công bố toàn bộ lịch 2027 cùng lúc** kèm ngày mở của từng khu, để không ai thấy một đạo được ưu tiên.

---

## 6. Luật an toàn: lành mạnh, không chính trị

### 6.1 Mười luật cứng (ghi vào `content_policy` của Game9K)

1. **Tự chọn vào.** Khu tín ngưỡng hiển thị trên bản đồ nhưng không tự đưa người chơi vào. Cài đặt có nút "Ẩn các khu văn hóa tín ngưỡng".
2. **Ngang hàng.** Cùng khoảng cách tới tâm, cùng số mini-game, cùng loại phần thưởng. Con dấu của mọi khu có giá trị như nhau.
3. **Văn hóa, không hành lễ.** Không có cơ chế "cầu nguyện để nhận điểm", không đếm số lần cầu nguyện, không có vật phẩm "phù hộ" hay may mắn, không xin xăm hay bói toán.
4. **Không truyền đạo, không so sánh.** Không có câu "đạo này đúng hơn", không có câu hỏi trắc nghiệm giáo lý tính đúng sai, không có bảng xếp hạng giữa các đạo, không có PvP giữa các khu.
5. **Không chính trị.**
   - Không cờ, không bản đồ lãnh thổ, không địa danh đang tranh chấp.
   - Không nhân vật chính trị hay lãnh đạo tôn giáo có thật.
   - Không có sự kiện thời sự.
6. **Công trình do đội ngũ dựng.**
   - Kiến trúc tôn giáo chỉ đến từ blueprint đã được cố vấn duyệt.
   - Không có AI nào sinh biểu tượng, tượng hay chữ thánh.
   - Người chơi không sửa, phá hay đặt đồ lên các công trình này.
7. **Không bán.** Không có vật phẩm tôn giáo trả phí, không quyên góp qua game, không quảng cáo trong khu tín ngưỡng.
8. **Chat an toàn.**
   - Trong khu chỉ dùng câu chọn sẵn, chat tự do chỉ với bạn bè.
   - Có bộ lọc từ xúc phạm tôn giáo, nút báo cáo và tắt tiếng nhanh.
   - Chatbot Chíp được dặn không bàn đúng sai giữa các đạo và lịch sự chuyển hướng.
9. **Tôn trọng hình ảnh.** Có danh sách cấm riêng cho từng khu (ví dụ ở mục 4.3), do cố vấn của cộng đồng đó viết.
10. **Không cờ bạc** (luật chung của Game9K): không xúc xắc ăn tiền, không vòng quay, không hộp quà ngẫu nhiên, không dreidel, không xin xăm.

### 6.2 Hội đồng Cố vấn Văn hóa

- Mỗi khu có **ít nhất 1–2 cố vấn** từ chính cộng đồng đó, ưu tiên người của các tổ chức tôn giáo đã được Nhà nước công nhận tại Việt Nam.
- Cố vấn **duyệt trước khi mở**: tên khu, kiến trúc, câu chuyện, lời thoại, danh sách cấm. Cố vấn **có quyền phủ quyết** nội dung của khu mình.
- Họp định kỳ trước mỗi mùa lễ và có kênh báo nhanh khi có sự cố.
- Ghi nhận tên cố vấn trong trang Giới thiệu nếu họ đồng ý.

### 6.3 Pháp lý (cần luật sư xác nhận)

- Luật Tín ngưỡng, tôn giáo 2016: tránh mọi nội dung có thể bị coi là xúc phạm hay gây chia rẽ.
- Quy định về nội dung số và trò chơi điện tử hiện hành (Nghị định 147/2024/NĐ-CP): kiểm tra phân loại tuổi, và kiểm tra liệu khu tín ngưỡng có làm thay đổi hồ sơ phân loại hay không.
- Bản quyền nhạc: chỉ dùng nhạc đã hết bản quyền hoặc tự sáng tác.

---

## 7. Kỹ thuật

### 7.1 Kiến trúc

| Lớp | Cách làm | Vì sao |
|---|---|---|
| Bản đồ 9K | Bắt đầu bằng **2D** (SVG hoặc canvas) trong Next.js; 3D dùng `SpacePlanets.ts` của Terrarium ở route tải lười `/world` | Điện thoại tầm trung không gánh nổi Three.js ngay ở trang đầu (skill game9k-fast-load) |
| Mini-game | **HTML5 2D trước**, mỗi game một bundle nhỏ, nhúng như game của portal | Ra nhanh, chạy được ở trình duyệt trong Zalo/Facebook, test được bằng bộ test điện thoại sẵn có |
| Bên trong khu (3D) | Engine voxel của Island, **chỉ tải khi bấm "Vào khu"**, có nút "Bản nhẹ 2D" | `meadow_engine.js` khoảng 7.600 dòng |
| Nhiều người chơi | **Supabase Realtime** (Presence + Broadcast) thay cho `multiplayer_hub.ts` | Vercel serverless không giữ WebSocket; Supabase đã có sẵn |
| AI | **Bỏ Gemini.** Đối thủ cờ dùng minimax cục bộ; lời thoại Chíp dùng JSON + i18n | Không tốn phí, không rủi ro AI sinh nội dung tôn giáo |
| Kiểm duyệt | Mở rộng `content_policy.ts` với các loại mới: `religious_disrespect`, `proselytizing`, `political_or_patriotic` (đã có) | Dùng lại cấu trúc có sẵn |

### 7.2 Dữ liệu

Gộp vào **một migration duy nhất** khi bắt đầu làm, theo CLAUDE.md:

- `CultureZone`: id, slug, tọa độ x/y/z, `traditionKey`, trạng thái (nháp / đã duyệt / mở), `approvedBy`, `approvedAt`.
- `ZoneStamp`: con dấu Hộ chiếu Văn hóa; khóa duy nhất (người chơi, khu, loại dấu).
- `MiniGameScore`: bảng điểm kỹ năng theo tuần.
- Thêm vào `PlayerSettings`: `hideFaithZones boolean default false`.
- Nội dung khu (lời thoại, câu chuyện, danh sách cấm) để trong **JSON trong repo** + i18n 12 ngôn ngữ, không để trong DB, để duyệt được qua pull request.

### 7.3 Kiểm thử

- Bộ `npm run test:mobile`: thêm các trang khu và mini-game (không tràn ngang, nút ≥ 24px, toàn màn hình theo kiểu theater).
- Test nội dung tự động:
  - Quét JSON của mỗi khu theo danh sách cấm của khu đó.
  - Kiểm tra mọi khu có cùng số mini-game và cùng bảng phần thưởng (test "ngang hàng").
- `npm run perf:budget`: route `/world` không được kéo Three.js vào trang chủ.

---

## 8. Lộ trình

| Giai đoạn | Thời gian | Nội dung | Điều kiện xong |
|---|---|---|---|
| **F0: Nền móng** | 2 tuần | Mời cố vấn; viết bộ luật và danh sách cấm từng khu; chốt tên khu; xin ý kiến luật sư | Mỗi khu có ít nhất 1 cố vấn đồng ý |
| **F1: Ra mắt Giáng Sinh** (tùy chọn, nhanh) | Đến 24/12 | Trang sự kiện 2D "Làng Sao Sáng" + mini-game "Ngôi Sao Dẫn Đường" bản 2D + công bố lịch Mùa Ánh Sáng 2027 cho mọi khu | Cố vấn Thiên Chúa giáo duyệt; lịch công bố đủ 4 khu |
| **F2: Bản đồ và hộ chiếu** | Tháng 1/2027 | Bản đồ 2D 9K với 4 khu + Quảng trường; Hộ chiếu Văn hóa; migration; tùy chọn ẩn khu | Test ngang hàng và test điện thoại đều qua |
| **F3: Mini-game 2D** | Tháng 1–2/2027 | Hoa Văn Ngàn Sao, Bữa Chiều Chung (kịp Ramadan); Hoa Đăng Xuôi Dòng; Ca Đoàn | Mỗi khu có ít nhất 2 mini-game |
| **F4: 3D và nhiều người** | Quý 2/2027 | Vào khu bằng engine voxel, Supabase Realtime, chế độ chụp ảnh | Đạt ngân sách hiệu năng trên điện thoại tầm trung |
| **F5: Mùa Ánh Sáng** | Tháng 12/2027 | Sự kiện liên khu cuối năm, mọi ngọn đèn cùng sáng | Tỉ lệ báo cáo dưới ngưỡng |

---

## 9. Chỉ số theo dõi

| Chỉ số | Mục tiêu ban đầu |
|---|---|
| Người chơi mini-game khu quay lại sau 7 ngày | Cao hơn người chơi portal thường |
| Số mini-game chơi trung bình mỗi phiên | ≥ 2 |
| Tỉ lệ người chọn ẩn khu tín ngưỡng | Theo dõi, không ép giảm |
| Báo cáo xúc phạm trên 1.000 tin nhắn trong khu | < 1, xử lý trong 24 giờ |
| Mức hài lòng của cố vấn sau mỗi mùa lễ | Tất cả đồng ý tiếp tục |
| Chênh lệch lượt chơi giữa các khu | Theo dõi để cải thiện khu yếu, **không công khai xếp hạng** |

---

## 10. Rủi ro và cách giảm

| Rủi ro | Cách giảm |
|---|---|
| Bị cho là thiên vị một đạo | Hình học ngang hàng, phần thưởng ngang nhau, công bố lịch đủ mọi khu cùng lúc, không xếp hạng giữa các đạo |
| Nội dung vô tình xúc phạm | Cố vấn có quyền phủ quyết, danh sách cấm từng khu, test quét nội dung, gỡ nhanh |
| Chat thành chỗ tranh cãi | Câu chọn sẵn trong khu, lọc từ, tắt tiếng nhanh, Chíp chuyển hướng |
| Chính trị lẫn vào | Không cờ, không bản đồ lãnh thổ, không thời sự; dùng lại danh sách đen của Island |
| Game thủ thấy "giáo điều, chán" | Mỗi khu dẫn đầu bằng **mini-game hay** và kiến trúc đẹp; giá trị nằm trong cách chơi (hợp tác, sẻ chia), không giảng bài |
| 3D nặng, hỏng trên điện thoại | 2D trước, 3D tải lười, có bản nhẹ, chạy bộ test điện thoại trong CI |
| Phụ thuộc Gemini và chi phí AI | Bỏ hẳn; AI cục bộ cho đối thủ, lời thoại viết sẵn |

---

## 11. Việc cần chủ dự án quyết

1. Có làm **F1 kịp Giáng Sinh 2026** không? Nếu có, cần một cố vấn Thiên Chúa giáo duyệt trong tuần này.
2. Tên chính thức của 4 khu và Quảng trường.
3. Danh sách cố vấn có thể mời cho từng cộng đồng.
4. Phố Lễ Hội mở với những truyền thống nào trước.
