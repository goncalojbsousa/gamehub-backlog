# 26. Cổng launchpad P0: ngưỡng, thời gian chơi, SDK 3, quy tắc G9K và Phản hồi

Lập ngày 17/12/2026. Nhánh `claude/p0-launchpad-gates`. Thực hiện 5 hàng P0 trong `reports/Gây quỹ và phát hành game studio.md` (mục "Đề xuất ưu tiên").

## 1. Ngưỡng thử nghiệm mềm

| | Trước | Sau | Nguồn |
|---|---|---|---|
| Cỡ mẫu | 30 người chơi | **≥ 300 phiên chơi VÀ ≥ 7 ngày**, lấy mốc tới sau (`MIN_SOFT_LAUNCH_PLAYS`, `MIN_SOFT_LAUNCH_DAYS`) | Poki Player Fit 500 người; CrazyGames Basic Launch ≥ 7 ngày và ≥ 500 lượt |
| D1 / D7 mặc định | 30% / 12% | **12% / 4%** (DB `ExpertLaunchDefaults` đổi nếu chưa ai chỉnh) | CrazyGames: D1 10–15% là mạnh; trung bình puzzle 6,2%, clicker 6,6% |
| Theo thể loại | không | `GENRE_RETENTION` trong `src/lib/expert/rules.ts`: puzzle, match3, 2048, memory, mahjong, girls 10%/3%; quiz 8%/2% | như trên |

Một **phiên chơi** = một người mở game trong một ngày (Việt Nam). Thứ tự ưu tiên ngưỡng D1/D7: đề bài đã chốt → thể loại → mặc định (quản trị chỉnh được). Nút "Mở rộng" chỉ bấm được khi đủ mẫu; API trả `sample`, DB chặn `EXPAND` khi `plays < 300`.

## 2. Thời gian chơi (Poki Player Fit)

Hai chỉ số mới, tính bằng `app_private.game_launch_stats` từ `PlayerGameDay.playMs` (sự kiện `PLAY_TIME`) và `GAME_LOAD`:

- `playMin`: phút chơi trung bình mỗi người, ngưỡng **≥ 3**.
- `over3Pct`: % phiên chơi dài hơn 3 phút, ngưỡng **≥ 25%**.

Đạt khi **một trong hai** đạt (TS `failingMetrics`, SQL `expert_metrics_pass`). Quyết định cũ không có hai khoá này vẫn hợp lệ. Thêm số đọc tham khảo: thời gian một ván (trung vị `ROUND_START → ROUND_END`). Hiện ở bảng thử nghiệm mềm (QA), bảng số liệu studio (`/studio/games/[slug]`, kèm trung vị cùng thể loại) và kết quả quyết định mà studio thấy.

## 3. SDK g9k.js 3

- `G9K.loading(pct)` (0–100, chỉ tăng) và `G9K.ready()` (một lần). Lớp giả Poki: `gameLoadingStart/Progress/Finished`; CrazyGames: `loadingStart/Stop`, `sdkGameLoadingStart/Stop`.
- Tự bắt `error` (pha capture, cả `<script>` tải hỏng) và `unhandledrejection` → `{ type: 'g9k:error', kind }`, `kind` chỉ là tên lớp lỗi (`TypeError`…). Không gửi nội dung, stack, địa chỉ hay dữ liệu người chơi. Tối đa 5 lần mỗi trang, mỗi loại một lần.
- Trang chơi ghi `TrackEvent` `game_ready` `{gameSlug, ms}` (ms tính từ lúc gắn khung) và `game_error` `{gameSlug, kind}` (tối đa 3 mỗi khung).
- `loadSec` = trung vị thời gian tới `ready` nếu game có gọi; nếu không, dùng thời gian tới sự kiện `load` của khung như cũ.
- `crashFreePct` = 100 − % phiên SDK có lỗi, tự động khi game "nói" SDK (có ván, `ready` hoặc lỗi). Game không dùng g9k.js vẫn nhập tay như cũ.

## 4. Cô lập game của studio

Xem `25-ten-mien-rieng-cho-ban-build.md`.

## 5. Quy tắc G9K và Phản hồi

- Bộ quy tắc `G9K-1 … G9K-14` ở `src/lib/studio/game-rules.ts`, trang công khai `/studio/rules` (có neo `#G9K-7`). Số không bao giờ dùng lại; quy tắc bỏ đi chỉ đánh dấu `retired`.
- QA bấm "Yêu cầu sửa" hoặc "Từ chối" phải chọn ít nhất một quy tắc (`rules_required`); DB cũng chặn (`GameSubmission_ruleCodes_verdict_check`). Quy tắc được chọn tự đánh dấu cổng tương ứng (pháp lý/an toàn/công bằng/kỹ thuật) là trượt.
- Bảng `SubmissionMessage`: luồng **Phản hồi** của mỗi bài nộp. Kết luận của QA (`VERDICT`, kèm số quy tắc) và mỗi lần studio gửi lại (`RESUBMIT`, kèm "Bạn đã sửa gì?") tự vào luồng. Hai bên viết tin thường (`NOTE`), tối đa 20 tin mỗi bên mỗi bài trong 24 giờ. Studio không viết được sau khi rút game. Studio thấy người viết phía QA là "Game9K".

## 6. Database

Một migration: `prisma/migrations/20270105090000_p0_launchpad_gates/migration.sql`. Test PGlite: `tools/db-test/p0_launchpad_gates.test.sql`. **Chưa áp lên Supabase**: PM áp một lần sau khi duyệt, rồi ghi dòng `_prisma_migrations` với SHA-256 của tệp.
