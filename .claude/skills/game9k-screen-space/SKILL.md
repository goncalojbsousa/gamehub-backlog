---
name: game9k-screen-space
description: Use every pixel of the screen on Game9K pages the way Poki and CrazyGames do - breakpoints, page width, multi-column grids and side columns on laptops, one prioritised column on phones, folded secondary parts, dense cards, no dead space, when to use sticky, and how to check at 390x844 and 1440x900. Use when laying out or reviewing any page, or when a page looks like a narrow strip in the middle of a laptop screen.
---

# Game9K tận dụng không gian màn hình

Poki và CrazyGames không để chỗ trống: trên laptop lưới chạy gần hết bề ngang, cột phụ bên cạnh; trên điện thoại một cột, thứ người chơi cần nhất nằm ngay màn hình đầu. Skill này là luật bố cục cho **mọi trang** Game9K. Mẫu đã làm: trang nhóm `src/app/friends/[id]/group-view.tsx` (12/2026).

Đọc cùng:
- `game9k-mobile-check`: không cuộn ngang, ô nhập ≥ 16px, vùng chạm, `100dvh`. Luật ở đây không được phá luật ở đó.
- `game9k-fast-load`: thêm cột không có nghĩa là thêm JS. Panel phụ vẫn `dynamic(..., { ssr: false })`, ảnh vẫn đúng cỡ ô.
- `game9k-player-delight`: thứ tự ưu tiên (vào game nhanh, không trang cụt) quyết định cái gì lên trước.
- `game9k-screen-check`: cách build, chạy và chụp để kiểm.

## 1. Breakpoint và màn hình đích

| Tên | Bề ngang | Máy thật | Bố cục |
|---|---|---|---|
| (mặc định) | 360–639 | điện thoại (đích chính 390×844) | 1 cột |
| `sm:` | 640–1023 | điện thoại ngang, tablet dọc | 1 cột, các thẻ nhỏ đứng đôi (`sm:grid-cols-2`) |
| `lg:` | 1024–1279 | laptop nhỏ, tablet ngang | cột chính + cột phụ 22rem |
| `xl:` | 1280–1535 | laptop (đích chính 1440×900) | cột chính chia đôi bên trong + cột phụ 24rem |
| `2xl:` | ≥ 1536 | màn 1920 | như `xl`, cột phụ 26rem, lề `px-8` |

- Bố cục đổi ở `lg`, không ở `md`: tablet dọc vẫn là "điện thoại to".
- Không viết breakpoint riêng cho từng trang; dùng 5 mức trên.

## 2. Bề ngang trang

- Trang có lưới hay cột phụ: `mx-auto w-full max-w-[1680px] px-4 lg:px-6 2xl:px-8`. Ở 1920 chỉ còn ~120px lề mỗi bên, ở 1440 gần như chạm mép như Poki.
- **Cấm** `container max-w-2xl` / `max-w-4xl` cho trang có nhiều khối: ở 1440 nó để lại hai dải trống 400px. Bài học thật: trang nhóm cũ `max-w-2xl lg:max-w-6xl` → một cột 1152px giữa màn, mọi thẻ xếp dọc.
- Chỉ văn bản dài để đọc (bài viết, điều khoản, chương truyện) mới giữ `max-w-prose`/`max-w-3xl`; khi đó đặt mục lục hay "đọc tiếp" vào cột bên, đừng để trống.

## 3. Lưới laptop

- Khung hai cột: cột chính co giãn, cột phụ cố định:
  `lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-x-5 xl:grid-cols-[minmax(0,1fr)_24rem] 2xl:grid-cols-[minmax(0,1fr)_26rem]`
- Luôn `minmax(0,…)` và `min-w-0` trên cột: thiếu nó thì một chuỗi dài (email, mã mời) đẩy cả lưới tràn ngang.
- Từ `xl`, chia tiếp cột chính: phần "sân khấu" (ảnh hành tinh, khung game, ảnh lớn) bên trái, các thẻ số liệu xếp dọc bên phải:
  `grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] xl:items-start`
