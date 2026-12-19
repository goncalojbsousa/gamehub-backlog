# 31 · Điện thoại của Chip (bản thử 7 ngày, chặng Trái Đất)

Chủ dự án duyệt làm bản thử ngày 18/12/2026, sau khi xem đề xuất học từ hem47.asia (game nhắn tin theo kịch bản, khoảng 1.700 người chơi mỗi tháng). Không dùng AI hay API key: toàn bộ tin nhắn là kịch bản viết sẵn.

## Ý tưởng

Mỗi ngày Chip, chú cáo hoa tiêu của con tàu người chơi, gửi một loạt tin nhắn ngắn như điện thoại thật:

1. Tin nhắn hiện từng cái, có dấu "đang nhập".
2. Chip hỏi một câu, người chơi bấm **một trong hai nút** (không gõ chữ, nên không cần kiểm duyệt và an toàn cho trẻ em).
3. Chip trả lời theo lựa chọn, rồi gửi **nhiệm vụ hôm nay**: một game tự làm còn trên kệ (học bằng cách chơi).
4. Cuối ngày Chip để lại **một câu đố nhỏ cho ngày mai**. Câu đố luôn có lời giải khoa học thật ở ngày hôm sau (ví dụ: vì sao ban ngày gió thổi từ biển vào, vì sao mùa đông lạnh dù Trái Đất ở gần Mặt Trời nhất vào đầu tháng 1).
5. Dưới mỗi câu trả lời: "62% phi hành gia chọn giống cậu" (chỉ hiện khi ngày đó có từ 20 câu trả lời).

Trang: `/chip`. Lối vào: chấm đỏ trên nút Chip ở góc màn hình khi có tin mới, dòng "Tin nhắn của Chip" ở đầu khung chat tìm game.

## 7 ngày chặng Trái Đất

| Ngày | Chủ đề | Câu hỏi (sở thích, không đúng sai) | Nhiệm vụ | Câu đố cho mai |
| --- | --- | --- | --- | --- |
| 1 | Chip bật nguồn: ngày và đêm | Chỗ cậu ban ngày hay ban đêm? | Tính nhẩm 60 giây | Gió đổi chiều giữa ngày và đêm |
| 2 | Gió biển, gió đất, gió núi | Thích gió biển hay gió núi? | Đấu pháo tuyết (canh gió) | Nước trong mây từ đâu ra |
| 3 | Vòng tuần hoàn của nước | Là giọt nước, muốn rơi xuống rừng hay sông? | Sudoku 4 mức | "Mùa đông lạnh vì Trái Đất ở xa Mặt Trời"? |
| 4 | Trục nghiêng 23,44° tạo ra mùa | Thích mùa hè hay mùa đông? | Xây tháp (nghiêng, thăng bằng) | Không khí có gì |
| 5 | Không khí 78% nitơ, 21% ôxy; cây nhả ôxy | Trồng cây ăn quả hay cây bóng mát? | Ô ăn quan | Tấm ảnh cũ chỉ có một chấm sáng |
| 6 | Ảnh "chấm xanh nhạt" của Voyager 1 (1990, khoảng 6 tỉ km) | Thấy Trái Đất nhỏ, hay muốn bảo vệ nó? | Bắn sao trong vòng tròn | Ngày quan trọng nhất tuần |
| 7 | Mặt Trăng cách khoảng 384.400 km; tàu bay bằng XP | Rủ bạn bè hay người nhà? (link lập nhóm) | Dò mìn | Hẹn gặp ở Mặt Trăng |

Nguồn kiểm chứng: NASA Earth Fact Sheet (trục nghiêng, cận nhật đầu tháng 1, khí quyển), NOAA JetStream (gió biển, gió đất, gió núi), USGS Water Science School (vòng tuần hoàn, 97% nước mặn), NASA/JPL "Pale Blue Dot" (Voyager 1, 14/2/1990, khoảng 6 tỉ km), NASA Moon Fact Sheet (khoảng cách trung bình 384.400 km, ánh sáng hơn 1 giây). Các câu Chip nói về Trái Đất khớp `src/lib/story/chip-lines.ts`.

## Luật

- **Mở từng ngày:** ngày 1 mở ngay. Ngày sau mở vào bất kỳ ngày lịch Việt Nam nào sau ngày đã trả lời. Bỏ lỡ không mất gì, không có chuỗi ngày, không đếm ngược, không trách người chơi (P6).
- **Câu trả lời là cuối cùng**, như tin nhắn đã gửi. Có nút "Đọc lại từ đầu" (xoá trên máy này).
- **Không quiz** (P8): câu hỏi chỉ hỏi sở thích, mong muốn; kiến thức nằm trong lời Chip kể.
- **Không gì bị cấm ở file 02**: không người ngoài hành tinh, không chuyện kỳ bí, không cờ bạc, không phần thưởng may rủi, không bán gì. Test `tests/player/chip-phone.test.ts` dò các từ cấm.
- Mỗi câu Chip nói tối đa 20 chữ; 3 đến 8 tin trước câu hỏi.
- **Nhiệm vụ** chỉ là game tự làm còn trên kệ (không nằm trong `RETIRED_OWN_GAMES`). Chơi xong (game xuất hiện hoặc nhảy lên đầu "Vừa chơi"), thẻ nhiệm vụ hiện "Cậu đã chơi" và hôm sau Chip cảm ơn. Không chơi thì Chip không nhắc.
- Không hiện khi đang chơi game (nút Chip đã ẩn ở `/play/*`).

## Dữ liệu

- Tiến độ ở máy người chơi: `localStorage['g9k:chip:v1']` (`src/lib/chip/state.ts`).
- Máy chủ chỉ nhận chữ cái của câu trả lời: bảng `ChipChoice (playerId, day, choice a|b, createdAt)`, khoá chính `(playerId, day)`, không sửa được, xoá người chơi thì xoá theo. Migration `20270113090000_chip_phone`, test `tools/db-test/chip_choice.test.sql`.
- API `GET /api/chip/choices?day=n` trả số đếm (lưu đệm 5 phút), `POST` cần danh tính khách hoặc tài khoản (người chơi tạm chưa đăng ký thì không gửi). Bảng chưa có thì API trả lặng lẽ, trang chỉ ẩn dòng phần trăm.

## Chữ và ngôn ngữ

Kịch bản ở `src/app/chip/copy.ts` (tiếng Việt, tiếng Anh) và `src/app/chip/copy-locales/` (10 ngôn ngữ còn lại, tải khi chọn). Kiểm tra: `node --import tsx tools/i18n/check-page-copy.mjs chip`.

## Đo sau 2 tuần

- Tỉ lệ quay lại D1, D7 của người đã mở `/chip` so với người chưa mở.
- Tỉ lệ đọc hết ngày (bấm trả lời) theo từng ngày 1→7.
- Tỉ lệ bấm thẻ nhiệm vụ sang game.
- Nếu tốt: viết tiếp các chặng sau (Mặt Trăng mở khi tàu tới chặng 2), cân nhắc gắn với tiến độ Hành trình thật và thông báo đẩy (chỉ khi người chơi tự bật).
