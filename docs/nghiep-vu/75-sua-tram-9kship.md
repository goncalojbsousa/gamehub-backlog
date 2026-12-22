# 75 · Sửa trạm 9KShip

Chủ dự án duyệt hướng ngày 22/12/2026. Nhánh `claude/chip-9kship-station`. Chủ dự án đã duyệt ảnh phần trạm (22/12/2026), và ảnh thanh kéo Trước / Sau (mục 4.2), Bản tin Hành trình (mục 8.2) cùng ngày. Không có SQL, không có bảng mới.

Cùng ngày, chủ dự án duyệt thêm (qua phiên cha) bốn phần, làm chung PR: **thẻ "Chip nhờ"** (mục 7), **Bộ khởi hành 9KShip** (mục 8), **màn lên cấp** (mục 9), **cặp kính hiển vi và kính thiên văn** (món 3 và 4 ở mục 3).

## 1. Ý chính

Trạm 9KShip là nhà chứa phi thuyền của Chip. Lúc đầu trạm tối và bừa bộn. Người chơi cứ chơi game như thường; mỗi mốc đạt được sửa xong một món, căn phòng sáng và gọn dần, và món đó mở một lối vào **có thật** trên Game9K.

Cơ chế lấy cảm hứng từ game Strain trên run.world (chỉ cơ chế, không chép hình hay chữ):

| Strain | Trạm 9KShip |
| --- | --- |
| Sửa đồ trong lab, phòng đẹp lên | Mười món, mỗi món có hình hỏng và hình đã sửa; đèn sáng dần, thùng và mạng nhện dọn dần |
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

## 3. Mười món sửa

Mã: `src/lib/chip/station.ts`. Thứ tự trong bảng là thứ tự trên trang.

| # | id | Món | Mốc | Mở gì | Loại |
| --- | --- | --- | --- | --- | --- |
| 1 | `lights` | Đèn trạm | Chơi game đầu tiên | Thử thách hôm nay (`/daily`) | Lối đi nhanh |
| 2 | `radio` | Đài vô tuyến | Cấp 2 (100 XP) | Nhóm bạn và gia đình (`/friends`) | Lối đi nhanh |
| 3 | `microscope` | Kính hiển vi | 3 game khác nhau | Game Giọt Nước Ao (`/play/g9k-pond-drop`, tài liệu 74) | Lối đi nhanh |
| 4 | `telescope` | Kính thiên văn | 5 game khác nhau, **hoặc** xong Bộ khởi hành (mục 8) | Hẹn giờ thiên văn: hiện tên và ngày của cuộc hẹn gần nhất (`/events/sky/<id>`); thêm link Hệ Mặt Trời của tàu (`/journey/system`) | Lối đi nhanh |
| 5 | `workbench` | Bàn đồ nghề | Chặng Trái Đất 25% | Garage: khung tàu, mũ thợ đóng tàu | **Mở thật** |
| 6 | `window` | Cửa sổ ngắm sao | Cấp 3 (400 XP) | Bầu trời hành tinh xa (`/journey/sky`) | Lối đi nhanh |
| 7 | `orrery` | Mô hình Hệ Mặt Trời | Chặng Trái Đất 50% | Hệ Mặt Trời đúng vị trí hôm nay (`/journey/system`) | Lối đi nhanh |
| 8 | `records` | Bảng kỷ lục | Phá 5 kỷ lục của chính mình | Hồ sơ kỹ năng (`/me/skills`) | Lối đi nhanh |
| 9 | `star-map` | Bàn bản đồ sao | Xong chặng 1 Trái Đất | Chặng 2 Mặt Trăng trong Hành trình (`/journey`) | **Mở thật** |
| 10 | `car-bay` | Khoang xe | Xong chặng 2 Mặt Trăng | 9KCar trong Garage | **Mở thật** |

