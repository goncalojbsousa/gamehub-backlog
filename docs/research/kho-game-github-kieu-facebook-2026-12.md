# Kho game trên GitHub có chất lượng gần game Facebook Gaming (21/12/2026)

Chủ dự án hỏi: tìm trên GitHub những kho game hay như các game nhiều người chơi trên Facebook Gaming (OHO, Plot Twist, Word World, Basketball FRVR, Cooking Center, Krunker FRVR, snake.io...).

## Kết luận ngắn

- Các game top Facebook (FRVR, Plot Twist, Word World, OHO...) là **game thương mại, đóng mã**. GitHub không có bản gốc của chúng, và bản "nhái" thì Game9K không được dùng (luật không nhái thương hiệu).
- Trên GitHub, game HTML5 **giấy phép thoáng** (MIT/Apache/BSD) và đạt độ hoàn thiện gần Facebook rất ít. Phần lớn là mã mẫu, bài hướng dẫn hoặc game demo.
- Cách dùng hợp lý: lấy repo làm **nền mã** cho thể loại kho còn thiếu, rồi vẽ lại hình, thêm `g9k.js` và qua đủ 5 cổng của skill `game9k-own-game-quality` (G ≥ 70, không gọi mạng, không quảng cáo). Nguồn game "xịn" chính vẫn là studio nộp qua `/studio/submit` và feed nhà phát hành.

Số sao, giấy phép và ngày cập nhật lấy từ GitHub Search API ngày 21/12/2026. Mới kiểm giấy phép **mã**; giấy phép **hình, âm thanh** trong từng repo phải kiểm riêng trước khi dùng.

## Ứng viên, xếp theo thể loại Facebook

Cột "Kho Game9K" cho biết thể loại đã có game tự làm chưa.

| Thể loại | Repo | Sao | Giấy phép | Kho Game9K | Ghi chú |
| --- | --- | --- | --- | --- | --- |
| Xây dựng, mô phỏng | victorqribeiro/isocity | 3266 | MIT | chưa có | Xây thành phố isometric, chạy thuần trình duyệt. Hợp kệ "Simulation" (22% lượt chơi YouTube Playables) |
| Xây dựng, mô phỏng | boona13/mykonos-island-voxels | 1075 | MIT | chưa có | Đảo voxel 3D, đẹp, hợp phong cách Pocket World |
| Mô phỏng vật lý | MaxBittker/sandspiel | 3248 | MIT | chưa có | Game cát (Rust + WebAssembly). Phải bỏ phần tải/chia sẻ lên máy chủ |
| Engine nhiều game mẫu | KilledByAPixel/LittleJS | 4452 | MIT | – | Engine nhẹ, có sẵn mẫu platformer, breakout, puzzle; cập nhật 18/12/2026 |
| Bộ sưu tập mini game | channingbreeze/games | 2343 | MIT | một phần | Nhiều mini game Phaser; cần lọc từng game, bỏ game nhái |
| Giải đố | sharkdp/cube-composer | 2060 | MIT | chưa có | Giải đố kiểu lập trình hàm, độc đáo |
| Giải đố | gereleth/hexapipes | 221 | MIT | chưa có | Nối ống lục giác, cập nhật 20/12/2026, giao diện sạch |
| Giải đố | mmazzarolo/ordinary-puzzles-app | 524 | MIT | chưa có | Bộ giải đố tối giản, đã phát hành trên app store |
| Giải đố | HandsomeOne/Nonogram | 152 | MIT | chưa có | Tranh đố ô số (nonogram), có bộ giải |
| Giải đố | ganlvtech/phaser-catch-the-cat | 764 | MIT | chưa có | Vây bắt mèo trên lưới lục giác, rất "Facebook casual" |
| Giải đố | Kirilllive/Fifteen_puzzle_maker | 80 | MIT | chưa có | Trượt ô 15, có công cụ tạo màn |
| 3D casual | EvanBacon/pillar-valley | 774 | MIT | chưa có | Nhảy cột 3D (three.js, Expo web), một chạm |
| Đua xe 3D | BKcore/HexGL | 1760 | MIT | có xe ủi tuyết | Đua xe tương lai. **Hình và nhạc có giấy phép riêng**, phải kiểm |
| Ghép 3 | rembound/Match-3-Game-HTML5 | 81 | MIT | chưa có | Mã mẫu, phải làm lại hình hoàn toàn |
| Bắn bóng | rembound/Bubble-Shooter-HTML5 | 57 | MIT | chưa có | Mã mẫu, phải làm lại hình hoàn toàn |
| Chạy vô tận | ourcade/infinite-runner-template-phaser3 | 40 | MIT | chưa có | Khung runner Phaser 3 |
| Bắn súng arcade | jackrugile/radius-raid-js13k | 272 | MIT | chưa có | Game js13k, rất nhẹ |
| Đối kháng 2 người | kenrick95/c4 | 281 | MIT | gần (cờ caro) | Thả 4 quân. Đặt tên riêng, không dùng tên thương hiệu "Connect Four" |
| Trò chơi kể chuyện | inkle/ink | 5165 | MIT | chưa có | Engine truyện tương tác (dùng cho thể loại kiểu Plot Twist, tự viết nội dung) |

