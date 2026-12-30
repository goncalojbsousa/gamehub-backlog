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

## Đợt S14: đua xe và hành động không máu me (17/12/2026)

Tester 15 tuổi tìm "bắn súng" ra 0 game, mục Đua xe chỉ 20 game. Thêm 40 game GamePix (danh sách `ACTION_RACING` trong `tools/catalog/editorial.mjs`):

| Thể loại | Số game | Ví dụ |
|---|---|---|
| Đua xe | 22 (đua xe 20 → 42) | Mini Car Racing, Kart Racer Vs, Hill Racing, Moto Fury, GT Formula Championship |
| Bắn súng (không máu me, 12+) | 17 (0 → 17) | Star Wing, Super Pork, Stellar Guardian, Space Defender, Tiny Crash Fighters Pro, Tiny Archer |
| Arcade | 1 | Rocket Action |

- **Bắn súng ở đây là game bắn không máu me:** bắn phi thuyền, máy bay, người ngoài hành tinh, robot, cỗ máy đồ chơi, bia; có một trận ná cao su hoạt hình. Không game nào chĩa súng vào người, không máu, không chiến tranh thật, không đuổi bắt cảnh sát. Cả mục Bắn súng là 12+ (`src/data/age-ratings.ts`).
- Cách chọn: điểm chất lượng q của feed GamePix (chủ yếu q ≥ 0,6), rồi đọc tên, mô tả và xem bìa từng game. Đợt này **chưa có số phiếu thích** và **chưa kiểm cờ "chạy trên điện thoại"** của GamePix, vì phiên làm việc không vào được `api.gamepix.com`; cần chạy lại `curate.mjs` khi có mạng để xác nhận.
- Từ khoá tìm kiếm (`src/lib/arcadeWords.ts`): "bắn súng", "bắn nhau", "game bắn", "bắn vũ trụ", "phi thuyền", "xe tăng", "đối kháng", "hành động", "đua xe".
- Migration `20270103090000_s14_action_racing` cho mỗi game một dòng GameCuration (kệ SHELF, kỹ năng Phản xạ, bắn súng 12+).
- Game đọc rồi bỏ: game đuổi bắt cảnh sát (Val d'Agri Race, Furious Speed, Speed Racer, Car Chase Parking, Pato vs Cops), chiến tranh thật (Air Wars, 1945 Air Force, Battalion Commander, Delta Force), đánh nhau đường phố hay MMA, nhái thương hiệu (Drive Mad 2, Tokyo Drift, Brotato, Spiderlox, Hugi Wugi, 456 Squid, Mcraft/ParkourCraft), và game không có mô tả.

## Chạy lại

```bash
node --import tsx tools/catalog/curate.mjs <thư-mục-tạm> --write
```

Lệnh tải số liệu (khoảng 10 phút lần đầu), rồi ghi `src/data/selection.json` (thứ tự hay nhất trước), `src/data/player-votes.json` và thêm game mới vào `src/data/playcombo-games.json`. Muốn bỏ một game: thêm tên vào `LEAVE_OUT` rồi chạy lại. Gỡ gấp: đặt “Đã gỡ” trong tab “Duyệt game” của `/admin`. Muốn đưa một game ngoài danh sách lên kệ: đặt “Nổi bật”.

## Trang chủ

- **Game chọn hôm nay, các ô nhỏ:** từ 30/12/2026 chỉ lấy game nhà làm và game của studio đã ký, cho mọi lứa tuổi, xoay theo ngày ([tài liệu 158](158-trang-chu-khong-gamepix.md)). Trước đó xoay vòng 60 game đầu bảng.
- **"10 game cho hôm nay":** từ 30/12/2026 thay cho "Top 10 trong kho tuyển chọn" ở cùng chỗ, cùng nguồn với hai mục trên, không đánh số vì không phải bảng xếp hạng. Trước đó là 10 game điểm cao nhất ở mục 2.
- **Hai người chơi chung một máy:** 12 game mà nhà phát hành mô tả là chơi được hai người trên một thiết bị (điều 6: cha mẹ chơi cùng con). Danh sách ở `TOGETHER_IDS` trong `src/lib/shelves/lobby.ts`.
- **Vì bạn đã chơi…:** cùng thể loại với game gần nhất, bỏ game đã chơi trên máy này.
- **Hàng theo thể loại:** thể thao, đua xe, phiêu lưu, thời trang.

Tham khảo cách sắp hàng của [Jellyfin](https://github.com/jellyfin/jellyfin) (xem tiếp, tiếp theo, mới thêm) và [Gorse](https://github.com/gorse-io/gorse) (phổ biến, mới, tương tự món vừa xem).
