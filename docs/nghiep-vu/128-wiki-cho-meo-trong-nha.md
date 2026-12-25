# 128 · Wiki "Chó mèo trong nhà"

Ngày: 24/12/2026. Trạng thái: chủ dự án đã duyệt hướng làm (phiên điều phối chuyển lời). Nối tiếp [Cây trong nhà (127)](127-wiki-cay-trong-nha.md). **Cần bác sĩ thú y đọc lại: chưa ai có chuyên môn xác nhận.**

## 1. Người đọc thấy gì

- **Trang chính** `/wiki/life/pets-at-home`: bảng mười món nguy hiểm, nhu cầu hằng ngày, lời nhắn của Chip.
- **Mười thẻ** trong Khoa Sự sống. Mỗi thẻ ghi chất gây hại, loài bị, hay có trong đâu, dấu hiệu thường gặp, cách phòng.
- Câu cố định ở đầu mỗi thẻ: **"Nghi ăn phải: gọi bác sĩ thú y ngay."**
- Trang chính và trang Cây trong nhà dẫn sang nhau.
- Chip là cáo và nói với tư cách cáo, không phải chó hay mèo.

Dùng khung wiki có sẵn ([tài liệu 117](117-wiki-game9k.md)): không thêm giao diện, thư viện hay migration.

## 2. Mười thẻ

| Món | Trang | Loài |
| --- | --- | --- |
| Sô-cô-la | `chocolate-and-pets` | Chó, mèo |
| Nho và nho khô | `grapes-and-pets` | Rõ nhất ở chó |
| Hành, tỏi, hẹ | `onion-garlic-and-pets` | Chó, mèo (mèo nhạy hơn) |
| Xylitol | `xylitol-and-pets` | Rõ nhất ở chó |
| Rượu, bia | `alcohol-and-pets` | Chó, mèo |
| Cà phê và trà | `coffee-tea-and-pets` | Chó, mèo |
| Hạt mắc ca | `macadamia-nuts-and-dogs` | Chó |
| Bột bánh sống có men | `raw-dough-and-pets` | Chó, mèo |
| Xương đã nấu chín | `cooked-bones-and-pets` | Chó, mèo |
| Hoa loa kèn, hoa ly, hoa hiên | `lilies-and-cats` | Mèo |

## 3. Không bao giờ ghi

1. Liều lượng, kể cả "bao nhiêu thì chưa sao".
2. Cách gây nôn hay tự chữa tại nhà.
3. Số điện thoại đường dây nóng (các số ở nguồn là của Mỹ).
4. Lịch tiêm phòng: chỉ ghi "theo lịch bác sĩ thú y".
5. Tên thương hiệu thức ăn hay cửa hàng thú cưng.
6. Nhãn "Đã kiểm chứng" hoặc `reviewedBy`.

`tests/player/wiki-pets.test.ts` chặn mục 1, 2, 3, thẻ thiếu phần, nguồn ngoài ba tổ chức dưới đây và trang thiếu trong sitemap.

## 4. Nguồn

ASPCA, FDA (Center for Veterinary Medicine) và Trường Thú y Đại học Cornell. Ngày 24/12/2026 đã **mở từng trang gốc**, viết lại bằng lời của mình.

## 5. Chỗ cần bác sĩ thú y xem kỹ

| Chỗ | Nguồn nói gì | Trang đang ghi |
| --- | --- | --- |
| Xylitol với mèo | FDA: có vẻ không nguy hiểm bằng ở chó. Cornell (sức khoẻ mèo): có thể làm mèo bệnh nặng | Nêu cả hai, khuyên để xa cả mèo |
| Nho với mèo | ASPCA giải thích tác hại ở chó. FDA ghi chung cho thú nuôi. Cornell ghi cả mèo | Rõ nhất ở chó, mèo cũng nên tránh |
| Chất độc trong nho | ASPCA: nghi là tartaric acid | Ghi "chưa chắc chắn" |
| Hoa loa kèn với chó | ASPCA: không độc. FDA: đau bụng nhẹ. Cornell (sức khoẻ chó): rất độc, có thể suy thận | Nêu cả ba, khuyên để xa cả chó |
| Hạt mắc ca với mèo | ASPCA và Cornell mô tả ở chó. FDA ghi chung cho thú nuôi | Dấu hiệu ở chó, mèo cũng không nên ăn |
| Xương nấu chín | Nguồn nói về xương thừa sau bữa ăn; ASPCA cảnh báo cả xương sống. Không nguồn nào so hai loại | Cả hai đều không an toàn |
| Dấu hiệu sớm khi ăn nho, hành tỏi | Các trang đã đọc chủ yếu nêu hậu quả | Nói rõ là nguồn không kể đủ dấu hiệu |

**Kiến thức phổ thông, không có trong nguồn:** món Việt hay có các chất này (nước phở, cơm rượu, bánh bao), tên hoa tiếng Việt, cách cất đồ trong nhà, tập tính rình và vồ của mèo.

## 6. Ảnh

| | Laptop 1440×900 | Điện thoại 390×844 |
| --- | --- | --- |
| Trang chính | ![Trang chính trên laptop](anh/wiki-pets/list-1440.webp) | ![Trang chính trên điện thoại](anh/wiki-pets/list-390.webp) |
| Một thẻ | ![Thẻ sô-cô-la trên laptop](anh/wiki-pets/card-1440.webp) | ![Thẻ sô-cô-la trên điện thoại](anh/wiki-pets/card-390.webp) |
