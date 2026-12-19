# 36 · Nhà tài trợ đứng tên sự kiện theo mùa

Ngày viết: 19/12/2026. Áp dụng cho trang sự kiện: `/events`, `/events/christmas-season` (Đêm Giáng Sinh), `/events/christmas-2026` (Mùa Giáng Sinh 2026), `/events/lunar-new-year-2027` và các sự kiện theo mùa sau này.

## 1. Nhà tài trợ được gì

Nhà tài trợ **chỉ đứng tên** sự kiện. Người chơi thấy một khối nhỏ, lịch sự ở **cuối** trang sự kiện:

> **Đồng hành cùng sự kiện**
> [logo nhỏ] Tên nhà tài trợ — dòng cảm ơn ngắn
> Nhà tài trợ chỉ đứng tên sự kiện: không giải thưởng, không mất phí, không cá cược.
> Nhà tài trợ không nhận dữ liệu người chơi và không ảnh hưởng tới luật chơi hay bảng xếp hạng.

| Được | Không được |
| --- | --- |
| Tên (2–60 ký tự) | Popup, banner nổi, quảng cáo chen vào lúc đang chơi |
| Logo nhỏ 40×40 px (PNG, WebP, JPEG; tối đa 64 KB), phục vụ từ Game9K | Logo hay ảnh tải từ máy chủ của nhà tài trợ; SVG; ảnh động |
| Dòng cảm ơn ngắn (tối đa 120 ký tự) | Hứa quà, giải thưởng, khuyến mãi, mã giảm giá, kêu gọi mua hàng |
| Một liên kết https tuỳ chọn, mở tab mới, `rel="sponsored noopener noreferrer"`, không gửi trang nguồn | Tham số theo dõi (utm_…, fbclid, gclid… bị bỏ khi lưu), pixel, mã theo dõi, cookie của bên thứ ba |
| Đứng tên tối đa **3** nhà tài trợ cho một sự kiện | Đổi luật, thử thách, điểm, huy hiệu hay bảng xếp hạng; chọn game của sự kiện |
| | Nhận bất kỳ dữ liệu người chơi nào (tên, email, nhóm, điểm, số lượt bấm) |
| | Khối trên trang chơi game (`/play/...`), trong game, trong thông báo đẩy |

Khối không hiện gì khi sự kiện chưa có nhà tài trợ được duyệt, kể cả khi bảng trong database chưa có.

Luật nền: `docs/quy-tac/02-noi-dung-an-toan.md` (A1–A3, A7; "Sự kiện ghi rõ: không giải thưởng tiền, không mất phí, không cá cược"). Thông điệp mùa lễ (A6) không đổi vì có nhà tài trợ.

## 2. Ngành loại trừ (không bao giờ nhận)

Danh sách này nằm trong mã (`EXCLUDED_INDUSTRIES` ở `src/lib/sponsors/rules.ts`), hiện ngay trên trang quản trị, và các ngành này **không có** trong danh sách ngành chọn được nên database không lưu được (CHECK `EventSponsor_industry_check`).

- Cờ bạc, casino, game bài, lô đề, xổ số
- Cá cược, nhà cái, dự đoán tỷ số ăn tiền
- Rượu, bia, đồ uống có cồn
- Thuốc lá, thuốc lá điện tử, vape
- Tiền mã hoá, NFT, token, sàn giao dịch, play-to-earn
- Vay tiêu dùng, cho vay nhanh, cầm đồ, mua trước trả sau
- Nội dung người lớn, hẹn hò
- Vũ khí

Áp dụng cả với **công ty mẹ** hay thương hiệu chính thuộc một ngành trên, kể cả khi đứng tên bằng thương hiệu phụ (ví dụ: nước ngọt của một hãng bia).

Ngành được nhận: công nghệ và thiết bị chơi game; giáo dục; sách, đồ chơi, văn phòng phẩm; thực phẩm và đồ uống không cồn; bán lẻ, thời trang; viễn thông; du lịch, văn hoá, nghệ thuật; thể thao, sức khoẻ; tổ chức phi lợi nhuận; cửa hàng địa phương; ngành khác (ghi rõ trong ghi chú duyệt).

## 3. Quy trình duyệt

