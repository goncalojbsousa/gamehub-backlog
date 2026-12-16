# Nghiệp vụ Giai đoạn 2 · Mở cho studio game

Ngày: 16/12/2026. Căn cứ:

- Thiết kế đã duyệt: `docs/design/duyet-thiet-ke-v2.md` (E1–E4, F1).
- Nghiên cứu: `reports/Game9K tính năng và lan truyền.md`, mục “Studio cần lưu lượng chắc chắn” và “Công thức tuyển chọn”.
- Giai đoạn 1: `02-nghiep-vu-giai-doan-1.md`, `03-tien-do-giai-doan-1.md`.

Mục tiêu: studio game Việt Nam đưa được game lên Game9K, thấy số liệu thật, và (khi có doanh thu) nhận phần của mình đúng hạn.

Ký hiệu: **[mới]** là code mới; **[sửa]** là sửa code có sẵn.

---

## 0. Điều kiện trước khi mở

| Việc | Ai làm | Chặn phần nào |
|---|---|---|
| ~~Luật sư duyệt **Điều khoản studio**~~ | Chủ dự án chốt 16/12/2026: không chờ luật sư, làm theo quy trình của các cổng game quốc tế | (đã mở E1) |
| Số điện thoại đầu mối bản quyền (`COPYRIGHT_CONTACT_PHONE`) và báo đầu mối cho Cục Bản quyền tác giả (NĐ 17/2023, Điều 111) | Chủ dự án | Thủ tục khiếu nại bản quyền |
| Giấy chứng nhận và xác nhận thông báo phát hành game G2/G3/G4 (NĐ 147/2024, Điều 37, 48, 52) | Chủ dự án | Vận hành cổng game ở Việt Nam |
| Chọn cách trả tiền cho studio (chuyển khoản ngân hàng Việt Nam, kỳ tháng) | Chủ dự án | E4, chia doanh thu |
| Có nguồn doanh thu (quảng cáo có thưởng hoặc Plus) | Chủ dự án | Báo cáo doanh thu trong E2 |

Cổng studio mở cho mọi người từ 18 tuổi, không cần mã mời: game nào cũng qua kiểm tra trước khi người chơi thấy. Mã mời vẫn dùng được. Game9K chưa chia doanh thu; điều khoản ghi rõ việc này.

### 0.1 Vai trò mới

| Vai trò | Nhận biết | Được làm |
|---|---|---|
| **Thành viên studio** | `StudioMember` của một `Studio` đang `ACTIVE` | Nộp game, xem trạng thái và ghi chú duyệt, xem số liệu game của studio mình (E2). |
| **Chủ studio** | `StudioMember.role = OWNER` | Như thành viên, cộng: sửa thông tin studio, mời thành viên. |

Thành viên studio phải là người chơi đã đăng nhập và **đủ 18 tuổi** theo `User.birthYear`.

---

## E1 · Cổng studio: nộp game `/studio` — [mới]

### Mở studio

1. Người từ 18 tuổi đăng nhập, mở `/studio`, nhập tên studio và email liên hệ. Hệ thống tạo `Studio` và gắn người nhập làm `OWNER`.
2. Mã mời là tuỳ chọn: quản trị tạo trong tab “Studio” của `/admin`, 8 ký tự, hết hạn sau 30 ngày, dùng một lần. Server chỉ lưu SHA-256 của mã.
3. Mỗi người thuộc tối đa 3 studio. Mỗi studio có tối đa 5 game đang chờ kiểm tra.

### Điều khoản và bản khai quyền

Mỗi lần gửi hoặc gửi lại, studio ký điều khoản (`/studio/terms`, phiên bản `STUDIO_TERMS_VERSION`) và một bản khai. Mỗi chữ ký là một dòng riêng trong `SubmissionDeclaration`, không sửa. Đổi nội dung điều khoản thì phải đổi phiên bản.