- **Mở thật:** thứ đó đúng là mở ở mốc này, theo luật có sẵn của Garage và Hành trình.
- **Lối đi nhanh:** trang đó **ai cũng vào được từ trước, và vẫn thế**. Khoá lại sẽ phá luật "đã mở không khoá lại" và "game đi trước", nên món sửa chỉ thêm cánh cửa trong trạm. Trang ghi rõ điều này, không nói như thể trang đang bị khoá.

**Cặp kính:** kính hiển vi và kính thiên văn là hai đầu của thang kích thước. Ở thẻ của cả hai món, Chip nói: "Từ một giọt nước tới cả Hệ Mặt Trời, thứ nào mình cũng muốn ngắm!"

**Ngoài đời dùng để làm gì:** thẻ của mỗi món có một dòng "Ngoài đời: …" đúng khoa học, ví dụ kính thiên văn "gom ánh sáng để thấy rõ hơn những vật ở rất xa", kèm lời nhắc không bao giờ nhìn Mặt Trời qua kính. 9KCar được ghi rõ là xe trong trò chơi. Mô hình Hệ Mặt Trời ghi rõ kích thước và khoảng cách không theo tỉ lệ thật. Phiên kiểm chứng đã đọc cả mười câu (22/12/2026): 7 đúng, 3 cần rõ hơn và đã sửa (kính thiên văn, cửa sổ, mô hình), 0 sai.

Vì sao dừng ở chặng 2: tới nay mới mở hai chặng (`RELEASED_UP_TO = 2`). Đặt món ở chặng 3 trở đi thì người chơi đạt đủ XP vẫn phải chờ. Khi mở thêm chặng có thể thêm món; thêm món không làm mất món đã sửa.

Nhịp: món 1 xong sau một lượt chơi, món 2 đến 4 trong vài ngày đầu. Hành trình tính tối đa 60 XP mỗi ngày, nên món 9 (1.500 XP) cần ít nhất 25 ngày chơi và món 10 (thêm 600 XP) ít nhất 35 ngày.

**Cửa sổ ngắm sao** khi đã sửa thì hiện cảnh của chặng Hành trình đang tới: tài liệu 78. Ảnh ở mục 10 chụp trước khi có phần này nên còn cảnh sao cũ.

## 4. Luồng

1. Vào từ tab **Trạm** trên các trang `/chip/*`, hoặc menu Chip.
2. Người mới thấy phòng tối, tàu mới có khung. Thẻ: "Món tiếp theo: Đèn trạm · Mở: Thử thách hôm nay", nút **▶ Chơi game**.
3. Chơi game ở nơi khác như thường. Khi đang chơi (`/play/<id>`) không có gì về trạm.
4. Quay lại trạm: món mới đạt mốc đã sửa, có nhãn "Vừa sửa xong". Không có hộp thoại chặn.
5. Chạm một món trong phòng hoặc trong danh sách: thẻ cho biết món đó mở gì, còn bao nhiêu. Món đã sửa có nút vào thẳng nơi nó mở.
6. Đủ 10/10: phòng treo dây cờ, thẻ ghi "Trạm đã sửa xong".

**Món tiếp theo** là món chưa sửa có tỉ lệ hoàn thành cao nhất; bằng nhau thì theo thứ tự bảng. Cùng số liệu luôn cho cùng món.

**Ghim món:** ở thẻ của món chưa sửa có nút "📌 Ghim món này". Món đã ghim luôn đứng ở thẻ cho tới khi sửa xong hoặc bỏ ghim. Ghim không tiêu gì, không đổi mốc, chỉ đổi món hiển thị; nhớ trên máy ở IndexedDB `chipPin:<playerId>`.

### 4.2 Thanh kéo "Trước / Sau"

Ở thẻ của món đã sửa có nút "↔ Trước và sau": mở khung so món lúc hỏng với lúc đã sửa, kéo tay cầm ngang để xem.

