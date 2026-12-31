# 162 · Điều ước và quà tặng trong gia đình (đề xuất, CHƯA duyệt)

Ngày: 31/12/2026. Nhánh: `claude/dieu-uoc-va-qua-tang`. Trạng thái: **đề xuất chờ chủ dự án duyệt**. Chưa có mã, chưa có migration, chưa nhận tiền.

Chủ dự án, 31/12/2026: chọn "vật phẩm trong game" làm hướng doanh thu cần thiết kế trước cho hồ sơ gọi vốn, và nói "làm tiếp", "làm tất cả". Các chi tiết dưới đây là đề xuất của trợ lý trong cuộc trò chuyện, **chủ dự án chưa duyệt từng điểm**.

Luật gốc liên quan:

- `docs/quy-tac/01-san-pham.md`: P2, P6.
- `docs/quy-tac/02-noi-dung-an-toan.md`: A2, A3, A5, A7 (luật an toàn, không nới).
- `docs/quy-tac/03-hanh-trinh-va-thien-van.md`: "Thứ đã mở không bao giờ khoá lại. Không mở khoá bằng tiền, không may rủi."
- `docs/quy-tac/04-nhom-va-choi-cung.md`: N2–N5, N9, N10.
- `docs/nghiep-vu/44-he-vat-pham-chip.md` mục 2 và 4.4; `06-nhom-gia-dinh.md`; `34-trang-ung-ho.md`; `45-nuoi-chip.md`; `47-luat-du-lieu-ca-nhan-2026.md`; `48-khoanh-khac-nhom.md`.
- Danh mục vật phẩm trả phí: `161-danh-muc-24-vat-pham-tra-phi.md` (phiên khác viết; tài liệu này không lặp lại danh mục).
- Skill: `game9k-player-delight`.

## 1. Tóm tắt

- **Điều ước:** con chọn một món đồ trang trí và gửi cho ba mẹ kèm một câu soạn sẵn. Ba mẹ tự mở Phòng phụ huynh mới thấy. Ba mẹ đặt một mục tiêu từ danh sách có sẵn; con đạt thì mở quà. Việc "xin" thành việc "cố gắng".
- **Quà tặng:** người lớn trong nhóm gia đình (ba mẹ, ông bà) tặng một món cho con cháu kèm một câu soạn sẵn. Nối vào hộp quà gia đình đã có (gửi game, tài liệu 06), không làm hộp thư mới.
- **Hai lớp:**
  - **Lớp A, không tiền.** Mọi thứ chạy được khi Game9K chưa nhận đồng nào. Phần lớn làm được trong luật hiện tại; phần "quà của nhà mình" cần chủ dự án quyết (mục 2, điểm 1).
  - **Lớp B, có tiền.** Chỉ mở khi có đơn vị thanh toán được cấp phép **và** chủ dự án sửa các luật nêu ở mục 2. Người lớn trả tiền; trẻ không bao giờ thấy giá hay nút trả tiền.
- **Chỉ đồ trang trí.** Không món nào vào game, vào XP hay vào bảng xếp hạng. Không may rủi, không đếm ngược, không thông báo đẩy.
- **Mọi con số trong tài liệu là đề xuất**, chưa có số liệu thật đứng sau.

## 2. Chỗ khác với luật đã duyệt, cần chủ dự án quyết

Tài liệu này **không coi luật nào là đã đổi**. Lớp A viết để vừa luật hiện tại nhiều nhất có thể. Mỗi điểm dưới đây cần chủ dự án trả lời trước khi làm mã.

