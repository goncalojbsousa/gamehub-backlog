# Báo cáo Game Tester: Minh, 15 tuổi, Android tầm trung

Ngày kiểm: 17/12/2026 (một ngày trước khi sự kiện Giáng Sinh 2026 mở).
Trang kiểm: https://game9khub.vercel.app, giả lập điện thoại 390×844, cảm ứng, Playwright Chromium, không đăng nhập.
Ảnh chụp và script nằm ở `/tmp/claude-0/s/861279657992/scratchpad/tester-minh/` (thư mục tạm, có thể bị dọn; tên file ảnh ghi trong bảng).

Quy ước: **[QS]** là quan sát có bằng chứng (ảnh, số đo, chữ trên trang). **[SĐ]** là suy đoán của tester, nhập vai Minh.

Lưu ý về số đo: máy chạy test là máy chủ đám mây, mạng không giới hạn, CPU không bị hãm. Số đo thời gian dưới đây **nhanh hơn** một chiếc Android tầm trung trên 4G thật. Dùng để so các trang với nhau, không dùng làm con số tuyệt đối.

---

## 1. Tóm tắt 5 dòng

1. **Điểm hào hứng tổng: 6/10.** Trang nhanh, gọn, sạch quảng cáo; game tự làm (Xe ủi tuyết 3D, 2048) chơi tốt bằng chạm và có thẻ kết quả, kỷ lục, "Kỷ lục mới! +1.396" thật sự gây muốn chơi lại.
2. Nhưng kho game chưa hợp gu Minh: không có game bắn súng (tìm "bắn súng" ra 0 game), đua xe chỉ 20 game, trợ lý Chíp gợi ý Ludo với Rắn và thang cho câu "thích đua xe với bắn nhau".
3. Tìm kiếm có lỗi nặng về niềm tin: bộ lọc có mục **"Khiêu dâm"**, hơn 100 nền tảng (PS5, Atari, đầu DVD...), và tìm "minecraft" ra 20 trang game PC không chơi được.
4. XP, cấp độ, huy hiệu đã có nhưng "chỉ so với chính bạn", chưa mở khoá được gì; lịch 14 ngày Giáng Sinh đẹp nhưng bảng nhóm bạn cần đăng nhập.
5. **Minh có quay lại ngày mai không?** Có thể, một lần, vì ô quà 18/12 vừa mở và muốn phá kỷ lục Xe ủi tuyết. Quay lại đều đặn thì chưa, vì vẫn sẽ mở Poki để tìm game bắn súng và game .io chơi với bạn [SĐ].

---

## 2. Bảng từng trang

