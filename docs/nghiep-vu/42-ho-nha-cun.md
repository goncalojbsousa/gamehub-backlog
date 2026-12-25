# 42 · Họ nhà Cún: gia phả của ChipFox (đề xuất, chờ duyệt)

Ngày: 19/12/2026. Trạng thái: **đã duyệt và đã làm** (chủ dự án duyệt 10 nhân vật ngày 19/12/2026): mục "Họ nhà Cún" ở cuối `/chip` và trang `/chip/family`. Mã: `src/components/chip-family/`. Đi kèm: [`41-linh-vat-cao-chip.md`](41-linh-vat-cao-chip.md), [`docs/research/linh-vat-chip-open-source.md`](../research/linh-vat-chip-open-source.md) (mục 5: thư viện vẽ cây gia phả).

## 0. Yêu cầu

Chủ dự án (nguyên văn): "Hãy nghiên cứu thêm open source để làm: Hệ gia phả cho Linh Vật cún Chip ông bà, bố mẹ, anh chị em, cháu."

**Chủ dự án đã chốt (19/12/2026, nguyên văn):** "Họ nhà Cún và dùng hình phiên đó đang design đẹp đó".

- Gia đình của Chip tên là **"Họ nhà Cún"**. Đây là tên gọi thân mật của cả nhà. Linh vật vẫn tên là **ChipFox**, và hình giữ đúng nét vẽ Chip ở bản phác 1 (dáng cáo, má tròn, hai chấm lông mày, khăn xanh ghim sao).
- Mọi nhân vật vẽ cùng hệ hình khối với Chip. Mỗi người khác nhau ở màu nhấn, phụ kiện, cỡ người và độ tuổi.

## 1. Nhân vật: 4 đời, 10 nhân vật của Họ nhà Cún

Luật chung:

- Ai cũng cùng hệ hình khối với Chip: đầu chibi, mắt sao, khăn quàng, má hồng.
- Mỗi người khác nhau ở ba điểm: **màu lông**, **màu khăn** (màu nhấn riêng) và **một vật đặc trưng**. Nhờ vậy ở 40 px vẫn phân biệt được (xem `docs/brand/chip-fox/board-nho.png`).
- **Độ tuổi:** ông bà có lông nhạt hơn, mõm trắng và chỏm lông trắng ở hai má; ông thêm kính tròn. Các cháu nhỏ hơn, đầu to so với người, mắt to hơn khoảng 18%.
- **Tên:** phần tên riêng (Sồi, Mây, Ốc…) **giữ nguyên ở 12 ngôn ngữ**, giữ cả dấu; riêng tiếng Nga, Nhật, Hàn viết theo chữ của ngôn ngữ đó. Riêng "Chip" luôn là chữ Latin, không dấu, ở cả 12 ngôn ngữ (chủ dự án 19/12/2026, `docs/quy-tac/01-san-pham.md` luật P12). Từ chỉ quan hệ (Ông, Bà, Bố, Mẹ, Chị, Anh, Em, Bé) **được dịch**. Ví dụ: en "Grandpa Sồi", ja "ソイおじいちゃん". Tên gia đình: vi "Họ nhà Cún", en "The Cún family".

| Đời | Tên | Màu nhấn | Vật đặc trưng | Tính cách (một câu) | Vai trò trong Game9K |
| --- | --- | --- | --- | --- | --- |
| 1 | **Ông Sồi** | xanh lá `#16A34A` | Kính tròn | Chậm rãi, biết tên mọi loài cây, thích kể chuyện ngày xưa. | Kể chuyện chặng 1: rừng, gió, mưa trên Trái Đất |
| 1 | **Bà Mây** | xanh trời `#0EA5E9` | Mũ nồi len | Hiền, hay đoán thời tiết qua hình mây. | Kể chuyện mây, mưa, mùa ở chặng 1; câu đố thời tiết |
| 2 | **Bố Ốc** | cam đất `#D97706` | Mũ bảo hộ vàng | Kỹ sư cẩn thận, siết từng con ốc. | Kỹ sư 9KShip: giải thích món lắp thêm mỗi chặng |
| 2 | **Mẹ Gió** | đỏ `#EF4444` | Mũ lưỡi trai đỏ | Nhanh nhẹn, thích lái xe và đi xa. | Lái 9KCar, dẫn phần "đáp xuống hành tinh" |
| 3 | **Chị Na** | tím `#8B5CF6` | Kẹp tóc ngôi sao | Chị cả, mê bản đồ và các hành tinh đá. | Dẫn chặng 2–5 (Mặt Trăng, Sao Hỏa, Sao Kim, Sao Thủy) |
| 3 | **Anh Khoai** (chồng chị Na) | nâu `#92400E` | Mũ đầu bếp | Vui tính, nấu ăn ngon, hay nhắc cả nhà nghỉ ăn uống. | Lời nhắc nghỉ giải lao, uống nước (thay cho cảnh báo khô khan) |
| 3 | **Chip** (ChipFox) | xanh Chip `#2563EB` | Khăn xanh, ghim sao | Tò mò, ấm áp, mê lái xe. | Người dẫn chuyện chính, Hỏi Chip |
| 3 | **Em Đậu** | xanh ngọc `#14B8A6` | Mũ len | Em út của ba anh chị em, mê các hành tinh khí khổng lồ. | Dẫn chặng 6–9 (Sao Mộc, Sao Thổ, Sao Thiên Vương, Sao Hải Vương) |
| 4 | **Bé Tiêu** (con chị Na) | san hô `#FB7185` | Nơ hồng | Lanh lợi, hỏi "vì sao" liên tục. | Người chơi nhỏ mẫu: chơi trong giới hạn giờ, đi ngủ đúng giờ |
| 4 | **Bé Mít** (con chị Na) | xanh nõn `#84CC16` | Mũ len có quả bông | Nhút nhát, thích vẽ và xếp hình. | Người chơi nhỏ mẫu: rủ ông bà chơi cùng (nhóm Gia đình) |

