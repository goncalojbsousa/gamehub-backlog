# 52 · Đường dẫn riêng cho từng ngôn ngữ

Ngày: 20/12/2026 · Nhánh: `claude/locale-paths` · Trạng thái: **giai đoạn 2 xong** (đã di chuyển file, sửa link, test). Mục 1–11 là kế hoạch ở giai đoạn 1; chỗ làm khác kế hoạch ghi ở mục 12.

Liên quan: `docs/kiem-thu/2026-12-ky-thuat.md` (SEO-1, mục 9.2), skill `game9k-english-urls`, luật P11 (`docs/quy-tac/01-san-pham.md`), tài liệu 46.

## 1. Quyết định của chủ dự án (20/12/2026)

- Tiếng Việt ở gốc, không tiền tố: `game9k.com/games`.
- 11 ngôn ngữ còn lại có tiền tố đúng mã trong `src/constants/locales.ts`: `/en`, `/zh`, `/es`, `/hi`, `/ar`, `/fr`, `/pt`, `/ru`, `/ja`, `/ko`, `/it`.
- Máy chủ trả HTML đúng ngôn ngữ: `<title>`, mô tả, nội dung, `<html lang dir>`. Trang vẫn tạo sẵn (static/ISR), không thành trang động.
- hreflang cho 12 ngôn ngữ và `x-default` (trỏ về bản tiếng Việt ở gốc), trong metadata và sitemap.
- Canonical của mỗi bản trỏ về chính bản đó. Đường dẫn vẫn tiếng Anh, chữ thường, gạch nối.

Quyết định này **thay** câu "đường dẫn luôn giống nhau cho mọi ngôn ngữ" trong skill `game9k-english-urls` và chú thích "No hreflang" ở `src/app/layout.tsx`, `src/lib/seo/meta.ts`, `src/components/seo/document-title.tsx`. Giai đoạn 2 sửa các chỗ đó và ghi ngày vào `docs/quy-tac/`.

## 2. Hiện nay chọn ngôn ngữ thế nào

| Thành phần | Việc đang làm |
|---|---|
| `src/constants/locales.ts` | 12 mã, `defaultLocale = 'vi'`, `browserLocale()` (P11, bỏ qua bot) |
| `src/context/languageContext.tsx` | Client. Luôn khởi đầu bằng `vi`, sau khi mount đọc `localStorage.language`; chưa có thì đoán theo trình duyệt (`detected = true`, không lưu). Ngôn ngữ khác `vi` tải catalogue bằng `import()` (`src/constants/i18n/load.ts`) |
| `src/app/layout.tsx` | Luôn `<html lang="vi" dir="ltr">`, metadata tiếng Việt. Không đọc cookie/header để giữ trang tạo sẵn. Script nội tuyến đổi `lang/dir` từ `localStorage` trước khi vẽ |
| `src/components/locale-cookie-sync.tsx` | Ghi cookie `language=<mã>` (1 năm). **Hiện không có code máy chủ nào đọc cookie này** |
| `src/components/language-auto-note*.tsx` | Dòng nhỏ "Đang hiện bằng …, đổi về Tiếng Việt" khi ngôn ngữ do đoán |
| `src/components/seo/document-title.tsx` | Đổi tên tab theo ngôn ngữ ở trình duyệt, HTML vẫn tiếng Việt |
| `src/components/language-toggle.tsx` | Gọi `setLocale()`, không đổi địa chỉ |
| `src/middleware.ts` | Không xử lý ngôn ngữ. Chỉ 404 cho `/play/<id lạ>`, header bảo mật, `noindex` cho `*.vercel.app` |
| Chữ riêng từng trang | 20 file `copy.ts` (vi, en trong trang) + 15 thư mục `copy-locales/` (10 ngôn ngữ tải khi chọn qua `usePageCopy`) |
| Chữ tiếng Việt trong gói JS | `tools/i18n/vi-split.cjs`: mỗi trang chỉ mang chuỗi tiếng Việt nó dùng (`viStrings`) |

Hệ quả: máy tìm kiếm và người mở lần đầu luôn nhận HTML tiếng Việt; tiếng khác chỉ hiện **sau** khi JS chạy. Đó là lý do SEO-1.

## 3. So sánh hai cách

