# Steel Storm và lọc game Game9K tự làm (17/12/2026)

Câu hỏi của chủ dự án: xem mã nguồn [syntblockchain/tank-game-steel-storm](https://github.com/syntblockchain/tank-game-steel-storm) để đưa vào Game9K, gỡ các game Game9K tự làm chưa đạt chuẩn Netflix, và ước tính chi phí làm game tank này.

Thước đo: skill `game9k-own-game-quality` (5 cổng).

## 1. Steel Storm là gì

- Game bắn xe tăng nhìn từ trên xuống, chơi theo đợt (wave), mỗi đợt thứ 5 có trùm "Behemoth", sau mỗi đợt chọn 1 trong 3 nâng cấp.
- Mã: 17 file JavaScript, 10.775 dòng, không thư viện ngoài. Hình vẽ bằng mã, âm thanh và nhạc tổng hợp bằng Web Audio.
- Có vật lý thật (bánh xích, va chạm, đẩy thùng, cây đổ), bản đồ sinh ngẫu nhiên 6400×6400 có sông, cầu, rừng, căn cứ địch.
- Bản build một file: 396 KB, nén gzip còn 118 KB (dưới ngưỡng 1 MB của skill `game9k-fast-load`).
- Chạy thử bằng Playwright: 60 khung hình/giây trên máy tính, không lỗi JavaScript. Có hai cần điều khiển ảo trên điện thoại, cả dọc lẫn ngang.
- Có tiếng Anh và tiếng Việt.

### Lịch sử mã

| Ngày | Người | Việc |
| --- | --- | --- |
| 11/10/2026, 11:47-20:29 (giờ Anh) | griff (tác giả gốc) | 1 commit đầu 9.040 dòng, rồi build một file, ảnh chụp, GitHub Pages |
| 13-14/11/2026, khoảng 16 giờ | syntblockchain, 6 PR từ nhánh `arena/...` | Cần điều khiển ảo, tiếng Việt, điều khiển bằng tay qua camera (Free Hand, 2 tay, 360°); +3.301 dòng |

Commit đầu 9.040 dòng trong một lần và bản build riêng "để đăng làm Artifact trên claude.ai" cho thấy game nhiều khả năng được làm cùng AI. Các nhánh `arena/<mã>` của bản fork cũng giống phiên làm việc của AI.

## 2. Chấm theo 5 cổng

| Cổng | Kết quả | Ghi chú |
| --- | --- | --- |
| 1. Đèn xanh | **Đạt, G ≈ 83** | Nhu cầu 75 (Action chiếm 17,1% lượt chơi trên YouTube Playables; xe tăng là thể loại quen trên Poki/CrazyGames). Khoảng trống kho 85 (Game9K chưa có game hành động bắn súng tự làm). Có điểm, kỷ lục, Thách bạn 90. Làm đẹp trong một đợt 90 (đã có sẵn). |
| 2. Giao diện | **Đạt, cần sửa nhỏ** | Đẹp hơn hẳn mọi game Game9K tự làm hiện nay và ngang các game xe tăng top. Cần sửa: chữ hướng dẫn ở màn đầu nhỏ (khoảng 11px); nhãn HUD viết tắt tiếng Anh (MSL, BST, COAX); ẩn nút HAND và 2H. |
| 3. Luật cứng | **Chưa đạt** | (a) **Không có file LICENSE.** Repo không có giấy phép thì mặc định là "giữ mọi quyền" của tác giả griff; bản fork không cho thêm quyền. (b) Chế độ Free Hand bật camera và tải MediaPipe từ `cdn.jsdelivr.net`: phạm luật "không gọi mạng ra ngoài", và xin camera là không hợp với trẻ em. (c) Bạo lực: chiến tranh xe tăng, nổ, trực thăng, drone; **không có người, không máu**, cùng mức với game xe tăng trên Poki. Đề xuất gắn nhãn 10+. |
| 4. Kỹ thuật | Chưa làm | Cần gắn `g9k.js` (`round_start` khi vào đợt 1, `round_end` với điểm khi xe nổ), tạm dừng khi chuyển tab, test trong `tests/player/`, dòng `GameCuration` trong một migration. |
| 5. Sau ra mắt | Chưa có | Thả 7-21 ngày rồi chấm điểm E. |

**Kết luận:** về chất lượng, Steel Storm là game tự làm tốt nhất Game9K có thể có. Vướng duy nhất là giấy phép.

### Cần chủ dự án làm

- Nếu chủ dự án là griff (hoặc griff đồng ý): thêm file `LICENSE` giấy phép MIT vào repo gốc, hoặc gửi văn bản cho phép Game9K dùng.
- Nếu không liên lạc được griff: **không đưa vào**. Phần do syntblockchain viết thêm (cần điều khiển ảo, tiếng Việt) cũng không tách được khỏi mã gốc.

### Việc chuyển vào (sau khi có giấy phép), khoảng 1-2 ngày

1. Copy bản build vào `public/g/steel-storm.html`, giữ dòng bản quyền.
2. Gỡ hẳn `freehand.js` (camera, CDN) cùng nút HAND/2H.
3. Mặc định tiếng Việt, đổi nhãn HUD sang tiếng Việt, tăng cỡ chữ màn đầu.
4. Gắn SDK điểm, tạm dừng khi ẩn tab, ảnh bìa `public/g/covers/`.
5. Test và migration `GameCuration`.

## 3. Chi phí làm Steel Storm (ước tính)

Không có số liệu chi phí công khai. Dưới đây là ước tính dựa trên quy mô mã và lịch sử commit.

| Cách làm | Thời gian | Chi phí |
| --- | --- | --- |
| **Thực tế (có AI, theo lịch sử commit)** | Bản gốc khoảng 1 ngày; bản fork khoảng 16 giờ | Gói AI hoặc API khoảng 20-500 USD, cộng 2-3 ngày công người điều khiển và chơi thử. Tổng khoảng **2-15 triệu đồng**. |
| Lập trình viên tự viết, Việt Nam | 4-8 tháng, 1 người giỏi (10.775 dòng gồm vật lý, AI địch, sinh bản đồ, vẽ hình và nhạc bằng mã) | 25-45 triệu đồng/tháng, tổng khoảng **100-360 triệu đồng** |
| Studio nhỏ ở Anh/Mỹ | Như trên | 8.000-12.000 USD/tháng, tổng khoảng **30.000-90.000 USD** |

Ý nghĩa cho Game9K: game chất lượng cao giờ có thể làm với chi phí thấp. Nhưng giấy phép và cổng chất lượng vẫn là bước không bỏ được.

## 4. Lọc 15 game Game9K tự làm

Số liệu thật (bảng `PlayEvent`, 16-17/12/2026): chỉ 5 game có lượt chơi, nhiều nhất 8 lượt bắt đầu và 14 người, toàn là người thử. **Chưa đủ để chấm cổng 5.** Bảng dưới chấm theo cổng 2 (giao diện), từ ảnh chụp màn hình điện thoại 390×844.

Phần lớn game dùng chung một khung màu tím: thẻ tiêu đề, nút Start vàng, ô vuông phẳng, không có hình minh hoạ. Khung này chạy được nhưng chưa đẹp bằng game top cùng thể loại.

| Game | Nhận xét | Đề xuất |
| --- | --- | --- |
| Xe ủi tuyết | 3D, có nhân vật, theo mùa, chơi cùng bạn | **Giữ** |
| Ô ăn quan | Bàn gỗ có hình, trò dân gian Việt mà Poki không có | **Giữ** |
| Xây tháp | Có hình nhà, thành phố, có độ nảy | **Giữ** |
| Cờ caro | Trò quen của người Việt; giao diện phẳng | Giữ, làm lại giao diện |
| Sudoku 4 mức | Đủ tính năng (ghi chú, gợi ý); phẳng | Giữ, làm lại giao diện |
| Tính nhẩm 60 giây | Có giá trị học cho trẻ; phẳng | Giữ, làm lại giao diện |
| Ghép số 2048 | Nhiều lượt chơi nhất kho, ngang Xe ủi tuyết (8 lượt); ô phẳng | Giữ, làm lại giao diện |
| Dò mìn | Ô phẳng; tên và hình dễ gần "Minesweeper" | Giữ, làm lại giao diện |
| Bắn sao trong vòng tròn | Hình khối neon trừu tượng, khó hiểu phút đầu | Làm lại hoặc thay bằng Steel Storm |
| **Chạm nhanh** | Một hình tròn xanh trên nền trống | **Gỡ** |
| Đập bong bóng | Hình tròn xanh trên nền trống | Chưa từng lên kệ: chỉ là ví dụ SDK ở `/playground`, giữ nguyên |
| **Rắn săn mồi** | Lưới phẳng; kho nhà phát hành có nhiều bản rắn đẹp hơn | **Gỡ** |
| **Xếp 5 bi cùng màu** | Lưới phẳng; luật chơi giống Lines 98 (rủi ro "nhái") | **Gỡ** |
| **Lật thẻ trí nhớ** | Thẻ trơn không hình | **Gỡ** |
| **Nối số 1→25** | Bảng số phẳng | **Gỡ** |

"Gỡ" ở đây là **ẩn khỏi kệ và tìm kiếm**, không xoá file: đường dẫn cũ, kỷ lục và Thách bạn đã gửi vẫn mở được. Cách này đổi lại được nếu số liệu sau 21 ngày cho thấy game được chơi nhiều.

## 5. Việc tiếp theo đề xuất

1. Chủ dự án lo giấy phép Steel Storm (mục 2).
2. ~~Ẩn game dưới chuẩn ở mục 4~~: chủ dự án đồng ý ngày 17/12/2026; đã ẩn 5 game bằng `RETIRED_OWN_GAMES` trong `src/data/own-games.ts`.
3. Làm lại giao diện 6 game "giữ, làm lại" theo cổng 2, mỗi đợt 2-3 game.
4. Sau 21 ngày có người chơi thật, chấm cổng 5 cho toàn bộ.
