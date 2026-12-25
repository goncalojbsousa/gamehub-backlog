# Mã nguồn mở và kỹ thuật giúp Game9K tải nhanh, nhẹ và dễ thương hơn Poki/CrazyGames (12/2026)

Phạm vi: cổng game Next.js 15 (App Router) nhúng game HTML5 bên thứ ba bằng iframe (`play.gamepix.com` 1.130 game, `html5.gamemonetize.co` 593, `cdn.htmlgames.com` 435, đếm từ `src/data/playcombo-games.json`) cùng vài game nhà làm (`public/g/*.html`). Người chơi chủ yếu dùng điện thoại Android tầm trung ở Việt Nam. Khán giả gia đình: không game bài, không cờ bạc, không loot box, không phạt khi mất chuỗi ngày.

**Cách đọc nguồn.** Trang GitHub mở trực tiếp được. GitHub API bị chặn, nên giấy phép và ngày phát hành lấy từ npm registry (`registry.npmjs.org/<gói>`), còn số sao lấy từ trang GitHub. **Không mở được** `poki.com`, `www.w3.org`, `web.cs.wpi.edu` (host không nằm trong mạng được phép của phiên). Các số liệu từ những trang đó, cùng các trang web.dev, developer.chrome.com, MDN và nextjs.org, chỉ lấy từ trích đoạn kết quả tìm kiếm. Cần đối chiếu bản gốc trước khi trích dẫn ra ngoài.

**Đã có trong mã (không đề xuất lại):** preconnect tới host game khi trỏ, focus hoặc chạm vào thẻ (`src/lib/perf/warm.ts`); đo Core Web Vitals của người chơi thật từ 10% lượt xem (`src/components/perf/web-vitals.tsx`); ảnh thumbnail lazy và decode async; trang chủ không còn gửi cả kho game xuống trình duyệt; cầu postMessage cho game báo ván chơi (`src/lib/player/playSession.ts`); gợi ý game nhẹ hơn khi tải chậm; `prefers-reduced-motion` đã dùng một phần trong `globals.css`; iframe đã có `allow="gamepad; fullscreen"`.

---

## Nên làm ngay: 8 việc, xếp theo tác động so với công sức

| # | Việc | Tác động | Công sức | Thư viện / API (giấy phép) |
|---|---|---|---|---|
| 1 | **Đo độ nặng và tỉ lệ vào chơi (C2P) của từng game**, gắn nhãn "Nhẹ", ưu tiên game nhẹ ở kệ trên điện thoại | Rất cao | Trung bình | Playwright (Apache-2.0) + sự kiện `game_ready` |
| 2 | **Giữ màn hình sáng khi chơi và khoá màn hình ngang** khi vào toàn màn hình | Cao (điện thoại) | Thấp | Screen Wake Lock API, Screen Orientation API (API trình duyệt) |
| 3 | **Nhận điểm từ game GamePix** (`update_score`, `update_level`) vào cầu SDK sẵn có, để thành tích và bảng điểm chạy trên hơn một nửa kho | Rất cao nếu chạy được | Trung bình, có rủi ro: thử 1 ngày trước | GamePix HTML5 integration docs |
| 4 | **Service worker bằng Serwist**: cache vỏ trang, chơi offline game nhà làm, trang offline gợi ý game chơi được; lưu tiến trình bằng idb-keyval và `storage.persist()` | Cao (lần ghé sau, mạng chập chờn) | Trung bình | Serwist (MIT), idb-keyval (Apache-2.0) |
| 5 | **Chế độ tiết kiệm dữ liệu**: tự bật theo `saveData` hoặc `effectiveType`, có công tắc tay | Trung bình | Thấp | Save-Data, Network Information API |
| 6 | **Phím tắt, tay cầm và joystick ảo ở cấp cổng**, kèm thẻ "Cách điều khiển" cho từng game | Trung bình đến cao | Trung bình | tinykeys (MIT), Gamepad API, nipplejs (MIT) |
| 7 | **Bộ lọc màu cho người mù màu áp lên iframe game**, và "giảm chuyển động" cho toàn cổng | Trung bình (nhóm nhỏ nhưng rất biết ơn) | Thấp đến trung bình | SVG-Daltonizer (MIT) |
| 8 | **Chặn chậm dần trong PR**: Lighthouse CI có ngân sách, bật `webVitalsAttribution`, chạy bundle analyzer | Trung bình (giữ thành quả) | Thấp | @lhci/cli (Apache-2.0), @next/bundle-analyzer (MIT) |

Lý do xếp hạng và cách làm của từng việc nằm ở mục 1 và 3. Bằng chứng về thời gian tải và tỉ lệ chơi nằm ở mục 4.

---

## 1. Tải nhanh cho cổng game

### Bối cảnh Việt Nam: băng thông không phải nút thắt, máy và game mới là nút thắt

