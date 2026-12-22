# 89 · Chip Và Đội Bạch Cầu: đưa các game "Bảo vệ cơ thể" của chủ dự án vào Game9K

Trạng thái (22/12/2026): **chủ dự án đã duyệt ảnh và tên "Chip Và Đội Bạch Cầu"**, theo tin của phiên cha. Chưa gộp. Có một migration, **chưa áp lên Supabase**; phiên cha áp sau khi gộp. Cổng 2 còn thiếu bước đặt ảnh cạnh game top (mục 6).

| | |
| --- | --- |
| Mã game | `g9k-immune-team`, chơi ở `/play/g9k-immune-team`, file ở `public/g/immune-team/` |
| Nguồn | Ba repo của chính chủ dự án: `xuankhanh1612/bao-ve-co-the` (`55320ca`), `xuankhanh1612/ai-doctor-admin` (`f5efe84`) và `khanhlegood3/ai-doctor-admin` (`2a570a8`), thư mục `public/games`. Chỉ đọc, không sửa gì ở các repo đó |
| Thể loại | Hành động bảo vệ, chơi một mình hoặc hai người trên một máy |
| Kỹ năng | REFLEX, phụ LOGIC |
| Mã và hình | Viết lại từ đầu, hình vẽ bằng code. Font Baloo 2 và Plus Jakarta Sans (SIL OFL 1.1), dùng lại từ Chip Giao Hàng |

Nguồn khoa học của từng câu: [89b](89b-nguon-bao-ve-co-the.md).

## 1. Cổng 1: chấm từng game trong repo

Repo `bao-ve-co-the` có 12 trang game, là các bản của bốn ý tưởng (hai repo `ai-doctor-admin` ở phần dưới). Điểm từng mục là **đánh giá của người làm, không phải số đo**: Nhu cầu (0,40), Khoảng trống (0,25), Điểm và Thách bạn (0,20), Làm đẹp trong một đợt (0,15).

| Trang | Là gì | Nhu cầu | Trống | Điểm | Đẹp | **G** | Kết quả |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `bao-ve-co-the-no-camera.html` | Nhảy, bắn, che khiên; giữ tường trước Boss. 1 người, cùng đội, đấu nhau | 66 | 84 | 50 | 30 | **61,9** | Không đưa nguyên bản. Lấy ý chính |
| `bao-ve-co-the-auto.html` | Bản đầu của trang trên | 66 | 84 | 45 | 25 | **60,2** | Trùng, gộp |
| `co-the-tank-camera-key.html` | Nhìn từ trên xuống, cơ quan ở cạnh dưới, xe tăng bắn 5 Boss; có lợi khuẩn cho khiên | 60 | 60 | 55 | 35 | **55,3** | Lấy bố cục và ý "chi viện" |
| `human-tank-camera-key.html` | Như trên, Boss né tường tốt hơn | 60 | 60 | 55 | 35 | **55,3** | Trùng, gộp |
| `bao-ve-co-the-camera-key.html` | Bản có camera nhận cử chỉ, vẫn có phím | 55 | 80 | 50 | 20 | **55,0** | Loại: camera |
| `bao-ve-co-the-camera-no-key.html` | Bản điều khiển chính bằng camera | 50 | 80 | 45 | 20 | **52,0** | Loại: camera |
| `gesture-battle-demo.html`, `-v2`, `-v3` | Ba bản thử cử chỉ, có virus bay và khiên có năng lượng | 40 | 70 | 40 | 15 | **43,8** | Loại: camera, bản thử |
| `bao-ve-co-the-camera-key-2angrybird.html` | Thêm ná bắn | 45 | 50 | 50 | 10 | **42,0** | Loại: camera, gợi game thương hiệu |
| `human-camera-key-1angrybird.html` | Như trên | 45 | 50 | 50 | 10 | **42,0** | Loại, cùng lý do |
| `gesture-slingshot-demo.html` | Kéo ná bằng tay trước camera, bắn tê giác | 35 | 30 | 45 | 15 | **32,8** | Loại: camera, không liên quan cơ thể, bắn thú |
| **Bản gộp** (tài liệu này) | Một game: bố cục của bản tank, ba chế độ và sáu cơ quan của bản không camera, luật mới | 74 | 84 | 82 | 80 | **79,0** | **Làm** |

