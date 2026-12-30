# 02 · Nội dung an toàn — luật cứng, không ngoại lệ

Áp dụng ở **mọi nơi**: danh mục game, sự kiện, thử thách ngày, gợi ý, chatbot, quảng cáo, video, ảnh bìa, câu chữ.

| # | Cấm | Cụ thể |
| --- | --- | --- |
| A1 | **Game bài, cờ bạc, đỏ đen** | Tiến lên, phỏm, poker, blackjack, baccarat, solitaire, mạt chược, casino, slot, quay thưởng, roulette, xóc đĩa, tài xỉu, lô đề, bingo ăn tiền, cào trúng thưởng. |
| A2 | **Cơ chế giống cờ bạc** | Không đặt cược, không vòng quay may rủi, không hộp quà ngẫu nhiên, không rút thăm, không thưởng tiền. Phần thưởng không được phụ thuộc may rủi. Game thắng thua chủ yếu nhờ gieo xúc xắc (Ludo, Rắn và thang…) vẫn chơi được nhưng **không đặt ở trang chủ** (chủ dự án 18/12/2026; danh sách `HOME_EXCLUDED` trong `src/lib/shelves/home-excluded.ts`, game studio cũng thêm id `st-…` vào đó khi duyệt). Áp dụng cho mọi kệ, cả "Chơi tiếp", quà gia đình (không gửi được), thử thách ngày do admin đặt và game đoạt giải jam; game vẫn mở được ở trang riêng, `/play` (chơi gần đây), `/me/time` và trang gia đình (chủ dự án 23/12/2026). Chọn ngẫu nhiên **một game để chơi** (nút "🎲 Chơi ngẫu nhiên", chạm 9KShip) không phải cờ bạc vì không giải thưởng, không đặt cược: được phép, nhưng chỉ một đường tới game đã chọn, không vòng quay, không hiệu ứng hồi hộp, không chữ "may mắn"/"trúng thưởng" (chủ dự án 21/12/2026, `docs/nghiep-vu/58-9kship-goc-trai.md`). |
| A3 | **Crypto, NFT, token, play-to-earn** | Không game, không thanh toán, không trả thưởng bằng crypto/USDT. |
| A4 | **Máu me, bạo lực nặng, nội dung người lớn** | Nhãn tuổi tối thiểu tương đương PEGI 12 cho kệ chung. |
| A5 | **Mua để thắng, khoá chơi cùng sau tường phí** | Xem file 04. |
| A6 | **Ép buộc hay phân biệt tôn giáo** | (Sửa 17/12/2026 theo chủ dự án.) Các mùa lễ theo lịch Kitô giáo với thông điệp "thương yêu nhau", nhưng **mời mọi người**: ai cũng chơi được, không cần là Kitô hữu. Không câu hỏi hay chấm điểm đức tin, không thưởng cho việc đạo (đi lễ, cầu nguyện), không chê đạo khác. Thông điệp viết đại ý bằng lời thường, không trích nguyên văn Kinh Thánh. Lời nhắn chỉ ở trang sự kiện, thẻ chia sẻ, video; không chen vào lúc đang chơi (P2, P7). Tết vẫn là lễ văn hoá chung. Vẫn không có khu riêng cho một tôn giáo; "nền văn hoá" trong vũ trụ 9K do người chơi tự tạo. |
| A7 | **Dữ liệu cá nhân** | Không gửi email, tên người dùng ra dịch vụ ngoài khi chưa được phép. Hồ sơ mới mặc định riêng tư. Khung luật về dữ liệu cá nhân là Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 và Nghị định 356/2025/NĐ-CP, hiệu lực 01/01/2026, thay Nghị định 13/2023/NĐ-CP. Các khoảng cách còn chờ quyết và câu hỏi cho luật sư ở `docs/nghiep-vu/47-luat-du-lieu-ca-nhan-2026.md` (19/12/2026). Người dưới 18 có giới hạn giờ (Nghị định 147/2024). Khách cũng được hỏi khoảng tuổi sau 10 phút chơi, ở thẻ kết quả; câu trả lời chỉ lưu trên máy, không bao giờ gửi lên máy chủ, vào sự kiện đo hay outbox; khách dưới 18 có cùng giới hạn giờ, khách chưa rõ tuổi chỉ được Chip nhắc nghỉ mắt, không khoá game (19/12/2026, `docs/nghiep-vu/50-hoi-tuoi-khach.md`). Công cụ đo cách dùng trang (Microsoft Clarity, 19/12/2026) chỉ chạy khi người lớn đã đăng nhập tự bấm đồng ý; không bao giờ với trẻ em, dưới 18, khách chưa rõ tuổi, trong game hay ở trang phụ huynh, gia đình, studio (`docs/nghiep-vu/37-do-cach-dung-clarity.md`). Câu gõ vào trợ lý tìm game chỉ được gửi tới mô hình AI ngoài (Groq/Claude) khi người hỏi là người lớn đã đăng nhập và đã khai năm sinh; khách, chưa khai năm sinh, dưới 18 chỉ dùng bộ đọc từ khoá trên máy chủ (19/12/2026, `src/lib/search/ai-gate.ts`). "Hỏi Chip về game" theo cùng cổng: chỉ người với Chip, không chat giữa người với người; trẻ em và khách chỉ bấm câu soạn sẵn, không gửi gì ra ngoài; không lưu lời hỏi đáp trên máy chủ (19/12/2026, `docs/nghiep-vu/39-hoi-chip-ve-game.md`). Góp ý riêng tư bằng chữ về một game: mọi người chơi, kể cả trẻ em và khách, được viết (chủ dự án quyết 23/12/2026). Chữ không bao giờ hiện công khai và không ai trả lời ở đó; máy chủ che thông tin cá nhân trước khi lưu; chỉ admin Game9K đọc chữ gốc, tự xoá sau 180 ngày; studio chỉ nhận bản sao admin gửi, không có gì cho biết ai viết (`docs/nghiep-vu/95b-gop-y-theo-game-dot-1.md` mục 1b). |
| A8 | **Người ngoài hành tinh và chuyện kỳ bí chưa kiểm chứng** | (Chủ dự án 18/12/2026.) Không nhắc người ngoài hành tinh, UFO, đĩa bay, nhà ma, ma quỷ (chủ dự án 19/12/2026: game xoay quanh quỷ dữ cũng bị gỡ), hiện tượng siêu nhiên hay "bí ẩn chưa giải thích" (tam giác Bermuda, vòng tròn trên đồng…), vì những chuyện này chưa bao giờ được kiểm chứng. Áp dụng cho câu chữ, Hành trình, Chip, sự kiện, và cả tên, mô tả, ảnh bìa của game: game nói về chúng bị gỡ (`REMOVED_GAME_IDS`, bộ lọc `unverified lore` trong `tools/catalog/block.mjs`, luật studio G9K-14). Vũ trụ, hành tinh, tàu vũ trụ, robot và thiên văn có thật vẫn được. |