| # | Luật đã duyệt | Đề xuất trong cuộc trò chuyện | Phương án khuyên |
| --- | --- | --- | --- |
| 1 | **Tài liệu 44 mục 2:** cấm "bán vật phẩm bằng tiền thật, tiền ảo, đổi chác, giao dịch giữa người chơi"; "không có API chuyển đồ". **Mục 4.4:** không có bảng "đã có món X", món tính lại từ số liệu. | Quà tặng giữa các thành viên; ba mẹ tặng khi con đạt mục tiêu. | **Không chuyển đồ.** Quà là một lần **cấp mới** cho người nhận: người tặng không mất gì, món không rời kho của ai, người nhận không chuyển tiếp, không đổi, không bán lại. 41 món của tài liệu 44 **giữ nguyên** cách nhận bằng công sức, không ai tặng được. Quà chỉ lấy từ một bộ riêng (mục 4.3). Dù vậy vẫn cần **một bảng ghi "đã được tặng"**, khác mục 4.4. Chủ dự án quyết: có cho ngoại lệ này không. Nếu không, lớp A chỉ còn điều ước theo điều kiện gốc của món (mục 4.2), vẫn chạy được. |
| 2 | **Tài liệu 44 mục 2, tài liệu 45 mục 7 (điều 5), luật 03:** không bán vật phẩm, "không mở khoá bằng tiền". **N4:** Plus chỉ bán đặc quyền và đồ trang trí, chỉ khi có đơn vị thanh toán được cấp phép. **Tài liệu 34:** hiện chưa nhận tiền. | Bán đồ trang trí lẻ, phụ huynh nạp tiền hoặc mua. | Hai luật đang nói khác nhau: N4 cho bán đồ trang trí, tài liệu 44 và luật 03 thì cấm. **Lớp B đứng chờ** cho tới khi (a) có đơn vị thanh toán được cấp phép và (b) chủ dự án sửa tài liệu 44, 45 và câu trong luật 03, ghi ngày. Khuyên: đồ trả phí là **bộ riêng** (tài liệu 161), không bao giờ đổi một món đang nhận bằng công sức thành món trả phí; mọi món trả phí chỉ là hình thức. Không "nạp tiền" thành số dư hay tiền ảo (mục 6.1). |
| 3 | **P6, N9, skill `game9k-player-delight`:** không áp lực, không câu doạ mất, không đếm ngược, không thông báo gây áp lực. | Trẻ gửi "điều ước", phụ huynh duyệt; đo "tỷ lệ điều ước được duyệt". | Điều ước có thể thành **trẻ vòi mua**. Khuyên: (a) điều ước không bao giờ tự tới ba mẹ bằng thông báo đẩy hay email, ba mẹ tự mở mới thấy; (b) giới hạn chống vòi ở mục 5; (c) con không thấy trạng thái "ba mẹ đã xem"; (d) ba mẹ tắt được cả tính năng; (e) ở lớp B, con **chỉ ước được món ba mẹ đã tự đặt lên "Kệ quà của nhà mình"**, mặc định kệ trống. "Tỷ lệ được duyệt" chỉ để quan sát, không là chỉ tiêu để tối ưu bằng lời nhắc. |
| 4 | Luật quảng cáo và bảo vệ người tiêu dùng với trẻ em: **chưa đọc văn bản**, repo chưa có ghi chép nào. | Trẻ thấy vật phẩm và gửi điều ước. | Coi mọi màn hình trẻ thấy về món trả phí là có thể bị xem như quảng cáo tới trẻ em. Khuyên: trẻ không thấy giá, không thấy nút mua, không thấy chữ "mua", "giảm giá", "mới về"; cửa hàng chỉ hiện ở tài khoản người lớn. Hỏi luật sư trước khi mở lớp B (mục 11). |
| 5 | **A7** (Luật 91/2025/QH15, Nghị định 356/2025/NĐ-CP), **tài liệu 47 khoảng cách K1, K2:** Game9K chưa có đồng ý của cha mẹ cho tài khoản trẻ em, chưa xác minh tuổi. | Lưu điều ước, mục tiêu, quà, hạn mức, báo cáo. | Điều ước là **dữ liệu mới về trẻ em** (sở thích, tiến độ). Lưu ít nhất có thể (mục 8), không gửi ra dịch vụ ngoài, không đo bằng công cụ ngoài. Tiến độ mục tiêu chỉ hiện cho ba mẹ khi con đã bật "Cho ba mẹ đồng hành" hoặc đã đồng ý ở màn xem trước. Khuyên: **không mở cho trẻ em trước khi K1 có trả lời của luật sư**; lớp B không mở khi K1, K2 còn treo. |
| 6 | **N10:** người dưới 18 chỉ gửi vào nhóm gia đình. **N2:** không ghép người lạ. | Ông bà, cha mẹ tặng; quà giữa các thành viên. | Điều ước và quà **chỉ tồn tại trong nhóm gia đình** (`kind = FAMILY`), cho mọi lứa tuổi, không có ở nhóm bạn. Phải đăng nhập và khai năm sinh. Ông bà muốn tặng thì vào nhóm bằng mã mời như mọi thành viên (N5); không có link quà cho người ngoài nhóm. |
| 7 | **Tài liệu 06, N9:** không chữ tự do, chỉ câu soạn sẵn. | Quà "kèm lời nhắn". | Lời nhắn là **mã câu soạn sẵn** (mục 7), cho cả trẻ lẫn người lớn. Máy chủ chỉ lưu mã, trang tự dịch 12 ngôn ngữ. Mục tiêu cũng chọn từ danh sách, không gõ. |
| 8 | **Luật 03:** thứ đã mở không bao giờ khoá lại. | Hoàn tiền (lớp B). | Hoàn tiền mà thu lại món của trẻ là khoá lại thứ đã mở. Khuyên: món đã mở thì **ở lại với trẻ** dù người lớn được hoàn tiền; chỉ huỷ được khi quà còn chưa mở (mục 9). Cần luật sư xem cùng luật bảo vệ người tiêu dùng. |
| 9 | **A2:** phần thưởng không phụ thuộc may rủi. **A5:** không mua để thắng. | Không khác luật. | Giữ nguyên: mọi món có tên và hình rõ trước khi ước, tặng hay mua; không gói bí mật; không món nào đi vào game. |

Việc ngoài phạm vi: tiền chỉ đi qua đơn vị thanh toán được cấp phép (N4). Tài liệu này không thiết kế chuyển khoản vào tài khoản cá nhân hay bất cứ đường nhận tiền nào khác.

## 3. Nối vào những gì đã có

| Đã có | Ở đâu | Dùng lại thế nào |
| --- | --- | --- |
| Nhóm gia đình, vai **ba mẹ** (`guardian`), con tự bật đồng hành (`guided`) | `FriendGroupMember`, `src/lib/friends/family.ts`, tài liệu 06 | Chỉ người có vai ba mẹ thấy điều ước. Không thêm khái niệm vai mới |
| Hộp quà gia đình: gửi game kèm 1 trong 4 câu (`TRY`, `TOGETHER`, `BEAT`, `RELAX`), tối đa 20 game mỗi người mỗi ngày | `FamilyGameGift`, `src/components/home/family-inbox.tsx`, `src/components/share/send-to-family.tsx` | Quà là món đồ hiện **cùng hộp** ở trang chủ người nhận, cùng kiểu thẻ. Không sửa bảng `FamilyGameGift` |
| Phòng phụ huynh | `parent-room.tsx` ở `/family/[id]`, `/parents` | Thêm một thẻ "Điều ước của con". Không trang mới cho phụ huynh ở lớp A |
| Garage của Chip: bấm món chưa có thì **xem thử**, hiện điều kiện và thanh tiến độ | `/chip/garage`, `src/lib/chip-items/` | Nút "Ước món này" nằm ngay trong tấm xem thử. `ownedIds(facts)` hợp thêm các món đã được tặng |
| Khoảnh khắc: xem trước rồi mới gửi, người gửi không thấy ai đã xem | Tài liệu 48, N9 | Cùng nguyên tắc cho điều ước và quà |
| Góc gia đình kiểu cũ (`FamilyLink`, `FamilySuggestion`) | `docs/gamification-xp-hp.md` mục 4 | **Không dùng.** Chỉ học một ý: con được bỏ qua gợi ý của ba mẹ mà không bị phạt |

