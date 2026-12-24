# 139 · Tô màu vật phẩm của Chip

Trạng thái (24/12/2026): chủ dự án yêu cầu ngày 24/12, nguyên văn: "Áp dụng: thêm tô màu vào vật phẩm của chip: 9kCar, 9kShip, ...". Giao diện **chờ chủ dự án xem ảnh trong PR**. Không có SQL. Nền: tài liệu 44 (vật phẩm và Garage), 100 (bản lưu theo tài khoản).

## 1. Người chơi làm gì

Ở `/chip/garage`, món nào đã có thì có nút **🎨 Tô màu**. Bấm vào là mở bảng tô:

1. Chọn vùng (ví dụ thân, sọc, viền kính, bánh).
2. Chọn một trong 16 màu, hoặc "Màu gốc" cho riêng vùng đó. Chip và xe trên sân khấu đổi màu ngay.
3. Kéo **Độ đậm** (nhạt tới đậm) và, với ba xe, **Độ bóng** (mờ tới bóng). Mỗi thanh 5 nấc, nấc giữa là như bản vẽ.
4. "Hoàn tác" lùi một bước; "Về màu gốc" trả cả món về như ban đầu (cũng hoàn tác được).

Màu tự lưu sau mỗi lần chạm, không có nút Lưu.

## 2. Luật

| # | Luật | Cách làm |
| --- | --- | --- |
| 1 | **Miễn phí, đủ 16 màu từ đầu** | Không có màu phải mở khoá, không giá, không ngẫu nhiên. Test quét mã như tài liệu 44 |
| 2 | Chỉ để trang trí | Không vào điểm, XP, xếp hạng |
| 3 | Chỉ tô món **đã có** | Món chưa mở vẫn xem thử bằng màu gốc |
| 4 | Máy chỉ lưu **mã màu** trong bảng, không lưu mã hex tự do | Mọi lần đọc đi qua `cleanPaint`: món lạ, vùng lạ, màu lạ bị bỏ, phần còn lại giữ nguyên. Máy chủ kiểm lại lúc ghi |
| 5 | Màu tô **nằm trên** bốn lớp sơn có sẵn (`paint-*`) | Vùng chưa tô theo lớp sơn đang dùng. Chọn lớp sơn khác không xoá màu đã tô; sân khấu ghi rõ và có nút "Về màu gốc" |
| 6 | Chữ "9K" trên dải tàu luôn đọc được | Chữ tự chọn trắng hoặc xanh đêm, bên nào tương phản hơn với màu dải; tối thiểu 4,5:1 với cả 16 màu; khi kéo Độ đậm vẫn trên 3,9:1, đủ chuẩn 3:1 của chữ lớn (có test) |

## 3. Bảng 16 màu

Bốn màu trung tính (trắng, kem, bạc, than chì) và mười hai màu quanh bảng màu của Chip: đỏ, cam, vàng, hồng, bạc hà, xanh lá, xanh két, xanh trời, xanh dương, xanh đêm, tím, nâu. "Xanh đêm" sáng hơn màu nét vẽ `#1E1B4B` một bậc để nét không mất. Mỗi màu có tên ở 12 ngôn ngữ, đọc được bằng trình đọc màn hình.

## 4. Vùng tô

32 món có bảng tô riêng. **Khăn xanh của Chip bị khoá**, luôn màu xanh: đó là dấu nhận diện của Chip (chủ dự án quyết 25/12/2026). Bốn bước đóng tàu (khung, vỏ, động cơ, mũi) là chính con tàu nên mang màu của 9KShip. Bốn món còn lại trong 41 món **là** lớp sơn.

| Món | Vùng |
| --- | --- |
| 9KShip (và bốn bước đóng tàu) | thân · mũi và vây · dải 9K · viền kính |
| 9KCar | thân · sọc · viền kính · mâm bánh |
| 9KPlow | thân · lưỡi ủi · viền kính · mâm bánh |
| 9 món lắp của tàu | 2–3 vùng mỗi món |
| 10 phụ kiện của Chip (trừ khăn xanh) | 2–4 vùng mỗi món |
| 6 nhãn dán, 4 đồ trưng bày | 2–4 vùng mỗi món |

Danh sách đầy đủ và màu gốc từng vùng: `src/lib/chip-items/paint.ts`. Bộ lông và khăn xanh của Chip không tô được: đó là nhận diện thương hiệu (tài liệu 41).

