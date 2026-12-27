# 148 · Tivi của Chip (/chip/tv)

Ngày: 27/12/2026. Chủ dự án: "tạo menu mới https://game9k.com/chip/tv".

## Là gì

Người chơi viết một câu, Chip diễn thành phim hoạt hình trên chiếc tivi cổ. Hiểu câu tiếng Việt (từ điển trong `public/chip-tv/js/viet.js`) và câu tiếng Anh. Chạy hoàn toàn trên máy, không gửi chữ đi đâu, không database.

## Cấu trúc

- Trang: `src/app/[lang]/chip/tv/`. Mục "Tivi" trong menu Chip và thanh tab.
- Tivi: `public/chip-tv/`, nhúng bằng iframe cùng nguồn, chỉ tải khi bấm "Bật tivi" (khoảng 4 MB). `?lang=vi` tiếng Việt, mã khác hiện tiếng Anh.
- `middleware.ts`: `/chip-tv/` được phép đóng khung bởi chính trang (SAMEORIGIN).

## Nội dung

`public/chip-tv/js/safe.js` bỏ người ngoài hành tinh, UFO, ma quỷ, siêu nhiên và từ chết chóc (luật A4, A6, A8). Rồng và kỳ lân (nhân vật cổ tích) còn giữ, chờ chủ dự án quyết.

## Nguồn và giấy phép

Phát triển từ "Direct Your Own Cartoon" của Janelle Ghanem, giấy phép MIT (giữ bản quyền trong `public/chip-tv/license.txt` và đầu `index.html` vì MIT bắt buộc; chủ dự án bỏ dòng ghi công hiện trên trang ngày 28/12/2026). three.js: MIT. Mô hình tivi và bàn: tên tệp trùng mô hình CC0 của Poly Haven, **chưa kiểm chứng**.
