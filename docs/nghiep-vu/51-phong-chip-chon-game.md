# 51 · Chip bay tìm Game9K

Chủ dự án, 20/12/2026: "ngay trước button 'chơi game random' thì tạo một Chip cưỡi phi thuyền và cho người chơi kéo theo dạng game trọng lực để Chip bay lên trúng game nào thì chơi game random đó."

Bổ sung cùng ngày: tên chính thức là **"Chip bay tìm Game9K"** (tiêu đề thẻ và nhãn nút; 12 ngôn ngữ giữ nguyên "Chip" và "Game9K"), và thêm lối vào ngay sau mọi ô tìm kiếm.

## Ở đâu

- ~~Trang `/play`~~ (bỏ 20/12/2026, thay bằng 9KShip ở góc trái: `58-9kship-goc-trai.md`). Trước đó: thẻ nằm ngay trên hàng danh mục, tức ngay trước nút "🎲 Chơi ngẫu nhiên". Hàng danh mục vẫn cuộn ngang như cũ. Để dành chỗ cho game: trên điện thoại thẻ thu gọn sẵn thành một hàng (~60px) cho tới khi người chơi mở một lần; trên máy tính là một dải thấp (sân khấu 220px).
- Trang `/chip/home`: cùng component, nằm trong thẻ "Chăm Chip", ngay trên nút "▶ Chơi game cùng Chip".
- Nút 🚀 "Chip bay tìm Game9K" ngay sau ô tìm kiếm: thanh điều hướng (mọi trang, kể cả trang chủ và `/play`), ô hỏi ở `/search`, trang 404. Từ #220 `/play` không còn ô tìm kiếm riêng nên dùng nút trên thanh điều hướng. Bấm thì mở trò trong hộp thoại (tấm trượt từ dưới trên điện thoại), lấy game từ toàn kho được phép, không lọc danh mục. Esc hoặc ✕ để đóng, Tab không ra khỏi hộp thoại, trang sau không cuộn, focus quay về nút. Trên thanh điều hướng nút chỉ có biểu tượng ở mọi cỡ (có `aria-label`, `title`, vùng chạm 44px) và đến ngay sau khi trang chạy (một ô 44px giữ chỗ, không nhảy bố cục), để trang chơi game không phải mang thêm mã. /search và 404 hiện cả chữ.
- **Không** có nút 🚀 ở trang đang chơi game (`/play/<id>`): khi đang chơi, chỉ game được hiện.
- **Không** đặt ở nút ngẫu nhiên dưới chân trang hay trong trang chơi: ở hai chỗ đó người chơi cần đi ngay.

## Cách chơi

- Chip ngồi trên tên lửa 9KShip (`public/brand/chip-fox/chip-in-ship.svg`), ở dưới. Không đĩa bay, không người ngoài hành tinh (luật A8).
- Phía trên là 4 ảnh bìa (sân khấu hẹp hơn 720px: điện thoại, hộp thoại, Nhà của Chip) hoặc 6 (thẻ /play trên máy tính) xếp trên một vòng cung, cách bệ phóng gần bằng nhau.
- Kéo ngược tên lửa như ná cao su rồi thả. 1 hành tinh nhỏ (điện thoại) hoặc 2 (máy tính) kéo cong đường bay. Vệt chấm vàng chỉ hiện đoạn đầu (0,3 giây).
- Đáp xuống ảnh bìa nào: sao toả khoảng 0,6 giây rồi vào game đó, ghi sự kiện `random_game` với `where: 'launch'` (`via: 'shot'`).
- Trượt hoặc chạm hành tinh: Chip bay về bệ, bắn lại. Không phạt, không đếm lượt.
- Bấm thẳng vào một ảnh bìa cũng vào game (`via: 'tap'`). Bàn phím: ← → ngắm, ↑ ↓ lực, Enter hoặc Space để bay.
- "Bỏ qua, chơi ngay" luôn có, đi thẳng `/play/random` (cùng danh mục). Nút "🎲 Chơi ngẫu nhiên" cũ không đổi.
- `prefers-reduced-motion`: không có canvas, không bay, chỉ lưới ảnh bìa để bấm.
- Thu gọn được, nhớ trong `localStorage` (`g9k:chip-launch`); script nhỏ trong trang áp lựa chọn trước khi vẽ nên không nhảy bố cục.

## Luật

- Người chơi thấy rõ các game trước khi bắn: đây là chọn bằng kỹ năng nhắm, không phải rút thăm. Không phần thưởng, không XP, không rương, không âm thanh. Câu chữ không có "may mắn", "trúng thưởng" (test `tests/player/chip-launch.test.ts` kiểm cả 12 ngôn ngữ).
- Bản thân trò chơi không có gì ngẫu nhiên (không `Math.random`); chỉ máy chủ chọn bộ ảnh bìa.

## Dữ liệu

- `GET /api/random-picks?category=&count=6` (tối đa 6), trả `{ games, forMinors }`, mỗi game có `id`, `title`, `image` (đã qua `cardImageUrl`), `href` (`playPath`), `tp` nếu là GamePix; `Cache-Control: no-store`.
- Nhóm game dùng chung với `/play/random`: `randomPool` trong `src/lib/catalog/random-pool.ts` (≤ 12+, không game ẩn, không game đang chơi, theo danh mục). Luật mới (ví dụ ẩn một nguồn game với người dưới 18) thêm qua tham số `keep` để cả hai nơi cùng áp.

## Hiệu năng

- Thanh điều hướng tải nút 🚀 bằng `import()` ngay sau khi trang chạy, trừ ở trang chơi game (`nav-chip-fly.tsx`). Chữ của nút ở nhóm `nav`. Hộp thoại, thẻ và canvas tải bằng `import()` khi bấm lần đầu.
- Người chơi dưới 18 trên máy này (`html[data-kid]`, EMB-1): API trả hai bộ rút, `games` từ cả nhóm và `forMinors` từ các game không phải GamePix (khoảng 4/5 kho là GamePix, nên chỉ lọc bộ chung thì trẻ thường còn 0–2 ảnh bìa). Trình duyệt chọn bộ theo `html[data-kid]`; khoảng tuổi không bao giờ gửi lên máy chủ.

- Vỏ thẻ nằm trong lần tải đầu của `/play` (ngân sách mới 180 kB). Trò canvas (~4,5 kB gzip) chỉ tải khi thẻ sắp vào màn hình hoặc khi chạm. Số trước/sau của mọi trang ghi trong PR #216.
- Canvas 2D tự viết, vẽ theo `devicePixelRatio`; vòng lặp khung hình chỉ chạy khi có chuyển động và dừng khi thẻ ra khỏi màn hình hoặc chuyển tab.

Ảnh chụp: `docs/screens/chip-launch/`. Test: `tests/player/chip-launch.test.ts`, `tests/mobile/chip-launch.test.mjs`, `tests/mobile/chip-fly-button.test.mjs`.
