# Soát logic mọi luồng nghiệp vụ, 23/12/2026

Đối chiếu mã trên `main` (`04d5b1eb`) với `docs/nghiep-vu/` và `docs/quy-tac/`. Số dòng trong bảng là của bản đó.

**Kết quả: 41 lỗi**, gồm 3 nghiêm trọng, 21 vừa, 17 nhẹ. Nhánh này đã sửa 28 lỗi. Có 13 lỗi chưa sửa, vì cần chủ dự án quyết, cần migration hoặc cần đổi giao diện. N-1, V-9, V-12 và V-16 đã sửa phần chính, phần còn lại ghi trong bảng.

- Không ghi gì vào Supabase thật, không gọi `apply_migration`, không tạo dữ liệu trên game9k.com (chỉ GET).
- Nhánh này không có migration.
- PR #355 (trang quản trị Chia sẻ & SEO) vào `main` sau khi soát: mới chỉ đọc phần kiểm quyền của các API admin mới.
- PR #354 (7 lời giới thiệu) chưa vào `main` nên **chưa kiểm**.

## 1. Việc cần chủ dự án quyết

| Việc | Lỗi | Đề xuất |
|---|---|---|
| Tài khoản cũ đang có `username` là email hoặc tên thật | N-1 | Đổi một lần sang tên trung tính, báo cho người dùng trong phần cài đặt. Cần một migration dữ liệu |
| Người dưới 18: link chia sẻ có hiện tên tự đặt không | V-21 | Ẩn như bảng xếp hạng ("Bạn của bạn") |
| Đáp án "Tự tìm ngày thẳng hàng" đang xem được trước hạn, sự kiện đang mở tới 15/02/2027 | V-15 | Trước hạn chỉ công bố tuần, giấu ngày giờ; hoặc sửa luật 4 |
| Hai ngày Tết (06/02 và 08/02/2027) xếp game xúc xắc làm thử thách | V-16 | Chọn game khác trong admin "Thử thách ngày" |
| 9 game ngoài tuyển chọn vướng A1, A2 hoặc A8 | V-17 | Gỡ |
| Chủ nhóm không mời được thành viên ra khỏi nhóm | V-18 | Làm API và nút; nhóm gia đình đang hiện email cho mọi thành viên |
| Chỉnh lùi giờ máy để lách giới hạn dưới 18 | V-13 | Máy gửi kèm giờ gửi, máy chủ bù độ lệch |
| Một migration gộp cho 4 lỗi SQL | V-20, H-2, H-3, H-16 | Xem mục 5 |

## 2. Nghiêm trọng

| ID | Luồng | Lỗi và cách tái hiện | Mong đợi / thực tế | Chỗ | Trạng thái |
|---|---|---|---|---|---|
| N-1 | 2, 4 | Đăng nhập lần đầu bằng email (không có tên): `username` được tạo từ cả địa chỉ, `slugify('be.lan@gmail.com')` giữ nguyên `be.lan@gmail.com`. Có tên thì ra tên thật (`nguyen-van-an`). Tên này hiện ở link chia sẻ, thách đấu, tổng kết năm, bảng xếp hạng (hồ sơ công khai), đội thi Game Jam | A7 và 02 §C2: "Không dùng tên thật mặc định". Thực tế: người lạ thấy email hoặc tên thật, kể cả của trẻ em | `src/lib/auth/authConfig.ts:351`, `src/lib/share/server.ts:126,227`, `src/lib/recap/server.ts:155` | **Sửa một phần.** Tài khoản mới nhận `player-xxxxxxxx`. Email không bao giờ hiện ở các chỗ trên; tên tạo từ tên thật không hiện ở link chia sẻ, thách đấu, tổng kết. **Còn lại:** dữ liệu cũ (địa chỉ `/user/<username>`, đánh giá, bảng xếp hạng với tên tạo từ tên thật) |
| N-2 | 2 | Discord trả `verified: false` kèm email chưa xác minh. Mã nối tài khoản theo email mà không xem cờ này. Ai tạo tài khoản Discord bằng email của người khác thì vào được tài khoản Game9K của họ. Đã đọc theo mã Auth.js, **chưa thử với Discord thật** | Chỉ nối khi email đã xác minh | `src/lib/auth/authConfig.ts:131` | **Đã sửa.** Email chưa xác minh bị bỏ qua. Người đã nối trước đó vẫn vào được |
| N-3 | 2, 3 | Xong một ván, thẻ kết quả nhẹ không che game. Người chơi bấm "Chơi lại" **trong game** thay vì trên thẻ, rồi chơi tiếp | Mỗi `ROUND_END` được tính (02 §0.3), giới hạn 60/180 phút là cứng (D3). Thực tế: mọi ván sau không được ghi, không XP, không kỷ lục; thời gian chơi ngừng đếm nên người dưới 18 vượt được giới hạn | `src/components/play/use-play-session.ts:149,184,313` | **Đã sửa**, không đổi thẻ. Test trình duyệt đỏ trên bản cũ. Game không có SDK: tính giờ khi người chơi chạm vào khung game |

