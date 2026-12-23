# 97 · Rà soát 37 game tự làm: chơi 2 người cùng máy và 2 người online

Ngày 23/12/2026. **Trạng thái: chờ chủ dự án duyệt.** Tài liệu này chỉ rà soát và đề xuất, chưa viết mã game.

## 1. Kết luận

- Game9K có **37 game tự làm**: 32 game đang trên kệ và 5 game đã rút khỏi kệ.
- **5 game đã chơi được 2 người trên một máy:** Đấu pháo tuyết, Chip Và Đội Bạch Cầu, Chip Và Xe Tăng Tí Hon, Chip Tuần Tra Tế Bào, Chip Khám Phá Cơ Thể.
- **1 game đã có phòng online tới 4 người:** Xe ủi tuyết. Phòng này hiện chỉ cho người lớn đã đăng nhập và khai năm sinh.
- **Đề xuất đợt 1, 5 game:** Cờ caro, Ô ăn quan, Cờ vua 3D, Đấu pháo tuyết, Tính nhẩm 60 giây.
- **Tám game khoa học kiểu nuôi và xây dần** không nên ép thành đấu trực tiếp. Bốn game có cách chơi đôi hợp lý nếu đổi luật, một game chỉ hợp dạng thi đố, ba game nên để chơi một mình (mục 5).
- **Có một lỗi cần sửa sớm:** hàng game chơi đôi ở trang `/family` đang giới thiệu Ô ăn quan, Cờ caro và Cờ vua 3D, nhưng cả ba hiện chỉ đấu với máy (mục 3.3).

## 2. Bảng chính

**Cách đọc**

- **Phù hợp:** giữ gần nguyên luật. **Đổi luật:** chơi đôi được nhưng phải thêm hoặc sửa luật. **Không:** không hợp lý.
- **Cùng đề:** mỗi người chơi trên máy mình với cùng một đề, rồi so kết quả. Không cần chơi cùng lúc.
- **Hợp nhóm:** GĐ là nhóm gia đình, BB là nhóm bạn bè.
- **Công sức:** S là sửa trong một game, gần như chỉ thêm luật lượt và màn chọn. M là thêm một chế độ mới, hoặc nối vào phòng online. L là phải đồng bộ thời gian thực hay dựng lại phần vẽ. Công sức online giả định đã có mô-đun phòng dùng chung (mục 6), làm một lần, cỡ M.
- **Ưu tiên:** 1, 2, 3 là đợt làm. "Để sau" là chưa nên làm. "Xong" là đã đủ dùng.

### 2.1 Game giải trí, cờ và giải đố

