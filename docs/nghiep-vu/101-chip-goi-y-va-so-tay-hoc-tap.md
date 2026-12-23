# 101 · Chip gợi ý khi kẹt và Sổ tay học tập

Lập ngày 23/12/2026.

**Chủ dự án (23/12/2026):** "game này nếu game thủ xếp sai thì chip nên xuất hiện để hướng dẫn một cách khéo léo. Áp dụng cho tất cả các game9K đã code: Hãy lưu vào sổ tay học tập trong game và mang ra đồng bộ ra sổ tay học tập chung của game thủ." Sau đó: "cập nhật tính năng ghi sổ tay từ bên trong game ra game9K Portal thành một chuẩn quy ước chung, cập nhật vào source code SDK của game9K để các studio có thể có cách để gửi dữ liệu học tập."

Đợt 1 gồm phần nền, chuẩn chung cho studio và bản mẫu trên Chip Ghép Phân Tử. Kế hoạch cho các game còn lại ở mục 6.

## 1. Người chơi thấy gì

1. Sai lần đầu: game phản hồi nhẹ như cũ.
2. Sai lần hai cùng kiểu, ba lần liền bất kỳ kiểu nào, hoặc đứng yên lâu: Chip ló ra, nói một câu gợi mở.
3. Điều Chip vừa mách nằm trong sổ của game (tab "Chip mách").
4. Mục đó, cùng những chất và phản ứng người chơi tìm ra, tự vào **Sổ tay học tập** ở `/me/notebook`.

Luật cho câu của Chip: gợi để tự nghĩ, không nói thẳng đáp án; không chê, không đếm lỗi, không đếm ngược, không chấm đỏ, không thưởng. Bong bóng không đè vùng chơi, không chặn thao tác, không lấy focus. Nút × đóng gợi ý và kiểu gợi ý đó im tới lần mở game sau. Màn tạm dừng có nút tắt hẳn, dùng chung cho mọi game trên máy.

## 2. Các phần

| Phần | Ở đâu |
| --- | --- |
| Thư viện gợi ý và sổ trong game | `public/g/chip-coach.js` (cách gọi ghi ở đầu tệp) |
| Lệnh SDK `G9K.learn(id)` | `public/g/g9k.js`, gửi `{ type: 'g9k:learn', id }` |
| Chuẩn `g9k-notes.json` và bộ kiểm tra | `src/lib/learn/standard.ts` |
| Chữ đã duyệt, mỗi game một tệp | `src/data/learn/<mã game>.json` |
| Nhận mục khi đang chơi | `src/components/play/use-play-session.ts` → `keepNote()` trong `src/lib/learn/device.ts` |
| Trang sổ chung | `/me/notebook` (riêng tư, `noindex`), API đọc `GET /api/player/notes` |
| Lối vào | hàng nút ở `/gamification`, thẻ dưới sổ tay hành trình ở `/chip/station` |
| Công cụ cho studio | `/playground/test-game#study-notes`, bộ mẫu `kits/starter-html5/` |

## 3. Lưu và đồng bộ

- Trên máy: kho `meta` của IndexedDB, khoá `learn:<playerId>`. Khách chưa đăng nhập vẫn có sổ.
- Lên tài khoản: sự kiện `learn_note` `{ gameSlug, note }` đi qua outbox và `ingest_events` vào bảng `TrackEvent` sẵn có. **Không cần migration.** Gộp khách vào tài khoản đã chuyển sẵn bảng này (`merge_player`).
- Đăng nhập thì sổ trên máy đi theo. Đăng xuất thì sổ của tài khoản được xoá khỏi máy khi mọi thứ đã gửi xong.
- Hai máy gửi trùng một mục: lấy lần gặp đầu tiên. Không có XP.
- Không ghi lại lỗi của người chơi. Chỉ ghi mục nào họ đã gặp.

## 4. Chuẩn sổ tay học tập Game9K, phiên bản 1

Dùng chung cho game tự làm và game của studio. Studio không bắt buộc phải có.

**Tệp `g9k-notes.json`** đặt cạnh `index.html`:

```json
{ "version": 1, "notes": [ {
  "id": "vitamin-c", "kind": "found",
  "title": { "vi": "Cam và chanh có vitamin C", "en": "Oranges and limes have vitamin C" },
  "text": { "vi": "Cơ thể người không tự tạo ra vitamin C, nên ta lấy nó từ rau quả.", "en": "The human body cannot make vitamin C, so we get it from fruit and vegetables." },
  "source": "NIH Office of Dietary Supplements, Vitamin C"
} ] }
```

