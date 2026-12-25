<!-- Game9K Starter Kit · Copyright (c) 2026 Game9K · MIT License (see LICENSE) -->

# Game9K Starter Kit

[Tiếng Việt](#tiếng-việt) · [English](#english)

---

## Tiếng Việt

Bộ mẫu khởi đầu để làm game HTML5 cho Game9K. Trong đó có một game nhỏ, **Hứng Quả**: kéo giỏ hứng quả rơi trong 60 giây, điểm cao hơn là tốt hơn. Game đã nối sẵn SDK Game9K (`g9k.js`), chạy trên điện thoại và laptop, không tải gì từ mạng. Bạn dùng nó làm điểm xuất phát rồi đổi thành game của mình.

### Có gì trong bộ mẫu

| Tệp | Để làm gì |
| --- | --- |
| `index.html`, `style.css`, `game.js` | Game mẫu. Các dòng gọi SDK trong `game.js` có chữ **G9K**. |
| `g9k.js` | SDK Game9K, giống hệt `https://game9k.com/g/g9k.js`. |
| `g9k-notes.json` | Không bắt buộc. Các mục kiến thức game muốn gửi vào Sổ tay học tập của người chơi. |
| `host.html` | "Game9K giả lập": mở game trong khung và hiện các sự kiện SDK (ready, round_start, round_end, điểm, lỗi). |
| `CHECKLIST.md` | Danh sách kiểm tra trước khi gửi bài. |
| `AGENTS.md`, `CLAUDE.md` | Chỉ dẫn cho trợ lý AI (Claude, Cursor, ChatGPT…) khi bạn nhờ AI sửa game. |
| `LICENSE` | Giấy phép MIT: dùng, sửa, bán đều được, giữ dòng bản quyền. |

### Chạy thử

1. Giải nén, mở cửa sổ dòng lệnh trong thư mục.
2. Chạy `npx serve .` (cần Node.js), hoặc `python3 -m http.server`.
3. Mở `http://localhost:3000/host.html` (hoặc cổng mà lệnh in ra). Chơi hết một lượt: bảng bên phải phải có `ready`, `round_start`, `round_end` kèm điểm, và năm dấu xanh.

Mở thẳng `index.html` bằng cách bấm đúp cũng chơi được, nhưng không thấy sự kiện SDK.

### Đổi thành game của bạn

- Sửa `game.js`: phần vẽ, cách ghi điểm, độ dài lượt. Đổi tên trong `index.html`.
- **Giữ bốn lệnh gọi SDK**: `G9K.loading(pct)` khi đang tải, `G9K.ready()` khi màn đầu chơi được, `G9K.roundStart()` khi bắt đầu lượt, `G9K.roundEnd(diem)` khi hết lượt. Mỗi lượt đúng một lần bắt đầu và một lần kết thúc; điểm là số nguyên.
- **Số liệu phụ (không bắt buộc)**: `G9K.roundEnd(diem, { stats: { time: 83, collected: 40 } })` hiện tối đa 3 số dưới điểm. Khoá dùng được: `time` (giây), `steps`, `moves`, `cells`, `distance` (mét), `level`, `combo`, `collected`, `placed`, `cleared`. Game9K tự dịch nhãn; kỷ lục chỉ tính theo điểm.
- Game có dạy điều gì thì viết vào `g9k-notes.json` (tiếng Việt và tiếng Anh, có nguồn) rồi gọi `G9K.learn('ma-muc')` lúc người chơi vừa gặp. Kiểm tra tệp ở [game9k.com/playground/test-game#study-notes](https://game9k.com/playground/test-game#study-notes). Chữ hiện cho người chơi sau khi Game9K duyệt. Game không dạy gì thì xoá tệp này và dòng gọi đó.
- Người chơi quay lại thì vào đúng màn: gọi `G9K.load()` một lần trước khi bắt đầu, và `G9K.save(state, { progress })` khi qua màn, khi tạm dừng, khi trang bị ẩn. `state` là JSON tối đa 32 KB, chỉ game của bạn nhận lại; đừng để tên hay dữ liệu cá nhân trong đó. Game9K giữ bản lưu theo tài khoản và không dùng nó để tính hạng. Có nút "Chơi lại từ đầu" thì gọi `G9K.save(moi, { restart: true })`. Ván dài thì thêm `round: ['board']` vào `load()`: đó là các khoá của ván đang dở, để ván thách luôn bắt đầu mới. Thêm `show: function (s) { return { level: s.level, score: s.score }; }` để game hiện ở mục "Đang chơi dở" kèm màn và điểm.
- Mọi hình, tiếng, phông chữ đặt trong thư mục game. Không gọi CDN, không quảng cáo, không công cụ theo dõi.
- Làm theo `CHECKLIST.md`.

### Gửi bài

1. Đưa thư mục game lên một máy chủ https của bạn (itch.io, GitHub Pages, Cloudflare Pages…). Không đặt trên tên miền Game9K.
2. Vào [game9k.com/studio/submit](https://game9k.com/studio/submit), dán link game. Máy kiểm tra ngay, người thật xem trong 5 ngày làm việc.
3. Đọc [bộ quy tắc G9K](https://game9k.com/studio/rules) trước khi gửi.

---

## English

A starter kit for making an HTML5 game for Game9K. It holds one small game, **Fruit Catch**: drag the basket to catch falling fruit for 60 seconds, higher score is better. The Game9K SDK (`g9k.js`) is already wired in, it runs on phones and laptops, and it fetches nothing from the network. Start from it and turn it into your own game.

### What is inside

| File | What for |
| --- | --- |
| `index.html`, `style.css`, `game.js` | The sample game. SDK calls in `game.js` are marked **G9K**. |
| `g9k.js` | The Game9K SDK, identical to `https://game9k.com/g/g9k.js`. |
| `g9k-notes.json` | Optional. The notes your game sends to the player's study notebook. |
| `host.html` | A "pretend Game9K": opens the game in a frame and lists the SDK events (ready, round_start, round_end, score, errors). |
| `CHECKLIST.md` | What to check before you submit. |
| `AGENTS.md`, `CLAUDE.md` | Instructions for AI assistants (Claude, Cursor, ChatGPT…) when you ask one to edit the game. |
| `LICENSE` | MIT: use, change and sell it, keep the copyright line. |

### Run it

1. Unzip and open a terminal in the folder.
2. Run `npx serve .` (needs Node.js), or `python3 -m http.server`.
3. Open `http://localhost:3000/host.html` (or the port printed). Play one full round: the panel on the right should show `ready`, `round_start`, `round_end` with a score, and five green dots.

Double-clicking `index.html` also plays the game, without the SDK events.

### Make it yours

- Edit `game.js`: drawing, scoring, round length. Rename it in `index.html`.
- **Keep the four SDK calls**: `G9K.loading(pct)` while loading, `G9K.ready()` when the first screen is playable, `G9K.roundStart()` when a round starts, `G9K.roundEnd(score)` when it ends. Exactly one start and one end per round; the score is a whole number.
- **Extra numbers (optional)**: `G9K.roundEnd(score, { stats: { time: 83, collected: 40 } })` shows up to 3 numbers under the score. Keys: `time` (seconds), `steps`, `moves`, `cells`, `distance` (metres), `level`, `combo`, `collected`, `placed`, `cleared`. Game9K writes the labels; records use the score alone.
- If your game teaches something, write it in `g9k-notes.json` (Vietnamese and English, with a source) and call `G9K.learn('note-id')` when the player has just met it. Check the file at [game9k.com/en/playground/test-game#study-notes](https://game9k.com/en/playground/test-game#study-notes). Players see the words once Game9K has approved them. If your game teaches nothing, delete the file and that call.
- Players come back to the level they were on: call `G9K.load()` once before the start, and `G9K.save(state, { progress })` after a level, on a pause and when the page is hidden. `state` is JSON up to 32 KB that only your game gets back; keep names and personal data out of it. Game9K keeps it with the player's account and never ranks by it. For a "Start over" button call `G9K.save(fresh, { restart: true })`. For long rounds add `round: ['board']` to `load()`: the keys of the unfinished round, so a challenge always starts a new one. Add `show: function (s) { return { level: s.level, score: s.score }; }` and the game is listed under "Unfinished games" with its level and score.
- Keep every picture, sound and font in the game folder. No CDN, no ads, no tracking.
- Follow `CHECKLIST.md`.

### Submit

1. Put the game folder on your own https host (itch.io, GitHub Pages, Cloudflare Pages…), not on a Game9K domain.
2. Go to [game9k.com/studio/submit](https://game9k.com/studio/submit) and paste the link. It is checked at once; a real person reviews it within 5 working days.
3. Read the [G9K rules](https://game9k.com/en/studio/rules) before you send.
