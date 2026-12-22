# 77 · Đề bài đặt hàng studio: Cảng container Việt Nam

Ngày 22/12/2026. **Bản nháp 0.1**, chưa chốt G0. Chủ dự án duyệt ngày 22/12/2026 việc viết đề bài để đặt hàng studio. Game9K là cổng tuyển chọn (luật P1), **không tự làm game này**.

| | |
| --- | --- |
| Tên tạm | Cảng container Việt Nam. Tên phát hành do studio đề xuất, chốt ở G0 |
| Mã đề bài | Hệ thống cấp khi nhập vào `/admin/expert` (mẫu `G9-DB-<năm>-<số>`) |
| Thể loại | Giải đố xếp chồng, có phần quản lý nhẹ |
| Động từ chơi (tài liệu 17, chọn 1–3) | **Ghép** (chọn chồng để đặt), **Xây** (nâng cấp cảng) |
| Vòng chơi | 60–90 giây một đợt. Một ván có 3 đợt, khoảng 3–5 phút |
| Độ tuổi | Từ 8 tuổi, bố mẹ và con chơi được cùng nhau |
| Mức rủi ro | **Cao**, vì có người chơi dưới 13 tuổi. Phiếu xác nhận cần 2 tiến sĩ khác nhau ký |

Căn cứ: [tài liệu 17](17-tien-si-xac-nhan-game.md), [bộ luật sản phẩm](../quy-tac/README.md), skill `game9k-own-game-quality`, 14 quy tắc studio ở `src/lib/studio/game-rules.ts`.

**Giới hạn về nguồn, đọc trước khi dùng mục 4:** mạng của phiên viết đề bài chặn các trang nguồn. Mọi nguồn tìm trên mạng ở đây **chỉ được đọc qua trích đoạn do công cụ tìm kiếm trả về**, chưa mở toàn văn trang nào. Vì vậy chưa câu kiến thức nào được coi là đã kiểm chứng.

## 1. Vì sao làm game này

### Người chơi có muốn không?

