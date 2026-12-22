# 70 · Game Jam Tết 2027 cho studio

Lập ngày 22/12/2026. **Chủ dự án duyệt theo đề xuất mặc định (22/12/2026): "Duyệt mặc định"**. Quyết định ở §10.

Nguồn ý tưởng: Winter Jam "Snow Surprise" trên RUN.world (chủ dự án gửi ảnh chụp 22/12/2026). Máy chủ của phiên làm việc không mở được run.world (ngoài danh sách địa chỉ được phép), nên phần về RUN chỉ dựa trên ảnh chụp và bài báo về nền tảng RUN ([ECI Research](https://www.efficientlyconnected.com/run-platform-ai-game-creator-launch/)).

Luật nền: [`docs/quy-tac/02-noi-dung-an-toan.md`](../quy-tac/02-noi-dung-an-toan.md), [`05-studio-va-tuyen-chon-game.md`](../quy-tac/05-studio-va-tuyen-chon-game.md), [tài liệu 36](36-nha-tai-tro-su-kien.md) (nhà tài trợ), skill `game9k-own-game-quality` (cổng 5).

## 1. Học gì từ RUN.world, bỏ gì

| RUN.world Winter Jam | Game9K Jam Tết 2027 |
| --- | --- |
| Ai cũng làm game bằng công cụ của nền tảng (có AI, không cần code) | Chỉ **studio** đã có tài khoản (người gửi từ 18 tuổi), game làm bằng công cụ gì cũng được |
| 708 bài, phần lớn 0–160 lượt chơi, chất lượng không đều | **Tối đa 40 bài**, mỗi studio 1 bài, mọi bài qua QA 4 cam kết trước khi hiện công khai |
| Bảng xếp theo lượt chơi, bình chọn, lượt thích | Bảng hiện người chơi và thời gian chơi; **không có bình chọn công khai** (dễ cày, dễ mua) |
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
  2. bản Tết của game đã lên kệ Game9K (chương, màn hoặc chế độ mới theo chủ đề), gửi qua tab "Cập nhật game".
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

Người chơi không có giải, chỉ có một huy hiệu nhỏ "Đi chợ Jam Tết" khi chơi xong một lượt ở 5 game jam khác nhau. Không chuỗi ngày, không đếm ngược gây sốt ruột, không đổi điểm lấy quà.

## 7. Chấm điểm

Chỉ những bài có từ **100 người chơi khác nhau** trở lên mới vào xếp hạng số liệu. Bài dưới mức này vẫn được giám khảo chọn.

`Điểm jam = 0,25·pct(thời gian chơi TB/người) + 0,20·pct(D1) + 0,15·pct(D7) + 0,10·pct(tỉ lệ bấm vào chơi) + 0,30·Giám khảo`

- `pct` là phân vị **trong các bài jam**, theo cách của cổng 5.
- Bài không gọi SDK lấy thời gian chơi từ `PLAY_TIME`. D1, D7 tính theo `GAME_LOAD`, nên vẫn có điểm.
- Giám khảo (3 người, gồm chủ dự án) chấm thang 0–100 theo 4 tiêu chí ngang nhau: đẹp, phút đầu dễ hiểu, đúng chủ đề, tinh thần thương nhau.
- **Chống cày:**
  - không tính lượt của thành viên studio đó, của tài khoản tạo trong 24 giờ trước lượt chơi, hay lượt có cờ bất thường (`PlayEvent.flags`);
  - mỗi người chỉ góp 1 lần cho D1 và D7, và thời gian chơi tối đa 60 phút mỗi người mỗi bài.
- Bảng công khai hiện người chơi và thời gian chơi TB, **không hiện điểm jam** cho tới ngày công bố, để studio không chạy theo con số giữa chừng.

## 8. Người chơi thấy gì

- `/jams/lunar-new-year-2027`: trang jam theo đường dẫn tiếng Anh, nằm trong menu Sự kiện.
  - Trước 30/01: giới thiệu, lịch, luật, nút "Gửi game dự jam" cho studio.
  - Từ 30/01: lưới bài dự thi giống ảnh RUN, gồm ảnh bìa, tên, studio, người chơi. Sắp xếp mặc định **ngẫu nhiên theo ngày**, để bài nào cũng có lượt đầu bảng; có lọc theo thể loại.
- Trang sự kiện Tết thêm một kệ "Jam Tết" ngay dưới kệ chính.
- Lúc đang chơi chỉ có game (luật P2): không đếm ngược, không bảng xếp hạng chen vào.

## 9. Kỹ thuật (ước lượng, làm sau khi duyệt)

- **Một migration cho cả tính năng** (CLAUDE.md):
  - bảng `GameJam` (slug, chủ đề, các mốc ngày, `maxEntries`);
  - bảng `JamEntry` (`jamId`, `submissionId` duy nhất trong jam, `studioId` duy nhất trong jam, trạng thái, điểm giám khảo, điểm cuối);
  - RLS chỉ cho admin ghi điểm.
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
5. Ban giám khảo 3 người: chủ dự án và 2 người do chủ dự án chọn trước 13/02/2027. Trang jam chỉ ghi "Ban giám khảo Game9K" cho tới khi có tên.
6. **Tên:** tên tiếng Việt hiện cho người chơi là **"Hội làm game Tết 2027"** (chữ "jam" dễ bị hiểu là mứt). "Game Jam Tết 2027" là tên phụ cho studio. Tên tiếng Anh: "Lunar New Year 2027 Game Jam". Đường dẫn giữ `/jams/lunar-new-year-2027`.