### Hai repo `ai-doctor-admin`

Đã so từng dòng với `bao-ve-co-the`. **Không có game mới nào khác hẳn, nên vẫn chỉ làm một game.**

| Trang | Kết quả so | G | Kết quả |
| --- | --- | --- | --- |
| `hanh-trinh-bao-ve-co-the.html` | Giống hệt nhau ở hai repo. Chính là `bao-ve-co-the-camera-no-key.html`, chỉ thiếu đoạn báo điểm cho cổng cũ (24 dòng) | **52,0** | Trùng, loại: điều khiển chính bằng camera |
| `bao-ve-co-the-camera-key.html` ở `khanhlegood3` | Khác khoảng 820 dòng: thêm chọn kiểu nhân vật, tải ảnh đại diện, tiếng động, và một "MCP" giả lập để đổi hình | **57,2** (60, 80, 50, 21) | Loại: camera, tải ảnh người chơi. Tiếng động và hình riêng từng cơ quan thì bản gộp đã có |
| Hai bản tank | Chỉ thiếu đoạn báo điểm cho cổng cũ | **55,3** | Trùng |
| `bao-ve-co-the-auto.html` ở `xuankhanh1612` | Bản cũ hơn, chưa co theo điện thoại | **60,2** | Trùng |
| Hai bản "angrybird", bản camera-key ở `xuankhanh1612` | Giống hệt | như bảng trên | Trùng |
| `chess-chat/` | Trang ghi "Chess Chat by @pitaru", có gọi micro | không chấm | Loại: Game9K cấm micro, đã có cờ vua riêng, và **tên tác giả trên trang không phải chủ dự án** nên cần xem giấy phép nếu muốn dùng ở nơi khác |
| `kxl_game_mcp_studio.html` | Bản demo công cụ tạo hình | không chấm | Loại: không phải game |
| `remix-suc-khoe-tu-kol.html` | Bản mô phỏng: chỉnh hình người que cho khớp tư thế mẫu. **Không** gọi camera thật, chữ "Camera" chỉ là nhãn góc nhìn | **48,8** (45, 70, 40, 35) | Loại: điểm thấp, chưa thành game có lượt và điểm |
| `portal-index.html` | Cổng game cũ, nhúng game ngoài | không chấm | Loại: không phải game |

Thư mục `contract/` liên quan crypto: không mở.

### Nhận xét

Không trang nào tự đạt 70. Bản gộp đạt vì thêm luật có thật, điểm so được giữa mọi người, và vẽ lại toàn bộ.

Ba lý do chính khiến bản gốc thấp điểm: người và Boss là khối vuông, khối tròn; một trận chỉ có một Boss 10 HP nên hết trong khoảng nửa phút tới một phút; điểm chỉ theo thời gian.

### Số liệu của "Nhu cầu"

Đọc qua trích đoạn kết quả tìm kiếm ngày 22/12/2026, **chưa mở toàn văn**. **Chưa có** số liệu của chính Game9K về thể loại này.