**Thành phần dùng chung:** `src/components/before-after/before-after.tsx`. Kéo bằng chuột hoặc ngón tay (vuốt dọc vẫn cuộn trang), phím ← → mỗi lần 5%, thêm Shift thì 1%, Home và End tới hai đầu. Bắt đầu ở giữa, không tự chạy, không gọi mạng, không thư viện.

```tsx
<BeforeAfter
    label="Sao Hỏa: hình vẽ và ảnh thật"
    before={<img src="…" alt="" className="h-full w-full object-cover" />}
    after={<img src="…" alt="" className="h-full w-full object-cover" />}
    beforeLabel="Hình vẽ"
    afterLabel="Ảnh NASA"
    ratio={16 / 10}
/>
```

- Hai hình phải cùng cỡ và cùng khung cắt thì so mới đúng. Bên trái luôn là "trước", kể cả tiếng Ả Rập.
- Trang cần nhẹ thì tải bằng `dynamic(() => optional(import(…)))`, như ở trạm.
- Dự kiến dùng tiếp: Hành trình (hình vẽ hành tinh so với ảnh NASA, ghi rõ nguồn ảnh), Giọt Nước Ao (×40 so với ×400), kệ "Có bản mới".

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
| `src/lib/chip/station.ts` | Mười món, mốc, "còn bao nhiêu", món tiếp theo (hàm thuần) |
| `src/app/[lang]/chip/station/` | Trang, chữ 12 ngôn ngữ |
| `src/components/chip/vehicle.tsx`, `chipLayers` trong `unlock.ts`, `garage/condition.ts` | Tách từ Garage ra để dùng chung, Garage không đổi gì |
| `src/lib/chip/menu.ts` | Thêm mục **Trạm** vào menu Chip và thanh tab (tài liệu 61) |
| `src/components/chip-ask/` | Thẻ Chip nhờ, vali, màn lên cấp, chữ 12 ngôn ngữ |
| `src/lib/chip/asks.ts` | Đếm việc đã xong, mốc Hành trình kế tiếp |
| `tools/screens/station-shots.cjs` | Chụp ảnh với người chơi giả, không mạng |
| `tests/player/chip-ask.test.ts`, `tests/player/chip-station.test.ts`, `tests/mobile/chip-station.test.mjs` | Test luật, số "còn lại", hình, chữ; test trên trình duyệt |

- **Ngân sách tải:** `/chip/station` 170,4/175 kB gzip (chữ và danh mục Garage tải sau); `/` 185,0/190; `/chip` 171,8/175; `/play/[id]` 190,0/210.

## 7. Thẻ "Chip nhờ"

Mục tiêu người chơi **vốn đã có**, kể lại bằng lời của Chip. Lấy ý từ thẻ Requests của Strain: có người giao việc, có lý do, có nút đi tới.

| Thẻ | Từ đâu | Vì sao (một câu) | "Chơi ngay" tới |
| --- | --- | --- | --- |
| Hôm nay | Thử thách ngày (`/api/daily`) | Kỹ năng của thử thách: "Trò này tập suy luận…" | Game của thử thách |
| Hành trình | Mốc kế tiếp của chặng đang đi (`/api/journey`, tàu riêng): 25, 50, 75, 100% ở chặng 1, rồi cả chặng | Bộ phận tàu và món trong trạm: "Để lắp vỏ tàu và sửa mô hình Hệ Mặt Trời…" | `/play/random` (game nào cũng góp XP) |

- Không tạo mục tiêu mới. Chặng chưa mở hoặc đã đi hết thì không có thẻ Hành trình.
- Không nút "Nhận", không đếm ngược, không câu nhắc quay lại. Xong thì ghi "Xong rồi, cảm ơn bạn!".
- **Trang chủ:** thay thẻ thử thách ngày nhỏ (cùng nội dung nên không để cả hai). Khách mới chưa có XP chỉ thấy thẻ Hôm nay, như trước. Thanh nhắc 19 giờ giữ nguyên ở trang chủ vì nằm khác chỗ; ở `/chip` và `/chip/station` thì ẩn vì đã có thẻ.
- **Trang Chip:** `/chip` (dưới điện thoại) và `/chip/station`.
- Không có ở `/play/<id>`. Trang chủ tải thẻ sau khi trang đã lên; thẻ và thẻ Hành trình cũ dùng chung một lần gọi `/api/journey` (`src/components/journey/hub/my-ship.ts`).

