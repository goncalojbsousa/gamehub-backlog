---
name: game9k-fast-load
description: Keep Game9K fast and light on mid-range phones - bundle budgets, what must never reach the browser, connection warm-up for game hosts, images, iframes, lazy panels, and how to measure. Use when adding a page, a client component, a data import, an image, a game embed, or when a page feels slow.
---

# Game9K tải nhanh, nhẹ

Người chơi web bỏ đi nếu game chưa chạy sau vài giây. Ghi chú nghiên cứu: `docs/research/nguoi-choi-2026-12.md` và `docs/research/oss-toi-uu-2026-12.md`. Mọi thay đổi theo skill này đều phải được đo, không đoán.

## Ngân sách

Đọc bảng cuối `next build` (cột thứ hai là JS riêng của trang, cột thứ ba là tổng lần tải đầu):

| Mức | JS riêng của trang | Tổng lần tải đầu |
|---|---|---|
| Ổn | ≤ 20 kB | ≤ 220 kB |
| Phải tìm nguyên nhân | > 50 kB | > 260 kB |

Kiểm tra nhanh gói lớn: `find .next/static/chunks -name "*.js" -size +250k`: chỉ được có một tệp, là three.js của hành tinh 3D (tải khi bấm "Xem 3D", không nằm trong lần tải đầu của trang nào).

## 1. Kho game không bao giờ xuống trình duyệt

- `src/data/playcombo-games.ts` (hơn 2.000 game kèm mô tả) chỉ được dùng ở **server**: trang server, route API, `src/lib/**` mà chỉ server gọi.
- Một component `'use client'` chỉ import từ module "sạch": `src/data/playcombo.ts` (kiểu, nhãn, `cardImageUrl`), `src/lib/shelves/shared.ts`, `src/lib/search/ask.ts`, `src/lib/perf/warm.ts`.
- Bài học thật (12/2026): `featured-mosaic.tsx` import `isNewGame` từ `shelves/lobby.ts`, mà `lobby.ts` import cả kho: JS trang chủ 315 kB. Chuyển hàm sang `shared.ts` thì còn 9,4 kB.
- Cần một hàm nhỏ từ module nặng: chuyển hàm đó sang module sạch và để module cũ re-export.
- Dữ liệu cho client đi qua props đã cắt gọn (`brief()`, `trim()`: bỏ mô tả) hoặc qua `/api/arcade`.
- Test `tests/player/client-bundle.test.ts` (chạy trong CI) lần theo mọi import từ các file `'use client'` và báo lỗi kèm chuỗi import nếu chạm tới kho. Thêm module dữ liệu nặng mới thì thêm vào danh sách `HEAVY` của test.

- **Game tự làm** (tài liệu 114, 23/12/2026): client không import `src/data/own-games.ts` hay `OWN_GAME_PLAY`. `playPath` lấy từ `src/data/play-path.ts`; game đã gỡ, thứ tự điểm lấy từ `src/data/own-game-rules.ts`; tên và ảnh của vài game do trang server truyền qua props bằng `ownGameCards()`. Nhờ vậy thêm game mới không làm nặng trang nào. Cùng test `client-bundle` canh việc này.

## 1b. Chữ tiếng Việt theo trang (19/12/2026)

- Client **không** import `src/constants/i18n/vi.ts` hay `translations.ts`: test `client-bundle` báo lỗi. Đọc chữ qua `useLanguage().t`; cần kiểm tra khoá có tồn tại thì dùng `hasViString` (`src/constants/i18n/vi-strings.ts`).
- Lúc build, `tools/i18n/vi-split.cjs` cho mỗi file mang đúng các khoá nó nhắc tới (21/12/2026: trước đó mang cả nhóm hai phần đầu, navbar nhắc một khoá `search.plan.*` là mọi trang mang cả nhóm; đổi lại mọi trang nhẹ 4–12 kB). Chỉ khoá ghép lúc chạy mới kéo cả nhóm.
- Khoá do **server** đặt vào props (ví dụ `nameKey` của lộ trình chơi dựng trong `src/lib/gamePlan.ts`) thì phải được viết ra ở một module mà client import, thường là kiểu union chuỗi (`nameKey: 'search.plan.stage1' | …` trong `gamePlanIntent.ts`). Nếu không, trang rơi vào đường dự phòng tải cả vi.ts. Khoá ghép lúc chạy thì viết phần đầu bằng chữ: `` t(`play.category.${id}`) ``, không `` `${PREFIX}.category.${id}` ``. Nếu không, trang tải cả vi.ts lúc chạy và in `[i18n]` trong console.
- Số đo và cách làm: `docs/research/giam-nang-trang-chu.md`.