| Bằng chứng | Số | Nguồn |
| --- | --- | --- |
| YouTube Playables, Action | 17,1% lượt chơi (ước tính bên thứ ba) | [Playables Radar](https://playablesradar.com/), theo skill `game9k-own-game-quality` |
| Game một ngón, đi và tự bắn: Survivor.io | hơn 49 triệu lượt tải | [Mobilegamer.biz](https://mobilegamer.biz/vampire-survivors-mobile-has-passed-1m-downloads-in-its-first-week/) |
| Vampire Survivors bản điện thoại | 1 triệu lượt tải trong tuần đầu | cùng nguồn |
| Hai người trên một máy | Poki có hẳn mục riêng, hơn 130 game. Không có số lượt chơi | [Poki](https://poki.com/en/two-player) |
| Game về hệ miễn dịch | Chỉ thấy game nhỏ, như Welcome To Your Immune System với khoảng 52 đánh giá, "Very Positive" | [Steam](https://store.steampowered.com/app/1829730) |

Dòng cuối cho thấy chủ đề này **chưa có hit lớn**: nhu cầu đến từ cách chơi, không phải từ chủ đề. Vì vậy Nhu cầu chỉ chấm 74.

**Khoảng trống kho** (đếm trên 2.177 game): 4 game có chữ về vi khuẩn, virus hay miễn dịch, không game nào nói về bạch cầu; 11 game ghi rõ hai người chơi.

## 2. Luật chơi

Người chơi là **đại thực bào**, có một **tương bào** bay bên cạnh.

1. **Kéo ngón tay** (hoặc di chuột, W A S D, phím mũi tên) để di chuyển.
2. **Tương bào tự bắn kháng thể** vào vi khuẩn ở gần. Đủ kháng thể thì con vi khuẩn có vòng xanh lá.
3. **Vòng xanh thì ăn được.** Chưa có vòng xanh thì trơn tuột: đại thực bào choáng một chút và mất chuỗi.
4. **Ăn liền nhau thành chuỗi**, điểm nhân tới 5 lần, tương bào cũng bắn nhanh hơn.
5. **Vi khuẩn để lâu thì tự chia đôi**, một lần. Virus không tự chia được.
6. **Gọi bạch cầu trung tính tung lưới** (nút tròn, phím E hoặc Space). Nó hiện ra giữa lưới, giữ mọi con trong lưới 3 giây, 9 giây dùng lại được.
7. **Chi viện:** cứ ăn 12 con thì một bong bóng tới, luôn theo thứ tự Bổ thể (dán nhãn tất cả), Bạch cầu trung tính (đi ăn cùng), Tế bào gốc (hai tế bào tỉnh lại). Bong bóng chờ tới khi được chạm.
8. **Hàng tế bào:** con nào lọt xuống thì một tế bào ngủ thiếp đi, mọi vi khuẩn khựng lại một giây. Tám tế bào ngủ hết thì lượt kết thúc.
9. **Mỗi cơ quan** có ba đợt rồi một đàn lớn. Xong thì sang cơ quan kế: Phổi, Dạ dày và ruột, Thận, Gan, Tim, Não.

**Không có gì phụ thuộc may rủi:** mỗi cơ quan có kịch bản cố định, ai cũng gặp đúng những con đó. Có test giữ điều này.

| Từ bản gốc | Trong game mới |
| --- | --- |
| Sáu cơ quan, mỗi nơi một màu và một nền | Giữ đủ sáu, có hình riêng cho từng nơi |
| Tường gạch che cơ quan, BASE HP 20 | Hàng tám tế bào có mặt, ngủ khi mệt |
| Bắn đạn | Kháng thể dán nhãn |
| Khiên | Lưới của bạch cầu trung tính |
| Lợi khuẩn cho khiên tự động | Ba loại chi viện |
| "Boss ung thư" | Đàn vi khuẩn hoặc virus có thật |
| Một người, cùng đội, đấu nhau | Giữ cả ba |
| Huy chương theo giây | Điểm theo chuỗi và số tế bào còn tỉnh |

### Chip trong trận

Theo yêu cầu của phiên cha ngày 22/12/2026, Chip nhắc mẹo bằng một bong bóng nhỏ **dưới hàng tế bào**, không che sân và không chắn chạm. Bong bóng chỉ có trong ba lượt đầu, mỗi mẹo một lần, tự tắt sau khoảng 3 giây. Giới hạn này giữ đúng tài liệu 43 (lúc chơi chỉ thấy game, Chip chỉ gợi ý vài lượt đầu) và luật P15. Chip cũng có ở màn đầu, màn kết và ảnh bìa.

## 3. Lượt chơi và điểm

- `round_start` khi bấm Chơi, `round_end` khi hàng tế bào ngủ hết, khi xong cả sáu cơ quan, hoặc khi bấm "Dừng ở đây và ghi điểm".
- **Điểm:** 10 mỗi con nhân với chuỗi, cộng 50 cho mỗi tế bào còn tỉnh khi xong một cơ quan. Cao hơn là tốt hơn.
- Bắt đầu từ cơ quan đã tới được cũng được, nhưng ít cơ quan hơn nên ít điểm hơn. Có test.
- **Hai chế độ hai người không gửi điểm**, vì dễ hơn chơi một mình và sẽ làm sai kỷ lục.

Đo bằng người chơi máy (`node tools/games/immune-team-sim.mjs`). **Chưa thử với người thật.**

| Tay nghề máy | Màn dọc (0,5) | Màn ngang (1,6) |
| --- | --- | --- |
| 0 (vụng) | 5 cơ quan, 14.380 điểm, 12 phút | 3 cơ quan, 6.460 điểm, 7 phút |
| 0,3 | 6 cơ quan, 16.880 điểm | 4 cơ quan, 8.470 điểm |
| 0,6 | 5 cơ quan, 15.160 điểm | 3 cơ quan, 6.090 điểm |
| 1 | 5 cơ quan, 14.870 điểm | 4 cơ quan, 7.730 điểm |
| Đứng yên | 0 cơ quan | (không đo) |

Đấu nhau: qua 12 ván máy đấu máy, bên bảo vệ thắng 7, bên thả vi khuẩn thắng 5.

Đọc bảng này cẩn thận: máy ngắm rất chuẩn nên cả "tay vụng" cũng giỏi hơn người mới, và điểm của máy **không tăng đều theo tay nghề**. Bảng chỉ cho thấy game không quá dễ hay không thể thắng. **Màn ngang khó hơn màn dọc**: diện tích sân bằng nhau nhưng phải chạy ngang xa hơn. Đã bù một phần (đi, bắn và tung lưới xa hơn), chưa hết.

## 4. Đã bỏ

| Bỏ | Vì sao |
| --- | --- |
| Camera, nhận cử chỉ, MediaPipe | Không thu thập gì, người chơi có trẻ em |
| Tailwind từ CDN và mọi thư viện mạng | Game9K không gọi mạng ra ngoài |
| `affiliate/`, hợp đồng BSC, paymaster, ví | Luật A3: không crypto. Không đọc nội dung `.env` |
| Đăng nhập, IndexedDB người dùng, chatbot, nhận giọng nói, trang quyên góp | Không thuộc game |
| Chữ về máu, "ung thư", "tử trận", "bị phá hủy" | Luật A4, và không biến bệnh có thật thành quái vật với trẻ em |
| Ná bắn, tê giác, tên "angrybird" | Không nhái game thương hiệu |
| Cầu nối `PORTAL_GAME_RESULT` | Thay bằng `g9k.js` |

## 5. Chỗ game đơn giản hoá, chờ tiến sĩ xác nhận

- Vi khuẩn, virus và tế bào có mặt; cỡ và tốc độ không theo tỉ lệ. Ngoài đời virus nhỏ hơn vi khuẩn rất nhiều.
- **Chưa dán nhãn thì không ăn được** là luật chơi. Ngoài đời đại thực bào vẫn ăn được nhiều vi khuẩn chưa có kháng thể; kháng thể và bổ thể làm việc đó dễ hơn nhiều, nhất là với vi khuẩn có vỏ.
- Tương bào thường ở tủy xương và hạch, kháng thể đi theo dòng dịch tới nơi. Trong game nó bay cạnh đại thực bào.
- Ở não bình thường có rất ít kháng thể và bạch cầu trung tính, vì có hàng rào máu não.
- **Virus:** ngoài đời tế bào T và interferon giữ vai trò lớn. Game chỉ nói về kháng thể và thực bào.
- Hàng "tế bào" giống nhau ở mọi cơ quan; tim, gan, não không có lớp biểu mô như phổi hay ruột. Lông nhỏ chỉ vẽ ở phổi, ruột và thận.
- E. coli ở gan, tụ cầu ở thận, E. coli ở não: gặp được nhưng không phổ biến như các cặp chính.
- Mỗi con chỉ chia đôi một lần, sau 7 giây.

Trong game có dòng "Đây là trò chơi, không phải lời khuyên y tế". Game **không** ghi nhãn "Đã kiểm chứng kiến thức".

## 6. Cổng 2: giao diện

Ảnh ở `docs/nghiep-vu/anh/immune-team/`, chụp lại bằng `node tools/games/immune-team-shots.mjs`.

**Chưa đặt được ảnh cạnh ảnh** của game top, vì phiên này không mở được trang Poki và CrazyGames. Người duyệt nên tự so.

Tự nhận xét:

- **Được:** sáu nơi có màu và nền khác hẳn nhau; sáu con vi khuẩn, virus nhận ra được bằng dáng thật; luật "xanh thì ăn" thấy ngay.
- **Còn yếu:** (1) khi đông, các con dán nhãn chồng lên nhau; (2) đã hạ vùng chơi xuống giữa sân, nhưng khoảng một phần ba dưới vẫn thoáng khi người chơi giữ tốt, đó là chỗ chạy về cứu; (3) trên máy tính, tế bào của hàng rào khá bẹt và cơ quan chỉ ló một phần; (4) chưa có người thật chơi thử.

## 7. Tên đề xuất

| Tiếng Việt | Tiếng Anh | Ghi chú |
| --- | --- | --- |
| **Chip Và Đội Bạch Cầu** (đã duyệt 22/12/2026) | Chip and the White Cell Team | Nói đúng ai đang làm việc |
| Chip Bảo Vệ Cơ Thể | Chip Guards the Body | Gần tên gốc của chủ dự án nhất |
| Đại Thực Bào Ham Ăn | The Hungry Macrophage | Vui, dễ nhớ, nhưng từ "đại thực bào" khó với trẻ nhỏ |

## 8. Kỹ thuật

- `core.js`: luật, chạy được trong Node. `art.js`: hình. `text.js`: chữ. `game.js`: màn hình, tay chạm, phím, lượt chơi.
- Độ nặng đo bằng `tools/perf/own-game-weight.mjs`: tải 96 kB, 44 khung hình mỗi giây khi máy bị làm chậm 6 lần và không có GPU (Tế Bào Lá đo cùng lúc: 127 kB, 26 khung hình). Chưa đo trên điện thoại thật.
- Lưu trên máy ở khoá `g9k_immune_team_v1`: cơ quan xa nhất, kỷ lục, các con đã gặp, số lượt.
- Chữ trong game có tiếng Việt và tiếng Anh. Tên có 12 ngôn ngữ; mười bản ngoài Việt và Anh chưa có người bản ngữ đọc lại.
- Test: `tests/player/immune-team.test.ts`, `tests/mobile/immune-team.test.mjs`, `tools/db-test/own_game_immune_team.test.sql`.
- Migration `20261222193000_own_game_immune_team`: một dòng `GameCuration`. Áp sau khi chủ dự án duyệt.

## 9. Việc còn lại

1. So ảnh với game top.
2. Vài người thật chơi thử, trên điện thoại và máy tính, rồi chỉnh độ khó.
3. Tiến sĩ xem 89b.
4. Áp migration.
