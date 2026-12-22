# 03 · Hành trình Hệ Mặt Trời và Hẹn giờ thiên văn

Chi tiết: `docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md`, bản vẽ trang "H" (v5).

## Mạch truyện cốt lõi

- Mỗi người chơi, mỗi nhóm bạn, mỗi gia đình là **một con tàu**. Chơi game để góp XP, tàu lần lượt khám phá vũ trụ.
- **Thứ tự cố định cho mọi nhóm**, không ngẫu nhiên, không rẽ nhánh: **Trái Đất → Mặt Trăng → Sao Hỏa → Sao Kim → Sao Thủy → Sao Mộc → Sao Thổ → Sao Thiên Vương → Sao Hải Vương → Mặt Trời**. Sau đó là Dải Ngân Hà (mỗi chặng khép lại, câu chuyện mở tiếp).
- Vì ai cũng đi cùng một đường nên các nhóm so được với nhau và dễ lan truyền ("nhóm mình đã khám phá xong Mặt Trăng").
- **Chip** (tên thương hiệu **ChipFox**) là **chú cáo** hoa tiêu của mỗi con tàu, người dẫn chuyện chính (chủ dự án 19/12/2026, phương án A: bỏ robot hành tinh). Tàu tên **9KShip**, xe tự hành **9KCar**, xe ủi tuyết **9KPlow**. Gia đình Chip là **Họ nhà Cún** (10 nhân vật, `/chip/family`). Chi tiết: `docs/nghiep-vu/41-linh-vat-cao-chip.md`, `42-ho-nha-cun.md`. (Đã bỏ mạch cũ "9 mảnh ký ức" và "Màn Sương Quên".)
- **Điện thoại của Chip** (`/chip`, bản thử từ 18/12/2026): mỗi ngày Chip nhắn vài tin theo kịch bản, hỏi một câu hai lựa chọn (sở thích, không đúng sai), gửi một game nhiệm vụ và một câu đố khoa học cho ngày mai. 7 ngày đầu là chặng Trái Đất. Mở từng ngày, bỏ lỡ không mất gì. Chi tiết: `docs/nghiep-vu/31-dien-thoai-cua-chip.md`.
- **Nhà của Chip** (`/chip/home`, 19/12/2026, `docs/nghiep-vu/45-nuoi-chip.md`): chơi game là chăm Chip. Có 3 việc nhỏ dưới 10 giây (cho ăn, vuốt ve, đi ngủ), **không cộng XP**. Chip lớn theo chặng, học trò theo cấp bậc. **Chip không bao giờ đói lả, ốm, chết hay bỏ đi**; vắng từ 2 ngày thì Chip chỉ ngủ, quay lại được chào và nhận một quà theo thứ tự cố định. Không có thông báo đẩy về Chip, không bán đồ ăn hay vật phẩm, không ngẫu nhiên. Người dưới 18 hết giờ thì Chip đi ngủ và việc chăm cũng nghỉ. Góc Chip nằm trong thẻ Hành trình trên trang chủ, ẩn được, không bao giờ hiện khi đang chơi game.
- Ở chặng Trái Đất, nhóm mở khoá từng phần thế giới 3D (cối xay gió, hàng dừa…) bằng XP nhóm và thấy gió, mây, mưa, hiệu ứng sinh thái vận hành.
- Thứ đã mở **không bao giờ khoá lại**. Không mở khoá bằng tiền, không may rủi.

## Hành tinh thật, toạ độ thật

- **Bỏ việc đổi "theme" hành tinh** của nguyên mẫu Terrarium (Sao Hỏa, Sao Mộc… làm da cho cùng địa hình).
- **Cửa sổ Trạm 9KShip** (duyệt 22/12/2026) đổi cảnh theo chặng tàu riêng đã tới. Chỉ cảnh ngoài cửa sổ đổi, trạm và trang giữ nguyên, nên không phải đổi theme. Cảnh vẽ theo ảnh và số đo thật; nơi không có mặt đất thì ghi rõ nhìn từ vệ tinh nào hoặc từ tàu. Chi tiết: `docs/nghiep-vu/78-cua-so-tram-theo-chang.md`.
- Hành tinh đã thu thập xem lại bằng 2D trước, rồi 3D.
- Hệ Mặt Trời đặt đúng khoa học: **hệ hoàng đạo J2000, Mặt Trời ở (0, 0, 0)**, vị trí theo phần tử quỹ đạo xấp xỉ của NASA JPL tại ngày giờ thật, đơn vị AU. Có hai chế độ khoảng cách: "Thật" và "Dễ nhìn".
- Có **trục X·Y·Z gốc Mặt Trời** để nhìn tổng quan (yêu cầu 17/12/2026).
- **Bỏ toạ độ ngẫu nhiên hay tự chọn của nhóm.** Vị trí mỗi nhóm = vị trí thật của hành tinh ở chặng nhóm đang đi, tại giây hiện tại.
- Ngày lễ (Tết, Trung Thu, Giáng Sinh) là đồ trang trí theo mùa trên Trái Đất, không phải hành tinh riêng.
- Không có "cấp nhóm" kiểu XYZ; nhóm mới bắt đầu từ chặng 1.

