# 54 · Cập nhật bản mới cho game studio đã lên kệ (G1)

Ngày: 20/12/2026. Nhánh `claude/studio-game-updates`. Làm mục **G1** của tài liệu 53, theo mục **P1-8** của báo cáo `reports/Gây quỹ và phát hành game studio.md`.

## Vấn đề

- Game đã lên kệ (`APPROVED`) không gửi được bản mới, vì `canResubmit('APPROVED')` trả `false`.
- Phiếu "cần sửa" của hội đồng tiến sĩ bảo studio "gửi bản mới", nhưng không có nút nào làm được.
- Cách duy nhất là rút game, và như vậy mất slug, số liệu, điểm Q/P, bình luận và luồng Phản hồi.

## Kết quả

- Mỗi game đã duyệt có một **danh sách bản build** ở `/studio/games/[slug]/builds`.
- Mỗi bản **bất biến**: số thứ tự tự tăng, nhãn phiên bản do studio đặt, ghi chú thay đổi, link chơi, ảnh bìa, hướng màn hình. Muốn sửa thì gửi bản mới; database chặn mọi thay đổi trên bản đã gửi.
- Luồng: **gửi bản mới → kiểm tra (chấm lại 4 cam kết, kiểm link như bài nộp mới) → chơi thử → lên kệ thay bản cũ.**
- Suốt quá trình, **bản đang chạy vẫn ở trên kệ**. Slug, số liệu, điểm Q/P, bình luận và luồng Phản hồi giữ nguyên, vì tất cả gắn với slug, không gắn với link chơi.
- Bị trả về hoặc từ chối: bản cũ ở lại, studio thấy lý do, số quy tắc G9K và cam kết chưa đạt, rồi gửi bản khác được ngay.
- **Quay về bản trước:** admin gỡ bản đang chạy (bắt buộc ghi lý do từ 10 ký tự). Bản trước đó lên kệ lại ngay.
- Phiếu "cần sửa" của hội đồng có nút **"Gửi bản mới"** dẫn thẳng tới form (`#new-build`).
- Ở `/studio`, mỗi game đã duyệt có thêm nút **"Bản cập nhật"**.

## Sơ đồ trạng thái của một bản

```
SUBMITTED ─▶ IN_QA ─▶ TESTING ─▶ LIVE ─▶ RETIRED      (bản mới hơn lên kệ thay)
     │          │        │         └──▶ ROLLED_BACK  (admin gỡ, quay về bản trước)
     └──────────┴────────┴──▶ CHANGES | REJECTED | CANCELLED
RETIRED ─▶ LIVE   (chỉ khi quay về bản trước)
```

| Trạng thái | Nghĩa | Studio thấy |
| --- | --- | --- |
| `SUBMITTED` | Chờ kiểm tra | Chờ kiểm tra |
| `IN_QA` | Người kiểm tra đã nhận | Đang kiểm tra |
| `TESTING` | Qua QA, đang chơi thử | Đang chơi thử, có nút chơi và nút "Đã chơi thử, chạy đúng" |
| `LIVE` | Bản người chơi đang chơi | Đang trên kệ |
| `RETIRED` | Bản cũ, đã có bản mới thay | Bản cũ |
| `ROLLED_BACK` | Admin gỡ vì lỗi | Đã gỡ, kèm lý do |
| `CHANGES` / `REJECTED` | Trả về / không duyệt, có ghi chú và số quy tắc | Cần sửa / Không duyệt, kèm lý do |
| `CANCELLED` | Studio tự huỷ, hoặc game bị rút | Đã huỷ |

## Bước "thử nghiệm": chọn studio và đội Game9K chơi thử, không chia người chơi

Tôi chọn: ở bước `TESTING`, **chỉ studio và đội Game9K** chơi bản mới, trong cùng khung (sandbox) như `/play`. Studio bấm "Đã chơi thử, chạy đúng", rồi admin mới đưa lên kệ được. Database cũng chặn `TESTING → LIVE` khi studio chưa xác nhận.

Không chọn "một nhóm nhỏ người chơi", vì:

1. **Số liệu không lẫn.** Q/P, D1/D7, thời gian chơi và ngưỡng thử nghiệm mềm (300 lượt, 7 ngày) đều tính theo slug. Nếu một phần người chơi chơi bản mới, các con số này trộn hai bản. Như vậy thì không biết bản nào tốt, và hội đồng tiến sĩ cũng không chấm được.
2. **Lượng người chơi còn nhỏ.** Chia vài phần trăm người chơi thì mỗi ngày chỉ được vài lượt. Không đủ tín hiệu để quyết, mà lại làm bước thử kéo dài.
3. **Trẻ em.** Người chơi Game9K có trẻ em. Bản chưa qua bước chơi thử trong khung Game9K không nên tới tay các em. Studio và đội Game9K đều là người lớn đã xác minh tuổi.
4. **Không có hai game.** Đề bài cấm bản cũ và bản mới cùng hiện cho người chơi như hai game. Cách chia nhóm sẽ cần thêm logic chọn bản trên `/play/[id]`, mà trang này đang sát ngân sách 210 kB. Cách đang làm không đụng tới `/play`: chỉ đổi `CatalogGame.url`.
5. **Rủi ro còn lại đã có lối thoát.** Lỗi chỉ lộ ra khi đông người chơi thì có nút "Gỡ, quay về bản trước": một thao tác là xong.

