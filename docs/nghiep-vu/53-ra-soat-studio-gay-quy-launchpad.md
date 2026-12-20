# 53 · Rà soát luồng studio, gây quỹ và launchpad

Ngày: 20/12/2026. Nhánh `claude/review-studio-launchpad`. Chủ dự án yêu cầu: "Rà soát lại các luồng studio, funding, launchpad".

## Kết quả chính

- **Không có lỗ hổng nghiêm trọng giữa các studio.** Studio A không đọc, sửa, rút hay nhắn tin được vào bài nộp của studio B. Lý do: mọi API đều lấy `studioId` từ chính bản ghi, rồi mới kiểm vai trò bằng `studioRole`.
- **Lỗi nặng nhất nằm ở khu tiến sĩ, đã sửa.** Trước đây một tiến sĩ hạng thấp, hoặc người thuộc chính studio của game, có thể:
  - xoá chữ ký trên phiếu xác nhận;
  - thêm bằng chứng và ký cổng G1–G4 cho game của mình.
- **Tiền và tuổi:** không trang nào hứa lãi, cổ phần, hoàn vốn hay token, không có cơ chế may rủi, không có dark pattern. Người dưới 18 tuổi đã bị chặn ở API. Nay database cũng chặn, bằng một migration mới **chưa áp**.
- **Ngõ cụt lớn nhất là chuyện sản phẩm:** game đã lên kệ không gửi được bản mới (mục G1). **Đã làm** ở tài liệu 54.

## Cách rà

- **Đọc code:** toàn bộ API và trang của studio, launchpad, /support, nhà tài trợ, khu tiến sĩ, cùng các migration liên quan.
- **Chụp và đo màn hình** ở 390×844 và 1440×900, với tài khoản chưa đăng nhập:
  - không trang nào tràn ngang;
  - không ô nhập nào có chữ nhỏ hơn 16px;
  - không trang nào có lỗi JavaScript.
- **Chạy kiểm tra:**
  - `node --import tsx tools/i18n/check-page-copy.mjs`
  - `npm run test:db` (PGlite)
  - `npm run test:player`
- **Chưa xem được** các màn cần đăng nhập (studio có game, bảng QA, launchpad có kế hoạch), vì máy thử không có database. Các màn này mới chỉ được rà qua code.

Mức độ: **Nghiêm trọng** (sai quyền, sai luật, mất dữ liệu) · **Nên sửa** (ngõ cụt, báo lỗi sai, thiếu chốt) · **Gợi ý**.

## Ảnh chụp

| Trang | Điện thoại 390 | Laptop 1440 |
| --- | --- | --- |
| `/studio` | ![](anh/53-studio-390.webp) | ![](anh/53-studio-1440.webp) |
| `/studio/submit` | ![](anh/53-studio-nop-game-390.webp) | ![](anh/53-studio-nop-game-1440.webp) |
| `/studio/rules` | ![](anh/53-studio-quy-tac-390.webp) | ![](anh/53-studio-quy-tac-1440.webp) |
| `/studio/launchpad` | ![](anh/53-studio-ke-hoach-390.webp) | ![](anh/53-studio-ke-hoach-1440.webp) |
| `/launchpad` | ![](anh/53-launchpad-390.webp) | ![](anh/53-launchpad-1440.webp) |
| `/support` | ![](anh/53-ung-ho-390.webp) | ![](anh/53-ung-ho-1440.webp) |

## Phát hiện và trạng thái

### Nghiêm trọng

