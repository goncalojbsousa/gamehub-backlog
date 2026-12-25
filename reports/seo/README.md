# Tối ưu SEO cho Game9K (18/12/2026)

Địa chỉ chính: **https://game9k.com**.

Nhánh `claude/g9k-seo`. Việc chủ dự án giao: "Vì bây giờ trang chính đã lên game9k.com, cho nên hãy làm các tối ưu SEO. Sử dụng những chuẩn đã có trên thế giới."

## 0. Địa chỉ chính: game9k.com (không www)

Brief ban đầu ghi trang chính là www.game9k.com, nhưng trang thật đang chuyển `www.game9k.com → 308 → game9k.com` và `NEXTAUTH_URL` là apex. Ngày 18/12/2026 chủ dự án chốt **giữ https://game9k.com**. Code đọc địa chỉ theo thứ tự `SITE_URL` → `NEXTAUTH_URL` → mặc định `https://game9k.com` (`src/lib/site.ts`); canonical, sitemap, robots.txt, JSON-LD, `og:url` đều theo giá trị này. Luật đã ghi ở `docs/quy-tac/01-san-pham.md`.

## 1. Hiện trạng trước khi sửa (đo trên game9k.com bằng Playwright, 18/12/2026)

| Hạng mục | Kết quả | Đánh giá |
| --- | --- | --- |
| www ↔ apex | www → 308 → apex; http → https | Một host, apex là chính (mục 0) |
| robots.txt | `Allow: /`, `Disallow: /admin/`, sitemap apex | Không chặn /api, /auth, /me |
| sitemap.xml | 1 file, 373 URL: 10 trang, 12 danh mục, 351 game (có ảnh) | Thiếu sự kiện, bảng xếp hạng, pháp lý, launchpad, lịch thiên văn |
| Canonical | Chỉ /play/[id] và /games có. Trang chủ, /play, /events, /leaderboard, /about… không có | `?utm_source=…&fbclid=…` thành URL trùng |
| Tiêu đề / mô tả | /play tiếng Anh ("Instant-play arcade"); /games, /search, /user, /journey dùng mô tả chung của cả site; /privacy, /terms, /roadmap dùng tiêu đề trang chủ | Trùng lặp |
| Open Graph / Twitter | Trang chủ có OG, ảnh webp; trang chơi có `og:url` và ảnh bìa; đa số trang không có `og:url`, không có Twitter Card | |
| JSON-LD | Chỉ trang chơi (VideoGame, `url` là `/play/<id>`, khác canonical dạng đọc được) | Không có Organization, WebSite, BreadcrumbList, ItemList |
| Trang 404 | URL lạ ở gốc trả **404** thật | Đạt |
| `/play/<không có>`, `/games?category=<sai>`, `/events/<sai>` | Trả **200** kèm `noindex` | Soft 404 (mục 5) |
| Hồ sơ `/user/<tên>` | 200, **được lập chỉ mục**, không có noindex | Dữ liệu người chơi (có trẻ em) lên Google |
| `/search?term=…` | Được lập chỉ mục | Trang kết quả vô hạn, mỏng |
| `/s/…`, `/c/…` | `noindex, nofollow` | Đạt |
| H1 | Một H1 mỗi trang đã đo | Đạt |
| Ảnh thiếu `alt` | 0 trên trang chủ (168 ảnh), /play (140), danh mục, trang chơi | Đạt |
| `meta keywords`, `author` | Có từ khoá "quản lý game" và tên tác giả của dự án gốc | Thừa, sai thương hiệu |
| Web Vitals điện thoại (Pixel 7, CPU ×4, mạng 4G giả lập, chặn host ngoài) | Trang chủ LCP 0,90 s, CLS 0; /play LCP 2,25 s; danh mục LCP 0,96 s; **trang chơi CLS 0,43** | CLS trang chơi "kém" (ngưỡng tốt < 0,1) |

## 2. Đã làm