| Mục khai | Ràng buộc | Cổng khác cũng yêu cầu |
|---|---|---|
| Căn cứ: tự làm, được cho phép, mã nguồn mở | Được cho phép: cần link văn bản. Mã nguồn mở: cần tên giấy phép và link mã nguồn; không nhận NC, ND | Poki, itch.io, F-Droid, Flathub |
| Hình, âm thanh, phông, thư viện của người khác | Bắt buộc, ghi “Không có” nếu không dùng | Poki, CrazyGames, F-Droid |
| Dùng AI | Không, một phần, phần lớn; có dùng thì ghi công cụ | Poki, Flathub |
| Thu thập dữ liệu người chơi | Có thì cần link chính sách quyền riêng tư | Poki, CrazyGames |
| Tên pháp lý, quốc gia, người ký; không vướng độc quyền; đồng ý điều khoản | Bắt buộc | Poki, CrazyGames, itch.io |

Game mã nguồn mở hiện tên giấy phép và link mã nguồn ở trang chơi. Văn bản cho phép chỉ quản trị thấy. Lượt nộp chưa có bản khai thì không duyệt được.

Điều khoản chính: không độc quyền, studio giữ bản quyền, rút game bất cứ lúc nào (Poki mặc định độc quyền web 5 năm; CrazyGames và itch.io không độc quyền).

### Rút game

Chủ studio bấm “Rút game”: lượt nộp sang `WITHDRAWN`, game đang chạy ngừng hiện ngay. Muốn đưa lên lại thì gửi từ đầu.

### Khiếu nại bản quyền (NĐ 17/2023, Điều 111–114)

Trang `/copyright`, không cần tài khoản, nhận khiếu nại với mọi game. Hàng chờ ở đầu tab “Studio” của `/admin`, việc gấp nhất lên đầu.

```
RECEIVED → HIDDEN (trong 72 giờ) → REMOVED (10 ngày làm việc không có phản đối)
                                 → RESTORED (có phản đối; trong 72 giờ)
         → REJECTED (hồ sơ không đủ)
Văn bản của toà án, cơ quan: → REMOVED ở mọi bước (trong 24 giờ)
```

Studio thấy khiếu nại và gửi một phản đối có chữ ký ở `/studio`; không thấy email, điện thoại, địa chỉ, số giấy tờ của bên khiếu nại. Hệ thống chưa tự gửi email: quản trị bấm “Soạn email” để báo hai bên.

### Nộp game

Form `/studio/submit`:

| Trường | Ràng buộc |
|---|---|
| Tên game | 2–80 ký tự |
| Link chơi | `https://`, mở được trong khung nhúng |
| Danh mục | Một trong các danh mục của `/play` (trừ Bài) |
| Mô tả ngắn | 20–500 ký tự, tiếng Việt |
| Độ tuổi | ALL, 12+, 16+, 18+ |
| Kỹ năng chính | Một trong 6 kỹ năng, hoặc không có |
| Hướng màn hình | Dọc, ngang, cả hai |
| Gửi điểm qua SDK | Có / không |
| 4 cổng tự khai | Đánh dấu cả 4 mới nộp được (xem dưới) |

**4 cổng studio tự khai** (đội Game9K kiểm lại ở bước QA):

1. **Pháp lý và nội dung:** không cờ bạc, không game bài, không giải thưởng quy ra tiền.
2. **An toàn:** không chat mở với người lạ; không SDK theo dõi khi người chơi chưa đồng ý.
3. **Công bằng:** không quảng cáo trước lần chơi đầu, không quảng cáo chen giữa màn; không loot box trả tiền.
4. **Kỹ thuật:** tải xong trong 5 giây trên điện thoại Android tầm trung qua 4G; chơi được trên điện thoại.

### Trạng thái một lượt nộp

```
SUBMITTED → IN_QA → APPROVED (sang E2 thử nghiệm mềm)
                  → CHANGES (cần sửa, nộp lại được)
                  → REJECTED (từ chối; được nộp lại 1 lần)
```