| Game | Thể loại | Hiện có | 2 người cùng máy | 2 người online | Hợp nhóm | Công sức | Ưu tiên |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Cờ caro** | Cờ | Chỉ đấu máy | **Phù hợp.** Thay lượt trên một bàn | **Phù hợp.** Theo lượt, chỉ 2 người | GĐ cao, BB cao | Máy S, online M | **1** |
| **Ô ăn quan** | Dân gian | Chỉ đấu máy | **Phù hợp.** Mỗi người một bên bàn, hợp ông bà và cháu | **Phù hợp.** Theo lượt, chỉ 2 người | GĐ rất cao, BB vừa | Máy S, online M | **1** |
| **Cờ vua 3D** | Cờ | Chỉ đấu máy | **Phù hợp.** Bàn tự xoay sau mỗi lượt, có nút tắt xoay | **Phù hợp.** Theo lượt, chỉ 2 người | GĐ cao, BB cao | Máy S, online M | **1** |
| **Đấu pháo tuyết** | Bắn theo lượt | **Có 2 người chung máy** | **Đã có** | **Phù hợp.** Theo lượt, gửi góc, lực và kiểu ném, chỉ 2 người | GĐ cao, BB rất cao | Online M | **1** |
| **Tính nhẩm 60 giây** | Đố nhanh, Toán | Một mình | **Phù hợp.** Chia đôi màn, cùng câu hỏi. Mỗi người chọn mức riêng để bố mẹ và con cân sức | **Phù hợp.** Cùng đề, tới 4 người | GĐ rất cao, BB cao | Máy M, online M | **1** |
| Xây tháp | Canh nhịp | Một mình | **Phù hợp.** Thay lượt, mỗi người một tầng trên cùng tòa tháp | **Đổi luật.** Hai tháp, cùng nhịp cần cẩu, so số tầng, tới 4 người | GĐ cao, BB cao | Máy S, online M | 2 |
| Chip Taxi Xếp Xe | Giải đố, 40 màn cố định | Một mình | **Đổi luật.** Thay lượt giải, so số nước | **Phù hợp.** Cùng màn, ai ít nước hơn, tới 4 người | GĐ vừa, BB cao | Online S | 2 |
| Sudoku 4 mức | Giải đố | Một mình | **Đổi luật.** Chỉ hợp cùng nhau giải một bảng | **Phù hợp.** Cùng đề, so thời gian, tới 4 người | GĐ vừa, BB cao | Online M | 2 |
| Dò mìn | Giải đố | Một mình | **Đổi luật.** Thay lượt mở ô, trúng mìn thì mất lượt | **Phù hợp.** Cùng bãi mìn, so thời gian, tới 4 người | GĐ thấp, BB cao | Máy S, online M | 2 |
| Chip Thám Tử Qua Sông | Câu đố suy luận | Một mình, có câu đố của ngày và **mã thách bạn cùng đề** | **Đổi luật.** Bố mẹ và con bàn nhau, mỗi người một chuyến đò | **Đã có dạng cùng đề** qua mã 7 ký tự | GĐ cao, BB cao | Máy S | 2 |
| Chip Tranh Ô Số | Giải đố | Một mình, có tranh của ngày | **Đổi luật.** Cùng giải, thay lượt tô | **Phù hợp.** Cùng tranh, so thời gian, tới 4 người | GĐ vừa, BB vừa | Online S | 2 |
| Chip Tô Rừng | Tô màu thư giãn | Một mình, có tranh của ngày | **Phù hợp, dạng hợp tác.** Hai người cùng tô một tranh trên máy tính bảng. Hợp bé nhỏ với bố mẹ | **Đổi luật.** Cùng tranh rồi so. Tô chung qua mạng thì tốn công mà ít vui hơn | GĐ rất cao, BB thấp | Máy M | 2 |
| Xe ủi tuyết | Lái xe 3D | **Có phòng online tới 4 người** | **Đổi luật.** Chia đôi màn phải vẽ 3D hai lần, chỉ hợp laptop | **Đã có** | GĐ cao, BB rất cao | Máy L | Xong |
| Mê cung Giáng Sinh | Mê cung ghép chữ | Một mình | **Đổi luật.** Hai chim trong một mê cung, cần phím hoặc nút riêng thay cho vuốt | **Phù hợp.** Cùng mê cung, đua về đích, tới 4 người | GĐ cao, BB vừa | Máy M, online M | 3, trước Noel 2027 |
| Gấp chuỗi | Giải đố khoa học | Một mình | **Đổi luật.** Thay lượt giải cùng một chuỗi | **Phù hợp.** Cùng màn, so mức năng lượng | GĐ thấp, BB vừa | Online S | 3 |
| Ghép số 2048 | Ghép số | Một mình | **Đổi luật.** Hai bàn cạnh nhau, chỉ hợp laptop và máy tính bảng | **Phù hợp.** Cùng dãy số rơi, có giờ, tới 4 người | GĐ vừa, BB vừa | Online M | 3 |
| Chip Giao Hàng | Lái xe 3D | Một mình | **Không.** Vẽ 3D hai lần, màn quá nhỏ | **Đổi luật.** Cùng màn rồi so điểm, chưa làm đua trực tiếp | GĐ vừa, BB cao | Online M | 3 |
| Bắn sao trong vòng tròn | Bắn hành động | Một mình | **Đổi luật.** Hai tàu cùng đội, phải làm lại camera | **Đổi luật.** Thời gian thực, nhiều vật thể | GĐ thấp, BB cao | L | Để sau |
| Cờ vua Thang Đấu | Cờ, leo thang | Một mình, 8 đối thủ máy | **Không.** Đây là hành trình thắng từng đối thủ máy. Hai người dùng Cờ vua 3D | **Không.** Lý do như bên | Thấp | Không làm | Không làm |

### 2.2 Game khoa học hành động

Các game này hợp gia đình nhất vì đã có hai nhân vật và hai bộ điều khiển.

