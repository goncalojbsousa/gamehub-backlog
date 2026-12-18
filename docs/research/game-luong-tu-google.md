# Đánh giá: game "chỉ thắng được khi có máy tính lượng tử" (bảng 3×3)

Lập ngày 18/12/2026, phiên song song của dự án. Đây là **đánh giá, chưa làm game**. Không sửa mã ứng dụng, không đụng Supabase.

**Kết luận ngắn: Không làm lúc này.** Điểm đèn xanh **G ≈ 58** (< 70). Một biến thể giải đố có màn cuối "lượng tử" được **G ≈ 66**, vẫn dưới ngưỡng. Xem lại khi Gấp chuỗi có số liệu cổng 5 (mục 7).

## 1. Bài blog nói gì

### Nguồn và giới hạn khi đọc

- Bài: "A game you cannot win unless you have a quantum computer", Google Research blog, 19/11/2026, tác giả Shashwat Kumar và Rodrigo Cortiñas (Google Quantum AI). <https://research.google/blog/a-game-you-cannot-win-unless-you-have-a-quantum-computer/>
- Bài báo gốc: S. Kumar và cộng sự (283 tác giả), "Quantum-classical separation in bounded-resource tasks arising from measurement contextuality", arXiv:2512.02284 (gửi 01/12/2025), <https://arxiv.org/abs/2512.02284>. Theo bản tóm tắt bên thứ ba, bài đã đăng trên tạp chí *Science*.
- **Mạng của phiên này chặn cả `research.google` lẫn `arxiv.org`** (proxy trả 403). Nội dung dưới đây lấy từ kết quả tìm kiếm (đoạn trích từ trang blog, trang tóm tắt arXiv) và các bài tóm tắt: [FourWeekMBA](https://fourweekmba.com/ai-googles-willow-wins-a-quantum-only-game-98-3-of-the-time/), [Quentir](https://www.quentir.ai/blog/2026/google-willow-contextuality-magic-square-science-19-november-2026-105-qubits), [Quantum Zeitgeist](https://quantumzeitgeist.com/google-quantum-contextuality-lets-alice/), [Emergent Mind](https://www.emergentmind.com/papers/2512.02284), cùng với kiến thức đã biết về trò bảng thần kỳ Mermin–Peres (1990). Những con số thực nghiệm (98,3%, 105 qubit, 71 qubit) chưa được đối chiếu với nguyên văn bài báo. **Cần có người mở trực tiếp bài blog và bài báo** trước khi dùng các con số này ở bất cứ đâu ngoài tài liệu nội bộ.

### Luật chơi (trò bảng 3×3 Mermin–Peres)

- Có hai người chơi cùng đội (gọi là A và B) và một trọng tài. Hai người được bàn chiến thuật trước, **khi đã bắt đầu thì không được liên lạc**.
- Mỗi ván, trọng tài chọn ngẫu nhiên một **hàng** cho A và một **cột** cho B trong bảng 3×3 (9 cặp hàng–cột, mỗi cặp có xác suất như nhau).
- A điền 3 ô của hàng mình bằng **+1 / −1** sao cho **tích bằng +1** (số ô −1 là số chẵn).
- B điền 3 ô của cột mình sao cho **tích bằng −1** (số ô −1 là số lẻ).
- Đội **thắng** khi hai người ghi **cùng một giá trị ở ô giao nhau** của hàng và cột.

### Vì sao không thắng mãi được nếu không có máy lượng tử

- Nếu đội dùng một bảng điền sẵn (mọi chiến thuật cổ điển đều quy về bảng điền sẵn, có thể chọn ngẫu nhiên giữa các bảng), thì nhân 9 ô theo hàng ra **+1**, nhân theo cột ra **−1**: mâu thuẫn. Vì vậy bảng nào cũng sai **ít nhất 1 trong 9** cặp hàng–cột. Tỉ lệ thắng tối đa là **8/9 ≈ 88,9%**.
- Nếu A và B chia nhau **hai cặp qubit liên đới** (4 qubit, mỗi người giữ 2) và đo theo bảng 9 phép đo Pauli Mermin–Peres, thì đáp án ở mỗi hàng, mỗi cột luôn đúng luật tích và ô giao nhau luôn trùng: **thắng 100% trên lý thuyết**. Lý do vật lý là "tính ngữ cảnh" (contextuality): kết quả một phép đo phụ thuộc vào các phép đo đi cùng, nên không tồn tại "bảng điền sẵn" ẩn bên dưới.
- Kết quả thực nghiệm (theo đoạn trích của bài blog): chip lượng tử của nhóm thắng **98,3%**, cao hơn giới hạn cổ điển 88,89%. Nhóm còn chạy trò "chẵn lẻ nhiều người" (GHZ) từ 3 tới 71 qubit và một bài toán hàm tuyến tính ẩn 2D tới 105 qubit, đều vượt giới hạn cổ điển.
- Lưu ý từ các bài tóm tắt: chưa có nhóm độc lập lặp lại kết quả; kết quả **không** nói chip giải nhanh hay rẻ hơn một bài toán có ích nào.

### Phần nào người chơi trên trình duyệt chơi được

| Phần | Chơi được? | Ghi chú |
|---|---|---|
| Điền hàng/cột theo luật tích, đấu trọng tài | Có | Một lượt chỉ là 3 lần chạm. |
| Tự tìm bảng điền sẵn tốt nhất, tự thấy luôn kẹt ở 8/9 | Có | Đây là cái "à ra thế" thật của trò này. |
| Hai người cùng một máy, mỗi người chỉ thấy hàng hoặc cột của mình | Có | Hợp Thách bạn, chơi cùng người thân. |
| "Chế độ lượng tử" | Chỉ **mô phỏng** | 4 qubit = 16 biên độ phức, JS thuần tính trong vài micro giây. Người chơi không "làm" phần lượng tử, chỉ bật nó và xem tỉ lệ thắng lên 100%. |
| Trò GHZ 71 qubit, bài toán 105 qubit | Không | Không mô phỏng nổi và không có gì để người chơi thao tác. |

Điểm yếu cốt lõi: **người chơi bằng sức mình không bao giờ vượt 8/9**. Phần lượng tử là cái nút, không phải kỹ năng. Trò này là một chứng minh đẹp, không phải một vòng chơi tự nhiên.

## 2. Giấy phép (cổng 3)

| Nguồn | Giấy phép | Kiểm thế nào | Dùng được không |
|---|---|---|---|
| Bài blog, bài báo arXiv:2512.02284 | Bài viết khoa học, không phải mã | Không mở được (mạng chặn) | Chỉ lấy **ý tưởng và luật** (luật toán học không có bản quyền). Không chép chữ, hình, sơ đồ. |
| Mã hoặc dữ liệu kèm bài báo | **Chưa tìm thấy** | Kết quả tìm kiếm không thấy kho mã công khai | Coi như không có, **viết lại từ đầu**. |
| [microsoft/QuantumKatas](https://github.com/microsoft/QuantumKatas), thư mục `MagicSquareGame` | **MIT** (Copyright (c) Microsoft Corporation) | Đọc tệp `LICENSE` ở HEAD bằng git, 18/12/2026 | Được chuyển mã, nhưng đó là bài tập Q#, không phải game web. Không cần. |
| [quantumlib/Cirq](https://github.com/quantumlib/Cirq) | **Apache-2.0** | Đọc tệp `LICENSE` ở HEAD bằng git, 18/12/2026 | Được, nhưng là thư viện Python, không dùng trong trình duyệt. Không cần. |
| [WPI Quantum Games](https://quantumgames.wpi.edu/) (có trang Peres–Mermin Square) | Chưa thấy giấy phép | Chỉ thấy qua tìm kiếm | **Không chép.** Chỉ để tham khảo cách người khác dạy trò này. |

Kết luận giấy phép: **không cần chuyển mã nào**. Bộ mô phỏng 4 qubit và luật trò chơi viết lại từ đầu trong khoảng 200–300 dòng JS.

Tên và thương hiệu: trong game **không** dùng chữ Google, Willow, Quantum AI, Mermin–Peres (tên người vẫn được ghi ở trang thông tin, ngoài khung game, như cách Gấp chuỗi ghi nguồn khoa học). **Không dùng cụm "thần giao cách cảm" (pseudo-telepathy)** dù sách vở hay gọi trò này như vậy, vì dễ bị hiểu là chuyện kỳ bí chưa kiểm chứng (luật cứng mục 6 của đề bài).

## 3. Thiết kế đề xuất (nếu sau này làm)

Tên làm việc: **"Bảng 3×3 kỳ lạ"**, id dự kiến `g9k-bang-ky-la`. Không chữ tôn giáo, không thương hiệu.

### Vòng chơi chính: "Đấu trọng tài" (1 người, 60–90 giây)

1. **Màn 0, 10 giây đầu, không chữ dài**: bảng 3×3 trống, một hàng sáng lên kèm một dòng "Hàng: số ô đỏ phải chẵn". Chạm 3 ô để lật xanh/đỏ, ô lật có nảy và tiếng "tách". Đúng luật thì hàng loé vàng.
2. **Chuẩn bị (30 giây)**: người chơi điền **cả bảng** làm "kế hoạch của đội". Mỗi hàng đúng luật chẵn và mỗi cột đúng luật lẻ thì được tô sáng. Người chơi sẽ thấy luôn có đúng một chỗ không thể sáng: game rung nhẹ và vẽ một đường đứt đỏ ở ô xung đột. Không giảng giải, chỉ cho thấy.
3. **Đấu (9 ván nhanh, mỗi ván ~1,5 giây)**: trọng tài rút hàng và cột (hai thanh quét chạy, không phải vòng quay may rủi, không cược). Bảng kế hoạch tự trả lời; ô giao nhau loé xanh khi thắng, đỏ khi thua. Ván thua rơi đúng vào ô xung đột người chơi đã thấy.
4. **"Bật cặp hạt liên đới"** (mở sau lần đầu kẹt ở 8/9): hai quả cầu nối nhau bằng sợi sáng; chạy lại 9 ván, lần này đáp án đến từ mô phỏng 4 qubit và **thắng 9/9**, có pháo sáng và dòng "Máy cổ điển: tối đa 8/9. Hạt liên đới: 9/9." Đây là khoảnh khắc "wow" của phút đầu.

### Vì sao hào hứng trong phút đầu (và giới hạn của nó)

- Phút đầu có đủ ba nhịp: tự tay làm (lật ô), **vấp tường** (luôn kẹt 8/9, tự thấy chứ không bị kể), rồi **phá tường** (bật lượng tử, 9/9 với hiệu ứng lớn).
- Giới hạn: cú "wow" chỉ đến **một lần**. Sau đó tỉ lệ thắng cổ điển luôn ≤ 8/9 và tỉ lệ lượng tử luôn 9/9, nên không có gì để luyện. Muốn chơi lại phải thêm vòng chơi khác (mục dưới), và các vòng đó không còn là trò của bài báo nữa.

### Thêm vòng chơi để có điểm, kỷ lục, Thách bạn

- **Chạy nước rút 60 giây (điểm chính)**: mỗi ván trọng tài chỉ đưa **một hàng hoặc một cột** kèm luật của nó, người chơi điền 3 ô thật nhanh và **phải khớp với ô đã ghi trước đó** ở các ván cũ (bảng nhớ dần). Càng lâu bảng càng chặt, đến khi buộc phải phá luật ở một ô. Điểm = số ván đúng trong 60 giây, nhân chuỗi. Đây là giải đố chẵn lẻ tốc độ, có kỹ năng thật, có kỷ lục.
- **Thách bạn hai người một máy**: chia màn hình trên/dưới. Mỗi người chỉ thấy hàng hoặc cột của mình, không được nói. Đội bàn chiến thuật 30 giây trước, rồi chơi 9 ván. Điểm đội tối đa 8/9, game nói thẳng điều đó; "Thách bạn" là đạt 8/9 nhanh nhất.
- **SDK**: `round_start` ở lần chạm đầu của mỗi lượt chạy nước rút; `round_end(điểm)` đúng một lần, `scoreOrder = DESC`. Chế độ "Đấu trọng tài" và "Bật lượng tử" **không** tính điểm (tránh bảng điểm toàn 8 và 9).

### Bố cục hai cỡ màn hình

- **390×844 cầm dọc**: bảng 3×3 chiếm ~340 px chiều rộng (ô ~105 px, hơn xa 44 px), thanh trọng tài ở trên, bộ đếm ván và nút ở dưới, ngón cái với tới được. Chế độ hai người: bảng xoay 180° cho người phía trên.
- **1440×900**: bảng ở giữa (~520 px), cột trái là "bảng kế hoạch" thu nhỏ và lịch sử ván, cột phải là biểu đồ cột "Cổ điển ≤ 8/9 · Liên đới 9/9" và kỷ lục. Phím 1–9 để lật ô, Space để bắt đầu.

### Kỹ thuật

- JS thuần, canvas 2D vẽ theo `devicePixelRatio`; dùng chung `shell.css`, `shell.js`, `fx.js`, `g9k.js` như các game tự làm khác.
- Mô phỏng: vector trạng thái 16 số phức, áp các phép đo Pauli 2 qubit lên phần của A và B rồi lấy mẫu kết quả. Dưới 1 ms mỗi ván, không ảnh hưởng 60 fps.
- Không gọi mạng, không quảng cáo, không localStorage (lưu kỷ lục bằng cookie theo cách của Gấp chuỗi), tạm dừng khi chuyển tab.
- Câu khoa học: tối đa **một câu** ở màn kết quả (luật P7/P8), ví dụ "Năm 2026, một chip lượng tử thật đã thắng trò này 98,3% số ván, vượt mức 88,9% của mọi cách chơi cổ điển." (không nêu tên công ty trong game). Không quiz, không thẻ bài học khi chơi. Không câu nào nói người chơi đang góp sức cho nghiên cứu (luật "Không nói quá").

### Ước lượng dung lượng và công sức

| Phần | Ước lượng |
|---|---|
| Mã game (luật, mô phỏng 4 qubit, giao diện, 3 chế độ) | 35–55 KB chưa nén |
| Phần dùng chung (`shell.css`, `shell.js`, `fx.js`, `g9k.js`, trang HTML) | ~60–70 KB (theo mức của Gấp chuỗi: tổng tải đầu ~99 KB) |
| Âm thanh | Tổng hợp bằng WebAudio trong `fx.js`, 0 KB tệp |
| **Tổng tải đầu** | **~100–130 KB**, dưới 1 MB rất xa |
| Ảnh bìa | ~30–60 KB WebP/PNG, chụp từ chính game |
| Công sức | ~1,5–2,5 ngày cho một phiên: 0,5 ngày luật + mô phỏng + test; 1 ngày giao diện, độ nảy, hai cỡ màn hình; 0,5 ngày chế độ hai người, SDK, ảnh chụp cổng 2, migration `GameCuration` |

## 4. Kiểm luật cứng (mục 6 của đề bài)

| Luật | Kết quả |
|---|---|
| Không cờ bạc, đỏ đen, quay thưởng | Đạt nếu trọng tài hiện bằng thanh quét chọn hàng/cột, **không** dùng hình vòng quay, không cược, không phần thưởng may rủi. "Ngẫu nhiên" ở đây chỉ là câu hỏi của trọng tài. |
| Không NFT/crypto | Đạt. Không được gợi "lượng tử ↔ tiền mã hoá" trong chữ. |
| Không máu me | Đạt. |
| Không người ngoài hành tinh, sự kiện kỳ bí chưa kiểm chứng | Đạt nếu **không dùng chữ "thần giao cách cảm"**, "siêu năng lực", "dịch chuyển tức thời". Chỉ nói "hạt liên đới" và nói đúng: hai người **không** truyền tin cho nhau. |
| Không tên/thương hiệu Google hay tên game khác | Đạt (mục 2). |
| Không từ ngữ tôn giáo | Đạt. Tránh "phép màu", "thần kỳ"; dùng "kỳ lạ". |

## 5. Điểm đèn xanh G

`G = 0,40·Nhu cầu + 0,25·Khoảng trống kho + 0,20·Điểm tự nhiên + 0,15·Làm đẹp được`

### Số liệu

- **[N2]** Brain & Puzzle chiếm **23,6% lượt chơi** trên YouTube Playables (ước tính bên thứ ba, [Playables Radar](https://playablesradar.com/), đã ghi trong skill `game9k-own-game-quality`). Đây là nhu cầu của **thể loại**, không phải của game lượng tử.
- **[Q1]** Game khoa học công dân về lượng tử lớn nhất là Quantum Moves: **hơn 200.000 người chơi, hơn 8 triệu lượt** tính đến 02/2017 ([Wikipedia](https://en.wikipedia.org/wiki/Quantum_Moves)). Bản 2 chỉ có **hơn 3.600 người chơi** tính đến 2021 (cùng nguồn). Bài *Nature* công bố kết quả của game bị **rút lại năm 2020** vì lỗi tính toán (cùng nguồn).
- **[Q2]** Hello Quantum (IBM, giải đố lật qubit) không công bố số người chơi ([Aalto Quantum Games](https://quantumgames.aalto.fi/portfolio/hello-quantum/)).
- **[K]** Kho Game9K ngày 18/12/2026: trong 2.177 game của `src/data/playcombo-games.json` **không game nào** chứa "quantum", "qubit", "lượng tử", "entangle", "magic square" (đếm bằng script). 16 game tự làm trong `src/data/own-games.ts` không có game lượng tử. Ô "game học khoa học" đã có **Gấp chuỗi** (`docs/nghiep-vu/29-game-gap-chuoi.md`).
- **[S]** Chủ dự án ưu tiên game **nhẹ** và **hào hứng** (đề bài của phiên này).
- Chưa có số liệu của chính Game9K về game khoa học: Gấp chuỗi chưa qua 21 ngày cổng 5.

### Bản theo đúng bài báo (Đấu trọng tài + Bật lượng tử + Nước rút)

| Mục | Điểm | Lý do |
|---|---|---|
| Nhu cầu | 40 | Thể loại giải đố lớn nhất [N2], nhưng game lượng tử là ngách nhỏ: hit lớn nhất có ~200.000 người trong nhiều năm, bản sau tụt còn vài nghìn [Q1]. Lõi trò chơi là một chứng minh, chơi được một lần. Không có số liệu Game9K. |
| Khoảng trống kho | 80 | Không có game lượng tử nào [K]. Trừ điểm vì ô "game học khoa học" đã có Gấp chuỗi. |
| Điểm tự nhiên | 45 | Lõi trò bị trần cứng 8/9 (cổ điển) và 9/9 (lượng tử): không có kỷ lục để leo. Điểm chỉ có nhờ chế độ Nước rút ghép thêm. Thách bạn hai người không nói chuyện thì tự nhiên, nhưng điểm đội vẫn bị trần 8/9. |
| Làm đẹp được | 85 | Bảng 3×3, ít vật thể, dễ làm đẹp và nảy trong một đợt; nhẹ (~100–130 KB). |
| **G** | **≈ 58** | 0,40·40 + 0,25·80 + 0,20·45 + 0,15·85 = 16 + 20 + 9 + 12,75 = **57,75**. **Không đạt** (< 70). |

Kể cả khi nâng Nhu cầu lên 45 thì G = 59,75, vẫn dưới 70.

### Biến thể: chuỗi màn giải đố chẵn lẻ, màn cuối là bảng 3×3 "không thể"

Ý tưởng: 20–30 màn giải đố lật ô theo luật chẵn/lẻ của hàng và cột trên lưới 3×3 đến 5×5 (tự thiết kế, không theo game có thương hiệu nào). Điểm theo số nước và thời gian. Màn cuối chính là bảng 3×3 của bài báo: người chơi kẹt, rồi mở "hạt liên đới" để qua.

| Mục | Điểm | Lý do |
|---|---|---|
| Nhu cầu | 55 | Giải đố lưới là thể loại đông nhất [N2]; vẫn không có số liệu riêng cho giải đố chẵn lẻ. |
| Khoảng trống kho | 65 | Kho đã có Sudoku, Dò mìn, Nối số và nhiều game giải đố lưới; phần lượng tử chỉ là màn cuối. |
| Điểm tự nhiên | 80 | Số nước, thời gian, sao từng màn, Thách bạn cùng màn. |
| Làm đẹp được | 80 | Như trên, nhiều màn hơn nên tốn công hơn. |
| **G** | **≈ 66** | 0,40·55 + 0,25·65 + 0,20·80 + 0,15·80 = 22 + 16,25 + 16 + 12 = **66,25**. **Không đạt.** |

## 6. Thử thách "nhẹ" và "hào hứng" của chủ dự án

- **Nhẹ: đạt rất tốt.** ~100–130 KB, 4 qubit mô phỏng tức thì, 60 fps dễ dàng.
- **Hào hứng: đạt một lần.** Cú "kẹt 8/9 rồi bật hạt liên đới thắng 9/9" rất đã trong phút đầu, nhưng không lặp lại được, vì người chơi không có kỹ năng nào để luyện trong chính trò của bài báo. Đây là lý do chính khiến Nhu cầu và Điểm tự nhiên thấp.

## 7. Kết luận

**Không làm** game riêng lúc này: G ≈ 58 (bản theo bài báo), G ≈ 66 (biến thể giải đố), cả hai dưới 70.

Nếu muốn giữ ý tưởng:

1. **Chờ số liệu Gấp chuỗi.** Nếu Gấp chuỗi đạt E ≥ phân vị 70 sau 21 ngày (cổng 5), có bằng chứng người chơi Game9K thích game khoa học; khi đó nâng Nhu cầu của biến thể lên ~80 thì G ≈ 76 và có thể chấm lại.
2. **Trước khi chấm lại**, cần có người mở được `research.google` và `arxiv.org` để đối chiếu nguyên văn các con số 98,3%, 71 qubit, 105 qubit, và kiểm bài báo có kèm mã hoặc dữ liệu công khai không (nếu có, kiểm giấy phép).
3. Hỏi theo skill: **có studio nào đã làm game web về trò này với giấy phép rõ không?** Nếu có và đạt chất lượng, tuyển chọn tốt hơn tự làm.
