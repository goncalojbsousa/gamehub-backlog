# 158. Bỏ dần GamePix khỏi kệ mặc định, bước 1: trang chủ (30/12/2026)

Chủ dự án duyệt kế hoạch ngày 30/12/2026. Hơn nửa kho là game của GamePix, có trình theo dõi của bên thứ ba. Người đã khai dưới 18 tuổi bị chặn các game này (`src/lib/catalog/minor-blocked.ts`), nhưng khách chưa khai tuổi vẫn mở được, và ô lớn, ô nhỏ, hàng "Top 10" ở trang chủ đều là GamePix.

## Kế hoạch 4 bước

Không bước nào xoá game khỏi kho. Mỗi bước đo một đến hai tuần rồi mới sang bước sau.

1. **Trang chủ (tài liệu này):** ô lớn, ô nhỏ và hàng 10 game chỉ lấy game nhà làm và game của studio đã ký.
2. "Chơi tiếp", "Game giống thế này", "Chơi ngẫu nhiên" ngừng bốc GamePix.
3. Game GamePix chỉ còn mở qua tìm kiếm, link trực tiếp và trang thể loại, ghi rõ là game của bên ngoài.
4. Có số liệu rồi mới quyết: giữ ở mức đó hoặc gỡ hẳn.

## Bước 1 đổi gì

| Chỗ | Trước | Sau |
| --- | --- | --- |
| Ô lớn "Game chọn hôm nay" | xoay trong 60 game GamePix đầu bảng | xoay trong mọi game đủ điều kiện, 57 ngày mới lặp lại |
| 15 ô nhỏ (điện thoại hiện 6, màn 1440 hiện 12) | GamePix | game đủ điều kiện, đổi theo ngày |
| "Top 10 trong kho tuyển chọn" | 10 game GamePix điểm cao nhất, cố định, có số thứ hạng | "10 game cho hôm nay", đổi theo ngày, không số thứ hạng |

- Trong một ngày, 26 game của ba chỗ này không trùng nhau. Ngoại lệ: lúc ô lớn là game của mùa (Xe ủi tuyết, tới hết 31/12/2026), game đó vẫn có thể có mặt trong hàng 10 game.
- **Vì sao đổi chữ "Top 10".** Dòng phụ cũ ghi "Xếp theo lượt thích của người chơi và điểm xếp hạng của nhà phát hành". Game nhà làm không có hai số đó, nên giữ tên và số 1 đến 10 là nói sai. Chữ mới đủ 12 ngôn ngữ (`tools/i18n/batches/home-ten-of-the-day.json`). Muốn có lại "Top 10" thật thì xếp theo lượt chơi 7 ngày trên Game9K, khi đủ số liệu.
- Ô lớn nay hiện tên game theo ngôn ngữ của trang, như các ô nhỏ. Trước đây nó luôn hiện tên gốc, và game nhà làm có tên gốc tiếng Việt.
- Người dưới 18 tuổi thấy đủ ô. Trước đây mọi ô nhỏ và hàng Top 10 của các em bị ẩn. Ô thay thế của PR #540 giữ lại làm lưới đỡ, nhưng hiện không lúc nào cần tới.

## Game nào đủ điều kiện

Đếm ngày 30/12/2026 trong mã (`playComboGames`, 382 game đang đưa lên kệ):

| Nguồn | Trên kệ | Được lên ba chỗ này |
| --- | --- | --- |
| Game nhà làm (`/g/…`) | 57 | 57 (đều cho mọi lứa tuổi) |
| GamePix | 290 | 0 |
| HTMLGames | 34 | 0: game nhúng của nhà phát hành ngoài, tự hiện bảng chặn quảng cáo |
| campus 3D (`khanh-campus-3d.vercel.app`) | 1 | 0: của chủ dự án nhưng nằm ở tên miền khác, chưa kiểm có theo dõi hay không |
| Studio nộp qua `/studio/submit` (database) | không đếm được từ mã | có, nếu qua các điều kiện dưới |

"Studio đã ký" trong mã (`isSignedStudioGame`, `src/lib/shelves/lobby.ts`): game trong `CatalogGame` (mã `st-…`), còn gắn với một studio đang hoạt động, có ảnh bìa, không phải khung GamePix. Admin chỉ duyệt được bài có tờ khai quyền đã ký. Ngoài ra vẫn theo tuổi, game ẩn và danh sách game xúc xắc như mọi hàng. HTML trang chủ game9k.com lúc kiểm (30/12/2026) không có game `st-…` nào, nên lúc này ba chỗ trên thực tế là 57 game nhà làm.

