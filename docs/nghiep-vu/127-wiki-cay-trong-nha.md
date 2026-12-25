# 127 · Wiki "Cây trong nhà"

Ngày: 24/12/2026. Trạng thái: chủ dự án đã duyệt hướng làm (phiên điều phối chuyển lời). Nội dung chờ chủ dự án xem ảnh và duyệt gộp. **Chưa có tiến sĩ hay bác sĩ thú y nào xác nhận.**

## 1. Mục đích

Người có cây ở nhà cần bốn câu trả lời nhanh: đặt chỗ sáng tới đâu, tưới ra sao, có cần ẩm không, và có độc với chó mèo không. Mỗi loài là một thẻ trả lời đúng bốn câu đó.

## 2. Người đọc thấy gì

- **Trang danh sách** `/wiki/life/houseplants`: bảng 12 loài, cây an toàn hơn với thú nuôi xếp trước.
- **12 thẻ loài** trong Khoa Sự sống. "Thông tin nhanh" có tên khoa học, họ, quê gốc, ánh sáng, tưới, độ ẩm, chó mèo.
- Trên điện thoại "Thông tin nhanh" đóng sẵn, nên cảnh báo về chó mèo luôn nằm trong bài, ở mục đầu tiên, và trong câu tóm tắt nếu cây độc.

Dùng khung wiki có sẵn ([tài liệu 117](117-wiki-game9k.md)): không thêm danh mục, giao diện hay thư viện.

## 3. 12 loài và nguồn

| Loài | Trang | Với chó mèo |
| --- | --- | --- |
| Lưỡi hổ, *Dracaena trifasciata* | `snake-plant` | Độc |
| Trầu bà vàng, *Epipremnum aureum* | `golden-pothos` | Độc |
| Lan ý, *Spathiphyllum* | `peace-lily` | Độc |
| Dây nhện, *Chlorophytum comosum* | `spider-plant` | Không độc, có thể đau bụng nhẹ |
| Nha đam, *Aloe vera* | `aloe-vera` | Độc |
| Trầu bà lá xẻ, *Monstera deliciosa* | `swiss-cheese-plant` | Độc |
| Vạn niên thanh, *Dieffenbachia seguine* | `dumb-cane` | Độc |
| Thiết mộc lan, *Dracaena fragrans* | `corn-plant` | Độc |
| Lan hồ điệp, *Phalaenopsis* | `moth-orchid` | Không độc |
| Cau tiểu trâm, *Chamaedorea elegans* | `parlor-palm` | Không độc |
| Kim tiền, *Zamioculcas zamiifolia* | `zz-plant` | Độc vừa |
| Kim ngân, *Pachira aquatica* | `money-tree` | Không độc, có thể đau bụng nhẹ |

- **Độc với thú nuôi:** trang từng loài của ASPCA Poison Control.
- **Cách chăm, quê gốc, kích thước:** NC State Extension Gardener Plant Toolbox (Đại học Bang North Carolina).
- Ngày 24/12/2026 đã **mở từng trang gốc** của cả hai nguồn, không dựa vào trích đoạn tìm kiếm. Câu chữ viết lại, chỉ dẫn link, không chép văn bản hay ảnh.

## 4. Chỗ nguồn nói khác nhau hoặc còn thiếu

- **Dây nhện:** danh sách ASPCA ghi không độc, một bài khác của ASPCA ghi độc nhẹ. Thẻ nêu cả hai.
- **Kim ngân:** ASPCA ghi không độc nhưng có thể nôn; NC State ghi mèo có thể đau bụng nhẹ tới vừa. Thẻ nêu cả hai.
- **Kim tiền:** không có trong danh sách ASPCA, nên dùng NC State (độc vừa).
- **Lan ý, kim tiền:** nguồn không ghi mức độ ẩm, thẻ nói rõ như vậy. Nha đam cũng không có số liệu độ ẩm, thẻ chỉ nói cây quen nơi khô.
- **Tên tiếng Việt** ("vạn niên thanh", "phát tài"…) dùng cho nhiều loài và chưa tra nguồn riêng. Thẻ luôn ghi tên khoa học. Nên nhờ người biết cây xem lại.
- Vài câu là kiến thức phổ thông, không có trong hai nguồn: lá monstera non thường liền, nhặt lá rụng, mang ảnh cây tới bác sĩ thú y.

## 5. Luật khi thêm loài

1. Chỉ loài có thật, có tên khoa học.
2. Phải mở được trang nguồn về độc tính. Không có nguồn chính thức thì không viết là "an toàn".
3. Cây độc: câu tóm tắt có chữ "độc với chó mèo".
4. Không hứa lọc không khí, chữa bệnh hay phong thuỷ.
5. Không ghi "Đã kiểm chứng kiến thức", không điền `reviewedBy`.
6. Thêm loài vào bảng ở trang `houseplants`.

`tests/player/wiki-houseplants.test.ts` chặn thẻ thiếu mục, thiếu nguồn hoặc thiếu cảnh báo.

## 6. Ảnh

| | Laptop 1440×900 | Điện thoại 390×844 |
| --- | --- | --- |
| Danh sách | ![Danh sách trên laptop](anh/wiki-houseplants/list-1440.webp) | ![Danh sách trên điện thoại](anh/wiki-houseplants/list-390.webp) |
| Một thẻ | ![Thẻ lưỡi hổ trên laptop](anh/wiki-houseplants/card-1440.webp) | ![Thẻ lưỡi hổ trên điện thoại](anh/wiki-houseplants/card-390.webp) |