### Đã có trong kho Game9K (không cần lấy thêm)

| Repo | Sao | Giấy phép | Game9K đã có |
| --- | --- | --- | --- |
| gabrielecirulli/2048 | 13540 | MIT | 2048 |
| iamkun/tower_game | 1623 | MIT | Xây tháp |
| GoogleChromeLabs/proxx | 1354 | Apache-2.0 | Dò mìn |
| robatron/sudoku.js | 498 | MIT | Sudoku |
| chrisheninger/matchimals.fun | 195 | MIT | Lật thẻ |
| muan/emoji-minesweeper | 906 | MIT | Dò mìn |

## Loại bỏ và lý do

| Lý do | Repo |
| --- | --- |
| Nhái game thương hiệu | mumuy/pacman, các bản Crossy Road, slither.io, Battle City, Flappy Bird (clumsy-bird), ovidiuch/flatris (Tetris), octokatherine/word-master (Wordle), pengfeiw/rubiks-cube (Rubik là nhãn hiệu) |
| Không có file giấy phép | liyupi/daxigua, yulegeyu (game "hợp nhất trái cây") |
| GPL / AGPL / MPL | Hextris, AncientBeast, OpenFront, Kaetram, WebGAL |
| Cờ bạc | casino-server, ratel (bài) |
| Cần chat hoặc máy chủ | scribble-rs/scribble.rs (vẽ đoán chữ, có chat), halftheopposite/TOSIOS và vzhou842/example-.io-game (game .io cần máy chủ; game tự làm không được gọi mạng) |

## Khoảng trống đáng chú ý

**Trò chữ tiếng Việt** (kiểu Word World) là ô trống lớn nhất: Facebook có nhiều game chữ top, còn GitHub gần như không có bản tiếng Việt giấy phép thoáng. Đây là ứng viên game tự làm có điểm G cao, vì kho Game9K và Poki/CrazyGames đều thiếu.

## Đề xuất thứ tự chấm cổng 1 (G ≥ 70)

1. Trò chữ tiếng Việt: tự viết mới, không dùng repo nào.
2. Bắn bóng hoặc ghép 3: thể loại Facebook casual lớn nhất mà kho chưa có. Dùng mã rembound làm nền, vẽ lại hình theo phong cách Chip.
3. isocity hoặc mykonos-island-voxels: lấp kệ Simulation.
4. hexapipes, Nonogram hoặc catch-the-cat: thêm giải đố cho thử thách ngày.

Game nào qua cổng 1 thì mới làm, mỗi đợt một migration `GameCuration` như CLAUDE.md.
