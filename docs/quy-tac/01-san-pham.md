# 01 · Sản phẩm: Game9K là gì

## Một câu

**Game9K là cổng game HTML5 miễn phí cho người Việt, kiểu Poki/CrazyGames: chỉ đưa lên những game thật tốt, một chạm là chơi, chơi được trên điện thoại, chơi một mình hay cùng bạn bè và gia đình.**

Địa chỉ chính thức: **https://game9k.com**, không có www (chủ dự án chốt 18/12/2026). `www.game9k.com` chuyển 308 về đây; canonical, sitemap, robots.txt, ảnh chia sẻ đều dùng địa chỉ này. Bản cũ `game9khub.vercel.app` gửi `noindex`.

## Sứ mệnh (chủ dự án, 17/12/2026, sửa lần 2 cùng ngày)

**Chung tay chăm sóc thế giới con người được trao tặng, và thương yêu nhau.** Học tốt mà không khô khan, không bị ép thì học bằng cách chơi game. Cổng gom thật nhiều game giải trí và game học tập cho sứ mệnh này. Hình mẫu có thật: năm 2011, game thủ một trò chơi gấp protein đã giúp các nhà khoa học giải một bài toán về virus mà họ bế tắc hơn 10 năm.

- **Không có truyện hư cấu.** Bản đầu (vật thể ngoài vũ trụ "Khối Lạnh", hạn chót, ám chỉ phim) đã **bỏ**. Các mốc sự kiện bám ngày có thật trong năm (theo lịch Kitô giáo, Tết và thiên văn thật).
- **Tên mốc người xem thấy** (chủ dự án duyệt 17/12/2026, vì luật quảng cáo và luật tín ngưỡng, tôn giáo quản chặt). Chỉ dùng tên ở cột phải; không dùng chữ "Lễ …", "Chúa", "Kinh Thánh" trên trang, thẻ chia sẻ, thông báo, quảng cáo.

  | Ngày | Tên hiển thị |
  | --- | --- |
  | 18/12 → 31/12/2026 | **Mùa Giáng Sinh 2026** (14 ngày, mỗi ngày một game tuyển chọn) |
  | 23/12/2026 → 10/01/2027 | **Đêm Giáng Sinh** (ba chặng Ánh sáng, Thương nhau, Theo ngôi sao; đêm 24/12 nằm trong chặng 1) |
  | 03/01 | **Theo ngôi sao** |
  | 06/02/2027 | **Tết** |
  | 10/02 → 27/03 | **40 ngày tử tế** |
  | 28/03 | **Mùa Hồi Sinh** |
  | 16/05 | **Mùa Kết Nối** |
- **Làm theo, không chỉ nói.** Thông điệp lấy đại ý Lời Chúa, viết bằng lời thường. **Không trích nguyên văn câu Kinh Thánh, không ghi chương câu** trong sự kiện, video, quảng cáo. Ý chủ dự án: làm theo ý Chúa thì tốt hơn là chỉ bằng môi bằng miệng. Vì vậy tiến độ sự kiện tính bằng **việc làm** (chơi cùng nhau, giúp bạn, mời người thân), không bằng đọc thuộc hay trả lời câu hỏi đức tin.
- **Không nói quá:** game tự làm của Game9K là game học bằng mô hình đơn giản, chưa đóng góp cho nghiên cứu thật. Chỉ nói "góp sức cho khoa học" khi người chơi chơi game khoa học công dân thật (Foldit, Eterna, Phylo…) hoặc khi có phòng thí nghiệm đối tác.
- Sứ mệnh không đổi P1: cổng vẫn chủ yếu tuyển chọn. Game học tập tự làm vẫn phải qua skill `game9k-own-game-quality`.

## Luật

