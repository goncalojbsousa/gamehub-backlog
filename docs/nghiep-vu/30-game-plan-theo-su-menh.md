# 30. Game Plan theo sứ mệnh

Lập ngày 18/12/2026. Nhánh `claude/g9k-game-plan-su-menh`. Sứ mệnh ở `docs/quy-tac/01-san-pham.md`: **"Chung tay chăm sóc thế giới con người được trao tặng, và thương yêu nhau."**

## 1. Lỗi tìm thấy khi rà luồng (390×844 và 1440×900, khách chưa đăng nhập)

| # | Lỗi | Sửa |
|---|---|---|
| 1 | **Chỗ cụt:** bấm "Bắt đầu Chặng 1" từ một lộ trình mới thì trang chơi **không hiện thanh chặng**, nên không đánh dấu xong được và không có đường quay lại. Thanh chỉ hiện khi đã có bản ghi tiến độ, mà bản ghi chỉ sinh ra khi bấm "Đã chơi xong" trên chính thanh đó. Tải lại trang cũng mất thanh, vì bản ghi nạp từ IndexedDB sau lần vẽ đầu. | Link chặng mang thêm `&term=…`; thanh kiểm `planHash(term)` khớp `plan` rồi hiện ngay. Thanh nghe sự kiện `game9k:plan-progress`, nên link cũ không có `term` vẫn hiện khi bản ghi về. |
| 2 | Dưới lộ trình vẫn hiện thẻ **"Chưa thấy kết quả · Không có game nào khớp"** và dòng "Đã tìm xong — chưa có game nào khớp", trái với lộ trình ngay trên. | Có lộ trình thì bỏ thẻ đó, dòng trạng thái ghi "Đã dựng lộ trình 3 chặng…". |
| 3 | Trên điện thoại, tên game chặng 1 bị cắt còn "Oc…" vì nút "Bắt đầu Chặng 1 ngay" chen cùng dòng. | Nút xuống dòng riêng, rộng hết thẻ, cao 44px. |
| 4 | Câu "Gợi ý chạy ngay trên thiết bị của bạn — không có dữ liệu nào rời khỏi điện thoại" **sai**: lộ trình dựng ở server, dấu ✓ gửi lên server khi đăng nhập. | Ghi đúng: chọn từ kho tuyển chọn, cùng mục tiêu ra cùng lộ trình, ✓ lưu trên máy, đăng nhập để giữ mọi máy. |
| 5 | Chặng 3 hứa "khép lại bằng Thẻ Highlight để chia sẻ" nhưng không có thẻ nào. | Bỏ lời hứa. |
| 6 | Hộp "Ngẫm lại" và mục "Sống ngoài đời thực" lặp cùng một câu hỏi. | Thay bằng việc làm (mục 2). |
| 7 | Chữ "✓ Đã chơi xong ✓" có hai dấu ✓. | Bỏ dấu trong chuỗi dịch. |
| 8 | Lộ trình chỉ lọc tuổi theo mức sàn, **bỏ qua xếp hạng tuổi của quản trị** (game quản trị nâng lên 16+ vẫn có thể được chọn). | `buildGamePlan(text, hidden, ratings)`; `/search` truyền `ageRatings()`. |

## 2. Sửa cho đúng sứ mệnh

