# Báo cáo tester: Tú, studio indie (Godot, GDevelop), 17/12/2026

Vai: Tú, 29 tuổi, lập trình viên game indie ở Việt Nam, làm game web bằng Godot và GDevelop, đang đăng game trên Poki, CrazyGames, itch.io. Đang cân nhắc có đưa game lên Game9K không.

Cách kiểm: Playwright (Chromium headless) trên https://game9khub.vercel.app, laptop 1440×900 là chính, thêm 390×844, deviceScaleFactor 1. Không đăng nhập, không nộp game, không gửi form. Ảnh chụp nằm trong `/tmp/claude-0/s/861279657992/scratchpad/tester-tu/` (thư mục tạm của phiên, có thể bị xoá). Tiền tố `d_` là laptop, `m_` là điện thoại.

Ký hiệu: **[QS]** là quan sát trực tiếp trên trang, **[SĐ]** là suy đoán hoặc hiểu biết chung, không có nguồn kiểm được trong lần thử này.

---

## 1. Tóm tắt

- **Điểm hào hứng tổng: 5/10.** Phần kỹ thuật làm tốt hơn mong đợi (SDK nhỏ, đọc được, chế độ "một dòng" cho bản Poki/CrazyGames, trang thử game chạy thật). Phần "vì sao tôi nên đến đây" gần như trống.
- **Tú có đưa game lên không: có, nhưng chỉ một game cũ đã có bản Poki/CrazyGames**, vì chi phí gần bằng 0 (thêm một dòng `<script>`, điều khoản không độc quyền, rút lúc nào cũng được). Tú **chưa làm game mới riêng cho Game9K**.
- **Lý do chưa hơn:** trang không cho thấy khán giả bao nhiêu, studio chưa được chia doanh thu ("chưa chia doanh thu", [QS] `/studio`, `/studio/terms`), game không được có quảng cáo hay bán vật phẩm, và studio phải tự lo chỗ chứa game (chỉ gửi link). Game9K hiện chỉ là kênh quảng bá, mà quy mô của kênh thì không công bố.
- **Điều làm Tú tin:** điều khoản studio rõ và công bằng (giữ bản quyền, không độc quyền, lý do từ chối bằng văn bản, báo trước 30 ngày khi đổi điều khoản, có mục AI và mã nguồn mở).
- **Điều làm Tú nghi:** roadmap ghi "studio nhận 65% doanh thu" trong khi trang studio ghi "chưa chia doanh thu"; roadmap còn sót mục cũ "so sánh giá thời gian thực" và ngày "2025-01-XX"; trình kiểm tra báo "Phải sửa: máy chủ chặn nhúng" với chính game của Game9K đang chạy bình thường.

## 2. Bảng từng trang

