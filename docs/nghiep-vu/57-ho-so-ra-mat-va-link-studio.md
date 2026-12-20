# 57 · Hồ sơ ra mắt và link riêng của studio

Ngày: 20/12/2026. Nhánh `claude/studio-dossier-referral`. Làm mục G4 và G5 của tài liệu 53 (mục P2-13 và P2-14 của `reports/Gây quỹ và phát hành game studio.md`).

Trạng thái: mã xong, **migration chưa áp** (`prisma/migrations/20270120130000_studio_dossier_via/migration.sql`). Khi chưa áp, trang hồ sơ vẫn mở nhưng phần số trả lỗi chung, và khối link riêng ghi "Chưa có số từ link riêng".

## G4 · Hồ sơ ra mắt

### Ai dùng, ở đâu

- Trang `/studio/games/<slug>/dossier`. Lối vào: nút "Hồ sơ ra mắt (in hoặc lưu PDF)" ở trang số liệu game `/studio/games/<slug>`.
- Nút **"In hoặc lưu PDF"** mở hộp in của trình duyệt; chọn "Lưu thành PDF". Khi in, thanh trên, chân trang và các nút bị bỏ; trang in là một tờ trắng, bảng số đầy đủ cột.
- **Ai đọc được:** thành viên của chính studio sở hữu game (studio đang ACTIVE, người đủ 18 tuổi) và admin. Studio khác, hay người không thuộc studio, nhận cùng câu 404 như game không tồn tại, nên không đoán được game là của ai. Tài khoản bị khoá: 403. Luật nằm trong hàm thuần `dossierAccess` (`src/lib/studio/dossier-rules.ts`), có test.
- API: `GET /api/studio/games/<slug>/dossier`, `Cache-Control: private, no-store`. Trang có `robots: noindex, nofollow`.

### Nội dung

| Phần | Nội dung | Nguồn |
| --- | --- | --- |
| Đầu hồ sơ | Tên game, studio, thể loại, ngày lên Game9K, link chơi, **thời điểm đo** (giờ Việt Nam), khoảng đo | `CatalogGame`, `Studio` |
| Người chơi và giữ chân | Người chơi, phiên chơi, lượt mở game, lượt chơi xong, thời gian chơi trung bình, lượt chơi trên 3 phút, D1, D7, lượt chơi không lỗi. Mỗi dòng có **giá trị, cỡ mẫu, nguồn và cách tính** | `app_private.studio_dossier_stats` (mới), `app_private.game_launch_stats` |
| Điểm chất lượng | Q và P của bản tính mới nhất, ngày tính, số phiên | `GameQualitySnapshot` |
| Hội đồng tiến sĩ | Phiếu xác nhận gần nhất ở trạng thái VERIFIED: bản build, ngày xác nhận, mỗi chữ ký ghi **chuyên môn** ("TS. Thiết kế game") và ngày ký, không ghi tên. Nhận xét sau thử nghiệm mềm: quyết định, lý do, các chỉ số so với ngưỡng | `ExpertVerification`, `ExpertSignature`, `ExpertSoftLaunchDecision` |
| Các mốc launchpad | Tối đa 5 kế hoạch người chơi đã thấy (OPEN, BUILDING, DELIVERED, CANCELLED): từng mốc, trạng thái, hạn hoặc ngày đạt. Link bằng chứng chỉ hiện khi mốc đã đạt, giống `/launchpad` | `VersionRound`, `RoundMilestone` |
| Người chơi từ link riêng | Lượt mở link, phiên chơi, tổng phút chơi từ link (G5) | `StudioViaDay` |

**Khoảng đo:** 28 ngày trọn vẹn theo lịch Việt Nam, kết thúc hôm qua, không sớm hơn ngày game lên kệ (`dossierWindow`). Game lên kệ hôm nay thì hồ sơ ghi "chưa có ngày trọn vẹn nào để đo".

**Định nghĩa** giống tài liệu 35 (`studio_insights_games`): người chơi là số `playerId` khác nhau có dòng `PlayerGameDay`; phiên là một người, một ngày; D1 là phần trăm người chơi lần đầu vào ngày N mở lại đúng ngày N+1; D7 đúng ngày N+7, chỉ với người chơi lần đầu từ 7 ngày trước ngày cuối trở về trước. Lượt chơi không lỗi chỉ đo được với game có SDK.

