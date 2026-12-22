# 74 · Chip Soi Giọt Nước Màu (tên cũ: Giọt Nước Ao; Pond Drop): idle nuôi vi sinh vật

Đổi tên (22/12/2026, chủ dự án chốt): "Giọt Nước Ao" thành **"Chip Soi Giọt Nước Màu"** ở cả 12 ngôn ngữ (tiếng Anh: "Chip and the Colorful Drop"), cùng kiểu tên với "Chip Tô Rừng" và "Chip Tranh Ô Số". Mã game `g9k-pond-drop` và đường dẫn `/play/g9k-pond-drop` giữ nguyên. Đã cân nhắc và bỏ: "Giọt Nước Mưa" (giọt mưa vừa rơi gần như không có sinh vật; sinh vật trong game sống ở nước đứng lâu ngày) và "Thế Giới Trong Giọt Nước" (chủ dự án thấy cũ).

Trạng thái (22/12/2026): xong bản đầu, **chờ chủ dự án duyệt ảnh**. Có một migration, **chưa áp lên Supabase**. Cổng 2 còn thiếu một bước: đặt ảnh cạnh game top, xem mục 7.

| | |
| --- | --- |
| Mã game | `g9k-pond-drop`, chơi ở `/play/g9k-pond-drop`, file ở `public/g/pond-drop/` |
| Thể loại | Idle, thư giãn, mô phỏng hệ sinh thái. Xếp vào `puzzle` vì kho chưa có danh mục idle |
| Kỹ năng | LOGIC, phụ MATH |
| Mã và hình | Game9K tự viết, tự vẽ bằng code. Font Baloo 2 và Plus Jakarta Sans (SIL OFL 1.1), dùng lại từ Chip Giao Hàng |

## 1. Cổng 1: Vì sao làm game này

Chủ dự án thấy một game nuôi vi sinh vật trên RUN.world và muốn Game9K có game cùng thể loại. Game này thiết kế từ đầu, chỉ học cơ chế chung của thể loại.

**Người chơi có muốn không?**

