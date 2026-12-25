# 100 · Bản lưu toàn cục: quay lại game là vào đúng chỗ cũ

Lập ngày 23/12/2026.

**Chủ dự án (23/12/2026):** "Nhớ lưu tiến trình chơi từng game của game thủ vào bộ nhớ toàn cục như là sổ tay, để khi game thủ quay lại các game cũ đã chơi thì vào đúng màn, đúng level, đúng số điểm họ đã từng chơi. Để game thủ còn leo thang game leaderboard."

Đợt 1 gồm phần nền và ba game mẫu: Chip Ghép Phân Tử, Chip Thám Tử Qua Sông, Chip Soi Giọt Nước Màu. Kế hoạch cho các game còn lại ở mục 8.

## Game mới: làm đúng bốn việc

```js
G9K.load({ progress: function (s) { return s.level; } }).then(function (saved) {
    var state = check(saved) || { level: 1 };                 // 1. mở game từ bản lưu, luôn kiểm tra dữ liệu
    function save() { G9K.save(state); }                      // 2. gọi khi qua màn, tạm dừng, trang bị ẩn
    function startOver() { state = { level: 1, best: state.best }; G9K.save(state, { restart: true }); }  // 3. sau hộp xác nhận
    // 4. vào lại giữa chừng: G9K.roundStart() ở thao tác đầu tiên, không phải lúc trang mở
});
```

Tối đa 32 KB, không dữ liệu cá nhân, `progress` chỉ tăng. Không tự ghi localStorage hay cookie cho tiến trình. Chi tiết ở các mục dưới.

## 1. Người chơi thấy gì

- Vào lại game là chơi tiếp đúng chỗ cũ, kể cả giữa một vụ án đang giải dở.
- Đã đăng nhập thì đổi máy, xoá dữ liệu trình duyệt vẫn còn. Khách thì bản lưu nằm trên máy, đăng nhập là gộp vào tài khoản.
- "Chơi lại từ đầu" nằm ở màn tạm dừng (game qua sông: ở bến), có hộp xác nhận, giữ kỷ lục. Đổi ý thì bấm "Mở lại bản trước đó".
- Hai máy lệch nhau mà bản cũ hơn lại tiến xa hơn rõ rệt: hỏi **"Tiếp tục ở máy này hay máy kia?"** trước khi game mở, một lần. Không bao giờ hỏi giữa ván.
- Ván Thách bạn, và thử thách ngày khi vào **từ thẻ thử thách**, luôn là ván mới. Dưới khung game có một dòng nói ván đang dở vẫn được giữ. Vào game bằng đường khác thì mở lại ván dở như thường.
- Đầu trang Sổ tay học tập (`/me/notebook`) có mục **"Đang chơi dở"**: tên game, màn, điểm, nút "Chơi tiếp". Nhiều nhất 6 game.
- Không chấm đỏ, không đếm ngược, không thông báo.

## 2. Các phần

| Phần | Ở đâu |
| --- | --- |
| Lệnh cho game: `G9K.load`, `save`, `restore`, `canRestore` | `public/g/g9k.js`, cách gọi ghi ở đầu tệp |
| Nhận và kiểm tra lời nhắn từ khung game | `parseSdkMessage()` trong `src/lib/player/playSession.ts`, `src/components/play/use-play-session.ts` |
| Nối một khung game với bản lưu | `src/lib/saves/link.ts` |
| Kho trên máy và đường gửi lên tài khoản | `src/lib/saves/device.ts`, `book.ts` |
| Luật chọn giữa hai bản | `src/lib/saves/rules.ts`, và cùng luật đó trong hàm SQL `app_private.save_player_game` |
| API | `GET` và `POST /api/player/saves`, chỉ cho người đã đăng nhập |
| Bảng `PlayerGameSave` | migration `20270126100000_player_game_saves` |

Lời nhắn giữa game và trang: `g9k:load`, `g9k:save`, `g9k:restore` đi lên; `g9k:loaded` đi xuống. Mã game do trang quyết định, không lấy từ lời nhắn, nên game này không với tới bản lưu của game khác. Game không gọi mạng.

## 3. Lưu ở đâu, lúc nào