### Luật số liệu

- **Chỉ số tổng.** Hàm SQL không trả `playerId`, tên, email, tuổi hay nơi ở. Code của hồ sơ không đọc trường cá nhân nào (có test).
- **Ngưỡng 20.** Số nào dựa trên dưới 20 người (người chơi, nhóm gốc D1/D7, lượt chơi có SDK) thì ghi **"chưa đủ mẫu"**, kể cả cỡ mẫu. SQL dùng `greatest(p_k, 20)` nên app truyền số nhỏ hơn cũng không hạ được; app khoá lần hai bằng `gate()`.
- **Q và P** chỉ hiện khi bản tính dựa trên từ 200 phiên, cùng mức với thẻ game (tài liệu 02, A2). Dưới mức đó hồ sơ ghi "chưa đủ mẫu: cần 200 phiên, hiện có n".
- **Không làm đẹp số:** không làm tròn lên (một chữ số thập phân như số gốc), không dự phóng, không so với game khác. Chân hồ sơ ghi rõ đây không phải lời hứa lợi nhuận hay cam kết đầu tư.

### Hồ sơ mẫu

![Hồ sơ mẫu, bản in](anh/57-ho-so-mau-in.webp)

Dữ liệu mẫu, không phải số thật. Ảnh chụp chế độ in (A4) của trang.

## G5 · Link riêng của studio

### Link

- Dạng: `https://game9k.com/play/<địa chỉ game>?via=<mã studio>`, ví dụ `https://game9k.com/play/st-1a2b3c4d?via=k3m9q2xa`. Khoá `via` tiếng Anh, chữ thường; mã 8 ký tự `a-z0-9`.
- Mỗi studio một mã (`StudioViaCode`), tạo lần đầu khi thành viên mở `/studio/insights`. Mã chỉ là của studio, không gắn với người chơi nào.
- Thẻ canonical của trang chơi vẫn là đường dẫn không có `?via`, nên link riêng không làm trùng trang với máy tìm kiếm.
- Chỉ game studio (`st-…`) đang hoạt động, và chỉ khi mã đúng là của studio sở hữu game. Mã của studio khác, mã lạ, mã viết hoa, studio tạm ngưng: không đếm.

### Đếm gì, đếm thế nào

| Số | Cách đếm | Ở đâu |
| --- | --- | --- |
| **Lượt mở link** | Middleware thấy yêu cầu `GET /play/<game>?via=<mã>` của người thật, rồi gửi nền (`event.waitUntil`) một `POST /api/studio/via` có chữ ký HMAC (AUTH_SECRET) trên mã, đường dẫn, thời điểm và IP. API kiểm chữ ký (hạn 2 phút), rồi `app_private.studio_via_open` cộng 1 vào ô (studio, game, ngày Việt Nam). | `src/lib/studio/via-edge.ts`, `src/app/api/studio/via/route.ts` |
| **Phiên chơi** | Trang chơi gửi sự kiện như cũ tới `POST /api/player/sync`. Nếu header `Referer` là trang `/play/<game>?via=<mã>` của chính Game9K, route chạy `ingest_events` và `app_private.studio_via_play` **trong cùng một giao dịch**: cộng 1 phiên cho ngày đó nếu lô này có lần mở game (`GAME_LOAD`) và trước đó người chơi chưa mở game này trong ngày. | `src/app/api/player/sync/route.ts` |
| **Phút chơi** | Cũng trong giao dịch đó: cộng `durationMs` của các sự kiện `PLAY_TIME` của đúng game, xảy ra trong 6 giờ gần nhất. | như trên |

- **Không đếm hai lần:** hàm chỉ đọc các dòng `PlayEvent` vừa ghi trong chính giao dịch (`receivedAt = now()`), nên máy gửi lại cùng một lô (mất mạng, thử lại) thì không cộng thêm. Một lỗi ở phần đếm không làm hỏng việc đồng bộ (savepoint).
- **Không tính:** yêu cầu prefetch hay prerender, robot, xem trước link của ứng dụng chat (Facebook, Zalo, Telegram…), trình duyệt bật Global Privacy Control hoặc Do Not Track. Mỗi máy (IP đã băm, chỉ giữ trong bộ nhớ máy chủ, trong ngày) tính tối đa 5 lượt mở một game một ngày.
- **Không làm nặng `/play`:** không có dòng code nào mới ở trang chơi hay ở bộ ghi sự kiện phía trình duyệt; trang vẫn là trang ISR có cache. Có test chặn việc này.
- **Không quảng cáo, không thưởng:** người chơi không nhận quà, điểm, XP hay vật phẩm vì bấm link; trang ghi rõ điều này cho studio.

