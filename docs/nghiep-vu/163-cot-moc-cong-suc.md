# 163 · Cột mốc công sức quy ra điểm tương đương: mở món trang trí bằng việc đã chơi (đề xuất, đã chọn hướng 1/1/2027)

Ngày soạn: 1/1/2027. Chủ dự án chọn phương án mốc, và **quy mỗi mốc ra điểm tương đương ngay**, để người chơi thấy một con số tích luỹ và đổi được món trang trí. Đây là thay đổi so với bản đầu (phương án mốc không có điểm). Đây là quyết định của chủ dự án, ghi ngày tại mục 8.

## 1. Tóm tắt

- Người chơi làm việc trong game (hoàn thành game, đi chặng Hành trình, lên cấp, việc Chip nhờ, kỷ lục) để **đạt mốc**. Mỗi mốc cho một số **điểm công sức** ghi sẵn.
- Điểm công sức đổi được **món trang trí công sức** trong danh mục 24 món (tài liệu 161 mục 4, 10 món). Không đổi được món bán trong Plus, không đổi được tiền, không đổi được quà thương hiệu.
- Không làm tích điểm theo tiền đóng phí, không làm đổi quà đối tác. Đó là chương trình của FWD ("Ép Cam Rewards"), Game9K không có tiền để tích điểm theo cách đó (tài liệu 34, K9), và đổi quà thương hiệu cần luật sư trước.

## 2. Vì sao game thủ thích thú: bài học từ nguồn mở và nền tảng lớn

Các nguồn dưới đây được tổng hợp ý chính, không trích nguyên văn. Danh sách đầy đủ ở mục 9.

1. **Thành tựu tăng dần thưởng cho việc lặp lại.** Android Play Games khuyến nghị thành tựu tiến độ cho các hành động cốt lõi mà người chơi làm thường xuyên, để cảm giác được ghi nhận. Cũng nêu rằng thành tựu tiến độ thúc đẩy hành vi bền vững hơn thành tựu một lần.
2. **Đủ số lượng và trải đều cả vòng đời game.** Cùng nguồn đó khuyến nghị nhiều thành tựu trải khắp quá trình chơi, gồm cả cái bất ngờ, cái đánh dấu cột mốc, và cái ghi tiến độ.
3. **Thành tựu mở cho cộng đồng, không khoá ở một danh sách.** Battle for Wesnoth, game mã nguồn mở, cho add-on tự định nghĩa thành tựu riêng. Diễn đàn của họ phân biệt rõ thành tựu (làm một lần) với phần thưởng trong chiến dịch (làm lại được mỗi lần chơi).
4. **Hệ thống thành tựu không khoá vào một nền tảng trả phí.** Gamerzilla, dự án mã nguồn mở, làm hệ thành tựu tách khỏi nền tảng để game mã nguồn mở không phải đi qua cửa hàng trả phí.
5. **Cảnh báo từ ngành.** Fast Company ghi nhận thành tựu được dùng để tăng thời gian chơi và doanh thu, và đi kèm nguy cơ nghiện. Đây là lý do Game9K giữ P6 (không đếm ngược, không ép chuỗi ngày, không thông báo gây áp lực).
6. **Thành tựu nhạt là thành tựu tồi.** Một bài trên Game Developer chỉ ra rằng thành tựu dễ nghĩ ra thường phi lý, như đếm việc lặt vặt, nên không ai để tâm. Mỗi mốc phải nối với một việc người chơi thấy rõ trong game.
7. **Điều kiện tiên quyết tạo cảm giác đi lên.** Hiro (Heroic Labs) cho phép thành tựu chỉ mở sau khi hoàn thành thành tựu khác. Cửa sổ thời gian định kỳ thì Game9K không dùng vì P6 cấm đếm ngược.

| Bài học | Cách làm ở Game9K |
| --- | --- |
| Tiến độ tăng dần, không chỉ một lần | Mỗi món có các mốc nối nhau (ví dụ chơi 5, 20, 50 game) |
| Mốc gắn với việc chơi thật | Dùng số liệu đã có: số game, chặng Hành trình, cấp, việc Chip nhờ, kỷ lục (tài liệu 161 K3) |
| Không nhạt | Mỗi mốc nối với một việc người chơi thấy rõ trong game |
| Thấy đường đi | Món chưa mở hiện ra, ghi mốc và điểm cần, không đếm ngược (giống mục 🔒 ở N7) |
| Không gây nghiện | Không bảng xếp hạng, không phạt khi nghỉ, không chuỗi ngày ép buộc (P6) |
| Không khoá game | Mở món không bao giờ chắn việc chơi (P2, N3) |

## 3. Cơ chế đã chọn

**Mốc → điểm → món.**

