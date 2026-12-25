# 61 · Menu của Chip

Chủ dự án, 20/12/2026: "Chip cũng cần có menu riêng và các menu con của Chip."

Nhánh `claude/chip-menu`. Không có SQL. Không có trang mới, không có đường dẫn mới.

## 1. Chip trong menu chính

`src/lib/activeNav.ts`: mục **Chip** đứng thứ tư, sau Sự kiện. Chữ "Chip" giữ nguyên ở cả 12 ngôn ngữ (luật P12).

- **Máy tính** (từ 1280px, `xl`): "Chip ▾" trên thanh menu là một nút mở menu thả xuống (`aria-haspopup="menu"`, `aria-expanded`).
  - Chuột: bấm để mở hoặc đóng, bấm ra ngoài để đóng.
  - Bàn phím: Enter, Space hoặc ↓ mở menu và đưa focus vào mục đầu; ↑ mở menu và đưa focus vào mục cuối. Trong menu, ↑ ↓ di chuyển (vòng lại đầu/cuối), Home và End nhảy tới mục đầu/cuối, Esc đóng menu và trả focus về "Chip", Tab đóng menu và đi tiếp.
  - Từ 768 đến 1279px, Chip nằm trong nút menu ☰, giống các mục khác không đủ chỗ trên thanh.
- **Điện thoại và nút ☰**: "🦊 Chip ▾" là một nhóm mở/thu ngay trong danh sách (`aria-expanded`, `aria-controls`), chiếm cả hàng. Mỗi mục cao 48px, không cuộn ngang. Khi đang ở trang của Chip, nhóm mở sẵn.
- **Đang ở trang này:** ở mọi trang `/chip/*`, nút Chip mang `aria-current="page"` và tô màu nhấn như các mục khác; mục con của đúng trang đó cũng mang `aria-current="page"`, nền `color_reverse` (màu "đang chọn", file 06).

## 2. Các mục con và lý do chọn

| Thứ tự | Mục | Biểu tượng | Làm gì | Lý do |
| --- | --- | --- | --- | --- |
| 1 | Điện thoại | 📱 | `/chip` | Trang chính của Chip: tin nhắn mỗi ngày (31), lối vào Garage, Họ nhà Cún |
| 2 | Nhà | 🏡 | `/chip/home` | Nuôi Chip (45) |
| 3 | Garage | 🔧 | `/chip/garage` | Đồ của Chip, 9KShip (44). Tài liệu 44 từng chốt "không có mục menu"; yêu cầu ngày 20/12/2026 của chủ dự án thay quyết định đó |
| 4 | Họ nhà Cún | 🌳 | `/chip/family` | Gia phả (42) |
| 5 | Hỏi Chip | 💬 | Mở khung chat tìm game đang có trên trang (sự kiện `g9k:chat-open`, `chat-launcher.tsx`) | Trợ lý chat của Chip. Ở trang khung chat bị ẩn (`CHAT_HIDDEN`: `/search`, `/studio`, `/admin`, `/login`, trang chơi game…), mục này là link tới `/search`, nơi ô tìm game có sẵn |
| 6 | Phóng sao | ⭐ | Ở `/` và `/play`: focus vào phi thuyền (mũi tên để nhắm, Enter để phóng; chạm vào nó là phóng tới một game ngẫu nhiên). Từ 21/12/2026 phi thuyền không còn thu gọn. Ở trang khác: link tới `/play`, nơi phi thuyền đứng | 9KShip góc trái (58). Không làm trang mới trùng chức năng; menu không sửa `src/components/play/chip-ship/` (phiên khác đang làm) mà chỉ bấm và focus nút có sẵn của nó |

**Cập nhật 22/12/2026** (tài liệu 75, chờ duyệt): thêm trang **Trạm** 🚀 (`/chip/station`) sau Garage, nên menu có bảy mục và thanh tab có năm trang.

**Cập nhật 23/12/2026** (tài liệu 94, chờ duyệt): thêm link **Bài Viết từ Chip** 📰 (`/news`) sau Họ nhà Cún. Menu có tám mục; thanh tab trên `/chip/*` không đổi.

Không đưa vào menu:

- **Chip hoa tiêu** (49): chỉ hiện trên thẻ kết quả giữa các ván (luật P15), không có chỗ để mở từ menu.
- **Chip bay tìm Game9K** 🚀 (51): đã có nút riêng ngay sau ô tìm kiếm trên mọi trang. Thêm vào menu sẽ là hai lối giống nhau cạnh nhau.
- **Game của Chip** (Chip Giao Hàng 59, Chip Taxi Xếp Xe 60): là game trong kho, vào từ kệ game. Chờ chủ dự án quyết (mục 6).

Chữ: khoá `nav.chip`, `nav.chip.*` trong `src/constants/i18n/*.ts`, đủ 12 ngôn ngữ (lô `tools/i18n/batches/chip-menu.json`). Tên Họ nhà Cún lấy đúng tên đã dịch ở `src/components/chip-family/`.

