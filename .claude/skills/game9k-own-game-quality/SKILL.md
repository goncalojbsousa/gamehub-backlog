---
name: game9k-own-game-quality
description: Tiêu chuẩn cho mọi game Game9K tự làm hoặc chuyển từ mã nguồn mở - chỉ làm thể loại có số liệu cho thấy người chơi muốn nhất, giao diện phải đẹp ngang hoặc hơn game top cùng thể loại trên Poki/CrazyGames, không làm game rác. Gồm cổng chọn game (đèn xanh), cổng giao diện, cổng kỹ thuật và cách chấm sau khi ra mắt. Use when choosing, building, porting, reviewing or removing a game in public/g/ or src/data/own-games.ts, or when writing a brief for a session that makes games.
---

# Game9K tự làm game: như Netflix, không làm game rác

Chủ dự án (12/2026): "Tiêu chí của các game9k tự làm là phải có **giao diện đẹp nhất** và có **số liệu thống kê game thủ muốn chơi nhất** vì Game9K là Netflix, sẽ không làm game rác."

Tuyên ngôn: "Chung tay chăm sóc thế giới con người được trao tặng, và thương yêu nhau. Chơi để hiểu thế giới, sống để thương nhau. Game9K chỉ đưa ra những gì thật tốt đẹp. Một chạm là chơi." (`docs/north-star-charter.md`).

**Game9K là cổng game, không phải xưởng game.** Việc chính là chọn lọc game thật tốt của studio và cổ vũ game thủ cùng studio. Không chuyên tự làm nhiều game hay làm công cụ tạo game. Game tự làm là ngoại lệ, chỉ khi có lý do rõ: làm mẫu cho studio (ví dụ SDK), lấp một ô kho thiếu mà chưa studio nào làm, hoặc game nổi bật theo mùa. Trước khi đề xuất game tự làm, hãy hỏi: có game studio nào làm được việc này không?

Mỗi game tự làm là một "phim Netflix Original": ít mà chất. Một game chỉ được làm khi qua **cổng 1** (có số liệu người chơi muốn), chỉ được lên kệ khi qua **cổng 2, 3, 4**, và chỉ được ở lại khi qua **cổng 5** (số liệu thật sau ra mắt).

## Cổng 1 - Đèn xanh: người chơi có muốn game này không?

Trước khi viết dòng mã đầu tiên, ghi trong tài liệu nghiệp vụ (`docs/nghiep-vu/`) một đoạn **"Vì sao làm game này"** có số liệu và nguồn. Không có số liệu thì không làm.

Nguồn số liệu, theo thứ tự ưu tiên:

1. **Số liệu của chính Game9K** (đáng tin nhất khi đã có đủ):
   - Thể loại và game có nhiều lượt chơi, thời gian chơi, D1/D7 cao trong kho (trang quản trị, bảng thống kê E5; điểm Q/P trong `GameCuration`, `src/lib/shelves/`).
   - Từ khoá tìm kiếm ở `/search` mà kho trả về ít hoặc không hợp.
   - Game được gợi ý nhiều nhưng chỉ có bản nhà phát hành, không có điểm (cơ hội làm bản có điểm, kỷ lục, Thách bạn).
