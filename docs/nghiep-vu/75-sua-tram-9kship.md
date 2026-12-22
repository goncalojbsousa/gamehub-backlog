# 75 · Sửa trạm 9KShip

Chủ dự án duyệt hướng ngày 22/12/2026. Nhánh `claude/chip-9kship-station`. **Bản đầu, chờ chủ dự án duyệt ảnh.** Không có SQL, không có bảng mới.

## 1. Ý chính

Trạm 9KShip là nhà chứa phi thuyền của Chip. Lúc đầu trạm tối và bừa bộn. Người chơi cứ chơi game như thường; mỗi mốc đạt được sửa xong một món, căn phòng sáng và gọn dần, và món đó mở một lối vào **có thật** trên Game9K.

Cơ chế lấy cảm hứng từ game Strain trên run.world (chỉ cơ chế, không chép hình hay chữ):

| Strain | Trạm 9KShip |
| --- | --- |
| Sửa đồ trong lab, phòng đẹp lên | Chín món, mỗi món có hình hỏng và hình đã sửa; đèn sáng dần, thùng và mạng nhện dọn dần |
| "Còn X để mở Y" luôn hiện | Thẻ "Món tiếp theo" luôn ghi còn bao nhiêu và mở gì |
| Tiêu sao để sửa; hạng chỉ tính sao đã kiếm | **Không tiêu gì cả.** Món tự sửa khi đạt mốc, nên XP, cấp và hạng không bao giờ giảm |

## 2. Trạm là căn phòng, không phải hệ thứ hai

Trạm không có điểm, cấp, tiền hay vật phẩm riêng. Nó chỉ đọc và bày ra thứ đã có:

| Đã có | Trạm dùng thế nào |
| --- | --- |
| 13 bộ phận tàu, đồ, sơn (tài liệu 44, `src/lib/chip-items/`) | 9KShip giữa phòng là đúng con tàu trong Garage: bộ phận đã lắp, màu sơn, nhãn đang chọn. Chip đeo đúng đồ đang đeo. Điều kiện mở dùng chung kiểu `Unlock` và hàm `unlockProgress` của Garage |
| Garage (`/chip/garage`) | Món nào trùng mốc với đồ trong Garage thì thẻ ghi luôn đồ đó. Danh sách này tính từ danh mục, không chép tay |
| Hành trình (tài liệu 23, `src/lib/journey/`) | % chặng và số chặng của **tàu riêng** người chơi |
| 9 bậc cấp (`src/lib/gamification/rules.ts`) | Hai món mở theo cấp 2 và cấp 3; đầu trang ghi tên cấp hiện tại |
| Nhà của Chip (`/chip/home`, tài liệu 45) | Không đụng tới. Chăm Chip vẫn ở Nhà; trạm không có việc chăm |
| 9KShip góc trái (tài liệu 58) | Không đụng tới |

Vì sao dùng tàu riêng, không dùng tàu nhóm: mục tiêu của nhóm tăng khi có thêm thành viên, nên % có thể giảm. Tàu riêng thì % chỉ tăng, hợp luật "đã mở không khoá lại".

## 3. Chín món sửa

Mã: `src/lib/chip/station.ts`. Thứ tự trong bảng là thứ tự trên trang.