## 3. Vừa

| ID | Luồng | Lỗi và cách tái hiện | Mong đợi / thực tế | Chỗ | Trạng thái |
|---|---|---|---|---|---|
| V-1 | 1 | Mở lộ trình có `term` dài, ký tự thứ 200 rơi vào giữa một emoji. Postgres từ chối nửa emoji trong `jsonb` | Một sự kiện hỏng không được chặn sự kiện khác. Thực tế: cả lô lỗi 500, máy gửi lại mãi, tiến trình không lên máy chủ nữa | `src/lib/player/schema.ts:37`, `src/components/plan/plan-sync.tsx:27` | **Đã sửa** |
| V-2 | 2 | Người dưới 18 bị dừng lúc 23:55, để nguyên trang qua 00:00 | Giới hạn tính 00:00–23:59 giờ VN (02 §0.2). Thực tế: vẫn khoá tới khi tải lại | `src/components/play/use-time-guard.ts` | **Đã sửa.** Khi có mạng, tài khoản hỏi lại máy chủ nên chỉnh giờ máy tới trước không mở khoá; khi mất mạng thì vẫn mở được |
| V-3 | 3, 7 | Nghỉ 10 ngày rồi xem chuỗi ngày; bạn trong nhóm xem bảng nhóm | Nghỉ hai ngày liền thì về 0 (B3). Thực tế: vẫn hiện chuỗi cũ, trong nhóm thì hiện mãi | `src/lib/player/store.ts:63`, `src/lib/friends/server.ts:304`, `src/lib/recap/server.ts:79` | **Đã sửa** lúc đọc |
| V-4 | 10 | Máy của người dưới 18 mất mạng lúc 19:00, có mạng lại 22:30 | Không báo từ 22:00 tới 06:00 (tài liệu 04). Thực tế: thông báo được giữ 4 giờ nên tới lúc 22:30 | `src/lib/push/server.ts:43` | **Đã sửa** |
| V-5 | 10 | Một địa chỉ nhận thông báo không trả lời | Thực tế: `sendPush` treo quá 60 giây, mọi người phía sau không nhận được, ngày nào cũng vậy | `src/lib/push/server.ts:40` | **Đã sửa**, chờ tối đa 8 giây |
| V-6 | 10 | Khách bật nhắc, rồi đăng nhập vào tài khoản đã có | Công tắc phải hiện "bật". Thực tế: hiện "tắt" mà vẫn nhận nhắc | `src/app/api/push/route.ts:63,79` | **Đã sửa** |
| V-7 | 8 | Đọc bảng thử nghiệm mềm đúng ngày thứ 7 | Không tính hôm nay vì chưa hết ngày (tài liệu 35). Thực tế: D1 thấp hơn thật, D7 = 0%, bảng chặn EXPAND | `src/lib/expert/soft-launch.ts:89`, `src/lib/studio/stats.ts:80` | **Đã sửa.** Số người chơi và lượt chơi vẫn gồm hôm nay |
| V-8 | 8 | Mở `/en/play/<game>?via=<mã>` rồi chơi | Đếm cả lượt mở lẫn phiên chơi. Thực tế: chỉ đếm lượt mở ở 11 ngôn ngữ có tiền tố | `src/lib/studio/via-rules.ts:63` | **Đã sửa** |
| V-9 | 8 | Game bị ẩn vì bản quyền, admin gỡ hoặc link chết | Kế hoạch chỉ hiện khi game còn trên kệ (tài liệu 53 N8). Thực tế: vẫn hiện ở `/launchpad`, vẫn nhận ủng hộ và kế hoạch mới | `src/lib/launchpad/server.ts:89`, `src/app/api/launchpad/rounds/route.ts:14,34` | **Đã sửa.** Còn `/studio` vẫn hiện "Mở game" (`src/lib/studio/server.ts:164`), chưa sửa |
| V-10 | 8 | Ba game cùng loại, chỉ một game có D1 | Trung vị cần ít nhất 3 game có số đó (04 E2). Thực tế: lộ số của đúng game kia | `src/lib/studio/stats.ts:58` | **Đã sửa** |
| V-11 | 6 | `curl -I https://game9k.com/en/play/random` | Giữ ngôn ngữ (tài liệu 52). Thực tế: 307 về `/play/<id>` tiếng Việt | `src/app/[lang]/play/random/route.ts`, `src/app/[lang]/random/route.ts` và 7 link | **Đã sửa** |
| V-12 | 6 | Mở một thể loại, xếp "Mới nhất" | Game mới lên trước. Thực tế: game tự làm mới nhất nằm cuối | `src/data/playcombo-games.ts:91` | **Đã sửa.** Kệ "Mới lên kệ" vẫn thiếu game tự làm vì `own-games.ts` chưa có ngày `added` |
| V-13 | 2, 3 | Lùi giờ máy một ngày rồi chơi | "Đổi giờ máy không vượt được giới hạn" (D3). Thực tế: thời gian ghi vào hôm qua. Cũng dùng được để bù chuỗi ngày | `app_private.ingest_events` | Chưa sửa, cần quyết: vướng quy tắc cho gửi muộn 30 ngày |
| V-14 | 1, 3 | Tài khoản có kỷ lục 500, đăng nhập ở máy khác, chơi được 10 | Số của máy chủ thắng (01 §4.2). Thực tế: thẻ ghi "Kỷ lục 10" và "Thách bạn" gửi 10. Dữ liệu máy chủ vẫn đúng | `src/lib/player/identity.ts` (`commitLink`), `/api/player/me` | Chưa sửa. Đề xuất: trả kỷ lục của game đang mở và nạp vào máy |
| V-15 | 7 | Mở `/events/sky/parade-20270217` khi còn đang đoán | Đáp án chỉ rời máy chủ sau hạn chót (tài liệu 23 §18). Thực tế: trang, API, mã sự kiện và sitemap đều có ngày | `src/lib/astro/server.ts:278` | Chưa sửa, cần quyết: luật 2 lại đòi công bố lịch trước |
| V-16 | 6, 3 | Ngày không xếp lịch có thể ra Ludo hoặc Rắn và thang; trang chủ hiện game đó | A2: không đặt ở trang chủ | `src/lib/daily/server.ts:78` | **Đã sửa** phần tự chọn. Lịch 06/02 và 08/02/2027 cần admin đổi |
| V-17 | 6 | 9 game mở được bằng link thẳng, không nằm trong danh sách hay tìm kiếm. A1/A2: `crazy-stickman-escape` (Lucky Wheel), `scrap-arms-neo` (gacha), `midway-malarkey` (Prize Wheel), `guessthecup`. A8: `dream-kids-monster-blaster`, `kinja-run-on-the-wall`, `doodle-cats`, `unbroken-soul`, `3svc928ww` | Phải gỡ. Chỉ xét theo tên và mô tả, chưa chơi thử | `src/data/playcombo-games.json`, `tools/catalog/block.mjs` | Chưa sửa, cần quyết. Thêm vào danh sách gỡ và bổ sung từ khoá cho bộ lọc |
| V-18 | 7 | Có người lạ hoặc người bắt nạt trong nhóm | Chủ nhóm mời ra được (tài liệu 48). Thực tế: không có API lẫn nút | `src/app/api/friends/[id]/` | Chưa sửa, cần giao diện |
| V-19 | 11 | `GET /api/game/status?userId=…` và `/api/game/user-has-games?userId=…` không cookie | Theo quyền xem hồ sơ như API-2. Thực tế: trả trạng thái game của hồ sơ riêng tư và của trẻ em (API-17 cũ, còn mở) | `src/app/api/game/status/route.ts:36`, `src/app/api/game/user-has-games/route.ts:38` | **Đã sửa** |
| V-20 | 7 | Gửi rồi rút khoảnh khắc, chờ job dọn, gửi tiếp | Tối đa 10 mỗi ngày (tài liệu 48). Thực tế: gửi được 40 | `group_moment_guard`, `purge_moments` | Chưa sửa, cần migration |
| V-21 | 4, 11 | Người dưới 18 gửi link thách đấu | Bảng xếp hạng ẩn tên người dưới 18, link chia sẻ thì hiện (API-11 cũ, còn mở) | `src/lib/share/server.ts:126` | Chưa sửa, cần quyết |