### 7.1 "Đèn pin của Chip không sáng"

Một việc nhỏ làm ngay trên thẻ: một đầu dây tuột khỏi pin, nối lại thì đèn sáng.

- **Một thao tác, thấy kết quả ngay.** Kéo đầu dây vào cực pin, chạm đầu dây, hoặc bấm nút **Nối dây** (chuột, chạm, bàn phím). Gỡ dây ra thì đèn tắt. Mỗi lúc chỉ có một câu nói về mạch kín hoặc mạch hở.
- **Sửa một lần là xong.** Nối được thì thẻ thành món "Đã sửa", không bao giờ hỏng lại; lần sau vào đèn vẫn sáng. Dây lúc đó chỉ là công tắc để thử.
- **Ở đâu:** `/chip` và `/chip/station`, không ở trang chủ. Sửa xong thì chỉ còn ở trạm.
- **Không thưởng gì:** không XP, không tính vào ba việc mở vali, không đếm ngược, không chấm đỏ. Chỉ nhớ trên máy (`chipLamp:<playerId>`), không gửi lên máy chủ, không SQL.
- **An toàn, luôn hiện trên thẻ:** không chạm, không chọc vật gì vào ổ điện 220 V; thử thật thì làm cùng người lớn, chỉ dùng pin AA loại thường, không dùng pin sạc; đừng nối thẳng hai cực pin. Ngôn ngữ khác ghi 100–240 V vì điện lưới mỗi nước một khác.
- **Hình tự vẽ** (`src/components/chip-ask/lamp-ask.tsx`), chỉ lấy ý mạch pin và bóng đèn của Electronics 101. Hai dây nối vào vỏ xoáy và chấm đáy của đuôi đèn; các chấm chạy theo chiều dòng điện quy ước, từ + qua bóng về −.
- **Phiên kiểm chứng (22/12/2026):** bốn câu về mạch đúng; câu an toàn cần rõ hơn và đã sửa theo. Phiên đó khuyên có người lớn có chuyên môn xem câu an toàn trước khi ra mắt.

| | 390×844 | 1440×900 |
| --- | --- | --- |
| Chưa nối | ![](anh/75-den-pin-tat-390.webp) | ![](anh/75-den-pin-tat-1440.webp) |
| Đã sửa | ![](anh/75-den-pin-sang-390.webp) | ![](anh/75-den-pin-sang-1440.webp) |

## 8. Bộ khởi hành 9KShip

Vali đồ nghề của Chip. **Miễn phí, ai cũng nhận như nhau, không bao giờ hết hạn.**

- **Mở được khi** xong 3 việc Chip nhờ. Đếm lại từ số liệu máy chủ mỗi lần đọc: số ngày đã xong thử thách + số mốc Hành trình đã đạt (`src/lib/chip/asks.ts`). Con số này chỉ tăng. `GET /api/player/me` trả thêm `stats.challengeDays` (đếm `PlayerDay.challengeDoneAt`, không cần SQL).
- Người chơi cũ đã đủ 3 việc thì vali sẵn sàng ngay.
- **Bên trong, thấy đủ trước khi mở:**

| Món | Là gì |
| --- | --- |
| Kính thiên văn mini | Sửa luôn món kính thiên văn của trạm |
| Khăn hành trình `scarf-voyage` | Đồ mặc mới trong Garage |
| Nhãn 9KShip `decal-ship` | Nhãn dán mới trong Garage |
| Sổ tay hành trình `shelf-logbook` | Đồ trưng bày mới trong Garage |

