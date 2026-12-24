# 121 · Chip soi chỗ sai

Ngày 24/12/2026. **Trạng thái: xong bản đầu, chờ chủ dự án duyệt.** Có một migration, chưa áp lên Supabase. Chưa có tiến sĩ hay giáo viên sinh học đọc lại các thẻ.

| | |
| --- | --- |
| Mã game | `g9k-chip-spot-the-mistake`, chơi ở `/play/g9k-chip-spot-the-mistake`, tệp ở `public/g/chip-spot-the-mistake/` |
| Môn, danh mục | Sinh học, `puzzle` |
| Kỹ năng | LOGIC, phụ MEMORY |
| Một lượt | 5 loài, 10 chỗ sai |
| Ngôn ngữ | Đủ 12 (giao diện, tên loài, 30 thẻ). 10 bản ngoài Việt và Anh chưa có người bản ngữ đọc lại |
| Mã và hình | Game9K viết mới; mô hình dựng bằng code. three.js r128 (MIT) có sẵn trong `public/g/vendor/`. Font SIL OFL 1.1 |
| Nguồn từng thẻ | [121b-nguon-soi-cho-sai.md](121b-nguon-soi-cho-sai.md) |

Ý tưởng "so mô hình 3D với loài thật" gợi từ Taxon3D. Game không dùng mã, mô hình, ảnh hay dữ liệu nào của Taxon3D, không dùng mô hình do AI tạo, không dùng ảnh chụp.

## 1. Cổng 1: Vì sao làm game này

