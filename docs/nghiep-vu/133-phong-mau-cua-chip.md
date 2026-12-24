# 133 · Phòng màu của Chip

Ngày 24/12/2026. Chủ dự án yêu cầu: "Chấm G game pha màu". **Chủ dự án duyệt làm cùng ngày ("Duyệt làm game"). Trạng thái: xong bản đầu, migration chưa áp lên Supabase.** Mục 1 tới 10 là thiết kế đã duyệt, mục 11 là bản đã làm. Nguồn từng dữ kiện khoa học ở [133b](133b-nguon-phong-mau.md).

## 1. Kết luận

**G = 75,8. Đạt ngưỡng 70. Đề xuất: làm, trong một đợt, bản nhỏ.** 

| Mục | Điểm | Nhân hệ số | Lý do ngắn |
| --- | ---: | ---: | --- |
| Nhu cầu (0,40) | 72 | 28,8 | Có một game pha màu rất đông người chơi trên CrazyGames. Chưa có số nào cho bản dạy khoa học về màu |
| Khoảng trống kho (0,25) | 78 | 19,5 | Kệ "game màu" đã đông (35 game), nhưng chỉ 1 game thật sự pha màu và 0 game so ánh sáng với mực |
| Điểm, kỷ lục, Thách bạn (0,20) | 76 | 15,2 | Đề chung từ hạt giống, điểm ít hoà nếu tính như mục 5. Thách đúng đề cần thêm mã riêng |
| Làm đẹp trong một đợt (0,15) | 82 | 12,3 | Canvas 2D, ít hình, màu sắc tự nó là phần đẹp |

- Điểm từng mục là đánh giá của người làm, không phải số đo.
- **Mức chịu sai:** giữ ba mục kia, nhu cầu phải xuống dưới 57,5 thì game mới trượt.
- **Vì sao tự làm:** đây là cùng dòng game khoa học của Chip, và là ô còn trống. Nếu có studio muốn làm game pha màu thì nên nhường.

Ba điều khác với hướng đề xuất ban đầu, cần chủ dự án biết khi duyệt:

1. **Điểm cao hơn là tốt hơn (DESC), không dùng số lần pha (ASC).** Lý do ở mục 5.
2. **Một con số sai khác không đủ cho người mù màu.** Phải có thêm gợi ý bằng chữ, xem mục 6.
3. **Phần 2 gọi là "mực", không gọi là "sơn".** Sơn thật còn tán xạ ánh sáng nên mô hình đơn giản sẽ sai, xem mục 4.

## 2. Vì sao làm game này: số liệu nhu cầu