### Lựa chọn về sự đồng ý (Luật 91/2025/QH15, tài liệu 47)

Đã chọn: **không xin đồng ý mới, và chỉ đếm theo cách không cần đồng ý**:

- Không cookie, không `localStorage`, không ghi gì lên máy người chơi. Mã `via` chỉ nằm trên địa chỉ trang mà người chơi tự bấm.
- Không lưu định danh nào cho mục này. Bảng `StudioViaDay` chỉ có (studio, game, ngày, số lượt mở, số phiên, tổng mili giây). Không có cột người chơi, IP, trình duyệt; có test kiểm cột.
- Phiên và phút được tính ngay lúc máy chủ nhận các sự kiện mà Game9K vốn đã ghi để chạy dịch vụ (tiến trình, giờ chơi), rồi chỉ cộng vào số tổng. Mối liên hệ "người này đến từ link của studio X" không được lưu ở đâu.
- Tôn trọng tín hiệu từ chối của trình duyệt (GPC, DNT), giống luật C4 của Clarity (tài liệu 37).
- Không tách riêng người dưới 18 tuổi, giống tài liệu 35: số tổng không có cột tuổi.

Vì không lưu ai là ai nên **không đếm được số người khác nhau** từ link; "phiên" là người·ngày. Ngưỡng 20 áp trên số phiên và số lượt mở. Nếu sau này chủ dự án muốn đếm người khác nhau hay giữ chân D1/D7 của nhóm này, cần một mục đồng ý riêng (đồng ý theo từng mục đích, Luật 91 Điều 9) và nhật ký đồng ý (K7, tài liệu 47); khi đó mới được gắn nguồn vào người chơi.

**Câu hỏi cho luật sư** (thêm vào danh sách của tài liệu 47): đọc header `Referer` lúc đồng bộ để cộng vào số tổng, không lưu gắn với người, có còn là "xử lý dữ liệu cá nhân" cần căn cứ riêng không?

### Trên `/studio/insights`

Khối "Link riêng của studio" ở cuối trang, tải riêng (lỗi ở đây không làm mất số thị trường):

- mỗi game đang chạy của mỗi studio mình thuộc: link, nút **Chép link**;
- số trong 28 ngày trọn vẹn gần nhất: lượt mở link, phiên chơi, phút chơi, phút mỗi phiên; ô dưới 20 ghi "chưa đủ mẫu";
- dòng riêng tư, dòng "không mua lượt bấm, không tặng quà", và cách tính.

API: `GET /api/studio/insights/via` (chỉ các studio ACTIVE của người xem; không bao giờ trả mã hay số của studio khác).

### Về điều khoản

Báo cáo P2-14 đề xuất "studio giữ 100% doanh thu từ khách do studio tự mang tới bằng link riêng". **Điều khoản studio hiện tại (`src/components/legal/studio-terms.ts`) chưa có câu này**: điều khoản chỉ ghi Game9K chưa chia doanh thu, và khi mở thì tỷ lệ nằm trong thoả thuận riêng. Vì điều khoản là văn bản pháp lý cần chủ dự án duyệt, đợt này không sửa. Câu chữ trên trang chỉ nói số này là "căn cứ cho phần doanh thu từ người chơi do studio tự mang tới khi Game9K mở chia doanh thu (xem điều khoản studio)". Khi chủ dự án đưa con số 100% vào điều khoản, chỉ cần sửa câu `via.lead`.

## Kỹ thuật