| Trang | Điểm | Điều làm Minh thích | Điều làm chán / bỏ đi | Lỗi (ảnh) | Thời gian đo được |
|---|---|---|---|---|---|
| `/` Trang chủ | 6 | [QS] Ô "Game chọn hôm nay" to, nút "Chơi ngay" rõ; dải đèn Giáng Sinh, đếm ngược "Bắt đầu sau 10:33:22"; thẻ thử thách ngày "+20 XP". `00-home-top.png`, `02-home-seg1.png` | [QS] Trang dài 7.236 px với khoảng 16 hàng; mỗi màn chỉ thấy khoảng 2 thẻ/hàng. Nhiều game lặp lại: Cut the Rope 2, Basketball Stars, Super Candy Jewels mỗi game hiện 4 lần; Slope Racing 3D 3 lần. Hàng "Game đáng chờ (Sắp ra mắt)" toàn game PC/console (Squadron 42, The Wolf Among Us 2, LSD: Revamped...) không bấm chơi được, kèm số "0", "92" không giải thích. `02-home-seg4.png` | [QS] `/api/player/sync` trả 429 (có thể do tôi mở trang nhiều lần liên tiếp, xem mục 6). Ảnh bìa từ images.igdb.com không tải được trong môi trường test. | DOMContentLoaded 374 ms (lần đầu chưa có cache: 1.152 ms), FCP 332 ms, LCP 940 ms, load 976 ms. 28 request, khoảng 1,2 MB, JS 301 KB, 175 ảnh. |
| Chạm ô game (Cut the Rope 2 từ "Chơi ngay") | 5 | [QS] Vào trang game dưới 1 s, khung game chiếm gần hết màn hình (356×591), có nút Toàn màn hình, ↻, 🎲. | [QS] "Chơi tiếp: Princess Nail Art" sau Cut the Rope 2, không hợp con trai 15 tuổi. Phần "Tóm tắt" còn tiếng Anh. "0 đánh giá". `g-ctr2-b.png` | [QS] Game GamePix không tải được vì proxy test chặn (mục 6). Màn chờ GamePix hiện tên "TenTrix" dù đang mở Cut the Rope 2 và Slope Racing 3D; **có thể** chỉ do API GamePix bị chặn, cần kiểm trên điện thoại thật. `g-ctr2-b.png`, `g-slope-racing-3d-b.png` | DCL 608 ms, LCP 968 ms. |
| `/play` Sảnh chơi ngay | 6 | [QS] Dòng "305 game miễn phí chọn từ hơn 20.000 game... Không có cờ bạc hay game bài" rõ ràng; ô tìm, nút "Chơi ngẫu nhiên", chip thể loại có đếm số. `pg-lobby-0.png` | [QS] Không có chip "Bắn súng", ".io", "2 người", "Nhiều người chơi". Slope Racing 3D nằm ở Arcade chứ không ở Đua xe. Tiêu đề tab tiếng Anh "Instant-play arcade". | Không thấy lỗi giao diện. | DCL 709 ms, LCP 1.604 ms (chậm nhất trong các trang đã đo). |
| `/games?category=racing` | 5 | [QS] Lưới 2 cột ảnh đẹp, có sắp xếp Chất lượng / Mới nhất / Nhiều người chơi tuần này, nhãn 12+. `pg-racing-0.png` | [QS] Chỉ 20 game, hết trong một trang. Mục cuối "campus 3D 4.0.0", mô tả "campus 3D 4.0.0 đua xe", chạy từ một tên miền vercel.app riêng: trông như bản thử nghiệm lọt vào kho. `campus.png` | [QS] Ảnh bìa "campus 3D 4.0.0" lấy từ sketchupbox.com (bị chặn trong test). | DCL 479 ms, LCP 620 ms. |
| `/games?category=puzzle` | 6 | [QS] 36 game, nhiều lựa chọn. | [SĐ] Minh không phải khách chính của trang này; giải đố nhiều mà game hành động ít. | [QS] Nhiều ảnh bìa từ htmlgames.com không tải được trong test. | DCL 542 ms, LCP 648 ms. |
| `/search` "đua xe" | 6 | [QS] 24 kết quả hợp lý (MR RACER, Racing Ball 3D, Ramp Racing...). | [QS] Phải bấm "Tìm"; gõ xong chưa ra gợi ý ngay như Poki. `s-1.png` | | Ra kết quả khoảng 2,4 s sau khi bấm Tìm. DCL 854–985 ms. |
| `/search` "game 2 người" | 7 | [QS] Ra đúng: Football Masters, 12 MiniBattles, Head Soccer, Chess Master 3D... | [QS] Có game lặp hai lần trong danh sách (Chess Master 3D, Ludo Legend). | | ~2,4 s |
| `/search` "game nhẹ" | 3 | | [QS] 11 kết quả chỉ vì tên có chữ "Game" (Nut Sort Color Puzzle Game, Pilot Life - Flight Game 3D, Cake Shop... cooking Game). Không hiểu "nhẹ". | | ~2,4 s |
| `/search` "bắn súng", "minecraft" | 2 | | [QS] "bắn súng": "Đã tìm xong, chưa có game nào khớp". "minecraft": 20 kết quả toàn trang thông tin game PC (`/game/minecraft--1`, DLC, Add-On...), không chơi được, có mục trùng (Caves & Cliffs Part II hiện 2 lần). `s2-5-c0.png`, `s2-5-c1.png`, `s2-5-c2.png` | [QS] **Bộ lọc tìm kiếm có mục "Khiêu dâm"** ở phần Chủ đề, cùng "Kinh dị", "Chiến tranh", và hơn 100 nền tảng (PS5, Xbox, Atari 2600, Đầu DVD, PDP-11...). Trái với lời hứa "cả nhà cùng chơi". `s5-chude-kd.png`, `s4-filter-kd.png` | ~2,9–3,9 s |
| Chatbot "Hỏi Chíp chơi gì" | 5 | [QS] Nút tròn 58×58 dễ chạm, mở nhanh, ô nhập cỡ chữ 16 px (không bị phóng to trên iPhone). Câu "game đua xe kịch tính" ra 6 game đua xe trong 850 ms, có nút ▶. `chip-2.png` | [QS] Câu tự nhiên của Minh "Em 15 tuổi, thích đua xe với bắn nhau, có game nào chơi trên điện thoại không?" bị hiểu thành "Hai người một máy", gợi ý Racing Ball 3D, **Ludo Legend, Snakes and Ladders**. `chip-1.png` | Hiểu sai ý (chữ "với" bị đọc thành "chơi cùng ai"). Không nói "chưa có game bắn súng". | Trả lời dưới 1 s. |
| `/play/slope-racing-3d` (nhà phát hành) | không chấm (game không tải được) | [QS] Sau đúng 180 s hiện nút nhỏ "Xong lượt?" ở góc khung game, không che game. `slope-xong.png` | [QS] "Xong lượt?" vẫn hiện dù game chưa hề tải (chỉ đếm thời gian mở trang). Người chơi treo máy có thể bấm để lấy XP [SĐ]. | Game không tải được trong test (mục 6). | DCL 488 ms, LCP 740 ms. |
| `/play/g9k-xe-ui-tuyet` (Game9K tự làm, 3D) | **8** | [QS] Màn chọn nhân vật (cáo, gấu, thỏ, ếch), đồ hoạ 3D kiểu hoạt hình đẹp, có trùm "Oni-Dozer 2031 máu", vệt đường ủi xanh trên tuyết, nâng cấp Lưỡi ủi / Tốc độ / Ném. Điều khiển bằng cần gạt ảo góc phải chạy tốt bằng chạm. Toàn màn hình chiếm đủ 390×844, nút ✕ rõ. Thẻ kết quả: điểm, kỷ lục, +7 XP, Chuỗi 1 ngày, Chơi lại, Chơi tiếp, Thách bạn, Chia sẻ. `g-g9k-xe-ui-tuyet-b.png`, `p-snow3-end.png`, `fs-snow.png`, `p-snow2-end.png` | [QS] Một lượt dài 3 phút; sau 36 s mới dọn 2% trên mục tiêu 90% nên khó thấy tiến bộ. Lượt 1 tôi chạm sai chỗ (không chạm vào cần gạt) được 0 điểm mà thẻ vẫn ghi "Kỷ lục đầu tiên của bạn ở game này" và +7 XP. `p-snow-end.png`. Hàng nâng cấp dưới cùng bị cắt mép phải. "Chơi tiếp: mySolar" không liên quan. | Thẻ khen kỷ lục 0 điểm. Cần gạt không hiện chỗ chạm đầu tiên, không có hướng dẫn "kéo ở đây" [SĐ: người mới dễ bối rối như tôi ở lượt 1]. | Khung game tải xong 1,45–1,8 s; nút "Bắt đầu" bấm được ở 1,6–2,9 s từ lúc mở trang. Lượt 2: 832 điểm. |
| `/play/g9k-2048` | 7 | [QS] Màn mở đầu tiếng Việt rõ ("Vuốt hoặc dùng phím mũi tên..."), vuốt mượt. Lượt 2 trong cùng phiên: "**Kỷ lục mới!** +1.396 so với kỷ lục cũ". Sau lượt 2 mới mời đăng nhập, có nút "Để sau", không ép. `p-m2048b-2.png`, `two-r2.png` | [QS] Thumbnail các game tự làm (2048, Tính nhẩm 60 giây, Lật thẻ) là khối tím phẳng, trông như ứng dụng học tập hơn là game. `02-home-seg2.png` | [QS] Vuốt lên trên khung game **trước khi** bấm "Bắt đầu" làm cuộn cả trang, khung game trôi khỏi màn hình. `p-m2048-end.png` | DCL 193 ms, LCP 436 ms, khung game tải xong khoảng 1–1,8 s. Lượt hết sau khoảng 38 s vuốt ngẫu nhiên. |
| `/daily` Thử thách hôm nay | 5 | [QS] Một mục tiêu đơn giản "Chơi 3 lượt mySolar, +20 XP", vòng 7 ngày, bảng cách kiếm XP rõ, nhắc lúc 19:00 không email. `pg-daily-0.png` | [QS] mySolar không phải game Minh sẽ chọn. Chơi 3 lượt một game không có SDK nghĩa là 3 lần "Xong lượt?" cách nhau 3 phút, tức khoảng 9 phút [SĐ]. Mục "Cấp độ & huy hiệu" ở cuối trang chỉ là một liên kết. | | DCL 293 ms, LCP 1.220 ms. |
| `/events`, `/events/christmas-2026` | 7 | [QS] Cảnh đêm Noel có tuyết rơi (có nút tắt), lịch 14 hộp quà đỏ/xanh, "Hoàn thành 10 ngày nhận huy hiệu Giáng Sinh 2026", cách tính điểm rõ (+100/ngày, +10/lượt tối đa +50), đã báo trước Tết Đinh Mùi 2027. `xmas-0.png`, `ev-0.png`, `ev-1.png` | [QS] "Bảng nhóm bạn: Đăng nhập để xem". Danh sách game Giáng Sinh có cả Hockey Hero, Super Candy Jewels, Cut The Rope (không phải game Noel) mà **thiếu Xe ủi tuyết**, game mùa đông 3D của chính Game9K. | | DCL 168–358 ms, LCP 192–416 ms (nhanh nhất). |
| `/play/random` | 4 | [QS] Bấm là vào ngay một game. | [QS] 3 lần thử ra Math Fight Club, Hidden Basketball, Diamond Painting by Number: ngẫu nhiên hoàn toàn, không theo gu người chơi. `random-0.png` | | Chuyển hướng + DCL khoảng 750–800 ms. |

