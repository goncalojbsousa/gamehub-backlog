<!-- Game9K Starter Kit · Copyright (c) 2026 Game9K · MIT License (see LICENSE) -->

# Chỉ dẫn cho trợ lý AI · Instructions for AI assistants

Bạn đang giúp một studio biến bộ mẫu này thành game HTML5 của họ để gửi lên Game9K.
You are helping a studio turn this starter kit into their own HTML5 game for Game9K.

## Phải giữ · Must keep

1. `<script src="g9k.js"></script>` là thẻ script đầu tiên trong `<head>` của `index.html`.
   It is the first script in `<head>` of `index.html`.
2. Các lệnh gọi SDK có chữ `G9K` trong `game.js`:
   The SDK calls marked `G9K` in `game.js`:
   - `G9K.loading(pct)` khi đang tải (0–100) / while loading;
   - `G9K.ready()` một lần, khi màn đầu chơi được / once, when the first screen is playable;
   - `G9K.roundStart()` đúng một lần khi bắt đầu mỗi lượt / exactly once when each round starts;
   - `G9K.roundEnd(score)` đúng một lần khi hết lượt, `score` là số nguyên / exactly once when it ends, `score` a whole number.
   Bắt đầu và kết thúc luôn xen kẽ. Starts and ends always alternate.
   - `G9K.learn(id)` (không bắt buộc) khi người chơi vừa gặp một mục trong `g9k-notes.json`; chỉ gửi mã, không gửi chữ. Kiến thức phải thật và có nguồn, đừng tự bịa / optional, when the player has just met a note of `g9k-notes.json`; send the id, never text. Facts must be true and sourced; do not make them up.
   - `G9K.load()` một lần trước khi bắt đầu, `G9K.save(state, { progress })` khi qua màn, tạm dừng, trang bị ẩn. JSON tối đa 32 KB, không dữ liệu cá nhân; luôn kiểm tra dữ liệu `load()` trả về / once before the start; after a level, on a pause and when the page is hidden. JSON up to 32 KB, no personal data; always check what `load()` returns.
3. Không sửa `g9k.js`. Do not edit `g9k.js`.
4. Dòng bản quyền đầu mỗi tệp và tệp `LICENSE`. The copyright line on top of each file and `LICENSE`.

## Không được thêm · Never add

- Thư viện, phông chữ, ảnh hay âm thanh tải từ mạng (CDN, Google Fonts…). Đặt mọi tệp trong thư mục game.
  Libraries, fonts, pictures or sounds loaded from the network. Put every file in the game folder.
- `fetch`, `XMLHttpRequest`, `WebSocket` hay `sendBeacon` tới máy chủ khác.
  `fetch`, `XMLHttpRequest`, `WebSocket` or `sendBeacon` to another server.
- Quảng cáo, công cụ phân tích hay theo dõi, đăng nhập riêng, link ra ngoài, "game khác".
  Ads, analytics or tracking, own sign-in, outbound links, "more games".
- Cờ bạc, game bài, vòng quay, hộp quà ngẫu nhiên, crypto, NFT. Người ngoài hành tinh, UFO, chuyện kỳ bí.
  Gambling, card games, lucky wheels, loot boxes, crypto, NFT. Aliens, UFOs, mysteries.
- Tên, nhân vật, hình hay âm thanh của game hoặc thương hiệu khác.
  Names, characters, art or sounds of another game or brand.

## Luôn làm · Always

- Chơi được bằng chạm ở 390×844 và bằng chuột/phím ở 1440×900; chữ ≥ 14px, nút chạm ≥ 44px; vẽ theo `devicePixelRatio`.
  Playable by touch at 390×844 and mouse/keys at 1440×900; text ≥ 14px, touch targets ≥ 44px; draw at `devicePixelRatio`.
- Tạm dừng và tắt tiếng khi `document.hidden`. Pause and mute when `document.hidden`.
- Chữ tiếng Việt có dấu đầy đủ. Vietnamese text with full accents.
- Sau khi sửa, mở `host.html` qua máy chủ tĩnh (`npx serve .`), chơi hết một lượt và kiểm tra năm dấu xanh.
  After a change, open `host.html` through a static server (`npx serve .`), play a full round and check the five green dots.
- Đi hết `CHECKLIST.md` trước khi studio gửi bài ở https://game9k.com/studio/submit.
  Go through `CHECKLIST.md` before the studio submits at https://game9k.com/studio/submit.
