# Nghiên cứu: bình luận, góp ý, nối góp ý với bản cập nhật, chia sẻ góp ý (23/12/2026)

Phạm vi: Game9K (cổng game VN kiểu Poki/CrazyGames, nhiều trẻ em). Chỉ nghiên cứu, không sửa mã.

**Giới hạn khi nghiên cứu:** WebFetch bị chặn mạng với poki.com, crazygames.com, partner.steamgames.com (lỗi ENOTFOUND, host ngoài danh sách cho phép của phiên). Mọi khẳng định dưới đây lấy từ kết quả WebSearch (trích đoạn trang gốc). Chỗ nào chưa xác nhận được thì ghi **[chưa xác nhận]**. Muốn kiểm tận mắt trang game Poki/CrazyGames thì phải mở các host này trong cài đặt mạng của phiên.

**Game9K đã có sẵn** (đọc trong repo, không phải nguồn web): model `Review` (sao 1–5 + nội dung, mỗi người một đánh giá mỗi game) ở `prisma/schema.prisma`; gợi ý đánh giá sau lượt 3 (B6); `/feedback` có trạng thái Đã nhận → Đang xem → Sẽ làm → Đã làm, đội Game9K trả lời 1 lần, "Góp ý của tôi", Bảng tin thay đổi `/feedback/updates` ghi "Từ N góp ý của game thủ" (`docs/nghiep-vu/62-gop-y-co-tra-loi.md`); devlog và danh sách bản build của game studio (`docs/nghiep-vu/54-cap-nhat-ban-moi-game-studio.md`). Luật A7 (`docs/quy-tac/02-noi-dung-an-toan.md`): không chat người với người, trẻ em không gửi chữ tự do ra ngoài. Phần lớn ý tưởng bên dưới là **mở rộng cái đã có**, không phải làm mới.

---

## 1. Bình luận / đánh giá dưới trang game

### Ai làm gì

