# Tuyển chọn game: ít mà xịn

Ngày: 16/12/2026. Chủ dự án yêu cầu: game trên Game9K phải là game xịn giống Netflix, không đại trà giống YouTube. Phục vụ điều 1, 2 và 10 trong [10 điều](07-muoi-dieu.md).

## Kết quả

| | Trước | Sau |
|---|---|---|
| Game được đưa ra | 1.782 | 305: 300 game đối tác, 4 game nhà, campus 3D |
| Nguồn | GamePix, GameMonetize, HTMLGames | GamePix (266), HTMLGames (34) |
| Thẻ game hiện | “Đang thử” | tỷ lệ người chơi thích và số lượt chấm thật |

Không xóa gì. Game cũ vẫn mở được từ link đã chia sẻ, lịch sử và danh sách yêu thích; chỉ không còn trong danh mục, tìm kiếm, gợi ý, thử thách ngày và sitemap (trang có thẻ `noindex`).

## Luật chọn

1. Lấy 5% đầu của GamePix theo thứ tự chất lượng họ công bố (10% với game trí tuệ), trong 20.514 game.
2. Chấm lại bằng số thật từng game: nửa điểm từ cận dưới của tỷ lệ thích (ít lượt chấm thì điểm thấp), nửa điểm từ hạng tương tác của GamePix. Cần ít nhất 60 lượt chấm, 40 lượt chơi; lượt chấm nhiều bất thường so với lượt chơi thì loại. Điểm từ 0,7 (game trí tuệ: 0,6).
3. Loại: không chơi được trên điện thoại, cờ bạc và đỏ đen (cả mạt chược, domino), game bài, súng, máu me, kinh dị, nhái thương hiệu, chat hoặc chơi với người lạ.
4. Xem từng tên, mô tả, bìa: `LEAVE_OUT` trong `tools/catalog/editorial.mjs` ghi game bị bỏ.
5. HTMLGames không công bố số liệu nên chỉ chọn 34 game trí tuệ kinh điển, sau khi mở từng game xem (`HAND_PICKED`). GameMonetize cũng không có số liệu nên không lấy game nào.

Ngày 16/12/2026 đã mở cả 268 game GamePix ở cỡ màn hình điện thoại: game nào cũng tới màn hình bắt đầu. Hai game có chơi mạng với người lạ bị bỏ sau đó.

**Giới hạn cần nhớ:** chưa ai chơi hết từng game. Trang `/parents` nói rõ điều này.

## Chạy lại

```bash
node --import tsx tools/catalog/curate.mjs <thư-mục-tạm> --write
```

Lệnh tải số liệu (khoảng 10 phút lần đầu), rồi ghi `src/data/selection.json` (thứ tự hay nhất trước), `src/data/player-votes.json` và thêm game mới vào `src/data/playcombo-games.json`. Muốn bỏ một game: thêm tên vào `LEAVE_OUT` rồi chạy lại. Gỡ gấp: đặt “Đã gỡ” trong tab “Duyệt game” của `/admin`. Muốn đưa một game ngoài danh sách lên kệ: đặt “Nổi bật”.

## Trang chủ

- **Game chọn hôm nay:** mỗi ngày một game cho mọi lứa tuổi, xoay vòng 60 game đầu bảng.
- **Top 10:** xếp theo điểm ở mục 2, mỗi thể loại tối đa 2 game. Game nhà và game HTMLGames không có số liệu nên không vào Top 10.
- **Hai người chơi chung một máy:** 12 game mà nhà phát hành mô tả là chơi được hai người trên một thiết bị (điều 6: cha mẹ chơi cùng con). Danh sách ở `TOGETHER_IDS` trong `src/lib/shelves/lobby.ts`.
- **Vì bạn đã chơi…:** cùng thể loại với game gần nhất, bỏ game đã chơi trên máy này.
- **Hàng theo thể loại:** thể thao, đua xe, phiêu lưu, thời trang.

Tham khảo cách sắp hàng của [Jellyfin](https://github.com/jellyfin/jellyfin) (xem tiếp, tiếp theo, mới thêm) và [Gorse](https://github.com/gorse-io/gorse) (phổ biến, mới, tương tự món vừa xem).
