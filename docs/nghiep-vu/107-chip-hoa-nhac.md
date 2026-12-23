# 107 · Chip Hoà Nhạc

Ngày 23/12/2026. Game số 3 trong mười game giáo dục chủ dự án đã duyệt, theo [nghiên cứu game giáo dục](../research/game-giao-duc-the-gioi-2026-12.md). **Trạng thái: đã vào main ở PR #377; nối Chip gợi ý, sổ học tập và bản lưu ở PR sau đó.**

| | |
| --- | --- |
| Mã game | `g9k-music-hall`, ở `public/g/music-hall/` |
| Môn | Âm nhạc: nhịp, cao độ, trường độ, nhạc cụ Việt Nam |
| Kỹ năng | REFLEX, phụ MEMORY |
| Tuổi hợp nhất | 6+ |
| Một lượt | Một bài, khoảng 40–80 giây |
| Mã, hình, tiếng | Viết mới, không thư viện, không bản thu. Font SIL OFL 1.1 |

## 1. Vì sao làm game này

| Nhu cầu (0,40) | Trống (0,25) | Điểm số (0,20) | Làm đẹp (0,15) | **G** |
| --- | --- | --- | --- | --- |
| 85 | 82 | 85 | 72 | **82,3** |

Điểm từng mục là đánh giá, không phải số đo.