| # | Phát hiện | Chỗ | Cách tái hiện | Trạng thái |
| --- | --- | --- | --- | --- |
| S1 | Tiến sĩ nào cũng xoá được mọi chữ ký của phiếu xác nhận, kể cả hạng F2 hay người thuộc studio của game. Hàm `askChanges` chỉ kiểm "là tiến sĩ". | `src/lib/expert/server.ts` (`askChanges`) | Tiến sĩ F2 gửi `POST /api/admin/expert/verifications/{id}` với `{action:"changes"}` vào phiếu của studio khác. Phiếu về CHANGES và chữ ký bị xoá. | **Đã sửa.** Chỉ admin hoặc F1 được làm. Ai thuộc studio của game thì bị chặn (`conflict`). |
| S2 | Cổng G1–G4 không kiểm xung đột lợi ích. Tiến sĩ F1 là thành viên studio X thêm được bằng chứng, đánh dấu bằng chứng OK và ký phía tiến sĩ cho chính game của X. | `src/lib/expert/server.ts` (`gateAction`) | `POST /api/admin/expert/gates/{id}` với `{action:"approve"}` trên cổng game của studio mình. | **Đã sửa.** `hasConflict` chạy trước mọi thao tác, trừ "đã trả tiền" (chỉ admin). |

### Nên sửa