1. Admin mở **`/admin/sponsors`** (nút "Nhà tài trợ" trên trang quản trị), chọn sự kiện, nhập tên, ngành, dòng cảm ơn, liên kết, logo (tải lên, hoặc đặt tệp vào `public/sponsors/` trong repo rồi ghi `/sponsors/<tên>.png`). Bấm **Thêm (chờ duyệt)**: nhà tài trợ ở trạng thái `PENDING`, người chơi chưa thấy.
2. Người duyệt kiểm tra:
   - ngành thật của nhà tài trợ và công ty mẹ không thuộc mục 2;
   - tên, dòng cảm ơn, liên kết không hứa quà hay giải thưởng; trang đích phù hợp trẻ em, không có cờ bạc hay vay tiền;
   - logo đúng thương hiệu, không gây hiểu lầm, nhìn rõ trên nền sáng và tối;
   - có thoả thuận (email hay hợp đồng) ghi rõ: chỉ đứng tên, không nhận dữ liệu người chơi, không đòi đổi luật.
3. Đánh dấu ô **"Đã kiểm…"** rồi bấm **Duyệt và hiện**. Máy chủ từ chối duyệt khi chưa đánh dấu, hoặc khi tên, dòng cảm ơn, liên kết có từ gợi ngành loại trừ hay giải thưởng (`redFlags`: casino, nhà cái, bia hơi, crypto, NFT, vay nhanh, trúng thưởng, giveaway…). Database cũng từ chối duyệt khi thiếu dấu kiểm và khi sự kiện đã có 3 nhà tài trợ đang hiện.
4. Trang sự kiện cập nhật ngay sau khi duyệt (làm mới trang tĩnh); chậm nhất 10 phút.
5. **Sửa** tên, dòng cảm ơn, liên kết, logo, ngành hay sự kiện của một nhà tài trợ đã duyệt: database tự đưa về `PENDING`, phải duyệt lại. Đổi thứ tự không cần duyệt lại.
6. **Ẩn** khi hết thoả thuận hoặc có phản ánh; **Từ chối** kèm ghi chú (chỉ admin thấy); **Xoá** khi nhập nhầm. Mọi thao tác ghi vào nhật ký quản trị (`SPONSOR_CREATED`, `SPONSOR_APPROVED`, `SPONSOR_HIDDEN`, `SPONSOR_REJECTED`, `SPONSOR_EDITED`, `SPONSOR_DELETED`).

## 4. Dữ liệu và quyền riêng tư

- Bảng `EventSponsor` (migration `prisma/migrations/20270115120000_event_sponsors/migration.sql`) **không có cột nào về người chơi**. RLS bật, không cấp quyền cho `anon`, `authenticated`; đọc và ghi chỉ qua máy chủ.
- Logo tải lên lưu trong bảng và phục vụ qua `/api/sponsors/<id>/logo` (chỉ nhà tài trợ đã duyệt mới công khai; kiểu ảnh đọc từ byte đầu tệp; `Content-Security-Policy: sandbox`). Không có ảnh hay script nào tải từ bên ngoài.
- Game9K không đếm lượt bấm vào liên kết nhà tài trợ và không gửi báo cáo người chơi cho nhà tài trợ. Nếu sau này cần báo cáo, chỉ được là số tổng của cả trang sự kiện (lượt xem trang), không theo người, và phải được chủ dự án duyệt trước.

## 5. Mã

| Phần | Tệp |
| --- | --- |
| Luật (ngành, liên kết, logo, từ cảnh báo) | `src/lib/sponsors/rules.ts` |
| Đọc cho trang sự kiện (trả `[]` khi lỗi hay chưa có bảng) | `src/lib/sponsors/server.ts` |
| API quản trị | `src/app/api/admin/sponsors/route.ts`, `src/app/api/admin/sponsors/[id]/route.ts`, `src/lib/sponsors/admin.ts` |
| Logo | `src/app/api/sponsors/[id]/logo/route.ts`, `public/sponsors/` |
| Trang quản trị | `src/app/admin/sponsors/` |
| Khối trên trang sự kiện | `src/components/events/event-sponsors.tsx`, `src/app/events/hub-sponsors.tsx` |
| Chữ 12 ngôn ngữ | `src/app/events/copy.ts`, `src/app/events/copy-locales/` |
| Test | `tests/player/event-sponsors.test.ts`, `tools/db-test/event_sponsors.test.sql` |

Tên và dòng cảm ơn của nhà tài trợ hiện đúng như nhà tài trợ viết (không dịch); phần chữ của Game9K quanh khối có đủ 12 ngôn ngữ. Trang quản trị chỉ có tiếng Việt, như `/admin/planets`.
