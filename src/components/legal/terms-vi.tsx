/**
 * F3 · Vietnamese terms of service, a DRAFT awaiting legal review. Kept to
 * what the product does today; the studio terms (E1) come with phase 2.
 */
import { LegalDraftNotice } from './legal-draft-notice';

const H2 = ({ children }: { children: React.ReactNode }) => (
    <h2 className="text-2xl font-semibold mt-8 mb-4 text-color_text">{children}</h2>
);
const UL = ({ children }: { children: React.ReactNode }) => <ul className="list-disc list-inside space-y-2 ml-4">{children}</ul>;

const TermsVi = () => (
    <div className="prose prose-lg max-w-none">
        <h1 className="text-4xl font-bold mb-8 text-color_text">Điều khoản sử dụng</h1>
        <LegalDraftNotice />
        <div className="space-y-6 text-color_text">
            <p className="text-lg leading-relaxed">
                Khi dùng Game9K (game9k.com), bạn đồng ý với các điều khoản dưới đây. Nếu không đồng ý, vui lòng ngừng sử dụng dịch vụ.
            </p>

            <H2>1. Dịch vụ</H2>
            <p className="leading-relaxed">
                Game9K là cổng game web chơi ngay. Phần lớn game do nhà phát hành bên thứ ba cung cấp và chạy trong khung nhúng; Game9K tuyển chọn, xếp kệ và ghi
                nhận tiến trình chơi của bạn. Game9K miễn phí. Game9K có thể thêm, ẩn hoặc gỡ game bất kỳ lúc nào.
            </p>

            <H2>2. Tài khoản và độ tuổi</H2>
            <UL>
                <li>Bạn chơi được mà không cần tài khoản. Đăng nhập (Zalo, Google…) để giữ tiến trình trên nhiều thiết bị.</li>
                <li>Bạn khai năm sinh đúng sự thật. Tài khoản dưới 18 tuổi bị giới hạn 60 phút mỗi game và 180 phút mỗi ngày theo Nghị định 147/2024/NĐ-CP.</li>
                <li>Người dưới 18 tuổi nên dùng Game9K khi có sự đồng ý của cha mẹ hoặc người giám hộ.</li>
                <li>Bạn chịu trách nhiệm giữ an toàn tài khoản đăng nhập của mình.</li>
            </UL>

            <H2>3. Quy tắc ứng xử</H2>
            <p className="leading-relaxed">Bạn không được:</p>
            <UL>
                <li>gian lận điểm số, kỷ lục, chuỗi ngày hoặc thử thách, kể cả bằng công cụ tự động;</li>
                <li>đăng đánh giá, tên người dùng hay tên nhóm có nội dung xúc phạm, quấy rối, phân biệt đối xử, khiêu dâm hoặc vi phạm pháp luật;</li>
                <li>mạo danh người khác, gửi thư rác, hoặc tạo nhiều tài khoản để trục lợi;</li>
                <li>tấn công, dò quét hoặc làm quá tải hệ thống Game9K.</li>
            </UL>

            <H2>4. Nội dung bạn đăng</H2>
            <p className="leading-relaxed">
                Bạn giữ quyền với đánh giá mình viết, và cho phép Game9K hiển thị chúng trên dịch vụ. Game9K có thể ẩn hoặc xoá nội dung vi phạm điều khoản. Người
                chơi khác có thể báo cáo nội dung; quản trị viên xem xét từng báo cáo.
            </p>

            <H2>5. Khoá và chấm dứt tài khoản</H2>
            <p className="leading-relaxed">
                Game9K có thể tạm khoá hoặc chấm dứt tài khoản vi phạm điều khoản, và huỷ kỷ lục có được do gian lận. Bạn có thể ngừng sử dụng và yêu cầu xoá dữ
                liệu bất kỳ lúc nào (xem Chính sách quyền riêng tư).
            </p>

            <H2>6. Không có cờ bạc</H2>
            <p className="leading-relaxed">
                Game9K không có game bài, game cá cược hay phần thưởng quy đổi ra tiền. XP, huy hiệu và điểm sự kiện không có giá trị tiền tệ và không chuyển nhượng
                được.
            </p>

            <H2>7. Sở hữu trí tuệ</H2>
            <p className="leading-relaxed">
                Tên, logo và giao diện Game9K thuộc về Game9K. Mỗi game thuộc quyền của nhà phát hành game đó.
            </p>

            <H2>8. Giới hạn trách nhiệm</H2>
            <p className="leading-relaxed">
                Game9K được cung cấp như hiện có. Chúng tôi cố gắng giữ dịch vụ ổn định nhưng không cam kết không gián đoạn. Game9K không chịu trách nhiệm về nội
                dung, quảng cáo hay lỗi bên trong game của nhà phát hành bên thứ ba.
            </p>

            <H2>9. Luật áp dụng</H2>
            <p className="leading-relaxed">
                Điều khoản này tuân theo pháp luật Việt Nam. Tranh chấp được ưu tiên giải quyết bằng thương lượng; nếu không thành, sẽ do toà án có thẩm quyền tại
                Việt Nam giải quyết.
            </p>

            <H2>10. Thay đổi điều khoản</H2>
            <p className="leading-relaxed">Khi điều khoản thay đổi, chúng tôi cập nhật trang này và ngày ở cuối trang.</p>

            <H2>11. Liên hệ</H2>
            <p className="leading-relaxed">
                <a href="mailto:admin@game9k.com" className="text-color_accent hover:underline font-medium">admin@game9k.com</a>
            </p>
        </div>
        <div className="mt-12 pt-6 border-t border-border_detail">
            <p className="text-sm text-color_text_sec">Bản nháp ngày 16/12/2026.</p>
        </div>
    </div>
);

export default TermsVi;