- Ba món mới thêm vào danh mục Garage vì chưa có món tương ứng: khăn xanh ai cũng có từ đầu, chưa có nhãn hình tàu, chưa có sổ. Điều kiện mới `asks` (tài liệu 44), nay có 41 món.
- **Đủ mốc là có đồ,** dù chưa mở vali. Mở vali chỉ là khoảnh khắc: nắp bật, từng món bay về chỗ kèm một câu, nút "Cất vào trạm". Giảm chuyển động thì chỉ hiện danh sách. Máy nhớ đã cất ở IndexedDB `chipKit:<playerId>`.
- Không giá, không "giá trị", không đồng hồ, không may rủi, không món nào làm mạnh hơn. Gọi là "bộ" hoặc "vali".

### 8.1 Sổ tay hành trình: "Lần đầu chơi"

- Mỗi lần đầu chơi xong một lượt game thuộc **thể loại** mới hoặc **kỹ năng** mới (`GameCuration.primarySkill`), sổ có một dòng: "Lần đầu chơi game: Giải đố", kèm tên game và ngày.
- **Tính lại từ lịch sử chơi** (`PlayerGameStat`, chỉ game đã xong ít nhất một lượt), không lưu gì thêm, không SQL: `src/lib/chip/firsts.ts`, `GET /api/chip/firsts` (chỉ người chơi đọc được sổ của mình). Ngày ghi trong sổ là ngày đầu tiên mở game đó.
- **Ở trạm:** sổ hiện khi Bộ khởi hành đã đủ mốc. Sáu dòng mới nhất, phần cũ gấp lại.
- **Trên thẻ kết quả:** một dòng, chỉ ở lượt đầu tiên của game đó trên máy.
- Không ghi dòng cho hai thể loại "bài" và "mạt chược" (luật A1). Không chấm đỏ, không nút nhận, không đếm "còn thiếu".

### 8.2 Bản tin Hành trình

- Xong một chặng của **tàu riêng** thì sổ có một trang báo do Chip viết: ngày, chặng, những lần đầu tiên trong chặng (tối đa 6 dòng), số lần phá kỷ lục kèm tối đa ba tên game, và câu của Chip về nơi vừa tới (câu có sẵn của khoảnh khắc xong chặng).
- **Tính lại từ lịch sử** (`src/lib/chip/news.ts`, `GET /api/chip/firsts?news=1`): một chặng tính từ lúc xong chặng trước tới lúc xong chặng này. Không SQL, không lưu gì. Người đã xong chặng từ trước cũng có trang báo.
- **Chung một kiểu báo với "Tin Giọt Nước"** của Giọt Nước Ao: `src/components/newspaper/newspaper.tsx` là bản React của `public/g/news-page.js`, dùng đúng tệp `public/g/news-page.css`. Muốn đổi kiểu thì sửa ở CSS đó, cả hai cùng đổi; test `newspaper.test.ts` giữ hai bản khớp nhau.
- **Chia sẻ** bằng thẻ xong chặng đã có (`/api/share`, loại `JOURNEY`). Link chỉ nói xong chặng nào; nội dung trang báo (đã chơi game gì) không gửi đi. Người nhận bấm vào thì tới trang Hành trình.
- Chưa có cho tàu nhóm.

## 9. Màn lên cấp

Trước đây Game9K chưa có hiệu ứng lên cấp nào (đã tìm trong mã), nên đây là màn duy nhất.

- Tia sáng, "Cấp N · danh hiệu", khối **Vừa mở** (món trong trạm, đồ Garage, trò Chip học được, mỗi món một câu), một nút **Tiếp tục**.
- Khối Vừa mở đọc từ danh mục thật nên không hứa sai. Cấp 5 trở lên chưa có món hay đồ nào, chỉ có trò mới của Chip.
- **Chặng Hành trình không nằm ở đây:** chặng mở theo XP Hành trình, không theo cấp, và đã có khoảnh khắc riêng (`journey-moment.tsx`).
- **Hiện ở** trang chủ, các trang `/chip/*`, và trên thẻ kết quả sau lượt chơi. Không hiện khi đang chơi.
- **Mỗi cấp một lần,** nhớ ở IndexedDB `chipLevel:<playerId>`. Lần đầu gặp một người chơi, máy chỉ ghi lại cấp hiện tại, không chúc mừng cấp cũ. Lên hai cấp một lúc thì hiện một màn cho cả hai.
- Không âm thanh. Giảm chuyển động thì không có tia. Mã chỉ tải khi có cấp mới.

