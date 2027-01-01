# 161 · Danh mục 24 vật phẩm trả phí và nhận bằng công sức (đề xuất, CHƯA duyệt)

Ngày: 31/12/2026. Trạng thái: **đề xuất chờ chủ dự án duyệt.** Chưa có mã bán, chưa có hình. Báo giá có công tắc ở `/admin/prices`, mặc định tắt (mục 12).

Luật gốc liên quan:

- `docs/quy-tac/01-san-pham.md`: P2 (game đi trước), P6 (không mẹo thao túng), bảng tên mốc mùa lễ.
- `docs/quy-tac/02-noi-dung-an-toan.md`: A2, A3, A5, A6, A7, A8. **Không nới.**
- `docs/quy-tac/03-hanh-trinh-va-thien-van.md`: Nhà của Chip, "thứ đã mở không bao giờ khoá lại, không mở khoá bằng tiền".
- `docs/quy-tac/04-nhom-va-choi-cung.md`: N3, N4 (Game9K Plus), N8.
- `docs/nghiep-vu/44-he-vat-pham-chip.md` mục 2, `45-nuoi-chip.md` mục 7, `34-trang-ung-ho.md`, `04-nghiep-vu-giai-doan-2.md` mục F1.

Nguồn của đề xuất: cuộc trò chuyện ngày 31/12/2026. Chủ dự án chọn "vật phẩm trong game" làm hướng doanh thu cần thiết kế trước và nói "làm tiếp", "làm tất cả". Các chi tiết (hai loại tiền, khung giá, cơ cấu 24 món) là **trợ lý đề xuất**, chủ dự án chưa duyệt từng điểm. Tài liệu này gọi phần đó là "bản trong chat".

## 1. Tóm tắt

- **24 món mới**, đúng cơ cấu của bản trong chat: 8 trang phục và phụ kiện, 4 bạn đồng hành, 6 đồ trang trí nhà và vườn, 3 món cho nhóm, 3 huy hiệu không bán.
- **14 món bán, 10 món nhận bằng công sức.** Món bán chỉ để trang trí. Không món nào đi vào game, điểm, XP hay bảng xếp hạng.
- **Danh mục Garage hiện có giữ nguyên**: miễn phí, nhận bằng công sức, không đụng tới. Tài liệu 44 ghi 38 món; mã hiện có 41 món (thêm 3 món của Bộ khởi hành ngày 22/12/2026).
- **Bản khuyên dùng khác bản trong chat ở bốn chỗ lớn**: giá ghi thẳng bằng đồng (không "Xu"); mốc công sức dùng số liệu đã có (không "Sao"); không thẻ mùa có hạn; không tên bậc "hiếm".
- **Chưa làm được ngay.** Game9K chưa nhận tiền. Muốn bán phải có đơn vị thanh toán được cấp phép, câu trả lời của luật sư, và chủ dự án tự sửa các dòng luật ở mục 2.
- Mọi con số giá trong tài liệu là **ước lượng của người viết, chưa kiểm chứng với người dùng**, không lấy từ số liệu thị trường nào.

## 2. Chỗ khác với luật đã duyệt, cần chủ dự án quyết

Người viết **không coi luật nào là đã đổi**. Mỗi dòng dưới đây cần chủ dự án trả lời; khi đồng ý đổi thì chính chủ dự án sửa file luật và ghi ngày (README của `docs/quy-tac/`, mục 2). Luật an toàn ở file 02 không nới trong bất kỳ phương án nào.

