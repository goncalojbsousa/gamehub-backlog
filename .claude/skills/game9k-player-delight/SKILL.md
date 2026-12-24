---
name: game9k-player-delight
description: Design rules that make Game9K pages players actually want to come back to, without dark patterns - first minute, no dead ends, Netflix-style rows, up-next without autoplay, streak and reminder wording, rewards, events, the game finder, and the no-gambling rule. Use when designing or reviewing any player-facing page, flow, copy, reward, notification or recommendation.
---

# Game9K: người chơi muốn quay lại

Nguồn: `docs/research/nguoi-choi-2026-12.md` (người chơi web, trẻ em, động lực) và `docs/research/oss-toi-uu-2026-12.md` (mã nguồn mở). Đích là "xịn như Netflix": ít chữ, vào game nhanh, chọn sẵn cho từng người, nhưng **không thao túng**.

## Luật cứng

- **Không game bài, cờ bạc, đỏ đen** (casino, slot, poker, xóc đĩa, lô đề, tiến lên, mạt chược, domino...) ở bất kỳ đâu: kho, gợi ý, sự kiện, tìm kiếm, ảnh minh hoạ. Không hộp quà ngẫu nhiên đổi bằng tiền hay điểm.
- **Không quảng cáo trước hoặc trong lượt chơi đầu.**
- **Không tự chạy game tiếp theo.** "Chơi tiếp" là một lời gợi ý có ảnh và tên, người chơi tự bấm.
- **Không câu chữ doạ mất:** không "sắp mất chuỗi", "đừng bỏ lỡ", "chỉ còn", đếm ngược ép buộc.

## Phút đầu tiên

- Trang chủ mở thẳng vào ô game bấm được ngay (kiểu Poki); lời giới thiệu ở `/about`.
- Người mới không thấy hàng số 0: thấy một bước đầu ("Chơi xong một lượt là có XP đầu tiên") và một nút vào game.
- Màn chơi: game lớn nhất có thể; dưới game là toàn màn hình, tải lại, "Chơi tiếp: <game>"; dưới nữa là "Game giống thế này".

## Trong lúc chơi (điểm hơn Poki/CrazyGames)

- **Màn hình không tắt** khi đang mở game (`useScreenAwake`, Wake Lock 20 phút, gia hạn khi bấm nút của mình); **khoá xoay** theo hướng đang cầm khi vào toàn màn hình, không bao giờ ép màn ngang.
- **Chơi ngẫu nhiên** (`/play/random`, `?category=`, `?not=`): chỉ bốc trong kho tuyển chọn, đúng độ tuổi, không game ẩn. Dùng thẻ `<a>` thường, không `<Link>`, để không prefetch mất tính ngẫu nhiên. Bộ lọc nằm ở `randomPool` (`src/lib/catalog/random-pool.ts`), dùng chung với `/api/random-picks` của thẻ "Phóng Chip chọn game" (người chơi thấy các game rồi mới nhắm; không thưởng, không chữ "may mắn", `docs/nghiep-vu/51-phong-chip-chon-game.md`).
- **Phím tắt** F (toàn màn hình), N (game gợi ý tiếp) chỉ khi trang đang giữ focus; bấm vào game thì phím thuộc về game.
- **Cài app** (`src/lib/perf/install.ts`): giữ sự kiện `beforeinstallprompt`, chỉ hiện nút nhỏ "📲 Cài Game9K" dưới game khi trình duyệt cho cài; không bao giờ bật popup.
- **Tay cầm** (`gamepad-nav.ts`, chỉ tải khi cắm tay cầm): cần/D-pad chuyển focus tới thẻ gần nhất theo hướng, A mở, B quay lại; khi khung game giữ focus thì tay cầm thuộc về game.
- Trên điện thoại, nút phụ chỉ còn biểu tượng (có `aria-label`) để các nút nằm gọn một hàng.
- Việc nên làm tiếp (xem `docs/research/oss-toi-uu-2026-12.md`): nhận điểm từ game GamePix (`update_score`, kiểm tra cả `origin` lẫn `event.source`), tay cầm Gamepad để duyệt lưới. Đã có: chơi offline 4 game nhà làm (`public/sw.js` + `/offline.html`), "🎨 Hỗ trợ màu" dưới game (`color-vision.tsx`, bộ lọc SVG daltonize áp lên iframe, lưu trên máy).

## Không trang cụt

Mọi trạng thái trống, lỗi, chưa đăng nhập, 404 đều có **một lối vào game** (dùng `EmptyNext` ở `src/components/ui/empty-next.tsx`) và, nếu là lỗi, nút **Thử lại**. Trang 404 có ô tìm kiếm.

## Duyệt game kiểu Netflix

- Kho dài thì dùng **hàng vuốt ngang** (`GameRail`), không dùng lưới dài 12 ô mỗi thể loại.
- Trang chủ và `/play` (chủ dự án 23/12/2026, theo Poki và CrazyGames): ô chỉ là ảnh bìa, không có dòng chữ bên dưới; tên game nằm **trong** ô (`GameTile`). Có chuột: hiện khi rê hoặc focus bàn phím. Màn cảm ứng: luôn hiện, một dòng, ≥ 12px. Tên luôn có trong `aria-label`. `/games`, `/family`, tìm kiếm vẫn dùng thẻ có chữ dưới ảnh (`PlayComboCard`).
- Trên điện thoại, bỏ điều khiển trùng (dropdown khi đã có hàng chip) để game lên màn hình đầu.
- Người chơi tìm game theo thể loại, theo "giống game này" và theo số người chơi: mỗi kiểu phải có một lối.

## Phần thưởng và nhắc nhở (tự quyết, giỏi lên, kết nối)

- XP thưởng cho **làm được** (xong lượt, phá kỷ lục, thử game mới), có trần mỗi ngày.
- Chuỗi ngày có **1 ngày nghỉ tự động mỗi tuần**; không phạt khi đứt.
- Nhắc và thông báo đẩy: người chơi tự bật, nói **mục tiêu nhỏ và phần thưởng** ("một mục tiêu nhỏ, +20 XP"), không nói về mất mát. Hai loại nhắc không được nói ngược nhau.
- Thách bạn qua link điểm số; nhóm bạn và gia đình đua XP tuần, không nhắn tin, không ai thấy giờ chơi của người khác.

## Tìm game và trợ lý Chip

- Luôn trả về game **có thật trong kho tuyển chọn**, kèm lý do; mô hình AI chỉ đọc câu hỏi, không tự đặt tên game.
- Hiện những gì đã hiểu thành nhãn bỏ được; luôn có gợi ý hỏi tiếp.
- Không sparkle, không gradient tím, không hứa điều không làm được; có trạng thái đang tải, trống, lỗi.

## Sự kiện mùa lễ

Một menu Sự kiện riêng, tập trung vào sự kiện đang diễn ra hoặc gần nhất; mỗi ngày một game tuyển chọn; không giải thưởng, không phí.

## Trước khi xong

- Xem trang trên điện thoại bằng skill `game9k-screen-check`.
- Dịch mọi chữ mới sang 12 ngôn ngữ bằng `node tools/i18n/add-keys.mjs <batch.json>` (mảng theo thứ tự vi, en, zh, es, hi, ar, fr, pt, ru, ja, ko, it).
