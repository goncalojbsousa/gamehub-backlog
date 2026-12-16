# Thiết kế v5: đặc tả từng màn

Xuất từ canvas thiết kế v5 (16/12/2026). Mỗi màn có ảnh, đường dẫn, điểm đánh số, câu hỏi và **đề xuất mặc định**. Đề xuất mặc định là đặc tả để code, trừ khi chủ dự án đổi.

Ảnh: `docs/design/v5/<mã>.jpg`. Tổng quan: `Main.jpg`.

## N · Nhóm bạn = Hành tinh

Mục tiêu chung kiểu Duolingo, toạ độ XYZ trong menu Nhóm bạn

### N1 · Trang chủ giữ nguyên, thêm 1 dải nhóm

![N1](N1-trang-chu.jpg)

- Đường dẫn: `/ · đã đăng nhập và có nhóm`
- Đợt: B
- Ai dùng: Mọi game thủ
- Tài liệu: Doc 11
- Căn cứ: Cổng game vẫn theo khung Poki/CrazyGames: chip thể loại, game chọn hôm nay, lưới game. Duolingo: người học có kết bạn hoàn thành khoá học nhiều hơn 5,6 lần (blog Duolingo, số tương quan, chưa phải nhân quả).

1. Thanh menu, chip thể loại, game chọn hôm nay và lưới game giữ nguyên như bản đang chạy.
2. Một dải mỏng Nhóm của bạn: hành tinh nhỏ, toạ độ XYZ, mục tiêu chung tuần, chuỗi nhóm. Bấm vào là tới trang nhóm.
3. Hàng Mới ra mắt · Tiến sĩ xác nhận: game mới đã qua phiếu xác nhận (X3), đặt như mọi hàng thể loại khác.
4. Khách chưa đăng nhập, hoặc chưa ở nhóm nào, thấy trang chủ y như hiện nay.

**Câu hỏi:** Trang chủ chỉ thêm dải nhóm và hàng game Tiến sĩ xác nhận, còn lại giữ nguyên?

**Đề xuất (đặc tả):** Đúng. Dải nhóm chỉ hiện khi đã đăng nhập và ở ít nhất 1 nhóm, cao không quá 80px. Hàng game mới đứng sau hàng sự kiện.

### N2 · Menu Nhóm bạn có toạ độ XYZ

![N2](N2-menu-nhom-ban.jpg)

- Đường dẫn: `/friends`
- Đợt: A
- Ai dùng: Thành viên nhóm
- Tài liệu: Doc 10
- Căn cứ: Trang Nhóm bạn đang chạy đã có bảng XP tuần, chuỗi ngày và mã mời 24 giờ. Thêm toạ độ thì mỗi nhóm có một địa chỉ trong vũ trụ 9K. Duolingo: người học có kết bạn hoàn thành khoá học nhiều hơn 5,6 lần (blog Duolingo, số tương quan, chưa phải nhân quả).

1. Mỗi nhóm là một hành tinh: tên nhóm là tên hành tinh, có toạ độ X Y Z riêng.
2. Từ toạ độ suy ra cung Con Giáp, Hành, mùa của hành tinh (Doc 10, mục 2.1).
3. Thanh xanh là mục tiêu chung tuần của cả nhóm, không phải điểm của một người.
4. Ba thẻ cũ (biệt danh, vào bằng mã mời, tạo nhóm mới) giữ nguyên chữ và cách dùng.

**Câu hỏi:** Toạ độ XYZ hiện trong menu Nhóm bạn và cả Nhóm gia đình?

**Đề xuất (đặc tả):** Có, cả hai. Nhóm gia đình cũng có toạ độ nhưng luôn ẩn khỏi bản đồ chung vì có trẻ em.

### N3 · Tạo nhóm: hành tinh ra đời

![N3](N3-hanh-tinh-ra-doi.jpg)

- Đường dẫn: `/friends → Tạo nhóm`
- Đợt: A
- Ai dùng: Chủ nhóm
- Tài liệu: Doc 10
- Căn cứ: Doc 10: mã mời là chìa khoá, toạ độ là địa chỉ. Chỉ biết toạ độ thì không vào được nhóm, nên nhóm gia đình có trẻ em vẫn an toàn.