| Bằng chứng | Số | Nguồn | Mức tin |
| --- | --- | --- | --- |
| Thể loại "tìm điểm khác" có nhiều người tải | Ít nhất 4 app có bậc 10 triệu+ lượt tải Android | Google Play, đọc qua trích đoạn tìm kiếm ngày 24/12/2026 | Vừa |
| Có người chơi trên cổng web | Find The Difference: khoảng 20.285 phiếu, điểm 8,8; Hidden Objects: 4,2 triệu lượt chơi | CrazyGames: [game 1](https://www.crazygames.com/game/find-the-difference) (trích đoạn), [game 2](https://www.crazygames.com/game/hidden-objects) (tài liệu 111) | Vừa |
| Giải đố dẫn đầu lượt chơi web | Brain & Puzzle 23,6% lượt chơi YouTube Playables | [Playables Radar](https://playablesradar.com/), theo skill | Vừa, ước tính |
| Người học hay nhầm đúng chuyện này | Sinh viên đại cương vẽ sai số chân, chỗ mọc chân, lẫn nhện với côn trùng | [SICB](https://sicb.org/?p=32482) (trích đoạn) | Vừa. Đây là nhu cầu kiến thức, không phải nhu cầu chơi |
| **Tín hiệu xấu** | Nhóm Hidden Objects trên điện thoại giảm cả doanh thu lẫn lượt cài | [Naavik](https://naavik.co/digest/how-niche-subgenres-are-reshaping-the-mobile-puzzle-market/) (trích đoạn) | Vừa |
| Số của chính Game9K | **Chưa có.** Phiên này không đọc database | | |

**Khoảng trống kho.** Lọc tên và mô tả của 2.177 game nhà phát hành: 25 game tìm điểm khác, 53 game tìm đồ ẩn, **0 game về giải phẫu loài vật**. Game sinh học tự làm đang có:

| Game | Nói về | Khác ở đâu |
| --- | --- | --- |
| Chip Đoán Con Gì (99) | phân loại 24 loài bằng câu hỏi | **Gần nhất.** Ở đó hỏi và loại trừ bằng chữ; ở đây xoay hình 3D và tìm bằng mắt |
| Tế bào lá, vườn đậu, ruộng lúa, giọt nước ao | tế bào, di truyền, cây lúa, vi sinh | nuôi và xây, không nói hình dáng con vật |
| Bảy game cơ thể người (86–91, 93) | cơ quan, miễn dịch | không có loài vật |

| Mục | Điểm | Lý do |
| --- | ---: | --- |
| Nhu cầu (0,40) | 66 | Thể loại có người chơi thật, nhưng đang giảm ở nhóm gần nó. Chưa có số nào cho game về giải phẫu loài |
| Khoảng trống (0,25) | 78 | Chủ đề còn trống. Trừ điểm vì thể loại đã có 78 game và đã có một game về loài vật |
| Điểm, kỷ lục, Thách bạn (0,20) | 74 | Đếm được chỗ đúng và lần chạm nhầm; mỗi ngày một đề chung. Trừ điểm vì người thuộc hết 30 thẻ sẽ chạm trần điểm |
| Làm đẹp trong một đợt (0,15) | 68 | Dựng 10 mô hình bằng code là phần tốn sức nhất |

G = 0,40·66 + 0,25·78 + 0,20·74 + 0,15·68 = **70,9. Đạt, nhưng sát ngưỡng 70.** Điểm từng mục là đánh giá của người làm. Nhu cầu dưới 64 thì game trượt. Vì vậy sau 21 ngày lên kệ nên xem số thật trước khi làm thêm loài.

## 2. Cách chơi

Một mô hình hiện ra, thanh dưới ghi "Còn 2 chỗ sai". Kéo một ngón để xoay, chụm hai ngón hoặc bấm nút để phóng, chạm vào chỗ sai.

- **Chạm đúng:** chỗ sai co lại, phần đúng nảy ra. Chip giải thích bằng một thẻ hai câu, có tên nguồn và link (mở tab mới).
- **Chạm nhầm:** "Chỗ này đúng rồi. Tìm chỗ khác nhé." Không mất lượt, không thua.
- **Gợi ý:** mô hình tự xoay và chỗ sai sáng lên. Không giới hạn. Kẹt lâu thì Chip mách cách tìm: xoay ra sau, đếm chân, nghĩ xem loài thuộc nhóm nào.
- Vùng chạm rộng 44 px quanh ngón tay. Chạm trời hoặc mặt đất không tính.
- **Sổ loài:** loài đã gặp thì xem được **mô hình đúng** và các thẻ đã mở. Loài chưa gặp thì khoá để không lộ đáp án.
- Không đếm ngược, không mạng chơi, không mua bán, không phần thưởng ngẫu nhiên.

| Kiểu | Loài | Chỗ sai | Ghi chú |
| --- | ---: | ---: | --- |
| Lượt thường | 5 | 10 | Thẻ chưa gặp ra trước: hai lượt là gặp đủ 10 loài |
| Đề của ngày | 5 | 10 | Ai cũng như nhau, đổi lúc nửa đêm giờ Việt Nam |
| Soi cả 10 loài | 10 | 20 | Mở khi đã gặp đủ 10 loài |

| Loài | Ba chỗ sai có thể gặp |
| --- | --- |
| Nhện vườn | sáu chân · có râu · có cánh |
| Ong mật châu Á | tám chân · một đôi cánh · có mỏ |
| Gà rừng lông đỏ | có răng · có vành tai · chân có màng |
| Cá voi lưng gù | có mang · đuôi dựng đứng · có răng |
| Sao la | gạc chia nhánh · có bướu · bàn chân có vuốt |
| Rùa xanh (vích) | có răng · có mang · chân có ngón rời |
| Ếch đồng | có đuôi · có vành tai · có ria |
| Cá hề | đuôi nằm ngang · có lỗ thở · vây là lông vũ |
| Hướng dương | rễ mọc lá · có nón thông · thân có gai |
| Nấm rơm | có lá · nở hoa · phiến nấm ở trên mũ |

## 3. Điểm và lượt chơi

- Tìm đúng ngay: 100. Mỗi lần chạm nhầm trước đó trừ 25, thấp nhất còn 40. Nhờ gợi ý: 40.
- Xong một loài mà không chạm nhầm, không gợi ý: thêm 50.
- Tối đa 1.250 (năm loài) hoặc 2.500 (mười loài). Cao hơn là tốt hơn (DESC). Trang game giữ một kỷ lục chung, nên kỷ lục cao nhất nằm ở kiểu mười loài; trong game thì mỗi kiểu có kỷ lục riêng.
- Vào lượt là `round_start`. Xong loài cuối là `round_end` có điểm. Bỏ giữa chừng là `round_end` không điểm.
- Lưu bằng `G9K.save`: thẻ đã gặp, kỷ lục, lượt đang dở (`now`). "Chơi lại từ đầu" hỏi lại và giữ kỷ lục.

## 4. Kỹ thuật

| Tệp | Việc |
| --- | --- |
| `models.js` | mười mô hình, thuần số liệu, không cần thư viện |
| `view.js` | xoay, phóng, chạm trúng phần nào; vẽ 2D và 3D |
| `core.js` | loài, chỗ sai, nguồn, chọn đề, điểm, bản lưu |
| `game.js`, `game.css`, `locales/` | màn hình và chữ 12 ngôn ngữ |
| `notes.js` | gom chữ cho sổ học tập, game không tải |

- Mở game là thấy bản 2D ngay; three.js tải sau và thay vào khi máy có WebGL. Máy không có WebGL, hoặc mất WebGL giữa chừng, thì chơi tiếp bằng bản 2D: cùng mô hình, cùng góc nhìn, cùng luật. Thử bằng `?view=2d`.
- Máy yếu kéo dài dưới 28 khung hình/giây: bỏ bóng đổ, rồi giảm độ nét. Mô hình đứng yên thì không vẽ lại.
- Không gọi mạng ngoài. Link nguồn chỉ mở khi người chơi bấm.

| Đo ngày 24/12/2026 | Số |
| --- | --- |
| Tải khi vào chơi (nén, có three.js) | **264 kB** (`tools/perf/own-game-weight.mjs`) |
| Máy không có WebGL | không tải three.js, bớt khoảng 150 kB |
| Khung hình/giây | **46**, khung chậm hơn 50 ms: 5%. Đo trên Chromium giả lập 390×844, CPU hãm 6 lần, **không có GPU** (vẽ bằng phần mềm) |
| Số tam giác mỗi mô hình | dưới 4.500, kể cả nền |

Mục tiêu 60 khung hình/giây trên điện thoại tầm trung **chưa đo được trên máy thật**. Số 46 là khi không có GPU, nên máy thật nhiều khả năng cao hơn, nhưng cần thử.

## 5. Dùng lại mô hình đúng (cho Wiki, mục Sự sống)

**PR này không sửa Wiki.** Khi làm, dùng thẳng `models.js`:

```js
const { build } = require('public/g/chip-spot-the-mistake/models.js');
const m = build('whale');          // không truyền danh sách chỗ sai là mô hình đúng
// m.theme: 'land' | 'sea' | 'plant'
// m.parts: [{ name, pos: Float32Array, col: Float32Array }]
```

- `pos`: tam giác rời, 9 số mỗi tam giác, mặt ngoài ngược chiều kim đồng hồ. `col`: màu sRGB 0..1, 3 số mỗi tam giác. Con vật quay mặt về +x, y hướng lên, mặt đất ở y = 0.
- Với three.js: mỗi phần là một `BufferGeometry`. Lặp mỗi màu cho 3 đỉnh, đổi sang màu tuyến tính (`Math.pow(c, 2.2)`), dùng vật liệu `vertexColors`. Mẫu: hàm `load` trong `view.js`.
- Không muốn tải three.js trên trang Wiki: `SpotView(khung, { live, tap })` rồi `show(m)` là đủ, vẽ bằng canvas 2D. Hoặc chụp sẵn ảnh WebP.
- Phần `ground` là nền; bỏ đi nếu chỉ cần con vật.
- Chữ và nguồn: `locales/<mã>.js` (`names`, `cards`) và `SOURCE` trong `core.js`.
- Trước khi đưa lên Wiki, cần người có chuyên môn đọc lại hình và chữ. Các chỗ vẽ đơn giản hoá ghi ở cuối [121b](121b-nguon-soi-cho-sai.md).

**Thêm loài mới:** thêm hàm vào `MAKE` (phần sai đặt tên đúng bằng mã chỗ sai), thêm vào `SPECIES` và `SOURCE`, thêm chữ ở 12 tệp `locales/`, chạy `node --import tsx tools/learn/build-notes.mts`. Test chặn nếu thiếu thứ gì, nếu mô hình bị lộn mặt trong ra ngoài, hoặc nếu mô hình đúng còn sót phần sai.

## 6. Tự chấm giao diện

Ảnh hai cỡ màn hình ở [anh/chip-spot-the-mistake](anh/chip-spot-the-mistake/), chụp bằng `node tools/games/chip-spot-the-mistake-shots.mjs`.

- **Được:** mười mô hình cùng một kiểu khối phẳng màu như Pocket World, có bóng đổ, mỗi nhóm một nền trời (đất, biển, vườn). Chỗ sai nhìn là thấy lạ nhưng vẫn hợp với hình. Thẻ kiến thức không che mô hình ở cả hai cỡ.
- **Chưa bằng game tìm điểm khác hàng đầu:** ít cảnh (mỗi loài một đảo nhỏ), loài đứng yên, chưa có chuyển động thở hay bơi. Nếu số liệu sau ra mắt tốt thì đây là chỗ nên làm tiếp.
- Phiên này không mở được trang Poki và CrazyGames, nên phần so sánh dựa vào hiểu biết chung, **không đặt ảnh cạnh nhau** như cổng 2 yêu cầu.

## 7. Chưa kiểm được

- Máy thật (iPhone, Android tầm trung): mới chỉ giả lập bằng Chromium. WebKit để CI chạy.
- 10 ngôn ngữ ngoài Việt và Anh: chưa có người bản ngữ đọc.
- 18 trong 30 nguồn mới xem qua trích đoạn, chưa mở trang gốc.