---

## 3. So với Poki / CrazyGames (theo những gì thấy trên Game9K)

Phần này chỉ so dựa trên những gì tôi thấy trên Game9K và hiểu biết chung về cách hai trang kia trình bày; không có số liệu đo trên Poki/CrazyGames.

**Game9K hơn:**
- [QS] Không thấy quảng cáo nào trên các trang đã mở; trang tải nhanh (đa số LCP dưới 1 s trong test).
- [QS] Thẻ kết quả sau lượt với kỷ lục, "+1.396 so với kỷ lục cũ", XP, chuỗi ngày, Chơi lại, Chơi tiếp: đây là thứ một cổng game thông thường không có cho game nhúng.
- [QS] Lịch sự kiện 14 ngày theo mùa, có huy hiệu; trang tiếng Việt; lời hứa "không cờ bạc, không game bài, không cá cược" nói rõ.
- [QS] Game tự làm Xe ủi tuyết có chất riêng (nhân vật, trùm, nâng cấp), không phải bản sao.

**Game9K kém:**
- [QS] Kho nhỏ và lệch: 305 game, đua xe 20, không có bắn súng, không có mục .io / nhiều người chơi online. [SĐ] Với Minh, đây là lý do chính để vẫn mở Poki.
- [QS] Trên điện thoại chỉ thấy khoảng 2 thẻ mỗi hàng ngang, trang chủ rất dài và lặp game; [SĐ] Poki cho thấy nhiều ô nhỏ hơn trên một màn, lướt nhanh hơn.
- [QS] Tìm kiếm trộn kho game chơi được với danh mục game PC/console (IGDB): kết quả không chơi được, bộ lọc nền tảng và chủ đề không liên quan, có mục "Khiêu dâm".
- [QS] Game bấm vào nằm dưới header và tiêu đề (khung game bắt đầu ở y = 202 px); phải bấm "Toàn màn hình" mới chơi trọn.
- [QS] Gợi ý "Chơi tiếp" chưa hợp gu (Cut the Rope 2 sang Princess Nail Art).