### (a) `src/app/[lang]/…` + `generateStaticParams` + middleware rewrite gốc sang `vi` — **chọn**

- Mọi trang chuyển vào `src/app/[lang]/`. Root layout mới là `src/app/[lang]/layout.tsx`, nhận `params.lang`, đặt `<html lang dir>` và metadata theo ngôn ngữ. `generateStaticParams` trả 12 mã, `dynamicParams = false`.
- Middleware:
  - `/games` (không tiền tố) → **rewrite** nội bộ sang `/vi/games`. Địa chỉ trên thanh không đổi.
  - `/vi/games` → **308** về `/games` (một bản công khai duy nhất cho tiếng Việt).
  - `/en/games` → đi thẳng.
  - `/api`, `/g/`, `/_next`, file tĩnh, sitemap, robots, manifest → không đụng (`isLocalizablePath`).
- Giữ trang tạo sẵn: ngôn ngữ đến từ **tham số route**, không từ cookie hay header, nên Next vẫn dựng tĩnh 12 bản (hoặc ISR như hiện nay với `/play/[id]`, `/games/v/...`).
- Đây là cách Next.js khuyên trong tài liệu "Internationalization" của App Router.

### (b) Giữ cây hiện tại, thêm cây song song `src/app/(intl)/[lang]/…` chỉ re-export trang

- Hai root layout (nhóm route `(vi)` và `[lang]`), mỗi trang có thêm một file re-export ở cây thứ hai.
- Ưu: không di chuyển file, ít xung đột với PR đang mở.
- Nhược: **75 trang thành 150 file**, mọi trang mới phải nhớ thêm bản thứ hai (dễ quên, test phải canh); chuyển giữa hai root layout là tải lại toàn trang; metadata vẫn phải sửa từng trang để nhận `lang`. Rủi ro dài hạn cao hơn.

Cách khác đã loại: `?lang=en` (query làm trang thành động, Google không ưa), `next.config` `i18n` (chỉ Pages Router), đọc cookie ở layout (mọi trang thành động, trái `docs/async-first-loading.md`).

**Kết luận:** chọn (a). Di chuyển nhiều file một lần nhưng là `git mv` thuần, sau đó cây route vẫn một bản. Rủi ro chính không nằm ở việc di chuyển mà ở **dựng HTML đúng ngôn ngữ trên máy chủ** (mục 5).

## 4. File sẽ di chuyển (giai đoạn 2)

Vào `src/app/[lang]/` (giữ nguyên cấu trúc con, `git mv`):

```
(legal) admin auth c chip daily events expert family feedback friends game games
gamification journey launchpad leaderboard me play playground roadmap s search
studio support test-security universe user
page.tsx home.tsx layout.tsx error.tsx loading.tsx not-found.tsx
```

Ở lại `src/app/` (không tiền tố):

```
api/  sitemap.xml/  sitemaps/  robots.ts  manifest.ts  favicon.ico  globals.css
random/route.ts                         ← chuyển hướng 307, không phải trang
play/random/route.ts, play/[id]/rank/route.ts
journey/system/ship/route.ts, friends/[id]/journey/system/ship/route.ts
gamification/group-badges/route.ts      ← trả JSON
```

Các `route.ts` trong thư mục trang ở trên là API trá hình: để ở gốc và cho middleware bỏ qua theo danh sách (`UNLOCALIZED_ROUTES`), để `/en/play/x/rank` không tồn tại. Next cho phép `src/app/play/[id]/rank/route.ts` cùng tồn tại với `src/app/[lang]/play/[id]/page.tsx` vì khác đường dẫn.

`not-found.tsx`: khi root layout nằm trong `[lang]`, đường không khớp nào cần `src/app/[lang]/[...rest]/page.tsx` gọi `notFound()`; `NOT_FOUND_PATH` của middleware đổi thành `/vi/_g9k-not-found` (hoặc ngôn ngữ của tiền tố).

## 5. Dựng HTML đúng ngôn ngữ trên máy chủ (rủi ro lớn nhất)

Hiện client component luôn vẽ lần đầu bằng `vi`. Để `/en/...` ra HTML tiếng Anh:

1. `[lang]/layout.tsx` truyền `locale` vào `LanguageProvider` (`initialLocale`). Không còn đọc `localStorage` để chọn ngôn ngữ: **địa chỉ quyết định**.
2. Chuỗi của ngôn ngữ đó phải có ngay khi render và khi hydrate, nếu không React báo lệch (hydration mismatch). Ba cách, chọn ở giai đoạn 2 sau khi đo:
   - **(i) Gom chuỗi đã dùng khi render** — đề xuất. Trên máy chủ, `t()` ghi lại khoá đã dùng; một client component cuối cây dùng `useServerInsertedHTML` chèn `<script>` JSON chỉ gồm các khoá đó (vài kB). Client đọc trước khi hydrate. Khoá dùng sau tương tác vẫn tải catalogue đầy đủ như hiện nay, sau khi trang hiện.
   - (ii) Truyền cả catalogue qua props: dễ, nhưng thêm ~50 kB gzip vào HTML/RSC mỗi trang. Loại.
   - (iii) Tách catalogue theo trang cho cả 12 ngôn ngữ như `vi-split.cjs`: gói JS mỗi trang không tăng nhưng build phức tạp, mỗi ngôn ngữ một chunk riêng. Để dự phòng.
3. `copy.ts` + `copy-locales/` (`usePageCopy`): cùng cơ chế (i), hoặc nạp đồng bộ phía máy chủ bằng `import` trong server component rồi truyền phần đã chọn xuống.
4. Server component và `generateMetadata` dùng `translations[lang]` (máy chủ, không vào gói JS): `vnText` → `pageText(lang, key)`, `seoMetadata(page, lang)`, `pageMeta({ …, locale })`.
5. `DocumentTitle` bỏ được (tiêu đề đã đúng từ máy chủ). Script nội tuyến đổi `lang/dir` trong `<head>` bỏ.

**Ngân sách `/play/[id]` (208,8/210 kB):** cách (i) không thêm JS vào gói (dữ liệu nằm trong HTML). Phần JS thêm duy nhất là `localePath` (~0,4 kB gzip) cho nút đổi ngôn ngữ và link. `perf:budget` phải đổi khoá route thành `/[lang]/play/[id]/page`; ghi số trước và sau vào PR. Nếu vượt: tách nút đổi ngôn ngữ thành `dynamic()` tải khi mở menu.

## 6. Mọi chỗ bị ảnh hưởng