- Cam kết QA trong **5 ngày làm việc**. `/studio` hiện số ngày đã chờ.
- `CHANGES` và `REJECTED` bắt buộc có **ghi chú bằng văn bản**; studio thấy ghi chú này.
- Mỗi game được nộp lại **tối đa 1 lần** sau `REJECTED`. Sau `CHANGES`, studio sửa rồi gửi lại, không giới hạn.
- Mọi thao tác của quản trị ghi vào nhật ký quản trị.

### Màn của quản trị

Tab “Studio” trong `/admin`: tạo mã mời, danh sách lượt nộp theo trạng thái (cũ nhất trước), và các nút Nhận QA, Yêu cầu sửa, Từ chối, Duyệt.

---

## E2 · Thử nghiệm mềm và bảng số liệu studio — [mới]

- Game được duyệt vào kho với trạng thái `TRIAL` trong `GameCuration`, cùng cơ chế với game có sẵn.
- Thử nghiệm mềm **14 ngày**: game nhận 10–15% suất hiển thị dành cho game đang thử (A1).
- Bảng số liệu `/studio/games/[id]`: lượt tải, tỷ lệ tải dưới 5 giây (T), lượt chơi, thời gian chơi trung bình, D1, số lượt chia sẻ. Mỗi chỉ số kèm **trung vị thể loại**. Không hiện số của game khác.
- Kết thúc thử nghiệm: hệ thống đề xuất kệ theo Q (≥ 65 lên kệ, 50–64 thử thêm 30 ngày, < 50 trả về kèm báo cáo). Quản trị quyết định ở tab “Duyệt game”.

Cần thêm: kho game đọc từ database ngoài file JSON có sẵn, để game của studio chơi được trên `/play/[id]`.

## E3 · Chấm tuyển chọn — [sửa]

- Thêm 4 cổng vào bước QA: quản trị đánh dấu từng cổng đạt hay trượt trên thẻ lượt nộp ở tab “Studio” (nơi QA diễn ra). Chỉ duyệt được khi cả 4 đạt; cổng trượt hiện cho studio cùng ghi chú. Gửi lại thì chấm lại từ đầu.
- Sau 3 tháng có dữ liệu: hồi quy trọng số Q theo D30 (đã chốt trong thiết kế v2).

## E4 · Launchpad — [mới, sau khi có Điều khoản studio]

- Điểm bật đèn xanh G = 0,30·Vui khi playtest + 0,20·Khoảng trống kệ + 0,20·D thiết kế + 0,15·S thiết kế + 0,15·Thành tích đội. Cấp vốn khi G ≥ 70.
- Giải ngân theo mốc M0–M3. Ngưỡng ở mỗi mốc là **phân vị trong thể loại**, không dùng cổng KPI cũ (D1 ≥ 38%…).
- Công bố công thức chi trả; studio giữ IP.

## F1 · Gói Game9K Plus — [mới, khi đủ người chơi quay lại hằng tuần]

- Bỏ quảng cáo và giữ lịch sử đầy đủ. **Không** khóa tính năng tiến bộ cốt lõi, **không** bán ngày nghỉ chuỗi.
- Thử giá 29.000–49.000 đ/tháng. Thanh toán qua MoMo, ZaloPay hoặc VNPay.

## Thông báo đẩy — [mới]

- Chỉ khi người chơi tự bật. Một thông báo mỗi ngày cho thử thách hằng ngày, lúc 19:00 giờ Việt Nam.
- Không gửi cho tài khoản dưới 18 tuổi sau 22:00.

---

## Thứ tự làm

1. E1 cổng studio.
2. Kho game đọc từ database, rồi E2 thử nghiệm mềm và bảng số liệu.
3. E3 cổng trong tab “Duyệt game”.
4. Thông báo đẩy.
5. E4 và F1 khi các điều kiện ở mục 0 xong.

---

## Tiến độ