| Cổng | Cách làm | Nguồn |
| --- | --- | --- |
| **Poki** | Trang game chính chỉ có nút thích/không thích (thumbs up/down), **không đăng bình luận được**. Poki Kids không có chat, không tài khoản. | Common Sense Media: https://www.commonsensemedia.org/website-reviews/poki ; Bark: https://www.bark.us/app-reviews/apps/poki-app-review/ |
| **CrazyGames** | Like/dislike (một người chỉ chọn một, đổi được). Điểm trên trang game tính theo **6 tháng gần nhất** để bản sửa mới kéo điểm lên. Khi người chơi bấm dislike, trang **hỏi lý do**; nhà phát triển đọc phản hồi đó trong Developer Portal (có email báo, chỉnh được để khỏi ngập hộp thư). Bình luận công khai dưới trang game: **[chưa xác nhận]**, không tìm được trang chính thức nói có. Với game nhiều người chơi có nội dung người dùng tạo, CrazyGames bắt buộc kiểm duyệt và giới thiệu Lasso Moderation (AI). | https://docs.crazygames.com/resources/data-dictionary/ ; https://docs.crazygames.com/faq/ ; https://docs.crazygames.com/requirements/multiplayer/ |
| **Steam** | Đánh giá Recommended / Not Recommended + chữ. Người khác bấm Helpful / Not helpful / Funny. Từ 14/8/2024 có "hệ thống hữu ích" (bật mặc định ở chế độ Summary/Most helpful) đẩy đánh giá đùa, meme, ASCII xuống; không xoá đánh giá; tích cực hay tiêu cực không ảnh hưởng điểm hữu ích; có lựa chọn xem "Funny". Nhãn **"Product received for free"**; Valve nói các đánh giá này thường ít được bấm Helpful nên ít hiện. Nhà phát triển trả lời bằng "Write Official Developer Response", hiện ngay dưới đánh giá kèm nhãn chính thức; Valve khuyên **không trả lời mọi đánh giá**. Nhà phát triển đánh dấu "off-topic" thì đánh giá bị giảm hiển thị nhưng vẫn tính điểm. Từ 3/2019 Valve tự phát hiện "review bomb" lạc đề, đánh dấu khoảng thời gian đó và bỏ khỏi điểm. | https://partner.steamgames.com/doc/store/reviews ; https://www.pcgamer.com/games/steams-new-helpfulness-system-for-user-reviews-is-here-to-fix-steams-helpful-system-for-user-reviews ; https://www.ghacks.net/2024/08/15/steam-updates-user-reviews-with-a-helpfulness-system/ ; https://www.thenextweb.com/news/valve-steam-review-bombs-new-rule ; https://www.pcgamer.com/uk/valve-takes-steps-against-steam-review-bombs |
| **itch.io** | Nhà phát triển **tự bật** bình luận cho trang game; có tab "Edit comments" để kiểm duyệt; trả lời lồng nhau, bình chọn bài, nối với thông báo. Chọn một trong hai: bình luận hoặc diễn đàn cộng đồng. Mỗi trang game do chính tác giả kiểm duyệt. Nhân viên itch cấm và khoá người viết bình luận giả cho game mình không chơi. | https://itch.io/updates/comments-for-your-project-pages ; https://itch.io/docs/creators/interact ; https://itch.io/post/5934341/view-in-topic |
| **Newgrounds** | Đánh giá có sao + chữ; tác giả trả lời ngay dưới ("X responds"), trang đếm "N w/ Responses". Trả lời thường là cảm ơn hoặc hứa sửa lỗi rồi cập nhật. Trong game jam, đánh giá của người khác bị ẩn khi đang chấm. | https://tomfulp.newgrounds.com/reviews/game/responses ; https://ralix.newgrounds.com/reviews/game/responses/2 |
| **Kongregate** | 7/2020 đóng phòng chat (chung và theo game), gỡ hoặc khoá phần lớn diễn đàn, ngừng nhận game mới. Bình luận/đánh giá theo game có vẻ vẫn còn (hồ sơ người dùng có bình luận tới 2025–2026) **[chưa có nguồn chính thức]**. | https://www.engadget.com/kongregate-stops-accepting-new-games-july-22nd-191508621.html ; https://wiki.archiveteam.org/index.php/Kongregate |
| **Armor Games** | Có chấm điểm và cộng đồng/diễn đàn; chính sách kiểm duyệt bình luận **[chưa xác nhận]**. | https://armorgames.com/community/thread/5383774/how-to-rate-a-game-correctly?page=6 ; https://www.commonsensemedia.org/website-reviews/armorgames |
| **Coolmath Games** | Trang chính thức: "trong đa số trường hợp, giải pháp của chúng tôi là **không có chat**"; chỉ chat giới hạn ở vài game nhiều người như 8 Ball Pool. Tài khoản không bắt buộc, không hỏi email hay số điện thoại. | https://www.coolmathgames.com/de/node/240287 |
| **Roblox** | Thích/không thích trên trang trải nghiệm. Có bảng phản hồi cho nhà phát triển: bình luận **chỉ cho người 13+**, đi qua bộ lọc chữ, người chơi báo cáo hoặc ẩn bình luận xấu qua menu (…). Có người dùng kể bình luận cũ trên trang game bị gỡ vì bot spam (lời người dùng, không phải Roblox nói). | https://devforum.roblox.com/t/new-feedback-dashboard-see-detailed-feedback-from-your-community/3588091 ; https://devforum.roblox.com/t/test-detailed-player-feedback-with-ratings/3255421?page=2 |
| **Google Play** | Nhà phát triển trả lời đánh giá công khai (mở cho mọi nhà phát triển từ 2013); người viết nhận email, có thể sửa đánh giá. Bài 2012 nói rõ mục đích: hỏi thêm thông tin, hướng dẫn, và **báo cho người dùng khi tính năng họ xin đã được làm**. | https://android-developers.googleblog.com/2013/05/all-google-play-developers-can-now.html ; https://android-developers.googleblog.com/2012/06/replying-to-user-reviews-on-google-play.html |
| **App Store** | Trả lời công khai, sửa, xoá được; **mỗi đánh giá chỉ hiện một câu trả lời**; mất tới 24 giờ mới hiện; chỉ vai trò Admin hoặc Customer Support được trả lời. Có từ 2017. | https://developer.apple.com/help/app-store-connect/monitor-ratings-and-reviews/respond-to-reviews ; https://techcrunch.com/2017/03/28/developers-can-finally-respond-to-app-store-reviews-heres-how-it-works |

