# 48 · Khoảnh khắc Game9K

Ngày lập: 19/12/2026 (nhánh `claude/group-moments-doc`, PR #206). Cập nhật 19/12/2026: chủ dự án **đã chốt** 7 câu hỏi (mục 11). Tính năng **đã code** ở nhánh `claude/group-moments`; migration `20270118090000_group_moments` đã chạy xanh trên PGlite và **chờ chủ dự án nói "Duyệt áp SQL"** rồi mới áp lên Supabase. Bản đã làm và những chỗ khác bản đề xuất: mục 12.

Tên hiển thị: **"Khoảnh khắc Game9K"**. Ở chỗ chật (nút, nhãn ngắn, tiêu đề hàng) ghi "Khoảnh khắc". Ngôn ngữ khác dịch chữ "Khoảnh khắc", giữ nguyên "Game9K".

> **Một câu:** chơi xong một lượt, người chơi tự chọn gửi một "khoảnh khắc" (thẻ điểm, khung hình trong game hoặc Chip đang reo mừng) vào nhóm bạn bè hay gia đình của mình. Mỗi thành viên xem được một lần, sau 24 giờ khoảnh khắc tự xoá. Người nhận bấm **"Thách lại"** để vào chơi đúng game đó.

Luật liên quan: `docs/quy-tac/01-san-pham.md` (P2, P3, P5, P6, P12), `02-noi-dung-an-toan.md` (A2, A7), `04-nhom-va-choi-cung.md` (N1–N5), `06-ky-thuat-va-quy-trinh.md`. Skill: `game9k-player-delight`, `game9k-english-urls`, `game9k-mobile-check`, `game9k-fast-load`.

## 0. Ba điều khác Meta (bắt buộc)

| # | Instants của Meta | Khoảnh khắc nhóm của Game9K |
|---|---|---|
| K-1 | Chụp bằng camera, ảnh người thật | **Không dùng camera, không ảnh người thật, không tải ảnh lên.** Chỉ dùng hình do game hoặc Game9K tạo ra, nên không có ảnh trẻ em và không phải kiểm duyệt ảnh. |
| K-2 | Chụp xong là ảnh tự gửi đi | **Không bao giờ tự gửi.** Luôn có màn xem trước, người chơi chọn nhóm rồi bấm nút **"Gửi"**. Không có cài đặt "lần sau gửi luôn". |
| K-3 | (không áp dụng) | **Không tạo áp lực.** Không đếm chuỗi ngày theo khoảnh khắc, không thông báo kiểu "sắp mất rồi!", không đếm ngược đỏ, không hiện "ai chưa xem". Đúng luật P6, không dùng mẹo tâm lý (dark pattern). |

Trên web **không chặn được chụp màn hình**. Câu chữ chỉ ghi "xem 1 lần, tự xoá sau 24 giờ", không bao giờ hứa "không chụp được" hay "riêng tư tuyệt đối".

## 1. Vì sao làm

### 1.1 Số liệu và nguồn

| Ý | Nguồn | Mức chắc chắn |
|---|---|---|
| Meta ra mắt "Instants" (Ảnh tức thì) ngày 13/5/2026: ảnh gửi bạn bè, xem 1 lần, xoá sau 24 giờ. | [about.fb.com, 05/2026](https://about.fb.com/news/2026/05/instants-share-in-the-moment/) | **Theo tóm tắt của chủ dự án.** Phiên này không mở được trang (mạng của môi trường chặn tên miền `about.fb.com`). Cần đọc lại trước khi trích ra ngoài. |
| Phản ứng trái chiều. Lời phàn nàn chính: chụp xong ảnh tự gửi đi, nên lỡ gửi ảnh xấu. | [NBC Chicago](https://www.nbcchicago.com/news/tech/instagram-new-feature-instants/3936464/) | **Theo tóm tắt của chủ dự án**, chưa đọc được trang (tên miền bị chặn). Không có con số về tỉ lệ người phàn nàn. |
| Instants cho thấy Meta chuyển hướng từ bảng tin công khai sang chia sẻ trong nhóm nhỏ. | [MIDiA Research](https://www.midiaresearch.com/blog/instagram-instants-hint-at-metas-changing-aspirations) | **Chưa đọc được** (tên miền bị chặn). Ý trong cột trái là cách hiểu từ tiêu đề bài, cần kiểm lại. |
| Bạn bè, gia đình là tiêu chí thứ hai khi chọn game mobile mới (40%), sau thể loại (49%). | Facebook và GameRefinery, 13.000 người, trích trong `docs/research/nguoi-choi-2026-12.md` §5 | Có nguồn, nhưng là khảo sát của công ty, không đo riêng việc gửi trong nhóm nhỏ. |
| SDT: cảm giác **kết nối** độc lập dự đoán mức thích thú và ý định chơi tiếp. | Ryan, Rigby, Przybylski 2006, trong `nguoi-choi-2026-12.md` §4 | Nghiên cứu có bình duyệt. |
| Streak dựa vào nỗi sợ mất; người làm đứt streak dễ bỏ hẳn. ICO và 5Rights xếp streak, vòng thưởng vào cơ chế "dính" có hại với trẻ em. | `nguoi-choi-2026-12.md` §4 | Có nguồn. Là lý do cho K-3. |

**Repo chưa có nghiên cứu riêng về chia sẻ trong nhóm nhỏ** (đã tìm trong `docs/research/`: không có tài liệu về Locket, BeReal, "close friends" hay chia sẻ trong nhóm kín). Vì vậy các ý sau là **giả thuyết**, phải đo ở đợt 1 rồi mới tin:

- **G1.** Gửi vào nhóm đã quen (gia đình, bạn thân) thì người ta gửi nhiều hơn và người nhận bấm nhiều hơn so với chia sẻ công khai qua link Zalo/Messenger.
- **G2.** Thẻ có điểm cụ thể và nút "Thách lại" đưa người nhận vào game nhiều hơn thẻ "mình vừa chơi game X".
- **G3.** Giới hạn "xem 1 lần, 24 giờ" làm người ta bớt ngại gửi (khoảnh khắc không nằm mãi trong nhóm), mà không cần mẹo gây áp lực.

### 1.2 Vì sao hợp với Game9K

- Đã có sẵn ba mảnh: **nhóm** (`FriendGroup`, `/friends`, `/family`), **Thách bạn** (`ShareLink` loại `CHALLENGE`, trang `/c/[code]`, `ChallengeAttempt`) và **bảng chia sẻ** (`src/components/share/share-sheet.tsx`). Khoảnh khắc là sợi dây nối ba mảnh đó ngay sau lượt chơi.
- Đúng P2 (game đi trước): mọi khoảnh khắc dẫn về **một game cụ thể**.
- Gửi game cho người nhà (`FamilyGameGift`, tài liệu 06) đã chứng minh cách làm an toàn: câu soạn sẵn, không chữ tự do, kiểm nhãn tuổi của người nhận. Khoảnh khắc dùng lại đúng các luật đó.

### 1.3 Không làm gì

- Không bảng tin công khai, không gửi cho người ngoài nhóm, không "khám phá khoảnh khắc của người lạ" (N2).
- Không chữ tự do, không bình luận, không biểu tượng cảm xúc tự gõ. Chỉ có câu soạn sẵn và một nút "Thách lại".
- Không AI. Không câu nào của khoảnh khắc được gửi tới mô hình AI bên ngoài, với bất kỳ ai.
- Không thưởng XP cho việc gửi khoảnh khắc (tránh gửi để lấy điểm, tức spam). XP vẫn chỉ đến từ việc chơi, kể cả lượt chơi sau khi bấm "Thách lại".

## 2. Ba loại khoảnh khắc

| Loại (`kind`) | Hiện gì | Có cho game nào | Dữ liệu cần lưu |
|---|---|---|---|
| `SCORE`: thẻ điểm | Ảnh bìa game, tên game, điểm, dấu "Kỷ lục mới" nếu có, biệt danh người gửi, câu soạn sẵn | Game có điểm đã được máy chủ ghi nhận: game tự làm (`G9K.roundEnd(score)`) và game nào có `GameScoreLimit` | `gameSlug`, `score`, `isRecord`, `note` |
| `CHEER`: Chip reo mừng | Chip tư thế `chip-vui-mung.svg` (hoặc tư thế khác trong bảng ở `41-linh-vat-cao-chip.md`), tên game, câu soạn sẵn | Mọi game, kể cả game không có điểm | `gameSlug`, `chipPose`, `note` |
| `SCENE`: khung hình trong game | Một cảnh trong game **được vẽ lại từ dữ liệu**, ví dụ bàn cờ caro lúc thắng, mê cung đã đi, bàn 2048 cuối ván | **Chỉ game tự làm** trong `public/g/` có hàm vẽ cảnh. Game của bên thứ ba chạy trong iframe khác nguồn, Game9K không đọc được hình bên trong (và không nên đọc). | `gameSlug`, `scene` (JSON nhỏ, ≤ 2 KB) |

**Không lưu ảnh.** Cả ba loại đều được **vẽ lại từ dữ liệu** ngay trên máy người xem bằng React/SVG: ảnh bìa game lấy qua `cardImageUrl()` như mọi thẻ game, Chip là SVG có sẵn, cảnh `SCENE` do một hàm vẽ nhỏ của chính game đó dựng lại. Lợi ích:

- **rẻ:** mỗi khoảnh khắc khoảng 300 byte trong Postgres thay vì 50–200 KB ảnh trong Storage;
- **riêng tư hơn:** không có tệp ảnh nào nằm trên CDN, không có URL ảnh để chuyển tiếp;
- **xoá thật:** xoá một dòng là hết, không phải dọn Storage hay bộ đệm CDN;
- **dịch được:** câu soạn sẵn hiện theo ngôn ngữ **người xem**, không bị "đóng cứng" trong ảnh.

Nếu chủ dự án muốn lưu ảnh thật cho `SCENE` (câu hỏi Q3): bucket Supabase Storage **riêng tư**, WebP ≤ 60 KB, 720×720 tối đa, URL ký tên sống 60 giây, xoá tệp cùng lúc xoá dòng. Đề xuất: **không** làm ở đợt 1–2.

## 3. Luồng người dùng

### 3.1 Gửi

1. Người chơi xong một lượt. Màn kết quả hiện như hiện nay, **không có gì bật lên**. Chỉ thêm một nút phụ "📸 Gửi khoảnh khắc" cạnh "Thách bạn", và chỉ khi người chơi đang ở **ít nhất một nhóm**.
2. Bấm nút → mở bảng (tải lười, xem mục 7) gồm:
   - **xem trước** đúng như người nhận sẽ thấy;
   - chọn loại: Thẻ điểm / Chip reo mừng / Khung hình (chỉ hiện loại game hỗ trợ);
   - chọn **một câu soạn sẵn** (mục 6.3);
   - chọn nhóm: danh sách nhóm của mình, **mặc định không chọn nhóm nào**;
   - dòng nhỏ: "Mỗi người trong nhóm xem được 1 lần. Tự xoá sau 24 giờ.";
   - nút chính **"Gửi"** (bị tắt cho tới khi chọn ít nhất một nhóm) và nút phụ "Thôi".
3. Bấm "Gửi" → máy chủ kiểm tra (mục 5, `POST /api/moments`), lưu, trả về. Bảng hiện "Đã gửi vào nhóm Nhà mình" và nút **"Thu hồi"** (còn dùng được trong 24 giờ, ở danh sách "Đã gửi" trong trang nhóm).
4. Không có bước nào gửi khi người chơi chưa bấm "Gửi". Đóng bảng, tải lại trang, rời trang đều **không gửi gì**.

### 3.2 Nhận

- Trang nhóm `/friends/[id]` và `/family/[id]` có hàng "Khoảnh khắc" ở đầu: mỗi khoảnh khắc chưa xem là một ô tròn nhỏ có biệt danh người gửi và tên game. Không có chấm đỏ đếm số.
- Thanh nhóm ở trang chủ (`GroupStripLoader`) **không đổi ở đợt 1** (xem 7.1). Đợt 3 có thể thêm một chữ nhỏ "2 khoảnh khắc mới" do máy chủ dựng sẵn, không thêm JS.
- **Thông báo đẩy: không có** (chủ dự án chốt Q5, 19/12/2026). Người chơi thấy khoảnh khắc khi vào trang nhóm. Nếu sau này thêm thì theo phương án (b) ở mục 11 và phải hỏi lại chủ dự án.

### 3.3 Xem

1. Bấm ô → lớp phủ toàn màn hình (theater, `useScrollLock`, nút ✕ ≥ 44px, Esc để thoát).
2. Máy chủ trả nội dung **đúng một lần** cho người này và ghi lại đã xem.
3. Thẻ hiện cho tới khi người xem tự đóng. **Không có đồng hồ đếm giây** kiểu Instagram, vì đồng hồ tạo áp lực và khó với trẻ nhỏ, người đọc chậm.
4. Dưới thẻ: nút chính **"Thách lại"**, nút phụ "Chơi game này" (không thách), và một nút "⋯" gồm "Ẩn khoảnh khắc của An", "Báo cáo".
5. Đóng lại thì ô biến mất khỏi hàng. Mở lại (tải lại trang, máy khác) thì thấy "Bạn đã xem khoảnh khắc này", kèm nút "Chơi game này" để không có trang cụt.

### 3.4 Hết hạn

- Sau đúng 24 giờ kể từ lúc gửi, khoảnh khắc **không còn được trả về** cho ai (máy chủ lọc `expiresAt > now()` ở mọi câu đọc).
- Dòng dữ liệu bị **xoá hẳn** trong vòng 1 giờ sau đó (mục 4.4).
- Người gửi thấy trong "Đã gửi": "Đã hết hạn". Không có thông báo nào về chuyện hết hạn.
- Link `/c/[code]` của "Thách lại" là một `ShareLink` riêng, theo hạn của Thách bạn hiện có, nên ai đã bấm "Thách lại" vẫn chơi tiếp được. Link không mang biệt danh người gửi (xem 5.1).

### 3.5 Thách lại

1. Người nhận bấm "Thách lại".
2. Máy chủ tạo (hoặc dùng lại) một `ShareLink` loại `CHALLENGE` với `creatorPlayerId` là **người gửi**, `gameSlug` và `score` lấy từ khoảnh khắc, `channel = 'moment'`. Một khoảnh khắc chỉ có một link, tạo ở lần bấm đầu tiên của bất kỳ ai.
3. Chuyển tới `/c/[code]` như luồng Thách bạn hiện có: "Nhận thách đấu" → `/play/[id]`. `ChallengeAttempt` ghi kết quả. Người gửi thấy ai đã nhận thách ở trang Thách bạn như hiện nay.
4. Khoảnh khắc `CHEER` không có điểm: nút đổi thành **"Chơi cùng game"** và dẫn thẳng tới `/play/[id]`, không tạo `ShareLink`.

### 3.6 Ẩn và chặn

- **Ẩn khoảnh khắc của một người** trong một nhóm: không còn thấy khoảnh khắc người đó gửi vào nhóm này. Người kia **không được báo**. Bỏ ẩn trong phần cài đặt nhóm.
- **Tắt khoảnh khắc của cả nhóm**: một công tắc "Nhận khoảnh khắc trong nhóm này", mặc định bật. Tắt thì không nhận gì từ nhóm đó, vẫn gửi được.
- **Rời nhóm** (đã có): mọi khoảnh khắc mình gửi trong nhóm bị xoá ngay (khoá ngoại `ON DELETE CASCADE` theo thành viên).
- **Chủ nhóm, phó nhóm** (`OWNER`, `DEPUTY`): xoá được bất kỳ khoảnh khắc nào trong nhóm. Mời người ra khỏi nhóm: chỉ chủ nhóm (tài liệu 06).
- Game9K không có "chặn người dùng" toàn trang; nhóm đã kín (chỉ vào bằng mã mời), nên ẩn + rời nhóm + chủ nhóm mời ra là đủ ở đợt này.

### 3.7 Báo cáo

1. "⋯" → "Báo cáo" → chọn một lý do: "Làm phiền, gửi quá nhiều", "Có ý trêu chọc, bắt nạt", "Không phải tôi gửi", "Khác".
2. Máy chủ lưu một **bản sao dữ liệu** của khoảnh khắc (loại, game, điểm, câu soạn sẵn, biệt danh), không có ảnh vì không có ảnh nào. Bản sao **không bị xoá theo 24 giờ**; giữ tối đa 90 ngày rồi xoá (mục 4.4).
3. Khoảnh khắc bị ẩn ngay với người báo cáo. Người gửi **không biết** ai báo cáo.
4. Admin thấy ở `/admin` (mục mới "Khoảnh khắc bị báo cáo"): xử lý xong thì có thể tạm khoá quyền gửi khoảnh khắc của người đó 7 ngày (`momentsBlockedUntil`).
5. Ba báo cáo từ ba người khác nhau trong 24 giờ thì tự khoá quyền gửi của người đó 24 giờ, chờ admin xem.

Vì không có chữ tự do và không có ảnh người thật, nguy cơ chính là **gửi quá nhiều** và **trêu chọc qua điểm** ("điểm của mình gấp 10 lần mày"). Câu soạn sẵn được viết để không có câu chê (mục 6.3).

### 3.8 Người chơi dưới 18 tuổi

Dùng luật năm sinh hiện có (`isMinor()` ở `src/lib/player/age.ts`, `User.birthYear`):

| Ai | Gửi | Nhận, xem | Thách lại |
|---|---|---|---|
| Người lớn đã khai năm sinh | Có | Có | Có |
| Dưới 18 tuổi | Chỉ vào **nhóm gia đình** mình đã ở (Q2, đã chốt) | Có, ở mọi nhóm | Có |
| Đã đăng nhập, chưa khai năm sinh | Phải khai năm sinh trước (bảng khai hiện có) | Có, như trẻ em | Có |

Luật thêm cho người dưới 18 và người chưa rõ tuổi:

- **Không có chữ tự do** (áp cho mọi người, nhắc lại ở đây vì đây là lý do chính).
- Biệt danh trong khoảnh khắc là `FriendGroupMember.nickname` của nhóm đó, **không bao giờ** là tên hay email tài khoản, kể cả trong nhóm gia đình (nhóm gia đình hiện email cho thành viên ở trang nhóm, nhưng khoảnh khắc không mang email).
- **Không gửi được khoảnh khắc của game có nhãn tuổi cao hơn tuổi người nhận.** Máy chủ lọc theo từng người nhận, đúng như `sendGift` (`minAge`, `safeAge`): người nhận chưa rõ tuổi không thấy khoảnh khắc của game 18+.
- Khoảnh khắc của trẻ trong nhóm gia đình **không mang** thông tin giờ chơi hay "đang đồng hành" (`guided`). Ba mẹ không thấy thêm gì nhờ khoảnh khắc.
- Giới hạn giờ chơi (60 phút mỗi game, 180 phút mỗi ngày, giới hạn của ba mẹ) vẫn áp dụng khi bấm "Thách lại": hết giờ thì nút đổi thành "Để mai chơi nhé", kèm Chip ngủ (`chip-ngu.svg`), không đếm ngược.
- **Không đo theo từng người** với người dưới 18 hay chưa rõ tuổi (mục 8).
- Không gửi thông báo đẩy khoảnh khắc cho người dưới 18 sau 21:00 (luật chung 3.2 đã chặn 21:00–08:00 cho mọi người).

Luật 91 Điều 24 khoản 2 (theo bản OCR) đòi đồng ý của trẻ từ đủ 7 tuổi **và** cha mẹ khi xử lý "nhằm công bố, tiết lộ" đời tư của trẻ. Khoảnh khắc chỉ chứa biệt danh, tên game và điểm, gửi trong nhóm kín do trẻ tự vào. Có coi là "công bố" không là **câu hỏi cho luật sư** (mục 5.2, L1). Trong lúc chờ: phương án an toàn ở Q2.

### 3.9 Khách chưa đăng nhập

Khách (`Player.status = 'GUEST'`) có thể đã ở trong nhóm qua mã mời.

| Việc | Khách |
|---|---|
| Nhận và xem khoảnh khắc trong nhóm đã vào | Có. Tuổi chưa rõ, nên theo luật của người dưới 18 ở 3.8 |
| Thách lại | Có, đúng P3 "một chạm là chơi" |
| Gửi khoảnh khắc | **Đã chốt: phải đăng nhập và khai năm sinh** (Q1). Nút "Gửi khoảnh khắc" vẫn hiện; bấm vào thì hiện "Đăng nhập để gửi vào nhóm", có nút "Để sau" và vẫn còn nút "Thách bạn" qua link như hiện nay |
| Không ở nhóm nào | Không thấy nút "Gửi khoảnh khắc". Nhận link `/c/[code]` qua Zalo như hiện nay |

Lý do khách không gửi: khi bị báo cáo phải có tài khoản để khoá quyền gửi, và cần năm sinh để biết người gửi là trẻ em hay không.

## 4. Dữ liệu

Khớp với quy ước hiện có: khoá chính `UUID DEFAULT gen_random_uuid()`, người chơi là `Player.id` (UUID), thời gian `TIMESTAMPTZ`, khoá ngoại tới thành viên nhóm theo cặp `("groupId", "playerId")` như `FamilyGameGift`, ràng buộc giá trị bằng `CHECK`, bật RLS và **không** cấp quyền cho `anon`, `authenticated` (giống `Feedback`, migration `20270110090000_feedback`). Mọi đọc ghi đi qua máy chủ Next.js bằng Prisma.

### 4.1 Bảng

**`GroupMoment`**: một khoảnh khắc gửi vào **một** nhóm (gửi vào 3 nhóm là 3 dòng).

| Cột | Kiểu | Ghi chú |
|---|---|---|
| `id` | `UUID` PK, `gen_random_uuid()` | |
| `groupId` | `UUID NOT NULL` | |
| `senderPlayerId` | `UUID NOT NULL` | FK `("groupId","senderPlayerId")` → `FriendGroupMember` `ON DELETE CASCADE` |
| `kind` | `VARCHAR(6) NOT NULL` | `CHECK IN ('SCORE','CHEER','SCENE')` |
| `gameSlug` | `VARCHAR(64) NOT NULL` | id trong kho, như `FamilyGameGift.gameSlug` |
| `score` | `BIGINT NULL` | Bắt buộc khi `SCORE`, NULL khi khác (`CHECK`) |
| `isRecord` | `BOOLEAN NOT NULL DEFAULT false` | |
| `chipPose` | `VARCHAR(10) NULL` | `CHECK IN ('cheer','wave','think','wow')`; bắt buộc khi `CHEER` |
| `scene` | `JSONB NULL` | Chỉ khi `SCENE`; `CHECK (octet_length("scene"::text) <= 2048)` |
| `note` | `VARCHAR(8) NOT NULL` | Câu soạn sẵn: `CHECK IN ('BEAT','TOGETHER','FUN','PROUD','RELAX')` |
| `challengeCode` | `VARCHAR(12) NULL` | FK → `ShareLink("code")` `ON DELETE SET NULL`, tạo ở lần "Thách lại" đầu |
| `createdAt` | `TIMESTAMPTZ NOT NULL DEFAULT now()` | |
| `expiresAt` | `TIMESTAMPTZ NOT NULL DEFAULT now() + interval '24 hours'` | `CHECK ("expiresAt" <= "createdAt" + interval '24 hours')`: không ai kéo dài được |
| `withdrawnAt` | `TIMESTAMPTZ NULL` | Người gửi thu hồi, hoặc chủ/phó nhóm gỡ |

Chỉ mục:
- `idx_group_moment_group_live` trên `("groupId", "expiresAt" DESC)`: hàng khoảnh khắc của trang nhóm.
- `idx_group_moment_sender` trên `("senderPlayerId", "createdAt" DESC)`: giới hạn số lần gửi, danh sách "Đã gửi".
- `idx_group_moment_expires` trên `("expiresAt")`: việc xoá hằng giờ.
- `idx_group_moment_challenge` trên `("challengeCode")` `WHERE "challengeCode" IS NOT NULL`: khoá ngoại.

**`GroupMomentView`**: ai đã xem. Xem 1 lần nghĩa là có dòng ở đây thì máy chủ không trả nội dung nữa.

| Cột | Kiểu | Ghi chú |
|---|---|---|
| `momentId` | `UUID NOT NULL` | FK → `GroupMoment` `ON DELETE CASCADE` |
| `viewerPlayerId` | `UUID NOT NULL` | FK → `Player` `ON DELETE CASCADE` |
| `viewedAt` | `TIMESTAMPTZ NOT NULL DEFAULT now()` | |
| `challengedAt` | `TIMESTAMPTZ NULL` | Đã bấm "Thách lại" (để đo, không hiện cho ai) |
| | PK `("momentId","viewerPlayerId")` | Chỉ mục phụ `("viewerPlayerId")` cho xoá theo người |

Người gửi **không** thấy ai đã xem, ai chưa xem (K-3). Chỉ thấy tổng "3 người đã xem".

**`GroupMomentMute`**: ẩn khoảnh khắc của một người trong một nhóm.

| Cột | Kiểu |
|---|---|
| `groupId`, `playerId` | FK `("groupId","playerId")` → `FriendGroupMember` `ON DELETE CASCADE` |
| `mutedPlayerId` | `UUID NOT NULL`, FK → `Player` `ON DELETE CASCADE` |
| `createdAt` | `TIMESTAMPTZ NOT NULL DEFAULT now()` |
| | PK `("groupId","playerId","mutedPlayerId")`, `CHECK ("playerId" <> "mutedPlayerId")`, chỉ mục `("mutedPlayerId")` |

**`GroupMomentReport`**: báo cáo, kèm bản sao dữ liệu.

| Cột | Kiểu | Ghi chú |
|---|---|---|
| `id` | `UUID` PK | |
| `momentId` | `UUID NULL` | FK → `GroupMoment` `ON DELETE SET NULL` (khoảnh khắc hết hạn thì báo cáo vẫn còn) |
| `groupId` | `UUID NOT NULL` | FK → `FriendGroup` `ON DELETE CASCADE` |
| `reporterPlayerId` | `UUID NOT NULL` | FK → `Player` `ON DELETE CASCADE` |
| `reportedPlayerId` | `UUID NOT NULL` | FK → `Player` `ON DELETE CASCADE` |
| `reason` | `VARCHAR(8) NOT NULL` | `CHECK IN ('SPAM','MEAN','NOT_ME','OTHER')` |
| `snapshot` | `JSONB NOT NULL` | `kind, gameSlug, score, note, chipPose, nickname`; ≤ 2 KB |
| `status` | `VARCHAR(10) NOT NULL DEFAULT 'PENDING'` | `CHECK IN ('PENDING','RESOLVED','DISMISSED')`, cùng giá trị với enum `ReportStatus` |
| `createdAt`, `resolvedAt` | `TIMESTAMPTZ` | |
| `resolvedByUserId` | `UUID NULL` | FK → `User` `ON DELETE SET NULL` |
| | `UNIQUE ("momentId","reporterPlayerId")` | Chỉ mục `("status","createdAt")`, `("reportedPlayerId","createdAt" DESC)` |

**Vì sao không dùng bảng `Report` có sẵn:** `Report.targetId` là `INT` (khoảnh khắc dùng UUID), và `Report.reporterId` là `User.id` nên khách không báo cáo được, trong khi khách vẫn nhận khoảnh khắc.

**Cột thêm vào bảng có sẵn:**

| Bảng | Cột | Ghi chú |
|---|---|---|
| `FriendGroupMember` | `momentsOff BOOLEAN NOT NULL DEFAULT false` | "Nhận khoảnh khắc trong nhóm này" tắt |
| `Player` | `momentsBlockedUntil TIMESTAMPTZ NULL` | Admin hoặc luật 3 báo cáo khoá quyền gửi |
| `PushSubscription` (hoặc bảng cài đặt thông báo hiện có) | ~~`momentPush`~~ | **Không thêm**: chủ dự án chốt không có thông báo đẩy (Q5) |
| `ShareLink` | (không thêm cột) | Thêm `'moment'` vào `ShareLink_channel_check` (hiện chỉ cho `zalo, messenger, facebook, tiktok, copy, native, qr`, migration `20261215120000_phase1_player_progress`): `DROP CONSTRAINT` rồi `ADD CONSTRAINT` với danh sách cũ cộng `'moment'`, như cách migration `mua_giang_sinh` sửa `ShareLink_kind_check`. `'moment'` vừa `VARCHAR(10)`. `ShareLink_challenge_check` đòi `expiresAt` cho `CHALLENGE`: dùng cùng hạn với Thách bạn hiện có |

### 4.2 Hàm trong database

Đặt ở schema `app_private`, `SECURITY DEFINER`, `SET search_path = ''`, `REVOKE ALL ... FROM PUBLIC, anon, authenticated`, đúng mẫu `20261217100000_implausible_scores`:

- `app_private.open_moment(p_moment uuid, p_viewer uuid, p_now timestamptz) RETURNS jsonb`: trong một giao dịch, kiểm người xem là thành viên nhóm, không tắt khoảnh khắc, không ẩn người gửi, chưa hết hạn, chưa thu hồi; `INSERT ... ON CONFLICT DO NOTHING` vào `GroupMomentView`; chỉ trả nội dung khi dòng vừa được chèn. Lần hai trả `{"seen": true}`. Hai yêu cầu cùng lúc từ một người cũng chỉ một yêu cầu nhận được nội dung.
- `app_private.purge_moments(p_now timestamptz) RETURNS jsonb`: xoá `GroupMoment` có `expiresAt <= p_now` (`GroupMomentView` xoá theo cascade), kể cả khoảnh khắc đã thu hồi: không ai xem được nữa ngay khi thu hồi, nhưng dòng dữ liệu ở lại tới đủ 24 giờ để giới hạn 10 mỗi ngày đếm đúng (migration `20270126090000`); xoá `GroupMomentReport` đã xử lý quá 90 ngày, chưa xử lý quá 180 ngày; trả số dòng đã xoá.

### 4.3 RLS

```sql
ALTER TABLE "GroupMoment"       ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GroupMomentView"   ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GroupMomentMute"   ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GroupMomentReport" ENABLE ROW LEVEL SECURITY;
-- Không tạo policy nào: chỉ máy chủ (role của Prisma, bỏ qua RLS) đọc ghi.
-- REVOKE ALL ON ... FROM anon, authenticated, bọc trong IF EXISTS pg_roles như migration Feedback.
```

Kiểm quyền "ai được thấy gì" nằm ở máy chủ và trong `open_moment`, không nằm trong policy, vì Game9K không dùng Supabase Auth ở trình duyệt.

### 4.4 Xoá sau 24 giờ

Ba lớp, để không phụ thuộc vào một cơ chế:

1. **Lúc đọc:** mọi câu đọc có `"expiresAt" > now() AND "withdrawnAt" IS NULL`. Đúng 24 giờ là không ai thấy nữa, kể cả khi việc xoá chưa chạy.
2. **Xoá hằng giờ bằng pg_cron** (đề xuất): `cron.schedule('game9k-moments-purge', '7 * * * *', $$SELECT app_private.purge_moments(now())$$)`. Migration bọc lệnh này trong `IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron')`, nên PGlite (không có pg_cron) vẫn chạy được migration; test gọi thẳng `purge_moments`. Dữ liệu nằm lâu nhất khoảng 25 giờ.
3. **Dự phòng bằng job đêm hiện có:** thêm `app_private.purge_moments(p_now)` vào `app_private.nightly` (bằng `CREATE OR REPLACE` trong migration mới, giữ nguyên mọi bước cũ). Job đêm chạy 02:00 giờ Việt Nam (`vercel.json`), nên nếu chỉ có lớp này thì dữ liệu nằm tới 48 giờ. Vì vậy nó chỉ là lưới an toàn.

Không dùng Vercel Cron hằng giờ: gói hiện tại chỉ có hai việc mỗi ngày, và đổi gói Vercel phải hỏi chủ dự án (file 06).

**Việc phải kiểm lúc áp Supabase:** pg_cron đã bật trên dự án chưa (`list_extensions`). Nếu chưa, bật extension là thay đổi cài đặt Supabase, phải hỏi chủ dự án (Q4).

### 4.5 Dung lượng

| Mục | Ước tính |
|---|---|
| Một `GroupMoment` | ~300 byte cộng chỉ mục; `SCENE` thêm ≤ 2 KB |
| Một `GroupMomentView` | ~80 byte |
| 10.000 khoảnh khắc/ngày, nhóm trung bình 5 người | Lúc cao nhất ~25 giờ dữ liệu: ~3 MB khoảnh khắc + ~4 MB lượt xem. Không đáng kể so với gói Supabase |
| Ảnh | **0 byte** (không lưu ảnh) |

Giới hạn để chặn lạm dụng: tối đa **10 khoảnh khắc mỗi người mỗi ngày** (tính trên mọi nhóm, khoá dòng `Player FOR UPDATE` như `sendGift`), **3 khoảnh khắc đang sống mỗi người mỗi nhóm** (gửi cái thứ 4 thì cái cũ nhất tự thu hồi, có báo trước trong bảng xem trước), mỗi lượt chơi chỉ gửi một lần mỗi nhóm.

### 4.6 Đối chiếu luật dữ liệu cá nhân

Trích dẫn theo **bản OCR** ở `docs/research/law-sources/`, cần đối chiếu PDF gốc và cần luật sư xác nhận, như tài liệu 47.

| Yêu cầu | Điều khoản (theo OCR) | Thiết kế này |
|---|---|---|
| Chỉ xử lý đúng phạm vi, mục đích; lưu trong khoảng thời gian phù hợp với mục đích | Luật 91 Điều 3 khoản 2, 3 | Chỉ lưu biệt danh trong nhóm, game, điểm, câu soạn sẵn. Hết mục đích (24 giờ) thì xoá trong ~1 giờ |
| Xoá khi đã hoàn thành mục đích xử lý | Luật 91 Điều 14 (các trường hợp xoá, điểm "đã hoàn thành mục đích") | Xoá tự động, không cần người dùng yêu cầu. Bản sao trong báo cáo giữ tối đa 90/180 ngày, ghi rõ trong chính sách quyền riêng tư |
| Trẻ em: đồng ý của trẻ từ đủ 7 tuổi và cha mẹ khi "công bố, tiết lộ" đời tư | Luật 91 Điều 24 khoản 2; NĐ 330 Điều 60 khoản 1 (phạt 30–50 triệu) | Khoảnh khắc không có ảnh, không tên thật, không vị trí, chỉ trong nhóm kín trẻ tự vào. Có là "công bố" không: hỏi luật sư (L1). Phương án chờ: Q2 |
| Sự im lặng không phải là đồng ý; không mặc định đồng ý | Luật 91 Điều 9 khoản 4 điểm đ; NĐ 356 Điều 6 khoản 3 | Không gửi tự động (K-2), nhóm mặc định không chọn, thông báo đẩy mặc định tắt |
| Theo dõi hành vi là dữ liệu nhạy cảm | NĐ 356 Điều 4 khoản 1 điểm l | Đo theo từng người chỉ với người lớn đã bấm đồng ý (mục 8). `GroupMomentView.viewedAt` là dữ liệu vận hành, xoá cùng khoảnh khắc |
| Mạng xã hội, dịch vụ truyền thông trực tuyến: báo rõ dữ liệu thu thập, cho lựa chọn "không theo dõi", cơ chế xoá và quyền riêng tư | Luật 91 Điều 29 | Có thể bị coi là tính năng "mạng xã hội" trong nhóm. Thiết kế đã có: tắt theo nhóm, ẩn theo người, thu hồi, tự xoá, không theo dõi khi chưa đồng ý. Hỏi luật sư (L2) |
| Quyền xoá: phản hồi 02 ngày làm việc, xoá trong 20 ngày | NĐ 356 Điều 5 khoản 4 | Tự xoá sau 24 giờ đã nhanh hơn. Xoá tài khoản (khoảng cách K5 ở tài liệu 47) xoá luôn qua cascade `Player` |
| Lưu ở nước ngoài | Luật 91 Điều 20 | Không thêm nhà cung cấp mới: vẫn Supabase (Singapore), Vercel. Không gửi gì cho AI. Không làm khoảng cách K3 của tài liệu 47 xấu thêm |

## 5. API

Đường dẫn tiếng Anh, chữ thường, gạch nối (skill `game9k-english-urls`). Lỗi theo dạng `playerError(status, key, message)` hiện có. Người gọi được xác định bằng `resolveWriter` như `/api/challenge/[code]/accept`.

| Phương thức, đường dẫn | Việc | Ghi chú |
|---|---|---|
| `GET /api/moments/composer?game={slug}` | Trả những loại khoảnh khắc game này hỗ trợ, các nhóm của người chơi, điểm lượt vừa chơi do máy chủ ghi nhận | Dùng cho màn xem trước |
| `POST /api/moments` | Gửi. Thân: `{ groupIds[], kind, gameSlug, chipPose?, scene?, note }` | **Không nhận `score` từ trình duyệt.** Điểm lấy từ lượt chơi gần nhất máy chủ đã ghi (`player.flush()` trước khi gửi, như Thách bạn), kiểm bằng `GameScoreLimit`. Trả `201 { ids[] }`. Lỗi: `moment.sign_in` (401), `moment.birth_year` (403), `moment.blocked` (403), `moment.slow_down` (429), `moment.no_game` (404) |
| `GET /api/moments/inbox?group={id}` | Danh sách khoảnh khắc chưa xem trong một nhóm (hoặc mọi nhóm nếu bỏ `group`) | Chỉ trả **tiêu đề**: biệt danh, tên game, loại, lúc gửi. Không có điểm hay cảnh |
| `POST /api/moments/{id}/open` | Mở xem | Gọi `open_moment`. Lần đầu: `200 { moment }`. Lần sau: `410 moment.seen`. Hết hạn: `410 moment.expired`. `Cache-Control: no-store` |
| `POST /api/moments/{id}/challenge` | Thách lại | Tạo hoặc dùng lại `ShareLink` `CHALLENGE`, trả `{ url: "/c/{code}" }`. Chỉ người đã mở khoảnh khắc mới gọi được |
| `DELETE /api/moments/{id}` | Thu hồi (người gửi) hoặc gỡ (chủ, phó nhóm) | Đặt `withdrawnAt`, khoảnh khắc biến mất ngay với mọi người |
| `GET /api/moments/sent` | Danh sách mình đã gửi còn sống: nhóm, game, số người đã xem | Không có danh sách tên người xem |
| `POST /api/moments/{id}/report` | Báo cáo. Thân: `{ reason }` | `201`; lần hai cùng người: `200` không đổi gì |
| `PATCH /api/friends/{groupId}/moment-settings` | `{ momentsOff: boolean }` | Nằm dưới `/api/friends/[id]` có sẵn |
| `PUT /api/friends/{groupId}/moment-mutes/{playerId}` | Ẩn khoảnh khắc của một người | `DELETE` cùng đường dẫn để bỏ ẩn |
| `GET /api/admin/moment-reports?status=pending` | Admin xem báo cáo | `PATCH /api/admin/moment-reports/{id}` `{ status, blockDays? }` |

Trang: **không thêm route trang mới.** Lớp phủ xem khoảnh khắc mở trong trang nhóm; link sâu dùng khoá query tiếng Anh: `/friends/{id}?moment={momentId}`, `/family/{id}?moment={momentId}`. Thông báo đẩy trỏ tới link này. "Thách lại" dùng `/c/[code]` có sẵn.

### 5.1 Thứ không bao giờ có trong phản hồi

- email, tên tài khoản, ảnh đại diện, năm sinh, `guided`, giờ chơi;
- danh sách ai đã xem, ai chưa xem;
- `playerId` của người gửi (máy chủ dùng id nhóm và biệt danh; "Ẩn người này" gửi kèm `momentId`, máy chủ tự tra người gửi).

### 5.2 Câu hỏi cho luật sư (gộp vào danh sách ở tài liệu 47 §5)

- **L1.** Gửi biệt danh + tên game + điểm của trẻ vào nhóm kín do trẻ tự vào, tự xoá sau 24 giờ, có phải "công bố, tiết lộ thông tin về đời sống riêng tư" theo Luật 91 Điều 24 khoản 2 không?
- **L2.** Thêm khoảnh khắc trong nhóm có làm Game9K thành "dịch vụ mạng xã hội" theo Luật 91 Điều 29 và NĐ 147/2024 (nghĩa vụ đăng ký, lưu trữ, xử lý nội dung) không? Không có chữ tự do và không có ảnh người dùng tải lên có làm khác đi không?
- **L3.** Giữ bản sao báo cáo 90 ngày (đã xử lý) và 180 ngày (chưa xử lý) có hợp lý theo Luật 91 Điều 3 khoản 3 không?

## 6. Giao diện

Nút và màu theo file 06: một nút chính nền `bg-color_accent` mỗi khối ("Gửi", "Thách lại"), còn lại là nút phụ có viền. Mọi nút cao tối thiểu 44px (`min-h-11`), có `focus-visible`. Nền chung `bg-background`. Linh vật luôn là **"Chip"**.

### 6.1 Điện thoại 390×844

**Màn kết quả trên `/play/[id]`, thêm một nút (không có gì bật lên):**

```
┌──────────────────────────────────────┐
│ [ khung game ................... ]   │
│                                      │
│ ⛶  ↻   Chơi tiếp: Ghép số 2048 ›    │
│ ┌──────────────┐ ┌─────────────────┐ │
│ │ 🏆 Thách bạn │ │ 📸 Gửi khoảnh   │ │  ← nút phụ, chỉ hiện khi
│ └──────────────┘ │    khắc         │ │    người chơi ở ≥ 1 nhóm
│                  └─────────────────┘ │
└──────────────────────────────────────┘
```

**Bảng "Gửi khoảnh khắc" (bottom sheet, cao tối đa 90dvh, cuộn bên trong):**

```
┌──────────────────────────────────────┐
│ Gửi khoảnh khắc                   ✕  │
│ ┌──────────────────────────────────┐ │
│ │  [ảnh bìa Ghép số 2048]          │ │  ← XEM TRƯỚC, đúng như
│ │  An · Ghép số 2048               │ │    người nhận sẽ thấy
│ │        12.480 điểm               │ │
│ │     ★ Kỷ lục mới của An          │ │
│ │  "Ai vượt được không nè?"        │ │
│ └──────────────────────────────────┘ │
│ Kiểu  (●Thẻ điểm)(○Chip reo)(○Cảnh)  │
│ Lời nhắn                             │
│ (●Ai vượt được không nè?)            │
│ (○Chơi chung với mình nha)           │
│ (○Game này vui ghê)                  │
│ Gửi vào                              │
│ ☐ Nhà mình (5 người)                 │
│ ☐ Lớp 7A (12 người)                  │
│ Mỗi người xem được 1 lần.            │
│ Tự xoá sau 24 giờ.                   │
│ ┌──────────┐ ┌─────────────────────┐ │
│ │   Thôi   │ │        Gửi          │ │  ← "Gửi" tắt khi chưa chọn nhóm
│ └──────────┘ └─────────────────────┘ │
└──────────────────────────────────────┘
```

**Trang nhóm `/friends/[id]` hoặc `/family/[id]`, hàng khoảnh khắc ở đầu:**

```
┌──────────────────────────────────────┐
│ Nhà mình                         ⚙   │
│ Khoảnh khắc                          │
│ (◯An)  (◯Bố)  (◯Mi)   →  vuốt ngang  │  ← ô tròn 64px, không chấm đỏ
│ 2048    Caro   Mê cung               │
│ ──────────────────────────────────── │
│ ... phần trang nhóm hiện có ...      │
└──────────────────────────────────────┘
```

Không có khoảnh khắc nào: không hiện hàng này (không có trạng thái trống chiếm chỗ).

**Lớp phủ xem (theater, `100dvh`, chừa `env(safe-area-inset-*)`):**

```
┌──────────────────────────────────────┐
│ An · Nhà mình · 2 giờ trước       ✕  │
│                                      │
│        ┌──────────────────────┐      │
│        │ [ảnh bìa 2048]       │      │
│        │   12.480 điểm        │      │
│        │  ★ Kỷ lục mới        │      │
│        │ "Ai vượt được không  │      │
│        │       nè?"           │      │
│        └──────────────────────┘      │
│                                      │
│ ┌──────────────────────────────────┐ │
│ │          🏆 Thách lại            │ │  ← nút chính
│ └──────────────────────────────────┘ │
│ ┌────────────────────────┐ ┌──────┐  │
│ │   Chơi game này        │ │  ⋯   │  │  ← "⋯": Ẩn khoảnh khắc của An,
│ └────────────────────────┘ └──────┘  │     Báo cáo
│ Xem 1 lần, tự xoá sau 24 giờ.        │
└──────────────────────────────────────┘
```

### 6.2 Máy tính 1440×900

Theo skill `game9k-screen-space`: không để trang thành dải hẹp giữa màn.

**Bảng gửi:** hộp thoại giữa màn rộng 880px, hai cột: trái là xem trước (thẻ 400×400), phải là lựa chọn và nút.

```
┌──────────────────────────────────────────────────────────────────────┐
│ Gửi khoảnh khắc                                                    ✕ │
│ ┌────────────────────────────┐  Kiểu                                 │
│ │ [ảnh bìa Ghép số 2048]     │  (●Thẻ điểm) (○Chip reo mừng) (○Cảnh)│
│ │ An · Ghép số 2048          │  Lời nhắn                             │
│ │       12.480 điểm          │  (●Ai vượt được không nè?)            │
│ │    ★ Kỷ lục mới của An     │  (○Chơi chung với mình nha) ...       │
│ │ "Ai vượt được không nè?"   │  Gửi vào                              │
│ └────────────────────────────┘  ☐ Nhà mình (5)   ☐ Lớp 7A (12)       │
│                                  Mỗi người xem được 1 lần.            │
│                                  Tự xoá sau 24 giờ.                   │
│                                          [ Thôi ]  [     Gửi     ]    │
└──────────────────────────────────────────────────────────────────────┘
```

**Trang nhóm:** hàng khoảnh khắc nằm ở **cột phụ bên phải** (rộng 320px) cạnh nội dung nhóm, ô tròn 72px xếp lưới 3 cột; bên dưới là "Đã gửi" (thu hồi được).

**Lớp phủ xem:** thẻ 480×480 giữa màn, nền tối mờ, nút "Thách lại" và "Chơi game này" nằm ngang dưới thẻ, "⋯" ở góc phải trên.

### 6.3 Câu chữ (tiếng Việt; **cần dịch đủ 12 ngôn ngữ** bằng `node tools/i18n/add-keys.mjs`, thứ tự vi, en, zh, es, hi, ar, fr, pt, ru, ja, ko, it)

Khoá đề xuất ở nhóm `moment.*`. "Chip" giữ nguyên chữ Latin ở mọi ngôn ngữ (P12).

| Khoá | Tiếng Việt |
|---|---|
| `moment.button` | Gửi khoảnh khắc |
| `moment.title` | Gửi khoảnh khắc |
| `moment.kind.score` | Thẻ điểm |
| `moment.kind.cheer` | Chip reo mừng |
| `moment.kind.scene` | Khung hình |
| `moment.note.BEAT` | Ai vượt được không nè? |
| `moment.note.TOGETHER` | Chơi chung với mình nha |
| `moment.note.FUN` | Game này vui ghê |
| `moment.note.PROUD` | Lần này mình làm được rồi! |
| `moment.note.RELAX` | Chơi cho thư giãn nè |
| `moment.to` | Gửi vào |
| `moment.rule` | Mỗi người xem được 1 lần. Tự xoá sau 24 giờ. |
| `moment.send` | Gửi |
| `moment.cancel` | Thôi |
| `moment.sent` | Đã gửi vào nhóm {group} |
| `moment.withdraw` | Thu hồi |
| `moment.record` | Kỷ lục mới của {name} |
| `moment.challenge` | Thách lại |
| `moment.playSame` | Chơi game này |
| `moment.mute` | Ẩn khoảnh khắc của {name} |
| `moment.report` | Báo cáo |
| `moment.seen` | Bạn đã xem khoảnh khắc này. |
| `moment.expired` | Khoảnh khắc này đã tự xoá. |
| `moment.signIn` | Đăng nhập để gửi vào nhóm |
| `moment.later` | Để sau |
| `moment.timeUp` | Để mai chơi nhé |
| `moment.push` | {name} gửi một khoảnh khắc trong nhóm {group} |
| `moment.setting.receive` | Nhận khoảnh khắc trong nhóm này |
| `moment.setting.push` | Báo khi có khoảnh khắc mới |
| `moment.report.SPAM` | Làm phiền, gửi quá nhiều |
| `moment.report.MEAN` | Có ý trêu chọc, bắt nạt |
| `moment.report.NOT_ME` | Không phải tôi gửi |
| `moment.report.OTHER` | Khác |
| `moment.viewers` | {n} người đã xem |

Câu **không được dùng**: "sắp mất", "chỉ còn … giờ", "đừng bỏ lỡ", "nhanh lên", "bạn chưa xem", "giữ chuỗi", "không chụp được", "riêng tư tuyệt đối", câu chê điểm người khác.

## 7. Hiệu năng và ngân sách JS

### 7.1 Trang chủ: không tải gì

Trang chủ đang **184/190 kB** (`'/page': 190` trong `tools/perf/budget.mjs`). Tính năng này **không được import vào `src/app/home.tsx`** hay bất kỳ component nào trang chủ tải. Đợt 1 không đụng `GroupStripLoader`. Nếu đợt 3 thêm chữ "2 khoảnh khắc mới" vào thanh nhóm, chữ đó phải đến từ API thanh nhóm có sẵn và hiện bằng phần tử có sẵn: **0 byte JS mới**. Kiểm bằng `npm run perf:budget` (trang chủ không được tăng) và test `tests/player/client-bundle.test.ts`.

### 7.2 Trang chơi và trang nhóm

- Nút "Gửi khoảnh khắc" trên `/play/[id]` chỉ là một nút; bảng gửi nạp bằng `dynamic(() => import(...), { ssr: false })` **sau lần bấm đầu**, giống `chat-launcher.tsx`. Ngân sách cho phần nạp lười: **≤ 15 kB gzip**. `/play/[id]` giữ ISR, không đọc cookie hay session ở server (skill `game9k-fast-load` §2).
- Hàng khoảnh khắc ở trang nhóm nạp sau khi trang hiện (khung chờ có sẵn chiều cao để không xô bố cục, CLS < 0,1). Lớp phủ xem nạp lười khi bấm ô đầu tiên.
- Hàm vẽ `SCENE` của từng game là một module nhỏ riêng (≤ 3 kB mỗi game), chỉ nạp khi gặp khoảnh khắc `SCENE` của game đó. Không nạp cả game.
- Ảnh bìa trong thẻ qua `cardImageUrl(image, 400)`, có `width`, `height`, `decoding="async"`.
- Không dùng `html2canvas` hay thư viện chụp DOM (nặng và không cần, vì không lưu ảnh).

### 7.3 Máy chủ

- `inbox`: một câu đọc theo `idx_group_moment_group_live`, có `LIMIT 30`.
- `open`: một lời gọi hàm, một giao dịch.
- Xoá hằng giờ: `DELETE ... WHERE "expiresAt" <= now()` theo chỉ mục, xoá theo lô 5.000 dòng mỗi vòng để không khoá lâu.

## 8. Đo lường

**Nguyên tắc:** không theo dõi trước khi người dùng đồng ý (luật A7, Luật 91 Điều 9, Điều 29 khoản 4). Hai lớp:

| Lớp | Ai | Cách đo |
|---|---|---|
| **Số tổng theo ngày, không gắn người** | Mọi người | `purge_moments` trước khi xoá cộng dồn vào một bảng tổng theo ngày (hoặc trả về trong JSON của job đêm để ghi log): số khoảnh khắc gửi theo loại, số lượt mở, số lần bấm "Thách lại", số báo cáo. Không có `playerId`, không có `groupId` |
| **Theo từng người (phễu, nhóm thuần tập)** | Chỉ **người lớn đã đăng nhập và đã bấm đồng ý đo** (cùng cổng với Clarity, `src/lib/clarity/policy.ts`) | Sự kiện `TrackEvent`: `moment_compose_open`, `moment_send`, `moment_open`, `moment_challenge`, `moment_challenge_play`. **Không bao giờ** ghi cho người dưới 18, chưa rõ tuổi, khách |

Chỉ số:

| Chỉ số | Định nghĩa | Đích đợt 1 (giả thuyết, sẽ chỉnh sau 2 tuần) |
|---|---|---|
| Tỉ lệ gửi | Số người bấm "Gửi" / số người mở bảng gửi | ≥ 40%. Thấp hơn nhiều: màn xem trước có vấn đề |
| Tỉ lệ mở | Lượt mở / (khoảnh khắc × người nhận) | Theo dõi, chưa đặt đích |
| **Tỉ lệ "Thách lại"** | Lượt bấm "Thách lại" / lượt mở | ≥ 15% |
| Thách lại thành lượt chơi | Lượt chơi bắt đầu trong 10 phút sau "Thách lại" / lượt bấm | ≥ 70% |
| **K-factor (trong nhóm)** | Số người nhận chơi game đó trong 24 giờ / số người gửi | Theo dõi. Vì chỉ gửi trong nhóm có sẵn, K-factor ở đây đo **kéo người đã có quay lại**, không đo người mới. Người mới đến từ "Thách bạn" qua link, đo riêng như hiện nay (`Referral`) |
| **D1 / D7** | Người nhận khoảnh khắc ngày N có quay lại chơi ngày N+1 / N+7 không, so với thành viên nhóm cùng ngày không nhận khoảnh khắc nào | D1 +3 điểm phần trăm so với nhóm đối chứng |
| Chỉ số chặn (guardrail) | Báo cáo / 1.000 khoảnh khắc; tỉ lệ tắt khoảnh khắc theo nhóm; tỉ lệ bấm vào game ở trang chủ (P2) | Báo cáo > 5/1.000 hoặc tắt nhóm > 10%: dừng mở rộng, xem lại |

D1/D7 chỉ tính được trên người lớn đã đồng ý, nên mẫu nhỏ và lệch. Ghi rõ điều này khi đọc số.

## 9. Rủi ro

| Rủi ro | Mức | Cách giảm |
|---|---|---|
| **Gửi quá nhiều, làm phiền** | Vừa | 10/ngày, 3 đang sống mỗi nhóm, 1 lần mỗi lượt mỗi nhóm; ẩn theo người; tắt theo nhóm; báo cáo `SPAM` |
| **Trêu chọc, bắt nạt trong nhóm** (khoe điểm để chê) | Vừa | Không chữ tự do; câu soạn sẵn không có câu chê; không hiện "ai chưa xem"; ẩn người, rời nhóm, chủ nhóm mời ra; báo cáo `MEAN`; 3 báo cáo thì tự khoá gửi 24 giờ |
| **Người lạ dụ trẻ vào nhóm** để gửi khoảnh khắc | Thấp | Nhóm chỉ vào bằng mã mời (N2); không có chữ, không ảnh, không liên lạc ngoài nhóm; khoảnh khắc không mang email hay tên thật; câu hỏi L1, L2 |
| **Chụp màn hình** rồi chuyển đi | Không chặn được | Câu chữ chỉ hứa "xem 1 lần, tự xoá sau 24 giờ"; nội dung chỉ là thẻ điểm, không có gì nhạy cảm |
| **Điểm giả** (khoe điểm không có thật) | Vừa | Không nhận điểm từ trình duyệt; điểm lấy từ lượt chơi máy chủ đã ghi và qua `GameScoreLimit` (migration `implausible_scores`) |
| **Mẹo tâm lý len vào sau này** (chuỗi ngày, "sắp hết hạn") | Vừa | Ghi luật K-3 vào file luật 04 khi chủ dự án duyệt; test `tests/player/` quét câu cấm trong khoá `moment.*` |
| **Ngân sách JS trang chủ** (184/190 kB) | Cao nếu làm sai | Không import vào trang chủ (7.1); `perf:budget` và `client-bundle` chặn trong CI |
| **Hiệu năng trang chơi** | Thấp | Nạp lười sau bấm, ≤ 15 kB; không đụng ISR của `/play/[id]` |
| **Dữ liệu không được xoá đúng hạn** (pg_cron chưa bật, job lỗi) | Vừa | Lọc lúc đọc là lớp chính; pg_cron hằng giờ; job đêm dự phòng; test PGlite kiểm cả ba |
| **Dung lượng** | Thấp | Không lưu ảnh; ~7 MB ở 10.000 khoảnh khắc/ngày |
| **Chồng chéo với "Gửi game cho người nhà"** (tài liệu 06) | Thấp | Gửi game = gợi ý game cho **một người**, sống tới khi người nhận chơi. Khoảnh khắc = kết quả của **mình** cho **cả nhóm**, sống 24 giờ. Hai nút khác tên, khác chỗ |
| **Pháp lý** (trẻ em, mạng xã hội) | Chưa rõ | L1–L3; phương án chờ ở Q2 |
| **Chép nguyên tính năng của Meta** | Thấp | Tên "Khoảnh khắc Game9K", không dùng chữ "Instants", không dùng giao diện hay biểu tượng của Instagram |

## 10. Kế hoạch làm theo đợt

**Một migration cho cả tính năng**: `prisma/migrations/<timestamp>_group_moments/migration.sql`, gồm 4 bảng mới, 2–3 cột thêm, sửa `ShareLink_channel_check`, 2 hàm `app_private`, `CREATE OR REPLACE` cho `app_private.nightly`, lịch pg_cron có điều kiện. Test: `tools/db-test/group_moments.test.sql`. Cập nhật `prisma/schema.prisma` cùng lúc.

| Đợt | Việc | Xong khi |
|---|---|---|
| **0. Chốt** | Chủ dự án trả lời mục 11. Gửi L1–L3 cho luật sư cùng danh sách ở tài liệu 47 | Có câu trả lời Q1–Q6 |
| **1. Dữ liệu** | Viết migration và test SQL: xem 1 lần (hai lời gọi `open_moment` cùng lúc chỉ một lời gọi có nội dung), hết hạn lúc đọc, `purge_moments`, cascade khi rời nhóm, giới hạn 10/ngày, `CHECK` 24 giờ, RLS bật và `anon` không đọc được. Chạy `npm run test:db` | PGlite xanh. **Chưa đụng Supabase** |
| **2. Thẻ điểm + Chip reo mừng** | API mục 5 (trừ `SCENE`), bảng gửi, hàng khoảnh khắc ở trang nhóm, lớp phủ xem, Thách lại nối `/c/[code]`, ẩn, tắt, thu hồi, báo cáo, trang admin. Câu chữ 12 ngôn ngữ. Test `tests/player/` (câu cấm, chữ "Chip", không import vào trang chủ), test mobile cho lớp phủ và bảng gửi (thêm vào `PAGES`, kiểm bàn phím không có vì không có ô nhập). Chụp 390×844 và 1440×900 | Đủ bộ kiểm tra ở file 06 xanh, `perf:budget` trang chủ không tăng |
| **3. Khung hình** (`SCENE`) | `G9K.moment(scene)` trong `public/g/g9k.js` (không đổi giao thức `g9k:*` cũ), hàm vẽ cho 3 game tự làm đầu tiên: Cờ caro, Ghép số 2048, Mê cung Giáng Sinh. Thông báo đẩy nếu Q5 chọn có. Chữ trên thanh nhóm trang chủ (0 kB JS) | Như đợt 2 |
| **4. Áp Supabase (một lần, ở cuối)** | Kiểm pg_cron (`list_extensions`); gọi `apply_migration` **một lần** cho cả tính năng; ghi dòng `_prisma_migrations` với SHA-256 của file. Nếu chờ duyệt quá ~1 phút: xếp SQL vào hàng chờ, làm việc khác, không áp bằng đường khác | Migration có trên Supabase, checksum khớp |
| **5. Đo, quyết mở rộng** | Hai tuần sau khi bật: đọc mục 8, so với đích. Guardrail vượt ngưỡng thì tắt bằng cờ tính năng | Báo cáo cho chủ dự án |

Đợt 2 và 3 có thể chung một PR hay tách, nhưng **migration chỉ có một**, viết xong ở đợt 1 và chỉ sửa trước khi áp. Nếu sau khi áp mới cần đổi: viết migration mới (CLAUDE.md, luật 4).

## 11. Quyết định đã chốt (chủ dự án, 19/12/2026)

Chủ dự án duyệt cả 6 đề xuất Q1–Q6 như bản đề xuất, và chọn tên ở Q7.

| # | Câu hỏi | Đã chốt |
|---|---|---|
| Q1 | Khách chưa đăng nhập gửi được không? | **Không.** Phải đăng nhập và khai năm sinh mới gửi. Khách vẫn mở link `/c/[code]` và chơi được |
| Q2 | Người dưới 18 gửi vào đâu, trong lúc chờ luật sư trả lời L1? | **Chỉ vào nhóm gia đình.** Ở nhóm bạn bè thì nhận, xem và Thách lại được |
| Q3 | Khung hình lưu thế nào? | **Không lưu ảnh.** Vẽ lại từ dữ liệu; chỉ game tự làm có hàm vẽ |
| Q4 | Xoá sau 24 giờ bằng gì? | **Lọc lúc đọc, pg_cron mỗi giờ, job đêm dự phòng.** Chủ dự án đồng ý bật pg_cron. Lệnh bật nằm trong migration của tính năng và chỉ áp khi chủ dự án nói "Duyệt áp SQL" |
| Q5 | Có thông báo đẩy không? | **Không**, ở đợt này |
| Q6 | Người gửi thấy gì về lượt xem? | **Chỉ tổng** "3 người đã xem", không có tên ai |
| Q7 | Tên tính năng | **"Khoảnh khắc Game9K"**; chỗ chật ghi "Khoảnh khắc". Ngôn ngữ khác dịch "Khoảnh khắc", giữ "Game9K" |

Các phương án không chọn vẫn giữ trong lịch sử của PR #206.

## 12. Bản đã làm (19/12/2026, nhánh `claude/group-moments`)

### 12.1 Trạng thái theo đợt

| Đợt | Trạng thái |
|---|---|
| 0. Chốt | Xong (mục 11). L1–L3 còn chờ luật sư |
| 1. Dữ liệu | Xong. `prisma/migrations/20270118090000_group_moments/migration.sql`, test `tools/db-test/group_moments.test.sql`, `npm run test:db` xanh trên PGlite |
| 2. Thẻ điểm, Chip reo mừng | Xong: API, bảng gửi, hàng khoảnh khắc ở trang nhóm, lớp phủ xem, Thách lại, ẩn, tắt, thu hồi, gỡ (chủ/phó nhóm), báo cáo, tab admin "Khoảnh khắc", câu chữ 12 ngôn ngữ |
| 3. Khung hình | Xong cho **Ghép số 2048** và **Cờ caro**. Mê cung Giáng Sinh để đợt sau. Không có thông báo đẩy (Q5). Thanh nhóm trên trang chủ chưa đổi |
| 4. Áp Supabase | **Chưa.** Chờ chủ dự án nói "Duyệt áp SQL". Khi được duyệt: kiểm pg_cron, `apply_migration` một lần, ghi `_prisma_migrations` với SHA-256 của file |
| 5. Đo | Sau khi áp và bật |

### 12.2 Khác với bản đề xuất

| Chỗ | Bản đề xuất | Bản đã làm, và vì sao |
|---|---|---|
| Khách (3.9) | Khách ở trong nhóm thì xem được | Nhóm chỉ dành cho tài khoản (`friendsRoute` đòi đăng nhập, từ trước tính năng này), nên **khách không bao giờ ở trong nhóm**. Khách thấy nút "Gửi khoảnh khắc"; bấm vào thì hiện "Đăng nhập để gửi vào nhóm" và nút "Để sau" |
| Nút gửi (3.1) | Chỉ hiện khi đã ở ít nhất một nhóm | Hiện sau mọi lượt có màn kết quả, để trang chơi không phải hỏi máy chủ sau mỗi lượt. Chưa có nhóm thì bảng gửi hiện "Bạn chưa ở nhóm nào…" và nút "Mở Nhóm bạn", không cụt |
| Một lượt một lần (4.5) | Mỗi lượt chơi chỉ gửi một lần mỗi nhóm | Database không biết "lượt": chặn **cùng game, cùng loại, cùng nhóm trong 2 phút** (`moment.again`) |
| Điểm (5) | Lấy từ lượt chơi gần nhất | Lượt `ROUND_END` gần nhất máy chủ đã ghi, không bị gắn cờ, **trong 2 giờ**. Không có thì không có kiểu "Thẻ điểm" (`moment.no_score`), vẫn gửi được Chip reo mừng |
| Tư thế Chip | `cheer, wave, think, wow` | `cheer, wave, point, think`: đúng các SVG có sẵn ở `public/brand/chip-fox/` |
| Câu soạn sẵn | `BEAT, TOGETHER, FUN, PROUD, RELAX` | Như đề xuất |
| Ẩn người gửi (4.1) | `mutedPlayerId` → `Player` | Khoá ngoại tới **thành viên nhóm** ở cả hai phía: một trong hai rời nhóm thì dòng ẩn đi theo |
| Số tổng theo ngày (8) | Bảng tổng hoặc log job đêm | Bảng **`GroupMomentDay`** (ngày gửi, loại, số gửi, mở, Thách lại, thu hồi). Không có người, không có nhóm. `purge_moments` cộng vào trước khi xoá |
| Khoá quyền gửi | `Player.momentsBlockedUntil` | Như đề xuất. Trigger sau mỗi báo cáo: 3 người khác nhau trong 24 giờ thì khoá 24 giờ |
| Cột cho thông báo đẩy | `momentPush` | Không thêm (Q5) |
| Khung hình (2, 7.2) | `G9K.moment(scene)` | Game đăng ký bằng **`G9K.scene(fn)`**. Trang chơi đọc bằng **`G9K.moment()`** (cùng nguồn, chỉ khi bấm mở bảng gửi). Không thêm loại tin `g9k:*` mới. Máy chủ kiểm lại hình dạng: 2048 là 16 số (luỹ thừa của 2); cờ caro là `c` cột × `r` hàng (5–19), chuỗi `.xo`, tối đa 9 ô thắng. Tối đa 2 KB |
| Thu hồi (3.1) | Nút "Thu hồi" ngay trong bảng gửi | Nằm ở mục "Bạn đã gửi" của trang nhóm. Bảng gửi chỉ báo "Đã gửi vào …" |
| Mở lại khoảnh khắc đã xem (3.3) | "Bạn đã xem khoảnh khắc này" + "Chơi game này" | Như đề xuất: phản hồi 410 `moment.seen` kèm game. Đã hết hạn thì không còn biết game, nên nút là "Chơi ngay" (`/play`) |

### 12.3 API đã làm

Thay bảng ở mục 5 (đường dẫn tiếng Anh, chữ thường; đã thêm từ vào `tests/player/english-urls.test.ts`). Mọi route đòi đăng nhập (`friendsRoute`), trả `Cache-Control: private, no-store`.

| Phương thức, đường dẫn | Việc |
|---|---|
| `GET /api/moments/composer?game={slug}` | Nhóm (biệt danh, số khoảnh khắc đang sống, gửi được không), điểm máy chủ đã ghi, có khung hình không, đã bị khoá chưa |
| `POST /api/moments` | Gửi. `{ groupIds (1–5), kind, gameSlug, note, chipPose?, scene? }`. **Không nhận điểm từ trình duyệt** |
| `GET /api/moments/inbox[?group={id}]` | Tiêu đề khoảnh khắc đang chờ (không có điểm, không có cảnh) |
| `POST /api/moments/{id}/open` | Mở một lần. 410 `moment.seen` (kèm `game`), 410 `moment.expired`, 404 `moment.missing` |
| `POST /api/moments/{id}/challenge` | Thách lại: `{ url: "/c/{code}" }` cho thẻ điểm, đường dẫn game cho loại khác. Chỉ người đã mở |
| `POST /api/moments/{id}/mute` | Ẩn khoảnh khắc của người gửi trong nhóm đó; người xem không cần biết id người gửi |
| `POST /api/moments/{id}/report` | `{ reason: SPAM | MEAN | NOT_ME | OTHER }` |
| `DELETE /api/moments/{id}` | Thu hồi (người gửi) hoặc gỡ (chủ, phó nhóm) |
| `GET /api/friends/{id}/moments` | Cho trang nhóm: hàng chờ, "Bạn đã gửi" (kèm số người xem), cài đặt, danh sách đang ẩn. Thay `GET /api/moments/sent` |
| `PATCH /api/friends/{id}/moment-settings` | `{ momentsOff }` |
| `DELETE /api/friends/{id}/moment-mutes/{playerId}` | Bỏ ẩn. Danh sách đang ẩn trả id thành viên **chỉ cho chính người đã ẩn**; nội dung khoảnh khắc không bao giờ có id người gửi |
| `GET`, `PATCH /api/admin/moment-reports` | Admin: danh sách (`?status=all`), xử lý `{ id, status, blockDays? }` |

Link sâu: `/friends/{id}?moment={momentId}` và `/family/{id}?moment={momentId}` mở lớp phủ xem ngay.

### 12.4 Số đo

| Đo | main | Nhánh | Ghi chú |
|---|---|---|---|
| JS tải đầu `/` (gzip, `npm run perf:budget`) | 184,9 kB | 184,4 kB | Không đổi, sai khác do cách chia chunk. Test `tests/player/group-moments.test.ts` lần theo mọi import (kể cả `import()`) từ `page.tsx`, `home.tsx`, `layout.tsx`: không tới thư mục `moments/` |
| `/play/[id]` | 205,8 kB | 206,4 kB | +0,6 kB: một nút và lời gọi `dynamic()`. Bảng gửi tải khi bấm |
| `/friends/[id]` | 216,3 kB | 217,2 kB | +0,9 kB: hàng khoảnh khắc. Lớp phủ xem tải khi bấm |

### 12.5 Kiểm tra

- `npm run test:db`: `group_moments.test.sql` kiểm xem 1 lần, mở cùng lúc, hết hạn lúc đọc, nội dung không sửa được, 24 giờ không kéo dài được, 3 đang sống, 10 mỗi ngày, 2 phút, báo cáo và tự khoá, xoá và số tổng, job đêm, rời nhóm, RLS.
- `npm run test:player`: `group-moments.test.ts` kiểm đủ 12 ngôn ngữ, câu cấm (K-3), tên "Chip", tên "Khoảnh khắc Game9K", cảnh hợp lệ, `G9K.scene`/`G9K.moment`, trang chủ không tải gì.
- `npm run test:mobile`: `tests/mobile/moments.test.mjs` (iPhone SE, Galaxy A55, 390×844, 1440×900, API giả lập). Kiểm: không gửi gì trước khi bấm "Gửi", nút "Gửi" tắt khi chưa chọn nhóm, không tràn ngang, vùng bấm ≥ 24px, lớp phủ phủ kín màn hình, trang sau không cuộn, Esc để đóng, mở lại thì "đã xem" và còn nút vào game, hết hạn thì có "Chơi ngay". `MOMENT_SHOTS=<thư mục>` lưu ảnh.

---

Việc còn lại: ghi luật rút gọn (K-1, K-2, K-3 và các quyết định Q1–Q7) vào `docs/quy-tac/04-nhom-va-choi-cung.md`, cập nhật dòng "Cập nhật lần cuối" ở `docs/quy-tac/README.md` (làm trong PR này); áp migration khi chủ dự án duyệt; Mê cung Giáng Sinh; luật sư trả lời L1–L3.