### Địa chỉ và metadata chung
- `src/lib/site.ts`: `SITE_URL` = `SITE_URL` → `NEXTAUTH_URL` → `https://game9k.com`; thêm `absoluteUrl()`. `metadataBase` dùng giá trị này.
- `src/app/layout.tsx`: canonical `./` cho mọi trang (Next tự đổi thành đường dẫn của trang, **bỏ mọi tham số** như `utm_*`, `fbclid`, `sort`); `robots` chỉ thêm `max-image-preview:large`, `max-snippet:-1` cho Googlebot; Twitter Card `summary_large_image`; ảnh OG mặc định JPEG 1200×630 (`public/og-default.jpg`, 21 kB; webp không được mọi app chat đọc); bỏ `keywords` (Google không dùng) và tên tác giả cũ; mã xác minh Search Console/Bing đọc từ `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION`.
- `src/lib/seo/meta.ts`: `pageMeta()` tạo một lần tiêu đề, mô tả (cắt ở ranh giới từ, ≤ 160 ký tự), canonical, OG (`og:url`, ảnh, `og:locale`), Twitter Card, `noindex` nếu cần. `seoMetadata(<loại trang>)` cho các trang cố định.

### Metadata riêng theo loại trang (tiếng Việt là chính, 12 ngôn ngữ)
- Khoá mới `seo.*` (30 khoá × 12 ngôn ngữ) qua `tools/i18n/batches/seo.json`.
- Trang chủ, kho game, danh mục, trang chơi, sự kiện (danh sách, từng sự kiện, Mùa Giáng Sinh), bảng xếp hạng, thử thách hôm nay, cấp độ/huy hiệu, Tự làm game, giới thiệu, phụ huynh, quyền riêng tư, điều khoản, bản quyền, lộ trình, studio, launchpad.
- Danh mục: "Game giải đố chơi ngay | Game9K", mô tả có số game thật; trang 2 trở đi thêm "· Trang N"; canonical của biến thể sắp xếp trỏ về thứ tự mặc định.
- Trang chơi: "Ghép số 2048 | Game9K", mô tả mở đầu tiếng Việt ("Chơi … miễn phí trên Game9K: game 2048 chơi ngay…") rồi tới mô tả gốc của game.
- Mọi ngôn ngữ dùng **cùng một URL** (lựa chọn lưu trên máy), nên **không khai hreflang** (khai sai còn tệ hơn không khai). Máy tìm kiếm đọc bản tiếng Việt. Ở trình duyệt, `src/components/seo/document-title.tsx` đổi tên tab theo ngôn ngữ người chơi (kể cả khi chuyển trang phía client).
- Sự kiện vẫn ghi "không giải thưởng, không phí, không cá cược" theo `docs/quy-tac/02`.

### Dữ liệu có cấu trúc (JSON-LD)
- Trang chủ: `Organization` (tên, logo 512 px, email hỗ trợ) và `WebSite` (tên, tên khác, `SearchAction` tới `/search?term=`).
- Trang chơi: `VideoGame` + `WebApplication` với `url` = canonical, `isAccessibleForFree`, `offers` giá 0, độ tuổi; game nhà làm có `author`/`publisher` là Game9K. Thêm `BreadcrumbList` (Game9K › thể loại › game).
- Danh mục: `ItemList` (URL các game trên trang, đánh số theo trang) và `BreadcrumbList`.
- **Không** có `AggregateRating`, `Review` hay số lượt chơi: chưa có dữ liệu đánh giá đủ tin để hiện công khai.

### Sitemap và robots.txt
- `/sitemap.xml` thành **sitemap index** trỏ tới `/sitemaps/pages.xml` (45 URL: trang công khai, 2 sự kiện mùa, lịch thiên văn sắp tới), `/sitemaps/categories.xml` (12), `/sitemaps/games.xml` (351, kèm ảnh bìa). Tạo lại mỗi ngày.
- Chỉ gồm trang được lập chỉ mục: game phải còn chơi được, không bị admin ẩn, không `isRemovedGame`, nằm trong tuyển chọn hoặc của studio (khớp điều kiện `noindex` ở trang chơi). Không có /admin, /api, /auth, /me, /user, /s, /c, /search, nhóm bạn, gia đình.
- `robots.txt`: chặn `/admin`, `/api/` (trừ `/api/arcade` mà /play cần khi Google dựng trang; luật dài nhất thắng theo RFC 9309), `/auth/`, `/me/`, `/test-security`, các trang studio riêng. Trang chỉ cần ngoài chỉ mục (hồ sơ, link chia sẻ, kết quả tìm kiếm) **không** bị chặn để Google đọc được `noindex`.

### noindex
- Thêm: `/user/*` (hồ sơ, cài đặt), `/game/*` (trang PC/console IGDB đã rời sản phẩm 17/12), `/search`, `/auth/*`, `/admin/*`, `/api/docs`, `/test-security`, game bị admin ẩn.
- Trang 404 không còn canonical `/_not-found`, không còn cùng lúc `noindex` và `index`.