1. Hệ thống cấp toạ độ ngẫu nhiên, không trùng trong khối −99…99. Gần tâm (bán kính dưới 9) dành cho hành tinh của Game9K.
2. Hành tinh lấy màu và cảnh theo cung, Hành, mùa tại toạ độ đó.
3. Được đổi toạ độ 1 lần trong 24 giờ đầu, nếu chủ nhóm không thích vị trí.
4. Bảng mời dùng lại mã mời và QR đang có. QR chứa cả mã lẫn toạ độ.

**Câu hỏi:** Toạ độ cấp ngẫu nhiên hay cho chủ nhóm tự chọn?

**Đề xuất (đặc tả):** Ngẫu nhiên và không trùng; được đổi 1 lần trong 24 giờ đầu. Không cho gõ toạ độ tuỳ ý để tránh tranh chỗ đẹp.

### N4 · Trang nhóm là hành tinh chung

![N4](N4-trang-nhom.jpg)

- Đường dẫn: `/friends/[id]`
- Đợt: A
- Ai dùng: Thành viên nhóm
- Tài liệu: Doc 10, Doc 11
- Căn cứ: Duolingo Friends Quests: mỗi tuần ghép đôi tự động, có 5 ngày để cùng đạt một mục tiêu chung. Game9K làm tương tự nhưng cho cả nhóm (tối đa 50 người), dùng XP sẵn có.

1. Hành tinh 3D ở đầu trang. Hành tinh lớn lên theo cấp: cây, nhà, mặt trăng, đèn.
2. Mục tiêu chung tuần: cả nhóm cùng góp XP. Đạt mục tiêu thì hành tinh lên cấp.
3. Bảng Ai đã góp thay cho đua hạng: ai cũng thấy phần mình góp, không ai bị xếp bét.
4. Một nút lớn Chơi game góp XP đưa thẳng về game. Mời bạn, cài đặt, rời nhóm giữ như cũ ở cuối trang.

**Câu hỏi:** Mục tiêu chung tuần tính thế nào?

**Đề xuất (đặc tả):** 250 XP × số người đã chơi tuần trước (ít nhất 500). Mỗi người góp tối đa 60 XP/ngày để không ai phải cày.

### N5 · Trang nhóm trên máy tính, 3D xoay được

![N5](N5-trang-nhom-desktop.jpg)

- Đường dẫn: `/friends/[id]`
- Đợt: B
- Ai dùng: Thành viên nhóm
- Tài liệu: Doc 10
- Căn cứ: Doc 10: 3D dùng nền Terrarium (Three.js) của chủ dự án, chỉ tải khi mở trang nhóm; giữ đúng ngân sách tải của skill game9k-fast-load; máy yếu có nút Xem 2D.

1. Hành tinh xoay bằng chuột hoặc ngón tay. Code 3D chỉ tải ở trang này, không làm chậm trang chủ.
2. Bên phải: mục tiêu chung, chuỗi nhóm, ai đã góp. Cùng dữ liệu với bản điện thoại.
3. Thẻ Chương mới đã mở: phần thưởng truyện khi nhóm đạt mục tiêu (xem T1).
4. Game gợi ý để góp XP lấy từ game cả nhóm hay chơi và thử thách hôm nay.

**Câu hỏi:** Khi nào làm 3D xoay được thật?

**Đề xuất (đặc tả):** Đợt A dùng ảnh hành tinh dựng sẵn theo cấp (nhẹ). Đợt B mới đưa Three.js vào trang nhóm, kèm nút Xem 2D cho máy yếu.

### N6 · Sau mỗi lượt: XP góp cho hành tinh

![N6](N6-sau-luot-choi.jpg)

- Đường dẫn: `Thẻ kết quả sau lượt chơi`
- Đợt: A
- Ai dùng: Mọi người chơi trong nhóm
- Tài liệu: Doc 11
- Căn cứ: Thẻ kết quả và luật XP đang chạy: +2 XP mỗi lượt (tối đa 20/ngày), +5 game mới, +5 phá kỷ lục, +20 thử thách ngày. Không tạo thêm loại điểm mới.

1. Thẻ kết quả cũ giữ nguyên: điểm, kỷ lục, XP vừa nhận.
2. Thêm một dòng Góp cho Lớp 10A: thanh mục tiêu chạy lên ngay sau lượt.
3. Nói rõ còn bao nhiêu XP nữa thì hành tinh lên cấp. Đây là động lực chơi thêm một lượt, giống Duolingo.
4. Nút chính vẫn là Chơi lại và Game tiếp theo. Trong lúc chơi không hiện gì khác: dòng góp XP chỉ hiện sau lượt.

