# 163 · Cột mốc công sức: mở món trang trí bằng việc đã chơi (đề xuất, CHƯA duyệt)

Ngày soạn: 1/1/2027. Theo yêu cầu của chủ dự án: làm hệ tương tự các chương trình tích điểm của doanh nghiệp, nhưng phải khiến game thủ thật sự thích thú và không vi phạm luật đã duyệt.

## 1. Tóm tắt

- Người chơi **mở món trang trí** trong danh mục 24 món (tài liệu 161) bằng **việc đã làm trong game**: hoàn thành game, đi hết chặng Hành trình, lên cấp, việc Chip nhờ, kỷ lục. Không có tiền, không có đơn vị điểm để đổi.
- Không làm đổi quà của thương hiệu đối tác. Đó là quan hệ thương mại mới, cần luật sư trước. Game9K hiện chưa nhận tiền từ ai (tài liệu 34).
- Không sao chép chương trình của FWD ("Ép Cam Rewards"). Chương trình đó tính điểm theo tiền đóng phí và đổi quà của đối tác, hai điều này Game9K không có.

## 2. Vì sao game thủ thích thú: bài học từ nguồn mở và nền tảng lớn

Các nguồn dưới đây được tổng hợp ý chính, không trích nguyên văn. Danh sách đầy đủ ở mục 8.

1. **Thành tựu tăng dần thưởng cho việc lặp lại.** Android Play Games khuyến nghị thành tựu tiến độ cho các hành động cốt lõi mà người chơi làm thường xuyên, để cảm giác được ghi nhận. Cũng nêu rằng thành tựu tiến độ thúc đẩy hành vi bền vững hơn thành tựu một lần.
2. **Đủ số lượng và trải đều cả vòng đời game.** Cùng nguồn đó khuyến nghị nhiều thành tựu trải khắp quá trình chơi, gồm cả cái bất ngờ, cái đánh dấu cột mốc, và cái ghi tiến độ.
3. **Thành tựu mở cho cộng đồng, không khoá ở một danh sách.** Battle for Wesnoth, game mã nguồn mở, cho add-on tự định nghĩa thành tựu riêng. Bản 1.19.6 bổ sung thành tựu cho một chiến dịch. Diễn đàn của họ phân biệt rõ thành tựu (làm một lần) với phần thưởng trong chiến dịch (làm lại được mỗi lần chơi).
4. **Hệ thống thành tựu không khoá vào một nền tảng trả phí.** Gamerzilla, dự án mã nguồn mở, làm hệ thành tựu tách khỏi nền tảng để game mã nguồn mở không phải đi qua cửa hàng trả phí.
5. **Cảnh báo từ ngành.** Fast Company ghi nhận thành tựu được dùng để tăng thời gian chơi và doanh thu, và đi kèm cả nguy cơ nghiện. Đây là lý do Game9K cần giữ P6 (không dùng mẹo thao túng).
6. **Thành tựu nhạt là thành tựu tồi.** Một bài trên Game Developer chỉ ra rằng thành tựu thường dễ nghĩ ra nhưng phi lý, như đếm số lần làm việc lặt vặt, nên không ai để tâm. Thành tựu phải có lý do trong luật chơi.
7. **Điều kiện tiên quyết tạo cảm giác đi lên.** Hiro (Heroic Labs) cho phép thành tựu chỉ mở sau khi hoàn thành thành tựu khác. Họ cũng có cửa sổ thời gian định kỳ, cách này Game9K không dùng vì P6 cấm đếm ngược.

Kết luận áp dụng:

| Bài học | Cách làm ở Game9K |
| --- | --- |
| Tiến độ tăng dần, không chỉ một lần | Mỗi món có các mốc nối nhau (ví dụ chơi 5, 20, 50 game) |
| Mốc gắn với việc chơi thật | Dùng số liệu đã có: số game, chặng Hành trình, cấp, việc Chip nhờ, kỷ lục (tài liệu 161 K3) |
| Không nhạt | Mỗi mốc phải nối với một việc người chơi thấy rõ trong game |
| Thấy đường đi | Món chưa mở hiện ra, ghi mốc cần, không đếm ngược (giống mục 🔒 ở N7) |
| Không gây nghiện | Không bảng xếp hạng, không phạt khi nghỉ, không chuỗi ngày ép buộc (P6) |
| Không khoá game | Mở món không bao giờ chắn việc chơi (P2, N3) |

## 3. Cơ chế đề xuất (phương án A, khuyến nghị)

**Không có đơn vị điểm.** Mỗi món trong 10 món nhận bằng công sức (tài liệu 161 mục 4) có một **mốc ghi sẵn**, ví dụ "đã hoàn thành 20 game" hoặc "đã đi hết chặng 3". Khi đạt mốc, món được mở vĩnh viễn.