1. Game gọi `G9K.save()` khi qua màn, tạm dừng, rời trang (game idle: thêm mỗi 5 giây). SDK gộp lại, nhiều nhất một lần mỗi giây.
2. Trang ghi ngay vào IndexedDB, kho `meta`, khoá `save:<người chơi>:<mã game>`.
3. Có tài khoản thì gửi lên máy chủ nhiều nhất 30 giây một lần, và gửi ngay khi ẩn trang, rời trang, chơi lại từ đầu. Mất mạng thì bản lưu được đánh dấu, lần sau gửi tiếp.
4. Mở game: trang hỏi máy chủ, chờ tối đa 1,5 giây, rồi trả bản tốt nhất đang có. Mạng chậm thì chơi từ bản trên máy; hai bản được so lại khi có mạng.
5. Đăng xuất: bản nào tài khoản đã có thì xoá khỏi máy; bản chưa gửi được thì giữ tới lần đăng nhập sau.

**Giới hạn: 32 KB mỗi game** (32.768 byte UTF-8), kiểm tra ở SDK, ở trang, ở API và trong database. Trình duyệt chỉ cho gửi tổng cộng 64 KB lúc đóng trang, nên 32 KB là mức gửi kịp. Ba game mẫu dùng dưới 6 KB. Mỗi người chơi giữ được tối đa 300 game trên máy chủ.

**Vì sao `state` là TEXT chứ không phải JSONB:** đây là khối kín, phải trả lại đúng từng byte. JSONB đổi thứ tự khoá, phình số rất lớn (game idle có số như 1e300) và từ chối vài ký tự.

## 4. Chuyển dữ liệu cũ

`G9K.load({ old: 'khoá-cũ', progress: hàm })` đưa bản localStorage cũ lên **một lần**, rồi đánh dấu `<khoá-cũ>:moved`. Bản cũ không bị xoá. Nếu tài khoản đã có bản lưu từ máy khác thì hai bản được so theo mục 5, không bản nào mất ngay.

Game lưu bằng cookie hoặc nhiều khoá thì đưa vào `old` một hàm trả về dữ liệu. Có bốn game như vậy: `chain-fold`, `grid-reveal`, `forest-reveal`, `chip-taxi-puzzle`.

Máy dùng chung: dữ liệu cũ thuộc về người đầu tiên mở game bằng bản mới. Trước đây ai mở máy đó cũng thấy, nay chỉ một người.

## 5. Hai máy lệch nhau

Mỗi bản lưu có một tên riêng (`rev`) và nhớ mình nối tiếp bản nào. Nối tiếp đúng bản đang giữ thì ghi đè bình thường, không phải xung đột. Không nối tiếp thì:

1. Cả hai bản đều khai `progress` và khác nhau: **giữ bản tiến xa hơn**.
2. Còn lại: **giữ bản lưu sau**. Giờ lưu không bao giờ được ở tương lai.
3. Bản thua thành **bản trước đó**. Chỉ giữ một bản trước đó.

"Chơi lại từ đầu" làm `progress` nhỏ đi nhưng nối tiếp đúng bản đang giữ, nên được chấp nhận; lần chơi cũ thành bản trước đó.

Trường hợp cần biết: chơi lại từ đầu trên điện thoại trong lúc máy tính còn một lần chơi xa hơn **chưa gửi lên**. Khi máy tính có mạng, bản xa hơn sẽ hiện lại, còn lần chơi mới thành bản trước đó. Không mất gì, bấm "Mở lại bản trước đó" là lấy lại được.

**Chọn `progress`:** một số nguyên chỉ tăng khi người chơi tiến lên.

| Kiểu game | Công thức |
| --- | --- |
| Màn, sao | tổng số sao (`river-detective`) |
| Nhiều buổi, mỗi buổi tính lại từ 0 | số buổi đã xong × 100 + sao của buổi này (`molecule-lab`, `pond-drop`; sao tối đa dưới 100) |
| Bậc, thứ hạng | bậc cao nhất đang mở |

Không dùng số tiền hay số mẫu của game idle: chúng giảm khi người chơi mua đồ.

### Khi nào hỏi người chơi (chủ dự án chọn 23/12/2026)

Luật trên giữ bản tiến xa hơn, kể cả khi bản kia mới chơi gần đây. Lúc đó người chơi có thể muốn bản mới hơn, nên trang hỏi khi đủ cả ba điều:

