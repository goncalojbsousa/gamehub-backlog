# Duyệt thiết kế v2 — quyết định đã chốt

Ngày duyệt: 15/12/2026. Chủ dự án duyệt toàn bộ 34 màn theo đề xuất mặc định của từng khung.

Bản thiết kế: https://claude.ai/artifact/CVXpMhaLWi92YuZMFfAPgh (riêng tư, chỉ chủ dự án mở được).
Căn cứ: `reports/Game9K tính năng và lan truyền.md`.

Định hướng: người chơi đại chúng, mọi độ tuổi. Chơi ngay · Thấy mình tiến bộ · Rủ bạn cùng chơi.

## A · Chơi ngay

| Mã | Màn hình | Route | Trạng thái code | Câu hỏi | Quyết định |
|---|---|---|---|---|---|
| A1 | Trang chủ · kệ theo nhu cầu | `/` | Đã code một phần | Trang chủ xếp 5 kệ theo nhu cầu như trên, thay cho 14 kệ thể loại, và đưa kệ IGDB xuống cuối? | Có. Giữ thanh chip thể loại ở A2. Phần IGDB còn lại một kệ “Game đáng chờ” ở cuối trang. |
| A2 | Kho game đã tuyển chọn | `/play` | Đã code · đang chạy | Ẩn ngay 39 game danh mục Bài cho đến khi luật sư xác nhận, và đổi tên danh mục “Bạn gái”? | Có cả hai. Giữ Bắn súng với nhãn tuổi; điểm Q hiện trên thẻ, bấm vào thì mở “Vì sao game này lên kệ”. |
| A3 | Màn chơi · tải nhanh, quảng cáo đúng luật | `/play/[id]` | Đã code một phần | Chốt luật quảng cáo: chỉ quảng cáo có thưởng, không quảng cáo chen giữa màn, không quảng cáo trước lần chơi đầu? | Có, áp cho mọi game trên kệ và ghi vào điều khoản studio (E1). Chỉ xét lại quảng cáo chen giữa khi dữ liệu cho thấy D1 không giảm quá 10%. |
| A4 | Kết thúc lượt · thẻ kết quả | `/play/[id] (khi game báo hết lượt)` | Đề xuất · chưa code | Studio có bắt buộc gửi sự kiện “hết lượt + điểm” qua SDK để Game9K dựng màn này không? | Bắt buộc với game muốn vào kệ “Rủ bạn chơi qua Zalo” và có điểm S; không bắt buộc với game khác. Màn này thay cho nút “Đã chơi xong” tự bấm của v1. |
| A5 | Cửa danh mục | `/games?category=puzzle&page=1` | Đã code · đang chạy | Mặc định sắp xếp danh mục theo điểm Q thay vì theo tên? | Có. Khi chưa đủ dữ liệu cho điểm Q, dùng điểm hội đồng tuyển chọn (P) tạm thời. |
| A6 | Tìm kiếm + Lộ trình luyện tập | `/search?term=…` | Đã code · đang chạy | Giữ Lộ trình luyện tập trong tìm kiếm, hay chuyển hẳn thành một phần của Hồ sơ kỹ năng (B2)? | Giữ trong tìm kiếm (người mới dùng được ngay), và B2 gợi ý lộ trình cho kỹ năng yếu nhất. Bản thiết kế Game Plan S0–S12 cũ viết cho trẻ em, cần viết lại câu chữ. |
| A7 | Chi tiết game (IGDB) | `/game/[slug]` | Đã code · đang chạy | Giữ phần IGDB (theo dõi game PC/console, so sánh giá) trong sản phẩm chính? | Giữ, không đầu tư thêm ở giai đoạn 1. Gom 4 tab trên điện thoại và đưa lối vào xuống menu “Game PC/console”. |
| A8 | Lưu tiến trình sau khi chơi khách | `tấm trượt trên /play/[id] (đề xuất)` | Đề xuất · chưa code | Khi nào hỏi đăng nhập lần đầu? | Sau lượt chơi thứ 3 hoặc kỷ lục đầu tiên, tối đa 1 lần mỗi 24 giờ, không bao giờ chặn giữa lượt chơi. |

## B · Tiến bộ bản thân

