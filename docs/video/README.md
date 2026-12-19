# Bộ kịch bản video Game9K cho AI dựng phim

Dùng cho ChatGPT (Sora), Google Veo, Kling, Runway, CapCut AI hoặc người dựng phim.

## Cách dùng nhanh

1. Mở [`prompt-mau-chatgpt.md`](prompt-mau-chatgpt.md) và dán khối "Lời nhắn đầu tiên" vào ChatGPT.
2. Đính kèm hoặc dán file [`00-boi-canh-thuong-hieu.md`](00-boi-canh-thuong-hieu.md). Đây là bối cảnh bắt buộc.
3. Dán **một** kịch bản cần làm (01–08), rồi yêu cầu AI dựng từng cảnh theo bảng.
4. Ảnh giao diện thật nên quay hoặc chụp từ trang web thật (danh sách ở mục 6 của file 00) rồi ghép vào. Không để AI tự vẽ giao diện, vì AI hay viết sai chữ tiếng Việt.

## Danh sách

| File | Loại | Độ dài | Trạng thái tính năng |
| --- | --- | --- | --- |
| [01-intro-logo.md](01-intro-logo.md) | Intro logo, mở đầu mọi video | 5–8 giây | Có thật |
| [02-quang-cao-15s-mot-cham-la-choi.md](02-quang-cao-15s-mot-cham-la-choi.md) | Quảng cáo ngắn (Reels/TikTok/Shorts) | 15 giây | Có thật |
| [03-quang-cao-30s-choi-cung-nhau.md](03-quang-cao-30s-choi-cung-nhau.md) | Nhóm bạn, gia đình | 30 giây | Có thật |
| [04-phim-60s-hanh-trinh-he-mat-troi.md](04-phim-60s-hanh-trinh-he-mat-troi.md) | Phim thương hiệu | 60 giây | Một phần đang làm |
| [05-teaser-hen-gio-thien-van.md](05-teaser-hen-gio-thien-van.md) | Teaser sự kiện | 20 giây | **Sắp ra mắt** |
| [06-moi-studio-30s.md](06-moi-studio-30s.md) | Mời studio game | 30 giây | Có thật |
| [07-phim-60s-bon-tin-hieu.md](07-phim-60s-bon-tin-hieu.md) | Phim chiến dịch "Bốn tín hiệu: Khối Lạnh" (21/12 → 17/01) | 60 giây (+ bản 15s) | **Đã bỏ** (17/12) |
| [08-phim-gia-tri-cot-loi.md](08-phim-gia-tri-cot-loi.md) | **Phim giá trị cốt lõi** "Chơi để hiểu thế giới, sống để thương nhau": bảy giá trị, mốc có thật trong năm, không trích nguyên văn Kinh Thánh (file tự đủ, gửi thẳng cho người dựng) | 90 giây (+ 30s, 15s) | Phần lớn là tính năng có thật; game gấp chuỗi và Mùa Yêu Thương ghi **Sắp ra mắt** |
| [09-brief-logo-nhan-dien.md](09-brief-logo-nhan-dien.md) | **Brief logo và bộ nhận diện** hướng A "Ngôi sao chạm": tông giọng, logo, màu, chữ, biến thể mùa (bản đầy đủ trên Claude Doc) | — | Chờ designer phác thảo |
| [10-chip-quang-cao-30s.md](10-chip-quang-cao-30s.md) | Phim hoạt hình **Chíp (ChipFox)** "Cùng Chíp đóng 9KShip", 9:16 và 16:9. Storyboard và animatic: [`chip-animatic/`](chip-animatic/README.md) | 30 giây | Đề xuất 19/12; đóng tàu và chạm NFC ghi **Sắp ra mắt** |
| [11-chip-phim-gioi-thieu-90s.md](11-chip-phim-gioi-thieu-90s.md) | Phim hoạt hình **Chíp giới thiệu Game9K** (cắt được 60 giây) | 90 giây | Đề xuất 19/12; phần lớn tính năng có thật |

Bản phim 08 dựng bằng code (motion graphics, 90s/30s/15s, chưa lời đọc): [`film-08/`](film-08/README.md), mã ở `tools/film/`.

## Quy tắc chung cho mọi video

- Luôn theo luật nội dung [`docs/quy-tac/02-noi-dung-an-toan.md`](../quy-tac/02-noi-dung-an-toan.md). **Không** có hình ảnh bài, xúc xắc, chip casino, vòng quay, tiền mặt, coin crypto, máu.
- Không quay hay vẽ nhân vật hoặc logo game của bên khác (ví dụ Cut the Rope, Poki, CrazyGames). Chỉ dùng game tự làm của Game9K, hình minh hoạ chung, hoặc cảnh quay giao diện Game9K có làm mờ ảnh bìa game bên thứ ba.
- Tính năng "sắp ra mắt" phải có chữ **"Sắp ra mắt"** trên màn hình.
- Khung hình gốc 9:16 (điện thoại). Bản 16:9 dùng lại cảnh, đặt chữ trong vùng an toàn.
- Lời đọc tiếng Việt, giọng ấm, tự nhiên, không hô hào. Có phụ đề tiếng Việt cứng trên video.
