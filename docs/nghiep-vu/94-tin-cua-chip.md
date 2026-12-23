# 94 · Bài Viết từ Chip (`/news`)

> Từ 23/12/2026 chuyên mục có tên hiển thị **"Bài Viết từ Chip"** (tiếng Anh: **"News"**). Địa chỉ `/news` giữ nguyên. Giao diện không gọi chuyên mục là báo, tạp chí hay tin tức thời sự.

Chủ dự án, 23/12/2026: cần một trang tin để Chip viết hướng dẫn chi tiết các game Game9K tự làm, tạo hứng thú cho game thủ, có nút chia sẻ nhanh lên mạng xã hội và link vào game để chơi liền.

Cùng ngày, chủ dự án đổi cách làm: nghiên cứu bố cục các cổng game trước, làm khuôn và 2–3 bài mẫu, **dừng để duyệt**, rồi nhiều phiên mới viết các bài còn lại.

Trạng thái: khuôn, bài ra mắt và 3 bài mẫu xong, **chờ chủ dự án duyệt ảnh**. Không có migration.

## 1. Học gì từ các cổng game

Xem ngày 23/12/2026. Chỉ tham khảo bố cục, không chép hình hay chữ.

| Nơi | Thấy gì | Dùng thế nào |
| --- | --- | --- |
| [Blog Poki](https://poki.com/blog/), đã mở | Một bài nổi bật (chữ một bên, ảnh một bên, một nút), rồi từng mục 3 thẻ: ảnh, loại bài và ngày, tiêu đề. Bài cũ xếp dọc, ảnh bên trái | Bài mới nhất là khung lớn, dưới là các chủ đề. Thẻ điện thoại: ảnh bên trái |
| [Một bài của Poki](https://poki.com/blog/game-intelligence-car-games), đã mở | Đường dẫn và ngày ở trên, tiêu đề, một câu tóm tắt, ảnh lớn, đoạn ngắn 2–3 dòng, ý chính thành gạch đầu dòng. **Nút hành động lặp lại ba lần**. Tên game trong bài là link vào game | Nút Chơi ngay ba chỗ: đầu bài, sau Cách chơi, cuối bài |
| [Trang game Poki](https://poki.com/en/g/subway-surfers), đã mở | Hướng dẫn nằm dưới game: giới thiệu, cách chơi, điều khiển, vật phẩm, câu hỏi thường gặp | Bài riêng, trang game có nút dẫn tới (mục 4) |
| [Trang game CrazyGames](https://www.crazygames.com/game/merge-miner), đã mở | Khung game, tên, nút Share ngay dưới tên, bảng thông tin ngắn, mô tả, điều khiển | Nút chia sẻ ngay dưới Chơi ngay; "Dành cho ai", "Chơi bao lâu" thành khung riêng |
| [StrategyWiki](https://strategywiki.org/wiki/StrategyWiki:Guide/Main_game_page), chỉ đọc tóm tắt tìm kiếm | Mục lục để nhảy nhanh; thứ tự cố định: cách chơi, điều khiển, từng màn, phụ lục | Hàng mục lục dưới đầu bài; mọi bài cùng thứ tự |
| [Tin trên Steam](https://partner.steamgames.com/doc/marketing/event_tools), chỉ đọc tóm tắt tìm kiếm | Ảnh đầu bài không nên có chữ; ảnh, tiêu đề, tóm tắt dùng lại ở nhiều nơi | Ảnh trong trang không có chữ; chữ chỉ có trên ảnh chia sẻ |

**Bị chặn mạng, chưa xem được:** store.steampowered.com, itch.io, kongregate.com, developer.crazygames.com, docs.crazygames.com, ign.com, gamesradar.com, polygon.com, pockettactics.com.

Chưa làm ảnh động: ảnh tĩnh nhẹ hơn và đủ rõ cho ba game mẫu.

## 2. Trang và đường dẫn

| Trang | Địa chỉ |
| --- | --- |
| Danh sách | `/news`, `/en/news`, `/ja/news`… |
| Bài | `/news/<slug>`, ví dụ `/news/molecule-lab-guide` |

- Lối vào: menu **Chip ▾**, chân trang, và trang của game có bài.
- Mỗi bài: ảnh bìa, tiêu đề, Chơi ngay, chia sẻ, mục lục, "Chip kể", cách chơi, ảnh trong game, mẹo, chuyện thật, lời thách, bài khác.
- **Phần "Góp ý cùng Chip" (tài liệu 95) sẽ gắn ở cuối bài**, sau nút Chơi ngay cuối cùng và trước các bài liên quan. Chỗ đó có ghi chú trong `src/app/[lang]/news/[slug]/page.tsx`. Phiên khác làm phần này.
- Dựng sẵn lúc build, vẽ ở máy chủ. JavaScript riêng của trang chỉ là hàng nút chia sẻ.

**Ngôn ngữ.** Bài có tiếng Việt và tiếng Anh. Danh sách có đủ 12 ngôn ngữ. Ở 10 ngôn ngữ còn lại, bài hiện bản tiếng Anh kèm một dòng báo trước, `canonical` trỏ về `/en/news/…`, nên hreflang và sitemap chỉ ghi `vi`, `en`, `x-default`. Bản dịch chưa có người bản ngữ đọc lại.

## 3. Chia sẻ

- Mỗi nút (Zalo, Messenger, Facebook, TikTok, chép link) tạo một link `/s/<mã>` riêng nên đếm được từng kênh. "Mã QR" mở bảng chia sẻ chung, trên điện thoại có thêm "Khác…". Bảng chỉ tải khi bấm.
- **Không cần loại chia sẻ mới.** Link của bài là loại `GAME` có sẵn, cột `score` ghi số của bài, tính từ slug (`newsNumber`), nên không ai phải cấp số. **Không đổi slug của bài đã đăng**, link cũ sẽ mất bài. Tách số liệu: `kind = 'GAME' AND score IS NOT NULL`.
- Link mở bài, từ đó một chạm là vào game. Máy chủ chưa lưu được link thì chia sẻ thẳng địa chỉ bài.
- Không nhúng script mạng xã hội. Không thưởng, không khoá gì sau việc chia sẻ. Phần gửi dùng chung ở `src/lib/share/send.ts`.

### Lời giới thiệu soạn sẵn

Chủ dự án duyệt 7 mẫu, 23/12/2026. Nút "Lời giới thiệu soạn sẵn" dưới hàng nút chia sẻ mở bảng chia sẻ; mỗi mẫu có phần xem trước và nút "Sao chép lời giới thiệu". Mẫu đã chọn được nhớ trên máy (`g9k:share-intro`), mặc định mẫu 1.

- Facebook, Zalo, Messenger: lời giới thiệu chỉ vào bộ nhớ tạm, người dùng tự dán; hộp chia sẻ chỉ nhận link (Facebook cấm điền sẵn chữ). Nút "Khác…" của điện thoại gửi kèm chữ. "Sao chép link" vẫn là câu ngắn như trước.
- Link trong lời giới thiệu là `/s/<mã>` của đúng kênh vừa bấm.
- Sự kiện: `share_template_select` (`template` 1–7, `article` là slug bài, `surface`), `share_template_copy` (`template`, `article`, `channel`, `code`, `surface`), cùng đường với `share_click`.
- Câu chữ: khoá `news.intro.*`. Ghép ở máy chủ (`src/lib/news/intros.ts`) từ trường `share` tuỳ chọn của bài; thiếu thì lấy từ bài (mở bài, tóm tắt, ba mẹo đầu, câu hỏi trong tiêu đề hoặc lời thách). Thiếu hẳn dữ liệu thì ẩn mẫu đó. Bài mới nên viết `question`, `topic`, và `subject` nếu hợp một môn học.
- Dòng "không phải lời khuyên y tế" có ở mẫu 3 của bài chủ đề `body` hoặc bài có `health: true`.
- Mẫu 6 nói về an toàn: đổi giờ chơi, luật Hỏi Chip hay ô tìm game thì phải sửa câu này.
- 10 ngôn ngữ còn lại: mẫu 1, 3, 4, 6, 7 đã dịch; mẫu 2 và 5 là tiếng Anh vì dùng nguyên câu của bài.

## 4. Nút trên trang chơi game

Game đã có bài đăng thì dưới khung game có Chip chỉ tay vào nút **"Hướng dẫn chơi game này"** (`src/components/news/guide-invite.tsx`). Game chưa có bài thì không hiện gì. Nút nằm ngoài khung game, đứng yên, không phủ lên game (luật P15), chỉ là HTML từ máy chủ.

Từ 23/12/2026 (chủ dự án: "phải là màu xanh hoặc màu cam để dễ nhìn hơn so với màu trắng") đây là nút chính, nền xanh `bg-color_accent` (#2563EB, chữ trắng, tương phản 5,2:1), cao ≥ 44px.

### Cuối mọi trang: "Bài khác của Chip"

Ngay trên chân trang của **mọi trang có chân trang** là khối "Bài khác của Chip" (`src/components/news/news-strip.tsx`) với 4 bài (điện thoại hiện 3) và nút "Xem tất cả Bài Viết từ Chip" vào `/news`.

- Trang của một game: bài hướng dẫn của chính game đó đứng đầu, rồi bài cùng chủ đề, rồi bài mới nhất. Trang khác: bài mới nhất của mỗi chủ đề (`stripNews`).
- Layout dựng khối ở máy chủ và chuyển cho `<Footer>` qua `NewsSlot`, nên bài viết không vào JavaScript của trang. Trang mới chỉ cần có `<Footer />`.
- Không hiện ở `/news`, trang bài (đã có danh sách riêng), trang quản trị, và khi game đang phủ toàn màn hình (P15).

Khối này là phần nội dung cuối cùng, dưới mọi phần Sự kiện. Không hiện trong khu làm việc của studio (`/studio/games`, `/studio/insights`, `/studio/preview`).

### Game giáo dục

Chủ dự án, 23/12/2026: "Game sức khoẻ: nên là con của Game Giáo dục". Danh sách duy nhất ở `src/data/education.ts`, chia Sức khoẻ, Hoá học, Sinh học, Toán; mỗi game một môn. Game của studio có kỹ năng chính `MATH` trong GameCuration tự vào môn Toán. Dùng ở:

- cột bên trang game (`education-games.tsx`): cùng môn với game đang xem đứng trước; điện thoại thì nằm dưới "Game giống thế này";
- kệ có thẻ chọn môn (`education-rail.tsx`): trang chủ ngay dưới "Top 10 trong kho tuyển chọn", `/play` ngay dưới "Chơi gần đây trên trang này" (người chưa chơi thì là kệ đầu tiên);
- chip "Giáo dục" đứng trước "Giải đố" ở hàng danh mục của hai trang đó;
- trang danh sách `/games/education` và `/games/education/<môn>`.

Thiên văn chưa có game trên kệ nên thẻ "Thiên văn" mở Phòng thí nghiệm quỹ đạo của Hành trình. Có game thật thì thêm môn vào `EDU_SUBJECTS`.

## 5. Cách viết một bài

**Mỗi bài là một file, không sửa file chung nào**, nên nhiều phiên viết cùng lúc không đụng nhau. Danh sách tự gom khi cài, khi build và khi chạy `npm run test:player` (`tools/news/list.cjs`).

1. Tạo `src/data/news/<tên ảnh bìa của game>-guide.ts`, chép khuôn từ `molecule-lab-guide.ts`. Tên file là địa chỉ bài.
2. Chụp game ở 1440×900, để ảnh trong `docs/`, ghi vào `shots` (ảnh nguồn, ô vuông cần cắt, chú thích). Ảnh đầu đứng cạnh Cách chơi; thêm hai ảnh nữa thì đẹp.
3. Chạy `node --import tsx tools/news/build-images.mjs <slug>` để có ảnh trong game và ảnh chia sẻ. Ảnh bìa đã có Chip thì đặt `chipOnCover`, kẻo ảnh chia sẻ có hai Chip.
4. Chạy `node tools/news/list.cjs && node --import tsx --test tests/player/news.test.ts`.
5. Chưa duyệt thì để `draft: true`: test vẫn kiểm, trang không hiện. Duyệt xong thì xoá dòng đó.

**Checklist**

- [ ] Mở chính game bằng Playwright, làm theo từng bước đã viết. Tên nút trong bài khớp chữ trên màn hình.
- [ ] Giọng Chip: vui, câu ngắn, có dấu chuẩn, tên luôn là "Chip". "Chip kể" có một chuyện nhỏ, không phải quảng cáo.
- [ ] Mẹo là mẹo thật, thử được. Không hứa điều game không có.
- [ ] Câu kiến thức có trong game hoặc tài liệu nguồn của game. Không ghi "Đã kiểm chứng kiến thức" khi chưa có tiến sĩ ký.
- [ ] Giữ mọi câu an toàn của game (không phải lời khuyên y tế, hoá chất chỉ người lớn dùng…).
- [ ] Tóm tắt 60–160 ký tự. Lời thách bạn vui, không ép.
- [ ] Bản tiếng Anh cùng số câu, cùng ý. Đủ 10 dòng tóm tắt cho các ngôn ngữ còn lại.
- [ ] Đã nhìn ảnh chia sẻ và trang bài ở 390×844 và 1440×900.

Test tự kiểm: game có thật, link Chơi ngay đúng, đủ ảnh, ảnh chia sẻ 1200×630, không có chữ cấm, độ dài tối thiểu 250 chữ, chữ đã duyệt của Chip Tuần Tra Tế Bào.

## 6. Tình trạng các bài

- **Đăng (bài ra mắt và 3 bài mẫu):** Chip ra mắt Bài Viết từ Chip, Chip Thám Tử Qua Sông, Chip Và Đội Bạch Cầu, Chip Ghép Phân Tử.
- **Đã hoàn thiện, chờ duyệt ảnh ở PR #340 (5 bài):** Chip Tuần Tra Tế Bào, Chip Và Xe Tăng Tí Hon, Chip Hoà Cùng Nhịp Đập, Chip Nối Đường Thần Kinh, Chip Du Lịch Trong Bụng. Mỗi bài có ba ảnh trong game.
- **Đã hoàn thiện, đã duyệt ảnh, ở PR #339 (5 bài):** Chip Soi Giọt Nước Màu, Chip Thăm Tế Bào Lá, Chip Trồng Vườn Đậu, Chip Chăm Ruộng Lúa, Chip Nối Mạch Carbon. Mỗi bài ba ảnh; lượt đầu của từng game đã chơi tới đủ 30 sao bằng Playwright.
- **Chưa viết:** Tính nhẩm 60 giây, Ghép số 2048, Xe ủi tuyết, Đấu pháo tuyết, Mê cung Giáng Sinh, Xây tháp, Bắn sao trong vòng tròn, Sudoku 4 mức, Ô ăn quan, Cờ caro, Cờ vua 3D, Cờ vua Thang Đấu, Dò mìn, Gấp chuỗi, Chip Giao Hàng, Chip Taxi Xếp Xe, Chip Tô Rừng, Chip Tranh Ô Số.

Cách chơi viết sau khi mở từng game bằng Playwright ngày 23/12/2026. Phần sau vài phút đầu dựa vào tài liệu của game và ảnh có sẵn, chưa chơi tay tới cuối. Thời gian chơi là ước lượng từ số đo của người chơi máy, nới thêm cho người thật.

## 7. Kiểm tra

`tests/player/news.test.ts`, `tests/player/news-intros.test.ts`, `tests/mobile/news.test.mjs`, `tests/player/page-end.test.ts`, `tests/mobile/page-end.test.mjs`, hạn mức JS trong `tools/perf/budget.mjs`. Ảnh duyệt: `docs/screenshots/chip-news/`, chụp lại bằng `NEWS_SHOTS=<thư mục> node --test tests/mobile/news.test.mjs`. `list-later-1440x900.webp` cho thấy trang danh sách khi có hơn mười bài.
