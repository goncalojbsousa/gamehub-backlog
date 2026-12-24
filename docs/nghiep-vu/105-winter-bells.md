# 105 · Chip Rung Chuông Đêm Đông (`g9k-winter-bells`)

Lập ngày 23/12/2026. **Chủ dự án duyệt làm ngày 23/12/2026** ("ok làm"), theo đề xuất trong [nghiên cứu game mùa lễ](../research/game-mua-le-kito-giao-2026-12.md) (PR #363). Trạng thái: đã làm xong bản đầu, chờ chủ dự án duyệt gộp và áp migration.

Nguồn nhạc và kiến thức: [105b](105b-winter-bells-sources.md).

## 1. Cổng 1: vì sao làm

| Bằng chứng (đọc 23/12/2026) | Số | Nguồn |
| --- | --- | --- |
| Catch Tiles Piano Game, CrazyGames | 8,0/10 từ 189.052 lượt chấm | [CrazyGames](https://www.crazygames.com/game/catch-tiles-piano-game) |
| Virtual Piano, CrazyGames | 8,4/10 từ 74.528 | [CrazyGames](https://www.crazygames.com/game/virtual-piano) |
| Blob Opera, nằm ở trang Giáng Sinh của CrazyGames | 9,2/10 từ 72.931 | [CrazyGames](https://www.crazygames.com/game/blob-opera) |
| Magic Tiles 3, Google Play | 500 triệu+ lượt tải | [Google Play](https://play.google.com/store/apps/details?id=com.youmusic.magictiles) |
| Kho Game9K | Chưa có game nhịp điệu tự làm; lọc theo tên và mô tả, một game đã chọn rõ là game nhịp | `src/data/selection.json` |

**Cập nhật cùng ngày:** một phiên khác vừa đưa lên `main` game nhịp điệu thứ hai, [Chip Hoà Nhạc](107-chip-hoa-nhac.md) (dân ca, nhạc cụ Việt). Điểm "khoảng trống" ở trên chấm trước khi có game đó, nên G hiện nay thấp hơn. Khác nhau: game này là chuông mùa đông, hai người bắt buộc phối hợp. Sau 21 ngày nên so số liệu hai game (cổng 5) và giữ bản tốt hơn nếu người chơi chỉ chọn một.


G = 0,40·82 + 0,25·85 + 0,20·85 + 0,15·75 = **82,3**. Điểm từng mục là đánh giá, không phải số đo. Chưa có số liệu của chính Game9K.

**Vì sao tự làm:** game nổi bật theo mùa, có điểm và hai người một máy. Đây là ngoại lệ được skill `game9k-own-game-quality` cho phép.

## 2. Cách chơi

Dàn chuông tay treo trước phố tuyết. Đốm sáng bay từ ngôi sao trên cây thông xuống quả chuông, vòng sáng khép dần. Vòng khép vừa quả chuông thì chạm. Mỗi tiếng chuông thắp thêm ô cửa trong phố, và người trong Họ nhà Cún lần lượt ra nghe. Hụt nốt thì bài vẫn chạy tiếp.

| Mức | Khoảng đúng nhịp / gần đúng | Tốc độ | Khác |
| --- | --- | --- | --- |
| Dễ | ±110 / ±230 ms | 0,92 | Chỉ nốt rơi vào phách; nốt nhanh do cả nhà đánh hộ. Chạm lạc không mất chuỗi |
| Vừa | ±85 / ±180 ms | 1 | Gần như trọn giai điệu |
| Khó | ±65 / ±140 ms | 1,2 | Nốt dài phải rung hai chuông một lúc |

Sáu bài, 5–8 quả chuông, mỗi lượt khoảng 35–80 giây. Cả sáu bài mở sẵn.

**Hai người một máy:** Chip giữ nửa trái, Em Đậu giữ nửa phải.
- Chuông được chia để mỗi người rung 40–60% số nốt. Test kiểm mọi bài, mọi mức.
- Nốt dài có dải sáng nối hai chuông ở hai nửa: phải có cả hai tiếng mới được "Cùng nhau!".
- Một người chơi thay cả hai thì không quá 1 sao nếu chỉ rung nửa của mình. Test kiểm điều này.

Trên máy tính dùng phím A S D F và J K L ;, phím ghi ngay dưới chuông.

## 3. Lượt chơi và điểm

- Bấm Chơi là `round_start`. Hết bài, hoặc kết thúc sớm, là `round_end` đúng một lần.
- Điểm một nốt: 100 (đúng nhịp) hoặc 60 (gần đúng) × chuỗi (1 đến 4) × mức (1; 1,5; 2). Rung đôi cộng thêm 100 × mức. Cao hơn là tốt hơn (`DESC`).
- **Hai người thì không gửi điểm**, giống các game hai người khác, vì kỷ lục thuộc một tài khoản.
- Sao: 1 từ 40% số nốt, 2 từ 75%, 3 từ 92%. Lưu trên máy ở khoá `g9k_winter_bells_v1`.
- Mặt trái: điểm phụ thuộc bài. Bài nhiều nốt ở mức Khó cho kỷ lục cao hơn.

## 4. Luật nội dung

- **A6 và file 01:** không nhân vật, chữ hay biểu tượng tôn giáo. Phố không có nhà thờ; chuông là nhạc cụ. Test quét mọi file của game để chặn các chữ này ở tiếng Việt và tiếng Anh.
- Tên bài viết trung tính. Bản tiếng Anh dùng tên gốc của giai điệu ("Deck the Halls", "O Tannenbaum").
- Không cờ bạc, không ngẫu nhiên, không mua bán, không gọi mạng ngoài. Tuổi ALL.
- Kiến thức chỉ ở Sổ chuông và màn kết quả, không chen lúc chơi (P7, P8).

## 5. Cổng 2: giao diện

Ảnh ở `docs/nghiep-vu/anh/winter-bells/`, chụp lại bằng `node tools/games/winter-bells-shots.mjs`.

**So với game cùng loại:** mới so **ảnh bìa** với Blob Opera và Catch Tiles Piano Game; chưa chơi thử hai game đó. Ảnh của họ không đưa vào repo.
- **Mình ngang hoặc hơn:** bìa rõ nhân vật và rõ là game chuông; cả phố sáng dần theo tay người chơi; chơi được cả dọc lẫn ngang.
- **Họ hơn:** Blob Opera có nhân vật 3D và giọng hát rất lạ tai; các game phím đàn có hàng trăm bài.

**Còn yếu:**
1. **Chưa có người thật chơi hay nghe thử.** Độ khó, cảm giác nhịp và tiếng chuông mới được kiểm bằng máy.
2. Chưa thử trên điện thoại thật và tai nghe không dây. Game bù độ trễ khi trình duyệt báo; Safari có thể không báo.
3. Hai người trên điện thoại cầm dọc thì tay sát nhau; máy tính bảng hợp hơn.

## 6. Kỹ thuật

- `core.js`: bài nhạc, chia chuông, chấm nhịp; chạy được trong Node. `art.js`: hình. `sound.js`: tiếng. `text.js`: chữ. `game.js`: màn hình và tay chạm.
- Viết mới hoàn toàn, không dùng mã nguồn mở.
- Tự dừng khi chuyển tab. Tôn trọng chế độ giảm chuyển động.
- Độ nặng đo bằng `tools/perf/own-game-weight.mjs`: tải 114 kB, 33 khung hình mỗi giây khi máy bị làm chậm 6 lần và không có GPU, 7% khung chậm hơn 50 ms (Khám Phá Cơ Thể: 38). Máy chậm thì tự giảm độ nét. **Chưa đo trên điện thoại thật.**
- Chữ trong game có tiếng Việt và tiếng Anh. Tên có 12 ngôn ngữ; mười bản còn lại chưa có người bản ngữ đọc lại.
- Test: `tests/player/winter-bells.test.ts`, `tests/mobile/winter-bells.test.mjs`, `tools/db-test/own_game_winter_bells.test.sql`.
- Migration `20261223150000_own_game_winter_bells`: một dòng `GameCuration`. **Chưa áp lên Supabase.**

## 7. Việc còn lại

1. Chủ dự án và vài gia đình chơi thử, nhất là chế độ hai người.
2. Duyệt gộp, rồi áp migration một lần.
3. Đã đưa vào kệ Mùa Giáng Sinh 2026 (`CHRISTMAS_2026.picks`, vị trí thứ ba, sau Đấu pháo tuyết) theo yêu cầu của chủ dự án ngày 24/12/2026. Kệ hiện tới hết 31/12/2026.
4. Bài hướng dẫn ở trang tin của Chip.
5. Nếu số liệu tốt: thêm bài Tết và Trung Thu; chơi hai máy trong phòng gia đình hoặc nhóm bạn.