## 4. Nhẹ

| ID | Luồng | Lỗi: thực tế so với mong đợi | Chỗ | Trạng thái |
|---|---|---|---|---|
| H-1 | 1 | Chơi ngoại tuyến lâu, có trên 100 sự kiện: lô thứ hai bị 429 vì giới hạn 500 ms, phải chờ lượt sau | `src/lib/player/sync.ts:164` | **Đã sửa** |
| H-2 | 1, 3 | Khách và tài khoản cùng đã chơi một game rồi gộp: +5 XP "game mới" hai lần. 01 §3.6 đòi một dòng `MERGE_DEDUP` | `app_private.merge_player` | Cần migration. Có test `todo` |
| H-3 | 3 | Đủ 7 ngày nhận +30, sau đó một ngày cũ hơn được gửi lên: nhận thêm +30 | `app_private.ingest_events` | Cần migration. Có test `todo` |
| H-4 | 2 | Tài khoản bị khoá vẫn đổi được tên qua `POST /api/auth/session` | `src/lib/auth/authConfig.ts:315` | **Đã sửa**, bỏ nhánh không ai dùng |
| H-5 | 2 | Tài khoản không có email (Zalo) bị khoá mà không thấy thông báo khoá | `src/app/api/user/ban-status/route.ts:10` | **Đã sửa** |
| H-6 | 8 | Trần 5 bài chờ không tính bản mới khi gửi game (tài liệu 54: tính chung) | `src/app/api/studio/submissions/route.ts`, `[id]/route.ts` | **Đã sửa** |
| H-7 | 8 | Bản mới có link chuyển hướng về Game9K: báo sai lý do hoặc không phát hiện | `src/app/api/studio/games/[slug]/builds/route.ts:56` | **Đã sửa** |
| H-8 | 8 | Hồ sơ ra mắt liệt kê cả kế hoạch bị huỷ khi chưa công khai | `src/lib/studio/dossier.ts:57` | **Đã sửa** |
| H-9 | 9 | `/admin/review/[id]` không kiểm quyền: biết được đánh giá riêng tư thuộc game nào | `src/app/[lang]/admin/review/[id]/page.tsx:12` | **Đã sửa** |
| H-10 | 9 | Số "tháng này" tính theo giờ UTC, lệch 7 giờ | `src/app/api/admin/stats/route.ts:27` | **Đã sửa** |
| H-11 | 7 | Khung vàng của nhóm đoán đúng biến mất sau khoảng 31 ngày | `src/lib/astro/server.ts:197` | **Đã sửa** |
| H-12 | 7 | Người lớn gửi được cho trẻ game mà trẻ không mở được | `src/lib/friends/family.ts:239` | **Đã sửa** |
| H-13 | 7 | "28 ngày" thực ra là 29 | `src/lib/universe/server.ts:164` | **Đã sửa** |
| H-14 | 3 | Thanh tiến độ thử thách sai với game điểm thấp hơn là tốt hơn (mục tiêu 300, được 400 mà hiện 100%) | `src/components/daily/use-daily.ts:76` | Chưa sửa: API phải trả thêm chiều điểm |
| H-15 | 6 | Kệ Game Jam ghi "Xem kết quả" khi còn đang chấm | `src/components/jams/jam-shelf.tsx:50` | Chưa sửa: đổi câu chữ ở 12 ngôn ngữ |
| H-16 | 6 | Một điểm vô lý trong tuần làm người chơi mất khỏi cả bảng tuần | `app_private.leaderboard_scores` | Cần migration |
| H-17 | 6 | "Game 2 người cho bé 6 tuổi" ra game một người | `src/lib/search/ask.ts:185` | Chưa sửa, phải đổi cách hiểu câu |

