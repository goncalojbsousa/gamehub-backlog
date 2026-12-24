# 111 · Chip Tìm Đồ Bằng Tiếng Anh

Ngày 23/12/2026. Game số 8 trong đề xuất ở [nghiên cứu game giáo dục](../research/game-giao-duc-the-gioi-2026-12.md). Chủ dự án quyết cùng ngày: Game9K tự làm cả 10 game. **Trạng thái: đã vào main qua PR #380.** Có một migration; phiên điều phối áp lên Supabase.

| | |
| --- | --- |
| Mã game | `g9k-english-hunt` |
| File | `public/g/english-hunt/` |
| Môn | Ngoại ngữ: nghe, từ vựng, giới từ |
| Kỹ năng | LANGUAGE, phụ MEMORY |
| Tuổi hợp nhất | 5+ |
| Một lượt | 8 món, khoảng 1–2 phút |
| Mã và hình | Viết mới, vẽ mới bằng SVG trong mã. Không thư viện. Font SIL OFL 1.1 |
| Giọng đọc | Piper `en_GB-cori-medium`, CC BY 4.0, tạo sẵn thành MP3 |

## 1. Vì sao làm game này

| Nhu cầu (0,40) | Trống (0,25) | Điểm số (0,20) | Làm đẹp (0,15) | **G** |
| --- | --- | --- | --- | --- |
| 84 | 72 | 75 | 62 | **75,9** |

Điểm từng mục là đánh giá trong bản nghiên cứu, không phải số đo.