| Nhóm | Số lượng (đếm trên main 20/12) | Cách sửa |
|---|---|---|
| `<Link href="/…">`, `href="/…"` | 194 chỗ trong 108 file; 141 file import `next/link` | Thêm `src/components/locale-link.tsx` (`LocaleLink`) tự gắn tiền tố theo `useLanguage().locale`; thay import `next/link` bằng codemod. Link tuyệt đối, `/api`, `/g/` giữ nguyên nhờ `localePath` |
| `router.push/replace` | 23 chỗ | Hook `useLocaleRouter()` bọc `useRouter` |
| `redirect('/…')` server | 16 chỗ | `redirect(localePath(path, lang))` |
| `window.location =` | 5 chỗ | Kiểm từng chỗ, dùng `localePath` |
| Chia sẻ, QR (`share-sheet`, `qr-code`, `lib/share/client.ts`, `friends/[id]/group-view`, `studio-members`, `support-page`, `play-game-frame`) | ~10 file | Đường chia sẻ giữ **bản tiếng Việt ở gốc** (người nhận có thể ở nước khác; trang tự gợi ý ngôn ngữ, mục 8). Chỉ chia sẻ bản có tiền tố khi người dùng đang đọc bản đó **và** là trang công khai |
| Thông báo đẩy (`src/lib/push/server.ts`, trường `url`) | 1 | Gửi theo ngôn ngữ đã lưu của người nhận nếu có; không có thì đường gốc |
| Email (`lib/auth/emailSignInServerAction.ts`, `lib/expert/mailer.ts`) | 2 | Đường gốc tiếng Việt (callback đăng nhập giữ `callbackUrl` có tiền tố nếu người dùng đang ở bản đó) |
| JSON-LD (`lib/seo/jsonld.ts`, `lib/catalog/jsonld.ts`) | 2 | `url` theo ngôn ngữ của trang, `inLanguage` |
| Metadata (`lib/seo/meta.ts`, `seoMetadata`, `pageMeta`, ~60 `generateMetadata`) | | Thêm tham số `locale`; `alternates: localeAlternates(path, locale)`; `openGraph.locale: OG_LOCALES[locale]` |
| Sitemap (`lib/seo/sitemap-data.ts`) | 3 file | `localizedEntries(entries, languageLinks)`: mỗi trang 12 `<url>` kèm 13 `xhtml:link`. Hiện 339 game + ~40 trang → khoảng 4.600 URL, dưới giới hạn 50.000 |
| `robots.ts`, `PRIVATE_PREFIXES`, `isPrivatePath` | | Chặn cả bản có tiền tố: `/en/admin`… `isPrivatePath` dùng `splitLocalePath(path).path` |
| `/api/*` | | Giữ nguyên, không tiền tố, middleware không rewrite |
| `/g/*`, `public/` | | Giữ nguyên |
| `next.config.mjs` `redirects()` (MOVED, OWN_GAME_SLUGS, `/passport`, `/pc`) | | Thêm bản `/:lang(en|zh|…)/<cũ>` → `/:lang/<mới>` |
| `next.config.mjs` `rewrites()` (`GAMES_REWRITES`, `OWN_GAME_SLUGS`) | | Chạy sau middleware nên nguồn phải là `/:lang/games` và `/:lang/play/<slug>`. Test `games-route.test.ts` |
| Middleware `/play/<id lạ>` → 404 | | Áp cho cả `/en/play/<id>` |
| Nút đổi ngôn ngữ (`language-toggle.tsx`) | | `router.push(localePath(pathname + search, code))` + lưu lựa chọn. Đổi đường dẫn là điều hướng thật |
| `language-auto-note-bar.tsx` | | Nút "Tiếng Việt" → về đường gốc |
| `tools/perf/budget.mjs` | | Khoá route có `/[lang]` |
| `tests/player/english-urls.test.ts` | | Bỏ qua đoạn `[lang]` (đã bỏ đoạn `[...]`) |
| `tests/mobile/*` | | Thêm `/en/` vào vài trang chính |

## 7. Ví dụ `<head>` của `/en/events`

```html
<html lang="en" dir="ltr">
<head>
  <title>Events | Game9K</title>
  <meta name="description" content="Seasonal events and sky appointments: one hand-picked game a day, played with friends, watching the real sky together. No prizes, no fees, no betting.">
  <link rel="canonical" href="https://game9k.com/en/events">
  <link rel="alternate" hreflang="vi" href="https://game9k.com/events">
  <link rel="alternate" hreflang="en" href="https://game9k.com/en/events">
  <link rel="alternate" hreflang="zh" href="https://game9k.com/zh/events">
  <link rel="alternate" hreflang="es" href="https://game9k.com/es/events">
  <link rel="alternate" hreflang="hi" href="https://game9k.com/hi/events">
  <link rel="alternate" hreflang="ar" href="https://game9k.com/ar/events">
  <link rel="alternate" hreflang="fr" href="https://game9k.com/fr/events">
  <link rel="alternate" hreflang="pt" href="https://game9k.com/pt/events">
  <link rel="alternate" hreflang="ru" href="https://game9k.com/ru/events">
  <link rel="alternate" hreflang="ja" href="https://game9k.com/ja/events">
  <link rel="alternate" hreflang="ko" href="https://game9k.com/ko/events">
  <link rel="alternate" hreflang="it" href="https://game9k.com/it/events">
  <link rel="alternate" hreflang="x-default" href="https://game9k.com/events">
  <meta property="og:locale" content="en_US">
  <meta property="og:url" content="https://game9k.com/en/events">
  <meta property="og:title" content="Events | Game9K">
</head>
```

Bản tiếng Việt `/events` có `<html lang="vi">`, `<title>Sự kiện | Game9K</title>`, canonical `https://game9k.com/events` và **cùng** 13 dòng `alternate`.

Sitemap, một `<url>` trong 12:

```xml
<url><loc>https://game9k.com/en/events</loc>
  <xhtml:link rel="alternate" hreflang="vi" href="https://game9k.com/events"/>
  <xhtml:link rel="alternate" hreflang="en" href="https://game9k.com/en/events"/>
  … 10 dòng nữa …
  <xhtml:link rel="alternate" hreflang="x-default" href="https://game9k.com/events"/>
</url>
```