## 5. Migration đề xuất (chưa viết, chưa áp)

Gộp vào một migration:
1. `merge_player`: thêm `NEW_GAME_TRIED` vào danh sách `MERGE_DEDUP`.
2. `ingest_events`: không trả thưởng mốc chuỗi nếu mốc đó đã trả từ ngày bắt đầu chuỗi trở đi.
3. `purge_moments`: giữ dòng đã rút tới khi đủ 24 giờ kể từ lúc gửi. Cần sửa câu về xoá dữ liệu trong tài liệu 48.
4. `leaderboard_scores`: lọc điểm vô lý theo từng ngày trước khi lấy điểm cao nhất tuần.

## 6. Nghi vấn, chưa kết luận

- Hai tab cùng mở, tab thứ hai còn giữ phiên cũ: tab đó có thể tạm đưa máy về khách rồi nối lại. Theo mã thì tự ổn và không mất sự kiện chờ gửi.
- Khách đã làm chặng Giáng Sinh, điện thoại của Chip, "Tôi đã ở đó" hay phòng thí nghiệm quỹ đạo: `merge_player` không chuyển các bảng này khi đăng nhập vào tài khoản đã có. Tài liệu 27 mới ghi cho hai mục cuối.
- Studio có người quản lý duy nhất bị khoá: studio vẫn hoạt động mà không ai quản lý.
- Tài khoản bị khoá vẫn nhận nhắc 19:00.
- Rút game đang có kế hoạch launchpad: kế hoạch vẫn nằm trong hàng chờ của admin.
- Các mục cũ trong `docs/kiem-thu/2026-12-ky-thuat.md` đọc lại thấy còn mở: API-6, API-7, API-8, API-13, API-14, API-15, API-16, API-18. Không tính vào 41 lỗi.