| # | Luật đã duyệt nói gì | Bản trong chat nói gì | Phương án khuyên |
| --- | --- | --- | --- |
| K1 | Tài liệu 44 mục 2: cấm bán vật phẩm bằng tiền thật, tiền ảo; không trường giá, không tiền tệ; test chặn chữ `price`, `coin`, `trade`. Tài liệu 45 mục 7 điều 5: "Không bán gì bằng tiền thật", không đồ ăn, không vật phẩm. File 03: Nhà của Chip "không bán đồ ăn hay vật phẩm"; "Không mở khoá bằng tiền". | Bán trang phục, bạn đồng hành, đồ trang trí nhà và vườn. | N4 (file 04) cho Game9K Plus bán **đồ trang trí** khi có đơn vị thanh toán được cấp phép, nên có đường đi. Khuyên: lập **danh mục riêng** cho món bán, tách khỏi `src/lib/chip-items/`; danh mục Garage và test của nó không đổi. Vì món bán vẫn mặc lên Chip và đặt trong Nhà của Chip, chủ dự án cần sửa ba dòng trên thành "món của Garage không bán; món Plus là danh mục riêng, chỉ trang trí". Chưa sửa thì **không viết mã bán**. |
| K2 | Tài liệu 44 mục 2: không tiền tệ. A3: không token. | "Xu" mua bằng tiền thật, 1 Xu ≈ 100đ; gói 200 Xu 20.000đ, 550 Xu 50.000đ, 1.200 Xu 100.000đ, 2.600 Xu 200.000đ. | **Không dùng "Xu".** Ghi giá thẳng bằng đồng trên từng món. Lý do: tiền trung gian che giá thật; gói nạp lớn được thêm Xu là khuyến khích nạp nhiều; số dư lẻ khiến người mua phải nạp thêm; trẻ em khó hiểu mình đang tiêu bao nhiêu; và tiền ảo nạp bằng tiền thật kéo theo câu hỏi pháp lý riêng. "Xu" không phải crypto nên không chạm A3, nhưng vẫn là "tiền ảo" mà tài liệu 44 cấm. |
| K3 | Hệ hiện có dùng XP (có trần mỗi ngày), 9 cấp, 10 chặng Hành trình, chuỗi ngày, số game, kỷ lục, việc Chip nhờ. Điểm chỉ cấp ở máy chủ, không tin số do máy người chơi khai. | "Sao" kiếm bằng thói quen tốt: 10 Sao mỗi thói quen, tối đa 50 mỗi ngày. Món quý nhất chỉ đổi bằng Sao. | **Không thêm "Sao".** Sản phẩm hiện **không có tính năng ghi thói quen ngoài đời** (sức khoẻ, tài chính, môi trường…); thói quen tự khai thì máy chủ không kiểm được. Khuyên: mốc công sức dùng đúng các số đã có (cấp, chặng, số game, kỷ lục, việc Chip nhờ, chặng của nhóm). Năm "nhóm thói quen" chỉ giữ làm **chủ đề hình vẽ** của món. Ý "món quý nhất không mua được" giữ nguyên. **Sửa 1/1/2027 theo chủ dự án:** chấp nhận đơn vị điểm công sức quy từ các mốc, với điều kiện ở tài liệu 163 mục 4 và 8. |
| K4 | P6: không ép chuỗi ngày. Chuỗi hiện có 1 ngày nghỉ tự động mỗi tuần, không phạt khi đứt, không bán ngày nghỉ. N8: đã bỏ điểm danh tính cấp nhóm. Không ai thấy giờ chơi của người khác. | Chuỗi 7 ngày +50 Sao; cả nhà cùng hoàn thành +20 mỗi ngày. | Không thêm thưởng chuỗi mới. Món nào cần sự đều đặn thì dùng "chuỗi dài nhất" đã có (có ngày nghỉ). Không thưởng "cả nhà đủ mặt hằng ngày": dễ thành áp lực lên người vắng. Mốc của nhóm tính theo **chặng Hành trình của nhóm**, ai góp lúc nào cũng được. |
| K5 | P6 và skill `game9k-player-delight`: không đếm ngược ép buộc, không "chỉ còn", không "sắp mất". Tài liệu 44: đồ mùa luôn có đường nhận lại sau. | Thẻ mùa 30 ngày 50.000–80.000đ. Gói khởi đầu bán một lần. | **Không làm thẻ mùa có hạn**: trả tiền rồi phải chơi cho kịp hạn chính là đếm ngược. Thay bằng "bộ theo mùa" mua một lần, giữ mãi, quay lại mỗi năm (mục 6). Gói khởi đầu: mỗi tài khoản mua một lần, **không có hạn chót**, lúc nào cũng còn đó. |
| K6 | File 03: thứ đã mở không bao giờ khoá lại. Tài liệu 04 mục F1: thử giá Plus 29.000–49.000đ mỗi tháng, không bán ngày nghỉ chuỗi. N4: Plus không khoá chơi cùng. | Gói gia đình theo tháng 100.000–150.000đ cho 4–6 người. | Món đã mua **giữ mãi**, kể cả khi ngừng gói tháng. Gói tháng (nếu có) chỉ gồm đặc quyền của N4 (phòng lớn hơn, xem lại…), không "cho thuê" vật phẩm. Hai khung giá tháng đang lệch nhau; chủ dự án chọn một (câu 6 mục 10). |
| K7 | Tài liệu 44 mục 2: không có hạng hiếm; câu chữ không có "hiếm", "may mắn", "chỉ còn"; test chặn `rare`, `rarity`, `legendary`. | Ba bậc: Thường, Hiếm, Huyền thoại; "huy hiệu huyền thoại". | Giữ ba bậc nhưng gọi theo **công sức**: bậc 1 "Khởi đầu", bậc 2 "Bền bỉ", bậc 3 "Mốc lớn". Bậc 3 chỉ dành cho món không bán. Không có tỉ lệ, không có số lượng giới hạn. |
| K8 | Tài liệu 45: Chip là bạn ảo của người chơi; Chip không đói, ốm, chết, giận, bỏ đi; cấm câu làm người chơi áy náy; gia đình có một Chip chung. File 03: gia đình Chip là Họ nhà Cún. A8 và P8: chỉ loài có thật. | 4 "thú cưng", mỗi con 3 giai đoạn, lớn theo thói quen; bỏ thói quen thì "ngủ", không chết. | Gọi là **"bạn nhỏ trong vườn"**, không gọi "thú cưng" để không tranh vai với Chip. Là loài có thật ở Việt Nam, sống trong vườn Nhà của Chip, **không cần cho ăn hay chăm**. Giai đoạn lớn lên tính bằng số liệu chỉ tăng nên **không bao giờ lùi**. Khi Chip ngủ (vắng từ 2 ngày) thì bạn nhỏ ngủ cùng; không có lời trách. Tiền không làm lớn nhanh hơn. |
| K9 | Tài liệu 34 và file 05: Game9K **chưa nhận tiền**; chỉ nhận khi có đơn vị thanh toán được cấp phép. Test của `/support` không cho có con số tiền trên trang. | Bán ngay bộ ra mắt. | Tài liệu này chỉ là thiết kế. Không đưa giá lên trang nào, không nút thanh toán, cho tới khi xong mục 8. |
| K10 | A7: bảo vệ dữ liệu và giới hạn giờ của người dưới 18. Tài liệu 143 nhắc cam kết: tài khoản dưới 16 tuổi do phụ huynh làm chủ. | Không nói ai được mua. | Chỉ **người lớn đã đăng nhập và đã khai năm sinh** thấy giá và nút mua. Người dưới 18 và khách xem thử được món, thấy dòng "Món này do người lớn trong nhà chọn", không có nút "xin ba mẹ mua", không thông báo đẩy về món bán. Chờ luật sư (mục 8). |
| K11 | Nhóm chỉ có hai loại: bạn bè và gia đình. Không có "lớp". | 3 món cho nhóm hoặc lớp. | Làm cho **nhóm bạn và nhóm gia đình**. "Lớp" để sau, khi có tính năng lớp học. |
| K12 | File 01: tên mốc mùa lễ người xem thấy chỉ lấy ở bảng đã duyệt. File 03: Tết, Trung Thu, Giáng Sinh là đồ trang trí theo mùa. | Món theo mùa: Tết, Trung thu, khai giảng. | "Tết" đã có trong bảng. "Trung thu" và "khai giảng" là dịp văn hoá chung, không thuộc tôn giáo nào (A6), nhưng **chưa có tên hiển thị được duyệt**; chủ dự án duyệt tên trước khi dùng (câu 9 mục 10). |
| K13 | File 02: phần thưởng không phụ thuộc may rủi; ai làm đủ đều nhận. | Gom đủ bộ thì mở một món thưởng. | Phần thưởng **xác định, ghi rõ từ đầu**. Bộ có món bán thì ghi tổng tiền của cả bộ ngay trên thẻ; không có thanh "còn thiếu 1 món" trên trang chủ hay thông báo (mục 5). |

