# 36. Mê cung Giáng Sinh: đi đúng đường, nhặt chữ thành từ

Lập ngày 19/12/2026. Nhánh `claude/me-cung-giang-sinh`. Chủ dự án gửi ảnh một bài Facebook "mini event Giáng Sinh" của một game khác (tranh mê cung, đi đúng đường thì ghép các ký tự dọc đường thành mã quà) và hỏi: "Game này có dễ làm? Và có nhiều người chơi thì hãy làm cho Game9K."

- id `g9k-me-cung-giang-sinh`, tên **Mê cung Giáng Sinh**, tệp `public/g/snow-maze.html` + `snow-maze-core.js` (sinh mê cung, đặt chữ, tính điểm; chạy được trong Node để test) + `snow-maze.js` (vẽ, điều khiển), ảnh bìa `public/g/covers/snow-maze.png`.
- Migration `prisma/migrations/20270116090000_own_game_me_cung_giang_sinh/` (dòng `GameCuration`, kỹ năng LOGIC). Test: `tests/player/me-cung-giang-sinh.test.ts`, `tools/db-test/own_game_me_cung_giang_sinh.test.sql`.

## 0. Không chép bài gốc

Chỉ lấy **cơ chế chung** của thể loại: mê cung có chữ dọc đường, đi đúng đường thì chữ ghép thành một từ. Mê cung là thể loại có từ rất lâu, không thuộc riêng ai.

Không dùng gì của bài gốc: không tên, không chú cún, không làng quê, không hộp quà có chữ, không bố cục "Bắt đầu / Về nhà", không bảng màu tím xanh lá ban đêm. Game9K tự thiết kế: cánh đồng tuyết ban ngày, tường băng xanh nhạt, nhân vật là một chú chim cánh cụt quàng khăn đỏ, chữ nằm trên quả châu trang trí, đích là cây thông sáng sao khi đủ chữ. Mê cung sinh ngẫu nhiên mỗi lượt nên không có màn nào giống tranh nào.

**Không có giftcode, không quà thật, không gì ngẫu nhiên đổi được.** Từ ghép được chỉ để qua màn. Phần thưởng là điểm, kỷ lục, Thách bạn và XP của Game9K như mọi game tự làm khác (luật ở `docs/quy-tac/` và skill `game9k-player-delight`).

## 1. Vì sao làm game này (cổng 1: đèn xanh)

Bài Facebook gốc chỉ có khoảng 23 lượt thích, 6 bình luận: **không phải bằng chứng** có nhiều người chơi. Số liệu tìm được:

