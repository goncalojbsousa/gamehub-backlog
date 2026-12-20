# 51 · Phóng Chip chọn game

Chủ dự án, 20/12/2026: "ngay trước button 'chơi game random' thì tạo một Chip cưỡi phi thuyền và cho người chơi kéo theo dạng game trọng lực để Chip bay lên trúng game nào thì chơi game random đó."

## Ở đâu

- Trang `/play`: thẻ "Phóng Chip chọn game" nằm ngay trên hàng danh mục, tức ngay trước nút "🎲 Chơi ngẫu nhiên". Hàng danh mục vẫn cuộn ngang như cũ.
- Trang `/chip/home`: cùng component, nằm trong thẻ "Chăm Chip", ngay trên nút "▶ Chơi game cùng Chip".
- **Không** đặt ở nút ngẫu nhiên dưới chân trang hay trong trang chơi: ở hai chỗ đó người chơi cần đi ngay.

## Cách chơi

- Chip ngồi trên tên lửa 9KShip (`public/brand/chip-fox/chip-in-ship.svg`), ở dưới. Không đĩa bay, không người ngoài hành tinh (luật A8).
- Phía trên là 4 ảnh bìa (điện thoại) hoặc 6 (máy tính) xếp trên một vòng cung, cách bệ phóng gần bằng nhau.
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

- `GET /api/random-picks?category=&count=6` (tối đa 6), trả `id`, `title`, `image` (đã qua `cardImageUrl`), `href` (`playPath`), `Cache-Control: no-store`.
- Nhóm game dùng chung với `/play/random`: `randomPool` trong `src/lib/catalog/random-pool.ts` (≤ 12+, không game ẩn, không game đang chơi, theo danh mục). Luật mới (ví dụ ẩn một nguồn game với người dưới 18) thêm qua tham số `keep` để cả hai nơi cùng áp.

## Hiệu năng

- Vỏ thẻ nằm trong lần tải đầu của `/play`: 168,7 → 171,0 kB (ngân sách mới 180 kB). Trò canvas (~4,5 kB gzip) chỉ tải khi thẻ sắp vào màn hình hoặc khi chạm.
- Canvas 2D tự viết, vẽ theo `devicePixelRatio`; vòng lặp khung hình chỉ chạy khi có chuyển động và dừng khi thẻ ra khỏi màn hình hoặc chuyển tab.
- `/play/[id]` không đổi (208,6 kB).

Ảnh chụp: `docs/screens/chip-launch/`. Test: `tests/player/chip-launch.test.ts`, `tests/mobile/chip-launch.test.mjs`.
