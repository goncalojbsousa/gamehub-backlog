# Người chơi muốn gì ở cổng game web: nghiên cứu (12/2026)

Tổng hợp bằng chứng để định hướng giao diện cho cổng game chọn lọc, an toàn cho gia đình ("Netflix, không phải YouTube"). Mỗi ý có nguồn và năm. Lưu ý: bản này dựa trên kết quả tìm kiếm (trích đoạn); `poki.com` và `docs.crazygames.com` không mở trực tiếp được trong môi trường này, nên số liệu nên đối chiếu lại bản gốc trước khi trích dẫn ra ngoài.

## 1. Màn hình chơi: 30 giây đầu

- Tải nhanh quyết định tỉ lệ bấm chơi: Stickman Hook bản WebGL 40 MB tải trung vị 29,5 s; bản HTML5 6 MB còn 3,7 s và tỉ lệ chuyển sang chơi (C2P) lên 72% (Poki, 2024). [Poki blog](https://poki.com/blog/how-we-made-cannon-clash-load-fast-and-boosted-conversion)
- Ngưỡng kích thước: Poki khuyên tải ban đầu ~8–10 MB (dưới 5 MB là xuất sắc); CrazyGames giới hạn 50 MB, muốn lên trang chủ mobile phải ≤ 20 MB, đo đến lúc `gameplayStart` (2025–2026). [Poki Developers](https://developers.poki.com/guide/easy-access) · [CrazyGames tech req.](https://docs.crazygames.com/requirements/technical/)
- Mốc web chung: 53% lượt truy cập mobile bị bỏ nếu trang tải quá 3 giây (Google, 2016). [Google blog](https://blog.google/products/admanager/the-need-for-mobile-speed/)
- Bỏ màn chào, màn tiêu đề, chọn màn với người chơi lần đầu, "thả thẳng vào phần hay"; `gameplayStart` tính từ thao tác đầu tiên (Poki, 2025). [Poki easy access](https://developers.poki.com/guide/easy-access)
- Không quảng cáo trước khi người chơi trải nghiệm "một lượng gameplay hợp lý", không ngắt khi đang chơi; Poki khuyên bỏ qua quảng cáo ở lần vào chơi đầu tiên (2025). [CrazyGames ads](https://docs.crazygames.com/requirements/ads/) · [Defold/Poki best practices](https://defold.com/extension-poki-sdk/best-practices)
- Hướng dẫn điều khiển lồng vào màn chơi đầu, giảm popup; nếu dưới 50% người chơi qua được phút đầu thì onboarding có vấn đề, vì người chơi web "giống người xem TikTok" (Poki, 2026). [Poki blog – Blumgi](https://poki.com/blog/developer-spotlight-blumgi-games-part-1)

## 2. Hết ván / sau khi chơi

- Tắt autoplay trên Netflix làm phiên xem ngắn hơn ~17–18 phút và giảm ~21 phút/ngày; ma sát nhỏ cho người dùng thời gian tự quyết (UChicago, ACM CSCW 2025). [arXiv 2412.16040](https://arxiv.org/html/2412.16040v1)
- Hệ gợi ý của Netflix được cho là giảm churn vài điểm %, dàn lượt xem đều hơn sang nhiều nội dung (Gomez-Uribe & Hunt, ACM TMIS 2015). [DOI](https://doi.org/10.1145/2843948)
- Thưởng khi hoàn thành màn và có mục tiêu dài hạn (vật phẩm, sức mạnh mới) giúp người chơi chơi tiếp và quay lại (Poki, 2025). [Poki engagement](https://developers.poki.com/guide/engagement)
- Màn hình sau trận: nhiều người thoát trước khi trận kế tự chạy; nên coi là câu hỏi cần A/B test, không mặc định autoplay (Game Developer). [Game Developer](https://gamedeveloper.com/design/how-post-game-screens-keep-us-playing-or-don-t-)
- ICO liệt kê auto-play, reward loop, thông báo là cơ chế "dính" có thể vi phạm nguyên tắc công bằng với trẻ em; khuyên nhắc nghỉ và cho rời phiên "không bị ép chơi tiếp" (ICO, 2020–2024). [ICO Standard 5](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/5-detrimental-use-of-data/) · [ICO tips cho game](https://ico.org.uk/for-organisations/childrens-code-hub/top-tips-for-games-designers-how-to-comply-with-the-children-s-code)

## 3. Trang chi tiết game

- Người xem nhìn ảnh bìa trước rồi mới quyết định đọc chi tiết; trung bình ~1,8 s cho mỗi tựa, mất hứng nếu không bắt được trong ~90 s (Netflix, 2016). [Netflix – The power of a picture](https://about.netflix.com/en/news/the-power-of-a-picture) · [AARP tóm tắt](https://www.aarp.org/entertainment/television/info-2021/how-netflix-recommendations-work.html)
- Thumbnail không chữ thắng; thumbnail chủ yếu ảnh hưởng CTR, còn C2P phụ thuộc kỹ thuật (tải, vào game) (Poki, 2025). [Poki thumbnail](https://developers.poki.com/guide/thumbnail)
- Trên Steam, tooltip hover xoay 4 ảnh chụp đầu chứ không phải trailer; người dùng bấm qua ảnh theo thứ tự nên thứ tự ảnh quan trọng (quan sát thực hành, cỡ mẫu nhỏ). [Game Developer – How Steam users see your game](https://gamedeveloper.com/business/how-steam-users-see-your-game)
- Cắt: màn logo, link ra ngoài, nhiều menu trước khi chơi; thông tin điều khiển để ở Pause/Settings cho người bỏ qua tutorial (Poki, 2025). [Poki requirements](https://sdk.poki.com/new-requirements) · [Defold/Poki](https://defold.com/extension-poki-sdk)

## 4. Động lực chơi và đạo đức thiết kế

- SDT: cảm nhận tự chủ, năng lực, kết nối mỗi cái độc lập dự đoán mức thích thú và ý định chơi tiếp (Ryan, Rigby, Przybylski, 2006). [Motivation and Emotion](https://www.doi.org/10.1007/S11031-006-9051-8)
- Quantic Foundry: người chơi mobile thường không tự nhận là "game thủ", chơi phụ thuộc tình huống nhiều hơn động lực cố định; nhóm "Mobile Completionists" thích lên cấp, sưu tầm, hoàn thành mục tiêu (2016–2024). [PocketGamer.biz](https://www.pocketgamer.biz/understanding-gamer-motivations/) · [QF ECGC 2016](https://quanticfoundry.com/wp-content/uploads/2016/04/Quantic-Foundry-2016-ECGC-Gaming-Motivation-Talk.pdf)
- Streak dựa vào sợ mất (loss aversion); Duolingo báo cho giữ 2 "streak freeze" tăng DAU +0,38%, và có "khoảng trống" mềm thì động lực tốt hơn luật cứng (số liệu công ty). [Duolingo blog](https://blog.duolingo.com/how-duolingo-streak-builds-habit)
- Mặt trái: khi streak dựa trên nỗi sợ bị đứt, động lực ban đầu thường mất theo; người làm đứt streak dễ bỏ hẳn (phân tích 859 thiết kế streak; The Decision Lab). [Mobbin](https://mobbin.com/blog/streaks-are-about-losing-a-study-of-859-streak-designs.md) · [The Decision Lab](https://thedecisionlab.com/insights/consumer-insights/streak-creep-the-perils-of-too-much-gamification)
- ICO: reward loop và củng cố tích cực "như like và streak" có thể kéo người dùng ở lại; nên nudge theo hướng có lợi (nghỉ giải lao, lưu/tạm dừng giữa màn) (ICO, 2020). [ICO Standard 13](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/13-nudge-techniques/)
- 5Rights: thiết kế thuyết phục (gồm streak) gắn với lo âu, thiếu ngủ ở trẻ; không nên đẩy trách nhiệm sang trẻ và phụ huynh (2018, cập nhật 2023). [5Rights Disrupted Childhood](https://5rightsfoundation.com/uploads/Disrupted-Childhood-2023-v2.pdf)

## 5. Tìm kiếm và khám phá

- Thể loại là tiêu chí số 1 khi chọn game mới trên mobile (49%), kế đến bạn bè/gia đình (40%) (Facebook & GameRefinery, 13.000 người). [GamesBeat](https://gamesbeat.com/gamerefinery-facebook-heres-why-gamers-will-pick-up-a-new-game)
- Người chơi Steam: YouTube 57%, gợi ý của chính Steam 55,8%, truyền miệng 44,9% (GameDiscoverCo, 16.152 người, 2024). [Game Developer](https://gamedeveloper.com/press-release/how-gamers-discover-what-to-play-in-2024)
- Gợi ý "tương tự theo tag" chiếm phần lớn traffic gợi ý của một số game Steam; khi Valve đổi "More Like This" sang ưu tiên game phổ biến thay vì game giống nhất, traffic game nhỏ giảm rõ (2018). [PC Gamer](https://pcgamer.com/valve-explains-steam-discovery-bug-that-made-indie-games-harder-to-find) · [Game Developer](https://gamedeveloper.com/devs-share-a-little-more-data-on-steam-discovery)
- itch.io phải tuyển ~170 tag chuẩn và chuẩn hóa tag gần nghĩa vì tag tự do khiến người chơi tìm sót game (itch.io). [itch.io update](https://itch.io/updates/enhanced-itchio-tagging-system)
- CrazyGames có trang tag "2 người chơi – một màn hình" và gắn nhãn "Up to 2 players" cạnh thể loại: số người chơi là một trục lọc riêng. [CrazyGames 2-player](https://www.crazygames.com/t/2-player)
- Web game là nơi người chơi "quyết định chơi gì tiếp": 62% từng mua/tải game sau khi thử trên web (báo cáo do Poki đặt hàng, 2.000 người US/UK, 2026). [Poki report](https://poki.com/blog/state-of-web-gaming-report-2026)