| # | Phát hiện | Chỗ | Trạng thái |
| --- | --- | --- | --- |
| N1 | Tài khoản bị khoá vẫn **đọc** được khu tiến sĩ (`/expert`, `GET /api/admin/expert/**`); chỉ thao tác ghi bị chặn. | `src/lib/expert/auth.ts` (`currentViewer`) | **Đã sửa.** Tài khoản bị khoá được coi như chưa đăng nhập. |
| N2 | Admin vẫn duyệt được game của studio đang tạm ngưng: game lên kệ mà không ai trả lời người chơi hay khiếu nại. | `src/app/api/admin/studio/submissions/[id]/route.ts` | **Đã sửa.** API trả 409 `studio_suspended`, có câu báo đủ 12 ngôn ngữ. |
| N3 | Ở luồng Phản hồi, mọi lỗi khác 429 đều hiện "Game đã rút nên không gửi thêm tin được", kể cả khi hết phiên đăng nhập, tin quá dài hay lỗi máy chủ. | `src/components/studio/submission-thread.tsx` | **Đã sửa.** 409 mới hiện "đã rút". 400, 401, 403, 404 có câu riêng. |
| N4 | Rút game hoặc phản đối khiếu nại khi không còn được phép đều hiện "Lượt nộp này không gửi lại được nữa", sai ngữ cảnh. | `withdraw/route.ts`, `claims/[id]/route.ts`, `studio-shared.tsx` | **Đã sửa.** Hai mã riêng (`withdraw_locked`, `claim_locked`), mỗi mã một câu. `Unauthorized`, `Forbidden`, `Not found` cũng có câu riêng thay cho "Có trục trặc nhỏ". |
| N5 | Gửi lại bài không bị tính vào giới hạn 5 bài chờ kiểm tra. | `src/app/api/studio/submissions/[id]/route.ts` | **Đã sửa.** Gửi lại cũng bị chặn khi đã có 5 bài chờ. |
| N6 | Giới hạn 20 tin mỗi ngày bị vượt khi gửi song song. Ngoài ra, kết luận QA và lần gửi lại cũng bị tính vào 20 tin này. | `src/lib/studio/messages.ts` | **Đã sửa.** Đếm và ghi nằm trong cùng một khoá theo bài nộp (`pg_advisory_xact_lock`). Chỉ đếm tin `NOTE`. |
| N7 | Không có giới hạn số lần thử khi đoán mã mời ở `POST /api/studio/join` và `POST /api/studio`. | hai route trên | **Đã sửa.** Dùng cùng giới hạn theo IP như `/api/studio/check`. |
| N8 | Game đã duyệt nhưng bị ẩn (khiếu nại, quyết định dừng, đội gỡ) vẫn hiện nút "Mở game", dẫn tới trang trống. | `src/lib/studio/server.ts`, `studio-view.tsx` | **Đã sửa.** Thêm trường `live`. Game không còn trên kệ hiện nhãn "Đang không hiện trên kệ". |
| N9 | Nút Gửi ở `/studio/submit` bị khoá mà không nói lý do (thiếu 4 cam kết, ô quyền hoặc giấy phép). Nộp xong không có câu xác nhận nào. | `src/app/studio/submit/submit-view.tsx`, `studio-view.tsx` | **Đã sửa.** Dưới nút có dòng giải thích. Sau khi nộp, `/studio` báo "Đã gửi game… tối đa 5 ngày làm việc". |
| N10 | Bảng QA trên điện thoại: chữ ô nhập 14px (iPhone tự phóng to), nút Đạt/Trượt cao khoảng 22px, nút lọc và chọn quy tắc dưới 44px. "Duyệt" và "Từ chối" không hỏi lại. Khi người khác xử lý trước (`bad_state`), bảng chỉ báo lỗi chung và không tải lại. | `src/components/admin/studio-panel.tsx` | **Đã sửa.** Chữ 16px và nút 44px trên điện thoại. Hỏi lại trước khi duyệt hoặc từ chối. `bad_state` có câu riêng và tự tải lại danh sách. |
| N11 | Bộ lọc nhà tài trợ để lọt tên thương hiệu thuộc ngành cấm: Bet365, 188BET, W88, Fun88, 1xBet, Vietlott, Binance, OKX, Heineken, Bia Sài Gòn, FE Credit, Home Credit, Kredivo. | `src/lib/sponsors/rules.ts` (`redFlags`) | **Đã sửa.** Thêm danh sách thương hiệu, so cả khi chữ dính liền (`fecredit`, `bet365`), và mẫu chữ dính số (`188bet`, `w88`). Các tên vô hại trong test cũ vẫn qua. |
| N12 | Nhà tài trợ "Ngành khác" duyệt được mà không cần ghi chú, trái với luật ở tài liệu 36. | `src/lib/sponsors/rules.ts`, `admin.ts` | **Đã sửa** ở máy chủ: cần ghi chú duyệt từ 10 ký tự. Chưa chốt ở DB, vì máy chủ là đường ghi duy nhất. |
| N13 | Logo động (APNG, WebP động) lọt qua, trong khi tài liệu 36 cấm ảnh động. | `src/lib/sponsors/rules.ts`, `admin.ts` | **Đã sửa.** `isAnimatedLogo` đọc chunk `acTL`, `ANIM`/`ANMF` và cờ động của `VP8X`. |
| N14 | DB không chặn người dưới 18 (hoặc chưa khai năm sinh) có mức ủng hộ hay đăng ký chơi thử. Người đã chọn mức rồi sửa năm sinh xuống dưới 18 vẫn được tính trong tổng studio thấy. | `RoundSupport` | **Đã viết migration, chưa áp** (xem mục SQL). |
| N15 | Admin mở được kế hoạch launchpad khi mốc đã quá hạn (kế hoạch chờ duyệt lâu). | `src/app/api/admin/launchpad/[id]/route.ts` | **Đã sửa.** Trả `dates`; admin chọn "Yêu cầu sửa" để studio đặt lại ngày. |
| N16 | Ở `/launchpad/[id]`, khi tải lựa chọn ủng hộ bị lỗi thì cả khối "Bạn muốn phiên bản này?" biến mất mà không báo gì. | `src/app/launchpad/[id]/round-view.tsx` | **Đã sửa.** Có câu báo đủ 12 ngôn ngữ. |
| N17 | `/expert` và `/admin/expert` chuyển tới trang đăng nhập không kèm `callbackUrl`, nên đăng nhập xong không quay lại. | hai `page.tsx` | **Đã sửa.** |
| N18 | Người mở link `?join=MÃ` mà chưa khai năm sinh được đưa tới `/me/time`. Trang đó không có `next`, nên khai xong là mất mã mời. | `src/app/studio/studio-shared.tsx` (`StudioGate`) | **Đã sửa** ([tài liệu 56](56-xem-truoc-va-studio-khong-nguoi-quan-ly.md)): `/me/time?next=…`, khi đã khai thì hiện nút "Quay lại trang trước". |
| N19 | Chủ studio đứng một mình không rời được studio và cũng không xoá được studio. Khi người đó xoá tài khoản, studio còn 0 thành viên nhưng vẫn ACTIVE, game vẫn ở trên kệ. | `members.ts`, trigger ở `20261218100000` | **Đã làm** phương án (b), xem G6 và [tài liệu 56](56-xem-truoc-va-studio-khong-nguoi-quan-ly.md). Migration `20270120120000_studio_no_owner` đã áp (20/12/2026). |
| N20 | Chặn tên miền Game9K chỉ kiểm link đầu vào. Link ngoài chuyển hướng 302 về game9k.com vẫn qua bước kiểm. | `src/lib/studio/fetch-game.ts` | **Đã sửa** ([tài liệu 56](56-xem-truoc-va-studio-khong-nguoi-quan-ly.md)): kiểm mọi bước chuyển hướng; nộp hay gửi lại trả `own_domain`. |