Chặng 10 Mặt Trời do cả Họ nhà Cún cùng dẫn: một phim kết mùa có đủ 10 nhân vật.

## 2. Nối với tính năng nhóm Gia đình

- Họ nhà Cún là **"gia đình mẫu"** ở trang giới thiệu nhóm Gia đình: cho thấy một gia đình 4 đời chơi cùng nhau thế nào (ông bà kể chuyện, bố mẹ lái tàu, các cháu chơi trong giờ cho phép).
- Khi người chơi lập nhóm Gia đình, gợi ý vai trò giống Họ nhà Cún (người kể chuyện, người dẫn chặng) **chỉ để vui**, không bắt buộc và không ảnh hưởng XP.
- Bé Tiêu và Bé Mít minh hoạ đúng luật đã có cho người dưới 18 (giới hạn giờ theo Nghị định 147/2024, luật A7). Ví dụ: "Bé Tiêu đi ngủ rồi, mai chơi tiếp nhé." Câu này dùng hình `chip-ngu`, không đếm ngược, không gây áp lực.

### Không dark pattern

- **Không bao giờ** có câu kiểu "Ông bà buồn vì bạn không chơi", "Bé Mít đang chờ bạn", "Đừng để Chip cô đơn".
- Nhân vật Họ nhà Cún **không bao giờ nhắn trước** để kéo người chơi quay lại, ngoài các tin đã có lịch của Điện thoại của Chip (tài liệu 31). Bỏ lỡ không mất gì.
- Không có "điểm tình thân", "mức yêu thương" hay thanh tụt dần khi vắng mặt.
- Không bán nhân vật, không mở khoá nhân vật bằng tiền hay may rủi. Cả 10 nhân vật hiện cho mọi người, ngay từ đầu.
- Không nghi lễ, không thờ cúng, không gắn với tôn giáo (luật A6). Không có nhân vật "đã mất" hay "ở trên trời".

## 3. Bản phác

- Chân dung 10 nhân vật: `docs/brand/chip-fox/gia-pha/<id>.svg`. Bảng duyệt: `gia-pha/board.png` (200 px). Cỡ 40/64 px, sáng và tối: `board-nho.png` (hai hàng cuối).
- Sơ đồ gia phả mẫu: `docs/brand/chip-fox/gia-pha/so-do.svg` và `so-do.png`.
  - Đời 1: Ông Sồi — Bà Mây, có con là Bố Ốc.
  - Đời 2: Bố Ốc — Mẹ Gió, có ba con: Chị Na, Chip, Em Đậu.
  - Đời 3: Anh Khoai — Chị Na, có hai con: Bé Tiêu, Bé Mít.
  - Chip có viền vàng để nổi bật.
- Mã vẽ: `tools/brand/chip-fox/make.cjs` (`FAMILY`, `accessory()`, `familyTree()`).

## 4. Nơi hiện gia phả (đã làm)

**Chỗ:** một mục "Họ nhà Cún" ở cuối trang `/chip` (Điện thoại của Chip: bốn hàng chân dung 48 px và nút "Xem gia phả Họ nhà Cún"), và trang riêng **`/chip/family`** (đường dẫn tiếng Anh; chưa từng có `/chip/nha` nên không cần chuyển hướng). Không đặt trên trang chủ. Liên kết từ trang nhóm Gia đình để làm sau.

| Màn hình | Cách hiện |
| --- | --- |
| **1440×900** | Hai cột: bên trái là sơ đồ gia phả (SVG, dính khi cuộn), bên phải là thẻ của từng người theo đời: chân dung 64 px, tên, tính cách, vai trò. Không cần thu phóng. |
| **390×844** | Không hiện sơ đồ (chữ sẽ quá bé). Xếp **theo đời**: mỗi đời một tiêu đề và lưới thẻ hai cột (chân dung, tên, tính cách, vai trò), không có gì cuộn ngang, không cần bấm mở. Từ 768 px trở lên sơ đồ hiện lại. |

- Kỹ thuật: SVG thuần, toạ độ cố định, **không thêm thư viện** (lý do ở bài nghiên cứu mục 5). Chữ tên và vai trò lấy từ i18n đủ 12 ngôn ngữ.
- Ảnh chân dung tải lười (lazy), mỗi hình khoảng 1 kB gzip.

## 5. Quyết định

Chủ dự án (19/12/2026): tên "Họ nhà Cún", giữ nét vẽ Chip, duyệt 10 nhân vật, hiện ở cuối `/chip` và trang `/chip/family`.

## 6. Triển khai

| Bước | Việc | SQL? |
| --- | --- | --- |
| 1 (đã làm) | Câu chữ tên, tính cách, vai trò × 12 ngôn ngữ: `src/components/chip-family/copy.ts` và `copy-locales/`; SEO `seo.chipFamily.*` | Không |
| 2 (đã làm) | Component `ChipFamily` (SVG thuần), mục "Họ nhà Cún" ở `/chip`, trang `/chip/family`, sitemap; chân dung `public/brand/chip-fox/family/*.svg` | Không |
| 3 | Lời dẫn chặng 2–9 chuyển sang Chị Na hoặc Em Đậu; lời nhắc nghỉ chuyển sang Anh Khoai và Bé Tiêu | Không |

Không cần lưu gì vào cơ sở dữ liệu: Họ nhà Cún là nội dung cố định trong mã.