| Việc | Trạng thái | Ghi chú |
|---|---|---|
| E1 cổng studio | **Xong** (16/12/2026) | Migration `20261216130000_studio_portal` (4 bảng `Studio`, `StudioMember`, `StudioInvite`, `GameSubmission`, RLS bật) đã áp lên Supabase. Trang `/studio`, `/studio/submit`; tab “Studio” trong `/admin`; link “Dành cho studio game” ở chân trang. Mã mời lưu SHA-256 với tiền tố riêng, nên mã nhóm bạn không mở được studio. Game `APPROVED` chưa tự vào kho: cần bước 2 (kho game đọc từ database). |
| Kho game từ database, E2 | **Xong** (16/12/2026) | Migration `20261216140000_studio_catalog` (bảng `CatalogGame`, ảnh bìa và `gameSlug` cho lượt nộp, hàm `app_private.game_raw_stats`) đã áp lên Supabase. Bấm “Duyệt” tạo game `st-xxxxxxxx` trong kho kèm dòng `GameCuration` TRIAL 14 ngày; game có ở `/play`, `/play/[id]`, tìm kiếm, kệ “Mới lên kệ” và Q đêm. Bảng số liệu `/studio/games/[slug]`: 7 chỉ số 14 ngày, mỗi chỉ số kèm trung vị thể loại (chỉ hiện khi có ít nhất 3 game khác có số liệu). Tab “Duyệt game” đưa game studio hết hạn thử lên đầu kèm gợi ý theo Q. Suất hiển thị: 3 vị trí khám phá trên 24 của mỗi kệ (12,5%) dành trước cho game đang thử, rồi mới đến game Q ≥ 65. |
| E3 cổng QA | **Xong** (16/12/2026) | Migration `20261216150000_qa_gates` (cột `qaGates`, ràng buộc APPROVED cần cả 4 `pass`) đã áp lên Supabase. Hồi quy trọng số Q theo D30 làm sau 3 tháng có dữ liệu. |
| Thông báo đẩy | Xong (chờ khóa VAPID) | Bảng PushSubscription, `/api/push`, cron `/api/cron/daily-push` 12:00 UTC (19:00 giờ VN), công tắc ở `/daily`, mặc định tắt. Không gửi cho trẻ vị thành niên từ 22:00 đến 06:00. Chủ dự án cần đặt `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` trên Vercel. |
| Game studio ở mọi nơi | Xong | Thử thách ngày (chỉ chọn game đang mở được), trang chia sẻ và ảnh xem trước, lịch sự kiện, bảng bạn bè, ghim kỷ lục, gợi ý kỹ năng, tổng kết tuần/năm, giờ chơi, `/search`, `/games` đều nhận game studio. Game studio đã gỡ vẫn hiện đúng tên trong lịch sử. |
| Điều khoản studio, khai quyền, rút game, khiếu nại bản quyền | **Xong** (16/12/2026) | Migration `20261217130000_studio_legal` (bảng `SubmissionDeclaration`, `CopyrightClaim`; trạng thái `WITHDRAWN`; giấy phép và link mã nguồn của game) đã áp lên Supabase. |
| Thành viên studio (§0.1) | **Xong** (16/12/2026) | Migration `20261218100000_studio_members` đã áp lên Supabase: bảng `StudioMemberInvite` (mã một lần, tối đa 30 ngày, chỉ lưu SHA-256 với tiền tố `g9k-studio-member:`), trigger hoãn đến cuối giao dịch giữ mỗi studio còn người thì còn ít nhất một chủ; xoá tài khoản không bao giờ bị chặn: nếu đó là chủ duy nhất, người vào studio lâu nhất được lên làm chủ trước. Chủ sửa tên và email liên hệ, tạo mã mời 7 ngày (tối đa 5 mã mở, 10 người mỗi studio), thu hồi mã, cho làm chủ hoặc thôi làm chủ, mời ra. Thành viên tự rời; chủ cuối cùng không rời được. Người nhận vào bằng `/studio?join=MÃ`, cần đăng nhập, đủ 18 tuổi, chưa quá 3 studio. Danh sách thành viên chỉ hiện tên hiển thị, không hiện email. |
| E4, F1 | Chưa làm | Chờ mục 0. |
