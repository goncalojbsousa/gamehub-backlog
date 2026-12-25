# Launchpad: gọi vốn theo từng phiên bản game

Ngày: 16/12/2026. Chủ dự án yêu cầu Game9K gọi vốn cho game của studio theo từng phiên bản phát triển.

## Giai đoạn 1 (có trong code)

Không nhận tiền người chơi, không token. Trang chỉ ghi **kế hoạch, ý định và bằng chứng**.

1. Studio có game đã duyệt và đang chơi được gửi kế hoạch ở `/studio/launchpad`: số phiên bản, mục tiêu, kinh phí, cách dùng tiền, rủi ro, 1–5 mốc (phần trăm kinh phí cộng lại đúng 100, có hạn, trong vòng một năm).
2. Admin duyệt trong tab Studio của `/admin`: mở, yêu cầu sửa hoặc không duyệt. Kế hoạch chỉ hiện công khai sau khi mở.
3. Người chơi vào `/launchpad` theo dõi. Từ 18 tuổi thì chọn thêm mức muốn ủng hộ (0, 50, 100, 200, 500 nghìn đồng) và đăng ký chơi thử sớm. Dưới 18 tuổi hoặc chưa khai năm sinh thì chỉ theo dõi.
4. Khi bắt đầu làm, admin ghi nguồn vốn: studio tự bỏ, Game9K tài trợ, hoặc nhà tài trợ. Hợp đồng và chuyển tiền làm ngoài trang.
5. Studio nộp từng mốc theo thứ tự, kèm link xem được. Admin đánh dấu đạt thì mới trả phần tiền của mốc đó. Người chơi thấy link sau khi mốc đạt.
6. Mốc cuối đạt thì phiên bản thành "Đã ra mắt" và game được lên kế hoạch tiếp. Dừng giữa chừng thì studio phải ghi lý do cho người chơi đọc.

Trạng thái: `REVIEW → CHANGES | REJECTED | OPEN → BUILDING → DELIVERED`, dừng ở đâu cũng thành `CANCELLED`. Quy tắc nằm ở `src/lib/launchpad/rules.ts`; cơ sở dữ liệu giữ thêm các chốt chính (một phiên bản đang làm cho mỗi game, không đạt mốc khi thiếu bằng chứng, không dừng khi thiếu lý do).

## Giai đoạn 2 (chưa làm, cần chủ dự án quyết)

Nhận tiền ủng hộ của người chơi. Cần có trước: pháp nhân bán hàng, hợp đồng với đơn vị trung gian thanh toán có giấy phép, quy định hoàn tiền, luật sư xem lại. Tiền giữ riêng, trả studio theo mốc, hoàn khi dừng. Chỉ cho người đủ 18 tuổi.

## Vì sao không làm token hay bán cổ phần

- Nghị quyết 05/2025/NQ-CP thí điểm tài sản mã hoá: chỉ chào bán cho nhà đầu tư nước ngoài, qua tổ chức được cấp phép.
- Luật Chứng khoán 2019: chào bán qua phương tiện thông tin đại chúng, hoặc cho từ 100 nhà đầu tư không chuyên nghiệp, là chào bán ra công chúng và phải đăng ký.
- Nghị định 94/2025/NĐ-CP (thử nghiệm fintech) không gồm gọi vốn cộng đồng.

Đây là cách hiểu của người làm sản phẩm, không thay ý kiến luật sư.

## Tham khảo

Game9K và Game9K-Starter-Kit của chủ dự án (không nhận tiền, vòng sau phải đợi báo cáo vòng trước), MetaPump, GameFun, tài liệu Red Cyclone (hoàn tiền, trẻ em), điều khoản Kickstarter và Gamefound (nghĩa vụ giao sản phẩm, giữ tiền riêng).