## 7. Đã kiểm và đạt

| Luồng | Kết quả |
|---|---|
| 1. Danh tính khách | Gửi lại cùng lô không nhân đôi; mất mạng lúc nối thì vẫn là khách và thử lại; mã bí mật hết hiệu lực sau khi nối; sự kiện của người khác bị từ chối |
| 2. Đăng nhập | Năm sinh, 30 ngày, dưới 18 lên trên 18 phải qua admin, hồ sơ dưới 18 luôn riêng tư |
| 3. Chơi game | 9 bậc, trần XP theo ngày VN, chiều điểm khớp giữa máy và SQL, ván 23:59 gửi muộn vẫn tính đúng ngày |
| 4. Chia sẻ | Người được mời, tự mời, trần 5 mỗi tháng; K, K chặt, D1/D7/D30 dùng tuần và ngày VN, chỉ tính ngày đã hết |
| 5. Bài Viết từ Chip | 33 bài, thẻ đủ 12 ngôn ngữ, link chia sẻ mở đúng bài |
| 6. Kho game | Kệ, phân trang, chuyển hướng, cổng AI, ẩn tên trên bảng xếp hạng, ranh giới ngày của sự kiện và Game Jam |
| 7. Nhóm | Mã mời băm, hạn 24 giờ, trần người dưới khoá; kiểm thành viên ở mọi đường đọc và ghi; ±10 phút kiểm ở máy chủ |
| 8. Studio | Không xem được dữ liệu studio khác; luật người quản lý cuối; 4 cam kết và số quy tắc G9K; chặn SSRF |
| 9. Admin | Gọi thử cả 85 cặp phương thức và đường dẫn `/api/admin/*` khi chưa đăng nhập: 84 trả 401, `GET user-logs` chuyển về trang đăng nhập, không cái nào lọt. Đọc mã: đều kiểm quyền trong database |
| 10. Cron, SEO | Thiếu `CRON_SECRET` thì 401; `/game/*` và `/en/game/*` trả 308 về `/games`; sitemap và robots đúng |
| 11. Bảo mật | 117 bảng `public`: tất cả bật RLS, `anon` không đọc và `authenticated` không ghi được bảng nào (chạy trên PGlite, chưa đối chiếu Supabase thật) |

