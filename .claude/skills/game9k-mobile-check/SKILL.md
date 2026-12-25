---
name: game9k-mobile-check
description: Rules and automated tests that keep Game9K working on phones (iPhone Safari, Android Chrome, Zalo/Facebook in-app browsers) - fullscreen without the Fullscreen API, sheets and chat above the soft keyboard, no sideways scrolling, no iOS zoom on focus, thumb-sized targets. Use when adding or changing any page, fixed panel, input, fullscreen/overlay, or when a player reports a bug on a phone.
---

# Kiểm tra trên điện thoại (ưu tiên số 1)

Phần lớn người chơi Game9K dùng điện thoại. Lỗi trên điện thoại là lỗi nặng nhất. Kiểm tra kiểu và lint không bắt được loại lỗi này, nên phải chạy `npm run test:mobile`.

## Các bẫy đã gặp và cách tránh

| Bẫy | Vì sao | Làm đúng |
|---|---|---|
| Nút toàn màn hình không làm gì trên iPhone | Safari iPhone **không có** `requestFullscreen` cho phần tử (chỉ có cho `<video>`); trình duyệt trong Zalo/Facebook có thể từ chối | Gọi `requestFullscreen ?? webkitRequestFullscreen`; nếu không có hoặc bị từ chối thì bật **theater**: `fixed inset-0 h-[100dvh] z-[100]`, khoá cuộn trang (`useScrollLock`), nút ✕ ≥ 44px ở góc trên, chừa `env(safe-area-inset-*)`, Esc để thoát. Xem `src/app/play/[id]/play-game-frame.tsx` |
| Bàn phím mở thì panel `fixed` trôi mất phần trên | iPhone và Android (mặc định) không thu nhỏ layout viewport mà cuộn trang, còn panel bám layout viewport | Viewport có `interactive-widget=resizes-content` (trong `src/app/layout.tsx`, giúp Android). Trên iPhone, đặt `top/height` của panel theo `useVisibleBox()` (`src/lib/mobile/use-visible-box.ts`, đọc `visualViewport`) |
| Bàn phím bật lên ngay khi mở chat | `autofocus` trên màn cảm ứng che mất gợi ý | Chỉ tự focus khi `matchMedia('(pointer: fine)')` |
| iPhone tự phóng to khi chạm vào ô nhập | Ô `input/select/textarea` có chữ < 16px | Trên điện thoại dùng `text-base`, từ `sm:` mới được nhỏ hơn (`text-base sm:text-xs`) |
| Trang kéo ngang được | Phần tử con `flex-1` không có `min-w-0`, ảnh hoặc chuỗi dài không xuống dòng | `min-w-0` cho cột flex, `break-all`/`truncate` cho email và mã, hàng kệ phải có `overflow-x-auto` |
| Nút hoặc link khó bấm | Vùng bấm < 24px (tiêu đề game cao 20px, breadcrumb 17px) | Tối thiểu 24×24px (WCAG 2.5.8); nút chính `min-h-11` (44px). Link nằm trong đoạn văn được miễn |
| Trang sau vẫn cuộn khi đang mở lớp phủ toàn màn | Thiếu khoá cuộn | `useScrollLock(on)` |
| `100vh` cao hơn màn hình thật trên iPhone | Thanh địa chỉ | Dùng `100dvh` |
| Xoay ngang điện thoại thì thanh trên cùng che gần nửa trang, khung game bị che | Màn ngang rộng 667–932px nên lọt vào `sm:` (bố cục máy tính bảng, thanh 2 hàng 127px) nhưng chỉ cao 320–430px | Dùng biến thể `phone-land:` (`globals.css`, cùng điều kiện `PHONE_LANDSCAPE` trong `src/lib/mobile/phone-landscape.ts`): thanh 1 hàng + nút tìm kiếm, thanh trượt đi khi cuộn xuống (`useHideBarOnScroll`), khoảng đệm đầu trang `sm:pt-32/36/40` về 5rem. Trang chơi tự bật **theater** khi xoay ngang (không gọi Fullscreen API: xoay không phải là chạm) |
| Phần trả lời vừa hiện đã nháy mất 0,3–0,4 s rồi hiện lại, khung chờ `loading.tsx` quay về (`/search`, 24/12/2026) | `next/dynamic` có SSR mà không có `loading` là `React.lazy` trần, **không** có Suspense riêng, và luôn treo một nhịp ở lần render đầu trên trình duyệt dù file đã tải. Trang (stream dưới `loading.tsx`) chưa hydrate xong thì lần đổi context đầu tiên sau mount (theme, session, player) làm React bỏ HTML server và vẽ lại từ khung chờ | Phần server đã vẽ mà muốn tách khỏi lần tải đầu: dùng `readyLazy()` (`src/lib/perf/ready-lazy.ts`) và gọi `start()` ngay khi biết sẽ cần. Provider không đổi giá trị context lúc mount nếu không cần (`useMemo` cho value), cần thì `startTransition`. Test mẫu: `tests/mobile/search-steady.test.mjs` (CPU chậm ×6, lấy mẫu từng khung hình) |

## Test tự động

- `tests/mobile/mobile.test.mjs`, chạy bằng `node:test` + Playwright, giả lập iPhone SE, iPhone 13 và Galaxy A55.
- Mỗi trang trong `PAGES` (`tests/mobile/helpers.mjs`) và một trang game đều phải:
  - không rộng quá màn hình;
  - không có ô nhập dưới 16px;
  - không có vùng bấm dưới 24px;
  - có `<h1>`;
  - không có lỗi JavaScript.
- Riêng nút toàn màn hình: test xoá Fullscreen API như iPhone thật, bấm nút, rồi kiểm tra game phủ kín màn hình, nút ✕ thoát được và trang sau không cuộn.
- Riêng ô chat với Chip: test thay `visualViewport` bằng bản giả, mô phỏng bàn phím cao 300px và trang bị cuộn 250px. Tiêu đề của Chip và ô nhập đều phải còn trong vùng nhìn thấy.
- **Thêm trang mới vào menu thì thêm đường dẫn vào `PAGES`.** Thêm lớp phủ hoặc panel mới thì viết một test giống test chat.

### Chạy trên máy

```bash
set -a && . <file env dev> && set +a && npx next build && npx next start -p 3005 &
npm run test:mobile                       # Chromium (máy chạy thử chỉ có Chromium)
MOBILE_ENGINES=chromium,webkit npm run test:mobile   # nếu đã cài WebKit
MOBILE_SHOTS=/tmp/shots npm run test:mobile          # lưu ảnh các trang bị lỗi
```

### CI

- `.github/workflows/mobile.yml` chạy cho mọi PR và mỗi lần push lên `main`, bằng Chromium và WebKit (WebKit là engine của mọi trình duyệt trên iPhone). Mỗi trình duyệt chia tệp test thành bốn phần chạy song song: `phones (webkit, 1)` tới `phones (webkit, 4)`.
- Không cần database hay secret: kho game có sẵn trong code.
- Khi job lỗi, ảnh của trang lỗi nằm trong artifact `mobile-shots-<engine>`.

## Khi người chơi báo lỗi trên điện thoại

1. Tái hiện bằng một test trong `tests/mobile/` và thấy test **đỏ** trên code cũ.
2. Sửa, rồi thấy test **xanh**.
3. Nếu lỗi thuộc loại mới, thêm một dòng vào bảng "Các bẫy" ở trên.
4. Nhắc người dùng thử lại trên máy thật: emulator không có bàn phím thật, cảm biến xoay, hay trình duyệt trong Zalo.