| Thành phần | Vị trí |
| --- | --- |
| Migration (2 bảng, 4 hàm) | `prisma/migrations/20270120130000_studio_dossier_via/migration.sql` |
| Test SQL (PGlite) | `tools/db-test/studio_dossier_via.test.sql` |
| Luật thuần (có test) | `src/lib/studio/dossier-rules.ts`, `src/lib/studio/via-rules.ts` |
| Máy chủ | `src/lib/studio/dossier.ts`, `src/lib/studio/via.ts`, `src/lib/studio/via-edge.ts` (middleware) |
| API | `GET /api/studio/games/[slug]/dossier`, `POST /api/studio/via` (chỉ middleware), `GET /api/studio/insights/via`; sửa `POST /api/player/sync` |
| Trang | `src/app/studio/games/[slug]/dossier/` (chữ ở `copy.ts` + `copy-locales/`, 12 ngôn ngữ), `src/app/studio/insights/via-section.tsx` (chữ trong `copy.ts` của insights) |
| Middleware | thêm một lệnh gọi `countViaOpen(request, event)` trong `src/middleware.ts` |
| Test | `tests/player/studio-dossier-via.test.ts` |

Bảng mới theo nếp `db_hardening`: bật RLS, không policy, thu hồi quyền của `anon`/`authenticated`; hàm `SECURITY DEFINER`, `search_path` rỗng, thu hồi `EXECUTE` của `PUBLIC`. Chỉ máy chủ (Prisma) đọc ghi.

## Ảnh màn hình (dữ liệu mẫu)

| Trang | Điện thoại 390 × 844 | Laptop 1440 × 900 |
| --- | --- | --- |
| Hồ sơ ra mắt | ![](anh/57-ho-so-390.webp) | ![](anh/57-ho-so-1440.webp) |
| Link riêng trên `/studio/insights` | ![](anh/57-link-rieng-390.webp) | ![](anh/57-link-rieng-1440.webp) |

## Chưa làm

- Đánh dấu game giáo dục hoặc văn hoá Việt trong hồ sơ (phần còn lại của P2-13), chờ ưu đãi thuế được ban hành.
- Tệp PDF tạo sẵn ở máy chủ: hiện dùng "Lưu thành PDF" của trình duyệt, không thêm thư viện.
- Đếm người khác nhau và D1/D7 cho nhóm từ link riêng: cần mục đồng ý riêng (xem trên).
- Đưa câu "studio giữ 100%" vào điều khoản studio: việc của chủ dự án.

## SQL chờ duyệt (chưa áp lên Supabase)

- File: `prisma/migrations/20270120130000_studio_dossier_via/migration.sql`
- SHA-256: `46879ffbd47791fce751049e3d5f05bc0a2724dd74b3bf43c8937cb48e628f57`
- Nội dung: 2 bảng mới (`StudioViaCode`, `StudioViaDay`, RLS bật, không cột người chơi) và 4 hàm `app_private` (`studio_via_open`, `studio_via_play`, `studio_via_stats`, `studio_dossier_stats`). Không sửa bảng hay hàm cũ, không xoá gì.
- Áp một lần bằng `apply_migration`, rồi ghi dòng `_prisma_migrations` với SHA-256 ở trên. Kiểm sau khi áp:

```sql
SELECT c.relname, c.relrowsecurity FROM pg_class c WHERE c.relname IN ('StudioViaCode', 'StudioViaDay');
SELECT p.proname, p.proconfig FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
 WHERE n.nspname = 'app_private' AND p.proname IN ('studio_via_open', 'studio_via_play', 'studio_via_stats', 'studio_dossier_stats');
```

## Kết quả kiểm tra

- `npx tsc --noEmit`, `npm run lint`: sạch.
- `npm run test:db` (PGlite, 88 migration): đạt, gồm `studio_dossier_via.test.sql`.
- `npm run test:schema`: khớp.
- `npm run test:player`: 905/905 (10 test mới trong `studio-dossier-via.test.ts`).
- `node --import tsx tools/i18n/check-page-copy.mjs`: khớp (đã thêm trang hồ sơ vào danh sách kiểm).
- `npm run build`: thành công. `npm run perf:budget`: đạt; `/play/[id]` 209,7/210 kB, bằng hoặc nhẹ hơn `main` đo cùng máy (209,9 kB), `/studio` 200,3/205 kB.
- Ảnh chụp bằng `node tools/screens/dossier-shots.cjs` (dữ liệu mẫu): không tràn ngang ở 390 và 1440; nút trong trang đủ 44px (chỉ thanh điều hướng chung dưới 44px, đã ghi ở tài liệu 53).