## 8. Người đã chọn ngôn ngữ mở đường gốc

**Chủ dự án đã duyệt ngày 20/12/2026, đúng như đề xuất dưới đây:**

- Người đã tự chọn ngôn ngữ (có cookie `language`) mở đường gốc: chuyển hướng 307 **một lần** sang `/<lang>/...`.
- Bot không bao giờ bị chuyển.
- Người chỉ được đoán ngôn ngữ (P11): chỉ hiện gợi ý nhẹ, không chuyển.

Cùng lần duyệt: cách (a) ở mục 3 và cơ chế (i) `useServerInsertedHTML` ở mục 5 được chấp nhận. Gói JS của `/play/[id]` **không được tăng**.

Chi tiết:

- **Bot** (`browserLocale` đã nhận diện, cộng danh sách `htmlLimitedBots`): không bao giờ chuyển hướng. Bot luôn thấy đúng bản của địa chỉ nó mở.
- **Người có cookie `language=en`** (đã tự chọn bằng nút) mở `/games`: middleware **chuyển hướng 307 một lần** sang `/en/games`, rồi ghi cookie `language_redirected=1` (phiên). Lý do: họ đã nói rõ muốn tiếng Anh; link chia sẻ thường là bản gốc nên không chuyển thì họ hay bị rơi về tiếng Việt. 307 (tạm), không 301, để Google không coi đường gốc là đã dời. Trang đã cache vẫn tĩnh: middleware chạy trước cache.
  - Người ấy bấm "Tiếng Việt" trên nút đổi ngôn ngữ → cookie thành `vi`, không chuyển nữa.
  - Có `?lang=vi` hoặc đến từ chính nút đổi ngôn ngữ → không chuyển.
- **Người chưa chọn** (chỉ trình duyệt đoán, P11): **không chuyển**. Hiện dòng gợi ý nhẹ của `language-auto-note` với nút "Xem bằng English" dẫn tới `/en/...` và nút "Tiếng Việt" để ở lại. Giữ tinh thần P11: không lưu lựa chọn đoán.
- Người mở `/en/...` mà cookie là `vi`: **không chuyển**. Địa chỉ có tiền tố là lựa chọn rõ ràng (link người khác gửi), tôn trọng nó.

Cookie `language` hiện đã được ghi (`locale-cookie-sync.tsx`) nên không cần thêm gì để có dữ liệu này. `localStorage.language` vẫn giữ cho cửa sổ khác, nhưng **địa chỉ là nguồn sự thật** cho ngôn ngữ hiển thị.

## 9. Rủi ro và cách giảm

| # | Rủi ro | Giảm |
|---|---|---|
| R1 | Xung đột với 4 PR đang chạy (tech-privacy sửa `layout.tsx` và `middleware.ts`; seo-cls-urls sửa `next.config.mjs` và 71 file; chip-launch-random; snow-plow-all-tiles) | Giai đoạn 1 không đụng file nào của họ. Giai đoạn 2 merge main mới nhất **sau** khi các PR đó vào, `git mv` trong một commit riêng không sửa nội dung (để git nhận là đổi tên), sửa link ở commit sau |
| R2 | Hydration mismatch khi chuỗi ngôn ngữ chưa có ở client | Cơ chế (i) mục 5; test mobile bắt lỗi console `Hydration failed` |
| R3 | Thời gian build ×12 cho trang tĩnh | ~60 trang tĩnh → ~720 bản. Trang nặng dữ liệu đã là ISR (`generateStaticParams` trả `[]`) nên không tăng. Đo thời gian build trước/sau, ghi vào PR |
| R4 | Gói JS `/play/[id]` vượt 210 kB | Không đưa catalogue vào JS; đo `perf:budget` trước/sau |
| R5 | Rewrite trong `next.config` chạy sau middleware nên lệch đường | Viết lại nguồn với `/:lang`, test `games-route` |
| R6 | Link cũ, QR, email, push đã gửi | Không tiền tố = tiếng Việt, vẫn chạy như cũ. Không cần redirect |
| R7 | `/vi/...` bị lập chỉ mục trùng | 308 về đường gốc |
| R8 | Trang riêng tư có bản tiền tố bị lập chỉ mục | `isPrivatePath` và robots tính cả tiền tố |
| R9 | Không cần SQL | Ngôn ngữ đã lưu của người dùng (cho push) chưa có trong DB. Giai đoạn 2 **không** thêm cột; push dùng đường gốc. Nếu muốn lưu thì làm tính năng riêng, xin duyệt SQL |