- **Nhu cầu:** Duolingo có 64,9 triệu người dùng mỗi ngày (báo cáo quý 3/2026 nộp SEC, dẫn trong bản nghiên cứu). Hidden Objects có 4,2 triệu lượt chơi trên [CrazyGames](https://www.crazygames.com/game/hidden-objects).
- **Khoảng trống:** kho có Bee English và My First 100 Words, nhưng chưa game nào ghép nghe với tìm đồ trong tranh.
- Chỉ lấy thể loại. Không dùng tên, linh vật, hình hay giao diện của game nào khác.

## 2. Cách chơi

Chip đọc và hiện một từ. Người chơi chạm đúng món đồ trong tranh.

| Màn | Ví dụ | Phải hiểu gì |
| --- | --- | --- |
| Từ đơn | "spoon" | tên đồ vật |
| Cụm từ | "a green apple", "three eggs", "dirty shoes" | màu, cỡ, số, tính chất. Trong tranh luôn có món cùng tên khác kiểu |
| Câu ngắn | "Find the cat under the table.", "It keeps our food cold." | vị trí, hoặc câu đố |

- **Sáu tranh:** căn bếp, lớp học, công viên, chợ quê, phòng ngủ, bãi biển. Có 86 từ, 58 cụm từ, 66 câu.
- Làm xong một màn thì mở màn sau của tranh đó. Tranh nào cũng mở sẵn màn Từ.
- Ở màn Từ và Cụm từ, đồ vật đổi chỗ mỗi lượt. Từ chưa tìm ra được hỏi trước, nên hai lượt là gặp hết từ của một tranh.
- **Chạm nhầm:** game gọi tên món vừa chạm ("a black cat · con mèo đen") và đọc lên, rồi đọc lại đề. Không trừ điểm, không nói "sai".
- **Kẹt:** nhầm lần hai thì Chip gợi ý một câu. Nhầm lần ba thì món cần tìm nhún nhẹ. Nút kính lúp soi sáng một vùng tranh.
- **Chỉ nghe:** ẩn chữ, thêm điểm. Chạm vào thẻ là hiện chữ. Tắt tiếng thì chữ tự hiện.
- **Tranh của ngày:** mười món giống nhau cho mọi người, đổi lúc nửa đêm giờ Việt Nam.
- **Sổ từ:** hình, chữ, phiên âm, nghĩa, chạm để nghe. Từ chưa tìm thì hình mờ.
- Không đếm ngược, không mạng chơi, không tiền, không phần thưởng. Không dùng micro hay camera.

## 3. Điểm

| Tình huống | Điểm |
| --- | --- |
| Đúng ngay lần đầu | 100, cộng tối đa 25 nếu nhanh, cộng 25 nếu chỉ nghe |
| Đúng ở lần hai | 60 |
| Dùng gợi ý | 40 |
| Từ lần ba | 30 |

Chậm vẫn đủ 100 điểm. Đúng ngay ít nhất 7/8 món là ba sao, từ 5/8 là hai sao. Điểm cao hơn là tốt hơn (`DESC`).

Mỗi lượt gọi `round_start` một lần. Xong lượt thì `round_end` kèm điểm; bỏ giữa chừng thì `round_end` không điểm.

## 4. Kỹ thuật

| Tệp | Việc |
| --- | --- |
| `scenes.js` | từ, phiên âm, nghĩa, sáu tranh, vị trí đồ vật ở hai bố cục |
| `art.js` | 94 hình và sáu phông nền |
| `stage.js` | ghép tranh, tính ngón tay chạm vào gì |
| `core.js` | lượt chơi, điểm, dữ liệu lưu |
| `speech.js`, `voice.js`, `voice/` | phát đúng đoạn trong tệp giọng đọc |
| `notes.js` | trang sổ học tập theo chuẩn [tài liệu 101](101-chip-goi-y-va-so-tay-hoc-tap.md) |
| `game.js`, `text.js`, `game.css` | màn hình |

- **Hai bố cục** cho mỗi tranh: dọc 800×1000 và ngang 1500×840. Màn điện thoại cao thì tranh dọc giãn thêm tối đa 300 đơn vị. Phông nền luôn kín màn hình.
- **Tải:** xem số đo ở mục 6. Giọng đọc chỉ tải khi vào tranh, mỗi tranh 220–260 kB.
- **Lưu:** `G9K.load`/`G9K.save` ([tài liệu 100](100-ban-luu-toan-cuc.md)), một đối tượng dưới 2,5 kB: sao, từ đã tìm, mẹo đã gặp, chế độ chỉ nghe, điểm tranh của ngày. `progress` là tổng số sao, tối đa 54. Bản cũ ở `g9k_english_hunt_v1` được đưa vào một lần. Mở lại game thì nút lớn dẫn tới màn chưa có sao đầu tiên. Lượt đang chơi dở không lưu, vì một lượt chỉ 1–2 phút.
- **Chơi lại từ đầu:** cuối màn chờ, có hỏi lại. Sao về 0; sổ từ, mẹo và điểm tranh của ngày còn nguyên. Có nút mở lại bản trước đó.
- **Sổ học tập:** 6 mẹo và 12 trang từ (mỗi tranh hai trang, ghi khi đã tìm đủ từ của nửa tranh). Chuẩn 101 giới hạn 60 mục một game nên không ghi từng từ một; sổ trong game thì có đủ từng từ.
- **Chip gợi ý:** `chip-coach.js`, nằm trên thẻ câu hỏi; tranh tự thu lại nên không món nào bị che. Chip nói khi nhầm hai lần cùng kiểu, hoặc sau 20 giây chưa chạm. Có sáu câu gợi mở, không câu nào nói thẳng đáp án.
- Test: `tests/player/english-hunt.test.ts`, `tests/mobile/english-hunt.test.mjs`, `tools/db-test/own_game_english_hunt.test.sql`. Test đo cả vị trí thật của đồ vật, nên câu "under the table" mà con mèo không nằm dưới bàn thì đỏ.
- Làm lại giọng đọc: `tools/games/english-hunt-voice.py`. Chụp lại ảnh: `tools/games/english-hunt-shots.mjs`. Ảnh bìa: `tools/images/english-hunt-cover.mjs`.

## 5. Cổng 2: giao diện

Ảnh ở [`anh/english-hunt/`](anh/english-hunt/).

- **Được:** sáu tranh cùng một nét vẽ với Chip, tràn kín màn hình ở cả điện thoại và máy tính. Cảnh có chuyển động nhẹ: lá đung đưa, đuôi mèo vẫy, sóng, chớp mắt. Tìm thấy thì đồ vật nhún, có hạt sáng và nhãn hai thứ tiếng. Hiểu cách chơi ngay từ từ đầu tiên.
- **So với game cùng loại:** dòng tìm đồ trên cổng lớn thường dùng tranh rất dày với hàng chục món nhỏ. Tranh ở đây thưa và to hơn, có chủ ý, vì trẻ 5 tuổi phải chạm trúng bằng ngón tay. Đổi lại người lớn sẽ thấy dễ.
- **Còn yếu:** (1) chưa đặt ảnh cạnh game cùng loại trên Poki và CrazyGames, vì mạng của phiên này không mở được hai trang đó; (2) chưa có nhạc nền; (3) chưa có chế độ hai người; (4) chưa có trẻ em chơi thử.

## 6. Số đo

Đo ngày 23/12/2026.

| Phần | Nén gzip |
| --- | --- |
| Mã, hình, chữ | 70 kB |
| Font (sáu tệp, dùng chung với game khác) | 56 kB |
| Giọng đọc của tranh đầu | 232 kB |
| **Tải tới lúc đang chơi** (`own-game-weight.mjs`) | **363 kB** |
| Giọng đọc cả sáu tranh | 1,46 MB, tải dần theo tranh |

57 khung hình/giây trên trang 390×844, CPU chậm đi 6 lần, không GPU; không khung nào quá 50 ms. Đây là máy giả lập, chưa đo trên điện thoại thật.

## 7. Việc còn lại

1. Áp migration lên Supabase (phiên điều phối).
2. **Người nghe thử toàn bộ 210 đoạn giọng đọc.** Chưa ai nghe. Xem [111b](111b-nguon-tim-do-tieng-anh.md) mục 3.
3. **Giáo viên tiếng Anh tiểu học đối chiếu danh sách từ** với chương trình. Xem 111b mục 1.
4. Vài gia đình chơi thử, nhất là trẻ 5–7 tuổi.
5. Chấm theo cổng 5 sau 21 ngày.
