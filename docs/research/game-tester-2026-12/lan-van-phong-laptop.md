# Báo cáo Game Tester: Lan, 27 tuổi, dân văn phòng (laptop + iPhone)

Ngày kiểm: 17/12/2026, khoảng 13h–14h giờ Việt Nam (sự kiện Giáng Sinh còn khoảng 10 giờ nữa mới mở).
Trang: https://game9khub.vercel.app. Chưa đăng nhập, không gửi form, không bấm "Thách bạn" hay "Chia sẻ".
Công cụ: Playwright Chromium. Laptop 1440×900; iPhone giả lập 390×844 (isMobile, hasTouch, UA Safari iOS). Không có WebKit thật.
Ảnh và script nằm ở `/tmp/claude-0/s/861279657992/scratchpad/tester-lan/`. Đây là thư mục tạm, có thể bị xóa. Tên ảnh ghi trong ngoặc.

Quy ước: **[QS]** = quan sát trực tiếp (có ảnh hoặc chữ lấy từ trang). **[SĐ]** = suy đoán theo vai Lan, chưa có số liệu.

> Lưu ý môi trường: proxy của phiên kiểm chặn `www.htmlgames.com`, `images.igdb.com`, các host `*.gamepix.com`, `www.googletagmanager.com` và `cdn.iubenda.com`. Vì vậy một số ảnh bìa bị trống và các game GamePix không chạy được. Đây là lỗi của môi trường kiểm, **không tính là lỗi của trang**.

---

## 1. Tóm tắt

1. **Điểm hào hứng chung: 6/10.** Bốn game Game9K tự làm (lật thẻ, tính nhẩm, chạm nhanh, 2048) rất đúng ý Lan: vào là chơi, 45–60 giây một lượt. Thẻ kết quả rõ ràng ("Kỷ lục mới! +10 so với kỷ lục cũ"), có Chơi lại, Chơi tiếp và Thách bạn. [QS]
2. Nhưng các game đó **bị chìm**: trên laptop, màn đầu tiên toàn game ngoài (Cut the Rope 2, TenTrix…) không có điểm, không thách được. Hàng "Giải trí 5 phút" nằm sâu bên dưới. [QS lap-home.png, lap-home-full.png]
3. Trang Giáng Sinh đẹp, có lịch 14 hộp quà, nhưng **chưa có gì để làm trước giờ mở**. Bảng nhóm bạn phải đăng nhập mới xem. Huy hiệu là phần thưởng duy nhất. [QS lap-xmas-full.png]
4. Trang cá nhân của khách (/me/skills, /me/challenges) chủ yếu là trạng thái trống. /me/recap báo "0 kỷ lục mới" ngay sau khi thẻ kết quả vừa báo "Kỷ lục đầu tiên". [QS]
5. **Lan có giới thiệu cho đồng nghiệp không? Có, nhưng chỉ khi gửi thẳng link game Tính nhẩm 60 giây hoặc Lật thẻ kèm điểm** ("thử phá 4.145 của tớ"). Lan sẽ không giới thiệu cả trang chủ, vì trang chủ trông như một kho game tổng hợp giống nhiều trang khác, chưa thấy gì riêng của Game9K. [SĐ]

---

## 2. Bảng từng trang

Thời gian tải là thời gian tới sự kiện `load`, đo từ máy chủ qua proxy, không phải 4G thật.