## 3. Nguyên tắc thiết kế của 24 món

| Điều | Cách bảo đảm |
| --- | --- |
| Không may rủi (A2) | Không hộp quà, không quay thưởng, không tỉ lệ. Mua món nào nhận đúng món đó. Cùng số liệu luôn cho cùng kết quả. |
| Không mua để thắng (A5, N4) | Món chỉ là hình vẽ. Không vào game, điểm, XP, kỷ lục, bảng xếp hạng. |
| Không khoá việc chơi (N3, P2) | Mọi game, phòng chơi cùng, Hành trình vẫn miễn phí. Người không mua không kém đi. |
| Không doạ mất, không đếm ngược (P6) | Không "chỉ còn", "sắp hết", không đồng hồ trên món bán, không giá "giảm tới ngày…". |
| Thứ đã có không mất (file 03) | Món đã mua hay đã nhận giữ mãi. Giai đoạn lớn lên không lùi. |
| Bạn đồng hành không khổ (tài liệu 45) | Không đói, ốm, chết, bỏ đi; chỉ ngủ cùng Chip. |
| Không crypto (A3) | Không token, không ví, không đổi chác giữa người chơi, không bán lại. |
| Chỉ điều có thật (A8, P8) | Loài vật, cây, đồ vật có thật. Không UFO, không ma quái, không phép thuật. |
| Không ép tôn giáo (A6) | Món mùa chỉ gắn dịp văn hoá chung. Không món nào thưởng cho việc đạo. |
| Game đi trước (P2) | Kệ món bán không nằm ở trang chủ, không hiện khi đang chơi, không hiện trên thẻ kết quả. |
| Trẻ em (A7) | Theo K10. Không đo hành vi của người dưới 18 bằng công cụ ngoài. |

**Bậc** (theo K7): 1 · Khởi đầu, 2 · Bền bỉ, 3 · Mốc lớn. Bản trong chat gọi là Thường, Hiếm, Huyền thoại. Với món bán, bậc chỉ cho biết món đơn (1) hay món có giai đoạn lớn lên, phủ cả thân hoặc dùng cho cả nhóm (2).

**Nhóm thói quen** (theo K3): chỉ là chủ đề của hình vẽ. Sức khoẻ, Học tập, Tài chính, Môi trường, Gia đình.

**Độ khó đồ hoạ**: thấp là một lớp vẽ đơn; vừa là hai lớp hoặc phải khớp tư thế; cao là ba dáng lớn lên hoặc phủ cả thân Chip.

## 4. Danh mục 24 món

Cột "Giá đề xuất" là **ước lượng chưa kiểm chứng với người dùng**, ghi bằng đồng. "Bán trong Plus" nghĩa là bán lẻ từng món trong khu Game9K Plus, mua một lần, giữ mãi.

### 4.1 Trang phục và phụ kiện của Chip (8 món: 6 bán, 2 công sức)

Ô mặc theo tài liệu 44: đầu, mặt, cổ, lưng. Mỗi ô một món, nên không chồng với 11 phụ kiện đã có.