## 5. Hình

- Vẫn là các file SVG trong `public/brand/chip-items/`, do `tools/brand/chip-items/make.cjs` và `tools/brand/9kship/ships.cjs` vẽ. Mỗi hình trong vùng tô có `class="z-<vùng>"` (nền), `s-<vùng>` (nét) hoặc `i-<vùng>` (chữ nằm trên vùng). Chưa tô thì hình **y hệt** trước đây.
- Tô bằng cách tải file một lần, chèn một thẻ `<style>` rồi đưa vào `<img>` dạng data URI. Là hình vector nên sắc nét trên màn Retina; món chưa tô vẫn dùng thẳng file cũ, không tốn thêm gì.

### Đổi màu mà vẫn giữ khối

Bóng sáng và bóng tối là các lớp riêng nằm **trên** vùng tô, nên đổi màu không làm phẳng hình. Độ đậm dời độ sáng trong không gian màu OKLCH và giữ nguyên sắc. Độ bóng chỉ đổi dải sáng trên thân xe.

Ý tưởng "đổi màu giữ bóng" và hai thanh chỉnh lấy cảm hứng từ [Prism-Hair](https://github.com/khanhlegood3/Prism-Hair) (chủ dự án giới thiệu 24/12/2026). Chỉ lấy ý, không chép mã; không camera, không tải gì từ CDN.

## 6. Lưu và đồng bộ

Dùng lại **hệ bản lưu của tài liệu 100**, với tên dành riêng `chip-paint`:

- Ghi vào IndexedDB trước, luôn luôn. Mất mạng vẫn tô được.
- Có tài khoản: gửi lên `PlayerGameSave` qua `/api/player/saves`; máy khác mở Garage là thấy. Khách: chỉ nằm trên máy, đăng nhập thì đi theo vào tài khoản.
- Hai máy lệch nhau: giữ bản **tô sau cùng** cho cả bộ, bản kia nằm ở `prev…`.
- Không vào danh sách "Đang chơi dở". Không có bảng mới, không có migration.

## 7. Màu hiện ở đâu

| Chỗ | Có màu |
| --- | --- |
| Garage: sân khấu, ô món, kệ | Có |
| Trạm 9KShip: tàu và Chip trong phòng | Có |
| Nhà của Chip: tàu trong vườn và thẻ "Đồ của Chip" | Có. Tàu trong vườn trước đây là bản vẽ cũ, nay là 9KShip chính thức |
| Trong game | **Không** (mục 8) |
| Tranh minh hoạ vẽ sẵn (thẻ Hành trình ở trang chủ, phim, bìa game) | Không: tranh riêng, không dùng chung thành phần |

## 8. Không vào game

Yêu cầu đầu ngày 24/12 có phần truyền màu cho game qua `G9K.chip()`. Phần đó **bỏ**: chủ dự án nói tô màu là ở Vật phẩm và Gara Chip, ngoài game (theo tài liệu 134 của PR #448, PR này cũng đã bỏ `G9K.chip()`). Tài liệu 44 mục 2 giữ nguyên: không món nào, màu nào đi vào `public/g/` hay iframe.

Khi PR #448 (Chip mặc đồ trên thẻ kết quả) và PR này cùng lên main, thẻ kết quả cần đổi `<img>` của lớp đồ thành `ItemArt` thì mới hiện màu đã tô. PR gộp sau làm việc này.

## 9. Chưa làm

- Chia sẻ ảnh xe đã tô: yêu cầu ghi "nếu làm". Để sau khi chủ dự án duyệt giao diện.
- Người khác thấy màu của mình (hồ sơ, tàu Gia đình): thuộc việc sau của tài liệu 44, mục 5.

## 10. Test

`tests/player/chip-paint.test.ts`, `tests/mobile/chip-paint.test.mjs`. Ảnh: `node tools/screens/chip-paint-shots.cjs <thư mục>`.

Trái là trước, các hình sau là: Garage mới, bảng tô, đồ đã tô.

| | 390×844 | 1440×900 |
| --- | --- | --- |
| Nền sáng | ![](anh/139-garage-390-sang.webp) | ![](anh/139-garage-1440-sang.webp) |
| Nền tối | ![](anh/139-garage-390-toi.webp) | ![](anh/139-garage-1440-toi.webp) |
| Trạm và Nhà của Chip | ![](anh/139-tram-nha-390.webp) | |