| # | Luật | Ghi chú |
| --- | --- | --- |
| P1 | **Game9K là cổng tuyển chọn, không phải xưởng làm game.** Việc chính là chọn game tốt và cổ vũ game thủ, studio. | Game tự làm (`public/g/`) chỉ là ngoại lệ ít ỏi, phải qua skill `game9k-own-game-quality`. |
| P2 | **Game đi trước.** Trang chủ là kệ game. Hành trình, nhóm, sự kiện chỉ là lý do để quay lại, không bao giờ chắn đường vào game và không hiện khi đang chơi. | Thước đo: lượt chơi mỗi người và tỉ lệ quay lại tăng, tỉ lệ bấm vào game không giảm. |
| P3 | **Một chạm là chơi.** Không bắt đăng ký trước khi chơi; khách có danh tính tạm, đăng nhập sau để giữ tiến trình. | |
| P4 | **Điện thoại trước.** Mọi trang phải đẹp ở 390×844 và tận dụng màn hình máy tính 1440×900. | Skills `game9k-mobile-check`, `game9k-screen-space`. |
| P5 | **Nhanh và nhẹ** trên điện thoại tầm trung, mạng 4G. Có ngân sách JS cho từng trang. | Skill `game9k-fast-load`, lệnh `npm run perf:budget`. |
| P6 | **Không dùng mẹo thao túng (dark pattern).** Không tự phát game kế tiếp, không ép chuỗi ngày, không thông báo gây áp lực. | Skill `game9k-player-delight`. |
| P7 | **Tiến sĩ thẩm định game và kiểm chứng kiến thức trong game** (sửa 22/12/2026 theo chủ dự án). Ngoài phiếu xác nhận game, tiến sĩ đối chiếu từng câu kiến thức trong game với nguồn chuẩn (bài báo, sách giáo khoa, cơ sở dữ liệu khoa học). Game đạt thì trang game có nhãn **"Đã kiểm chứng kiến thức"**. Cổng không chèn câu đố, thẻ hay bài học vào lúc đang chơi: khi chơi chỉ có game. | `docs/nghiep-vu/17-tien-si-xac-nhan-game.md`; mẫu kiểm chứng: `docs/nghiep-vu/74b-kiem-chung-giot-nuoc-ao.md` |
| P8 | **Học qua ba lớp, không ép học** (sửa 22/12/2026 theo chủ dự án: "người lớn đến trẻ em đều có thể chơi game và học được kiến thức gì đó thông qua game đó, nhờ Chip và nhờ chính game đó"). (1) **Trong chính game**: sổ quan sát, lịch sử khoa học, thí nghiệm, cảnh 3D là một phần luật chơi; mọi câu có nguồn, chỉ dùng loài và tế bào có thật. (2) **Nhờ Chip**, chỉ giữa các ván và ngoài lúc chơi (P15): "Chip nhờ", Trạm 9KShip, sổ hành trình, bản tin. (3) **Nhờ lộ trình của Game9K**: Hành trình, lộ trình kỹ năng nối nhiều game. Không bắt đọc trước khi chơi, không phạt khi bỏ qua phần kiến thức. **Chấm điểm chỉ ở kho "Chip đố bạn" `/chip/quiz`** (sửa 27/12/2026 theo chủ dự án: "đổi luật để chấm: điểm số, huy hiệu, điểm trung bình và số lượt làm"): người chơi tự vào làm; điểm, huy hiệu của từng người chỉ lưu trên máy; điểm trung bình và số lượt làm là số cộng chung, không gắn với ai; không bảng xếp hạng, không chuỗi ngày, không phần thưởng may rủi (P6, A2), không câu hỏi đức tin (A6). Trong game, trang chơi, wiki và tin tức vẫn không chấm. | Trò "3 tin 1 tin sai" ở chương "Theo ngôi sao" (17/12/2026) vẫn chỉ nằm trên trang sự kiện, không chấm điểm đức tin, ai tham gia cũng được tính. |
| P9 | **Slogan:** "Một thế giới trong tim hay trong đầu". Trong tim là chơi game (trí tưởng tượng), trong đầu là học (hiểu thế giới thật), hai bên song hành. | Không dùng cách gọi "thế giới trong lọ". |
| P10 | **Tuyên ngôn người sáng lập** (câu sứ mệnh, "Một chạm là chơi"; từ 17/12/2026 không còn câu trích St 1,31) chỉ đặt ở `/about`, chân trang, đầu trang Studio và Playground. Không đặt ở trang chủ, popup hay lúc chơi. Cổng vẫn trung lập. | `docs/north-star-charter.md` |
| P11 | **Ngôn ngữ theo địa chỉ, trình duyệt chỉ để gợi ý** (chủ dự án 18/12/2026, sửa 20/12/2026). Mỗi ngôn ngữ có đường dẫn riêng: tiếng Việt ở gốc (`/games`), 11 ngôn ngữ còn lại có tiền tố (`/en/games`). Máy tìm kiếm thấy từng bản ở đúng địa chỉ của nó. Khách chưa chọn mà trình duyệt dùng ngôn ngữ khác thì vẫn ở trang tiếng Việt, kèm một dòng nhỏ "Xem bằng English" và nút "Tiếng Việt"; không lưu lựa chọn đoán, không tự chuyển. Người đã tự chọn bằng nút đổi ngôn ngữ (cookie `language`) mở đường gốc thì được chuyển 307 sang bản ngôn ngữ đó **một lần mỗi phiên**; bot không bao giờ bị chuyển. | `src/lib/i18n/locale-route.ts`, `src/components/language-auto-note*.tsx`, `docs/nghiep-vu/52-duong-dan-theo-ngon-ngu.md` |
| P15 | **Chip hoa tiêu: một bước tiếp theo, chỉ giữa các ván** (chủ dự án 19/12/2026). Trên thẻ kết quả Chip đưa đúng một dòng và một nút lớn, theo thứ tự: giờ chơi và nhắc nghỉ, kỷ lục sắp phá (≤ 20%, không phải điểm 0), thử thách ngày chưa chơi, một game còn trên kệ và đúng tuổi. Không hiện khi đang chơi, không tự chuyển game, không đếm ngược, không nút phụ cạnh nút chính, không câu ép. Thẻ kết quả nhẹ (không phủ game) mặc định, thẻ lớn chỉ khi phá kỷ lục. Chip đọc thành tiếng là tuỳ chọn, mặc định tắt, chỉ dùng giọng có sẵn trong máy; **không bao giờ dùng micro hay nhận giọng nói** (A7). | `docs/nghiep-vu/49-chip-hoa-tieu.md`, `src/lib/chip/next-step.ts` |
| P16 | **Bốn cam kết trên trang chủ** (chủ dự án duyệt hướng 24/12/2026): chọn từng game lên kệ; không cờ bạc, cá cược; chơi trên web, không cài đặt; miễn phí, không cần tài khoản. Mỗi câu phải đúng với **mọi** game, kể cả game của nhà phát hành ngoài. **Không ghi "không quảng cáo" cho toàn trang**: một số game đối tác có quảng cáo bên trong. | `src/components/home/trust-row.tsx`, `tests/player/home-trust-row.test.ts` |

