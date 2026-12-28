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

## Gửi phim và lưu video (28/12/2026)

- Ghép bốn thẻ (ai, làm gì, cái gì, ở đâu) thành một phim. Link gửi: `/chip/tv#f=cat.hugs.cactus.park`, chỉ chứa mã thẻ, không có chữ tự do hay tên người gửi. Không tài khoản, không database. Mã thẻ đã phát hành thì không đổi, không xoá.
- Có nút gửi link, mã QR (`qrcode-generator`, MIT) và lưu video. Video quay ngay trên máy người chơi từ hình và tiếng của tivi, có dòng `game9k.com/chip/tv`; không dùng camera, micro; không tải lên đâu.
- Chỉ phim ghép thẻ mới gửi và lưu được. Câu gõ tự do chỉ xem một mình.
- Sửa lỗi: phim đứng ở chữ "Hết" vì biến `L` trong phần chạy chữ che mất hàm dịch `L()`.
- Chưa thử trên iPhone và Android thật.
- Phim ghép thẻ làm ngắn để gửi và đăng: câu của người chơi, một nhịp kết, một thẻ "Hết" (không chạy chữ cuối phim), diễn nhanh gấp đôi. Phim gõ tự do giữ nguyên.