| Game | Thể loại | Hiện có | 2 người cùng máy | 2 người online | Hợp nhóm | Công sức | Ưu tiên |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Chip Và Xe Tăng Tí Hon | Giữ tuyến | **Có: cùng đội và đấu nhau** | **Đã có** | **Phù hợp.** Thời gian thực. Bản đồ ô vuông nên dễ đồng bộ nhất trong nhóm này | GĐ rất cao, BB cao | Online L | 3, làm trước trong nhóm |
| Chip Và Đội Bạch Cầu | Bảo vệ | **Có: cùng đội và đấu nhau** | **Đã có** | **Phù hợp.** Thời gian thực | GĐ rất cao, BB cao | Online L | 3 |
| Chip Tuần Tra Tế Bào | Đánh trùm | **Có: cùng đội**, mỗi người một loại bạch cầu | **Đã có** | **Phù hợp.** Hợp tác, thời gian thực | GĐ cao, BB cao | Online L | 3 |
| Chip Khám Phá Cơ Thể | Đi cảnh | **Có: cùng đội.** Ẩn trên điện thoại nhỏ | **Đã có** trên laptop và máy tính bảng | **Đổi luật.** Nhảy cần phản hồi tức thì. Nên thi cùng màn rồi so điểm | GĐ cao, BB cao | Cùng đề S | 3 |
| Chip Nối Đường Thần Kinh | Giải đố nối đường, 30 màn | Một mình | **Đổi luật.** Một người nối dây, một người đặt bao myelin | **Phù hợp.** Cùng tình huống, so sao | GĐ vừa, BB vừa | Máy M, online S | 3 |

### 2.3 Game khoa học nuôi và xây dần

| Game | Thể loại | Hiện có | 2 người cùng máy | 2 người online | Hợp nhóm | Công sức | Ưu tiên |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Chip Hoà Cùng Nhịp Đập** | Quản lý tim phổi | Một mình | **Đổi luật.** Chia vai: một người giữ nhịp tim, một người giữ nhịp thở | **Đổi luật.** Cùng chia vai, nhưng kém vui khi không ngồi cạnh | GĐ cao, BB thấp | Máy M | 2 |
| Chip Trồng Vườn Đậu | Di truyền | Một mình | **Đổi luật.** Hai người đoán tỉ lệ đời con, đếm 160 cây, ai gần hơn thì được điểm | **Đổi luật.** Cùng cặp lai, cùng đoán | GĐ vừa, BB vừa | Máy M | 3 |
| Chip Ghép Phân Tử | Hoá học | Một mình | **Đổi luật.** Chia đôi màn, cùng cân bằng một phản ứng | **Đổi luật.** Cùng bộ phản ứng, so thời gian, tới 4 người | GĐ thấp, BB vừa (bạn cùng lớp) | M | 3 |
| Chip Du Lịch Trong Bụng | Tiêu hoá | Một mình | **Đổi luật.** Chia vai: một người gắp món, một người nhỏ enzyme | **Không.** Không có nhịp chung để hai máy cùng chơi | GĐ cao, BB thấp | Máy M | 3 |
| Chip Nối Mạch Carbon | Hoá hữu cơ | Một mình | **Không** với phần xây dần | **Đổi luật.** Chỉ hợp dạng thi đố nhận chất, chọn vật liệu | GĐ thấp, BB vừa (bạn cùng lớp) | M | Để sau |
| Chip Soi Giọt Nước Màu | Nuôi vi sinh vật | Một mình | **Không** | **Không** | Khoe thành quả | Không làm | Không làm |
| Chip Thăm Tế Bào Lá | Xây tế bào | Một mình | **Không** | **Không** | Khoe thành quả | Không làm | Không làm |
| Chip Chăm Ruộng Lúa | Nuôi lúa 120 ngày | Một mình | **Không** | **Không** | Khoe thành quả | Không làm | Không làm |

### 2.4 Game đã rút khỏi kệ

Năm game này bị rút ngày 17/12/2026 vì giao diện chưa đạt cổng 2. Muốn làm chơi đôi thì phải làm lại giao diện trước.

