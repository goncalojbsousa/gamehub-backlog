/**
 * F3 · Vietnamese privacy policy, a DRAFT awaiting legal review. It describes
 * what the code does today (anonymous player id, IndexedDB, play events, D3
 * birth year); keep it in step when data handling changes.
 */
import { LegalDraftNotice } from './legal-draft-notice';
import { ClaritySection } from '@/src/components/clarity/clarity-section';

const H2 = ({ children }: { children: React.ReactNode }) => (
    <h2 className="text-2xl font-semibold mt-8 mb-4 text-color_text">{children}</h2>
);
const UL = ({ children }: { children: React.ReactNode }) => <ul className="list-disc list-inside space-y-2 ml-4">{children}</ul>;

const PrivacyVi = () => (
    <div className="prose prose-lg max-w-none">
        <h1 className="text-4xl font-bold mb-8 text-color_text">Chính sách quyền riêng tư</h1>
        <LegalDraftNotice />
        <div className="space-y-6 text-color_text">
            <p className="text-lg leading-relaxed">
                Chính sách này giải thích Game9K (game9k.com) thu thập những thông tin gì khi bạn chơi, dùng chúng vào việc gì, và bạn có những quyền gì với
                dữ liệu của mình.
            </p>

            <H2>1. Khi bạn chơi mà chưa đăng nhập</H2>
            <p className="leading-relaxed">
                Bạn không cần tài khoản để chơi. Lần đầu mở Game9K, trình duyệt của bạn tạo một mã người chơi ngẫu nhiên. Mã này không chứa tên, email hay số
                điện thoại. Tiến trình (kỷ lục, XP, chuỗi ngày, lộ trình) được lưu trên chính thiết bị của bạn, trong bộ nhớ của trình duyệt.
            </p>
            <p className="leading-relaxed">
                Để giữ tiến trình khi bạn đổi máy và để tính thử thách hằng ngày, Game9K gửi lên máy chủ các sự kiện chơi gắn với mã ngẫu nhiên đó: game nào, bắt
                đầu và kết thúc lượt, điểm số, thời gian chơi và thời gian tải game.
            </p>

            <H2>2. Khi bạn đăng nhập</H2>
            <p className="leading-relaxed">Bạn đăng nhập bằng Zalo hoặc Google (và một số dịch vụ khác nếu được bật). Chúng tôi nhận và lưu:</p>
            <UL>
                <li>tên hiển thị và ảnh đại diện từ dịch vụ đăng nhập; email nếu dịch vụ đó cung cấp;</li>
                <li>tên người dùng bạn chọn;</li>
                <li>năm sinh bạn khai sau lần đăng nhập đầu (chỉ năm, không hỏi ngày tháng), dùng để áp giới hạn giờ chơi cho người dưới 18 tuổi;</li>
                <li>tiến trình chơi trên thiết bị được gộp vào tài khoản của bạn;</li>
                <li>passkey, nếu người lớn tự thêm trong Cài đặt: khoá công khai, loại máy (iPhone, Android, máy tính…), ngày thêm và lần dùng cuối. Vân tay và khuôn mặt do máy của bạn kiểm tra, không bao giờ gửi cho Game9K. Bạn gỡ được bất cứ lúc nào; passkey bị xoá khi bạn xoá tài khoản;</li>
                <li>bản lưu của từng game (màn, level, đồ trong game), để bạn đổi máy vẫn chơi tiếp đúng chỗ cũ. Chỉ game đó nhận lại, không dùng để tính hạng, và bị xoá khi bạn xoá tài khoản.</li>
            </UL>

            <H2>3. Những gì bạn tự tạo ra</H2>
            <UL>
                <li>Đánh giá, số sao và trạng thái game (đang chơi, đã chơi…).</li>
                <li>Link chia sẻ và link thách đấu: chứa tên game và điểm số; link thách đấu hết hạn sau 7 ngày.</li>
                <li>Nhóm bạn: thành viên trong nhóm thấy điểm và chuỗi ngày của nhau, không có tin nhắn.</li>
                <li>Báo cáo vi phạm bạn gửi cho chúng tôi.</li>
                <li>Góp ý bạn gửi ở trang Góp ý: loại góp ý, lời bạn viết, trang bạn vừa xem (nếu bạn để đánh dấu), ngôn ngữ và loại thiết bị (điện thoại, máy tính bảng, máy tính). Không hỏi tên, email hay số điện thoại. Không lưu địa chỉ IP: chỉ lưu một mã băm đổi mỗi ngày để giới hạn 5 góp ý một giờ. Chỉ đội Game9K đọc.</li>
                <li>Thẻ góp ý và nút +1 bạn bấm ở một game: chỉ lưu thẻ hoặc ý tưởng, game, thời điểm và mã băm đổi mỗi ngày như trên; trang chỉ hiện số đếm gộp. Nếu bạn đã đăng nhập, lượt +1 gắn với tài khoản để báo cho bạn khi ý tưởng được làm, và bị xoá khi bạn xoá tài khoản.</li>
                <li>Lời bạn viết riêng về một game (không bắt buộc, tối đa 500 ký tự): lời đã che thông tin cá nhân, loại góp ý, game và bản game, ngôn ngữ, thời điểm, mã người chơi ngẫu nhiên và mã băm đổi mỗi ngày. Bản gốc trước khi che không được lưu. Không bao giờ hiện công khai. Chỉ đội Game9K đọc. Đội có thể gửi một bản sao cho studio làm game đó, đứng tên “Admin Game9K”, không kèm tên, email, tuổi hay mã người chơi. Ai cũng viết được, kể cả trẻ em và khách. Lời bạn viết tự xoá sau 180 ngày, khi bạn xoá tài khoản, hoặc khi tiến trình khách trên máy chủ bị xoá; bản sao studio đã nhận không gắn với bạn nên vẫn còn.</li>
                <li>Góp ý dưới Bài Viết từ Chip (cần đăng nhập): câu có sẵn bạn chọn, hoặc lời bạn viết (chỉ từ 18 tuổi, tối đa 500 ký tự), bài viết, ngôn ngữ và thời điểm, gắn với tài khoản. Góp ý hiện công khai sau khi đội Game9K duyệt, với chữ “Một bạn chơi” hoặc biệt danh đã được duyệt của người từ 18 tuổi; không bao giờ kèm tên thật, email hay tuổi. Bạn gỡ được bất cứ lúc nào và lời đã viết bị xoá ngay. Góp ý không được đăng hoặc đã gỡ bị xoá hẳn sau 90 ngày; mọi góp ý và báo cáo của bạn bị xoá khi bạn xoá tài khoản.</li>
                <li>
                    Khiếu nại bản quyền: tên, địa chỉ, email, điện thoại, số giấy tờ (nếu bạn nhập) và chứng cứ. Bên đưa game chỉ nhận tên, tác phẩm, căn cứ và chứng cứ của
                    bạn. Hồ sơ được giữ để giải quyết tranh chấp.
                </li>
                <li>Báo lỗi bảo mật bạn gửi ở trang Báo lỗi bảo mật: mô tả lỗi, các bước, địa chỉ trang, và email hoặc tên ghi công nếu bạn điền. Báo cáo được gửi tới đội Game9K qua email bằng dịch vụ Resend; trang không lưu báo cáo trong cơ sở dữ liệu.</li>
                <li>Bản khai quyền của studio: tên pháp lý, quốc gia, họ tên người ký, thời điểm ký. Chỉ đội Game9K xem.</li>
                <li>Kế hoạch bạn theo dõi ở Launchpad, mức bạn nói sẽ ủng hộ và việc muốn chơi thử. Studio chỉ thấy tổng số, không thấy tên bạn. Đây không phải khoản thanh toán.</li>
            </UL>

            <H2>4. Dữ liệu kỹ thuật</H2>
            <p className="leading-relaxed">
                Chúng tôi ghi địa chỉ IP để chống lạm dụng (giới hạn số lần gọi). Chúng tôi đếm các bước như bấm link chia sẻ, mở trang, bắt đầu chơi, để biết tính
                năng nào thật sự được dùng. Những số liệu này gắn với mã người chơi ngẫu nhiên, không dùng để quảng cáo nhắm mục tiêu. Trước khi bạn đồng ý, trang không có công cụ theo
                dõi nào của bên thứ ba; với trẻ em và tài khoản dưới 18 tuổi thì không bao giờ có (xem mục “Đo cách dùng trang”).
            </p>
            <p className="leading-relaxed">
                Trợ lý tìm game (ô hỏi ở trang Tìm kiếm và Chip) đọc câu bạn gõ ngay trên máy chủ Game9K. Chỉ khi bạn đã đăng nhập và năm sinh đã khai cho thấy
                bạn từ 18 tuổi, câu hỏi dài (từ 3 chữ) mới có thể được gửi tới một mô hình ngôn ngữ (Groq hoặc Anthropic Claude) để hiểu ý, kèm duy nhất nội dung
                câu hỏi: không gửi tên, email hay mã người chơi. Game9K không lưu câu bạn gõ. Khách, tài khoản chưa khai năm sinh và người dưới 18 tuổi không bao giờ
                bị gửi câu hỏi ra ngoài.
            </p>
            <p className="leading-relaxed">
                “Hỏi Chip về game” (nút ở trang game và trong khung chat) chỉ là trò chuyện giữa bạn và Chip, không có chat với người khác. Câu hỏi chọn sẵn được trả lời
                ngay trên Game9K từ thông tin game, không gửi gì ra ngoài. Chỉ người lớn đã đăng nhập và khai năm sinh mới có ô gõ chữ; câu gõ được lọc thông tin cá nhân rồi
                mới gửi tới Groq hoặc Anthropic Claude để trả lời, kèm tên game, không kèm tên, email hay mã người chơi. Lời hỏi đáp chỉ nằm trong tab đang mở (sessionStorage),
                Game9K không lưu. Chúng tôi chỉ đếm số lần mở và bấm câu hỏi, không ghi nội dung.
            </p>

            <H2>5. Cookie và bộ nhớ trình duyệt</H2>
            <p className="leading-relaxed">
                Cookie dùng để giữ phiên đăng nhập và nhớ ngôn ngữ bạn chọn. Bộ nhớ trình duyệt (IndexedDB) dùng để lưu tiến trình như mục 1. Game9K không dùng
                cookie quảng cáo của bên thứ ba. Chỉ khi bạn đồng ý dùng Microsoft Clarity (mục “Đo cách dùng trang” bên dưới), Clarity mới đặt cookie đo cách dùng trang của nó
                (ví dụ <code>_clck</code>, <code>_clsk</code>); rút lại đồng ý thì Game9K xoá các cookie này.
            </p>

            <ClaritySection />

            <H2>6. Người dưới 18 tuổi</H2>
            <UL>
                <li>Tài khoản dưới 18 tuổi bị giới hạn 60 phút mỗi game và 180 phút mỗi ngày, tính trên mọi thiết bị (Nghị định 147/2024/NĐ-CP).</li>
                <li>Hồ sơ và đánh giá của tài khoản dưới 18 tuổi luôn ở chế độ riêng tư với người ngoài nhóm bạn.</li>
                <li>
                    Trong nhóm gia đình, người dưới 18 tuổi có thể tự bật “Cho ba mẹ đồng hành”. Khi đó những người được chủ nhóm đặt làm ba mẹ (từ 18 tuổi theo năm
                    sinh đã khai) thấy game và số phút đã chơi trong 7 ngày, và đặt được số phút mỗi ngày. Tắt mục này hoặc rời nhóm là ngừng chia sẻ ngay.
                </li>
                <li>Ảnh tổng kết và link chia sẻ không có thời gian chơi hay tên thật.</li>
                <li>Tài khoản dưới 18 tuổi không bao giờ bị đo cách dùng trang bằng Microsoft Clarity và không được hỏi đồng ý.</li>
                <li>Câu người dưới 18 tuổi (và khách chưa rõ tuổi) gõ vào trợ lý tìm game không bao giờ được gửi tới dịch vụ AI bên ngoài.</li>
            </UL>

            <H2>7. Ai thấy được thông tin của bạn</H2>
            <p className="leading-relaxed">
                Hồ sơ mặc định ở chế độ riêng tư; bạn tự bật công khai trong Cài đặt. Hồ sơ công khai chỉ hiện cấp độ, huy hiệu, chuỗi ngày dài nhất và kỷ lục bạn
                ghim, không hiện thời gian chơi. Đánh giá công khai hiện kèm tên người dùng của bạn, trừ khi bạn tắt.
            </p>
            <p className="leading-relaxed">
                Chúng tôi không bán dữ liệu cá nhân. Dữ liệu được lưu tại nhà cung cấp cơ sở dữ liệu và máy chủ mà Game9K thuê; họ chỉ xử lý theo yêu cầu của chúng
                tôi. Chúng tôi chỉ cung cấp dữ liệu cho cơ quan nhà nước khi pháp luật yêu cầu.
            </p>

            <H2>8. Game của bên thứ ba</H2>
            <p className="leading-relaxed">
                Game chạy trong khung nhúng từ nhà phát hành. Bên trong khung đó, nhà phát hành có thể có quảng cáo và chính sách dữ liệu riêng; Game9K không đọc
                được dữ liệu của họ và họ không nhận được tài khoản Game9K của bạn.
            </p>

            <p className="leading-relaxed">
                Video hướng dẫn trên YouTube chỉ hiện với người từ 18 tuổi, và chỉ tải từ YouTube (Google) khi bạn bấm xem. Khi đó YouTube nhận địa chỉ mạng và dữ
                liệu về lượt xem theo chính sách của Google, và có thể hiện quảng cáo. Nếu bạn gửi link video, Game9K lưu mã video và loại video; người khác không thấy ai đã gửi.
            </p>

            <H2>9. Lưu giữ và xoá</H2>
            <UL>
                <li>Tiến trình khách không hoạt động 400 ngày, dưới 100 XP và chưa từng tạo link chia sẻ sẽ bị xoá khỏi máy chủ.</li>
                <li>Bạn có thể yêu cầu xem, sửa, xoá hoặc nhận bản sao dữ liệu của mình bằng cách gửi email cho chúng tôi.</li>
                <li>Đăng xuất trên một thiết bị sẽ xoá tiến trình đã lưu trên thiết bị đó.</li>
            </UL>

            <H2>10. Thay đổi chính sách</H2>
            <p className="leading-relaxed">Khi chính sách thay đổi, chúng tôi cập nhật trang này và ngày ở cuối trang.</p>

            <H2>11. Liên hệ</H2>
            <p className="leading-relaxed">
                <a href="mailto:admin@game9k.com" className="text-color_accent hover:underline font-medium">admin@game9k.com</a>
            </p>
        </div>
        <div className="mt-12 pt-6 border-t border-border_detail">
            <p className="text-sm text-color_text_sec">Bản nháp ngày 16/12/2026, cập nhật 19/12/2026 (thêm mục về Microsoft Clarity, trợ lý tìm game và Hỏi Chip về game) và 30/12/2026 (thêm đoạn về video YouTube).</p>
        </div>
    </div>
);

export default PrivacyVi;