## 10. Giai đoạn 1 đã làm (không đụng file của PR khác)

- `src/lib/i18n/locale-path.ts`: `localePath`, `splitLocalePath`, `isLocalizablePath`, `PREFIXED_LOCALES`, `HREFLANG`.
- `src/lib/seo/alternates.ts`: `languagePaths`, `localeAlternates` (cho `generateMetadata`), `languageLinks` (cho sitemap).
- `src/lib/seo/sitemap.ts`: `SitemapEntry.alternates`, `urlsetXml` ghi `xhtml:link`, `localizedEntries`. **Chưa** nối vào sitemap thật, vì `/en/...` chưa tồn tại.
- `tests/player/locale-paths.test.ts`: 8 test (tiền tố, đổi ngôn ngữ giữ query/anchor, API và file không tiền tố, tách tiền tố đúng cả đoạn, không route nào trùng mã ngôn ngữ, 13 hreflang, canonical tự trỏ, sitemap 12 × 13).

## 11. Giai đoạn 2: thứ tự làm

1. Merge `origin/main` mới nhất.
2. Commit A: `git mv` các thư mục ở mục 4 vào `src/app/[lang]/` (không sửa nội dung).
3. Commit B: `[lang]/layout.tsx` (`generateStaticParams`, `dynamicParams = false`, `<html lang dir>`), middleware, `[...rest]` 404.
4. Commit C: `LanguageProvider` nhận `initialLocale`, cơ chế chuỗi (i), `usePageCopy`.
5. Commit D: metadata theo ngôn ngữ, sitemap, robots, JSON-LD.
6. Commit E: `LocaleLink`, `useLocaleRouter`, codemod link, nút đổi ngôn ngữ, chia sẻ/QR/push/email.
7. Commit F: test (HTML đúng ngôn ngữ, hreflang, canonical, sitemap, đường cũ, đổi ngôn ngữ, mobile), `perf:budget`.
8. Cập nhật skill `game9k-english-urls`, `docs/quy-tac/01` và `06` (ghi ngày).

## 12. Giai đoạn 2: đã làm (20/12/2026)

### Đã làm theo kế hoạch

- Mọi trang chuyển vào `src/app/[lang]/` (commit chỉ có `git mv`, sau đó mới sửa nội dung). `generateStaticParams` ở layout trả 12 mã. Trang tạo sẵn tăng từ 171 lên 768 bản (`next build`). `/play/[id]` và `/games/v/...` vẫn là ISR.
- Middleware (`src/lib/i18n/locale-route.ts`, thuần, có test):
  - không tiền tố → rewrite sang `/vi/...`;
  - `/vi/...` → 308 về gốc;
  - người có cookie `language` (tự chọn) mở đường gốc → 307 một lần mỗi phiên (cookie `language_redirected`), chỉ khi là lần tải trang (`Sec-Fetch-Dest: document`, không phải RSC hay prefetch), không bao giờ với bot.
- Chuỗi ngôn ngữ trong HTML:
  - `src/lib/i18n/ssr-catalogue.ts` (chỉ máy chủ, bản trình duyệt là `ssr-catalogue-browser.ts`, thay bằng `NormalModuleReplacementPlugin` trong `next.config.mjs`) ghi lại khoá `t()` đã dùng và chèn chuỗi vào HTML bằng `useServerInsertedHTML`. Catalogue đầy đủ tải sau khi trang hiện.
  - `usePageCopy` dùng `use()`: chữ riêng của trang có trong HTML, trình duyệt chờ file ngôn ngữ trước khi hydrate.