- **[P]** Poki có hẳn một danh mục **Maze Games** ([poki.com/en/g/maze](https://poki.com/en/g/maze)); đứng đầu danh mục ở nhiều ngôn ngữ là *Maze: Path of Light*, kế đến *Neon Car Maze*, *Scary Maze*, *Maze Speedrun*. Poki không công bố số lượt chơi theo danh mục, nên đây chỉ cho thấy thể loại có chỗ đứng riêng.
- **[C]** CrazyGames vẫn ra game mê cung mới năm 2026 và được chấm cao: *Labyrinth Puzzles* (08/2026) 8,8 điểm, *Strange Mazes* (07/2026) 8,8 điểm ([Labyrinth Puzzles](https://www.crazygames.com/game/labyrinth-puzzles), [Strange Mazes](https://www.crazygames.com/game/strange-mazes)).
- **[A]** Trên Google Play, *Maze: Puzzle and Relaxing Game* (Infinity Games) có **hơn 10 triệu lượt tải**, khoảng 145 nghìn đánh giá (số tải theo dải của Google Play, không có ngày).
- **[S]** Từ khoá "maze games" khoảng **33–40 nghìn lượt tìm mỗi tháng** trên toàn cầu (một công cụ bên thứ ba, [RankHero](https://www.rankhero.com/keywords/maze-games); trang tự mâu thuẫn, chỉ coi là ước lượng thô).
- **[N2]** Nhóm **Brain & Puzzle chiếm 23,6% lượt chơi** trên YouTube Playables, lớn nhất (ước tính bên thứ ba, [Playables Radar](https://playablesradar.com/); đã ghi trong `reports/Thị trường và mô hình Game9K.md`). Mê cung là một nhánh nhỏ trong nhóm này.
- **[K]** Số liệu của chính Game9K (bảng `PlayEvent`, 19/12/2026): **14 game mê cung của nhà phát hành trong kho chưa có lượt chơi nào**, và chưa có lượt tìm "maze"/"mê cung" nào trong `TrackEvent`. Toàn kho mới có khoảng 43 lượt chơi, 183 người, nên **chưa đủ mẫu** để nói gì, kể cả điều ngược lại.
- **[G]** Kho có 14 game mê cung của nhà phát hành (Hard Maze, Daily Maze, Maze Roll, Treasure Maze...), đều **tiếng Anh, không báo điểm** qua SDK Game9K (không kỷ lục, không Thách bạn), không có game nào theo mùa Giáng Sinh. Game Giáng Sinh tự làm hiện có (Xe ủi tuyết, Đấu pháo tuyết) đều là game hành động; **chưa có game Giáng Sinh nhẹ nhàng, dùng đầu óc, hợp trẻ nhỏ và bố mẹ chơi cùng**.

Điểm (mỗi mục 0–100), `G = 0,40·Nhu cầu + 0,25·Khoảng trống kho + 0,20·Có điểm/kỷ lục/Thách bạn tự nhiên + 0,15·Làm đẹp được trong một đợt`:

| Mục | Điểm | Lý do |
|---|---|---|
| Nhu cầu | 60 | Thể loại có danh mục riêng trên Poki [P], vẫn được làm mới và chấm cao trên CrazyGames [C], app top hơn 10 triệu lượt tải [A]. Nhưng là nhánh nhỏ của nhóm giải đố [N2], lượt tìm không lớn [S], và kho Game9K chưa có tín hiệu [K]. Thấp hơn hẳn cờ vua (90). |
| Khoảng trống kho | 70 | Đã có 14 game mê cung, nhưng chưa có bản tiếng Việt có điểm, chưa có bản Giáng Sinh, và sự kiện Giáng Sinh thiếu một game nhẹ nhàng cho trẻ nhỏ [G]. |
| Điểm tự nhiên | 85 | Thời gian, số bông tuyết, số lần nhặt nhầm và gợi ý cho ra điểm rõ ràng; chơi lại liền được vì mê cung mới mỗi lượt. |
| Làm đẹp được | 85 | 2D canvas, không cần tải hình; một đợt làm xong. |
| **G** | **71** | **Đạt sát nút (≥ 70).** 0,40·60 + 0,25·70 + 0,20·85 + 0,15·85 = 24 + 17,5 + 17 + 12,75 = 71,25. Không phải hit chắc chắn: cổng 5 (số liệu thật sau 7–21 ngày) sẽ quyết giữ hay gỡ. |

Lý do làm ngay: sự kiện Đêm Giáng Sinh bắt đầu 23/12 (tài liệu 28) và skill chất lượng cho phép game tự làm "nổi bật theo mùa". Ghép chữ dọc đường thêm phần đọc và đánh vần, hợp nhóm trẻ nhỏ chơi cùng bố mẹ (luật gia đình ở `docs/quy-tac/`).

## 2. Luật và cách chơi

- Một lượt có **6 màn**, mê cung lớn dần (cạnh ngắn 6 → 11 ô, cạnh dài theo tỉ lệ màn hình: điện thoại dọc nhiều hàng, máy tính ngang nhiều cột).
- Mỗi màn có **một từ Giáng Sinh** hiện sẵn ở trên dưới dạng ô trống, dài dần từ 3 tới 9–11 chữ (khoảng trắng không tính). Tiếng Việt: SAO, NẾN, QUÀ, ĐÈN, KẸO → NOEL, BÁNH, BĂNG, TẤT ĐỎ → TUYẾT, THÔNG, LỬA ẤM → CHUÔNG, TUẦN LỘC, XE TRƯỢT → CÂY THÔNG, BÔNG TUYẾT, QUÀ TẶNG → GIÁNG SINH, NGƯỜI TUYẾT, ĐÊM ẤM ÁP. Tiếng Anh: STAR, GIFT, BELL, SNOW → CANDLE, SLEIGH, COOKIE → MITTENS, SNOWMAN, LANTERN → REINDEER, SNOWBALL, FIREPLACE → GINGERBREAD, SNOWFLAKE, CHRISTMAS → CANDY CANE, WINTER NIGHT, HOT COCOA. Không dùng tên lễ hay từ tôn giáo (luật A6, tài liệu 28 mục 2). Game theo `shell.js`: tiếng Việt khi trang Game9K đang ở tiếng Việt, còn lại tiếng Anh, như các game tự làm khác.
- **Các chữ của từ nằm đúng thứ tự trên con đường duy nhất từ chỗ xuất phát tới cây thông.** Mê cung là mê cung "hoàn hảo" (một cây khung), nên đi đúng đường thì chắc chắn nhặt chữ theo đúng thứ tự.
- Ở một số ngõ cụt có **chữ không thuộc từ** (quả châu xám bạc): nhặt nhầm thì rung, mất 40 điểm, quả châu biến mất. Chữ lạ cũng là dấu hiệu "đang đi nhầm ngõ".
- Một số ngõ cụt khác có **bông tuyết** (+25 điểm): đi lạc một chút có thể đáng.
- **Cây thông** ở đích chỉ sáng sao khi đủ chữ. Chạm cây thông khi đã sáng là qua màn.
- **Điều khiển:** vuốt (điện thoại) hoặc phím mũi tên / WASD (máy tính). Chim cánh cụt **trượt thẳng tới ngã rẽ hoặc vật gần nhất**, nên một lần vuốt đi được cả hành lang. Vuốt sẵn trong lúc đang trượt thì rẽ ở ngã rẽ kế tiếp. Chạm một ô bất kỳ cũng được: chim đi theo hướng chính về phía ô đó.
- Vết chân trên tuyết hiện đường đã đi.
- Nút **💡 Gợi ý** vẽ đường tới chữ tiếp theo (hoặc tới cây thông) trong 2,5 giây, trừ 100 điểm, tối đa 3 lần mỗi màn. Không có màn nào kẹt mãi (skill `game9k-player-delight`: không ngõ cụt).
- Không có thua. Không giới hạn thời gian. Rời tab thì đồng hồ dừng.

### Điểm (cao hơn là tốt hơn, `DESC`)

Mỗi màn: `max(50, 400 + 5·max(0, chuẩn − giây) + 25·bông tuyết − 40·nhặt nhầm − 100·gợi ý)`, với `chuẩn = 5 + 0,6 × số ô trên đường đúng` (giây). Điểm lượt là tổng 6 màn, báo qua `G9K.roundEnd(điểm)` đúng một lần khi xong màn 6. Chơi nhanh và gọn được khoảng 3.000–4.500 điểm.

## 3. Giao diện (cổng 2)

- Bảng màu riêng: nền tuyết `#eef5fb`, tường băng `#8fd0ec → #4d9fca` có mép trắng, chữ đậm xanh đêm `#173a5e`, đỏ khăn `#e5484d`, vàng sao `#f6b93b`, xanh thông `#2e8b6e`.
- Vẽ theo `devicePixelRatio` (tối đa 2). Không tải hình hay font ngoài.
- Độ nảy: quả châu nảy khi nhặt, chữ bay lên ô của nó, hạt bung, rung khi nhặt nhầm, cây thông bật sáng khi đủ chữ, pháo giấy khi xong màn và xong lượt; tiếng WebAudio qua `fx.js` có nút tắt và nhớ lựa chọn.
- Phút đầu: màn 1 có mũi tên nhấp nháy chỉ hướng vuốt đầu tiên và dòng "Vuốt để đi, nhặt chữ thành từ".

## 4. Kỹ thuật (cổng 3, 4)

- Không gọi mạng ngoài, không quảng cáo; chỉ dùng `g9k.js`, `shell.js`, `shell.css`, `fx.js` có sẵn.
- `round_start` khi bấm Bắt đầu, `round_end` với điểm khi xong màn 6. Chiều điểm DESC.
- Tải đầu khoảng 60 kB (HTML + JS + CSS dùng chung), dưới xa mục tiêu 1 MB.
- `requestAnimationFrame` chỉ chạy khi có chuyển động; đồng hồ dừng khi ẩn tab (`Clock` của `shell.js`).

## 5. Sau khi ra mắt (cổng 5)

Thả 7–21 ngày rồi chấm `E` theo phân vị trong kho. Vì nhu cầu chỉ ở mức 60, nếu dưới phân vị 40 sau 21 ngày và một lần sửa thì gỡ khỏi kệ (thêm vào `RETIRED_OWN_GAMES`).

## 6. Cần chủ dự án quyết

- **Áp migration lên Supabase** (một dòng `GameCuration`). Chưa áp thì game vẫn mở được ở `/play/g9k-me-cung-giang-sinh` và vẫn có trong kho tĩnh, nhưng chưa có dòng tuyển chọn (kệ, `hasResultSdk`).
- **Có thêm game vào danh sách game mỗi ngày của sự kiện "Giáng Sinh 2026"** (`src/lib/events/seasonal.ts`) không. Chưa thêm, vì đổi danh sách giữa sự kiện sẽ làm lệch lịch game mỗi ngày đã chạy từ 18/12.