57 game chia theo thể loại: phần lớn là giải đố, rồi arcade và đố vui; 2048, đua xe, đi cảnh mỗi loại một game. Hàng 10 game lấy tối đa 3 game mỗi thể loại (trước là 2: với 57 game này mức 2 chỉ ra 9 game).

## Số game GamePix, trước và sau

| Ngày | Ô lớn / ô nhỏ / hàng 10 trước | Sau |
| --- | --- | --- |
| 31/12/2026 | 1 / 15 / 10 | 0 / 0 / 0 |
| 15/01/2027 | 1 / 15 / 10 | 0 / 0 / 0 |
| 06/02/2027 | 1 / 15 / 10 | 0 / 0 / 0 |
| 31/03/2027 | 1 / 15 / 10 | 0 / 0 / 0 |
| Cộng 91 ngày, 31/12 đến 31/03 | 91 / 1.365 / 910 | 0 / 0 / 0 |

Số ở cột ô lớn là game chọn của ngày; tới 31/12 ô lớn đang hiện game mùa Giáng Sinh. Trong 91 ngày cả 57 game đều có lúc lên ô lớn, ô nhỏ và hàng 10 game. Hai ngày liền nhau trùng trung bình 3,9/15 ô nhỏ và 3,8/10 game của hàng 10.

## Các hàng khác còn GamePix (chưa đổi, chờ chủ dự án)

Đếm trong HTML của game9k.com, 30/12/2026, trước thay đổi này:

| Hàng | GamePix / tổng |
| --- | --- |
| Hai người chơi chung một máy (đã đổi, xem mục dưới) | 10 / 10 |
| Thể thao | 12 / 12 |
| Phiêu lưu | 12 / 12 |
| Thời trang | 12 / 12 |
| Đua xe | 11 / 12 |
| Mùa Giáng Sinh (tới 31/12) | 7 / 9 |
| Giải trí 5 phút | 14 / 24 |
| Rèn trí nhớ và logic | 10 / 24 |
| Game giáo dục | 9 / 54 |
| Chơi cùng bạn, Mới lên kệ | 0 / 24 |

- Thể thao, Phiêu lưu, Thời trang không có game nhà làm nào: bỏ GamePix là bỏ cả hàng.
- "Chơi tiếp", "Vì bạn đã chơi…", "Có bản mới cho bạn", "Top 10 nhà mình" và thẻ thử thách ngày theo từng người, chưa đếm.
- **Tác dụng phụ:** luật "một game chỉ dẫn đầu một hàng" (18/12/2026) đẩy game nhà làm vừa hiện ở hàng 10 xuống cuối các hàng sau. Trong 13 ô đầu, hàng "Giải trí 5 phút" có trung bình 7,0 GamePix (trước 5,6), "Rèn trí nhớ và logic" 6,5 (trước 6,4). Tính từ mã với 91 ngày trên, không có tín hiệu từ database.

## Hàng "Hai người chơi chung một máy" (30/12/2026)

- Hàng này trên trang chủ nay chỉ lấy 16 game nhà làm có chế độ hai người (`OWN_TOGETHER_IDS`), theo thứ tự hợp gia đình trước. Trước đó 10/10 là GamePix, gồm cả Checkers Legend và Chess Master 3D mà chủ dự án giữ ngày 23/12/2026. Hai game đó vẫn ở `/family`, tìm kiếm và Game Plan.
- Bỏ câu "Vài game cần bàn phím" ở dòng phụ, đủ 12 ngôn ngữ: cả 16 game đều chơi được bằng cảm ứng.
- Chip Khám Phá Cơ Thể có chế độ hai người trên điện thoại, cầm ngang. Cầm dọc thì nút Bắt đầu chờ và có dòng nhắc xoay máy; đang chơi mà dựng máy lên thì ván tự tạm dừng. Nút khiên của người thứ hai không còn lấn sang nửa của người thứ nhất khi cầm ngang.
- `/family` và Game Plan vẫn còn GamePix trong phần chơi đôi: chưa đổi.

## Đo trong một đến hai tuần

Không thêm sự kiện mới: `shelf_click` đã ghi hàng, mã game và vị trí. Tên hàng giữ nguyên để so được: `billboard`, `featured`, `top10`, `together`. Người chơi mỗi ngày và lượt chơi có trong `PlayerGameDay`.

