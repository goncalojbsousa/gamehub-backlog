# 149 · "Xa là bao xa?" — chuyến bay đúng tỉ lệ cùng Chip

Chủ dự án (27/12/2026): đưa trang hành trình vũ trụ vào Game9K như một phần của Chip.

## Có gì

- Địa chỉ `/chip/how-far`, thêm một tab trong menu Chip (🌌).
- Cuộn ngang qua 6 chặng: rời Trái Đất, các hành tinh, rời Mặt Trời, sao láng giềng, Dải Ngân Hà, toàn vũ trụ. Khoảng cách vẽ đúng tỉ lệ, có lái tự động.
- Chip lái 9KShip giữa màn hình. Họ nhà Chip (tài liệu 42) dẫn chặng và nói vài câu dọc đường: Ông Sồi (rời Trái Đất), Chị Na (các hành tinh), Chip (các chặng còn lại).
- Tiếng Việt và tiếng Anh; 10 ngôn ngữ còn lại mở bản tiếng Anh.

## Cách dựng

- Trang tĩnh `public/g/how-far/index.html` (tiếng Việt) và `en.html`, không thư viện ngoài, hành tinh vẽ bằng WebGL.
- `src/app/[lang]/chip/how-far/` hiện bìa trước; bấm "Bay thôi" mới tải khung (cùng cách với thiệp Giáng sinh, tài liệu 141).
- Hình Chip và 9KShip dùng lại file trong `public/brand/`.

## Không làm

- Không có kho đồ, điểm, mở khoá hay lưu tiến độ. Garage và Trạm 9KShip chỉ tính từ tiến độ thật của người chơi (tài liệu 44, 75).
- Không database, không đăng nhập.

## Ngoại lệ

- Biểu tượng ngắm dùng hình `/brand/chip-items/9kship.svg`. Chủ dự án cho phép ngày 28/12/2026 vì đây là chuyến bay để xem, không phải game. Ngoại lệ chỉ áp cho đúng hình này trên trang này (`tests/player/my-chip.test.ts`).

## Nguồn

- Ý tưởng cuộn ngang đúng tỉ lệ phỏng theo "If the Moon Were Only 1 Pixel" của Josh Worth (ghi công ngay trên trang).