### Bối cảnh trẻ em và luật

- **YouTube/COPPA 2019:** dàn xếp 170 triệu USD với FTC; một trong các thay đổi: trẻ không được bình luận nếu chưa có cha mẹ đồng ý (nội dung "made for kids" tắt bình luận). https://consumer.ftc.gov/blog/2019/09/youtube-pays-big-tracking-kids
- **Nghị định 147/2024/NĐ-CP (VN, hiệu lực 25/12/2024):** tài khoản mạng xã hội phải xác thực số điện thoại VN (hoặc số định danh) mới được đăng bài, **bình luận**; trẻ dưới 16 do cha mẹ/người giám hộ đăng ký và giám sát. Dự thảo sửa đổi đề xuất tài khoản trẻ em không được đăng bài, bình luận, tương tác **[dự thảo, chưa rõ đã thông qua]**. https://vov.vn/xa-hoi/tu-hom-nay-nguoi-dung-mxh-phai-xac-thuc-moi-duoc-dang-bai-binh-luan-post1144421.vov ; https://nhandan.vn/quy-dinh-moi-ve-tai-khoan-mang-xa-hoi-post845059.html ; https://tienphong.vn/de-xuat-tre-em-duoi-16-tuoi-khong-duoc-tuong-tac-tren-mang-xa-hoi-post1862118.tpo . Cần luật sư xác nhận Game9K có bị coi là "mạng xã hội" nếu mở bình luận công khai hay không (thêm vào danh sách câu hỏi ở tài liệu 47).

### Game9K nên học

1. **Mô hình Poki/Coolmath cho trẻ em:** trang game công khai chỉ có thích/không thích + đánh giá sao, **không có ô chữ tự do công khai** cho khách, trẻ em, dưới 18 hoặc chưa khai tuổi.
2. **Mô hình CrazyGames "dislike thì hỏi lý do":** khi bấm không thích, hiện vài **chip chọn sẵn** (Tải chậm, Khó quá, Điều khiển khó trên điện thoại, Quảng cáo nhiều, Chán nhanh…) + ô chữ chỉ cho người lớn đã đăng nhập. Gửi riêng cho studio/admin, không công khai. Trẻ em vẫn góp ý được bằng chip, không có rủi ro chữ tự do.
3. **Điểm theo cửa sổ thời gian** (CrazyGames 6 tháng): bản cập nhật tốt kéo điểm lên, thưởng cho studio chịu sửa.
4. **Đánh giá có chữ công khai chỉ cho người lớn đã đăng nhập** (giống Roblox 13+, Nghị định 147), qua bộ lọc từ + kiểm duyệt trước khi hiện (ít nhất với tài khoản mới).
5. **Một câu trả lời chính thức mỗi đánh giá** (App Store), có nhãn "Studio trả lời"/"Đội Game9K"; khớp quy tắc tài liệu 62.
6. **Xếp theo "hữu ích"** thay vì mới nhất (Steam 2024), có nút "Hữu ích"; không cho nút "Funny" (dễ thành meme).
7. **Nhãn minh bạch** kiểu "Product received for free": ví dụ "Thành viên hội đồng chấm", "Người trong studio", "Chơi thử trước khi ra mắt".
8. **Chặn review bomb**: phát hiện đợt bất thường, đánh dấu và bỏ khỏi điểm nhưng không xoá (Steam).

### Nên tránh

- Bình luận tự do công khai mở cho mọi người, kể cả khách (Kongregate phải đóng chat; Roblox nghe nói bỏ bình luận vì spam).
- Trả lời mọi đánh giá (Valve khuyên không).
- Cho phép chữ tự do của trẻ em hiện công khai (COPPA, Nghị định 147, luật A7).
- Xoá đánh giá tiêu cực đúng chủ đề (mất lòng tin; Steam giữ lại, chỉ giảm hiển thị cái lạc đề).

---

## 2. Góp ý tính năng có cấu trúc

### Ai làm gì