| # | id | Món | Mốc | Mở gì | Loại |
| --- | --- | --- | --- | --- | --- |
| 1 | `lights` | Đèn trạm | Chơi xong game đầu tiên | Thử thách hôm nay (`/daily`) | Lối đi nhanh |
| 2 | `radio` | Đài vô tuyến | Cấp 2 (100 XP) | Nhóm bạn và gia đình (`/friends`) | Lối đi nhanh |
| 3 | `telescope` | Kính thiên văn | 5 game khác nhau | Hẹn giờ thiên văn: hiện tên và ngày của cuộc hẹn gần nhất (`/events/sky/<id>`) | Lối đi nhanh |
| 4 | `workbench` | Bàn đồ nghề | Chặng Trái Đất 25% | Garage: khung tàu, mũ thợ đóng tàu | **Mở thật** |
| 5 | `window` | Cửa sổ ngắm sao | Cấp 3 (400 XP) | Bầu trời hành tinh xa (`/journey/sky`) | Lối đi nhanh |
| 6 | `orrery` | Mô hình Hệ Mặt Trời | Chặng Trái Đất 50% | Hệ Mặt Trời đúng vị trí hôm nay (`/journey/system`) | Lối đi nhanh |
| 7 | `records` | Bảng kỷ lục | Phá 5 kỷ lục của chính mình | Hồ sơ kỹ năng (`/me/skills`) | Lối đi nhanh |
| 8 | `star-map` | Bàn bản đồ sao | Xong chặng 1 Trái Đất | Chặng 2 Mặt Trăng trong Hành trình (`/journey`) | **Mở thật** |
| 9 | `car-bay` | Khoang xe | Xong chặng 2 Mặt Trăng | 9KCar trong Garage | **Mở thật** |

- **Mở thật:** thứ đó đúng là mở ở mốc này, theo luật có sẵn của Garage và Hành trình.
- **Lối đi nhanh:** trang đó **ai cũng vào được từ trước, và vẫn thế**. Khoá lại sẽ phá luật "đã mở không khoá lại" và "game đi trước", nên món sửa chỉ thêm cánh cửa trong trạm. Trang ghi rõ điều này, không nói như thể trang đang bị khoá.

Vì sao dừng ở chặng 2: tới nay mới mở hai chặng (`RELEASED_UP_TO = 2`). Đặt món ở chặng 3 trở đi thì người chơi đạt đủ XP vẫn phải chờ. Khi mở thêm chặng có thể thêm món; thêm món không làm mất món đã sửa.

Nhịp: món 1 xong sau một lượt chơi, món 2 và 3 trong vài ngày đầu. Hành trình tính tối đa 60 XP mỗi ngày, nên món 8 (1.500 XP) cần ít nhất 25 ngày chơi và món 9 (thêm 600 XP) ít nhất 35 ngày.

## 4. Luồng

1. Vào từ tab **Trạm** trên các trang `/chip/*`, hoặc menu Chip.
2. Người mới thấy phòng tối, tàu mới có khung. Thẻ: "Món tiếp theo: Đèn trạm · Mở: Thử thách hôm nay", nút **▶ Chơi game**.
3. Chơi game ở nơi khác như thường. Khi đang chơi (`/play/<id>`) không có gì về trạm.
4. Quay lại trạm: món mới đạt mốc đã sửa, có nhãn "Vừa sửa xong". Không có hộp thoại chặn.
5. Chạm một món trong phòng hoặc trong danh sách: thẻ cho biết món đó mở gì, còn bao nhiêu. Món đã sửa có nút vào thẳng nơi nó mở.
6. Đủ 9/9: phòng treo dây cờ, thẻ ghi "Trạm đã sửa xong".

**Món tiếp theo** là món chưa sửa có tỉ lệ hoàn thành cao nhất; bằng nhau thì theo thứ tự bảng. Cùng số liệu luôn cho cùng món.

## 5. Luật

- Không trường giá, không tiền tệ, không "tiêu". Test chặn các chữ này trong mã, giống Garage.
- Không ngẫu nhiên, không hộp quà, không đếm ngược, không nút bỏ qua, không câu giục. Thẻ kính thiên văn chỉ ghi **ngày** của sự kiện, không có đồng hồ chạy.
- Mốc chỉ dùng số chỉ tăng: XP, số game khác nhau, số kỷ lục, chặng của tàu riêng. **Không dùng chuỗi ngày**, để không ai thấy phải vào mỗi ngày.
- Món đã sửa không bao giờ hỏng lại. Khi không đọc được số liệu (mất mạng), trạm giữ nguyên lần thấy gần nhất và có nút Thử lại, không hiện như thể món bị hỏng.
- Thiên văn: mô hình và cửa sổ chỉ vẽ thiên thể thật; Sao Thổ có vành đai; các hành tinh theo đúng thứ tự từ Mặt Trời. Không đĩa bay, không người ngoài hành tinh.

## 6. Kỹ thuật