### Gợi ý (nhỏ)

- **Đã làm:**
  - Chip quy tắc G9K cao 44px (trước là 36px).
  - `/support` được đưa vào `check-page-copy` (trước bị bỏ sót vì kiểu `SupportCopy`).
- **Chưa làm:**
  - Câu chữ:
    - ~~Phần máy tự kiểm tra link (`game-scan.tsx`), chip quy tắc, `/studio/rules` và tên quy tắc ở trang quản trị chỉ có tiếng Việt và tiếng Anh.~~ **Đã dịch đủ 12 ngôn ngữ** (tài liệu 56).
    - Tiêu đề `<title>` của các trang con studio viết cứng tiếng Việt.
    - Đơn vị `' s'` và `' min'` viết cứng ở `studio-expert.tsx`.
    - Vượt hạn gửi mã ký báo "không hợp lệ" thay vì "quá nhiều lần".
  - Giao diện:
    - Câu "Đã mở studio" nằm cuối trang, xa nút bấm.
    - Rút game dùng `window.confirm`, có thể bị chặn trong trình duyệt nhúng của Zalo hoặc Facebook.
    - Studio bị tạm ngưng không thấy lý do hay cách liên hệ.
    - Trên điện thoại, danh sách "Game cần có" ở `/studio/submit` bị ẩn.
  - Dữ liệu cá nhân trong nội bộ studio:
    - Thành viên thường thấy `userId` của người khác, email liên hệ và toàn bộ tờ khai quyền.
    - Tên hiển thị lấy `username || name`, mà `name` thường là tên thật từ OAuth.
    - Nên: chỉ chủ studio xem tờ khai; tên hiển thị chỉ dùng `username`.
    - **Đã làm** (tài liệu 56): thành viên thường chỉ thấy tên người dùng, không thấy mã tài khoản của người khác; tờ khai chỉ cho người quản lý và người đã ký.
  - Thành viên thường ký được phản đối khiếu nại bản quyền thay studio. Nên chỉ để chủ studio làm.
  - `cleanRuleCodes` vẫn nhận quy tắc đã ngừng dùng (hiện chưa có quy tắc nào ngừng).
  - Neo `#G9K-7` viết hoa, trái quy tắc neo chữ thường. Có thể thêm `id` chữ thường song song và giữ neo cũ.
  - Slug game `st-xxxxxxxx` không nói gì về game, kém cho SEO.
  - Logo đã duyệt được cache CDN 7 ngày, nên sau khi ẩn vẫn có thể còn hiện tới 7 ngày. Nên hạ xuống 1 ngày.
  - DB chưa chốt các luật kế hoạch launchpad: tổng phần trăm bằng 100, thứ tự hạn, thứ tự đạt mốc. Hiện chỉ có zod và API kiểm.
  - Vòng launchpad lấy quyền theo `studioId` lúc tạo. Nếu game chuyển sang studio khác, nên kiểm thêm `game.studioId`.
  - Nút "Tắt tuyết rơi" ở `/events/christmas-2026` cao 36px, và logo "Về trang chủ" ở thanh trên cao 32px. Hai chỗ này dùng chung toàn trang, ngoài phạm vi.
  - Tài liệu lệch code:
    - ~~`docs/quy-tac/05` và tài liệu 26 ghi G9K-1…13, code đã có G9K-14.~~ **Đã sửa** thành G9K-1…14.
    - `05` ghi "nộp theo lời mời", nhưng code để mã mời là tuỳ chọn.
    - Bộ luật đã duyệt nên tôi không tự sửa.