---

## 4. Top 10 việc cần bổ sung/sửa (xếp theo tác động tới việc Minh quay lại)

1. **Bỏ danh mục IGDB khỏi tìm kiếm và trang chủ**: bỏ bộ lọc Chủ đề "Khiêu dâm", danh sách 100+ nền tảng, kết quả `/game/...` không chơi được, hàng "Game đáng chờ (Sắp ra mắt)". Một chạm phải ra game chơi được.
2. **Bổ sung thể loại hành động cho tuổi teen**: bắn súng phù hợp lứa tuổi (bắn bóng, bắn vũ trụ, tower defense), .io, đua xe nhiều hơn. Kiểm tra chéo "bắn súng" phải ra ít nhất vài game.
3. **Chip và ô tìm hiểu câu nhiều ý** ("đua xe với bắn nhau") thành hai thể loại, và nói thật "chưa có game bắn súng, thử X" thay vì gợi ý Ludo. "game nhẹ" phải hiểu là dung lượng/độ nặng, không phải chữ "Game" trong tên.
4. **Đưa Xe ủi tuyết vào sự kiện Giáng Sinh** (ngày mở đầu hoặc ngày 24–25/12) và bỏ các game không mang chủ đề Noel khỏi danh sách Noel.
5. **Bảng xếp hạng nhóm bạn xem được không cần đăng nhập** (ít nhất xem bảng chung hoặc bảng của người gửi link Thách bạn). Với tuổi 15, so điểm với bạn là động lực chính; "chỉ so với chính bạn" chưa đủ [SĐ].
6. **XP phải mở khoá được thứ gì đó nhìn thấy**: khung avatar, màu tên, skin nhân vật trong Xe ủi tuyết (cáo/gấu/thỏ/ếch đã có sẵn). Hiện lên cấp không đổi gì.
7. **Sửa "Chơi tiếp" và "Game giống thế này"** theo thể loại và độ tuổi người vừa chơi; sửa `/play/random` cho ưu tiên thể loại đã chơi.
8. **Trang chủ trên điện thoại gọn hơn**: bỏ lặp game giữa các hàng, cho 3 thẻ nhỏ mỗi hàng hoặc lưới dày, đưa hàng "Đua xe" / "Hai người" lên trên cho người đã chơi thể loại đó. Làm lại thumbnail game tự làm cho có nhân vật, màu sắc như game.
9. **Sửa nhỏ trong game tự làm**: không khen "Kỷ lục đầu tiên" khi điểm 0; chặn cuộn trang khi vuốt trên khung game 2048 trước lúc bắt đầu (`touch-action: none` trên khung hoặc màn mở đầu); trong Xe ủi tuyết, hiện cần gạt ngay chỗ ngón tay chạm hoặc có gợi ý "kéo ở đây"; hàng nâng cấp không bị cắt mép.
10. **"Xong lượt?" chỉ hiện khi game thật sự đã chạy** (ví dụ khi có tương tác trong khung), và gỡ mục thử nghiệm "campus 3D 4.0.0" khỏi danh mục Đua xe. Việt hoá phần Tóm tắt và tiêu đề `/play`.

