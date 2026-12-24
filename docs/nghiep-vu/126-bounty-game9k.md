# 126 · Bounty Game9K: thưởng cho người góp sức

Ngày: 24/12/2026. Trạng thái: chủ dự án đã duyệt viết đề án và làm **giai đoạn 1** (chỉ báo lỗi bảo mật, không có tiền trong mã). Giai đoạn 2 và 3 chờ các quyết định ở [mục 8](#8-việc-chờ-chủ-dự-án-quyết).

Bounty ở đây là tiền công cho một việc đã giao và đã được duyệt. Đề nêu rõ việc cần làm và cách chấm; ai làm đạt thì được trả. Không có yếu tố may rủi.

## 1. Vì sao làm

Game9K có bốn chỗ đang thiếu người mà đội hiện tại không tự lấp được:

| Chỗ thiếu | Hiện trạng |
| --- | --- |
| Game cho các thể loại kho còn mỏng | Mỗi game mới đều phải chấm điểm "khoảng trống kho"; chưa có cách mời studio làm đúng ô còn thiếu |
| Người bản ngữ đọc bản dịch | Nhiều tài liệu game ghi "mười bản ngoài Việt và Anh chưa có người bản ngữ đọc lại" |
| Tiến sĩ kiểm chứng kiến thức | Ngày 23/12/2026: 0 game có nhãn "Đã kiểm chứng kiến thức", 0 tiến sĩ trong hệ thống ([báo cáo](../research/loi-the-canh-tranh-game9k.md)) |
| Người tìm lỗi bảo mật | Trước tài liệu này, trang chưa có chỗ nào nói cách báo lỗ hổng |

## 2. Đã xem và loại

| Phương án | Vì sao loại |
| --- | --- |
| **MergeOS** (`mergeos-bounties`) | Trả công bằng token MRG trên Solana. Trái luật A3: không trả thưởng bằng crypto. Không sao chép gì từ dự án này |
| **Nền tảng săn lỗi trọn gói** | Khoảng 37–57 nghìn USD mỗi năm (con số do phiên điều phối cung cấp, chưa kiểm lại với nhà cung cấp). Quá lớn so với quy mô hiện tại; một trang nhận báo cáo là đủ để bắt đầu |
| **Chép mã của Algora** | Mã theo giấy phép AGPL, trái luật ở file 05. Chỉ có thể xem xét **dùng dịch vụ** của họ sau này, không đưa mã vào repo |
| **Điểm quy đổi, rút thăm, hộp quà** | Trái luật A2 |

## 3. Luật chung cho mọi loại việc

1. Trả bằng **tiền thật qua kênh hợp pháp**. Không crypto, token, NFT, điểm quy đổi, quay thưởng hay hộp quà ngẫu nhiên.
2. Tiền chỉ cho người **từ 18 tuổi**. Người dưới 18 chỉ nhận huy hiệu cố định **"Thợ săn lỗi"**: không tiền, không quà, không quy đổi. Báo đúng một lỗi được xác nhận là có, ai cũng như ai.
3. Đề phải công bố trước: việc cần làm, tiêu chí đạt, hạn, mức thưởng. Không đổi mức sau khi có người nhận.
4. **Người duyệt không được nhận thưởng** cho chính việc mình duyệt, và không duyệt việc của studio mình.
5. Không gửi dữ liệu người góp sức ra dịch vụ ngoài khi họ chưa đồng ý. Chỉ xin giấy tờ và thông tin nhận tiền **sau khi** việc được duyệt.
6. Mức tiền để trống trong tài liệu này; chủ dự án điền ở mục 8.

**Chỗ cần nói rõ với luật A2.** Luật A2 có câu "không thưởng tiền". Đề án hiểu câu đó là: không thưởng tiền cho **người chơi** vì chơi, thắng hay may mắn. Trả công cho việc đã giao là chuyện khác, nhưng chữ trong luật chưa tách hai điều này. Tài liệu này **không sửa** file 02; câu bổ sung chờ chủ dự án duyệt:

> Tiền công cho việc đã giao và đã duyệt (làm game đặt hàng, đọc bản dịch, kiểm chứng kiến thức, báo lỗi bảo mật; người từ 18 tuổi, tài liệu 126) không phải thưởng tiền theo luật này. Chơi game không bao giờ được trả tiền.

## 4. Bốn loại việc

### 4.1. Đặt hàng game cho ô kho còn trống

- **Đề:** Game9K chọn thể loại còn mỏng theo số liệu kho và nhu cầu người chơi (cổng 1 ở [file 05](../quy-tac/05-studio-va-tuyen-chon-game.md)), rồi viết đề bài: vòng chơi, đối tượng, tiêu chí kỹ thuật.
- **Ai nhận:** studio Việt Nam và quốc tế, người ký từ 18 tuổi.
- **Đạt khi:** game qua QA **4 cam kết** và không vi phạm quy tắc G9K-1…14. Trượt thì QA trích số quy tắc, studio sửa rồi gửi lại.
- **Quyền:** game vẫn của studio, không độc quyền, đúng [điều khoản studio](../../src/components/legal/studio-terms.ts) hiện hành. Muốn có điều kiện khác thì phải có hợp đồng riêng.
- **Danh sách ô trống:** lập khi mở giai đoạn 3, dựa trên số liệu lúc đó. Tài liệu này không liệt kê sẵn vì kho đổi hằng tuần.

### 4.2. Đọc bản dịch bản ngữ

- **Phạm vi:** 10 ngôn ngữ ngoài Việt và Anh: Trung, Tây Ban Nha, Hindi, Ả Rập, Pháp, Bồ Đào Nha, Nga, Nhật, Hàn, Ý.
- **Chia gói:** mỗi gói là một ngôn ngữ và một phần của trang. Làm trước: thanh điều hướng, trang chủ, trang chơi, trang pháp lý và `/security`.
- **Nộp:** bảng gồm khoá, câu cũ, câu đề xuất, lý do.
- **Đạt khi:** một người bản ngữ thứ hai đọc mẫu ngẫu nhiên và đồng ý; không còn câu sai nghĩa; tên "Chip" giữ nguyên.
- Không dùng máy dịch rồi nộp nguyên bản.

### 4.3. Tiến sĩ kiểm chứng sổ tay game

- **Ai nhận:** người có **học vị tiến sĩ thật**, đúng chuyên môn, được mời và xác minh theo [tài liệu 17](17-tien-si-xac-nhan-game.md).
- **Việc:** đối chiếu từng câu kiến thức với nguồn, theo luồng ký ở [tài liệu 76](76-nhan-kiem-chung-kien-thuc.md).
- **Trả theo công đọc, không theo kết quả:** kết luận Đạt hay Không đạt nhận mức như nhau. Nếu chỉ trả khi Đạt thì chữ ký mất giá trị.
- Chỉ chữ ký của tiến sĩ thật mới bật nhãn **"Đã kiểm chứng kiến thức"**. AI, nhân viên hay người đang học tiến sĩ đều không cấp được nhãn.
- Khi công bố kết quả, nên ghi rõ tiến sĩ được trả công đọc.

### 4.4. Báo lỗi bảo mật

- Luật chơi nằm ở trang `/security`: phạm vi, ngoài phạm vi, cách thử an toàn, thời gian phản hồi, bảo vệ người báo lỗi, ghi công.
- Mức thưởng do Game9K quyết định từng trường hợp. Trang **không ghi số** và nói rõ không phải báo cáo nào cũng có thưởng.
- Đây là chương trình tiếp nhận báo lỗi (VDP), chưa phải chương trình săn lỗi có bảng giá.

## 5. Luồng nhận việc, nộp và duyệt

```
Game9K đăng đề (việc, tiêu chí, hạn, mức thưởng)
  → người góp sức xin nhận → Game9K giao (mỗi gói một người, có hạn)
  → nộp bài → duyệt theo tiêu chí
      Đạt        → xác minh tuổi và thông tin nhận tiền → trả tiền → ghi sổ
      Cần sửa    → ghi rõ chỗ cần sửa → nộp lại
      Không đạt  → nêu lý do theo tiêu chí
  Quá hạn → đề mở lại cho người khác
```

Báo lỗi bảo mật không có bước nhận việc: người tìm thấy lỗi gửi thẳng báo cáo. Hai người báo cùng một lỗi thì tính người báo trước.

| Loại việc | Người duyệt | Người duyệt chi |
| --- | --- | --- |
| Game đặt hàng | QA chấm 4 cam kết | Chủ dự án |
| Bản dịch | Người bản ngữ thứ hai | Chủ dự án |
| Kiểm chứng kiến thức | Admin kiểm phiếu đã đủ câu và đủ nguồn, **không sửa kết luận** của tiến sĩ | Chủ dự án |
| Báo lỗi bảo mật | Người phụ trách kỹ thuật làm lại lỗi và xếp mức độ | Chủ dự án |

**Chỉ trả tiền sau khi duyệt.** Không ứng trước, không giữ hộ tiền.

## 6. Pháp lý, thuế và chuyển tiền

Phần này là **danh sách câu hỏi**, không phải kết luận. Cần chủ dự án, kế toán hoặc luật sư xác nhận trước khi trả đồng nào.

| Câu hỏi | Ai xác nhận |
| --- | --- |
| Pháp nhân nào đứng ra trả tiền và ký thoả thuận? | Chủ dự án |
| Khoản trả cho cá nhân được xếp loại gì, có phải khấu trừ thuế thu nhập cá nhân không, cần chứng từ gì? | Kế toán |
| Trả cho cá nhân và công ty ở nước ngoài: thuế nhà thầu, hiệp định tránh đánh thuế hai lần, hồ sơ cần giữ? | Kế toán |
| Chuyển ngoại tệ từ Việt Nam ra nước ngoài cho mục đích này: ngân hàng yêu cầu hồ sơ gì, có giới hạn không? | Ngân hàng, kế toán |
| Có nước nào không trả được vì cấm vận hoặc quy định của ngân hàng? | Ngân hàng, luật sư |
| Xác minh tuổi và danh tính: thu gì, lưu bao lâu, theo Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 ([tài liệu 47](47-luat-du-lieu-ca-nhan-2026.md))? | Luật sư |
| Lời cam kết "không kiện, không yêu cầu xử lý" ở `/security` có cần sửa chữ không? | Luật sư |

**Nếu sau này đặt thưởng mã nguồn:** tách bộ SDK `public/g/g9k.js` thành một repo riêng, công khai, giấy phép MIT, và chỉ đặt thưởng ở repo đó. Người ngoài không cần đụng vào mã của trang. Người góp mã xác nhận mã do mình viết và đồng ý phát hành theo MIT; không nhận mã GPL, LGPL, AGPL, MPL. Trước khi tách, cần rà lại giấy phép và tên thương hiệu của các bên khác trong phần tương thích.

## 7. Ba giai đoạn

### Giai đoạn 1: báo lỗi bảo mật (PR #429)

- `public/.well-known/security.txt` theo [RFC 9116](https://www.rfc-editor.org/rfc/rfc9116): Contact và Policy trỏ về `/security`, `Expires` 01/12/2027, `Preferred-Languages: vi, en`. File không chứa địa chỉ email nào.
- Trang `/security` bằng 12 ngôn ngữ, link ở chân trang cạnh các trang pháp lý, có trong sitemap. Trang vẽ trên máy chủ, không có form, không gọi API hay dịch vụ ngoài.
- Kênh nhận: hộp thư chung của trang (`admin@game9k.com`), đang dùng ở `/copyright`, `/about` và `/parents`. Ai không dùng email thì dùng form (xem bên dưới).
- Trang nói rõ người dưới 18 không nhận tiền hay quà. Trang **chưa hứa huy hiệu "Thợ săn lỗi"**, vì huy hiệu chưa có trong hệ thống.
- Test `tests/player/security-page.test.ts`. Test này sẽ **cố ý báo đỏ khi `security.txt` hết hạn**: đọc lại trang `/security`, rồi dời `Expires` thêm dưới một năm.
- Mười bản dịch ngoài Việt và Anh do AI viết, **chưa có người bản ngữ đọc lại**.

Việc của người phụ trách khi có báo cáo: xác nhận đã nhận, làm lại lỗi trên tài khoản thử, xếp mức độ, sửa, báo cho người gửi, ghi công nếu họ đồng ý. Không bàn chi tiết lỗi chưa sửa ở issue hay PR, vì repo đang công khai.

### Giai đoạn 2: việc nhỏ, làm tay

Mở khi mục 8 đã có câu trả lời.

- Thử với đọc bản dịch và mời tiến sĩ, theo dõi bằng bảng tính nội bộ, trả từng khoản bằng tay.
- Huy hiệu "Thợ săn lỗi".

### Form báo lỗi trên `/security` (24/12/2026, chủ dự án duyệt)

Form thay cho bảng `SecurityReport` từng đề xuất ở đây: báo cáo đi thẳng qua email, **không lưu vào database** và không ghi nội dung vào log, nên không cần migration.

- **Ô nhập:** mô tả lỗi (bắt buộc); các bước, địa chỉ trang hoặc API, email, tên ghi công (không bắt buộc). Không cần đăng nhập.
- **Đường đi:** `POST /api/security-report` gửi qua Resend tới `SECURITY_REPORT_TO` (mặc định `admin@game9k.com`). Lỗi hoặc quá 8 giây thì gửi tới `SECURITY_REPORT_FALLBACK`. Cả hai lỗi thì trang giữ nguyên chữ đã viết và hiện địa chỉ email để người dùng tự gửi.
- **Thư bị trả về muộn:** Resend gọi `POST /api/webhooks/resend`. Route kiểm chữ ký trước, rồi đọc lại thư từ Resend và gửi bản sao tới địa chỉ dự phòng. Nhận ba sự kiện: `email.bounced`, `email.failed` và `email.suppressed` (sau một lần bị trả hẳn, Resend ngừng gửi tới địa chỉ đó và chỉ báo `suppressed`).
- **Chống bot:** ô bẫy ẩn; 5 báo cáo mỗi giờ cho một IP và 40 mỗi giờ cho cả máy chủ. Bộ đếm nằm trong bộ nhớ của từng máy chủ, nên là giới hạn tương đối. Ô bẫy có chữ thì trang báo chưa gửi được và hiện email, không giả vờ đã nhận: trình duyệt từng tự điền ô bẫy của người thật.
- **Dữ liệu cá nhân:** Resend là bên xử lý nội dung báo cáo và giữ một bản theo chính sách của họ. Form và trang quyền riêng tư (bản Việt và Anh) đều nói rõ.

| Biến môi trường | Bắt buộc | Khi thiếu |
| --- | --- | --- |
| `RESEND_API_KEY`, `EXPERT_MAIL_FROM` | Có | Form báo chưa gửi được và hiện email |
| `SECURITY_REPORT_TO` | Không | Dùng `admin@game9k.com` |
| `SECURITY_REPORT_FALLBACK` (bí mật) | Nên có | Không có lần gửi thứ hai |
| `RESEND_WEBHOOK_SECRET` (bí mật) | Nên có | Route webhook trả 503 |

Khoá Resend chỉ có quyền gửi thì không đọc lại được thư bị trả: khi đó địa chỉ dự phòng nhận mã thư để mở trong Resend. Không ghi giá trị của biến nào vào repo.

### Giai đoạn 3: đặt hàng game

- Trang danh sách đề công khai, luồng nhận và nộp gắn với cổng studio.
- Thoả thuận mẫu, quy trình trả tiền trong nước và nước ngoài đã được xác nhận.
- Cân nhắc tách `g9k.js` và đặt thưởng mã nguồn.

Chỉ mở khi giai đoạn 2 đã trả xong ít nhất một khoản cho mỗi loại việc nhỏ mà không vướng thuế hay chuyển tiền.

## 8. Việc chờ chủ dự án quyết

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Kênh liên hệ | Giữ `admin@game9k.com`, đặt chuyển tiếp thư (24/12/2026) |
| 2 | Mốc phản hồi ghi trên trang (5 ngày làm việc, 15 ngày làm việc, mỗi 30 ngày) và hạn công bố 90 ngày: giữ hay đổi? | Giữ (24/12/2026) |
| 3 | Mức trần cho một báo cáo bảo mật, và ngân sách cả năm | … |
| 4 | Mức cho một gói đọc bản dịch, một sổ tay kiểm chứng, một game đặt hàng | … |
| 5 | Pháp nhân đứng ra trả tiền | … |
| 6 | Duyệt câu bổ sung cho luật A2 ở mục 3 | … |
| 7 | Nhờ luật sư đọc phần "Bảo vệ người báo lỗi" ở `/security` | Có, sau khi trang đã lên |

Ảnh màn hình: [390×844](../design/screens/security-page/security-390x844.png) và [1440×900](../design/screens/security-page/security-1440x900.png).

Ảnh khi có form: [390×844](../design/screens/security-page/security-form-390x844.png) và [1440×900](../design/screens/security-page/security-form-1440x900.png).