### Web App Manifest
- Thêm `scope`, `dir`, icon 192 px (`public/icon-192.png`), lối tắt "Sự kiện". Không đánh dấu `maskable` vì ngôi sao ở góc icon sẽ bị cắt.

### Core Web Vitals
- Trang chơi: iframe chỉ gắn sau khi trang chạy, trước đó khung game cao 0 rồi đột ngột cao 70vh. Thêm ô giữ chỗ cùng kích thước: **CLS điện thoại 0,43 → 0,056**.

## 3. Sau khi sửa (build local, `next start`, cùng cách đo)

| Hạng mục | Trước | Sau |
| --- | --- | --- |
| Canonical trang chủ, /play, /events, /leaderboard, /about | Không có | Có, không tham số |
| `/?utm_source=x&fbclid=y` | Không canonical | Canonical về `/` |
| `/games?category=puzzle&sort=new&page=2` | Canonical giữ `sort` | Canonical về `/games?category=puzzle` |
| Tiêu đề /play | "Game9K — Instant-play arcade" | "Kho game chơi ngay miễn phí \| Game9K" |
| JSON-LD | 1 loại ở trang chơi | Organization, WebSite, VideoGame, BreadcrumbList, ItemList |
| Sitemap | 1 file, 373 URL | Index + 3 file, 408 URL |
| `/user/<tên>`, `/search` | Được lập chỉ mục | `noindex, follow` |
| CLS trang chơi (điện thoại) | 0,43 | 0,056 |
| LCP điện thoại (trang chủ / kho / danh mục / trang chơi) | 0,90 / 2,25 / 0,96 / 0,84 s (bản thật) | 1,21 / 1,12 / 0,99 / 0,94 s (local, chặn host ngoài) |
| JS tải đầu (gzip) | | `/` 221,2 kB / 230; `/play/[id]` 234,5 kB / 235 (sát ngưỡng) |

Số LCP trước và sau đo ở hai máy chủ khác nhau (Vercel và local), chỉ để thấy không chậm đi; đều dưới 2,5 s.

## 3b. Lighthouse trên game9k.com, trước và sau (18/12/2026)

Lighthouse 12 mặc định (điện thoại giả lập, CPU ×4, mạng chậm), đo trên bản thật. "Trước" là 13:11 UTC; "sau" là 19:55 UTC, khi bản thật đã chạy main có các tối ưu tốc độ và CLS. Số "sau" là trung bình 2 lần đo.

| Trang | Hiệu năng | LCP | TBT | CLS | SEO |
|---|---|---|---|---|---|
| `/` | 63 → **92** | 5,1 → 2,7 s | 730 → 210 ms | 0 → 0 | 100 → 100 |
| `/games` | 70 → **97** | 5,9 → 2,2 s | 250 → 90 ms | 0 → 0 | 100 → 100 |
| `/daily` | 57 → **82** | 4,1 → 4,3 s | 770 → 175 ms | 0,207 → 0,046 | 100 → 100 |
| `/search` | 84 → **94** | 3,1 → 2,0 s | 400 → 230 ms | 0 → 0 | 92 → 69 |

- Trợ năng 94–96 và Thực hành tốt 100 ở cả 4 trang.
- **SEO /search 69 là cố ý.** Trang kết quả tìm kiếm có `noindex, follow` (mục 2), vì Google khuyên không đưa trang kết quả vô hạn vào chỉ mục. Lighthouse luôn trừ điểm "trang bị chặn lập chỉ mục", nên đây không phải lỗi. Trước đó /search mất điểm vì thiếu mô tả, lỗi này đã được sửa.
- **LCP /daily vẫn 4,3 s.** Ảnh game của thử thách chờ 3,4 s mới bắt đầu tải, vì thẻ phải đợi JavaScript chạy rồi mới gọi `/api/daily`. Đã sửa ngay sau lần đo:
  - `src/app/daily/page.tsx` lấy thử thách hôm nay ở server (giống nhau cho mọi người, lưu 5 phút), nên ảnh có trong HTML đầu tiên. Tiến độ riêng của từng người vẫn đọc sau như cũ.
  - Thẻ đầy đủ luôn giữ chỗ cho thanh tiến độ và dải 7 ngày (để trống khi chưa chơi), nên chiều cao không đổi khi tiến độ về.
  - Đo lại trên bản thật sau khi gộp (PR 156, trung bình 2 lần): hiệu năng **88**, LCP **3,5 s**, TBT 180 ms, CLS **0**.
  - Ảnh giờ bắt đầu tải sau 0,9–1 s thay vì 3,4 s. Phần còn lại là tải ảnh (khoảng 18 KB AVIF, mạng giả lập chậm) và TTFB khoảng 0,65 s, nên không còn chỗ giảm đáng kể.

