# Kiểm thử kỹ thuật Game9K, 19/12/2026

Đội Kỹ thuật, theo kế hoạch [`ke-hoach-kiem-thu.md`](ke-hoach-kiem-thu.md). Nhánh `claude/qa-technical` tách từ `main`.

## 1. Tóm tắt

| Mức | Số lỗi | Đã sửa trong nhánh này | Còn mở |
|---|---|---|---|
| P0 (hỏng chức năng, lộ dữ liệu, bảo mật) | 4 | 3 | 1 |
| P1 (sai rõ trên điện thoại, trình duyệt phổ biến, API) | 11 | 2 | 9 |
| P2 (nhỏ) | 33 | 2 | 31 |

**5 lỗi nặng nhất**

1. **API-1 (P0, đã sửa).** Có thể chiếm tài khoản qua liên kết Steam. Cookie `steam_link_user_id` chứa id thô, không ký. Kẻ xấu đặt cookie này bằng id của nạn nhân, đăng nhập bằng Steam của mình, và Steam đó được gắn vào tài khoản nạn nhân. Trang thật hiện **chưa bật Steam** (`/api/auth/providers` chỉ có Google và Discord), nên lỗi chưa khai thác được. Nếu bật Steam mà không có bản sửa thì khai thác được ngay.
2. **API-2 (P0, đã sửa).** Hồ sơ riêng tư bị lộ danh sách game và số game theo trạng thái, kể cả hồ sơ của người dưới 18 tuổi. Chỉ cần biết `userId` là gọi được API, không cần đăng nhập.
3. **API-3 (P0, đã sửa).** Tra theo tên đăng nhập trả về tên thật, bio, `role` và `id` của mọi hồ sơ, kể cả hồ sơ riêng tư. `id` lấy được ở đây là đầu vào cho API-1 và API-2.
4. **EMB-1 (P0, chưa sửa, cần quyết).** Khoảng 53% kho (1.148/2.177 game) chạy trong khung `play.gamepix.com`. Khung này nạp Google Tag Manager (`GTM-K7CPNRZ`) ngay khi mở, và nạp iubenda với `countryDetection` (chỉ hỏi đồng ý ở EU và Mỹ). Người chơi Việt Nam, kể cả trẻ em, có thể bị theo dõi trước khi đồng ý: ngược luật A7. Xem mục 5b. Lỗi do Đội Game thủ phát hiện, Đội Kỹ thuật xác minh từ mã.
5. **DB-4 (P1).** `prisma/schema.prisma` lệch xa các migration. Nếu ai đó chạy `prisma migrate dev` hay `prisma db push` lên Supabase thì sẽ **xoá bảng `JourneyMomentSeen`** và **37 khoá ngoại**.

Lỗi P1 tiếp theo: **K-1**, trang chủ trên máy tính bị dịch chuyển bố cục (CLS 0,25) khi cuộn.

**Cần PM hoặc chủ dự án quyết:** xem mục 9.

## 2. Môi trường và cách làm

- **Bản build:** `npm run build` của nhánh `main` (commit tách nhánh). Chạy `next start -p 3005` trên máy chạy thử.
- **Database cho bản build:** Postgres 16 tạm trên chính máy chạy thử, nạp đủ 84 migration, không có dữ liệu. Đây không phải Supabase; không SQL nào được áp lên Supabase. Biến môi trường là giá trị giả (`AUTH_SECRET` test, `CRON_SECRET` test, không có khoá OAuth). Vì vậy:
  - mọi trang chỉ xem được ở vai **khách chưa đăng nhập**;
  - trang cần dữ liệu thật hiện ở trạng thái trống.
- **Trình duyệt:** Chromium (Playwright 1.63), khổ 390×844 (điện thoại, có cảm ứng) và 1440×900. Mọi request ra ngoài bị chặn, ảnh ngoài thay bằng ô trống. Riêng game chơi cùng thì không chặn (xem G-2).
- **Trang thật https://game9k.com:** chỉ đọc (GET). Tối đa 1 request mỗi giây, khoảng 45 request tất cả. Không đăng nhập, không gửi form.
- **Phần API và database** do hai phiên phụ đọc mã và curl bản build (không cookie). Tôi đã tự đọc lại mã của các lỗi P0 trước khi sửa.

## 3. Bộ kiểm tra có sẵn