## 2. Hâm nóng kết nối tới host game

- `warmGame(url)` (`src/lib/perf/warm.ts`) gọi `preconnect` của React tới origin của game khi trỏ, focus hoặc chạm vào thẻ; trang `/play/[id]` preconnect ngay từ server.
- Thẻ game mới (ngoài `PlayComboCard`) phải gọi `warmGame` ở `onPointerEnter`, `onFocusCapture`, `onTouchStart`.
- Host ảnh bìa đã preconnect sẵn trong `src/app/layout.tsx`. Thêm host ảnh mới thì thêm một dòng ở đó, không thêm quá 4 host.
- `lowData()` (cùng file): khi người chơi bật tiết kiệm dữ liệu hoặc mạng 2G thì bỏ hâm nóng lúc chỉ rê chuột (quy tắc của quicklink).
- `/play/[id]` là ISR (`revalidate = 600`, dựng ở lượt xem đầu): CDN trả ngay và trình duyệt giữ được trang trong bfcache khi bấm Quay lại. Đừng đọc cookie/header/session ở trang này hay layout, vì đọc là trang thành no-store.
- `/games?category=…&sort=…&page=…` cũng là ISR: `GAMES_REWRITES` trong `next.config.mjs` đổi query thành route `/games/v/<list>/<sort>/<page>`, thanh địa chỉ giữ nguyên. Tên danh sách dịch ở client. Đừng dùng rewrite trong middleware cho việc này: `next start` coi trang đó là động và trả no-store.
- **Không prerender `/play/[id]`** (Speculation Rules hay prefetch thủ công): sẽ tải cả game nặng ở nền dù người chơi có thể không bấm. `<Link>` của Next đã prefetch HTML; quicklink, instant.page là thừa.

## 3. Ảnh

- Luôn qua `cardImageUrl(image, width)` với chiều rộng thật của ô (260 cho thẻ, 800 cho ảnh lớn): GamePix và GameMonetize trả ảnh đúng cỡ.
- `<img>` có `width`, `height`, `decoding="async"`; ảnh dưới màn hình đầu `loading="lazy"`; chỉ ảnh lớn đầu trang có `fetchPriority="high"`.
- Không dùng thumbnail có chữ (nghiên cứu: thumbnail không chữ được bấm nhiều hơn).

## 4. Iframe game

- Ở Việt Nam băng thông di động không phải nút thắt (trung vị khoảng 230 Mbps, Ookla 09/2026); nút thắt là CPU máy Android tầm trung và **độ nặng của chính game**. Poki khuyên tải đầu dưới 8 MB, tốt nhất 5 MB; CrazyGames chỉ đưa lên trang chủ mobile game ≤ 20 MB. Chọn và xếp game nhẹ là đòn bẩy lớn nhất.
- Thời gian tải thật của từng game đã có: sự kiện `GAME_LOAD` (`durationMs`) → điểm `t` trong `GameQualitySnapshot` → `loadSpeed()` và `pickLighter()`. Dùng nó khi xếp kệ cho điện thoại.
- Đo bằng máy (Playwright giả lập điện thoại) chỉ đúng khi mạng của phiên cho phép cả host tài nguyên của game: GamePix tải game từ `games.assets.gamepix.com` và `games.builds.gamepix.com`.
- Cần biết máy mạnh hay yếu thì dùng `readDevice()` (`src/lib/device/tier.ts`), không tự đọc `navigator` và không gửi kết quả đi đâu. Game tự làm mới phải đo bằng `tools/perf/own-game-weight.mjs --write` (tài liệu 80).
- Chỉ một iframe mỗi trang; không tải iframe trước khi người chơi mở trang chơi.
- Giữ cảnh báo tải chậm sau 5 giây và gợi ý game nhẹ hơn (F4, sự kiện `slow_load`).
- Không chèn quảng cáo trước hoặc trong lượt chơi đầu.