| Trang | Điểm /10 | Rõ | Không rõ / thiếu | Lỗi quan sát (ảnh) |
|---|---|---|---|---|
| `/studio` | 5 | Năm bước (mở studio, gửi, duyệt 5 ngày làm việc, chạy thử 14 ngày, lên kệ). "Bạn giữ gì" và "Game cần có" ngắn gọn [QS] | Không có một lý do nào để studio muốn đến: không số người chơi, không ví dụ game studio đang lên kệ, không nói game được hiện ở đâu (trang chủ, sự kiện, thử thách). **Không có link tới "Thử game trước khi gửi" hay hướng dẫn SDK**, dù bước 2 nói "máy tự kiểm tra ngay" (link trên trang chỉ có Đăng nhập và Điều khoản) [QS]. Không nói ai chịu chi phí chứa game | Trên laptop nội dung là một cột hẹp khoảng 740px giữa màn 1440px, hai bên trống (`d_studio-full.png`) |
| `/playground` | 6 | Ba thẻ, thẻ "Cho studio" dẫn đúng chỗ; bốn bước từ ý tưởng đến gửi game [QS] | Danh sách công cụ là PuzzleScript, Bitsy, microStudio, KAPLAY, GDevelop, hợp với người mới. Studio đang dùng Godot, Unity, Construct, Phaser thì không thấy mình ở đây. Trang trộn "tự vẽ màn cho em nhỏ" với "studio" nên Tú thấy không dành cho mình | Nút menu ☰ được tô xanh như đang chọn (`d_playground-full.png`); trang khác thì không |
| `/playground/test-game` | 7 | Dán link, chọn khung (dọc 360×640, ngang 640×360, tablet 768×1024, toàn khung), xem từng tin nhắn bắt đầu/kết thúc kèm thời điểm và điểm. Mục "Tin nhắn khác từ game" in nguyên văn postMessage và **đã thoát HTML** (thử gửi `<b>…</b><img>`, hiện ra dạng chữ) [QS] | Chỉ có bốn tab SDK: Tự động, HTML5/Phaser/Construct, Unity, Godot. **Không có GDevelop**, dù `/playground` giới thiệu GDevelop; KAPLAY phải tự đoán là "HTML5". "Đã xem 9 mục, 8 mục đạt" nhưng không liệt kê 9 mục là gì [QS] | **Báo sai:** với `https://game9khub.vercel.app/g/quick-tap.html`, trình kiểm tra ghi "Phải sửa: Máy chủ của game chặn nhúng…" trong khi game vẫn chạy và báo đủ lượt (bắt đầu 6.2s, kết thúc 51.2s, điểm 814) (`d_test_qt_2round.png`). Nút nổi "Hỏi Chíp chơi gì" che chữ cột phải, gồm cả link "Cách báo lượt chơi" (`d_test_qt_2round.png`, `d_playground_test-game.png`) |
| `/g/g9k.js` | 8 | 6.708 byte, khoảng 2,4 KB khi nén gzip, 151 dòng, không rút gọn, có chú thích rõ. Không đọc dữ liệu người chơi, chỉ gửi `{type, score}` [QS] | Chú thích trong tệp bằng tiếng Anh (với dev thì ổn). Xem mục 3 về các chỗ dễ sai | Không có |
| `/launchpad` | 4 | Bốn bước, giải ngân theo mốc, nói rõ không cổ phần, không token, không nhận tiền người chơi [QS] | Trang trống ("Chưa có kế hoạch nào được mở"). Không có mức tiền, tiêu chí Game9K tài trợ, hay ví dụ một kế hoạch mẫu. "Tôi muốn tài trợ" chỉ là link `mailto:` [QS] | Không có (`d_launchpad-full.png`) |
| `/about` (nhà đầu tư/đối tác) | 5 | Trung thực: "không đăng số người dùng ước đoán", "chưa thu tiền người chơi". Có 305 game, 12 ngôn ngữ [QS] | Không một con số nào về người chơi, lượt chơi, giữ chân. Câu "số liệu thật gửi theo yêu cầu qua email" làm Tú phải viết email mới biết kênh có đáng không. 6/10 điều ở phần đầu nói về phụ huynh và gia đình; studio chỉ có điều 9 | Không có (`d_about-full.png`) |
| `/roadmap` | 3 | Giai đoạn 2 "Mở cho studio game", đang làm, 2027; mở ra thấy "studio nhận 65% doanh thu trên lưu lượng Game9K", bảng số liệu, Launchpad giải ngân theo mốc, gói Plus bỏ quảng cáo, phòng chơi chung "sau khi có ý kiến luật sư" [QS] | **Mâu thuẫn**: 65% chỉ có ở roadmap (phải bấm mở mới thấy); `/studio` và điều khoản ghi chưa chia doanh thu và tỷ lệ "nằm trong thoả thuận riêng". "Gói Plus: bỏ quảng cáo" ngầm báo sẽ có quảng cáo, mà trang studio không nói quảng cáo đặt ở đâu | Còn sót mục cũ "Ra mắt tính năng so sánh giá thời gian thực" (v1.0.0, 2024-08-11), ngày "2025-01-XX", không có v3 (`d_roadmap.png`, `d_roadmap-full.png`). Với studio hay đối tác, chỗ này làm giảm niềm tin nhiều |
| `/studio/terms` | 8 | 12 mục rõ: giữ bản quyền, không độc quyền, không thu phí, mục AI phải khai công cụ, không nhận giấy phép NC/ND, khiếu nại theo Nghị định 17/2023, độ tuổi theo Nghị định 147/2024, báo trước 30 ngày [QS] | Mục 7: "Game không có quảng cáo riêng, không bán vật phẩm" nghĩa là Tú không có cách kiếm tiền nào trên Game9K. Không nói Game9K có ghi tên hoặc link studio ở trang chơi không. Mục 8 "Nội dung tại link chơi phải giống bản đã duyệt" mà studio tự chứa game: không nói Game9K kiểm tra thế nào, và sửa lỗi nhỏ có phải gửi duyệt lại không | Không có |
| `/events` (xem thêm vì liên quan mùa) | n/a | Giáng Sinh 2026 (18 đến 31/12) và Tết Đinh Mùi 2027 (30/1 đến 12/2), 14 ngày, mỗi ngày một game tuyển chọn [QS] | Không có chỗ nào cho studio đăng ký game theo mùa [QS] | |
| `/play/g9k-xe-ui-tuyet` | n/a | Game 3D đẹp, có phi công, kỹ năng, trùm [QS] | Khung thông tin ghi đồng thời "game chạy từ máy chủ của nhà phát hành" và "Game do Game9K làm" [QS] | Ở màn chọn phi công, mô hình 3D chồng lên thẻ "Usagi-Nova" và khung hướng dẫn (`d_play_g9k-xe-ui-tuyet.png`) |