1. bản đang giữ **cũ hơn** bản trước đó. Chơi lại từ đầu, lưu lùi, hay đã trả lời rồi đều để bản mới hơn ở trên, nên chỉ xung đột mới có dạng này;
2. bản đang giữ hơn bản kia quá **10%** `progress`;
3. một trong hai bản do chính máy này lưu (`mine` trong IndexedDB). Máy thứ ba không hỏi, mở bản đang giữ.

Câu trả lời là một bản lưu mới nằm trên cùng, nên không máy nào hỏi lại. Bản không chọn thành bản trước đó. Mạng chậm quá 1,5 giây thì chưa hỏi, để lần mở sau. Game không khai `progress` thì không hỏi.

### Ván mới khi được thách

- Địa chỉ có `?c=<mã thách>` hoặc `?daily=1` (thẻ thử thách, Chip chỉ đường tới thử thách) là lượt vào bắt đầu ván mới.
- Game khai khoá nào là ván đang dở: `G9K.load({ round: ['now'] })`. SDK bỏ các khoá đó khi trả bản lưu, và gắn lại vào mọi bản lưu trong lượt vào này. Sao, màn, sổ kiếm được vẫn tính; ván dở không mất.
- Game không khai `round` thì lượt vào này mở như thường. `music-hall`, `english-hunt` và `bridge-builder` không tự mở lại lượt đang dở nên không cần khai: vào từ lời thách luôn là lượt mới. Game có bản lưu mà thiếu `show`, hoặc thiếu `round` mà không nằm trong danh sách này, thì `tests/player/own-games-sdk.test.ts` đỏ.

### Màn và điểm cho mục "Đang chơi dở"

Game khai `show: function (state) { return { level: 4, score: 1200, done: false }; }`. SDK ghi vào khoá dành riêng `g9k` trong bản lưu và bỏ ra trước khi trả cho game. Trang chỉ đọc khoá này, chỉ nhận số nguyên, không nhận chữ. `done: true` khi chưa chơi gì hoặc đã chơi hết: game không nằm trong mục này. Không cần cột mới trong database.

## 6. Bảng xếp hạng

**Bản lưu không bao giờ được dùng để tính hạng.** Người chơi sửa được bản lưu trên máy của họ. Hạng chỉ lấy từ sự kiện `ROUND_END`, với các kiểm tra sẵn có. Test chặn: không hàm SQL và không tệp nào ngoài đường lưu được đọc bảng này.

Chơi tiếp từ bản lưu vẫn ghi điểm như chơi mới, vì điểm đi bằng `G9K.roundEnd()` như trước. Khi vào lại giữa chừng, lượt bắt đầu ở **thao tác đầu tiên**, không phải lúc trang mở. Nếu không, mở trang rồi đóng cũng thành một lượt.

**Game cộng dồn nhiều phiên.** Điểm gửi lên là **số sao của một buổi**, có trần cố định, không phải tổng tích luỹ. Một buổi có thể kéo dài nhiều ngày; điểm được ghi một lần khi người chơi kết thúc buổi. Vì vậy:

- không gửi số mẫu, số tiền hay tổng thời gian làm điểm: ai để máy lâu hơn sẽ luôn đứng đầu;
- không gửi điểm mỗi lần mở lại game: cùng một thành tích sẽ được tính nhiều lần;
- bảng ngày ghi điểm vào **ngày kết thúc buổi**.

Giới hạn còn lại: người cố tình sửa bản lưu rồi chơi nốt vẫn có thể gửi điểm cao, đúng như trước đây khi sửa localStorage. Trần điểm và luật điểm bất thường (`GameScoreLimit`) vẫn là lớp chặn. Muốn chặt hơn phải chấm lại từng lượt trên máy chủ, ngoài phạm vi đợt này.

## 7. Chuẩn cho studio

Studio dùng đúng các lệnh trên. Trang coi bản lưu là khối kín: không gửi cho ai khác, chỉ đọc màn và điểm mà game khai bằng `show`. Không bắt buộc phải dùng.

- Ghi trong bộ mẫu `kits/starter-html5/`: game mẫu lưu kỷ lục; `host.html` giữ bản lưu để bấm "Tải lại" xem thử.
- Không để tên hay dữ liệu cá nhân trong `state`.
- Luôn kiểm tra dữ liệu `load()` trả về.
- Mở ở trang khác, cùng lệnh đó tự lưu vào localStorage.
- Game chỉ dùng chế độ tự động (`data-auto`) vẫn lưu theo cách cũ của nó, chưa đồng bộ.

