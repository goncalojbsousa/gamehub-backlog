# 78 · Thẻ game: tên studio, ảnh bìa lỗi; ghim sự kiện trong menu

Chủ dự án duyệt 22/12/2026, sau khi xem trang catalog của RUN.world. Chỉ lấy ý tưởng, không chép giao diện. Không có thay đổi database.

## 1. Tên studio dưới tên game

Một dòng nhỏ, luôn đúng một dòng (dài thì cắt), nằm dưới tên game trên thẻ ở mọi kệ.

| Game | Dòng hiện ra | Lấy từ đâu |
| --- | --- | --- |
| Studio nộp qua Game9K | "Studio Mầm Xanh". Tên đã có chữ "Studio" thì giữ nguyên | `Studio.name` trong database, đi kèm thẻ ở trường `studio` |
| Game9K tự làm | "Game9K" | Địa chỉ game nằm trên trang mình (`/g/…`) |
| Nhập từ nhà phát hành | "GamePix", "GameMonetize", "HTMLGames" | Tên miền của địa chỉ game |
| Không rõ | Không có dòng nào | Hiện chỉ có "campus 3D 4.0.0" |

- Kho game nhập về không ghi tên người làm từng game, chỉ biết nhà phát hành chạy game đó. Vì vậy không ghi "Studio GamePix".
- Studio **chưa có trang công khai** nên dòng này chỉ là chữ. Khi có trang, thêm link trong `src/components/play/credit-line.tsx`.
- Thẻ cao thêm khoảng 8px: dòng mới cao 16px, bù lại bằng khoảng đệm nhỏ hơn. Dòng có sẵn trong HTML dựng ở máy chủ nên không đẩy trang.
- Quy tắc: `src/lib/catalog/card-credit.ts`.

## 2. Ghim sự kiện đang diễn ra

Một mục duy nhất ở đầu bảng menu, và cạnh các mục đầu trên thanh từ 1440px trở lên (từ 1680px nếu người chơi đã có nhãn cấp bậc trên thanh, để ô tìm kiếm không bị bóp nhỏ). Có tên và trạng thái bằng chữ; không đếm ngược, không chấm đỏ. Mục "Sự kiện" giữ chấm vàng đứng yên của PR #294.

Quy tắc (`src/lib/events/pinned.ts`): chỉ ghim khi đang diễn ra; cái **bắt đầu sau cùng** được ghim; bắt đầu cùng ngày thì mùa lễ đứng trước hội làm game.

| Từ (giờ Việt Nam) | Mục ghim |
| --- | --- |
| 18/12/2026 | Mùa Giáng Sinh · Đang diễn ra |
| 23/12/2026, 08:00 | Game Jam Giáng Sinh · Đang mở |
| 05/01/2027 | Game Jam Tết · Đang mở |
| 08/01 → 18/01 | Game Jam Giáng Sinh · Đang chơi |
| 19/01 → 24/01 | Game Jam Tết · Đang mở |
| 25/01 → 29/01 | Không ghim gì |
| 30/01 → 12/02 | Mùa Tết · Đang diễn ra |

Ngày lấy từ `src/lib/events/seasonal.ts` và `src/lib/jams/rules.ts`. Thêm sự kiện mới ở đó là mục ghim tự có.

## 3. Ảnh bìa không tải được

**Vì sao ảnh 75 bị vỡ:** do máy chụp, không phải do dữ liệu. Script chụp chặn mọi yêu cầu ra ngoài. Ngày 22/12/2026 đã thử tải ảnh của 1.955 game trong kho:

- 1.924 ảnh tải được, gồm cả hai ảnh vỡ trong hình (Kobadoo Flags, Slope Racing 3D);
- 31 ảnh ở `www.htmlgames.com` **chưa kiểm tra được**, vì mạng của máy thử chặn tên miền này.

**Từ nay:** ảnh lỗi hoặc thiếu thì thay bằng ô màu có tên game (`src/components/play/game-cover.tsx`).

- Mỗi game luôn một màu; ô chiếm đúng chỗ của ảnh nên trang không nhảy.
- Ô nhỏ hơn 80px chỉ hiện chữ cái đầu.
- Thẻ đã ghi tên game đè trên ảnh (ô mùa lễ, bảng xếp hạng) thì ô chỉ có màu, để tên không hiện hai lần.
- Ảnh lỗi trước khi trang kịp chạy JavaScript được đánh dấu `data-broken` bởi đoạn script nhỏ trong `app-shell.tsx` và bị ẩn, nên biểu tượng ảnh vỡ không hiện ra.
- WebKit (iPhone) có lúc bỏ một ảnh mà không báo lỗi. Ảnh đang trong màn hình, trình duyệt coi là xong nhưng rỗng quá 2,5 giây thì cũng thành ô màu. Ảnh đang tải chậm không bị tính.
- Thẻ game mới thì dùng `GameCover`, không dùng `<img>` cho ảnh bìa.

## 4. Kiểm tra

- `tests/player/catalog-studio-credit.test.ts`: tên studio, lịch ghim, không chấm đỏ và không đếm ngược.
- `tests/mobile/catalog-cards.test.mjs`: chặn hết ảnh ngoài, không còn ảnh vỡ; mỗi thẻ một dòng tên; menu trước và sau 08:00 ngày 23/12.
- Ảnh: `docs/screenshots/catalog-cards/`, chụp lại bằng `node tools/screens/catalog-shots.cjs <thư-mục>`.