```sql
WITH active AS (SELECT day, count(DISTINCT "playerId") AS players FROM "PlayerGameDay" GROUP BY day)
SELECT t.day, t.props->>'shelf' AS shelf, count(*) AS clicks,
       count(DISTINCT t."playerId") AS clickers, a.players AS players_that_day
FROM "TrackEvent" t LEFT JOIN active a USING (day)
WHERE t.name = 'shelf_click' AND t.day >= DATE '2026-12-17'
GROUP BY t.day, 2, a.players ORDER BY t.day, 2;
```

Câu này chỉ đọc, đã chạy được trên PGlite với đủ migration, chưa chạy trên Supabase.

Giới hạn khi đọc số:

- Không có lượt nhìn thấy hàng (`shelf_impression` có trong đặc tả nhưng chưa làm), nên không tính được tỉ lệ bấm trên lượt xem. So số người bấm trên số người chơi trong ngày.
- Ô lớn gần như không có số "trước": suốt mùa Giáng Sinh tới hết 31/12 chỗ đó là game mùa, ghi tên hàng khác (`season_feature_…`).
- Nghỉ lễ và Tết làm lượt chơi lên xuống. So cùng thứ trong tuần, và so ba chỗ này với các hàng không đổi.
- Hàng 10 game còn đổi cách trình bày (bỏ số thứ hạng; điện thoại hai dòng thay vì một), nên chênh lệch ở `top10` không chỉ do đổi game.

**Đủ để sang bước 2 (đề xuất, chủ dự án chốt):** sau ít nhất 7 ngày, tốt hơn là 14 ngày,

- lượt chơi mỗi người mỗi ngày không giảm quá 10% so với hai tuần trước, và tỉ lệ quay lại ngày hôm sau không giảm rõ;
- tỉ lệ người chơi bấm vào `featured` và `top10` không giảm quá một phần tư.

Nếu giảm hơn thế: xem game nào không ai bấm, bớt game đó khỏi ba chỗ này trước khi nghĩ tới việc quay lại.

## Đã kiểm (30/12/2026)

- `tests/player/home-no-gamepix.test.ts`: 91 ngày từ 31/12/2026 đến 31/03/2027 không có GamePix, đủ 1 + 15 + 10 game, không trùng, có đổi theo ngày; game studio; kho co lại còn bao nhiêu cũng không treo.
- Chrome thật, bản dựng production trên máy, không có database, 390×844 và 1440×900, khách và người khai dưới 13 tuổi. Hai bản dựng: ngày 30/12/2026 (ô lớn là game mùa) và đồng hồ chỉnh sang 05/01/2027 (ô lớn thường). Cả 8 lượt: 0 link GamePix ở ba chỗ, không cuộn ngang, không lỗi JavaScript. Bấm ô lớn, ô nhỏ đầu và game đầu của hàng 10 đều mở đúng trang game.
- Ảnh chụp không đưa vào repo (chủ dự án 30/12/2026: không thêm ảnh vào `docs/`). Trên máy làm việc, thư mục tạm `/tmp/home-no-gamepix/`:
  - `day-2027-01-05-390-under13.png`: ô lớn "Chip Rung Chuông Đêm Đông" và 6 ô nhỏ, đủ hàng cho người dưới 13 tuổi (đang có hiệu ứng xe ủi tuyết);
  - `day-2027-01-05-1440-guest.png`: ô lớn và 12 ô nhỏ khép kín lưới;
  - `day-2027-01-05-390-guest-ten.png`, `day-2027-01-05-1440-guest-ten.png`: hàng "10 game cho hôm nay", không số thứ hạng;
  - `day-2026-12-30-…`: cùng các màn hình đó khi ô lớn là game mùa.

- `npm run test:player`: 2.386/2.387. Bài trượt duy nhất ("the time left shows days and hours…") vốn trượt trên máy này ở `main`.
- 10 tệp test điện thoại liên quan trang chủ, bằng Chrome: 75/76. Bài trượt (`home-trust-row`, bấm dải cam kết rồi cuộn tới `/about#no-gambling`) lúc được lúc không từ trước: chạy lại 20 lần, `main` trượt 6, nhánh này trượt 2.
- Tải đầu trang chủ: 186,9 kB trước và sau (ngưỡng 192). `/gamification` và `/me/notebook` vượt ngưỡng sẵn từ `main`, không đổi.

## Chưa làm, chưa kiểm

- Bước 2, 3, 4. Chưa đụng `/play`, tìm kiếm, trang thể loại, ngẫu nhiên, gợi ý.
- Ảnh bìa game nhà làm rộng 600px, hơi mềm ở ô lớn trên màn to (GamePix có ảnh 800px).
- Chưa thử với database thật, trên iPhone, Android thật và Safari.