- Metadata: `seoMetadata(page, values, { locale })`, `pageMeta({ …, locale })`, `metadataFor(...)` cho trang chỉ phụ thuộc ngôn ngữ. Canonical tự trỏ, hreflang 12 + `x-default`, `og:locale` theo ngôn ngữ. JSON-LD trang game và danh sách có `url` theo ngôn ngữ.
- 19 khoá dịch mới (`tools/i18n/batches/locale-paths-seo.json`) cho tiêu đề và mô tả các trang trong sitemap trước đây cứng tiếng Việt: mô tả trang game, `/playground/box-puzzle`, `/playground/memory-cards`, `/playground/test-game`, `/journey/system/lab`, `/studio/rules`, `/studio/terms`, `/events/christmas-season`, hai sự kiện mùa.
- Sitemap: mỗi trang 12 `<url>`, mỗi cái 13 `xhtml:link`. Robots chặn cả `/en/admin`…; `isPrivatePath` hiểu tiền tố.
- Link: `@/src/components/locale-link` thay `next/link` (145 file). `useRouter` và `usePathname` của `@/src/lib/i18n/locale-router` thay bản của `next/navigation` (33 file). `usePathname` trả đường **không** tiền tố, nên mọi so sánh `startsWith('/play/')` giữ nguyên.
- Đăng nhập quay về đúng ngôn ngữ (`callbackUrl` đi qua `localePath`), đăng xuất về trang chủ của ngôn ngữ đang xem.
- `next.config.mjs`: rewrite `/games?…` và slug game tự làm có `/:lang(...)`; redirect id cũ của game tự làm có thêm bản có tiền tố.

### Khác kế hoạch

| Kế hoạch | Đã làm | Lý do |
|---|---|---|
| 6 `route.ts` trả JSON hoặc chuyển hướng ở lại gốc | Đi cùng vào `[lang]` | Middleware đơn giản hơn (không cần danh sách ngoại lệ). `fetch('/journey/system/ship')` vẫn chạy vì gốc rewrite sang `/vi/...`. `/en/random` chuyển sang game, không hại |
| `[lang]/[...rest]` gọi `notFound()` | `src/app/global-not-found.tsx` (`experimental.globalNotFound`), bỏ `[lang]/not-found.tsx` | `[...rest]` nằm dưới `loading.tsx` nên trả 200. Giờ đường không khớp trả **404 thật** như trên main, trang 404 đúng ngôn ngữ (middleware gửi header `x-g9k-locale`), vẫn có ô tìm và nút 🚀 |
| Nút đổi ngôn ngữ gọi `router.push` | Menu là 12 link thật (`<a hreflang>`), tải khi mở menu (`language-menu.tsx`) | Máy chủ dựng trang mới đúng ngôn ngữ. Gói JS mọi trang nhẹ đi khoảng 0,4 kB, bù cho phần `LocaleLink` thêm vào |
| `LocaleCookieSync` ghi cookie theo ngôn ngữ trang | Cookie chỉ ghi khi người dùng tự chọn (menu, dòng gợi ý). Cookie cũ không có lựa chọn đi kèm (do đoán trước 20/12) bị xoá | Nếu ghi theo trang, mở một link tiếng Việt sẽ xoá lựa chọn tiếng Anh |
| Nhãn 12 ngôn ngữ trong `locales.ts` | Tách sang `src/constants/locale-labels.ts`; `browserLocale`, `isBotAgent` sang `src/lib/i18n/browser-locale.ts` | Code chung của mọi trang chỉ còn danh sách mã |

### Chưa làm (ghi để làm sau)

- Trang riêng tư `noindex` (nhóm, admin, hồ sơ, hành trình…) vẫn có tiêu đề tiếng Việt cứng trong `metadata`; nội dung trang thì đã theo ngôn ngữ.
- `redirect()` trong trang admin và chuyên gia (`/admin`, `/expert`) vẫn về đường gốc (tiếng Việt).
- Link chia sẻ, mã QR, thông báo đẩy, email vẫn dùng đường gốc như trước (người nhận mở bản tiếng Việt, kèm dòng gợi ý nếu trình duyệt dùng ngôn ngữ khác). Không cần SQL.
- `/events/<slug lạ>` vẫn trả 200 (soft-404 có từ trước, K-3), không đổi.

### Kiểm tra