| Nơi | Cách làm | Nguồn |
| --- | --- | --- |
| **Canny** | Trạng thái mặc định: Open, Under Review, Planned, In Progress, Complete, Closed. Hướng dẫn: Under Review = "đang cân nhắc, muốn nghe thêm"; Planned = chia sẻ phạm vi, mốc dự kiến, tuyển người thử (người đã bình chọn rất dễ nhận lời); Complete = chỉ cách dùng, đóng vòng phản hồi, thêm vào changelog. Có trang Roadmap. | https://help.canny.io/en/articles/673583-post-statuses ; https://help.canny.io/en/articles/3828148-the-roadmap ; https://canny.io/blog/?p=1316 |
| **Featurebase** | Bảng góp ý có bình chọn, trạng thái tuỳ chỉnh (In review → Planned…), roadmap, changelog chung. | https://help.featurebase.app/en/articles/6979960-post-statuses ; https://help.featurebase.app/en/articles/6982612-changelog |
| **Minecraft Feedback site** | Bình chọn = "tôi đồng ý / ý hay"; cần tài khoản. Nhãn: "under review" (đội đã bàn, chưa bị loại; không đảm bảo sẽ làm), "released", "needs info", "official reply"; ý bị loại chuyển sang "Previously Considered". Wiki ghi nhận nhãn đôi khi **chậm cập nhật** (đã làm mà vẫn "under review"). | https://minecraft.wiki/w/Feedback_site ; https://feedback.minecraft.net/hc/en-us/articles/360006586092--Archived-Feedback-Site-Changelog-July-2018 ; https://feedback.minecraft.net/hc/en-us/articles/360003470871-Welcome-to-the-Feedback-Site |
| **Steam Community** | Diễn đàn "Suggestions / Ideas" (cho Steam nói chung); mỗi game có thảo luận riêng. | https://steamcommunity.com/discussions/forum/10 |
| **Discord** | Tài liệu chính thức cho nhà làm game: dùng **Forum channel** cho #feedback, gắn tag trạng thái "Under Review", "Implemented"; diễn đàn lỗi riêng yêu cầu bước tái hiện, nền tảng, phiên bản. Hạn chế: tối đa 5 tag mỗi bài, tag do người chơi gắn hay lệch. | https://docs.discord.com/developers/game-development/how-to-create-a-community-for-your-game ; https://support.discord.com/hc/ko/community/posts/9159408225559-Feedback-on-Forum-tag-limit-and-per-post-tag-limit |
| **Roblox DevForum** | Mục Feature Requests (chia Engine Features, Studio Features…), kỹ sư Roblox đọc thường xuyên; có bài hướng dẫn cách viết yêu cầu (nêu vấn đề, không chỉ giải pháp). | https://devforum.roblox.com/t/about-the-feature-requests-category/1009194 ; https://devforum.roblox.com/t/how-to-post-a-feature-request/37232 |

Mẫu "Tôi thích / Chưa ổn / Gợi ý": không tìm được cổng lớn nào dùng đúng 3 ô này **[chưa có nguồn]**; gần nhất là mẫu báo lỗi có cấu trúc của Discord và hướng dẫn "nêu vấn đề" của Roblox DevForum. Đây là đề xuất thiết kế, không phải sao chép.

### Game9K nên học

1. `/feedback` đã có 4 trạng thái (Đã nhận/Đang xem/Sẽ làm/Đã làm) giống Canny. Thêm **"Đã cân nhắc, chưa làm" kèm lý do** (Minecraft "Previously Considered", Canny "Closed") để người gửi không chờ mãi.
2. **Góp ý theo từng game** (gắn slug), không chỉ góp ý cho cả trang: form 3 phần "Bạn thích gì / Chưa ổn ở đâu / Muốn thêm gì" với chip chọn sẵn trước, chữ tự do sau.
3. **Bảng ý tưởng công khai có bình chọn** chỉ hiện ý đã được đội Game9K **viết lại và duyệt** (không hiện nguyên văn người gửi, không tên người gửi). Người chơi chỉ bấm "Mình cũng muốn" (+1), trẻ em cũng bấm được vì không có chữ tự do. Đếm phiếu theo tài khoản/thiết bị, một phiếu mỗi ý.
4. **Gộp trùng**: ý mới giống ý cũ thì gợi ý "+1 cho ý này" (Canny/Featurebase làm vậy để phiếu không phân tán).
5. Giữ nhãn trạng thái luôn đúng; nhãn lỗi thời làm mất lòng tin (bài học Minecraft).

### Nên tránh