| # | Mã | Tên | Loại (ô) | Nhóm thói quen | Bậc | Cách có được | Giá đề xuất | Giai đoạn | Đồ hoạ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `cap-sport` | Mũ lưỡi trai thể thao | Phụ kiện (đầu) | Sức khoẻ | 1 | Bán trong Plus | 15.000đ | Không | Thấp |
| 2 | `glasses-reader` | Kính tròn đọc sách | Phụ kiện (mặt) | Học tập | 1 | Bán trong Plus | 15.000đ | Không | Thấp |
| 3 | `satchel-school` | Cặp sách tựu trường | Phụ kiện (lưng) | Học tập | 1 | Bán trong Plus; món mùa khai giảng | 25.000đ | Không | Vừa |
| 4 | `hat-conical` | Nón lá | Phụ kiện (đầu) | Môi trường | 1 | Bán trong Plus | 20.000đ | Không | Thấp |
| 5 | `apron-garden` | Tạp dề làm vườn | Trang phục (cổ) | Môi trường | 1 | Bán trong Plus | 20.000đ | Không | Vừa |
| 6 | `ao-dai-tet` | Áo dài Tết | Trang phục (cổ) | Gia đình | 2 | Bán trong Plus; món mùa Tết | 30.000đ | Không | Cao |
| 7 | `bag-ledger` | Túi chéo và sổ chi tiêu | Phụ kiện (lưng) | Tài chính | 2 | Công sức: đạt cấp 5 | Không bán | Không | Vừa |
| 8 | `bandana-helper` | Khăn tay giúp bạn | Phụ kiện (cổ) | Gia đình | 1 | Công sức: xong 10 việc Chip nhờ | Không bán | Không | Thấp |

Ghi chú hình:

- Khăn xanh là dấu nhận diện của Chip (tài liệu 139). Món ở ô cổ phải để lộ khăn xanh hoặc vẽ khăn xanh lên trên.
- Áo dài Tết phủ thân nên phải khớp 7 tư thế của Chip; vì vậy xếp độ khó cao.
- Nón lá cần chỗ cho hai tai như mũ len đã có.

### 4.2 Bạn nhỏ trong vườn (4 món: 2 bán, 2 công sức)

Mỗi bạn có 3 giai đoạn. Giai đoạn 1 có ngay khi nhận hoặc mua. Giai đoạn 2 và 3 **chỉ mở bằng công sức**, kể cả với bạn đã mua; không bán "lớn nhanh".

| # | Mã | Tên | Loại | Nhóm thói quen | Bậc | Cách có được | Giá đề xuất | Giai đoạn lớn lên | Đồ hoạ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 9 | `pal-squirrel` | Sóc để dành hạt | Bạn đồng hành | Tài chính | 2 | Công sức: chơi 20 game khác nhau | Không bán | 1 sóc con · 2 sóc ôm hạt (40 game) · 3 sóc bên kho hạt (60 game) | Cao |
| 10 | `pal-sparrow` | Chim sẻ dậy sớm | Bạn đồng hành | Sức khoẻ | 2 | Công sức: phá 10 kỷ lục của chính mình | Không bán | 1 chim non trong tổ · 2 chim tập bay (25 kỷ lục) · 3 chim lớn đậu vai Chip (50 kỷ lục) | Vừa |
| 11 | `pal-bee` | Ong mật chăm hoa | Bạn đồng hành | Môi trường | 2 | Bán trong Plus | 60.000đ | 1 một chú ong · 2 ong bên khóm hoa (xong chặng 3) · 3 tổ ong nhỏ trong vườn (xong chặng 6) | Vừa |
| 12 | `pal-calf` | Nghé con | Bạn đồng hành | Gia đình | 2 | Bán trong Plus | 80.000đ | 1 nghé con · 2 nghé lớn đeo vòng hoa (đạt cấp 4) · 3 trâu hiền chở cả nhà Chip (đạt cấp 7) | Cao |

Ghi chú:

- Không có nút cho ăn, không thanh đói, không tâm trạng xấu. Bạn nhỏ chỉ có hai trạng thái: thức và ngủ, theo đúng Chip.
- "Chim sẻ dậy sớm" chỉ là tên; không thưởng gì cho việc vào trang lúc sáng sớm hay nửa đêm (tài liệu 45 mục 7 điều 10).
- Chữ về loài vật cần người kiểm chứng đọc lại như mọi nội dung kiến thức khác (P7).
- Nhóm gia đình có một Chip chung, nên bạn nhỏ của ai hiện trong vườn chung là câu hỏi mở (câu 8 mục 10).

### 4.3 Trang trí nhà và vườn (6 món: 4 bán, 2 công sức)

Đặt trong Nhà của Chip (`/chip/home`). Khác kệ trưng bày của Garage (quả địa cầu, sổ tay, cúp, mẫu đá).

| # | Mã | Tên | Loại | Nhóm thói quen | Bậc | Cách có được | Giá đề xuất | Giai đoạn | Đồ hoạ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 13 | `home-bookshelf` | Kệ sách nhỏ | Trang trí nhà | Học tập | 1 | Bán trong Plus | 30.000đ | Không | Thấp |
| 14 | `garden-veg-bed` | Luống rau sau nhà | Trang trí vườn | Môi trường | 1 | Bán trong Plus | 30.000đ | Không | Vừa |
| 15 | `home-family-table` | Mâm cơm cả nhà | Trang trí nhà | Gia đình | 1 | Bán trong Plus | 40.000đ | Không | Vừa |
| 16 | `garden-star-lantern` | Đèn ông sao | Trang trí vườn | Gia đình | 1 | Bán trong Plus; món mùa Trung thu | 30.000đ | Không | Thấp |
| 17 | `home-piggy-bank` | Heo đất | Trang trí nhà | Tài chính | 2 | Công sức: đạt cấp 6 | Không bán | Không | Thấp |
| 18 | `home-exercise-mat` | Thảm tập thể dục | Trang trí nhà | Sức khoẻ | 1 | Công sức: xong chặng 3 · Sao Hỏa | Không bán | Không | Thấp |