## 8. Kế hoạch cho các game còn lại

Mỗi phiên làm **cả ba việc trong một lượt** cho một game: Chip gợi ý, sổ học tập ([tài liệu 101](101-chip-goi-y-va-so-tay-hoc-tap.md) §6) và bản lưu. Cả ba sửa cùng một tệp `game.js` và cùng màn tạm dừng, nên làm chung sẽ đỡ sửa đi sửa lại.

### Các bước

1. **Đọc** luật chơi, chỗ lưu cũ, màn tạm dừng. Ghi ra: lưu gì, `progress` là gì, lượt bắt đầu lúc nào.
2. **`core.js`:** thêm `reached(state)`, `again(state)` (giữ kỷ lục và sổ), `label(state)` cho `show`, và danh sách khoá của ván đang dở cho `round`. Game đang chơi dở được thì thêm hàm dựng lại bằng luật chơi, như `resume()` của `river-detective`; dữ liệu sai thì trả `null`.
3. **`game.js`:** bọc phần khởi động trong `G9K.load({ old, progress, round, show }).then(function (saved) { … })`, thay hàm ghi cũ bằng `G9K.save()`. Vào lại giữa chừng thì gọi `roundStart()` ở thao tác đầu tiên.
4. **`notes.js` và `chip-coach.js`:** theo tài liệu 101.
5. **Màn tạm dừng**, theo thứ tự: Chơi tiếp, sổ, bật/tắt Chip gợi ý, "Chơi lại từ đầu", "Mở lại bản trước đó" (chỉ khi `G9K.canRestore()`).
6. **Test:** thêm game vào `tests/player/game-saves.test.ts` (test cuối) và `tests/mobile/game-saves.test.mjs`; test của tài liệu 101; ảnh 390×844 và 1440×900.

Cài đặt của máy (âm thanh, 2D/3D, tắt Chip gợi ý) vẫn để ở localStorage, không đưa vào bản lưu.

### Từng game

Công sức chỉ tính phần bản lưu: **S** là đổi chỗ ghi và thêm nút; **M** là phải thêm dữ liệu hoặc sửa cách mở game; **L** là phải dựng lại trạng thái phức tạp.