| Trang | Hào hứng (1–10) | Lan thích | Lan chán | Lỗi / điểm lạ (ảnh) | Tải |
|---|---|---|---|---|---|
| `/` laptop | 6 | Hàng chip thể loại, hero lớn, hàng "Hai người chơi chung một máy", "Giải trí 5 phút". Có hàng "Chơi tiếp" sau khi đã chơi. [QS] | Nội dung chỉ rộng ~1216px, hai bên trắng 112px. Mọi hàng là carousel phải bấm ‹ ›, mỗi lần chỉ thấy 5–6 thẻ, không dày như lưới Poki. Game có điểm/thách nằm tận hàng thứ 5. Hàng "Chơi tiếp" sau khi chơi lại nằm dưới khối Giáng Sinh, ngoài màn đầu. Khối "Game đáng chờ (Sắp ra mắt)" toàn game PC/console (Squadron 42, The Wolf Among Us 2…) không chơi được, trái với "một chạm là chơi". [QS lap-home.png, lap-home-full.png, lap-after-home.png] | Sau khi có XP, chip "Cấp độ 1 / 7 XP" chiếm chỗ nên ô tìm kiếm chỉ còn hiện "Tìm gar" (chữ bị cắt) (lap-after-home.png). Dưới thẻ "Kidbash: Super Legend" có số "0" lơ lửng (lap-home-full.png). | 1,15 s |
| `/` iPhone | 7 | Gọn, một cột, hero + 4 ô, không cuộn ngang (scrollWidth = 390). [QS ip-home.png] | Màn đầu vẫn là game ngoài. Nút robot "Hỏi Chip" che góc thẻ game. [QS] | – | 1,20 s |
| `/events` | 6 | Banner tuyết rơi đẹp, có nút "Tắt tuyết rơi", có lịch Tết Đinh Mùi 2027 (còn 44 ngày). [QS lap-events.png] | Chỉ có 2 sự kiện. Không nói rõ được gì ngoài "huy hiệu". | "CÒN 1 NGÀY NỮA BẮT ĐẦU" đi cùng "Bắt đầu sau 10:33:30": hai con số không khớp nhau. | 0,61 s |
| `/events/christmas-2026` | 5 | Lịch 14 hộp quà xen đỏ/xanh, cách tính điểm minh bạch ("+100 hoàn thành thử thách ngày, +10/lượt, tối đa +50"), "không cá cược". [QS lap-xmas-full.png] | Trên laptop chỉ là cột 832px giữa màn, hai bên trống ~300px. Trang không liệt kê game nào của sự kiện, cũng không cho "chơi thử ngay". Bảng nhóm bạn chỉ có dòng "Đăng nhập để xem". Phần thưởng chỉ là một huy hiệu, phải 10/14 ngày mới nhận. [QS] | Giống trên (1 ngày ↔ 10 giờ). | 0,55 s (iPhone 0,24 s) |
| `/play/g9k-memory-match` | 8 | 3 bàn tăng dần, ~50 s một lượt. Thẻ kết quả: "ĐIỂM LƯỢT NÀY 4.145 / KỶ LỤC CÁ NHÂN 4.145 / Kỷ lục đầu tiên". Lượt 2 được 4.115, thẻ hiện kỷ lục 4.145. [QS lap-modal-g9k-memory-match-r1.png, -r2.png] | Lượt 2 thua kỷ lục 30 điểm mà thẻ không nhắc "còn thiếu 30 điểm". "Chơi tiếp" gợi ý BattleBox (không rõ có phải game trí nhớ). [QS/SĐ] | Khung thông tin ghi "Game9K, game chạy từ máy chủ của nhà phát hành" cho game do chính Game9K làm, câu này tự mâu thuẫn (lap-play-g9k-memory-match.png). | 1,13 s |
| `/play/g9k-mental-math` | 8 | Đúng gu Lan. Có chuỗi ×5, sai bị trừ 3 giây. Lượt 2 hiện "Kỷ lục mới! +10 so với kỷ lục cũ" (lap-modal-g9k-mental-math-r2.png). Trên iPhone các nút đáp án to, dễ bấm (ip-mm-result.png). | Không có bảng xếp hạng chung hay "bạn hơn X% người chơi", nên một con số 420 không có ý nghĩa gì để khoe. [QS] | – | 0,61 s (iPhone 0,21 s) |
| `/play/g9k-quick-tap` | 7 | 45 s, có "+80" bay lên, có bẫy ✕ đỏ. [QS] | "Chơi tiếp: Ant Colony" không cùng kiểu phản xạ. [SĐ] | – | 0,39 s |
| `/play/g9k-2048` | 6 | Có nút "Kết thúc lượt" để chốt điểm. [QS] | Cổ điển, chưa có gì mới. Đồng nghiệp chơi 2048 ở chỗ khác rồi. [SĐ] | – | 0,59 s |
| `/play/g9k-xe-ui-tuyet` | 6 | Hình đẹp, có 4 nhân vật, có bảng điểm với 3 "phi công máy", có trùm Oni-Dozer, nâng cấp lưỡi ủi. Hợp mùa đông. [QS ip-play-xe.png, lap-xe-playing.png] | Ngoài chế độ toàn màn hình, HUD phủ gần nửa khung chơi: bảng điểm, thanh nâng cấp, 4 nút góc. Chữ "Cực quang" chồng lên đồng hồ "2:38". Cần học phím (1, 2, Space, E, N, Q, H, I, M), nặng so với giờ nghỉ trưa. [QS lap-xe-playing.png] | Chồng chữ trên HUD (lap-xe-playing.png). | 1,47 s (iPhone 1,06 s) |
| Phím tắt F / N | 7 | F bật toàn màn hình thật, có nút ✕ "Thoát toàn màn hình". N chuyển sang game "Chơi tiếp" (mental-math → kobadoo-flags). [QS lap-key-F.png] | Khi đã bấm vào khung game thì F/N không còn tác dụng, vì phím đi vào game. Trang có ghi chú điều này nhưng người chơi vẫn dễ nhầm. [QS] | – | – |
| Thẻ kết quả (cả 4 game) | 8 | Hiện sau ~0,2 s. Thứ tự hợp lý: Chơi lại (to nhất) → Chơi tiếp (có ảnh) → Thách bạn / Chia sẻ. Có XP, "🔥 Chuỗi 1 ngày". Nhắc đăng nhập một lần, có nút "Để sau". [QS] | "Chơi lại" tải lại cả game rồi bắt bấm "Bắt đầu" thêm lần nữa, tức 2 lần bấm mới chơi tiếp được. XP rất nhỏ (+7 khi có kỷ lục, +2 khi không) và không nói XP để làm gì. [QS] | – | – |
| `/me/time` | 5 | Sau một lượt chơi, cập nhật ngay "Hôm nay 1 phút – Chạm nhanh 1 phút", có biểu đồ 7 ngày. [QS] | Thiên về công cụ của phụ huynh. Lan không cần trang này. [SĐ] | – | 0,76 s |
| `/me/recap` | 5 | Có "Năm 2026 của bạn", "kịp khoe trong dịp Tết", có ảnh chia sẻ. [QS lap-after-me-recap.png] | Khung xem trước ảnh chia sẻ là một ô xám trống (có thể do chưa tạo ảnh). [QS/SĐ] | **"0 kỷ lục mới" ngay sau khi vừa lập kỷ lục đầu tiên** (lap-after-me-recap.png). | 0,57 s |
| `/me/challenges` | 3 | Có nút "Chơi một game ngay". | Khách chỉ thấy câu "Chưa có thách đấu nào". [QS] | – | 0,60 s |
| `/me/skills` | 3 | Ý tưởng hay: thang 0–100 so với mọi người, "không có điểm tổng". | 6 biểu đồ trống. Điểm "tính mỗi đêm, khi chơi ít nhất 3 lượt", nên chơi xong không thấy gì ngay. Vẫn trống sau 1 lượt chơi. [QS lap-me-skills.png] | – | 0,52 s |
| `/game/cut-the-rope-2` (chi tiết) | 3 | Có điểm đánh giá, thể loại, nhà phát triển. | **Không có nút chơi game này.** Link "Chơi ngay" duy nhất là menu `/play` chung, dù `/play/cut-the-rope-2` có tồn tại. Phần tóm tắt và cốt truyện để nguyên tiếng Anh. Phần "Nền tảng: Android, PC, iOS" làm Lan tưởng phải tải app. [QS lap-detail-cut-the-rope-2.png] | Không có đường từ trang chi tiết sang chơi, người chơi bị kẹt. Ảnh bị trống là do proxy chặn IGDB. | 0,52–1,04 s |
| `/game/kidbash-super-legend` | 2 | – | Game ra mắt 2027 trên Xbox/PS5/PC, không chơi được trên Game9K. Lan không hiểu nó ở đây để làm gì. [QS] | – | 1,04 s |
| `/games?category=quiz` | 6 | 19 game, có 3 cách sắp xếp (Chất lượng / Mới nhất / Nhiều người chơi tuần này), lưới 6 cột dùng tốt màn rộng. [QS lap-quiz.png] | Trộn game trẻ em ("My First 100 Words", "Alphabet Writing for Kids", "Bee English") với Sudoku/Kakuro của người lớn, không có bộ lọc độ tuổi. [QS] | Ảnh bìa trống (do proxy chặn htmlgames.com). | 1,21 s |
| `/games?category=memory` | 5 | Game Lật thẻ của Game9K đứng đầu. | Chỉ có 9 game, ít với người thích trí nhớ. [QS] | Như trên. | 0,77 s |

