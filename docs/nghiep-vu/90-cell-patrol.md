# 90 · Chip Tuần Tra Tế Bào: đánh boss là khối tế bào lạ

Trạng thái (22/12/2026): viết xong, **chờ chủ dự án duyệt tên, ảnh và chữ dùng**. Migration **chưa áp lên Supabase**. Kiến thức **chưa có tiến sĩ ký**.

| | |
| --- | --- |
| Yêu cầu | Chủ dự án: "Nên tạo thêm 1 game chiến đấu với boss ung thư như trong github bằng cách bắn ra bạch cầu và ăn virus." |
| Mã game | `g9k-cell-patrol`, chơi ở `/play/g9k-cell-patrol`, file ở `public/g/cell-patrol/` |
| Nguồn ý tưởng | Hai repo riêng của chính chủ dự án: `bao-ve-co-the` (các bản có "Boss") và `ai-doctor-admin/public/games`. Chỉ đọc. Không lấy camera, đăng nhập, chatbot, affiliate, `.env`, `contract/` |
| Thể loại | Bắn boss, một người hoặc hai người cùng đội trên một máy |
| Kỹ năng | REFLEX, phụ LOGIC |
| Mã và hình | Viết mới, hình vẽ bằng code. Font Baloo 2 và Plus Jakarta Sans (SIL OFL 1.1) dùng lại từ Chip Giao Hàng |

Nguồn khoa học từng câu: [90b](90b-cell-patrol-sources.md).

## 1. Cổng 1: điểm G

Điểm từng mục là **đánh giá của người làm, không phải số đo**.

| Mục | Trọng số | Điểm | Vì sao |
| --- | --- | --- | --- |
| Nhu cầu | 0,40 | 76 | Xem bảng dưới. Cách chơi có nhu cầu rõ; chủ đề miễn dịch thì chưa có hit |
| Khoảng trống kho | 0,25 | 78 | Kho chưa có game nào về bạch cầu và tế bào ung thư. Trừ điểm vì PR #325 (Chip Và Đội Bạch Cầu) cùng chủ đề hệ miễn dịch |
| Điểm, kỷ lục, Thách bạn | 0,20 | 86 | Kịch bản cố định, ai cũng gặp như nhau, nên điểm so được |
| Làm đẹp trong một đợt | 0,15 | 82 | Một màn chơi, hình vẽ bằng code |
| **G** | | **79,4** | Đạt (≥ 70) |