**Câu hỏi:** XP một lượt chơi tính cho tất cả các nhóm mình đang ở?

**Đề xuất (đặc tả):** Có, XP tính cho mọi nhóm (tối đa 5), không bắt người chơi chọn. Thẻ chỉ hiện nhóm gần lên cấp nhất.

### N7 · Hành tinh lên cấp: phần thưởng chung

![N7](N7-len-cap.jpg)

- Đường dẫn: `Màn chúc mừng · cả nhóm cùng thấy`
- Đợt: B
- Ai dùng: Cả nhóm
- Tài liệu: Doc 10
- Căn cứ: Doc 10: phần thưởng là vật trang trí và câu chuyện, không phải tiền hay quà. Thẻ kết quả và huy hiệu đang chạy được dùng lại.

1. Hành tinh đổi hình thật: thêm nhà, cây, mặt trăng. Ai mở nhóm cũng thấy.
2. Ghi công cả nhóm: 8 người cùng góp 2.000 XP trong 5 ngày.
3. Ba phần thưởng: vật trang trí, chương truyện mới, huy hiệu nhóm trên hồ sơ mỗi người.
4. Chia sẻ lên Zalo bằng thẻ ảnh hành tinh; người nhận bấm vào thấy QR mời.

**Câu hỏi:** Lên cấp thưởng những gì?

**Đề xuất (đặc tả):** Vật trang trí, chương truyện, huy hiệu nhóm. Không quảng cáo, không quà vật chất, không tiền ảo mua bán được.

### N8 · Thử thách hôm nay có chuỗi của nhóm

![N8](N8-chuoi-nhom.jpg)

- Đường dẫn: `/daily`
- Đợt: A
- Ai dùng: Thành viên nhóm
- Tài liệu: Doc 11
- Căn cứ: Duolingo: người có ít nhất một chuỗi ngày chung với bạn thì khả năng hoàn thành bài hôm đó cao hơn 22% (blog Duolingo, Friend Streak). Trang Thử thách đang chạy đã có chuỗi ngày cá nhân và 1 ngày nghỉ tự động mỗi tuần.

1. Thử thách ngày giữ nguyên: một game, một mục tiêu nhỏ, +20 XP.
2. Thêm chuỗi của nhóm: nhóm giữ chuỗi khi đủ người chơi trong ngày.
3. Thấy ai đã chơi hôm nay (dấu xanh). Không hiện ai chưa chơi bằng màu đỏ, không trách ai.
4. Mỗi tuần vẫn có 1 ngày nghỉ tự động; người dưới 18 tuổi chạm giới hạn giờ thì không mất chuỗi.

**Câu hỏi:** Nhóm giữ chuỗi khi nào?

**Đề xuất (đặc tả):** Khi ít nhất một nửa số người đã chơi tuần trước có chơi trong ngày (nhóm 2 người thì cần 1). Mỗi tuần 1 ngày nghỉ tự động.

### N9 · Bản đồ 9K: nơi các nhóm gặp nhau

![N9](N9-ban-do-9k.jpg)

- Đường dẫn: `/friends/ban-do`
- Đợt: C
- Ai dùng: Mọi người đã đăng nhập
- Tài liệu: Doc 10, Doc 11
- Căn cứ: Doc 10: bản đồ 2D trước (SVG, nhẹ), nhìn xuống mặt phẳng XY, Z thể hiện bằng màu tầng Hành. Doc 11: mạch truyện chung giúp các nhóm khác nhau có chuyện chung để nói.

1. Bản đồ nhìn từ trên xuống: Trạm 9K ở (0, 0, 0), hành tinh truyện ở vòng trong, hành tinh nhóm ở xa hơn.
2. Chỉ hiện nhóm bạn bè đã bật hiện trên bản đồ. Nhóm gia đình không bao giờ hiện.
3. Mục tiêu chung cả vũ trụ: XP của mọi nhóm cộng lại để mở Khúc truyện tiếp theo cho tất cả.
4. Bấm một hành tinh để xem thẻ và ghé thăm. Không thấy tên hay email thành viên.

**Câu hỏi:** Bản đồ hiện những nhóm nào?

