# 79 · Số lượt chơi, thẻ Chip ở trang danh sách, "Top 10 nhà mình"

Chủ dự án duyệt 22/12/2026, cùng đợt với tài liệu 78. **Không có migration:** cả ba phần đọc bảng đã có.

## 1. Số lượt chơi trên thẻ

- Chỉ hiện khi game có từ **1.000 lượt** trở lên, dạng "77,2K lượt", cùng dòng với tên studio. Dưới mức đó không hiện gì.
- "Lượt" là lượt chơi xong trên Game9K: tổng `PlayerGameStat.rounds`. Không lấy số của nhà phát hành.
- Làm tròn xuống, không bao giờ tròn lên: 77.299 vẫn là "77,2K".
- Game nhập về mà không báo kết thúc lượt thì đếm được ít, nên lâu mới có số.
- Máy chủ đọc tối đa mỗi giờ một lần cho cả trang (`src/lib/shelves/play-counts.ts`). Số đi kèm `/api/quality` mà thẻ game đã gọi sẵn, nên không thêm yêu cầu nào.

## 2. Thẻ Chip ở đầu trang danh sách

Nằm ở `/games` (theo thể loại và theo kệ), không ở trang chủ, vì trang chủ đã có thẻ hành trình và "Chip nhờ".

- Laptop: lấp nửa phải đang trống của phần tiêu đề. Điện thoại: một khối cao 140px ngay trên lưới game.
- Có ba thứ: cấp bậc (tới `/gamification`), chặng Hành trình (tới `/journey`), một việc "Chip nhờ" hôm nay với nút "Chơi ngay". Số liệu là của các trang đó, thẻ không có số riêng.
- Không có thử thách hôm nay hoặc không đọc được: còn nút "Chơi ngẫu nhiên".
- Khung có sẵn trong HTML với chiều cao cố định, nên lưới game không nhảy khi thẻ tải xong.
- Không số dư, không tiền ảo, không nút nạp, không đồng hồ. Không có ở trang chơi game.

## 3. "Top 10 nhà mình"

Kệ trên trang chủ, dưới "Chơi tiếp" và "Có bản mới cho bạn": game mà nhóm chơi nhiều nhất trong 7 ngày (tính cả hôm nay, giờ Việt Nam), xếp theo thời gian chơi. Nhóm bạn thì tên kệ là "Top 10 nhóm mình".

| Tình huống | Kết quả |
| --- | --- |
| Khách, người không ở nhóm nào | Không có kệ; máy khách không gọi API |
| Ở nhiều nhóm | Nhóm gia đình trước, rồi nhóm vào sớm nhất; lấy nhóm đầu tiên đủ game |
| Nhóm có dưới 3 game xem được | Ẩn kệ |
| Vừa rời nhóm | Mất kệ ngay, vì quyền thành viên được kiểm lại mỗi lần mở |

**Riêng tư.** Kệ chỉ có tên nhóm và game: không tên người, không giờ chơi, không số lượt. Thêm ba điều kiện để không lộ việc của một người:

1. Người đang **tạm dừng chia sẻ** không được tính.
2. Trong nhóm gia đình, người **dưới 18 tuổi chưa bật cho bố mẹ xem giờ chơi** không được tính. Đây là quy tắc sẵn có của nhóm gia đình.
3. Phải có **ít nhất 2 người** được tính, nếu không thì kệ chính là danh sách của một người.

Nhóm đúng 2 người vẫn đoán được phần của nhau: game nào mình không chơi là của người kia.

**Không lên kệ:** game cờ bạc (kể cả tên có "Chinko", "Coin Toss", "Roulette"…), game xúc xắc, game đã gỡ hoặc đang ẩn, game quá tuổi người xem. Với người dưới 18 còn bỏ game GamePix (luật EMB-1).

Mã: `src/lib/friends/top-games.ts`, `GET /api/friends/top-games`, `src/components/home/group-top.tsx`. Kết quả giữ 60 giây trong bộ nhớ máy chủ cho mỗi nhóm. Truy vấn đi theo khoá chính `(playerId, day, gameSlug)`.

## 4. Kiểm tra

- `tests/player/family-top10.test.ts`: quy tắc xếp hạng, riêng tư, lọc game; hai truy vấn chạy trên PGlite với đủ migration.
- `tests/mobile/catalog-top10.test.mjs`: thẻ Chip, kệ nhóm, khách không gọi API, không có ở trang chơi. Đặt `CATALOG_SHOTS=<thư-mục>` để chụp lại ảnh (dữ liệu người chơi trong ảnh là dữ liệu mẫu).
- Ảnh: `docs/screenshots/catalog-top10/`.