| Game | Thể loại | Hiện có | 2 người cùng máy | 2 người online | Hợp nhóm | Công sức | Ưu tiên |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Lật thẻ trí nhớ | Trí nhớ | Một mình | **Phù hợp.** Thay lượt, đúng thì đi tiếp. Trẻ nhỏ ngang sức người lớn | **Phù hợp.** Theo lượt, tới 4 người | GĐ rất cao, BB vừa | S, cộng giao diện mới M | Cân nhắc ở đợt 3 |
| Rắn săn mồi | Hành động | Một mình | **Phù hợp.** Hai rắn một sân, WASD và mũi tên | **Phù hợp.** Thời gian thực, tới 4 người | GĐ vừa, BB cao | M, online L, cộng giao diện mới | Để sau |
| Chạm nhanh | Phản xạ | Một mình | **Phù hợp.** Chia đôi màn | **Phù hợp.** Cùng đề | GĐ cao, BB vừa | S, cộng giao diện mới | Để sau |
| Nối số 1→25 | Tập trung | Một mình | **Phù hợp.** Hai lưới cạnh nhau, laptop và máy tính bảng | **Phù hợp.** Cùng lưới, so thời gian | GĐ vừa, BB vừa | S, cộng giao diện mới | Để sau |
| Xếp 5 bi cùng màu | Giải đố | Một mình | **Đổi luật.** Thay lượt trên một bàn | **Đổi luật.** Cùng dãy bi | GĐ thấp, BB thấp | M, cộng giao diện mới | Để sau |

## 3. Hạ tầng nhiều người hiện có

### 3.1 Cái gì đã chạy, cái gì mới là thiết kế

| Phần | Tình trạng | Ghi chú |
| --- | --- | --- |
| Phòng online Xe ủi tuyết, tới 4 người | **Đã chạy** | Mã 8 ký tự, link, mã QR, không chat. Mã ở `public/g/snow-plow-net.js` |
| Nối thẳng giữa các máy (WebRTC) | **Đã chạy trong test** | 3/3 test P2P đạt khi chạy lại ngày 23/12/2026. **Chưa có bằng chứng thử hai máy thật khác mạng** |
| Đường dự phòng qua Supabase Realtime | **Có mã, chưa thử với Supabase thật** theo tài liệu 18 | Tốn hạn mức, chỉ dùng khi không nối thẳng được |
| `public/g/realtime-config.js` | **Đã chạy** | Tệp cấu hình phòng: công tắc bật tắt, bật tắt P2P, máy chủ STUN và Supabase. Không phải một game |
| Mô-đun phòng dùng chung cho nhiều game | **Chưa có** | Mã hiện gắn tên phòng, phi công và 4 chỗ của Xe ủi tuyết |
| Nhóm bạn bè và nhóm gia đình | **Đã chạy** | Mã mời, đua XP tuần, gửi game cho người nhà, giới hạn giờ. Xe ủi tuyết gửi được link phòng kèm tên nhóm |
| Thách bạn (`/c/[code]`) | **Đã chạy** | So điểm trong 7 ngày. Link **chỉ mang điểm, không mang đề**, nên game sinh đề ngẫu nhiên chưa công bằng |
| Cùng đề | **Có ở vài game** | Tranh của ngày (Tô Rừng, Tranh Ô Số), câu đố ngày và mã thách (Thám Tử Qua Sông), các game màn cố định |
| Bóng ma (chạy cùng bản ghi của bạn) | **Mới là thiết kế** | Có trong luật N3 và tài liệu nghiên cứu, chưa có mã |
| Chơi theo lượt không cần cùng lúc | **Chưa có** | Cần lưu ván trên máy chủ, tức là một migration |

### 3.2 Trẻ em chưa chơi online được với bố mẹ

Luật N3 nói phòng nhóm gia đình miễn phí cho mọi người. Nhưng từ 20/12/2026, phòng online chỉ mở cho **người lớn đã đăng nhập và khai năm sinh** (`src/lib/coop/online.ts`). Lý do là khi nối thẳng, các máy trong phòng và máy chủ bắt tay bên ngoài thấy địa chỉ IP của nhau.

Vì vậy trẻ em hiện chơi cùng bố mẹ bằng **một máy** hoặc **cùng đề rồi so điểm**. Đợt 1 làm phần cùng máy trước là vì thế.

### 3.3 Lỗi thấy khi rà soát, chưa sửa

1. **Hàng game chơi đôi ở `/family` giới thiệu sai.** `OWN_TOGETHER` trong `src/lib/shelves/family.ts` ghi Ô ăn quan, Cờ caro, Cờ vua 3D là "hai người một máy", nhưng cả ba chỉ đấu với máy. Làm xong đợt 1 thì câu này thành đúng. Nếu đợt 1 chưa làm ngay thì nên gỡ ba game ra trước.
2. **Năm game có 2 người thật lại vắng mặt** ở hàng đó và ở bộ tìm "Hai người một máy" của Chip (`src/lib/search/finder.ts`).