## 4. Lớp A: không tiền

### 4.1 Luồng điều ước

```
CON (đã đăng nhập, đã khai năm sinh, trong nhóm gia đình có ít nhất một ba mẹ)
  |
  | Garage của Chip -> bấm một món chưa có -> tấm "xem thử"
  v
[Ước món này]  (nút phụ, cạnh điều kiện nhận; không giá, không đồng hồ)
  |
  v
XEM TRƯỚC: hình món + chọn 1 trong 3 câu + "Ba mẹ sẽ thấy: tên món, câu con chọn"
  |-- [Để sau]  -> đóng, không lưu gì
  |-- [Gửi cho ba mẹ]
  v
ĐÃ ƯỚC  --------------------------------------------.
  |  (không thông báo đẩy, không email, không nhắc lại)   |
  v                                                      |
BA MẸ tự mở Phòng phụ huynh -> thẻ "Điều ước của con"     |
  |                                                      |
  |-- [Đặt mục tiêu] -> chọn 1 mục tiêu có sẵn -> xem trước -> [Gửi cho con]
  |        v
  |     CÓ MỤC TIÊU -> con làm -> máy chủ kiểm (hoặc ba mẹ tự đánh dấu)
  |        v
  |     ĐÃ ĐẠT -> con bấm [Mở quà] -> ĐÃ NHẬN (món ở lại mãi)
  |
  |-- [Để dịp khác] -> chọn 1 câu nhẹ nhàng -> ĐỂ DỊP KHÁC
  |
  '-- (ba mẹ không làm gì trong 30 ngày, đề xuất) -> ĐÃ NGHỈ, không phạt <-'

Bất cứ lúc nào: con [Thôi không ước nữa] -> ĐÃ RÚT.
Con tự đạt điều kiện gốc của món trước -> ĐÃ TỰ NHẬN (chỉ với món của tài liệu 44).
```

### 4.2 Hai loại món, hai cách đi

| Loại món | Mục tiêu là gì | Cần bảng mới không | Vừa luật hiện tại không |
| --- | --- | --- | --- |
| **Món của tài liệu 44** (41 món, nhận bằng công sức) | **Chính điều kiện gốc** của món (ví dụ "đạt cấp 3"). Ba mẹ không đổi được điều kiện, chỉ chọn một câu cổ vũ. Con đạt thì nhận như thường, điều ước tự đóng ở trạng thái "đã tự nhận" | Chỉ bảng điều ước | **Có.** Không ai cấp món cho ai |
| **Quà của nhà mình** (bộ riêng, xem 4.3) | Ba mẹ chọn một mục tiêu trong danh sách có sẵn (mục 4.4) | Bảng điều ước và bảng "đã được tặng" | **Cần chủ dự án quyết** (mục 2, điểm 1) |

### 4.3 "Quà của nhà mình" là những món nào

- Đề xuất: một nhóm nhỏ món đồ trang trí **chỉ nhận được qua gia đình**, lấy từ các món của tài liệu `161-danh-muc-24-vat-pham-tra-phi.md` mà chủ dự án đánh dấu "nhận được bằng mục tiêu gia đình". Số món và món nào: chủ dự án quyết.
- Lý do cần bộ riêng: nếu ba mẹ tặng được món của tài liệu 44 thì công sức của người chơi khác mất nghĩa, và mục 4.4 của tài liệu đó (không có gì để tự cấp) không còn đúng.
- Ở lớp A các món này **không có giá**. Khi lớp B mở, cùng món đó có thêm đường "người lớn tặng ngay"; đường mục tiêu **vẫn ở lại mãi**, để gia đình không trả tiền không kém đi (tài liệu 34: "người không ủng hộ không kém đi").

### 4.4 Mục tiêu có sẵn (đề xuất)

Nguyên tắc: thưởng cho **làm được** và thói quen tốt, không thưởng cho ngồi lâu. Không mục tiêu nào tính bằng phút chơi, chuỗi ngày liên tục hay hạng. Không mục tiêu nào có hạn chót.

| Mã | Câu con thấy | Ai kiểm |
| --- | --- | --- |
| `LEARN_3` | Chơi 3 game ở hàng "Học mà chơi" | Máy chủ |
| `NEW_3` | Thử 3 game con chưa chơi bao giờ | Máy chủ |
| `BEST_2` | Phá 2 kỷ lục của chính mình | Máy chủ |
| `TOGETHER_2` | Chơi cùng người nhà 2 ván | Máy chủ |
| `REST_5` | 5 ngày nghỉ đúng lúc Chip nhắc | Máy chủ (theo ngày, không cần liên tục) |
| `HOME_1` | Một việc ở nhà do ba mẹ và con tự hẹn | Ba mẹ bấm "Con đã làm xong" |

- Mục tiêu máy chủ kiểm chỉ đếm **từ lúc đặt**, bằng số liệu đã có (lượt chơi, kỷ lục, phòng chơi). Giới hạn giờ của người dưới 18 (60 phút mỗi game, 180 phút mỗi ngày) và giới hạn của ba mẹ vẫn áp dụng; mục tiêu không bao giờ nới giờ.
- `HOME_1` không lưu nội dung việc nhà: Game9K không biết đó là việc gì.
- Ba mẹ đổi mục tiêu sang một mục **dễ hơn** được; không đổi sang khó hơn khi con đang làm (đề xuất).

### 4.5 Luồng quà tặng