### Đã kiểm, thấy ổn

- **Phân quyền studio:**
  - Mọi route ghi đều có `refuseBanned` và `requireStudioUser`, tức là đã đăng nhập, không bị khoá, đủ 18 tuổi.
  - Chỉ chủ studio sửa studio, tạo hoặc thu hồi mã mời, đổi vai trò, gỡ người, rút game.
  - Chủ cuối cùng không bị gỡ hay hạ vai trò; có trigger chống chạy đua.
  - Mã mời dùng một lần, hết hạn sau 7 ngày, chỉ lưu hash.
- **Tin nhắn:** studio thấy người chấm là "Game9K", không lộ tên. Thân tin 1–2000 ký tự, DB có chốt.
- **Chuyển trạng thái QA:**
  - Mọi cập nhật đều có điều kiện theo trạng thái cũ.
  - "Yêu cầu sửa" và "Từ chối" bắt buộc có số quy tắc G9K (DB có chốt).
  - "Duyệt" cần đủ 4 cam kết đạt và có tờ khai quyền.
  - Gửi lại không giới hạn sau CHANGES, một lần sau REJECTED.
  - Rút game thì game rời kệ ngay.
- **Link game:**
  - Chặn tên miền Game9K kể cả `www.`, subdomain, chữ hoa, ký tự fullwidth, bản preview của Vercel.
  - `/api/studio/check` chặn IP nội bộ, chỉ nhận https, có giới hạn kích thước và thời gian.
- **Launchpad:**
  - Đúng luồng `REVIEW → CHANGES | REJECTED | OPEN → BUILDING → DELIVERED`, và dừng được thành CANCELLED.
  - CHANGES có nút "Sửa kế hoạch".
  - Dừng khi đã mở phải ghi lý do từ 20 ký tự (DB có chốt).
  - Mốc làm theo thứ tự; đạt mốc phải có bằng chứng (DB có chốt); link chỉ công khai sau khi đạt.
  - Mỗi game chỉ có một phiên bản đang làm.
- **Tiền:**
  - Ở cả 12 ngôn ngữ, chữ "lãi", "cổ phần", "token" chỉ xuất hiện trong câu phủ định.
  - Mức ủng hộ mặc định là 0 ("Chỉ theo dõi").
  - Không đếm ngược, không "chỉ còn X suất".
  - Ghi rõ "Game9K chưa nhận tiền", chữ 15px.
  - Thanh tiến độ tính từ các mốc thật.
  - `/support` không có form, ô thẻ hay con số tiền.
- **Dữ liệu cá nhân:**
  - `/launchpad/[id]` chỉ có số tổng.
  - Studio chỉ thấy số tổng.
  - Nhà tài trợ không nhận dữ liệu người chơi (bảng không có cột nào về người chơi); link có `rel="sponsored noopener noreferrer"` và đã bỏ tham số theo dõi.
- **RLS và quyền bảng:**
  - Không có migration nào sau `20270119090000_db_hardening`, ngoài migration mới của đợt này. Migration mới chỉ thêm hàm trong `app_private`, có `search_path` rỗng và thu hồi quyền của `PUBLIC`.
  - Quyền của anon và authenticated vẫn bị thu hồi theo mặc định.