- Bảng ý tưởng nơi bình chọn = lời hứa. Ghi rõ "phiếu giúp ưu tiên, không đảm bảo sẽ làm" (Minecraft ghi vậy).
- Cho tag/nhãn do người chơi tự gắn (Discord: tag lệch).
- Để nguyên văn ý tưởng trẻ em gửi lên trang công khai.

---

## 3. Nối góp ý với bản cập nhật

### Ai làm gì

- **Canny:** đổi trạng thái là email cho tất cả người đã bình chọn (ô "Notify all voters" bật sẵn); có thể tự đổi qua Jira/Linear/ClickUp; Complete thì thêm vào changelog. https://help.canny.io/en/articles/1291127-status-change-emails
- **Featurebase:** email cho người bình chọn khi đổi trạng thái (nút "Notify voters", có "Send default update"/"Write custom update"); changelog gửi email cho người đăng ký khi bật tuỳ chọn. Liên kết trực tiếp bài góp ý ↔ bài changelog: **[chưa xác nhận]** ở Featurebase; đối thủ Upvoty quảng cáo thông báo kèm link bài gốc và bài changelog. https://help.featurebase.app/en/articles/8002760-status-change-emails ; https://help.featurebase.app/en/articles/7999387-changelog-notification-emails ; https://upvoty.com/features/auto-notify-voters
- **Steam:** Events & Announcements; người theo dõi game thấy tin trong Activity Feed và News Hub; hai thông báo gần nhất hiện trên trang cửa hàng; **patch note nhỏ cố ý không hiện ở chỗ nổi bật**; tin bị kiểm duyệt tới ~1 giờ trước khi hiện trong Library. https://partner.steamgames.com/doc/marketing/event_tools ; https://partner.steamgames.com/doc/marketing/followers
- **itch.io:** devlog hiện trên trang game và trong feed của người theo dõi; email tổng hợp (không gửi ngay); bình luận devlog tuỳ chọn. https://itch.io/updates/introducing-devlogs ; https://itch.io/docs/accounts/followers
- **Minecraft:** changelog Bedrock đăng ngay trên feedback.minecraft.net, mỗi lỗi sửa kèm mã "MCPE-xxxxx" trỏ về bug tracker, cuối bài mời bình chọn lỗi ở bugs.mojang.com và góp ý ở feedback.minecraft.net. https://feedback.minecraft.net/hc/en-us/articles/43274629736717-Minecraft-Bedrock-Edition-26-0-Changelog
- **Google Play:** chính Google gợi ý dùng trả lời đánh giá để báo người dùng khi tính năng họ xin đã được làm. https://android-developers.googleblog.com/2012/06/replying-to-user-reviews-on-google-play.html
- **Câu chữ "theo góp ý cộng đồng" trong patch note:** Path of Titans ("Based on community feedback…" + thêm tuỳ chọn Arachnophobia), Predecessor ("Following your feedback…"), Remnant ("We listened to the community…"). Diablo IV 1.1.0 là ví dụ ngược: patch bị phản đối, đội hứa đăng patch note trước khi phát hành. https://pathoftitans.com/blog/may-update-patch-notes ; https://www.predecessorgame.com/news/patch-notes/patch-v1-2 ; https://www.theouterhaven.net/2020/04/remnant-from-the-ashes-swamps-of-corsus-dlc-patch-notes/ ; https://www.wepc.com/news/diablo-4-patch-feedback-heard/

### Game9K nên học

1. Đã có Bảng tin "Từ N góp ý của game thủ" và chấm báo. Mở rộng: **mỗi bản build mới của game studio** (tài liệu 54) có ô "Sửa theo góp ý" để gắn ý tưởng/góp ý của game đó; trang game hiện thẻ **"Có bản mới: sửa theo N góp ý"** (nối với kệ "Có bản mới" đã có).
2. Mỗi dòng trong ghi chú bản mới có **liên kết về ý tưởng** trên bảng (kiểu mã MCPE), và trang ý tưởng có liên kết tới bản cập nhật đã làm nó (hai chiều).
3. **Báo trong trang** (chấm xanh, đã có) cho mọi người đã gửi **hoặc đã +1** ý đó, không chỉ người gửi đầu tiên (Canny báo tất cả người bình chọn). Không email/đẩy với trẻ em.
4. Chỉ đẩy tin lớn lên chỗ nổi bật; sửa lỗi nhỏ nằm trong lịch sử bản (Steam).
5. Câu chữ mẫu tiếng Việt: "Theo góp ý của 37 game thủ: …", "Các bạn nói, Chip đã nghe:" (khớp giọng Chip), không nêu tên người gửi.

