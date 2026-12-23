# 96b · Kết nối Google Search Console, từng bước

Dành cho chủ dự án. Làm một lần. Tên nút của Google có thể đổi đôi chút.

**Cần có trước:** migration `20270125090000_search_console_day` đã được áp lên Supabase, và `CRON_SECRET` đã đặt trên Vercel (việc chạy đêm đang dùng).

## Bước 1. Xác minh game9k.com

Mở <https://search.google.com/search-console> → **Thêm tài sản**. Chọn một trong hai cách.

**Cách A, tên miền (nên dùng):** chọn **Miền**, nhập `game9k.com`. Google cho một dòng bắt đầu bằng `google-site-verification=`. Vào nơi quản lý DNS của tên miền, thêm bản ghi loại **TXT**, tên `@`, giá trị là cả dòng đó. Đợi vài phút tới vài giờ rồi bấm **Xác minh**. Giữ bản ghi này mãi.

**Cách B, thẻ meta:** chọn **Tiền tố URL**, nhập `https://game9k.com/`, chọn **Thẻ HTML**. Chỉ chép phần trong `content="…"`. Trên Vercel đặt biến `GOOGLE_SITE_VERIFICATION` bằng giá trị đó, deploy lại, rồi bấm **Xác minh**.

Xong thì vào **Sơ đồ trang web**, gửi `https://game9k.com/sitemap.xml` nếu chưa gửi.

## Bước 2. Tạo service account

1. Mở <https://console.cloud.google.com>, tạo hoặc chọn một dự án.
2. **APIs & Services → Library**, tìm **Google Search Console API**, bấm **Enable**.
3. **IAM & Admin → Service Accounts → Create service account**. Tên ví dụ `game9k-seo`. Không cần cấp vai trò nào.
4. Mở tài khoản vừa tạo → **Keys → Add key → Create new key → JSON**. Một file tải về máy.

File này là **bí mật**: không gửi qua chat, không đưa vào GitHub. Lộ thì vào lại mục Keys, xoá khoá đó và tạo khoá mới.

## Bước 3. Cho service account xem số liệu

Trong Search Console: **Cài đặt → Người dùng và quyền → Thêm người dùng**. Dán email của service account (dạng `…@….iam.gserviceaccount.com`), chọn quyền **Hạn chế** là đủ để đọc.

## Bước 4. Đặt 2 biến trên Vercel

**Project → Settings → Environment Variables**, môi trường **Production**:

| Biến | Giá trị |
| --- | --- |
| `GSC_SERVICE_ACCOUNT_JSON` | toàn bộ nội dung file JSON ở bước 2 |
| `GSC_SITE_URL` | cách A: `sc-domain:game9k.com`. Cách B: `https://game9k.com/` (có dấu `/` ở cuối) |

Lưu rồi **Redeploy**. Sau đó xoá file JSON khỏi máy.

## Kiểm tra

Mở `/admin/share-seo`, khối **Google Search Console**:

| Trang ghi | Nghĩa là |
| --- | --- |
| Chưa kết nối | thiếu một trong hai biến, hoặc chưa deploy lại |
| Khoá hoặc địa chỉ trang chưa đọc được | chép thiếu file JSON, hoặc `GSC_SITE_URL` sai dạng |
| Database chưa có bảng số liệu | chưa áp migration |
| Đã có khoá, chờ lần chạy 2 giờ sáng | bình thường trong ngày đầu |
| Có số liệu tới ngày … | xong. Google luôn chậm 2–3 ngày |

Quá hai ngày vẫn chờ: vào **Vercel → Logs**, tìm `search console`.

| Nhật ký | Cách sửa |
| --- | --- |
| `query_http_403` | chưa làm bước 3, chưa bật API ở bước 2, hoặc `GSC_SITE_URL` không khớp loại tài sản |
| `token_http_400`, `token_http_401` | khoá đã bị xoá hoặc sai: tạo khoá mới |
| `rows: 0` | kết nối được, nhưng Google chưa hiện bài nào |

Tài sản mới xác minh có thể cần vài ngày mới có số liệu.
