# 72 · Bộ mẫu khởi đầu cho studio

Lập ngày 22/12/2026. **Chủ dự án duyệt (22/12/2026): "Áp dụng tất cả"** các đề xuất sau khi đọc RUN.world ([tài liệu 70](70-game-jam-tet-2027.md) §10.7).

## 1. Ý tưởng

RUN thu hút người làm game vì "phần khó đã làm sẵn": đăng nhập, bảng xếp hạng, số liệu, đăng một lần ra nhiều nơi. Họ còn cho dùng công cụ dòng lệnh bên trong Claude, Cursor, ChatGPT.

Game9K làm phần tương ứng mà **không thành xưởng game**: một **bộ mẫu khởi đầu** cho studio, gồm một game HTML5 nhỏ đã nối sẵn `g9k.js`, cùng hướng dẫn và danh sách kiểm tra để qua QA ngay lần đầu. Studio vẫn tự làm game của mình; bộ mẫu chỉ là điểm xuất phát và ví dụ cách dùng SDK (đúng lý do "làm mẫu cho studio" trong skill `game9k-own-game-quality`).

Dùng ngay cho Hội làm game Tết 2027 (mở nhận bài 05/01/2027).

## 2. Trong bộ mẫu có gì

Thư mục `kits/starter-html5/` trong repo (công khai), giấy phép **MIT**, dòng bản quyền đầu mỗi tệp:

| Tệp | Nội dung |
| --- | --- |
| `index.html`, `game.js`, `style.css` | Game mẫu rất nhỏ (khoảng 300 dòng): **chạm để hứng đồ rơi** trong 60 giây, điểm cao hơn tốt hơn. Chạy trên điện thoại (chạm) và laptop (chuột, phím), vẽ theo `devicePixelRatio`, tạm dừng khi chuyển tab. Không ảnh ngoài, không âm thanh tải từ mạng. |
| `g9k.js` | Bản sao SDK Game9K (lấy từ `public/g/g9k.js` khi đóng gói). |
| Đoạn nối SDK trong `game.js` | `G9K.loading(pct)`, `G9K.ready()`, `G9K.roundStart()`, `G9K.roundEnd(score)` đúng một lần mỗi lượt, điểm là số; chú thích từng dòng bằng tiếng Việt và tiếng Anh. |
| `host.html` | Trang "Game9K giả lập" mở game trong khung, **hiện các sự kiện SDK** game gửi ra (ready, round_start, round_end, điểm, lỗi), để studio kiểm tra trên máy mà không cần gửi bài. |
| `README.md` (tiếng Việt và tiếng Anh) | Cách chạy (mở `host.html`, hoặc `npx serve`), cách đổi thành game của mình, cách gửi bài ở `/studio/submit`. |
| `CHECKLIST.md` | Danh sách kiểm tra trước khi gửi: QA 4 cam kết, 14 quy tắc G9K (không cờ bạc, không quảng cáo, không gọi mạng lạ, không nhái…), điện thoại 390×844, chữ ≥ 14px, nút chạm ≥ 44px, tiếng Việt có dấu. |
| `AGENTS.md` | Chỉ dẫn cho trợ lý AI (Claude, Cursor, ChatGPT…) khi studio dùng AI sửa bộ mẫu: giữ các lệnh gọi SDK, không thêm thư viện tải từ mạng, không thêm quảng cáo hay theo dõi, theo `CHECKLIST.md`. Đặt tên `AGENTS.md` (và `CLAUDE.md` trỏ tới nó) để các công cụ tự đọc. |
| `LICENSE` | MIT. |

Game mẫu **không lên kệ** Game9K và không phải game tự làm mới; nó chỉ là ví dụ.

## 3. Studio lấy bộ mẫu ở đâu

- Trang `/studio/starter-kit` (đường dẫn tiếng Anh, công khai, Google tìm thấy được):
  - giới thiệu 3 bước: tải về, sửa thành game của bạn, gửi bài;
  - nút **tải tệp zip** `/downloads/game9k-starter-kit.zip`, tạo lúc build bằng `tools/studio/build-starter-kit.mjs` (đóng gói thư mục và bản `g9k.js` mới nhất);
  - liên kết tới thư mục trên GitHub để xem mã;
  - **chơi thử game mẫu** ngay trên trang (khung `host.html`), để studio thấy sự kiện SDK chạy.
- Liên kết từ `/studio/submit` (dưới thẻ "Yêu cầu kỹ thuật"), hướng dẫn studio và trang Hội làm game Tết 2027.

## 4. Kiểm tra

- Test trong `tests/player/`:
  - bộ mẫu gọi đủ `ready`, `roundStart`, `roundEnd` với điểm là số, đúng một lần mỗi lượt;
  - không có địa chỉ mạng ngoài trong mã (trừ liên kết trong README);
  - có `LICENSE` MIT và dòng bản quyền;
  - `g9k.js` trong tệp zip giống hệt `public/g/g9k.js`;
  - đường dẫn tiếng Anh.