Ở 390×844 không có trang nào bị tràn ngang (scrollWidth = 390 ở mọi trang đã thử) [QS]. Khối mã SDK trên điện thoại bị cắt ngang và phải cuộn trong khối; nút "Sao chép" bù được (`m_playground_test-game-full.png`).

## 3. SDK và playground

### Số bước tích hợp (đếm theo hướng dẫn trên trang)

| Trường hợp | Bước | Ghi chú |
|---|---|---|
| Game đã có SDK Poki/CrazyGames, chế độ Tự động | 1 dòng mã, khoảng 5 bước tổng: thêm dòng `<script … data-auto>` đầu `<head>`, chứa game ở một host https cho phép nhúng, dán link vào trang thử, chơi một lượt, đăng nhập và gửi | Tú thấy phần này rất hấp dẫn [QS] |
| HTML5, Phaser, KAPLAY | Thêm `<script>` và hai lệnh `G9K.roundStart()` / `G9K.roundEnd(score)`, rồi như trên | Rõ [QS] |
| Godot 4 | Export, Web, Head Include rồi hai hàm GDScript dùng `JavaScriptBridge.eval` | Rõ cho Godot 4. Không nói gì về Godot 3 (`JavaScript.eval`) [QS] |
| Unity | Template WebGL, tệp `.jslib`, `DllImport` | Đúng khuôn mẫu Unity [QS] |
| GDevelop | **Không có hướng dẫn** | Tú phải tự đoán: sửa `index.html` sau mỗi lần xuất, hoặc nạp script bằng sự kiện "Execute JavaScript code" [QS về chỗ thiếu; cách làm là SĐ] |
| Construct 3 | Có một câu: dùng "Execute JavaScript" và tắt "Use worker" | Ngắn nhưng trúng chỗ hay sai [QS] |

### Thử thật trên trang thử game

- **Game Game9K (quick-tap)**: bắt đầu, kết thúc và điểm đều "Đạt" [QS] (`d_test_qt_2round.png`).
- **Mô phỏng** (Tú dùng Playwright `route` để trang thử nạp một trang HTML tự viết dưới đường dẫn giả `/__tu/…`, chỉ trong trình duyệt của Tú, không gửi gì lên Game9K; phần "máy tự kiểm tra link" phía máy chủ vì vậy báo "Không mở được trang game", đây là do cách thử, không phải lỗi của trang):
  - *Chế độ tay, gọi sai cố ý* (start hai lần, end năm lần, điểm `'123.7'`): g9k.js giữ start đầu tiên, gửi điểm 124, bỏ qua bốn lần end thừa, cảnh báo đủ trong console [QS] (`d_sim_hand.png`). Tốt.
  - *Quên nạp g9k.js nhưng vẫn gọi `G9K.roundStart()`*: game báo `G9K is not defined`. Trang thử chỉ hiện "Đang chờ" mãi, không gợi ý "chưa thấy g9k.js" [QS] (`d_sim_nosdk.png`).
  - *Bản Poki, chế độ Tự động*: pause 3 giây được bỏ qua đúng như thiết kế; lượt 12 giây có kết thúc **nhưng không có điểm**; `rewardedBreak` trả `true` ngay; **một lượt 4 giây thì không bao giờ kết thúc** (start được gửi, stop bị nuốt vì dưới 10 giây) [QS] (`d_sim_poki.png`). Trang thử vẫn báo "Bắt đầu và kết thúc xen kẽ: Đạt".

### Chỗ dễ sai