- Nhóm thẻ nhỏ: `grid gap-4 sm:grid-cols-2 xl:grid-cols-1`: đứng đôi trên tablet, xếp dọc khi đã nằm cạnh sân khấu.
- Thẻ rộng (bảng cài đặt có lưới ảnh) để ở cột chính, lưới trong thẻ tăng cột theo chỗ: `grid-cols-4 sm:grid-cols-6 xl:grid-cols-8`.
- Ô game ở trang chủ và `/play`: khe `gap-2`, 3 cột ở điện thoại, 6/8/9 cột ở `lg`/`xl`/`2xl`, mở đầu bằng 1–2 ô to gấp đôi và luôn khép kín hàng (`src/components/home/tile-grid.ts`, 23/12/2026).
- Lưới thẻ game (có chữ dưới ảnh): theo mật độ của `GameGrid`/`GameRail` có sẵn, tự thêm cột khi rộng (`grid-cols-[repeat(auto-fill,minmax(10rem,1fr))]`), không cố định 4 cột ở 1920.

## 4. Cột phụ (sidebar) laptop

- Chứa những thứ đọc lướt và hành động phụ: bảng xếp hạng/thành viên, nhật ký, cài đặt của tôi. Trang chơi game: "Game giống thế này".
- Cột phụ và cột chính phải **dài xấp xỉ nhau**. Cột nào ngắn hẳn thì chuyển một khối sang. Trang nhóm: thẻ mời bạn (QR) để trong cột phụ thì cột phụ dài hơn cột chính ~350px ở 1440; chuyển nó sang cột chính thành thẻ ngang (chữ bên trái, QR + mã bên phải: `sm:flex sm:items-start sm:gap-6`) thì hai cột cân, và QR không nằm dưới nút Chip ở góc phải.
- Không dùng `grid-row-span` để đặt cột phụ cạnh nhiều hàng của cột chính: hàng bị kéo cao theo cột phụ và sinh khoảng trống giữa các khối của cột chính. Dùng hai thẻ bọc cột (mục 5).

## 5. Điện thoại: một cột, có thứ tự ưu tiên

- Thứ tự: (1) thứ chính của trang + nút hành động chính (chơi, xem), (2) tiến độ/số liệu cá nhân, (3) xã hội (bảng, bạn bè), (4) mời/chia sẻ, (5) nhật ký, cài đặt.
- Nút hành động chính phải thấy ở màn đầu 390×844. Đặt nút **trong** thẻ mục tiêu ngay dưới sân khấu, không để cuối danh sách. Trang nhóm: hành tinh → thẻ "Mục tiêu tuần" có nút "▶ Chơi để góp XP".
- Thứ tự DOM phục vụ laptop (hai cột), thứ tự điện thoại dùng `order-*` với mẹo `contents`:

```tsx
<div className="flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-x-5">
    <div className="contents lg:block">           {/* cột chính */}
        <div className="order-1 mt-4 …">sân khấu + mục tiêu + nút chơi</div>
        <section className="order-4 mt-4 …">mời bạn + QR</section>
        <div className="order-6 min-w-0">cài đặt hành tinh</div>
    </div>
    <aside className="contents lg:block lg:min-w-0"> {/* cột phụ */}
        <section className="order-2 mt-4 …">ai góp XP</section>
        <div className="order-3 min-w-0">phần gia đình (nhóm gia đình; ở cột phụ để hai cột dài bằng nhau, 12/2026)</div>
        <div className="order-4 min-w-0">nhật ký</div>
        <details className="order-7 mt-4 …">cài đặt của tôi</details>
    </aside>
</div>
```

  Dưới `lg` hai thẻ bọc là `display: contents` nên con của chúng thành phần tử của một flex-column duy nhất, `order-*` xếp lại; từ `lg` thẻ bọc là cột thật và `order-*` vô tác dụng. Cùng `order` thì theo thứ tự DOM.
- Khoảng cách dọc bằng `mt-4` trên từng khối (component con như `PlanetLog`, `StoryEntry` đã có `mt-4`); trong một chồng thẻ dùng `grid gap-4 *:mt-0` để bỏ margin thừa.
- Không cuộn ngang: `min-w-0`, `break-all` cho mã, `truncate` cho tên (xem `game9k-mobile-check`).

## 6. Thu gọn phần phụ

- Phần ít dùng (cài đặt của tôi, cài đặt hành tinh, nhật ký) là `<details>` đóng sẵn, trên mọi màn: trên laptop nó chỉ còn một dòng 44px, không chiếm chỗ.
- Mẫu `summary`, vùng chạm 44px, có mũi tên xoay:

```tsx
<details className={`${card} group mt-4`}>
    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
        <h2 className="font-semibold text-color_text">…</h2>
        <span aria-hidden className="text-color_text_sec transition-transform group-open:rotate-90">▸</span>
    </summary>
    …
</details>
```

- Dữ liệu trong `<details>` tải khi mở (`onToggle`, như `PlanetLog`), không tải sẵn.
- Không thu gọn thứ trong ưu tiên (1)–(3) ở mục 5.

## 7. Thẻ gọn, đặc

- Thẻ: `rounded-lg border border-border_detail bg-color_sec p-4` (`card` trong `friends-shared.tsx`); không `p-6`/`p-8` trên thẻ thường.
- Dòng danh sách `py-2.5`, ảnh đại diện `h-8 w-8`, số liệu lớn `text-xl font-bold`, nhãn `text-xs uppercase tracking-wide`.
- Một ý một lần: không lặp tiêu đề trang trong thẻ, không đoạn giải thích dài hai dòng khi một dòng `text-xs` đủ.
- Đầu trang gọn: link quay lại + toạ độ/nhãn trên một hàng (`lg:order-last lg:ml-auto` đẩy nhãn sang phải), tiêu đề + số liệu ngắn trên hàng kế.
- **Trang chơi game: không có hàng nào phía trên khung game** (chủ dự án, 21/12/2026, theo Poki và CrazyGames). Khung game nằm ngay dưới thanh điều hướng; tên game (`<h1>`, truncate, chữ nhỏ dần theo độ dài) cùng thể loại, tuổi, chia sẻ, ghim, 4 nút trạng thái và về kho game nằm trên **một dòng** ngay dưới khung (`data-testid="game-bar"`). Ở điện thoại dòng đó chỉ giữ tên, tuổi, chia sẻ; ghim, trạng thái và về kho game xuống dưới các nút chơi.
- Vùng chạm: nút và link đứng riêng `min-h-11`; QR nhỏ lại (120px) khi nằm trong cột phụ.

## 8. Không khoảng trống chết

Kiểm ở 1440×900 và 1920×1080:
- Không có dải trống > 15% bề ngang ở hai bên.
- Hai cột kết thúc lệch nhau không quá khoảng một thẻ; nếu lệch, chuyển khối hoặc thu gọn khối.
- Ô lưới không để trống một ô lẻ ở cuối hàng khi có thể cho thẻ cuối `col-span-2`.
- Trạng thái trống vẫn lấp chỗ bằng một lối vào game (`EmptyNext`), không để thẻ trắng.

## 9. Sticky

- Chỉ dính khối **ngắn hơn màn hình**: thanh công cụ trang chơi, thanh lọc của lưới game, nút chính dưới đáy màn hình điện thoại ở trang chỉ có một việc.
- Không dính cột phụ dài (bảng 50 thành viên): phần dưới sẽ không bao giờ thấy được. Không dùng cột phụ cuộn riêng (`overflow-y-auto` lồng nhau) trừ khi đó là danh sách thuần.
- Thanh dính đáy trên điện thoại phải chừa `env(safe-area-inset-bottom)` và không che nút Chip ở góc phải dưới.
- Đích cuộn dưới thanh điều hướng cố định: `scroll-mt-24`.

## 10. Cách kiểm

1. Build và chạy theo `game9k-screen-check`.
2. Chụp **390×844** và **1440×900** (thêm 1920×1080 nếu trang có lưới):

```bash
node tools/screens/shot.cjs <thư-mục-ảnh> '/trang@390x844!full' '/trang@1440x900!full' '/trang@1920x1080'
```

   Trang cần đăng nhập và dữ liệu (như trang nhóm) thì chụp bằng Playwright, chặn `/api/auth/session` và các route `/api/...` của trang bằng `page.route` trả dữ liệu mẫu. Ví dụ: `tests/mobile/group-layout.test.mjs`.
3. Nhìn: (a) điện thoại: nút hành động chính trong màn đầu, không cuộn ngang; (b) laptop: không dải trống hai bên, hai cột cân, sân khấu và số liệu đứng cạnh nhau.
4. Chạy `npm run test:mobile` (vùng chạm, tràn ngang) và `npm run perf:budget` (cột mới không được kéo thêm JS).
