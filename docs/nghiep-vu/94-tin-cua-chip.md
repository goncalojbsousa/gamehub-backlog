# 94 · Tin của Chip (`/news`)

Chủ dự án, 23/12/2026: cần một trang tin để Chip viết hướng dẫn chi tiết các game Game9K tự làm, tạo hứng thú cho game thủ, có nút chia sẻ nhanh lên mạng xã hội và link vào game để chơi liền.

Trạng thái: xong bản đầu, **chờ chủ dự án duyệt ảnh**. Không có migration.

## 1. Đường dẫn

| Trang | Địa chỉ |
| --- | --- |
| Danh sách | `/news`, `/en/news`, `/ja/news`… |
| Bài | `/news/<slug>`, ví dụ `/news/leaf-cell-guide` |

- Lối vào: menu **Chip ▾** và cột "Chơi" ở chân trang.
- Trang dựng sẵn lúc build, vẽ ở máy chủ. Phần JavaScript riêng của trang chỉ là hàng nút chia sẻ.

**Ngôn ngữ.** Bài viết đủ tiếng Việt và tiếng Anh. Danh sách có đủ 12 ngôn ngữ. Ở 10 ngôn ngữ còn lại, bài hiện bản tiếng Anh kèm một dòng báo trước, và `canonical` trỏ về `/en/news/…`. Vì vậy hreflang và sitemap của bài chỉ ghi `vi`, `en`, `x-default`: Google không thấy nhiều bản trùng. Bản dịch 10 ngôn ngữ chưa có người bản ngữ đọc lại.

## 2. Một bài có gì

Ảnh bìa, tiêu đề, nút **Chơi ngay** (đầu bài và cuối bài), hàng nút chia sẻ, "Chip kể", cách chơi, mẹo, chuyện thật, ảnh trong game, dành cho ai, chơi bao lâu, bài khác của Chip.

- Cách chơi viết sau khi mở từng game bằng Playwright ngày 23/12/2026. Phần sâu hơn vài phút đầu (đủ sao, màn cuối) dựa vào tài liệu 74, 81–91 và ảnh chụp có sẵn, chưa chơi tay tới cuối.
- Câu kiến thức chỉ lấy từ chính game và tài liệu nguồn của nó. **Chưa có tiến sĩ ký**, nên không bài nào ghi "Đã kiểm chứng kiến thức".
- Thời gian chơi là ước lượng từ số đo của người chơi máy, nới thêm cho người thật.
- Chip Tuần Tra Tế Bào giữ đúng chữ đã duyệt ở tài liệu 90. Test chặn chữ khác.

## 3. Chia sẻ

- Mỗi nút (Zalo, Messenger, Facebook, TikTok, chép link) tạo một link `/s/<mã>` riêng nên đếm được từng kênh. Nút "Mã QR" mở bảng chia sẻ chung, trên điện thoại có thêm "Khác…". Bảng chỉ tải khi bấm.
- **Không cần loại chia sẻ mới.** Link của bài là loại `GAME` có sẵn, cột `score` ghi **số của bài** (`no` trong `src/lib/news/articles.ts`), giống link tổng kết năm ghi năm ở cột đó. Link game thường không có `score`. Muốn tách số liệu: `kind = 'GAME' AND score IS NOT NULL`.
- Bấm link thì mở bài, từ đó một chạm là vào game. Máy chủ chưa lưu được link (mất mạng) thì chia sẻ thẳng địa chỉ bài.
- Ảnh xem trước 1200×630 có sẵn trong `public/news/share/`, tiếng Việt và tiếng Anh.
- Không nhúng script mạng xã hội. Không thưởng, không khoá gì sau việc chia sẻ.

`src/lib/share/send.ts` là phần gửi dùng chung, tách ra từ `share-sheet.tsx`.

## 4. Thêm một bài

1. Thêm một dòng ở **đầu** danh sách trong `src/lib/news/articles.ts`, `no` kế tiếp. Không đổi hay dùng lại `no`, `slug` cũ.
2. Viết bài trong `content/vi.ts` và `content/en.ts`, thêm dòng tóm tắt 10 ngôn ngữ trong `content/cards.ts`.
3. Thêm ảnh chụp game vào `SHOTS` rồi chạy `node --import tsx tools/news/build-images.mjs <slug>`.
4. Chạy `tests/player/news.test.ts`.

## 5. Đợt bài đầu (13 bài)

Chip ra mắt Tin của Chip; Chip Tuần Tra Tế Bào; Chip Và Xe Tăng Tí Hon; Chip Và Đội Bạch Cầu; Chip Nối Mạch Carbon; Chip Du Lịch Trong Bụng; Chip Trồng Vườn Đậu; Chip Chăm Ruộng Lúa; Chip Hoà Cùng Nhịp Đập; Chip Nối Đường Thần Kinh; Chip Ghép Phân Tử; Chip Thăm Tế Bào Lá; Chip Soi Giọt Nước Màu.

**Để đợt sau:** Tính nhẩm 60 giây, Ghép số 2048, Xe ủi tuyết, Đấu pháo tuyết, Mê cung Giáng Sinh, Xây tháp, Bắn sao trong vòng tròn, Sudoku 4 mức, Ô ăn quan, Cờ caro, Cờ vua 3D, Cờ vua Thang Đấu, Dò mìn, Gấp chuỗi, Chip Giao Hàng, Chip Taxi Xếp Xe, Chip Tô Rừng, Chip Tranh Ô Số. Hai game đang làm (tài liệu 92, 93) viết bài khi ra mắt.

## 6. Kiểm tra

`tests/player/news.test.ts`, `tests/mobile/news.test.mjs`, hạn mức JS trong `tools/perf/budget.mjs`. Ảnh duyệt: `docs/screenshots/chip-news/`, chụp lại bằng `NEWS_SHOTS=<thư mục> node --test tests/mobile/news.test.mjs`.
