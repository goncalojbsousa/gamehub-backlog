# 11. Game thủ thật sự muốn gì, và mạch truyện luôn mở của 9K Metaverse

> Bản đề xuất ngày 16/12/2026. Thay cho bản trước của tài liệu này (đề xuất "khu tín ngưỡng chính thức" có cố vấn tôn giáo), vì chủ dự án đã quyết: **văn hóa trong 9K Metaverse do game thủ tự tạo, như nhóm bạn và nhóm gia đình. Game9K giữ trung lập, không có chủ đề riêng cho tôn giáo nào.**
>
> Tài liệu này gom lại mọi tư vấn trong ngày 16/12, không chỉ phần về hai repo 3D:
> - Kongregate không có cốt truyện; Neopets có Plot; Poptropica có các đảo.
> - Toạ độ XYZ, với (0,0,0) là Trạm 9K. Giữ mã mời và thêm toạ độ.
> - Mỗi nhóm chỉ có một mã mời.
> - Cốt truyện Chip và 9 Khúc (tài liệu 10).
> - Hai repo `3DPocketWorldTerrarium` và `Game9KIsland3D`.
> - Luật không cờ bạc, không NFT.
>
> Mọi quyết định thiết kế bên dưới đều dựa trên **số liệu khảo sát có nguồn** (mục 1 và mục 9).
>
> Lớp "học từ thế giới thật" (vật lý, hoá học, sinh học) nằm ở tài liệu 12.

---

## 0. Tóm tắt một trang

1. **Game thủ chơi trước hết để thư giãn và vui.** Họ chơi cùng người quen, và ngày càng muốn được thể hiện bản thân. Câu chuyện chỉ quan trọng nhất với một nhóm nhỏ. Vì vậy câu chuyện của Game9K là **một lớp nhẹ, không bắt buộc**, nằm trên kho game và trên các hành tinh nhóm. Câu chuyện không phải là cổng chặn.
2. **Văn hoá do người chơi tạo.** Mỗi nhóm (bạn bè, gia đình, câu lạc bộ, lớp học, cộng đồng tín ngưỡng, fan club…) là một hành tinh. Nhóm tự đặt **bản sắc** cho hành tinh: tên, khẩu hiệu, màu, biểu tượng, kiến trúc, lời chào và ngày hội riêng, ghép từ **bộ công cụ trung tính**. Game9K không tạo nội dung cho riêng tôn giáo nào. Mọi hành tinh có cùng công cụ, cùng luật và cùng cơ hội.
3. **Mạch truyện luôn mở, gồm ba tầng chồng lên nhau:**
   - **Trục chính:** Chip và Màn Sương Quên, chia thành từng Khúc trọn vẹn, có thể thêm mãi.
   - **Lịch hội hằng năm lặp lại.**
   - **Biên niên do chính người chơi viết nên:** các hành tinh, chòm sao và thành tích chung.

   Thêm một bí ẩn dài hạn: **Vùng Chưa Vẽ** ở rìa bản đồ, mở dần khi cả cộng đồng cùng khám phá.
4. **Bỏ khỏi bản trước:** khu tín ngưỡng chính thức, hội đồng cố vấn tôn giáo, "Mùa Ánh Sáng" gắn với lễ của từng đạo.
   **Giữ từ bản trước:** mini-game 2D có bảng điểm kỹ năng, không may rủi, Supabase Realtime thay WebSocket, bỏ Gemini, làm 2D trước rồi 3D sau.

---

## 1. Số liệu: game thủ muốn gì

> **Lưu ý về độ tin cậy.** Mạng của phiên làm việc chặn một số trang gốc (theesa.com, quanticfoundry.com, adl.org, about.roblox.com, pocketgamer.biz…). Vì vậy các con số dưới đây được lấy từ **trích đoạn của công cụ tìm kiếm** về đúng trang gốc đã ghi, chứ chưa đọc trực tiếp trang. Con số đánh dấu *(chưa kiểm chứng)* chỉ có từ nguồn phụ, hoặc các nguồn không khớp nhau. Nên đối chiếu lại trang gốc trước khi đưa vào tài liệu gọi vốn.

### 1.1 Vì sao người ta chơi

