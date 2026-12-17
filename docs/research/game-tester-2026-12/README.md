# Tổng hợp 4 game tester · 17/12/2026

Bốn tester nhập vai, chạy trên https://game9khub.vercel.app (bản production lúc đó, **chưa có** các thay đổi trên nhánh `claude/inspiring-clarke-b2ar3q`). Môi trường test chặn GamePix, HTMLGames, IGDB, nên game của nhà phát hành và ảnh bìa từ các host đó không kiểm được.

| Tester | Vai | Điểm hào hứng | Báo cáo |
|---|---|---|---|
| Tú | Studio indie, muốn đưa game lên | 5/10 | [tu-studio-indie.md](tu-studio-indie.md) |
| Hùng | Phụ huynh, có nhóm bạn | 6/10 | [hung-phu-huynh-nhom-ban.md](hung-phu-huynh-nhom-ban.md) |
| Minh | 15 tuổi, Android tầm trung | 6/10 | [minh-hoc-sinh-dien-thoai.md](minh-hoc-sinh-dien-thoai.md) |
| Lan | Dân văn phòng, laptop + iPhone | 6/10 | [lan-van-phong-laptop.md](lan-van-phong-laptop.md) |

**Kết luận thẳng:** người chơi chưa thật sự hào hứng. Họ thích **game Game9K tự làm** (vào là chơi, có điểm, kỷ lục, Thách bạn; Xe ủi tuyết được 7–8/10). Nhưng phần còn lại của cổng chưa giữ được họ:

- những game đó bị chìm dưới game ngoài không có điểm;
- dữ liệu IGDB (game PC/console) làm rối và từng lọt nội dung người lớn;
- khách chưa đăng nhập gặp nhiều trang trống.

## Cả 4 cùng thấy

1. **Game tự làm là điểm mạnh nhất, nhưng bị giấu.** Hàng "Giải trí 5 phút" nằm ở hàng thứ 5. Màn đầu toàn game ngoài, không có điểm.
2. **IGDB là gánh nặng.** Từng có game khiêu dâm/kinh dị và bộ lọc "Khiêu dâm". Tìm "minecraft" ra 20 trang game không chơi được. Khối "Game đáng chờ" không chơi được.
3. **Khách là ngõ cụt.** Nhóm bạn, gia đình, bảng sự kiện, /me/... chỉ có nút Đăng nhập, không có bản xem trước.
4. **XP chưa có ý nghĩa.** +2/+7 mỗi lượt mà không biết để làm gì. Cấp độ không mở khoá gì người chơi nhìn thấy được.
5. **Xe ủi tuyết:** chữ chồng lên đồng hồ trên HUD, thanh nâng cấp bị cắt trên điện thoại, đối thủ là bot.

## Đã sửa ngay (nhánh, chưa lên production)

| Việc | Commit |
|---|---|
| Chặn game Erotic/Horror ở mọi truy vấn IGDB và game tương tự. Trang bị chặn trả "không tìm thấy". "Game đáng chờ" xếp theo độ mong đợi. | 1aaa855 |
| Thay ảnh nền The Witcher 3 bằng ảnh trời sao tự vẽ (677 KB → 14 KB) | 1aaa855 |
| Bỏ "Khiêu dâm" và "Kinh dị" khỏi bộ lọc /search | lượt này |
| /roadmap: bỏ câu "studio nhận 65% doanh thu" (Game9K chưa chia doanh thu), bỏ ngày "2025-01-XX" | lượt này |
| /family: "nhóm bạn" → "nhóm gia đình". /daily: ghi rõ "mỗi game 1 lần" cho 3 dòng XP trước đây trông như không giới hạn. /about: sửa câu Launchpad. | lượt này |
| Game Game9K tự làm ghi nguồn "Game9K" thay vì "máy chủ của nhà phát hành" | lượt này |
| `/game/<slug>` có nút **Chơi ngay** khi game có trong kho (ví dụ cut-the-rope-2) | lượt này |
| Xe ủi tuyết là game nổi bật mùa Noel và đứng đầu danh sách Giáng Sinh (Minh thấy thiếu vì production chưa merge) | 9ff745b |
| HUD Xe ủi tuyết chồng chữ, thanh nâng cấp bị cắt, ghi rõ đối thủ là "máy" | đã giao phiên S11 |
| Playground/SDK: kiểm tra nhúng báo sai, danh sách 9 mục, chế độ tự động, mẫu Unity/Godot | đã giao phiên S10 |

## Còn lại, theo thứ tự ưu tiên

