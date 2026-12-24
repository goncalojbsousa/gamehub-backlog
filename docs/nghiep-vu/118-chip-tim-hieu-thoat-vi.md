# 118 · Chip tìm hiểu Thoát Vị (đĩa đệm)

Trạng thái (24/12/2026): xong bản đầu, chờ chủ dự án duyệt. **Kiến thức chưa có bác sĩ hay tiến sĩ nào đọc lại.** Có một migration, chưa áp lên Supabase.

| | |
| --- | --- |
| Mã game | `g9k-chip-spine-disc`, chơi ở `/play/g9k-chip-spine-disc`, file ở `public/g/chip-spine-disc/` |
| Thể loại | Mô phỏng sức khoẻ, chọn và sắp xếp. Danh mục `puzzle`, môn `health` |
| Kỹ năng | LOGIC, phụ MEMORY |
| Ngôn ngữ | Đủ 12 (chữ giao diện, tình huống, sổ tay) ở `locales/`. 10 bản ngoài Việt và Anh chưa có người bản ngữ đọc lại |
| Mã và hình | Game9K viết và vẽ mới bằng code. Mặt Chip là hình có sẵn. Font Baloo 2, Plus Jakarta Sans (SIL OFL 1.1) |
| Nguồn khoa học | [118b-nguon-thoat-vi.md](118b-nguon-thoat-vi.md) |

Chủ dự án tham khảo ý tưởng của ứng dụng "Giải Mã Đĩa Đệm & Bảo Vệ Cột Sống Thắt Lưng" trên trang GON. Ứng dụng đó không có giấy phép. Phiên này không mở nó, không chép mã, chữ hay hình.

## 1. Cổng 1: Vì sao làm game này