## 8. Kết quả chạy test

`npm test` và Vitest không có trong repo. Bộ tương đương là `npm run test:player` (`node:test`); test mới viết theo đó.

| Lệnh | `main` | Nhánh này |
|---|---|---|
| `npm run lint`, `npx tsc --noEmit` | Đạt | Đạt |
| `npm run test:db`, `npm run test:schema` | Đạt | Đạt |
| `npm run test:player` | 1.597 bài: 1.594 đạt, 1 bỏ qua, 2 đỏ do biến `NEXTAUTH_URL` của lần chạy; bỏ biến thì đạt | 1.643 bài (đã gộp #353, #355): 1.641 đạt, 2 `todo` (H-2, H-3) |
| `npm run build`, `npm run perf:budget` | Đạt | Đạt |
| `npm run test:mobile` (Chromium) | 389 bài: 383 đạt, 3 bỏ qua, 3 đỏ ở bộ mẫu khởi đầu do bản sao dùng để chạy thiếu `public/kits` | 392 bài: 388 đạt, 3 bỏ qua, 1 đỏ (`news.test.mjs`, xem dưới) |
| CI của PR #357 (`e540c7f3`): Chromium và WebKit | — | Đạt cả 4 job điện thoại |

`tests/mobile/news.test.mjs` đỏ mỗi ngày từ 19:00 giờ VN, trên cả `main`: test trả `{}` cho `/api/player/me` nên banner nhắc thử thách làm hỏng trang. Máy chủ thật luôn trả đủ trường nên người chơi không gặp. PR #355 đã sửa phần giả trong test.

Test mới: `tests/player/logic-audit.test.ts`, `tests/player/logic-audit-db.test.ts` (PGlite), `tests/mobile/logic-audit.test.mjs` (Playwright; cả ba bài đỏ trên bản cũ).

Các lỗi sau chỉ xác nhận bằng cách đọc mã, chưa tái hiện bằng máy: N-2, V-9, V-14, V-17, V-18, V-19, V-21, H-4 tới H-10, H-12 tới H-15. Các lỗi còn lại đã tái hiện bằng test, script hoặc yêu cầu thật.

## 9. Cập nhật: các mục chủ dự án duyệt ngày 23/12/2026

Các bảng ở trên giữ nguyên trạng thái lúc soát. Sau khi duyệt, nhánh `claude/logic-audit-followup` làm tiếp:

| Mục | Đã làm |
|---|---|
| V-13 | Máy gửi `sentAt`, máy chủ bù độ lệch giờ. Còn hở: lùi giờ khi mất mạng rồi chỉnh lại đúng trước khi gửi |
| V-15 | Trước hạn chót chỉ công bố tuần. Hạn chót lần này đổi từ 13:29 ngày 15/02 sang 00:00 ngày 13/02/2027, vì hạn cũ suy ra được đáp án |
| V-16 | Migration `20270126090000`: 06/02 là Ô ăn quan, 08/02 là Chip Taxi xếp xe |
| V-17 | Gỡ 9 game trong code và migration `20270126090000`; bộ lọc thêm từ khoá |
| V-21 | Link chia sẻ, thách đấu, tổng kết không hiện tên người dưới 18 hoặc chưa khai năm sinh |
| N-1 | Migration `20270126090000` đổi một lần tên cũ là email hoặc tên thật |
| V-20 | Migration `20270126090000` |
| H-2, H-3 | Migration `20270126090000` |
| H-16 | Migration `20270126090000` |
| V-18 | Làm ở PR riêng vì có giao diện |

**Migration `20270126090000_logic_audit_fixes` chưa áp lên Supabase.** Một file, áp một lần sau khi chủ dự án duyệt SQL. Tên theo dãy `2027…` đang có, vì `20270108090000` và `20270118090000` định nghĩa hai hàm mà file này sửa: đặt tên sớm hơn thì khi dựng lại database, bản cũ đè lên bản sửa.

Không giữ chuyển hướng từ `/user/<tên cũ>`: ai biết email của một người sẽ tìm ra được tài khoản của họ.
