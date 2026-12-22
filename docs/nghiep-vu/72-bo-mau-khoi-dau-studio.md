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
  - (đã bỏ 22/12/2026 theo yêu cầu chủ dự án) liên kết tới thư mục trên GitHub;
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

## 5. Đã làm (22/12/2026)

- **Bộ mẫu** `kits/starter-html5/`: game Hứng Quả, `host.html`, README song ngữ, CHECKLIST, AGENTS, CLAUDE, LICENSE MIT. `g9k.js` không commit trong thư mục này, chỉ chép từ `public/g/g9k.js` lúc đóng gói.
- **Đóng gói** `tools/studio/build-starter-kit.mjs`, chạy trước `npm run build`, `npm run dev` và trong workflow Mobile. Ghi `public/downloads/game9k-starter-kit.zip` (21,9 kB, 10 tệp) và bản chơi thử `public/kits/starter-html5/`; cả hai không commit. Không thư viện, build lại ra cùng byte.
- **Trang** `/studio/starter-kit` (12 ngôn ngữ, có trong sitemap): nút tải zip (không còn liên kết GitHub, bỏ 22/12/2026 theo yêu cầu chủ dự án), bốn lệnh gọi SDK, 3 bước, chơi thử game mẫu trong `host.html`, nội dung bộ mẫu, việc cần làm trước khi gửi. Khung game chỉ tải khi bấm "Chơi thử". JS lần tải đầu 161,5 kB (ngân sách 170 kB). Game mẫu và README chỉ có tiếng Việt và tiếng Anh: trang tiếng Việt mở game tiếng Việt, 11 ngôn ngữ còn lại mở game tiếng Anh.
- **Liên kết** từ thẻ "Yêu cầu kỹ thuật" ở `/studio/submit` và phần hướng dẫn ở `/studio`.
- **Middleware** cho Game9K nhúng `/kits/` cùng nguồn, như `/g/`.
- **Test**: `tests/player/starter-kit.test.ts` (đủ tệp, `g9k.js` giống hệt, không gọi mạng ngoài, MIT, đúng một `roundStart` và một `roundEnd` mỗi lượt, dừng khi ẩn tab, không có trong kho game) và `tests/mobile/starter-kit.test.mjs` (chơi hết một lượt trên 390×844 và 1440×900, `host.html` hiện năm dấu xanh).
- **Ảnh**: `docs/screenshots/studio-starter-kit/`.

Game mẫu không lên kệ, không có trong `own-games.ts`.

**Còn lại:** trang Hội làm game Tết 2027 chưa có; khi làm trang đó thì thêm liên kết tới `/studio/starter-kit`.
