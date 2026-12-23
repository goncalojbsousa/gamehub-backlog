<!-- Game9K Starter Kit · Copyright (c) 2026 Game9K · MIT License (see LICENSE) -->

# Danh sách kiểm tra trước khi gửi · Checklist before you submit

Đánh dấu từng dòng. Mỗi dòng ghi số quy tắc G9K tương ứng (bộ quy tắc đầy đủ: https://game9k.com/studio/rules).
Tick every line. Each one names its G9K rule (full rules: https://game9k.com/en/studio/rules).

## 1. Quyền · Rights (QA: hợp pháp / legal)

- [ ] Hình, nhạc, phông chữ, mã đều do bạn làm, được cho phép bằng văn bản, hoặc có giấy phép mở cho dùng thương mại (MIT, Apache-2.0, BSD, zlib, CC0), ghi công đúng. **G9K-1**
      Art, music, fonts and code are yours, licensed in writing, or under an open licence that allows commercial use, credited.
- [ ] Không dùng tên, nhân vật, hình, màn chơi, âm thanh của game khác, kể cả khi đổi tên. **G9K-2**
      No name, character, art, level or sound of another game, even renamed.

## 2. An toàn · Safety (QA: an toàn / safe)

- [ ] Không cờ bạc, game bài, đỏ đen, vòng quay, hộp quà ngẫu nhiên, kể cả tiền ảo. **G9K-3**
      No gambling, card games, lucky wheels or loot boxes, play money included.
- [ ] Không crypto, NFT, token. **G9K-4** · No crypto, NFT or tokens.
- [ ] Không quảng cáo, không link ra ngoài, không "game khác của chúng tôi". **G9K-5**
      No ads, no outbound links, no "more games".
- [ ] Không công cụ phân tích hay theo dõi, không đăng nhập riêng, không chat với người lạ. **G9K-6**
      No analytics or tracking, no own sign-in, no chat with strangers.
- [ ] Không gọi mạng tới máy lạ: không CDN, không fetch hay WebSocket ra ngoài. Mọi tệp nằm trong thư mục game. **G9K-5, G9K-6, G9K-10**
      No calls to other servers: no CDN, no outside fetch or WebSocket. Every file is in the game folder.
- [ ] Nhãn tuổi đúng với nội dung. **G9K-8** · An honest age label.
- [ ] Không người ngoài hành tinh, UFO, nhà ma, chuyện kỳ bí. **G9K-14** · No aliens, UFOs, haunted places or mysteries.

## 3. Công bằng · Fair (QA: công bằng / fair)

- [ ] Không bắt chờ hay trả tiền để chơi tiếp, không đếm ngược giả, không nút đánh lừa. **G9K-12**
      No waiting or paying to continue, no fake countdowns, no misleading buttons.
- [ ] Tên, mô tả, ảnh bìa đúng với game. **G9K-13** · Title, description and cover match the game.

## 4. Kỹ thuật · Technical (QA: kỹ thuật / tech)

- [ ] `g9k.js` nạp đầu tiên trong `<head>`. · `g9k.js` loads first in `<head>`.
- [ ] `G9K.ready()` khi màn đầu chơi được; `G9K.loading(pct)` nếu tải lâu. · `G9K.ready()` once the first screen is playable.
- [ ] Mỗi lượt đúng một `G9K.roundStart()` và một `G9K.roundEnd(diem)`, điểm là số nguyên. `host.html` hiện đủ năm dấu xanh. **G9K-11**
      Exactly one `roundStart()` and one `roundEnd(score)` per round, a whole-number score. `host.html` shows five green dots.
- [ ] Tắt tiếng và tạm dừng khi chuyển tab hay ứng dụng. **G9K-7** · Silent and paused when the tab or app changes.
- [ ] Chơi trọn bằng ngón tay ở 390×844, không bị cắt mép, không cuộn ngang. **G9K-9**
      Fully playable by touch at 390×844, nothing cut off, no sideways scrolling.
- [ ] Chữ từ 14px, nút chạm từ 44px. · Text at least 14px, touch buttons at least 44px.
- [ ] Vẽ theo `devicePixelRatio`, không mờ trên màn Retina. · Drawn at `devicePixelRatio`, sharp on Retina.
- [ ] Link https, cho nhúng vào khung, màn đầu xong trong 5 giây qua 4G, không phải tên miền Game9K. **G9K-10**
      An https link that may be framed, first screen within 5 seconds on 4G, not a Game9K domain.
- [ ] Không lỗi trong console trình duyệt khi chơi hết một lượt. **G9K-11** · No console errors over a full round.

- [ ] Có màn hay tiến trình: tải lại game trong `host.html` thì vào đúng chỗ cũ (`G9K.load()`, `G9K.save()`), bản lưu không có dữ liệu cá nhân.
      Has levels or progress: "Reload" in `host.html` comes back to the same place; the save holds no personal data.

## 5. Chữ · Text

- [ ] Tiếng Việt có dấu đầy đủ, ngắn gọn; có tiếng Anh nếu được. · Vietnamese with full accents, short; English too if you can.
- [ ] Có dạy kiến thức: `g9k-notes.json` đúng chuẩn, đúng sự thật, có nguồn; mọi mã trong `G9K.learn()` đều có trong tệp. Không dạy gì thì bỏ tệp.
      Teaches something: `g9k-notes.json` meets the standard, is true and sourced; every id in `G9K.learn()` is in the file. Otherwise remove it.
- [ ] Hiểu cách chơi trong 10 giây, không cần đọc chữ dài. · Players get it within 10 seconds, without long text.
