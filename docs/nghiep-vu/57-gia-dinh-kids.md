# 57 · Gia đình & Kids (`/family`)

Chủ dự án, 20/12/2026: `/family` thành một "menu" Gia đình & Kids có phong cách riêng, giống mục trẻ em và gia đình của Poki/CrazyGames. Hình: gia đình ChipFox vui chơi trên Trái Đất, một chiếc phi thuyền ở góc, **hoàn toàn không có crypto**. Phong cách tham khảo (chỉ phần hình) là mẫu Framer DuckCoin: trời xanh tươi, mây trắng bo tròn kiểu hoạt hình, tiêu đề rất to, đậm, trắng, nút và liên kết vàng có gạch chân, cảnh hoạt hình ở nửa dưới màn đầu.

Đường dẫn giữ nguyên `/family` (tiếng Việt), các ngôn ngữ khác ở `/en/family`, `/ja/family`… theo đường dẫn ngôn ngữ của PR #230; trang nằm ở `src/app/[lang]/family/page.tsx`, tiêu đề tab theo ngôn ngữ của địa chỉ. Tên menu (`nav.family`) đổi thành "Gia đình & Kids" ở cả 12 ngôn ngữ.

## Bố cục

1. **Hero** (`src/components/family-hub/hero.tsx`)
   - Nền trời chuyển màu `#338AFF → #5ACDFF`, ba đám mây SVG vẽ ngay trong trang (vài trăm byte).
   - Tiêu đề `<h1>` "Gia đình & Kids" rất to (`clamp(2.75rem, 11vw, 7.5rem)`), trắng, có bóng xanh đậm.
   - Nút vàng `#FFEA00` "Chơi ngay ↓" (chữ xanh đậm, gạch chân) và liên kết vàng gạch chân "Khu phụ huynh ↓".
   - Ba lời hứa ngắn: chỉ game mọi lứa tuổi, không game bài hay may rủi, ba mẹ đặt giờ chơi.
   - Cảnh `public/brand/chip-fox/family-play.svg`: Họ nhà Cún (đúng 10 nhân vật của `src/components/chip-family/data.ts`, cùng màu lông, khăn, mũ như chân dung) dã ngoại, đá bóng, thả diều trên đồi cỏ. Vẽ bằng `familyPlay()` trong `tools/brand/chip-fox/make.cjs`, dùng lại thân, tư thế, mũ của Chip; 60 kB, gzip 3,6 kB, không ảnh raster. Khúc giữa (x 450–1150) giữ bố mẹ, Chip và trận bóng để điện thoại cắt hai bên vẫn thấy cả nhà.
   - Góc trời: **9KShip** chính thức (hướng B, `card-flying.svg`, PR #195): tên lửa thân dài, Chip ở ô cửa. Không đĩa bay, không UFO (luật A8).
2. **Các hàng game** (`src/components/family-hub/rows.tsx`, chọn ở server bằng `src/lib/shelves/family.ts`). Năm hàng, mỗi hàng tối đa 12 game, một game chỉ ở một hàng:

   | Hàng | Lấy từ |
   | --- | --- |
   | Cho bé | Tên game có "kids", "baby", "toddler"…; game đã lên kệ trước, rồi kho mở (vẫn mọi lứa tuổi, không ẩn) |
   | Chơi cùng nhau | `TOGETHER_IDS` (hai người một máy) + Ô ăn quan, Cờ caro, Cờ vua 3D |
   | Học mà chơi | Game tự làm (trí nhớ, tính nhẩm, 2048, Sudoku…) rồi thể loại Đố vui, Trí nhớ |
   | Nhẹ nhàng | Giải đố, ghép hình, xếp màu |
   | Vận động | Thể thao, đua xe |

   - Mọi game: tuổi tối thiểu 0 (sau cả mức admin chấm trong `GameCuration.ageRating`), không bị ẩn, không phải game xúc xắc (A2), tên không có chữ ma quái (A8).
   - Game HTMLGames (có tường chặn quảng cáo) xếp cuối.
   - Kho không có dữ liệu tuổi chi tiết hơn "mọi lứa tuổi", nên chia theo kiểu chơi.
   - Thẻ là `GameRail` như trang chủ (vuốt trên điện thoại, lưới 2 hàng × 5–6 cột trên laptop), bo `rounded-2xl` với viền trắng dày trên nền trời nhạt.
3. **Khu phụ huynh** (`src/components/family-hub/parents-zone.tsx`). Mọi chức năng cũ của `/family`, không bỏ gì:
   - Nhóm gia đình: `FriendsView kind="FAMILY"`, tiêu đề hạ xuống `h3` để trang chỉ có một `h1`.
   - Thẻ Phòng phụ huynh: nói rõ phòng nằm trong từng nhóm (`parent-room.tsx` ở `/family/[id]`, không đổi), có link `/parents`.
   - Hỏi Chip cho phụ huynh: `ChipTalkFamily`, vẫn nạp lười.
   - Ba nút nhảy nhanh tới ba phần.
   - Laptop: nhóm và phòng phụ huynh bên trái, Hỏi Chip bên phải.

## Chữ và font

- Chữ riêng của trang ở `src/components/family-hub/copy.ts` (vi, en) và `copy-locales/` (10 ngôn ngữ, tải khi chọn). Kiểm tra: `node --import tsx tools/i18n/check-page-copy.mjs ../components/family-hub`.
- Font tiêu đề: **Be Vietnam Pro Black** (SIL OFL 1.1), tự host qua `next/font/local`, cắt còn Latin và tiếng Việt (32 kB woff2). Không gọi CDN font.
- **Không dùng Black Han Sans** như gợi ý trong brief: file font không có chữ Latin có dấu nào (kiểm bằng fontTools, thiếu cả "đ", "à", "é"), nên "Gia đình" sẽ lẫn hai font trong một từ. Chữ Trung, Nhật, Hàn, Ả Rập, Hindi, Nga dùng font đậm của hệ thống.

## Tốc độ

- JS tải đầu (gzip): 171 → 181,6 kB, do thêm năm hàng game. Ngân sách mới `/family/page`: 190 kB (`tools/perf/budget.mjs`).
- Hai ảnh hero là SVG tĩnh.
- Trang tĩnh, làm lại sau 10 phút (`revalidate = 600`), như kệ trang chủ.

## An toàn

Không crypto, coin, token, NFT, ví, mua bán, kể cả trong chữ, hình hay tên biến hiển thị. Không game bài, cờ bạc; không đĩa bay, người ngoài hành tinh. Test `tests/player/family-hub.test.ts` kiểm các hàng game, chữ ở 12 ngôn ngữ và file SVG.

## Ảnh trước và sau

| Cỡ | Trước | Sau |
| --- | --- | --- |
| 390×844, màn đầu | ![](anh/57-gia-dinh-kids-truoc-390x844-man-dau.webp) | ![](anh/57-gia-dinh-kids-sau-390x844-man-dau.webp) |
| 1440×900, màn đầu | ![](anh/57-gia-dinh-kids-truoc-1440x900-man-dau.webp) | ![](anh/57-gia-dinh-kids-sau-1440x900-man-dau.webp) |
| 390×844, cả trang | [ảnh](anh/57-gia-dinh-kids-truoc-390x844.webp) | [ảnh](anh/57-gia-dinh-kids-sau-390x844.webp) |
| 1440×900, cả trang | [ảnh](anh/57-gia-dinh-kids-truoc-1440x900.webp) | [ảnh](anh/57-gia-dinh-kids-sau-1440x900.webp) |

Chụp ở `deviceScaleFactor` 2. Bản build chạy trên máy không có database, nên khu phụ huynh hiện dạng mẫu (chưa có nhóm nào).

**Chưa đặt cạnh ảnh Poki/CrazyGames:** mạng của phiên làm việc chặn `poki.com` và `www.crazygames.com` (HTTP 403), nên không chụp được.

**Tự nhận xét** (so với mục kids của Poki/CrazyGames theo trí nhớ, chưa đối chiếu ảnh thật):

- Điểm mạnh:
  - Màn đầu có nhân vật riêng của Game9K, kiểu đó Poki/CrazyGames không có.
  - Trên điện thoại, hàng game đầu tiên đã lọt vào màn đầu.
  - Trên laptop, lưới thẻ dày 6 cột như Poki.
- Điểm kém:
  - Trên laptop, hero chiếm gần cả màn đầu; Poki đưa game lên ngay đầu trang. Có thể thu cảnh thấp lại nếu chủ dự án muốn game lên trước.
  - Thẻ game vẫn có chữ dưới ảnh (theo luật thẻ của Game9K), không phải ô ảnh thuần như Poki.