1. **Chế độ Tự động không có điểm.** Trang nói "Thêm đúng một dòng này, không phải viết thêm mã", nhưng điểm chỉ được gửi nếu game gọi `G9K.score(n)`. Điều này chỉ có trong chú thích của g9k.js, không có trên trang [QS]. Kết quả: không có kỷ lục điểm, dù trang hứa "kỷ lục và thách đấu".
2. **Lượt dưới 10 giây bị gộp** (`MERGE_MS = 10000`) [QS]. Game hyper-casual chết sau 3 đến 8 giây (kiểu Flappy, nhảy né) sẽ bị gộp nhiều lượt thành một. Trang không nói điều này.
3. **URL SDK gắn cứng `game9khub.vercel.app`** trong mọi bản build. Hàm `onGame9K()` chỉ nhận cha là origin của script hoặc `https://game9khub.vercel.app` [QS]. Nếu Game9K đổi sang tên miền riêng (điều khoản dùng `admin@game9k.com`), mọi bản build của studio có thể phải xuất lại [SĐ]. Nên chốt một tên miền SDK ổn định ngay bây giờ.
4. **Unity, Godot gọi `G9K.…` không có kiểm tra `window.G9K`.** Nếu script không nạp được (mạng chặn, cổng khác chặn script ngoài), Unity có thể văng lỗi JS [SĐ]. Mẫu mã nên dùng `if (window.G9K) …`.
5. **Godot 4 và cross-origin isolation.** Trang `/play/…` và trang thử không gửi COOP/COEP [QS: header không có]. Theo hiểu biết chung, bản Web có Thread Support của Godot 4 cần SharedArrayBuffer nên sẽ không chạy trong khung này; phải xuất bản đơn luồng (Godot 4.3 trở lên) [SĐ]. Hướng dẫn Godot không nhắc. Với Tú, đây là bẫy lớn nhất.
6. **"Tải xong trong 5 giây" đo gì?** quick-tap ra 0.1 giây [QS]. Tú đoán trang đo sự kiện load của khung, chưa tính tệp `.wasm`/`.pck` mà Godot hay Unity tải sau [SĐ]. Một game Godot 10 MB có thể vẫn "Đạt".
7. **Yêu cầu 5 giây qua 4G** gần như loại phần lớn game Unity và nhiều game Godot 4 3D [SĐ, hiểu biết chung về kích thước bản Web]. Trang không có ngân sách cụ thể (MB) theo loại game.
8. **Lời báo "chặn nhúng" sai ngữ cảnh**: thấy X-Frame-Options là báo "Phải sửa", kể cả khi khung vẫn chạy [QS]. Studio sẽ mất thời gian sửa một lỗi không có.
9. **Chứa game**: Game9K chỉ nhận link [QS]. Không nói itch.io (khung `html-classic.itch.zone`), GitHub Pages, Netlify có được không, và ai chịu băng thông nếu game nổi.
10. **SDK CrazyGames bản cũ** (`CrazyGames.CrazySDK.getInstance()`, theo hiểu biết chung) không được giả lập: đối tượng `CrazyGames` chỉ có `SDK` [QS trong mã], nên game dùng bản cũ có thể lỗi [SĐ]. GameDistribution, GamePix, Y8 không được giả lập.
11. **Script SDK Poki thật** vẫn có thể được tải từ CDN của Poki khi game chạy trên Game9K (g9k.js chỉ chặn việc ghi đè `window.PokiSDK`, không chặn thẻ script) [QS trong mã]. Điều này có trái quy định "không gọi sang trang khác, không công cụ theo dõi" không? Trang không nói [SĐ].

### Đánh giá an toàn SDK

Tốt: không đọc cookie hay localStorage (trừ `CrazyGames.SDK.data` trỏ về localStorage của chính game), không gửi dữ liệu người chơi, chỉ `postMessage` khi đang ở trong khung [QS]. Gửi với `targetOrigin '*'` thì chấp nhận được vì nội dung chỉ là lượt và điểm [SĐ]. Điểm do máy người chơi tự báo nên giả được; với kỷ lục bạn bè thì không sao, nhưng sẽ là vấn đề nếu dùng để chọn "game nổi bật mùa" hay xếp hạng công khai [SĐ]. Khung nhúng dùng `sandbox="allow-scripts allow-same-origin allow-forms allow-popups …"`: `allow-popups` cho phép game mở cửa sổ mới, hơi lệch với quy định "không link bán hàng" [QS về thuộc tính].

### Hướng dẫn còn thiếu