```
NGƯỜI LỚN trong nhóm gia đình (từ 18 tuổi theo năm sinh đã khai)
  |
  | Trang nhóm gia đình -> tên người nhận -> [Tặng quà]
  v
CHỌN MÓN (lớp A: món "Quà của nhà mình" kèm mục tiêu; lớp B: thêm món trả phí)
  v
CHỌN 1 CÂU soạn sẵn
  v
XEM TRƯỚC: đúng thẻ người nhận sẽ thấy  --[Quay lại]--> sửa
  |
  |-- lớp A: [Gửi quà kèm mục tiêu] ----------------------.
  |-- lớp B: [Tiếp tục] -> màn trả tiền của đơn vị thanh toán -> thành công
  v                                                        v
QUÀ ĐANG CHỜ ở hộp quà gia đình của người nhận (trang chủ, cùng chỗ game được gửi)
  v
Người nhận bấm [Mở quà] -> ĐÃ MỞ -> món vào Garage, ở lại mãi
  v
Người tặng thấy "Đã mở" (như "Đã chơi" của quà game hiện có)
```

- **Không bao giờ tự gửi.** Không quà theo lịch, không "tặng lại như tháng trước", không gợi ý "hôm nay tặng gì".
- **Con tặng người lớn:** ở lớp A con chỉ gửi game như hiện nay. Con không tặng món đồ, vì con không cấp được món cho ai và không trả tiền.
- **Người lớn tặng người lớn:** được, cùng luồng.
- **Người lớn không có vai ba mẹ tặng người dưới 18** (ông bà, cô bác): được, nhưng ba mẹ thấy mọi quà trong Phòng phụ huynh và có công tắc "Chỉ ba mẹ tặng quà cho con" (mặc định tắt, đề xuất).
- Quà không mở thì **không hết hạn**. Không dòng "quà sắp mất".

## 5. Giới hạn chống vòi (con số là đề xuất)

| Giới hạn | Đề xuất | Vì sao |
| --- | --- | --- |
| Điều ước đang mở mỗi con | Tối đa **2** | Ít để ba mẹ đọc hết; con phải chọn |
| Điều ước mới | Tối đa **1 mỗi tuần** mỗi con | Không thành thói quen xin mỗi ngày |
| Ước lại cùng một món sau "để dịp khác" | Sau **30 ngày** | Không hỏi đi hỏi lại |
| Nhắc ba mẹ | **Không có nút nhắc.** Không thông báo đẩy, không email, không huy hiệu đỏ đếm số | P6, N10 |
| Chỗ ba mẹ thấy | Chỉ một thẻ trong Phòng phụ huynh, một chấm nhỏ không số ở lối vào phòng | Ba mẹ chủ động |
| Con thấy gì về phía ba mẹ | Không thấy "đã xem", không thấy ai trong hai ba mẹ đã trả lời | Không tạo cớ giục |
| Tắt tính năng | Ba mẹ tắt "Điều ước" cho từng con; con thấy nút ước biến mất, không dòng giải thích lỗi | Quyền của ba mẹ |
| Con tắt | Con tự rút điều ước bất cứ lúc nào | Tự quyết |
| Chỗ đặt nút ước | Chỉ trong tấm xem thử ở Garage. Không ở trang chủ, trang chơi, thẻ kết quả, Điện thoại của Chip | P2: game đi trước |
| Chip | Chip **không** gợi ý ước, không nhắc món, không nói về quà chưa mở ngoài hộp quà | P15 |

## 6. Lớp B: có tiền (chỉ khi đủ hai điều kiện ở mục 2, điểm 2)

### 6.1 Nguyên tắc

- **Ai trả tiền:** chỉ tài khoản người lớn (từ 18 tuổi theo năm sinh đã khai) trong nhóm gia đình. Ghi chú: năm sinh hiện là tự khai (tài liệu 47, K2); đơn vị thanh toán mới là nơi xác nhận người trả.
- **Mua từng món, giá ghi bằng đồng.** Không ví, không số dư, không "xu", không gói nạp, không tặng thêm khi nạp nhiều. Lý do: tiền ảo che giá thật và gần luật A3; số dư còn thừa thúc người ta mua tiếp.
- **Không lưu thẻ ở Game9K.** Mọi thông tin thanh toán nằm ở đơn vị thanh toán.
- **Trẻ không bao giờ thấy:** giá, nút trả tiền, chữ "mua", nhãn "giảm giá", "mới", "bán chạy", số người đã mua. Máy chủ không gửi trường giá cho tài khoản dưới 18 và cho khách.
- **Không khuyến mãi có hạn, không đếm ngược, không số lượng có hạn, không gói bí mật** (A2, P6).
- **Kệ quà của nhà mình:** ba mẹ tự chọn những món trả phí con được thấy và được ước. Mặc định trống. Kệ trống thì con chỉ thấy món nhận bằng công sức.

### 6.2 Thêm gì vào hai luồng

| Chỗ | Lớp A | Lớp B thêm |
| --- | --- | --- |
| Thẻ "Điều ước của con" | Đặt mục tiêu · Để dịp khác | Thêm **"Tặng ngay"** (nút phụ, đứng sau "Đặt mục tiêu"). "Đặt mục tiêu" vẫn là nút chính |
| Mục tiêu đã đạt | Con mở quà | Với món trả phí ba mẹ chọn "tặng khi con đạt": ba mẹ trả tiền **lúc đặt mục tiêu**, quà giữ ở trạng thái chờ; con đạt thì mở. Không trừ tiền tự động về sau |
| Tặng quà | Món kèm mục tiêu | Món trả phí, trả xong là quà tới hộp quà |

### 6.3 Hạn mức chi theo tháng (đề xuất)