| Trường | Bắt buộc | Quy ước |
| --- | --- | --- |
| `id` | có | `a-z`, `0-9`, gạch nối, dài nhất 40 ký tự, không trùng. Đã lên kệ thì không đổi |
| `kind` | có | `tip`: mẹo khi kẹt. `found`: điều người chơi tìm ra |
| `title`, `text` | có | đủ `vi` và `en`; tối đa 80 và 500 ký tự; chữ thường, không link, không HTML |
| `formula` | không | công thức viết thẳng: `2H2O → 2H2 + O2`; trang tự hạ chỉ số |
| `care` | không | câu an toàn, `vi` và `en` |
| `source` | nên có | nguồn cho người duyệt, không hiện cho người chơi |

Tối đa 60 mục một game. Từ "ung thư" không được dùng trong tệp này (luật 02), kể cả khi sổ khoa học riêng của game có nói.

**Trong game:** `if (window.G9K && G9K.learn) G9K.learn('vitamin-c');` lúc người chơi vừa gặp điều đó. Gọi lại nhiều lần không sao.

**Vì sao chỉ gửi mã:** khung game của studio có thể đổi bất cứ lúc nào sau khi duyệt. Nếu trang hiện chữ do khung gửi lên, trẻ em có thể đọc phải chữ chưa ai duyệt. Vì vậy trang chỉ hiện bản đã duyệt nằm trong kho mã của Game9K. Mã không có trong bản đã duyệt thì bị bỏ qua; game vẫn chạy bình thường.

**Quy trình duyệt cho game của studio:**

1. Studio kiểm tra tệp ở `/playground/test-game#study-notes`, rồi gửi game như thường.
2. Người duyệt lấy tệp `g9k-notes.json` từ bản game, đọc từng câu, tra nguồn.
3. Chạy `node --import tsx tools/learn/import-notes.mts <st-mã game> <tệp>`. Lệnh báo lỗi chuẩn, in mọi câu ra để đọc, rồi ghi `src/data/learn/<st-mã game>.json`.
4. Gộp PR là duyệt. Studio sửa tệp thì làm lại từ bước 2.

**Chưa làm:** nộp và duyệt tệp ngay trong trang studio và trang quản trị. Cách trên cần một PR cho mỗi game, đủ dùng khi số game còn ít. Muốn tự động hơn thì cần một bảng mới và một màn duyệt.

**Đổi chuẩn:** thêm trường không bắt buộc thì giữ `version: 1`. Đổi nghĩa hay bỏ trường thì lên `version: 2` và nhận cả hai.

## 5. Bản mẫu: Chip Ghép Phân Tử

| Lỗi hay gặp | Khi nào Chip nói | Câu gợi ý |
| --- | --- | --- |
| Thừa tay | kéo vào nguyên tử đã hết tay, lần 2 | "O chỉ có 2 tay thôi. Thử đếm tay của C xem còn mấy?" |
| Thiếu liên kết | đủ nguyên tử mà còn tay rảnh, sau 9 giây | "Hai bạn vẫn còn tay rảnh. Nắm thêm một tay nữa với nhau được không nhỉ?" |
| Bỏ dở trên bàn | không làm gì 25 giây | "Còn tay nào đang rảnh nhỉ? Tìm cho tay đó một người bạn nhé." |
| Chất không có trong sổ | lần 2 | "Cụm này nắm đủ tay rồi, chỉ là sổ chưa có. Xem các thẻ chất: chất bạn muốn cần mấy nguyên tử mỗi loại?" |
| Bàn quá đầy | lần 2 | "Bàn chật rồi. Phân tử nhỏ nhất ở đây chỉ cần hai nguyên tử thôi đấy." |
| Cân bằng mãi chưa xong | sau 40 giây, rồi 70 giây | "Thử lo riêng Cl trước, xong rồi mới sang nguyên tố khác." |
| Quá tay khi trung hoà | lần 2 | "Lúc gần trung hoà, mỗi giọt mạnh lắm. Chuyển sang nhỏ từng giọt sớm hơn một chút thử nhé?" |
| Xếp sai kim loại | lần 2 | "Tìm ống im lặng nhất trước, ống đó đứng cuối. Rồi so ba ống còn lại." |

