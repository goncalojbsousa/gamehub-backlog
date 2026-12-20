# 55 · Báo tin cho studio, ngày QA dự kiến và devlog

Ngày: 20/12/2026. Nhánh `claude/studio-notify-devlog`. Làm mục **G2** và **G7** trong bảng "So với Poki, CrazyGames, itch.io" của [tài liệu 53](53-ra-soat-studio-gay-quy-launchpad.md).

## Kết quả chính

- **Hộp tin ở `/studio`.** Có chuông kèm số chưa đọc, nút "Đánh dấu đã đọc hết", và mỗi tin dẫn tới đúng chỗ: bài nộp, phiếu tiến sĩ hoặc devlog của game.
- **Thông báo đẩy.** Dùng lại web push đã có (`PushSubscription`, `sw.js`, VAPID). Chỉ thiết bị mà thành viên tự bật mới nhận. Nội dung chỉ là "Studio của bạn có cập nhật mới."
- **Email.** Có một lớp gửi mail độc lập với nhà cung cấp, mặc định **tắt**. Chủ studio tự bật bằng câu đồng ý, và DB lưu lại lần đồng ý. **Chưa chọn nhà cung cấp**: ba lựa chọn và chi phí nằm ở mục [Chọn nhà cung cấp mail](#chọn-nhà-cung-cấp-mail-chờ-chủ-dự-án).
- **Ngày QA dự kiến** thay cho "đã chờ n/5 ngày". Ngày này tính theo hàng chờ thật và tốc độ chấm hai tuần gần nhất, ghi rõ là ước tính, và luôn kèm hạn cam kết 5 ngày làm việc.
- **Devlog.** Studio viết ghi chú ngắn cho người chơi. Game9K duyệt trước, rồi ghi chú hiện ở mục "Tin từ studio" trên `/play/[id]`. `/play/[id]` vẫn **209,4/210 kB**, đúng bằng main sau khi gộp: phần devlog không làm trang nặng thêm.
- **Một migration, đã áp lên Supabase** sau khi chủ dự án duyệt (20/12/2026): `20270120110000_studio_notices_devlog`, xem [mục SQL](#sql-đã-áp-lên-supabase).

## Ảnh chụp

Chụp từ bản build chạy trên máy. Các màn cần đăng nhập dùng dữ liệu giả cho API. Riêng `/play` đọc devlog thật từ Postgres tạm (PGlite, đã chạy mọi migration). Ở cả 8 ảnh: không tràn ngang, không nút nào dưới 44px, không lỗi JavaScript.

| Màn | Điện thoại 390×844 | Laptop 1440×900 |
| --- | --- | --- |
| Hộp tin và "Cách báo tin" (`/studio`) | ![](anh/55-hop-tin-390.webp) | ![](anh/55-hop-tin-1440.webp) |
| Ngày QA dự kiến (`/studio`) | ![](anh/55-ngay-du-kien-390.webp) | ![](anh/55-ngay-du-kien-1440.webp) |
| Viết devlog (`/studio/games/[slug]`) | ![](anh/55-devlog-studio-390.webp) | ![](anh/55-devlog-studio-1440.webp) |
| "Tin từ studio" (`/play/[id]`) | ![](anh/55-devlog-play-390.webp) | ![](anh/55-devlog-play-1440.webp) |

## G2 · Báo cho studio khi trạng thái đổi

### Khi nào có tin

Trigger trong DB tạo tin, nên tin có cả khi thay đổi đi qua đường khác ngoài API (công cụ quản trị, script). Mỗi thành viên của studio nhận một dòng.

| Sự kiện | Tin (tiếng Việt) | Dẫn tới |
| --- | --- | --- |
| Người kiểm tra nhận bài (`IN_QA`) | Đã bắt đầu kiểm tra {game} | `/studio#submission-{id}` |
| Kết luận: cần sửa, từ chối, duyệt | {game} cần sửa · chưa được nhận · đã được duyệt | `/studio#submission-{id}` |
| Người kiểm tra viết tin mới ở luồng Phản hồi | Tin mới về {game} ở mục Phản hồi | `/studio#submission-{id}` |
| Phiếu tiến sĩ về `CHANGES` hoặc `VERIFIED` | Phiếu tiến sĩ của {game} cần sửa · {game} đã được tiến sĩ xác nhận | `/studio#expert-{studioId}` |
| Devlog được đăng, không đăng, bị ẩn | Ghi chú cho người chơi của {game} … | `/studio/games/{slug}#devlog` |

- **Studio tự làm thì không có tin:** gửi lại (`SUBMITTED`), rút game (`WITHDRAWN`), tin của chính studio.
- **Kết luận (`VERDICT`) đã đi kèm tin đổi trạng thái**, nên không tạo thêm tin nhắn.
- **Tin nhắn chưa đọc của cùng một bài gộp làm một.** Có tin mới thì dòng đó lên đầu, nhưng không báo đẩy hay gửi email lần nữa.
- **Hộp tin không lưu nội dung**, chỉ lưu loại tin, trạng thái mới và chỗ cần mở. Ghi chú của người kiểm tra và tin nhắn vẫn chỉ nằm ở luồng Phản hồi như cũ.
- **Rời studio thì tin đi theo**, nhờ khoá ngoại tới `StudioMember` với `ON DELETE CASCADE`. Tin quá 180 ngày tự xoá mỗi khi studio có tin mới.
- `/studio` hiện 30 tin gần nhất. Bấm vào tin là tin đó được đánh dấu đã đọc.

### Phân quyền

- `GET /api/studio/notices` và `PATCH /api/studio/notices` chỉ đọc và đánh dấu tin của **chính người đăng nhập**, theo `userId` lấy từ phiên. Request không có tham số nào chọn được hộp tin của người khác.
- Studio khác không bao giờ nhận tin của studio này: trigger chỉ tạo tin cho thành viên của studio giữ bài hoặc giữ game. Test SQL kiểm điều này.
- `PUT /api/studio/{id}/notify` chỉ cho chủ studio (`403 owner` với thành viên thường, `404` với người ngoài).
- Email liên hệ của studio chỉ hiện cho thành viên studio ở `/studio`, như trước. Nó không có trên trang công khai nào và không nằm trong push.

### Thông báo đẩy

- **Mỗi thiết bị có hai công tắc riêng:** "Nhắc thử thách hằng ngày" (đã có) và "Thông báo trên thiết bị này" ở `/studio` (mới). DB ghi bằng hai cột `daily` và `studio` của `PushSubscription`. Tắt một mục thì mục kia vẫn chạy. Trình duyệt chỉ huỷ đăng ký khi cả hai đều tắt.
- Thiết bị cũ giữ nguyên nghĩa (`daily = true`, `studio = false`). Cron nhắc hằng ngày nay chỉ gửi cho thiết bị có `daily`.
- Tin studio chỉ bật được khi **đã đăng nhập** (`401 push.account_only` với khách). Tin chỉ tới thiết bị của người **còn là thành viên** studio đó.
- Nội dung: tiêu đề "Game9K Studio", thân "Studio của bạn có cập nhật mới.", mở `/studio#notices`. Không có tên game, trạng thái hay lời nhắn. Câu chữ theo ngôn ngữ của thiết bị.
- **Thời điểm gửi:** sau khi API trả lời (`after()` của Next.js), ở 4 đường: duyệt bài, tin nhắn của người kiểm tra, phiếu tiến sĩ, duyệt devlog. Mỗi tin được "nhận" một lần qua cột `sentAt`, nên không gửi trùng.

### Email

- `src/lib/mail/index.ts` chỉ có `sendMail()` và `mailReady()`. Nhà cung cấp là một adapter chọn bằng `MAIL_PROVIDER`, gửi từ địa chỉ `MAIL_FROM`. **Chưa có adapter nào**: thiếu biến môi trường hoặc tên nhà cung cấp lạ thì không gửi gì, không báo lỗi.
- **Mặc định tắt.** Chủ studio tích câu đồng ý rồi bấm "Bật email". DB lưu `consentAt`, `consentById`, `consentVersion` và ngôn ngữ, theo Luật 91 Điều 9 và NĐ 356 Điều 6 (tài liệu 47, K7). Thành viên thường chỉ thấy trạng thái. Đổi câu đồng ý thì tăng `EMAIL_CONSENT_VERSION`; khi đó email tắt cho tới khi chủ studio đồng ý lại.
- Câu đồng ý: *"Tôi đồng ý để Game9K gửi email tới địa chỉ trên mỗi khi studio có cập nhật: tối đa 1 email mỗi giờ, chỉ báo có cập nhật, không kèm nội dung. Tắt lúc nào cũng được."*
- Mỗi studio nhận **tối đa 1 email mỗi giờ**, gửi tới `contactEmail` của studio, theo ngôn ngữ chọn lúc bật. Email chỉ nói "có cập nhật" và đưa link `/studio`, kèm cách tắt. Studio bị tạm ngưng không nhận email.
- Khi Game9K chưa gửi được mail, `/studio` ghi rõ: "Game9K chưa bật gửi email. Lựa chọn của bạn được lưu và có hiệu lực khi email hoạt động."

## Chọn nhà cung cấp mail (chờ chủ dự án)

Giá dưới đây là giá niêm yết công khai đến năm 2026. Cần kiểm lại trước khi đăng ký. Ước lượng lượng thư: email chỉ gửi khi chủ studio bật, tối đa 1 email mỗi giờ mỗi studio. 50 studio, mỗi studio khoảng 20 email một tháng, là khoảng 1.000 email một tháng: nằm trong gói miễn phí của cả ba bên.

| | Resend | Amazon SES | Postmark |
| --- | --- | --- | --- |
| Gói miễn phí | 3.000 email/tháng, tối đa 100/ngày | 3.000 email/tháng trong 12 tháng đầu | 100 email/tháng (gói thử) |
| Trả phí | Pro 20 USD/tháng cho 50.000 email | 0,10 USD cho 1.000 email, chưa tính phí truyền dữ liệu | Basic khoảng 15 USD/tháng cho 10.000 email |
| Nơi xử lý dữ liệu | Mỹ (có vùng EU) | Chọn được vùng **Singapore**, cùng vùng với Supabase | Mỹ (có EU) |
| Cài đặt | Dễ nhất: một API key và bản ghi DNS. Code tiến sĩ đã có đường gửi qua Resend (`src/lib/expert/mailer.ts`, chỉ chạy khi có `RESEND_API_KEY`) | Cần tài khoản AWS, xin ra khỏi sandbox, quản lý IAM | Dễ; nổi tiếng giao thư giao dịch tốt |

Khi chủ dự án đã chọn:

1. Thêm một adapter khoảng 20 dòng vào `ADAPTERS` trong `src/lib/mail/index.ts`. Adapter dùng `fetch`, không cần thêm package, và đọc khoá của chính nó từ biến môi trường.
2. Đặt `MAIL_PROVIDER`, `MAIL_FROM` và khoá API trên Vercel. Thêm bản ghi SPF, DKIM và DMARC cho tên miền gửi.
3. Đưa nhà cung cấp vào danh sách chuyển dữ liệu ra nước ngoài (tài liệu 47, K3). Email liên hệ của studio là dữ liệu cá nhân. Cập nhật chính sách quyền riêng tư.
4. Có thể cho mã ký của tiến sĩ dùng chung lớp này, để chỉ còn một chỗ cấu hình.

## G7 · Ngày QA dự kiến

- **Cách tính** (`src/lib/studio/qa-eta.ts`, `qa-queue.ts`):
  - Số game đứng trước = mọi game đang được kiểm tra, cộng các game gửi trước nó. Game đang được kiểm tra thì không có ai đứng trước.
  - Tốc độ = số kết luận trong 14 ngày gần nhất chia cho 10 ngày làm việc, **ít nhất 1 game mỗi ngày**. Một tuần vắng việc không làm ước tính dài ra vô lý.
  - Ngày dự kiến = hôm nay cộng `⌈(số game trước + 1) / tốc độ⌉` ngày làm việc (thứ Hai tới thứ Sáu, giờ Việt Nam).
  - Hạn cam kết = ngày gửi cộng 5 ngày làm việc.
- **Hiển thị:**
  - "Dự kiến có kết quả: Thứ Tư, 23/12".
  - Dòng dưới: "Ước tính theo hàng chờ hiện tại (4 game trước), có thể sớm hoặc muộn hơn. Hạn cam kết: 26-12."
  - Khi ước tính muộn hơn hạn cam kết, chữ chuyển màu cam và thêm: "Hàng chờ đang dài hơn thường lệ, nên kết quả có thể muộn hơn hạn cam kết." Không đếm ngược, không hứa ngày chắc chắn.
- **Riêng tư:** studio chỉ thấy **số** game đứng trước. Không thấy tên, studio hay mã của game khác.
- **Chưa tính ngày lễ** (Tết, 30/4, 2/9): quanh các dịp này, ngày dự kiến có thể sớm hơn thực tế.

## G7 · Devlog cho người chơi

- **Viết ở `/studio/games/[slug]`**, mục "Ghi chú cho người chơi". Mọi thành viên của studio giữ game đều viết được, khi game đang ở trên kệ.
- **Luật** (`src/lib/studio/devlog-rules.ts`). Máy chủ kiểm, trang kiểm ngay khi gõ, và DB chốt phần độ dài và link:
  - văn bản thuần 10–500 ký tự, tối đa 6 dòng;
  - không link hay tên miền (kể cả kiểu viết `[dot]`);
  - không email, số điện thoại, tên Zalo, Telegram hay `@tài khoản`;
  - không lời mời mua, giảm giá, "theo dõi kênh", donate;
  - không cờ bạc, cá cược, crypto, NFT, play-to-earn.
- **Giới hạn:** mỗi game tối đa 1 ghi chú chờ duyệt (DB chốt bằng chỉ mục duy nhất) và 4 ghi chú trong 30 ngày.
- **Duyệt như mô tả game:**
  - Admin thấy mục "Ghi chú cho người chơi (devlog)" trong tab Studio, có kết quả máy kiểm tra.
  - "Đăng", hoặc "Không đăng" kèm lý do cho studio đọc. Ghi chú đã đăng có thể "Ẩn" bất cứ lúc nào.
  - Mỗi lần duyệt ghi vào nhật ký admin. Studio nhận tin trong hộp tin.
- **Trên `/play/[id]`:**
  - Mục "Tin từ studio" nằm dưới phần giới thiệu game, hiện 3 ghi chú mới nhất kèm ngày.
  - Không có tên người viết, không có link.
  - Component chạy trên máy chủ, chỉ tiêu đề là một component client nhỏ để theo ngôn ngữ người đọc. Kết quả được cache 10 phút như trang, và làm mới ngay khi đăng hoặc ẩn.
  - Game không có ghi chú thì trang không đổi.
- **Chỗ nối với G1:** ghi chú phiên bản của từng bản build thuộc phần G1, không làm ở đây. Sau khi G1 vào main, có thể đưa ghi chú phiên bản vào cùng danh sách "Tin từ studio" (`PublicDevlog` thêm `kind: 'release'`). Không cần đổi bảng `GameDevlog`.

## Dữ liệu cá nhân

- **Không theo dõi gì mới.** Hộp tin chỉ lưu ai nhận tin gì và đã đọc chưa, để chính người đó xem.
- **Đồng ý email** được lưu đủ: ai, lúc nào, theo câu chữ bản nào. Rút lại bằng một nút.
- **Push và email không mang nội dung**, nên nhà cung cấp push hay mail không đọc được kết quả QA hay tin nhắn.
- **Devlog công khai** không gắn với người viết. `authorId` chỉ dùng trong DB, và thành `NULL` khi người đó xoá tài khoản.

## SQL đã áp lên Supabase

- File: `prisma/migrations/20270120110000_studio_notices_devlog/migration.sql`
- SHA-256: `05c3dbc0a1e272eee1aea599b5c159c7d16ba52eec5b30c78fc319ce42ce6249`
- Test: `tools/db-test/studio_notices_devlog.test.sql`. `npm run test:db` đạt trên PGlite (88 migration), `npm run test:schema` khớp.
- Nội dung:
  1. `PushSubscription`: thêm `daily` (mặc định `true`) và `studio` (mặc định `false`), kèm CHECK `daily OR studio`.
  2. Bảng `StudioNotice`, `StudioNotifySetting`, `GameDevlog`: bật RLS, không có policy, thu hồi quyền của anon và authenticated.
  3. Trigger tạo tin trên `GameSubmission`, `SubmissionMessage`, `ExpertVerification`, `GameDevlog`. Trigger chốt devlog chỉ do studio giữ game viết.
  4. 6 hàm trong `app_private`, đều `SECURITY DEFINER`, `search_path` rỗng, đã thu hồi EXECUTE của `PUBLIC`.
- Không sửa migration cũ, không xoá bảng. Thêm cột có giá trị mặc định nên không khoá bảng lâu.
- **Đã áp** lên Supabase ngày 20/12/2026, sau khi chủ dự án duyệt. Phiên điều phối đã kiểm: nội dung khớp file, dòng `_prisma_migrations` đã ghi, RLS, `search_path` và quyền đều đúng.
- Câu kiểm tra (chỉ đọc):

```sql
-- Phải ra 3 bảng, cả 3 đều true.
SELECT relname, relrowsecurity FROM pg_class
 WHERE relname IN ('StudioNotice', 'StudioNotifySetting', 'GameDevlog');
-- Phải ra 5 trigger.
SELECT tgname FROM pg_trigger
 WHERE tgname IN ('GameSubmission_notice', 'SubmissionMessage_notice', 'ExpertVerification_notice', 'GameDevlog_notice', 'GameDevlog_guard');
-- Thiết bị cũ vẫn là nhắc hằng ngày: phải ra 0.
SELECT count(*) FROM "PushSubscription" WHERE NOT "daily";
```

## Test

- `tests/player/studio-notify-devlog.test.ts`, 18 test:
  - ngày làm việc và ngày dự kiến;
  - thứ tự hàng chờ;
  - luật devlog và luồng duyệt;
  - phân quyền: thành viên chỉ đọc hộp tin của mình, studio khác nhận 404 với devlog;
  - push và email không mang nội dung;
  - email chỉ bật khi có đồng ý, tối đa một email mỗi giờ;
  - lớp mail không gắn nhà cung cấp nào;
  - 4 đường gọi `after()`;
  - migration;
  - câu chữ đủ 12 ngôn ngữ;
  - nút và ô nhập trên điện thoại.
- `tools/db-test/studio_notices_devlog.test.sql`:
  - tin cho đúng thành viên, studio khác không nhận gì;
  - gộp tin nhắn chưa đọc;
  - không báo khi studio tự gửi lại;
  - devlog: chỉ studio giữ game, chặn link, một bài chờ duyệt;
  - rời studio thì mất tin, tin cũ tự xoá;
  - email cần đồng ý;
  - thiết bị cũ giữ nghĩa cũ;
  - `search_path` rỗng, RLS bật.
- Câu chữ mới thêm bằng `tools/i18n/add-keys.mjs` qua batch `studio-notify-devlog.json` (73 khoá × 12 ngôn ngữ).
- `tests/player/english-urls.test.ts` thêm từ `devlogs`, `notify`, `notices` cho các đường dẫn API mới.
- Kết quả các lệnh chạy: xem mô tả PR.

## Ghi nhận ngoài phạm vi

- **Bản build của G1 (`GameBuild`) chưa tạo tin trong hộp tin.** G1 vào main sau khi migration này đã áp, nên trigger chỉ theo dõi bài nộp, tin nhắn, phiếu tiến sĩ và devlog. Khi cần báo "bản mới đã được duyệt", viết một migration mới thêm loại tin `BUILD` và trigger trên `GameBuild`. Ghi chú phiên bản (`GameBuild.version`, `changeNote`) có thể vào cùng danh sách "Tin từ studio" với `kind: 'release'`.

- **Huy hiệu "Tiến sĩ xác nhận" nằm dưới chân trang của `/play/[id]`.** `ExpertBadge` được đặt sau `PlayGameFrame`, mà chân trang lại nằm trong `PlayGameFrame`. Devlog đã tránh lỗi này bằng prop `notes`. Huy hiệu có thể sửa giống vậy, nhưng đó là phần khác nên chưa sửa.
- **Chưa có cron dự phòng cho push và email.** Nếu `after()` lỗi giữa chừng, tin vẫn nằm trong hộp tin, và push hoặc email được gửi ở lần có sự kiện tiếp theo. Nếu cần chắc hơn, có thể gọi `dispatchStudioNotices()` từ một cron sẵn có.