## 10. Ảnh

Số liệu trong ảnh là người chơi giả lập. Ảnh bìa game ở kệ Top 10 trống vì công cụ chụp chặn mạng ra ngoài, không phải lỗi của trang.

| | 390×844 | 1440×900 |
| --- | --- | --- |
| Lúc mới, 0/10 | ![](anh/75-tram-moi-390.webp) | ![](anh/75-tram-moi-1440.webp) |
| Giữa chừng, 6/10 | ![](anh/75-tram-giua-390.webp) | ![](anh/75-tram-giua-1440.webp) |
| Gần đầy đủ, 9/10 | ![](anh/75-tram-gan-day-390.webp) | ![](anh/75-tram-gan-day-1440.webp) |
| Chế độ tối | ![](anh/75-tram-toi-390.webp) | ![](anh/75-tram-toi-1440.webp) |
| Khác | ![Tiếng Ả Rập](anh/75-tram-ar-390.webp) ![Chạm kính thiên văn](anh/75-tram-kinh-thien-van-390.webp) | ![Đủ 10/10](anh/75-tram-day-du-1440.webp) |

| | 390×844 | 1440×900 |
| --- | --- | --- |
| Chip nhờ, trang chủ | ![](anh/75-chip-nho-390.webp) | ![](anh/75-chip-nho-1440.webp) |
| Vali đóng, thấy trước 4 món | ![](anh/75-vali-dong-390.webp) | ![](anh/75-vali-dong-1440.webp) |
| Vali đang mở | ![](anh/75-vali-dang-mo-390.webp) | ![](anh/75-vali-dang-mo-1440.webp) |
| Vali đã mở, đủ 4 món | ![](anh/75-vali-da-mo-390.webp) | ![](anh/75-vali-da-mo-1440.webp) |
| Sổ tay hành trình | ![](anh/75-so-tay-390.webp) | ![](anh/75-so-tay-1440.webp) |
| Thanh kéo Trước / Sau | ![](anh/75-truoc-sau-390.webp) | ![](anh/75-truoc-sau-1440.webp) |
| Bản tin Hành trình | ![](anh/75-ban-tin-390.webp) | ![](anh/75-ban-tin-1440.webp) |
| Ghim món | ![](anh/75-ghim-390.webp) | ![](anh/75-ghim-1440.webp) |
| Màn lên cấp | ![](anh/75-len-cap-390.webp) | ![](anh/75-len-cap-1440.webp) |

## 11. Chủ dự án đã chốt (22/12/2026, qua phiên cha)

1. Giữ "lối đi nhanh": món nào dẫn tới trang vốn đã mở thì chỉ thêm lối đi, ghi rõ trên trang.
2. Làm ghim món muốn sửa trước (mục 4). Đã làm trong PR này.
3. Giữ trang riêng `/chip/station`.
4. Trạm chung cho nhóm Gia đình: để sau (mục 12).

**Còn chờ duyệt:** ba món mới của Bộ khởi hành trong Garage (khăn hành trình, nhãn 9KShip, sổ tay), và ảnh các phần ở mục 7 tới 9, trừ Bản tin Hành trình (mục 8.2, đã duyệt).

## 12. Để sau

- **Trạm chung cho nhóm Gia đình.** Cần cách giữ món đã sửa khi nhóm thêm người, vì mục tiêu của nhóm tăng theo số thành viên.
- **Bản tin Hành trình cho tàu nhóm** (bản cho tàu riêng đã làm, mục 8.2).