| Bằng chứng | Số | Nguồn | Mức tin |
| --- | --- | --- | --- |
| Đau thắt lưng là chuyện của rất nhiều người | 619 triệu người năm 2020; hầu hết mọi người gặp ít nhất một lần trong đời | [WHO](https://www.who.int/news-room/fact-sheets/detail/low-back-pain) | Cao, nhưng đây là nhu cầu **kiến thức**, không phải nhu cầu chơi game |
| Mô phỏng được chơi nhiều trên web | 22,3% lượt chơi YouTube Playables, đứng thứ hai | [Playables Radar](https://playablesradar.com/), theo skill cổng chọn game | Vừa, ước tính bên thứ ba |
| Game mô phỏng cơ thể người từng có hit | Bio Inc.: hơn 15 triệu người chơi | [Lời hãng](https://store.epicgames.com/p/bio-inc-redemption-280fe5) | Thấp, hãng tự nói; game đó về bệnh tật |
| Số của chính Game9K về chủ đề lưng | **Chưa có** | | |

**Khoảng trống kho.** Tìm trong 2.177 game của nhà phát hành: 0 game về cột sống, tư thế hay đĩa đệm. Trong game tự làm đã có bảy game cơ thể:

| Game | Nói về | Có trùng không |
| --- | --- | --- |
| Chip Hoà Cùng Nhịp Đập (87) | tim, phổi, hồng cầu | Không |
| Chip Nối Đường Thần Kinh (88) | đường tín hiệu, phản xạ | Gần nhất: có tuỷ sống, không có đốt sống, đĩa đệm |
| Hành trình bữa ăn (86) | tiêu hoá | Không |
| Bốn game miễn dịch (89, 90, 91, 93) | mầm bệnh, bạch cầu | Không |

| Mục | Điểm | Lý do |
| --- | --- | --- |
| Nhu cầu (0,40) | 68 | Mô phỏng có người chơi, chủ đề gần gũi mọi nhà. Trừ điểm vì không có số nào cho game về lưng |
| Khoảng trống (0,25) | 82 | Chưa có game nào về cột sống. Trừ điểm vì đã có bảy game cơ thể |
| Điểm, kỷ lục, Thách bạn (0,20) | 74 | Mỗi ngày một điểm số; ngày dài giống nhau cho cả nước |
| Làm đẹp trong một đợt (0,15) | 76 | Hình 2D bằng code, một nhân vật có khớp dùng cho mọi tư thế |

G = 0,40·68 + 0,25·82 + 0,20·74 + 0,15·76 = **73,9**. Từ 70 trở lên nên được làm. Điểm từng mục là đánh giá của người làm. Nếu nhu cầu bị chấm dưới 59 thì game trượt, nên đây là mục cần theo dõi sau khi ra mắt.

## 2. Cách chơi

Mỗi ngày là một lượt, gồm 6 đến 10 việc. Mỗi việc thuộc một trong ba kiểu:

1. **Chọn tư thế.** Ba thẻ hình, bấm một thẻ. Nhân vật đổi dáng, đĩa đệm L4–L5 bị ép hoặc hút nước. Sau đó mới hiện số đo của cả ba cách.
2. **Bê đồ.** Kéo hai thanh "Khuỵu gối" và "Ôm thùng sát người", nhìn đĩa đệm phản ứng, rồi nhấc.
3. **Buổi ngồi dài.** Đặt hai hoặc ba lần đứng dậy vào hàng ô, sao cho không có đoạn ngồi nào quá dài.

| Ngày | Nhân vật | Việc |
| --- | --- | --- |
| 1 | Na đi học | 6 |
| 2 | Anh Minh ở văn phòng | 6 |
| 3 | Bác Tư ra chợ | 7 |
| 4 | Cô Lan chuyển nhà | 7 |
| 5 | Ngày dài | 10 việc rút từ bốn ngày kia, đổi mỗi hôm theo giờ Việt Nam, ai cũng gặp như nhau |

Xong một ngày thì mở ngày sau, dù được mấy sao. **Ôn trước** là trang không bắt buộc: ấn thử lên đĩa đệm, xem bảng số đo, ba điều nhớ.

## 3. Lượt chơi và điểm

- Mở một ngày là `round_start`. Xong việc cuối là `round_end` có điểm. Bỏ giữa chừng thì `round_end` không điểm.
- **Điểm, cao hơn là tốt hơn (DESC).** Mỗi việc tối đa 150: 100 cho áp lực thấp (so với cách nhẹ nhất và nặng nhất của việc đó), 50 cho lượng nước còn lại.
- Sao: so với điểm cao nhất có thể của chính ngày đó, 88% được 3, 68% được 2, 45% được 1.
- Không có gì phụ thuộc may rủi. Không đếm ngược, không chuỗi ngày.
- Lưu bằng `G9K.save`. "Chơi lại từ đầu" có hộp hỏi lại và giữ kỷ lục.

## 4. Số nào thật, số nào của game

**Thật** (một người tình nguyện, nguồn ở 118b): nằm 20, tựa ra sau 60, ngồi thoải mái 92, đứng 100, đi 118, ngồi cúi hết mức 166, cúi gập 220, ôm thùng sát 220, giữ thùng xa 360, nhấc khuỵu gối 340, nhấc cúi lưng 460.

**Của game:**

- Thanh "Nước" và tốc độ vơi, đầy. Chỉ đúng về hướng: nằm thì đầy lại, ép nhiều thì vơi nhanh.
- Khi thanh trượt nằm giữa hai đầu, thanh sức ép là nội suy, và game không ghi số.
- Số của người giữ thùng gần 20 kg được dùng cho mọi món đồ nặng trong game.
- Hàng ô của buổi ngồi dài không ứng với số phút nào.
- Đĩa đệm vẽ phóng đại chuyển động để dễ thấy.

**Khác với ứng dụng tham khảo:**

| Ứng dụng đó | Ở đây | Vì sao |
| --- | --- | --- |
| Ngồi còng 180%, cúi bê đồ 300% (Nachemson) | Số của Wilke 1999 | Số mới hơn; ngồi thoải mái không cao hơn đứng |
| Đứng dậy mỗi 40 phút | "Đứng dậy đi lại sau một lúc ngồi lâu" | Không tìm thấy nguồn cho 40 phút |
| Ngồi xổm là đúng, cúi là sai | Khuỵu gối đo được thấp hơn; sổ tay nói giới khoa học còn bàn | Tổng quan 27 nghiên cứu không kết luận được |

## 5. An toàn

- Câu "Game không thay cho bác sĩ…" ở màn đầu, màn tạm dừng, màn kết và hai mục sổ tay. Hai mục "Thoát vị đĩa đệm là gì" và "Khi nào cần đi khám ngay" luôn mở, không phải chơi mới đọc được.
- Hình sơ đồ, màu dịu, không máu, không ảnh y khoa. Phần nhân nhầy đẩy ra chỉ có trong một hình ở sổ tay.
- Không nói tư thế nào gây thoát vị. Không ghi nhãn kiểm chứng.
- Không mạng ngoài, không quảng cáo, không camera, không micro.

## 6. Chip và sổ tay

Chip gợi ý khi chọn cách nặng nhất hai lần cùng kiểu, hoặc đứng yên 30 giây ([tài liệu 101](101-chip-goi-y-va-so-tay-hoc-tap.md)). Sổ có 12 mục và 4 mẹo; chữ gửi ra sổ chung nằm ở `src/data/learn/g9k-chip-spine-disc.json`.

## 7. Cổng 2: giao diện

Ảnh ở `docs/nghiep-vu/anh/chip-spine-disc/`, chụp lại bằng `node tools/games/chip-spine-disc-shots.mjs`.

**Chưa đạt trọn cổng 2:** mạng của phiên không mở được Poki và CrazyGames nên chưa đặt ảnh cạnh game top.

- **Được:** nhìn là hiểu; nhân vật đổi dáng mượt; đĩa đệm phản ứng ngay; bố cục riêng cho máy tính và điện thoại nằm ngang.
- **Đo được:** tải 110 KB nén; 40 khung hình mỗi giây trên máy thử không GPU, CPU chậm 6 lần. Chưa đo trên điện thoại thật.
- **Còn yếu:** hình phẳng, nền đơn giản; mỗi ngày chỉ hai tới ba phút; người đã nhớ số sẽ dễ được điểm tối đa, nên kỷ lục của bốn ngày đầu có trần.

## 8. Việc còn lại

1. Bác sĩ hoặc tiến sĩ đọc 118b.
2. Người bản ngữ đọc 10 ngôn ngữ, ưu tiên câu an toàn.
3. So ảnh với game top.
4. Áp migration sau khi gộp (phiên điều phối làm).