## Sự kiện và phần thưởng

- Sự kiện ghi rõ: **không giải thưởng tiền, không mất phí, không cá cược**.
- Phần thưởng chỉ là huy hiệu, đồ trang trí, khung, tên trên bảng vàng. Ai làm đủ điều kiện đều nhận, không có chuyện "người trúng".
- Không bao giờ sắp đặt trước kết quả để một nhóm "trúng".
- Nhà tài trợ (19/12/2026) chỉ **đứng tên** sự kiện: khối nhỏ "Đồng hành cùng sự kiện" ở cuối trang sự kiện, không giải thưởng, không nhận dữ liệu người chơi, không đổi luật hay bảng xếp hạng. Không nhận ngành cờ bạc, cá cược, rượu bia, thuốc lá, tiền mã hoá/NFT, vay tiêu dùng. Chi tiết: `docs/nghiep-vu/36-nha-tai-tro-su-kien.md`.

## Video hướng dẫn (chủ dự án 30/12/2026, tài liệu 159)

- Video Game9K tự quay: mọi lứa tuổi xem được.
- Link YouTube do người chơi gửi: chỉ người chắc chắn từ 18 tuổi gửi và xem; admin xem hết rồi mới duyệt; không ô chữ tự do; không gọi YouTube trước khi người chơi bấm xem.

## Kiểm tra trước khi thêm game hay nội dung

Đọc tên, danh mục, mô tả, ảnh bìa. Nghi ngờ thì loại. Xem thêm `docs/nghiep-vu/09-tuyen-chon-game.md` và file 05.