- Mỗi nhóm gia đình có **một hạn mức chung mỗi tháng**, tính trên mọi quà tặng cho người dưới 18 trong nhóm, ai trả cũng tính.
- Ba mẹ chọn một trong vài mức có sẵn; **mặc định là mức thấp nhất**. Các mức và trần hệ thống: chủ dự án quyết sau khi có giá ở tài liệu 161; tài liệu này không đặt con số tiền.
- Chạm hạn mức: người lớn thấy "Tháng này nhà mình đã tặng đủ hạn mức. Tháng sau tặng tiếp được." Con không thấy gì.
- Nâng hạn mức có hiệu lực **từ tháng sau** (đề xuất), hạ thì có hiệu lực ngay. Không có nút "vượt hạn mức lần này".
- Hai ba mẹ đặt khác nhau thì lấy **số nhỏ hơn**, như giới hạn giờ ở tài liệu 06.

### 6.4 Báo cáo cho phụ huynh

| Gì | Khi nào | Ở đâu |
| --- | --- | --- |
| Biên nhận từng lần trả | Ngay sau khi trả | Email của người trả và trang "Quà đã tặng" |
| "Quà đã tặng": món, người nhận, ngày, số tiền, ai tặng | Luôn xem được | Phòng phụ huynh. Người lớn không có vai ba mẹ chỉ thấy quà của chính mình |
| Tổng kết tháng | Đầu tháng, **chỉ khi ba mẹ tự bật** | Email của ba mẹ |
| Đã dùng bao nhiêu hạn mức | Luôn xem được | Cạnh hạn mức |

Email tổng kết chỉ có số liệu đã chi. Không gợi ý món, không "con đang ước món này".

## 7. Màn hình và câu chữ mẫu

Mọi câu qua i18n, đủ 12 ngôn ngữ. Linh vật viết "Chip". Không câu nào có "sắp mất", "chỉ còn", "đừng bỏ lỡ", "nhanh lên".

### 7.1 Con thấy

| Màn | Tả bằng chữ |
| --- | --- |
| Tấm xem thử ở Garage | Như hiện nay (hình món trên Chip hoặc tàu, điều kiện, thanh tiến độ). Thêm một nút phụ "Ước món này" dưới điều kiện. Điện thoại 390×844: nút rộng hết tấm, cao 44 px. Không có ở món con đã có |
| Xem trước điều ước | Hình món, ba câu để chọn (mỗi câu một nút cùng cỡ), dòng "Ba mẹ sẽ thấy: tên món và câu con chọn.", hai nút cùng cỡ "Gửi cho ba mẹ" và "Để sau" |
| "Điều ước của mình" | Một khối nhỏ đầu Garage, tối đa 2 thẻ: hình món, trạng thái bằng chữ, thanh tiến độ khi có mục tiêu, nút "Thôi không ước nữa" |
| Hộp quà gia đình | Thẻ quà cạnh game được gửi: biệt danh người tặng, câu soạn sẵn, hình món, nút "Mở quà" |
| Mở quà | Hình món lớn, Chip mừng (tôn trọng giảm chuyển động), hai nút "Mặc thử ngay" và "Để sau". Không pháo hoa kiểu trúng thưởng, không chữ "may mắn" |

| Mã | Câu con chọn khi ước |
| --- | --- |
| `WISH_LIKE` | "Con thích món này." |
| `WISH_TRY` | "Con muốn cố gắng để có món này." |
| `WISH_PLAN` | "Mình cùng chọn một mục tiêu nhé?" |

| Trạng thái | Câu con thấy |
| --- | --- |
| Đã ước | "Đã gửi cho ba mẹ. Trong lúc chờ, con vẫn nhận được món này bằng cách: {điều kiện gốc}." (chỉ khi món có điều kiện gốc) |
| Có mục tiêu | "Nhà mình có mục tiêu rồi: {mục tiêu}. Xong {x}/{y}." |
| Đã đạt | "Con làm được rồi! Mở quà nhé." |
| Để dịp khác | "Món này để dịp khác nhé. Con chọn món khác lúc nào cũng được." |
| Đã nghỉ | "Điều ước này đã nghỉ. Con ước lại lúc nào cũng được." |
| Tính năng bị tắt | Không câu nào: nút ước không hiện |

Từ chối không ghi ai từ chối, không ghi lý do, không biểu tượng buồn, không màu đỏ.

### 7.2 Ba mẹ và người lớn thấy

| Màn | Tả bằng chữ |
| --- | --- |
| Thẻ "Điều ước của con" trong Phòng phụ huynh | Mỗi điều ước một hàng: biệt danh con, hình và tên món, câu con chọn, ngày gửi. Ba nút: "Đặt mục tiêu" (chính), "Để dịp khác", và ở lớp B "Tặng ngay". Dưới thẻ: công tắc "Điều ước" cho từng con, dòng "Game9K không nhắc lại. Ba mẹ trả lời lúc nào cũng được, hoặc không trả lời." |
| Chọn mục tiêu | Danh sách mục 4.4, mỗi mục một dòng kèm "Ai kiểm". Laptop 1440×900: danh sách bên trái, xem trước thẻ của con bên phải. Điện thoại: một cột, xem trước ở bước sau |
| Xem trước | Đúng thẻ con sẽ thấy. Nút "Gửi cho con" và "Quay lại" |
| Tặng quà | Chọn người nhận, chọn món, chọn câu, xem trước. Ở lớp B giá hiện cạnh tên món, cỡ chữ thường, và hiện lại một lần ở bước xác nhận cùng dòng hạn mức đã dùng |
| Quà đã tặng | Bảng: ngày, người nhận, món, trạng thái (đang chờ, đã mở), lớp B thêm số tiền |