- **Mốc:** mỗi mốc ghi sẵn một số điểm công sức. Ví dụ: đã chơi đủ 20 game cho X điểm. Bảng mốc và số điểm là việc chủ dự án chốt khi triển khai (mục 7).
- **Điểm:** một số tích luỹ của từng người, cộng dồn, không hết hạn (file 03: thứ đã có không mất). Điểm chỉ do máy chủ cấp, không tin số do máy khai (tài liệu 161 K3).
- **Món:** mỗi món công sức có một **giá điểm ghi sẵn**, bằng đúng tổng điểm của các mốc mở nó. Đổi điểm lấy món là thao tác một lần, không ngẫu nhiên, không hoàn lại.
- **Trạng thái:** trang `/plus` (PR #4) hiện **Đã có** hoặc **Chưa có**. Nguồn của trạng thái "Đã có" chính là điểm đã đổi. Vấn đề nguồn dữ liệu sở hữu được giải quyết bằng cơ chế này.
- **Không đổi được:** điểm không đổi ra tiền, không chuyển người khác, không mua món bán trong Plus, không đổi quà thương hiệu (A3, N4, K9).
- **Không ảnh hưởng game:** điểm và món chỉ là hình vẽ. Điểm không cộng vào XP, không đổi lợi thế, không vào bảng xếp hạng (A5).
- **Không ngẫu nhiên:** cùng điểm luôn đổi đúng một món (A2).
- **Không đếm ngược, không thông báo đẩy về điểm, không email** (P6).
- **Trần mỗi ngày:** điểm mỗi ngày do máy chủ giới hạn, giống trần XP hiện có. Con số cụ thể là việc chủ dự án chốt (mục 7).

Ví dụ minh hoạ (số liệu giả định, chủ dự án chốt khi triển khai): ong mật chăm hoa (món công sức, tài liệu 161 mục 4) có giá 40 điểm, đạt bằng mốc "đã chơi 20 game" (20 điểm) và mốc "đi hết chặng 2 của Hành trình" (20 điểm).

Danh sách món nhận bằng công sức và món bán lấy từ tài liệu 161, không đổi ở đây.

## 4. Điều kiện kèm theo vì chọn điểm

Vì có đơn vị điểm, các điều kiện sau là bắt buộc để không vượt luật:

- Điểm không đổi được tiền, không đổi được quà đối tác, không chuyển giữa người chơi.
- Trần điểm mỗi ngày do máy chủ cấp.
- Không có thông báo đẩy, email, đếm ngược hay "sắp hết" liên quan đến điểm.
- Điểm không bị trừ khi nghỉ chơi, không hết hạn.
- Đơn vị điểm không gọi là "Sao" hay "Xu" (K3 và K7 của tài liệu 161). Tên hiển thị là "điểm công sức" (tên để chủ dự án chốt).

## 5. Kiểm tra với luật đã duyệt

| Luật | Cách đáp ứng |
| --- | --- |
| A2 (không may rủi) | Mốc và giá điểm cố định; cùng điểm đổi đúng một món |
| A3 (crypto, đổi chác) | Không chuyển, không đổi tiền, không bán lại |
| A5 (mua để thắng) | Điểm và món không ảnh hưởng game |
| N3 (chơi cùng miễn phí) | Không liên quan tới chơi cùng |
| N4, K9 (đơn vị thanh toán) | Điểm không đến từ tiền, không đổi ra tiền |
| P2 (game đi trước) | Điểm không hiện khi đang chơi, không hiện trên trang chủ |
| P6 (không thao túng) | Không đếm ngược, không chuỗi ngày ép buộc, không thông báo |
| K3 (không thêm Sao) | **Được chủ dự án quyết 1/1/2027 cho phép điểm tương đương**; tên và trần điểm vẫn theo mục 4 |
| K5 (không thẻ có hạn) | Điểm không hết hạn |
| A7 (trẻ em) | Mốc và điểm giống người lớn; không đo hành vi ngoài; không gắn tuổi |

Trẻ em: mốc và món giống hệt người lớn. Không ghi dữ liệu nào về người dưới 18 ngoài số liệu chơi cần để cộng điểm, theo K10 và tài liệu 47. Luật sư cần xem thêm nếu món trang trí được cho trẻ em thấy như quảng cáo (tài liệu 161 mục 8, câu 3).

## 6. Không làm trong đề xuất này

- Không đổi quà của thương hiệu, không điểm đối tác, không thẻ thành viên có tiền (cần luật sư, chưa có đề xuất).
- Không nạp điểm bằng tiền (N4, K9).
- Không thông báo đẩy, không email, không đếm ngược về điểm hay mốc.
- Không ảnh và video trong `docs/` (quyết định 30/12/2026).

## 7. Cần chủ dự án chốt khi triển khai

1. Bảng mốc: mỗi mốc cho bao nhiêu điểm, và mỗi món giá bao nhiêu điểm.
2. Trần điểm mỗi ngày.
3. Tên hiển thị của đơn vị điểm (đề xuất: "điểm công sức").
4. Trang nào hiện điểm: chỉ `/plus`, hay thêm vào hồ sơ.
5. Có cho trẻ em xem điểm và tiến độ không. Đề xuất: có, vì không có giá tiền và không ai bán.
6. Hỏi luật sư trước khi triển khai, theo mục 8 của tài liệu 161.

## 8. Quyết định đã ghi

- **1/1/2027, chủ dự án:** chọn phương án mốc, quy mỗi mốc ra điểm tương đương ngay. Điều này làm K3 của tài liệu 161 được nới: chấp nhận đơn vị điểm công sức, với các điều kiện ở mục 4. Không nới các luật khác.

## 9. Nguồn tham khảo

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
