# Giảm nặng trang chủ (19/12/2026)

Mục tiêu: trang chủ "/" nhẹ và nhanh hơn trên điện thoại tầm trung, **không đổi giao diện, câu chữ, thứ tự kệ, tính năng, SEO**. Không thêm thư viện, tracking hay gọi mạng ra ngoài.

## Cách đo

- JS tải đầu (gzip): `npm run build` rồi `npm run perf:budget` (cùng cách đếm "First Load JS").
- Module nặng: `ANALYZE=1 npx next build` ghi `.next/analyze/client.json` (mọi module trình duyệt, kích thước, chunk). Không cần thư viện.
- Vitals phòng thí nghiệm: `npx next start -p 3078`, rồi `node tools/perf/vitals.cjs / /search ...` (script mới). 390×844, CPU chậm 4x, "4G chậm" (150 ms, 1,6 Mbps xuống, 750 kbps lên), cache tắt, trung vị 5 lượt tải nguội. TBT = tổng phần quá 50 ms của các long task sau FCP, tới load + 5 s.
- "Trước" là `main` (e1ec4cc) build và chạy song song ở cổng 3079, đo cùng lúc với "sau" ở 3078, cùng máy.
- Máy chạy thử không có database: kệ dựng từ kho tĩnh, phần riêng của người chơi trống. Ảnh bìa lấy thật từ img.gamepix.com.

## Kết quả

### JS tải đầu từng trang (kB gzip)

| Trang | Trước | Sau | Giảm | Ngân sách cũ → mới |
|---|---:|---:|---:|---|
| **/** | **228,3** | **182,6** | **−45,7** | 230 → 190 |
| /play/[id] | 239,1 | 203,3 | −35,8 | 240 → 210 |
| /search | 219,4 | 179,7 | −39,7 | 230 → 190 |
| /events | 209,9 | 170,1 | −39,8 | 240 → 180 |
| /events/sky/[id] | 209,1 | 168,2 | −40,9 | 230 → 180 |
| /events/mua-giang-sinh | 206,3 | 166,4 | −39,9 | 220 → 175 |
| /daily | 202,4 | 162,4 | −40,0 | 250 → 175 |
| /chip | 208,4 | 164,3 | −44,1 | 215 → 175 |
| /leaderboard | 198,2 | 156,1 | −42,1 | 230 → 165 |
| /games/v/… | 205,3 | 162,7 | −42,6 | 240 → 175 |
| /me/time | 200,2 | 157,4 | −42,8 | 240 → 165 |
| /friends/[id] | 241,6 | 212,1 | −29,5 | 242 → 220 |
| /friends/[id]/planet | 189,9 | 144,6 | −45,3 | 190 → 155 |
| /friends/[id]/story | 201,4 | 158,6 | −42,8 | 230 → 170 |
| /friends | 201,2 | 162,4 | −38,8 | 230 → 170 |
| /universe | 201,8 | 160,3 | −41,5 | 210 → 170 |
| /journey/system | 210,8 | 169,7 | −41,1 | 230 → 180 |
| /journey/[planet] | 212,5 | 170,6 | −41,9 | 230 → 180 |
| /journey/system/lab | 218,8 | 176,8 | −42,0 | 230 → 185 |
| /studio | 236,6 | 196,7 | −39,9 | 237 → 205 |
| /gamification | 202,1 | 161,9 | −40,2 | 210 → 170 |
| /parents | 200,3 | 156,1 | −44,2 | 210 → 165 |
| /support | 205,8 | 161,8 | −44,0 | 215 → 170 |

Mọi ngân sách trong `tools/perf/budget.mjs` đã **hạ** (chừa 8–12 kB), comment ghi ngày 19/12/2026. Chuỗi "nâng thêm vì bộ chữ tiếng Việt chung" đã bỏ, vì chữ mới giờ chỉ đè lên trang dùng nó.

### Vitals (390×844, CPU 4x, 4G chậm, trung vị 5 lượt)

| Trang | LCP trước → sau | CLS | TBT trước → sau | Request | Script tải về (kB) | HTML (kB) | Ảnh (kB) |
|---|---|---|---|---|---|---|---|
| **/** | 1132 → 1104 ms | 0 → 0 | **426–546 → 204–251 ms** | 78 → 83 | 329,6 → 314,8 | 44,5 → 35,2 | 253 → 253 |
| /play/g9k-memory-match | 3176 → 3080 ms | 0 → 0 | 102 → 143 ms (nhiễu) | 60 → 61 | 359,9 → 328,7 | 19,4 → 19,5 | 46 → 46 |
| /search | 2980 → 2776 ms | 0,041 → 0,041 | 108 → 100 ms | 47 → 46 | 285,1 → 245,6 | 25 → 25 | 23 → 23 |
| /events/mua-giang-sinh | 2864 → 2664 ms | 0,023 → 0,023 | 171 → 94 ms | 44 → 44 | 288,7 → 253,1 | 17 → 17 | 15 → 15 |
| /daily | 2868 → 2528 ms | 0,203 → 0,203 | 130 → 126 ms | 43 → 43 | 279,6 → 244,7 | 16 → 16 | 15 → 15 |