| Mã | Câu người lớn gửi kèm |
| --- | --- |
| `GIFT_PROUD` | "Giỏi lắm, cố gắng thật rồi!" |
| `GIFT_LOVE` | "Thương nhiều!" |
| `GIFT_MISS` | "Nhớ nhiều, khi nào mình chơi cùng nhé!" |
| `GIFT_CHEER` | "Chúc mừng nhé!" |
| `GOAL_GO` | "Mình cùng đặt mục tiêu này nhé, cứ từ từ." |
| `LATER_KIND` | "Món này để dịp khác nhé." |

Câu không có đại từ xưng hô để ông bà, ba mẹ, cô bác đều dùng được và dịch được sang 12 ngôn ngữ.

## 8. Trạng thái và phác dữ liệu

### 8.1 Trạng thái điều ước

| Mã | Tên | Vào từ | Ra tới | Con thấy | Ba mẹ thấy |
| --- | --- | --- | --- | --- | --- |
| `OPEN` | Đã ước | Con gửi | `SEEN`, `WITHDRAWN`, `EARNED`, `RESTED` | "Đã gửi cho ba mẹ" | Hàng mới |
| `SEEN` | Phụ huynh đã thấy | Ba mẹ mở thẻ | `GOAL`, `LATER`, `RESTED`, `WITHDRAWN`, `EARNED` | **Vẫn là** "Đã gửi cho ba mẹ" | Hàng thường |
| `GOAL` | Đã đặt mục tiêu | Ba mẹ gửi mục tiêu | `REACHED`, `WITHDRAWN`, `LATER` | Mục tiêu và tiến độ | Tiến độ (khi con cho xem) |
| `REACHED` | Đã đạt, chờ mở | Máy chủ kiểm hoặc ba mẹ đánh dấu | `RECEIVED` | "Mở quà nhé" | "Con đã đạt" |
| `RECEIVED` | Đã nhận | Con mở quà | (cuối) | Món trong Garage | "Đã mở" |
| `EARNED` | Đã tự nhận | Con đạt điều kiện gốc | (cuối) | Món trong Garage | "Con tự nhận được rồi" |
| `LATER` | Đã từ chối nhẹ nhàng | Ba mẹ chọn "Để dịp khác" | (cuối) | "Để dịp khác nhé" | Ẩn sau 7 ngày (đề xuất) |
| `RESTED` | Hết hạn, không phạt | 30 ngày không có mục tiêu (đề xuất) | (cuối) | "Đã nghỉ" | Biến khỏi thẻ |
| `WITHDRAWN` | Con rút | Con bấm thôi | (cuối) | Biến mất | Biến khỏi thẻ |

Mục tiêu đang làm (`GOAL`) **không hết hạn**. Không trạng thái nào trừ XP, khoá món hay ghi "thất bại".

### 8.2 Trạng thái quà

| Mã | Nghĩa |
| --- | --- |
| `WAITING` | Đã gửi, người nhận chưa mở. Không hết hạn |
| `OPENED` | Đã mở, món ở lại mãi |
| `CANCELLED` | Người tặng huỷ khi quà chưa mở (lớp B: kèm hoàn tiền theo chính sách) |

### 8.3 Phác bảng (chỉ là phác, chưa viết SQL)

Khi được duyệt: **một tính năng, một migration** cho lớp A; lớp B là tính năng riêng, migration riêng. Test trên PGlite trước, áp Supabase một lần ở cuối, theo `CLAUDE.md`. Tên bảng và cột dưới đây là đề xuất.

| Bảng | Cột chính | Ghi chú |
| --- | --- | --- |
| `FamilyWish` (lớp A) | `id`, `groupId`, `childPlayerId`, `itemId` (mã món), `note` (mã câu), `state`, `goalCode`, `goalNeed`, `goalHave`, `goalSetAt`, `seenAt`, `createdAt`, `closedAt` | Không lưu ai trong hai ba mẹ đã trả lời ở chỗ con đọc được. Điều ước đã đóng tự xoá sau 90 ngày (đề xuất), để không giữ sở thích của trẻ lâu hơn cần |
| `FamilyItemGrant` (lớp A, nếu điểm 1 mục 2 được duyệt) | `id`, `playerId`, `itemId`, `source` (`WISH` hoặc `GIFT`), `fromPlayerId` (được để trống), `groupId` (được để trống), `note`, `state`, `createdAt`, `openedAt` | Gắn với **người chơi**, không gắn với tư cách thành viên, để rời nhóm không mất món (khác `FamilyGameGift` đang xoá theo thành viên). Một người một món một dòng. Không có cột giá |
| `FriendGroupMember` (thêm cột) | `wishesOff`, `giftsGuardianOnly` | Do ba mẹ đặt cho dòng của con |
| `FamilyPurchase` (lớp B) | `id`, `payerUserId`, `groupId`, `grantId`, `itemId`, `amountVnd`, `provider`, `providerRef`, `state`, `createdAt`, `refundedAt` | Không số thẻ, không thông tin thanh toán. Chỉ người trả và admin đọc |
| `FamilySpendLimit` (lớp B) | `groupId`, `monthlyVnd`, `setByPlayerId`, `effectiveFrom` | Lấy số nhỏ nhất đang có hiệu lực |

- `ownedIds(facts)` của tài liệu 44 thành "món tính từ số liệu **hợp với** món có dòng `FamilyItemGrant` đã mở". `cleanLoadout` giữ nguyên vai trò.
- Mọi lần ghi đi qua máy chủ, kiểm: cùng nhóm gia đình, người gửi mục tiêu có vai ba mẹ, người trả từ 18 tuổi, đúng giới hạn mục 5. RLS: con chỉ đọc điều ước của mình; ba mẹ chỉ đọc điều ước của con trong nhóm mình; thành viên khác không đọc được gì.
- Danh mục vẫn không có trường xác suất hay độ hiếm. Trường giá (lớp B) nằm ở bảng giá riêng phía máy chủ, không nằm trong `ItemDef` gửi về trình duyệt của trẻ.