Cả hai là việc cỡ S, làm được ngay, không cần chờ game mới.

## 4. Đề xuất đợt 1

| Thứ tự | Game | Làm gì | Vì sao |
| --- | --- | --- | --- |
| 1 | **Cờ caro** | Cùng máy, rồi online | Ai cũng biết chơi, ván ngắn. Thay lượt đơn giản nhất nên dùng làm mẫu cho các game sau |
| 2 | **Ô ăn quan** | Cùng máy, rồi online | Trò Việt Nam, ba thế hệ chơi được |
| 3 | **Cờ vua 3D** | Cùng máy, rồi online | Nhu cầu rõ nhất ở cả bố mẹ và nhóm bạn. Luật cờ đã có sẵn, chỉ thay máy bằng người thứ hai |
| 4 | **Đấu pháo tuyết** | Online | Cùng máy đã xong, theo lượt nên không sợ mạng chậm. Đang đúng mùa |
| 5 | **Tính nhẩm 60 giây** | Cùng máy, rồi cùng đề online | Chọn mức riêng cho từng người nên con thắng được bố mẹ. Có giá trị học |

**Chia hai bước, bước 1 không cần chờ bước 2:**

- **Bước 1, cùng máy:** Cờ caro, Ô ăn quan, Cờ vua 3D, Tính nhẩm. Kèm sửa hai lỗi ở mục 3.3. Không cần mạng, không cần database, trẻ em chơi được ngay.
- **Bước 2, online:** tách mô-đun phòng dùng chung từ Xe ủi tuyết, rồi nối Cờ caro làm thử trước. Thử trên hai điện thoại khác mạng. Đạt thì nối bốn game còn lại.

**Đợt 2:** Xây tháp và Hoà Cùng Nhịp Đập (cùng máy); Tô Rừng (hợp tác trên máy tính bảng); Thám Tử Qua Sông (cùng máy); gói "Thách bạn cùng đề" cho Taxi Xếp Xe, Sudoku, Dò mìn, Tranh Ô Số.

**Đợt 3:** Xe Tăng Tí Hon online trước, đạt rồi mới tới Đội Bạch Cầu và Tuần Tra Tế Bào. Các game còn lại xét theo số lượt chơi đôi thật của đợt 1 và 2.

## 5. Game khó chơi hai người: nói thẳng

- **Nên để chơi một mình:** Giọt Nước Màu, Tế Bào Lá, Ruộng Lúa. Niềm vui là tự nuôi và chờ lớn lên qua nhiều phiên. Người thứ hai không có việc để làm, và chia một kho tài nguyên thì dễ cãi nhau. Với nhóm, chỉ nên khoe kết quả hoặc so số sao.
- **Chơi đôi được nếu thêm chế độ riêng:**
  - Hoà Cùng Nhịp Đập: chia vai tim và phổi. Đây là game hợp lý nhất, vì trong cơ thể tim và phổi cũng phải phối hợp.
  - Vườn Đậu: cùng đoán rồi đếm. Đúng cách Mendel làm và không cần chơi nhanh. Tính điểm theo độ gần, không đặt điểm ăn thua.
  - Ghép Phân Tử: thi cân bằng phản ứng.
  - Du Lịch Trong Bụng: chia vai gắp món và nhỏ enzyme.
- **Chỉ hợp thi đố:** Nối Mạch Carbon. Nên chờ số liệu của Ghép Phân Tử.
- **Không cần chế độ đôi:** Cờ vua Thang Đấu, vì đã có Cờ vua 3D.

## 6. Luật chung cho mọi chế độ 2 người

