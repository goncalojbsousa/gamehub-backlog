# Xe ủi tuyết: tìm bản 2D mã nguồn mở và review công nghệ chơi chung · 17/12/2026

## 1. Game ủi tuyết 2D mã nguồn mở

Đã tìm trên GitHub (API tìm kho) và web. **Không có bản 2D nào dùng được** theo luật Game9K: chỉ nhận MIT/Apache/BSD/zlib/CC0 (skill `game9k-own-game-quality`, cổng 3).

| Kho / game | Loại | Giấy phép | Dùng được? |
|---|---|---|---|
| [heyyanixx/plowtopia](https://heyyanixx.github.io/plowtopia/) | 2D canvas, tycoon, có SDK CrazyGames | "© 2026 HEYYANIXX. All rights reserved." | Không. Nhưng là ứng viên **mời qua cổng studio** |
| dustinbrichards-games/Snow-Plow-Game | 2D nhìn từ trên, bản mẫu (lưới tuyết 8 px, cần lái 2 ngón) | Không có tệp LICENSE | Không (không giấy phép = giữ mọi quyền) |
| Kjelle69/Plough, hoxmarch/snowplow, generic8/… | 2D/TS, bản nháp | Không có | Không |
| tradfursten/snowblazer | Kotlin/JS, dọn tuyết sân nhà | Không có | Không |
| learnllmandai-ai/Frostline-Plow | **3D** isometric, dùng Gemini + Google Sign-In | MIT | Không hợp: 3D, phụ thuộc AI có phí |
| ecj2/yukidaruma, carl0srmz/snowy | Game tuyết, không phải ủi tuyết | MIT | Không đúng thể loại |

Nguồn: tìm kho GitHub với các từ khoá "snow plow game", "snowplow game", "snow removal game", "snow shovel game", "plow game license:mit"; tệp README/LICENSE đọc qua raw.githubusercontent.com. Tìm web: [itch.io MIT HTML5 2D](https://itch.io/games/code-mit/html5/tag-2d), [Plow Now](https://king-rey.itch.io/plow-now), [Blizzard Plowers](https://reodev.itch.io/blizzard-plowers), [Snow Field](https://nrxtfwd.itch.io/snow-field), [yukidaruma](https://github.com/ecj2/yukidaruma). Các game trên itch.io không công bố mã nguồn hoặc giấy phép.

**Đề xuất:**
1. **Mời tác giả Plowtopia nộp game qua `/studio`.** Đúng vai trò "cổng game chọn lọc, không phải xưởng game". Game có sẵn hook SDK CrazyGames nên gắn `/g/g9k.js` để có điểm sẽ nhẹ việc.
2. **Không làm thêm một game ủi tuyết 2D riêng.** Nếu số liệu `slow_load` cho thấy `snow-plow.js` (428 KB) quá nặng với máy yếu, thì làm **chế độ vẽ 2D nhìn từ trên** cho chính game hiện có. Chế độ này dùng chung luật chơi, điểm và mạng, chỉ thay phần vẽ, ước khoảng 40 KB. Vậy vẫn là một game, một bảng điểm.

## 2. Review công nghệ chơi chung hiện tại

Bản S11, commit e439190 và 7b0d182. Mã ở `public/g/snow-plow-net.js`, tài liệu ở `docs/nghiep-vu/18-game-xe-ui-tuyet.md` §13.

**Cách chạy:** client Phoenix viết tay, khoảng 150 dòng, mở WebSocket tới Supabase Realtime (kênh `broadcast` + `presence`, `private: false`). Mọi tin game đều đi **qua máy chủ Supabase rồi mới tới các máy khác**. Người vào phòng sớm nhất làm chủ phòng (giữ trạng thái trùm và tuyết).

**Điểm tốt:**
- Đã giảm lưu lượng còn khoảng 16 tin gửi/giây/phòng 4 người, trước đây khoảng 65.
- Bên nhận nội suy vị trí.
- Khi hết hạn mức, game tự chuyển sang chơi một mình.
- Có công tắc `coopEnabled`.
- Mã phòng 8 ký tự ngẫu nhiên, không đoán được.
- Biệt danh được lọc, không có chat tự do.
- Có test tự động (`tests/coop`).

**Rủi ro, xếp theo mức nặng:**

1. **Chung dự án Supabase với database chính.** Supabase ghi rõ: dự án vượt hạn mức Realtime "nhiều và liên tục" có thể bị **tạm ngưng thủ công** ([troubleshooting](https://supabase.com/docs/guides/troubleshooting/realtime-project-suspended-for-exceeding-quotas), [limits](https://supabase.com/docs/guides/realtime/limits)). Một game Noel lan nhanh có thể kéo theo toàn bộ Game9K.
2. **Hạn mức Free rất hẹp với kiểu chuyển tiếp qua máy chủ.** Mỗi tin gửi được tính 1 lần cho người gửi và 1 lần cho mỗi người nhận, nên phòng 4 người tốn khoảng 64 tin tính phí/giây.
   - Giới hạn 100 tin/giây chỉ đủ **khoảng 1 phòng cùng lúc**.
   - 2 triệu tin/tháng chỉ đủ **khoảng 50 ván 10 phút** ([quotas](https://supabase.com/docs/guides/realtime/quotas), [quản lý lượng tin](https://supabase.com/docs/guides/platform/manage-your-usage/realtime-messages)).
3. **Kênh công khai + khoá publishable ở trình duyệt.** Ai có khoá (nằm sẵn trong `realtime-config.js`) đều mở được kênh và đốt hạn mức của dự án. Mã phòng chống được việc lạc vào phòng người khác, nhưng không chống được việc cố tình phá.
4. **Tin trúng trùm gộp vào nhịp 250 ms**, nên trễ tối đa 0,25 giây. Chấp nhận được với game vui.
5. **Chưa thử với Supabase thật.** Chuỗi lỗi hạn mức thật chưa xác nhận (mẫu `BUSY` trong `snow-plow-net.js`).

## 3. Cách khắc phục không tốn tiền

| # | Cách | Chi phí | Sức chứa | Công | Ghi chú |
|---|---|---|---|---|---|
| A | **Tách Realtime sang một dự án Supabase Free riêng** (chỉ đổi `url`/`key` trong `realtime-config.js`) | 0 đ (nếu tổ chức còn chỗ cho dự án Free thứ hai) | Như hiện tại | ~15 phút | Có bị tạm ngưng thì chỉ mất chơi chung, database chính an toàn. **Nên làm trước Noel.** |
| B | **WebRTC ngang hàng (P2P)**: Supabase chỉ dùng để "bắt tay", dữ liệu game đi thẳng giữa các máy qua DataChannel. STUN miễn phí, không giới hạn ([stun.cloudflare.com](https://developers.cloudflare.com/realtime/turn/faq/)). Máy nào không nối thẳng được (4G có CGNAT) thì quay lại đường Supabase hiện tại | 0 đ | Mỗi người vào phòng tốn khoảng 10–20 tin bắt tay, thay cho khoảng 38.400 tin/ván: rẻ hơn khoảng **2.000 lần** trên phần nối thẳng được | 1–2 ngày | Thư viện [Trystero](https://github.com/dmotz/trystero) (MIT) có sẵn kiểu bắt tay qua Supabase. Hoặc viết tay khoảng 200 dòng như client Phoenix hiện có |
| B+ | Thêm TURN của Cloudflare cho máy không nối thẳng được | 0 đ trong 1.000 GB/tháng ([giá](https://developers.cloudflare.com/realtime/pricing/)) | Một người chơi qua TURN tốn khoảng 2 MB/ván, nên 1.000 GB ≈ 500.000 lượt | +½ ngày | Cần tài khoản Cloudflare và một API tạo mật khẩu TURN tạm thời |
| C | **Chơi chung kiểu "bóng ma"**: ghi đường chạy 4 lần/giây (≈ 720 điểm/ván, 1 dòng DB), bạn bè chạy đua với bóng ma qua link Thách bạn có sẵn | 0 đ (không dùng Realtime) | Không giới hạn | ~1 ngày | Đúng điều tester muốn: Lan muốn "so điểm nhóm, không cần cùng lúc", Minh muốn "thách bạn cùng bản đồ". Hợp trẻ em: không cần hẹn giờ |
| D | Cloudflare Durable Objects (gói Free) làm phòng WebSocket | 0 đ trong 100.000 yêu cầu/ngày; tin WebSocket gửi vào tính 20:1, tin gửi ra miễn phí ([giá](https://developers.cloudflare.com/durable-objects/platform/pricing)) | Khoảng 34 giờ-phòng 4 người/ngày | 2–3 ngày | Thêm một nền tảng mới để vận hành. Chỉ cân nhắc nếu B không đủ |

**Đề xuất thứ tự:**
1. **A ngay**, trước 0h 18/12: cách ly rủi ro, 0 đ, 15 phút. Cần chủ dự án cho phép tạo dự án Supabase.
2. **C** sau ngày mở sự kiện: rẻ nhất, hợp người chơi nhất, thành chế độ "chơi cùng" mặc định.
3. **B** cho chơi cùng lúc: dùng P2P trước, đường Supabase làm đường dự phòng. Khi đó gói Free đủ cho hàng trăm phòng cùng lúc.
4. B+ và D chỉ làm khi số liệu thật cho thấy cần.

**Bảo mật đi kèm**, cũng 0 đ: chuyển kênh sang `private: true` và thêm chính sách RLS trên `realtime.messages`, để chỉ người có phiên Game9K, kể cả khách ẩn danh, mới vào kênh được. Khi đó việc đốt hạn mức đòi hỏi phải có phiên.

## 4. Dùng lại WebRTC từ TankMates / PhotoMates (cập nhật 17/12)

Đã đọc mã [syntblockchain/tankmates](https://github.com/syntblockchain/tankmates) và [syntblockchain/photomates](https://github.com/syntblockchain/photomates) (commit 8c1e7a2 và fa3bc9d, ngày 03/12/2026). Hai repo dùng cùng một lớp mạng `public/net.js`: 435 dòng ở TankMates, 456 dòng ở PhotoMates, khác nhau 164 dòng.

**Phần dùng lại được ngay:**
- Bắt tay qua **PeerJS** (MIT) và máy chủ PeerJS công cộng miễn phí. Không cần Supabase, không cần máy chủ riêng.
- Mô hình **chủ phòng giữ trạng thái**: người vào chỉ gửi thao tác, chủ phòng gửi trạng thái về. Giống Xe ủi tuyết, nơi chủ phòng là người vào sớm nhất.
- **Chuyển chủ phòng** khi chủ rời đi. "Phòng dự phòng" `MÃ_2`, `MÃ_3` khi chủ cũ treo.
- Lấy STUN, TURN từ `config.js`, có giới hạn thời gian chờ.
- Nhịp game chạy trong Worker để thẻ ẩn không bị chậm.
- Thông báo lỗi rõ cho mạng công ty, VPN, chặn quảng cáo.
- API `net.on/emit` giống Socket.IO. Có test tích hợp.

**Phần phải làm thêm cho Xe ủi tuyết:**
- Viết transport thứ ba `'p2p'` trong `snow-plow-net.js`, bên cạnh `'supabase'` và `'local'`. Đổi kiểu "mọi người gửi cho mọi người" (broadcast, presence) sang kiểu hình sao qua chủ phòng.
- Giữ đường Supabase làm đường dự phòng khi P2P không nối được.
- Tải sẵn `peerjs.min.js` vào `public/g/vendor/`. TankMates đang tải từ unpkg lúc chạy, Game9K không nên phụ thuộc CDN ngoài. Chỉ tải khi bấm "Chơi cùng bạn".
- Thêm test vào `tests/coop` và đo lại lưu lượng.

**Ước lượng công:** từ 1–2 ngày còn **khoảng 0,5–1 ngày** (4–8 giờ), tiết kiệm khoảng một nửa. Không giảm nhiều hơn vì giao thức của Xe ủi tuyết khác TankMates và phải giữ đường dự phòng Supabase.

**Lưu ý trước khi dùng:**
1. **Hai repo chưa có tệp LICENSE.** Nếu là repo của chính đội Game9K thì không sao, nhưng nên thêm LICENSE cho rõ.
2. **Khoá TURN của Metered đang nằm công khai** trong `public/config.js` của TankMates. Ai cũng có thể dùng hết hạn mức của khoá này. Nên khoá theo tên miền trong bảng điều khiển Metered, hoặc đổi khoá.
3. **Riêng tư:** khi nối thẳng P2P, người chơi trong phòng thấy được địa chỉ IP của nhau. Game9K có người chơi dưới 18 tuổi, nên chỉ bật P2P cho phòng mở từ nhóm bạn hoặc nhóm gia đình (người quen nhau). Phòng có người lạ thì đi đường TURN hoặc Supabase.
4. Máy chủ PeerJS công cộng miễn phí nhưng không cam kết thời gian hoạt động. Khi nó không phản hồi, game quay về đường Supabase.

## 5. Quyết định của chủ dự án (17/12/2026): mô hình chơi nhiều người

- **Mặc định chơi một mình.** Chỉ vào phòng khi bấm "Chơi cùng bạn" hoặc mở link mời/mã phòng. Không có sảnh ghép người lạ.
- **Chơi chung luôn miễn phí:**
  - phòng tối đa 4 người, nối thẳng P2P;
  - phòng cho nhóm bạn và nhóm gia đình;
  - chế độ bóng ma;
  - Thách bạn.
- **Không khoá chơi chung sau gói trả phí.** Gói Plus, khi có cổng thanh toán được cấp phép, chỉ bán tiện ích hoặc phần tốn tiền thật:
  - phòng lớn hơn, giải đấu cho công ty và lớp học;
  - phòng chạy ổn định qua máy chuyển tiếp TURN;
  - lưu và xem lại ván chơi;
  - trang trí.
- **Không bán thứ làm mạnh hơn (không pay-to-win).**