## 9. Trường hợp biên

| Trường hợp | Xử lý đề xuất |
| --- | --- |
| **Ba mẹ rời nhóm hoặc bị mời ra** | Món con đã mở: giữ. Quà đang chờ của người đó: giữ, vẫn mở được, biệt danh người tặng đổi thành "Người nhà". Mục tiêu người đó đặt: vẫn chạy; mục tiêu `HOME_1` chuyển cho ba mẹ còn lại đánh dấu |
| **Nhóm không còn ai có vai ba mẹ** | Điều ước `OPEN`, `SEEN` chuyển `RESTED`. Nút ước ẩn cho tới khi có ba mẹ. Không báo lỗi cho con |
| **Con rời nhóm** | Điều ước đang mở trong nhóm đó đóng. Món đã mở giữ. Quà đang chờ giữ |
| **Con ở hai nhóm gia đình** | Mỗi điều ước gửi cho một nhóm do con chọn. Giới hạn 2 điều ước mở tính trên mọi nhóm |
| **Hai ba mẹ** | Cả hai thấy cùng thẻ. Người trả lời trước quyết; người kia thấy "Đã có mục tiêu" hoặc "Đã để dịp khác". Đã "để dịp khác" thì đóng với cả hai, con không gửi lại cho người còn lại |
| **Con đủ 18 tuổi** | Điều ước đang mở vẫn chạy tới khi đóng. Từ đó là người lớn: tặng được quà, ở lớp B tự trả tiền được; hạn mức gia đình thôi tính cho người này; công tắc của ba mẹ thôi áp dụng |
| **Người khai lại năm sinh** | Dùng luật đổi năm sinh đang có (30 ngày một lần). Quyền trả tiền tính theo năm sinh lúc bấm trả |
| **Ông bà ngoài nhóm** | Không tặng được. Lối đi: ba mẹ gửi mã mời nhóm gia đình (N5). Không link quà công khai, không tặng qua email |
| **Người nhận đã có món** | Màn chọn món ẩn món người nhận đã có; máy chủ kiểm lại lúc gửi và lúc trả tiền |
| **Hai người cùng tặng một món** | Người gửi sau thấy "Người nhà vừa tặng món này rồi." trước bước trả tiền. Nếu đã trả cùng lúc: tự hoàn lần sau |
| **Hoàn tiền (lớp B)** | Quà chưa mở: huỷ quà, hoàn theo chính sách. Quà đã mở: món ở lại với trẻ (luật 03); việc hoàn tiền do Game9K và người trả giải quyết, không đụng tới trẻ. Cần luật sư xem |
| **Trả tiền lỗi hoặc treo** | Quà chỉ tạo khi đơn vị thanh toán báo thành công về máy chủ. Con không thấy gì cho tới lúc đó |
| **Con dùng máy của ba mẹ đang đăng nhập** | Bước trả tiền luôn do đơn vị thanh toán xác nhận lại người trả. Game9K không lưu phương thức trả để bấm một chạm |
| **Xoá tài khoản** | Xoá điều ước, quà, dòng được tặng của người đó (tài liệu 47, K5). Ghi chép giao dịch giữ theo thời hạn luật kế toán yêu cầu: hỏi luật sư |
| **Khách, người chưa khai năm sinh** | Không thấy nút ước, không thấy cửa hàng. Garage vẫn xem được như hiện nay |
| **Game9K gỡ một món** | Món đã mở không mất (luật 03). Món chỉ thôi nhận mới; điều ước đang mở cho món đó chuyển `RESTED` |

## 10. Chỉ số đo

Tôn trọng A7: **không đo trẻ em bằng công cụ ngoài**. Microsoft Clarity không chạy ở trang gia đình, trang phụ huynh và với người dưới 18. Mọi số dưới đây là **số đếm gộp trên máy chủ**, không gắn với từng trẻ, không gửi ra ngoài.

| Chỉ số | Cách tính | Ghi chú |
| --- | --- | --- |
| Tỷ lệ điều ước được phụ huynh thấy | `SEEN` trở lên / tổng điều ước | Đo xem thẻ có ai mở không |
| Tỷ lệ điều ước có mục tiêu | `GOAL` trở lên / tổng | Chỉ số chính của lớp A |
| Tỷ lệ mục tiêu được hoàn thành | `REACHED` / `GOAL` | Thấp thì mục tiêu quá khó |
| Tỷ lệ "điều ước được duyệt" (lớp B) | Có mục tiêu hoặc được tặng / tổng | **Chỉ quan sát**, không đặt làm chỉ tiêu tăng |
| Tỷ lệ người trả tiền (lớp B) | Người lớn đã trả ít nhất một lần / người lớn trong nhóm gia đình đang hoạt động | Chỉ đếm tài khoản người lớn |
| Thời gian đến lần mua đầu (lớp B) | Từ ngày người lớn vào nhóm gia đình tới lần trả đầu | Chỉ tài khoản người lớn |
| **Chỉ số gác cổng** | Tỷ lệ ba mẹ tắt "Điều ước"; số điều ước mỗi con mỗi tuần; tỷ lệ "để dịp khác"; phút chơi của con trước và sau khi có mục tiêu (số gộp) | Tăng bất thường là dấu hiệu vòi hoặc chơi quá nhiều: dừng mở rộng, xem lại giới hạn mục 5 |

Chưa có số nền nào. Không đặt ngưỡng cho tới khi có ít nhất vài tuần số liệu thật của lớp A.

## 11. Câu hỏi cho luật sư

Tài liệu này không thay tư vấn pháp lý. Nối tiếp danh sách ở tài liệu 47 và các câu L1–L3 của tài liệu 48.

