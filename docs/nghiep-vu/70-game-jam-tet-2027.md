# 70 · Game Jam Tết 2027 cho studio

Lập ngày 22/12/2026. **Chủ dự án duyệt theo đề xuất mặc định (22/12/2026): "Duyệt mặc định"**. Quyết định ở §10.

Nguồn ý tưởng: Winter Jam "Snow Surprise" trên RUN.world (chủ dự án gửi ảnh chụp 22/12/2026). Chủ dự án cấp quyền đọc run.world cùng ngày; phần về RUN dựa trên [luật thi chính thức](https://policy.run.world/winterjam-rules.html), [trang sự kiện](https://events.run.world/events/winterjam/) và dữ liệu 709 bài dự thi lấy từ API công khai của trang ngày 22/12/2026.

Luật nền: [`docs/quy-tac/02-noi-dung-an-toan.md`](../quy-tac/02-noi-dung-an-toan.md), [`05-studio-va-tuyen-chon-game.md`](../quy-tac/05-studio-va-tuyen-chon-game.md), [tài liệu 36](36-nha-tai-tro-su-kien.md) (nhà tài trợ), skill `game9k-own-game-quality` (cổng 5).

## 1. Học gì từ RUN.world, bỏ gì

**RUN Winter Jam (số liệu thật):**
- RUN là nền tảng làm game bằng AI ("Game Studio" trên trình duyệt hoặc công cụ dòng lệnh `rundot`), đăng một lần ra iOS, Android, web. Tiền: tín dụng AI để làm game (jam tặng 50.000), tiền ảo RUN Bits nạp bằng tiền thật (chat 10 tin miễn phí mỗi ngày, 15 Bits cho 20 tin, hoặc xem quảng cáo có thưởng), chia doanh thu cho người làm.
- Jam: làm 17/12/2026–11/01/2027 (25 ngày), bình chọn 11–15/01, giải **20.000 USD**: 10 giải biên tập chọn (10.000 → 400 USD) và 1 giải cộng đồng bình chọn (500 USD). Từ 18 tuổi.
- Biên tập chấm **40% số liệu** (số người chơi và giữ chân), **40% đánh giá** (vui, chỉn chu, độc đáo, điểm hút, khả năng thành hit), **20% dùng chủ đề**.
- Game cũ được dự nếu thêm **sự kiện hoặc chế độ mới đáng kể** theo chủ đề; thay vỏ hay đổi màn hình tiêu đề không tính. Cập nhật trong jam không mất suất. Chơi thử riêng trước khi công khai. Phải ghi tên mọi thành viên.
- Bình chọn: mỗi người 1 phiếu mỗi bài mỗi ngày, tối đa 10 phiếu mỗi ngày.
- **Dữ liệu 709 bài (22/12/2026, sau 5 ngày):** trung vị **9 lượt chơi**; 391 bài từ 10 lượt trở xuống; 10 bài đầu chiếm **43%** tổng 23.038 lượt; **một người gửi 143 bài** (20%); 126 bài nhãn người lớn, 41 bài kinh dị.


| RUN.world Winter Jam | Game9K Jam Tết 2027 |
| --- | --- |
| Ai cũng làm game bằng công cụ của nền tảng (có AI, không cần code) | Chỉ **studio** đã có tài khoản (người gửi từ 18 tuổi), game làm bằng công cụ gì cũng được |
| 709 bài, trung vị 9 lượt chơi, một người gửi 143 bài | **Tối đa 40 bài**, mỗi studio 1 bài, mọi bài qua QA 4 cam kết trước khi hiện công khai |
| Bình chọn 10 phiếu mỗi ngày, số phiếu hiện công khai | Giải "Người chơi chọn": **1 phiếu mỗi ngày**, chỉ cho game đã chơi hết một lượt, tài khoản từ 7 ngày; **không hiện số phiếu** tới ngày công bố (§6a) |
| Tiền ảo RUN Bits, nút nạp tiền (Top Up) | **Không có tiền ảo, không nạp tiền** |
| Chủ đề mùa đông, có zombie, yeti (quái vật) | Chủ đề Tết là văn hoá chung; không máu me, không ma quỷ, không cờ bạc ngày Tết |
| Quỹ RUN Fund hơn 1 triệu USD cho game trên nền tảng | Game9K không có quỹ; giải là quyền lợi trên trang (§6) và hồ sơ ra mắt để studio đi xin quỹ ở nơi khác |

Giữ lại cái hay của jam: **hạn chót, chủ đề rõ, cộng đồng cùng làm, bảng công khai**. Giữ Game9K là cổng chọn lọc, không phải xưởng game: jam mời studio làm game hay, Game9K tuyển chọn và cổ vũ.

## 2. Vì sao làm

- Lấp kệ Tết bằng game **Việt, mới, có điểm**. Kệ Tết 2027 hiện chỉ có 8 game nhà phát hành (`TET_2027.picks` trong `src/lib/events/seasonal.ts`), chưa game nào nói về Tết.
- Kéo studio mới vào `/studio/submit` (trang đã công khai từ 21/12/2026) bằng một lý do cụ thể có hạn chót.
- Mỗi bài dự thi được đo đủ số liệu thật trong 14 ngày Tết, đúng cái studio cần để vào Launchpad (ngưỡng 300 lượt chơi và 7 ngày).

## 3. Lịch

Sự kiện Tết Đinh Mùi chạy 30/01–12/02/2027 (`TET_2027`). Jam đặt vào khung đó.

| Ngày | Việc |
| --- | --- |
| 05/01/2027 | Công bố, mở đăng ký dự jam và nhận bài |
| 05/01–24/01 | Studio làm game (20 ngày) |
| 24/01, 23:59 giờ Việt Nam | Hạn chót gửi bài |
| 25/01–29/01 | QA 4 cam kết; bài bị trả về có 1 lần sửa, hạn 28/01 |
| 30/01–12/02 | Bài đạt lên kệ "Jam Tết" trên trang sự kiện Tết; người chơi chơi và đo số liệu |
| 13/02–19/02 | Tính điểm số liệu, ban giám khảo chấm |
| 20/02/2027 (Rằm tháng Giêng) | Công bố kết quả |

D7 chỉ tính cho người chơi lần đầu tới hết 05/02, để có đủ 7 ngày trong khung đo.

## 4. Chủ đề và luật nội dung

Chủ đề chung: **"Sum họp"**: về nhà, gói bánh, dọn nhà đón Tết, chợ hoa, chúc Tết ông bà, trồng cây đầu xuân. Studio diễn giải tự do.

Ngoài 14 quy tắc G9K và QA 4 cam kết, jam ghi rõ các điểm dễ vấp ngày Tết:
- **Không** bầu cua, lô tô, xóc đĩa, đánh bài Tết, hay bất cứ trò nào đặt cược.
- **Không** lì xì ngẫu nhiên kiểu hộp quà (mở ra trúng nhiều, trúng ít). Lì xì cố định khi hoàn thành việc thì được.
- Không ma quỷ, không người ngoài hành tinh, không chuyện kỳ bí (G9K-14). Không đặt nghi lễ tôn giáo thành việc phải làm để thắng (A6).
- Không quảng cáo, không gọi mạng tới máy lạ, không thu dữ liệu người chơi.
- Không nhái game thương hiệu, không dùng nhân vật của người khác.
- Studio được dùng công cụ AI, nhưng phải có quyền với mọi hình, tiếng, mã, và khai trong tờ khai quyền như bài gửi thường (`SubmissionDeclaration`).

## 5. Ai được dự, nhận bài gì

- Studio có tài khoản Game9K; người gửi từ 18 tuổi (như luật gửi game hiện tại).
- Mỗi studio **1 bài**. Nhận hai loại, chấm chung một bảng:
  1. game mới làm trong jam;
  2. bản Tết của game đã lên kệ Game9K: phải có **màn, chế độ hoặc sự kiện mới đáng kể** theo chủ đề, làm trong thời gian jam; chỉ thay vỏ, đổi ảnh bìa hay màn hình tiêu đề **không tính**. Gửi qua tab "Cập nhật game"; QA quyết định có đạt "đáng kể" không.
- **Cập nhật trong jam không mất suất:** studio gửi bản mới (`GameBuild`) tới hạn chót 24/01; bài dự thi luôn trỏ tới bản đang chạy.
- **Chơi thử riêng trước:** studio có link chơi thử chỉ thành viên studio mở được, trước khi bài công khai từ 30/01.
- **Ghi tên mọi thành viên** làm game trên trang bài dự thi (tên người dùng, không tên thật).
- Game chạy trên điện thoại, có tiếng Việt, khuyến khích gọi `g9k.js` (`round_start`, `round_end`). Game không gọi SDK vẫn dự được, nhưng phần số liệu chỉ có thời gian chơi (§7).
- Game tự làm của Game9K **không dự** (Game9K là ban tổ chức).
- Tối đa **40 bài** (theo sức QA trong 5 ngày). Đủ 40 thì đóng nhận bài sớm và báo trên trang.

## 6. Giải

Luật sự kiện hiện tại ghi "không giải thưởng tiền", và nhà tài trợ chỉ đứng tên, không tặng giải ([tài liệu 36](36-nha-tai-tro-su-kien.md)). Bản này **không có giải tiền**. Giải là quyền lợi trên trang:

| Giải | Số lượng | Quyền lợi |
| --- | --- | --- |
| **Nhất Jam Tết** | 1 | Thẻ nổi bật đầu trang chủ 14 ngày; 1 ngày thử thách ngày; huy hiệu studio "Jam Tết 2027 · Nhất"; ưu tiên QA khi lên Launchpad |
| **Người chơi thương nhất** (điểm số liệu cao nhất) | 1 | Như trên, 7 ngày trang chủ |
| **Giám khảo chọn** (đẹp nhất, đúng tinh thần "thương nhau" nhất) | 2 | Kệ "Jam Tết" giữ thêm 30 ngày; huy hiệu studio |
| Mọi bài đạt QA | tất cả | Lên kho Game9K như game studio thường, có **hồ sơ ra mắt** với số liệu 14 ngày Tết |

### 6a. Giải "Người chơi chọn"

| Giải | Số lượng | Quyền lợi |
| --- | --- | --- |
| **Người chơi chọn** (nhiều phiếu hợp lệ nhất) | 1 | Thẻ nổi bật trang chủ 7 ngày; huy hiệu studio "Hội làm game Tết 2027 · Người chơi chọn" |

- Bình chọn 30/01–12/02. Mỗi tài khoản **1 phiếu mỗi ngày** cho cả jam (không phải mỗi bài), chỉ cho game **đã chơi hết ít nhất một lượt** (có `round_end`, hoặc 3 phút `PLAY_TIME` nếu game không gọi SDK), tài khoản tạo **từ 7 ngày trước**; thành viên studio không bầu cho bài của mình.
- **Không hiện số phiếu** tới ngày công bố, không bảng phiếu, không nút "kêu gọi bầu" trong game. Studio được chia sẻ link bài như thường, không được hứa quà đổi phiếu.
- Admin rà phiếu trước khi công bố (nhiều tài khoản cùng thiết bị, đột biến); phiếu gian lận bị loại, bài cố ý cày phiếu bị loại khỏi mọi giải.
- Phần bình chọn **không cộng vào** điểm jam ở §7: là giải riêng, như Community Choice của RUN.

Người chơi không có giải, chỉ có một huy hiệu nhỏ "Đi chợ Jam9K Tết" khi chơi xong một lượt ở 5 game jam khác nhau. Không chuỗi ngày, không đếm ngược gây sốt ruột, không đổi điểm lấy quà.

## 7. Chấm điểm

Chỉ những bài có từ **100 người chơi khác nhau** trở lên mới vào xếp hạng số liệu. Bài dưới mức này vẫn được giám khảo chọn.

`Điểm jam = 0,20·pct(thời gian chơi TB/người) + 0,15·pct(D1) + 0,15·pct(D7) + 0,10·pct(tỉ lệ bấm vào chơi) + 0,25·Giám khảo + 0,15·Chủ đề`

Tức là **60% số liệu, 25% giám khảo, 15% dùng chủ đề "Sum họp"** (RUN: 40/40/20). Điểm chủ đề tách riêng để một game hay sẵn có nhưng không liên quan Tết không thắng chỉ nhờ số liệu.

- `pct` là phân vị **trong các bài jam**, theo cách của cổng 5.
- Bài không gọi SDK lấy thời gian chơi từ `PLAY_TIME`. D1, D7 tính theo `GAME_LOAD`, nên vẫn có điểm.
- Giám khảo (3 người, gồm chủ dự án; xem §7a) chấm hai điểm thang 0–100, lấy trung bình 3 người:
  - **Giám khảo**: đẹp, phút đầu dễ hiểu, tinh thần thương nhau (3 tiêu chí ngang nhau);
  - **Chủ đề**: "Sum họp" có là một phần của cách chơi không, hay chỉ là hình trang trí.
- **Chống cày:**
  - không tính lượt của thành viên studio đó, của tài khoản tạo trong 24 giờ trước lượt chơi, hay lượt có cờ bất thường (`PlayEvent.flags`);
  - mỗi người chỉ góp 1 lần cho D1 và D7, và thời gian chơi tối đa 60 phút mỗi người mỗi bài.
- Bảng công khai hiện người chơi và thời gian chơi TB, **không hiện điểm jam** cho tới ngày công bố, để studio không chạy theo con số giữa chừng.

### 7a. Ban giám khảo và kiểm chứng kiến thức (chủ dự án duyệt 22/12/2026)

- **3 ghế:** chủ dự án; **1 giáo sư hoặc tiến sĩ** ngành gần với game (thiết kế game, tương tác người–máy, tâm lý, giáo dục, khoa học máy tính); **1 người làm game có kinh nghiệm** (chấm độ vui, cảm giác chơi).
- Cả ba chấm cùng thang ở §7. **Không có "điểm giá trị giáo dục"** riêng. Số liệu người chơi vẫn chiếm 60%.
- **Kiểm chứng kiến thức (đạt/trượt, không cộng điểm):** trong đợt QA, giáo sư hoặc tiến sĩ kiểm các bài có nội dung khoa học, lịch sử, địa lý. Bài sai kiến thức được sửa một lần như bài bị trả về; sửa không đạt thì không lên kệ jam. Việc này hợp với vai trò "xác nhận game và định hướng game", không thêm lớp học tập nào vào lúc chơi.
- **Vai trò "giám khảo" trong hệ thống:** giám khảo mời không phải admin. Họ chỉ được xem bài và ghi điểm, ghi kết quả kiểm chứng cho **bài của jam mình được giao**, không sửa gì khác; công bố rồi thì điểm khoá như admin.
- **Xung đột lợi ích:** giám khảo khai quan hệ với studio dự thi (ví dụ có sinh viên trong đội) và không chấm bài đó. Bài ấy lấy trung bình của những giám khảo còn lại.
- **Công khai:** tên và giới thiệu ngắn của giám khảo hiện trên trang jam và trang kết quả. Jam không có giải tiền; có thù lao riêng hay không do chủ dự án quyết.
- **Hạn mời:** jam Giáng Sinh trước **05/01/2027** (kịp đợt QA 05–07/01); jam Tết trước **25/01/2027**. Có thể mời cùng một ban cho cả hai jam.

## 8. Người chơi thấy gì

- `/jams/lunar-new-year-2027`: trang jam theo đường dẫn tiếng Anh, nằm trong menu Sự kiện.
  - Trước 30/01: giới thiệu, lịch, luật, nút "Gửi game dự jam" cho studio.
  - Từ 30/01: lưới bài dự thi giống ảnh RUN, gồm ảnh bìa, tên, studio, người chơi. Sắp xếp mặc định **ngẫu nhiên theo ngày**, để bài nào cũng có lượt đầu bảng; có lọc theo thể loại.
- Trang sự kiện Tết thêm một kệ "Jam Tết" ngay dưới kệ chính.
- **Thẻ lớn đầu trang chủ tự bật, tự tắt theo ngày** (như hero của RUN có nhãn "JAM"), nhãn "Hội làm game":
  - 05/01–24/01: "Đang nhận bài", nút cho studio;
  - 30/01–12/02: "Đang chơi", nút vào trang jam;
  - 20/02–06/03: "Kết quả", 14 ngày rồi tự tắt.
  Thẻ dùng chung khung với thẻ sự kiện mùa sẵn có, không thêm ảnh động hay đếm ngược.
- Lúc đang chơi chỉ có game (luật P2): không đếm ngược, không bảng xếp hạng chen vào.

## 9. Kỹ thuật (ước lượng, làm sau khi duyệt)

- **Một migration cho cả tính năng** (CLAUDE.md):
  - bảng `GameJam` (slug, chủ đề, các mốc ngày, `maxEntries`);
  - bảng `JamEntry` (`jamId`, `submissionId` duy nhất trong jam, `studioId` duy nhất trong jam, trạng thái, điểm giám khảo, điểm cuối);
  - bảng `JamVote` (`jamId`, người bầu, `entryId`, ngày giờ Việt Nam; duy nhất theo người bầu và ngày);
  - bảng `JamJudge` (`jamId`, `userId`, vai trò: chấm điểm, kiểm chứng kiến thức, hoặc cả hai; giới thiệu ngắn) và bảng tránh chấm (`jamId`, `userId`, `entryId`) cho xung đột lợi ích (§7a);
  - RLS chỉ cho admin và giám khảo của jam đó ghi điểm, ghi kiểm chứng; người chơi chỉ ghi phiếu của mình qua API có kiểm điều kiện §6a.
  - Test trên PGlite trước, áp Supabase một lần.
- Form `/studio/submit` thêm ô "Dự Jam Tết 2027" khi jam đang mở nhận bài. QA dùng luồng sẵn có, thêm cột "Jam" trong tab Duyệt game.
- Tính điểm bằng một job chạy một lần sau 12/02, ghi kết quả vào `JamEntry`; admin xem lại rồi bấm công bố.
- Trang jam render ở máy chủ, nhẹ. Ảnh bìa dùng `imageUrl` của bài gửi.
- Test: luật một bài một studio, chặn sau hạn chót, công thức điểm, loại lượt của studio, đường dẫn tiếng Anh, điện thoại 390×844.
- Ước lượng: 1 phiên làm, khoảng 1–2 ngày, xong trước 05/01/2027.

## 10. Quyết định (22/12/2026)

Chủ dự án duyệt mặc định:

1. **Không có giải tiền**, đúng luật sự kiện hiện tại. Nhà tài trợ (nếu có) chỉ đứng tên trang jam như tài liệu 36.
2. **Nhận cả bản Tết của game đã lên kệ**, chấm chung một bảng với game mới.
3. **Tối đa 40 bài**; từ **100 người chơi** khác nhau mới vào xếp hạng số liệu.
4. Chủ đề **"Sum họp"**, lịch như §3.
5. Ban giám khảo 3 người: chủ dự án, 1 giáo sư hoặc tiến sĩ, 1 người làm game (§7a, duyệt 22/12/2026). Mời trước 25/01/2027 cho jam Tết, trước 05/01/2027 cho jam Giáng Sinh. Trang jam chỉ ghi "Ban giám khảo Game9K" cho tới khi có tên.
6. **Tên:** tên tiếng Việt hiện cho người chơi là **"Hội làm game Tết 2027"** (chữ "jam" dễ bị hiểu là mứt). "Game Jam Tết 2027" là tên phụ cho studio. Tên tiếng Anh: "Lunar New Year 2027 Game Jam". Đường dẫn giữ `/jams/lunar-new-year-2027`.
7. **Áp dụng mọi đề xuất sau khi đọc RUN (22/12/2026, "Áp dụng tất cả"):** luật bài cũ phải có nội dung mới đáng kể, cập nhật không mất suất, chơi thử riêng, ghi tên thành viên (§5); điểm tách 60/25/15 (§7); giải "Người chơi chọn" với 1 phiếu mỗi ngày, không hiện số phiếu (§6a; thay quyết định "không bình chọn" lúc đầu); thẻ trang chủ tự bật theo ngày (§8). Hai đề xuất còn lại có tài liệu riêng: kệ "Có bản mới cho bạn" ([tài liệu 71](71-ke-co-ban-moi.md)) và bộ mẫu khởi đầu cho studio ([tài liệu 72](72-bo-mau-khoi-dau-studio.md)).

## 11. Đã làm: đợt A (22/12/2026)

Áp dụng cho cả hai hội, `christmas-2026` ([tài liệu 73](73-hoi-lam-game-giang-sinh-2026.md)) và `lunar-new-year-2027`. Mọi thứ đi theo slug: thêm một hội mới là thêm một dòng `GameJam`, một mục trong `src/lib/jams/rules.ts`, chữ riêng trong `copy.ts` và khoá dịch.

### Database

Một migration cho cả tính năng: `prisma/migrations/20261222120000_game_jam/migration.sql`. **Chưa áp lên Supabase.**

- `GameJam`, `JamEntry`, `JamVote`, `JamJudge`, `JamScore`, `JamRecusal`, RLS bật, không cấp quyền cho `anon` và `authenticated`. Seed cả hai hội.
- `JamEntry`: mỗi studio một bài mỗi hội. Một bài gửi chỉ dự một hội; gửi lại cùng địa chỉ game thành bài mới cũng bị chặn (`jam.other_jam`).
- `JamVote` (§6a): `UNIQUE (jamId, voterId, day)`, ngày do database đặt theo giờ Việt Nam. Trigger `jam_vote_guard` kiểm khung chơi, tài khoản từ 7 ngày, không bị khoá, không phải thành viên studio của bài, và đã chơi hết một lượt **trong khung chơi** (có `ROUND_END`, hoặc cộng `PLAY_TIME` từ 3 phút, bỏ lượt có cờ). Phiếu không sửa được; admin loại phiếu gian lận bằng `voidedAt`, `voidedById` trước khi công bố.
- `jam_compute` theo §7: 0,20 thời gian + 0,15 D1 + 0,15 D7 + 0,10 tỉ lệ bấm chơi + 0,25 giám khảo + 0,15 chủ đề. Giám khảo và chủ đề là trung bình những người thật sự đã chấm.
- Ban giám khảo (§7a):
  - `JamJudge`: vai trò `SCORE`, `FACT_CHECK` hoặc `BOTH`, chỉ admin thêm. `JamScore`: mỗi giám khảo một dòng mỗi bài. Admin cũng chấm được.
  - `JamRecusal`: khai tránh một bài. Người đã khai tránh, và thành viên studio của bài, không chấm và không kiểm chứng được bài đó. Khai tránh **sau** khi đã chấm thì điểm cũ bị bỏ khỏi trung bình.
  - `JamEntry.factCheck`: `PENDING`, `PASS`, `FAIL`, `NOT_NEEDED`. `FAIL` phải có ghi chú từ 10 chữ; bài `FAIL` không lên kệ, không xếp hạng, không nhận phiếu, không tính vào huy hiệu.
  - Có điểm, khai tránh hay kiểm chứng mới sau lần tính cuối thì `jam_publish` từ chối (`jam.not_scored`) cho tới khi tính lại. Công bố rồi thì mọi thứ khoá.

### Trang và chỗ hiển thị

- `/jams/<slug>`: chủ đề, lịch (tính từ `rules.ts`, không gõ tay), ai được dự, không nhận gì, giải, chấm điểm, nút gửi game, liên kết `/studio/starter-kit`. Chữ 12 ngôn ngữ.
- `/studio/submit`: ô "Dự <tên hội>" khi hội đang nhận bài; `?jam=<slug>` tích sẵn. Tab "Cập nhật game" cho gửi bản mới của game đã lên kệ.
- Thẻ đầu trang chủ (`src/components/jams/home-jam-card.tsx`) tự bật theo ngày: nhận bài, đang chơi, kết quả 14 ngày. Hai hội chồng ngày thì ưu tiên hội đang chơi, rồi kết quả, rồi hội đang nhận bài. Vẽ ở máy chủ, trang dựng lại mỗi 10 phút nên thẻ có thể bật trễ tối đa khoảng 10 phút.
- Bảng menu có liên kết hội ngay dưới "Sự kiện"; kệ hội trên `/events` và trang sự kiện của mùa; sitemap.
- Trang admin "Duyệt game": một khối cho mỗi hội.

### Xem thử ở một thời điểm khác

`G9K_JAM_DEMO=<thời điểm>` lúc build **và** lúc start, ví dụ `2026-12-23T09:00:00+07:00` (đang nhận bài) hay `2027-01-10T12:00:00+07:00` (đang chơi, có bài mẫu bịa). Không bao giờ đọc trên Vercel. `tests/mobile/game-jam.test.mjs` nhận cùng biến; thêm `JAM_SHOTS=docs/screenshots/game-jam` để chụp.

## 12. Đợt B

Không có migration mới.

### Đã làm (22/12/2026)

- **Bình chọn (§6a):** ô "Bầu Người chơi chọn" trên trang hội trong khung chơi. Chỉ hiện game người chơi đã chơi hết một lượt; không hiện số phiếu. API `/api/jams/<slug>/votes`. Admin rà phiếu ngay dưới khối của hội: tài khoản mới nhất đứng đầu, kèm số game đã chơi và số phiếu, có nút loại và tính lại.
- **Ban giám khảo (§7a):** admin mời bằng email tài khoản Game9K, chọn vai trò, viết giới thiệu. Bàn giám khảo ở `/jams/<slug>/judging` (tiếng Việt và tiếng Anh, không cho máy tìm kiếm): chấm hai điểm, kiểm chứng, khai tránh. Giám khảo chỉ thấy điểm của mình, không thấy số liệu người chơi. Có người trong ban thì trang hội hiện tên và giới thiệu.
- **Tên thành viên (§5):** thẻ bài dự ghi `@tên người dùng` của thành viên studio, không ghi tên thật; câu này có trong luật trên trang.
- **Huy hiệu người chơi:** "Đi chợ Jam9K Giáng Sinh" và "Đi chợ Jam9K Tết" (chủ dự án chọn 22/12/2026; chữ "Jam9K" giữ nguyên ở 12 ngôn ngữ). Chơi xong một lượt ở 5 game khác nhau của hội. Tên chỉ nằm ở khoá dịch `badge.jamMarketXmas.name` và `badge.jamMarket.name`.
- Test `tests/player/jam-voting-judging.test.ts` chạy đúng truy vấn của Prisma trên database tạm.

- **Chấm giấu tên (22/12/2026):** ban tổ chức chọn cho mỗi hội: chấm từng bài, so hai bài giấu tên, hoặc cả hai. Xem [tài liệu 79](79-cham-jam-giau-ten.md). Phần này có migration riêng.

- **Link chơi thử riêng (§5):** `/studio/preview/<mã bài gửi>`, mở từ trang Studio (nút "Chơi thử riêng" và "Sao chép link chơi thử"). Chỉ thành viên studio và admin mở được; người khác thấy "không tìm thấy". Chạy bản đang chờ duyệt, rồi tới bản đang lên kệ. Link gốc của game nằm ở máy chủ của studio, nên ai có link gốc thì vẫn mở được.
- **Giải (§6, §6a):** tự tính khi đã công bố và tới ngày kết quả, luật ở `jamAwards` trong `src/lib/jams/rules.ts`.
  - Giải Nhất: điểm cuối cao nhất. Người chơi thương nhất: điểm số liệu cao nhất. Người chơi chọn: nhiều phiếu hợp lệ nhất.
  - Giám khảo chọn: hai bài có điểm giám khảo cao nhất, kể cả bài đã có giải khác và bài dưới 100 người chơi. Một game có thể giữ nhiều giải (chủ dự án chọn 22/12/2026).
  - Bằng nhau thì xét điểm cuối, điểm giám khảo, điểm chủ đề. Bài thắng bị admin ẩn thì rời trang, không bài nào thế chỗ.
  - Hiện ở: lưới bài và kệ của hội (bài thắng đứng đầu, kèm số phiếu), thẻ đầu trang chủ (Giải Nhất 14 ngày, hai giải người chơi 7 ngày, tính từ ngày kết quả hiện ra), trang của game, trang Studio.

### Còn lại

- **Một ngày thử thách ngày** cho Giải Nhất và Người chơi thương nhất, và **ưu tiên QA Launchpad**: admin làm bằng tay ở trang Thử thách ngày và Launchpad.
- Phiếu từ **cùng một thiết bị**: hệ thống chưa lưu dấu thiết bị của tài khoản, nên admin xem theo ngày tạo tài khoản và số game đã chơi.

### Chỗ dễ sai

- Luật nằm trong trigger SQL (`jam_entry_guard`, `game_jam_guard`, `jam_entry_follow_submission`, `jam_vote_guard`, `jam_judge_guard`, `jam_score_guard`, `jam_recusal_guard`). Lỗi `jam.full`… được `jamError` đổi thành mã API `jam_full`….
- Mốc ngày có ở hai chỗ: seed trong migration và `src/lib/jams/rules.ts`. Test player so hai chỗ này. Migration đã áp rồi thì không được sửa.
- `is_admin` được tạo ở migration `20261223090000_expert_verification`, sau migration này. Không sao, vì hàm plpgsql chỉ tìm `is_admin` lúc chạy; đừng đổi hàm nào gọi nó sang `LANGUAGE sql`.
- `GameSubmission` lên APPROVED phải có `qaGates` đủ 4 "pass"; `PlayEvent.durationMs` tối đa 3.600.000 mỗi sự kiện.
- Chữ của trang hội tải bằng `jamCopy(locale)` ở máy chủ, không dùng `usePageCopy`. Kiểm bản dịch: `node --import tsx tools/i18n/check-page-copy.mjs 'jams/[slug]'`.
- Sitemap thêm trang hội trong `src/lib/seo/sitemap-data.ts`, **không** thêm vào `SITEMAP_PAGES`.
- `src/lib/player/store.ts` gọi thẳng `app_private.jam_market_games`, không import `src/lib/jams/server.ts` (file đó có `server-only`).