Bản trong chat ghi "bộ trang trí nhà 50.000–100.000đ". Ở đây món lẻ rẻ hơn; bốn món bán cộng lại là 130.000đ. Nếu chủ dự án muốn bán theo bộ thì xem câu 5 mục 10.

### 4.4 Món cho nhóm (3 món: 2 bán, 1 công sức)

Dùng cho nhóm bạn và nhóm gia đình. Một người lớn trong nhóm mua, **cả nhóm cùng thấy**; thành viên khác không phải trả gì. Không món nào đổi số người trong phòng hay quyền chơi cùng (N3, N4).

| # | Mã | Tên | Loại | Nhóm thói quen | Bậc | Cách có được | Giá đề xuất | Giai đoạn | Đồ hoạ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 19 | `group-flag` | Cờ nhóm trên 9KShip | Món nhóm | Gia đình | 1 | Công sức: nhóm xong chặng 2 · Mặt Trăng | Không bán | Không | Thấp |
| 20 | `group-picnic` | Bộ dã ngoại cả nhóm | Món nhóm (vườn chung) | Sức khoẻ | 2 | Bán trong Plus | 60.000đ | Không | Vừa |
| 21 | `group-frame-peach` | Khung nhóm hoa đào | Món nhóm (khung tên) | Gia đình | 2 | Bán trong Plus; món mùa Tết | 50.000đ | Không | Thấp |

Ghi chú: nhãn dán hoa mai (`decal-blossom`) đã có trong Garage, nên khung nhóm dùng hoa đào. Khi một người rời nhóm, món đã mua cho nhóm ở lại với nhóm hay đi theo người mua là câu hỏi mở (câu 7 mục 10).

### 4.5 Huy hiệu mốc lớn (3 món, không bán)

Bản trong chat gọi là "huy hiệu huyền thoại". Không có giá, không có đường mua, không có số lượng giới hạn: ai làm đủ đều nhận.

| # | Mã | Tên | Loại | Nhóm thói quen | Bậc | Cách có được | Giá đề xuất | Giai đoạn | Đồ hoạ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 22 | `badge-sun-navigator` | Hoa tiêu Mặt Trời | Huy hiệu | Học tập | 3 | Công sức: xong cả 10 chặng Hành trình | Không bán | Không | Thấp |
| 23 | `badge-light-sower` | Người Gieo Ánh Sáng | Huy hiệu | Học tập | 3 | Công sức: đạt cấp 9 | Không bán | Không | Thấp |
| 24 | `badge-family-crew` | Cả nhà chung một tàu | Huy hiệu | Gia đình | 3 | Công sức: nhóm gia đình xong chặng 5 · Sao Thủy | Không bán | Không | Thấp |

Sáu huy hiệu dữ liệu đã có (`explorer`, `persistent`, `recorder`, `guide`, `christmas2026`, `tet2027`) không đổi. Khi làm cần so điều kiện của `guide` để hai huy hiệu không trùng ý.

### 4.6 Đếm lại

| Loại | Số món | Bán | Công sức | Số thứ tự |
| --- | --- | --- | --- | --- |
| Trang phục và phụ kiện | 8 | 6 | 2 | 1–8 |
| Bạn nhỏ trong vườn | 4 | 2 | 2 | 9–12 |
| Trang trí nhà và vườn | 6 | 4 | 2 | 13–18 |
| Món cho nhóm | 3 | 2 | 1 | 19–21 |
| Huy hiệu mốc lớn | 3 | 0 | 3 | 22–24 |
| **Cộng** | **24** | **14** | **10** | |

- Theo bậc: bậc 1 có 12 món, bậc 2 có 9 món, bậc 3 có 3 món. Cộng 24.
- Theo chủ đề: Sức khoẻ 4, Học tập 5, Tài chính 3, Môi trường 4, Gia đình 8. Cộng 24.
- Theo độ khó đồ hoạ: thấp 13, vừa 8, cao 3. Cộng 24.
- Tổng giá 14 món bán nếu mua lẻ hết: 125.000 + 140.000 + 130.000 + 110.000 = **505.000đ** (ước lượng).
- 24 mã mới không trùng với 41 mã trong `src/lib/chip-items/catalog.ts` và 6 mã huy hiệu trong `src/lib/player/badges.ts` (đã đối chiếu ngày 31/12/2026).

### 4.7 Gói khởi đầu (tuỳ chọn, không tính vào 24)

- Gồm hai món đã có trong bảng: `cap-sport` và `glasses-reader`. Giá đề xuất **25.000đ** thay vì 30.000đ mua lẻ (ước lượng).
- Mỗi tài khoản mua một lần. Không có hạn chót, không có đồng hồ, không hiện lại sau khi người xem đã đóng.

## 5. Bộ sưu tập

Gom đủ các món của một bộ thì nhận **đúng một món thưởng đã ghi sẵn**. Không ngẫu nhiên, không chọn hộ, không tỉ lệ. Ba món thưởng nằm **ngoài** 24 món, không bán riêng.

