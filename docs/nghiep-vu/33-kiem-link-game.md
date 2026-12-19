# 33 · Tự động kiểm link game hằng đêm

Game nhúng của nhà phát hành (GamePix, HTMLGames, GameMonetize…) và game studio nộp có thể bị gỡ bất cứ lúc nào. Người chơi bấm vào một ô game rồi thấy khung trắng là một ngõ cụt. Việc này để máy chủ tự phát hiện và tạm cất game hỏng khỏi kệ, không cần ai canh.

## Chạy khi nào, kiểm những gì

- Chạy trong `/api/cron/nightly` (02:00 giờ Việt Nam), **sau** phần điểm kỹ năng và chất lượng. Không thêm cron mới. Hai phần độc lập: phần này lỗi không làm hỏng phần kia.
- Kiểm: game đang mở trong bộ tuyển chọn (`playComboGames`) và game studio đang chạy (`CatalogGame.active`). Game tự làm ở `public/g/` (địa chỉ `/g/…`) không kiểm, không tính vào ngưỡng.
- Mỗi đêm một lô xoay vòng (`batchSize`: khoảng 1/6 kho, tối thiểu 60, tối đa 450), để cả kho được kiểm trong khoảng một tuần. Thứ tự:
  1. game đã chết 1 lần hoặc đang bị hạ (kiểm lại ngay đêm sau, để xác nhận hoặc trả về nhanh);
  2. game chưa từng kiểm;
  3. game quá hạn: game ở kệ nổi bật hoặc trong 200 game chơi nhiều nhất tuần cứ 3 ngày kiểm một lần, game khác 7 ngày.
- Dừng mở yêu cầu mới khi thời gian còn lại của hàm Vercel (60 giây) không đủ cho một lần kiểm nữa. Game chưa kịp kiểm vẫn quá hạn và đứng đầu đêm sau.

## Một lần kiểm

- 12 yêu cầu song song, mỗi yêu cầu tối đa 6 giây. User-Agent chung: `Mozilla/5.0 (compatible; Game9K-LinkCheck/1.0; +https://game9k.com)`, không có thông tin cá nhân.
- Gửi `HEAD` trước. Không ra "sống" rõ ràng thì gửi lại bằng `GET` (nhiều nhà phát hành chặn HEAD); thân trang không đọc.
- GamePix trả 200 cho mọi tên game, nên hỏi API danh mục của họ (`api.gamepix.com/v3/games/ns/<tên>`) như `tools/catalog/check-live.mjs`. API này không tới được (DNS, timeout) thì coi là **chưa rõ**: nó không nói gì về game.

| Kết quả | Khi nào | Tác dụng |
| --- | --- | --- |
| `OK` sống | 2xx, 3xx | Xoá chuỗi chết. Game đang bị hạ thì trả về kệ ngay. |
| `DEAD` chết | 404, 410, tên miền không tồn tại, từ chối kết nối, quá 6 giây | Chuỗi chết +1 |
| `UNCLEAR` chưa rõ | 403, 405, 429, 5xx, lỗi TLS, mất kết nối giữa chừng… | Không đổi gì: không đếm chết, không xoá chuỗi chết |

## Hạ và trả lại

- Chết **≥ 2 lần kiểm liên tiếp** (lần cuối là đêm nay) thì hạ: `GameLinkHealth.demotedAt` được đặt. Không xoá gì, không đổi `GameCuration`.
- Game bị hạ được coi như `HIDDEN` ở mọi nơi: kệ trang chủ, `/games`, cửa thể loại, tìm kiếm, game ngẫu nhiên, thử thách hằng ngày. Ai mở link cũ thì thấy trang "game tạm ẩn" kèm 3 game khác, không thấy khung trắng.
- Kiểm lại thấy sống một lần là trả về kệ.
- **Hai lớp chống hạ nhầm khi lỗi nằm ở phía mình:**
  - quá nửa lô (từ 20 game trở lên) chết cùng lúc: coi là mạng phía mình hỏng, đêm đó không đếm lần chết nào (`note = suspect_batch`);
  - số game sắp bị hạ trong một đêm vượt **2% kho** (với 326 game kiểm qua mạng là 6 game): không hạ game nào, chỉ ghi lại để admin xem (`note = over_cap`, cột `held`).

## Trang quản trị

`/admin` › tab **Link game**:

- danh sách game đang bị hạ: tên, lý do (ví dụ `HTTP 404 × 2`, `timeout × 3`), lúc bị ẩn, lần kiểm cuối, lần sống cuối, nút mở link gốc;
- nút **Trả lại kệ**: trả tay, xoá chuỗi chết; game phải chết thêm 2 lần liên tiếp mới bị hạ lại. Có ghi vào nhật ký admin (`LINK_RESTORE`);
- 7 đêm kiểm gần nhất: số game sống, chưa rõ, chết, bị hạ, được trả; cảnh báo vàng khi một đêm vượt ngưỡng 2% hoặc bị coi là lỗi mạng.

Không gửi email hay Slack: chưa có cấu hình sẵn.

Với kho hiện tại (338 game mở, 326 kiểm qua mạng: 291 GamePix, 34 HTMLGames, 1 studio), mỗi đêm khoảng 60 game.

## Dữ liệu

Migration `20270115090000_game_link_health`:

- `GameLinkHealth`: một dòng mỗi game đã kiểm (kết quả, mã HTTP, lỗi, thời gian, chuỗi chết, lúc bị hạ, ai trả lại).
- `GameLinkCheckRun`: một dòng mỗi đêm.
- `app_private.game_link_record(results, catalogue)`: ghi cả lô, đếm chuỗi, hạ, trả và kiểm ngưỡng trong một giao dịch.
- `app_private.game_link_restore(slug, admin)`: admin trả tay.
- RLS bật, không cấp quyền cho `anon`, `authenticated`. Test: `tools/db-test/game_link_health.test.sql`.

**Chưa áp migration thì mọi thứ vẫn chạy:** cron trả `links.skipped = "not_migrated"`, kệ không ẩn thêm game nào, tab admin báo "Chưa bật".

## Mã nguồn

- `src/lib/link-health/check.ts`: chọn lô, một lần kiểm, xếp loại (test: `tests/player/link-health.test.ts`).
- `src/lib/link-health/server.ts`: chạy đêm, báo cáo admin, trả tay.
- `src/lib/link-health/down.ts`: danh sách game bị hạ cho các kệ (`hiddenSlugs`, `readSignals`, `categorySignals`, thử thách hằng ngày).
- `src/app/api/admin/link-health/route.ts`, `src/components/admin/link-health-panel.tsx`, chữ 12 ngôn ngữ ở `link-health-copy.ts`.
