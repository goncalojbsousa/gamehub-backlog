# 06 · Kỹ thuật và quy trình làm việc

## Công nghệ

- Next.js 15 (App Router), React 19, Prisma 6, NextAuth v5, Supabase (Postgres), Tailwind v4, three.js (chỉ tải khi người chơi bấm), Playwright, PeerJS (P2P).
- Game tự làm: `public/g/`. Danh sách: `src/data/own-games.ts`. SDK: `public/g/g9k.js`.
- Kho game tuyển chọn: `src/data/playcombo-games.json`.
- Cảnh 3D hành tinh: `src/features/pocket-world/`, port từ repo `xuankhanh1612/3DPocketWorldTerrarium`, giấy phép Apache-2.0.

## Database (Supabase) — xem `CLAUDE.md`

1. **Một tính năng, một migration** tại `prisma/migrations/<timestamp>_<tên>/migration.sql`.
2. **Test trên PGlite trước:** `npm run test:db`. Chưa xong tính năng thì chưa đụng Supabase.
3. **Áp lên Supabase một lần**, ở cuối, bằng `apply_migration`. Sau đó ghi dòng vào `_prisma_migrations` kèm SHA-256 của file.
4. **Không sửa, gộp hay đổi tên** migration đã áp. Không drop bảng production.
5. **Không chạy `prisma migrate dev` hay `prisma db push` lên Supabase.** `schema.prisma` phải mô tả đúng database mà các migration tạo ra; `npm run test:schema` (chạy trong CI) báo đỏ khi lệch. Chỉ mục một phần (`WHERE`) Prisma 6 không biểu diễn được: ghi chú trong model, chỉ khai trong migration.
6. Cần chủ dự án duyệt mà sau khoảng 1 phút chưa có trả lời: xếp SQL vào hàng chờ và làm việc khác. **Không trả lời không phải là đồng ý.** Không áp SQL bằng đường khác để tránh bước xin quyền.

## Kiểm tra trước khi gộp

Chạy lần lượt:

```bash
npx prisma generate
rm -rf .next && npx tsc --noEmit
npm run lint
npm run test:player
npm run test:db
npm run test:schema
npm run build
npm run perf:budget
```

Sau đó:
- chạy `PORT=X npx next start -p X`, rồi `MOBILE_BASE=http://localhost:X npm run test:mobile`;
- tắt đúng tiến trình `next-server` mình đã mở, vì server cũ còn chạy từng làm hỏng kết quả test;
- giao diện thì chụp màn hình ở 390×844 và 1440×900 (skill `game9k-screen-check`).

## Nhánh, PR, main

- Làm trên nhánh `claude/...`. Chỉ tạo PR khi chủ dự án yêu cầu.
- **Gộp lên main chỉ khi chủ dự án nói đồng ý.** Gộp bằng PR (merge commit).
- Vercel có giới hạn số lần deploy mỗi ngày. Nếu bị chặn ("Deployment rate limited"), chủ dự án bấm Redeploy.
- Không đổi cài đặt Vercel, DNS hay gói Supabase khi chưa hỏi.
- Không ghi tên model AI trong commit.

## Giao diện: nút và màu (chủ dự án duyệt 18/12/2026)

| Loại | Kiểu | Dùng khi |
| --- | --- | --- |
| Nút chính | Nền xanh `bg-color_accent`, chữ `text-white dark:text-background` | Một hành động chính mỗi khối: Chơi ngay, Tìm, Đăng nhập, Vào nhóm, Toàn màn hình |
| Nút phụ | Viền `border-border_detail`, nền `bg-color_sec` | Mọi hành động còn lại, kể cả "Chơi tiếp" khi màn hình đang mời nghỉ |
| Nút trên dải mùa lễ | Vàng `bg-amber-300`, chữ `text-stone-900` | Chỉ trên nền tối của khối sự kiện (Giáng Sinh, Tết) |
| Nền đen `color_reverse` | — | Chỉ để đánh dấu **đang chọn** (chip đã bật, tin nhắn của mình), không dùng cho nút hành động |

- Mọi nút và link bấm được cao tối thiểu 44px (`min-h-11`) trên điện thoại; có `focus-visible`.
- Mọi trang dùng nền chung `bg-background`. Bảng màu kem "terrarium" chỉ còn trong cảnh 3D hành tinh và xưởng hành tinh.
- Trang có chữ riêng (`copy.ts`) để tiếng Việt và tiếng Anh trong trang, 10 ngôn ngữ còn lại ở `copy-locales/` (tải khi chọn, qua `usePageCopy`). Kiểm tra bằng `node --import tsx tools/i18n/check-page-copy.mjs`.

## Ngôn ngữ

- Trả lời chủ dự án bằng **tiếng Việt**.
- Câu chữ trên trang đi qua i18n (`src/constants/translations.ts`, `tools/i18n/`). Tiếng Việt là chính.
- **Không lẫn ngôn ngữ trong một đoạn** (chủ dự án 23/12/2026). Mô tả game tự làm (`description` trong `src/data/own-games.ts`) chỉ có tiếng Việt. Từ khoá tiếng Anh để tìm kiếm nằm ở `searchEn` (không hiện ra trang), mô tả tiếng Anh đầy đủ ở `src/data/own-games-en.ts` (hiện ở `/en`).
- **Đường dẫn theo ngôn ngữ** (chủ dự án 20/12/2026, tài liệu 52): mọi trang nằm trong `src/app/[lang]/`; tiếng Việt ở gốc, 11 ngôn ngữ có tiền tố `/en`, `/ja`… Máy chủ dựng HTML đúng ngôn ngữ, trang vẫn tạo sẵn. Link nội bộ dùng `@/src/components/locale-link` và `@/src/lib/i18n/locale-router`. Đường không khớp trả về `src/app/global-not-found.tsx` (404 thật).