GDevelop; Godot 3; Godot 4 đơn luồng; ngân sách dung lượng; nơi chứa game được chấp nhận và header cần đặt (ví dụ cụ thể cho Netlify, Vercel, GitHub Pages, itch); `G9K.score` trong chế độ Tự động; giới hạn 10 giây; cách cập nhật game sau khi duyệt; Game9K cho studio thấy số liệu gì (lượt, thời gian chơi, tỷ lệ quay lại?).

## 4. Top 10 việc nên làm để hút studio (xếp theo tác động)

1. **Công bố số khán giả thật trên `/studio`** (người chơi tuần, thời gian chơi trung bình, một ví dụ "game X có N lượt trong 14 ngày chạy thử"). Không có con số thì studio không có lý do bỏ công.
2. **Thống nhất câu chuyện tiền**: hoặc ghi "65%, dự kiến từ quý …" ở cả `/studio`, điều khoản và roadmap, hoặc bỏ 65% khỏi roadmap. Nói rõ quảng cáo (nếu có, ở gói miễn phí) đặt ở đâu: trong trang hay trong game.
3. **Dọn roadmap**: xoá mục "so sánh giá thời gian thực", "2025-01-XX"; thêm cột "studio được gì, khi nào".
4. **Nối các trang lại**: `/studio` link thẳng tới "Thử game trước khi gửi" và "Báo lượt chơi"; trang thử link ngược về studio (đã có).
5. **Sửa trình kiểm tra**: chỉ báo "chặn nhúng" khi khung thật sự trắng; liệt kê đủ 9 mục; báo "chưa thấy g9k.js" khi không có tin nhắn sau N giây; đo tải đến lúc game gửi tin nhắn đầu tiên hoặc lúc mạng rảnh, không chỉ sự kiện load; dời nút "Hỏi Chíp" khỏi cột phải.
6. **Sửa chế độ Tự động**: ghi `G9K.score()` ngay trên trang; cho chỉnh `MERGE_MS` (ví dụ `data-merge="0"`) hoặc nhận `gameplayStop` kèm sự kiện kết thúc rõ ràng; trang thử báo lượt chưa kết thúc.
7. **Thêm tab GDevelop, Godot 3, KAPLAY**, ghi chú Godot 4 đơn luồng, và bọc `if (window.G9K)` trong mẫu Unity và Godot.
8. **Chốt tên miền SDK ổn định** (ví dụ tên miền riêng của Game9K) trước khi có nhiều studio nhúng URL vercel.app vào bản build.
9. **Nhận chứa game (zip upload, CDN có nén)** hoặc ít nhất danh sách host đã thử và header mẫu. Đây là chỗ Poki và CrazyGames dễ hơn cho studio nhỏ [SĐ, hiểu biết chung].
10. **Ghi công studio**: cam kết trên trang chơi có tên studio, link trang studio hoặc itch, và một hàng "Game từ studio Việt" trên trang chủ. Nói rõ Game9K làm game riêng thì không giành chỗ của studio (xem mục 5).

## 5. Về "chủ soái game theo mùa" và xu hướng 3D nhẹ, nhiều người chơi, AI

Ý kiến của Tú (phần lớn là [SĐ], dựa trên kinh nghiệm studio, không có số liệu kiểm chứng):

**Game theo mùa: đáng làm, nhưng studio chỉ theo nếu lịch và phần thưởng đủ rõ.**
- Hiện `/events` đã có khung mùa (14 ngày, mỗi ngày một game, huy hiệu) [QS] nhưng toàn game có sẵn hoặc của nhà phát hành; không có lời mời studio. Tết Đinh Mùi bắt đầu 30/1/2027, còn khoảng 44 ngày [QS]; studio cần duyệt 5 ngày làm việc cộng 14 ngày chạy thử [QS], nghĩa là gần như hết hạn cho game làm mới. Studio cần **lịch mùa công bố trước 60 đến 90 ngày**, có chủ đề, hạn nộp, tiêu chí chọn.
- **Phần thưởng cho studio** phải là thứ có thật: một chỗ chắc chắn trên trang chủ và trong lịch sự kiện, số liệu riêng của mùa, và với game được chọn là "game nổi bật mùa" thì một khoản tài trợ qua Launchpad (đã có khung giải ngân theo mốc). Không có tiền hay khán giả thì "chủ soái" chỉ là danh xưng.
- **XP**: studio cần biết XP tính thế nào cho game của mình (theo lượt, theo phút, có trần không). Nếu XP tính theo lượt, game ngắn được lợi và game dài thiệt; nếu theo phút, sẽ có người treo máy. Cần quy tắc công khai, và nên có `G9K.milestone("boss_1")` hay tương tự để game báo cột mốc, thay vì chỉ có lượt và điểm. Điểm do máy người chơi báo nên không nên dùng điểm thô để xếp hạng công khai.
- **Tránh FOMO kiểu ép**: đếm ngược và huy hiệu mùa thì được; chuỗi ngày phạt người nghỉ, phần thưởng "chỉ hôm nay" thì làm studio và phụ huynh mất cảm tình. Game9K đã có "chuỗi ngày có ngày nghỉ" [QS `/about`], nên giữ hướng này.
- **Game do Game9K tự làm** (như Xe ủi tuyết, [QS] trang chơi ghi "Game do Game9K làm") nên dừng ở vai mẫu chuẩn cho mùa. Nếu Game9K chiếm luôn chỗ nổi bật mùa thì studio sẽ thấy cổng cạnh tranh với mình.