- TBT trang chủ dao động giữa các lượt đo (main 426–546 ms qua ba lần đo, nhánh 204–275 ms); giảm khoảng một nửa.
- **Ảnh LCP** của "/" là `/g/covers/snow-plow-wide-640.webp` (ô "Game Noel nổi bật", ảnh trên máy chủ mình, đã có `fetchPriority="high"` và `srcSet`/`sizes`). LCP vốn đã tốt (≈1,1 s) nên gần như không đổi.
- "Script tải về" của "/" chỉ giảm 15 kB vì sau khi trang tải xong Next còn prefetch JS của các trang được link tới (/play, /events…), giờ cũng mang chữ riêng của chúng. Phần chặn trang (tải đầu) giảm 45,7 kB như bảng trên.
- Thêm 5 request ở "/" là các mảnh nạp lười (thẻ thử thách ngày, dải nhóm, hộp quà gia đình), đến sau khi trang đã chạy.
- CLS 0,203 ở /daily có sẵn từ trước, không do thay đổi này (xem "chưa làm").

### Bằng chứng giao diện không đổi

- Ảnh "/" trước (trái) và sau (phải), chụp cùng lúc, ảnh ngoài thay bằng ô xanh: [`390×844`](img/giam-nang-trang-chu/so-sanh-390x844.jpg), [`1440×900`](img/giam-nang-trang-chu/so-sanh-1440x900.jpg). So từng điểm ảnh khung đầu: chỉ khác ô 8×14 px của đồng hồ đếm ngược (giây).
- Ảnh cả trang: chỉ khác ở vài ô game trong kệ. Đó là kệ xoay ở trình duyệt: chính `main` tải hai lần cũng khác nhau; HTML server trả về của main và nhánh có cùng danh sách link game (cùng md5).
- So chữ (`innerText`) của 21 trang giữa main và nhánh, bằng tiếng Việt và tiếng Anh: giống hệt, trừ ô game xoay ở "/".
- Lướt 33 trang, bắt cảnh báo `[i18n]` khoá thiếu: 0.
- SEO: `<title>`, description, 2 khối JSON-LD trang chủ giữ nguyên.

## Đã làm

1. **Bộ chữ tiếng Việt theo nhu cầu** (lợi lớn nhất, cho mọi trang). Trước đây `languageContext` import cả `src/constants/i18n/vi.ts` (2.859 khoá, 52 kB gzip) vào chunk chung của mọi trang.
   - `vi.ts` vẫn là danh sách duy nhất (server, test, `tools/i18n/add-keys.mjs` không đổi).
   - `tools/i18n/vi-split.cjs`: hai webpack loader do `next.config.mjs` gọi. Loader 1 đọc từng file trong `src/`, tìm khoá nó nhắc tới (nguyên khoá `'nav.home'` hoặc phần đầu của khoá ghép lúc chạy: `` `s12.about.${x}` ``, `'home.shelf.' + id`) và thêm `import ".../vi-part.ts?g=<nhóm>"`. Loader 2 biến mỗi import đó thành chữ của nhóm, đăng ký vào `vi-strings.ts`. Nhóm = hai phần đầu của khoá nếu khoá có ≥ 3 phần (`xp.badge.short` → `xp.badge`), không thì phần đầu (`nav.home` → `nav`).
   - Kết quả: mỗi trang chỉ mang chữ của các file nó dùng. **Không phải sửa file nào để khai báo**; `t()` giữ nguyên; 11 ngôn ngữ còn lại vẫn tải khi chọn qua `load.ts`.
   - Lưới an toàn: khoá ghép hoàn toàn lúc chạy (loader không thấy) thì lần đầu bị hỏi, `languageContext` tải phần còn lại của `vi.ts` (chunk lười) rồi vẽ lại, và in `console.warn('[i18n] …')`.
   - `categoryLabel`, `gameTitle`, `aboutKey` kiểm tra khoá qua `hasViString` (thay `isTranslationKey`, vốn kéo cả `vi.ts` vào client).
   - Test: `tests/player/i18n-split.test.ts` (loader đọc đúng mọi chuỗi của vi.ts, cách nhận khoá ghép, cấu hình), và `client-bundle.test.ts` nay báo lỗi nếu file client import tĩnh `vi.ts`, một bộ ngôn ngữ khác hay `translations.ts`.
