# 159 · Video hướng dẫn trên trang chơi

Chủ dự án, 30/12/2026: "làm tính năng trong trang chi tiết chơi … cho game thủ nhập link YouTube để hướng dẫn cách chơi", rồi "Có và làm luôn phần game thủ gửi link có duyệt".

Nhánh `claude/guide-videos`. Migration `20270308090000_guide_videos` **chưa áp lên Supabase**, chờ chủ dự án duyệt. Các mục dưới là thiết kế mặc định, chủ dự án có thể đổi.

## 1. Hai loại video

| | Game9K tự quay | Người chơi gửi link YouTube |
| --- | --- | --- |
| Ai xem được | Mọi người, cả trẻ em | Chỉ người chắc chắn từ 18 tuổi: tài khoản có năm sinh, hoặc khách đã tự chọn "18+" trên máy này |
| Ai đưa lên | Đội Game9K | Tài khoản chắc chắn từ 18 tuổi, admin duyệt |
| Tệp ở đâu | `https://video.game9k.com` (dự kiến Cloudflare R2), không ở trong repo | YouTube |
| Bật khi nào | Có dòng trong `src/data/guide-clips.ts` | Máy chủ có `YOUTUBE_API_KEY` |

Chưa có cả hai thì trang chơi **không đổi gì**. Người chưa rõ tuổi không thấy phần YouTube và trang không nói vì sao, để không gợi ý khai sai tuổi.

Khối nằm dưới khung game, trong ô `guide`, không bao giờ che game và không tự phát. Cùng khối đó còn đặt dưới bài viết Wiki của game (chỉ `/wiki/games/…`, gắn với game của trang; các khoa khác như Sự sống, Vũ trụ, Từ điển không có khối này) và trong bài hướng dẫn của Chip cho game đó (`/news/…-guide`, gắn với `news.game` của bài).

## 2. Thêm một video tự quay

1. Quay bằng nút "Quay video" (tài liệu 151), cắt còn 30–60 giây, không lời.
2. Xuất MP4 (H.264 + AAC, 720p, faststart) và một ảnh bìa WebP dưới 60 kB, cùng tên.
3. Tải cả hai lên `video.game9k.com`. Thay video thì đặt tên mới (`chess-3d-2`).
4. Thêm một dòng vào `src/data/guide-clips.ts`. Phụ đề nếu có: `public/guide-clips/<tên>.<ngôn ngữ>.vtt`.

## 3. Link YouTube đi qua những bước nào

1. Người gửi dán link và chọn một trong bốn loại: Cách chơi cơ bản, Vượt màn khó, Mẹo chơi hay, Chơi trọn một ván. **Không có ô chữ tự do.** Chỉ lưu 11 ký tự mã video. Link Shorts (`youtube.com/shorts/…`) cũng được nhận như link thường.
2. Máy chủ hỏi YouTube Data API. Không nhận video: riêng tư hoặc không công khai, cấm nhúng, bị chặn ở Việt Nam, giới hạn tuổi, "dành cho trẻ em", dài quá 30 phút, phát trực tiếp. Không hỏi được YouTube thì cũng không nhận — người gửi thấy thông báo riêng "chưa hỏi được YouTube", còn máy chủ ghi lý do Google trả về (khoá, hạn mức hay mạng) vào nhật ký để sửa khoá.
3. Vào hàng chờ ở Bảng quản trị › Video hướng dẫn (tab riêng, kèm số video đang chờ trên tab). Người gửi thấy link của mình kèm trạng thái ngay dưới form. Mỗi link mới gửi xong, đội Game9K nhận một thư tới hộp thư quản trị — không kèm người gửi. Admin xem hết video rồi mới duyệt. Lúc duyệt máy chủ hỏi YouTube lần nữa.
4. Mỗi game hiện tối đa 3 video. Mỗi tài khoản gửi tối đa 3 link một ngày. Một video chỉ gửi được một lần cho một game.
5. **Một** báo cáo là video tạm ẩn, quay lại hàng chờ (góp ý bài viết cần ba; ở đây ít người chơi nên không chờ đủ ba). Tối đa 10 báo cáo mỗi người mỗi ngày.
6. Mỗi đêm kiểm lại các video đang hiện; video không còn hợp lệ quay về hàng chờ. Link bị từ chối hoặc đã gỡ bị xoá sau 90 ngày.

Vì sao không nhận video "dành cho trẻ em": YouTube yêu cầu trang nhúng loại này phải tắt theo dõi, còn khối này chỉ dành cho người lớn. Trẻ em xem video Game9K tự quay.

## 4. Dữ liệu cá nhân