| # | Số liệu | Nguồn |
|---|---|---|
| S1 | **53%** game thủ chơi chủ yếu để **thư giãn, thoát ly**; nửa còn lại chia theo mục đích khác, trong đó nhóm "chơi để giao lưu" lớn dần ở các thế hệ trẻ | [MIDiA, 9.000 người, 9 nước, Q3/2024](https://www.midiaresearch.com/blog/why-do-gamers-play-games-half-say-mainly-to-relax-but-the-other-half-has-different-goals) |
| S2 | Người lớn ở Mỹ chơi để **thư giãn (68%)** và **vui (67%)**; 78% chơi trên điện thoại | [ESA Essential Facts 2024](https://www.theesa.com/wp-content/uploads/2024/05/Essential-Facts-2024-FINAL.pdf) *(chưa kiểm chứng: có nơi ghi thư giãn là 60%)* |
| S3 | **Sáng tạo và thể hiện bản thân: 46%** (tăng 10 điểm so với năm trước); **60%** nói việc thể hiện bản thân giờ quan trọng hơn trước; người chơi vì sáng tạo có khả năng **tăng giờ chơi cao hơn 30%** | [Fandom Inside Gaming, 5.000 người, 2024](https://about.fandom.com/news/fandom-explores-the-growing-importance-of-gaming-self-expression-in-2024-inside-gaming-report) |
| S4 | **60%** game thủ Mỹ thích game cho **tự tạo nhân vật hoặc tự xây câu chuyện**; 77% thích game thử thách trí óc | [YouGov](https://yougov.com/articles/43381-us-britain-games-consumers-prefer-playing) *(chưa rõ ngày khảo sát)* |
| S5 | **"Hoàn thành"** (sưu tập, làm trọn) nằm trong top 3 động lực ở **mọi** nhóm tuổi và giới; động lực "chiến thuật" giảm mạnh nhất từ 2015 đến 2024 | [Quantic Foundry, 1,57 triệu người, 2024](https://quanticfoundry.com/evolution-of-play/); [bài 2018](https://quanticfoundry.com/2018/08/01/casual-hardcore/) |
| S6 | Muốn **gắn bó cảm xúc với câu chuyện**: khoảng **20%** người 18–34 tuổi, 12% người 35–44, 4% người trên 55 | [YouGov ~2023](https://yougov.com/articles/46268-indie-gamers-seek-a-more-intimate-connection-with-video-games) |
| S7 | Chỉ **26%** coi cốt truyện là yếu tố quan trọng nhất của một game nhập vai | [Statista 12/2021](https://www.statista.com/statistics/1310534/immersive-gaming-attractive-ideas/) *(chưa kiểm chứng)* |

**Kết luận:** câu chuyện nên làm **gia vị**, không phải món chính. Món chính là thư giãn, chơi cùng người quen, thể hiện bản thân và sưu tập.

### 1.2 Chơi cùng ai

| # | Số liệu | Nguồn |
|---|---|---|
| S8 | **74%** người chơi Mỹ chơi cùng người khác; 55% chơi cùng người khác hằng tuần | [ESA 2024](https://www.theesa.com/wp-content/uploads/2024/05/Essential-Facts-2024-FINAL.pdf) |
| S9 | Chơi cùng ai: **bạn bè 66%**, bạn chỉ quen trên mạng 40%, anh chị em 32%, người thân khác 28%, vợ hoặc chồng 21%, con 19%, cha mẹ 16% | [ESA 2025](https://www.theesa.com/wp-content/uploads/2025/06/2025-Essential-Facts-Booklet-05-30-25-RGB.pdf) *(chưa rõ cơ số)* |
| S10 | Trong số người chơi đều đặn, ai chơi **trực tiếp với gia đình hoặc bạn bè** có tỉ lệ "đang sống tốt" là **50%**, còn ai chơi online với **người lạ** chỉ **42%** | [Gallup 2025](https://news.gallup.com/poll/696956/video-games-wellbeing-playing-together-matters.aspx) (tương quan, không phải nhân quả) |
| S11 | **Số bạn bè** trong game là yếu tố dự báo mạnh về việc người chơi ở lại (51.104 người chơi) | [Park và cộng sự, 2017](https://arxiv.org/abs/1702.08005) |
| S12 | Người không ở trong guild WoW có tỉ lệ bỏ game **cao gấp 1,33 lần** | [arXiv 2020](https://arxiv.org/abs/2006.15735) (bản chưa bình duyệt) |
| S13 | Đông Nam Á: khoảng **60%** thích chơi cùng bạn bè | [Niko Partners/Google qua The Star, 2020](https://www.thestar.com.my/tech/tech-news/2020/09/23/report-south-east-asias-gamers-prefer-collaborative-play-titles-with-local-flavour) *(chưa kiểm chứng)* |
| S14 | Giới trẻ Việt: **58%** chơi để gắn kết với bạn bè và người thân; 60% chơi khi căng thẳng | [TotallyAwesome qua Brands Vietnam](https://www.brandsvietnam.com/congdong/topic/334227-TotallyAwesome-60-gioi-tre-Viet-Nam-choi-game-de-giai-toa-stress) *(chưa rõ năm)* |

**Kết luận:** **hành tinh nhóm (bạn bè, gia đình, cộng đồng) phải là trung tâm**, không phải phần phụ. Hợp tác với người quen quan trọng hơn đấu với người lạ.

### 1.3 Ai sáng tạo, ai xem

| # | Số liệu | Nguồn |
|---|---|---|
| S15 | Roblox: khoảng 3,5 triệu nhà phát triển trên khoảng 380 triệu người dùng tháng, tức **khoảng 1% người dùng là người tạo** | [Roblox metrics](https://brands.roblox.com/metrics-insights) (tỉ lệ do chúng tôi tự tính, số MAU chưa kiểm chứng) |
| S16 | Fortnite: đảo do người chơi làm chiếm **36,5%** giờ chơi năm 2024, lên **47%** vào 5/2026; hơn 70% người chơi chơi cả hai loại | [Epic 2024](https://create.fortnite.com/news/fortnite-ecosystem-2024-year-in-review-celebrating-creators-and-looking-ahead); [PocketGamer.biz 2026](https://www.pocketgamer.biz/unreal-engine-for-fortnite-creator-payouts-surpass-1bn/) |
| S17 | Dreams (PS4) có hơn 150.000 sáng tạo nhưng **ngừng cập nhật năm 2023**: công cụ tạo mà thiếu vòng chơi và vòng xã hội thì chững lại | [GamingBolt 2020](https://gamingbolt.com/dreams-has-over-150000-dreams-5000-new-creations-published-each-week) |

**Kết luận:** **ít người tạo, nhiều người xem.** Công cụ tạo bản sắc phải đủ đơn giản để cả nhóm cùng làm trong 5 phút. Cũng cần một **nơi trưng bày** để số đông được ghé thăm và thả tim.

### 1.4 Mạch truyện theo mùa: cái gì hiệu quả, cái gì phản tác dụng

| # | Số liệu | Nguồn |
|---|---|---|
| S18 | **90/100** game mobile doanh thu cao nhất ở Mỹ chạy sự kiện theo mùa | [GameRefinery qua PocketGamer.biz, 2021](https://www.pocketgamer.biz/90-percent-grossing-mobile-games-seasonal-events) |
| S19 | Bản cập nhật cốt truyện Genshin 2.1 thu **151 triệu USD trong 7 ngày**, khoảng 5 lần tuần trước. Nhưng các bản 4.x về sau chỉ còn khoảng 13–15 triệu USD ngày ra mắt, và chi tiêu năm thứ năm giảm 42% | [Game World Observer 2021](https://gameworldobserver.com/2021/09/10/genshin-impact-generated-150-million-in-7-days-more-than-its-total-revenue-for-august); [PocketGamer.biz](https://www.pocketgamer.biz/genshin-impact-celebrates-five-years-and-64bn-on-mobile-but-annual-spend-is-down-42) |
| S20 | Bungie thừa nhận cấu trúc mùa của Destiny 2 đã **"trở nên dễ đoán"**, nên đổi sang các "episode" lớn hơn | [PC Gamer 2023](https://www.pcgamer.com/destinys-story-structure-may-have-become-predictable-admits-bungie-as-it-pivots-to-episodes-to-pleasantly-surprise-players-more-often) |
| S21 | Destiny 2 **gỡ nội dung cũ** (Content Vault) và gây phản ứng kéo dài; về sau Bungie hứa không gỡ cả bản mở rộng nữa | [PC Gamer](https://pcgamer.com/bungie-will-no-longer-sunset-whole-expansions-from-destiny-2) |
| S22 | Fortnite đưa **bản đồ cũ trở lại** (OG, 11/2023) và có ngày đông nhất lịch sử: **44,7 triệu người chơi**; sau đó OG thành chế độ cố định | [Fortune 2023](https://fortune.com/2023/11/06/fortnite-record-players-epic-games-fortniteog/) |
| S23 | Sự kiện chung một lúc: Galactus **15,3 triệu** người cùng lúc; Travis Scott chạy **5 suất**, tổng **27,7 triệu** người | [GamesRadar](https://gamesradar.com/fortnite-hits-153-million-concurrent-players-in-biggest-live-event-ever); [Game Developer](https://gamedeveloper.com/business/-i-fortnite-s-i-virtual-travis-scott-gig-attracted-a-record-12-3-million-concurrent-players) |
| S24 | Sky: Children of the Light (xã hội, không bạo lực, chạy theo mùa) vượt **300 triệu lượt tải** sau 6 năm, với hơn 28 mùa truyện và lịch lễ hội lặp lại hằng năm | [thatgamecompany 2026](https://thatgamecompany.com/thatgamecompany-marks-20-years-of-emotional-storytelling-through-play/) |
| S25 | No Man's Sky: các bản mở rộng **miễn phí** đưa lượng người chơi lên **110.893** người cùng lúc trên Steam năm 2025, cao nhất sau 9 năm (trùng đợt giảm giá) | [GamesRadar 2025](https://www.gamesradar.com/games/survival/no-mans-skys-biggest-steam-player-count-boom-in-9-years-sees-it-topple-behemoths-banana-and-bongo-cat-and-hello-games-boss-sean-murray-is-delighted-god-sends-his-toughest-battles-for-his-strongest-soldiers) |
| S26 | Minecraft **bỏ** "Mob Vote" (chọn 1 mất 2) sau kiến nghị hơn 300.000 chữ ký nói nó "xé đôi cộng đồng" | [TechRadar 2024](https://techradar.com/gaming/consoles-pc/over-300000-players-have-signed-a-petition-to-end-the-minecraft-mob-vote) |
| S27 | Nỗi sợ bỏ lỡ (FOMO) **gắn với chơi game có vấn đề** (khảo sát 421 người); cộng đồng hô hào quanh banner giới hạn thời gian làm FOMO và chi tiêu tăng (265 thiếu niên) | [Scienmag](https://scienmag.com/gaming-fomo-tracks-problematic-gaming-in-a-421-player-survey/) *(chưa rõ tạp chí)*; [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC13674343/) |
| S28 | Hơn **60%** giờ chơi năm 2023 dành cho game **ít nhất 6 năm tuổi** và vẫn cập nhật đều | [Newzoo qua GameSpot](https://gamespot.com/articles/60-of-all-playtime-in-2023-was-spent-on-live-service-games-more-than-six-years-old/1100-6522366/) |

**Kết luận về cấu trúc truyện:**

- **Giữ nhịp đều, nhưng thay đổi hình thức** để không thành lối mòn (S19, S20).
- **Nội dung cũ phải còn lại hoặc quay lại**, không xoá (S21, S22).
- **Khoảnh khắc chung** kéo người chơi rất mạnh, nhưng phải **chạy nhiều suất** (S23).
- Truyện **chia thành từng phần trọn vẹn trên một thế giới chung** là cách dễ mở rộng nhất (S24).
- **Góp sức chung, không chia phe** (S26).
- **Không FOMO** (S27).
- Game sống lâu được nhờ cập nhật đều (S28).

### 1.5 Cổng game web, người chơi Việt Nam, an toàn

| # | Số liệu | Nguồn |
|---|---|---|
| S29 | Poki: **hơn 100 triệu người chơi mỗi tháng** (2026). 37% chơi game web nhiều lần mỗi ngày; mỗi phiên **11–20 phút**, thử **2–3 game** | [Poki 2026](https://poki.com/blog/state-of-web-gaming-report-2026) |
| S30 | Điều người chơi game H5 muốn nhất: **tải nhanh, lưu được tiến trình, ít quảng cáo, chơi tốt trên điện thoại**. **64%** coi trọng bảng xếp hạng và chia sẻ điểm (74% ở tuổi 13–20) | [Newzoo × Google, 2/2026](https://gamedevreports.substack.com/p/google-and-newzoo-the-h5-gaming-audience) |
| S31 | Trên điện thoại, mỗi phiên chơi dài trung bình (trung vị) **4,45 phút**; game giải đố giữ chân ngày thứ 7 tốt nhất. Trung vị giữ chân: **D1 khoảng 22%, D7 khoảng 4%** | [GameAnalytics Q1/2024](https://gameanalytics.com/reports/mobile-games-benchmarks-q1-2024); [2025](https://investgame.net/wp-content/uploads/2025/02/2025-GameAnalytics-Mobile-Gaming-Benchmarks.pdf) |
| S32 | **78%** nói quảng cáo trong game làm hỏng trải nghiệm; 72% nói vậy về mua vật phẩm trong game | [YouGov UK 12/2022](https://yougov.com/articles/46578-in-game-adverts-micro-transactions-are-among-gamers-biggest-gaming-complaints) |
| S33 | Việt Nam: **hơn 55 triệu** game thủ (54,4% dân số, 2024); khoảng 54 triệu chơi trên điện thoại; **chỉ 7–10% trả tiền** | [Niko Partners 2025](https://nikopartners.com/?p=12762); [PocketGamer.biz 2026](https://www.pocketgamer.biz/vietnams-mobile-games-market-reached-825m-in-revenue-in-2025) |
| S34 | Việt Nam: **mô phỏng, giải đố và arcade** chiếm khoảng **66%** lượt tải game mobile | [Mobidictum 2025](https://mobidictum.com/?p=402234) |
| S35 | Lý do chơi hàng đầu ở Việt Nam, Thái Lan, Singapore: **giải toả căng thẳng, vui, thư giãn**; câu trả lời phổ biến nhất về chi tiêu là "không chi" | [GMO Research 6/2024](https://gmo-research.ai/en/resources/studies/2024-study-gaming-insights-player-trends) |
| S36 | **76%** người lớn bị quấy rối khi chơi online; quấy rối nhắm vào **danh tính** ở thiếu niên lên **37%**; **20%** chi tiêu ít hơn vì bị quấy rối | [ADL 2023 (công bố 2/2024)](https://www.adl.org/resources/report/hate-no-game-hate-and-harassment-online-games-2023) |
| S37 | Roblox **cấm nội dung về chính trị thực**, coi **tôn giáo là nhóm được bảo vệ** khỏi thù ghét, và từ 8/2025 gắn **nhãn "Vấn đề nhạy cảm"** cho trải nghiệm xoay quanh chủ đề chính trị, xã hội, tôn giáo (không đứng về phía nào) | [Roblox Community Standards](https://about.roblox.com/community-standards); [Axios](https://www.axios.com/roblox-romance-politics-standards-bc55bc7c-6d18-4a6d-8cf7-dcaede9ac9c6.html) |
| S38 | Cơ chế casino chiếm khoảng **43%** doanh thu của top 100 game casual | [AppMagic 2025 qua Mobidictum](https://mobidictum.com/appmagic-liveops-report-2025/). Game9K **cố ý từ bỏ** khoản này theo luật không cờ bạc |

---

## 2. Từ số liệu ra nguyên tắc thiết kế

| Nguyên tắc | Dựa trên | Hệ quả cho Game9K |
|---|---|---|
| **N1. Chơi được ngay, vui trong 10 giây, mỗi lần vào 5–20 phút** | S1, S2, S29, S31, S35 | Mỗi chương truyện gắn với **một ván game sẵn có**; đọc thoại của Chip dưới 20 giây; bỏ qua được |
| **N2. Hành tinh nhóm là trung tâm** | S8–S14 | Trang chủ hiện hành tinh của bạn, rồi đến bạn bè trong nhóm, rồi thử thách chung. Không ghép trận với người lạ |
| **N3. Bản sắc do người chơi tự tạo** | S3, S4, S15–S17 | Bộ công cụ "Bản sắc hành tinh" trung tính, làm xong trong 5 phút; có nơi trưng bày hành tinh mở cửa |
| **N4. Sưu tập công bằng** | S5 | Mảnh ký ức, con dấu hành tinh, vật trang trí. Nhận được bằng chơi, **không bao giờ ngẫu nhiên** |
| **N5. Câu chuyện là gia vị** | S6, S7 | Không khoá game sau câu chuyện; câu chuyện thưởng thêm, không bắt buộc |
| **N6. Nhịp đều, hình thức đổi** | S18–S20, S24, S28 | Mỗi Khúc có một **kiểu chơi mới** (ghép hình, khám phá, hợp tác, sáng tạo), không lặp cùng khuôn |
| **N7. Không xoá gì** | S21, S22, S27 | Thư viện truyện vĩnh viễn. Vật phẩm sự kiện **quay lại** vào năm sau |
| **N8. Góp sức chung, không chia phe** | S23, S26 | Mục tiêu chung toàn vũ trụ; ai góp cũng được thưởng như nhau; sự kiện chạy nhiều suất theo giờ Việt Nam |
| **N9. Bảng điểm kỹ năng, ưu tiên bạn bè** | S30 | Mỗi mini-game có bảng tuần; mặc định xếp hạng trong nhóm, sau đó mới đến toàn cục |
| **N10. Trung lập và an toàn như nền tảng lớn** | S36, S37 | Luật chung cho mọi hành tinh (mục 4); không có chủ đề do Game9K đặt ra cho riêng tôn giáo nào |
| **N11. Nhẹ, nhanh, ít quảng cáo, miễn phí** | S30, S32, S33 | Giữ ngân sách tải trang, bộ test điện thoại; không bán vật phẩm; dựa vào số đông 90% không trả tiền |
| **N12. Mini-game theo gu Việt** | S34, S31 | Ưu tiên giải đố, mô phỏng, arcade |

---

## 3. Văn hoá do người chơi tạo: "Bản sắc hành tinh"

### 3.1 Ý tưởng

- **Tạo nhóm mới = tạo hành tinh** (giữ quy tắc ở tài liệu 10):
  - Tên nhóm là tên hành tinh.
  - Hệ thống cấp toạ độ ngẫu nhiên.
  - Vào nhóm bằng **mã mời** (mỗi nhóm chỉ một mã).
  - QR mời mang cả mã lẫn toạ độ.
- Sau khi tạo, cả nhóm cùng dựng **Bản sắc hành tinh**. Đây chính là "văn hoá" của nhóm:

| Thành phần | Cách chọn | Ghi chú |
|---|---|---|
| Khẩu hiệu | Chữ, tối đa 60 ký tự | Qua bộ lọc từ ngữ |
| Bảng màu | Chọn 3 màu | Không dùng tổ hợp màu sẵn của cờ quốc gia |
| Biểu tượng | Bộ khoảng 60 biểu tượng **trung tính**: sao, trăng, mặt trời, lá, hoa, sóng, núi, chim, cá, đèn lồng, ngọn lửa, trái tim, bàn tay, quyển sách, nốt nhạc… Ghép thêm khung và màu | Giai đoạn đầu **không tải ảnh lên**, để tránh biểu tượng thù ghét hay chính trị |
| Kiến trúc | Bộ khối dựng: mái cong, mái vòm, tháp nhọn, cổng vòm, nhà sàn, lầu, cột, cửa sổ kính màu, vườn, hồ nước, cầu… | Khối mang **tên theo hình dạng**, không gắn tôn giáo. Nhóm tự ghép thành công trình mình muốn |
| Lời chào | Một câu chào riêng khi khách ghé | Qua bộ lọc |
| Ngày hội của hành tinh | Tự đặt tên và ngày (ví dụ "Ngày Thành Lập", "Hội Trăng Rằm Lớp 7A") | Hành tinh tự trang trí vào ngày đó; thành viên nhận một con dấu |
| Nhạc nền | Chọn từ thư viện nhạc miễn phí bản quyền | Không tải nhạc lên |
| Nhãn chủ đề (tự gắn) | Bạn bè, Gia đình, Lớp học, Câu lạc bộ, Fan, **Tín ngưỡng / tâm linh**, Nghệ thuật, Thể thao… | Nhãn do **nhóm tự chọn**, dùng để người khác lọc. Game9K không chấm hay xếp hạng nhãn nào |

**Một cộng đồng tín ngưỡng** (nhóm thanh niên giáo xứ, nhóm Phật tử, nhóm bạn Hồi giáo…) dùng **đúng các công cụ như mọi nhóm khác**:

- Tự ghép mái vòm, tháp nhọn hay mái cong; tự đặt ngày hội của mình; tự gắn nhãn "Tín ngưỡng / tâm linh".
- Game9K không làm sẵn, không quảng bá, không cấm, và áp **cùng một luật** cho tất cả.

### 3.2 Ghé thăm và trưng bày

| Loại hành tinh | Mặc định | Ai ghé được |
|---|---|---|
| Gia đình | **Ẩn**, không bao giờ mở | Chỉ thành viên |
| Nhóm bạn / câu lạc bộ / cộng đồng | Ẩn | Chủ nhóm có thể bật "Mở cửa đón khách". Khi đó hành tinh hiện trên bản đồ; khách **không thấy tên thật hay email** của thành viên |

- **Phòng trưng bày "Hành tinh tuần":** chọn từ các hành tinh đã mở cửa, theo lượt thả tim của khách. Mỗi nhóm chỉ được chọn một lần mỗi quý, để nhóm lớn không chiếm chỗ mãi.
- **Không có bảng xếp hạng theo nhãn chủ đề**, ví dụ không có "nhãn nào nhiều hành tinh nhất". Như vậy tránh được việc so bì giữa các cộng đồng.

### 3.3 Chòm sao: cách mở rộng lâu dài

- Nhiều hành tinh có thể **nối thành một Chòm sao**: các lớp trong một trường, các nhóm trong một câu lạc bộ, nhiều gia đình trong một dòng họ, nhiều nhóm của một cộng đồng.
- Chòm sao có **tên chung, ngày hội chung và mục tiêu tuần chung**. Mỗi hành tinh vẫn giữ mã mời và quyền riêng của mình.
- Đây là "đơn vị văn hoá" lớn hơn, **hoàn toàn do người chơi lập**. Nó giống guild hay clan, thứ mà số liệu cho thấy giữ chân người chơi (S11, S12).

---

## 4. Luật Vũ Trụ 9K: một luật chung cho mọi hành tinh

Học theo cách Roblox xử lý (S37), áp như nhau cho mọi nhóm:

1. **Không chính trị thực:** không nhân vật hay đảng phái chính trị có thật, không cờ quốc gia, không bản đồ lãnh thổ, không chuyện thời sự gây tranh cãi.
2. **Không thù ghét:** tôn giáo, dân tộc, giới tính, quê quán và ngoại hình là các nhóm **được bảo vệ**. Chế giễu hay xúc phạm bất kỳ nhóm nào bị gỡ ngay.
3. **Không lôi kéo người lạ:** ở kênh công khai (khách ghé, trưng bày, bình luận) không kêu gọi người khác gia nhập tổ chức hay niềm tin. Bên trong hành tinh của mình, nhóm tự do sinh hoạt.
4. **Không mua bán, không cờ bạc:** không vòng quay, không xúc xắc ăn điểm, không hộp quà ngẫu nhiên, không bán vật phẩm, không NFT. Đây là luật cố định của Game9K.
5. **An toàn cho người dưới 18 tuổi:**
   - Hành tinh có nhãn "Tín ngưỡng / tâm linh" hoặc có chủ đề nhạy cảm **không hiện trong trưng bày công khai** cho tài khoản dưới 13 tuổi, giống nhãn "Vấn đề nhạy cảm" của Roblox.
   - Trẻ vẫn tham gia được nếu được mời bằng mã.
6. **Báo cáo và xử lý:**
   - Mọi chữ do người chơi viết đều qua bộ lọc.
   - Có nút báo cáo ở mọi nơi khách nhìn thấy.
   - Hành tinh nhận đủ báo cáo sẽ tạm ẩn khỏi bản đồ chờ xem xét.
   - Chủ nhóm chịu trách nhiệm cho nội dung hành tinh.
7. **Chatbot Chip trung lập:** không bàn đúng sai giữa các niềm tin hay quan điểm chính trị, và lịch sự chuyển sang chủ đề khác.

---

## 5. Mạch truyện luôn mở: ba tầng

### 5.1 Tầng 1, trục chính: Chip và Màn Sương Quên (giữ tài liệu 10, mở rộng cấu trúc)

- **Khung không đổi:**
  - Màn Sương Quên làm vũ trụ nhạt màu; nó là sự chán nản, không phải phe ác.
  - Chơi game, chơi cùng nhau và **nghỉ ngơi đúng lúc** thắp lại màu.
  - Chip tìm lại ký ức.
- **Đơn vị kể chuyện là Khúc:**
  - Mỗi Khúc dài 1–3 tuần và **trọn vẹn**: có mở đầu, giữa và kết.
  - Người mới vào được từ bất kỳ Khúc nào, giống mỗi hòn đảo của Poptropica hay mỗi mùa của Sky (S24).
- **Vòng:**
  - 9 Khúc làm thành một Vòng; mỗi Vòng ứng với một năm âm lịch, có một Người giữ cung Con Giáp dẫn chuyện.
  - Vòng 1 là năm Đinh Mùi 2027, Vòng 2 là năm Mậu Thân 2028…
  - 12 Vòng là 12 năm, sau đó lại tiếp với người giữ cung trở lại. **Truyện không có kết thúc vũ trụ.**
- **Mỗi Khúc đổi kiểu chơi (N6).** Ví dụ Vòng 1:

| Khúc | Kiểu chơi chủ đạo | Ví dụ |
|---|---|---|
| 0 · Khởi hành (Giáng Sinh 2026) | Hướng dẫn và tạo hành tinh | Chip thức dậy, cả nhóm dựng bản sắc đầu tiên |
| 1 · Mây Đầu Năm (Tết) | Thử thách ngày | Mỗi ngày một game của thử thách Tết đã có |
| 2 · Đảo Hoa Hồng | Kết nối | Gửi một game thách đấu cho bạn trong nhóm |
| 3 · Mầm Xuân | Giải đố | Chuỗi game giải đố, có bảng điểm kỹ năng |
| 4 · Biển Nắng | Khám phá | Mở 8 Hành tinh Học, đi tìm Mảnh Ký Ức |
| 5 · Trăng Rằm | Hợp tác gia đình | Chương chỉ mở khi đủ thành viên nhóm gia đình cùng chơi |
| 6 · Đêm Bí Ngô | Thử thách tốc độ | Arcade, đua thời gian với bạn bè |
| 7 · Lá Đỏ | Sáng tạo | Thi trang trí hành tinh, cả vũ trụ thả tim |
| 8 · Băng Tuyết | Khoảnh khắc chung | Sự kiện cùng lúc, **chạy 3 suất** theo giờ Việt Nam (S23) |

- **Bí ẩn dài hạn** (để luôn có lý do quay lại):
  - Màn Sương đến từ đâu? Mỗi Vòng hé lộ một mảnh.
  - Chừa sẵn các "sợi chỉ" để mở rộng mà không phải viết lại phần cũ: tín hiệu lạ từ rìa bản đồ, một robot giống Chip đã gặp ở Khúc 4, những ngọn hải đăng không ai xây.

### 5.2 Tầng 2, lịch hội hằng năm

- Các dịp Game9K đã và sẽ chạy (Giáng Sinh, Tết, Valentine, Trung Thu, Halloween, 20/11) **lặp lại mỗi năm**, như lịch "Days of" của Sky (S24).
- Vật phẩm của năm trước **quay lại** năm sau (N7), không độc quyền vĩnh viễn.
- Ngoài ra, **mỗi hành tinh và mỗi chòm sao có ngày hội tự đặt** (mục 3.1). Lịch của vũ trụ vì thế do người chơi làm dày thêm, không phải Game9K chọn hộ.

### 5.3 Tầng 3, Biên niên 9K do người chơi viết

- **Vùng Chưa Vẽ:**
  - Bản đồ khởi đầu ở bán kính 27 quanh Trạm 9K. Phía ngoài là sương.
  - Mỗi ván chơi trọn vẹn của **bất kỳ ai** góp một chút ánh sáng vào vòng đang mở.
  - Khi cả cộng đồng thắp đủ một vòng, vòng tiếp theo mở ra, mang theo một Hành tinh Câu chuyện mới.
  - **Không đặt hạn chót** (không FOMO). **Ai đã góp đều nhận cùng một phần thưởng**, và người đến sau vẫn nhận được khi góp ở vòng kế tiếp. Cách thưởng này giống Plot của Neopets.
- **Huyền thoại hành tinh:**
  - Chủ nhóm viết tiểu sử hành tinh tối đa 280 ký tự, qua bộ lọc.
  - Những mốc thật được ghi tự động vào **Biên niên 9K**, ví dụ "Hành tinh Lớp 7A là hành tinh đầu tiên giữ chuỗi 100 ngày".
  - Chip đôi khi nhắc đến các mốc này trong thoại. Người chơi thấy **mình có mặt trong câu chuyện**.
- **Không có bầu chọn "chọn 1 mất 2"** (S26). Nếu cho cộng đồng chọn, thứ không được chọn sẽ ra sau chứ không bị bỏ.

### 5.4 Cách thêm nội dung mới mà không phá cái cũ (để mở rộng sau này)

- Mỗi Khúc là **một file JSON** (thoại, game gắn kèm, phần thưởng, kiểu chơi) cộng với các khoá dịch cho 12 ngôn ngữ. Thêm Khúc mới **không cần đổi database**.
- **"Kinh điển" của truyện:** một trang ghi các luật không được phá. Ví dụ:
  - Không ai chết.
  - Màn Sương không bao giờ là một người hay một phe.
  - Không nhân vật nào thuộc về tôn giáo hay quốc gia có thật.
  - Chip không bao giờ trách người chơi vì đã nghỉ.
- Ai viết thêm cũng đọc trang này trước.
- Thư viện truyện **giữ mọi Khúc cũ**: chơi lại được, đọc lại được.

---

## 6. Chỗ của hai repo 3D trong bức tranh

| Phần | Lấy từ đâu | Khi nào |
|---|---|---|
| Bản đồ XYZ 2D trong Next.js | Tự làm, nhẹ | Ngay |
| Bản đồ 3D (xem chòm sao, bay giữa hành tinh) | `SpacePlanets.ts` và `SpaceCoordinatePanel.tsx` của Terrarium (commit 7567ee4) | Sau khi bản 2D chạy ổn, ở route tải lười `/world` |
| Hành tinh nhóm 3D | 35 giao diện và 25+ công cụ dựng của Terrarium; thêm các khối kiến trúc trung tính cho "Bản sắc" | Sau 2D |
| Ghé thăm cùng lúc nhiều người | Cách đồng bộ của `multiplayer_hub.ts` (Island), chuyển sang **Supabase Realtime** vì Vercel không giữ WebSocket | Giai đoạn sau |
| Bộ lọc nội dung | Danh sách chặn trong `content_policy.ts` của Island: chính trị, thương hiệu, kích động | Ngay, viết lại bên Game9K |
| Mini-game trong không gian 3D | Cờ ca-rô, Connect Four của Island, với **AI cục bộ** thay cho Gemini | Giai đoạn sau |

---

## 7. Dữ liệu (một migration khi bắt đầu làm, theo CLAUDE.md)

Phác thảo, chưa viết SQL:

- `FriendGroup`:
  - thêm `x, y, z smallint` (duy nhất), `onMap boolean default false`;
  - thêm `motto`, `palette`, `emblem` (mã biểu tượng), `greeting`, `festivalName`, `festivalDate`, `musicKey`, `topicTags text[]`, `legend` (280 ký tự).
- `PlanetBlock`: vật trang trí và khối kiến trúc đã đặt trên hành tinh (ai đặt, lúc nào).
- `Constellation` và `ConstellationMember` (nhóm ↔ chòm sao, có lời mời và chấp nhận).
- `RingProgress`: tiến độ thắp sáng từng vòng của Vùng Chưa Vẽ, và `RingContribution` (người chơi đã góp).
- `ChronicleEntry`: các mốc tự động của Biên niên.
- `StoryProgress`: Khúc và chương đã chơi.
- `PlanetReport`: báo cáo nội dung và trạng thái xử lý.

Nội dung truyện (Khúc, thoại, kinh điển) để ở **JSON trong repo**, duyệt qua pull request, không để trong database.

---

## 8. Lộ trình đề xuất

| Giai đoạn | Thời gian | Nội dung | Đo bằng |
|---|---|---|---|
| **A · Khúc 0** | đến 24/12/2026 | Thoại Chip cho Khúc 0; toạ độ XYZ cho nhóm (một migration); bản đồ 2D đơn giản; QR mời mang toạ độ | Số nhóm mới tạo; tỉ lệ người mới vào nhóm trong 7 ngày đầu |
| **B · Bản sắc hành tinh** | tháng 1/2027 | Bộ công cụ bản sắc (màu, biểu tượng, khẩu hiệu, ngày hội, nhãn); Luật Vũ Trụ 9K; báo cáo; bộ lọc | Tỉ lệ nhóm dựng bản sắc; số báo cáo trên 1.000 hành tinh |
| **C · Khúc 1 Tết + Thư viện truyện** | 30/01–12/02/2027 | Gắn với sự kiện Tết đã có | Tỉ lệ quay lại sau 7 ngày (D7) của người chơi có hành tinh, so với người không có |
| **D · Ghé thăm và trưng bày** | tháng 2–3/2027 | Mở cửa đón khách, thả tim, Hành tinh tuần, chặn hiển thị cho dưới 13 tuổi | Lượt ghé mỗi hành tinh mở cửa |
| **E · Chòm sao + Vùng Chưa Vẽ** | quý 2/2027 | Mục tiêu chung toàn vũ trụ, Biên niên | Tỉ lệ người góp; số chòm sao |
| **F · Mini-game và 3D** | quý 2–3/2027 | Mini-game giải đố, arcade 2D; bản đồ 3D tải lười; ghé thăm cùng lúc bằng Supabase Realtime | Ngân sách hiệu năng; bộ test điện thoại |

Chỉ số chính để biết hướng này đúng: **D7 và D30 của người chơi trong nhóm so với người chơi một mình**. S11 và S12 dự báo nhóm sẽ giữ chân tốt hơn. Nếu số liệu của chính Game9K không cho thấy điều đó, cần xem lại.

---

## 9. Rủi ro

| Rủi ro | Cách giảm |
|---|---|
| Người chơi dùng bản sắc để chế giễu hoặc gây chia rẽ | Chỉ dùng bộ biểu tượng và khối dựng sẵn (không tải ảnh lên); bộ lọc chữ; báo cáo; tự ẩn khi bị báo cáo nhiều; ẩn hành tinh nhạy cảm với tài khoản dưới 13 tuổi |
| Bị coi là thiên vị một cộng đồng | Game9K không tạo nội dung cho riêng nhóm nào; không xếp hạng theo nhãn; Hành tinh tuần giới hạn mỗi nhóm một lần mỗi quý |
| Ít người tự tạo (khoảng 1%, S15) | Tạo bản sắc thật nhanh, có mẫu gợi ý; làm theo nhóm; số đông thì ghé thăm và thả tim |
| Truyện bị đoán trước, sức hút giảm dần (S19, S20) | Mỗi Khúc một kiểu chơi; có bí ẩn dài hạn; Biên niên từ người chơi |
| FOMO | Không hạn chót cho mục tiêu chung; thư viện vĩnh viễn; vật phẩm quay lại |
| 3D nặng | 2D trước; 3D tải lười; bộ test điện thoại trong CI |
| Số liệu trích dẫn chưa đọc trực tiếp từ trang gốc | Đối chiếu trang gốc trước khi dùng cho nhà đầu tư; ưu tiên các số không đánh dấu *(chưa kiểm chứng)* |

---

## 10. Việc cần chủ dự án quyết

1. Có làm **Giai đoạn A** kịp 24/12 không? Phần này gồm migration toạ độ nhóm và áp lên Supabase một lần.
2. Danh sách **nhãn chủ đề** cho nhóm tự gắn (bản nháp ở mục 3.1).
3. Có cho **Chòm sao** ngay từ năm đầu, hay để quý 2/2027?