2. **Trang chủ nạp lười phần không hiện trong HTML dựng sẵn**: hộp quà gia đình (`FamilyInbox`), dải nhóm (`GroupStripLoader`), thẻ thử thách ngày (`DailyCard`) dùng `dynamic(..., { ssr: false })`. Khung chờ của thẻ thử thách (`DailySkeleton`, tách ra `daily-skeleton.tsx`) vẫn nằm trong HTML như trước, nên không xô bố cục.
3. **Hydrate từng khối**: bọc kệ mùa lễ, kệ Tiến sĩ xác nhận, các kệ game và footer của trang chủ trong `<Suspense>` (không bao giờ treo). React hydrate từng khối và nhường luồng giữa các khối thay vì một long task dài: TBT "/" giảm khoảng một nửa. Thử bọc thêm từng kệ con: không lợi thêm, đã bỏ.
4. **Dữ liệu trang gọn hơn**: game của kệ, kệ mùa lễ và kệ Tiến sĩ không còn gửi `description` xuống trình duyệt (thẻ không hiển thị mô tả; kệ sảnh vốn đã cắt). HTML "/" 44,5 → 35,2 kB gzip.
5. **Ảnh**: ảnh game nhỏ trong khối mùa lễ thêm `loading="lazy"` và `decoding="async"`. Các ảnh khác đã đúng (LCP có `fetchPriority="high"`, ảnh dưới màn hình đầu `lazy`, `cardImageUrl` đúng bề rộng).
6. **Hiệu ứng mùa lễ**: không đổi. Tuyết (`SeasonFx`) chỉ chạy ở trang sự kiện và vốn không nằm trong đường tải của "/".
7. **Công cụ đo**: `tools/perf/vitals.cjs` và `ANALYZE=1` trong `next.config.mjs`.

## Chưa làm và lý do

- **Font**: Inter tải 141 kB (bản latin-ext 83 kB, latin 47 kB, vietnamese 10 kB). Chữ tiếng Việt (ơ, ư, ạ…) nằm trong vùng unicode của latin-ext, khai báo sau nên được trình duyệt ưu tiên. Bớt subset có thể đổi cách hiện chữ; font dùng `swap` nên không chặn LCP. Để lần sau, cần chụp so sánh kỹ.
- **Navbar** (≈85 kB thô, chung mọi trang): menu, danh sách 12 ngôn ngữ và menu người dùng đều là JSX ngay trong component, chỉ hiện khi bấm. Tách ra nạp lười lợi vài kB nhưng đụng thanh điều hướng mọi trang và nhiều test điện thoại; chưa làm trong PR này.
- **Chuyển trang chủ sang server component**: không làm. Trang đổi ngôn ngữ ở trình duyệt (12 ngôn ngữ, chọn sau khi tải); phần server sẽ đứng yên ở tiếng Việt.
- **Kệ mùa lễ (season-hero/scene, ≈57 kB thô)**: hiện ngay màn hình đầu trên máy tính và mép dưới trên điện thoại, cần nằm trong HTML, nên giữ.
- **Preconnect**: chỉ có img.gamepix.com và img.gamemonetize.com, cả hai đang dùng cho ảnh bìa; không thêm, không bớt.
- **CLS 0,203 ở /daily** (có sẵn ở main): ngoài phạm vi, nên làm riêng.
- **DOM lớn của "/"** (167 ảnh, 392 link, HTML 374 kB chưa nén): giảm sẽ đổi số thẻ người chơi thấy; không làm.

## Rủi ro còn lại

- Khoá dịch ghép hoàn toàn lúc chạy (ví dụ `` t(`${a}.${b}`) ``) mà loader không thấy: chữ trống một nhịp rồi hiện sau khi tải phần còn lại của vi.ts (có `console.warn`). Lướt 33 trang chưa thấy trường hợp nào. Khi viết khoá động, viết phần đầu bằng chữ (`` `play.category.${id}` ``), không dùng hằng.
- Server truyền khoá dịch làm props xuống component client: chữ của khoá đó được thêm ở phía server, không xuống trình duyệt. Lưới an toàn ở trên vẫn đỡ.
- Loader chạy với webpack (`next build`, `next dev`). Ai bật Turbopack thì mọi khoá đi qua lưới an toàn (vẫn đúng, chậm hơn).