2. **Số liệu ngành** (đã kiểm nguồn trong `reports/Thị trường và mô hình Game9K.md` và `docs/research/nguoi-choi-2026-12.md`):
   - Thể loại là tiêu chí số 1 khi chọn game mới (49%), kế đến bạn bè/gia đình (40%) ([GamesBeat](https://gamesbeat.com/gamerefinery-facebook-heres-why-gamers-will-pick-up-a-new-game)).
   - Trên YouTube Playables (ước tính bên thứ ba): Brain & Puzzle 23,6% lượt chơi, Simulation 22,3%, Action 17,1%; 57 game chiếm 50% lượt chơi ([Playables Radar](https://playablesradar.com/)). Lượt chơi dồn vào ít hit, nên **ít game mà hay** thắng nhiều game tầm thường.
   - Game bứt phá 2025 của Poki đều đơn giản, hợp điện thoại ([Mobidictum](https://mobidictum.com/pokis-web-gaming-interview-michiel-van-amerongen/)).
   - Việt Nam: phiên chơi mobile trung bình 30,05 phút (2025), casual tăng phiên mạnh nhất (+46%) ([PPC Land, dữ liệu Adjust](https://ppc.land/vietnams-app-market-hits-2-88b-downloads-what-the-data-really-shows/)).
3. **Khoảng trống của kho**: game lấp một ô còn trống (thể loại × độ khó × độ dài phiên), hoặc trò dân gian/quen thuộc với người Việt mà Poki/CrazyGames không có (Ô ăn quan, Cờ caro...).

Điểm đèn xanh (đề xuất, chấm 0-100 từng mục):
`G = 0,40·Nhu cầu (số liệu 1-2) + 0,25·Khoảng trống kho + 0,20·Có điểm/kỷ lục/Thách bạn tự nhiên + 0,15·Làm được đẹp trong một đợt`.
Chỉ làm khi **G ≥ 70**. Ghi điểm và lý do vào tài liệu.

## Cổng 2 - Giao diện đẹp nhất

Thước đo: đặt ảnh chụp game cạnh **game top cùng thể loại trên Poki/CrazyGames**. Không đẹp bằng thì chưa xong.

- **Một phong cách hình ảnh nhất quán**: bảng màu riêng (5-7 màu), bo góc, đổ bóng, font cùng một hệ; không khối vuông xám tạm, không font mặc định của trình duyệt, không ảnh mờ hay vỡ trên màn Retina (vẽ theo `devicePixelRatio`).
- **Có "độ nảy" (juice)**: chuyển động khi chạm, hạt/lấp lánh khi ghi điểm, rung nhẹ khi sai, số điểm bay lên, màn kết thúc có hoạt hình. Âm thanh nhẹ, có nút tắt, nhớ lựa chọn.
- **Phút đầu rõ ràng**: hiểu cách chơi trong 10 giây không cần đọc; hướng dẫn lồng vào lượt đầu, không popup chữ dài. Nếu dưới 50% người chơi qua được phút đầu thì phải sửa ([Poki](https://poki.com/blog/developer-spotlight-blumgi-games-part-1)).
- **Đẹp ở cả hai cỡ**: 390x844 (cầm dọc, chạm) và 1440x900 (chuột/phím); không cuộn ngang, nút chạm ≥ 44px, chữ đọc được ≥ 14px. Theo skill `game9k-mobile-check` và `game9k-screen-space`.
- **Ảnh bìa** trong `public/g/covers/`: rõ chủ đề khi nhỏ cỡ thẻ, có nhân vật hoặc vật thể chính, không chữ nhỏ; ngang hàng bìa trên Poki.
- **Tiếng Việt chuẩn, có dấu, ngắn**; tên game dễ nhớ, không trùng tên thương hiệu.
- Chụp ảnh hai cỡ (skill `game9k-screen-check`), tự so với game top cùng thể loại và ghi nhận xét vào báo cáo.

## Cổng 3 - Luật cứng

- **Không game bài, cờ bạc, đỏ đen**, quay thưởng, hộp quà ngẫu nhiên; không NFT/crypto; không máu me (skill `game9k-player-delight`).
- **Không nhái**: không dùng tên, nhân vật, hình, nhạc, màn chơi hay "look" của game thương hiệu (Tetris, Flappy Bird, Pac-Man, Lines 98, Minesweeper của Microsoft...). Làm theo **thể loại**, tự thiết kế hình.
- **Giấy phép**: chỉ chuyển mã MIT/Apache/BSD/zlib/ISC/CC0 (dữ liệu như bản đồ được dùng thêm loại phạm vi công cộng có nguồn rõ ràng); giữ dòng bản quyền ở đầu file và ghi nguồn trong tài liệu. Không GPL/AGPL, không "chỉ phi thương mại", không repo thiếu file giấy phép.
- **Không quảng cáo, không gọi mạng ra ngoài** (không CDN, fetch, WebSocket tới máy lạ); mọi tài nguyên nằm trong `public/g/`.

## Cổng 4 - Kỹ thuật

- Báo lượt chơi qua `public/g/g9k.js`: `round_start` khi bắt đầu, `round_end` với **điểm là số** khi hết lượt, đúng một lần mỗi lượt; khai đúng chiều điểm (cao hơn tốt hơn, hay ít thời gian hơn tốt hơn) để kỷ lục và Thách bạn đúng.
- 60 khung hình/giây trên điện thoại tầm trung; tải đầu nhỏ (mục tiêu < 1 MB cho game 2D, theo skill `game9k-fast-load`); tạm dừng khi chuyển tab.
- **Quay lại đúng màn** (chủ dự án 23/12/2026, `docs/nghiep-vu/100-ban-luu-toan-cuc.md`): game có màn, level hay điểm cộng dồn thì mở bằng `G9K.load()` và lưu bằng `G9K.save()`, không tự ghi localStorage hay cookie cho tiến trình. Có nút "Chơi lại từ đầu" kèm hộp xác nhận, giữ kỷ lục. Ván đơn thì không cần.
- **Chip gợi ý khi kẹt và sổ học tập** (chủ dự án 23/12/2026, `docs/nghiep-vu/101-chip-goi-y-va-so-tay-hoc-tap.md`): sai lặp lại thì Chip gợi mở một câu qua `public/g/chip-coach.js`; mục kiến thức gửi bằng `G9K.learn(id)`, chữ theo chuẩn `g9k-notes.json`.
- Có test trong `tests/player/` (gọi SDK, không mạng ngoài, có giấy phép) và chơi thử bằng Playwright ở hai cỡ màn hình.
- **Chữ của game, mỗi ngôn ngữ một chỗ** (chủ dự án 23/12/2026: "Sao vẫn còn tiếng Anh ở trong tiếng Việt?"). `tests/player/own-games.test.ts` chặn khi thiếu hoặc lẫn:
  - `description` trong `src/data/own-games.ts`: **chỉ tiếng Việt**, 40–300 ký tự, không thêm câu tiếng Anh ở cuối;
  - `searchEn` trong cùng mục: vài từ tiếng Anh chỉ thể loại ("Memory matching game."), chỉ dùng để tìm kiếm và gợi ý game giống, không hiện ra trang;
  - `src/data/own-games-en.ts`: mô tả tiếng Anh đầy đủ, hiện ở `/en/play/…`;
  - tên game đủ 12 ngôn ngữ: khoá `owngame.<id>.title`.
- Dòng `GameCuration` (skills, `hasResultSdk`, kệ) đi trong **một migration cho cả đợt game** (CLAUDE.md).

## Cổng 5 - Sau khi ra mắt: giữ hay gỡ

Thả game 7-21 ngày (kiểu CrazyGames), rồi chấm theo **phân vị trong chính kho Game9K**, không dùng ngưỡng app mobile:

`E = 0,25·pct(tỉ lệ bấm vào chơi) + 0,25·pct(thời gian chơi TB/người) + 0,20·pct(D1) + 0,15·pct(D7) + 0,15·pct(CTR ảnh bìa)`

- E ≥ phân vị 70: lên hàng nổi bật, cân nhắc làm thêm màn/chế độ.
- Phân vị 40-69: giữ, sửa điểm yếu nhất (thường là phút đầu, ảnh bìa hoặc tốc độ tải).
- **< phân vị 40 sau 21 ngày và một lần sửa: gỡ khỏi kệ.** Game9K không giữ game rác.

Các ngưỡng là đề xuất; sau 3 tháng có dữ liệu thì hiệu chỉnh lại và cập nhật skill này.

## Khi giao việc làm game cho một phiên khác

Brief phải có: danh sách game kèm đoạn "Vì sao làm" và điểm G, link skill này, yêu cầu ảnh chụp hai cỡ màn hình và tự so với game top cùng thể loại, và yêu cầu báo lại game nào chưa đạt cổng 2 để làm lại thay vì đưa lên kệ.