## 4. Kiểm tra

| Lệnh | Kết quả |
| --- | --- |
| `npx tsc --noEmit` | Đạt |
| `npm run lint` | Đạt, không cảnh báo |
| `npm run build` | Đạt (lỗi Prisma khi build là do máy không có database, như mọi phiên) |
| `npm run perf:budget` | Đạt. Ngưỡng `/studio` nâng 232 → 233 kB: 231,4 kB trên nhánh SEO, cộng 0,8 kB từ danh sách game gỡ trong `src/data/playcombo.ts` (PR #141) |
| `npm run test:player` | 524/524 (thêm `tests/player/seo.test.ts`, 13 test: địa chỉ gốc, robots, XML sitemap, sitemap không có trang riêng tư hay game đã gỡ, tiêu đề/mô tả từng loại trang, từ cấm, khoá `seo.*` đủ 12 ngôn ngữ, noindex, JSON-LD) |
| `npm run test:mobile` (server local) | 85/85 |

Đã gộp `origin/main` mới nhất (PR #141, #142, #144; xung đột catalogue i18n, giữ cả hai) và `claude/g9k-test-ky-thuat` (xung đột ở `site.ts`, `/play`, `/play/[id]`, `/privacy`, `/terms`, `/roadmap`: giữ thứ tự biến môi trường của nhánh test, giữ metadata SEO đầy đủ).

## 5. Còn lại, có lý do

- **Soft 404**: `/play/<không có>`, `/games?category=<sai>`, `/events/<sai>` vẫn trả 200. Nguyên nhân là `src/app/loading.tsx` ở gốc: trang bắt đầu stream trước khi biết không có dữ liệu. Next chèn `noindex` vào các trang này nên Google không lập chỉ mục. Muốn có mã 404 thật phải bỏ `loading.tsx` gốc (mất khung chờ khi chuyển trang). Đã thử gọi `notFound()` trong `generateMetadata`: không đổi được mã vì cùng lý do.
- **Mô tả game** phần lớn là tiếng Anh của nhà cung cấp. Đã đặt câu tiếng Việt lên đầu; dịch 351 mô tả là việc nội dung riêng.
- **IndexNow**: chưa làm. Cần một tệp khoá công khai và một lệnh gửi URL mỗi khi kho game đổi. Với khoảng 400 URL thay đổi chậm, sitemap là đủ. Đáng làm khi kho đổi hằng ngày.
- **Hộp tìm kiếm trong kết quả Google** (sitelinks search box) Google đã bỏ từ 11/2024. `SearchAction` vẫn đúng chuẩn schema.org và không gây hại.
- `/launchpad/[id]` chưa có trong sitemap (dữ liệu từ database). Trang vẫn được lập chỉ mục khi Google theo link từ /launchpad.
- CLS còn 0,056 ở trang chơi (dải trên khung game co lại 68 px khi trang chạy). /daily, /universe, /friends còn CLS cao theo báo cáo `reports/test-ky-thuat` (L7).

## 6. Việc chỉ chủ dự án làm được

Chỉ ghi tên biến, không ghi giá trị.

### 6.1 Địa chỉ chính
Giữ nguyên cấu hình hiện tại: Vercel để `game9k.com` là domain chính, `www.game9k.com` chuyển 308 về đó; `NEXTAUTH_URL` = địa chỉ apex. Có thể đặt thêm `SITE_URL` = địa chỉ apex cho rõ (không bắt buộc).

### 6.2 Google Search Console
1. Vào https://search.google.com/search-console, chọn **Domain property** `game9k.com` (gồm cả www và apex), xác minh bằng bản ghi **DNS TXT** ở nơi quản lý DNS. Đây là cách nên dùng.
2. Nếu chỉ dùng được **URL-prefix property**: chọn cách "HTML tag", chép phần `content` vào biến `GOOGLE_SITE_VERIFICATION` trên Vercel (Production), Redeploy, rồi bấm Verify.
3. Mục **Sitemaps**: gửi `https://<domain chính>/sitemap.xml` (sitemap index; Google tự đọc 3 file con).
4. **URL Inspection** với trang chủ, /play và một trang chơi: kiểm tra "Google-selected canonical" trùng "User-declared canonical".
5. Theo dõi báo cáo **Core Web Vitals** và **Enhancements** (Breadcrumbs) sau 2–4 tuần.

### 6.3 Bing Webmaster Tools
1. Vào https://www.bing.com/webmasters, chọn **Import from Google Search Console** (nhanh nhất), hoặc thêm site và xác minh bằng thẻ meta: chép phần `content` của `msvalidate.01` vào biến `BING_SITE_VERIFICATION`, Redeploy.
2. Gửi cùng sitemap như trên.

### 6.4 Kiểm tra nhanh sau deploy
- https://search.google.com/test/rich-results với trang chủ, một trang danh mục, một trang chơi.
- https://validator.schema.org cho cùng các trang.
- Thử gửi link trang chơi qua Zalo/Facebook/Messenger để xem ảnh và tiêu đề thẻ chia sẻ.

## 7. Nguồn chuẩn

- Google Search Essentials: https://developers.google.com/search/docs/essentials
- SEO Starter Guide: https://developers.google.com/search/docs/fundamentals/seo-starter-guide
- Tiêu đề và đoạn mô tả: https://developers.google.com/search/docs/appearance/title-link, https://developers.google.com/search/docs/appearance/snippet
- Canonical: https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls
- Thẻ robots và `noindex`: https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag
- Soft 404: https://developers.google.com/search/docs/crawling-indexing/http-network-errors#soft-404-errors
- robots.txt: RFC 9309 https://www.rfc-editor.org/rfc/rfc9309 và https://developers.google.com/search/docs/crawling-indexing/robots/intro
- Sitemap: https://www.sitemaps.org/protocol.html; sitemap index https://developers.google.com/search/docs/crawling-indexing/sitemaps/large-sitemaps; ảnh https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps
- Nhiều ngôn ngữ và hreflang: https://developers.google.com/search/docs/specialty/international/localized-versions và https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites
- Dữ liệu có cấu trúc, nguyên tắc chung: https://developers.google.com/search/docs/appearance/structured-data/sd-policies
- Organization: https://developers.google.com/search/docs/appearance/structured-data/organization
- Tên site (WebSite): https://developers.google.com/search/docs/appearance/site-names
- BreadcrumbList: https://developers.google.com/search/docs/appearance/structured-data/breadcrumb
- ItemList (dạng trang tóm tắt): https://developers.google.com/search/docs/appearance/structured-data/carousel
- SoftwareApplication: https://developers.google.com/search/docs/appearance/structured-data/software-app
- schema.org: https://schema.org/VideoGame, https://schema.org/WebSite, https://schema.org/SearchAction, https://schema.org/ItemList
- Google bỏ hộp tìm kiếm sitelinks: https://developers.google.com/search/blog/2024/10/sitelinks-search-box
- Core Web Vitals: https://web.dev/articles/vitals và https://developers.google.com/search/docs/appearance/core-web-vitals
- Open Graph: https://ogp.me; X/Twitter Cards: https://developer.x.com/en/docs/x-for-websites/cards/overview/markup
- Web App Manifest: https://www.w3.org/TR/appmanifest/
- IndexNow: https://www.indexnow.org/documentation
- WCAG 2.2, 1.1.1 nội dung không phải chữ (alt ảnh): https://www.w3.org/TR/WCAG22/#non-text-content
- Xác minh Search Console: https://support.google.com/webmasters/answer/9008080; Bing: https://www.bing.com/webmasters/help/add-and-verify-site-12184f8b
- Chính sách spam (không nhồi từ khoá, không chữ ẩn, không trang cửa ngõ): https://developers.google.com/search/docs/essentials/spam-policies

## 8. Tệp chính

`src/lib/site.ts`, `src/lib/seo/{pages,meta,jsonld,robots,sitemap,sitemap-data}.ts`, `src/components/seo/document-title.tsx`, `src/app/layout.tsx`, `src/app/robots.ts`, `src/app/sitemap.xml/route.ts`, `src/app/sitemaps/[file]/route.ts`, `src/app/not-found.tsx`, các `page.tsx`/`layout.tsx` có metadata, `src/app/play/[id]/play-game-frame.tsx` (ô giữ chỗ), `tests/player/seo.test.ts`, `tools/i18n/batches/seo.json`.
