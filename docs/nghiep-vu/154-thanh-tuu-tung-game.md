# 154 · Thành tựu từng game

Ngày viết: 30/12/2026. Trạng thái (30/12/2026): **bước 1 đã làm cho hai game Ghép số 2048 và Tính nhẩm 60 giây, không có migration.** Còn lại: chủ dự án chọn ba game nữa (mục 8), đo sau tuần đầu (mục 9) và chỉnh ngưỡng. Chỗ mã khác bản đề xuất: mục 12.

Bản xem trước màn hình: [`154-thanh-tuu-tung-game/man-hinh.html`](154-thanh-tuu-tung-game/man-hinh.html).

## 1. Ý tưởng

Mỗi game nhà làm có một bộ 6 thành tựu do chính game báo về. Người chơi thấy mình đã làm được gì trong **game đó** và còn gì để thử, nên có lý do mở lại đúng game ấy. Đủ bộ thì game được dấu **Làm chủ**.

Học cách thiết kế từ RetroAchievements (bộ thành tựu theo game, mốc "mastery"). Không chép mã: RAWeb dùng giấy phép GPL-3.0.

Vì sao làm việc này trước: Game9K đã có XP, cấp, chuỗi ngày, tim. Tất cả đều thưởng cho việc **có chơi**, chưa có gì thưởng cho việc **chơi giỏi lên trong một game**. Ba bản phản biện ngày 30/12/2026 cũng đề nghị đào sâu game sẵn có thay vì làm game mới.

## 2. Đã có sẵn, không làm lại

| Phần | Ở đâu |
| --- | --- |
| Game báo sự kiện về trang chơi | `public/g/g9k.js` (`G9K.learn`, `roundEnd`) |
| Đọc và lọc tin từ khung game | `src/lib/player/playSession.ts` |
| Sổ theo máy trong IndexedDB, bản của tài khoản đi qua hàng chờ sự kiện | `src/lib/learn/device.ts` (sổ tay học tập, tài liệu 101) |
| Danh sách ghi chú của từng game | `g9k-notes.json` trong thư mục game |
| Thẻ kết quả sau ván | trang `/play/[id]` |
| Khối huy hiệu ở `/gamification` | `src/components/progress/badges-panel.tsx` |

Thành tựu đi **đúng con đường của sổ tay học tập**: game gọi một hàm, trang chơi ghi vào sổ trên máy, tài khoản nhận bản sao qua sự kiện. Vì vậy bước 1 không cần bảng mới.

## 3. Luật

1. **Thưởng cho làm được.** Thành tựu là một việc người chơi làm trong ván: đạt ô 512, đúng 10 câu liền. Không có thành tựu tính theo số phút, số ngày liên tiếp hay số lần mở game.
2. **Không câu chữ doạ mất.** Không đếm ngược, không "sắp hết hạn". Thành tựu đã đạt thì giữ mãi.
3. **Không so người với người.** Không bảng xếp hạng thành tựu, không "x% người chơi đã đạt". Chỉ so với chính mình.
4. **Không ẩn để câu tò mò.** Cả 6 thành tựu hiện tên và cách đạt từ đầu.
5. **Không đổi ra thứ gì.** Không XP, không quà, không hộp ngẫu nhiên ở bước 1. Lý do: thành tựu do trình duyệt báo về nên chưa đủ tin cậy để cộng điểm (luật "không tin máy khách" trong `docs/gamification-xp-hp.md`).
6. **Không che game.** Lúc đạt chỉ hiện một dòng nhỏ 3 giây ở mép trên khung game, không chặn thao tác, không dừng ván.
7. **Hai người một máy** (`G9K.together(true)`) không ghi thành tựu, như điểm và kỷ lục.

## 4. Bộ thành tựu của một game

Mỗi game đúng 6 thành tựu, chia ba bậc:

