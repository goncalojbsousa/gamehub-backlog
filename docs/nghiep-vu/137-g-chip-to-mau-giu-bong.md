# 137 · Chip Tô Màu Giữ Bóng: chấm cổng 1

Ngày 24/12/2026. Chủ dự án yêu cầu: "https://github.com/khanhlegood3/Prism-Hair : áp dụng cho 1 game tô màu và vật phẩm, gara của chip là làm riêng 2 phần". Tài liệu này chỉ lo phần game tô màu; phần vật phẩm và gara do phiên khác làm. Mục 1–12 là thiết kế và chấm điểm. **Bản thử một tranh đã làm, xem mục 13.**

## 1. Kết luận

**G = 70,7. Đạt ngưỡng 70, nhưng sát mép.** Đề xuất: **chưa làm cả game. Làm thử một tranh trước**, đạt ba điều kiện ở mục 9 thì mới làm tiếp.

| Mục | Điểm | Nhân hệ số | Lý do ngắn |
| --- | ---: | ---: | --- |
| Nhu cầu (0,40) | 70 | 28,0 | Tô màu rất đông người chơi, nhưng đó là tô tự do. Chưa có số nào cho tô bóng có chấm điểm |
| Khoảng trống kho (0,25) | 70 | 17,5 | 0 game về sáng tối. Nhưng kệ màu đã đông và Phòng màu của Chip (133) đã được chấm đạt |
| Điểm, kỷ lục, Thách bạn (0,20) | 78 | 15,6 | Mỗi mặt có đáp án tính được, điểm ít hoà, có đề chung mỗi ngày |
| Làm đẹp trong một đợt (0,15) | 64 | 9,6 | Phải tự dựng khối và làm cho người chơi đọc ra hướng của từng mặt. Đây là rủi ro lớn nhất |

- Điểm từng mục là đánh giá của người làm, không phải số đo.
- **Mức chịu sai rất nhỏ:** nhu cầu xuống 68, hoặc phần làm đẹp xuống 59, là game trượt. Vì vậy điểm này không đủ để giao cả đợt ngay.
- **Tô màu tự do thì trượt** (G = 57,0), xem mục 4. Game chỉ đạt khi có mục tiêu.

## 2. Lấy gì từ Prism Hair

Đã đọc mã nguồn ngày 24/12/2026. App đổi màu tóc qua webcam: MediaPipe tìm vùng tóc, rồi phủ màu lên bằng kiểu trộn `soft-light` của canvas nên sợi tóc vẫn còn sáng tối.

| Ý tưởng | Dùng trong game |
| --- | --- |
| Đổi màu mà giữ sáng tối | **Lõi của game:** mỗi mặt nhớ *bậc sáng*, không nhớ màu. Đổi màu lúc nào thì bóng vẫn đúng |
| Bảng màu, thấy ngay | Chạm một màu, cả tranh đổi theo tức thì |
| Webcam, MediaPipe, thư viện từ mạng ngoài | **Không dùng** |

**Viết mới hoàn toàn, không chép dòng nào.** Repo không có file `LICENSE`, chỉ có dòng SPDX Apache-2.0 ở đầu tệp, và `metadata.json` ghi "Remix Prism Hair" nên chưa rõ tác giả gốc. Game cũng không làm về tóc hay mặt người.

## 3. Vì sao làm game này: số liệu nhu cầu

Các trang game mở ngày 24/12/2026.