Khi Game9K có đủ người chơi để chia nhóm có ý nghĩa thống kê, có thể thêm kênh "người chơi thử nghiệm" (họ tự bật, chỉ người lớn). Kênh này cần số liệu tách theo bản build.

## Phân quyền

| Việc | Ai làm được |
| --- | --- |
| Xem các bản, gửi bản mới, huỷ bản đang xét, xác nhận "đã chơi thử" | Mọi thành viên của studio sở hữu game. Studio phải đang hoạt động, đã đăng nhập, đủ 18 tuổi, không bị khoá. Giống luật hiện tại: thành viên được nộp và gửi lại game; chỉ chủ studio được rút game. |
| Studio khác, người ngoài | Nhận 404, như game không tồn tại. |
| Nhận kiểm tra, chấm cam kết, trả về, từ chối, sang chơi thử, lên kệ, gỡ bản | Admin (`requireAdmin`), không bị khoá. |

- Một game chỉ có **một bản đang xét** (`SUBMITTED`, `IN_QA`, `TESTING`) và **một bản LIVE** (chỉ mục duy nhất một phần).
- Bản mới bị tính vào giới hạn **5 mục chờ kiểm tra** của studio (cộng chung game mới và bản mới).
- Studio tạm ngưng: không gửi được bản mới, và admin không đưa bản mới lên kệ được (`studio_suspended`).
- Rút game: bản đang xét tự chuyển `CANCELLED` (trigger).

## Kiểm tra bản mới như bài nộp mới

- Link `https`, không nằm trên tên miền Game9K (cả host của request), chạy `checkGame` + `blockers`: mở được, cho nhúng, không quảng cáo người lớn.
- Studio đánh dấu lại **4 cam kết**, và xác nhận **tờ khai quyền vẫn đúng**. Máy chủ ký lại tờ khai cho link mới: thêm một dòng `SubmissionDeclaration` mới, dòng cũ không sửa.
- QA chấm lại từng cam kết từ đầu. Bản mới bắt đầu với `qaGates = {}`. Trả về hoặc từ chối phải có số quy tắc G9K; quy tắc được trích tự đánh dấu cam kết tương ứng là trượt.
- Mỗi lần gửi bản, trả về hoặc gỡ bản đều có một dòng trong **luồng Phản hồi** của game (`#4 · 1.2.0` + ghi chú). Luồng này không bị tính vào giới hạn 20 tin mỗi ngày.

## Lên kệ và quay về

- **Lên kệ**, trong một giao dịch:
  1. Bản `LIVE` cũ chuyển `RETIRED`.
  2. Bản mới chuyển `LIVE`.
  3. `CatalogGame` đổi `url`, `orientation` và `image`.
  4. `GameCuration.hasResultSdk` cập nhật theo bản mới.
  5. `GameSubmission` cập nhật `playUrl`, `orientation`, `usesSdk`, `imageUrl`.
  6. Gọi `revalidateTag(catalog, curation)`.
- **Quay về:** bản `LIVE` chuyển `ROLLED_BACK`, kèm lý do. Bản `RETIRED` mới nhất có số nhỏ hơn quay lại `LIVE`, rồi trỏ game về bản đó cũng trong một giao dịch. Bản đã bị gỡ không bao giờ lên lại (database chặn).
- Form khuyên studio dùng **link mới cho mỗi bản** (ví dụ `…/v1-2/`). Lý do: Game9K chưa tự lưu bản build (mục P1-7, tải zip), nên muốn quay về được thì link cũ phải còn chạy.

## Database

Migration: `prisma/migrations/20270120100000_game_builds/migration.sql` (**chưa áp lên Supabase**).

1. Bảng `GameBuild`, gồm:
   - khoá ngoại tới `GameSubmission` (`CASCADE`) và tới `User` (`SET NULL`);
   - `CHECK` cho trạng thái, nhãn phiên bản, link `https`, hướng màn hình, `qaGates`, số quy tắc;
   - từ `TESTING` trở đi phải đủ 4 cam kết đạt;
   - `CHANGES`/`REJECTED` phải có ghi chú và số quy tắc;
   - `ROLLED_BACK` phải có lý do từ 10 ký tự.