Chip đứng đúng chỗ thẻ nhiệm vụ và thẻ đó tạm ẩn, nên các nguyên tử không bị che. Có 11 mục mẹo, 8 chất và 13 phản ứng. Nguồn ở [81b](81b-nguon-khoa-hoc-ghep-phan-tu.md) §7, chờ tiến sĩ xác nhận.

## 6. Kế hoạch cho các game còn lại

**Các câu dưới đây là bản nháp**, soạn từ mô tả game và tài liệu, chưa chơi thử từng game. Phiên làm game phải đối chiếu với luật chơi thật, tra nguồn, rồi mới đưa vào.

### Việc của mỗi phiên

1. Viết `public/g/<thư mục>/notes.js` (hoặc `public/g/<tên>-notes.js` với game một trang) theo mẫu của molecule-lab: `tips` và nếu có sổ riêng thì `found`. Game đã có sổ khoa học thì lấy `found` từ chữ có sẵn.
2. Nạp `chip-coach.js` sau `shell.js`. Tìm chỗ cho Chip không đè vùng chơi (`slot`). Chỉ dùng góc màn hình khi không còn cách khác.
3. Nối `miss`, `wait`, `good`. Game hành động nhanh thì **không nói giữa lúc đang chạy**: dồn sang màn kết thúc hay lúc nghỉ.
4. Thêm tab "Chip mách" vào sổ của game (`coach.list`). Game chưa có sổ thì đặt nút mở sổ ở màn chờ và màn kết thúc. Thêm `coach.toggle()` vào chỗ tạm dừng.
5. Chạy `node --import tsx tools/learn/build-notes.mts`. Tệp sinh ra tách theo game nên các phiên song song không đụng nhau.
6. Test như `tests/player/study-notebook.test.ts` và `tests/mobile/study-notebook.test.mjs`, ảnh 390×844 và 1440×900.

### Game khoa học

| Game | Lỗi thường gặp | Gợi ý mẫu |
| --- | --- | --- |
| `carbon-chain` | nối quá bốn liên kết; ghép hai chất không ra polymer; chọn sai vật liệu | "Carbon này đang nắm mấy tay rồi nhỉ?" · "Hai đầu mạch có nhóm nào bắt tay được với nhau không?" · "Món đồ này cần dẻo, cần bền hay cần chịu nóng?" |
| `leaf-cell` | xây thêm chỗ không nghẽn; đêm hết đường | "Xưởng nào đang chờ nguyên liệu? Nới ở đó trước xem." · "Đêm không có ánh sáng, tế bào sống nhờ thứ cất từ ban ngày." |
| `pea-garden` | đoán tỉ lệ lệch; nhầm kiểu hình với kiểu gene | "Mỗi cây bố mẹ góp một gene. Thử vẽ bốn ô ra xem." · "Hai cây trông giống nhau, gene bên trong có chắc giống không?" |
| `pond-drop` | nuôi thợ săn khi thiếu mồi; chọn môi trường không hợp | "Thợ săn này ăn ai? Bạn ấy còn đủ đông không?" · "Nước thế nào thì nhóm này lớn nhanh?" |
| `rice-field` | đọc nhầm màu lá; mực nước sai lúc | "Lá già vàng trước hay lá non vàng trước?" · "Giai đoạn này lúa cần nhiều nước hay cần ruộng ráo?" |
| `meal-journey` | nhỏ sai enzyme; thiếu nhóm chất | "Enzyme này cắt loại chất nào?" · "Bữa này còn thiếu nhóm nào trong năm nhóm?" |
| `heart-beat` | tăng nhịp mà mô vẫn thiếu O₂; bỏ quên cơ quan | "Máu chạy nhanh rồi, vậy chỗ nào đang nghẽn?" · "Đang chạy thì cơ quan nào cần nhiều O₂ nhất?" |
| `nerve-path` | đường vòng; bọc myelin sai chỗ | "Phản xạ rút tay có cần hỏi não trước không?" · "Đoạn dài nhất mà được bọc thì tín hiệu lợi bao nhiêu?" |
| `immune-team` | đuổi vi khuẩn chưa dán nhãn | "Bạn nào đã được kháng thể dán nhãn thì dễ bắt hơn." |
| `organ-tank` | bỏ trống đường vào; không gọi hàng phòng thủ | "Cơ quan này có lớp phòng thủ riêng. Đã gọi chưa nhỉ?" |
| `cell-patrol` | cử sai đội khi khối tế bào lạ giấu thẻ | "Khối này giấu thẻ rồi. Đội nào nhận ra được kẻ không đeo thẻ?" |
| `chip-runner` | để khiên tắt; phóng kháng thể sai lúc | "Kháng thể dán vào mầm bệnh, bạch cầu lo phần còn lại." |
| `river-detective` | chở quá cân; để hai bạn kỵ nhau lại một bờ | "Trước khi đò rời bến, nhìn lại những ai còn ở bờ." · "Chuyến về có thể chở ai đó quay lại không?" |
| `chain-fold` | hạt cam phơi ra ngoài | "Hạt cam sợ nước. Chỗ nào nhiều hàng xóm nhất thì khô nhất?" |