- Tốc độ tải trung vị trên di động ở Việt Nam là 230,31 Mbps, đứng thứ 8 thế giới (Ookla, 09/2026). [VietnamNet](https://vietnamnet.vn/en/vietnam-enters-global-top-10-for-mobile-and-fixed-broadband-speeds-2553399.html) · [VnExpress](https://e.vnexpress.net/news/tech/vietnam-innovation/vietnam-breaks-into-global-top-10-in-both-mobile-and-fixed-broadband-speeds-5116005.html). Đây là số do người dùng tự đo, không phản ánh giờ cao điểm hay vùng xa.
- Android chiếm khoảng 60% hệ điều hành di động ở Việt Nam (StatCounter, 05–07/2026). [StatCounter](https://gs.statcounter.com/os-market-share/mobile/viet-nam)
- Hệ quả cho Game9K: ở thành phố, phần chậm là CPU của máy tầm trung (JS, giải mã, khởi động engine game) và độ nặng của chính game bên thứ ba. Gói cước trả trước và vùng sóng yếu vẫn cần chế độ tiết kiệm dữ liệu (việc #5).

### 1.1 Đo độ nặng từng game và chọn game nhẹ (việc #1)

Poki và CrazyGames ép nhà phát triển giảm dung lượng trước khi nhận game (xem mục 4). Game9K không sửa được game của GamePix hay GameMonetize, nhưng **chọn và xếp** được game. Đó là đòn bẩy lớn nhất còn lại.

- **Playwright** — https://github.com/microsoft/playwright — Apache-2.0, khoảng 102,6k sao. Có sẵn cấu hình thiết bị di động giả lập. Lấy: một script `tools/catalog/weigh.mjs` mở từng URL game trong Chromium giả lập điện thoại, cộng số byte tải trong N giây đầu (sự kiện `response` hoặc `PerformanceResourceTiming`) và thời điểm `load` của iframe, rồi ghi `weightKB`, `loadMs` vào dữ liệu kho. Có thể chạy cùng nhịp với `npm run check:games` (`tools/catalog/check-live.mjs`). Trang GitHub không nói về giả lập mạng chậm; nếu cần thì dùng CDP `Network.emulateNetworkConditions`, nhưng phải thử lại vì chưa kiểm chứng.
- **Đo ở người chơi thật (C2P của Game9K):** đã có `onLoad` của iframe và sự kiện `slow_load`. Thêm sự kiện `game_ready` (iframe `load`, hoặc tín hiệu SDK ván đầu tiên nếu có) kèm `ms` và id game. C2P của một game = số `game_ready` / số lần mở trang chơi. Đây là chỉ số Poki dùng để xếp game (mục 4).
- **Dùng số đo:** gắn nhãn "⚡ Nhẹ" cho game dưới ngưỡng (ví dụ ≤ 5 MB tải đầu, theo khuyến nghị của Poki); trên điện thoại, ưu tiên game nhẹ ở kệ đầu trang chủ; dùng `weightKB` để chọn "game nhẹ hơn" khi tải chậm, thay vì chọn ngẫu nhiên trong cùng thể loại.

### 1.2 Service worker và PWA cho App Router (việc #4)

- **Serwist** — https://github.com/serwist/serwist — MIT, khoảng 1,5k sao, `@serwist/next` 9.6.0 phát hành 25/11/2026 (npm). Là bản kế nhiệm `next-pwa`. Từ 9.4 có chế độ "configurator": build service worker **sau** khi Next prerender xong, nên tự precache mọi route tĩnh. Có hướng dẫn riêng cho Turbopack (`@serwist/turbopack`); Next 15.5 build bằng webpack nên dùng `@serwist/next`. Có `fallbacks` cho trang offline (`/~offline`). [Getting started](https://serwist.pages.dev/docs/next/getting-started) · [Configurator](https://serwist.pages.dev/docs/next/config) · [Turbopack](https://serwist.pages.dev/docs/next/turbo)
  - Lấy: chuyển `public/sw.js` (hiện chỉ lo push nhắc thử thách ngày, ghi rõ "No caching") sang `app/sw.ts` của Serwist, **giữ nguyên** handler `push` và `notificationclick`.
  - Precache: vỏ trang, `/g/*.html` của game nhà làm và tài nguyên của chúng, trang `/~offline` liệt kê game nhà làm chơi được offline.
  - Không cache iframe game bên thứ ba: khác origin, nặng, và không có quyền phân phối lại.
  - Cảnh báo: trang chưa từng ghé khi còn mạng sẽ rơi vào trang offline, trừ khi được precache. [dev.to – Serwist offline](https://dev.to/sukechris/building-offline-apps-with-nextjs-and-serwist-2cbj)
- Thay thế: `@ducanh2912/next-pwa` (MIT) cập nhật lần cuối 09/2024 (npm); `next-pwa` gốc dừng ở 08/2022 (npm). Không nên dùng.
- Workbox — https://github.com/GoogleChrome/workbox — MIT, `workbox-window` 7.4.1 (05/2026, npm). Serwist được tách nhánh từ đây; chỉ cần khi muốn tự viết từ đầu.

### 1.3 Prefetch theo ý định, Speculation Rules và bfcache

- **`<Link>` của Next đã prefetch** route khi link vào khung nhìn; có thể chỉnh theo từng link, hoặc dùng `router.prefetch()` khi trỏ chuột. [Next.js – Prefetching](https://nextjs.org/docs/15/app/guides/prefetching). Vì vậy **quicklink** (https://github.com/GoogleChromeLabs/quicklink, Apache-2.0, khoảng 11,3k sao, 3.0.2 phát hành 08/2026) và **instant.page** (https://github.com/instantpage/instant.page, MIT, khoảng 6,2k sao, bản cuối 5.2.0 từ 03/2023) gần như thừa cho điều hướng trong app. Điều đáng học từ quicklink: nó **bỏ qua prefetch khi `saveData` bật hoặc mạng chậm** (`effectiveType`). Nên áp cùng quy tắc cho `router.prefetch()` của Game9K (gắn với việc #5).
- **Speculation Rules** (`<script type="speculationrules">`): chỉ giúp điều hướng tải lại cả trang; chỉ có trên Chromium; Firefox chưa hỗ trợ. [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Speculation_Rules_API). Mức `moderate` kích hoạt khi trỏ chuột 200 ms hoặc khi `pointerdown`; tối đa 2 suất đoán trước. [Chrome – improvements](https://developer.chrome.com/blog/speculation-rules-improvements). Bằng chứng: Monrif giảm LCP 17,9% và Ray-Ban giảm LCP 43% nhờ prerender. [web.dev Monrif](https://web.dev/case-studies/monrif-cwv) · [web.dev Ray-Ban](https://web.dev/case-studies/rayban-speculation-rules)
  - **Không prerender `/play/[id]`**: prerender sẽ tải iframe game nặng ở chế độ nền, tốn dữ liệu và CPU dù người chơi có thể không bấm. Nếu dùng thì chỉ `prefetch` HTML cho trang danh mục hoặc sự kiện được vào bằng link ngoài.
- **bfcache:** Yahoo! JAPAN News bỏ handler `unload` và `no-store`, tỉ lệ khôi phục từ bfcache trên di động tăng từ 0,04% lên 54%, lượt xem trang tăng 2,26%. [web.dev](https://web.dev/case-studies/yahoo-japan-news-bfcache). Trang động của Next gửi `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate`. [Next.js – CDN caching](https://nextjs.org/docs/app/guides/cdn-caching). Chrome đã cho phép trang `no-store` vào bfcache theo heuristic, nhưng sẽ đẩy trang ra khi cookie đổi; các trình duyệt khác thì không. [Chrome – bfcache CCNS](https://developer.chrome.com/docs/web-platform/bfcache-ccns)
  - Việc cần làm: dùng tab Back/forward cache trong DevTools kiểm tra `/` và `/play/[id]`. Không thêm `unload` (dùng `pagehide`). Ưu tiên thấp, vì phần lớn điều hướng trong App Router là điều hướng mềm.

### 1.4 Iframe: mặt nạ (facade) và hâm nóng kết nối

- **lite-youtube-embed** — https://github.com/paulirish/lite-youtube-embed — Apache-2.0 (npm), khoảng 6,4k sao, 0.4.0 phát hành 11/2026. Mẫu "facade": hiện ảnh tĩnh nhẹ, chỉ tải iframe thật khi người dùng bấm. Lighthouse mô tả quy trình: facade khi tải trang → preconnect khi trỏ chuột → thay bằng iframe khi bấm. [Chrome Lighthouse – facades](https://developer.chrome.com/docs/lighthouse/performance/third-party-facades) · [web.dev – embed best practices](https://web.dev/articles/embed-best-practices)
  - Áp vào Game9K: không bao giờ đặt iframe game trong thẻ hay trang chi tiết. Nếu sau này có "xem thử" (trailer, clip) thì dùng facade. Trang chơi hiện đã gắn một iframe sau khi trang mở, nên giữ như vậy (đúng quy tắc trong skill `game9k-fast-load`).
- `loading="lazy"` cho iframe được hỗ trợ rộng rãi; nên ghi rõ `width` và `height` để tránh nhảy bố cục. [web.dev – iframe lazy loading](https://web.dev/articles/iframe-lazy-loading)
- **Preconnect:** chỉ dành cho vài origin quan trọng, còn lại dùng `dns-prefetch`. Kết nối không dùng trong khoảng 10 giây sẽ bị đóng. [web.dev – preconnect](https://web.dev/articles/preconnect-and-dns-prefetch). `preconnect` và `prefetchDNS` của React 19 đã được dùng trong `warm.ts`. [react.dev – preconnect](https://react.dev/reference/react-dom/preconnect)

### 1.5 Ảnh

- Ảnh bìa đến từ CDN của nhà cung cấp (`img.gamepix.com`, `img.gamemonetize.com` nhận tham số `w`). Next đang để `images.unoptimized: true`, nên không tự chuyển sang AVIF được.
- AVIF nhẹ hơn khoảng 35% so với WebP theo báo cáo của Imgix mà web.dev trích, nhưng mã hoá chậm. [web.dev – AVIF updates](https://web.dev/articles/avif-updates-2023)
- Chỉ áp cho ảnh của Game9K (ảnh bìa game nhà làm, ảnh sự kiện): mã hoá sẵn lúc build bằng **sharp** — https://github.com/lovell/sharp — Apache-2.0, 0.35.6 phát hành 11/2026 (npm).
- **ThumbHash** — https://github.com/evanw/thumbhash — MIT, 0.1.1 (03/2023, ổn định). Mã hoá ảnh thành chuỗi khoảng 25 byte để vẽ nền mờ trong lúc chờ ảnh. Có thể tính sẵn khi build kho (`tools/catalog/build.mjs`) để thẻ không bị ô trống trên mạng yếu. Ưu tiên thấp.

### 1.6 Đo và chặn hồi quy (việc #8)

- **web-vitals** — https://github.com/GoogleChrome/web-vitals — Apache-2.0, khoảng 8,7k sao, khoảng 3 KB (brotli); bản attribution nặng hơn khoảng 1,5 KB, giúp tìm nguyên nhân. 6.2.3 phát hành 10/2026 (npm). Game9K đang dùng `useReportWebVitals` của Next; bật `experimental.webVitalsAttribution: ['LCP', 'INP']` để biết phần tử nào gây LCP hay INP kém. [Next.js – webVitalsAttribution](https://nextjs.org/docs/app/api-reference/config/next-config-js/webVitalsAttribution)
- **Lighthouse CI** — https://github.com/GoogleChrome/lighthouse-ci — Apache-2.0, `@lhci/cli` 0.17.0 phát hành 12/2026 (npm). Chạy trên PR với ngân sách (JS trang, LCP giả lập điện thoại) cho `/`, `/play/<game nhà làm>`, `/daily`.
- **Unlighthouse** — https://github.com/harlan-zw/unlighthouse — MIT, 0.20.0 phát hành 11/2026 (npm). Quét Lighthouse cả site một lần; hợp để rà định kỳ.
- **@next/bundle-analyzer** — MIT, nằm trong repo `vercel/next.js` — cho build webpack của Next 15. Bộ phân tích mới `next experimental-analyze` (sau đổi tên thành `next analyze`) chỉ có từ Next 16.1 và cần Turbopack. [Next.js 16.1](https://nextjs.org/blog/next-16-1)
- **Partytown** — https://github.com/QwikDev/partytown — MIT, khoảng 13,8k sao. Chuyển script bên thứ ba (analytics, quảng cáo) sang web worker; README tự ghi là "không đảm bảo chạy mọi trường hợp". Chỉ cân nhắc khi bắt đầu gắn quảng cáo hoặc analytics bên ngoài.

---

## 2. Dự án cổng game và front-end mã nguồn mở đáng học UX

GPL và AGPL được **gắn cờ**: chỉ học cách làm, không chép mã vào Game9K (Game9K không phát hành mã theo GPL).

| Dự án | Giấy phép | Quy mô | Điều đáng học |
|---|---|---|---|
| **Lichess** — https://github.com/lichess-org/lila | ⚠️ AGPL | Rất lớn | Không quảng cáo, mọi tính năng miễn phí. **Puzzle Storm** (giải nhiều nhất trong 3 phút) và **Puzzle Streak** (chuỗi đến khi sai): chuỗi trong **một phiên**, sai thì chơi lại, không phạt theo ngày. Có chế độ cho người khiếm thị. [Wikipedia](https://en.wikipedia.com/wiki/Lichess) · [Lichess Storm](https://lichess.org/page/storm) · [Features](https://lichess.org/features) |
| **RomM** — https://github.com/rommapp/romm | ⚠️ AGPL-3.0 | Khoảng 14,7k sao | Chơi ngay trong trình duyệt; **đồng bộ save giữa các thiết bị, có xử lý xung đột**; theo dõi thành tích qua RetroAchievements; ảnh bìa đồng nhất từ nhiều nguồn. |
| **EmulatorJS** — https://github.com/EmulatorJS/EmulatorJS | ⚠️ GPL-3.0 | Khoảng 4,4k sao | Front-end web cho RetroArch, tự host được. Lưu ý pháp lý về ROM, nên Game9K không dùng; chỉ tham khảo lớp điều khiển cảm ứng. |
| **Playnite** — https://github.com/JosefNemec/Playnite | MIT | Khoảng 14,8k sao | "Một giao diện cho mọi thư viện game", hỗ trợ giao diện qua add-on: gợi ý cho kệ "Game của tôi" gộp vừa chơi, yêu thích, đang dở. |
| **Attogram Games** — https://github.com/attogram/games | MIT (từng game có giấy phép riêng) | Khoảng 188 sao | Chỉ nhận game có giấy phép mở và chơi được trên web; danh sách game khai báo trong một file rồi build. Mẫu tốt cho kho game nhà làm và game OSS có quyền phân phối, chơi được offline. |
| **Homegames** — https://github.com/homegamesio | ⚠️ GPL-3.0 | Nhỏ | Không cần tài khoản để chơi. [AlternativeTo](https://alternativeto.net/software/homegames/about/) |
| **LittleJS** — https://github.com/KilledByAPixel/LittleJS | MIT | Khoảng 4,4k sao; game nhỏ khoảng 29 KB gzip | Engine cho game nhà làm: có sẵn tay cầm, **gamepad ảo trên màn hình cho điện thoại**, huy chương (medals), lưu dữ liệu giữa các lần ghé. Dùng làm engine cho game nhà làm tiếp theo. |
| **phpArcade** — https://github.com/Sageth/phpArcade | ⚠️ GPL-3.0 | 9 sao | Bảng điểm cao nội bộ cho một số loại game; hồ sơ người chơi. Cũ, chỉ để tham khảo. |
| **Drop** — https://github.com/Drop-OSS/drop | ⚠️ AGPL-3.0 | Khoảng 787 sao | Nền tảng phân phối game kiểu itch hoặc Steam; đang ở chế độ bảo trì. Không có gì cần cho cổng HTML5. |

Rút ra cho Game9K:

1. **Chuỗi trong phiên** (Lichess Streak) vui hơn và lành mạnh hơn chuỗi ngày. Có thể thêm "chuỗi thử thách nhanh" cho game nhà làm: sai thì bắt đầu lại ván mới, không mất gì.
2. **Đồng bộ tiến trình giữa thiết bị** (RomM) là thứ người chơi rất quý; với game nhà làm, Game9K tự làm được (mục 3.6).
3. **Không cần tài khoản để chơi** (Homegames, Lichess) đúng với hướng hiện tại của Game9K.

---

## 3. Tính năng làm người chơi thích, mã nguồn mở làm được

### 3.1 Giữ màn hình sáng và khoá màn hình ngang (việc #2)

- **Screen Wake Lock API**: Baseline từ 14/05/2024, chạy trên Chrome, Safari và Firefox. [web.dev](https://web.dev/blog/screen-wake-lock-supported-in-all-browsers). Gọi `navigator.wakeLock.request('screen')` khi iframe đã tải và trang đang hiện; nhả khi rời trang hoặc khi `TimeGuardPanel` bắt nghỉ; bọc trong try/catch vì trình duyệt có thể từ chối khi pin yếu.
  - Bằng chứng gián tiếp: Betty Crocker thêm nút giữ màn hình sáng; người dùng tính năng này có chỉ số ý định mua cao hơn 300%. [web.dev](https://web.dev/case-studies/betty-crocker)
  - Game một chạm (chờ, giải đố) hay bị tắt màn hình giữa ván trên Android.
- **Khoá hướng ngang:** `screen.orientation.lock('landscape')` sau khi vào toàn màn hình. Chrome Android hỗ trợ; trình duyệt có thể đòi phải ở chế độ toàn màn hình trước; Chrome desktop không hỗ trợ. [MDN](https://developer.mozilla.org/en-US/docs/Web/API/ScreenOrientation/lock) · [Spec](https://www.w3.org/TR/screen-orientation/) · [web-features](https://web-platform-dx.github.io/web-features-explorer/features/screen-orientation-lock/). Cần thêm trường `orientation` trong dữ liệu kho (đoán từ tỉ lệ khung của game; GamePix có ảnh cover ngang).

### 3.2 Thành tích và bảng điểm xuyên game (việc #3)

- **GamePix** công bố sự kiện `update_score` và `update_level` mà trang chủ nhà nhận được. Tài liệu nhắc tới `window.$GPX.addEventListener` và một handler `message` switch theo `e.data.type`. [GamePix docs](https://docs.gamepix.com/docs) · [GDevelop – GamePix SDK](https://wiki.gdevelop.io/gdevelop5/extensions/game-pix-sdk/). Trích đoạn chưa đủ để chắc trang `play.gamepix.com` có `postMessage` ra cửa sổ cha hay không: **phải thử thật** (mở một game GamePix trong `/playground/test-game` và log mọi `message`).
- **Công cụ thử đã có:** `/playground/test-game` liệt kê nguyên văn mọi postMessage khác mà game gửi ra (mục "Tin nhắn khác từ game"). Mở một game GamePix ở đó trên máy thật, chơi một ván rồi xem có `update_score` hay không.
- Nếu có: ánh xạ vào `parseSdkMessage` sẵn có. Chỉ nhận khi `event.origin === 'https://play.gamepix.com'` **và** `event.source === iframe.contentWindow`, vì đổi iframe nhanh có thể làm điểm của game này rơi sang game khác. [Ghi chép của một dev](https://ameblo.jp/xenay11621/). Khi đó XP theo ván, huy hiệu kiểu "đạt cấp 5 ở 3 game khác nhau" và bảng điểm tuần theo game chạy được cho khoảng 1.130 game mà nhà phát triển không phải làm gì.
- Chống gian lận: điểm do iframe gửi lên là không tin được. Chỉ dùng cho bảng điểm bạn bè hoặc nhóm và huy hiệu vui, không dùng cho phần thưởng có giá trị.
- Tham khảo mô hình: **rcheevos** — https://github.com/RetroAchievements/rcheevos — MIT, khoảng 186 sao. Thư viện C xử lý thành tích và bảng điểm, không tự gọi mạng mà để host lo qua callback. Hợp với Game9K: định nghĩa thành tích là dữ liệu và cho server chấm.
- Mẫu cầu postMessage hai chiều đáng xem: Ezoic Game SDK, Flarie (`START_GAME`, `GAME_OVER`), PlayCanvas. [Ezoic](https://examples.ezoic.com/game-sdk/) · [Flarie](https://flarie.com/help-station/web-integration) · [PlayCanvas](https://developer.playcanvas.com/user-manual/publishing/web/communicating-webpage)

### 3.3 Tay cầm, bàn phím và joystick ảo (việc #6)

- **Gamepad API**: iframe đã có `allow="gamepad"` nên game bên thứ ba tự nhận tay cầm. Phần cổng có thể thêm: điều hướng lưới game bằng tay cầm (chơi trên TV hoặc laptop nối tay cầm), nút "Start" để vào toàn màn hình. [MDN – Gamepad API](https://developer.mozilla.org/en-US/docs/Games/Techniques/Controls_Gamepad_API)
  - Thư viện: **joypad.js** — https://github.com/ArunMichaelDsouza/joypad.js — MIT, dưới 5 KB, bản cuối 2.3.5 (03/2023). **gamecontroller.js** — https://github.com/alvaromontoro/gamecontroller.js — MIT (npm), khoảng 6 KB, bản cuối 1.5.0 từ **2020** (cũ). API gốc đủ đơn giản để tự viết khoảng 60 dòng; không bắt buộc thêm phụ thuộc.
- **tinykeys** — https://github.com/jamiebuilds/tinykeys — MIT, khoảng 4,1k sao, khoảng 650 B, 4.0.1 phát hành 09/2026. Phím tắt cấp cổng trên trang chơi: `F` toàn màn hình, `R` chơi lại, `Esc` thoát, `?` mở thẻ "Cách điều khiển". Chỉ bắt khi tiêu điểm **không** nằm trong iframe; phím gõ trong iframe khác origin không lên trang cha.
- **Thẻ "Cách điều khiển"** cho từng game (mũi tên, WASD, chạm) hiện trước lần chơi đầu và trong menu tạm dừng, theo khuyến nghị của Poki: để thông tin điều khiển ở Pause hoặc Settings cho người bỏ qua hướng dẫn. [Poki requirements](https://sdk.poki.com/new-requirements). Dữ liệu điều khiển có thể suy từ mô tả GamePix, GameMonetize bằng `tools/catalog/editorial.mjs`.
- **nipplejs** — https://github.com/yoannmoinet/nipplejs — MIT, khoảng 2k sao, 1.0.4 phát hành 05/2026. Joystick ảo cho màn hình cảm ứng (chế độ `dynamic`, `semi`, `static`). **Chỉ dùng cho game nhà làm**: không thể bơm phím vào iframe khác origin.

### 3.4 Trợ năng: bộ lọc màu và giảm chuyển động (việc #7)

- **SVG-Daltonizer** — https://github.com/Andrews54757/SVG-Daltonizer — MIT, 5 sao (dự án nhỏ). Sinh bộ lọc SVG `feColorMatrix` để **sửa** màu (LMS daltonization) cho protanomaly, deuteranomaly, tritanomaly; áp bằng `style.filter = url(#id)`; có bộ lọc dựng sẵn.
  - Chỉ cần lấy vài ma trận dựng sẵn, không cần đưa cả thư viện vào. Chrome dùng cùng kỹ thuật `filter: url(...)` với ma trận Machado–Oliveira–Fernandes để **mô phỏng**. [Chrome – CVD](https://developer.chrome.com/docs/chromium/cvd)
  - Áp lên phần tử `<iframe>` thì bộ lọc tác động lên hình đã vẽ của game, dù khác origin. Tính năng này **chưa thấy ở Poki hay CrazyGames** trong tài liệu đã đọc, nhưng chưa kiểm chứng hết.
  - **Phải thử hiệu năng** với game WebGL trên máy Android tầm trung, vì bộ lọc SVG có thể làm giảm FPS. Nếu tụt FPS thì chỉ bật theo lựa chọn của người chơi và kèm cảnh báo.
- **a11y-goggles** — https://github.com/tigt/a11y-goggles — MIT, 5 sao. Chỉ mô phỏng, dùng để **kiểm tra** giao diện Game9K, không dành cho người chơi.
- **Giảm chuyển động:** `globals.css` đã có `prefers-reduced-motion`. Thêm công tắc tay trong cài đặt (ghi đè media query) và tắt hiệu ứng mùa (`season-fx`) cùng pháo giấy khi công tắc bật.
- **axe-core** — https://github.com/dequelabs/axe-core — ⚠️ MPL-2.0 (copyleft yếu, theo từng file; dùng làm công cụ kiểm thử thì không sao). `@axe-core/playwright` 4.14.1 có thể chạy chung với skill `game9k-screen-check`.

### 3.5 Chế độ tiết kiệm dữ liệu (việc #5)

- Trình duyệt gửi `Save-Data: on` và JS đọc được `navigator.connection.saveData`. Nếu trả nội dung khác nhau theo header này thì cần `Vary: Save-Data`. Hỗ trợ hạn chế (chủ yếu Chromium). [web.dev – Save-Data](https://web.dev/articles/optimizing-content-efficiency-save-data) · [MDN – Save-Data](https://developer.mozilla.org/docs/Web/HTTP/Reference/Headers/Save-Data)
- `navigator.connection.effectiveType` (`slow-2g` … `4g`) không có trên Firefox. [MDN](https://developer.mozilla.org/docs/Web/API/NetworkInformation/effectiveType)
- Cách làm cho Game9K:
  - Công tắc "Tiết kiệm dữ liệu" trong cài đặt, tự bật theo `saveData` hoặc `effectiveType` là `2g`/`slow-2g`.
  - Khi bật: ảnh `w=160` thay cho 260; tắt `router.prefetch` khi trỏ và tắt `warmGame` khi trỏ (chỉ còn khi bấm); tắt hiệu ứng mùa; hiện dung lượng ước tính (`weightKB` từ việc #1) trước khi vào game nặng.
  - Trang static vẫn giữ `○`: chỉ đọc tín hiệu ở client, không đọc header ở layout (theo `docs/async-first-loading.md`).

### 3.6 Chơi offline và lưu tiến trình cho game nhà làm (một phần của việc #4)

- **idb-keyval** — https://github.com/jakearchibald/idb-keyval — Apache-2.0 (npm), khoảng 3,3k sao, khoảng 295–573 B (brotli), 6.3.0 phát hành 07/2026. Kho key-value trên IndexedDB cho save-state của game nhà làm (`g9k:<gameId>:save`).
- **`navigator.storage.persist()`**: xin trình duyệt không xoá dữ liệu khi thiếu dung lượng. Chromium tự quyết theo mức gắn bó với site, không hỏi người dùng. Nên gọi khi lưu dữ liệu quan trọng, tốt nhất sau một thao tác của người chơi. [MDN](https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist) · [web.dev](https://web.dev/articles/persistent-storage)
- Đồng bộ giữa thiết bị (học từ RomM): khi đã đăng nhập, đẩy save qua outbox sẵn có. Xung đột thì giữ bản mới hơn và hỏi người chơi nếu cả hai đều đổi.

### 3.7 Clip "vừa chơi xong" và ảnh chụp để khoe (ưu tiên sau)

- **Game nhà làm** (canvas cùng origin): `canvas.captureStream(fps)` → `MediaRecorder` (WebM), giữ bộ đệm vòng khoảng 10 giây, bấm "Lưu khoảnh khắc" thì cắt clip. Có từ 01/2020 trên các trình duyệt lớn. [MDN – captureStream](https://developer.mozilla.org/docs/Web/API/HTMLCanvasElement/captureStream) · [MDN – MediaRecorder](https://developer.mozilla.org/en-US/docs/Web/API/MediaStream_Recording_API). Chia sẻ file bằng `navigator.canShare({ files })` rồi `navigator.share()`; cần HTTPS và một cú bấm. [web.dev – Web Share](https://web.dev/articles/web-share)
- **Game bên thứ ba** (iframe khác origin): chỉ có **Element Capture** (`getDisplayMedia({ preferCurrentTab: true })` + `RestrictionTarget.fromElement(iframe)`). Tính năng này chỉ có trên Chrome **desktop** từ bản 132 và luôn hiện hộp xin quyền chia sẻ màn hình, nên **không hợp với điện thoại**. [Chrome – Element Capture](https://developer.chrome.com/docs/web-platform/element-capture). Thay thế thực tế: thẻ kết quả do Game9K tự vẽ (điểm, thời gian, huy hiệu) và chia sẻ dạng ảnh. Link thách đấu hiện có đã đi đúng hướng.
- **modern-screenshot** — https://github.com/qq15725/modern-screenshot — MIT, 4.7.0 phát hành 04/2026. Chụp DOM thành ảnh để tạo thẻ kết quả; không chụp được nội dung iframe khác origin.
- **canvas-confetti** — https://github.com/catdad/canvas-confetti — ISC (tương đương MIT). Pháo giấy khi đạt huy hiệu; phải tôn trọng chế độ giảm chuyển động.

### 3.8 Những thứ không đề xuất

- Không có cơ chế "mất chuỗi thì mất phần thưởng", vòng quay may mắn, hộp quà ngẫu nhiên trả phí, đồng hồ đếm ngược ép quay lại. ICO xếp autoplay và vòng thưởng vào nhóm cơ chế "dính" có hại cho trẻ em (đã trích trong `docs/research/nguoi-choi-2026-12.md`).
- Không dùng EmulatorJS hay RomM để chạy ROM: rủi ro bản quyền, và cả hai đều GPL/AGPL.
- Không nhúng kho game "unblocked" sao chép từ nơi khác (kiểu các fork `seraph` hay `midl`): tình trạng bản quyền không rõ. [Kết quả tìm kiếm](https://github.com/mspoi/seraph)

---

## 4. Bằng chứng: thời gian tải và tỉ lệ vào chơi

| Nguồn | Phát hiện | Ghi chú |
|---|---|---|
| Poki, Kasper Mol, W3C Games Workshop (2018–2019) | 174 game desktop trong 2 tuần: game 10 MB có C2P khoảng 0,8 ở Mỹ, thấp hơn ở Brazil (khoảng 0,7) và Ai Cập (dưới 0,6). Dưới khoảng 10 MB thì mỗi MB đều tạo khác biệt. | [W3C paper](https://www.w3.org/2018/12/games-workshop/papers/size-matters.html) · [Slides](https://www.w3.org/2018/12/games-workshop/slides/12-size-matters.pdf). **Không mở được**, số liệu lấy từ trích đoạn tìm kiếm. Mẫu cũ và nhỏ. |
| Poki blog (11/2024; nhắc lại 05/2026) | Bản HTML5 6 MB: thời gian tải trung vị 3,7 s, C2P từ 50% lên 72%, số lượt chơi tăng 22%. | [Poki – Cannon Clash](https://poki.com/blog/how-we-made-cannon-clash-load-fast-and-boosted-conversion) · [Poki – high quality browser game](https://poki.com/blog/what-makes-high-quality-browser-game). **Không mở được**, theo trích đoạn. |
| Poki SDK requirements và developer guide | Tải đầu dưới 8 MB là yêu cầu; hướng dẫn engine khuyên tải đầu ≤ 5 MB, tổng ≤ 8 MB. Chỉ đưa vào lần tải đầu những gì cần cho tương tác đầu tiên. | [Poki requirements](https://sdk.poki.com/new-requirements) · [Poki – web game engines](https://developers.poki.com/guide/web-game-engines) · [Defold – Poki best practices](https://defold.com/extension-poki-sdk/best-practices) |
| CrazyGames technical requirements | Tải đầu ≤ 50 MB; muốn lên trang chủ mobile phải ≤ 20 MB; đo đến lúc game gọi `gameplayStart`. | [CrazyGames – Technical](https://docs.crazygames.com/requirements/technical/) |
| WPI, Liu và cộng sự (2022, FDG 2024) | Nghiên cứu người dùng: thời gian tải ảnh hưởng rõ đến chất lượng trải nghiệm; mức ảnh hưởng tuỳ thời lượng chơi và nội dung màn tải. | [Paper](https://web.cs.wpi.edu/~claypool/papers/game-load-fdg-24/paper.pdf). **Không mở được.** |
| Unity – Coatsink | *Ready, Set, Cook!* giảm 25% thời gian tải nhờ cắt WebAssembly và tải tài nguyên khi cần; không công bố số chuyển đổi. | [Unity](https://unity.com/en/resources/coatsink-ready-set-cook) |
| Deloitte cho Google (2020) | 37 thương hiệu, hơn 30 triệu phiên: nhanh hơn 0,1 s trên di động thì chuyển đổi bán lẻ tăng 8,4%, du lịch tăng 10,1%. | [web.dev](https://web.dev/case-studies/milliseconds-make-millions). Không phải game, chỉ là mốc chung. |
| Monrif, Ray-Ban (2025) | Prerender bằng Speculation Rules: LCP giảm 17,9% (Monrif) và 43% (Ray-Ban). | [Monrif](https://web.dev/case-studies/monrif-cwv) · [Ray-Ban](https://web.dev/case-studies/rayban-speculation-rules) |
| Yahoo! JAPAN News | bfcache: tỉ lệ khôi phục từ 0,04% lên 54% trên di động, lượt xem trang tăng 2,26%. | [web.dev](https://web.dev/case-studies/yahoo-japan-news-bfcache) |

**Kết luận cho Game9K:** với game nhúng, độ nặng của **chính game** quyết định C2P nhiều hơn mọi tối ưu ở vỏ trang. Vì vậy việc #1 (đo và chọn game nhẹ) đứng đầu. Các tối ưu vỏ trang (service worker, prefetch, ảnh) giúp từ lúc mở trang đến lúc iframe bắt đầu tải, và đã được làm phần lớn.

---

## Phụ lục: bảng nhanh giấy phép

| Gói | Giấy phép | Bản cuối (npm) | Ghi chú |
|---|---|---|---|
| @serwist/next, serwist | MIT | 9.6.0 – 11/2026 | |
| quicklink | Apache-2.0 | 3.0.2 – 08/2026 | Chỉ học quy tắc theo mạng |
| instant.page | MIT | 5.2.0 – 03/2023 | Ít cập nhật |
| lite-youtube-embed | Apache-2.0 | 0.4.0 – 11/2026 | Học mẫu facade |
| web-vitals | Apache-2.0 | 6.2.3 – 10/2026 | Đã dùng qua `next/web-vitals` |
| @lhci/cli | Apache-2.0 | 0.17.0 – 12/2026 | |
| unlighthouse | MIT | 0.20.0 – 11/2026 | |
| @next/bundle-analyzer | MIT | 16.5.2 – 12/2026 | Chọn bản khớp Next 15 |
| sharp | Apache-2.0 | 0.35.6 – 11/2026 | |
| thumbhash | MIT | 0.1.1 – 03/2023 | Ổn định, ít đổi |
| idb-keyval | Apache-2.0 | 6.3.0 – 07/2026 | |
| tinykeys | MIT | 4.0.1 – 09/2026 | |
| nipplejs | MIT | 1.0.4 – 05/2026 | |
| joypad.js | MIT | 2.3.5 – 03/2023 | |
| gamecontroller.js | MIT | 1.5.0 – 07/2020 | Cũ |
| @qwik.dev/partytown | MIT | 1.0.6 – 12/2026 | |
| modern-screenshot | MIT | 4.7.0 – 04/2026 | |
| canvas-confetti | ISC | 1.9.4 – 10/2025 | |
| axe-core | ⚠️ MPL-2.0 | 4.14.1 – 11/2026 | Chỉ dùng để kiểm thử |
| rcheevos (wasm) | MIT | 0.1.4 – 02/2026 | Tham khảo mô hình |
| @emulatorjs/emulatorjs | ⚠️ GPL-3.0 | 4.2.3 – 07/2025 | Không dùng |