2. Chỉ mục duy nhất một phần: `GameBuild_one_live`, `GameBuild_one_open`.
3. Ba trigger, hàm trong `app_private`, `search_path` rỗng, thu hồi quyền của `PUBLIC`, anon và authenticated:
   - `game_build_guard`: bản đã gửi không đổi; trạng thái chỉ đi theo sơ đồ; `TESTING → LIVE` cần `studioOkAt`.
   - `game_build_insert_guard`: chỉ game `APPROVED` mới nhận bản; bản mới bắt đầu ở `SUBMITTED`. Chỉ bản #1 được tạo thẳng `LIVE`, lúc duyệt game.
   - `game_build_cancel_on_withdraw`: rút game thì huỷ bản đang xét.
4. Mọi game đang `APPROVED` có sẵn **bản #1 `LIVE`**, chép từ `CatalogGame` hiện tại, để quay về được ngay từ lần cập nhật đầu tiên. Từ nay, duyệt game mới cũng tạo bản #1.
5. Bật RLS, không cấp quyền cho anon/authenticated, không xoá bảng nào.

Trường dùng lại cho devlog / ghi chú phiên bản cho người chơi (G7):
- `GameBuild.version` là nhãn phiên bản studio đặt.
- `GameBuild.changeNote` là ghi chú thay đổi của bản đó. Bản #1 lưu `'-'` (`FIRST_BUILD_NOTE` trong `src/lib/studio/builds.ts`), nghĩa là "bản đầu tiên".
- `GameBuild.liveAt` là lúc bản lên kệ.
- Bản người chơi đang thấy là dòng có `status = 'LIVE'`.

Hiện ghi chú này chỉ studio và đội Game9K đọc. Muốn hiện cho người chơi thì cần một bước duyệt câu chữ riêng.

Test: `tools/db-test/game_builds.test.sql`. `npm run test:db` đạt trên PGlite.

## Ảnh chụp

Phiên đăng nhập và API được giả lập (máy thử không có database). Khung game hiện ô xám "game".

| Màn | Điện thoại 390×844 | Laptop 1440×900 |
| --- | --- | --- |
| Bản đang chơi thử, đã mở khung chơi | ![](anh/54-ban-cap-nhat-thu-390.webp) | ![](anh/54-ban-cap-nhat-thu-1440.webp) |
| Gửi bản mới, có bản bị trả về trong lịch sử | ![](anh/54-ban-cap-nhat-gui-390.webp) | ![](anh/54-ban-cap-nhat-gui-1440.webp) |

Đo trên cả hai cỡ: không tràn ngang, nút và ô nhập trong trang cao ≥ 44px, chữ ô nhập ≥ 16px, không có lỗi JavaScript.

## Câu chữ

- `src/components/studio-builds/copy.ts`: tiếng Việt và tiếng Anh. 10 ngôn ngữ còn lại nằm ở `copy-locales/`, tải khi chọn.
- Đã thêm vào `tools/i18n/check-page-copy.mjs`.
- Thêm hai câu `builds`, `sendBuild` vào `src/app/studio/copy.ts`, đủ 12 ngôn ngữ.
- Đường dẫn mới: `/studio/games/[slug]/builds`, `/api/studio/games/[slug]/builds[/n]`, `/api/admin/studio/builds[/id]`. Tất cả tiếng Anh, chữ thường.
- Ngân sách: `/play/[id]` không đổi; khung chơi thử chỉ tải khi bấm.

## Test

- `tests/player/game-builds.test.ts`:
  - form bản mới;
  - ai được gửi;
  - luồng QA → chơi thử → lên kệ;
  - quay về bản trước;
  - thao tác của studio;
  - route kiểm đúng studio của game và trả 404 cho studio khác;
  - route admin;
  - nút từ phiếu "cần sửa";
  - migration;
  - khung chơi thử.
- `tools/db-test/game_builds.test.sql`.

## Còn để sau

- **Tải zip lên, Game9K tự lưu bản build** (P1-7). Khi có, mỗi bản trỏ tới một thư mục bất biến trên tên miền riêng (tài liệu 25), nên quay về không còn phụ thuộc link của studio.
- **"Chỉ kiểm tra" (dry-run)** và màn so sánh file mới/sửa/xoá giữa hai bản (P1-8). Cần có bản build do Game9K lưu.
- **Kênh người chơi thử nghiệm** khi đủ người chơi (xem lý do ở trên).
- **Thông báo** cho studio khi bản đổi trạng thái (G2).
- **Ghi chú phiên bản cho người chơi** (G7). Hiện ghi chú thay đổi chỉ studio và đội Game9K thấy.
- **Phiếu xác nhận của hội đồng** vẫn ghi `buildVersion` bằng tay. Nên gợi ý sẵn nhãn của bản đang `LIVE`.
- Đổi tên, mô tả, thể loại hay độ tuổi của game vẫn chưa có đường riêng; bản build chỉ đổi phần chạy (link, ảnh bìa, hướng, SDK).