| Bằng chứng | Số | Nguồn | Mức tin |
| --- | --- | --- | --- |
| Game pha màu cho khớp màu vật mẫu, đúng cơ chế này | **340.650 phiếu, điểm 8,7** | [Color Match, CrazyGames](https://www.crazygames.com/game/color-match-amg), mở trang ngày 24/12/2026 | Cao về số phiếu |
| Nhiều app cùng cơ chế | Một trang tìm kiếm có hơn mười app pha màu, điểm từ 3,4 tới 4,6 | [Google Play](https://play.google.com/store/search?q=color%20mixing%20paint%20match&c=apps). Không đọc được số lượt cài | Vừa |
| Người chơi thích nhìn và so màu | I Love Hue: 10 triệu+ lượt tải, 278 nghìn đánh giá, điểm 4,8 | [Google Play](https://play.google.com/store/apps/details?id=com.zutgames.ilovehue). Đây là xếp màu, không phải pha màu | Vừa |
| Giải đố dẫn đầu lượt chơi web | Brain & Puzzle 23,6% lượt chơi YouTube Playables | [Playables Radar](https://playablesradar.com/), số lấy từ skill. Trang chủ hôm nay không hiện tỉ lệ này | Vừa, ước tính |
| **Tín hiệu xấu:** Poki không đẩy pha màu | Năm game màu đông nhất là tô màu, xếp màu, câu đố khác | [Poki, Color Games](https://poki.com/en/color) | Vừa |
| **Tín hiệu xấu:** số của chính Game9K | Các game màu của nhà phát hành: mỗi game nhiều nhất 1 người mở | Bảng `PlayEvent`, 16–25/12/2026, 275 người, 1.239 sự kiện | Thấp, mẫu nhỏ |
| Game khoa học tự làm có người chơi, nhưng ít | Giọt nước 11 người, Ghép phân tử 8, Xe ủi tuyết (không phải khoa học) 45 | Như trên | Thấp, mẫu nhỏ |

Vì sao 72, không cao hơn: sức hút của Color Match đến nhiều từ cảm giác quệt sơn lên vật 3D, còn game này là thí nghiệm có chọn mức. Người thích game kia chưa chắc thích game này.

## 3. Khoảng trống kho

Đếm ngày 24/12/2026 trong `src/data/playcombo-games.json` (2.177 game nhà phát hành), `selection.json` (324 game được chọn), `own-games.ts` và bảng `GameCuration` (chỉ chạy SELECT). Lọc tên và mô tả, rồi đọc lại từng dòng.

| Nhóm | Số game | Trong `selection.json` | Có gửi điểm | Trùng với game này? |
| --- | ---: | ---: | ---: | --- |
| **Pha màu ra màu đích** | **1** (`color-puzzle`) | 0 | 0 | **Có, trùng cơ chế.** Đẩy ô màu để trộn. Đang ở kệ TRIAL, chưa ai mở |
| Tìm ô lệch màu | 1 (`color-picker`) | 0 | 0 | Một phần: cùng rèn mắt nhìn màu |
| Tô màu, tranh điểm ảnh của nhà phát hành | 11 | 1 | 0 | Không: tô, không pha |
| Tô hiện hình tự làm (Chip Tô Rừng, Chip Tranh Ô Số) | 2 | luôn có | 2 | Không: tô theo dấu chấm và theo số |
| Xếp, phân loại màu (đổ nước, ốc, vòng) | 20 | 4 | 0 | Không: màu chỉ là nhãn |
| **Cộng** | **35** | | | |

Ngoài ra `god-of-light` chiếu tia sáng qua gương, không nói về màu. Hàng trăm game ghép 3 và bắn bóng dùng màu làm nhãn, không tính. Kho giáo dục có 3 game vật lý (cầu, điện, quỹ đạo) và **0 game về ánh sáng hay màu**.

**Nói thẳng:** người lướt kệ sẽ thấy "lại một game màu". Ba game có chữ màu hay tô trong tay Chip là nhiều. Điểm trống là *hiểu vì sao màu trộn ra như vậy*, nên tên, bìa và phút đầu phải cho thấy đèn và ống nghiệm, không phải bút và tranh. Vì lẽ đó mục này 78, không phải 90.

## 4. Luật chơi (đủ cho một đợt)

Chip có một màu đích. Bạn chọn mức rồi bấm **Pha**. Ra gần đúng thì sang màu kế.

| Phần | Bạn chỉnh | Màu | Cảnh |
| --- | --- | ---: | --- |
| 1. Phòng đèn | Ba đèn đỏ, lục, lam, mỗi đèn mức 0–5 | 4 | Phòng tối, ba vệt sáng chồng lên nhau trên tường trắng |
| Cầu nối (không điểm, bỏ qua được) | Không | | Cùng cặp lơ và vàng: hai đèn cho màu rất nhạt, hai mực cho màu lục. Rồi Chip đặt lăng kính, ánh sáng trắng tách thành dải màu |
| 2. Phòng mực | Ba lọ mực trong: lơ, sen, vàng, mỗi lọ 0–5 giọt | 4 | Ống nghiệm trước tờ giấy sáng, mỗi giọt làm tối đi một phần |

- **Một lượt:** 8 màu, dự kiến 3 tới 5 phút (chưa đo).
- **Mỗi màu tối đa 6 lần pha.** Hết 6 lần thì Chip cho xem công thức rồi đi tiếp. Không thua, không đếm ngược.
- **Sau mỗi lần pha:** ô màu vừa pha nằm sát ô đích, thanh "gần đúng", và dấu lần pha trước để so.
- **Phút đầu:** màu đầu tiên chỉ cần một đèn, màu thứ hai cần hai đèn. Tay chỉ vào nút, không có trang chữ.
- **Ba kiểu chơi:** Lượt thường, Màu của ngày (đề chung, đổi lúc nửa đêm giờ Việt Nam), Nhập mã của bạn.
- **Chip gợi ý** qua `chip-coach.js` khi sai lặp lại, ví dụ: "Thử tắt bớt một đèn xem sao."
- **Sổ phòng màu:** 6 mục, gửi bằng `G9K.learn`. Chữ dựa trên các dòng đã kiểm ở 133b.

**Cách tính màu.** Đèn: mức `n` là giá trị sRGB `51·n` của từng thành phần. Mực: mỗi giọt nhân phần ánh sáng đỏ, lục, lam lọt qua với một hệ số. Đây là mô hình ba dải do Game9K đặt, không phải số đo của mực thật. Sổ trong game phải nói rõ điều này.

**Không mô phỏng sơn.** Sơn vừa hấp thụ vừa tán xạ ánh sáng. Muốn đúng phải có số đo từng loại bột màu. Thư viện Mixbox làm việc đó nhưng giấy phép là CC BY-NC, không qua cổng 3.

**Để ngoài đợt đầu:** hai người một máy, màn tự do, chế độ sơn, màu trắng và đen riêng, 3D.

## 5. Cách tính điểm

**Đề xuất: DESC, tối đa 800 điểm mỗi lượt.** Mỗi màu tối đa 100:

- Số lần pha: 60 điểm nếu đúng ngay lần đầu, mỗi lần thêm trừ 10. Không ra thì 0.
- Lần pha đầu gần tới đâu: `40 × max(0, 1 − ΔE/0,5)`, làm tròn. Phần này thưởng cho người biết đoán trước.
- Đúng: ΔE ≤ 0,05 theo khoảng cách ΔEOK (W3C lấy 0,02 làm mức vừa đủ nhận ra). Mực và đèn dùng chung ngưỡng.

Vì sao không đếm số lần pha theo ASC:

| | Đếm số lần pha (ASC) | Cách đề xuất (DESC) |
| --- | --- | --- |
| Hai lượt ngẫu nhiên bằng điểm nhau | 9,8–22,1% | **0,7–1,2%** |
| Trần | 8 lần, may tay cũng chạm được | Trong 20.000 lượt giả lập không lượt nào chạm 800 |
| Bỏ giữa chừng | Lượt ngắn trông như giỏi, phải chặn riêng | Gửi `round_end` không điểm |

**Chiều điểm không khai trong `g9k.js`.** SDK chỉ gửi con số. Chiều nằm ở `GameCuration.scoreOrder` (migration) và danh sách `OWN_GAMES_LOWER_IS_BETTER` trong `own-game-rules.ts`. DESC là mặc định nên không phải thêm vào danh sách đó. Hiện chỉ 3 game dùng ASC, đều là tính giờ.

**Thách bạn.** Link thách của trang chỉ mang điểm, không mang đề. Để hai người gặp cùng màu đích, game cần mã ngắn chứa hạt giống, làm như Chip Thám Tử Qua Sông (tài liệu 92). Mã không chứa thông tin người chơi. Màu của ngày thì tự chung đề.

Hạt giống chỉ chọn **đề**, không chọn phần thưởng. Loại màu đen và các màu quá giống màu vừa ra.

## 6. Người mù màu chơi được

Theo Viện Mắt Quốc gia Hoa Kỳ, khoảng 1 trên 12 nam giới khó phân biệt màu. Game này **chỉ có màu**, nên đây là điều kiện để làm, không phải phần thêm.

Đã thử bằng giả lập: 216 công thức mỗi phần, ngưỡng 0,05, mỗi đề 10 lần. "Người chơi" là thuật toán, không phải người thật.

| Người chơi chỉ có | Lần pha trung bình (đèn / mực) | Quá 6 lần (đèn / mực) |
| --- | ---: | ---: |
| Một con số sai khác | trên 6 | **84% / 81%** |
| Chữ về thành phần lệch nhất ("thiếu đỏ") | 4,6 / 4,4 | 8% / 4% |
| **Chữ cho cả ba thành phần** | **2,7 / 2,6** | **0% / 0%** |
| Mắt nhìn được màu, ước lệch 0,10–0,20 | 2,5–3,3 / 2,5–3,3 | 0% / 0% |

Vì vậy thiết kế gồm:

1. **Nút "Đọc màu bằng chữ"** ngay màn đầu, nhớ lựa chọn, ai cũng bật được, không trừ điểm.
2. Khi bật: đích được tả sẵn ("đỏ nhiều, lục vừa, lam ít"), sau mỗi lần pha ghi từng thành phần "thiếu", "đủ" hay "thừa".
3. Mỗi đèn và lọ mực có **tên, ký hiệu và số mức**, không chỉ có màu.
4. Thanh gần đúng có số phần trăm và chữ. Đúng thì có dấu ✓ và âm thanh.

Giả lập điểm cả lượt: bật chữ được trung bình 684, người nhìn màu tốt 600–699, người ước lệch nhiều 481. Bật chữ không thua thiệt mà cũng không vượt người nhìn tốt nhất, nên dùng chung một kỷ lục được. **Cần một người mù màu chơi thử trước khi lên kệ.**

## 7. Màn hình, điều khiển, dung lượng

| | 390×844 | 1440×900 |
| --- | --- | --- |
| Bố cục | Trên: hai ô đích và vừa pha sát nhau. Giữa: cảnh đèn hoặc ống nghiệm. Dưới: ba hàng chỉnh mức và nút **Pha** trong tầm ngón cái | Trái: cảnh lớn. Phải: hai ô màu, ba hàng chỉnh mức, lịch sử các lần pha |
| Điều khiển | Chạm thẳng vào 1 trong 6 nấc (bỏ nút − và + khi làm, vì sáu nấc 44 px đã kín hàng) | Chuột, hoặc phím: ↑↓ chọn hàng, ←→ đổi mức, Enter pha |

- Vùng chạm từ 44 px, chữ từ 14 px, không cuộn ngang, không thao tác kéo bắt buộc.
- Nền quanh hai ô màu là xám trung tính, giống nhau ở cả hai cỡ, để nền không làm lệch cảm nhận.
- **Dung lượng: ước 90–110 kB nén**, không tải three.js, không ảnh chụp. Căn cứ: Chip Chia Phần 88 kB, Chip Ghép Phân Tử 104 kB (`own-game-weights.json`). Đây là ước tính, đo lại khi có bản chạy.
- Hình vẽ lại khi có thay đổi, đứng yên thì không vẽ.

## 8. Luật cứng

| Luật | Game này |
| --- | --- |
| Không quảng cáo, mua bán | Không có |
| Không quay thưởng hay thưởng ngẫu nhiên | Hạt giống chỉ chọn đề. Điểm theo công thức cố định, cùng lần pha thì cùng điểm |
| Không tên người chơi trong game | Không hỏi, không hiện, không ghi vào mã thách hay bản lưu |
| Không camera, micro, mạng ngoài, AI | Không có. Mọi tệp trong `public/g/` |
| Không phải bài kiểm tra (P8) | Không câu hỏi đúng sai, không xếp loại, không chữ "điểm thi". Sổ chỉ ghi điều đã gặp |
| Không lấy mã ngoài | Viết mới. Công thức màu là công thức công khai, tự viết lại, thử với số của W3C |
| Bản lưu | `G9K.save` / `G9K.load`: kỷ lục, sổ, lượt đang dở, lựa chọn đọc bằng chữ |

## 9. Nếu được duyệt

- **Mã đề xuất:** `g9k-color-lab`, thư mục `public/g/color-lab/`, môn vật lý, kỹ năng LOGIC.
- **Một đợt gồm:** hai phần, cầu nối, ba kiểu chơi, đọc màu bằng chữ, sổ 6 mục, 12 ngôn ngữ, bìa, test, một migration.
- **Cổng 2 so với:** Color Match trên CrazyGames, đặt ảnh cạnh nhau.
- **Dừng lại nếu:** bản thử cho thấy người chơi không thấy khác nhau giữa phần đèn và phần mực, hoặc người mù màu không chơi được.
- **Sau 21 ngày:** chấm cổng 5 như mọi game. Nên xem số thật trước khi thêm chế độ sơn hay hai người.

## 10. Chưa kiểm được

- Chưa chơi thử với người thật. Mọi số ở mục 5 và 6 là giả lập, viết riêng cho tài liệu này và không nằm trong PR.
- Chưa có số tìm kiếm trên Game9K và số lượt cài của các app pha màu.
- Màn hình mỗi máy hiện màu khác nhau, nên người chơi có thể thấy hơi khác. Đề và cách chấm thì vẫn như nhau vì tính bằng số.
- Chưa có giáo viên vật lý hay người chuyên về màu đọc lại.

## 11. Bản đã làm (24/12/2026)

| | |
| --- | --- |
| Mã game | `g9k-color-lab`, chơi ở `/play/g9k-color-lab`, tệp ở `public/g/color-lab/` |
| Môn, danh mục, kỹ năng | Vật lý, `puzzle`, LOGIC và phụ CREATIVITY |
| Ngôn ngữ | Đủ 12, mỗi máy chỉ tải một tệp. 10 bản ngoài Việt và Anh chưa có người bản ngữ đọc lại |
| Migration | `20270203090000_own_game_color_lab`, một hàng `GameCuration`. **Chưa áp lên Supabase** |
| Mã và hình | Game9K viết mới. Mặt Chip là hình có sẵn. Font SIL OFL 1.1 |

| Tệp | Việc |
| --- | --- |
| `core.js` | màu, đề, điểm, mã thách, bản lưu; chạy được trong Node |
| `art.js` | phòng đèn, ống mực, hai màu chồng nhau, lăng kính |
| `game.js`, `game.css`, `locales/` | màn hình và chữ |
| `notes.js` | gom chữ cho sổ học tập, game không tải |

**Những chỗ quyết thêm khi làm:**

- **Đề đã gặp thì không tính điểm lần hai.** Màu của ngày và mã của bạn là đề cố định, chơi lại là đã biết đáp án. Game nhớ 40 đề gần nhất; gặp lại thì vẫn chơi được, gửi `round_end` không điểm.
- **Mã thách 8 ký tự** gồm đề, điểm của người gửi và ký tự kiểm. Không có tên người chơi.
- **Nút Pha nghỉ** khi công thức đã pha rồi, để không phí lượt.
- **Cầu nối** chỉ tự hiện tới khi người chơi đã xem hết một lần. Sau đó xem lại trong sổ.
- **Mỗi lượt xong mở thêm một trang sổ**, đủ sáu trang sau bốn lượt.
- **Bản lưu được chơi lại từng lần pha khi mở**, nên không sửa điểm bằng tay được.
- Màu quá tối không ra làm đề, vì màn hình rẻ khó hiện khác nhau.

**Kiểm tra:** `tests/player/color-lab.test.ts` (luật, đề, điểm, mã, bản lưu, chữ, nguồn) và `tests/mobile/color-lab.test.mjs` (sáu cỡ màn, đủ 12 ngôn ngữ, bàn phím, Chip gợi ý, đọc màu bằng chữ). Một test cho "người chơi" chỉ đọc chữ: 1.600 màu đều xong trong tối đa 3 lần pha.

**Đo ngày 24/12/2026** (`tools/perf/own-game-weight.mjs`): tải **97 kB** nén, đúng khoảng đã ước; **57 khung hình/giây** trên Chromium giả lập 390×844, CPU hãm 6 lần, không GPU. Chưa đo trên máy thật.

**Trên kệ:** đây là game tự làm thứ 49 còn trên kệ, còn mỗi kệ gửi tối đa 48 game (chủ dự án giữ mức này ngày 25/12/2026). Khi trang dựng từ danh mục có sẵn, không có database, game chưa hiện ở kệ "Chơi cùng bạn"; vẫn mở được bằng link, trang Game giáo dục và tìm kiếm.

### Tự chấm giao diện

Ảnh hai cỡ màn hình ở [anh/color-lab](anh/color-lab/), chụp bằng `node tools/games/color-lab-shots.mjs`.

- **Được:** nhìn là hiểu đèn cộng, mực trừ; chỗ ba vệt chồng nhau đúng bằng màu vừa pha; ba đèn và ba lọ có ký hiệu tròn, tam giác, vuông.
- **Chưa bằng Color Match trên CrazyGames:** game kia có vật 3D và cảm giác quệt sơn. Ở đây cảnh đơn giản hơn, ít chuyển động khi chưa pha. Nếu số liệu sau ra mắt tốt thì đây là chỗ nên làm tiếp. So sánh này dựa vào phần mô tả trên trang của game kia, **chưa đặt ảnh cạnh nhau** như cổng 2 yêu cầu.

### Chưa kiểm được

- Máy thật, và người mù màu chơi thử. Đây vẫn là điều kiện trước khi quảng bá game.
- Ý "lơ và vàng ra lục" ngoài đời: trang gốc bị mạng của phiên chặn, nên sổ không nói câu đó. Màn cầu nối chỉ cho xem mô hình của game.
