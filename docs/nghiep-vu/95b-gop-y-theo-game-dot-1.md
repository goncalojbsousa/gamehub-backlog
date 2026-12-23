# 95b · Góp ý theo từng game: đợt 1 đã làm

Làm theo đợt 1 của tài liệu 95 (`95-gop-y-theo-game.md`, PR #331, chủ dự án duyệt 23/12/2026). Nhánh `claude/game-feedback-ideas`. Migration `20270124090000_game_feedback_ideas` **chưa áp lên Supabase**; chờ chủ dự án duyệt SQL.

## 1. Người chơi thấy gì

Trên trang game, dưới phần giới thiệu, ngoài khung game (P15):

- **Góp ý cùng Chip:** ba nhóm thẻ Điều tốt, Chưa ổn, Gợi ý. 14 thẻ chung (12 ngôn ngữ) và thẻ riêng của game do admin soạn. Khách và trẻ em đều bấm được; không có chỗ nào để gõ chữ. Trang chỉ hiện số đếm gộp; số 0 thì không hiện.
- **Ý tưởng cho game này:** admin viết, có trạng thái Đang xem, Sẽ làm, Đã làm, Đã cân nhắc, chưa làm (kèm lý do). Nút "+1 Mình cũng muốn" chỉ có khi ý tưởng đang xem hoặc sẽ làm. Vì vậy số góp ý trên dải bản mới không tăng thêm sau khi đã làm.
- **Dải "Bản mới ngày dd/mm: đã làm theo N góp ý":** N là số +1 của các ý tưởng gắn vào tin mới nhất. Dải hiện 30 ngày (như kệ tài liệu 71). Ý tưởng không có +1 nào thì không hiện dải, để không nói điều không đúng.
- **Góp ý của tôi** (`/feedback#mine`): thêm mục "Ý tưởng bạn đã +1". Ý tưởng chuyển sang Sẽ làm, Đã làm, Chưa làm hoặc được gắn vào tin thì ảnh đại diện có chấm xanh, như tài liệu 62. Không email, không thông báo đẩy.
- **Bảng tin thay đổi:** "Từ N góp ý của game thủ" nay cộng cả số +1.
- **Chia sẻ:** mỗi ý tưởng (trừ ý tưởng chưa làm) mở bảng chia sẻ sẵn có. Liên kết `/s/<mã>` có ảnh 1200×630 Chip cầm tấm bảng và dẫn về `/play/<game>#idea-<số>`.

## 2. Cách đếm và giới hạn

| | Một lần cho | Giới hạn |
| --- | --- | --- |
| Thẻ | mỗi người gửi, mỗi thẻ, mỗi game, mỗi ngày | 60 lượt một giờ |
| +1 của khách | mỗi người gửi, mỗi ý tưởng; trình duyệt nhớ đã bấm | 30 lượt một giờ |
| +1 khi đã đăng nhập | mỗi tài khoản, mỗi ý tưởng | 30 lượt một giờ |

- "Người gửi" là mã băm đổi mỗi ngày, dùng chung với `/feedback` (`src/lib/feedback/sender.ts`). Không lưu IP hay mã thiết bị.
- **Nhiều người chung một mạng** (gia đình, trường học, mạng di động) có chung mã băm trong ngày. Khách thứ hai trên mạng đó bấm cùng một thẻ thì vẫn thấy "đã ghi lại" nhưng số không tăng. Số đếm vì vậy có thể thấp hơn thật.
- Khách đã +1 rồi mới đăng nhập thì lượt đó không gắn vào tài khoản, nên không có chấm xanh.
- Xoá tài khoản thì xoá luôn các +1 của tài khoản đó. Trang quyền riêng tư (tiếng Việt, tiếng Anh) đã ghi điều này.

## 3. Admin (Bảng quản trị › Góp ý)

- **Góp ý theo game:** tìm game, hoặc chọn trong danh sách game có nhiều lượt bấm nhất. Danh sách góp ý bên dưới lọc theo game đó.
- Xem số đếm từng thẻ; thêm thẻ riêng; ẩn hoặc hiện lại thẻ riêng (số đếm vẫn giữ).
- Viết, sửa, xoá ý tưởng; đổi trạng thái; gắn vào một tin của Bảng tin (gắn là "Đã làm"). "Đã cân nhắc, chưa làm" bắt buộc có lý do 10–300 ký tự.
- Ô tiếng Anh nên điền: 11 ngôn ngữ còn lại đọc bản này. Bỏ trống thì họ thấy tiếng Việt.
- Admin sửa thì trang game đó dựng lại ngay. Số đếm trên trang mới sau tối đa 10 phút; người vừa bấm thấy số mới ngay.

## 4. Kỹ thuật

- Bốn bảng: `GameFeedbackTag`, `GameFeedbackTap`, `GameIdea`, `GameIdeaVote`. `ShareLink` thêm loại `IDEA`. RLS bật, không cấp quyền cho `anon`, `authenticated`. Giới hạn, giờ và trạng thái do database giữ.
- **Trước khi áp migration, trang vẫn chạy như cũ:** phần góp ý không hiện; `/feedback` và Bảng tin bỏ qua phần +1.
- Máy chủ vẽ sẵn HTML; mã của các nút (`voice-live.tsx`) chỉ tải khi cuộn gần tới. Không nâng ngân sách JS.
- Test: `tools/db-test/game-feedback-ideas.test.sql`, `tests/player/game-voice.test.ts`, `tests/mobile/game-voice.test.mjs` (cần dữ liệu mẫu; không có database thì chỉ kiểm tra trang không lỗi rồi bỏ qua).

## 5. Gắn vào bài hướng dẫn `/news/[slug]`

PR #333 (`claude/chip-news`) chưa gộp khi làm đợt này. Khi đã gộp, sửa `src/app/[lang]/news/[slug]/page.tsx`:

```tsx
import { GameVoice, GameVoiceStrip } from '@/src/components/game-voice/game-voice';

export const revalidate = 600; // trang đang tĩnh hẳn; cần dòng này để số đếm và ý tưởng mới hiện ra

// ngay dưới <header> của bài
{news.game ? <GameVoiceStrip gameSlug={news.game} gameTitle={game ?? text.title} locale={locale} /> : null}
// cuối bài
{news.game ? <GameVoice gameSlug={news.game} gameTitle={game ?? text.title} locale={locale} /> : null}
```

Bài viết có thẻ `<article lang dir="ltr">`, nên bọc hai component bằng `<div lang={locale} dir={dirOf(locale)}>`. Thẻ chia sẻ hiện dẫn về trang game.

## 6. Ảnh duyệt

Dữ liệu trong ảnh là dữ liệu mẫu trên Postgres cục bộ.

| | 390×844 | 1440×900 |
| --- | --- | --- |
| Thẻ góp ý | ![](anh/95-tags-390.webp) | ![](anh/95-tags-1440.webp) |
| Bảng ý tưởng | ![](anh/95-ideas-390.webp) | ![](anh/95-ideas-1440.webp) |
| Dải bản mới | ![](anh/95-strip-390.webp) | ![](anh/95-strip-1440.webp) |
| Bảng chia sẻ | ![](anh/95-share-sheet-390.webp) | ![](anh/95-share-sheet-1440.webp) |
| Góp ý của tôi | ![](anh/95-mine-390.webp) | ![](anh/95-mine-1440.webp) |
| Admin | ![](anh/95-admin-390.webp) | ![](anh/95-admin-1440.webp) |

Thẻ chia sẻ 1200×630, ý tưởng đang mong: ![](anh/95-share-card-wanted.webp)

Thẻ chia sẻ 1200×630, ý tưởng đã làm: ![](anh/95-share-card-done.webp)