1. Mở game vẫn vào chơi một mình. "2 người cùng máy" là nút phụ ở màn đầu. Phòng online chỉ vào bằng "Chơi cùng bạn", link hoặc mã. Không có sảnh ghép người lạ.
2. Miễn phí hoàn toàn. Không chat. Người chơi hiện bằng biệt danh hoặc "Người 1, Người 2", không hiện tên thật.
3. Ván 2 người **không tính kỷ lục và không gửi điểm**, như năm game đang làm. Riêng cùng đề thì mỗi người chơi trên máy mình nên vẫn tính điểm.
4. Không cược điểm. Thua thì có "Chơi lại" và câu động viên, không trừ gì.
5. Mất mạng giữa ván: theo lượt thì giữ ván và cho vào lại bằng mã; bạn không quay lại thì chơi tiếp với máy.
6. Không đồng hồ ép lượt trong cờ. Tính nhẩm vẫn có 60 giây vì đó là luật của game.
7. **Trên một máy:**
   - Theo lượt: ghi rõ "Lượt của…", không cần chia màn.
   - Cùng lúc trên laptop: người 1 dùng WASD, người 2 dùng phím mũi tên.
   - Cùng lúc trên điện thoại: hai nửa màn, nút từ 44px. Màn quá nhỏ thì ẩn chế độ đó, như Khám Phá Cơ Thể.
8. **Thời gian thực online:** một máy giữ trạng thái, máy kia gửi thao tác. Lõi của bốn game hành động khoa học đã tách khỏi phần vẽ nên làm được, nhưng vẫn là việc lớn.

**Việc nền cần làm một lần:**

| Việc | Công sức | Phục vụ |
| --- | --- | --- |
| Mô-đun phòng dùng chung, tách từ `snow-plow-net.js` | M | Mọi game online |
| "Thách bạn cùng đề": link mang thêm mã đề. Cần một migration, và game đổi sang sinh đề theo mã | M | Sudoku, Dò mìn, Tính nhẩm, 2048, Mê cung |

Phòng hiện dựa vào máy chủ bắt tay PeerJS công cộng, miễn phí nhưng không cam kết hoạt động liên tục. Khi có nhiều game dùng, nên xét tự chạy máy chủ này để đi hẳn qua hạ tầng của Game9K.

## 7. Chủ dự án cần quyết

1. **Duyệt đợt 1** gồm 5 game và thứ tự hai bước ở mục 4?
2. **Trẻ em có được chơi online không?** Đề xuất: **giữ nguyên, chỉ người lớn**. Trẻ em chơi cùng máy và cùng đề. Muốn mở phòng cho trẻ trong nhóm gia đình thì cần ý kiến luật sư và một đường truyền không để lộ địa chỉ IP, có thể phát sinh chi phí.
3. **Lật thẻ trí nhớ có làm lại không?** Đây là game rất hợp trẻ nhỏ chơi với bố mẹ nhưng đã rút khỏi kệ. Đề xuất: xét ở đợt 3, sau khi thấy số liệu đợt 1.

## 8. Phụ lục: hồ sơ từng game

Địa chỉ mỗi game là `/play/` cộng tên ở cột đầu.