## Hẹn giờ thiên văn — "cuộc hẹn, không phải xổ số" (duyệt 17/12/2026)

Thiên văn biết trước được chính xác, nên sự kiện là **cuộc hẹn** ai cũng đạt được, không phải trò trúng thưởng.

1. **Lịch sự kiện thật**, tính trước và công bố trước vài tuần, có đồng hồ đếm ngược chỉ hiện ngày, giờ (phút khi còn dưới 1 giờ), không nhảy giây (chủ dự án quyết 22/12/2026). Ví dụ: Trái Đất ở cận nhật (đầu tháng 1), xuân phân, hạ chí, thu phân, đông chí, Sao Hỏa xung đối (khoảng giữa tháng 2/2027), các lần diễu hành hành tinh, nhật thực toàn phần 2/8/2027.
2. **"Tôi đã ở đó":** thành viên mở cảnh 3D trong ±10 phút quanh thời điểm sự kiện nhận huy hiệu. Giờ được kiểm ở máy chủ. Có thẻ chia sẻ ảnh khoảnh khắc 3D.
3. **"Hành tinh của bạn vào cuộc":** ngày có sự kiện lớn, nhóm đang ở chặng của một hành tinh nằm trong sự kiện được **nhân đôi XP nhóm** hôm đó. Thưởng cho tiến độ thật.
4. **"Tự tìm ngày thẳng hàng":** trước sự kiện, nhóm kéo thanh thời gian trong cảnh 3D để tìm ngày giờ các hành tinh xếp gần thẳng nhất. Đoán đúng trong sai số cho phép là đạt. Không mất phí, ai đúng cũng được, đáp án công bố sau hạn chót.
5. "Thẳng hàng" theo cách nhà thiên văn gọi **diễu hành hành tinh**: các hành tinh nằm trong một góc hẹp khoảng 15–20° kinh độ hoàng đạo. Không đòi trùng tuyệt đối 3D.
6. **Phần thưởng** chỉ là huy hiệu, đồ trang trí cho Trái Đất, khung trên bản đồ 9K, tên trên "Bảng vàng thiên văn". Không tiền, không vé, không vòng quay.

Ý tưởng ban đầu "toạ độ nhóm trùng vị trí thiên văn thì trúng giải" **đã bị thay** bằng bộ luật trên vì đó là may rủi (vi phạm file 02).

## Sự kiện "Đêm Giáng Sinh" (duyệt 17/12/2026; đổi tên và dời ngày bắt đầu 18/12/2026)

23/12/2026 → 10/01/2027 (chủ dự án 18/12/2026: tên cũ "Mùa Giáng Sinh", trước bắt đầu 21/12; tên "Mùa Giáng Sinh 2026" nay là sự kiện 14 game mỗi ngày 18–31/12), ba chặng: **Ánh sáng** (23–27/12, Đêm Giáng Sinh 24/12), **Thương nhau** (năm mới), **Theo ngôi sao** (từ 03/01, cận nhật). Tên hiển thị theo bảng ở file 01; không dùng tên lễ, "Chúa", "Kinh Thánh" trong chữ người chơi thấy. Tiến độ tính bằng việc làm (chơi cùng nhau, rủ người thân), mời mọi người, không hỏi hay chấm điểm đức tin, không trích nguyên văn Kinh Thánh (luật A6, file 02). Miễn phí, chỉ huy hiệu và đồ trang trí, ai làm đủ cũng đạt, không cần thức khuya; mốc thiên văn lấy từ `src/lib/astro`. Không có truyện hư cấu. Chi tiết: `docs/nghiep-vu/28-mua-giang-sinh.md`.

## Bầu trời hành tinh xa (duyệt 19/12/2026)

`/journey/sky`: mọi hành tinh ngoài Hệ Mặt Trời đã được xác nhận, dữ liệu thật của NASA Exoplanet Archive (bảng `pscomppars`) chụp một lần vào `public/planets/exo/`, không gọi NASA lúc chơi; ghi lời cảm ơn NASA trên trang. Năm, số đếm và thẻ đọc chung một bảng nên luôn khớp. Thiếu số thì ghi "chưa đo được". Hành tinh ôn hoà chỉ nói "nhiệt độ có thể cho nước ở thể lỏng", không nói về sự sống (A8). Thử thách cố định, ghi qua outbox (`track` `exo_sky_challenge`), không bảng mới. Chi tiết: `docs/nghiep-vu/41-bau-troi-hanh-tinh-xa.md`.