| Mã | Màn hình | Route | Trạng thái code | Câu hỏi | Quyết định |
|---|---|---|---|---|---|
| B1 | Hồ sơ & danh sách game | `/user/[username]` | Đã code · đang chạy | Hồ sơ công khai hiện những gì cho người khác xem? | Cấp độ, huy hiệu và kỷ lục được ghim. Không hiện thời gian chơi, không hiện điểm kỹ năng chi tiết; tài khoản dưới 18 tuổi luôn riêng tư (D3). |
| B2 | Hồ sơ kỹ năng | `/me/skills (đề xuất)` | Đề xuất · chưa code | Chốt bộ 6 kỹ năng: Trí nhớ, Logic, Phản xạ, Ngôn ngữ, Tính nhẩm, Sáng tạo? | Có. Không hiện một chỉ số tổng hay “tuổi não”; chỉ đường tiến bộ theo từng kỹ năng. Mỗi game phải có nhãn kỹ năng trước khi lên kệ. |
| B3 | Thử thách hằng ngày & chuỗi ngày | `/daily (đề xuất)` | Đề xuất · chưa code | Chuỗi ngày có 1 ngày nghỉ tự động mỗi tuần, không bán ngày nghỉ bằng tiền? | Có. Gói Plus (F1) không được bán thêm ngày nghỉ; Plus chỉ bỏ quảng cáo và mở lịch sử đầy đủ. |
| B4 | Cấp độ, XP & huy hiệu | `/gamification · /passport (gộp)` | Đã code · đang chạy | Bỏ hẳn HP và gộp Hộ chiếu vào trang này? | Có. /passport chuyển hướng về đây; dữ liệu khách lưu trên máy được gộp khi đăng nhập (A8). |
| B5 | Tổng kết tuần & năm | `/me/recap (đề xuất)` | Đề xuất · chưa code | Làm cả tổng kết tuần và năm, hay chỉ tổng kết năm? | Tuần: trong app, không email, không thông báo đẩy. Năm: thẻ chia sẻ mỗi tháng 12, làm trước Tết để đi cùng sự kiện (C5). |
| B6 | Đặt trạng thái & viết đánh giá | `GameStatusControls · ReviewForm (dùng chung 2 kho game)` | Đã code · đang chạy | Mở form đánh giá dạng tấm trượt từ đáy trên điện thoại, và cho điểm người chơi vào công thức Q? | Có cả hai. Gợi ý viết đánh giá ngay sau lượt chơi thứ 3 của một game, không hỏi sau lượt đầu. |

## C · Rủ bạn & lan truyền

| Mã | Màn hình | Route | Trạng thái code | Câu hỏi | Quyết định |
|---|---|---|---|---|---|
| C1 | Bảng chia sẻ · Zalo đầu tiên | `tấm trượt chia sẻ (mở từ A3, A4, B5, A6)` | Đề xuất · chưa code | Thứ tự nút: Zalo → Messenger → Facebook → TikTok → Sao chép link? | Có. Đo phễu theo từng nguồn: bấm link → tải trang → bắt đầu chơi → quay lại phiên 2, và tính hệ số K hằng tuần. Mục tiêu thực tế K ≈ 0,1–0,3. |
| C2 | Mở link thách đấu | `/c/[code] (đề xuất)` | Đề xuất · chưa code | Link thách đấu có cần người gửi đăng nhập không? | Không: khách cũng tạo được link (lưu trên máy). Đăng nhập chỉ để xem lịch sử thách đấu. Link hết hạn sau 7 ngày. |
| C3 | Nhóm bạn · chuỗi ngày cùng bạn | `/friends (đổi từ Góc gia đình /gamification#family)` | Đã code một phần | Biến Góc gia đình thành “Nhóm bạn” dùng chung cơ chế mã mời? | Có. Mỗi người tối đa 5 nhóm, mỗi nhóm tối đa 50 người, chỉ thấy điểm và chuỗi ngày, không nhắn tin. Người dưới 18 tuổi chỉ vào nhóm bằng mã mời. |
| C4 | Phòng chơi chung bằng link | `/room/[code] (đề xuất)` | Cần chốt phạm vi | Làm phòng chơi chung ở giai đoạn 1 không? | Chưa. Giai đoạn 1 chỉ dùng cơ chế không cần chơi cùng lúc (A4, C2, C3, B3). Hỏi luật sư: phòng ngang hàng, không qua máy chủ game, có thuộc G3 không. Chốt thiết kế ngay để sẵn sàng. |
| C5 | Sự kiện theo mùa & giải có tài trợ | `/events/giang-sinh-2026` | Đã code (Giáng Sinh 2026) | Làm sự kiện Tết 2027 làm sự kiện đầu tiên? | Có, nếu B3 (thử thách hằng ngày) và C3 (nhóm bạn) xong trước tháng 1/2027. Tìm 1 nhà tài trợ từ nhóm ví, ngân hàng, nhà mạng (F2). Thể lệ cần luật sư xem. |

