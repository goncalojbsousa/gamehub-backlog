# Đánh giá 2 game trước khi đưa vào Game9K (17/12/2026)

Chấm theo skill `game9k-own-game-quality` (cổng 1–5) và skill `game9k-fast-load`. Cả hai đều được tải mã nguồn về, build hoặc mở bản đang chạy, và chạy thử trong Chromium (máy tính 1280×720, điện thoại ngang 844×390).

## 1. Quinta Cabaços (Farming-Simulator-Cabacos)

Repo: https://github.com/xuankhanh1612/Farming-Simulator-Cabacos. Đây là bản fork; tác giả gốc là 2 sinh viên (Gonçalo Sousa, Cristiano Fonseca), bản gốc ở `goncalojbsousa`. Commit cuối 18/06/2026. Viết bằng Phaser 3.90 + TypeScript + Vite.

| Tiêu chí | Kết quả | Ghi chú |
|---|---|---|
| Nội dung | Đạt | Làm nông: trồng, tưới, thu hoạch, bán, mua đất, 3 nhiệm vụ. Không có cờ bạc hay bạo lực. |
| Gọi API / mạng khi chơi | Đạt | Khi chơi, mọi request đều về chính máy chủ của game. Lưu bằng localStorage, có 3 ô save. Riêng script `npm run build` gửi một ping tới gryzor.co (telemetry của template Phaser), nên phải build bằng `build-nolog`. |
| Dung lượng | Trung bình | Bản build 8,8 MB; Phaser 1,2 MB; tải sẵn khoảng 6 MB ảnh/tiếng trước khi vào chơi. Có thể bớt khoảng 2 MB nếu đổi PNG sang WebP và bỏ ảnh minh hoạ README trong `public/assets/docs`. |
| Đẹp | Khá | Pixel art đẹp, bản đồ lớn, có nội thất nhà. Ảnh nền menu trông như do AI vẽ (có cờ Bồ Đào Nha). |
| Vui | Khá | Vòng chơi farming đầy đủ: năng lượng, ngày/giờ, xỉu lúc 2 giờ sáng. Hơi ít nhiệm vụ (3). Thể loại farming đang được ưa chuộng trên CrazyGames. |
| Điện thoại | **Trượt** | Chỉ chơi được bằng bàn phím (WASD, E, I, phím 1–8) và chuột. Không có joystick cảm ứng. Trên điện thoại nằm ngang, menu bị cắt. |
| Ngôn ngữ | Thiếu | Chỉ có tiếng Bồ Đào Nha và tiếng Anh, mặc định tiếng Bồ Đào Nha. Không có tiếng Việt. |
| Giấy phép (cổng 3) | **Chưa rõ, coi như trượt** | File LICENSE là MIT của template Phaser ("Copyright Phaser Studio Inc"), không phải của tác giả game. README không ghi nguồn ảnh. Tên file sprite (`base_walk_strip8`, `*_sunnyside_style_*`) trùng cách đặt tên của bộ asset trả phí Sunnyside World trên itch.io. Bộ này cho phép dùng trong game nhưng không cho phát tán lại file asset (chưa kiểm chứng được vì itch.io bị chặn trong phiên này). |

**Kết luận: chưa đưa vào.** Game vui và đẹp nhưng vướng 2 cổng cứng: giấy phép ảnh và chơi trên điện thoại. Có 2 cách làm tiếp:

1. Xin phép 2 tác giả gốc, kèm danh sách nguồn ảnh và bằng chứng giấy phép của từng bộ ảnh.
2. Coi đây là bản mẫu thể loại farming để Game9K tự làm lại. Giữ mã MIT, thay toàn bộ ảnh bằng bộ CC0, thêm joystick và nút cảm ứng, thêm tiếng Việt, giảm dung lượng xuống dưới 5 MB.

## 2. PelicanCampusQuest ("campus 3D 4.0.0")

Repo: https://github.com/khanhle5/PelicanCampusQuest, commit 15dcf0f… ngày 17/12/2026. Theo `metadata.json`, đây là bản remix của ứng dụng mẫu Google AI Studio ("Remix Pelican Campus Quest"), viết bằng three.js. **Game này đang có trên Game9K** dưới dạng game studio nộp, chạy tại khanh-campus-3d.vercel.app. Ảnh bìa mới được thay ở PR #123.

| Tiêu chí | Kết quả | Ghi chú |
|---|---|---|
| Gọi API AI | Đạt | Package `@google/genai` có trong package.json nhưng mã game không gọi tới. Chữ "Gemini", "TPU" chỉ là tên vật phẩm và địa danh trong game. Khi chơi, mọi request (19 cái) đều về khanh-campus-3d.vercel.app; khi thiếu file mới dự phòng tải từ www.gstatic.com. |
| Nhẹ | **Trượt nặng** | Đo trên điện thoại: tải **35 MB**, mất khoảng 39 giây mới vào được. 16 file GLB nặng 36,5 MB (17,9 MB khi gzip), thêm khoảng 7,6 MB JS (trong đó texture và nhạc nhúng dạng base64). CrazyGames chỉ cho tải ban đầu ≤ 20 MB nếu muốn lên trang chủ điện thoại. |
| Đẹp | Tốt | Đồ hoạ 3D đẹp, có radar, tour 5 điểm, có góc camera chase/x-ray. |
| Vui | Khá | Đạp xe tìm 16 TPU, các chặng Gym, T-Rex, Ramp, Shore. Giống bản trình diễn công nghệ hơn là game có thử thách. |
| Điện thoại | **Trượt** | Chạm vào màn hình chỉ xoay camera. Lái xe và các nút Space/B/H/C/X đều cần bàn phím, nên trên điện thoại chỉ xem được chế độ tự lái/tour. |
| Ngôn ngữ | Thiếu | Chỉ có tiếng Anh. |
| Giấy phép và thương hiệu (cổng 3) | **Trượt** | Repo không có file LICENSE. Mô hình 3D và nhạc lấy từ `gstatic.com/aistudio/starter-apps/pelican-campus/`, là tài sản của Google. Trong game có thương hiệu Google, Waymo, Gemini, TPU, Android và khuôn viên Google ở Mountain View. Studio cần chứng minh có quyền dùng. |

**Kết luận: chưa đạt chuẩn để giữ lâu dài.** Game không gọi API AI, nhưng quá nặng, không chơi được trên điện thoại và vướng thương hiệu Google. Đề xuất:

- Ẩn game khỏi kệ trang chủ, hoặc gắn nhãn "Chỉ máy tính".
- Gửi phản hồi cho studio qua QA với 4 việc cần làm:
  - (a) thêm LICENSE và giấy xác nhận quyền dùng asset;
  - (b) bỏ hoặc đổi thương hiệu Google/Waymo;
  - (c) nén GLB bằng Draco/meshopt + KTX2 để xuống dưới 10 MB;
  - (d) thêm lái xe bằng cảm ứng và tiếng Việt.

**Quyết định của chủ dự án (17/12/2026):** giữ nguyên campus 3D trên Game9K, không ẩn.