- **Câu chữ:**
  - `check-page-copy` báo khớp cho studio, insights, launchpad, events và support.
  - Linh vật luôn tên "Chip".
  - Không nhắc người ngoài hành tinh hay UFO, trừ luật G9K-14 dùng để cấm.
- **Đường dẫn:** `/studio/**`, `/launchpad/**`, `/support`, `/admin/sponsors`, `/api/**` đều tiếng Anh, chữ thường, gạch nối.

## So với Poki, CrazyGames, itch.io: những gì còn thiếu (chờ chủ dự án chọn)

Dựa trên `reports/Gây quỹ và phát hành game studio.md`.

| # | Thiếu | Ở cổng khác | Đề xuất |
| --- | --- | --- | --- |
| G1 | **Cập nhật bản mới cho game đã lên kệ.** Phiếu "cần sửa" của hội đồng bảo studio "gửi bản mới", nhưng `canResubmit('APPROVED')` là false. Cách duy nhất là rút game, tức là mất slug, số liệu và luồng Phản hồi. | CrazyGames và itch.io cho cập nhật build. Poki có poki-cli. | **Đã làm** (tài liệu 54, nhánh `claude/studio-game-updates`): mỗi game đã duyệt có danh sách bản build bất biến ở `/studio/games/[slug]/builds`, luồng kiểm tra → chơi thử → lên kệ, bản đang chạy giữ trên kệ suốt quá trình, admin quay về được bản trước. Migration `20270120100000_game_builds` chờ duyệt áp. |
| G2 | **Thông báo khi trạng thái đổi.** Không có email hay thông báo nào khi QA trả lời; studio phải tự quay lại xem. | Cả 3 cổng đều gửi email. | **Đã làm** ở nhánh `claude/studio-notify-devlog` ([tài liệu 55](55-bao-tin-studio-va-devlog.md)): hộp tin ở `/studio` có số chưa đọc, thông báo đẩy cho thiết bị tự bật, email tắt cho tới khi chủ studio đồng ý. Push và email chỉ báo "có cập nhật". Migration `20270120110000` đã áp. **Còn chờ:** chủ dự án chọn nhà cung cấp mail (Resend, Amazon SES hoặc Postmark). |
| G3 | **Xem trước trong khung Game9K** trước khi nộp. | Poki có QA tool, CrazyGames có preview. | **Đã làm** ([tài liệu 56](56-xem-truoc-va-studio-khong-nguoi-quan-ly.md)): nút "Xem trước" ở `/studio/submit`, 390×844 và 1440×900. |
| G4 | **Hồ sơ ra mắt tải về** (số người chơi, D1/D7, thời gian chơi, nhận xét tiến sĩ). | Đây là bằng chứng các quỹ đòi. | **Đã làm** (tài liệu 57): `/studio/games/<slug>/dossier`, in hoặc lưu PDF; chỉ thành viên studio của game và admin; số tổng, dưới 20 người ghi "chưa đủ mẫu", mỗi số có nguồn và cách tính. Migration `20270120130000_studio_dossier_via` đã áp (20/12/2026). |
| G5 | **Link riêng của studio**, để đo người chơi do studio tự mang tới. Điều khoản hứa studio giữ 100% doanh thu từ nhóm này, nhưng chưa đo được. | itch.io có open revenue sharing. | **Đã làm** (tài liệu 57): `/play/<game>?via=<mã>`; đếm lượt mở ở middleware, phiên và phút chơi lúc đồng bộ sự kiện; chỉ lưu số tổng theo ngày, không cookie, không định danh, bỏ qua GPC/DNT; bảng số trên `/studio/insights`. Lưu ý: điều khoản studio hiện **chưa** có câu "giữ 100%"; cần chủ dự án thêm. |
| G6 | **Studio không còn ai quản lý** (N19). | | **Đã làm (b)** ([tài liệu 56](56-xem-truoc-va-studio-khong-nguoi-quan-ly.md)): SUSPENDED / NO_OWNER, game rời kệ, admin khôi phục; không có nút xoá studio. |
| G7 | Ngày QA dự kiến cụ thể (hiện chỉ có "đã chờ n/5 ngày"), devlog hoặc ghi chú phiên bản cho người chơi. | itch.io có devlog. | **Đã làm** ở nhánh `claude/studio-notify-devlog` ([tài liệu 55](55-bao-tin-studio-va-devlog.md)): ngày có kết quả dự kiến theo hàng chờ thật, kèm hạn cam kết 5 ngày; devlog văn bản thuần, Game9K duyệt rồi mới hiện trên `/play/[id]`. Ghi chú phiên bản của từng bản build để cho G1, đã chừa chỗ nối. |