- Test điện thoại (dùng `launch(engine)` và `ENGINES` từ `tests/mobile/helpers.mjs`): chơi hết một lượt game mẫu trên 390×844, `host.html` ghi nhận `round_end`.
- Tệp zip nhỏ (mục tiêu dưới 50 kB). Trang `/studio/starter-kit` không làm tăng ngân sách tải của các trang khác.
- Ước lượng: khoảng 1 ngày.

## 5. Bàn giao (22/12/2026, dở dang)

Phiên đầu dừng giữa chừng vì chủ dự án chuyển mọi phiên sang model khác. Commit "WIP" trên nhánh `claude/studio-starter-kit`.

### Đã xong (chưa chạy tsc, lint, test, build)

- `kits/starter-html5/`: `index.html`, `style.css`, `game.js` (Hứng Quả, 60 giây, chạm/chuột/phím, vẽ theo `devicePixelRatio`, tạm dừng và tắt tiếng khi chuyển tab, tiếng tự tạo bằng Web Audio, có nút tắt nhớ lựa chọn; gọi `loading`, `ready`, `roundStart`, `roundEnd` với chú thích Việt và Anh; dùng bản rỗng nếu thiếu `g9k.js`), `host.html` (khung game + 5 dấu kiểm + nhật ký sự kiện, chuyển `?lang=` cho game), `README.md` song ngữ, `CHECKLIST.md` (theo G9K-1…14), `AGENTS.md`, `CLAUDE.md` trỏ tới `AGENTS.md`, `LICENSE` MIT. `g9k.js` **không** commit trong thư mục kit, chỉ chép vào lúc đóng gói.
- `tools/studio/build-starter-kit.mjs`: tự viết ZIP (không thư viện), ngày cố định nên build lại ra cùng byte. Ghi `public/downloads/game9k-starter-kit.zip` (đo 21,8 kB, 10 tệp, `g9k.js` giống hệt `public/g/g9k.js`) và bản chơi được `public/kits/starter-html5/` (chỉ 5 tệp chạy). Cả hai trong `.gitignore`. Xuất `kitFiles`, `makeZip`, `readZip`, `crc32`, `buildStarterKit` để test dùng.
- Chạy script trong `package.json` (`dev`, `build`) và `.github/workflows/mobile.yml` (bước "Starter kit" trước `npx next build`).
- `src/middleware.ts`: `/kits/` được nhúng cùng nguồn như `/g/` (X-Frame-Options SAMEORIGIN, CSP frame-ancestors 'self').

### Còn dở, việc tiếp theo

1. Trang `/studio/starter-kit` (`src/app/[lang]/studio/starter-kit/`): `page.tsx` theo mẫu `studio/rules/page.tsx`, `copy.ts` theo mẫu `studio/submit/copy.ts` (vi, en + 10 tệp `copy-locales/`). Nội dung: Hero, 3 bước (tải về, sửa thành game của bạn, gửi bài), nút tải `/downloads/game9k-starter-kit.zip`, liên kết GitHub `https://github.com/xuankhanh1612/gamehub-backlog/tree/main/kits/starter-html5`, khung chơi thử `/kits/starter-html5/host.html?lang=<vi|en>` nạp khi bấm (không tải iframe sẵn).
2. SEO: thêm `studioStarterKit` vào `src/lib/seo/pages.ts` (SEO_PAGES, SEO_PATHS), khoá `seo.studioStarterKit.title/description` vào 12 tệp `src/constants/i18n/*.ts`, đường dẫn vào `SITEMAP_PAGES` (`src/lib/seo/sitemap.ts`).
3. Liên kết: thêm khoá `kitLink` vào `src/app/[lang]/studio/copy.ts` (vi, en, 10 `copy-locales/`), dùng trong `submit/criteria.tsx` (thẻ "Yêu cầu kỹ thuật") và `studio-guide.tsx`.
4. `tests/player/english-urls.test.ts`: thêm từ `starter kits html5 downloads host style` vào APPROVED.
5. Test `tests/player/starter-kit.test.ts` theo §4 (SDK đủ và đúng thứ tự, không địa chỉ mạng ngoài trong mã trừ README/CHECKLIST/AGENTS, LICENSE MIT + dòng bản quyền, zip chứa `g9k.js` giống hệt, zip < 50 kB, đường dẫn tiếng Anh). Test điện thoại `tests/mobile/starter-kit.test.mjs` dùng `launch(engine)`/`ENGINES`: chơi hết lượt ở 390×844 (có thể rút ngắn bằng `page.clock`), `host.html` ghi `round_end`. Thêm `/studio/starter-kit` vào `PAGES` và `BUDGETS` của `tools/perf/budget.mjs`.
6. Kiểm tra: `rm -rf .next/types && npx tsc --noEmit`, `npm run lint`, `npm run test:player`, `npm run build`, `npm run perf:budget`; chụp trang và game ở 390×844, 1440×900 vào `docs/screenshots/studio-starter-kit/`.
7. Mở PR vào `main`, không gộp; ghi §6 "Đã làm" thay cho mục này.
