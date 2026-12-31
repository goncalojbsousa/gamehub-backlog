# 160 · Nâng cấp trang Hành trình `/gamification`

Chủ dự án, 31/12/2026: "Hãy xem kỹ lại phần game9k.com/gamification để làm hoàn thiện nâng cấp tốt hơn." Phần chọn và thứ tự dưới đây là đề xuất, chủ dự án có thể đổi.

Không đổi luật XP, cấp độ, huy hiệu. Không migration, không biến môi trường.

## 1. Lỗi đã sửa

| Lỗi | Sửa |
| --- | --- |
| Huy hiệu **"Đêm Giáng Sinh"** (23/12–10/01) không bao giờ hiện: máy chủ gửi `loveSeasonChapters` nhưng `badges-panel.tsx` không nhận | Đã nhận; kiểm thử bắt buộc mọi số liệu huy hiệu đều được truyền |
| Thẻ đăng nhập ghi "Đăng nhập để dùng Góc gia đình" (góc này đã chuyển sang `/friends`) | "Đăng nhập để giữ hành trình này", 12 ngôn ngữ; đăng nhập xong về đúng ngôn ngữ |
| "Nhiệm vụ hôm nay" lỗi thì hiện mã và chữ của máy chủ | Chỉ còn câu dễ hiểu và nút thử lại |
| Trang để mở hỏi máy chủ mỗi phút, tốn băng thông database | Chỉ hỏi khi XP đổi hoặc người chơi quay lại tab |
| "Cách kiếm XP" không có dấu cho biết mở được | Có mũi tên |

## 2. Thứ tự mới

1. **Cấp độ**: một thẻ gọn, còn bao nhiêu XP tới cấp sau.
2. **Hôm nay**: chuỗi ngày (chỉ còn một chỗ), tuần này, ba nhiệm vụ, nút Chơi ngay.
3. **Bản đồ hành trình**: tải sau trang. Điện thoại mở ở cấp hiện tại và hai cấp trên; bấm "Con đường Gieo Sáng: 9 cấp" để xem hết. Thanh Bản đồ/Rương/Bộ tem nằm trên, không nổi che hình.
4. **Huy hiệu**: gần đạt nhất đứng trước. Điện thoại hiện 4, bấm để xem hết.
5. Huy hiệu nhóm, thành tựu theo game, hộ chiếu năm.
6. Tra cứu: hoạt động gần đây (theo ngày, 5 dòng rồi "Xem tất cả"), cách kiếm XP, 9 cấp, nhóm bạn.

Đo ở 390 px, cùng dữ liệu giả (cấp 3, đã đăng nhập): trang cao 5.862 px còn khoảng 3.850 px; "Nhiệm vụ hôm nay" từ 2.219 px lên 689 px.

Giữ luật P6: không đếm ngược, không nhắc mất chuỗi, vẫn ghi "mỗi tuần có 1 ngày nghỉ".

## 3. Đã kiểm

- `tests/player/gamification-page.test.ts`; cả bộ `test:player`.
- Chrome thật với trang thật, dữ liệu giả: 12 ngôn ngữ ở 320, 390, 1440 px (sáng và tối), không tràn ngang, nút từ 44 px, không lộ khoá dịch; mọi nút mở, thu; người mới, cấp 3, cấp 9; máy chủ báo lỗi.

## 4. Chưa kiểm

- `npm run build`, `perf:budget`: trang này vượt ngưỡng 170 kB sẵn từ trước (177 kB); bản đồ tải sau trang nên dự kiến nhẹ đi, cần đo.
- iPhone, Android thật, Safari. Người bản ngữ chưa đọc ba câu mới ở 10 ngôn ngữ ngoài Việt và Anh.