## 5. Phần nặng tải khi cần

- Phần không hiện trong HTML dựng sẵn (chờ session hay API) cũng nạp lười, giữ khung chờ trong HTML nếu có: xem `FamilyInbox`, `GroupStripLoader`, `DailyCard` trong `src/app/home.tsx`.
- Trang dài nhiều kệ: bọc từng khối lớn trong `<Suspense>` để React hydrate từng khối (TBT "/" giảm khoảng một nửa).
- Phần server đã vẽ sẵn trong HTML mà vẫn muốn tách khỏi lần tải đầu: **không** dùng `dynamic(() => import(...))` không kèm `loading` (đó là `React.lazy` trần, treo ở lần render đầu, làm trang nháy về `loading.tsx` khi provider cập nhật). Dùng `readyLazy()` (`src/lib/perf/ready-lazy.ts`) và gọi `start()` sớm, như `/search` (24/12/2026). Nhập thẳng từ `page.tsx` (server) cũng hết nháy, nhưng Next gộp client component đó vào lần tải đầu của trang cả khi không vẽ (`/search` trống 16,5 → 25,9 kB), kể cả qua `await import()`.
- Panel chỉ mở khi bấm (chat, bảng chia sẻ...) dùng `dynamic(() => import(...), { ssr: false })` và chỉ render sau lần bấm đầu: xem `src/components/chat/chat-launcher.tsx`.
- Hành tinh 3D (`src/features/pocket-world`, three.js khoảng 200 kB gzip) không bao giờ nằm trong lần tải đầu: trang hiện ảnh HD `public/planets/<chủ đề>-600.webp` / `-1200.webp`, chỉ máy đủ mạnh (`canRender3d()`: WebGL 2, ≥ 4 GB RAM, ≥ 4 nhân, không tiết kiệm dữ liệu) mới có nút "Xem 3D" và chỉ tải cảnh 3D khi bấm. Đổi cảnh hay chủ đề thì chạy lại `node tools/planets/shoot.mjs`.
- Trang tĩnh được thì để tĩnh (`○` trong bảng build) hoặc `revalidate`; phần riêng của người chơi tải ở trình duyệt sau.

## 6. Service worker (việc tiếp theo)

- Hiện `public/sw.js` chỉ lo thông báo đẩy, không cache gì. Khi thêm cache: dùng Serwist (`@serwist/next`, MIT), giữ nguyên handler `push` và `notificationclick`, precache vỏ trang và game nhà làm `/g/*.html` để chơi offline, có trang offline. **Không cache iframe game bên thứ ba.**

## 7. Đo

- Người chơi thật: `src/components/perf/web-vitals.tsx` gửi LCP, INP, CLS, FCP, TTFB từ 10% lượt xem thành sự kiện `web_vital` (props: `metric`, `value`, `rating`, `route`). Đích: LCP < 2,5 s, INP < 200 ms, CLS < 0,1 ở phân vị 75.
- Máy chạy thử: bảng build ở trên, và skill `game9k-screen-check` để nhìn trang.
- Ngân sách: sau `npx next build`, chạy `npm run perf:budget` (`tools/perf/budget.mjs`). Lệnh báo lỗi khi một trang chính vượt ngưỡng JS tải đầu (gzip). Thêm trang mới vào `BUDGETS`; chỉ nâng ngưỡng khi có lý do ghi trong commit. Từ 21/12/2026 workflow Mobile chạy bước này sau khi build, PR vượt ngân sách sẽ đỏ.
- Trang chỉ hiển thị dữ liệu từ server (như `/leaderboard`): để component là server component, dịch bằng `serverT(locale)` (`src/lib/i18n/server-t.ts`), chỉ phần cần tương tác mới là client (ví dụ `WarmLink` trong `src/components/play/warm-link.tsx` để hâm nóng host game).
- Ghi số trước và sau vào thông điệp commit (ví dụ "315 kB → 9,4 kB").