- Magic Tiles 3 có hơn 500 triệu lượt tải trên [Google Play](https://play.google.com/store/apps/details?id=com.youmusic.magictiles). Trên [CrazyGames](https://www.crazygames.com/t/music), Catch Tiles có 14,7 triệu và Perfect Piano có 6,3 triệu lượt chơi.
- Kho Game9K chưa có game nhạc tự làm, và không game nào có nhạc cụ Việt Nam.

## 2. Cách chơi

Nốt nhạc trôi theo dây đàn về phía người chơi. Chạm khi nốt vào vòng sáng thì chính nhạc cụ đó kêu lên nốt ấy. Cả nhà Chip đệm theo.

| Chặng | Nhạc cụ | Bài | Số dây | Điều mới |
| --- | --- | --- | --- | --- |
| 1 | Trống cơm | Trống cơm | 2 | Hai mặt trống, trầm và cao |
| 2 | Đàn T'rưng | Bạn ơi lắng nghe | 3 | Cao độ: trái trầm, phải cao |
| 3 | Sáo trúc | Lý cây đa | 3 | Nốt dài, giữ tay |
| 4 | Đàn tranh | Bắc kim thang | 4 | Bốn dây |
| 5 | Đàn nguyệt | Lý ngựa ô | 4 | Đảo phách |
| 6 | Đàn bầu | Cò lả | 4 | Nốt dài, tiếng lượn |
| 7 | Cả ban nhạc | Inh lả ơi | 4 | Mỗi câu một nhạc cụ |

- **Mở hết từ đầu.** Nút lớn gợi ý bài tiếp theo, không khoá bài nào. Bài nào cũng chơi được tới hết, không bị dừng giữa chừng vì sai.
- **Ba mức.** Dễ: chạm chỗ nào cũng được, chỉ cần đúng nhịp. Vừa: đúng dây. Khó: đủ mọi nốt, nhanh hơn, đòi đúng nhịp hơn; đàn T'rưng có chỗ gõ hai dùi.
- **Điểm** cao hơn là tốt hơn, nhiều nhất 600, 800 và 1.000 theo mức. 88% từ độ chính xác, 12% từ chuỗi nốt dài nhất. Chạm bừa bị trừ, nên gõ loạn cả bốn dây không được quá một sao.
- **Nghe mẫu:** ban nhạc tự chơi, không tính là một lượt.
- **Hai bạn:** hai người giữ hai nửa của cùng một bài, không gửi điểm.

## 3. Âm thanh

- Mọi tiếng tính bằng mã trong `synth.js`: dây gảy theo mô hình Karplus–Strong, tre, trống, sáo và đàn bầu bằng tổng các sóng sin. Test đo cao độ, sai không quá 8 cent.
- Dân ca thuộc phạm vi công cộng. Nguồn từng bài và chỗ chưa chắc ở [107b](107b-nguon-chip-hoa-nhac.md). Phần đệm do game tự chọn hợp âm theo giai điệu.
- **Độ trễ:** game tự lấy số trình duyệt báo. Người đeo tai nghe không dây đo một lần ở mục Âm thanh: nghe tiếng gõ và chạm mười lần. Hình và cách chấm cùng dời theo số đo. Trễ trên 120 ms thì ban nhạc chơi giai điệu đúng giờ và cú chạm không tự phát tiếng, vì tiếng đó sẽ tới quá muộn.
- **Không cần âm thanh:** tắt tiếng vẫn được đủ điểm. Vòng sáng thu nhỏ dần vào chỗ chạm, đèn sân khấu đập theo nhịp, máy rung nhẹ nếu trình duyệt cho phép.

## 4. Sổ nhạc cụ và Chip mách

- Chơi hết một bài thì mở hai trang: nhạc cụ và bài hát. Có 14 trang và 5 mẹo, có nút nghe tiếng.
- Đây là game theo nhịp nên Chip không nói lúc đang chơi. Sau bài, nếu một kiểu trượt lặp lại nhiều (sai dây, buông sớm, nhanh, chậm, bỏ lỡ) thì Chip gợi một câu và ghi mẹo vào sổ.
- Chip nói qua `chip-coach.js`, có nút tắt ở màn tạm dừng (tài liệu 101). Mỗi trang mở ra cũng vào Sổ tay học tập chung bằng `G9K.learn`.

## 5. Lượt chơi và bản lưu

- Mỗi lượt một `round_start`. Hết bài thì `round_end` kèm điểm. Bỏ giữa chừng thì `round_end` không điểm. Chơi hai bạn thì không gửi `round_end` (`G9K.together(true)`, PR #388), nên không có XP.
- Điểm, sao, mức và các trang đã mở nằm trong một đối tượng dưới 2 kB, lưu bằng `G9K.save` (tài liệu 100). Mở lại là gợi ý đúng bài tiếp theo, đổi máy vẫn còn. `progress` là tổng điểm cao nhất cộng số trang sổ. Bản cũ ở `g9k_music_hall_v1` được đưa lên một lần.
- Độ trễ âm thanh là của từng máy, nằm riêng ở `g9k_music_hall_lag`, không theo tài khoản.
- Không có "chơi lại từ đầu": game chỉ giữ kỷ lục và sổ, không có lần chơi dở để xoá.
- Chuyển tab thì bài tự dừng. Chơi tiếp thì lùi lại hơn một giây.

## 6. Cổng 2: giao diện

Ảnh ở `docs/nghiep-vu/anh/music-hall/`, chụp lại bằng `node tools/games/music-hall-shots.mjs`.

**So với Catch Tiles và Perfect Piano trên CrazyGames.** Hai game đó dùng ô chữ nhật trên nền hồng, tím; game này không có ô đen trắng.

- **Hơn:** mỗi bài một cảnh và một nhạc cụ vẽ riêng theo lối sơn mài; nhân vật chơi đàn theo tay người chơi; nốt có tên Đô Rê Mi; đèn lồng sáng dần theo bài.
- **Kém:** kho bài ít hơn nhiều; tiếng là tổng hợp, chưa bằng bản thu nhạc cụ thật.
- **Giới hạn của phép so:** chỉ xem được ảnh giới thiệu, chưa chơi được hai game đó vì mạng của phiên làm việc chặn máy chủ game.

## 7. Kỹ thuật

- `songs.js` bài hát, `core.js` luật và chấm điểm, `synth.js` tiếng, `art.js` hình, `text.js` chữ, `notes.js` sổ, `game.js` màn chơi.
- **Tải:** khoảng 140 kB. Tiếng tính ở luồng phụ (`synth.js` chạy như một Worker), hình vẽ sẵn một lần rồi sao chép.
- **Tốc độ:** máy tính thử đạt 60 khung hình/giây. Khi giả lập CPU chậm 6 lần và không có GPU: khoảng 45 khung hình/giây ở bài trống cơm, 25 theo `own-game-weight.mjs` vì phép đo tính cả lúc lên dây. Máy không theo kịp thì game tự giảm độ nét của lớp chuyển động, phông nền giữ nguyên. Chưa đo trên điện thoại thật.
- Thêm môn **Âm nhạc** vào `src/data/education.ts`, cùng hai game có sẵn trong kho.
- Chữ trong game có tiếng Việt và tiếng Anh. Tên có 12 ngôn ngữ; mười bản ngoài Việt và Anh chưa có người bản ngữ đọc lại.
- Test: `tests/player/music-hall.test.ts`, `tests/mobile/music-hall.test.mjs`, `tools/db-test/own_game_music_hall.test.sql`.
- Migration `20261223183000_own_game_music_hall`: một dòng `GameCuration`.

## 8. Việc còn lại

1. Chủ dự án duyệt ảnh và đồng ý gộp, rồi áp migration một lần.
2. **Một người nghe thử bằng tai.** Phiên làm game chỉ đo được âm thanh, không nghe được.
3. Nhạc sĩ xem mục 3 của 107b.
4. Thử trên điện thoại thật, nhất là độ trễ với tai nghe không dây và chạm hai tay.
5. Vài trẻ 6–8 tuổi chơi thử mức Dễ.
6. Chấm theo cổng 5 sau 21 ngày.