| Bằng chứng về nhu cầu | Số | Nguồn |
| --- | --- | --- |
| Action trên YouTube Playables | 17,1% lượt chơi (ước tính bên thứ ba) | [Playables Radar](https://playablesradar.com/), theo skill `game9k-own-game-quality` |
| Survivor.io (đi một ngón, tự bắn, có boss) | 37 triệu lượt tải trong hai tháng đầu | [Mobilegamer.biz](https://mobilegamer.biz/two-months-in-survivor-io-passes-75m-from-37m-downloads/) |
| Archero (đi một ngón, tự bắn, đánh boss) | gần 96 triệu lượt tải (ước tính) | Trích đoạn kết quả tìm kiếm, trong đó có [Naavik](https://naavik.co/deep-dives/survivorio-archeros-footsteps/) |

Số đọc qua trích đoạn tìm kiếm, chưa mở toàn văn. **Chưa có** số liệu của chính Game9K hay của Poki, CrazyGames về thể loại này.

## 2. Khác gì hai game cùng chủ đề

| | Chip Và Đội Bạch Cầu (PR #325) | Game này |
| --- | --- | --- |
| Mục tiêu | Giữ hàng tế bào, không cho vi khuẩn lọt | Đánh boss nhiều pha |
| Ai làm chính | Đại thực bào **ăn** con đã có nhãn | Tế bào T và NK được **cử đi**; ăn virus để có thêm bạn |
| Quyết định | Con nào ăn trước, lúc nào tung lưới | Đọc thẻ, chọn đúng bạch cầu, né bóng ru ngủ |
| Đối tượng | Vi khuẩn, virus có thật ở sáu cơ quan | Tế bào lạ của chính cơ thể |
| Hai người | Cùng đội, đấu nhau | Mỗi người giữ một loại bạch cầu |

Game xe tăng của phiên kia đang làm, chưa có bản để so. Game này không có tường, không có bản đồ ô, không lái xe.

## 3. Luật chơi

Người chơi là **đại thực bào** ở nửa dưới. Khối tế bào lạ ở trên, có hai vòng tế bào quay quanh.

1. **Kéo để đi** (hoặc chuột, W A S D, phím mũi tên). Bạch cầu tự bay tới tế bào mà nó nhận ra được, nếu không có gì chắn giữa.
2. **Chạm nhanh để đổi** tế bào T và tế bào NK (hoặc bấm chuột, Space, nút trái).
3. **Đọc thẻ:** thẻ xanh có ngôi sao thì cử tế bào T; giấu thẻ sau mặt nạ thì cử tế bào NK; giơ phanh thì tế bào T ngủ gật; thẻ trái tim là tế bào khỏe, cả đội bỏ qua.
4. **Ăn virus** để gọi thêm bạch cầu. Không ăn thì đội hồi rất chậm.
5. **Dọn mảnh vụn** rơi xuống: được điểm và nạp kháng thể.
6. **Dán kháng thể** (nút chữ Y, phím E): trong 7 giây tế bào NK nhận ra mọi tế bào lạ, kể cả bạn giơ phanh.
7. **Né bóng ru ngủ.** Trúng thì mất một nấc tỉnh táo. Hết sáu nấc thì đội nghỉ, lượt kết thúc.
8. **Mỗi khối có ba chiêu.** Còn 2/3 và 1/3 thì nó đổi chiêu và gọi thêm tế bào.
9. Dọn xong thì khối nhỏ lại, tan thành mảnh vụn, tế bào khỏe ở lại.

| Khối | Dạy điều gì |
| --- | --- |
| Cục Ngố | Thẻ lạ và tế bào T; chiêu 2 mới giấu thẻ |
| Cục Đeo Mặt Nạ | Mất MHC-I và tế bào NK |
| Cục Giơ Phanh | PD-L1, PD-1, kháng thể |
| Cục Phân Thân | Tế bào tự chia đôi liên tục |
| Cục Đủ Trò | Tất cả cùng lúc |

**Không có gì phụ thuộc may rủi.** Có test giữ điều này. Chip chỉ nhắc mẹo trong ba lượt đầu, mỗi mẹo một lần, ở thanh dưới chứ không che sân (P15, tài liệu 43).

## 4. Điểm và lượt chơi

- `round_start` khi bấm Chơi. `round_end` một lần, khi hết tỉnh táo, dọn xong năm khối, hoặc bấm "Dừng ở đây và ghi điểm".
- Trúng đúng bạn 2, dọn một tế bào 10, trúng khối lớn 5, mảnh vụn 5; nhân theo chuỗi tới 5 lần. Xong một khối: 300, thêm 50 mỗi nấc tỉnh táo, thêm điểm nhanh.
- Virus chỉ cho điểm 30 con đầu mỗi khối, và số tế bào chia đôi có giới hạn, nên **đứng lâu không cày được điểm**.
- Chế độ hai người không gửi điểm.

Đo bằng người chơi máy (`node tools/games/cell-patrol-sim.mjs`). **Chưa thử với người thật.**

| Tay nghề máy | Màn dọc (0,52) | Màn ngang (1,75) |
| --- | --- | --- |
| 0 | 5 khối, 32.395 điểm, 5 phút | 1 khối, 7.803 điểm, 2 phút |
| 0,25 | 5 khối, 38.833 điểm | 5 khối, 34.129 điểm |
| 0,5 | 5 khối, 41.780 điểm | 5 khối, 38.001 điểm |
| 0,75 | 5 khối, 40.811 điểm, 6 phút | 5 khối, 39.803 điểm, 7 phút |
| 1 | 5 khối, 41.390 điểm | 5 khối, 37.292 điểm |
| Đứng yên | 0 khối, 324 điểm, 29 giây | (không đo) |

Đọc cẩn thận: máy nhìn trước đường bóng bay nên né giỏi hơn người mới. Bảng chỉ cho thấy game thắng được và không tự thắng.

## 5. Chữ dùng cho phần nhạy cảm (chờ chủ dự án chọn)

Người chơi có thể có người thân đang bị ung thư.

| Chỗ | Đang dùng | Lựa chọn khác |
| --- | --- | --- |
| Gọi boss | "khối tế bào lạ", tên riêng ngộ nghĩnh | "khối u" (đúng hơn, nặng hơn) |
| Chữ "ung thư" | **Chỉ trong sổ tay khoa học** | Bỏ hẳn; hoặc viết cả ở thẻ giữa màn |
| Khi thắng | "Cơ thể đã dọn sạch tế bào lạ!" | "Đội tuần tra xong ca trực!" (không gợi chuyện khỏi bệnh) |
| Khi hết lượt | "Đội bạch cầu nghỉ một chút nhé" | Không nên dùng "thua" |
| Câu nói thật | Sổ tay ghi rằng ngoài đời có tế bào ung thư vẫn trốn được | Bỏ nếu thấy nặng. Người làm đề nghị **giữ**, để game không ngụ ý ai khỏe là tự khỏi |
| Tên tế bào NK | Sổ tay ghi nghĩa gốc "tế bào giết tự nhiên" | Chỉ ghi "tế bào NK" |

Ngoài ra: boss không gắn với cơ quan nào (không có "khối u gan"), không máu, không cảnh đau; test chặn các chữ "chết", "tử trận", "chữa", "thuốc". Dòng "Game là kiến thức phổ thông, không phải lời khuyên y tế" có ở màn đầu và trong sổ tay.

## 6. Tên đề xuất

| Tiếng Việt | Tiếng Anh | Ghi chú |
| --- | --- | --- |
| **Chip Tuần Tra Tế Bào** (đang dùng) | Chip and the Cell Patrol | Đúng ý "giám sát miễn dịch", nhẹ nhàng |
| Chip Và Biệt Đội NK | Chip and the NK Squad | Mạnh, hợp game đánh boss; "NK" lạ với trẻ nhỏ |
| Chip Dọn Tế Bào Lạ | Chip Clears the Strange Cells | Nói thẳng việc cần làm |

## 7. Cổng 2: giao diện

Ảnh ở `docs/nghiep-vu/anh/cell-patrol/`, chụp lại bằng `node tools/games/cell-patrol-shots.mjs`. Nên xem: `1-start-vi`, `3-boss-2-masked`, `3-boss-5-tricks`, `4-antibodies`, `6a-sweep`, `8-notebook`.

**Chưa đặt được ảnh cạnh ảnh** của game top trên Poki và CrazyGames. Người duyệt nên tự so.

- **Được:** nền tối khác hẳn game bạch cầu kia; năm khối nhận ra ngay bằng mũ và nét mặt; mỗi kiểu tế bào khác cả hình lẫn màu, nên không phải nhìn màu mới phân biệt được.
- **Còn yếu:** (1) khối cuối rất đông, trên điện thoại hơi rối; (2) khi dán kháng thể, các chữ Y che bớt thẻ; (3) trên máy tính, thanh dưới để trống hai bên; (4) bạch cầu tự ngắm nên người giỏi có thể thấy dễ ở hai khối đầu; (5) chưa có người thật chơi thử.

## 8. Kỹ thuật

- `core.js`: luật, chạy được trong Node. `art.js`: hình. `text.js`: chữ. `game.js`: màn hình, tay chạm, phím, lượt chơi.
- Lưu trên máy ở khoá `g9k_cell_patrol_v1`: khối xa nhất, kỷ lục, số lượt. Không gửi gì ra ngoài.
- Chữ trong game có tiếng Việt và tiếng Anh. Tên có 12 ngôn ngữ; mười bản ngoài Việt và Anh chưa có người bản ngữ đọc lại.
- Test: `tests/player/cell-patrol.test.ts`, `tests/mobile/cell-patrol.test.mjs`, `tools/db-test/own_game_cell_patrol.test.sql`.
- Migration `20261222200000_own_game_cell_patrol`: một dòng `GameCuration`.
- Độ nặng: tải 116 kB, 36 khung hình mỗi giây khi máy bị làm chậm 6 lần và không có GPU, 1% khung chậm hơn 50 ms (Tế Bào Lá đo cùng lúc: 127 kB, 31 khung hình). Chưa đo trên điện thoại thật.

## 9. Việc còn lại

1. Chủ dự án chọn tên và chữ dùng (mục 5, 6).
2. Tiến sĩ xem 90b.
3. Vài người thật chơi thử trên điện thoại và máy tính, rồi chỉnh độ khó.
4. So ảnh với game top.
5. Áp migration sau khi gộp.