**Đề xuất (đặc tả):** Chỉ nhóm bạn bè mà chủ nhóm bật Hiện trên bản đồ (mặc định tắt). Nhóm gia đình luôn ẩn. Không hiện tên, email thành viên.

### N10 · Ghé thăm hành tinh nhóm khác

![N10](N10-ghe-tham.jpg)

- Đường dẫn: `/friends/ban-do/[toạ độ]`
- Đợt: C
- Ai dùng: Mọi người đã đăng nhập
- Tài liệu: Doc 10
- Căn cứ: Doc 10: người ngoài chỉ xem được hành tinh bạn bè đã bật hiện, không thấy tên hay email thành viên. Doc 11: được thấy nhóm khác làm gì là lý do để quay lại và rủ bạn.

1. Xem hành tinh, cấp, toạ độ và lời chào do nhóm tự viết. Không thấy tên hay email ai.
2. Thả tim (3 tim mỗi tuần). Hành tinh nhiều tim được lên mục Hành tinh tuần.
3. Game nhóm này hay chơi: một lối vào game mới. Vẫn quay về chơi game là chính.
4. Nút Báo cáo theo Luật Vũ Trụ 9K, kín đáo ở cuối trang.

**Câu hỏi:** Mỗi người được thả bao nhiêu tim, và Hành tinh tuần chọn thế nào?

**Đề xuất (đặc tả):** 3 tim mỗi tuần, mỗi hành tinh nhận 1 tim từ một người. Hành tinh tuần là 3 hành tinh nhiều tim nhất; một hành tinh lên tối đa 1 lần mỗi quý.

### N11 · Cài đặt hành tinh của chủ nhóm

![N11](N11-cai-dat-hanh-tinh.jpg)

- Đường dẫn: `/friends/[id] → Cài đặt`
- Đợt: B
- Ai dùng: Chủ nhóm và phó nhóm
- Tài liệu: Doc 10
- Căn cứ: Doc 10: bản sắc hành tinh do nhóm tự đặt, cùng một bộ luật cho mọi nhóm (Luật Vũ Trụ 9K, 7 điều). Văn hoá, kể cả cộng đồng tín ngưỡng, là hành tinh do người chơi tự tạo; Game9K trung lập.

1. Giao diện hành tinh: chọn trong các cảnh đã mở khoá khi lên cấp.
2. Lời chào 120 ký tự, hiện khi người khác ghé thăm.
3. Hiện trên bản đồ: mặc định tắt. Nhóm gia đình không có nút này.
4. Chủ nhóm cử tối đa 2 phó nhóm. Mọi thay đổi được ghi lại.

**Câu hỏi:** Ai được sửa bản sắc hành tinh?

**Đề xuất (đặc tả):** Chủ nhóm và tối đa 2 phó nhóm. Ghi lại ai đổi gì, lúc nào; cả nhóm xem được lịch sử.

## T · Mạch truyện = phần thưởng

Truyện chung nối các nhóm với nhau

### T1 · Chương truyện là phần thưởng

![T1](T1-chuong-truyen.jpg)

- Đường dẫn: `Tấm trượt trên trang nhóm`
- Đợt: B
- Ai dùng: Thành viên nhóm
- Tài liệu: Doc 10, Doc 11
- Căn cứ: Doc 10: 9 Khúc mỗi vòng, mỗi Khúc 1–2 tuần, Chíp tìm lại ký ức. Doc 11: truyện luôn mở, mọi nhóm cùng một mạch nên có chuyện chung để nói với nhau.

1. Chương riêng của nhóm mở khi nhóm đạt mục tiêu tuần. Đọc dưới 1 phút.
2. Khúc chung mở cho mọi người khi cả vũ trụ đạt mục tiêu (xem N9).
3. Cuối chương luôn có một game để chơi, gắn với thử thách hôm nay.
4. Đọc là tuỳ chọn. Không đọc vẫn chơi game bình thường, không mất gì.

**Câu hỏi:** Chíp kể bằng chữ hay có giọng đọc?

**Đề xuất (đặc tả):** Đợt B chỉ chữ (nhẹ, đọc nhanh). Giọng đọc tiếng Việt thu sẵn để sau khi có số liệu người đọc.

### T2 · Sự kiện Tết có mục tiêu của nhóm

![T2](T2-le-hoi-nhom.jpg)