- **Strain (RUN.world):** 40.003 lượt chơi từ 12/06 tới 22/12/2026, 163 bình luận, nhưng chỉ 94 lượt thích. RUN không công bố số người chơi riêng biệt (phiên cha đọc từ API công khai ngày 22/12/2026).
- **Cell to Singularity**, game idle về tiến hoá: khoảng 35–36 triệu lượt cài theo ước tính của [AppBrain](https://www.appbrain.com/app/cell-to-singularity-evolution/com.computerlunch.evolution) và [AppGoblin](https://appgoblin.info/apps/com.computerlunch.evolution). Đây là bằng chứng mạnh nhất rằng chủ đề này có người chơi.
- **CrazyGames, thể loại clicker:** chơi trung bình 15 phút, D1 6,6%. Puzzle là 21 phút và 6,2% ([tài liệu CrazyGames](https://docs.crazygames.com/resources/monetizing-clicker/), ghi lại trong `research_notes/Gây quỹ và phát hành game studio/portals_major.md`).
- **YouTube Playables:** Simulation chiếm 22,3% lượt chơi, đứng thứ hai ([Playables Radar](https://playablesradar.com/), ước tính bên thứ ba).
- **Chưa có** số liệu của chính Game9K về game idle, và chưa có số riêng cho người chơi Việt Nam.

**Khoảng trống kho:** đếm ngày 22/12/2026, 19 trong 2.177 game tuyển chọn có chữ idle, clicker hoặc incremental trong dữ liệu. Không tên game nào có chữ về vi sinh vật. Trong các game tự làm chưa có game idle.

**Đã có studio nào làm chưa?** Cell to Singularity là game trên điện thoại và Steam, có mua bán. Tôi chưa tìm thấy bản nhúng web không mua bán về chủ đề này.

| Mục | Điểm | Lý do |
| --- | --- | --- |
| Nhu cầu (0,40) | 78 | Chủ đề có hit lớn, thể loại giữ chân ngang puzzle. Trừ điểm vì Strain ít lượt thích và chưa có số của Game9K |
| Khoảng trống (0,25) | 88 | Chưa có game vi sinh, ít game idle, ít game khoa học |
| Điểm, kỷ lục, Thách bạn (0,20) | 66 | Chấm lại từ 62 sau khi đổi sang sao: Thách bạn nay công bằng và có mục tiêu rõ. Chưa cao hơn vì trần 30 sao làm nhiều người hoà nhau |
| Làm đẹp trong một đợt (0,15) | 72 | Hình 2D vẽ bằng code, không cần tài sản ngoài |

G = 0,40·78 + 0,25·88 + 0,20·66 + 0,15·72 = **77,2**. Từ 70 trở lên nên được làm. Điểm từng mục là đánh giá của người làm, không phải số đo.

## 2. Luật chơi

Người chơi nuôi một giọt nước ao dưới kính hiển vi. Chín nhóm sinh vật có thật và một loại virus tự tạo ra **sinh khối**; sinh khối dùng để nuôi thêm đàn.

1. **Chạm vào giọt nước** để nhỏ dưỡng chất: được sinh khối ngay, tế bào gần đó nhân đôi.
2. **Nuôi thêm đàn.** Mỗi đàn đắt hơn đàn trước 14%. Đạt 10, 25, 50, 100, 150, 200, 300, 400 đàn thì sinh khối của loài nhân đôi.
3. **Giữ lưới thức ăn cân bằng.** Mỗi đàn thợ săn cần 2 đàn mồi. Hai loài cùng ăn một mồi thì phải chia nhau.
   - Thiếu mồi: thợ săn làm ít đi theo tỉ lệ. Không loài nào chết.
   - Đủ mồi: loài bị ăn được thêm tới 50%, vì dưỡng chất quay lại nước.
4. **Chọn môi trường:** Nắng, Lá mục hoặc Nhiều oxy. Nhóm hợp môi trường được ×1,5 ngay.
5. **Đột biến** đến khi thanh thế hệ đầy; càng nhiều đàn thì càng nhanh. Xác suất luôn hiện trên màn hình: **lợi 20%, trung tính 50%, hại 30%** (tăng lên cho dễ chơi, xem mục 5).
   - Lợi: lan ra trong đàn của nhóm có đột biến. Trong game, mọi bên hợp nước cùng được ×1,15 cho tới hết giọt.
   - Trung tính: chỉ một tế bào đổi màu.
   - Hại: tế bào đó biến mất, người chơi không mất gì.
6. **Tiến hoá đặc điểm:** nuôi đủ 10 đàn thì mua được đặc điểm riêng của loài, ×3.
7. **Lá rơi** đúng mỗi 45 giây, không ngẫu nhiên. Chạm vào lá được sinh khối bằng 12 giây.
8. **Giọt mới:** có từ 5 loài và ít nhất 1 bào nang thì được kết giọt. Mỗi bào nang cho mọi giọt sau thêm 6%, giữ mãi. Đàn, đặc điểm và thích nghi bắt đầu lại.
9. **Năm nơi sống** mở theo tổng số bào nang: Ao sen (0), Ruộng lúa (3), Vũng mưa (12), Rêu ẩm (30), Hồ lớn (80). Mỗi nơi giúp vài loài khác nhau.

**Khác với Strain:** không phòng thí nghiệm, không lai giống sưu tầm, không tiền cao cấp. Điểm riêng của game là lưới thức ăn phải giữ cân bằng, và người chơi chọn môi trường chứ không chọn đột biến.

## 3. Lượt chơi, yêu cầu và sao

Chủ dự án duyệt ngày 22/12/2026: điểm tính theo yêu cầu làm xong, có yêu cầu ngắn ở phút đầu, và có bộ đếm trong sổ quan sát.

- **Một lượt là một giọt nước.** `round_start` gửi ở lần chạm hoặc lần mua đầu tiên. `round_end` gửi khi người chơi bấm "Kết giọt này".
- **Điểm là tổng sao của các yêu cầu làm xong trong giọt đó**, số nguyên từ 0 tới 30, cao hơn là tốt hơn (DESC).
- **Sinh khối, bào nang, tốc độ và may rủi không cộng vào điểm.** Bào nang chỉ giúp nuôi nhanh hơn.
- Đóng trang giữa chừng thì không gửi điểm, giọt vẫn được lưu. Lần sau chạm vào là một `round_start` mới.

Luôn có đúng một yêu cầu đang làm. Làm xong thì yêu cầu kế tiếp hiện ra. Không đếm ngược, không phạt khi bỏ dở, không bắt quay lại vào ngày khác.

| # | Yêu cầu | Sao | Dạy điều gì |
| --- | --- | --- | --- |
| 1 | Chạm vào giọt nước 15 lần | 1 | Cách cho ăn |
| 2 | Nuôi đủ 5 đàn vi khuẩn | 1 | Cách nuôi thêm |
| 3 | Đổi điều kiện nước một lần | 1 | Môi trường |
| 4 | Nuôi 3 đàn trùng giày, đủ vi khuẩn làm mồi | 2 | Thợ săn cần mồi |
| 5 | Quan sát 3 đột biến, loại nào cũng tính | 2 | Đột biến là ngẫu nhiên |
| 6 | Chạm vào 2 chiếc lá rơi | 1 | Chất hữu cơ nuôi giọt nước |
| 7 | Tiến hoá một đặc điểm | 2 | Đặc điểm riêng của loài |
| 8 | Có 5 loài cùng sống | 3 | Đa dạng loài |
| 9 | Giữ mọi thợ săn đủ mồi 60 giây, tính cộng dồn | 3 | Cân bằng lưới thức ăn |
| 10 | Tiến hoá 4 đặc điểm | 3 | |
| 11 | Yêu cầu riêng của nơi sống | 4 | Loài nào hợp nơi nào |
| 12 | Chuỗi ba bậc: vi khuẩn, trùng giày, amip | 4 | Chuỗi thức ăn |
| 13 | Lưới thức ăn có 7 loài | 3 | |

Yêu cầu 11 theo nơi sống: Ao sen 10 đàn mỗi loài quang hợp; Ruộng lúa 40 đàn vi khuẩn lam; Vũng mưa 20 đàn trùng roi xanh; Rêu ẩm 5 đàn luân trùng; Hồ lớn 25 đàn thể thực khuẩn.

**Có công bằng không?** Đo bằng người chơi máy, mỗi nơi sống một giọt:

| Bào nang | Nơi sống | Sao | Thời gian để đủ sao |
| --- | --- | --- | --- |
| 0 (người mới) | Ao sen | 30/30 | 10,4 phút |
| 3 | Ruộng lúa | 30/30 | 8,2 phút |
| 12 | Vũng mưa | 30/30 | 4,7 phút |
| 30 | Rêu ẩm | 30/30 | 5,8 phút |
| 80 | Hồ lớn | 30/30 | 2,3 phút |
| 400 | Ao sen | 30/30 | 1,5 phút |

- Bảng tuần lấy điểm cao nhất của mỗi người, không cộng dồn, và hoà điểm thì cùng hạng. Vì vậy người mới có thể ngang người cũ ngay trong một tới ba giọt.
- **Đánh đổi:** trần 30 sao nên nhiều người sẽ hoà nhau ở hạng 1. Người đã đạt 30 không còn kỷ lục để phá; họ còn mục tiêu là các nơi sống và sổ quan sát.

**Nút "Đi tới"** trên thẻ yêu cầu chuyển tới đúng tab, đưa loài hoặc nút cần dùng vào tầm nhìn và cho sáng viền vài giây. Trong lúc đó thẻ đổi sang một dòng hướng dẫn ngắn. Sao tự cộng khi làm xong, không có nút "Nhận", và không bao giờ bắt buộc bấm "Đi tới".

**Thẻ mua ghi rõ trước và sau**, ví dụ "342 → 351/giây", cho cả nuôi đàn, đặc điểm và dụng cụ. Số sau đã tính mốc nhân đôi và mồi, nên khi thợ săn thiếu mồi, người chơi thấy ngay mua thêm không giúp gì.

**Thưởng tự vào chỗ:** xong yêu cầu thì sao bay từ thẻ lên ô sao ở góc trên. Không có nút nhận. Tab có việc mới chỉ có viền sáng nhẹ, tắt khi đã mở; không chấm đỏ, không số đếm.

**Sổ quan sát:** "Đã thấy X/40 đặc điểm", mỗi loài có bốn điều để thấy và một thanh bốn nấc. Tiến trình lưu trên máy, giữ qua các giọt.

| Điều để thấy | Cách thấy |
| --- | --- |
| Hình dáng | Thả loài đó vào giọt nước |
| Nước hợp | Loài đang sống khi chọn đúng môi trường của nó |
| Sinh sản | Nuôi đủ 25 đàn |
| Đặc điểm riêng | Tiến hoá đặc điểm của loài |

## 3b. Kiếm được và để tiêu

Chủ dự án duyệt ngày 22/12/2026: tách hẳn hai thứ, tiêu không bao giờ làm tụt hạng.

| Thứ | Loại | Ghi chú |
| --- | --- | --- |
| Sao | **Đã kiếm** | Thứ duy nhất lên bảng xếp hạng. Không tiêu được |
| Đặc điểm đã thấy, mốc lịch sử | **Đã kiếm** | Giữ mãi trên máy. Không mua được |
| Bào nang | **Đã kiếm** | Giúp nuôi nhanh hơn. Không tiêu được, không cộng điểm |
| Sinh khối | Để tiêu | Loại tiền duy nhất: nuôi đàn, tiến hoá đặc điểm, dụng cụ. Hết giọt thì bắt đầu lại |

Không có tiền tệ thứ hai, không bán gì, không có nút bỏ qua thời gian.

**Pipet tự động** (trước gọi là ống nhỏ giọt) là trợ lý tự cho ăn, mua và nâng bậc bằng sinh khối:

- Cứ 4 giây nhỏ một giọt. Sáu bậc, mỗi giọt bằng 1, 2, 4, 6, 8, 10 lần chạm. Bậc cao nhất thêm khoảng 15% sinh khối, nên đây là phần phụ, không phải cách chơi chính.
- Không tính vào yêu cầu "chạm 15 lần". Mỗi giọt nước mới phải lắp lại.
- Khi vắng, phần của nó gộp vào nửa tốc độ, tối đa 8 giờ như mọi loài. Thẻ tạm dừng ghi sẵn trần này.
- **Vì sao không phải Chip:** tài liệu 43 đã chốt "lúc chơi chỉ thấy game", Chip không che bàn chơi, không gắn với phần thưởng. Trợ lý vì vậy là một dụng cụ phòng thí nghiệm có thật, không có mặt, không nói.

**Lịch sử khoa học** trong sổ quan sát có mười mốc. Cứ thấy thêm 4 đặc điểm thì mở một mốc: mốc đầu cần 4, mốc cuối cần 40. Không có danh hiệu hay giải thưởng nào gắn với các mốc. Khi mở mốc, một dòng nhỏ hiện trong 2,6 giây rồi tự tắt. Dòng này không chặn thao tác và không chứa câu kiến thức.

**Màn "Giọt thứ N"** hiện sau khi bấm "Nhỏ giọt mới", có tia sáng và vài ngôi sao bay, một nút duy nhất. Mọi con số đọc từ trạng thái thật:

- Lợi ích: "Sinh khối nhờ bào nang ×1 → ×1,18".
- **Làm lại từ đầu:** sinh khối, các đàn, đặc điểm và thích nghi, dụng cụ trừ kính hiển vi, yêu cầu và sao của giọt.
- **Giữ lại:** bào nang, sao nhiều nhất, sổ quan sát, mốc lịch sử.
- **Mở mới:** nơi sống vừa đủ bào nang để mở, nếu có.
- Máy bật giảm chuyển động (`prefers-reduced-motion`) thì không có tia và sao bay.

## 3c. Thẻ "Vì sao là 1/X?"

Trang "Xác suất" trong sổ quan sát giải phép nhân xác suất bằng một ô vuông chia hàng và cột. Đây là phần Toán của game (kỹ năng phụ MATH).

- Mỗi khi có đột biến, luật game chọn ngẫu nhiên **hai lần riêng biệt**: đột biến loại nào, rồi xảy ra ở loài nào trong các loài đang hợp nước.
- Ví dụ có 3 loài quang hợp đang sống trong nắng: đột biến có lợi ở tảo lục là 1/5 × 1/3 = 1/15. Người chơi đổi được sang trung tính (1/2) hoặc có hại (3/10).
- Số lấy trực tiếp từ luật, có test chạy 30.000 đột biến để so.
- **Vì sao không nhân xác suất của nhiều đặc điểm trên một sinh vật:** trong game, đặc điểm được tiến hoá bằng sinh khối chứ không rơi ngẫu nhiên, nên không có tổ hợp ngẫu nhiên nào để giải. Dựng ra phép tính đó sẽ là bịa.
- Không nhãn độ hiếm, không lai ghép loài.
- **Chờ tiến sĩ xác nhận:** câu "hai việc không ảnh hưởng nhau thì nhân xác suất với nhau"; và việc game cho mỗi loài phần bằng nhau. Ngoài đời, loài đông hơn và sinh sản nhanh hơn thì có nhiều đột biến hơn.

## 3d. Kính hiển vi

Nút kính dưới nút tạm dừng đổi lần lượt: Toàn cảnh → ×40 → ×100 → ×400.

- **Toàn cảnh** là cảnh chơi chính, hình vẽ không theo tỉ lệ.
- **Ba nấc kính vẽ đúng tỉ lệ thật**, có thanh thước µm (500, 200, 50 µm). Con nào quá nhỏ thì không thấy, quá lớn thì không lọt khung.
- Ở ×400, vi khuẩn chỉ là những que nhỏ. Virus không hiện ở nấc nào; game ghi rõ phải dùng kính hiển vi điện tử.
- Đổi nấc chỉ đổi cách nhìn, không đổi sinh khối hay yêu cầu.

| Nhóm | Dài | Thấy ở | Ghi chú, **chờ tiến sĩ xác nhận** |
| --- | --- | --- | --- |
| Vi khuẩn | khoảng 2–4 µm | ×400 | *P. fluorescens*: 3,1 ± 0,8 µm |
| Tảo lục | 7–13 µm | ×100, ×400 | Số đo của *C. reinhardtii* |
| Trùng giày | 140–311 µm | ×40, ×100 | Trung bình 242 µm |
| Vi khuẩn lam | mỗi tế bào khoảng 4–6 µm; chuỗi vẽ ngắn, chín tế bào | cả ba | *A. cylindrica*; mới đọc trích đoạn |
| Trùng roi xanh | 45–50 µm | cả ba | Chưa kể roi |
| Amip | khoảng 500 µm | ×40 | Khi đang bò |
| Luân trùng | 350–400 µm | ×40, ×100 | Khi duỗi thẳng; mới đọc trích đoạn |
| Didinium | 80–200 µm | ×40, ×100 | Trung bình 126 µm |
| Gấu nước | 125 µm khi mới nở, 240 µm khi trưởng thành | ×40, ×100 | Hình vẽ theo con trưởng thành |
| Thể thực khuẩn | khoảng 0,2 µm | không hiện | Ở ×400 chỉ thấy dấu tích: một vi khuẩn vỡ ra |

Nguồn của từng số ở tài liệu 74b, mục 18.

**"Lần đầu thấy":** khi một nhóm hiện dưới kính lần đầu, một dòng nhỏ hiện 2,5 giây với tên, tên khoa học và chiều dài. Nhiều nhóm cùng hiện thì các dòng lần lượt nối nhau. Sổ quan sát ghi ngày và nấc kính.

Bề rộng khung nhìn (1.400 µm ở ×40) là lựa chọn để vừa màn hình; khung nhìn của kính thật rộng hơn. Tỉ lệ giữa ba nấc thì đúng 40 : 100 : 400.

## 3e. Sức chứa của giọt nước

- Càng đông thì nuôi thêm càng tốn: giá nhân với 1 + (số đàn / 300)². Ở 150 đàn là ×1,25, ở 300 đàn là ×2.
- Đường cong không có điểm chặn. Người chơi luôn mua được nếu đủ sinh khối, và thanh mức đông không bao giờ đầy.
- **Không làm giảm sinh khối đang có.** Nếu giảm, mua thêm có thể thành lỗ mà người chơi không gỡ được.
- Câu hiện trên màn: "Thức ăn và chỗ ở có hạn, nên đàn càng đông càng khó tăng. Trong game: nuôi thêm tốn ×1,9".
- **Đơn giản hoá, chờ tiến sĩ xác nhận:** ngoài đời, sức chứa làm quần thể tăng chậm lại rồi dừng quanh một mức. Game chỉ làm phần chậm lại.

## 3f. Tiếp hợp và chọn giống

Mở từ tab Tiến hoá khi có 10 đàn tảo lục. Căn cứ khoa học: tài liệu 74b, mục 20. **Chờ tiến sĩ xác nhận cả mục này.**

**Tảo lục (*Chlamydomonas*): chọn giống qua nhiều thế hệ**

- Người chơi có bốn giống, mỗi giống mang một gen tốt trong bốn gen A, B, C, D. Bốn gen là gen minh hoạ, không phải gen có thật, và màn hình ghi rõ như vậy.
- Màn hình nói đây là chọn lọc nhân tạo, không tạo ra gen mới, và đời sau không phải lúc nào cũng tốt hơn.
- Tảo lục bình thường chỉ có **một bản** mỗi gen, nên không có trội hay lặn.
- Lai hai giống mất 12 giây, có hình hai tế bào áp sát. Hai hợp tử cho tám con. Với mỗi gen, trong bốn con của một hợp tử có đúng hai con theo bên này, hai con theo bên kia, như giảm phân thật.
- Ô vuông 2×2 cho thấy 1/2 × 1/2 = 1/4 số con mang cả hai gen tốt.
- Người chơi chọn một con để giữ và lai tiếp. Biểu đồ nhỏ cho thấy con tốt nhất và mức trung bình qua các thế hệ. Đủ bốn gen tốt thường mất khoảng 4 thế hệ, chừng một phút.
- Giống tốt giúp tảo lục tạo sinh khối tới ×1,6, giữ qua các giọt. Không cộng sao.

**Trùng giày: tiếp hợp**

- Hai con áp vào nhau 12 giây rồi tách ra, cùng mang một bộ gen mới. **Số con không tăng.** Không có ô vuông Mendel.
- Trong game, đàn trùng giày được ×1,2 tới hết giọt. Mỗi giọt một lần. Con số này là luật chơi.

**Nhóm khác không có nút ghép.** Chip nói một câu, kèm lý do của từng nhóm. Chip chỉ ở trang này, không ở bàn chơi (tài liệu 43). Didinium có tiếp hợp (toàn văn PMC2917757), nhưng game chưa làm phần này.

**Đơn giản hoá:** game bỏ qua hai kiểu bắt cặp cộng và trừ của tảo lục, coi như giống nào cũng ghép được với giống khác; bốn gen được coi là phân li độc lập.

**Không có:** vật phẩm bỏ qua thời gian, nhãn độ hiếm, đồng hồ sự kiện, ghép khác loài, "luôn lấy cái tốt nhất". Ngày chọn giống thành công lần đầu lưu ở `breed.first`, để sổ hành trình của Chip dùng sau.

## 3g. Viết bài khoa học

Tab "Bài viết" trong sổ quan sát, mở khi đã thấy 10 trong 40 đặc điểm (người chơi máy: khoảng phút thứ 3). Người chơi chọn một câu hỏi, **hai trang đã ghi trong sổ** và một kết luận. Chip đọc rồi góp ý; việc đó gọi là bình duyệt.

- **Kết luận sai hoặc trang lạc đề:** Chip nói một câu chỉ chỗ thiếu. Người chơi sửa rồi nộp lại. Không mất gì.
- **Hạng do chất lượng quyết định**, không có may rủi:

| | Kết luận nói đúng những gì đã thấy | Kết luận đúng nhưng chung chung |
| --- | --- | --- |
| Đủ hai bằng chứng | Bài được chọn lên bìa | Bài báo |
| Một bằng chứng, một trang liên quan | Bài báo | Thư gửi Hội |

- **Bài đầu tiên luôn là một lá thư**, như Leeuwenhoek. Viết lại được ngay, và viết lại không làm bài cũ tụt hạng.
- Bài đăng hiện thành trang báo "Tin Giọt Nước", lưu cùng sổ qua các giọt.
- **Không có:** thời gian chờ, thưởng sinh khối, sao hay bào nang, vật phẩm, quảng cáo, thưởng độ hiếm. Có test giữ luật này.
- Bài về gen dẫn tới trang "Vì sao là 1/X?".
- **Khung trang báo dùng chung:** `public/g/news-page.js` và `public/g/news-page.css`. Nó không biết gì về game và không gọi mạng.

**Đã quyết:** tác giả luôn ghi "Nhà quan sát". Không truyền tên thật vào game, vì đó là dữ liệu cá nhân của trẻ; muốn đổi thì xin chủ dự án duyệt riêng. Thẻ chia sẻ trang báo làm ở PR sau, chung với "Bản tin hành trình" của Trạm.

**Chờ tiến sĩ xác nhận:** chín câu hỏi và kết luận đầy đủ. Mỗi bằng chứng rút gọn từ câu đã có trong sổ quan sát.

| Câu hỏi | Bằng chứng | Kết luận đầy đủ |
| --- | --- | --- |
| Không có chân, tảo lục và trùng giày di chuyển bằng gì? | Tảo lục chỉ có một tế bào, quang hợp và bơi bằng hai roi.<br>Trùng giày chỉ là một tế bào nhưng có hàng nghìn lông bơi. | Tảo lục bơi bằng hai roi, còn trùng giày bơi bằng hàng nghìn lông bơi. |
| Có phải lúc nào cũng cần hai con mới có con mới không? | Vi khuẩn phân đôi: một tế bào tách thành hai.<br>Ở nhiều loài luân trùng, con cái đẻ trứng nở thành con cái mà không cần con đực. | Không. Có nhóm phân đôi, và ở nhiều loài luân trùng, con cái đẻ trứng nở ra con cái mà không cần con đực. |
| Điểm mắt giúp gì cho trùng roi xanh? | Điểm mắt che bớt ánh sáng cho phần cảm nhận sáng ở gần gốc roi.<br>Trùng roi xanh quang hợp khi có ánh sáng. | Điểm mắt giúp nó tìm hướng có ánh sáng, và nó dùng ánh sáng để quang hợp. |
| Vì sao vi khuẩn lam Anabaena sống được ở nước thiếu đạm? | Khi nước thiếu đạm, vài tế bào dị hình trong chuỗi lấy nitơ từ không khí.<br>Vi khuẩn lam sống thành chuỗi và quang hợp. | Vài tế bào dị hình lấy nitơ từ không khí cho chuỗi, còn các tế bào khác quang hợp. |
| Thể thực khuẩn có tự nhân lên một mình được không? | Thể thực khuẩn nhân lên bên trong vi khuẩn, rồi vi khuẩn vỡ ra.<br>Sợi đuôi của phage T4 nhận ra bề mặt của vi khuẩn chủ. | Không. Nó phải nhận ra vi khuẩn chủ rồi nhân lên ở bên trong. |
| Vì sao trùng giày ít đi khi có Didinium? | Didinium săn trùng giày, kể cả con to hơn chính nó.<br>Didinium phóng sợi cực nhỏ làm tê liệt con mồi. Hết mồi, nó có thể kết bào nang để chờ. | Didinium làm tê liệt và ăn trùng giày. Bị ăn nhanh hơn sinh ra thì trùng giày ít đi. |
| Sinh vật nhiều tế bào có luôn dài hơn sinh vật một tế bào không? | Luân trùng Philodina có nhiều tế bào, dài 350–400 µm khi duỗi thẳng.<br>Amip chỉ có một tế bào, dài khoảng 500 µm khi đang bò. | Không. Amip chỉ có một tế bào mà khi bò có thể dài khoảng 500 µm, hơn luân trùng Philodina có nhiều tế bào (350–400 µm). |
| Khi hết nước hoặc hết mồi, sinh vật tí hon có luôn chết ngay không? | Khi khô dần, nhiều loài gấu nước co lại, mất gần hết nước và gần như ngừng hoạt động sống.<br>Didinium phóng sợi cực nhỏ làm tê liệt con mồi. Hết mồi, nó có thể kết bào nang để chờ. | Không. Nhiều loài gấu nước co lại khi khô dần, và Didinium có thể kết bào nang khi hết mồi. |
| Lai hai giống tảo có tạo ra bản gen mới không? | Lai hai giống tảo: với mỗi gen, con nhận bản của một trong hai bên.<br>Đột biến xảy ra ngẫu nhiên khi bộ gen được sao chép. | Lai chủ yếu trộn lại các bản gen đã có. Bản gen mới phần lớn bắt đầu từ đột biến. |

## 3h. Bàn thí nghiệm

Năm dụng cụ có thật, nằm ở đầu tab Tiến hoá. Chạm vào dụng cụ thì mở thẻ nhỏ của nó, có nút nâng cấp và nút dùng ngay trên thẻ. Giọt nước vẫn sống trong lúc đó. Căn cứ khoa học: tài liệu 74b, mục 21, 23 và 24. **Chờ tiến sĩ xác nhận cả mục này.**

| Dụng cụ | Trong game làm gì | Giá từng bậc (sinh khối) |
| --- | --- | --- |
| Kính hiển vi | Mở nấc ×40, ×100, ×400; giữ qua các giọt | 60; 8.000; 400.000 |
| Tủ ấm | Chỉnh 10–45 °C. Loài gặp nhiệt hợp lớn nhanh hơn 25%, 40%, 50%. Ngoài khoảng đó thì chậm | 30.000; 20 triệu; 5 tỉ |
| Đèn UV | Chiếu ít: mất khoảng 10% số đàn, 1 đột biến. Chiếu nhiều: mất khoảng 50%, 6 đột biến. Tỉ lệ lợi hại không đổi | 150.000; 50 triệu |
| Máy ly tâm | Tách tảo lục khỏi loài khác. Lần lai sau có 12 rồi 16 con thay vì 8, tỉ lệ gen không đổi | 1 triệu; 1 tỉ |
| Pipet tự động | Tự nhỏ dưỡng chất mỗi 4 giây | như mục ống nhỏ giọt cũ |

- **Món đầu tiên rẻ:** người chơi máy đủ 60 sinh khối trong nửa phút đầu. Có test.
- **Kiến thức** chỉ hiện ở trang đứng yên, sau dấu "?", kèm nguồn. Đèn UV có câu an toàn cho trẻ.
- **Không có:** tiền khác ngoài sinh khối, vật phẩm bỏ qua thời gian, thưởng độ hiếm, đếm ngược, chấm đỏ, Chip. Có test giữ luật này.
- **Người đang chơi bản cũ** giữ đủ ba nấc kính.

**Khuôn thí nghiệm** (chủ dự án duyệt 22/12/2026, học cách dạy của Electronics 101, không lấy hình, mã hay chữ):

- Mỗi thí nghiệm là **một câu giải thích, một thao tác, và thấy kết quả ngay trên bàn**. Không màn chữ dài, không bấm "Tiếp" nhiều lần.
- Khái niệm khó thì ví von trước bằng thứ trẻ đã biết, rồi mới nói tên khoa học. Luôn ghi "giống như", không nói "là". Ví von phải đúng hướng.
- Chia thành chương ngắn, từ dễ tới khó. Thí nghiệm sau dùng lại điều vừa học.
- Câu khoa học đi qua phiên kiểm chứng trước khi lên PR. Chỉ dùng loài có thật.
- Làm theo thứ tự nào cũng được. Không thưởng gì ngoài kết quả, không hết hạn. Có test.

| Chương | Câu giải thích | Thao tác | Kết quả |
| --- | --- | --- | --- |
| Làm quen | Kính hiển vi giống như nhiều kính lúp xếp nối nhau. | Lắp kính rồi bấm ×40. | Thấy ngay con to, con nhỏ. Thước bên dưới dài 500 µm, tức nửa milimét. |
| Làm quen | Pipet giống như ống hút, nhưng hút bằng nút bấm, không bao giờ bằng miệng: giữ nước lại rồi nhả ra từng chút. | Lắp pipet rồi nhìn giọt rơi. | Mỗi giọt gần như bằng nhau, nên lần nào cũng cho ăn gần như nhau. |
| Nóng và lạnh | Nhiệt độ với sinh vật giống như nước tắm: có một khoảng vừa nhất. Lạnh quá hay nóng quá thì đều lớn chậm. | Kéo nhiệt độ tới khi tảo lục có viền xanh. | Tảo lục lớn nhanh nhất ở khoảng 25–28 °C. Mức hợp nhất gọi là nhiệt độ tối ưu. |
| Nóng và lạnh | Mỗi loài hợp một khoảng riêng, giống như người thích phòng mát, người thích phòng ấm. | Tìm mức làm cả tảo lục và trùng giày có viền xanh. | Trong game, hai khoảng gặp nhau ở 28 °C. Nóng hơn nữa thì tảo lục lớn chậm lại, còn trùng giày vẫn lớn nhanh. |
| Nhìn kỹ, tách riêng | Tăng nấc kính giống như phóng to bản đồ: rõ hơn, nhưng thấy ít chỗ hơn. | Mở nấc ×400 rồi so vi khuẩn với tảo lục. | Vi khuẩn dài khoảng 3 µm, nhỏ hơn tảo lục vài lần. |
| Nhìn kỹ, tách riêng | Giống như cát và bụi trong cốc nước: cát to lắng trước. Máy quay làm việc đó nhanh hơn, gọi là ly tâm. | Lắp máy rồi quay tách tảo lục. | Con to xuống trước, rồi tới tảo lục và chuỗi vi khuẩn lam. Vi khuẩn nhỏ hơn nên phần lớn còn trong nước. |
| Đột biến | Bộ gen giống như một cuốn sách công thức. Tia UV làm hỏng vài chữ. Tế bào sửa lại được nhiều chỗ; chỗ nào thành chữ khác thì gọi là đột biến. | Lắp đèn rồi chiếu ít một lần. | Có thêm một đột biến, và phần lớn các đàn vẫn sống. |
| Đột biến | Đổi một chữ, sách thường vẫn đọc được. Hỏng quá nhiều trang thì không dùng được nữa. | Chiếu nhiều một lần, rồi so số đàn mất với lần trước. | Nhiều đột biến hơn, nhưng mất nhiều đàn hơn hẳn. |

**Nhiệt độ trong game (°C).** Nơi nguồn chỉ có một số (amip, luân trùng, Didinium, gấu nước) thì lấy cộng trừ 2: đó là số của game, không có nguồn. "Quá nóng" chỉ điền khi 74b có nguồn; chỗ trống thì loài đó chỉ lớn chậm, không vơi đi.

| Loài | Hợp | Quá nóng, đàn vơi dần tới một đàn |
| --- | --- | --- |
| Vi khuẩn | 25–30 | từ 37 |
| Tảo lục | 25–28 | từ 39 |
| Trùng giày | 28–31 | từ 37 |
| Vi khuẩn lam | 23–35 | từ 42 |
| Thể thực khuẩn | 25–30 | từ 37 |
| Trùng roi xanh | 29–32 | chưa có nguồn |
| Amip | 20–24 | chưa có nguồn |
| Luân trùng | 18–22 | chưa có nguồn |
| Didinium | 25–29 | chưa có nguồn |
| Gấu nước | 18–22 | từ 37 |

**Đơn giản hoá:** thể thực khuẩn tính theo vi khuẩn chủ; khoảng của vi khuẩn lam là của chi *Anabaena*; tốc độ, số đàn mất và số đột biến là của game; "vơi dần" gộp ngừng lớn, ngừng chia và chết làm một. Tách tảo khỏi vi khuẩn dựa trên cùng nguyên lý với trùng giày, chưa có nguồn riêng. Chuỗi vi khuẩn lam xếp cùng lớp lắng với tảo lục theo ước lượng của phiên kiểm chứng, chưa có số đo.

## 4. Nhịp chơi

Đo bằng người chơi máy (`node tools/games/pond-drop-sim.mjs`), làm theo yêu cầu, mua món hoàn vốn nhanh nhất và chạm 4 lần mỗi giây trong phút đầu, sau đó 1 lần mỗi giây. **Người thật sẽ chậm hơn; chưa thử với người thật.**

| Lúc | Điều xảy ra ở giọt đầu |
| --- | --- |
| 0:00 | Có sẵn một đàn vi khuẩn. Thẻ yêu cầu đầu tiên: "Chạm vào giọt nước để cho ăn" |
| 0:10 | Xong 3 yêu cầu đầu |
| khoảng 1:30 | Trùng giày, thợ săn đầu tiên, đủ mồi |
| trong 5 phút | 5 loài |
| khoảng 10 phút | Đủ 30 sao, kết giọt đầu |

Chờ lâu nhất giữa hai lần mua ở giọt đầu khoảng 45 giây.

**Tạm dừng:** chuyển tab hoặc bấm nút tạm dừng thì game dừng hẳn. Thẻ tạm dừng có một câu "Bạn có biết", sổ quan sát và nút chơi tiếp.

**Quay lại:** giọt nước vẫn sống với **nửa tốc độ, tính tối đa 8 giờ**. Vắng từ 2 phút trở lên thì có một thẻ báo số sinh khối nhận được. Không loài nào chết, không mất gì, không thông báo thúc giục. Khi vắng không có đột biến và lá rơi. Đồng hồ máy bị chỉnh lùi thì không được cộng.

**Lưu:** `localStorage`, khoá `g9k_pond_drop_v2`, 5 giây một lần và mỗi khi mua. Không gửi đi đâu. Dữ liệu hỏng thì bắt đầu mới, không lỗi.

## 5. Kiến thức sinh học dùng trong game

Câu "Bạn có biết" chỉ hiện ở thẻ tạm dừng, thẻ quay lại, màn kết và sổ quan sát. Lúc chơi không có.

Cột "Nguồn" ghi **đã tra** khi có tìm nguồn trong đợt này (đọc bản tóm tắt kết quả tìm kiếm, chưa đọc toàn văn bài báo), và **sách giáo khoa** khi là kiến thức phổ thông chưa tra lại. **Cần tiến sĩ sinh học xác nhận toàn bộ bảng.**

| Loài | Câu về loài | Đặc điểm | Câu về đặc điểm | Nguồn |
| --- | --- | --- | --- | --- |
| Vi khuẩn | *E. coli* nhân đôi khoảng 20 phút trong phòng thí nghiệm, ngoài tự nhiên chậm hơn | Màng sinh học | Dính nhau trong chất nhầy; mảng bám răng | Đã tra: [PMC6015860](https://pmc.ncbi.nlm.nih.gov/articles/PMC6015860/table/RSPB20180789TB1). Màng sinh học: sách giáo khoa |
| Tảo lục | *Chlamydomonas* bơi bằng hai roi như bơi ếch | Sống thành cụm | 2/5 quần thể thành dạng nhiều tế bào sau khoảng 750 thế hệ có trùng giày săn | Đã tra: Herron 2019, [Scientific Reports](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6382799/). Hai roi: sách giáo khoa |
| Trùng giày | Một tế bào, hàng nghìn lông bơi, không bào co bóp | Rãnh miệng | Lông bơi cuốn thức ăn vào | Sách giáo khoa |
| Vi khuẩn lam | Oxy bắt đầu tích tụ khoảng 2,4 tỷ năm trước | Tế bào dị hình | *Anabaena* cố định nitơ; bèo hoa dâu ở ruộng lúa | Đã tra: [Dị hình khi thiếu đạm](https://pmc.ncbi.nlm.nih.gov/articles/PMC7696877/), [Azolla](https://MicrobeWiki.Kenyon.edu/index.php/Anabaena_azollae). Mốc oxy: sách giáo khoa |
| Thể thực khuẩn | Virus của vi khuẩn, không phải tế bào | Sợi đuôi nhận chủ | T4 nhận ra bề mặt vi khuẩn chủ | Sách giáo khoa |
| Trùng roi xanh | Quang hợp, và sống được bằng chất hữu cơ khi tối | Điểm mắt | Che sáng cho phần cảm nhận ở gốc roi | Đã tra: [PubMed 31630463](https://pubmed.ncbi.nlm.nih.gov/31630463/), [Cảm nhận sáng](https://pmc.ncbi.nlm.nih.gov/articles/PMC300708/). Sống khi tối: sách giáo khoa |
| Amip | *Amoeba proteus* ăn vi khuẩn, trùng roi nhỏ, trùng cỏ | Chân giả | Đổi hình để bò và bắt mồi | Đã tra: [Salt 1968](https://scilit.com/publications/0d269c4b16a9bfa13cb3564463db3b12) |
| Luân trùng | Động vật nhiều tế bào, phần lớn dưới nửa milimét | Vành lông | Trông như bánh xe quay nhưng không quay | Sách giáo khoa |
| Didinium | Săn trùng giày; thí nghiệm Gause 1934 | Sợi bắt mồi | Giữ và làm tê liệt mồi; kết bào nang khi hết mồi | Đã tra: [Gause 1934](https://search.r-project.org/CRAN/refmans/gauseR/html/gause_1934_science_f01.html), [Beers 1927](https://doi.org/10.1002/jmor.1050430208). Cơ chế sợi: các nguồn dùng thuật ngữ khác nhau |
| Gấu nước | Tám chân; *Hypsibius exemplaris* ăn tảo; họ hàng *Milnesium* săn luân trùng | Ngủ khô | Co lại, mất gần hết nước | Đã tra: [PMC9168880](https://pmc.ncbi.nlm.nih.gov/articles/PMC9168880), [Rebecchi 2020](https://iris.unimore.it/bitstream/11380/1204602/2/Rebecchi2020_Article_Extreme-toleranceMechanismsInM.pdf) |

**Câu về sinh sản** (hiện trong sổ quan sát), tất cả là kiến thức sách giáo khoa, **chưa tra lại nguồn**: vi khuẩn và amip phân đôi; trùng giày và Didinium phân đôi ngang; trùng roi xanh phân đôi dọc; *Chlamydomonas* thường tạo 4 hoặc 8 tế bào con trong vỏ mẹ; chuỗi vi khuẩn lam đứt thành đoạn; thể thực khuẩn nhân lên trong vi khuẩn rồi làm vỡ tế bào; nhiều loài luân trùng sinh sản không cần con đực; gấu nước đẻ trứng, một số loài đẻ trong lớp vỏ vừa lột.

Năm câu chung:

| Câu | Nguồn |
| --- | --- |
| Đột biến ngẫu nhiên; *E. coli* khoảng 1 đột biến mỗi 1.000 lần sao chép bộ gen | Đã tra: Lee và cộng sự 2012, [BioNumbers 111339](https://bionumbers.hms.harvard.edu/bionumber.aspx?id=111339) |
| Chọn lọc tự nhiên không tạo ra đột biến | Sách giáo khoa |
| Vòng vi sinh vật trả dưỡng chất lại cho nước | Đã tra: Azam 1983, [bài gốc](https://people.uncw.edu/borretts/courses/BIO602/Azam%20et%20al%201983%20Microbial%20Loop.pdf) |
| Khoảng một phần mười năng lượng lên bậc kế tiếp | Sách giáo khoa |
| Luân trùng sống lại sau khoảng 24.000 năm | Đã tra: [NSF](https://www.nsf.gov/news/arctic-rotifers-still-alive-after-24000-years) |

### Chờ tiến sĩ xác nhận: mười mốc lịch sử khoa học

Tra ngày 22/12/2026 bằng bản tóm tắt kết quả tìm kiếm, **chưa đọc toàn văn**. Cột cuối là chỗ người thẩm định nên xem kỹ.

| Năm | Người | Việc đã làm | Nguồn | Cần xem kỹ |
| --- | --- | --- | --- | --- |
| 1676 | Antonie van Leeuwenhoek | Thư về sinh vật tí hon trong nước mưa, nước giếng | [PMC4360124](https://pmc.ncbi.nlm.nih.gov/articles/PMC4360124), [UC Berkeley](https://ucmp.berkeley.edu/history/leeuwenhoek.html) | Thư đề 09/10/1676, in năm 1677. Có nguồn nói ông đã thấy từ 1674 |
| 1862 | Louis Pasteur | Bình cổ cong, bác bỏ thuyết tự sinh | [Institut Pasteur](https://www.pasteur.fr/en/institut-pasteur/history/middle-years-1862-1877), [Đại học Memorial](https://mun.ca/biology/scarr/4270_Pasteur_experiment.html) | 1862 là năm bài báo và giải Alhumbert; thí nghiệm làm trước đó |
| 1866 | Gregor Mendel | Lai đậu Hà Lan, *Versuche über Pflanzen-Hybriden* | [Mendel, tiểu sử](https://pmc.ncbi.nlm.nih.gov/articles/PMC4707027/), [Mendel 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC5161265/) | Trình bày 1865, in 1866. Số tập 4 mới đọc trích đoạn. Hình là quả đậu, không gắn với nhóm nào trong game |
| 1876 | Robert Koch | Vòng đời vi khuẩn bệnh than | [Tiểu sử Koch](https://www.nobelprize.org/prizes/medicine/1905/koch/biographical/) | |
| 1887 | Sergei Winogradsky | Beggiatoa lấy năng lượng từ hydro sunfua | [Họ Beggiatoaceae](https://doi.org/10.1007/978-3-642-38922-1_290), [PMC7431685](https://pmc.ncbi.nlm.nih.gov/articles/PMC7431685) | Hình minh hoạ là một vi khuẩn hình que chung, không phải Beggiatoa |
| 1917 | Félix d’Herelle | Đặt tên bacteriophage | [PMC5221746](https://pmc.ncbi.nlm.nih.gov/articles/PMC5221746), [PMC3109447](https://pmc.ncbi.nlm.nih.gov/articles/PMC3109447) | Tranh cãi công đầu với Twort (1915); game nhắc cả hai |
| 1934 | Georgy Gause | Nuôi Didinium với trùng giày | [Bộ số liệu Gause](https://search.r-project.org/CRAN/refmans/gauseR/html/gause_1934_science_f01.html) | Số lượng chỉ dao động trong điều kiện được kiểm soát; nhiều lần cả hai loài chết hết |
| 1943 | Salvador Luria, Max Delbrück | Đột biến có trước khi gặp thể thực khuẩn | [PMC4788220](https://pmc.ncbi.nlm.nih.gov/articles/PMC4788220), [PMC11495157](https://pmc.ncbi.nlm.nih.gov/articles/PMC11495157/) | |
| 1967 | Lynn Margulis | Ti thể và lục lạp từng là vi khuẩn tự do | [ASU Embryo Project](https://embryo.asu.edu/pages/origin-mitosing-cells-1967-lynn-sagan) | Ý tưởng có từ trước bà; lục lạp của trùng roi xanh đến qua một tảo lục |
| 2019 | Matthew Herron | Tảo đơn bào thành nhiều tế bào khi bị săn | [Scientific Reports](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6382799/) | |

Game không dùng chữ "Nobel" ở bất cứ đâu; link tiểu sử Koch ở trên chỉ nằm trong tài liệu này. Có test chặn chữ đó trong file game.

### Chỗ game đơn giản hoá, để người thẩm định biết trước

- **Tỉ lệ 2 mồi cho 1 thợ săn** là luật chơi. Ngoài đời tỉ lệ khác và thay đổi theo loài.
- **Mỗi thợ săn chỉ có một loại mồi.** Ngoài đời trùng giày, amip, luân trùng ăn nhiều thứ.
- **Xác suất 20/50/30** là luật chơi, sai xa thực tế. Ngoài đời phần lớn đột biến là trung tính hoặc có hại, đột biến có lợi rất hiếm.
  - Game nói thẳng điều này ở thẻ tạm dừng và sổ quan sát. Dòng xác suất trên màn chơi mở đầu bằng "Trong game".
  - Vì sao không hạ tỉ lệ rồi tăng số đột biến: một giọt có khoảng 20–30 đột biến. Để 1% mà vẫn được 5–6 đột biến có lợi thì cần khoảng 500 đột biến mỗi giọt, tức gần một cái mỗi giây. Người chơi sẽ không còn thấy từng đột biến lan ra hay biến mất, là điều game muốn cho thấy.
- **Đột biến có lợi cho mọi bên hợp nước ×1,15.** Ngoài đời nó chỉ lan trong một quần thể cùng loài; hình trên màn chỉ cho lan trong đúng nhóm đó.
- **Thể thực khuẩn hưởng ×1,5 khi chọn Lá mục.** Đó là vì vi khuẩn, vật chủ của nó, nhiều hơn. Virus không có nước ưa thích; sổ ghi "Cần có: vi khuẩn làm vật chủ".
- **Đột biến chỉ xảy ra ở nhóm hợp nước, phần bằng nhau.** Trang Xác suất nói rõ đây là luật của game.
- **Thể thực khuẩn nằm chung nhóm với thợ săn** về luật. Chữ trong game dùng "lây vào" và "vật chủ".
- **Vi khuẩn và thợ săn hợp môi trường nào** (lá mục, nhiều oxy) là chia nhóm cho dễ chơi.
- **Không phải loài nào cũng kết bào nang.** Màn giọt mới chỉ nói "nhiều vi sinh vật".
- **Pipet tự động** cho dưỡng chất làm mọi loài tăng, kể cả loài sống nhờ ánh nắng. Ngoài đời không đơn giản như vậy.
- **Khuôn mặt và kích thước** là cách điệu. Sổ quan sát có một dòng nói rõ. Thể thực khuẩn không có mặt vì không phải tế bào.

### Danh sách loài đã rà: có thật, sống trong nước ngọt

Luật của chủ dự án (22/12/2026): **chỉ dùng tế bào và loài có thật, không dùng loài giả thuyết.** Virus không được gọi là loài hay sinh vật. **Chờ tiến sĩ xác nhận cả bảng.**

| Tên trong game | Tên khoa học | Sống ở đâu | Cần xem kỹ |
| --- | --- | --- | --- |
| Vi khuẩn | *Pseudomonas fluorescens* | [Đất và nước](https://link.springer.com/article/10.1186/1471-2180-9-103) | Một số chủng tiết chất chống lại trùng đơn bào. Số 20 phút là của *E. coli*, game nói rõ |
| Tảo lục | Chi *Chlamydomonas* | [Nước ngọt, đất và nhiều nơi khác](https://www.algaebase.org/search/genus/detail/?genus_id=43319) | Chỉ ghi tới chi: loài hay dùng trong phòng thí nghiệm, *C. reinhardtii*, ngoài tự nhiên mới tìm thấy ở đất |
| Trùng giày | *Paramecium caudatum* | Nước ngọt | Thí nghiệm 2019 dùng *P. tetraurelia* |
| Vi khuẩn lam | *Anabaena cylindrica* | Nước ngọt | [Có trong bộ giống CCAP](https://ccap.ac.uk/catalogue/strain-1403-2A); tên hiện hành chưa đối chiếu AlgaeBase. Loài sống trong bèo hoa dâu là loài khác |
| Trùng roi xanh | *Euglena gracilis* | Nước ngọt | |
| Amip | *Amoeba proteus* | Nước ngọt | |
| Luân trùng | *Philodina roseola* | [Nước ngọt](https://microbewiki.kenyon.edu/index.php/Bdelloid_rotifer), ăn tảo và vi khuẩn | |
| Didinium | *Didinium nasutum* | Nước ngọt | |
| Gấu nước | *Hypsibius exemplaris* | [Nước ngọt](https://www.wikipedia.org/wiki/Hypsibius_dujardini) | [Hypsibius 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10924213/): nước ngọt, ăn tảo. Loài này ngủ khô kém, thẻ đã ghi rõ |

**Không phải loài:** Thể thực khuẩn, lớp [*Caudoviricetes*](https://en.wikipedia.org/wiki/Caudoviricetes), là virus. Game không đếm nó vào số loài, sổ ghi "Virus, lớp Caudoviricetes".

**Đã sửa khi rà:**

- Gấu nước trước đây săn luân trùng theo *Milnesium*, nhưng *Milnesium* sống ở rêu, không ở ao. Nay là *Hypsibius exemplaris*, ăn tảo lục, và lưới thức ăn đổi theo.
- Thể thực khuẩn trước đây được đếm là một loài. Nay các yêu cầu và số đếm chỉ tính chín nhóm sinh vật.
- Game không có LUCA, prion hay sinh vật lớn. Có test chặn những chữ này và chặn việc gọi virus là loài.

Cuối sổ quan sát có danh sách **"Chưa gặp"** ghi tên tiếng Việt và tên khoa học của những gì có trong game mà người chơi chưa nuôi.

### Đã sửa theo phiên kiểm chứng (tài liệu 74b, 22/12/2026)

Bảy câu bị kết luận Sai đã sửa hết và có test giữ: cách đếm virus; gọi nhóm là loài; "nước hợp" của virus; phage đuổi theo vi khuẩn; đột biến lan sang loài khác; câu của mốc 1676; hình của mốc *Beggiatoa*. Đã sửa thêm: vòng vi sinh vật, Gause, bào nang, hình của mốc Margulis, "cùng nấm phân huỷ lá mục".

Đợt soát toàn văn (mục 17–19 của 74b) sửa thêm: câu Gause bỏ "cứ ba ngày"; d’Herelle "mô tả một thứ vô hình làm tan vi khuẩn"; T4 ghi rõ lây *E. coli*; gấu nước ngủ khô; nhãn sổ đổi thành "Nước hợp trong game" vì đó là cách chia nhóm của luật chơi.

**Còn để tiến sĩ quyết:** nhãn "Nhiều oxy" chưa có nguồn cho amip, luân trùng và Didinium; "Hồ lớn" có hợp thể thực khuẩn và trùng giày hơn nơi khác không.

## 6. Kỹ thuật

- `core.js`: luật, không vẽ, chạy được trong Node. `life.js`: giọt nước trên canvas. `art.js`: mười hình. `text.js`: tên và câu kiến thức. `game.js`: nút, lưu, lượt chơi.
- Toàn bộ dưới 330 KB kể cả font, không gọi mạng ngoài.
- Máy yếu: tự giảm độ phân giải trước, rồi giảm số con vật.
- Chữ trong game có tiếng Việt và tiếng Anh. Tên game có 12 ngôn ngữ; 10 bản dịch ngoài Việt và Anh chưa có người bản ngữ đọc lại.
- Migration `20261222140000_own_game_pond_drop`: một dòng `GameCuration`. Áp lên Supabase sau khi chủ dự án duyệt.

## 7. Cổng 2: giao diện

Ảnh ở `docs/screenshots/pond-drop/`, chụp lại bằng `node tools/games/pond-drop-shots.mjs`.

**Chưa đặt được ảnh cạnh ảnh.** Mạng của phiên chặn `poki.com` và `crazygames.com` (403). Vì vậy chưa thể kết luận game đẹp bằng game top. Người duyệt nên mở [Idle Ants](https://poki.com/en/g/idle-ants) và [Monkey Mart](https://poki.com/en/g/monkey-mart), hai game trong nhóm chơi nhiều nhất ở [trang idle của Poki](https://poki.com/en/idle), bên cạnh ảnh của game này.

Tự nhận xét từ ảnh của game này:

- **Được:** mười nhân vật có màu và dáng riêng, nhận ra được ở cỡ nhỏ. Bộ phận thật (roi, lông bơi, nhân, điểm mắt) vẫn thấy rõ. Năm nơi sống có năm nền khác nhau.
- **Còn yếu:** đầu ván giọt nước khá trống vì mới có vài vi khuẩn. Hình 2D phẳng, không có chiều sâu như game idle 3D. Khi đủ mười nhân vật trên điện thoại thì các con vật chồng lên nhau.

## 8. Việc còn lại

1. Chủ dự án duyệt ảnh, và so với game top như mục 7.
2. Tiến sĩ sinh học đọc mục 5.
3. Thử với người thật trong 5 phút đầu, trên một điện thoại tầm trung.
4. Áp migration sau khi gộp.