### Nên tránh

- Gắn "theo góp ý" cho thay đổi không thật sự đến từ góp ý (mất lòng tin, dễ bị phát hiện).
- Đổi game lớn bất ngờ không báo trước (bài học Diablo IV).
- Email hàng loạt mỗi lần đổi trạng thái nhỏ (Featurebase bị người dùng xin tự động, Canny cho tắt; tài liệu 62 đã chọn không báo khi chuyển "Đang xem", nên giữ).

---

## 4. Nút chia sẻ góp ý / bình luận ra mạng xã hội

### Tìm được gì

- **Không tìm được cổng game lớn nào có nút chia sẻ riêng cho một bình luận hay một góp ý** (Steam, Poki, CrazyGames, Canny: không có kết quả) **[không có bằng chứng ngược lại, nhưng tìm kiếm còn hạn chế]**. Ví dụ gần nhất ngoài ngành game: Discourse có yêu cầu "chia sẻ trích đoạn ra mạng xã hội" và nút "Share on Twitter" kiểu Product Hunt; Mozilla từng thêm link chia sẻ Twitter vào hộp bình luận. https://meta.discourse.org/t/send-a-quote-to-social-media/60234 ; https://meta.discourse.org/t/sharing-to-twitter/59716 ; https://bugzilla.mozilla.org/show_bug.cgi?id=584065
- **Cách làm kỹ thuật:**
  - Web Share API (`navigator.share`): mở bảng chia sẻ gốc của điện thoại (Zalo, Messenger… nếu cài), cần HTTPS và một cú bấm, nên kiểm `canShare` trước; chưa phải Baseline nên cần nút dự phòng. https://developer.mozilla.org/docs/Web/API/Navigator/share
  - Zalo: SDK `sp.zalo.me/plugins/sdk.js` + phần tử `zalo-share-button`, tài liệu chính thức ở developers.zalo.me/docs/social/share (chưa mở được để kiểm). https://viblo.asia/q/share-link-qua-zalo-zXRJ8eeqLGq
  - Ảnh thẻ chia sẻ (OG image): Next.js `ImageResponse` từ `next/og` (Satori + Resvg, JSX/CSS → PNG, mặc định 1200×630), đặt file `opengraph-image.tsx` trong route `/ideas/[id]` hoặc route handler đọc tham số. https://nextjs.org/docs/app/api-reference/functions/image-response ; https://vercel.com/docs/og-image-generation