| Bậc | Số lượng | Ý nghĩa | Ví dụ ở Ghép số 2048 |
| --- | --- | --- | --- |
| Làm quen | 2 | Đạt được trong 1–2 ván đầu | Ghép được ô 128 |
| Thành thạo | 3 | Cần hiểu cách chơi | Ghép được ô 512 |
| Làm chủ | 1 | Việc khó nhất của game | Ghép được ô 2048 |

Quy tắc viết:

- Tên ngắn (tối đa 24 ký tự), mô tả một câu nói rõ cách đạt.
- Phải kiểm được bằng trạng thái ván, không cần đoán.
- Thành tựu bậc Làm quen phải đạt được với trẻ 8 tuổi.
- Viết đủ 12 ngôn ngữ như mọi chữ khác trong game.

## 5. Phía game (SDK)

Thêm một hàm vào `public/g/g9k.js`, cùng kiểu với `G9K.learn`:

```js
G9K.achieve('tile-512');   // gọi lúc việc đó xảy ra; gọi lại không sao
```

- Mã thành tựu: chữ thường, số, gạch nối, tối đa 40 ký tự (cùng mẫu với mã ghi chú).
- Game gửi `{ type: 'g9k:achieve', id }`. Trang chơi chỉ nhận mã có trong danh sách của game đó.
- Danh sách nằm ở `g9k-achievements.json` trong thư mục game: mã, bậc, tên và mô tả 12 ngôn ngữ.
- Ngoài Game9K (game mở riêng), hàm không làm gì.

## 6. Lưu ở đâu

- **Trên máy:** một dòng mỗi người chơi trong kho `meta` của IndexedDB, như sổ tay. Khách chưa đăng nhập cũng có.
- **Tài khoản:** sự kiện `ACHIEVE_EVENT` qua hàng chờ sẵn có; đăng nhập ở máy khác thì gộp hai sổ, thành tựu đã đạt không bao giờ mất.
- **Không migration ở bước 1.**

Hệ quả cần chấp nhận: người rành máy có thể tự ghi thành tựu cho mình. Vì luật 3 và 5 (không xếp hạng, không đổi thưởng), việc đó không hại ai.

## 7. Màn hình

Xem bản vẽ trong file xem trước. Bốn chỗ hiện:

1. **Dưới khung game** (`/play/[id]`): một dòng "Thành tựu 3/6" với 6 chấm. Bấm vào mở bảng.
2. **Bảng thành tựu của game:** 6 dòng, dòng đã đạt có dấu và ngày đạt, dòng chưa đạt có cách đạt.
3. **Thẻ kết quả sau ván:** nếu ván vừa rồi có thành tựu mới thì hiện nó, kèm một gợi ý "Thử tiếp" là thành tựu gần nhất chưa đạt.
4. **`/gamification`:** khối "Thành tựu theo game", mỗi game đã chơi một thẻ có thanh tiến độ; game đủ bộ có dấu Làm chủ. Người mới thấy một lối vào game, không thấy hàng số 0.

Lúc đạt trong ván: một dòng nhỏ ở mép trên khung game, tự tắt sau 3 giây.

Phần mới ở `/gamification` phải tải lười: trang này đang vượt ngân sách dung lượng (176,8 kB trên mức 170 kB, đo 30/12/2026).

## 8. Năm game làm trước

Theo số người chơi đọc ngày 26/12/2026 (tài liệu 146): Xe ủi tuyết 47, 2048 45, Tính nhẩm 21, Đấu pháo tuyết 15, Heart beat 14.

Hai game đầu trong danh sách là game mùa Giáng Sinh (Xe ủi tuyết, Đấu pháo tuyết). **Câu hỏi cho chủ dự án:** giữ đúng năm game này, hay thay hai game mùa lễ bằng Ô ăn quan và Cờ vua Thang Đấu để bộ thành tựu có ích quanh năm?

Bộ đề xuất cho hai game luật đơn giản (đã đối chiếu với mã game):

**Ghép số 2048**

