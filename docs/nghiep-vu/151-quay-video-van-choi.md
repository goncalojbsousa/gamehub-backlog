# 151 · Quay video ván chơi

Chủ dự án chọn ngày 28/12/2026: Chip Khám Phá Cơ Thể, Chip thiết kế vườn, Chip Và Xe Tăng Tí Hon.

- Người chơi tự bật "🎬 Quay video" ở màn đầu (mặc định tắt). Đang quay có chấm đỏ ở góc.
- Giữ đoạn cuối ván, khoảng 6 đến 15 giây. Lúc bảng chọn, thẻ hay tab ẩn thì tạm dừng.
- Chỉ ghi hình trên canvas và tiếng của game, ngay trên máy. Không camera, không micro, không tải lên, không tự đăng, không thưởng khi chia sẻ.
- Trang chơi có thêm hai nút này ở dải thông tin dưới khung game (thêm 28/12/2026, nút trong game giữ nguyên). "Lưu video" mờ đi khi chưa có video. Mã: `src/components/play/clip-controls.tsx`.
- Tắt quay giữa ván (bấm "Đang bật quay") thì lưu được ngay đoạn vừa quay, dù ngắn (thêm 28/12/2026). Sửa 29/12/2026: bấm tắt ngay sau mốc 15 giây (khi băng vừa quay sang đoạn mới) trước đây chỉ còn giữ được vài trăm mili-giây cuối mà vứt đoạn 15 giây trước đó; giờ mọi cách dừng băng đều giữ đoạn đầy đủ hơn — đoạn mới chỉ thắng khi nó đã dài tối thiểu (6 giây).
- Video có dòng địa chỉ game. Màn kết quả có "Lưu video" và "Thách bạn" (gửi link game).
- "Lưu video" luôn tải thẳng file về máy (neo `a[download]`, cách RecordRTC `invokeSaveAsDialog` và FileSaver `saveAs` lưu file), không mở khung chia sẻ của máy. Sửa 29/12/2026: trước đây máy hỗ trợ chia sẻ file (iOS, macOS) bấm Lưu lại mở khung chia sẻ hệ điều hành, người chơi tưởng nhầm Lưu là Chia sẻ. Gửi file vừa tải cho bạn bè là việc của người chơi; nút "Thách bạn" chỉ gửi link game. Trang ngoài bấm hộ nút lưu trong game qua `G9KClip.save()`, một chỗ làm cả hai dải nút.
- Mã dùng chung: `public/g/clip.js`. Khung chạy game tự làm được thêm `allow-downloads` và `web-share`.
- Chỉ làm được với game tự làm; game nhúng từ nơi khác không ghi hình được.
- Áp cho mọi game nhà làm vẽ canvas, trọn bộ 62 game trên kệ từ 28/12/2026 (ba game đầu có nút trong game ở bảng chọn `veil` giữ nguyên; game còn lại bấm nút ở trang chơi, chấm đỏ vẫn hiện). Trang game khai mã trên kệ bằng `data-id` trên thẻ `<script src="../clip.js">` để "Thách bạn" đúng địa chỉ, ví dụ `snake.html` là `g9k-ran-san-moi`. clip.js tự tìm canvas theo ba lớp: canvas có `data-g9k-clip`, rồi `#deep`/`#flat`/`#view` (twin bị ẩn thì nhường), rồi canvas lớn nhất đang hiện — nên game chỉ cần vẽ như thường.
- Game có nhiều canvas xếp lớp phải đánh dấu `data-g9k-clip` vào mặt chơi để không quay nhầm nền: Cùng nhau dựng thành (view), Kiến trúc sư cây cầu (view), Phóng lên quỹ đạo (view), Me cung thủy triều (view), Nhạc viện (view), Chip tháp cao nhất (view), Làng xanh (view), Chip thả ghim trái đất (map), Đường dây thần kinh (scene), bàn cờ 2D/3D của hai game cờ vua, và 3D world của Xe úi tuyết (đánh dấu ngay trong code game khi tạo canvas). Kết quả từng game được ghim lại trong `tests/player/clip-per-game.test.ts` (chạy thật g9k.js + clip.js trên DOM thật của từng trang, 51 trang).
- 12 game nhà làm vẽ bàn bằng DOM, không có canvas để ghi nên chưa quay được: Lật thẻ trí nhớ, Tính nhẩm 60 giây, Ghép số 2048, Chạm nhanh, Sudoku 4 mức, Xếp 5 bi cùng màu, Dò mìn, Nối số 1→25, Chip Đoán Con Gì, Chip Tìm Đồ Bằng Tiếng Anh, Chip tập gọi tên gia phả 18 đời, Xưởng Lắp Robot. Khi game nào vẽ lên canvas thì thêm thẻ clip.js cho game đó (test nhắc: `tests/player/clip-everywhere.test.ts`). Trang Chip mùa lễ và Chip đi bao xa không có lượt chơi nên chưa gắn.
- Chip Sơn Móng (chưa lên kệ, tài liệu 137) đã có recorder sẵn để lên kệ là dùng ngay.
- Chưa thử trên iPhone và Android thật, chưa đo độ giật trên máy yếu.
