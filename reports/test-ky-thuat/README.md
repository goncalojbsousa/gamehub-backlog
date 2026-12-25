# Test kỹ thuật game9k.com — 18/12/2026

Nhánh `claude/g9k-test-ky-thuat`. Test trên https://game9k.com bằng Playwright (Chromium 158), với tư cách khách: không tạo tài khoản, không gửi form, không đăng nội dung. Thiết bị: laptop 1440×900, iPhone 13 (390×844), Android (Pixel 7, 384×832). Ảnh ở [`anh/`](anh/), số liệu thô ở [`scan-game9k.json`](scan-game9k.json) (39 trang × 3 thiết bị) và [`deep-game9k.json`](deep-game9k.json) (khung game, i18n, đăng nhập). Script chạy lại: `scan.js`, `deep.js`, `cls.js` trong thư mục này.

**Giới hạn của môi trường test:** proxy của phiên chặn `www.htmlgames.com`, `*.gamepix.com` và `googletagmanager.com`. Vì vậy ảnh bìa và game từ hai nguồn đó hiện là "ảnh hỏng" trong log của tôi. Đó là do máy test, không phải lỗi của site, nên tôi **không** tính là lỗi.

## 1. Kết quả theo tính năng

| Tính năng | Kết quả | Ghi chú |
| --- | --- | --- |
| Trang chủ, các kệ, danh mục | Đạt | 200 trên cả 3 thiết bị, không tràn ngang. Trước khi sửa: mỗi khách mới gặp một lỗi 429 (xem L1) |
| /games, `?category=` | Đạt | Có canonical `https://game9k.com/games?category=puzzle` |
| /search và tìm kiếm | Đạt | "xếp hình" ra 14 game. Chưa gửi câu hỏi cho chatbot trên site thật; test:mobile local có mở chat |
| /play (kho game) | Đạt, đã sửa tiêu đề | Tiêu đề tab là tiếng Anh "Game9K — Instant-play arcade" (L4) |
| /play/[id]: khung game, toàn màn hình, chơi lại | Đạt | Game tự làm chạy từ `https://game9k.com/g/…`. Nút toàn màn hình phủ kín 1440×900 và 390×664, có nút thoát. Nút "Chơi lại" có mặt |
| /play/[id] không tồn tại | Lỗi nhẹ, chưa sửa | Trả **200** kèm "Không tìm thấy trang" và `noindex` (soft 404) (L8) |
| /random | Đạt | 3 lần ra 3 game khác nhau. Console có lỗi do chính game bên thứ ba sinh ra ("Error fetching publisher info"), không phải lỗi của Game9K |
| Nút "Lên đầu trang" | Đạt | Cuộn về `scrollY = 0` |
| /daily | Đạt, CLS cao trên điện thoại | CLS 0,26 trên iPhone/Android (L7) |
| /events, /events/christmas-2026 | Đạt | |
| /gamification | Đạt | Chỉ xem được phần của khách. Cấp 1–9 và danh hiệu cần có tiến độ: chưa test |
| /journey, /journey/system | Đạt (khách) | Trang có `noindex` |
| /friends, /universe, /family | Đạt (khách), CLS hơi cao | CLS 0,14 / 0,28 / 0,14 trên laptop (L7) |
| /s/[code], /c/[code] | Đạt | Mã sai hiện trang "Link này không còn nữa" kèm `noindex, nofollow`. Không có mã thật để thử link đúng |
| Mã QR | Chưa test được | Cần đăng nhập hoặc nhóm. Đã đọc code: link lấy `window.location.origin`, nên trên game9k.com là đúng |
| /studio | Đạt, đã sửa CLS | CLS 0,51 trên laptop (L5) |
| /launchpad, /about, /parents, /roadmap, /privacy, /terms, /copyright, /playground/* | Đạt | /roadmap, /privacy, /terms dùng tiêu đề chung của site (L4) |
| 404 | Đạt | `/trang-khong-ton-tai` trả 404, có `noindex` |
| Chuyển hướng cũ (/pc, /passport) | Đạt | /pc → /, /passport → /gamification#badges |
| i18n 12 ngôn ngữ | Đạt | Đã thử vi, en, zh, es, hi, ar, fr, pt, ru, ja, ko, it trên /, /daily, /gamification (390×844). `lang` đúng, `ar` có `dir=rtl`, không tràn ngang, không lộ khoá dịch hay `{biến}`. Ảnh: `anh/i18n_*.jpg` |
| Đăng nhập | Một phần | Chỉ có nút **Google**. Nút này dẫn tới `accounts.google.com` với `redirect_uri=https://game9k.com/api/auth/callback/google` (đúng). Không có nút Zalo, Discord, Steam (V2) |
| Web push | Chưa test được | Phải cấp quyền và đăng ký (thao tác ghi). Đã sửa giá trị dự phòng của VAPID_SUBJECT (L3) |
| PWA manifest | Đạt | `/manifest.webmanifest` dùng đường dẫn tương đối, không trỏ domain cũ |
| robots.txt, sitemap.xml | Đạt | Đều trỏ `https://game9k.com` |
| www ↔ apex | Đạt | `www.game9k.com` → 308 → `game9k.com`. `http://` → 307 → `https://` |
| game9khub.vercel.app | Lỗi, đã sửa trong code | Phục vụ y hệt game9k.com nhưng không chuyển hướng và không có canonical, nên Google thấy hai site trùng nhau (L6) |
| 9kholdings.com (Hyperlift) | Lỗi cấu hình | robots.txt trỏ sitemap về `game9khub.vercel.app`. `www.9kholdings.com` không chuyển về apex (V4) |
| Header bảo mật | Đạt phần chính | Có X-Frame-Options DENY (riêng `/g/` là SAMEORIGIN), nosniff, Referrer-Policy, Permissions-Policy, HSTS. Chưa có CSP (V5) |
| Mixed content | Đạt | Không có request `http://` nào |
| Hiệu năng | Đạt | Trung vị trên 39 trang: TTFB 185–363 ms, LCP 468–496 ms, LCP cao nhất 1,7 s (/auth/sign-in trên iPhone). Tải xong (load) trung vị khoảng 0,5 s |
| Console và request lỗi | 1 lỗi của Game9K, đã sửa | 429 ở `/api/player/sync` (L1). Một lần 404 chunk JS/CSS ở /copyright trong lúc Vercel đang deploy (V3) |

## 2. Lỗi theo mức độ

| # | Mức | Lỗi | Trạng thái |
| --- | --- | --- | --- |
| L1 | Trung bình | Mỗi khách mới đều nhận **429** ở `/api/player/sync`. Trình duyệt đăng ký khách rồi đồng bộ ngay, mà server chặn hai lần ghi cách nhau dưới 500 ms. Hậu quả: lỗi đỏ trên console, một request thừa, lượt chơi đầu đồng bộ trễ khoảng 3 giây | Đã sửa `c563ff7` |
| L2 | Trung bình | SDK `g9k.js` chỉ nhận trang `game9khub.vercel.app` hoặc trang cùng origin với file SDK. Game của studio chép dòng mẫu cũ (`game9khub.vercel.app/g/g9k.js`) mà chơi trên game9k.com thì chế độ tự động không chạy: không ghi lượt, không có kỷ lục. Dòng mẫu trong g9k.js, bubble-pop.html và /playground/test-game vẫn trỏ domain cũ | Đã sửa `f3c94e9` |
| L2b | Trung bình (an toàn) | Danh sách domain của Game9K (`GAME9K_HOSTS`) thiếu game9k.com. Form nộp game ở trình duyệt không báo khi link game nằm trên game9k.com. Trên bản vercel.app hoặc mirror, khung game trỏ tới game9k.com sẽ được `allow-same-origin` | Đã sửa `c0a0e14` |
| L3 | Thấp | `VAPID_SUBJECT` dự phòng là `https://game9k.vn`, một domain không phải của Game9K | Đã sửa `27a0234` (giờ là `mailto:admin@game9k.com`) |
| L4 | Thấp | Tiêu đề tab: /play và game không tồn tại hiện tiếng Anh. /privacy, /terms, /roadmap, /auth/sign-in dùng tiêu đề chung | Đã sửa `28f664d` (lấy từ khoá dịch có sẵn) |
| L5 | Thấp | /studio: CLS 0,51 trên laptop. Khi phiên đăng nhập đang tải, trang trả về rỗng, nên chân trang nhảy lên rồi bị đẩy xuống | Đã sửa `038b9e0`. Đo lại trên build local: CLS 0 |
| L6 | Thấp (SEO) | game9khub.vercel.app và các bản preview được Google lập chỉ mục như site thứ hai | Đã sửa `e7c66a6` và `d8373af`: gửi `X-Robots-Tag: noindex` khi host là `*.vercel.app`. Đã kiểm tra local: vercel.app có header này, game9k.com thì không |
| L0 | Thấp | Thiếu NEXTAUTH_URL thì canonical, sitemap và ảnh chia sẻ rơi về `game9khub.vercel.app` | Đã sửa `d7ba43e`: mặc định là `https://game9k.com`, thêm biến tuỳ chọn `SITE_URL` |
| L7 | Thấp | CLS còn cao: /daily trên điện thoại 0,26 (khối `div.mt-6` chen vào), /universe 0,28, /friends 0,14, /random 0,2. Nguyên nhân là cổng khách ngắn hơn khung chờ, hoặc fallback của Suspense | Chưa sửa. Thử giữ chiều cao như /studio thì chân trang lại nhảy theo chiều ngược lại; cần đặt chiều cao khớp với từng cổng |
| L8 | Thấp | `/play/<id sai>` trả 200 thay vì 404. `notFound()` chạy sau khi luồng HTML đã bắt đầu, vì có `src/app/loading.tsx` | Chưa sửa. Đã có `noindex` nên không hại SEO nhiều |
| L9 | Thấp | Trang chủ và đa số trang không có `<link rel=canonical>` và `og:url`. Chỉ /play/[id] và /games có canonical | Chưa sửa. Không cấp bách vì www đã chuyển về apex và vercel.app giờ là noindex |

## 3. Đã sửa (nhánh `claude/g9k-test-ky-thuat`)

```
d7ba43e Địa chỉ gốc mặc định là game9k.com, thêm SITE_URL cho bản mirror
c0a0e14 Coi game9k.com và 9kholdings.com là domain của Game9K
f3c94e9 SDK g9k.js nhận game9k.com, ví dụ trỏ về game9k.com
27a0234 VAPID_SUBJECT mặc định là mailto:admin@game9k.com
e7c66a6 Bản vercel.app gửi X-Robots-Tag: noindex
c563ff7 Khách mới chờ 600 ms sau khi đăng ký rồi mới đồng bộ
28f664d Tiêu đề tab tiếng Việt cho /play, /privacy, /terms, /roadmap, đăng nhập
d8373af noindex trên vercel.app đọc host từ header của request
038b9e0 Cổng studio giữ chiều cao khi chờ phiên đăng nhập
```

Có thêm test: domain game9k.com, www và 9kholdings trong `p0-launchpad-gates.test.ts`; SDK trên game9k.com với mọi địa chỉ SDK; khách mới không bị 429 (`link.test.ts`).

Kiểm tra trên code cuối cùng:

| Lệnh | Kết quả |
| --- | --- |
| `npx tsc --noEmit` | Đạt |
| `npm run lint` | Đạt, không cảnh báo |
| `npm run build` | Đạt. /play, /privacy, /terms, /roadmap vẫn là trang tĩnh |
| `npm run perf:budget` | Đạt |
| `npm run test:player` | 493/493 |
| `npm run test:db` (PGlite) | Đạt hết. Không đổi migration nào |
| `npm run test:mobile` trên build local (`MOBILE_BASE=http://localhost:3005`) | 76/76 |
| `npm run test:mobile` với `MOBILE_BASE=https://game9k.com` | Không chạy được. Helper của test cố ý chặn mọi host khác localhost, nên test này chỉ dành cho bản build local. Phần thay thế cho site thật là các script ở mục 1 |

## 3b. Thay đổi cấu hình domain (cho phiên SEO `claude/g9k-seo` khi gộp)

| File | Trước | Sau |
| --- | --- | --- |
| `src/lib/site.ts` | `SITE_URL` = origin của `NEXTAUTH_URL`, dự phòng `https://game9khub.vercel.app` | Thứ tự: `SITE_URL` (biến mới, tuỳ chọn), rồi `NEXTAUTH_URL`, rồi `https://game9k.com`. Thêm `export const CANONICAL_ORIGIN = 'https://game9k.com'`. `metadataBase`, sitemap, robots, JSON-LD vẫn dùng `SITE_URL` |
| `.env.example`, `docs/deploy/hyperlift.md` | — | Ghi `SITE_URL`; bản Hyperlift đặt `SITE_URL=https://game9k.com` |
| `src/middleware.ts` | — | Host `*.vercel.app` (đọc `x-forwarded-host` hoặc `host`) nhận header `X-Robots-Tag: noindex`. game9k.com không bị ảnh hưởng |
| `src/lib/studio/fields.ts` | `GAME9K_HOSTS = ['game9khub.vercel.app']` | `['game9k.com', 'game9khub.vercel.app', '9kholdings.com']`, khớp cả subdomain như `www.` |
| `public/g/g9k.js` | Chỉ nhận trang `game9khub.vercel.app` | Nhận `https://game9k.com`, `https://www.game9k.com`, `https://game9khub.vercel.app`; dòng mẫu trỏ `https://game9k.com/g/g9k.js` |
| `public/g/bubble-pop.html`, `src/app/playground/test-game/sdk-example.tsx` | `game9khub.vercel.app` | `game9k.com` (hai chuỗi này phải giống nhau) |
| `src/lib/push/server.ts` | `VAPID_SUBJECT` dự phòng `https://game9k.vn` | `mailto:admin@game9k.com` |

Phiên này không thêm canonical hay `og:url`. Phần đó (L9) để phiên SEO làm.

## 4. Việc chủ dự án cần làm (tôi không đổi được)

Chỉ ghi tên biến, không ghi giá trị.

**Vercel (Project → Settings → Environment Variables, Production)**

- V1. Đặt `VAPID_SUBJECT` = `mailto:admin@game9k.com` (hoặc một địa chỉ khác bạn quản lý). Kiểm tra `NEXT_PUBLIC_VAPID_PUBLIC_KEY` và `VAPID_PRIVATE_KEY` đã có giá trị, nếu chưa thì nút nhắc trên /daily bị ẩn.
- V2. Trên game9k.com chỉ có nút Google. Muốn có thêm cách đăng nhập thì thêm `AUTH_ZALO_ID` và `AUTH_ZALO_SECRET`; `AUTH_DISCORD_ID` và `AUTH_DISCORD_SECRET`; `NEXTAUTH_STEAM_SECRET` kèm `NEXT_PUBLIC_STEAM_AUTH_ENABLED` (biến này gắn lúc build, phải Redeploy).
- V3. Bật **Skew Protection** (Settings → Advanced). Trong lúc test, một lần mở /copyright đúng lúc Vercel deploy đã bị 404 file JS và CSS (`Loading chunk 9747 failed`).
- Giữ `NEXTAUTH_URL` = `https://game9k.com` (không có `/` ở cuối). Hiện giá trị này đã đúng: link callback Google là `https://game9k.com/api/auth/callback/google`.

**Google Cloud Console (OAuth client)**

- Authorized redirect URI phải có `https://game9k.com/api/auth/callback/google`. Hiện đã chạy. Nếu còn URI của `game9khub.vercel.app` hay `localhost` thì có thể giữ cho preview và dev.

**Discord Developer Portal, Zalo Developers, Steam**

- Khi bật (V2), callback cần đăng ký là `https://game9k.com/api/auth/callback/discord` và `https://game9k.com/api/auth/callback/zalo`. Steam đi qua `https://game9k.com/api/auth/oauth-proxy`.

**Hyperlift (9kholdings.com)**

- V4. robots.txt trên 9kholdings.com trỏ sitemap về `https://game9khub.vercel.app/sitemap.xml`, nghĩa là bản này đang thiếu `NEXTAUTH_URL`. Đặt `NEXTAUTH_URL` = `https://9kholdings.com`, và đặt biến mới `SITE_URL` = `https://game9k.com` để canonical, sitemap và ảnh chia sẻ trỏ về site chính. Sau đó build lại image từ nhánh này. `www.9kholdings.com` hiện trả 200 thay vì chuyển về apex: cấu hình ở Hyperlift hoặc DNS.

**GoDaddy / DNS**

- Không cần đổi gì: `www.game9k.com` → `game9k.com` (308) và HTTP → HTTPS đều đúng.

**Đề xuất thêm (không gấp)**

- V5. Thêm Content-Security-Policy, bắt đầu ở chế độ `Report-Only`, vì khung game nhúng rất nhiều domain. HSTS trên game9k.com là mặc định của Vercel (`max-age=63072000`, không có `includeSubDomains`). Cân nhắc thêm `includeSubDomains`, nhưng chỉ khi chắc không có subdomain nào chạy HTTP.
- Nếu muốn game9khub.vercel.app chuyển hẳn sang game9k.com thay vì chỉ noindex, có thể thêm redirect theo host trong middleware. Tôi chưa làm vì preview và test có thể đang dùng domain này.