| Bộ | Gồm | Tổng tiền nếu mua | Món thưởng (mã) |
| --- | --- | --- | --- |
| Vườn nhà | `apron-garden`, `garden-veg-bed`, `pal-bee` | 110.000đ | Nền sân khấu "Vườn buổi sớm" (`bonus-garden-morning`) |
| Góc học tập | `glasses-reader`, `satchel-school`, `home-bookshelf` | 70.000đ | Đèn bàn học (`bonus-desk-lamp`) |
| Công sức | `bag-ledger`, `bandana-helper`, `pal-squirrel`, `pal-sparrow`, `home-piggy-bank`, `home-exercise-mat` | Không bán | Khung hồ sơ "Tự tay làm nên" (`bonus-effort-frame`) |

Luật của bộ sưu tập:

1. Thẻ của bộ ghi rõ gồm món nào, món thưởng là gì và, với bộ có món bán, **tổng tiền của cả bộ**.
2. Tiến độ bộ chỉ hiện trong trang bộ sưu tập. Không nhắc "còn thiếu" ở trang chủ, thẻ kết quả hay thông báo.
3. Bộ "Công sức" không mua được bằng bất kỳ cách nào.
4. Chưa có bộ nào đòi món theo mùa, để không ai phải chờ một năm.

Điểm cần chủ dự án cân nhắc: hai bộ đầu có món thưởng mà thực chất phải trả tiền mới có. Nếu thấy như vậy là ép gom đủ thì bỏ hai bộ đó, chỉ giữ bộ "Công sức" (câu 10 mục 10).

## 6. Vật phẩm theo mùa

Bốn món có chủ đề mùa: `ao-dai-tet` và `group-frame-peach` (Tết), `garden-star-lantern` (Trung thu), `satchel-school` (khai giảng).

| Phương án | Cách làm | Nhận xét |
| --- | --- | --- |
| **A (khuyên)** | Món mùa **bán quanh năm**, cùng một giá. Vào mùa chỉ được xếp lên đầu kệ. | Không ai lỡ gì, không cần chữ về thời hạn. Hợp tài liệu 44 ("luôn có đường nhận lại"). |
| B (bản trong chat) | Chỉ bán trong mùa, năm sau quay lại. | Phải ghi rõ "quay lại mỗi năm, cùng giá" ngay trên thẻ; vẫn không được có đồng hồ hay chữ "sắp hết". Dễ trượt sang ép mua. |

Dù chọn phương án nào: món đã mua giữ mãi; không món mùa nào gắn với việc đạo (A6); tên mùa hiện ra phải là tên đã duyệt (K12); món nhận bằng công sức trong sự kiện mùa vẫn theo luật "lỡ mùa có đường khác" của tài liệu 44.

## 7. Ước lượng công đồ hoạ

Hình của Garage hiện vẽ bằng mã (`tools/brand/chip-items/make.cjs`), mỗi tệp SVG 0,3–10 kB. Ước lượng dưới giả định làm cùng cách. **Chưa đo thực tế**; số ngày là phỏng đoán của người viết.

| Độ khó | Số món | Ngày công mỗi món | Cộng |
| --- | --- | --- | --- |
| Thấp | 13 | khoảng 0,5 | khoảng 6,5 |
| Vừa | 8 | khoảng 1 | khoảng 8 |
| Cao | 3 | khoảng 2,5 | khoảng 7,5 |
| 3 món thưởng của bộ sưu tập | 3 | khoảng 0,5 | khoảng 1,5 |
| Bảng duyệt hình, chế độ sáng và tối, kiểm ở 390×844 và 1440×900 | | | khoảng 4 |
| **Cộng** | | | **khoảng 27–28 ngày công** |

- Việc nặng nhất: ba dáng lớn lên của bốn bạn nhỏ (12 hình) và áo dài phải khớp 7 tư thế của Chip.
- Chữ của 24 món phải đủ 12 ngôn ngữ; công dịch chưa tính ở bảng trên.
- Theo `CLAUDE.md`: hình sản phẩm nằm trong `public/`, không thêm ảnh vào `docs/`.
- Chủ dự án duyệt hình trên bảng duyệt trước khi viết mã, như đã làm với Garage.

## 8. Điều kiện tiên quyết

Chưa xong các việc dưới thì không viết mã bán, không hiện giá.

| # | Việc | Ai làm |
| --- | --- | --- |
| 1 | Có **đơn vị thanh toán được cấp phép** và hợp đồng với đơn vị đó. Không nhận chuyển khoản riêng lẻ, không crypto (A3). | Chủ dự án |
| 2 | Chủ dự án **tự sửa** tài liệu 44 mục 2, tài liệu 45 mục 7 điều 5 và hai dòng ở file 03 (K1), ghi ngày; cập nhật README của `docs/quy-tac/`. | Chủ dự án |
| 3 | Quyết định về test: `tests/player/chip-items.test.ts` đang chặn chữ giá, mua, hiếm trong Garage. Khuyên **giữ nguyên test đó** và viết test mới cho danh mục riêng của Plus (không xác suất, không đếm ngược, món bán không vào điểm). | Chủ dự án duyệt, người làm viết |
| 4 | Luật sư trả lời các câu hỏi dưới. | Chủ dự án gửi |
| 5 | Chính sách hoàn tiền và nơi nhận khiếu nại, viết bằng lời thường, hiện trước khi trả tiền. | Chủ dự án duyệt |
| 6 | Cập nhật trang `/support` (tài liệu 34): hiện ghi "chưa nhận tiền" và test không cho có con số tiền. | Sau khi có việc 1 |
| 7 | Một migration cho quyền sở hữu món đã mua (Garage không cần bảng vì tính lại từ số liệu; món mua thì phải lưu). Theo `CLAUDE.md`: một tính năng một migration, test trên PGlite trước, chủ dự án duyệt. | Người làm, sau khi duyệt |

