# 56 · Xem trước trong khung Game9K và studio không còn người quản lý

Ngày: 20/12/2026. Nhánh `claude/studio-preview-orphan`. Làm các mục G3, G6 và các việc nhỏ còn lại của [tài liệu 53](53-ra-soat-studio-gay-quy-launchpad.md).

## G3 · Xem trước trước khi nộp

- **Ở đâu:** nút **"Xem trước trong khung Game9K"** ngay dưới ô link game và phần máy tự kiểm tra link ở `/studio/submit`.
- **Mở ra:** một lớp phủ toàn màn hình. Chuyển được giữa **Điện thoại 390×844** và **Laptop 1440×900**. Khung luôn giữ đúng cỡ đó; màn nhỏ hơn thì cả khung được thu nhỏ nguyên tỷ lệ, có ghi phần trăm. Có nút Tải lại và Đóng (phím Esc cũng đóng).
- **Giống hệt khi lên kệ** (`src/lib/studio/preview.ts`):
  - sandbox lấy từ `frameSandbox` như `/play/[id]`: link trên tên miền khác giữ `allow-same-origin`, link trên Game9K thì không;
  - `allow="autoplay; fullscreen; gamepad"`, `referrerPolicy="no-referrer"`;
  - SDK: tin từ `public/g/g9k.js` được đọc bằng đúng `parseSdkMessage` của trang chơi, chỉ nhận từ origin của game (hoặc `null` từ khung mờ của chính mình);
  - CSP: trang do cùng middleware trả về, nên cùng chính sách `frame-src` như trang chơi.
- **Tự kiểm hiện ngay** khi studio chơi thử: link mở được trên Game9K (dùng lại kết quả máy tự kiểm của form, không gọi lại máy chủ), g9k.js đã kết nối, có `round_start`, có `round_end`, bắt đầu và kết thúc xen kẽ, không có lỗi văng. Mục lỗi có một câu nói cách sửa.
- **Không tính, không lên kệ, không ai khác thấy:** bản xem trước không mở phiên chơi, không gọi API nào, không lưu gì; nó chỉ có trong thẻ trình duyệt của studio. Mã của lớp phủ chỉ tải khi bấm nút (`next/dynamic`).
- **Dùng lại `/playground/test-game`:** lấy chung `inspect` và `readFrameEvent` của trang thử game. Trang thử game cũng chuyển sang dùng đúng khung của kệ (trước đây luôn bật `allow-same-origin`, kể cả với link trên Game9K) và có thêm cỡ Laptop 1440×900.

## G6 · Studio không còn người quản lý

Chủ dự án chọn phương án (b).

- **Database** (migration `20270120120000_studio_no_owner`, **đã áp** lên Supabase ngày 20/12/2026):
  - `Studio` có thêm `suspendedReason` (`NO_OWNER` hoặc `ADMIN`) và `suspendedAt`. ACTIVE thì cả hai trống; có CHECK.
  - Trigger ràng buộc `StudioMember_suspend_without_owner`, kiểm ở **cuối giao dịch**: studio ACTIVE không còn OWNER nào thì chuyển sang `SUSPENDED / NO_OWNER`. Chuyển quyền rồi rời đi trong cùng một giao dịch không bị tạm ngưng nhầm. Xoá hẳn studio thì bỏ qua.
  - Thường xảy ra khi người quản lý cuối cùng (và là thành viên cuối cùng) xoá tài khoản. Nếu còn thành viên khác, trigger cũ của `20261218100000` đã cho người vào sớm nhất làm chủ.
  - Studio đang SUSPENDED từ trước được ghi lý do `ADMIN`. Studio ACTIVE không có OWNER được chuyển sang `NO_OWNER` (hiện trên Supabase: 0 studio như vậy).
  - Không xoá dữ liệu nào. Hàm trong `app_private`, `SECURITY DEFINER`, `search_path` rỗng, thu hồi EXECUTE của PUBLIC; không cấp quyền cho anon/authenticated.
- **Game rời kệ:** `src/lib/catalog/studio.ts` chỉ coi game là đang chạy khi studio ACTIVE. Không đổi `CatalogGame.active`, nên khôi phục studio là game quay lại (tối đa 5 phút do bộ đệm; khôi phục từ trang quản trị thì xoá bộ đệm ngay). `/studio` cũng không hiện nút "Mở game" cho game của studio tạm ngưng.
- **Admin khôi phục:** mục **"Studio đang tạm ngưng"** trong tab Studio của trang quản trị (`GET /api/admin/studio/studios`, `POST /api/admin/studio/studios/{id}`). Studio không còn người quản lý cần một người quản lý mới: admin nhập tên người dùng, người này phải đủ 18 tuổi, không bị khoá và tham gia chưa quá 3 studio. Chỉ admin, tài khoản bị khoá bị chặn trước.
- **Người quản lý cuối cùng:** máy chủ và database đã chặn rời studio hay tự hạ quyền. Nay giao diện nói rõ lý do thay vì chỉ ẩn nút:
  - còn thành viên khác: "Bạn là người quản lý duy nhất… Hãy cho một thành viên khác làm chủ trước.";
  - chỉ có một mình: "Studio chỉ có mình bạn… Studio không còn ai quản lý sẽ tạm ngưng và game rời kệ; dữ liệu vẫn được giữ."
