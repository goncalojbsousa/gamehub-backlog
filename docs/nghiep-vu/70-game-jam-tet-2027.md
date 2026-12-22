# 70 · Game Jam Tết 2027 cho studio

Lập ngày 22/12/2026. **Chủ dự án duyệt theo đề xuất mặc định (22/12/2026): "Duyệt mặc định"**. Quyết định ở §10.

Nguồn ý tưởng: Winter Jam "Snow Surprise" trên RUN.world (chủ dự án gửi ảnh chụp 22/12/2026). Máy chủ của phiên làm việc không mở được run.world (ngoài danh sách địa chỉ được phép), nên phần về RUN chỉ dựa trên ảnh chụp và bài báo về nền tảng RUN ([ECI Research](https://www.efficientlyconnected.com/run-platform-ai-game-creator-launch/)).

Luật nền: [`docs/quy-tac/02-noi-dung-an-toan.md`](../quy-tac/02-noi-dung-an-toan.md), [`05-studio-va-tuyen-chon-game.md`](../quy-tac/05-studio-va-tuyen-chon-game.md), [tài liệu 36](36-nha-tai-tro-su-kien.md) (nhà tài trợ), skill `game9k-own-game-quality` (cổng 5).

## 1. Học gì từ RUN.world, bỏ gì

| RUN.world Winter Jam | Game9K Jam Tết 2027 |
| --- | --- |
| Ai cũng làm game bằng công cụ của nền tảng (có AI, không cần code) | Chỉ **studio** đã có tài khoản (người gửi từ 18 tuổi), game làm bằng công cụ gì cũng được |
| 708 bài, phần lớn 0–160 lượt chơi, chất lượng không đều | **Tối đa 40 bài**, mỗi studio 1 bài, mọi bài qua QA 4 cam kết trước khi hiện công khai |
| Bảng xếp theo lượt chơi, bình chọn, lượt thích | Bảng hiện người chơi và thời gian chơi; **không có bình chọn công khai** (dễ cày, dễ mua) |
| Tiền ảo RUN Bits, nút nạp tiền (Top Up) | **Không có tiền ảo, không nạp tiền** |
| Chủ đề mùa đông, có zombie, yeti (quái vật) | Chủ đề Tết là văn hoá chung; không máu me, không ma quỷ, không cờ bạc ngày Tết |
| Quỹ RUN Fund hơn 1 triệu USD cho game trên nền tảng | Game9K không có quỹ; giải là quyền lợi trên trang (§6) và hồ sơ ra mắt để studio đi xin quỹ ở nơi khác |

Giữ lại cái hay của jam: **hạn chót, chủ đề rõ, cộng đồng cùng làm, bảng công khai**. Giữ Game9K là cổng chọn lọc, không phải xưởng game: jam mời studio làm game hay, Game9K tuyển chọn và cổ vũ.

## 2. Vì sao làm

- Lấp kệ Tết bằng game **Việt, mới, có điểm**. Kệ Tết 2027 hiện chỉ có 8 game nhà phát hành (`TET_2027.picks` trong `src/lib/events/seasonal.ts`), chưa game nào nói về Tết.
- Kéo studio mới vào `/studio/submit` (trang đã công khai từ 21/12/2026) bằng một lý do cụ thể có hạn chót.
- Mỗi bài dự thi được đo đủ số liệu thật trong 14 ngày Tết, đúng cái studio cần để vào Launchpad (ngưỡng 300 lượt chơi và 7 ngày).

## 3. Lịch

Sự kiện Tết Đinh Mùi chạy 30/01–12/02/2027 (`TET_2027`). Jam đặt vào khung đó.

| Ngày | Việc |
| --- | --- |
| 05/01/2027 | Công bố, mở đăng ký dự jam và nhận bài |
| 05/01–24/01 | Studio làm game (20 ngày) |
| 24/01, 23:59 giờ Việt Nam | Hạn chót gửi bài |
| 25/01–29/01 | QA 4 cam kết; bài bị trả về có 1 lần sửa, hạn 28/01 |
| 30/01–12/02 | Bài đạt lên kệ "Jam Tết" trên trang sự kiện Tết; người chơi chơi và đo số liệu |
| 13/02–19/02 | Tính điểm số liệu, ban giám khảo chấm |
| 20/02/2027 (Rằm tháng Giêng) | Công bố kết quả |

D7 chỉ tính cho người chơi lần đầu tới hết 05/02, để có đủ 7 ngày trong khung đo.

## 4. Chủ đề và luật nội dung

Chủ đề chung: **"Sum họp"**: về nhà, gói bánh, dọn nhà đón Tết, chợ hoa, chúc Tết ông bà, trồng cây đầu xuân. Studio diễn giải tự do.

Ngoài 14 quy tắc G9K và QA 4 cam kết, jam ghi rõ các điểm dễ vấp ngày Tết:
- **Không** bầu cua, lô tô, xóc đĩa, đánh bài Tết, hay bất cứ trò nào đặt cược.
- **Không** lì xì ngẫu nhiên kiểu hộp quà (mở ra trúng nhiều, trúng ít). Lì xì cố định khi hoàn thành việc thì được.
- Không ma quỷ, không người ngoài hành tinh, không chuyện kỳ bí (G9K-14). Không đặt nghi lễ tôn giáo thành việc phải làm để thắng (A6).
- Không quảng cáo, không gọi mạng tới máy lạ, không thu dữ liệu người chơi.
- Không nhái game thương hiệu, không dùng nhân vật của người khác.
- Studio được dùng công cụ AI, nhưng phải có quyền với mọi hình, tiếng, mã, và khai trong tờ khai quyền như bài gửi thường (`SubmissionDeclaration`).

## 5. Ai được dự, nhận bài gì

- Studio có tài khoản Game9K; người gửi từ 18 tuổi (như luật gửi game hiện tại).
- Mỗi studio **1 bài**. Nhận hai loại, chấm chung một bảng:
  1. game mới làm trong jam;
  2. bản Tết của game đã lên kệ Game9K (chương, màn hoặc chế độ mới theo chủ đề), gửi qua tab "Cập nhật game".
- Game chạy trên điện thoại, có tiếng Việt, khuyến khích gọi `g9k.js` (`round_start`, `round_end`). Game không gọi SDK vẫn dự được, nhưng phần số liệu chỉ có thời gian chơi (§7).
- Game tự làm của Game9K **không dự** (Game9K là ban tổ chức).
- Tối đa **40 bài** (theo sức QA trong 5 ngày). Đủ 40 thì đóng nhận bài sớm và báo trên trang.

## 6. Giải

Luật sự kiện hiện tại ghi "không giải thưởng tiền", và nhà tài trợ chỉ đứng tên, không tặng giải ([tài liệu 36](36-nha-tai-tro-su-kien.md)). Bản này **không có giải tiền**. Giải là quyền lợi trên trang:

| Giải | Số lượng | Quyền lợi |
| --- | --- | --- |
| **Nhất Jam Tết** | 1 | Thẻ nổi bật đầu trang chủ 14 ngày; 1 ngày thử thách ngày; huy hiệu studio "Jam Tết 2027 · Nhất"; ưu tiên QA khi lên Launchpad |
| **Người chơi thương nhất** (điểm số liệu cao nhất) | 1 | Như trên, 7 ngày trang chủ |
| **Giám khảo chọn** (đẹp nhất, đúng tinh thần "thương nhau" nhất) | 2 | Kệ "Jam Tết" giữ thêm 30 ngày; huy hiệu studio |
| Mọi bài đạt QA | tất cả | Lên kho Game9K như game studio thường, có **hồ sơ ra mắt** với số liệu 14 ngày Tết |

Người chơi không có giải, chỉ có một huy hiệu nhỏ "Đi chợ Jam Tết" khi chơi xong một lượt ở 5 game jam khác nhau. Không chuỗi ngày, không đếm ngược gây sốt ruột, không đổi điểm lấy quà.

## 7. Chấm điểm

Chỉ những bài có từ **100 người chơi khác nhau** trở lên mới vào xếp hạng số liệu. Bài dưới mức này vẫn được giám khảo chọn.

`Điểm jam = 0,25·pct(thời gian chơi TB/người) + 0,20·pct(D1) + 0,15·pct(D7) + 0,10·pct(tỉ lệ bấm vào chơi) + 0,30·Giám khảo`

- `pct` là phân vị **trong các bài jam**, theo cách của cổng 5.
- Bài không gọi SDK lấy thời gian chơi từ `PLAY_TIME`. D1, D7 tính theo `GAME_LOAD`, nên vẫn có điểm.
- Giám khảo (3 người, gồm chủ dự án) chấm thang 0–100 theo 4 tiêu chí ngang nhau: đẹp, phút đầu dễ hiểu, đúng chủ đề, tinh thần thương nhau.
- **Chống cày:**
  - không tính lượt của thành viên studio đó, của tài khoản tạo trong 24 giờ trước lượt chơi, hay lượt có cờ bất thường (`PlayEvent.flags`);
  - mỗi người chỉ góp 1 lần cho D1 và D7, và thời gian chơi tối đa 60 phút mỗi người mỗi bài.
- Bảng công khai hiện người chơi và thời gian chơi TB, **không hiện điểm jam** cho tới ngày công bố, để studio không chạy theo con số giữa chừng.

## 8. Người chơi thấy gì

- `/jams/lunar-new-year-2027`: trang jam theo đường dẫn tiếng Anh, nằm trong menu Sự kiện.
  - Trước 30/01: giới thiệu, lịch, luật, nút "Gửi game dự jam" cho studio.
  - Từ 30/01: lưới bài dự thi giống ảnh RUN, gồm ảnh bìa, tên, studio, người chơi. Sắp xếp mặc định **ngẫu nhiên theo ngày**, để bài nào cũng có lượt đầu bảng; có lọc theo thể loại.
- Trang sự kiện Tết thêm một kệ "Jam Tết" ngay dưới kệ chính.
- Lúc đang chơi chỉ có game (luật P2): không đếm ngược, không bảng xếp hạng chen vào.

## 9. Kỹ thuật (ước lượng, làm sau khi duyệt)

- **Một migration cho cả tính năng** (CLAUDE.md):
  - bảng `GameJam` (slug, chủ đề, các mốc ngày, `maxEntries`);
  - bảng `JamEntry` (`jamId`, `submissionId` duy nhất trong jam, `studioId` duy nhất trong jam, trạng thái, điểm giám khảo, điểm cuối);
  - RLS chỉ cho admin ghi điểm.
  - Test trên PGlite trước, áp Supabase một lần.
- Form `/studio/submit` thêm ô "Dự Jam Tết 2027" khi jam đang mở nhận bài. QA dùng luồng sẵn có, thêm cột "Jam" trong tab Duyệt game.
- Tính điểm bằng một job chạy một lần sau 12/02, ghi kết quả vào `JamEntry`; admin xem lại rồi bấm công bố.
- Trang jam render ở máy chủ, nhẹ. Ảnh bìa dùng `imageUrl` của bài gửi.
- Test: luật một bài một studio, chặn sau hạn chót, công thức điểm, loại lượt của studio, đường dẫn tiếng Anh, điện thoại 390×844.
- Ước lượng: 1 phiên làm, khoảng 1–2 ngày, xong trước 05/01/2027.

## 10. Quyết định (22/12/2026)

Chủ dự án duyệt mặc định:

1. **Không có giải tiền**, đúng luật sự kiện hiện tại. Nhà tài trợ (nếu có) chỉ đứng tên trang jam như tài liệu 36.
2. **Nhận cả bản Tết của game đã lên kệ**, chấm chung một bảng với game mới.
3. **Tối đa 40 bài**; từ **100 người chơi** khác nhau mới vào xếp hạng số liệu.
4. Chủ đề **"Sum họp"**, lịch như §3.
5. Ban giám khảo 3 người: chủ dự án và 2 người do chủ dự án chọn trước 13/02/2027. Trang jam chỉ ghi "Ban giám khảo Game9K" cho tới khi có tên.

## 11. Đã làm (22/12/2026, nhánh `claude/game-jam-tet-2027`)

Làm theo §8, §9 và quyết định §10. **Chưa áp lên Supabase**: migration chờ chủ dự án duyệt (phiên cha xin quyền và áp một lần).

### Database: một migration

`prisma/migrations/20270123100000_game_jam/migration.sql`, test `tools/db-test/game_jam.test.sql` (`npm run test:db` chạy trên PGlite).

- Bảng `GameJam`: slug tiếng Anh, chủ đề, các mốc giờ Việt Nam (`opensAt`, `closesAt`, `fixDeadline`, `playStartsOn`, `playEndsOn`, `d7LastFirstDay`, `resultsOn`), `maxEntries` 40, `minPlayers` 100, `playCapMinutes` 60, giờ tính điểm và công bố.
- Bảng `JamEntry`: `kind` NEW (game mới) hoặc UPDATE (bản Tết của game đã lên kệ, kèm ghi chú 10–300 chữ); trạng thái ENTERED → ACCEPTED | RETURNED | WITHDRAWN; 4 điểm giám khảo 0–100; số liệu và điểm.
  - Mỗi jam: `(jamId, submissionId)` và `(jamId, studioId)` duy nhất, tức một bài một studio.
- Trigger giữ luật: chỉ nhận bài trong khung `opensAt..closesAt`, studio đang hoạt động, đúng studio của bài gửi, chưa đủ 40 bài (khoá theo jam); jam, bài gửi, studio, loại không đổi được; duyệt bài, ghi điểm giám khảo, ghi số liệu: chỉ admin (`app_private.is_admin`); công bố rồi thì điểm khoá; công bố chỉ sau khi hết khung chơi.
- Game mới được duyệt ở hàng QA thì bài jam tự sang "Đạt QA"; studio rút bài thì bài jam rút theo.
- RLS bật, không cấp quyền cho anon, authenticated; hàm `REVOKE ... FROM PUBLIC`. Đọc, ghi chỉ qua máy chủ.
- Seed jam `lunar-new-year-2027`: mở 05/01/2027 00:00, hạn chót 24/01 23:59:59, sửa tới 28/01 23:59:59 (giờ Việt Nam), chơi 30/01–12/02, D7 tới 05/02, công bố 20/02.
- Hàm:
  - `app_private.jam_metrics(jam)`: số liệu từng bài đạt QA theo §7;
  - `app_private.jam_compute(slug, admin)`: nút "Tính điểm";
  - `app_private.jam_publish(slug, admin)`: nút "Công bố";
  - `app_private.jam_market_games(player, slug)`: cho huy hiệu.

### Cách tính điểm (§7), đúng như SQL

- Chỉ lượt chơi trong 30/01–12/02, `flags = 0`, không phải thành viên studio của bài, tài khoản đã tạo từ 24 giờ trước lượt chơi (lấy mốc cũ hơn của `Player` và `User`).
- Thời gian chơi mỗi người: lớn hơn của tổng `PLAY_TIME` và tổng thời lượng `ROUND_END`, tối đa 60 phút mỗi bài.
- D1, D7 theo `GAME_LOAD`, mỗi người góp một lần ở ngày đầu tiên được tính; D7 chỉ người chơi lần đầu tới hết 05/02.
- "Tỉ lệ bấm vào chơi": người đã chơi thật (`ROUND_START`, `ROUND_END` hoặc từ 30 giây `PLAY_TIME`) trên người đã mở game (`GAME_LOAD`). Game9K chưa đo lượt hiện thẻ, nên đây là cách đo gần nhất; ghi lại để chủ dự án biết.
- `pct` là `percent_rank` trong các bài đủ 100 người chơi (một bài duy nhất: 50), như cổng 5. Bài dưới 100 người có số liệu, không có điểm jam, vẫn được giám khảo chọn. Bài đủ người mà chưa chấm giám khảo: có điểm số liệu, điểm jam để trống.
- Bản TypeScript `jamScores` trong `src/lib/jams/rules.ts` cho cùng kết quả (test `tests/player/game-jam.test.ts` dùng đúng ca của test SQL).

### Trang và luồng

- `/studio/submit`: khi jam đang nhận bài, form gửi game mới có ô "Dự Jam Tết 2027" (đã tích sẵn khi vào từ `?jam=lunar-new-year-2027`), ghi chỗ còn lại. Bài và bài jam tạo trong cùng một giao dịch; quá hạn, đủ 40 bài hay studio đã có bài thì báo rõ, game vẫn gửi thường được.
  - Tab "Cập nhật game": game đã lên kệ có nút "Gửi bản Tết dự Jam Tết 2027" và ô ghi bản Tết có gì mới. Bản build Tết đi qua QA bản mới như thường; admin cho bài jam đạt QA.
- Admin, tab Duyệt game: khối "Game Jam Tết 2027" (số bài, nút Tính điểm, Công bố, 4 ô điểm giám khảo cho bài đạt QA, số liệu và điểm), nút lọc "Chỉ bài Jam" và nhãn Jam trên từng bài trong hàng QA. Không có cron.
- `/jams/lunar-new-year-2027`: render ở máy chủ, chữ không gửi xuống trình duyệt; JavaScript của trang chỉ có bộ lọc thể loại.
  - Trước 30/01: giới thiệu, chủ đề, lịch, ai được dự, danh sách không nhận ngày Tết (§4), giải (không giải tiền), cách chấm, nút "Gửi game dự jam" và "Gửi bản Tết".
  - Từ 30/01: lưới bài đạt QA còn chơi được, sắp ngẫu nhiên theo ngày (giống nhau cả ngày, đổi ngày sau), lọc theo thể loại, hiện người chơi và thời gian chơi TB. Điểm jam chỉ hiện từ 20/02 và sau khi admin công bố.
  - Có trong sitemap (cùng chỗ với trang sự kiện), 12 ngôn ngữ (`copy.ts` và `copy-locales/`), metadata riêng.
- Trang Sự kiện (`/events`) có khối "Jam Tết"; trang sự kiện Tết có kệ "Jam Tết" ngay dưới game chính. Từ 30/01 kệ hiện tối đa 8 game theo thứ tự trong ngày.
- Huy hiệu "Đi chợ Jam Tết" trong hệ huy hiệu số liệu (`jamMarket`, ngưỡng 5): chơi xong một lượt (một `ROUND_END`, hoặc 3 phút với game không gọi SDK) ở 5 game jam khác nhau trong 30/01–12/02. Hiện từ 30/01. Không chuỗi ngày, không đếm ngược, không quà.

### Kiểm tra

- `npm run test:db`, `npm run test:schema`, `npm run test:player`, `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npm run perf:budget` (ngân sách mới `/jams/[slug]` 165 kB).
- Điện thoại: `tests/mobile/game-jam.test.mjs` (dùng `launch(engine)` và `ENGINES`): không cuộn ngang, nút cao từ 44px, không hiện điểm jam trước ngày công bố.
- Ảnh chụp 390×844 và 1440×900, hai trạng thái, trong `docs/screenshots/game-jam/`. Trạng thái "đang chơi" dựng bằng `G9K_JAM_DEMO=play` với bài mẫu (tên, studio, số liệu bịa; ảnh bìa là game của Game9K), không bao giờ bật trên Vercel.

### Còn để chủ dự án quyết

- Duyệt ảnh chụp trang jam trước khi gộp PR.
- Duyệt và áp migration lên Supabase (phiên cha).
- Thẻ nổi bật trang chủ và huy hiệu studio cho bài thắng giải: làm sau khi có kết quả (20/02/2027), chưa nằm trong bản này.

## 12. Bàn giao (22/12/2026, chuyển sang phiên mới theo yêu cầu đổi model)

Commit cuối của phiên này có "WIP" trong tiêu đề. §11 mô tả những gì đã viết; mục này ghi cái gì đã kiểm, cái gì còn dở.

### Đã xong và đã kiểm

- Migration `prisma/migrations/20270123100000_game_jam/migration.sql` cùng test `tools/db-test/game_jam.test.sql`: `npm run test:db` qua hết (97 migration).
- `prisma/schema.prisma` có model `GameJam`, `JamEntry` và quan hệ ngược ở `User`, `Studio`, `GameSubmission`: `npm run test:schema` khớp.
- `npm run test:player`: 1142/1142 qua, gồm `tests/player/game-jam.test.ts`.
- `rm -rf .next/types && npx tsc --noEmit` sạch; `npm run lint` không cảnh báo.
- `npx next build` thành công (Compiled successfully). `npm run perf:budget`: `/jams/[slug]` 154,1 / 165 kB.
- `node --import tsx tools/i18n/check-page-copy.mjs 'jams/[slug]'`: 10 bản dịch khớp.
- Khoá dịch 12 ngôn ngữ thêm bằng `tools/i18n/batches/game-jam.json` (51 khoá `jam.*`, `badge.jamMarket.*`, `seo.jam.*`).

### Còn dở (việc tiếp theo, theo thứ tự)

1. Chạy `npm run build` (có `prisma generate`), rồi `npm run perf:budget` lại một lần.
2. Test điện thoại và chụp ảnh. File `tests/mobile/game-jam.test.mjs` đã viết, **chưa chạy lần nào**.
   - Trạng thái trước 30/01: build thường, `PORT=3005 npx next start -p 3005`, rồi chạy `MOBILE_BASE=http://localhost:3005 JAM_SHOTS=docs/screenshots/game-jam node --test tests/mobile/game-jam.test.mjs`.
   - Trạng thái đang chơi: build **và** start đều phải có `G9K_JAM_DEMO=play`, chạy lại lệnh trên với cùng biến. Ảnh ra file `before-*.png` và `play-*.png`.
   - Xem ảnh tận mắt; tắt đúng tiến trình `next-server` mình đã mở.
3. Chạy cả bộ `npm run test:mobile` (trang mới chưa có trong `PAGES` của `tests/mobile/helpers.mjs`; có thể thêm).
4. Đẩy lên nhánh, mở PR vào `main`, **không gộp** (chủ dự án duyệt ảnh trước).
5. Nhắn phiên cha số PR, đường dẫn migration, tóm tắt SQL. **Không đụng Supabase.**

### Cần biết, chỗ dễ sai

- Luật nằm trong trigger SQL: `app_private.jam_entry_guard`, `game_jam_guard`, `jam_entry_follow_submission`. Lỗi trả về dạng `jam.full`, `jam.closed`… và `src/lib/jams/server.ts` (`jamError`) đổi thành mã API `jam_full`…
- Mốc ngày có ở hai chỗ: seed trong migration và `JAM_TET_2027` trong `src/lib/jams/rules.ts`. Test player so hai chỗ này với nhau. Migration đã áp rồi thì không được sửa.
- Một số ràng buộc có sẵn dễ vấp khi viết test SQL:
  - `GameSubmission` lên APPROVED phải có `qaGates` đủ 4 "pass";
  - `PlayEvent.durationMs` tối đa 3.600.000 mỗi sự kiện.
- `percent_rank` trả về `double precision`: phải ép sang `::numeric` trước khi `round(…, 2)`.
- Trang jam là server component. Chữ của trang nằm ở `src/app/[lang]/jams/[slug]/copy.ts` và `copy-locales/`, tải bằng `jamCopy(locale)`, không dùng `usePageCopy`. Kệ jam (`src/components/jams/jam-shelf.tsx`) cũng là server component, truyền vào `EventView` qua prop `jamShelf`.
- Sitemap: trang jam được thêm trong `src/lib/seo/sitemap-data.ts` (`JAMS.map(jamPath)`), **không** thêm vào `SITEMAP_PAGES`, vì test đòi mỗi đường trong danh sách đó phải có file page tĩnh.
- `src/lib/player/store.ts` gọi thẳng `app_private.jam_market_games` bằng raw query, không import `src/lib/jams/server.ts` (file đó có `server-only`).
- Từ mới trong đường dẫn (`jam jams entries compute publish`) đã thêm vào `APPROVED` của `tests/player/english-urls.test.ts`.
- Bản demo (`src/lib/jams/demo.ts`) chỉ bật khi `G9K_JAM_DEMO=play` và không phải Vercel.