- Đường dẫn: `/events · Tết Đinh Mùi 2027`
- Đợt: B
- Ai dùng: Mọi người, thêm phần cho nhóm
- Tài liệu: Doc 10
- Căn cứ: Trang Sự kiện đang chạy: mỗi dịp lễ 14 ngày, mỗi ngày một game tuyển chọn, không giải thưởng, không phí. Tết Đinh Mùi là 06/02/2027.

1. Khung sự kiện giữ nguyên như Giáng Sinh 2026: ảnh lớn, đếm ngược, hàng game tuyển chọn.
2. Thêm mục tiêu Tết của nhóm: 9 ngày trong 14 ngày có đủ người chơi.
3. Đạt thì hành tinh treo đèn lồng và cả nhóm nhận huy hiệu Tết 2027.
4. Người không ở nhóm nào vẫn chơi sự kiện như bình thường.

**Câu hỏi:** Mục tiêu Tết của nhóm là gì?

**Đề xuất (đặc tả):** 9 trên 14 ngày có ít nhất một nửa nhóm chơi game của ngày. Thưởng đèn lồng trên hành tinh và huy hiệu Tết 2027; không thưởng vật chất.

## X · Tiến sĩ xác nhận và định hướng game

Theo quy trình đề bài → cổng G0–G4 → xác nhận → đo

### X1 · Tiến sĩ viết đề bài để đặt hàng game

![X1](X1-de-bai-game.jpg)

- Đường dẫn: `/admin → Chuyên môn → Đề bài game`
- Đợt: C
- Ai dùng: Tiến sĩ F1 · studio đọc
- Tài liệu: Doc 13, Tham khảo MentorStar PRD
- Căn cứ: MentorStar PRD: mọi yêu cầu có mã riêng; ticket, bản build, lỗi và yêu cầu thay đổi đều phải ghi mã đó. Có danh sách “điều kiện loại ngay” và “ngưỡng để mở rộng” viết sẵn từ đầu.

1. Mỗi đề bài có mã và phiên bản. Chốt ở cổng G0 thì muốn đổi phải có yêu cầu thay đổi được duyệt.
2. Định hướng bằng người chơi, thiết bị tối thiểu, động từ chơi và vòng chơi 60–90 giây, không viết tính năng lan man.
3. Mỗi yêu cầu có mã (G9-GAME, G9-SAFE, G9-TECH) để studio, người kiểm tra và tiến sĩ cùng trỏ vào một chỗ.
4. Điều kiện loại ngay và ngưỡng mở rộng ghi từ đầu, studio biết trước mình được chấm thế nào.

**Câu hỏi:** Ai được viết và chốt đề bài game?

**Đề xuất (đặc tả):** Tiến sĩ F1 viết, ADMIN cùng chốt ở G0. Studio được mời đọc và báo giá; không ai tự sửa đề bài đã chốt.

### X2 · Cổng duyệt G0–G4 cho một game đặt hàng

![X2](X2-cong-duyet.jpg)

- Đường dẫn: `/admin → Chuyên môn → Cổng duyệt`
- Đợt: C
- Ai dùng: Tiến sĩ, ADMIN, studio
- Tài liệu: Doc 13, Tham khảo MentorStar PRD
- Căn cứ: MentorStar PRD: 5 cổng, mỗi cổng có người duyệt và bằng chứng. Chỉ bản chạy trên thiết bị thật mới được tính; slide và video chỉ để tham khảo. G1 không đạt thì sửa thiết kế hoặc đổi đội, không thêm việc. Trả tiền theo cổng đã đạt.

1. Năm cổng: chốt đề bài → bản chơi được đầu tiên → chốt vòng chơi → sẵn sàng thử nghiệm mềm → ra mắt.
2. Mỗi cổng ghi rõ bằng chứng và ai duyệt. G1 phải chạy trên 2 điện thoại thật.
3. Luật dừng: G1 không đạt thì sửa thiết kế hoặc đổi studio, không mở thêm việc.
4. Game đặt hàng thì trả tiền theo cổng đã đạt; studio giao code và tài sản liên tục.

**Câu hỏi:** Game studio tự nộp (không đặt hàng) có phải qua đủ 5 cổng?

**Đề xuất (đặc tả):** Không. Game tự nộp đi luồng hiện có (nộp, 4 cam kết, kiểm tra) rồi vào G3 và G4. Đủ 5 cổng chỉ áp dụng cho game Game9K đặt hàng theo đề bài.