| Bậc | Tên | Cách đạt |
| --- | --- | --- |
| Làm quen | Ô 128 | Ghép được một ô 128 |
| Làm quen | Nghìn điểm đầu | Đạt 1.000 điểm trong một lượt |
| Thành thạo | Ô 512 | Ghép được một ô 512 |
| Thành thạo | Giữ góc | Ô lớn nhất nằm ở một góc khi hết lượt, và từ 256 trở lên |
| Thành thạo | Ô 1024 | Ghép được một ô 1024 |
| Làm chủ | Ô 2048 | Ghép được một ô 2048 |

**Tính nhẩm 60 giây**

| Bậc | Tên | Cách đạt |
| --- | --- | --- |
| Làm quen | Năm câu liền | Đúng 5 câu liên tiếp |
| Làm quen | Nhân đôi | Đưa hệ số điểm lên ×2 |
| Thành thạo | Không sai câu nào | Hết 60 giây mà không sai, và đúng từ 10 câu |
| Thành thạo | Hệ số ×5 | Đưa hệ số điểm lên mức cao nhất |
| Thành thạo | Hai mươi câu | Đúng 20 câu trong một lượt |
| Làm chủ | Ba mươi câu sạch | Đúng 30 câu trong một lượt, không sai câu nào |

Ba game còn lại: viết sau khi chốt danh sách, mỗi bộ đối chiếu với luật trong mã game. Các ngưỡng ở trên (1.000 điểm, 20 câu, 30 câu) là ước lượng, **chưa đo với người chơi thật**; cần chỉnh sau tuần đầu.

## 9. Đo

So trước và sau khi bật, riêng cho năm game:

- Tỉ lệ người chơi mở lại **đúng game đó** trong 7 ngày.
- Số lượt mỗi người mỗi game.
- Phân bố số thành tựu đạt được: nếu gần như ai cũng dừng ở 2/6 thì bậc Thành thạo đang quá khó.

Ngưỡng đề xuất để làm tiếp cho các game khác: tỉ lệ mở lại trong 7 ngày tăng ít nhất 20% so với trước, tính trên tối thiểu 100 người chơi mỗi game. Dưới ngưỡng thì dừng ở năm game.

## 10. Kiểm thử

- `tests/player`: SDK chỉ gửi mã hợp lệ; trang chơi bỏ mã không có trong danh sách; gộp hai sổ không mất gì; hai người một máy không ghi.
- Mỗi game: chạy luật game thật, kiểm từng thành tựu bật đúng lúc và không bật sớm.
- `tests/mobile`: dòng dưới game, bảng và thẻ kết quả không tràn ngang ở 390×844; nút cao tối thiểu 44px; bảng đóng được bằng phím Escape.
- Chụp màn hình thật ở 390×844 và 1440×900 trước khi gộp.

## 11. Chưa làm ở bước này

- Thành tựu cho game của studio ngoài và game GamePix.
- Cộng XP cho thành tựu (cần máy chủ kiểm được ván chơi).
- Chia sẻ thành tựu ra ngoài, huy hiệu theo chuẩn Open Badges.
- Hiện dấu Làm chủ trên ô game ở trang chủ và `/play`.

## 12. Đã làm và chỗ khác bản đề xuất (30/12/2026)

### Thêm thành tựu cho một game

1. Viết `src/data/achievements/<mã game>.json`: 6 mục theo thứ tự 2 `start`, 3 `skilled`, 1 `master`; tên (tối đa 24 ký tự) và cách đạt bằng 12 ngôn ngữ. Khuôn và bộ kiểm tra: `src/lib/achievements/standard.ts`.
2. Trong game gọi `G9K.achieve('<mã>')` đúng lúc việc đó xảy ra.
3. Thêm test chạy luật game thật vào `tests/player/game-achievements.test.ts` (test này cũng giữ danh sách game có bộ).

Trang chơi và `/gamification` tự thấy game mới, không phải sửa mã trang.