Câu hỏi cho luật sư (người viết không tự trả lời):

1. Người dưới 18 tuổi có được tự mua vật phẩm số không? Nếu không, cần bằng chứng đồng ý nào của cha mẹ, và lưu ra sao cho hợp Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15?
2. Cha mẹ mua món cho tài khoản của con trong nhóm gia đình thì ai là bên mua, hoá đơn ghi cho ai?
3. Hiện món có giá cho người dưới 18 xem (dù không có nút mua) có bị coi là quảng cáo tới trẻ em không? Có giới hạn gì về câu chữ, hình ảnh?
4. Bán vật phẩm số trang trí trên một cổng game trên mạng cần giấy phép, thông báo hay điều kiện gì? Có khác nhau giữa bán lẻ từng món và gói tháng không?
5. Nếu chủ dự án vẫn muốn tiền trung gian kiểu "Xu": nạp tiền thật lấy đơn vị ảo để tiêu trong sản phẩm có bị ràng buộc gì thêm không?
6. Nghĩa vụ thuế và hoá đơn với khoản thu nhỏ lẻ từ người dùng cá nhân.
7. Quyền hoàn tiền của người mua vật phẩm số, nhất là khi người mua thật ra là trẻ dùng máy của cha mẹ.
8. Người chơi ở nước ngoài (trang có 12 ngôn ngữ) mua thì áp luật nước nào?

## 9. Các chỉ số cần đo

Chỉ đo sau khi có bán. Chưa có số nền nào; không đặt ngưỡng khi chưa có dữ liệu thật.

| Nhóm | Chỉ số | Để biết gì |
| --- | --- | --- |
| Hàng rào (phải giữ) | Tỉ lệ bấm vào game từ trang chủ; lượt chơi mỗi người; tỉ lệ quay lại | P2: bán hàng không được làm giảm việc chơi |
| Hàng rào | Số góp ý và khiếu nại về giá, về việc con đòi mua; số yêu cầu hoàn tiền | Phát hiện sớm áp lực lên gia đình |
| Hàng rào | Tỉ lệ người dưới 18 nhìn thấy nút mua | Phải bằng 0 (K10) |
| Quan tâm | Tỉ lệ người lớn đã đăng nhập mở khu Plus; tỉ lệ xem thử một món | Món nào được chú ý |
| Mua | Tỉ lệ người mở khu Plus có mua; số món mỗi người mua; doanh thu theo món và theo loại | Giá và cơ cấu có hợp không |
| Giá | So hai mức giá trên cùng một món, chỉ với người lớn, công bố sau khi thử | Thay ước lượng bằng số thật |
| Công sức | Tỉ lệ người chơi nhận được từng món công sức; thời gian trung vị tới món đầu tiên | Mốc có quá xa không |
| Công bằng | Tỉ lệ người chưa từng mua vẫn có ít nhất 3 món mới | Người không trả tiền không bị bỏ lại |
| Bạn nhỏ | Tỉ lệ bạn nhỏ lên giai đoạn 2 và 3 | Mốc lớn lên có vừa sức không |

Theo A7: không đưa dữ liệu của người dưới 18 hay khách chưa rõ tuổi cho công cụ đo bên ngoài; số liệu mua chỉ tính ở máy chủ của Game9K và báo cáo dạng tổng.

## 10. Chủ dự án cần quyết