- **Giải đố đứng đầu trên YouTube Playables:** Brain & Puzzle chiếm 23,6% lượt chơi, Simulation 22,3% ([Playables Radar](https://playablesradar.com/), ước tính bên thứ ba, 12/2026; số lấy lại từ `research_notes/Thị trường và mô hình Game9K/nhu_cau_game_thu_portal.md`). Game này nằm giữa hai nhóm đó.
- **Giữ chân trên CrazyGames:** puzzle chơi trung bình 21 phút, D1 6,2%; clicker 15 phút, D1 6,6% ([tài liệu CrazyGames](https://docs.crazygames.com/resources/monetizing-clicker/), số lấy lại từ [tài liệu 74](74-pond-drop.md)).
- **Thể loại gần nhất có hit lớn:** một game xếp xe ra bãi trên điện thoại có hơn 100 triệu lượt cài ([tài liệu 60](60-chip-taxi-xep-xe.md), mục 1). Cùng kiểu suy luận "vật chắn phải ra trước".
- **Chưa có:** lượt chơi thật của Game9K cho thể loại này (phiên này không truy cập Supabase), và số riêng cho người chơi Việt Nam. Cần điền trước G0.

### Khoảng trống trong kho

Đếm ngày 22/12/2026 trong `src/data/playcombo-games.json` (2.177 dòng, gồm cả game đã bị lọc khỏi kho mở) và `src/data/selection.json` (324 game tuyển chọn):

| Nhóm | Trong file kho | Trong tuyển chọn |
| --- | --- | --- |
| Danh mục `puzzle` | 287 | 79 |
| Tên có chữ sort hoặc stack | 36 | 6 |
| Tên có chữ tycoon, idle, manager, factory hoặc empire | 19 | 5 |
| Xếp container ở cảng | **0** | **0** |

Cách đếm nhóm cuối: tìm các chữ container, cargo, freight, shipping, port, harbour, crane, dock, logistic trong tên và mô tả, ra 8 game, rồi đọc từng mô tả. Không game nào là xếp container ở cảng. Game tự làm trong `public/g/` cũng chưa có. Phép đếm theo chữ có thể sót game mô tả bằng từ khác.

### Điểm đèn xanh

| Mục | Điểm | Lý do |
| --- | --- | --- |
| Nhu cầu (0,40) | 78 | Hai nhóm thể loại lớn nhất trên Playables. Trừ điểm vì chưa có số của Game9K |
| Khoảng trống (0,25) | 90 | Kho chưa có game cảng nào, lại là chủ đề gần với Việt Nam |
| Điểm, kỷ lục, Thách bạn (0,20) | 82 | Số lần nhấc so với tối thiểu là thước đo công bằng. Trừ điểm vì nhiều người có thể cùng đạt tối đa |
| Làm đẹp trong một đợt (0,15) | 75 | Hình khối đơn giản, nhưng cảng cần nhiều chi tiết mới đẹp |

G = 0,40·78 + 0,25·90 + 0,20·82 + 0,15·75 = **81,4**, đạt ngưỡng 70. Điểm từng mục là đánh giá của người viết, không phải số đo.

## 2. Người chơi và bối cảnh chơi

- **Người chơi chính:** gia đình có con từ 8 tuổi. Trẻ chơi một mình được, không cần người lớn đọc hộ.
- **Người chơi thêm:** người lớn thích giải đố thong thả, chơi vài phút lúc nghỉ.
- **Thời lượng:** một ván 3–5 phút, dừng giữa chừng rồi chơi tiếp được.
- **Thiết bị:** điện thoại cầm dọc 390×844 là chính, máy tính 1440×900. Thiết bị tối thiểu là máy Android tầm trung; tên máy cụ thể chốt ở G0.

## 3. Yêu cầu có mã

Mã CC dùng để trao đổi với studio. Khi nhập vào hệ thống, server tự cấp mã `G9-GAME`, `G9-SAFE` hoặc `G9-TECH` theo cột Nhóm. Mã đã cấp không dùng lại.

### 3.1 Luật chơi

| Mã | Nhóm | Yêu cầu | Cách kiểm |
| --- | --- | --- | --- |
| CC-01 | GAME | Mỗi đợt có hai phần: dỡ container từ tàu vào bãi, rồi giao từng container cho xe tải. Thứ tự xe tải **hiện sẵn từ đầu**, để người chơi tính trước | Chơi thử |
| CC-02 | GAME | Chỉ nhấc được container **trên cùng** của mỗi chồng. Muốn lấy container dưới thì phải dời container trên sang chồng khác | Test luật |
| CC-03 | GAME | Có container 20 feet và 40 feet. Container 40 feet chiếm hai ô liền nhau. Màn đầu chỉ dùng 20 feet | Test luật |
| CC-04 | GAME | Màn cố định, thiết kế sẵn, không xáo ngẫu nhiên lúc chơi. Mọi màn phải giải được và có số lần nhấc tối thiểu do bộ giải tính, giao kèm file kết quả | Chạy bộ giải |
| CC-05 | GAME | Điểm mỗi đợt = làm tròn(1000 × số lần nhấc tối thiểu ÷ số lần nhấc của người chơi). Điểm ván là tổng 3 đợt, tối đa 3000, **cao hơn là tốt hơn** | Test công thức |
| CC-06 | GAME | Nâng cấp không cộng điểm. Khi nâng cấp đổi số chồng hay chiều cao chồng, số lần nhấc tối thiểu tính theo đúng bãi đang có | Test công thức |
| CC-07 | GAME | **Chế độ thong thả là mặc định:** không đồng hồ, không đếm ngược, không thua. Hoàn tác không giới hạn; điểm chỉ tính các lần nhấc còn lại trong lời giải cuối | Chơi thử |
| CC-08 | GAME | **Chế độ tính giờ là tuỳ chọn**, người chơi tự bật trong phần chọn chế độ, game không mời lại nhiều lần. Dùng cùng công thức điểm; thời gian chỉ là kỷ lục riêng trong game và không gửi về Game9K | Chơi thử |
| CC-09 | GAME | Nâng cấp đặt **ngay tại chỗ nó tác động**: làn cẩu, bãi, cổng, chỗ đỗ xe. Người chơi chạm vào chỗ đó để xem và nâng, không cần cửa hàng riêng | Chơi thử |
| CC-10 | GAME | Món nâng cấp đầu tiên mua được ngay sau ván đầu tiên, dù điểm thấp, và thay đổi thấy được trên màn hình | Chơi thử |
| CC-11 | GAME | Nâng cấp mua bằng "điểm cảng", chỉ có được khi xong ván, số nhận công bố trước. Mua xong dùng ngay, **không có thời gian chờ** | Đọc mã |
| CC-12 | GAME | Ít nhất 40 màn, khó dần. Mỗi lần chỉ thêm một luật mới. Bỏ qua một màn khó được mà không mất gì | Chơi hết |

Gợi ý tác dụng nâng cấp, studio được đề xuất khác ở G0:

| Chỗ | Tác dụng |
| --- | --- |
| Làn cẩu | Thấy trước thêm container sắp dỡ |
| Bãi | Thêm một chồng |
| Cổng | Thấy trước thêm xe tải ở màn dài |
| Chỗ đỗ xe | Hai xe chờ cùng lúc, được chọn giao xe nào trước |

Nâng cấp cổng chỉ dùng ở màn có danh sách xe dài hơn chỗ hiện trên màn hình; phần danh sách bị khuất vẫn cuộn xem được, để giữ đúng CC-01.

### 3.2 Hướng dẫn và giao diện

| Mã | Nhóm | Yêu cầu | Cách kiểm |
| --- | --- | --- | --- |
| CC-13 | GAME | Hiểu cách chơi trong 10 giây mà không cần đọc. Hướng dẫn nằm trong lượt đầu, không có cửa sổ chữ dài | 5 người chơi thử |
| CC-14 | GAME | **Mỗi lần chỉ một ghi chú**, tối đa 90 ký tự tiếng Việt, hiện đúng lúc điều đó xảy ra lần đầu. Không che bãi, không dừng game, tự mờ đi, xem lại được trong sổ | Chơi thử |
| CC-15 | GAME | Sổ kiến thức mở khi người chơi muốn. Bỏ qua không bị phạt, không câu hỏi chấm điểm (P8). Mỗi câu ghi nguồn | Đọc sổ |
| CC-16 | GAME | Container phân biệt bằng **số hoặc hình** cùng với màu, để người khó phân biệt màu vẫn chơi được | Chụp ảnh đen trắng |
| CC-17 | GAME | Một phong cách hình riêng, 5–7 màu chính, nét trên màn Retina. Nhấc, đặt và giao xe có chuyển động rõ. Đặt cạnh game top cùng thể loại trên Poki và CrazyGames phải đẹp ngang hoặc hơn | Ảnh so sánh hai cỡ màn |
| CC-18 | GAME | Đẹp ở 390×844 và 1440×900, không cuộn ngang, nút chạm ≥ 44px, chữ ≥ 14px. Chơi trọn bằng một ngón tay, hoặc bằng chuột | Playwright và máy thật |
| CC-19 | GAME | Có nút tắt tiếng, nhớ lựa chọn. Tiếng dừng khi chuyển tab hoặc khi Game9K mở lớp phủ | Máy thật |
| CC-20 | GAME | Ảnh bìa rõ chủ đề khi nhỏ, không chữ nhỏ, đúng với game | Xem ở cỡ thẻ |

### 3.3 Kỹ thuật

| Mã | Nhóm | Yêu cầu | Cách kiểm |
| --- | --- | --- | --- |
| CC-21 | TECH | Game HTML5, chạy trong trình duyệt và nhúng được vào Game9K qua https | Nhúng thử |
| CC-22 | TECH | Dùng `g9k.js` cách gọi tay: `G9K.loading(pct)` khi tải, `G9K.ready()` khi chơi được | Trang giả lập trong bộ mẫu |
| CC-23 | TECH | `G9K.roundStart()` khi bắt đầu ván (sự kiện `round_start`), `G9K.roundEnd(diem)` khi xong ván (`round_end` có điểm là **số nguyên**). Mỗi ván đúng một cặp, ở cả hai chế độ | Trang giả lập |
| CC-24 | TECH | Bỏ dở giữa ván thì chơi tiếp cùng ván, không gửi điểm dở. Chơi lại từ đầu thì đóng ván cũ bằng `roundEnd()` không điểm rồi mới mở ván mới | Trang giả lập |
| CC-25 | TECH | Màn đầu chơi được trong 5 giây trên 4G. Tải đầu dưới 1 MB nếu là 2D; nếu studio làm 3D thì chốt mức riêng ở G0 | Đo mạng |
| CC-26 | TECH | 60 khung hình/giây trên máy tầm trung đã chốt, tạm dừng khi chuyển tab | Đo trên máy thật |
| CC-27 | TECH | Đủ **12 ngôn ngữ**: vi, en, zh, es, hi, ar, fr, pt, ru, ja, ko, it. Tiếng Ả Rập đi từ phải sang trái; bố cục bãi và thứ tự xe không bị đảo sai. Không chữ nằm trong ảnh | Chụp 12 bản |
| CC-28 | TECH | Tiến trình lưu trên máy. Không đăng nhập riêng, không thu dữ liệu người chơi | Đọc mã |

### 3.4 An toàn và quyền sử dụng

| Mã | Nhóm | Yêu cầu | Cách kiểm |
| --- | --- | --- | --- |
| CC-29 | SAFE | Không quảng cáo trong game, không link ra ngoài, không quảng bá chéo | Đọc mã |
| CC-30 | SAFE | **Không gọi mạng lạ:** không CDN, phân tích, theo dõi. Mọi tài nguyên nằm trong bản build. Ngoại lệ duy nhất là tệp `g9k.js` của Game9K | Ghi lại mọi yêu cầu mạng |
| CC-31 | SAFE | Mã nguồn mở đi kèm chỉ dùng MIT, Apache-2.0, BSD, zlib hoặc CC0. Font theo SIL OFL phải được Game9K đồng ý riêng ở G0. Giao danh sách mọi thư viện, hình, tiếng, font kèm giấy phép | Đối chiếu danh sách |
| CC-32 | SAFE | Tên, hình, cách bày cảng, chữ, màn chơi và tiếng đều tự thiết kế. Không sao chép game có sẵn. Studio ký tờ khai quyền | Tờ khai, so ảnh |
| CC-33 | SAFE | Chỉ dùng câu kiến thức đã được chuyên gia duyệt ở phụ lục. Thêm hoặc sửa câu nào thì gửi duyệt lại câu đó | So chữ với phụ lục |

## 4. Kiến thức trong game

Câu đầy đủ, nguồn và trạng thái nằm ở phụ lục. Tóm tắt nội dung:

- **Container và TEU:** container 20 feet là 1 TEU, 40 feet là 2 TEU (KT-01 đến KT-03).
- **Thiết bị và khu vực:** cẩu bờ, xe nâng chụp, bãi, cổng cảng (KT-04 đến KT-08).
- **Vì sao phải tính thứ tự:** container bị đè thì phải dời container trên, tốn thêm lần nhấc (KT-09 đến KT-12).
- **Cảng thật ở Việt Nam:** Cái Mép – Thị Vải, Lạch Huyện (Hải Phòng), Cát Lái (KT-13 đến KT-18).

Hai điểm phải nói đúng:

1. **Game là mô hình đơn giản.** Cảng thật phải tính thêm trọng lượng, giờ tàu, loại hàng và an toàn. Sổ kiến thức ghi rõ điều này; game không nói đây là cách cảng thật vận hành.
2. **Tên "xe nâng chụp" chưa thống nhất.** Trong đề bài, tạm hiểu là *reach stacker*: xe có cần vươn, giữ container từ phía trên. *Straddle carrier* là xe khác: khung cao chạy trùm qua container. Chuyên gia chốt tên tiếng Việt trước khi studio vẽ xe.

## 5. Luật cứng

Không có ngoại lệ, kể cả khi sửa đề bài sau G0.

1. **Không cờ bạc**, không vòng quay, không hộp ngẫu nhiên, không thưởng theo độ hiếm. Mọi phần thưởng biết trước.
2. **Không tiền thật.** Không mua trong game, không bán bỏ qua thời gian chờ. Game cũng không có thời gian chờ nào.
3. **Không đếm ngược ép người chơi** ở chế độ mặc định. Không phạt khi nghỉ, không chuỗi ngày.
4. **Không dùng tên hay logo công ty cảng, hãng tàu có thật** trong game: trên container, tàu, cẩu, biển hiệu, tên màn, ảnh bìa. Chỉ dùng địa danh: "Cái Mép – Thị Vải", "Lạch Huyện", "Cát Lái". Tên công ty chỉ được xuất hiện trong dòng ghi nguồn ở sổ kiến thức.
5. **Không gây hiểu lầm** là game do cảng nào làm hay tài trợ. Cảnh cảng là hình tự vẽ, không chép sơ đồ hay ảnh chụp thật.
6. Không crypto, NFT, token; không chat với người lạ; không nội dung bạo lực hay kỳ bí (luật A1–A8).

## 6. Cổng duyệt, điều kiện loại, ngưỡng sau ra mắt

### 6.1 Cổng G0–G4

Đạt theo thứ tự. Mỗi cổng cần một tiến sĩ F1 và một ADMIN ký. Video và slide chỉ để tham khảo, không tính là bằng chứng.

| Cổng | Bằng chứng cho game này | Đợt tiền mặc định |
| --- | --- | --- |
| **G0** Chốt đề bài | Đề bài đủ mục; điền số liệu Game9K ở mục 1; chốt tên game, máy tối thiểu, tên "xe nâng chụp"; giải các điểm ở mục 9 | 10% |
| **G1** Bản chơi được đầu tiên | Một ván trọn vẹn (3 đợt) chạy trên **2 điện thoại thật khác nhau**; đúng CC-01 đến CC-07, có CC-23 | 30% |
| **G2** Chốt vòng chơi | Đủ 40 màn kèm kết quả bộ giải, nâng cấp ở 4 chỗ, 12 ngôn ngữ, ảnh so sánh hai cỡ màn, qua 4 cam kết | 30% |
| **G3** Sẵn sàng thử nghiệm mềm | Phiếu xác nhận X3 đạt, **2 tiến sĩ ký**, đã xem ít nhất 5 người chơi thử; nên có trẻ 8–12 tuổi chơi cùng phụ huynh | 10% |
| **G4** Ra mắt | Quyết định thử nghiệm mềm mới nhất là "Mở rộng" | 20% |

**Luật dừng ở G1:** nếu "Cần sửa" thì chọn *sửa thiết kế* hoặc *đổi studio*, không thêm yêu cầu mới để bù. Câu hỏi chính của G1: người chơi có tự thấy cần tính thứ tự mà không ai nhắc không?

Tổng ngân sách và thời hạn **chưa có**, chủ dự án quyết trước khi mời studio báo giá.

### 6.2 Điều kiện loại ngay

Bốn điều mặc định của tài liệu 17:

1. Có yếu tố cờ bạc, đỏ đen, vòng quay hay hộp quà trả tiền.
2. Chat mở với người lạ, hoặc SDK theo dõi khi chưa đồng ý.
3. Chỉ chạy trên máy mạnh hoặc máy của người làm.
4. Dùng hình, nhạc, nhân vật không có bản quyền.

Năm điều riêng của đề bài này (hệ thống cho tối đa 6):

5. Sao chép tên, hình, cách bày, chữ hay màn chơi của game có sẵn.
6. Có tên hay logo công ty cảng, hãng tàu có thật làm thương hiệu trong game.
7. Có tiền thật, thời gian chờ, hoặc đếm ngược ở chế độ mặc định.
8. Có quảng cáo hoặc gọi mạng ngoài `g9k.js`.
9. Có màn không giải được, hoặc đưa câu kiến thức chưa duyệt vào bản phát hành.

### 6.3 Ngưỡng thử nghiệm mềm (để được "Mở rộng")

Cỡ mẫu tối thiểu là 300 lượt chơi **và** 7 ngày, lấy mốc tới sau.

| Chỉ số | Ngưỡng |
| --- | --- |
| Không lỗi văng | ≥ 99% lượt chơi |
| Tải xong (trung vị) | ≤ 5 giây |
| Xong lượt đầu | ≥ 85% người mở game |
| Thích | ≥ 80% |
| Thời gian chơi | Trung bình ≥ 3 phút/người, hoặc ≥ 25% lượt chơi vượt 3 phút |
| Quay lại ngày 1 / ngày 7 | **≥ 12% / ≥ 4%** |

Tài liệu 17 còn ghi 30% / 12% cho ngày 1 và ngày 7. Đề bài này dùng 12% / 4% theo [luật 05](../quy-tac/05-studio-va-tuyen-chon-game.md), mốc áp dụng từ 17/12/2026. ADMIN xác nhận khi chốt G0, vì sau đó ngưỡng khoá theo đề bài.

### 6.4 Giữ hay gỡ sau ra mắt

Theo cổng 5 của skill `game9k-own-game-quality`, vốn viết cho game tự làm. Đề bài này áp dụng cho game đặt hàng, và cần ghi trong hợp đồng. Chấm bằng phân vị trong kho Game9K sau 7–21 ngày:

`E = 0,25·pct(tỉ lệ bấm vào chơi) + 0,25·pct(thời gian chơi TB/người) + 0,20·pct(D1) + 0,15·pct(D7) + 0,15·pct(CTR ảnh bìa)`

| Kết quả | Việc làm |
| --- | --- |
| E ≥ phân vị 70 | Lên hàng nổi bật, cân nhắc đặt thêm màn |
| Phân vị 40–69 | Giữ, sửa điểm yếu nhất |
| Dưới phân vị 40 sau 21 ngày **và một lần sửa** | Gỡ khỏi kệ |

## 7. Vai trò tiến sĩ

Cần **một chuyên gia logistics hoặc hàng hải**, ngoài các tiến sĩ thiết kế game và tâm lý.

| Lúc nào | Việc |
| --- | --- |
| Trước G0 | Chốt tên thiết bị tiếng Việt; duyệt luật chơi không dạy sai về cảng |
| Trước G2 | Mở toàn văn từng nguồn ở phụ lục; đánh dấu Đúng, Nói rõ hơn, Sai hoặc Chưa đủ nguồn |
| Trước G3 | Chơi bản thật, soát chữ, hình thiết bị và 12 bản dịch của câu kiến thức |
| Khi có bản mới | Soát lại câu, hình hoặc số liệu bị đổi |

- Nhãn **"Đã kiểm chứng kiến thức"** chỉ bật khi mọi câu trong bản phát hành được đánh dấu Đúng. Câu còn lại phải sửa hoặc bỏ.
- Nhãn này khác với huy hiệu "Tiến sĩ đã xác nhận game này". Có huy hiệu không có nghĩa là đã có nhãn.
- Chuyên gia không được là thành viên studio làm game này. Nếu đang làm cho công ty cảng hay hãng tàu có tên trong nguồn thì phải khai trước.

## 8. Phụ lục: bảng câu kiến thức

**Cách đọc trạng thái:**

- **Có trích đoạn:** trích đoạn tìm kiếm có nội dung đỡ câu này. Vẫn phải mở toàn văn.
- **Cần chốt:** nguồn khác nhau hoặc chưa đủ rõ. Chưa được đưa vào game.
- **Chưa có nguồn:** chưa tìm thấy nguồn. Không đưa vào game.

### 8.1 Container, thiết bị, thứ tự xếp

| Mã | Câu đề xuất trong game | Nguồn | Trạng thái và điều cần soát |
| --- | --- | --- | --- |
| KT-01 | "TEU là đơn vị đếm container. Một container 20 feet là 1 TEU." | [UNCTAD, qua World Bank Data360](https://data360files.worldbank.org/data360-data/metadata/UNCTAD_MT/UNCTAD_MT_CONTAINER_THROUGHPUT.pdf), [CBS Hà Lan](https://www.cbs.nl/en-gb/our-services/methods/definitions/teu--twenty-foot-equivalent-unit--) | Có trích đoạn |
| KT-02 | "Một container 40 feet được tính là 2 TEU." | Như KT-01 | Có trích đoạn |
| KT-03 | "Container 20 feet dài khoảng 6 mét, 40 feet dài khoảng 12 mét." | [CBS](https://www.cbs.nl/en-gb/our-services/methods/definitions/teu--twenty-foot-equivalent-unit--) (20 feet: 6,10 m), [Marine Insight](https://www.marineinsight.com/maritime-law/guide-shipping-container-dimensions/) | Cần chốt. Nguồn cho 40 feet chưa phải nguồn chuẩn; đối chiếu tiêu chuẩn ISO 668 |
| KT-04 | "Cẩu bờ (STS) nhấc container giữa tàu và bến." | [Port Economics, Management and Policy (PEMP), chương 6.5](https://porteconomicsmanagement.org/pemp/contents/part6/container-terminal-design-equipment/), [Wikipedia, Container crane](https://en.wikipedia.org/wiki/Container_crane) | Có trích đoạn. Câu định nghĩa đến từ Wikipedia; tìm câu tương ứng trong sách PEMP |
| KT-05 | "Xe nâng chụp giữ container từ phía trên, rồi chở và xếp trong bãi." | [PEMP, chương 6.5](https://porteconomicsmanagement.org/pemp/contents/part6/container-terminal-design-equipment/), [Phòng thí nghiệm Argonne (ANL)](https://sandbox4-www.anl.gov/sites/www/files/2022-03/Cargo%20Handling%20Equipment%20At%20Ports%20FINAL%203-23-22b%5B75%5D.pdf) | Cần chốt. Nguồn tả *reach stacker*; chưa có nguồn chuẩn cho tên tiếng Việt |
| KT-06 | "Bãi container là nơi cất container và lấy ra khi cần." | [PEMP, chương 6.5](https://porteconomicsmanagement.org/pemp/contents/part6/container-terminal-design-equipment/) | Có trích đoạn |
| KT-07 | "Cổng cảng là nơi xe tải vào và ra." | Như KT-06 | Có trích đoạn |
| KT-08 | "Ở cổng, nhân viên kiểm tra số container và giấy tờ." | Chỉ thấy bằng sáng chế và trang bán thiết bị | **Chưa có nguồn** chuẩn |
| KT-09 | "Muốn lấy container ở dưới, phải dời container ở trên trước." | [Bài toán dời container, arXiv 1703.04769](https://arxiv.org/pdf/1703.04769), [Jaillet và cộng sự, MIT](https://www.mit.edu/~jaillet/general/ejor-11-17.pdf) | Có trích đoạn |
| KT-10 | "Mỗi lần dời thêm làm cảng tốn thời gian và chi phí." | [arXiv 1703.04769](https://arxiv.org/pdf/1703.04769) | Có trích đoạn. Ý này xuất hiện chung trong kết quả tìm kiếm, cần xác định đúng bài và trang |
| KT-11 | "Trên tàu cũng vậy: hàng xuống cảng sau không nên đè lên hàng xuống cảng trước." | [Bài toán xếp tàu, arXiv 2504.04469](https://arxiv.org/pdf/2504.04469), [Wikipedia, sơ đồ xếp tàu](https://en.wikipedia.org/wiki/Stowage_plan_for_container_ships) | Có trích đoạn. Cần xác định đúng bài và trang |
| KT-12 | "Trên tàu, container nặng thường xếp dưới, container nhẹ xếp trên." | [UK P&I Club, Carefully to Carry 2023](https://www.ukpandi.com/fileadmin/uploads/ukpandi/Documents/uk-p-i-club/carefully-to-carry/2023/UKPI_Carefully_to_Carry_2023_41.pdf) | Có trích đoạn. Luật chơi không mô phỏng trọng lượng, nên chỉ để trong sổ |

### 8.2 Cảng thật ở Việt Nam

| Mã | Câu đề xuất trong game | Nguồn | Trạng thái và điều cần soát |
| --- | --- | --- | --- |
| KT-13 | "Tháng 3/2023, Cái Mép – Thị Vải đón tàu container có sức chở 24.188 TEU." | [Nhân Dân](https://nhandan.vn/cum-cang-cai-mep-thi-vai-don-sieu-tau-container-lon-nhat-the-gioi-post745426.html) | Có trích đoạn. Không ghi tên tàu hay hãng tàu trong game |
| KT-14 | "Năm 2025, khu bến Lạch Huyện (Hải Phòng) có khoảng 2,3 triệu TEU qua cảng." | [Nhân Dân](https://nhandan.vn/lach-huyen-cua-ngo-ket-noi-hang-hai-quoc-te-cua-mien-bac-post998112.html) | Có trích đoạn. Đối chiếu số của Cục Hàng hải và Đường thủy Việt Nam |
| KT-15 | "Lạch Huyện có 6 bến container đang khai thác." | Như KT-14 | Có trích đoạn. Số bến sẽ đổi; ghi tháng, năm của nguồn |
| KT-16 | "Năm 2025, các cảng biển ở Hải Phòng có hơn 8,2 triệu TEU qua cảng." | [Nhân Dân](https://nhandan.vn/khep-lai-mot-nam-tang-truong-an-tuong-post934417.html), [Cổng logistics, tin của VIMC](https://logistics.gov.vn/doanh-nghiep/tong-cong-ty-hang-hai-viet-nam-can-moc-loi-nhuan-3-079-ty-dong-trong-nam-2025) | Cần chốt. Hai nguồn cùng số lượng nhưng khác mức tăng (trên 10% và khoảng 16%). Không lẫn với 2 triệu TEU của riêng một doanh nghiệp |
| KT-17 | "Cát Lái (TP.HCM) là cảng container lớn nhất Việt Nam theo sản lượng." | [Việt Nam News, 2025](https://vietnamnews.vn/economy/1730326/tan-cang-cai-mep-international-terminal-surpasses-two-million-teus-for-the-third-time.html) | Có trích đoạn, gián tiếp: bài ghi cảng khác đứng thứ hai sau Cát Lái. Cần số chính thức và năm |
| KT-18 | "Hơn 1/3 lượng container xuất nhập khẩu qua cảng biển cả nước đi qua Cát Lái." | [Cổng logistics](https://logistics.gov.vn/dich-vu-logistics/cang-bien/tu-1-7-2024-cang-cat-lai-khong-chua-container-hang-nguy-hiem) | Cần chốt. Số do doanh nghiệp cảng tự nêu, chưa rõ năm |

### 8.3 Số liệu đã tìm nhưng không dùng

| Nội dung | Vì sao |
| --- | --- |
| Sản lượng cả năm của Cái Mép – Thị Vải | Nguồn đếm khác phạm vi: gần 6,3 triệu TEU qua tàu mẹ trong 10 tháng 2025, [Lloyd's List](https://www.lloydslist.com/LL1158062/31-Cai-Mep-Vietnam) ghi 7.605.205 TEU cho 2025, có bài ước gần 13 triệu. **Chưa có nguồn** chốt |
| Sản lượng riêng của Cát Lái | Các trang ghi từ 5 đến 6,5 triệu TEU, không dẫn số chính thức. **Chưa có nguồn** |
| Cát Lái nằm bên sông nào | **Chưa có nguồn** nói rõ trong kết quả tìm được |
| Độ sâu bến Lạch Huyện | Chỉ thấy số của một số bến, không phải cả khu |
| Số tầng container mỗi loại xe xếp được | Các trang trong cùng sách PEMP ghi khác nhau |

### 8.4 Trang bị chặn khi tra ngày 22/12/2026

- **Mạng của phiên chặn:** moc.gov.vn, nhandan.vn, vietnamnews.vn, logistics.gov.vn, lloydslist.com, porteconomicsmanagement.org, transportgeography.org, unctad.org, worldbank.org, cbs.nl, arxiv.org, ukpandi.com, playablesradar.com, poki.com, crazygames.com, mobidictum.com.
- **Trang từ chối truy cập tự động:** thuvienphapluat.vn.

Phiên kiểm chứng cần mở được các trang này, và nên tìm thêm: danh mục bến cảng theo Quyết định 505/QĐ-BXD ngày 17/4/2026, số liệu của Cục Hàng hải và Đường thủy Việt Nam, giáo trình khai thác cảng của Đại học Hàng hải Việt Nam.

## 9. Việc cần quyết trước G0

| Việc | Ai quyết | Đề xuất |
| --- | --- | --- |
| Ngân sách, thời hạn, studio được mời | Chủ dự án | Chưa có đề xuất |
| Ngưỡng quay lại ngày 1 và ngày 7 | ADMIN | 12% / 4% (mục 6.3) |
| Nhiều người cùng đạt 3000 điểm | Tiến sĩ thiết kế game | Chấp nhận hoà ở bản đầu, xem số liệu thử nghiệm mềm rồi chỉnh |
| Tên tiếng Việt của *reach stacker* | Chuyên gia logistics hoặc hàng hải | Tạm dùng "xe nâng chụp" |
| Lượt chơi thật của thể loại trên Game9K | ADMIN | Lấy từ trang quản trị |
