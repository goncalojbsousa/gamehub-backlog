---
name: game9k-screen-check
description: Build Game9K, serve it locally and screenshot pages on phone, tablet and desktop without internet access, to check a UI change before committing. Use after any change to a page, component, layout or translation that players see.
---

# Kiểm tra màn hình Game9K

Mọi thay đổi giao diện phải được **nhìn tận mắt** trước khi commit: kiểm tra kiểu và lint không thấy chữ tràn, nút che nội dung hay trang cụt.

## 1. Build và chạy

```bash
set -a && . <file env dev của phiên> && set +a && npx next build > build.log 2>&1
grep -c "Compiled successfully" build.log   # phải là 1
npx next start -p 3005 &                     # chạy nền; dừng bằng pkill -f next-server
```

- Lỗi Prisma trong lúc build là bình thường khi máy không tới được database: trang vẫn build, phần cần dữ liệu sẽ trống.
- Trang `/game/[slug]` cần IGDB nên không xem được ở máy chạy thử: ghi rõ là chưa kiểm tra.

## 2. Chụp

```bash
node tools/screens/shot.cjs <thư-mục-ảnh> /@phone /play@desktop!full '/search?q=game 2 người@phone'
```

- Kích thước: `@phone` 390×844, `@tablet` 820×1180, `@desktop` 1280×900, hoặc `@WxH`. Thêm `!full` để chụp cả trang.
- Ảnh ngoài thành ô xanh, iframe game thành ô xám "game", phiên đăng nhập là "chưa đăng nhập".
- Script in `<h1>` của trang và lỗi JavaScript chưa bắt: trang thiếu `<h1>` hoặc có lỗi là phải sửa.
- Ảnh chỉ để mình xem thì giữ `deviceScaleFactor: 1`.

## 3. Xem gì

- **Điện thoại trước.** Game có lên màn hình đầu không? Có nút nào che chữ hay số không (nút Chíp ở góc phải dưới)?
- **Không trang cụt.** Trạng thái trống, lỗi, chưa đăng nhập đều phải có một lối vào game hoặc nút thử lại.
- **Chữ:** tiêu đề không xuống dòng xấu, không cắt mất giá trị, không lặp cùng một ý hai lần.
- **Ghép ảnh** nhiều trang thành một tấm (PIL) để so nhanh.

## 4. Test điện thoại tự động

- Chạy thêm `npm run test:mobile` khi server đang chạy. Các quy tắc và cách viết test nằm ở skill `game9k-mobile-check`.

## 5. Sau khi xem

- Sửa, build lại, chụp lại đúng trang đó.
- Chạy `npx tsc --noEmit -p .`, `npx next lint --dir src`, `npm run test:player` rồi mới commit.