| Địa chỉ | Tên | Môn học | Điều khiển | Nhịp chơi |
| --- | --- | --- | --- | --- |
| `g9k-gomoku` | Cờ caro | | Chạm, chuột, phím | Theo lượt |
| `g9k-mandarin-square-capturing` | Ô ăn quan | | Chạm, chuột, phím | Theo lượt |
| `g9k-chess-3d` | Cờ vua 3D | | Chạm, chuột, phím | Theo lượt |
| `g9k-chess-ladder` | Cờ vua Thang Đấu | | Chạm, chuột, phím | Theo lượt |
| `g9k-snow-duel` | Đấu pháo tuyết | | Chạm, chuột, phím | Theo lượt |
| `g9k-mental-math` | Tính nhẩm 60 giây | Toán | Chạm, chuột | Có giờ |
| `g9k-tower-stack` | Xây tháp | | Chạm, chuột, phím | Thời gian thực |
| `g9k-chip-taxi-puzzle` | Chip Taxi Xếp Xe | | Chạm, chuột, phím | Tự do |
| `g9k-sudoku` | Sudoku 4 mức | | Chạm, chuột, phím | Tự do, tính giờ |
| `g9k-minesweeper` | Dò mìn | | Chạm, chuột, phím | Tự do, tính giờ |
| `g9k-river-detective` | Chip Thám Tử Qua Sông | Suy luận, Toán | Chạm, chuột, phím | Tự do |
| `g9k-grid-reveal` | Chip Tranh Ô Số | | Chạm, chuột, phím | Tự do, tính giờ |
| `g9k-forest-reveal` | Chip Tô Rừng | | Chạm, chuột, phím | Tự do, tính giờ |
| `g9k-snow-plow` | Xe ủi tuyết | | Chạm, chuột, phím | Thời gian thực |
| `g9k-snow-maze` | Mê cung Giáng Sinh | Từ vựng | Vuốt, phím | Tự do, tính giờ |
| `g9k-chain-fold` | Gấp chuỗi | Sinh học (protein) | Chạm, chuột, phím | Tự do |
| `g9k-2048` | Ghép số 2048 | | Vuốt, phím | Tự do |
| `g9k-chip-courier` | Chip Giao Hàng | | Chạm, phím | Thời gian thực |
| `g9k-star-raid` | Bắn sao trong vòng tròn | | Chạm, chuột, phím | Thời gian thực |
| `g9k-organ-tank` | Chip Và Xe Tăng Tí Hon | Sinh học (cơ quan, miễn dịch) | Chạm, phím | Thời gian thực |
| `g9k-immune-team` | Chip Và Đội Bạch Cầu | Sinh học (miễn dịch) | Chạm, chuột, phím | Thời gian thực |
| `g9k-cell-patrol` | Chip Tuần Tra Tế Bào | Sinh học (miễn dịch) | Chạm, chuột, phím | Thời gian thực |
| `g9k-chip-runner` | Chip Khám Phá Cơ Thể | Sinh học (cơ quan, miễn dịch) | Chạm, phím | Thời gian thực |
| `g9k-nerve-path` | Chip Nối Đường Thần Kinh | KHTN 8, Sinh học 11 | Chạm, chuột | Tự do |
| `g9k-heart-beat` | Chip Hoà Cùng Nhịp Đập | KHTN 8 | Chạm, chuột, phím cách | Nuôi dần |
| `g9k-pea-garden` | Chip Trồng Vườn Đậu | Sinh học 12 | Chạm, chuột | Nuôi dần |
| `g9k-molecule-lab` | Chip Ghép Phân Tử | Hoá học, lớp 8–9 | Chạm, chuột | Nuôi dần và giải đố |
| `g9k-meal-journey` | Chip Du Lịch Trong Bụng | KHTN 8 | Chạm, chuột, phím | Nuôi dần |
| `g9k-carbon-chain` | Chip Nối Mạch Carbon | Hoá học 11, 12 | Chạm, chuột, phím cách | Nuôi dần |
| `g9k-pond-drop` | Chip Soi Giọt Nước Màu | Sinh học (vi sinh vật) | Chạm, chuột, phím cách | Nuôi dần |
| `g9k-leaf-cell` | Chip Thăm Tế Bào Lá | Sinh học 10 | Chạm, chuột, phím cách | Nuôi dần |
| `g9k-rice-field` | Chip Chăm Ruộng Lúa | Sinh học 11 | Chạm, chuột, phím cách | Nuôi dần |
| `g9k-memory-match` | Lật thẻ trí nhớ (đã rút) | | Chạm, chuột | Tự do, tính giờ |
| `g9k-snake` | Rắn săn mồi (đã rút) | | Vuốt, nút, phím | Thời gian thực |
| `g9k-quick-tap` | Chạm nhanh (đã rút) | | Chạm, chuột | Có giờ |
| `g9k-number-order` | Nối số 1→25 (đã rút) | | Chạm, chuột | Tính giờ |
| `g9k-five-balls` | Xếp 5 bi cùng màu (đã rút) | | Chạm, chuột, phím | Tự do |

**Đã kiểm thế nào:** đọc mã 37 game; mở màn đầu của cả 37 game ở cỡ điện thoại 390×844 và laptop 1440×900; vào ván đôi của Đội Bạch Cầu, Xe Tăng Tí Hon và Tuần Tra Tế Bào ở cả hai cỡ. Với Đấu pháo tuyết và Khám Phá Cơ Thể, mới xác nhận nút chọn 2 người và đọc mã. Test P2P đạt 3/3. Test phòng qua đường giả lập (`snow-plow-coop.test.mjs`) đỏ một lần ở bước người thứ 5 vào phòng khi máy chạy chung hai bộ test; chạy riêng thì cả 4 bài đều đạt (chia làm hai lần chạy).

**Chưa kiểm:** chơi với người thật, máy thật khác mạng, và nhu cầu thật của người chơi Game9K. Mức hợp nhóm, công sức và ưu tiên là đánh giá của người rà soát, chưa có số liệu đo.