- Game9K đã có bảng chia sẻ, `/s/[code]`, mã QR (task C1/C2, #45): dùng lại.

### Game9K nên học (đề xuất)

1. Chia sẻ **ý tưởng đã duyệt trên bảng**, không chia sẻ bình luận thô: link `/ideas/[slug-ý-tưởng]` (đường dẫn tiếng Anh theo skill game9k-english-urls), lời kêu gọi "Bấm +1 nếu bạn cũng muốn".
2. Thẻ OG của ý tưởng: tên game + ảnh bìa, câu ý tưởng (bản đội Game9K viết lại), số người +1, nhãn trạng thái ("Sẽ làm", "Đã làm trong bản 1.3"), linh vật Chip, logo. Ý "Đã làm" cho thẻ **"Bạn góp ý, game đã đổi"** kèm link chơi bản mới: đây là thẻ có lý do chia sẻ mạnh nhất (khoe công).
3. Thứ tự nút: Zalo, Messenger/Facebook, chép link, QR; trên điện thoại ưu tiên `navigator.share`.
4. Không ghi tên/tên đăng nhập người gửi trên thẻ (A7); trẻ em được chia sẻ link (như chia sẻ game) nhưng không có chữ của mình trên thẻ.

### Nên tránh

- Thẻ chia sẻ chứa chữ tự do của người dùng chưa kiểm duyệt (có thể bị lợi dụng phát tán nội dung xấu dưới thương hiệu Game9K).
- Nút chia sẻ ở mỗi bình luận (rối, không cổng lớn nào làm).

---

## 5. Số liệu

- **Tỉ lệ để lại đánh giá:** Steam khoảng 1 đánh giá trên 20–60 bản bán (~1,7–5%); game ngách 1/20–25, game lớn 1/50–60; lời nhắc đánh giá năm 2019 của Steam làm tỉ lệ bán/đánh giá giảm một nửa (tức nhiều người đánh giá hơn); chơi lâu thì dễ đánh giá hơn; mua giảm giá thì ít đánh giá hơn. https://www.gamedeveloper.com/marketing/what-makes-people-review-your-game-a-deep-dive-into-the-steam-s-sales-review-ratio ; https://newsletter.gamediscover.co/p/help-needed-whats-the-real-steam ; https://gamalytic.com/blog/a-deep-dive-into-the-steam-review-ratio
  - Áp cho Game9K (suy luận): game miễn phí, không cần mua, chỉ vài % người chơi sẽ viết chữ; chip chọn sẵn và nút +1 sẽ thu được nhiều tín hiệu hơn ô chữ.
- **Tác dụng của đánh giá lên quyết định:** Spiegel Research Center (Northwestern, 2017, >100.000 sản phẩm, bán lẻ, không phải game): sản phẩm có 5 đánh giá có khả năng được mua cao hơn 270% so với 0 đánh giá; lợi ích giảm nhanh sau 5 đánh giá đầu. https://spiegel.medill.northwestern.edu/How-Online-Reviews-Influence-Sales . Không tìm được số liệu tương tự cho cổng game miễn phí **[chưa có nguồn]**.
- **Toxic/spam và cách xử lý:**
  - Nhắc nhở lúc gõ (Perspective API + OpenWeb, ~500 nghìn bình luận): khoảng 1/3 người sửa bình luận sau khi được nhắc; số liệu do bên bán công cụ công bố, chưa kiểm độc lập. https://www.openweb.com/?p=6172
  - El País dùng Perspective thay vì đóng bình luận. https://blog.google/company-news/outreach-and-initiatives/google-news-initiative/how-el-pais-used-ai-make-their-comments-section-less-toxic/
  - Bộ chấm độc hại AI sai nhiều với từ chỉ danh tính (nghiên cứu 2021), không nên dùng một mình. https://arxiv.org/pdf/2102.03671v1.pdf
  - Các lớp cổng lớn dùng: chỉ tài khoản (Minecraft, itch, Roblox 13+), lọc chữ (Roblox), báo cáo/ẩn (Roblox), tác giả tự kiểm duyệt (itch), kiểm duyệt trước khi hiện (Steam events ~1 giờ), giảm hiển thị thay vì xoá (Steam off-topic), bỏ hẳn chữ tự do (Poki, Coolmath).

---

## 6. Đề xuất gọn cho Game9K (theo thứ tự làm)

1. **Phản hồi bằng chip trên trang game** (mọi người, kể cả trẻ em): thích/không thích; không thích thì hỏi lý do bằng chip. Gửi riêng cho studio + admin. Rủi ro thấp, thu nhiều tín hiệu.
2. **Góp ý theo game** 3 phần (Thích / Chưa ổn / Muốn thêm) mở rộng `/feedback` hiện có, gắn slug game; chữ tự do chỉ người lớn đã đăng nhập; giới hạn 5/giờ đã có.
3. **Bảng ý tưởng** `/ideas` (và tab trên trang game): chỉ ý đã được viết lại và duyệt; nút "+1 Mình cũng muốn"; trạng thái Đang xem / Sẽ làm / Đã làm / Đã cân nhắc.
4. **Nối với bản cập nhật**: build studio + Bảng tin gắn ý tưởng; thẻ "Sửa theo N góp ý" trên trang game; chấm báo cho cả người +1.
5. **Chia sẻ ý tưởng** bằng thẻ OG động + Zalo/Messenger/chép link/QR; ưu tiên thẻ "Đã làm".
6. **Đánh giá chữ công khai** (nếu muốn): để sau cùng, chỉ người lớn đã đăng nhập và đã khai năm sinh, kiểm duyệt trước, xếp theo hữu ích, một trả lời chính thức; hỏi luật sư về Nghị định 147 trước khi mở.