- **Không trích, không ghi chương câu:** bỏ chip "Thẻ Ánh Sáng · Lc 11,28" và thẻ câu ở màn hoàn thành; bỏ "(Lc 11,28)", "(St 1,27)" ở mô tả huy hiệu; xoá khoá `search.plan.verseCard`, `familyTip`, `familyTipTitle`. Đổi huy hiệu "Thần số học" (bói số) thành "Bạn của những con số".
- **`VERSE_MAP` giữ ở phía hiểu ý.** Người chơi tự gõ "St 2,15" vẫn nhận lộ trình có nghĩa thay vì lộ trình rỗng; không chữ nào trên trang, thẻ chia sẻ hay huy hiệu nhắc lại mã câu, tên sách hay lời trích. Chỉ còn chính câu người chơi gõ ở dòng "Dành cho: …". Thêm `st 2,15` → chăm sóc thế giới, `ga 13,34`, `ga 15,12`, `lc 10,37` → thương yêu nhau. Bỏ từ khoá "nghe lời"/"obedience" (giọng răn dạy).
- **Trục mới `care` (chăm sóc thế giới):** môi trường, trồng cây, động vật, đại dương, khí hậu, Trái Đất, sức khoẻ… Trục **`citizenScience`**: protein, Foldit, Eterna, Phylo, khoa học công dân. Trục bạn bè/chia sẻ/tử tế thêm "thương yêu", "giúp bạn", "chơi cùng", "người thân", "ông bà", "bố mẹ"…
- **Khoa học, không nói quá:** mục tiêu về khoa học/vũ trụ thì chặng 2 mở đầu bằng **Gấp chuỗi**. Mục tiêu về khoa học hoặc chăm sóc thế giới thì có thẻ "Muốn góp sức cho khoa học thật?" ghi rõ game học của Game9K là mô hình đơn giản, chưa dùng cho nghiên cứu; chỉ Foldit, Eterna, Phylo (link ngoài) là khoa học công dân thật.
- **Thương yêu nhau bằng việc làm:** mục tiêu về gia đình/bạn bè thì chặng 3 là game **hai người chơi chung một máy** (kệ `TOGETHER_IDS`). Sau khi xong một chặng, thanh chặng có nút **"👥 Chơi cùng người thân"**: chặng đó hiện nhãn "Đã chơi cùng nhau". Không bắt buộc, không chặn chặng sau.
- **Tiến độ tính bằng việc làm:** bản ghi lộ trình thêm trường tuỳ chọn `together` (các chặng chơi cùng ai đó), đồng bộ qua `plan_stage_done` với `props.together = true` (không cần migration). Huy hiệu mới **"Người chăm sóc thế giới"** (3 lộ trình trục chăm sóc) và **"Chơi cùng nhau"** (3 chặng chơi cùng người thân/bạn bè). Không câu hỏi, không chấm điểm đức tin.
- **Nối phần có sẵn:** hộp "Làm cùng nhau" có link **Nhóm gia đình** (`/family`), **Hành trình Hệ Mặt Trời** (`/journey`, khi mục tiêu về khoa học/chăm sóc) và **Mùa Giáng Sinh** (`/events/christmas-season`, trong thời gian băng rôn mùa hiện, theo `bannerVisible`).
- **Không dark pattern:** thanh chặng không đếm giờ, không chuỗi ngày, không tự mở game kế; thêm nút ✕ để ẩn thanh trên trang đó. Lộ trình vẫn tất định.
- **Lọc an toàn:** `planCatalogue()` chỉ lấy kho tuyển chọn, bỏ game đã gỡ (bài, mạt chược, cờ bạc), game quản trị ẩn/gỡ, game 16+ theo mức sàn hoặc xếp hạng quản trị.

Test: `tests/player/game-plan-mission.test.ts`.

## 3. Đề xuất lớn chưa làm

1. **Chơi lộ trình cùng nhóm:** gửi lộ trình vào Nhóm gia đình, mỗi thành viên đánh dấu chặng của mình, nhóm thấy "cả nhà đã đi 2/3". Cần bảng hoặc sự kiện nhóm mới, nên để phiên riêng.
2. **Thanh chặng không đè lúc chơi (P2):** thanh vẫn cố định ở đáy màn hình `/play`, che một dải nhỏ dưới khung game trên điện thoại (đã thu gọn và có nút ẩn). Cách gọn hơn là đặt thanh ngay dưới các nút của khung game trong `play-game-frame.tsx`; chưa làm vì nhánh bảng xếp hạng đang sửa file đó.
3. **Kho thiếu game chăm sóc thế giới:** trục `care` hiện chọn game ghép hình động vật, đại dương, chăm sóc thú cưng. Nên tuyển thêm game môi trường, phân loại rác, trồng cây có chất lượng tốt, qua skill `game9k-own-game-quality` nếu tự làm.
4. **Chat Chíp không dựng lộ trình trong khung chat:** Chíp đưa người chơi sang `/search`, ở đó lộ trình hiện đúng. Có thể cho Chíp trả thẳng thẻ "3 chặng" khi câu hỏi là một mục tiêu.