## D · Tài khoản & người dưới 18 tuổi

| Mã | Màn hình | Route | Trạng thái code | Câu hỏi | Quyết định |
|---|---|---|---|---|---|
| D1 | Đăng nhập | `/auth/sign-in?callbackUrl=…` | Đã code một phần | Thêm đăng nhập Zalo và đặt lên đầu? | Có. Câu dẫn đổi từ “Tham gia cộng đồng game thủ” thành lợi ích cụ thể: giữ kỷ lục và chuỗi ngày. Năm sinh hỏi ngay sau lần đăng nhập đầu (D3). |
| D2 | Kết quả đăng nhập | `/auth/auth-success · /auth/auth-error` | Đã code · đang chạy | Có cần đăng nhập bằng email không? | Không ở giai đoạn 1: Zalo và Google đủ cho người chơi Việt Nam. Xóa câu chữ magic-link; xét lại email khi có gói Plus cho người dùng không có Zalo. |
| D3 | Năm sinh & giới hạn giờ dưới 18 tuổi | `sau lần đăng nhập đầu · /me/time (đề xuất)` | Cần chốt phạm vi | Khách chưa đăng nhập có phải đếm giờ theo Nghị định 147 không? | Hỏi luật sư. Tạm thời: khách được nhắc nghỉ sau 60 phút liên tục trong một game; giới hạn cứng áp cho tài khoản dưới 18 tuổi. |
| D4 | Cài đặt & quyền riêng tư | `/user/settings` | Đã code · đang chạy | Giữ mặc định “Hồ sơ công khai” là tắt cho tài khoản mới? | Có. Người chơi tự bật; tài khoản dưới 18 tuổi luôn riêng tư (D3). Nhắc thử thách hằng ngày bật sẵn nhưng tắt được bằng một chạm. |
| D5 | Hồ sơ riêng tư · bị khóa · không có | `/user/[username] (trạng thái)` | Đã code · đang chạy | Giữ nguyên các trạng thái và câu chữ hiện tại? | Giữ. Chỉ thêm nút “Về trang chủ” cho trạng thái riêng tư và bị khoá. Người dưới 18 tuổi luôn rơi vào trạng thái riêng tư với người ngoài nhóm. |

## E · Studio & tuyển chọn

| Mã | Màn hình | Route | Trạng thái code | Câu hỏi | Quyết định |
|---|---|---|---|---|---|
| E1 | Cổng Studio: nộp game | `/studio/submit (đề xuất)` | Đề xuất · chưa code | Chốt tỷ lệ chia mặc định 65% cho studio trên lưu lượng Game9K và 100% trên lưu lượng studio tự mang tới? | Có. Lượt chơi đến từ link chia sẻ của chính game được tính như lưu lượng studio tự mang. Mở theo lời mời cho 20–30 studio Việt đầu tiên, công khai sau 6 tháng. |
| E2 | Dashboard studio · thử nghiệm mềm | `/studio/games/[id] (đề xuất)` | Đề xuất · chưa code | Công khai cho studio trung vị thể loại và lý do từ chối bằng văn bản? | Có cả hai. Studio được nộp lại một lần sau khi sửa. Không công khai số của game khác. |
| E3 | Chấm tuyển chọn: 4 cổng + điểm Q | `/admin/curation (đề xuất) · /playground (đã có)` | Đã code một phần | Chốt công thức Q với các trọng số và ngưỡng 80/65/50 như trên? | Có cho 3 tháng đầu, sau đó hồi quy theo tỷ lệ quay lại D30 của cổng để chỉnh trọng số. /playground giữ làm trang công khai “Vì sao game này lên kệ”. |
| E4 | Launchpad · giải ngân theo mốc | `/studio/launchpad (đề xuất)` | Đề xuất · chưa code | Thay cổng KPI cũ (D1 ≥ 38%, D7 ≥ 14%, D30 ≥ 6%) bằng ngưỡng phân vị trong thể loại? | Có. Cổng cũ cao hơn top 10% game mobile và sẽ loại gần như mọi game web. Công bố công thức chi trả và giữ cam kết (bài học Netflix gỡ 21 game indie năm 2025). |
| E5 | Quản trị & xử lý báo cáo | `/admin · /admin/review/[id]` | Đã code · đang chạy | Thêm tab “Duyệt game” lên đầu và đưa hệ số K vào Thống kê? | Có cả hai. Bảng quản trị dùng trên máy tính là chính; bản điện thoại chỉ cần duyệt game và xử lý báo cáo. |
| E6 | Lộ trình sản phẩm | `/roadmap` | Đã code · đang chạy | Viết lại /roadmap theo 3 giai đoạn này? | Có. Giai đoạn 1 gồm các màn A, B, C được duyệt ở bản này (trừ C4 phòng chơi chung, chờ luật sư). |