## 3. Thanh menu con trên các trang /chip/*

`src/components/chip/chip-tabs.tsx`, đặt ngay dưới thanh trên cùng của `/chip`, `/chip/home`, `/chip/garage`, `/chip/family`.

- Bốn link (không phải `role="tab"`, vì mỗi mục mở một trang), trong `<nav aria-label="Các trang của Chip">`. Trang đang xem: nền `color_reverse`, `aria-current="page"`.
- Mỗi link cao 44px.
- Điện thoại: hàng cuộn ngang **bên trong chính nó** (`overflow-x-auto`, ẩn thanh cuộn), trang không cuộn ngang. Khi mở trang, tab đang xem được cuộn vào giữa hàng (chỉ cuộn ngang, không kéo trang).
- Bề ngang theo cột của từng trang (`/chip` 5xl, `/chip/family` 6xl, hai trang kia 1680px), nên tab thẳng hàng với nội dung bên dưới.
- Tiếng Ả Rập: hàng tự đảo chiều phải sang trái; menu thả xuống neo theo `start`.

## 4. Nhẹ trang

- Bảng của nút ☰ (`src/components/navbar/navbar-menu.tsx`) và menu của Chip (`src/components/navbar/chip-menu.tsx`) **không nằm trong lần tải đầu** của trang nào: tải bằng `import()` khi trình duyệt rảnh, hoặc ngay khi rê chuột, focus hay bấm. Chữ `nav.chip.*` đi theo hai tệp này.
- Số đo `npm run perf:budget` (kB gzip, trước → sau):

| Trang | Trước | Sau | Ngân sách |
| --- | --- | --- | --- |
| `/` | 189,7 | 189,6 | 190 |
| `/play` | 171,8 | 171,7 | 180 |
| `/play/[id]` | 195,9 | 196,0 | 210 |
| `/chip` | 173,6 | 174,0 | 175 |
| `/chip/home` | 171,3 | 172,6 | 175 |
| `/chip/garage` | 167,9 | 169,2 | 175 |
| `/chip/family` | 160,3 | 161,5 | 165 |

Bốn trang Chip tăng 0,4–1,3 kB vì thanh tab. `/chip` còn 1 kB dưới ngân sách.

## 5. Ảnh

| | 390×844 | 1440×900 |
| --- | --- | --- |
| Menu đóng | ![](anh/61-menu-dong-390x844.webp) | ![](anh/61-menu-dong-1440x900.webp) |
| Menu mở | ![Nhóm Chip mở trong menu điện thoại](anh/61-menu-nhom-chip-390x844.webp) | ![Menu thả xuống của Chip](anh/61-menu-mo-1440x900.webp) |
| Thanh tab `/chip` | ![](anh/61-tab-chip-390x844.webp) | ![](anh/61-tab-chip-1440x900.webp) |
| Thanh tab `/chip/garage` | ![](anh/61-tab-garage-390x844.webp) | ![Garage, menu mở, mục Garage đang chọn](anh/61-tab-garage-menu-mo-1440x900.webp) |
| Tiếng Ả Rập | ![](anh/61-ar-tab-garage-390x844.webp) ![](anh/61-ar-menu-nhom-chip-390x844.webp) | ![](anh/61-ar-garage-1440x900.webp) |

## 6. Chờ chủ dự án quyết

1. Vị trí mục Chip: đứng thứ tư (sau Sự kiện), nên trên laptop 1440 thanh menu hiện Trang chủ, Chơi ngay, Sự kiện, Chip; mục **Thử thách** lùi vào nút ☰ cho tới màn 1536px. Có muốn đổi thứ tự không?
2. Có thêm hai game của Chip (Chip Giao Hàng, Chip Taxi Xếp Xe) vào menu Chip không?
3. "Phóng sao" ở trang khác `/` và `/play` đưa người chơi sang `/play`. Có muốn thay bằng mở hộp thoại "Chip bay tìm Game9K" ngay tại trang không?
4. Tên ngắn tiếng Việt: "Nhà" (trang "Nhà của Chip") và "Điện thoại" (trang "Điện thoại của Chip").

## 7. Test

- `tests/player/chip-menu.test.ts`: Chip là mục menu, đang chọn ở mọi `/chip/*`; đủ mục, đường dẫn tiếng Anh; hai tính năng gọi đúng mã có sẵn; chữ đủ 12 ngôn ngữ, "Chip" chữ Latin; menu tải sau; thanh tab trên bốn trang.
- `tests/mobile/chip-menu.test.mjs`: chuột và bàn phím ở 1440; `aria-current` trên bốn trang; Hỏi Chip mở chat, ở `/search` thành link; Phóng sao mở lại và focus 9KShip; nhóm Chip trên điện thoại (44px, không cuộn ngang); thanh tab ở `/chip`, `/chip/garage`, `/ar/chip` (RTL).
- `tests/mobile/helpers.mjs`: thêm `/chip/family` vào `PAGES`.