**3D nhẹ:** studio cần (a) ngân sách tải rõ ràng theo loại game, có thể cho 3D lâu hơn nếu có màn chờ có tiến độ; (b) hướng dẫn Godot 4 đơn luồng, nén Brotli, tách gói; (c) nếu Game9K chứa game thì CDN có nén. Mức "5 giây qua 4G" hiện nay hợp với 2D; với 3D thì quá chặt [SĐ].

**Nhiều người chơi:** roadmap ghi "Phòng chơi chung qua link, sau khi có ý kiến luật sư" [QS], tức là chưa có. Cách rẻ và an toàn nhất cho studio là **nhiều người không đồng thời**: thách đấu cùng màn hoặc cùng seed, bóng ma lượt chơi, bảng nhóm bạn. Điều này cần SDK có `G9K.seed()` hoặc tham số thách đấu truyền vào game. Phòng chơi thời gian thực thì studio nhỏ cần Game9K cho sẵn máy chủ chuyển tiếp hoặc phòng theo link; không có thì đa số studio indie sẽ không làm [SĐ]. Không chat với người lạ là đúng với điều khoản hiện có [QS].

**AI:** điều khoản đã yêu cầu khai công cụ AI [QS]. Game9K là cổng game, không nên tự làm công cụ AI tạo game. Studio cần: chính sách rõ thế nào là chấp nhận được (hình AI, giọng AI, mã AI), một nhãn công khai trên trang chơi nếu bắt buộc, và tiêu chí "không game rác AI" để game làm kỹ không bị chìm.

Tóm lại, theo Tú, Game9K muốn làm chủ soái phong trào theo mùa thì phải cung cấp: **lịch sớm, chỗ hiển thị chắc chắn, số liệu riêng, tài trợ theo mốc, quy tắc XP công khai, và vài lệnh SDK cho cột mốc và thách đấu.** Trend (3D, multiplayer, AI) là phụ; studio đến vì người chơi và tiền, không vì trend.

## 6. Những gì không kiểm được

- Luồng sau đăng nhập: mở studio, form gửi game, bản khai quyền, bảng số liệu, trang `/studio/launchpad` khi đã đăng nhập (khách chỉ thấy "Đăng nhập để mở studio", [QS]).
- Thời gian duyệt thật, chất lượng phản hồi, số liệu chạy thử 14 ngày.
- Bản build Godot, GDevelop, Unity thật; SDK Poki hay CrazyGames thật (chỉ mô phỏng bằng trang HTML tự viết, chạy cục bộ qua Playwright route).
- Mạng 4G thật, iPhone Safari, trình duyệt trong Zalo hay Facebook.
- Cách "máy tự kiểm tra link" phía máy chủ chấm 9 mục (không thấy danh sách).
- Số người chơi thật: trang không công bố.
- Proxy của môi trường thử chặn các host: `www.htmlgames.com`, `games.assets.gamepix.com`, `games.builds.gamepix.com`, `api.h5.gamepix.com`, `api.gamepix.com`, `www.sketchupbox.com`, `images.igdb.com`, `www.googletagmanager.com`, `cdn.iubenda.com`, `cs.iubenda.com`. Không xác định được trang nào gọi Google Tag Manager và iubenda: lần chạy lại có theo dõi request ở `/roadmap` và `/studio/launchpad` thì không thấy chúng. Có thể chúng đến từ game của nhà phát hành; cần kiểm lại, vì điều khoản cấm studio gắn công cụ theo dõi.
- Không so sánh số liệu với Poki hay CrazyGames; mọi nhắc tới hai cổng này là hiểu biết chung, không có nguồn.