1. **Đưa game có điểm lên màn đầu.** Hàng đầu trang chủ là "Game9K · có điểm, kỷ lục, Thách bạn". Lưới thay carousel trên laptop. (Lan, Minh)
2. **Thu gọn IGDB:** bỏ khối "Game đáng chờ" khỏi trang chủ. Kết quả IGDB ở /search xếp sau game chơi được và gộp lại thành một dòng "Game PC/console". Cắt danh sách hơn 100 nền tảng còn khoảng 8. (Hùng, Minh, Lan) Cần chủ dự án quyết định.
3. **Cho khách xem trước:** bảng nhóm và bảng sự kiện dùng dữ liệu mẫu hoặc ẩn danh; mỗi trang /me/... có một hành động làm được ngay. (cả 4)
4. **Thẻ kết quả có ngữ cảnh:** "top X% hôm nay", nhắc khi thua kỷ lục, điểm 0 không được khen "kỷ lục đầu tiên", "Chơi lại" chỉ một lần bấm. (Lan, Minh)
5. **Game hành động cho tuổi teen:** tìm "bắn súng" ra 0 game, Đua xe chỉ có 20 game. Cần thêm game đua xe và hành động không bạo lực máu me qua cổng chọn game. (Minh)
6. **Chíp hiểu câu dài:** "thích đua xe với bắn nhau" bị hiểu thành "Hai người một máy". (Minh)
7. **Lỗi nhỏ:**
   - ô tìm kiếm bị cắt thành "Tìm gar";
   - "Còn 1 ngày" đi cùng "Bắt đầu sau 10 giờ";
   - /me/recap báo 0 kỷ lục;
   - vuốt 2048 làm cuộn trang;
   - "Xong lượt?" hiện khi game chưa tải;
   - "Chơi tiếp" gợi ý lệch thể loại.
8. **"campus 3D 4.0.0" trong mục Đua xe** trông như bản thử. Đây là game của chủ dự án, được giữ cố định trong kho (`CAMPUS_3D` ở `src/data/playcombo-games.ts`), nên chủ dự án quyết định đổi tên, đổi mục hay ẩn.

## Có nên lấy game theo mùa làm trụ cột?

**Nên, cả 4 tester đều đồng ý.** Đây là thứ Poki và CrazyGames chưa làm sâu. Họ có trang chủ đề mùa, nhưng không có XP mùa chung cho mọi game, không có nhóm gia đình/bạn bè, không có lễ Việt (Tết, Trung thu). Có 4 điều kiện, rút từ báo cáo:

1. **Mỗi mùa có một game chủ đạo của Game9K có điểm** (Noel: Xe ủi tuyết). Game trong danh sách mùa phải có điểm qua SDK `/g/g9k.js`, nếu không thì không có gì để khoe hay so.
2. **Bảng mùa xem được khi chưa đăng nhập.** Phần thưởng XP mùa phải nhìn thấy được và miễn phí (skin, khung avatar, đồ cho hành tinh), không chỉ là huy hiệu sau 10–14 ngày.
3. **Lịch mùa cho studio trước 60–90 ngày**, kèm chỗ đứng chắc chắn trong trang sự kiện cho game đạt chuẩn SDK. Đây là cách để Game9K "dẫn phong trào": studio làm game theo lịch của Game9K.
4. **Chơi nhiều người kiểu so điểm trước, chơi cùng lúc sau.** Link thách bạn chơi cùng bản đồ, bảng nhóm công ty/gia đình rẻ và hợp gói Supabase Free. Co-op thời gian thực (Xe ủi tuyết) là món đặc biệt, không phải mặc định.

**Về "FOMO theo trend":** theo trend thì có (3D nhẹ, so điểm nhóm, AI chỉ ở chỗ giúp tìm đúng game). Nhưng **không dùng FOMO kiểu ép người chơi**: không "mất mãi mãi nếu bỏ lỡ", không đếm ngược gây áp lực với trẻ em. Thay vào đó là **háo hức có hẹn trước**: lịch mùa công bố sớm, ngày lỡ được bù, quà mùa trước vẫn giữ. Lý do là skill `game9k-player-delight` cấm dark pattern, và người chơi dưới 18 tuổi có giới hạn giờ theo luật Việt Nam. Đây cũng là lời hứa "chỉ đưa ra những gì thật tốt đẹp" trong tuyên ngôn.

**Nói thẳng về "chuẩn mới cho ngành":** chưa thể khẳng định. Hiện chưa có số liệu người chơi thật về mùa. Cần đo mùa Noel 2026 trước: tỉ lệ quay lại D1/D7 của người mở lịch quà, số lượt Thách bạn, số studio đăng ký lịch Tết 2027. Có số rồi mới mời ngành theo.