## Tên linh vật: Chip

Chủ dự án, 19/12/2026: "Tên chip thống nhất chung toàn thế giới, không có dấu sắc."

| # | Luật | Ghi chú |
| --- | --- | --- |
| P12 | **Linh vật cáo tên là "Chip", chữ Latin, không dấu, ở cả 12 ngôn ngữ.** Không viết "Chíp", không dịch, không phiên âm (không 奇普, チップ, 칩, Чип, चिप, تشيب). Viết hoa toàn bộ là "CHIP". Thương hiệu "ChipFox" giữ nguyên. | Tiếng Nga không biến cách ("у Chip", "спросить Chip", "вместе с Chip"). Tiếng Hàn chọn trợ từ cho âm cuối phụ âm (Chip이, Chip과, Chip에게, Chip의). Tiếng Ả Rập và Hindi chèn "Chip" bằng chữ Latin. |
| P13 | **Người dùng vẫn có thể gõ "chíp".** Mọi regex khớp chữ người dùng gõ phải khớp cả hai cách, ví dụ `ch[ií]p`. | `src/lib/chip/talk-filter.ts`. Test `tests/player/chip-name.test.ts` chặn "Chíp" và các phiên âm trong `src/` và `public/g/`, trừ ngoại lệ có chú thích. |
| P14 | **Migration đã áp giữ nguyên chữ cũ** trong comment (sửa sẽ lệch checksum, xem file 06). | Chi tiết tên và cách dùng: `docs/nghiep-vu/41-linh-vat-cao-chip.md`, `docs/brand/chip-fox/README.md`. |

## Người dùng chính

- Game thủ Việt mọi lứa tuổi, nhiều người chơi bằng điện thoại, trong trình duyệt Zalo/Facebook.
- Nhóm bạn và gia đình (bố mẹ chơi cùng con).
- Studio game nhỏ cần người chơi đầu tiên và số liệu thật.

## Kho game hiện có (17/12/2026)

- Hơn 1.970 game (đếm 1.975 ngày 20/12/2026: `openPlayComboGames`, khớp `GameCuration` SHELF + TRIAL) từ `src/data/playcombo-games.json` và game tự làm; số game trên kệ do trang tự đếm (`playableGames`) và ghi "hơn N", làm tròn xuống hàng chục, không viết tay (chủ dự án 25/12/2026). Mọi nơi ghi "hơn 1.970 game" (chủ dự án chốt 20/12/2026, giữ nguyên khi kho vượt 1.980 theo lời chốt 22/12/2026; con số nằm ở `PUBLISHED_GAMES` trong `src/lib/press/game-count.ts`). Cùng với đó là game studio nộp qua `/studio/submit`.
- Khoảng 16 game tự làm trong `public/g/` (Lật thẻ trí nhớ, Tính nhẩm 60 giây, Ghép số 2048, Ô ăn quan, Cờ caro, Rắn săn mồi, Dò mìn, Xe ủi tuyết, Đấu pháo tuyết…).
- Không còn game PC/console lấy từ IGDB: danh sách bỏ 17/12/2026, khối "Game đáng chờ" bỏ 18/12/2026, trang `/game/[slug]` và toàn bộ mã IGDB bỏ 23/12/2026. `/game/...` chuyển về `/games`. Dòng cũ trong database giữ nguyên, không hiện ra giao diện.