- Trước khi bấm xem, trang **không gọi YouTube**, kể cả ảnh bìa (dùng ảnh bìa của game). Bấm xem mới mở `youtube-nocookie.com`. Khi đó Google vẫn nhận địa chỉ mạng và có thể hiện quảng cáo; trang ghi rõ điều này.
- Không hiện ai đã gửi, admin cũng không thấy tài khoản. Tuổi khách tự khai chỉ ở trên máy, không gửi đi.
- Trang Quyền riêng tư (bản Việt và Anh) đã thêm một đoạn. Cần luật sư xem cùng các câu hỏi ở tài liệu 47.
- Đo: sự kiện `guide_video_open` với `from` là `own` hoặc `youtube`, không có mã video.

## 5. Kỹ thuật

| Việc | Chỗ |
| --- | --- |
| Luật, câu chữ 12 ngôn ngữ | `src/lib/guide-videos/rules.ts`, `copy.ts` |
| Hỏi YouTube | `src/lib/guide-videos/youtube.ts` (1 đơn vị mỗi lần hỏi, tối đa 50 video) |
| Đọc, ghi | `src/lib/guide-videos/db.ts`, bản có cache `server.ts` |
| API | `POST /api/guide-videos`, `GET …/mine`, `DELETE …/[id]`, `POST …/[id]/report`, `GET, PATCH /api/admin/guide-videos` |
| Giao diện | `src/components/guide-videos/`, `src/components/admin/guide-videos-admin.tsx` |

Bảng `GuideVideo`, `GuideVideoReport`: RLS bật, không policy, không cấp quyền cho `anon`, `authenticated`. Database tự kiểm lại tuổi, giới hạn ngày, giới hạn 3 video và không cho đổi mã video sau khi duyệt. Gỡ hoặc ẩn một video có thể mất tới khoảng 10 phút mới hết trên trang đã lưu sẵn.

## 6. Thứ tự bật

1. Gộp mã. Trang chưa đổi gì với người chơi. Chưa áp migration thì mục mới trong Bảng quản trị báo "Chưa làm được".
2. Chủ dự án duyệt, áp migration.
3. Video tự quay: tạo kho `video.game9k.com`, tải 5 video, thêm 5 dòng.
4. Phần YouTube: tạo khoá YouTube Data API v3 trên Google Cloud, chỉ cho dùng API này, đặt `YOUTUBE_API_KEY` ở máy chủ. **Chỉ đặt khoá sau khi đã áp migration.**

## 7. Đã kiểm (30/12/2026)

- Migration: chạy lại toàn bộ migration trên một Postgres tạm trên máy, rồi `guide-videos.test.sql`, `news-comments.test.sql`, `db_hardening.test.sql`: đạt. (Không phải PGlite: máy này không cài được gói.)
- Luồng gửi, duyệt, đủ 3, báo cáo, gỡ, kiểm lại ban đêm của `db.ts`: đạt trên Postgres đó, qua một lớp thay thế Prisma.
- `tests/player/guide-videos.test.ts`: 8/8. Cả bộ `test:player`: 1.540 đạt, 162 trượt; trước thay đổi 1.532 đạt, 162 trượt (phần lớn do máy này thiếu gói).
- Chrome thật với giao diện thật, API và YouTube giả: 12 ngôn ngữ ở 320, 390 và 1440 px, không tràn ngang, nút cao từ 44px; khách chưa rõ tuổi, trẻ em không thấy YouTube; không có lệnh gọi nào ra ngoài trước khi bấm; đủ các câu báo lỗi.

## 8. Chưa kiểm

- `tsc`, `lint`, `build`, `perf:budget`, `test:schema` và Prisma thật: máy này thiếu gói. Phải chạy trước khi gộp.
- YouTube thật với khoá thật, video thật trên `video.game9k.com`, iPhone, Android thật, Safari.
- Người bản ngữ chưa đọc lại câu chữ của 10 ngôn ngữ ngoài Việt và Anh.

## 9. Soát sau khi lên game9k.com (31/12/2026)

- Đang chạy: có khoá YouTube; khách đã chọn "18+" thấy khối ở trang chơi, trang Wiki và bài viết; khách chưa khai tuổi không thấy.
- Đã sửa trước đó ở PR 555: bản đầu gửi `maxResults` cùng `id` nên YouTube từ chối mọi lời hỏi.
- Sửa lần này: (1) khối hiện nhầm ở các trang Wiki không nói về một game, ví dụ "Tế bào", không ghi là video của game nào; (2) admin duyệt lúc chưa hỏi được YouTube chỉ thấy "Chưa làm được", nay thấy đúng lý do; (3) Cờ caro (PR 553) lưu áo len mà không báo tiến độ và "không có ván dở", nên nằm mãi trong "Đang chơi dở".
