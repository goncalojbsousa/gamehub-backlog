# Hướng dẫn cho Claude

Đọc bộ luật sản phẩm đã duyệt trong [`docs/quy-tac/`](docs/quy-tac/README.md) trước khi làm việc. Bối cảnh thương hiệu và kịch bản video ở [`docs/video/`](docs/video/README.md).

## Không thêm ảnh, video vào `docs/`

Quyết định của chủ dự án 30/12/2026. `docs/` đã có khoảng 2.700 tệp ảnh, video, âm thanh (khoảng 415 MB) và mỗi tệp thêm vào nằm lại trong lịch sử git mãi mãi.

- Ảnh chụp màn hình để kiểm một thay đổi: vẫn chụp và xem, nhưng **để ngoài repo** (ví dụ `/tmp/...`). Trong tài liệu và mô tả PR, tả bằng chữ điều ảnh cho thấy.
- Chỉ thêm ảnh vào `docs/` khi sản phẩm cần: mã, test hoặc công cụ gọi đúng đường dẫn của nó (ví dụ ảnh nguồn của bài hướng dẫn trong `src/data/news`), và tệp không quá 300 kB.
- Tệp có sẵn tới ngày 30/12/2026 ghi ở `tools/docs-media/baseline.txt` và được ở lại. Không thêm dòng vào danh sách này.
- `tests/player/docs-media.test.ts` (chạy trong `npm run test:player`) chặn tệp vi phạm.

## Thay đổi database (Supabase)

Migration nằm ở `prisma/migrations/<timestamp>_<tên>/migration.sql`. Test SQL nằm ở `tools/db-test/*.test.sql`.

1. **Một tính năng, một migration.** Gộp toàn bộ SQL của tính năng vào một file `migration.sql`, không tách lẻ nhiều lần.
2. **Test trên PGlite trước.** Chạy `npm run test:db`: lệnh này chạy lại mọi migration rồi mọi file test trong Postgres tạm trên máy, không cần Supabase. Chưa xong cả tính năng thì chưa đụng tới Supabase.
3. **Đẩy lên Supabase một lần, ở cuối.** Gọi `apply_migration` một lần cho cả tính năng, rồi ghi dòng tương ứng vào `_prisma_migrations` với checksum SHA-256 của file.
4. **Không sửa, gộp hay đổi tên migration đã áp.** Làm vậy sẽ lệch checksum. Cần thay đổi thì viết migration mới.

### Khi chờ chủ dự án duyệt

Nếu Supabase cần xin quyền mà sau khoảng 1 phút chưa có trả lời (chủ dự án có thể đang ngủ):

- Xếp SQL vào hàng chờ và làm tiếp các việc không phụ thuộc vào nó.
- Khi chủ dự án quay lại, đưa toàn bộ SQL đang chờ trong một lượt để duyệt.
- Không trả lời không phải là đồng ý. Không áp SQL bằng đường khác (CLI, kết nối trực tiếp, công cụ khác) để tránh bước xin quyền.