## SQL chờ duyệt (chưa áp lên Supabase)

- File: `prisma/migrations/20270120090000_launchpad_support_adult/migration.sql`
- SHA-256: `0ae2019001574adfffee190859b1bca5bd267f4233faaee660e57bd1aa3e662c`
- Test: `tools/db-test/launchpad_support_adult.test.sql`. Test cũ `launchpad.test.sql` được sửa để người dùng mẫu có năm sinh. `npm run test:db` đạt trên PGlite (87 migration).
- Nội dung:
  1. Trigger `BEFORE INSERT/UPDATE` trên `RoundSupport`: `amountVnd > 0` hoặc `wantsTest` chỉ được khi người đó đã khai năm sinh và đủ tuổi. Cách tính giống `isMinor`: năm hiện tại theo giờ Việt Nam trừ năm sinh phải lớn hơn 18.
  2. Trigger `AFTER UPDATE OF "birthYear"` trên `User`: khi năm sinh thành trống hoặc dưới 18, mức ủng hộ về 0 và đăng ký chơi thử về false. Người đó vẫn giữ việc theo dõi.
  3. Hàm nằm trong `app_private`, `SECURITY DEFINER`, `search_path` rỗng, đã thu hồi quyền EXECUTE của `PUBLIC`.
- Áp một lần bằng `apply_migration`, rồi ghi dòng `_prisma_migrations` với SHA-256 ở trên. Trước khi áp nên chạy lệnh sau. Nếu kết quả khác 0, trigger 2 không tự dọn các dòng cũ đó; cần một lệnh `UPDATE` riêng, và lệnh đó cũng phải được duyệt.

```sql
SELECT count(*) FROM "RoundSupport" s JOIN "User" u ON u.id = s."userId"
 WHERE (s."amountVnd" > 0 OR s."wantsTest")
   AND (u."birthYear" IS NULL OR extract(year from now() at time zone 'Asia/Ho_Chi_Minh')::int - u."birthYear" <= 18);
```

## Test

- `tests/player/studio-funding-review.test.ts`, 9 test:
  - bộ lọc thương hiệu nhà tài trợ;
  - ghi chú cho "Ngành khác";
  - logo động;
  - quyền ở khu tiến sĩ;
  - câu báo lỗi đủ 12 ngôn ngữ;
  - giới hạn khi gửi lại, khi đoán mã, khi studio tạm ngưng và hạn mức tin nhắn;
  - bảng QA trên điện thoại;
  - launchpad;
  - migration tuổi.
- `tools/db-test/launchpad_support_adult.test.sql`.
- Câu chữ mới thêm bằng `tools/i18n/add-keys.mjs` qua ba batch: `studio-review-errors.json`, `studio-review-admin.json`, `studio-review-flow.json`.
- Kết quả các lệnh chạy:
  - `npx tsc --noEmit`, `npm run lint`: sạch.
  - `npm run test:player`: 863/863.
  - `npm run test:db`: đạt.
  - `npm run test:schema`: khớp.
  - `npm run build`: thành công.
  - `npm run perf:budget`: đạt. `/play/[id]` 209,3/210 kB, tăng 0,1 kB do thêm câu tiếng Việt vào bộ chữ chung.