### X3 · Phiếu xác nhận game của tiến sĩ

![X3](X3-phieu-xac-nhan.jpg)

- Đường dẫn: `/admin → Chuyên môn → Phiếu xác nhận`
- Đợt: B
- Ai dùng: Tiến sĩ F1, F2
- Tài liệu: Doc 13, Tham khảo MentorStar PRD
- Căn cứ: MentorStar PRD: chấm trải nghiệm theo thang 1–5, mỗi mục phải từ 4 trở lên, chấm sau khi xem ít nhất 5 người chơi thử; còn một lỗi nghiêm trọng là chưa đạt. Game9K đã có 4 cam kết studio (pháp lý, an toàn, công bằng, kỹ thuật).

1. Chơi thử ngay trong phiếu. Phiếu gắn với đúng một bản game (số bản và mã phiên bản).
2. Giữ 4 cam kết studio đang có, thêm danh sách điều kiện loại ngay.
3. Thang trải nghiệm 8 mục, mỗi mục ≥ 4/5, chấm sau khi xem ≥ 5 người chơi thử.
4. Ký bằng mã 6 số gửi email. Game đổi bản thì phải xác nhận lại.

**Câu hỏi:** Game đạt xác nhận khi nào?

**Đề xuất (đặc tả):** Cả 4 cam kết đạt, không dính điều kiện loại ngay, mọi mục thang trải nghiệm ≥ 4/5 từ ít nhất 5 người chơi thử. Game đánh dấu rủi ro cao cần 2 tiến sĩ ký.

### X4 · Đo thử nghiệm mềm và quyết định

![X4](X4-thu-nghiem-mem.jpg)

- Đường dẫn: `/admin → Chuyên môn → Thử nghiệm mềm`
- Đợt: C
- Ai dùng: ADMIN, tiến sĩ F1
- Tài liệu: Doc 04, Tham khảo MentorStar PRD
- Căn cứ: Thử nghiệm mềm (E2) và bảng số liệu studio đang chạy. MentorStar PRD: trước khi mở rộng, so từng chỉ số với ngưỡng đã chốt; không đạt thì ghi rõ phải sửa gì, không đẩy thêm người chơi.

1. Mỗi chỉ số so với ngưỡng đã chốt ở G0; đạt thì xanh, chưa đạt thì đỏ.
2. Số liệu lấy từ thử nghiệm mềm đang chạy (5% người chơi), không thêm theo dõi mới.
3. Ba quyết định: Mở rộng, Sửa rồi thử lại, Dừng. Ghi lý do và người quyết.
4. Studio thấy cùng bảng này trong trang studio, nên biết phải sửa gì.

**Câu hỏi:** Ngưỡng mặc định để mở rộng là bao nhiêu?

**Đề xuất (đặc tả):** Không lỗi văng ≥ 99%, tải ≤ 5 giây, ≥ 85% xong lượt đầu, thích ≥ 80%, quay lại ngày 1 ≥ 30%, ngày 7 ≥ 12%. Hai ngưỡng cuối là đề xuất, chỉnh lại sau 2 tháng có dữ liệu.

### X5 · Huy hiệu Tiến sĩ xác nhận trên trang game

![X5](X5-huy-hieu-game.jpg)

- Đường dẫn: `/game/[slug]`
- Đợt: B
- Ai dùng: Mọi game thủ
- Tài liệu: Doc 13
- Căn cứ: Doc 13: 27 tiến sĩ F1. Vai trò tiến sĩ chỉ là xác nhận và định hướng game; trong lúc chơi người chơi chỉ thấy game.

1. Trang game giữ nguyên bố cục hiện có (ảnh, Chơi ngay, mô tả gập mở trên điện thoại).
2. Thêm khối Tiến sĩ xác nhận: nói rõ đã xác nhận điều gì, ai, ngày nào, bản nào.
3. Trên lưới game có dấu nhỏ góc trái. Game chưa xác nhận hiện bình thường, không bị giấu.
4. Khi bấm Chơi ngay thì chỉ còn game: không huy hiệu, không chú thích chen vào.

**Câu hỏi:** Game chưa có tiến sĩ xác nhận thì sao?

**Đề xuất (đặc tả):** Vẫn hiện bình thường, chỉ không có huy hiệu. Ưu tiên xác nhận 305 game tuyển chọn trước 31/3/2027.