---

## 3. Vòng "chơi → kết quả → khoe/thách → chơi tiếp"

**Phần chạy tốt [QS]:**
- Chơi → kết quả: rất nhanh (thẻ hiện ~0,2 s sau khi hết lượt), chữ rõ, có kỷ lục và chênh lệch so với kỷ lục cũ.
- Kết quả → chơi tiếp: có "Chơi tiếp <game>" kèm ảnh, phím N, và hàng "Chơi tiếp" trên trang chủ sau khi đã chơi.
- Có chuỗi ngày 🔥 và XP/cấp độ trên thanh đầu trang.

**Chỗ đứt:**
1. **Khoe không có ngữ cảnh.** Điểm 420 hay 4.145 chỉ có ý nghĩa với chính Lan. Không có "top X% hôm nay" hay "bảng tuần của game này", nên đồng nghiệp nhận link không biết điểm đó cao hay thấp. [QS: thẻ kết quả không có thông tin này. SĐ: đây là lý do Lan ít bấm Thách]
2. **Thua kỷ lục thì im lặng.** Lượt 4.115 so với kỷ lục 4.145, thẻ không nói "chỉ thiếu 30 điểm!". Đây là khoảnh khắc dễ kéo người chơi thêm một lượt nhất nhưng đang bị bỏ phí. [QS lap-modal-g9k-memory-match-r2.png]
3. **"Chơi lại" tốn 2 lần bấm** (tải lại iframe rồi phải bấm "Bắt đầu" lần nữa). [QS]
4. **Thách bạn là ngõ cụt với khách.** Trang /me/challenges trống, bảng nhóm bạn Giáng Sinh phải đăng nhập. Lan chưa được thấy trước thách đấu trông thế nào trước khi quyết định tạo tài khoản. [QS]
5. **XP không có mục đích.** +2/+7 XP, Cấp độ 1→2 sau ~25 XP, nhưng không chỗ nào nói XP mở khóa gì hay liên quan gì tới sự kiện Giáng Sinh. [QS: không thấy chữ giải thích nào. SĐ: Lan sẽ bỏ qua XP]
6. **Hai trang lệch số liệu:** thẻ kết quả báo kỷ lục, nhưng /me/recap báo "0 kỷ lục mới". [QS]
7. **Trang chi tiết `/game/...` là ngõ cụt**, không có nút chơi game đó. [QS]

