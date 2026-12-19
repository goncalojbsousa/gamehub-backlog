# Thiết kế 9KShip, 9KCar và ChipFox: nghiên cứu mẫu và ba hướng (bản phác 1)

Ngày 19/12/2026. Nhánh `claude/9kship-art`, tách từ `claude/vat-pham-chip` (PR #192), phụ thuộc PR #187 (Chíp cáo).

## 0. Vì sao làm

Chủ dự án nhận xét về Garage của Chíp: "Phi thuyền của phiên bản này vẫn còn hơi thô sơ và xấu. Hãy kiếm thêm trên mạng cho phi thuyền đẹp hơn."

Ý của chủ dự án:
- 9KShip giống tàu tái sử dụng kiểu Starship: thân thép, hạ cánh đứng, bay lại được.
- 9KCar là xe thám hiểm.
- Xe ủi tuyết của Chíp tên là ChipFox.

Bảng bộ phận theo chặng lấy từ [`docs/nghiep-vu/44-he-vat-pham-chip.md`](../nghiep-vu/44-he-vat-pham-chip.md) §3.2: 4 bước đóng tàu ở chặng 1, rồi mỗi chặng từ 2 đến 10 thêm một món.

## 1. Luật đã giữ

- **Không đĩa bay, không người ngoài hành tinh.** Không hướng nào tròn dẹt. Hướng B mập nhưng đứng dọc, cao gấp 1,6 lần bề ngang, có mũi nhọn và vây: đọc là tên lửa. Bản tàu "Hạt Dẻ" (`tau-hat-de.svg`) không được dùng lại.
- **Không chép hình hay mã.** Mọi đường nét vẽ mới trong `tools/brand/9kship/make.cjs`. Từ tàu và xe thật chỉ học tỉ lệ và bộ phận: thân trụ, cánh lái, chân đáp, khung bánh rocker-bogie. Từ emoji và gói mở chỉ học bố cục khối, không chép path.
- **Không tên, logo, màu đặc trưng** của SpaceX, NASA hay hãng nào. Màu là bảng của Chíp và 4 màu sơn trong danh mục. Chữ trên tàu là huy hiệu Game9K (`docs/brand/live/app-icon.svg`), đặt nguyên như một nhãn dán.
- **Không gọi mạng ra ngoài.** Hình nằm trong `docs/brand/9kship/` để duyệt. Hình chạy trên trang sẽ chép vào `public/brand/` ở bước 5, sau khi chủ dự án chọn hướng.

## 2. Nguồn tham khảo

Mạng của phiên này **chặn** các host sau: `kenney.nl`, `quaternius.com`, `opengameart.org`, `commons.wikimedia.org`, `images.nasa.gov`, `poki.com`, `www.crazygames.com` (proxy trả 403). Phiên dùng `raw.githubusercontent.com` (đọc được), API GitHub (bị giới hạn ở repo của dự án) và công cụ tìm kiếm web. Cột "Đã kiểm" ghi rõ đã đọc gì.

**PM cần xin mở** `kenney.nl`, `opengameart.org`, `commons.wikimedia.org`, `images.nasa.gov`, `poki.com`, `www.crazygames.com` nếu muốn đọc file giấy phép trong gói và chụp so sánh trực tiếp ở lần sau.

### 2.1 Mẫu mở (chỉ học bố cục, không chép)

| Nguồn | Giấy phép | Đã kiểm | Học được gì |
|---|---|---|---|
| [Microsoft Fluent UI Emoji](https://github.com/microsoft/fluentui-emoji): Rocket, Racing car (bản Flat) | MIT | Đọc file [`LICENSE`](https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/LICENSE) thật: "MIT License, Copyright (c) Microsoft Corporation" | Tên lửa hoạt hình đọc được ở 32 px nhờ 3 khối: thân sáng, ô kính tròn có viền dày, vây màu đậm. Ít chi tiết, mảng phẳng. |
| [Twemoji](https://github.com/jdecked/twemoji) 1F680 | Hình: CC BY 4.0 | Đọc file [`LICENSE-GRAPHICS`](https://raw.githubusercontent.com/jdecked/twemoji/main/LICENSE-GRAPHICS) thật | Chỉ xem: không dùng vì cần ghi công. Học: ô kính đặt ở 1/3 trên, lửa 2 lớp (ngoài đỏ, trong vàng). |
| [OpenMoji](https://github.com/hfg-gmuend/openmoji) 1F680 | CC BY-SA 4.0 | Đọc file [`LICENSE.txt`](https://raw.githubusercontent.com/hfg-gmuend/openmoji/master/LICENSE.txt) thật | Chỉ xem: **không dùng** (share-alike). Học: viền đen đậm đều nét giữ hình rõ trên mọi nền, giống nét của Chíp. |
| Kenney Space Kit, Simple Space ([kenney.nl](https://kenney.nl/assets/space-kit), [itch.io](https://kenney-assets.itch.io/space-kit)) | CC0 1.0 | Trang giấy phép bị chặn; kết quả tìm kiếm của trang Kenney và itch ghi "Creative Commons CC0". Các repo Kenney trên GitHub đọc được ([Starter-Kit-3D-Platformer](https://raw.githubusercontent.com/KenneyNL/Starter-Kit-3D-Platformer/main/LICENSE.md)) là MIT | Bộ "kit" tách tàu thành mô-đun ghép (mũi, thân, cánh, động cơ). Đây chính là ý "ráp từng bộ phận". Chưa tải gói nên không xem được hình. |
| Quaternius LowPoly Spaceships ([itch.io](https://quaternius.itch.io/lowpoly-spaceships)) | CC0 1.0 (theo trang itch) | Host bị chặn; chỉ có kết quả tìm kiếm. Lưu ý: gói "Ultimate Space Kit" có nơi ghi CC0, Sketchfab lại ghi "CC Attribution", nên **không dùng** gói đó khi chưa đọc file giấy phép | Màu sơn chỉ 2–3 mảng lớn, đổi màu bằng cách thay vật liệu: giống cách 9KShip có sơn thân và sơn viền. |
| Material Design Icons ([google/material-design-icons](https://github.com/google/material-design-icons)) | Apache 2.0 | Đọc file `LICENSE` thật | Không dùng hình. Ghi lại để biết là nguồn icon an toàn nếu sau này cần. |

### 2.2 Tư liệu thật (lấy tỉ lệ, không dùng hình, không dùng logo)

| Nguồn | Giấy phép, quy định | Học được gì |
|---|---|---|
| Starship, tầng trên ([Wikipedia](https://www.wikipedia.org/wiki/SpaceX_Starship)) | Chỉ đọc số liệu | Cao khoảng 50 m, đường kính 9 m (tỉ lệ khoảng 5,6:1). Có 4 cánh lái: 2 trước gần mũi, 2 sau. Hạ cánh đứng. Hướng A lấy tỉ lệ khoảng 3,4:1 (thân trụ 52 × 176 đơn vị) để ô kính đủ to cho Chíp. Thân có vạch hàn theo vòng, nửa thân phủ ngói chịu nhiệt tối màu. |
| Falcon 9 tầng 1 ([Wikipedia](https://www.wikipedia.com/wiki/Falcon_9_Block_5), [Smithsonian, grid fin](https://airandspace.si.edu/collection-objects/grid-fin-rocket-launch-vehicle-falcon-9/nasm_A20220607000)) | Chỉ đọc số liệu | Bốn chân đáp gập sát thân, bung ra trước khi đáp. 9KShip vẽ chân đáp gập khi bay, bung khi đáp. |
| Xe tự hành Perseverance ([NASA Science, bánh xe](https://science.nasa.gov/resource/curiositys-and-perseverances-wheels/), [JPL](https://www.jpl.nasa.gov/news/press_kits/mars_2020/landing/mission/spacecraft/perseverance_rover)) | Ảnh NASA thường không có bản quyền ở Mỹ, nhưng logo, phù hiệu, con dấu NASA **không** được dùng ([NASA Brand Center](https://www.nasa.gov/nasa-brand-center/images-and-media/)) | 6 bánh, khung rocker-bogie giữ cả 6 bánh chạm đất. Bánh có gân (48 gân). 9KCar A vẽ khung chữ Λ, bánh có gân. |
| Tàu con thoi, thân nâng (kiến thức chung) | Không dùng hình | Cánh tam giác, mũi và mép cánh phủ ngói chịu nhiệt màu tối. Hướng C dùng ý này. |
| New Glenn, Trường Chinh | Không mở được Wikimedia | Chưa dùng. Sẽ bổ sung khi PM mở Commons. |

### 2.3 Game top (cổng 2, chỉ nhận xét)

Không mở được Poki và CrazyGames. Nhận xét dựa trên kết quả tìm kiếm:
- "Build your Rocket" của Clap Clap Games trên [CrazyGames](https://www.crazygames.com/game/build-your-rocket), điểm khoảng 8,9–9,0: ghép tên lửa từng phần rồi phóng.
- "Rocket Boom: Space Destroy 3D" trên [CrazyGames](https://www.crazygames.com/game/rocket-boom-space-destroy-3d): mọi thay đổi hiện ngay trên thân tên lửa.

Cả hai đúng ý "lắp món nào thấy món đó". Chưa chụp được ảnh nên mục 5 so theo tiêu chí, không so ảnh.

## 3. Ba hướng 9KShip

Bảng: `docs/brand/9kship/board-sang.png`, `board-toi.png`. Trước/sau: `before-after.png`. SVG mẫu của từng hướng: `ship-{a,b,c}-{build-25,build-50,build-75,ready,full,flying,landed}.svg`.

| | A · Tàu thép Cánh Lái | B · Tên lửa Hạt Đậu | C · Tàu cánh Én Bạc |
|---|---|---|---|
| Dáng | Thân trụ thon, mũi cong, 2 cánh lái trước, 2 cánh lái sau, 3 động cơ | Thân mập hình hạt đậu đứng, mũi màu viền, 3 vây làm chân, 1 động cơ to | Thân nâng, cánh tam giác có cánh đứng ở đầu cánh, mũi chịu nhiệt, 3 động cơ |
| Ô kính, Chíp | Tròn, r 15 | Tròn, r 25 (to nhất) | Buồng lái kính dài 38 × 22 |
| Gợi "tái sử dụng" | Rõ nhất | Vừa | Ít |
| Cỡ 56–96 px | Thấy tàu, khó thấy mặt Chíp | Thấy rõ Chíp | Bóng to, Chíp nhỏ |

**Chung cho cả ba:**
- Khung Garage `0 0 200 240`, mặt đất y 206, thân quanh x 100. Thay `PendingVehicle` không cần dời sân khấu.
- **Ráp theo chặng 1:**
  - 25%: khung sườn thép;
  - 50%: vỏ thân và ô kính trống;
  - 75%: động cơ và cánh, vây;
  - 100%: mũi, huy hiệu 9K, nhãn dán. Chíp vào buồng lái.
- **Tàu chưa xong vẫn có chủ ý.** Phần còn thiếu là nét xanh "bản vẽ". Có giàn cẩu vàng, móc cẩu hạ dần theo tiến độ, Chíp đội mũ thợ (lớp `hat-builder` có sẵn) đứng trên bệ.
- **9 món từ chặng 2:** mỗi hướng có điểm neo riêng cho từng món, để không món nào đè món nào:

  | Món | Vị trí |
  |---|---|
  | Chân đáp lò xo | Hai bên đáy |
  | Dù hãm | Ống dù trên đỉnh mũi |
  | Khiên nhiệt | A: ngói tối nửa thân. B: đĩa chắn dưới đáy. C: bụng và mép cánh |
  | Tấm che nắng | Một bên thân |
  | Cánh pin | A, B: hai cánh ngang. C: pin lát trên cánh |
  | Ăng-ten chảo | Góc trên bên phải |
  | Đèn pha | Bên hông |
  | Chăn cách nhiệt | Băng vàng quấn thân |
  | Kính lọc sáng | Vành kính màu phủ 1/3 trên ô kính, vẫn thấy mắt Chíp |

- **4 màu sơn:** chỉ đổi màu thân và màu viền (cánh, mũi hoặc băng). Sơn "Đêm sao" có thân trùng màu viền đen, nên vẽ thân sáng lên một bậc (`#312E81`) để tàu không mất bóng.
- **5 nhãn dán:** dùng nguyên hình `decal-*-icon.svg` của PR #192, đặt ở một điểm cố định trên mỗi hướng.
- **Tư thế:** "đang bay" (nghiêng 6°, lửa hai lớp, chân gập, vệt tốc độ) và "đã đáp" (mặt Trăng, chân bung, bụi ở chân).

## 4. 9KCar và ChipFox

| | Hướng A | Hướng B |
|---|---|---|
| 9KCar | **Xe Bọ Dò Đường:** khung rocker-bogie, 6 bánh có gân, sàn pin, cột camera hai mắt, cột ăng-ten có sao, Chíp trong vòm kính tròn | **Xe Nhà Lưu Động:** buồng áp suất bo tròn, kính trước lớn, đèn nóc 3 bóng, cửa có ô kính, 6 bánh to có lò xo |
| ChipFox | **Xe Ủi Lưỡi Cong:** xe xích, lưỡi ủi cong màu viền, đống tuyết trước lưỡi | **Máy Thổi Tuyết:** 4 bánh lớn có xích chống trượt, trống guồng xoắn, ống thổi phun tuyết thành vòng cung |

- Cả hai ChipFox có **tai cáo trên nóc cabin** và **cờ đuôi cáo**. Tên "ChipFox" hiện thành hình, không cần chữ.
- Vẽ lại từ đầu, chỉ học từ game Xe ủi tuyết (`public/g/snow-plow.*`) hai ý: lưỡi ủi cong và trống guồng phía trước. Không lấy hình hay mã của game.
- Mọi xe dùng cùng 4 màu sơn, có huy hiệu 9K và chỗ nhãn dán.

## 5. Tự chấm cổng 2

So với tiêu chí của game top cùng loại (tuỳ biến phương tiện, ghép tên lửa trên CrazyGames):

**Đạt**
- Một phong cách nhất quán với Chíp: viền đậm, mảng phẳng, 1 vệt sáng, 1 vệt bóng, bảng màu 8 màu cộng 4 màu sơn.
- Vector nên nét ở mọi cỡ, không vỡ trên màn Retina.
- Lắp món nào thấy món đó ngay trên tàu, đúng như "Rocket Boom".
- Tàu chưa xong vẫn đẹp, kể được chuyện "đóng tàu trong xưởng".
- Không chữ nhỏ trên hình.

**Chưa bằng**
- Game 3D có ánh sáng và chuyển động; bản này đứng yên. Nên thêm ở bước 5: tàu rung nhẹ khi lắp món, lấp lánh, lửa nhấp nháy, tôn trọng giảm chuyển động.
- Khi đủ 9 món, hướng A và C hơi rối ở cỡ 82 px. Hướng B gọn nhất.
- Chưa chụp được ảnh Poki/CrazyGames để đặt cạnh (host bị chặn).

## 6. Đề xuất

**Chọn B · Tên lửa Hạt Đậu cho 9KShip.**
- Chíp rõ nhất ở mọi cỡ, kể cả thẻ 56 px. Linh vật là thứ người chơi gắn bó.
- Dáng hoạt hình đúng tông Game9K, đọc ngay là tên lửa, không gợi đĩa bay.
- Đủ món vẫn gọn.

Để giữ ý "tái sử dụng" của chủ dự án, khi nối vào Garage có thể lấy từ A:
- vạch hàn theo vòng trên thân;
- hai cánh lái nhỏ gần mũi;
- chân đáp bung khi đáp (đã có).

Nếu chủ dự án muốn giống tàu thép tái sử dụng nhất thì chọn A. Khi đó nên phóng to ô kính (r 18) và cắt khung ở thẻ nhỏ.

**Xe:** đề xuất **9KCar A** (giống xe tự hành thật, học được khoa học) và **ChipFox A** (lưỡi ủi dễ hiểu nhất ở cỡ nhỏ, khớp game Xe ủi tuyết).

## 7. Dựng lại

```bash
node tools/brand/9kship/make.cjs --board   # 25 SVG + board-sang.png, board-toi.png, before-after.png (Playwright, deviceScaleFactor 2)
```