---

## 5. Ý kiến của Minh về "game theo mùa"

**Có hấp dẫn không?** Có, nếu có thứ để khoe. [QS] Lịch 14 hộp quà và đếm ngược làm Minh tò mò "mai mở ra game gì". [SĐ] Nhưng huy hiệu chỉ mình mình thấy, bảng nhóm bạn cần đăng nhập, và game trong lịch chưa biết trước, nên khả năng Minh bỏ giữa chừng sau 3–4 ngày là cao.

Minh muốn thêm [SĐ, theo vai]:
- **Một game "chủ soái" của mùa do Game9K tự làm**, chơi được cả mùa, có bảng điểm chung. Xe ủi tuyết đã đủ đẹp để làm việc này: thêm bản đồ mùa, trùm mới mỗi tuần, skin Noel.
- **XP mùa (season pass miễn phí)**: thanh 30 bậc, mỗi bậc mở một món nhìn thấy được (skin cáo đội mũ Noel, khung avatar tuyết, hiệu ứng vệt ủi). Hết mùa thì món đó thành "đồ hiếm mùa Giáng Sinh 2026". Không bán, không quay thưởng.
- **Chơi chung**: thách bạn bằng link cùng hạt giống bản đồ (cùng màn, so điểm), hoặc đua tiếp sức theo lớp/nhóm. Chơi online thời gian thực là điểm cộng lớn nhưng không bắt buộc ở mùa đầu.
- **3D nhẹ**: có, Xe ủi tuyết chứng minh là làm được trên điện thoại (khung game tải 1,5–1,8 s trong test). Nên giữ dưới mức đó trên máy thật.
- **AI**: Minh không quan tâm chữ "AI"; chỉ cần Chíp hiểu đúng câu hỏi và nói thật khi không có game phù hợp.