- `tests/player/locale-paths.test.ts`: đường dẫn, middleware, bot, robots, metadata, sitemap.
- `tests/mobile/locale-paths.test.mjs` (trên bản build): 12 ngôn ngữ trả `<html lang dir>`, `<title>` và chữ footer đúng, canonical tự trỏ, 13 hreflang; trang chủ và trang game; đường cũ là tiếng Việt, `/vi/` 308; 404 thật; sitemap 12 bản và `x-default`; chuyển 307 một lần; menu đổi ngôn ngữ đổi đường dẫn; điện thoại không cuộn ngang, không lỗi hydrate ở `/en`, `/ar/events`, `/ja/play`, `/ru/chip`, `/hi/studio`.

### `perf:budget` (kB gzip, cùng máy, cùng thư mục)

"Trước" là `main` ở 2e61dc2 (đã có #221–#229), "sau" là nhánh này đã gộp main đó. Không trang nào nặng thêm. `/play/[id]` trên main đã vượt 210 kB trước khi gộp (210,1 ở máy này). Đo ở hai thư mục khác nhau, cùng một mã có thể lệch tới 0,6 kB, nên chỉ so trong cùng thư mục.

| Trang | Trước | Sau | Chênh | Ngân sách |
|---|---|---|---|---|
| `✓  /` | 187.0 | 186.8 | -0.2 | 190 |
| `✗  /play/[id]` | 210.1 | 210.1 | +0.0 | 210 |
| `✓  /play` | 172.8 | 172.7 | -0.1 | 180 |
| `✓  /search` | 184.5 | 184.3 | -0.2 | 190 |
| `✓  /events` | 174.2 | 174.1 | -0.1 | 180 |
| `✓  /events/sky/[id]` | 172.3 | 172.2 | -0.1 | 180 |
| `✓  /events/christmas-season` | 169.6 | 169.4 | -0.2 | 175 |
| `✓  /daily` | 166.6 | 166.5 | -0.1 | 175 |
| `✓  /chip` | 173.1 | 173.0 | -0.1 | 175 |
| `✓  /chip/home` | 170.8 | 170.6 | -0.2 | 175 |
| `✓  /chip/garage` | 167.4 | 167.3 | -0.1 | 175 |
| `✓  /chip/family` | 159.9 | 159.7 | -0.2 | 165 |
| `✓  /leaderboard` | 160.2 | 160.0 | -0.2 | 165 |
| `✓  /games/v/[list]/[sort]/[page]` | 166.7 | 166.5 | -0.2 | 175 |
| `✓  /me/time` | 162.5 | 162.4 | -0.1 | 165 |
| `✓  /friends/[id]` | 218.3 | 218.1 | -0.2 | 220 |
| `✓  /friends/[id]/planet` | 155.0 | 154.9 | -0.1 | 155 |
| `✓  /friends/[id]/story` | 163.0 | 162.9 | -0.1 | 170 |
| `✓  /friends/[id]/story/[chapter]` | 161.4 | 161.2 | -0.2 | 170 |
| `✓  /friends` | 166.7 | 166.5 | -0.2 | 170 |
| `✓  /universe` | 164.3 | 164.1 | -0.2 | 170 |
| `✓  /universe/[groupId]` | 166.4 | 166.2 | -0.2 | 170 |
| `✓  /friends/[id]/journey/system` | 175.3 | 175.2 | -0.1 | 180 |
| `✓  /friends/[id]/journey/[planet]` | 175.4 | 175.3 | -0.1 | 180 |
| `✓  /journey/system` | 175.3 | 175.2 | -0.1 | 180 |
| `✓  /journey/[planet]` | 175.4 | 175.3 | -0.1 | 180 |
| `✓  /journey/system/lab` | 182.3 | 182.2 | -0.1 | 185 |
| `✓  /friends/[id]/journey/system/lab` | 182.3 | 182.2 | -0.1 | 185 |
| `✓  /journey/sky` | 166.9 | 166.8 | -0.1 | 175 |
| `✓  /studio` | 203.2 | 203.0 | -0.2 | 205 |
| `✓  /gamification` | 166.1 | 165.9 | -0.2 | 170 |
| `✓  /(legal)/parents` | 160.2 | 160.0 | -0.2 | 165 |
| `✓  /support` | 165.9 | 165.7 | -0.2 | 170 |