### Chỗ khác

| Bản đề xuất | Đã làm | Vì sao |
| --- | --- | --- |
| Danh sách ở `g9k-achievements.json` trong thư mục game, giống `g9k-notes.json` | `src/data/achievements/<mã game>.json` | Game nhà làm không có tệp `g9k-notes.json`: chữ đã duyệt của sổ tay nằm ở `src/data/learn/<mã game>.json`, còn `g9k-notes.json` là tệp studio gửi. Hai game này cũng không có thư mục riêng (`public/g/merge-2048.js`). |
| Chữ trên trang | Máy chủ chỉ đưa chữ của đúng ngôn ngữ trang | Trình duyệt không phải tải cả 12 ngôn ngữ. |
| Dòng dưới game "Thành tựu 0/6" khi chưa có gì | "6 thành tựu để thử" | Người mới không thấy số 0. |
| Thẻ ở `/gamification`: "Chưa chơi · 6 thành tựu đang chờ" | "6 thành tựu để thử" | Trang không biết chắc người chơi đã chơi game đó ở máy khác hay chưa. |
| Thẻ kết quả vẽ một thành tựu mới | Nhiều cái một lúc thì chỉ ghi tên, xếp cạnh nhau | Ván đầu dễ đạt hai, ba cái; thẻ không được đẩy nút "Chơi tiếp" khỏi màn hình điện thoại. |
| Mỗi lần đạt hiện một dòng trên khung game | Thành tựu chỉ biết lúc hết lượt thì hiện ở thẻ kết quả, không hiện thêm dòng | Không nói hai lần một việc. |
| Bản vẽ để điểm của 2048 ở mép dưới | Điểm nằm ở mép trên như game thật, nên dòng báo che một phần ô điểm trong 3 giây; ở Tính nhẩm là ô hệ số | Không đổi giao diện game trong bước này. |

"Hết lượt" của **Giữ góc** gồm cả khi hết nước đi lẫn khi người chơi bấm "Kết thúc lượt". **Ba mươi câu sạch** và **Không sai câu nào** chỉ báo khi đủ 60 giây, vì trước đó vẫn còn có thể sai.

### Đường đi của dữ liệu

`G9K.achieve` → `parseSdkMessage` → `use-achievements.ts` (chỉ nhận mã trong bộ của game) → `keepAchievement()` ghi khoá `achieve:<playerId>` trong kho `meta` và sự kiện `game_achievement` `{ gameSlug, achievement }` vào hàng chờ. Tài khoản đọc lại qua `GET /api/player/achievements` từ bảng `TrackEvent` sẵn có. Đăng nhập thì `carry.ts` gộp hai sổ.

### Dung lượng tải đầu (`npm run perf:budget`)

| Trang | Trước | Sau | Mức |
| --- | --- | --- | --- |
| `/gamification` | 177,2 kB | 177,0 kB | 170 kB (đã vượt từ trước) |
| `/play/[id]` | 194,7 kB | 195,5 kB | 210 kB |

Khối mới ở `/gamification` tải sau trang; huy hiệu nhóm (chỉ người đã đăng nhập thấy) cũng chuyển sang tải sau để bù phần dây nối.

### Chưa kiểm

- Điện thoại thật và Safari: mới chạy Chrome trên máy, giả lập màn hình.
- Gộp sổ giữa hai máy bằng tài khoản thật: mới kiểm bằng test và Postgres tạm (`tools/db-test/game_achievements.test.sql`).
- Ngưỡng 1.000 điểm, 10, 20 và 30 câu vẫn là ước lượng.

### Ảnh màn hình thật

Trong `154-thanh-tuu-tung-game/`, bản `-390` và `-1440`: `toast` (lúc vừa đạt), `play-row` (dòng dưới game), `sheet` (bảng), `result-card` (thẻ kết quả), `gamification`; thêm `gamification-new-390` (người mới) và `gamification-mastered-390` (đủ bộ).
