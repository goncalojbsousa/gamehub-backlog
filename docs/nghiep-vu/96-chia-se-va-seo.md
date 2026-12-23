# 96 · Khu "Chia sẻ & SEO" trong trang quản trị

Chủ dự án duyệt cả hai giai đoạn ngày 23/12/2026. Trang: `/admin/share-seo`, mở từ trang quản trị. Chỉ quản trị viên xem được: máy chủ kiểm ở trang và ở từng API (`requireAdmin`).

## 1. Đếm cái gì

Một khoảng 7, 30 hay 90 ngày là **các link tạo trong khoảng đó** và những gì xảy ra với chúng tới giờ. Ngày theo giờ Việt Nam.

| Số | Cách tính |
| --- | --- |
| Link đã tạo, lượt mở | `ShareLink` loại `GAME` có `score` là số của bài; lượt mở là `openCount` |
| Tỷ lệ mở | số link được mở ít nhất một lần ÷ số link. Không có link thì hiện "–" |
| Người mở | người chơi khác nhau có sự kiện `share_open`, trừ người tạo link. Khi gộp nhiều bài, một người mở hai bài được đếm hai lần |
| Mở rồi chơi game | trong số đó, có chơi game của bài **sau** khi mở link. Chỉ mở trang game thì không tính |
| Quay lại ngày khác | trong số đó, có hoạt động ở một ngày sau ngày mở |
| Kênh mạnh nhất | kênh có nhiều lượt mở nhất; chưa có lượt mở nào thì "–" |
| 7 mẫu lời giới thiệu | sự kiện `share_template_copy` `{ template: 1–7, article, channel, code, surface }`; lượt mở lấy theo `code` |

Biểu đồ 12 tuần đếm lượt mở theo ngày mở (`share_open`), nên không trùng khít với `openCount`: máy chặn lưu trữ vẫn tăng `openCount` nhưng không gửi được sự kiện.

Không có "lượt xem ảnh thẻ" trên Zalo hay Facebook: họ lưu đệm ảnh nên không đo chính xác được.

## 2. Người chia sẻ hàng đầu

- Hiện "Người chơi #" và 6 ký tự đầu của id. Id mới bắt đầu bằng thời điểm tạo, nên hai người tạo cùng buổi có thể trùng 6 ký tự; họ vẫn là hai dòng.
- Bấm vào thì hỏi biệt danh. Chỉ tài khoản **chắc chắn từ 18 tuổi** có biệt danh để hiện.
- Khách, tài khoản dưới 18, tài khoản chưa khai năm sinh và tài khoản chưa đặt biệt danh đều nhận cùng một câu "Chỉ hiện ẩn danh", để câu trả lời không chỉ ra ai là trẻ em.
- Tên người dùng lúc đăng ký được **tạo từ tên thật hoặc email**. Nếu nó còn chứa một từ của tên thật hay email thì coi như chưa đặt biệt danh (`src/lib/admin/share-seo/nickname.ts`).

## 3. Lượt đến từ công cụ tìm kiếm

Sự kiện `news_view` `{ slug, source, lang }` trong `TrackEvent`, không có bảng mới. `source` là google, bing, coccoc hoặc duckduckgo. Không lưu địa chỉ nguồn hay từ khoá.

Chỉ ghi khi cổng đồng ý của Clarity cho chạy (tài liệu 37): người lớn đã đăng nhập, đã bấm Đồng ý, trình duyệt không gửi tín hiệu không theo dõi, và `NEXT_PUBLIC_CLARITY_ID` đã đặt. Vì vậy đây là **con số tối thiểu**. Tải lại trang hay bấm quay lại không tính thêm.

## 4. Kiểm SEO kỹ thuật

`src/lib/admin/share-seo/seo-check.ts` đọc đúng metadata, JSON-LD và sitemap mà trang phục vụ (`src/lib/news/seo.ts` dùng chung).

| Mục | Đạt khi |
| --- | --- |
| Độ dài tiêu đề | 15–70 ký tự, tính cả " \| Game9K", ở bản vi và en |
| Độ dài mô tả | 60–160 ký tự, bản vi và en |
| Ảnh chia sẻ | có file ảnh cho cả hai bản |
| Sitemap | có cả `/news/…` và `/en/news/…` |
| Đủ ngôn ngữ | hreflang có vi, en, x-default; đủ dòng tóm tắt cho 10 ngôn ngữ còn lại |
| JSON-LD | `BlogPosting` (một loại `Article` của schema.org), đủ tiêu đề, ảnh, ngày, tác giả, địa chỉ |
| Canonical | bản vi trỏ về chính nó; các bản khác trỏ về `/en/news/…` |
| Không lẫn tiếng Anh | không có câu từ 4 chữ trở lên, không dấu, chứa ít nhất 2 từ chỉ tiếng Anh mới có |

## 5. Google Search Console

Cách kết nối: [96b](96b-ket-noi-search-console.md).

- `/api/cron/nightly` (2 giờ sáng) gọi `searchanalytics.query`, tối đa 15 giây, trước phần kiểm link. Vercel vẫn chỉ có hai cron.
- Lần đầu lấy 90 ngày. Sau đó lấy từ 3 ngày trước ngày cuối đã có, nên lỡ vài đêm thì tự bù.
- Bảng `SearchConsoleDay`, khoá (ngày, địa chỉ, từ khoá): chạy lại thì ghi đè. Từ khoá rỗng là dòng tổng; mỗi địa chỉ mỗi ngày giữ 20 từ khoá đứng đầu.
- Google giấu từ khoá hiếm nên tổng luôn lớn hơn cộng các từ khoá. Vị trí trung bình tính theo số lần hiện.
- Chưa có khoá, khoá hỏng, chưa có bảng, chưa có số liệu: mỗi trường hợp một câu trên trang, không lỗi.
- Nhật ký chỉ ghi một từ như `query_http_403`, không bao giờ ghi khoá hay câu trả lời của Google.

## 6. Kiểm tra

`tests/player/share-seo.test.ts`, `tools/db-test/search_console_day.test.sql`. Ảnh: `docs/screenshots/share-seo/` (dữ liệu mẫu cục bộ).