Về ý "Game9K làm chủ soái phong trào game theo mùa": [SĐ] hướng này đúng với điểm mạnh đang có (thẻ kết quả, XP, lịch sự kiện), nhưng chỉ thắng được Poki khi (1) kho có đủ game hành động cho tuổi teen, (2) điểm mùa so được với bạn bè, (3) có ít nhất một game mùa của riêng Game9K ở trung tâm sự kiện.

---

## 6. Những gì không kiểm được và vì sao

- **Game của nhà phát hành không chơi được trong test.** Proxy của môi trường test chặn các host GamePix (`games.builds.gamepix.com`, `games.assets.gamepix.com`, `api.gamepix.com`, `api.h5.gamepix.com`), `www.htmlgames.com`, `www.sketchupbox.com`, tên miền vercel.app của "campus 3D", `images.igdb.com`, `cdn.iubenda.com`, `www.googletagmanager.com`. Vì vậy không đo được thời gian vào game, cách chạm, hay thẻ "Xong lượt?" sau khi chơi thật với Cut the Rope 2, Slope Racing 3D và các game GamePix/HTMLGames. Màn chờ "TenTrix" và các ảnh bìa vỡ có thể chỉ là hệ quả của việc chặn này. Không thử đường vòng.
- **Ảnh bìa** từ IGDB, HTMLGames, SketchupBox hiện vỡ trong test; không kết luận được là người dùng thật có thấy vỡ không.
- **Hiệu năng trên máy thật**: không có Android tầm trung thật, mạng 4G thật; số đo là máy chủ đám mây (xem lưu ý đầu bài).
- **Lỗi 429 ở `/api/player/sync`**: có thể do tôi mở trang nhiều lần trong thời gian ngắn từ cùng một địa chỉ; không xác định được người chơi thật có gặp không. Ở lần chơi 2 lượt liên tiếp, lần gọi sau trả 200 và kỷ lục vẫn được ghi.
- **Theo yêu cầu, không làm**: đăng nhập, tạo tài khoản, bấm "Thách bạn" / "Chia sẻ", viết đánh giá, xem bảng nhóm bạn, Góc gia đình. Vì vậy không kiểm được link thách đấu có hoạt động không.
- **Sự kiện Giáng Sinh chưa mở** (mở 18/12): không thấy game ngày 1 và không chơi được thử thách sự kiện.
- **Nút "Xong lượt?"** chỉ quan sát được là có hiện sau 180 s; không bấm vào để xem thẻ kết quả của game nhà phát hành.
- Không thử chế độ xoay ngang, trình duyệt trong Zalo/Facebook, iPhone Safari.
