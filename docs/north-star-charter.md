# Kim Chỉ Nam Sứ Mệnh — North Star Charter (Game9K)

**Status:** active — hiến chương gốc, áp dụng cho **toàn bộ dự án**: repo
`gamehub-backlog`, cổng `game9khub.vercel.app`, và định hướng `Game9K.com`.
**Vai trò:** mọi quyết định sản phẩm — feature, nội dung, thiết kế, AI,
gọi vốn — phải đối chiếu tài liệu này. Đây là "mẹ" của các skill kỹ thuật
trong repo ([async-first-loading](async-first-loading.md),
[mobile-first-poki](mobile-first-poki.md),
[design-quality-scorecard](design-quality-scorecard.md)).
**Nguồn:** Chiến lược Tái định vị Game9K.com (**bản cập nhật (1)** — Hiến
trương Kim chỉ nam, triết lý *Imago Dei*, trụ cột Ô Tìm kiếm AI → Game
Plan) + cuộc họp nâng cấp trải nghiệm người dùng + hệ dự án tham khảo
[theme9k.vercel.app](https://theme9k.vercel.app/) ·
[game9k-theme.vercel.app](https://game9k-theme.vercel.app/) ·
[9k-highlights.vercel.app](https://9k-highlights.vercel.app/)
([khanhlegood2/9K-Highlights](https://github.com/khanhlegood2/9K-Highlights)).

---

## Tuyên ngôn (chủ dự án duyệt 17/12/2026, đổi sang sứ mệnh cùng ngày)

> **Sứ mệnh Game9K:** Chung tay chăm sóc thế giới con người được trao tặng, và thương yêu nhau.
>
> Chơi để hiểu thế giới, sống để thương nhau. Game9K chỉ đưa ra những gì thật tốt đẹp.
>
> Một chạm là chơi.

Ngày 17/12/2026 chủ dự án bỏ câu trích St 1,31 khỏi tuyên ngôn, thay bằng câu sứ mệnh. Lý do: luật quảng cáo và luật tín ngưỡng, tôn giáo chặt; chữ người chơi thấy không trích Kinh Thánh, không ghi chương câu (luật A6, P10 trong `docs/quy-tac/`).

- **Game9K là cổng game (portal):** việc chính là **chọn lọc** game thật tốt và **cổ vũ game thủ và studio**, không chuyên tự làm nhiều game hay làm công cụ tạo game. Game tự làm chỉ là ngoại lệ ít ỏi (ví dụ mẫu cho studio, game nổi bật theo mùa), theo skill `game9k-own-game-quality`.
- **Vị trí:** đầu trang `/about`, một dòng ở chân trang (ẩn dưới màn chơi game), đầu trang Studio và Playground cho studio. Không đặt ở trang chủ, trong popup hay trong lúc chơi. Mã: `src/components/manifesto.tsx`; chữ 12 ngôn ngữ trong `tools/i18n/batches/manifesto.json` (câu sứ mệnh dịch theo ý, lời thường).
- Tuyên ngôn là lời của người sáng lập, không phải tính năng: cổng vẫn trung lập, không có khu nội dung riêng cho tôn giáo nào.


## 0. Tuyên ngôn cốt lõi & Triết lý Thẩm mỹ *Imago Dei*

> ### Chơi trong Ánh sáng — Lớn lên trong Yêu thương
>
> *Game9K là sân chơi tinh chọn giúp thế hệ trẻ lắng nghe và sống Lời Chúa
> qua niềm vui khám phá — để mỗi giờ chơi đều nuôi dưỡng trí tuệ sắc bén,
> gìn giữ tâm hồn tinh tuyền và gắn kết tình yêu thương giữa con cái, gia
> đình và cộng đồng.*

Kim chỉ nam neo trên **4 cột trụ Kinh Thánh** (bản dịch Công giáo) kết hợp
tinh thần **Hệ thống Dự phòng của Thánh Gioan Bosco** (*Lý trí – Tôn giáo –
Lòng thương mến*): trẻ cảm nhận mình được yêu thương, không bị áp đặt.

**Triết lý Thẩm mỹ *Imago Dei*:** con người được tạo dựng theo hình ảnh
Thiên Chúa (St 1,27) nên có năng lực sáng tạo nghệ thuật và cảm thụ cái
 đẹp. Tuyên ngôn từ theme9k.vercel.app — *"In God We Trust: The design
skill… Now we create AI. Let us create AI with aesthetic taste like ours.
One line to install."* — trở thành chuẩn mực: giao diện và AI của Game9K
phải có **gu thẩm mỹ nhân bản, trật tự, tôn trọng phẩm giá trẻ em**, đạt
độ tinh gọn cực cao (*một chạm cho người dùng, một dòng cài đặt cho nhà
phát triển*).

### Triết lý văn hóa 9K

| Cột | Trụ | Ý nghĩa | Phạm vi |
| --- | --- | --- | --- |
| **K1 · KNOW** | Knowledge · Kreativity · Kuriosity | Biết — học hỏi, sáng tạo, tò mò | INDIVIDUAL · Con người |
| **K2 · KINSHIP** | Kindness · Keep Promises · Kaizen | Thương — tử tế, giữ lời, cải tiến không ngừng | TEAM · Tập thể |
| **K3 · KREATE** | Kinetic · Katalyst · Kingdom | Tạo — hành động, chất xúc tác, xây dựng vương quốc | FUTURE · Tương lai |

**Logic kết nối của bộ 9K** (chuỗi giá trị cá nhân → tập thể → tương lai):

1. **MINDSET:** KNOW → CREATE → DISCOVER *(Học hỏi → Sáng tạo → Khám phá)*
2. **ACTION:** COMMIT → ACT → IMPROVE *(Cam kết → Hành động → Cải thiện)*
3. **IMPACT:** CARE → CONNECT → BUILD *(Tử tế → Gắn kết → Kiến tạo)*

---

## 1. Bốn cột trụ Kinh Thánh → ứng dụng sản phẩm

| # | Cột trụ | Nền tảng Kinh Thánh & Linh đạo | Ứng dụng trực tiếp vào thiết kế Game9K |
| --- | --- | --- | --- |
| 1 | **Phẩm giá Sáng tạo & Gu Thẩm mỹ (*Imago Dei*)** | *"Thiên Chúa sáng tạo con người theo hình ảnh mình… có nam có nữ"* (St 1,27) | Con người mang hình ảnh Thiên Chúa nên có năng lực sáng tạo nghệ thuật và cảm thụ cái đẹp. Giao diện và AI phải có gu thẩm mỹ nhân bản, trật tự, tôn trọng phẩm giá trẻ em; tinh gọn cực cao — *một chạm cho người dùng, một dòng cài đặt cho nhà phát triển*. |
| 2 | **Lắng nghe & Thực hành Lời Chúa** | *"Đúng hơn phải nói rằng: Phúc thay kẻ lắng nghe và tuân giữ lời Thiên Chúa"* (Lc 11,28) | Lời Chúa không phải đoạn văn treo tĩnh để đọc suông mà trở thành **tình huống tương tác và hành động lựa chọn** trong game, rồi chuyển hóa thành việc làm nhỏ ngoài đời thực. |
| 3 | **Trái tim Gắn kết (Mến Chúa – Yêu Người)** | *"Yêu mến Thiên Chúa trên hết mọi sự… và yêu người thân cận như chính mình"* (x. Mt 22,37-39), cùng tinh thần *Hệ thống Dự phòng* Thánh Gioan Bosco | Chuyển trọng tâm từ đấu đá, công kích sang nhiệm vụ **hợp tác (Co-op)**, giúp đỡ bạn bè, tha thứ và tạo cầu nối trò chuyện giữa cha mẹ và con cái. |
| 4 | **Bộ lọc Đạo đức & Thẩm mỹ Tuyệt đối** | *"Những gì là chân thật, cao quý, những gì là chính trực tinh tuyền, những gì là đáng mến và đem lại danh thơm tiếng tốt, những gì là đức hạnh, đáng khen, thì xin anh em hãy để ý"* (Pl 4,8) | Thước đo thẩm định **100% đầu vào** cho cổng game kiểm duyệt kiểu Netflix và là **cổng phê duyệt bắt buộc** trên Game9K Launchpad. |

---

## 2. Năm Cam kết Tuyệt đối với Phụ huynh

Phụ huynh phải **hoàn toàn tin tưởng** giao con em cho Game9K — niềm tin
phải **kiểm chứng được bằng cơ chế kỹ thuật**, không chỉ lời hứa. Bối cảnh:
phụ huynh lo ngại thời gian màn hình, nội dung độc hại và nguy cơ trẻ bị dụ
dỗ trên nền tảng UGC mở (nhiều vụ kiện từ Tổng trưởng lý bang Louisiana
8/2025, Hạt Los Angeles 2/2026):

1. **Sàng lọc 2 tầng chuẩn "Bộ lọc Pl 4,8" & Pháp lý.** 100% tựa game được
   thẩm định thủ công bởi cả chuyên gia thiết kế game lẫn cố vấn
   sư phạm/đức tin trước khi phát hành. Loại trừ hoàn toàn bạo lực, ngôn
   từ thô tục, yếu tố phản cảm, mô phỏng casino hoặc hình ảnh lá bài —
   đúng Nghị định 147/2024/NĐ-CP.
2. **"Không Người Lạ – Không Theo Dõi" (Zero-Stranger & Zero-Tracking).**
   Tắt hoàn toàn phòng chat mở với người lạ, hồ sơ công khai tên thật và
   định vị địa lý; loại bỏ quảng cáo theo dõi hành vi trên tài khoản trẻ
   em — Luật Bảo vệ Dữ liệu Cá nhân 91/2025/QH15 (đồng ý kép 7–15 tuổi) +
   FTC COPPA 2025.
3. **Chống Thiết kế Gây Nghiện & Không Paywall Dụ Trẻ (Parent-First).**
   Tài khoản trẻ dưới 16 tuổi do phụ huynh khởi tạo và làm chủ. Bộ đếm
   thời gian cấp hệ thống (60 phút/game, 180 phút/ngày theo NĐ 147),
   phiên chơi gọn 15–20 phút có điểm kết thúc tích cực, **không** rương
   thưởng ngẫu nhiên kiểu cờ bạc (loot box), **không** phạt xóa chuỗi gây
   lo âu khi trẻ nghỉ ốm. Mọi nâng cấp trả phí khóa sau **mã PIN phụ
   huynh** — chấm dứt "khóa rương lấp lánh trước mặt trẻ để dụ vòi tiền"
   (bài học khiếu nại FTC của Prodigy Education).
4. **Biến giờ chơi thành cầu nối tình cảm gia đình.** Mỗi cuối tuần,
   **Bản tin Đồng hành** gửi cha mẹ: con rèn luyện được kỹ năng tư duy
   nào, đã mở khóa câu Lời Chúa nào trong game, kèm **1 câu hỏi trò
   chuyện ngắn trên bàn ăn** để cha mẹ lắng nghe và khẳng định giá trị
   của con (học theo nhịp *Parent Cue*).
5. **AI Có Gu Thẩm mỹ và An toàn Tuyệt đối.** Mọi tương tác AI trên
   Game9K **chỉ phục vụ gợi ý học tập / tạo *Game Plan*** — tuyệt đối
   **không** chạy chatbot đóng vai bạn thân gây lệ thuộc cảm xúc cho trẻ
   em (chuẩn an toàn hướng tới đề xuất **EU KIDS Act** và Nghị quyết về AI
   trong giáo dục của **CNIL/GPA tháng 12/2026**).

---

## 3. Game trên Game9K phải có sức hút game thủ thực sự — 4 nguyên lý

Thị trường game mang giá trị đức tin còn khoảng trống: *Bible App for
Kids* (**hơn 141 triệu lượt cài đặt** toàn cầu) mạnh về phủ; *TruPlay
Games* (huy động 20 triệu USD, cựu nhân sự Nintendo/Disney/Sony/Xbox),
*Guardians of Ancora*, *Stained Glass* chứng minh game đức tin hoàn toàn
đạt đỉnh cao giải trí. Game9K vận hành:

1. **"Gameplay đi trước — Lời Chúa là Cơ chế Sống" (không thuyết giáo).**
   Vào chơi tức thì **< 3 giây**, 3 phút đầu lôi cuốn (chuẩn Poki — không
   chữ dài, không thua sớm gây nản). Lời Chúa hóa thành **manh mối và lựa
   chọn có hệ quả**: trẻ vận dụng khôn ngoan, can đảm, trung thực, tha
   thứ để giải đố và mở khóa nhánh cốt truyện — phần sống đạo **chính
   là** hành động cốt lõi, không phải lớp sơn phủ. Câu hỏi ngược của
   thị trường phải được trả lời: *"trò chơi an toàn đến đâu cũng không
   giữ chân được nếu điều khiển tệ và không vui."*
2. **Cốt truyện & thế giới quan đa tầng — 2 dòng nội dung:**
   - ***Dòng (a) Di sản Kinh Thánh Sống động:*** *Stained Glass* (xếp
     mảnh kính màu mở khóa nhân vật Kinh Thánh kể câu chuyện thật),
     *Guardians of Ancora* (phiêu lưu giải đố theo sứ vụ Tin Mừng) —
     trung thực với Kinh Thánh, giàu phiêu lưu giải đố.
   - ***Dòng (b) Vũ trụ Sáng tạo Kiểu Dụ ngôn (Woven Truth):*** lồng ghép
     Toán, Logic, Khoa học và nhân đức phổ quát vào thế giới tưởng
     tượng giàu cảm xúc (kiểu *RhymVerse* của TruPlay) — mở rộng mạnh
     tệp ngoài cộng đồng Kitô giáo (LightSide: 1/3 trong 7 triệu người
     chơi không theo đạo; TruPlay: 58% người ngoài đạo quan tâm).
   - **Ranh giới kinh doanh:** Game9K **tuyệt đối không** dùng cơ chế bán
     NFT/tiền mã hóa cho trẻ em — chỉ học tư duy cốt truyện và chất
     lượng sản xuất.
3. **Lộ trình tiến triển qua Game Plan — "Hộ chiếu Nhà Thám Hiểm":**
   mỗi *Game Plan* 3 Chặng (§8.1) cho trẻ một hành trình có mục đích:
   - ***Chặng 1 — Khởi động & Chạm Cảm hứng:*** thắng màn đầu 85–95%,
     tự tin tức thì.
   - ***Chặng 2 — Rèn luyện Cốt lõi:*** kỹ năng Toán/Logic/Ngôn
     ngữ/Khoa học hoặc cốt truyện Kinh Thánh khớp đầu vào.
   - ***Chặng 3 — Thực hành & Gắn kết:*** nhiệm vụ Co-op/sáng tạo, kết
     thúc bằng **Thẻ 9K Highlight** + gợi ý hành động thực tế cho gia
     đình — *Trí tuệ* và *Trái tim* cùng tiến bộ, kỷ luật phiên chơi tự
     giác thành tựu đáng tự hào.
4. **Động cơ được game hóa đạo đức** (khung **Octalysis** + **RITEC-8 của
   UNICEF** + tinh thần khích lệ **Don Bosco**):
   - *Epic Meaning:* trẻ không cày điểm — trẻ cùng bạn bè thắp sáng thành
     phố, khôi phục thư viện ánh sáng, bảo vệ muôn loài.
   - *Creativity & Agency:* tùy biến nhân vật, xây không gian riêng, làm
     thiệp/tranh gửi người thân.
   - *Flow State:* độ khó thích ứng, phản hồi ấm áp (*"Con làm tốt lắm"*,
     *"Thử thêm một cách khác nhé"*).
   - *Loyalty không gây lo âu:* **Chuỗi Nhịp độ Tuần có Khiên Bảo vệ tự
     động** (nghỉ ốm không phạt), sự kiện cố định (*"Thứ Sáu Khám
     phá"*, *"Nhiệm vụ Chúa Nhật cùng Gia đình"*), điểm **XP Loyalty**
     để trẻ cùng cha mẹ bình chọn game nhân văn tiếp theo trên
     **Game9K Launchpad**.

---

## 4. Kiến trúc 3 tầng — đặt Lời Chúa vào "nhân lõi"

| Tầng | Phương thức hiện thực hóa | Nguyên tắc tạo sức hút |
| --- | --- | --- |
| **1 · Theme / Design System** | Áp dụng tuyên ngôn theme9k.vercel.app và chuẩn **Pl 4,8**: ngôn ngữ thị giác tươi sáng, giàu hy vọng, âm thanh khích lệ, chuyển động mượt mà, tối giản rào cản thao tác (*One line to install* cho dev, chơi ngay **< 3 giây** cho người chơi). | Biến sự tinh tế thẩm mỹ thành **lời mời gọi tự nhiên**: thay vì chỉ cấm đoán game độc hại, tạo một thế giới đủ đẹp và hào hứng để trẻ tự nguyện chọn vào. |
| **2 · 9K Highlights — Chơi → Nhớ → Sống** | Vòng lặp 3 nhịp: **(1) Chạm trong Game** — khi trẻ vượt thử thách bằng trung thực/tha thứ/hợp tác, câu Kinh Thánh mở khóa như **Thẻ Ánh Sáng** có minh họa và giọng đọc ấm (học cách kể chuyện giàu hoạt ảnh của *Bible App for Kids*); **(2) Lưu & Suy niệm 10 giây** vào Sổ tay Highlights theo chủ đề (*Can đảm, Bình an, Tình bạn, Khôn ngoan*); **(3) Sống ngoài đời thực** qua thử thách nhỏ đồng bộ sang **Cổng Phụ huynh**. | Giữ vững ranh giới đạo đức: **công cụ phục vụ Lời Chúa, không biến Lời Chúa thành công cụ cày chỉ số**. Thưởng cho hiểu sâu và áp dụng thực tế, không ép lướt nhanh giữ chuỗi. |
| **3 · Gameplay & World-building** | Song song **2 dòng nội dung** (§3.2): Di sản Kinh Thánh Sống động (*Stained Glass*, *Guardians of Ancora*) và Vũ trụ Dụ ngôn *Woven Truth* (Toán/Logic/Khoa học/nhân đức). | **Gameplay đi trước — Lời Chúa là cơ chế sống:** vòng lặp giải đố, sáng tạo, khám phá phải đủ hấp dẫn để trẻ mê chơi như game thương mại; cách kể kiểu dụ ngôn mở rộng tệp ngoài cộng đồng Kitô giáo. |

---

## 5. Ranh giới đạo đức khi đặt Lời Chúa vào cơ chế game hóa

> **"Công cụ phục vụ Lời Chúa, chứ không biến Lời Chúa thành công cụ cày chỉ số."**

1. **Không biến đọc/nghe Lời Chúa thành áp lực giữ chuỗi (Streak Anxiety):**
   thưởng cho *tương tác sâu* (lưu Highlight, trả lời suy niệm, chia sẻ với
   cha mẹ); **không bao giờ phạt** xóa thành quả khi trẻ nghỉ vài ngày.
2. **Lời mời gọi dịu dàng** thay vì thông báo làm phiền — nhắc nhở nhẹ nhàng
   vào khung giờ gia đình tự chọn, không lặp dày.
3. **Chất lượng sản xuất tương xứng thông điệp:** game phải hay ngang tầm
   thị trường thương mại (tiêu chuẩn TruPlay). **Launchpad theo phiên bản**
   là cơ chế bảo chứng: chỉ game vừa giữ vững Lời Chúa vừa có gameplay
   xuất sắc mới được giải ngân và lên kệ.
4. **AI trong ranh giới Cam kết #5:** AI Game Plan gợi ý học tập — không
   chatbot bạn thân, không dữ liệu trẻ em ra ngoài, không mô hình quyết
   định thay phụ huynh.

---

## 6. Game9K Launchpad & Funding theo từng phiên bản

**Kiến trúc Hai Luồng (Dual-Track)** — hợp pháp ngay từ đầu:

- **Luồng 1 — Cộng đồng đồng hành phi tài chính:** phụ huynh, giáo viên,
  học sinh mua trước quyền lợi số (*Founder Pass*, vật phẩm, Early Access)
  hoặc dùng **XP Loyalty bỏ phiếu** — *không* đầu tư tài chính nhận lợi nhuận.
- **Luồng 2 — Quỹ Cấp vốn theo cột mốc (Milestone Publishing Fund):** vốn
  thực từ ngân sách Game9K / nhà đầu tư chuyên nghiệp / pháp nhân quỹ-SPV,
  giải ngân theo **5 vòng phiên bản** (84% hợp đồng phát hành 2026 gắn giải
  ngân với mốc phát triển — khảo sát Voyer Law):

| Vòng / Phiên bản | Giải ngân (ví dụ 100K USD) | Cổng KPI dữ liệu thực (tóm tắt) |
| --- | --- | --- |
| **V1 · v0.1 Prototype** | **10%** | TTFF < 10s; điểm hấp dẫn lõi ≥ 4,0/5 (100 trẻ); thẩm định sư phạm ≥ 75/100 |
| **V2 · v0.4 Alpha** | **25%** | ≥ 1.000 người thử; **D1 ≥ 32%**; FTUE ≥ 75%; tải < 3s; 0 lỗi P0 |
| **V3 · v0.8 Beta** | **30%** | ≥ 5.000 người thử; **D1 ≥ 38%, D7 ≥ 14%**; phiên ≥ 8 phút; tiến bộ kiến thức ≥ 15%; rà soát NĐ 147 |
| **V4 · v1.0 Launch** | **25%** | phủ chương trình cam kết; **D30 ≥ 6%**; cộng đồng ≥ 4,3/5; thủ tục G2/G3/G4 |
| **V5 · v1.5+ LiveOps** | **10%** | **DAU/MAU ≥ 22%**; phụ huynh hài lòng ≥ 85% |

**Thước đo 3 Vòng tròn** thẩm định mọi dự án: *(1)* Sức hút gameplay thực
tế (D1/D7 từ người chơi thật) · *(2)* Giá trị Trí tuệ – Sư phạm · *(3)*
Chuẩn Nhân bản – Đạo đức theo **Pl 4,8 & 4 cột trụ**. Studio **giữ 100%
IP**, không pha loãng cổ phần.

---

## 7. Định hướng từ cuộc họp nâng cấp trải nghiệm

- **Cộng đồng = lợi thế:** khi đạt **1–2 triệu người dùng**, công nghệ càng
  mạnh thì lợi thế cạnh tranh càng lớn — cộng đồng là tài sản trước công nghệ.
- **Product trước tiên:** mô hình này bắt buộc phải có user — sản phẩm phải
  khiến người dùng *thích, quay lại, ở lại lâu, và lan truyền (viral)*.
- **Design & User Flow là khâu sống còn:** cực kỳ chú trọng; người dùng
  vào mà nhàm chán hoặc không hiểu cách dùng là thoát ngay.
- **AI phân tích thực chiến:** dùng mô hình frontier (Claude…) để phân tích
  mô hình, ước lượng người dùng trung bình và chỉ ra *việc cần làm ngay*.
- **Điểm sáng (USP) trước marketing:** tiền bơm vào phải nuôi một điểm nhấn
  khác biệt tự thân — **Bánh đà "Play-to-Prove"** dẫn đường bởi **AI Game
  Plan cá nhân hóa mang bản sắc Lời Chúa** (4 nhịp: Ô Tìm kiếm Ý định →
  Sàng lọc Pl 4,8 → Loyalty Đạo đức & 9K Highlights → Launchpad theo
  phiên bản), không chỉ mua quảng cáo.
- **Research sâu:** benchmark ứng dụng trẻ em (mốc "141 triệu lượt tải"),
  khảo sát trực tiếp cộng đồng trẻ chơi game và người làm game giàu kinh
  nghiệm trước khi chốt hướng.

---

## 8. Trụ cột sản phẩm & tính năng đề xuất theo Kim chỉ nam

### 8.1 Ô Tìm kiếm AI theo Mục tiêu Học tập & Trích dẫn Kinh Thánh → Game Plan
*(Trụ cột mới của chiến lược — Intent-to-Game-Plan Engine)*

Biến **Ô Tìm kiếm trung tâm trên trang chủ** (và tổ hợp **Ctrl+K** kế thừa
từ F-14) thành bộ điều phối Học tập & Sống Lời Chúa — *"Một ô nhập — ra
ngay lộ trình chơi"*, **luồng 3 bước**:

- **Bước 1 — Nhập hoặc dán tự nhiên** (không cần nhớ tên game):
  - *Mô tả kết quả học tập:* "Bé lớp 3 hay sợ bảng cửu chương, dễ mất tập
    trung, muốn con tự tin tính nhẩm và rèn tính kiên nhẫn trong 2 tuần".
  - *Trích dẫn Kinh Thánh / chủ đề nhân đức:* "Lc 11,28 — Phúc thay kẻ
    lắng nghe…", "St 1,27", "Pl 4,8", "Giúp con học cách tha thứ và biết
    chia sẻ với em".
  - *Bối cảnh gia đình/lớp học:* "15 phút chơi cuối tuần cùng con 7 tuổi
    sau giờ đi lễ".
- **Bước 2 — Truy xuất ngữ nghĩa & sinh Game Plan cá nhân hóa (dưới 2
  giây):** sắp xếp thành **Lộ trình Chơi 3 Chặng**:
  1. **Chặng 1 — Khởi động & Chạm Cảm hứng (5 phút):** 1 game khó nhẹ,
     vào chơi < 3 giây, thắng màn đầu 85–95%.
  2. **Chặng 2 — Rèn luyện Cốt lõi (10 phút):** 1–2 game lồng kỹ năng
     (Toán, Logic, Ngôn ngữ, Khoa học) hoặc cốt truyện Kinh Thánh khớp
     đầu vào (Neo: ánh xạ cột trụ — St 1,27, Lc 11,28, Mt 22,37-39,
     Pl 4,8).
  3. **Chặng 3 — Thực hành, Lưu Highlight & Gắn kết (5 phút):** 1 nhiệm
     vụ Co-op/sáng tạo, kết thúc bằng **Thẻ 9K Highlight** khớp trích
     dẫn ban đầu + **1 gợi ý hành động thực tế** cho gia đình.
- **Bước 3 — Kích hoạt động lực & lưu một chạm:** thanh tiến độ trực
  quan, danh hiệu chặng (*Hộ chiếu Nhà Thám Hiểm*), nút **"Bắt đầu Chặng
  1 ngay" không cần đăng nhập trước**; phụ huynh/giáo viên **chia sẻ
  đường dẫn Game Plan** cho cả gia đình/lớp học bằng 1 chạm.

**Kỹ thuật:** giai đoạn 1 — trình khớp ý định phía client trên kho
`playcombo-games.json` (từ khóa kỹ năng/nhân đức/kinh thánh, song ngữ
VI/EN, nhúng trong URL để chia sẻ, không PII). Lộ trình nâng cấp:
**PostgreSQL + pgvector (HNSW) hybrid search** (text + vector ngữ nghĩa +
ánh xạ cột trụ + thông số nhịp độ chơi) sinh plan dưới 2 giây; AI chỉ
phục vụ gợi ý — nằm trong **Cam kết #5**.

### 8.2 Review Highlights (trích dẫn Lời Chúa trong review)

Trên nội dung review game của mọi người: khen nội dung review hoặc **trích
dẫn Kinh Thánh vào chỗ "Highlights"** — mô hình
[9K-Highlights](https://github.com/khanhlegood2/9K-Highlights)
([demo](https://9k-highlights.vercel.app/)), nối tiếp vòng lặp
*Chơi → Nhớ → Sống* ở Tầng 2.

### 8.3 AI công nghệ mới, có đạo đức

Ứng dụng nội bộ [richdreamer](https://github.com/xuankhanh1612/richdreamer)
(tạo hình ảnh giàu chi tiết) và
[HunyuanOCR](https://github.com/khanhlegood3/HunyuanOCR) (nhận dạng chữ)
hỗ trợ sản xuất Highlight/asset — luôn tuân thủ Ranh giới đạo đức (§5)
và **Cam kết #5**: AI phục vụ Lời Chúa và trải nghiệm, không phục vụ chỉ
số, không chatbot bạn thân.

---

## 9. Quan hệ với các Skill kỹ thuật trong repo

| Skill | Vai trò thực thi Charter |
| --- | --- |
| [async-first-loading.md](async-first-loading.md) | Tôn trọng thời gian của gia đình: trang vẽ sớm, dữ liệu nặng vào Suspense. |
| [mobile-first-poki.md](mobile-first-poki.md) | Trẻ em vào bằng điện thoại trước — mobile được thiết kế & kiểm chứng đầu tiên. |
| [design-quality-scorecard.md](design-quality-scorecard.md) | Chấm điểm 0–100 mọi thay đổi UI; hạng mục **Content honesty** đối chiếu Charter: không claim/stats/feature bịa (bài học "300K+", "hàng nghìn game thủ"). |

**Checklist bắt buộc cho mọi PR sản phẩm mới:** (1) có vượt qua được bộ lọc
Pl 4,8 (cột trụ 4) không? (2) có củng cố 5 Cam kết phụ huynh hay vô tình
phá một cam kết — đặc biệt Cam kết #5 (AI an toàn)? (3) cơ chế thưởng có
gây streak-anxiety/loot-box không? (4) Lời Chúa nằm trong cơ chế chơi hay
chỉ là lớp trang trí? (5) điểm nào của K1→K2→K3 và
MINDSET→ACTION→IMPACT mà feature này phục vụ? (6) tính năng AI có chỉ gợi
ý học tập/Game Plan và không trở thành chatbot lệ thuộc cảm xúc?