- **Nguồn số liệu:** lấy từ các số đã có trên máy chủ (cấp, chặng, số game, kỷ lục, việc Chip nhờ, chặng nhóm). Chỉ máy chủ cấp, không tin số do máy khai (tài liệu 161 K3).
- **Trạng thái:** mỗi món có hai trạng thái, **Đã có** hoặc **Chưa có**, đúng như trang `/plus` đã làm (PR #4). Mốc còn thiếu hiện ra như một dòng mô tả, không có thanh "còn thiếu 1 món" và không có thông báo.
- **Không hết hạn.** Món đã mở giữ mãi (file 03: thứ đã có không mất).
- **Không ngẫu nhiên.** Cùng mốc luôn cho cùng món (A2).
- **Không trao đổi, không bán lại.** Món mở bằng công sức không chuyển được cho người khác (A3).
- **Không ảnh hưởng game.** Món chỉ là hình vẽ, không đổi điểm, không đổi sức mạnh (A5).
- **Món bán trong Plus không mở bằng công sức**, và món công sức không mua được bằng tiền. Hai đường tách riêng để không lẫn giá trị.

Ví dụ minh hoạ (số liệu giả định, chủ dự án chốt sau):

- Ong mật chăm hoa (món công sức, tài liệu 161 mục 4): mở khi đã chơi 20 game.

Danh sách món nhận bằng công sức và món bán lấy từ tài liệu 161, không đổi ở đây.

## 4. Phương án B (không khuyến nghị): có đơn vị điểm

Phương án này gom công sức thành một đơn vị điểm để đổi nhiều món. Nó xung đột với tài liệu 161 K3 ("không thêm Sao") và K7. Nếu chủ dự án muốn đi theo hướng này thì phải tự sửa K3 và ghi ngày. Các điều kiện kèm theo nếu chọn B:
- Điểm không đổi được ra tiền, không chuyển người khác, không đổi lấy quà thương hiệu.
- Giới hạn điểm mỗi ngày do máy chủ cấp (giống trần XP hiện có).
- Không có thông báo đẩy về điểm, không có đếm ngược, không hết hạn.

## 5. Kiểm tra với luật đã duyệt

| Luật | Phương án A | Phương án B |
| --- | --- | --- |
| A2 (không may rủi) | Đạt: mốc cố định | Đạt nếu đổi giá cố định |
| A3 (crypto, đổi chác) | Đạt: không chuyển, không bán lại | Cần ghi rõ không đổi được ra tiền |
| A5 (mua để thắng) | Đạt: món là hình vẽ | Đạt nếu điểm không đổi lấy lợi thế game |
| N3 (chơi cùng miễn phí) | Đạt | Đạt |
| P2 (game đi trước) | Đạt: không hiện khi đang chơi | Đạt nếu điểm không hiện khi chơi |
| P6 (không thao túng) | Đạt: không đếm ngược, không chuỗi ngày ép buộc | Cần chặn thông báo về điểm |
| K3 (không thêm Sao) | Đạt: không thêm đơn vị | **Xung đột**, cần chủ dự án sửa K3 |
| K5 (không thẻ có hạn) | Đạt | Đạt nếu điểm không hết hạn |
| A7 (trẻ em) | Đạt: không đo hành vi ngoài, không gắn tuổi | Đạt với điều kiện như A |

Trẻ em: mốc và món giống hệt người lớn. Không ghi dữ liệu nào về người dưới 18 ngoài số liệu chơi cần để mở món, theo K10 và tài liệu 47. Luật sư cần xem thêm nếu món trang trí được cho trẻ em thấy như quảng cáo (tài liệu 161 mục 8, câu 3).

## 6. Không làm trong đề xuất này

- Không đổi quà của thương hiệu, không điểm đối tác, không thẻ thành viên có tiền (cần luật sư, chưa có đề xuất).
- Không đổi tiền thật, không nạp điểm bằng tiền (N4 và K9).
- Không thông báo đẩy, không email, không đếm ngược về mốc.
- Không ảnh và video trong `docs/` (quyết định 30/12/2026).

## 7. Cần chủ dự án quyết

1. Chọn phương án A (mốc, không đơn vị điểm) hay phương án B (có đơn vị điểm, phải sửa K3)?
2. Mỗi món công sức cần bao nhiêu mốc, và mốc nào? Tài liệu này chưa chốt số.
3. Có giới hạn mỗi ngày không, nếu chọn B?
4. Trang nào hiện tiến độ: chỉ `/plus`, hay thêm vào hồ sơ?
5. Có cho trẻ em xem tiến độ mở món không? Đề xuất: có, vì không có giá và không ai bán.
6. Hỏi luật sư trước khi triển khai, theo mục 8 của tài liệu 161.

## 8. Nguồn tham khảo

- Android Play Games, hướng dẫn thành tựu: https://developer.android.com/games/pgs/achievements
- Android Play Games, khuyến nghị thành tựu tiến độ và số lượng: https://developer.android.com/games/pgs/achievements?authuser=8
- Battle for Wesnoth 1.18, ghi chú thành tựu của add-on: https://www.wesnoth.org/start/1.18
- Battle for Wesnoth 1.19.6, thành tựu cho chiến dịch Hammer of Thursagan: https://wesnoth.itch.io/battle-for-wesnoth/devlog/844173/wesnoth-1196
- Diễn đàn Wesnoth, phân biệt thành tựu và phần thưởng chiến dịch: https://forums.wesnoth.org/viewtopic.php?p=690253
- Fedora Magazine, thành tựu mã nguồn mở với Gamerzilla: https://fedoramagazine.org/open-source-game-achievements/
- Fast Company, thành tựu và sự nghiện: https://fastcompany.com/90786023/how-achievements-took-over-the-video-game-industry
- Game Developer, thiết kế thành tựu: https://gamedeveloper.com/design/achievement-design-101
- Heroic Labs (Hiro), thành tựu và điều kiện tiên quyết: https://heroiclabs.com/docs/hiro/concepts/achievements/index.html
- Game Developer, tiến trình sức mạnh: https://gamedeveloper.com/design/power-progression-in-games-crafting-rewarding-player-experiences
