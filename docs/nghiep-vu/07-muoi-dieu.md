# 10 điều làm nên Game9K

Ngày: 16/12/2026. Chủ dự án yêu cầu: mọi tính năng phải bám 10 điều Game9K làm tốt hơn cổng game hàng đầu như Poki, và nói rõ để **game thủ**, **phụ huynh** và **nhà đầu tư** tin được.

**Quy tắc:** trang công khai chỉ nói điều sản phẩm làm được hôm nay. Tính năng mới phải ghi nó phục vụ điều số mấy. Tính năng bị gỡ thì sửa câu tương ứng. Trang công khai không nêu tên cổng game khác.

| # | Điều | Bằng chứng trong sản phẩm |
|---|---|---|
| 1 | Chỉ giải trí lành mạnh | `REMOVED_CATEGORIES`, `REMOVED_GAME_IDS`; studio không chọn được thể loại này; test chặn tên cờ bạc |
| 2 | Game được chọn lọc | Hơn 1.970 game chọn từ hơn 20.000, khoảng 300 game bày lên kệ ([luật chọn](09-tuyen-chon-game.md)); tỷ lệ người chơi thích trên thẻ; điểm Q và lý do; `/admin` duyệt game studio |
| 3 | Thấy mình tiến bộ | Cấp độ, huy hiệu, 6 kỹ năng, chuỗi ngày có ngày nghỉ, tổng kết |
| 4 | Chơi cùng nhóm bạn | `/friends`, link thách đấu; không có chat |
| 5 | Cha mẹ yên tâm | 60 phút mỗi game, 180 phút mỗi ngày; hồ sơ riêng tư; nhãn tuổi 12+, 16+ và 18+ chặn theo năm sinh |
| 6 | Cả nhà cùng chơi | Nhóm gia đình, bảng tuần; hàng “Hai người chơi chung một máy” ở trang chủ |
| 7 | Gửi game cho con | Gián tiếp: nút “Chia sẻ” ngay trên trang chơi. Trực tiếp: gửi trong nhóm gia đình, game hiện ở trang chủ của con |
| 8 | Mở là chơi | Không cài, không tài khoản; trên điện thoại khung game nằm ngay dưới tên game |
| 9 | Tự làm game, gửi game | `/playground`, `/studio` |
| 10 | Nói thật, làm rõ | Công thức Q công khai; không thưởng tiền; không số người dùng ảo |

## Ai đọc trang nào

- Game thủ: trang chủ, `/about`.
- Phụ huynh: `/parents` (link ở chân trang và cuối trang chủ). Trang nói cả phần chưa làm được: chơi không đăng nhập thì không bị chặn giờ, game của đối tác có thể có quảng cáo riêng.
- Nhà đầu tư, đối tác: `/about#investors`. Tách phần đang chạy và phần đang chuẩn bị, không đăng số ước đoán, không chào bán chứng khoán.

## Nhãn tuổi

`src/data/age-ratings.ts` đặt mức sàn theo tên, mô tả và thể loại: mọi game bắn súng từ 12+, 33 game bắn người thật, máu me hoặc hẹn hò 16+. Admin chỉ nâng được, không hạ được dưới mức sàn. Tuổi tính theo phía an toàn (coi như chưa tới sinh nhật). Trang chủ, gợi ý và kế hoạch chơi không đưa game 16+ ra; thử thách hằng ngày chỉ chọn game cho mọi lứa tuổi. Game 16+ vẫn tìm được trong danh mục, có nhãn trên thẻ. Đây là đánh giá ban đầu, chưa ai chơi thử từng game.

Đã gỡ thêm *Stand Modes and Cases 3D*: game mở hòm ăn may rồi mua bán vật phẩm, thực chất là mô phỏng cờ bạc.