| Game | Kiểu | Lưu gì | `progress` | Đang lưu | Công sức |
| --- | --- | --- | --- | --- | --- |
| `molecule-lab` | idle, nhiều buổi | cả bàn thí nghiệm, sổ | buổi × 100 + sao | **đã xong** | — |
| `pond-drop` | idle, nhiều giọt | cả giọt nước, sổ, bài báo | giọt × 100 + sao | **đã xong** (còn Chip gợi ý và sổ học tập) | — |
| `river-detective` | màn | sao từng vụ, vụ đang giải dở | tổng sao | **đã xong** (còn Chip gợi ý và sổ học tập) | — |
| `command-car` | màn | sao từng màn, chương trình đang ghép dở | tổng sao | **đã xong** (cả Chip gợi ý và sổ học tập) | — |
| `earth-pin` | màn | sao từng chuyến, nơi đã tới, lượt đang dở | sao × 100 + số nơi | **đã xong**, cả Chip gợi ý và sổ | — |
| `time-train` | màn, đường dài | sao từng ga, kỷ lục, toa đã gặp, chuyến đang dở | sao × 100 + số toa | **đã xong**, cả Chip gợi ý và sổ | — |
| `leaf-cell` | idle, nhiều lần phân chia | cả tế bào, sổ | lần chia × 100 + sao | localStorage | S |
| `carbon-chain` | idle, nhiều mẻ | cả mẻ, sổ | mẻ × 100 + sao | localStorage | S |
| `meal-journey` | nhiều chuyến | chuyến đang đi, sổ | chuyến × 100 + sao | localStorage | S |
| `heart-beat` | nhiều ngày | ngày đang chơi | ngày × 100 + sao | localStorage (nhạc để lại trên máy) | S |
| `nerve-path` | nhiều ngày | mạng dây, ngày | ngày × 100 + sao | localStorage | S |
| `pea-garden` | nhiều vụ | vườn, dòng thuần, sổ | vụ × 100 + sao | localStorage | S |
| `rice-field` | nhiều vụ | ruộng, hạt giống, dụng cụ | vụ × 100 + sao | localStorage | S |
| `immune-team`, `organ-tank`, `cell-patrol`, `chip-runner` | chặng, hành động | chặng xa nhất, kỷ lục, mầm bệnh đã gặp | chặng xa nhất | localStorage | S mỗi game |
| `chip-taxi-puzzle` | màn | sao từng màn, màn đang giải dở | tổng sao | cookie | M |
| `grid-reveal` | màn | kết quả từng tranh, tranh đang tô | số tranh xong | cookie | M |
| `forest-reveal` | màn | kết quả từng tranh | số tranh xong | cookie | M |
| `chain-fold` | màn | năng lượng tốt nhất từng màn | số màn xong | cookie | M |
| `bridge-builder` | màn | sao, điểm và bản vẽ từng màn, mẹo đã gặp | tổng sao | **đã xong**, cả Chip gợi ý và sổ | — |
| `chess-ladder` | bậc | bậc, thành tích, ván đang đấu | bậc đang mở | localStorage | M |
| `snow-maze` | màn trong một lượt | màn đang tới | số màn | chưa lưu | M, xem lại lượt tính điểm trước |
| `sudoku` | ván dài | bàn đang giải, số giây đã qua | bỏ trống (so theo giờ) | chưa lưu | M |
| `minesweeper` | ván ngắn, tính giờ | mức đã chọn | bỏ trống | chưa lưu | S |
| `merge-2048` | ván dài | bàn và điểm đang có | bỏ trống | chưa lưu | S |
| `chip-courier` | hành động, 3D | chặng, đồ đã mở | chặng | chưa rõ, mã đã đóng gói | L, phải tìm mã nguồn trước |
| `snow-plow` | hành động, chơi cùng | chưa có gì để lưu ngoài tên trong phòng | — | tên trong phòng, **không** đưa vào bản lưu | không cần |
| `snow-duel`, `tower-stack`, `star-raid` | ván đơn | — | — | — | không cần |
| `gomoku`, `mandarin-square-capturing`, `chess-3d`, `mental-math` | ván đơn hoặc ván dài | ván đang đánh với máy (cờ) | bỏ trống | — | chờ phiên chế độ 2 người xong |
| `memory-match`, `quick-tap`, `five-balls`, `snake`, `number-order` | đã ngừng | — | — | — | bỏ qua |

Cột "Lưu gì" của các game chưa làm được soạn từ mã nguồn, chưa chơi thử từng game; phiên làm game phải đối chiếu lại.

Hai điều phải giữ khi lưu ván đang chơi dở:

- **Game tính giờ** (`sudoku`, `minesweeper`): lưu cả số giây đã qua. Nếu không, đóng rồi mở lại sẽ có thời gian đẹp hơn.
- **Ván dài có điểm** (`merge-2048`): khi ván kết thúc thì ghi bản lưu trống ngay, để không mở lại bản cũ rồi ghi điểm lần nữa.

### Thứ tự đề nghị

1. `leaf-cell`, `carbon-chain`, `pea-garden`: cùng khuôn với `pond-drop`, làm nhanh, người chơi mất nhiều nhất khi đổi máy.
2. `rice-field`, `meal-journey`, `heart-beat`, `nerve-path`; rồi bốn game cơ thể dạng hành động.
3. `chip-taxi-puzzle`, `grid-reveal`, `forest-reveal`, `chain-fold`: viết hàm đọc cookie cũ.
4. `sudoku`, `merge-2048`, `chess-ladder`, `minesweeper`, `snow-maze`.
5. `chip-courier`, và các game cờ sau khi phiên chế độ 2 người gộp xong.

Các game cùng nhóm không đụng tệp của nhau, nên chạy song song được. Riêng `tests/player/game-saves.test.ts` và bảng này là chỗ dùng chung.

## 9. Trước khi bật trên trang thật

Migration phải được áp **trước** khi mã lên trang. Nếu mã lên trước, API trả 503; bản lưu vẫn nằm trên máy và tự gửi lên sau, người chơi không mất gì.

Chưa làm: dòng "Đang ở màn X" ngoài trang game. Bản lưu là khối kín nên trang không biết số màn; muốn có thì game phải khai riêng một con số.