1. **Có bán vật phẩm trang trí không?** Nếu có, chủ dự án sửa tài liệu 44 mục 2, tài liệu 45 mục 7 điều 5 và file 03 theo K1. Khuyên: có, bằng danh mục riêng của Plus; Garage giữ nguyên miễn phí.
2. **Giá bằng đồng hay bằng "Xu"?** Khuyên: bằng đồng (K2).
3. **Có thêm "Sao" và tính năng ghi thói quen ngoài đời không?** Khuyên: không; dùng cấp, chặng, số game, kỷ lục, việc Chip nhờ (K3, K4).
4. **Có thẻ mùa 30 ngày không?** Khuyên: không; thay bằng món mùa mua một lần (K5, mục 6).
5. **Khung giá.** Món lẻ 15.000–40.000đ, bạn nhỏ 60.000–80.000đ, món nhóm 50.000–60.000đ như bảng, hay bán theo bộ 50.000–100.000đ như bản trong chat? Có làm gói khởi đầu 25.000đ không?
6. **Gói tháng.** Theo tài liệu 04 (29.000–49.000đ mỗi tháng) hay theo bản trong chat (gói gia đình 100.000–150.000đ)? Gói tháng có gồm vật phẩm không? Khuyên: không gồm; món đã mua giữ mãi (K6).
7. **Món nhóm khi người mua rời nhóm**: ở lại với nhóm hay đi theo người mua? Khuyên: ở lại với nhóm, ghi rõ trước khi trả tiền.
8. **"Bạn nhỏ trong vườn"**: duyệt tên gọi này thay cho "thú cưng"? Duyệt bốn loài sóc, chim sẻ, ong mật, nghé? Trong nhóm gia đình (một Chip chung), bạn nhỏ của từng người có hiện trong vườn chung không?
9. **Tên mùa hiển thị**: duyệt "Trung thu" và "Mùa tựu trường" (hoặc tên khác) để thêm vào bảng tên mốc ở file 01? Món mùa bán quanh năm (phương án A) hay chỉ trong mùa (phương án B)?
10. **Bộ sưu tập**: giữ cả ba bộ, hay chỉ giữ bộ "Công sức" để không có phần thưởng nào phải trả tiền mới có?
11. **Tên ba bậc**: "Khởi đầu, Bền bỉ, Mốc lớn" hay giữ "Thường, Hiếm, Huyền thoại"? Giữ tên cũ thì phải sửa luật "không có hạng hiếm" của tài liệu 44 (K7).
12. **Ai được thấy giá**: chỉ người lớn đã khai năm sinh, như K10? Có cho cha mẹ mua tặng con trong nhóm gia đình không (chờ luật sư)?
13. **Cơ cấu 14 món bán, 10 món công sức** và điều kiện nhận từng món ở mục 4: duyệt, hay đổi món nào?
14. **"Lớp"**: để sau, khi có tính năng lớp học (K11)?
15. **Thứ tự làm**: duyệt hình trước (như Garage), hay chờ xong đơn vị thanh toán và luật sư rồi mới vẽ? Khuyên: vẽ và phát hành 10 món công sức trước vì không vướng luật nào; 14 món bán chờ mục 8.

## 11. Việc không làm trong tài liệu này

- Không sửa luật, mã, test, hình hay trang nào.
- Không đưa con số giá lên bất kỳ trang nào của Game9K (sửa 31/12/2026: trừ trang `/plus` khi admin bật báo giá, mục 12).
- Không nêu số liệu thị trường: chưa có nguồn đã kiểm chứng. Nếu hồ sơ gọi vốn cần dự báo doanh thu thì phải làm nghiên cứu riêng, có nguồn.

## 12. Công tắc báo giá (chủ dự án yêu cầu 31/12/2026)

> "Cho phần admin các option để tắt báo giá và hiện báo giá."

Điểm này khác khuyến nghị K9 (không đưa giá lên trang nào trước khi có đơn vị thanh toán). Làm theo lời chủ dự án, với mặc định là **tắt**. Bật báo giá chỉ hiện con số, không mở bán.

| Công tắc ở `/admin/prices` | Tắt | Bật |
| --- | --- | --- |
| Chung | Trang `/plus` vẫn mở, liệt kê 14 món, **không có giá và không có nút Quan tâm** | Trang `/plus` mở, mỗi món có giá và nút **Quan tâm** |
| Từng món | Món đó có tên, không có giá | Món đó có giá và nút Quan tâm, khi công tắc chung cũng bật |

Kệ luôn mở (sửa 1/1/2027, theo chủ dự án): mỗi món hiện trạng thái **Đã có** hoặc **Chưa có**. Hiện chưa có nguồn ghi sở hữu nên mọi món là "Chưa có" với mọi người; khi cơ chế nhận bằng công sức được duyệt thì thay nguồn đó.

**Nút Quan tâm** (sửa 1/1/2027, theo chủ dự án): chỉ ghi nhận nhu cầu, không thu tiền, không có hạn chót, không đếm số người theo món trên trang. Chỉ người lớn đã khai năm sinh mới bấm được; máy chủ kiểm tra lại mỗi lần (`PUT /api/plus/interest`). Mỗi người có tối đa một dòng cho một món (bảng `ItemInterest`, migration `20270310090000_item_interest`); xoá tài khoản thì dòng cũng mất; bấm lần nữa để bỏ quan tâm.

- **Ai thấy giá:** chỉ người lớn đã đăng nhập và đã khai năm sinh (K10, A7). Người khác thấy tên món; máy chủ không gửi con số cho họ.
- **Không đọc được công tắc** (chưa áp migration, lỗi database) thì coi như tắt.
- Trang `/plus` không có nút mua, không vào sitemap, `noindex`. Mục menu "Vật phẩm" (`/plus`) luôn hiện (sửa 1/1/2027). Đây là thay đổi so với đề xuất ban đầu của mục 3 và K9, chủ dự án đã quyết. Chữ có tiếng Việt và tiếng Anh; 10 ngôn ngữ còn lại tạm dùng tiếng Anh cho tới khi danh mục được duyệt.
- Mỗi lần đổi công tắc được ghi vào nhật ký admin.
- Mã: `src/lib/plus-items/`, `src/app/[lang]/plus/`, `src/app/[lang]/admin/prices/`, `src/app/api/admin/prices/`, `src/app/api/plus/interest/`. Migration `20270309090000_item_price_display` và `20270310090000_item_interest`. Test: `tests/player/item-prices.test.ts`, `tools/db-test/item-price-display.test.sql`, `tools/db-test/item-interest.test.sql`.
- Câu 3 mục 8 (hiện món có giá có bị coi là quảng cáo tới trẻ em không) vẫn chờ luật sư. Khuyên hỏi luật sư **trước** khi bật giá lần đầu, không đợi có nhiều người muốn mua; nút Quan tâm cũng thuộc câu hỏi này.