- **Tính lại, không lưu.** `mendedIds(facts)` tính từ `/api/player/me` và `/api/journey`, giống huy hiệu dữ liệu.
- **Chỉ một thứ lưu trên máy:** IndexedDB `meta`, khoá `chipStation:<playerId>`, là danh sách món đã thấy sửa xong. Dùng để gắn nhãn "Vừa sửa xong" và làm bản dự phòng khi mất mạng. Không gửi lên máy chủ. Lần vào đầu tiên không gắn nhãn nào. Sửa tay chỉ đổi hình trên máy đó, vì không có gì bị khoá sau trạm.
- **Hình:** `public/brand/chip-station/`, tự vẽ bằng `tools/brand/chip-station/make.cjs`. Không ảnh ngoài, không gọi mạng ra ngoài.
- **Bố cục:** điện thoại một cột (phòng, thẻ món tiếp theo có nút chính, danh sách); laptop hai cột (phòng bên trái, thẻ và danh sách bên phải).

- **Tệp:**

| Tệp | Việc |
| --- | --- |
| `src/lib/chip/station.ts` | Chín món, mốc, "còn bao nhiêu", món tiếp theo (hàm thuần) |
| `src/app/[lang]/chip/station/` | Trang, chữ 12 ngôn ngữ |
| `src/components/chip/vehicle.tsx`, `chipLayers` trong `unlock.ts`, `garage/condition.ts` | Tách từ Garage ra để dùng chung, Garage không đổi gì |
| `src/lib/chip/menu.ts` | Thêm mục **Trạm** vào menu Chip và thanh tab (tài liệu 61) |
| `tools/screens/station-shots.cjs` | Chụp ảnh với người chơi giả, không mạng |
| `tests/player/chip-station.test.ts`, `tests/mobile/chip-station.test.mjs` | Test luật, số "còn lại", hình, chữ; test trên trình duyệt |

- **Ngân sách tải:** `/chip/station` 171,8/175 kB gzip.

## 7. Ảnh

Số liệu trong ảnh là người chơi giả lập.

| | 390×844 | 1440×900 |
| --- | --- | --- |
| Lúc mới, 0/9 | ![](anh/75-tram-moi-390.webp) | ![](anh/75-tram-moi-1440.webp) |
| Giữa chừng, 5/9 | ![](anh/75-tram-giua-390.webp) | ![](anh/75-tram-giua-1440.webp) |
| Gần đầy đủ, 8/9 | ![](anh/75-tram-gan-day-390.webp) | ![](anh/75-tram-gan-day-1440.webp) |
| Chế độ tối | ![](anh/75-tram-toi-390.webp) | ![](anh/75-tram-toi-1440.webp) |
| Khác | ![Tiếng Ả Rập](anh/75-tram-ar-390.webp) ![Chạm kính thiên văn](anh/75-tram-kinh-thien-van-390.webp) | ![Đủ 9/9](anh/75-tram-day-du-1440.webp) |

## 8. Chờ chủ dự án chọn

| # | Câu hỏi | Bản đầu đang làm | Cách khác |
| --- | --- | --- | --- |
| 1 | Sáu món là "lối đi nhanh" tới trang vốn đã mở. Có ổn không? | Có, và ghi rõ trên trang | Chỉ giữ ba món "mở thật", trạm sẽ rất ít món |
| 2 | Cho người chơi **chọn món muốn sửa trước**? | Chưa làm | **Ghim mục tiêu:** chạm "Theo dõi món này" để thẻ tiến độ luôn hiện món đó. Không tiêu gì, mốc giữ nguyên, chỉ đổi món hiển thị. Đề xuất làm ở đợt 2 vì cho cảm giác tự chọn như Strain mà không cần tiền tệ |
| 3 | Chỗ đặt | Trang riêng `/chip/station`, thêm một tab "Trạm" | Một khu trong `/chip/home` (trang đó đã dài và sát ngân sách tải) |
| 4 | Trạm chung cho nhóm Gia đình | Chưa làm | Đợt sau; cần cách giữ món đã sửa khi nhóm thêm người |