| Bằng chứng | Số | Nguồn | Nói lên điều gì |
| --- | --- | --- | --- |
| Tô màu tự do | **798.571 phiếu, điểm 4,2/5** | [Anycolor, Poki](https://poki.com/en/g/anycolor) | Tô màu trên web rất đông. Đứng đầu danh sách [game màu đông nhất của Poki](https://poki.com/en/color) |
| Tô tranh điểm ảnh | 295.999 phiếu, 4,3/5 | [Color Artist, Poki](https://poki.com/en/g/color-artist) | Như trên |
| **Tô có đúng sai** (tô cờ các nước) | **169.820 phiếu, 9,0/10** | [Paint the Flag, CrazyGames](https://www.crazygames.com/game/paint-the-flag) | Gần nhất với hướng này: người chơi chịu tô theo đáp án |
| Tô theo số | 47.015 phiếu, 8,6/10 | [Color Tap, CrazyGames](https://www.crazygames.com/game/color-tap-coloring-by-numbers) | Tô có hướng dẫn vẫn đông |
| **Tín hiệu xấu:** không thấy game tô bóng có chấm điểm | Một lượt tìm chỉ ra game xoay đèn, xoay vật tạo bóng | Tìm trên web, chưa tìm sâu | Có thể là ô trống, cũng có thể là không ai muốn |
| **Tín hiệu xấu:** hai game tô tự làm | Chip Tô Rừng **4 người**, Chip Tranh Ô Số **5 người**. Đứng đầu là Xe ủi tuyết, 45 người | Bảng `PlayEvent`, 16–25/12/2026, 275 người, 1.239 sự kiện, chỉ chạy SELECT | Mẫu nhỏ, hai game mới lên ngày 22/12 |

Số phiếu là số người bấm thích hoặc không thích, không phải số lượt chơi.

**Vì sao 70:** thấp hơn Phòng màu (72), vì Phòng màu có một game đông người trùng đúng cơ chế còn game này thì không. Không cho thấp hơn nữa vì Paint the Flag cho thấy "tô có đáp án" có người chơi.

## 4. Ba hướng đã so

| Hướng | Nhu cầu | Kho | Điểm | Đẹp | **G** | |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Tô màu tự do, giữ bóng | 80 | 40 | 15 | 80 | **57,0** | Trượt: không có điểm, không kỷ lục, kho đã đủ |
| Tô cho khớp màu mẫu | 72 | 45 | 70 | 78 | **65,8** | Trượt: gần như làm lại Phòng màu |
| **Đặt bóng đúng theo hướng nắng, màu tự chọn** | 70 | 70 | 78 | 64 | **70,7** | Đạt sát mép |

Hướng thứ ba giữ được cả hai: màu là phần vui, chọn gì cũng được; sáng tối là phần có đáp án.

## 5. Khoảng trống kho

Đếm ngày 24/12/2026 trong `src/data/playcombo-games.json` (2.177 game), `selection.json`, `own-games.ts` và `GameCuration`.

| Nhóm | Có gì | Trùng? |
| --- | --- | --- |
| Tô màu của nhà phát hành | 11 game theo cách đếm của tài liệu 133, 1 game được chọn, 0 game gửi điểm | Trùng thao tác tô, không trùng mục tiêu |
| Tô hiện hình tự làm | Chip Tô Rừng, Chip Tranh Ô Số | Một phần: cũng chạm vùng để tô. Khác ở chỗ hai game kia cho sẵn dấu chấm hoặc số |
| Phòng màu của Chip (133, chưa ra mắt) | Pha đèn và mực ra màu đích | Khác câu hỏi: "màu này gồm gì?" so với "mặt này sáng tới đâu?" |
| Ánh sáng và bóng | `god-of-light` (gương), `shape-of-shadow` (đi trên bóng) | Không |
| **Tô sáng tối theo nguồn sáng** | **0** | |

**Nói thẳng:** nếu làm, Game9K sẽ có ba game tô và một game pha màu cùng tên Chip. Người lướt kệ dễ thấy giống nhau, nên mục này chỉ 70. Bìa phải cho thấy một vật nổi khối dưới nắng, không phải tờ tranh.

## 6. Luật chơi

Một vật gồm các mặt phẳng nhỏ, còn trắng. Góc màn hình có mặt trời và **quả bóng mẫu** đang được chiếu cùng hướng nắng. Bạn chọn một màu mình thích; màu đó tự chia thành 5 bậc từ tối tới sáng. Tô từng mặt bằng bậc phù hợp, rồi bấm **Bật nắng** để xem vật nổi khối.

| Bước | Người chơi làm gì |
| --- | --- |
| Tranh tập, không tính điểm | Một chiếc hộp 3 mặt. Tay chỉ vào mặt sáng nhất. Không có trang chữ |
| Tô | Chọn 1 trong 5 bậc rồi chạm hoặc kéo qua các mặt. Tô lại thoải mái trước khi bật nắng |
| Đọc hướng của mặt | Vật lắc nhẹ. Giữ tay trên một mặt thì hiện cái ghim chĩa ra khỏi mặt đó |
| Bật nắng | Chấm điểm **một lần**. Mặt lệch có dấu và mũi tên "sáng hơn" hay "tối hơn" |
| Sửa và chơi màu | Sửa chỗ lệch, đổi màu tuỳ ý, bóng vẫn giữ. Phần này không tính điểm |

- **Một lượt:** 3 tranh, mỗi tranh khoảng 16 mặt. Dự kiến 3–4 phút, chưa đo. Không đếm ngược, không thua.
- **Vật để tô, đợt đầu 8 món:** quả xoài, quả khế, nón lá, chum gốm, thuyền thúng, ngọn núi, rùa biển, cá chép. Đều là vật hoặc loài có thật, tự dựng hình.
- **Ba kiểu chơi:** Lượt thường, Tranh của ngày (đề chung, đổi lúc nửa đêm giờ Việt Nam), Nhập mã của bạn.
- **Chip gợi ý** qua `chip-coach.js` khi lệch nhiều, ví dụ: "Tìm chỗ trên quả bóng quay cùng phía với mặt này."
- **Không có đồ, xe hay màu sơn của Chip trong game** (tài liệu 44).

**Cách tính đáp án.** Độ sáng của một mặt bằng cosin góc giữa hướng mặt và hướng nắng, mặt quay lưng thì bằng 0, rồi trải ra thang 0–4. Chỉ tính nắng chiếu thẳng: không có bóng đổ, không có ánh sáng dội lại. Sổ trong game phải nói rõ điều này.

## 7. Cách tính điểm

**Chiều điểm: cao hơn là tốt hơn (DESC, là mặc định). Tối đa 1.000 mỗi lượt, tính ở lần Bật nắng đầu của mỗi tranh.**

- **Từng mặt, 750 điểm:** lệch không quá 0,65 bậc được 10 phần, không quá 1,65 bậc được 4 phần, hơn nữa được 0. Lấy tổng chia cho mức tối đa rồi nhân 750.
- **Cặp mặt kề nhau, 250 điểm:** phần trăm số cặp tô đúng mặt nào sáng hơn. Phần này thưởng người giữ được hình khối dù lệch chung một chút.

Chọn mức 0,65 thay vì 0,5 để công bằng: khoảng **23% số mặt** nằm sát ranh giới giữa hai bậc, mắt thường không phân được, nên cả hai bậc đều được tính đúng.

Đã thử bằng giả lập: 4.000 lượt mỗi dòng, 3 tranh, 16 mặt, khối lồi ngẫu nhiên. "Người chơi" là thuật toán đọc sai hướng mặt, không phải người thật.

| Người chơi giả lập | Điểm trung bình | Hai lượt ngẫu nhiên bằng điểm | Chạm 1.000 |
| --- | ---: | ---: | ---: |
| Đọc hướng lệch khoảng 5° | 960 | 4,6% | 2,1% |
| Lệch khoảng 10° | 873 | 0,8% | 0% |
| Lệch khoảng 20° | 719 | 0,6% | 0% |
| Lệch khoảng 30° | 618 | 0,5% | 0% |
| Tô bừa | 374 | 0,5% | 0% |

Điểm tách rõ người tô kỹ với người tô bừa. Mặt trái:

- Tô bừa vẫn được 374, nên thẻ kết quả nên nói "đúng bao nhiêu mặt" thay vì khen theo điểm.
- Người rất giỏi có thể chạm trần. Nếu số thật cho thấy vậy thì tăng số mặt, không thêm đồng hồ.
- Nếu chỉ cộng điểm từng mặt, tỉ lệ hoà của người giỏi là 16,5%. Phần cặp mặt kề kéo xuống 4,6%.

**Thách bạn:** link của trang chỉ mang điểm, không mang đề. Cần mã ngắn chứa hạt giống như Chip Thám Tử Qua Sông (tài liệu 92), không chứa thông tin người chơi. Hạt giống chỉ chọn đề và hướng nắng, không chọn phần thưởng.

**Người mù màu:** đáp án nằm ở độ sáng, không ở màu, nên game này dễ tiếp cận hơn game pha màu. Thử 12 màu gốc, hai bậc liền nhau luôn cách ít nhất **1,6 lần** về độ sáng (công thức tương phản WCAG). Năm bậc vẫn có số 1–5. Vẫn cần một người mù màu chơi thử.

## 8. Kiến thức và nguồn

Không dùng Wikipedia. "Trích đoạn" là chỉ thấy qua công cụ tìm kiếm vì mạng của phiên không mở được trang: **phải mở đọc lại trước khi đưa vào game**.

| Dữ kiện | Nguồn | Đã xem |
| --- | --- | --- |
| Mặt nhám sáng theo cosin góc giữa hướng mặt và hướng sáng (định luật Lambert), không tuỳ chỗ người nhìn | [Cornell CS465](https://www.cs.cornell.edu/courses/cs465/2007fa/stuff/05lighting1_F07.pdf) | Trích đoạn |
| Đốm sáng bóng thì khác: nó đổi theo chỗ người nhìn | Như trên | Trích đoạn |
| Não thường ngầm cho rằng chỉ có một nguồn sáng, chiếu từ trên xuống | [Ramachandran, *Nature* 331, 1988](https://www.nature.com/articles/331163a0) | Trích đoạn |
| Mặt Trời luôn chiếu sáng một nửa Mặt Trăng; ta thấy nhiều hay ít là do Mặt Trăng đi quanh Trái Đất | [NASA, Moon Phases](https://science.nasa.gov/moon/moon-phases/) | Đọc |

Sổ học tập dự kiến 4 mục, gửi bằng `G9K.learn`. Câu dễ viết sai: "phía tối là màu đen" (ngoài đời còn ánh sáng dội lại), "mọi vật đều sáng theo cosin" (chỉ đúng gần đúng với mặt nhám).

## 9. Làm thử một tranh trước

Rủi ro chính không nằm ở điểm số mà ở câu hỏi: **nhìn hình nét trắng, người chơi có biết mặt nào quay về phía nắng không?** Giả lập không trả lời được.

Bản thử: một vật 16 mặt, quả bóng mẫu, 5 bậc, nút Bật nắng. Không lên kệ, không SQL, không 12 ngôn ngữ. Cho ít nhất 5 người chơi. Làm tiếp khi đủ cả ba:

1. Ít nhất 4 trên 5 người tô xong mà không cần giải thích.
2. Lần bật nắng đầu đúng ít nhất nửa số mặt (tô bừa đúng khoảng 25%).
3. Ít nhất 3 trên 5 người tự muốn tô thêm tranh nữa.

Không đủ thì dừng. Khi đó nên đưa ý "đổi màu giữ bóng" vào phần thưởng cuối tranh của Chip Tô Rừng, thay vì làm game mới.

**Thứ tự:** nên để sau Phòng màu của Chip (G = 75,8), để hai game màu không ra cùng lúc.

## 10. Nếu làm cả game

| | |
| --- | --- |
| Mã đề xuất | `g9k-light-painter`, thư mục `public/g/light-painter/`, kỹ năng LOGIC, phụ CREATIVITY |
| Dung lượng | Ước **90–120 kB**. Căn cứ: Chip Tô Rừng 84 kB, Chip Bắc Cầu 112 kB (`own-game-weights.json`). Canvas 2D, tự chiếu khối, không three.js, không ảnh chụp |
| 390×844 | Trên: mặt trời và quả bóng mẫu. Giữa: vật. Dưới: bảng màu, 5 bậc, nút Bật nắng trong tầm ngón cái |
| 1440×900 | Trái: vật lớn. Phải: quả bóng mẫu, bảng màu, 5 bậc. Phím 1–5 chọn bậc |
| Vùng chạm | Mặt nhỏ nhất từ 44 px trên điện thoại. Đây là lý do dừng ở khoảng 16 mặt |
| Bản lưu | `G9K.save` / `G9K.load`: kỷ lục, sổ, lượt đang dở, màu đã chọn |
| Cổng 2 so với | Anycolor trên Poki và Paint the Flag trên CrazyGames |

| Luật cứng | Game này |
| --- | --- |
| Cờ bạc, thưởng ngẫu nhiên (A1, A2) | Không có. Cùng cách tô thì cùng điểm |
| Máu me, ma quỷ, người ngoài hành tinh (A4, A8) | Không có. Không dùng chữ kỳ bí khi nói về bóng tối |
| Dữ liệu cá nhân (A7) | Không camera, micro, mạng ngoài, AI. Không hỏi tên |
| Không ép học (P8) | Không câu hỏi kiến thức, không xếp loại |
| Nhái game khác | Không. Tự dựng hình, tự viết luật |

## 11. Câu hỏi cho chủ dự án

1. Đồng ý làm **bản thử một tranh** trước, hay dừng hẳn vì đã có Phòng màu và hai game tô?
2. Nếu làm, để **sau Phòng màu** như đề xuất, hay làm trước?
3. Prism Hair là bạn tự viết hay remix từ bản của người khác trên AI Studio? Không ảnh hưởng game này vì viết mới, nhưng cần biết nếu sau này muốn dùng lại mã.

## 12. Chưa kiểm được

- Chưa có người thật chơi thử. Mọi số ở mục 7 là giả lập, viết riêng cho tài liệu này và không nằm trong PR.
- Giả lập dùng khối lồi. Rùa và cá có chỗ lõm, mặt này che mặt kia, nên số thật có thể khác.
- Chưa mở được ba trang nguồn ở mục 8, và chưa có tiến sĩ đọc lại (P7).
- Chưa có số tìm kiếm "tô màu" trên Game9K.

## 13. Bản thử một tranh (25/12/2026)

Chủ dự án quyết làm bản thử (phiên điều phối chuyển lời, 03:14 ngày 25/12 giờ Việt Nam). **Chưa lên kệ:** game chưa có trong `own-games.ts`, chỉ mở được bằng địa chỉ `/g/chip-gloss-paint/index.html`.

| 390×844 | 1440×900 |
| --- | --- |
| ![Tô mai rùa, giữ tay thấy ghim](anh/chip-gloss-paint/6-peg-390x844.webp) | ![Tô mai rùa, giữ tay thấy ghim](anh/chip-gloss-paint/6-peg-1440x900.webp) |
| ![Kết quả](anh/chip-gloss-paint/7-result-390x844.webp) | ![Kết quả](anh/chip-gloss-paint/7-result-1440x900.webp) |
| ![Đổi màu, bóng vẫn giữ](anh/chip-gloss-paint/8-recolour-390x844.webp) | ![Đổi màu, bóng vẫn giữ](anh/chip-gloss-paint/8-recolour-1440x900.webp) |

Ảnh các màn khác ở cùng thư mục. Chụp lại: `node tools/games/chip-gloss-paint-shots.mjs <thư mục>`.

**Có gì:**

- Lần đầu: tập với thùng gỗ 3 mặt, không tính điểm. Sau đó là mai rùa biển 13 tấm, mỗi lượt một hướng nắng khác.
- 7 màu, 5 bậc sáng, quả bóng mẫu, giữ tay thấy ghim, kéo trên cát để xoay nhìn, nút lắc nhẹ, lùi một bước.
- Bật nắng lần đầu thì chấm và gửi điểm. Sau đó sửa và đổi màu thoải mái, không tính điểm lần hai.
- Đứng yên 22 giây thì Chip gợi ý. Có tiếng, có phím mũi tên và phím 1–5. Tiếng Việt và tiếng Anh.

**Khác thiết kế ở mục 6–10:**

| Thiết kế | Bản thử | Vì sao |
| --- | --- | --- |
| Khoảng 16 mặt | 13 tấm | Đủ to cho ngón tay, và mai rùa tự có đường chia |
| 3 tranh một lượt | 1 tranh một lượt | Bản thử |
| Mặt nhỏ nhất từ 44 px | Chiều hẹp nhất **40 px** ở máy 390 px, 23 px ở máy 320 px, 29 px khi cầm ngang | Tấm phía xa bị nghiêng nên dẹt. Tô nhầm thì tô lại được |
| Hai bậc cách ít nhất 1,6 lần | Ít nhất 1,5 lần với 7 màu thật dùng | Bảng màu cuối khác bảng màu thử |
| Mã `g9k-light-painter` | `g9k-chip-gloss-paint` | Theo tên nhánh phiên điều phối giao |
| Tranh của ngày, mã thách bạn, sổ học tập, 12 ngôn ngữ, bìa | Chưa có | Chỉ làm nếu bản thử đạt. Sổ còn chờ đọc lại nguồn ở mục 8 |

**Giả lập lại với đúng mai rùa** (20.000 lượt mỗi dòng, không phải người thật): đọc hướng lệch 5° được 948 điểm, 10° được 847, 20° được 679, tô bừa 378. Người lệch 5° **chạm 1.000 ở 27% số lượt**, vì chỉ có một tranh. Đủ cho bản thử, chưa đủ cho bản lên kệ.

**Dung lượng:** 55 kB cho riêng game, khoảng 38 kB nén kể cả mã dùng chung, chưa tính phông chữ và hình Chip gợi ý. Không gọi mạng ngoài.

**Tự so với game tô màu trên Poki và CrazyGames:** chưa đặt ảnh cạnh nhau được, nên cổng 2 **chưa chấm**.

**Kiểm tra:** `tests/player/chip-gloss-paint.test.ts` (luật, điểm, màu, không mạng) và `tests/mobile/chip-gloss-paint.test.mjs` (chơi trọn lượt bằng chạm ở 390×844, 320×568, 844×390 và chuột ở 1440×900).

**SQL:** `20270215090000_own_game_chip_gloss_paint` thêm một dòng `GameCuration`. **Chưa áp.** Áp là lên kệ, nên chỉ áp cùng lúc với việc thêm game vào `own-games.ts`.

**Việc tiếp theo:** cho ít nhất 5 người chơi, chấm theo ba điều kiện ở mục 9. Nên có một người mù màu.