## F · Doanh thu, pháp lý & hệ thống

| Mã | Màn hình | Route | Trạng thái code | Câu hỏi | Quyết định |
|---|---|---|---|---|---|
| F1 | Gói Game9K Plus | `/plus (đề xuất)` | Cần chốt phạm vi | Plus có khóa tính năng tiến bộ cốt lõi không? | Không. Chỉ khóa lịch sử dài hạn và trang trí. Làm ở giai đoạn 2, sau khi có đủ người chơi quay lại hằng tuần; thử giá trong khoảng 29.000–49.000 đ. |
| F2 | Game9K cho doanh nghiệp (B2B) | `/business (đề xuất)` | Cần chốt phạm vi | Làm trang /business ngay, hay đợi có khách hàng thử đầu tiên? | Đợi. Bán trực tiếp cho 1–2 đối tác thử bằng bản trình diễn white-label trước; trang công khai làm ở giai đoạn 3. |
| F3 | Giới thiệu · Điều khoản · Quyền riêng tư | `/about · /terms · /privacy` | Đã code · đang chạy | Viết lại trang Giới thiệu theo 10 lý do, và dịch Điều khoản/Quyền riêng tư sang tiếng Việt? | Có cả hai, trước khi mở cổng studio. Văn bản pháp lý cần luật sư duyệt; ở đây chỉ chốt bố cục. |
| F4 | Đang tải · 404 · lỗi | `loading.tsx · not-found.tsx · error.tsx` | Đã code · đang chạy | Thêm thông báo “tải chậm” sau 5 giây với gợi ý game nhẹ hơn? | Có. Đồng thời ghi lại mỗi lần tải chậm vào điểm T của game (E3) để studio biết. |

## Đã bỏ so với bản v1

- Thẻ 9K Highlight Lời Chúa, Sổ tay Highlights, ô Highlights trong đánh giá.
- Cổng Phụ huynh, hồ sơ con do phụ huynh tạo, Bản tin Đồng hành (email tuần). Thay bằng D3.
- HP và mọi luật trừ HP; chuỗi ngày cứng. Thay bằng B3 (chuỗi ngày có ngày nghỉ).
- Bình chọn Launchpad bằng XP. Thay bằng chơi thử bản M1 (E4).
- Góc gia đình đổi thành Nhóm bạn (C3); Game Plan đổi thành Lộ trình luyện tập (A6); Hộ chiếu gộp vào B4.

## Việc cần luật sư xác nhận trước khi code

- ~~Danh mục Bài (39 game) theo Nghị định 147 (A2).~~ Chủ dự án chốt 15/12/2026: gỡ hẳn mọi game bài và game cá cược.
- Phòng chơi chung có bị xếp G1 không; phòng ngang hàng có thuộc G3 không (C4).
- Khách chưa đăng nhập có phải đếm giờ theo Nghị định 147 không (D3).
- Thể lệ sự kiện có tài trợ (C5; sự kiện đầu tiên là Giáng Sinh 2026, không tài trợ, không giải thưởng); Điều khoản và Quyền riêng tư tiếng Việt (F3).