- **Không có nút xoá studio.**

## Việc nhỏ

| Mục (tài liệu 53) | Xác minh | Đã sửa |
| --- | --- | --- |
| Tên thật và tờ khai quyền lộ trong nội bộ studio | Đúng: `memberName` lấy `name` (tên thật từ OAuth) cho mọi thành viên; `/api/studio` trả tên pháp lý, quốc gia, người ký cho mọi thành viên; `GET /api/studio/submissions/{id}` trả cả tờ khai. | Thành viên thường chỉ thấy tên người dùng và không thấy mã tài khoản của người khác. Tờ khai chỉ trả cho người quản lý và chính người đã ký. Admin xem ở trang quản trị như cũ. |
| `/studio/rules` và phần tự kiểm link chỉ có tiếng Việt, tiếng Anh | Đúng, cả chip quy tắc và tên quy tắc ở trang quản trị. | Phần tự kiểm link chuyển sang `src/components/studio/copy.ts` và `copy-locales/`, được `check-page-copy` kiểm. 14 quy tắc có bản dịch trong cùng các file đó (`export const rules`), nên mỗi ngôn ngữ chỉ tải một lần (`useRuleText`). |
| Tài liệu 05 ghi G9K-1…13 | Đúng, cả tài liệu 26. | Sửa thành G9K-1…14. Tài liệu 05 thêm luật studio không người quản lý và quyền xem dữ liệu cá nhân, đúng như chủ dự án đã chọn. |
| Link chuyển hướng 302 về game9k.com lọt qua bước kiểm (N20) | Đúng: chỉ link đầu vào được kiểm. | `fetch-game.ts` kiểm `isGame9kHost` ở mọi bước chuyển hướng (cả tên máy chủ đang chạy). Báo cáo có `ownDomain`; nộp và gửi lại trả 400 `own_domain`; phần tự kiểm hiện "Phải sửa". |
| Khai năm sinh ở `/me/time` làm mất mã mời (N18) | Đúng: `StudioGate` dẫn tới `/me/time` không kèm trang cũ. | `StudioGate` gửi `?next=`; `/me/time` hiện nút "Quay lại trang trước" khi đã có năm sinh, chỉ theo đường dẫn trong site (`safeReturnPath`). Không sửa gì khác ở `/me/time`. |

## Ảnh chụp

| Màn | Điện thoại 390×844 | Laptop 1440×900 |
| --- | --- | --- |
| Xem trước ở `/studio/submit` | ![](anh/56-xem-truoc-390.webp) | ![](anh/56-xem-truoc-1440.webp) |
| Người quản lý cuối cùng ở `/studio` | ![](anh/56-quan-ly-cuoi-390.webp) | ![](anh/56-quan-ly-cuoi-1440.webp) |

Ảnh chụp trên máy không có database: phiên đăng nhập và dữ liệu studio được giả lập bằng Playwright, game là ví dụ `bubble-pop` phục vụ từ một tên miền giả.

## SQL đã áp

Chủ dự án đã duyệt. Phiên điều phối áp migration lên Supabase ngày 20/12/2026, đã ghi dòng `_prisma_migrations`; studio duy nhất vẫn ACTIVE.

- File: `prisma/migrations/20270120120000_studio_no_owner/migration.sql`
- SHA-256: `706c245259917acccb323b086b79a00ab42ceb2d8ea4652e330cc8addb7d2fe4`
- Test: `tools/db-test/studio_no_owner.test.sql`; `npm run test:db` đạt trên PGlite.
- Câu kiểm tra đã chạy trước khi áp (chỉ đọc):

```sql
SELECT count(*) FILTER (WHERE status = 'SUSPENDED') AS suspended_now,
       count(*) FILTER (WHERE status = 'ACTIVE' AND NOT EXISTS (
           SELECT 1 FROM "StudioMember" m WHERE m."studioId" = s.id AND m.role = 'OWNER')) AS will_be_no_owner
  FROM "Studio" s;
```

Ngày 20/12/2026 kết quả là 0 và 0 (1 studio, có người quản lý).

## Test

- `tests/player/studio-preview-orphan.test.ts`: khung xem trước giống kệ, lọc tin SDK theo origin, tự kiểm, N20, quyền xem dữ liệu cá nhân, khôi phục studio (chỉ admin), migration, N18, bản dịch quy tắc.
- `tools/db-test/studio_no_owner.test.sql`.