1. Trẻ gửi "điều ước" một món đồ cho cha mẹ trong nhóm kín: Game9K có đang "quảng cáo tới trẻ em" hay "xúi trẻ em đề nghị cha mẹ mua" theo luật quảng cáo và luật bảo vệ quyền lợi người tiêu dùng hiện hành không? Khác gì giữa món không tiền (lớp A) và món trả phí (lớp B)?
2. Bán đồ trang trí số trong một cổng game cho gia đình cần giấy phép hay điều kiện gì (trò chơi điện tử trên mạng theo Nghị định 147/2024, hoá đơn, thuế)? Mua từng món bằng đồng, không có tiền ảo hay số dư, có giảm nghĩa vụ nào không?
3. Lưu điều ước và tiến độ mục tiêu của trẻ có cần đồng ý của người đại diện, và đồng ý kép với trẻ từ đủ 7 tuổi, theo Luật 91/2025/QH15 Điều 24 và Nghị định 330/2026 Điều 60 không? Việc ba mẹ trong nhóm gia đình bật tính năng có được coi là sự đồng ý đó không, khi Game9K chưa xác minh quan hệ cha mẹ và con (tài liệu 47, K1, K2)?
4. Sở thích vật phẩm và tiến độ mục tiêu có là "dữ liệu theo dõi hành vi" nhạy cảm theo Nghị định 356/2025 Điều 4 khoản 1 điểm l không?
5. Người lớn mua quà cho trẻ rồi đòi hoàn tiền sau khi trẻ đã mở: luật cho quyền gì với nội dung số đã giao? Chính sách "món đã mở ở lại với trẻ" có được không?
6. Người dưới 18 tự khai 18 tuổi rồi trả tiền: giao dịch có vô hiệu không, Game9K phải hoàn thế nào, cần bước xác minh nào ngoài đơn vị thanh toán?
7. Quà từ người lớn không phải cha mẹ (ông bà, cô bác) cho trẻ có cần cha mẹ đồng ý trước không?
8. Ghi chép giao dịch phải giữ bao lâu, và có mâu thuẫn với quyền yêu cầu xoá dữ liệu (Nghị định 356/2025 Điều 5) không?
9. Email biên nhận và tổng kết tháng gửi phụ huynh: loại nào là bắt buộc, loại nào cần đồng ý riêng?

## 12. Chủ dự án cần quyết

1. Có cho **ngoại lệ với tài liệu 44** để người lớn trong nhóm gia đình **cấp mới** một món cho con cháu (không chuyển đồ, không đổi chác, cần một bảng "đã được tặng") không? Nếu không: lớp A chỉ làm điều ước theo điều kiện gốc.
2. Có làm **lớp A trước**, không tiền, và coi lớp B là việc sau không? (Khuyên: có.)
3. Lớp A có chờ luật sư trả lời K1 của tài liệu 47 rồi mới mở cho người dưới 18 không? (Khuyên: có; trong lúc chờ có thể thử với tài khoản người lớn trong nhóm gia đình.)
4. Bộ "Quà của nhà mình": những món nào của tài liệu 161 nhận được bằng mục tiêu gia đình, và đường mục tiêu có **ở lại mãi** khi lớp B mở không? (Khuyên: có.)
5. Danh sách mục tiêu ở mục 4.4: giữ, bớt hay thêm? Có giữ mục `HOME_1` (việc ở nhà, ba mẹ tự đánh dấu) không?
6. Các con số chống vòi ở mục 5: 2 điều ước mở, 1 điều ước mới mỗi tuần, 30 ngày mới ước lại, 30 ngày thì nghỉ.
7. Con có được thấy trạng thái "ba mẹ đã xem" không? (Khuyên: không.)
8. Người lớn không có vai ba mẹ có được tặng quà cho người dưới 18 không, và công tắc "Chỉ ba mẹ tặng quà cho con" mặc định bật hay tắt?
9. Lớp B: khi có đơn vị thanh toán được cấp phép, chủ dự án có sửa tài liệu 44 mục 2, tài liệu 45 và câu "không mở khoá bằng tiền" của luật 03 để cho bán **bộ đồ trang trí riêng** không? Sửa thì ghi ngày vào `docs/quy-tac/`.
10. Lớp B: mua từng món bằng đồng, **không ví, không số dư, không tiền ảo**? (Khuyên: có.)
11. Lớp B: trẻ chỉ ước được món trên "Kệ quà của nhà mình" do ba mẹ đặt, mặc định trống? (Khuyên: có.)
12. Lớp B: các mức hạn mức tháng, mức mặc định và trần hệ thống (chờ giá ở tài liệu 161).
13. Lớp B: chính sách hoàn tiền "món đã mở ở lại với trẻ" (sau khi luật sư xem).
14. Có gửi mục 11 cho luật sư cùng đợt với tài liệu 47 không?

## 13. Thứ tự làm đề xuất (sau khi duyệt)

| Bước | Việc | Cần gì |
| --- | --- | --- |
| 1 | Điều ước theo điều kiện gốc (mục 4.2, hàng đầu): nút ước, thẻ trong Phòng phụ huynh, câu cổ vũ | Một migration (`FamilyWish`, cột `wishesOff`), 12 ngôn ngữ, test PGlite, test điện thoại |
| 2 | "Quà của nhà mình" kèm mục tiêu, quà trong hộp quà gia đình | Quyết định 1, 4, 5; cùng migration với bước 1 nếu làm chung một tính năng |
| 3 | Số đếm gộp ở mục 10, xem vài tuần | Không công cụ ngoài |
| 4 | Lớp B | Đơn vị thanh toán được cấp phép, quyết định 9–13, trả lời của luật sư, sửa luật kèm ngày |

Chưa làm bước nào. Tài liệu này không kèm mã, test hay migration.