| Lệnh | Kết quả trên `main` | Sau khi sửa |
|---|---|---|
| `rm -rf .next/types && npx tsc --noEmit` | đạt (26 s) | đạt |
| `npm run lint` | đạt, 0 cảnh báo | đạt |
| `npm run test:db` | đạt: 84 migration, 54/54 file SQL | đạt |
| `npm run test:player` | đạt: 744/744 ca | đạt: 753/753 ca (thêm 9 ca); sau khi gộp main mới (PR #209): 762/762 |
| `npm run build` | đạt (1 phút 53 giây). Có 28 lỗi Prisma `DATABASE_URL` lúc dựng trang tĩnh, bình thường khi không có DB | đạt |
| `npm run perf:budget` | đạt, cả 32 trang dưới ngưỡng | đạt, không trang nào tăng |
| `MOBILE_BASE=http://localhost:3005 npm run test:mobile` | đạt: 119/119 ca (4 phút 23 giây, Chromium) | đạt: 125/125 ca. Thêm `/playground` và `/playground/box-puzzle`; trước khi sửa K-9, test của `/playground/box-puzzle` đỏ |

## 4. Quét mọi trang (79 đường dẫn × 2 khổ màn hình)

Gồm 75 trang trong `src/app`, kèm vài biến thể (`/games?category=…`, mã sai, đường dẫn không có thật). Script: `crawl.mjs` của phiên này. Script không nằm trong repo; cách làm như skill `game9k-screen-check`.

**Không có:** trang 500, lỗi JavaScript chưa bắt (trừ `/api/docs`, xem SEC-2), cuộn ngang ở cả hai khổ, khoá dịch thô hiện ra trang.

### Trang cần dữ liệu thật hoặc đăng nhập (chưa kiểm được nội dung, chỉ kiểm vỏ)

- **Cần đăng nhập:** `/admin/*`, `/expert`, `/user/settings` (hiện trang đăng nhập); `/friends/[id]/*`, `/family/[id]`, `/universe/[groupId]`, `/me/*`, `/journey/*` (hiện lời mời đăng nhập); `/studio/submit`, `/studio/games/[slug]`, `/studio/launchpad`, `/studio/insights`.
- **Cần dữ liệu:** `/c/[code]`, `/s/[code]`, `/launchpad/[id]`, `/user/[username]`, `/admin/review/[id]`, `/daily` (thử thách của ngày), `/leaderboard`.
- **Cần IGDB:** `/game/[slug]`.

### Dung lượng JS

- Theo bảng build, đo ở lần tải đầu (gzip):
  - **`/admin` 269 kB** và **`/game/[slug]` 239 kB** vượt mức "phải tìm nguyên nhân" (> 260 kB) hoặc mức "ổn" (≤ 220 kB) của skill `game9k-fast-load`;
  - hai trang này không có trong `BUDGETS` (K-2);
  - mọi trang khác ≤ 219 kB.
- Đo thực tế trên trình duyệt (tổng JS đã tải sau 3 giây và một lần cuộn, kể cả phần nạp lười):
  - trung vị 365 kB (điện thoại);
  - lớn nhất là `/journey/sky` 548 kB, `/game/[slug]` 469 kB, `/play/[id]` 440 kB.

### CLS (đo bằng PerformanceObserver, gồm cả lúc cuộn)

| Trang | 390×844 | 1440×900 | Nguồn dịch chuyển |
|---|---|---|---|
| `/` | 0 | **0,268** | 0,247: thẻ game trong kệ "Rèn trí nhớ và logic" nhảy sang phải một ô khi kệ cuộn vào màn hình (K-1). 0,033: menu đầu trang lệch khoảng 211px sau khi hydrate |
| `/journey/[planet]` | 0 | 0,275 | chân trang nhảy khi khối "cần đăng nhập" hiện (K-6) |
| `/friends/[id]`, `/friends/[id]/story/*`, `/me/skills`, `/chip/garage` | 0 | 0,11–0,14 | chân trang nhảy khi phần tải sau hiện (K-6) |

### Vùng chạm

- Không còn nút nào dưới 24px, trừ các chỗ sau:
  - `/playground`: link PuzzleScript, Bitsy… chỉ cao 20px; link "← Tự làm game" ở trang con cao 17px (K-5, **đã sửa**);
  - ô chọn 16–20px có nhãn bấm được ở `/copyright` và `/playground/test-game`. Chấp nhận được.
- Số phần tử bấm được cao 24–43px còn nhiều, nhất là thẻ game trong kệ trang chủ (khoảng 200). Phần lớn là link trong thẻ, cả thẻ vẫn bấm được nên không tính là lỗi.

## 5. Game tự làm (`public/g/`, 20 file HTML)

- **Cách chơi:**
  - mỗi game mở trong iframe như `/play/[id]`, bấm nút bắt đầu, rồi chạm hoặc bấm phím ngẫu nhiên tới 45–70 giây hoặc tới khi có `round_end`;
  - ghi lại mọi `postMessage` `g9k:*`, request, lỗi console và cảnh báo `[G9K]`;
  - ở giây thứ 3 của lượt, giả lập ẩn tab (`document.hidden`, sự kiện `visibilitychange` và `blur`) trong 5 giây.
- **Kết quả chung (cả 2 khổ màn hình):**
  - **0 cảnh báo `[G9K]`**: không game nào gọi start hai lần, end hai lần hay gửi điểm không phải số;
  - mọi `round_end` có điểm đều là số nguyên; `round_end` không điểm chỉ xuất hiện khi lượt thua hoặc người chơi bấm dừng, theo thiết kế;
  - **0 request ra ngoài** khi chơi một mình;
  - **0 lỗi console**, trừ snow-plow (G-1).

| Game | Có `round_start` | Có `round_end` trong lúc chơi ngẫu nhiên | Gửi `g9k:ready` | Ghi chú |
|---|---|---|---|---|
| bubble-pop (game mẫu của `/playground/test-game`) | có | có, điểm 2–4 | không | |
| chain-fold | có | có (thua, không điểm) | có | |
| chess-3d, chess-ladder | có | không (ván dài) | có | |
| five-balls, gomoku, mandarin-square-capturing, merge-2048, snake, tower-stack, star-raid, quick-tap, mental-math, snow-duel | có | có, điểm là số | không | |
| minesweeper | có | có (thua, không điểm) | không | điểm là thời gian, thua thì không ghi điểm: đúng |
| memory-match, sudoku, number-order | có | không trong 70 giây | không | ván dài hơn thời gian thử |
| snow-maze | có | không | có | |
| snow-plow | có | không | không | G-1, G-2 |

- **Tạm dừng khi ẩn tab:**
  - các game dùng `Clock` của `shell.js` chỉ đếm giờ khi tab đang hiện; vòng lặp vẽ dùng `requestAnimationFrame`, trình duyệt tự dừng khi tab bị ẩn;
  - khi giả lập ẩn tab, nội dung chữ của 19/20 game đứng yên;
  - snow-plow vẫn tăng điểm của máy chơi cùng. Lý do: giả lập không dừng được `requestAnimationFrame`. Trên trình duyệt thật, khi tab bị ẩn thì `requestAnimationFrame` dừng, nên không tính đây là lỗi. Cần thử lại trên máy thật.

## 5b. Game bên thứ ba: theo dõi trong khung game (EMB-1)

Đội Game thủ báo: không chơi thật được game GamePix vì máy thử bị chặn `games.builds.gamepix.com`. Khung GamePix tải Google Tag Manager và iubenda, rồi hiện màn chờ "TenTrix · OK, PLAY NOW!". Phần dưới là những gì kiểm được mà không cần chơi.

### Kiểm từ mã và cấu hình

| Hạng mục | Hiện trạng | Nhận xét |
|---|---|---|
| Nguồn game | `src/data/playcombo-games.json`: 1.148 game `play.gamepix.com/<slug>/embed?sid=…`, 593 game `html5.gamemonetize.co`, 435 game `cdn.htmlgames.com` | Khoảng 99% kho chạy mã của bên thứ ba |
| Khung nhúng | `src/app/play/[id]/play-game-frame.tsx:637`, mỗi trang một iframe, chỉ tải khi mở `/play/[id]` | Đúng skill `game9k-fast-load` |
| `sandbox` | `src/lib/player/sandbox.ts`: game ở origin khác nhận `allow-scripts allow-forms allow-popups allow-pointer-lock allow-orientation-lock allow-same-origin` | Game **không** đọc được cookie hay storage của Game9K (origin khác). Nhưng sandbox **không chặn** khung tải script và gửi request ra ngoài, nên GTM vẫn chạy |
| `allow` | `autoplay; fullscreen; gamepad; microphone; accelerometer; gyroscope` | Header `Permissions-Policy: microphone=()` đã tắt micro cho mọi khung, nên `microphone` ở đây vô tác dụng. **Cảm biến chuyển động** (accelerometer, gyroscope) được giao cho mọi game bên thứ ba; đây là nguồn dữ liệu lấy dấu vân tay máy (fingerprinting) |
| `referrerPolicy` | `no-referrer-when-downgrade` | Gửi **cả URL** trang Game9K (đường dẫn và query) cho GamePix, GameMonetize, htmlgames. Hiện URL `/play/[id]` không chứa dữ liệu cá nhân, nhưng nên giới hạn thành `strict-origin-when-cross-origin` (chỉ gửi `https://game9k.com/`). GamePix vẫn biết site nhúng là game9k.com |
| CSP | Trang Game9K không có CSP (SEC-1) | Kể cả khi có, CSP của trang cha **không quản được** script bên trong iframe khác origin; chỉ giới hạn được `frame-src` |
| Trang nhúng GamePix | Một GET tới `play.gamepix.com/2048-blocks-destruction/embed?sid=NNO65` (19/12/2026): HTML 10,8 kB, nạp `cdn.iubenda.com/cs/iubenda_cs.js`, `safe-tcf-v2.js`, `gpp/stub.js`, `cs.iubenda.com/sync/1944774.js`. Đoạn GTM `GTM-K7CPNRZ` (layer `dataLayerGPX`) chèn `gtm.js` **ngay khi tải trang, không chờ đồng ý**. Cấu hình iubenda có `countryDetection: true`, `googleEnableAdvertiserConsentMode: true` | Với `countryDetection`, banner đồng ý thường chỉ hiện ở nơi luật buộc (EU, Mỹ…). Ở Việt Nam có thể **không có banner** mà GTM vẫn chạy. Những gì GTM nạp tiếp (Analytics, quảng cáo) phải xem trên máy thật |
| Trang nhúng GameMonetize | Ví dụ `html5.gamemonetize.co/mzfa4j7…/`: nạp `h5gamessdk.yyggames.com/sdk/YYGGames.js` | SDK của nhà phát hành, thường kèm quảng cáo. Cần xem trên máy thật |
| Trang nhúng htmlgames | Ví dụ `cdn.htmlgames.com/…/index.html`: chỉ `js/ThirdParty.js`, `js/game.js` | Chưa thấy theo dõi trong HTML; cần đọc `ThirdParty.js` trên máy thật |
| Lọc game bài | Ví dụ trên là "Alhambra Solitaire" (`id: alhambrasoli`, category `cards`), vẫn nằm trong JSON và `play-ids.json`. Trang thật `/play/alhambrasoli` trả trang "Không tìm thấy", tức bộ lọc `tools/catalog/block.mjs` đã chặn đúng luật A1 | Mã trả vẫn là 200 (soft-404, xem K-3) |

### Cần kiểm trên máy thật (mạng mở, điện thoại và máy tính, tại Việt Nam)

1. **Trước khi bấm gì:** mở `/play/<game GamePix>` với DevTools → Network, lọc `google|doubleclick|gtm|iubenda|facebook`. Ghi những request đi trước mọi lần chạm, nhất là `collect` của Analytics và quảng cáo.
2. **Banner đồng ý:** iubenda có hiện banner ở Việt Nam không. Bấm "Từ chối" thì GTM còn gửi gì nữa không.
3. **Cookie:** xem Application → Cookies của khung `play.gamepix.com` (`_ga`, `_gid`, IDE…), có bị phân vùng (partitioned) trên Safari và Chrome không.
4. **Màn chờ "OK, PLAY NOW!":** đó là quảng cáo xen (interstitial), màn đồng ý hay màn tải của GamePix. Nếu là quảng cáo trước lượt đầu thì ngược skill `game9k-fast-load` mục 4.
5. **GameMonetize và htmlgames:** lặp lại bước 1–4 cho mỗi nhà, mỗi nhà vài game.
6. **Tài khoản dưới 18 tuổi** đi đúng các bước trên: hiện chưa có gì khác biệt cho trẻ em.

### Đề xuất (cần chủ dự án chọn; tôi chưa sửa gì trong nhánh này)

| # | Cách | Hiệu quả | Giá phải trả |
|---|---|---|---|
| 1 | **Ngay, nhỏ:** `referrerPolicy="strict-origin-when-cross-origin"` và bỏ `microphone; accelerometer; gyroscope` khỏi `allow`, chỉ bật cảm biến cho game khai cần | Bớt rò URL và dấu vân tay máy | Rủi ro thấp; cần thử vài game GamePix để chắc `sid` vẫn nhận |
| 2 | **Cổng theo tuổi:** người dưới 18 và khách chưa rõ tuổi chỉ được chơi game "sạch": game tự làm `public/g/`, studio tự host ở tên miền riêng (doc 25), và nhà phát hành đã kiểm không theo dõi. Game GamePix và GameMonetize ẩn với nhóm này | Đúng tinh thần luật A7 với trẻ em | Kho cho trẻ em và khách nhỏ đi nhiều. Ảnh hưởng thẳng tới P3 "một chạm là chơi" nếu áp cho cả khách |
| 3 | **Màn báo trước khi tải khung bên thứ ba** (một chạm, nhớ lựa chọn): "Game này do GamePix cung cấp và có thể dùng cookie của họ". Người lớn bấm thì tải iframe | Có đồng ý trước khi theo dõi | Thêm một chạm trước khi chơi, ngược P3 |
| 4 | **Xin nhà phát hành bản nhúng không theo dõi** (tham số kids hay no-tracking trong hợp đồng `sid`), rồi kiểm lại bằng bước 1 | Giải quyết tận gốc nếu họ có | Phụ thuộc đối tác |
| 5 | **Thuộc tính `credentialless` trên iframe** (Chrome, Edge) | Khung không dùng được cookie có sẵn, nên khó theo dõi qua nhiều site | Không có trên Safari và iPhone; GTM vẫn chạy. Chỉ là lớp phụ |
| 6 | **Tự host bản build** của game có giấy phép cho phép (ví dụ game mã nguồn mở) trên tên miền riêng có CSP chặt | Cách ly hoàn toàn | Tốn công, cần giấy phép từng game |

Đề xuất của Đội Kỹ thuật: làm (1) ngay sau khi thử trên máy thật. Cho trẻ em và tài khoản dưới 18: (2), cộng (4) với GamePix. Cho người lớn: giữ như hiện tại nếu luật sư xác nhận trách nhiệm thuộc nhà phát hành; nếu không thì dùng (3). Đây là quyết định sản phẩm và pháp lý (`docs/nghiep-vu/47-luat-du-lieu-ca-nhan-2026.md`).

## 6. Bảng lỗi

### P0

| ID | Lỗi | Tái hiện | Mong đợi / thực tế | File | Trạng thái |
|---|---|---|---|---|---|
| API-1 | Chiếm tài khoản qua liên kết Steam | (1) Lấy `id` của nạn nhân qua `GET /api/user/getUserByUsername?username=<tên>`. (2) Trong trình duyệt của mình, đặt cookie `steam_link_user_id=<id nạn nhân>`. (3) Đăng nhập bằng Steam của mình, gọi `POST /api/user/completeSteamLink`; callback `signIn` cũng đọc cookie này. (4) Đăng nhập lại bằng Steam: vào tài khoản nạn nhân | Mong đợi: chỉ gắn Steam vào tài khoản đã bấm "Liên kết Steam". Thực tế: gắn vào bất kỳ id nào nằm trong cookie | `src/app/api/user/completeSteamLink/route.ts`, `src/lib/auth/authConfig.ts`, `src/app/api/auth/link/steam/route.ts` | **Đã sửa.** Cookie mới là `id.hạn.HMAC-SHA256(AUTH_SECRET)`, sống 10 phút, chỉ `/api/auth/link/steam` tạo được (`src/lib/auth/steam-link.ts`). Test: `tests/player/steam-link.test.ts` |
| API-2 | Lộ danh sách game của hồ sơ riêng tư hoặc dưới 18 tuổi | `curl "/api/profile/getInitialData?userId=<id>"` và `curl "/api/game/getAllGameStatusByUserId?userId=<id>&status=all&page=1"`, không cookie | Mong đợi: 404 nếu trang `/user/[username]` cũng không cho xem. Thực tế: 200, trả cả danh sách | `src/app/api/profile/getInitialData/route.ts`, `src/app/api/game/getAllGameStatusByUserId/route.ts` | **Đã sửa.** Dùng chung luật với trang (`src/lib/auth/profile-visibility.ts`). Test: `tests/player/api-guards.test.ts` |
| API-3 | Tra theo tên đăng nhập lộ tên thật, bio, `role` | `curl "/api/user/getUserByUsername?username=<tên>"` và `/api/user/getUserData?username=<tên>` | Mong đợi: hồ sơ riêng tư chỉ trả tên đăng nhập và ảnh, không bao giờ trả `role`. Thực tế: trả đủ | `src/app/api/user/getUserByUsername/route.ts`, `src/app/api/user/getUserData/route.ts` | **Đã sửa.** Thêm: thiếu `username` trả 400 thay vì 401; không tìm thấy trả 404 thay vì 200 `null`. Hai route này không còn chỗ nào trong app gọi, nên có thể cân nhắc xoá |
| EMB-1 | Khung game GamePix (khoảng 53% kho) nạp Google Tag Manager và iubenda ngay khi mở, chưa có đồng ý; ở Việt Nam có thể không hiện banner. Có thể ngược luật A7, nhất là với trẻ em | Mục 5b: một GET tới trang nhúng GamePix và đọc HTML; Đội Game thủ thấy GTM, iubenda và màn "OK, PLAY NOW!" | Không theo dõi trước khi đồng ý; không bao giờ với trẻ em | `src/app/play/[id]/play-game-frame.tsx`, `src/lib/player/sandbox.ts`, `src/data/playcombo-games.json` | **Chưa sửa, cần quyết** (mục 9). Cần kiểm trên máy thật |

### P1

| ID | Lỗi | Tái hiện / bằng chứng | Mong đợi | File | Đề xuất |
|---|---|---|---|---|---|
| API-4 | Kiểm slug game không bao giờ chạy vì thiếu `await` (`!isPlayComboId(x)` luôn sai) | `GET /api/game/getGameStatus?playComboId=khong-co-game-nay&userId=<uuid>` → 200; `getGameRating` → 200 | 404 hoặc 400 | `review/createReview`, `game/updateGameStatus`, `game/removeGameStatus`, `game/getGameStatus`, `game/getGameRating` | **Đã sửa.** Test `tests/player/api-guards.test.ts` đỏ trên mã cũ, xanh trên mã mới |
| K-1 | CLS 0,25 ở trang chủ trên máy tính khi cuộn | Mở `/` ở 1440×900, cuộn xuống 2000px. Thẻ trong kệ "Rèn trí nhớ và logic" dịch sang phải một ô | CLS < 0,1 | `src/components/home/game-rail.tsx`; thứ tự kệ được sắp lại sau khi mount (ghi chú "Taste re-orders the rail after mount") cùng `content-visibility:auto` | Sắp thứ tự trước khi hiện (trên server, hoặc ẩn kệ tới khi sắp xong), hoặc chỉ sắp lại khi kệ còn ngoài màn hình. Xác nhận bằng số đo `web_vital` CLS thật **Đã sửa 20/12/2026 (nhánh `claude/seo-cls-urls`):** lần vẽ đầu đã là thứ tự cuối cho máy chưa chơi (ô khám phá lấy hạt giống từ ngày của server); chỉ sắp theo sở thích khi máy có lịch sử chơi, và kệ đã ở gần màn hình thì giữ nguyên thứ tự; chỗ giữ của kệ lưới trên máy tính là 500px thay vì 300px. Đo bằng `tools/perf/scroll-cls.cjs` (CPU chậm 4x, cuộn ngay khi HTML về, `/api/daily` giả lập): 1440×900 từ 0,125 xuống 0,009 (trung vị 5 lần; lần tệ nhất 0,205 xuống 0,044); 390×844 từ 0,006 xuống 0,002. Cuộn sau khi trang tải xong: 0,033 ở cả hai bản, đều do menu đầu trang (lỗi riêng). Test `tests/mobile/home-rails.test.mjs` |
| API-5 | `game/getGameByIds` nối thẳng `gameIds` vào câu truy vấn IGDB, không kiểm là số; JSON hỏng trả 500 | `POST` với `{"gameIds":["1; fields *"]}` → 200; `{bad json` → 500 | 400, chỉ nhận số nguyên dương | `src/app/api/game/getGameByIds/route.ts`, `src/services/igdbServices/getGameByIds.ts:72` | zod `z.array(z.number().int().positive()).max(50)` |
| API-6 | Đầu vào sai ra 500, không có trần `limit` | `getInitialData?userId=abc` → 500; `&sortBy=password` → 500; `&gameLimit=100000` → 200. `review/getUserReviews?userId=abc` → 500, `getUserReviewCount` cũng vậy | 400, `limit` có trần | `profile/getInitialData`, `review/getUserReviews`, `review/getUserReviewCount` | zod cho query, danh sách trắng cho `sortBy` |
| API-7 | API trả 307 về trang đăng nhập thay vì 401; vượt giới hạn tần suất thì `throw` nên ra 500 | Gọi không cookie: `POST /api/game/updateGameStatus` → 307. `removeGameStatus`, `getCurrentUser`, `updateProfile`, `admin/getUserLogs` cũng vậy | 401 JSON, 429 | 5 route kể trên | Dùng `requireApiUser()` và `enforceRateLimit()` trong `src/lib/gamification/http.ts` |
| API-8 | JSON hỏng ra 500: `catch` chỉ bắt `ZodError` | Thấy trong mã; cần phiên đăng nhập để curl | 400 | `review/createReview`, `review/updateReview`, `report/create`, `report/update`, `user/banUser`, `user/unbanUser`, `admin/testSecurity`, `game/updateGameStatus`, `game/removeGameStatus`, `game/getMultipleGameStatus` | `readJson()` rồi `safeParse` |
| API-9 | Tài khoản bị khoá vẫn viết review, sửa review và gửi báo cáo qua API. Chỉ client chặn | Không thấy kiểm `isBanned` trong các route ghi, kể cả lúc đăng nhập | 403 | `review/*`, `report/create`, `gamification/events`, `feedback` | Thêm helper `requireActiveUser()` |
| API-10 | Khiếu nại bản quyền chỉ giới hạn 5 lần/ngày **theo email**: đổi email là gửi được mãi | Đọc mã | Có giới hạn theo IP | `src/app/api/copyright/route.ts:18` | Thêm `enforceRateLimit()` |
| API-11 | Link thách đấu và chia sẻ hiện `username` của người tạo, kể cả người dưới 18 tuổi. Bảng xếp hạng thì ẩn tên này. **Cần xác minh** với luật A7 | Đọc mã | Dùng chung `publicIdentity()` | `src/lib/share/server.ts:102,115` | |
| K-9 | `/playground/box-puzzle`: hai ô chọn cỡ bảng có chữ 14px, iPhone tự phóng to khi chạm vào | Test `tests/mobile` sau khi thêm trang này vào `PAGES`: `fields under 16px … ['select#? 14px', 'select#? 14px']` | Chữ ≥ 16px trên điện thoại | `src/app/playground/box-puzzle/sokoban-view.tsx:191` | **Đã sửa** (`text-base sm:text-sm`, `min-h-11`). Test `tests/mobile` chặn lỗi quay lại |
| DB-4 | `schema.prisma` lệch migration. Diff sinh ra 171 dòng SQL, gồm `DROP TABLE "JourneyMomentSeen"` và 37 `DROP CONSTRAINT` | `prisma migrate diff --from-migrations prisma/migrations --to-schema-datamodel prisma/schema.prisma` (shadow DB cục bộ) | Schema khớp migration | `prisma/schema.prisma` | Thêm model `JourneyMomentSeen` và các relation (dùng `map:` để giữ tên ràng buộc). Ghi vào `06-ky-thuat-va-quy-trinh.md`: cấm `prisma migrate dev` và `db push` lên Supabase |

### P2

| ID | Lỗi | Bằng chứng | Đề xuất |
|---|---|---|---|
| K-2 | `/admin` (269 kB) và `/game/[slug]` (239 kB) vượt ngân sách skill, không có trong `BUDGETS` | Bảng build | Thêm vào `tools/perf/budget.mjs`, tách phần nặng của trang admin |
| K-3 | Soft-404: trang gọi `notFound()` vẫn trả **200** (có `noindex`). Gặp ở `/test-security`, `/launchpad/x`, `/friends/x/planet`, `/friends/x/journey/*`, `/user/x` (hiện "Không tìm thấy người dùng"). Nguyên nhân: `src/app/loading.tsx` stream trang trước khi page chạy. Ảnh: [`anh/test-security-soft-404-phone.png`](anh/test-security-soft-404-phone.png) | `curl -o /dev/null -w %{http_code} /launchpad/x` → 200, cả trên bản build lẫn game9k.com | Bỏ `loading.tsx` gốc với các route động có `notFound()`, hoặc kiểm tra trong `generateMetadata` (chạy trước khi stream). `/user/x` nên gọi `notFound()` |
| K-4 | Không có `<h1>`: `/auth/auth-error`, `/auth/auth-success`, `/c/[code]` và `/s/[code]` khi mã sai, `/friends/[id]`, `/family/[id]`, `/friends/[id]/journey` khi chưa đăng nhập. Ảnh: [`anh/friends-bad-id-no-heading-desktop.png`](anh/friends-bad-id-no-heading-desktop.png) | Quét trang | Thêm `<h1>` (có thể `sr-only`) |
| K-5 | `/playground`: link công cụ cao 20px, link "← Tự làm game" cao 17px. Ảnh trước khi sửa: [`anh/playground-small-links-phone.png`](anh/playground-small-links-phone.png) | Quét trang 390×844 | **Đã sửa** (`min-h-11`). Thêm `/playground` và `/playground/box-puzzle` vào `PAGES` của `tests/mobile` |
| K-6 | CLS 0,11–0,28 trên máy tính ở trang cần đăng nhập (chân trang nhảy khi khối tải sau hiện) | Mục 4 | Giữ chỗ (`min-h`) cho khối tải sau |
| K-7 | Menu đầu trang trên máy tính lệch khoảng 211px sau khi hydrate (CLS 0,033 trên mọi trang) | Mục 4 | Giữ đúng bề ngang ô tìm kiếm và nút đăng nhập ngay trong HTML |
| K-8 | Khi chuyển trang nhanh, `/api/player/sync` có lúc trả 429 và hiện lỗi console | Gặp khi quét 79 trang liên tục | Chấp nhận được; nên bắt 429 để không in lỗi |
| SEO-1 | **Không có hreflang** ở trang nào lẫn trong sitemap; 11 ngôn ngữ ngoài tiếng Việt không có URL riêng nên máy tìm kiếm không thấy | Quét trang và sitemap | Quyết định sản phẩm (mục 9) |
| SEO-2 | `/games` có canonical là `/games?category=puzzle` | Quét trang | Chấp nhận được nếu `/games` mặc định là Giải đố; nếu không thì canonical `/games` |
| I18N-1 | Dòng ghi công ảnh hành tinh "Ảnh bề mặt: …" hiện tiếng Việt ở cả 12 ngôn ngữ | Mở `/journey/system/lab` với ngôn ngữ `en` | **Đã sửa:** đổi thành "© Solar System Scope (CC BY 4.0) · NASA", không cần dịch. Test trong `he-mat-troi-dep.test.ts` |
| I18N-2 | Tên và mô tả game tự làm chỉ có tiếng Việt: "Đấu pháo tuyết", "Lật thẻ trí nhớ", "Chạm nhanh"… vẫn tiếng Việt khi chọn tiếng Anh | Mở `/`, `/play/g9k-memory-match`, `/me/time` với ngôn ngữ `en` | Thêm `titleEn`/`descriptionEn` vào `src/data/own-games.ts` |
| I18N-3 | Khoá dịch: đủ 2.892/2.892 ở cả 12 ngôn ngữ, không khoá thừa, chuỗi `{x}` khớp. `check-page-copy` đạt. `chip-name.test.ts` đạt | — | Không lỗi |
| SEC-1 | Không có Content-Security-Policy (cả bản build lẫn game9k.com). HSTS có (`max-age=63072000`, Vercel tự thêm). `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` đều có | `curl -I https://game9k.com/` | Quyết định (mục 9): CSP phải cho phép iframe của khoảng 10 host game |
| SEC-2 | `/api-docs.html` tải Swagger UI từ `unpkg.com`, không có SRI. Khi unpkg lỗi thì `/api/docs` báo `SwaggerUIBundle is not defined` | Quét trang | Dùng gói `swagger-ui-dist` có sẵn trong `node_modules`, chép vào `public/`, hoặc thêm `integrity` |
| SEC-3 | Không có khoá bí mật trong `.next/static`. Chỉ 4 biến `NEXT_PUBLIC_*` lên trình duyệt (Clarity id, cờ Steam, VAPID public key, Zalo OA id) | grep bundle | Không lỗi |
| SEC-4 | Clarity: chỉ tải khi có `NEXT_PUBLIC_CLARITY_ID`, người lớn đã đăng nhập và đã bấm đồng ý. Không chạy ở trang phụ huynh, gia đình, studio, game. Đúng luật A7 | Đọc `src/lib/clarity/policy.ts` và `clarity-gate.tsx`; quét trang không thấy request tới `clarity.ms` | Không lỗi. Cần xác nhận: Clarity được chạy ở `/play/[id]` (chỉ ghi trang ngoài, không ghi iframe game) |
| SEC-5 | AI cho người dưới 18: chỉ có một chỗ gọi model ngoài (`src/lib/ai/provider.ts`), qua hai cổng `api/finder` và `api/chip/talk`. Cả hai kiểm người lớn bằng năm sinh trong DB phía server. Curl không cookie trả `not-allowed` | Đọc mã, curl | Không lỗi |
| G-1 | snow-plow: khách bấm "Chơi cùng bạn" thì game gọi `/api/friends` → 401 và hiện lỗi console | Chơi `/g/snow-plow.html` khi chưa đăng nhập | Chỉ gọi khi đã đăng nhập, hoặc API trả 200 danh sách rỗng cho khách |
| G-2 | snow-plow chơi cùng: chỉ khi người chơi chọn mới mở WebSocket tới `0.peerjs.com` (máy chủ PeerJS công cộng) và Supabase Realtime, dùng STUN của Google và Cloudflare. Như vậy địa chỉ IP của người chơi, kể cả trẻ em, đi tới bên thứ ba. Khi chơi một mình thì không có kết nối ngoài (đã thử) | Ghi request | Quyết định (mục 9) |
| G-3 | 16/20 game không gửi `g9k:ready`, nên thời gian tải đo được là theo iframe `load` chứ không theo lúc chơi được | Mục 5 | Gọi `G9K.ready()` trong `Round()` của `shell.js` khi màn bắt đầu hiện |
| API-12 | `/test-security` chỉ admin vào được, người khác thấy 404 (nhưng mã 200, K-3). API có kiểm admin. Kế hoạch kiểm thử yêu cầu trang không mở ở production | curl | Chặn bằng `NODE_ENV === 'production'` hoặc xoá |
| API-13 | `auth/update-session` trả 500 khi chưa đăng nhập, và thực ra không cập nhật gì | `curl -X POST /api/auth/update-session` → 500 | 401, hoặc xoá route |
| API-14 | `auth/oauth-proxy/[provider]`: POST trả `fake_access_token` cho mọi provider; GET chuyển hướng tới đường dẫn tuỳ ý trên cùng origin (`..%2F..%2Fadmin`) | curl | Chỉ nhận `provider === 'steam'` |
| API-15 | `review/getGameReviews` không phân trang | `?limit=100000` bị bỏ qua | Thêm `take`/`skip` có trần |
| API-16 | `game/updateGameStatus`: `status` là chuỗi tuỳ ý, không phải enum | Đọc mã | `z.enum` |
| API-17 | `game/getGameStatus` và `game/checkUserHasGames` vẫn trả trạng thái hoặc có/không có game của bất kỳ `userId` nào (lộ ít hơn API-2) | curl | Chỉ trả cho chính người gọi, hoặc theo `canViewProfileOf()` |
| API-18 | Thiếu giới hạn tần suất ở nhiều route: `review/create·update`, `report/create`, `share` POST, `share/[code]/visit` (thổi phồng được `openCount`), `push` POST, `friends` POST, `friends/[id]/invites`, `astro/guess`, `user/getUserByUsername` (dò tên) | Đọc mã | `enforceRateLimit()` |
| API-19 | `checkRateLimit` cho qua khi DB lỗi hoặc thiếu IP, và ghi một dòng DB cho mỗi request. `allowAi` đếm trong bộ nhớ từng instance | Đọc mã | Cân nhắc bảng đếm theo cửa sổ hoặc Upstash |
| API-20 | Admin: `getUsers`, `getLogs`, `getUserLogs` không có trần `limit`. `banUser`/`unbanUser`/`report/*` nằm ngoài `/api/admin`; `banUser` tra admin theo email | Đọc mã | `Math.min(limit, 100)`, chuyển vào `/api/admin`, dùng `requireAdmin()` |
| API-21 | `api/admin/expert/*` cho cả chuyên gia (không phải admin), theo thiết kế doc 17, nhưng lệch quy ước "admin/** chỉ cho admin" | Đọc mã | Chuyển sang `/api/expert/*` |
| URL-1 | **33 đường dẫn API camelCase** (mục 7) | Liệt kê | Đổi theo skill `game9k-english-urls`, kèm redirect 308 |
| DB-2 | Chỉ khoảng 18 migration có `REVOKE … FROM anon, authenticated`. Trên Supabase, quyền mặc định `GRANT ALL ON TABLES TO anon, authenticated` có thể vẫn còn; RLS không chặn `TRUNCATE` | Đọc migration; DB cục bộ không có quyền mặc định kiểu Supabase nên **chưa xác minh trên Supabase** | Mục 4 của migration đề xuất (mục 8) |
| DB-5 | `FamilyDismissal`: `@@unique([playerId, gameId])` trong schema nhưng DB là chỉ mục một phần; nếu sau này dùng `upsert` với khoá này thì sẽ lỗi | Diff schema | Ghi chú trong schema |
| DB-6 | 8/125 khoá ngoại không có chỉ mục (`GroupPlanetLog.playerId`, `AstroGuess.playerId`, `GroupPlanetWorld.updatedBy`, `StoryBadge.groupId`, `GroupAstroBoost.eventId`, `Feedback.userId`, và 2 bảng rất nhỏ); `cleanup_guests` xoá Player hàng loạt nên phải quét các bảng này | Truy vấn `pg_constraint` | Migration đề xuất, mục 1 |
| DB-7 | `PlayEvent` lọc theo `type='GAME_LOAD'` và khoảng `day`, `PlayerDay` lọc theo `day`, không có chỉ mục | `EXPLAIN` | Migration đề xuất, mục 2 |
| DB-8 | Hai chỉ mục trùng hệt ràng buộc UNIQUE: `idx_user_game_status`, `idx_user_game_review` | `pg_index` | Migration đề xuất, mục 3 |
| DB-9 | Migration `20261220090000_s1_planet_progress` `REVOKE … FROM anon, authenticated` mà không kiểm role có tồn tại. Postgres thường (shadow DB, CI) phải tạo trước hai role này | Đọc migration | Không sửa được (đã áp); ghi chú cho người chạy shadow DB |

Bốn dòng I18N-3, SEC-3, SEC-4, SEC-5 là phần đã kiểm và đạt, không tính vào số lỗi.

**Đã kiểm và đạt:**
- RLS bật ở cả 91 bảng `public`; `anon` và `authenticated` không có quyền nào trên DB cục bộ.
- Mọi hàm (`public` và `app_private`) có `search_path` cố định; 16 hàm SECURITY DEFINER đều có `SET search_path = ''`.
- 33 route `/api/admin/**` từ chối khi không đăng nhập; cron từ chối khi thiếu `CRON_SECRET`.
- `studio/check` chặn SSRF.
- 15 `upsert` và 20 `ON CONFLICT` đều khớp ràng buộc.
- Sitemap: 3 file con, 400 URL; 86 URL mẫu đều trả 200, không `noindex`, canonical khớp chính nó.
- `robots.txt` giống hệt trên game9k.com.
- `www.game9k.com` chuyển 308 về game9k.com; `game9khub.vercel.app` gửi `x-robots-tag: noindex`.

## 7. 33 đường dẫn API camelCase

**Đã đổi 20/12/2026 (nhánh `claude/seo-cls-urls`).** Cả 33 đường đã đổi sang chữ thường, có gạch nối. Đường cũ vẫn chạy bằng rewrite trong máy chủ. Bảng cũ → mới và test: `docs/nghiep-vu/46-duong-dan-tieng-anh.md`, mục 5.

Ngoài `/api` không có đoạn đường dẫn nào chứa chữ hoa, gạch dưới hay từ tiếng Việt.

```
/api/admin/getLogs                  /api/review/createReview
/api/admin/getReviews               /api/review/deleteReview
/api/admin/getStats                 /api/review/getGameReviews
/api/admin/getUserLogs              /api/review/getUserReview
/api/admin/getUsers                 /api/review/getUserReviewCount
/api/admin/testSecurity             /api/review/getUserReviews
/api/game/checkUserHasGames         /api/review/updateReview
/api/game/getAllGameStatusByUserId  /api/user/banUser
/api/game/getGameByIds              /api/user/checkBanStatus
/api/game/getGameRating             /api/user/checkUsername
/api/game/getGameStatus             /api/user/completeSteamLink
/api/game/getMultipleGameStatus     /api/user/getCurrentUser
/api/game/removeGameStatus          /api/user/getUserByUsername
/api/game/updateGameStatus          /api/user/getUserData
/api/profile/getInitialData         /api/user/getUserRole
                                    /api/user/unbanUser
                                    /api/user/unlinkSteam
                                    /api/user/updateProfile
```

Đề xuất: đổi theo kiểu REST danh từ, ví dụ `/api/admin/logs`, `/api/games/status`, `/api/reviews`. Giữ redirect 308 ít nhất 12 tháng và sửa mọi `fetch` trong `src/`. Nên làm thành một PR riêng, vì phải đổi cả client.

## 8. Migration đề xuất (chưa áp, chờ duyệt)

Đã thử trên Postgres cục bộ: áp sạch sau 84 migration, áp lần hai vẫn được, và 54/54 test SQL vẫn đạt. **Chưa ghi vào `prisma/migrations/`** và **không áp lên Supabase**. Nếu chủ dự án duyệt thì làm theo `CLAUDE.md`:
- thêm `@@index` tương ứng vào schema;
- bỏ 2 `@@index` trùng;
- viết một file test SQL;
- áp bằng `apply_migration` vào giờ thấp điểm. `CREATE INDEX` trên `PlayEvent` sẽ khoá ghi trong lúc tạo.

```sql
-- 1. Khoá ngoại chưa có chỉ mục (cleanup_guests xoá Player -> SET NULL quét cả bảng).
CREATE INDEX IF NOT EXISTS "idx_group_planet_log_player" ON "GroupPlanetLog" ("playerId") WHERE "playerId" IS NOT NULL;
CREATE INDEX IF NOT EXISTS "idx_astro_guess_player" ON "AstroGuess" ("playerId") WHERE "playerId" IS NOT NULL;
CREATE INDEX IF NOT EXISTS "idx_group_planet_world_updated_by" ON "GroupPlanetWorld" ("updatedBy") WHERE "updatedBy" IS NOT NULL;
CREATE INDEX IF NOT EXISTS "idx_story_badge_group" ON "StoryBadge" ("groupId") WHERE "groupId" IS NOT NULL;
CREATE INDEX IF NOT EXISTS "idx_feedback_user" ON "Feedback" ("userId") WHERE "userId" IS NOT NULL;
CREATE INDEX IF NOT EXISTS "idx_group_astro_boost_event" ON "GroupAstroBoost" ("eventId");

-- 2. Quét theo khoảng ngày (compute_quality, studio_insights_hours, growth_report).
CREATE INDEX IF NOT EXISTS "idx_play_event_load_day" ON "PlayEvent" ("day") WHERE "type" = 'GAME_LOAD';
CREATE INDEX IF NOT EXISTS "idx_player_day_day" ON "PlayerDay" ("day");

-- 3. Chỉ mục trùng hệt UNIQUE cùng cột.
DROP INDEX IF EXISTS "idx_user_game_status";   -- = "UserGameStatus_userId_gameId_key"
DROP INDEX IF EXISTS "idx_user_game_review";   -- = "Review_userId_gameId_key"

-- 4. App không dùng Data API: thu hồi quyền anon/authenticated, kể cả bảng sau này.
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon')
       AND EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
        EXECUTE 'REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon, authenticated';
        EXECUTE 'REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM anon, authenticated';
        EXECUTE 'ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated';
        EXECUTE 'ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon, authenticated';
        EXECUTE 'ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM anon, authenticated';
    END IF;
END $$;
```

Mục 4 là quyết định chính sách. Snow-plow dùng Supabase Realtime với khoá publishable; kênh Realtime broadcast không cần quyền trên bảng. Dù vậy, **cần thử chơi cùng trên bản preview sau khi áp**.

## 9. Cần PM hoặc chủ dự án quyết

1. **Duyệt migration ở mục 8**, nhất là mục 4 (thu hồi quyền `anon`). Không có lời đồng ý thì không áp.
2. **Hreflang (SEO-1):** giữ một URL cho mọi ngôn ngữ (máy tìm kiếm chỉ thấy tiếng Việt), hay thêm URL theo ngôn ngữ (`/en/...` hoặc `?lang=`) để 11 ngôn ngữ còn lại được lập chỉ mục.
   *Ghi chú kỹ thuật (20/12/2026, chưa làm).* Hreflang chỉ có ích khi mỗi URL ngôn ngữ trả về **HTML bằng đúng ngôn ngữ đó**: tiêu đề, mô tả, canonical và nội dung. Hiện nay trang chủ, `/play/[id]` (2.177 game), sự kiện và danh sách đều là trang tĩnh/ISR bằng tiếng Việt. Ngôn ngữ khác chỉ được đổi trên trình duyệt (localStorage). Nếu chỉ thêm thẻ `hreflang` trỏ tới `?lang=en` thì máy tìm kiếm vẫn nhận HTML tiếng Việt: hoặc nó coi các URL đó là trùng, hoặc nó lập chỉ mục sai ngôn ngữ. Vì vậy phải chọn một trong ba hướng:
   (a) `?lang=`: trang đọc `searchParams` nên hết tĩnh, mỗi lượt xem là một lần render, TTFB và chi phí máy chủ tăng ở 2.177 trang `/play`;
   (b) tiền tố `/en/...`: chuyển cả `src/app` vào `[lang]`, ISR cho từng ngôn ngữ (gấp 12 số trang), sửa mọi `Link`;
   (c) HTTP `Link` header từ middleware: không đổi trang, nhưng HTML vẫn tiếng Việt và hai canonical (thẻ và header) mâu thuẫn nhau; không khuyên dùng.
   Đề xuất: (b), chỉ cho các trang trong sitemap, ISR theo yêu cầu. Cần chủ dự án chọn hướng trước khi làm.
3. **CSP (SEC-1):** có thêm Content-Security-Policy không. Nên bắt đầu ở chế độ `Report-Only`, vì phải liệt kê các host iframe game và ảnh.
4. **Chơi cùng qua máy chủ công cộng (G-2):** IP của người chơi, kể cả trẻ em, đi tới 0.peerjs.com, Google STUN và Cloudflare STUN. Có chấp nhận theo luật dữ liệu cá nhân 2026 không, hay tự dựng máy chủ PeerJS/TURN?
5. ~~**Đổi tên 33 đường dẫn API (URL-1)**~~: đã làm 20/12/2026, xem mục 7.
6. ~~**K-1**~~: đã sửa 20/12/2026 mà không bỏ việc sắp theo sở thích và không cần cookie. Kệ chưa hiện vẫn được sắp; kệ đã hiện thì giữ nguyên.
7. **API-9:** tài khoản bị khoá có còn được đăng nhập và chơi không, hay chỉ bị chặn viết.
8. **Steam:** trước khi bật Steam trên production, phải gộp bản sửa API-1.
9. **Game bên thứ ba và theo dõi (EMB-1, mục 5b):** chọn cách cho trẻ em và khách (cổng theo tuổi, màn báo trước, xin GamePix bản không theo dõi). Cho phép Đội Kỹ thuật làm ngay đề xuất (1) (giới hạn referrer, bỏ quyền cảm biến) sau khi thử trên máy thật.

## 10. Chưa kiểm được

- **Luồng đã đăng nhập** (nhóm, studio, admin, tiến sĩ, giới hạn giờ dưới 18): bản build chạy thử không có tài khoản OAuth thật. Kế hoạch kiểm thử Đợt 0 (ký cookie JWT trong test) cần làm trước.
- **WebKit (iPhone):** máy chạy thử chỉ có Chromium; CI `mobile.yml` chạy WebKit.
- **`/game/[slug]`:** cần IGDB.
- **Quyền thật trên Supabase** (default privileges, pg_graphql, Advisor) và checksum `_prisma_migrations`: không được kết nối.
- **Game GamePix, GameMonetize, htmlgames chạy thật:** máy thử bị chặn host build của nhà phát hành (mục 5b liệt kê các bước cần làm trên máy thật).
- **Tạm dừng khi ẩn tab trên máy thật:** trình duyệt tự động không ẩn tab thật được.

## 11. Đã xử lý ngày 20/12/2026 (chủ dự án duyệt, nhánh `claude/tech-privacy`)

| Việc | Đã làm | Kiểm bằng |
|---|---|---|
| EMB-1 | **Mọi iframe game của bên thứ ba** (trang chơi, trang thử game của studio, bảng thẩm định của tiến sĩ): `referrerpolicy="no-referrer"`, `allow` chỉ còn `autoplay; fullscreen; gamepad`. Header `Permissions-Policy` tắt `accelerometer`, `gyroscope`, `magnetometer` cho cả trang và mọi khung.<br><br>**Game GamePix không bao giờ mở cho người chơi đã biết là dưới 18**: tài khoản có năm sinh dưới 18, hoặc khách đã tự khai nhóm tuổi dưới 18 trên máy (doc 50). Khi đó hiện màn "Game này chưa dành cho bạn" kèm 4 game tự làm ([ảnh](anh/kid-blocked-phone.png)). Khi chưa biết tuổi, trang chờ tối đa 1,5 giây rồi mới nạp khung, để khung không hiện ra rồi biến mất.<br><br>**Thẻ GamePix bị ẩn** ở kệ, lưới, kết quả tìm kiếm, gợi ý cuối lượt và "Chơi tiếp" với nhóm tuổi này: thẻ mang `data-tp`, CSS ẩn khi `<html data-kid>`. Gợi ý bước tiếp theo của Chip cũng bỏ các game đó.<br><br>**Thư nháp gửi GamePix**: [`thu-gamepix-ban-nhung-tre-em.md`](thu-gamepix-ban-nhung-tre-em.md), chưa gửi | `tests/player/minor-blocked.test.ts`.<br><br>Chạy thật với 6 vai: khách, khách khai 13–15, khách khai 18+, tài khoản 2013, tài khoản 1990, tài khoản chưa khai năm sinh. Hai vai dưới 18 không có request nào tới `play.gamepix.com` và 0 thẻ GamePix hiện trên trang chủ |
| G-2 | **Chơi cùng qua mạng ở Xe ủi tuyết chỉ dành cho người lớn đã đăng nhập và đã khai năm sinh.** Máy chủ trả lời ở `GET /api/coop/allowed`. Game hỏi trước khi tải bất kỳ mã mạng nào; nút "Chơi cùng bạn" ẩn sẵn và chỉ hiện khi được phép; link `?room=` cũng qua cùng bước này. Nút chơi cùng ở trang chủ, trang sự kiện và bảng hành tinh cũng chỉ hiện cho người lớn | `tests/player/coop-online-adults.test.ts`.<br><br>Chạy thật: người lớn → `allowed:true`, nút hiện. Trẻ em, khách, chưa khai năm sinh, bị khoá → `false`, nút ẩn, 0 kết nối tới PeerJS hay Supabase |
| API-9 | **Tài khoản bị khoá không ghi được.** Hàm dùng chung `refuseBanned()` (`src/lib/auth/active-user.ts`) đứng đầu 104 hàm POST/PUT/PATCH/DELETE ở 24 nhóm route và trả 403 `account.banned`. Ngoại lệ có ghi lý do: `auth/*` (vẫn đăng xuất được), `cron/*` (dùng khoá bí mật), `csp-report` (trình duyệt tự gửi). Tài khoản bị khoá vẫn đọc được | `tests/player/banned-writes.test.ts`, mỗi nhóm route một test.<br><br>Chạy thật với tài khoản bị khoá: 8/8 route ghi đã thử trả 403, `GET /api/friends` vẫn 200 |
| SEC-1 | **`Content-Security-Policy-Report-Only` trên mọi trang**, chưa chặn gì. Các nguồn hợp lệ hiện có được liệt kê và giải thích trong `src/lib/security/csp.ts`. Vi phạm được ghi thành dòng `[csp] …` trong log máy chủ (`POST /api/csp-report`), đã bỏ query string, tối đa 120 dòng mỗi phút | `tests/player/csp.test.ts`.<br><br>Quét 80 trang ở 1440×900 bằng sự kiện `securitypolicyviolation`: chỉ có `script-src eval` ở 62 trang. Nguyên nhân là Zod 4 thử `Function("")`; dưới CSP thật Zod tự dùng cách không eval nên vô hại. Endpoint gộp loại này thành một dòng mỗi 10 phút. Cách tắt hẳn bước thử ở trình duyệt làm mỗi trang nặng thêm 15 kB nên không dùng |

**Còn lại trước khi bật CSP thật:**
- dùng nonce thay cho `'unsafe-inline'`;
- xem log `[csp]` trên production khoảng một tuần;
- quyết định `img-src` cho ảnh bìa game studio, vì ảnh có thể ở tên miền riêng của studio.

**Cần kiểm trên bản preview:**
- game GamePix có còn chạy với `no-referrer` không. Nếu `sid` cần referrer để xác minh tên miền thì đổi sang `strict-origin`;
- chơi cùng giữa hai người lớn thật.