Năm game về cơ thể (`immune-team`, `organ-tank`, `cell-patrol`, `chip-runner`, `heart-beat`) và `meal-journey`, `nerve-path`: tệp notes dùng "khối tế bào lạ", và trang sổ tự thêm câu "Game là kiến thức phổ thông, không phải lời khuyên y tế."

### Game suy luận và chiến thuật

Mẹo chiến thuật cũng là một mục sổ (`tip`).

| Game | Lỗi thường gặp | Gợi ý mẫu |
| --- | --- | --- |
| `sudoku` | điền số đã có trong hàng, cột, khối; kẹt lâu | "Hàng, cột, khối của ô này đã có số nào?" · "Tìm một số xuất hiện nhiều nhất, xem khối nào còn thiếu nó." |
| `minesweeper` | mở trúng mìn khi còn đường suy luận | "Số 1 này chạm mấy ô chưa mở? Nếu chỉ một thì sao?" |
| `grid-reveal` | tô sai ô; đoán | "Bắt đầu ở hàng có số lớn nhất. Dồn trái, dồn phải, ô nào luôn được tô?" |
| `merge-2048` | số lớn trôi ra giữa bàn | "Giữ ô lớn nhất ở một góc thử xem." · "Có hướng nào bạn hạn chế vuốt không?" |
| `gomoku` | bỏ qua ba quân hở của máy | "Máy đang có mấy quân liền mà hai đầu còn trống?" |
| `mandarin-square-capturing` | rải xong không ăn được | "Đếm trước xem quân cuối rơi ở ô nào." |
| `chess-3d`, `chess-ladder` | để quân không được bảo vệ | "Trước khi đi, quân nào của bạn đang đứng một mình?" · "Nước vừa rồi của đối thủ đe doạ ai?" Chỉ nói ở chế độ dễ hoặc sau ván |
| `chip-taxi-puzzle` | đi vòng quanh | "Xe nào chắn ngay trước taxi? Nó cần mấy ô để tránh?" Đã có gợi ý riêng, chỉ thêm mục sổ |
| `mental-math` | sai cùng một dạng phép tính | "Tách số này thành tròn chục rồi cộng phần lẻ thử xem." Nói ở màn kết thúc |
| `forest-reveal` | hiếm khi sai | chỉ gợi ý khi tìm trái tim lâu: "Nhìn chỗ hoa văn hơi khác một chút." Mục sổ: loài vật vừa hiện ra |

### Game hành động

`snow-plow`, `snow-duel`, `snow-maze`, `tower-stack`, `star-raid`, `chip-courier`: Chip chỉ nói ở màn kết thúc, mỗi lượt nhiều nhất một câu. Ví dụ:

- `snow-duel`: "Gió đang thổi về phía nào? Bù góc theo gió thử xem."
- `tower-stack`: "Thả lúc cần cẩu gần đổi chiều, nó chậm hơn đấy."
- `snow-maze`: "Đi sát một bên tường, mê cung liền mạch nào cũng ra được."

Không ép có mục sổ khi game không dạy điều gì thật. Năm game đã ngừng (`memory-match`, `quick-tap`, `five-balls`, `snake`, `number-order`) thì bỏ qua.

### Thứ tự đề nghị

1. `carbon-chain`, `pea-garden`, `river-detective`, `sudoku`: lỗi rõ, gợi ý có ích nhất.
2. `leaf-cell`, `rice-field`, `meal-journey`, `heart-beat`, `nerve-path`, `pond-drop`, `chain-fold`.
3. `minesweeper`, `grid-reveal`, `merge-2048`, `gomoku`, `mandarin-square-capturing`, cờ vua, `mental-math`.
4. Bốn game cơ thể dạng hành động, rồi nhóm hành động.