Kết luận [SĐ]: vòng lặp **chơi lại một mình** đang tốt (khoảng 3 lượt mỗi giờ nghỉ). Vòng **khoe/thách để kéo người mới** còn yếu, vì con số khoe ra không mang nghĩa gì với người nhận.

---

## 4. Top 10 việc cần làm, xếp theo tác động

1. **Đưa game có điểm/thách (G9K) lên màn đầu trên laptop.** Ví dụ thay một ô trong hero bằng "Thử thách 60 giây hôm nay: Tính nhẩm, kỷ lục của bạn: –". Đây là thứ duy nhất khác biệt so với các portal khác. [QS: hiện nằm ở hàng thứ 5]
2. **Cho con số có ngữ cảnh:** trên thẻ kết quả thêm "Bạn hơn 72% người chơi hôm nay" hoặc bảng top 10 của game trong tuần. Khi thua kỷ lục thì hiện "Còn 30 điểm nữa là phá kỷ lục".
3. **Sửa trang chi tiết `/game/<slug>`:** game nào chơi được thì có nút "Chơi ngay" to dẫn tới `/play/<slug>`. Tóm tắt phải dịch tiếng Việt. Bỏ khối "Game đáng chờ (PC/console)" khỏi trang chủ, hoặc ít nhất ra khỏi luồng chính.
4. **Sự kiện Giáng Sinh phải có việc làm ngay:** liệt kê game của từng ngày (ít nhất ngày 18/12), cho "chơi thử" trước giờ mở, hiện bảng toàn server dạng ẩn danh cho khách (không chỉ "Đăng nhập để xem").
5. **"Chơi lại" bắt đầu luôn**, không cần bấm "Bắt đầu" lần hai.
6. **Nối XP với mùa:** "XP Giáng Sinh" hiện trên trang sự kiện, các mốc 100/300/500 XP mở khung avatar, hiệu ứng tuyết hay nhãn tên. Nói rõ XP dùng làm gì ngay trên chip XP.
7. **Sửa lỗi hiển thị:** ô tìm kiếm bị cắt "Tìm gar" khi có chip XP ở 1440px. Câu "Còn 1 ngày" mâu thuẫn với "10 giờ". Câu "game chạy từ máy chủ của nhà phát hành" sai với game Game9K tự làm. Số "0" lạc dưới thẻ Kidbash. /me/recap "0 kỷ lục mới".
8. **Tận dụng màn rộng:** trang chủ trên ≥1280px nên có lưới dày (8–10 cột) thay cho carousel phải bấm ‹ ›. Trang sự kiện và /me/* thêm cột phụ (game của ngày, bảng xếp hạng) thay vì để trắng 300px mỗi bên.
9. **Trạng thái trống có ích hơn:** /me/skills sau lượt đầu nên hiện ngay "điểm tạm" hoặc "còn 2 lượt nữa là có điểm Trí nhớ". /me/challenges cho khách xem một thách đấu mẫu.
10. **Gợi ý "Chơi tiếp" theo đúng kiểu:** Chạm nhanh → game phản xạ, Lật thẻ → game trí nhớ. Danh mục Đố vui nên tách hoặc lọc game trẻ em (My First 100 Words, Alphabet…) khỏi game người lớn.

---

## 5. Ý kiến về game theo mùa và các xu hướng

**Game theo mùa (Giáng Sinh, XP theo mùa, huy hiệu)** [SĐ, dựa trên những gì quan sát được]
- **Nên làm, và đây là hướng đúng để Game9K khác các portal khác.** Lịch 14 ngày "mỗi ngày một game", kèm luật không cá cược, rất hợp với dân văn phòng: mỗi trưa có một lý do để mở trang.
- Nhưng hiện tại mới chỉ có **vỏ** (lịch, huy hiệu). Để Lan quay lại 10/14 ngày cần thêm:
  - **Bảng xếp hạng theo mùa nhìn được mà không cần đăng nhập**, kèm bảng "nhóm công ty" tạo bằng một link mời (đúng nhu cầu "khoe với đồng nghiệp").
  - **XP mùa có trần mỗi ngày** (đang có: +50/ngày từ lượt chơi), cộng phần thưởng **có thể nhìn thấy**: khung avatar, tên gắn sao, ảnh tổng kết mùa để khoe. Một huy hiệu khóa sau 10 ngày là quá xa với người chơi mới.
  - **Game ngày nào cũng phải là game có điểm** (game G9K hoặc game dùng SDK của Game9K). Nếu game của ngày là game ngoài không báo điểm thì "+100 điểm hoàn thành thử thách" không có cảm giác thi đấu.
- Về việc "làm chủ soái phong trào game theo mùa, thành chuẩn mới": hướng này hợp lý nếu **SDK g9k.js** (đã có, tự đổi gameplayStart/Stop của Poki/CrazyGames thành lượt chơi) được mời các studio dùng để game của họ vào được mùa. Như vậy Game9K làm đúng vai portal: chọn lọc và cổ vũ, không phải tự làm nhiều game. [QS: đọc chú thích trong `/g/g9k.js`. SĐ: tác động]
- **Xe ủi tuyết** là game mùa mẫu khá đẹp, nhưng với Lan thì nặng (nhiều phím, HUD dày). Game mùa mẫu cho dân văn phòng nên là loại **1 nút, 60 giây**, ví dụ "Gói quà nhanh" hay "Lật thẻ Giáng Sinh". [SĐ]

**3D nhẹ** [SĐ]: Lan không chọn game vì 3D. Lan chọn vì "vào là chơi, 1 phút, có điểm để khoe". 3D chỉ nên dùng khi tải nhanh (<2 s, như hiện tại) và không đẩy game 2D tốt xuống dưới. Không nên chạy theo 3D chỉ vì trend.

**Chơi chung nhiều người** [SĐ]: dạng hấp dẫn nhất với Lan là **bất đồng bộ** (cùng một bàn chơi trong ngày, so điểm trong nhóm công ty). Dạng thời gian thực thì giờ nghỉ trưa khó hẹn nhau. Game9K đã có hàng "Hai người chơi chung một máy" và "Chơi cùng bạn", nên tiếp theo là "phòng nhóm công ty" cho mùa sự kiện.

**AI** [SĐ]: chỉ nên dùng ở chỗ người chơi được lợi ngay: "Hỏi Chip chơi gì" (đã có, chưa thử) gợi ý theo kiểu game vừa chơi, hoặc câu đố mới mỗi ngày cho game Đố vui. Không nên quảng cáo "game AI" như một nhãn mác. Đồng nghiệp của Lan quan tâm game có vui không, không quan tâm game có dùng AI hay không.

---

## 6. Những gì không kiểm được

- **Game ngoài** (GamePix, htmlgames.com) và ảnh bìa từ IGDB/htmlgames bị proxy của môi trường kiểm chặn, nên không chơi và không đánh giá hình ảnh của chúng được. Các ô trắng trong ảnh chụp là do môi trường, không phải lỗi trang.
- Đăng nhập, bảng nhóm bạn, tạo link Thách bạn, trang mở link thách, ảnh chia sẻ: không kiểm vì đây là giới hạn của nhiệm vụ.
- Sự kiện Giáng Sinh khi đang chạy (mở từ 18/12): lúc kiểm thì sự kiện chưa bắt đầu.
- Safari iOS thật, Zalo/Facebook in-app, mạng 4G thật: chỉ giả lập Chromium. Thời gian tải đo từ máy chủ nên **không đại diện cho điện thoại thật**.
- "Hỏi Chip chơi gì", Ctrl+K tìm kiếm, chế độ tối, đổi ngôn ngữ: chưa thử.
- Điểm số là của bot Playwright chơi theo tốc độ người (nghĩ 0,9–1,8 s mỗi câu tính nhẩm, phản xạ ~0,4–0,6 s khi chạm), không phải người thật.
- `/game/g9k-memory-match` trả về trang "Không tìm thấy game" với mã 200. Đây là URL tôi tự đoán, trang chủ không có link tới URL này, nên không tính là lỗi.
