# 44 · Hệ vật phẩm của Chip: Garage của Chip (đã duyệt 19/12/2026)

Ngày 19/12/2026. Phụ thuộc PR #187 (`claude/linh-vat-cao-chip`: Chip cáo và bản gốc ba phương tiện). Nghiên cứu: [`docs/research/he-vat-pham-chip.md`](../research/he-vat-pham-chip.md).

## 0. Chủ dự án yêu cầu

> "Làm các vật phẩm chuyên biệt cho linh vật Chip như bộ xe 9K-Car, 9K-Ship, ... for Chip. Nhớ tham khảo các hệ thống open source trên thế giới để làm hệ thống vật phẩm này chất lượng như game AAA xịn Netflix."

## 1. Tóm tắt

- **38 món đồ trang trí**, chia 6 loại:
  - 3 phương tiện;
  - 13 bộ phận tàu 9KShip;
  - 10 phụ kiện cho Chip;
  - 4 màu sơn;
  - 5 nhãn dán;
  - 3 đồ trưng bày.
- **Nhận bằng công sức**, có mốc rõ: cấp, chặng Hành trình, chuỗi ngày, số game đã chơi, kỷ lục, số lượt một game, sự kiện mùa. Mỗi món hiện đúng điều kiện và thanh tiến độ.
- **Không có bảng mới, không có SQL.**
  - "Đã có món nào" được **tính lại** từ số liệu đã có trên máy chủ mỗi lần đọc, giống huy hiệu dữ liệu (`src/lib/player/badges.ts`).
  - Chỉ lưu "đang mặc gì": trong IndexedDB `meta` và một sự kiện outbox `chip_loadout`.
- **Bản thử:** trang `/chip/garage` ("Garage của Chip"), 12 ngôn ngữ, chế độ tối, không gọi mạng ra ngoài.

## 2. Luật (không ngoại lệ, theo `docs/quy-tac/02` A2, A3, A5 và P6)

| Cấm | Cách hệ thống bảo đảm |
|---|---|
| Hộp quà, rương ngẫu nhiên, quay thưởng, gacha, tỉ lệ rơi | Danh mục không có trường xác suất. Test `chip-items.test.ts` quét mã, không cho `Math.random`, `odds`, `loot`, `gacha`, `crate`, `chest`. Cùng số liệu luôn cho cùng kết quả. |
| Bán vật phẩm bằng tiền thật, tiền ảo, đổi chác, giao dịch giữa người chơi | Không có trường giá, không có tiền tệ, không có API chuyển đồ. Test chặn chữ `price`, `coin`, `trade`… |
| NFT, crypto | Không có. |
| "Độ hiếm" kiểu xổ số | Không có hạng hiếm. Câu chữ không có "hiếm", "may mắn", "chỉ còn"… (có test). |
| FOMO, đồ biến mất | Đồ đã nhận **không bao giờ mất**: số liệu chỉ tăng, có test. Đồ mùa luôn có **đường nhận lại sau** (`later`), hiện ngay trên ô. |
| Đồ làm mạnh hơn | Không món nào đi vào game (`public/g/`, iframe) hay vào XP. Chỉ để trang trí. |

Hợp với `docs/quy-tac/03`: "Thứ đã mở không bao giờ khoá lại. Không mở khoá bằng tiền, không may rủi."

## 3. Danh mục

Mã: `src/lib/chip-items/catalog.ts`. Chữ 12 ngôn ngữ: `src/app/chip/garage/copy.ts` và `copy-locales/`. Hình: `public/brand/chip-items/`.

### 3.1 Phương tiện (bản chính thức, chủ dự án duyệt 19/12/2026)

| id | Tên | Cách nhận |
|---|---|---|
| `9kship` | 9KShip | Có sẵn từ đầu |
| `9kcar` | 9KCar (xe tự hành 6 bánh) | Xong chặng 2 · Mặt Trăng |
| `plow` | 9KPlow (xe ủi tuyết của Chip) | Chơi 3 lượt game Xe ủi tuyết |

Chủ dự án chọn trong ba hướng của PR #195 ([`docs/research/thiet-ke-9kship.md`](../research/thiet-ke-9kship.md)):
- **9KShip hướng B "Tên lửa Chip"**: nâng cấp tàu của brand book ChipFox, thêm vạch hàn và 2 cánh nhỏ phía trước lấy từ hướng A.
- **9KCar hướng A "Xe Bọ Dò Đường"**.
- **9KPlow hướng A "Xe Ủi Lưỡi Cong"**. ChipFox là thương hiệu linh vật, không dùng làm tên xe.

Hình và cách ghép:
- **Vẽ:** `tools/brand/9kship/ships.cjs` vẽ cả ba xe. `tools/brand/chip-items/make.cjs` gọi `garageFiles()` để ghi vào `public/brand/chip-items/`.
- **Màu sơn:** mỗi xe có một file cho mỗi màu sơn: `9kship.svg`, `9kship-sunset.svg`, `-night`, `-snow`. Màu sơn đổi cả thân xe, phần nhấn (mũi, vây, lưỡi ủi) và dải chữ 9K.
- **Tàu đang đóng:** khi thân tàu chưa xong (chặng 1), trang hiện `9kship-build-25/50/75` theo số bước đã xong: tàu trong giàn cẩu, phần còn thiếu là nét xanh "bản vẽ".
- **9 món lắp:** vẽ đúng chỗ trên tàu B, không dời bằng phép biến đổi nữa (bỏ `FIT_TO_SHIP`). Mỗi món là một lớp trước thân (`<id>.svg`), một lớp sau thân (`<id>-back.svg`), hoặc cả hai:
  - lớp sau thân: cánh pin, ăng-ten chảo, tấm che nắng, khiên nhiệt, chân đáp giữa;
  - lớp trước thân: dù hãm, đèn pha, chăn cách nhiệt, kính lọc sáng, hai chân đáp bên.
- **Khung và nhãn dán:** khung cắt (`box`) và chỗ dán nhãn (`decal`: x, y, cỡ) của từng xe nằm trong `VEHICLE` (`src/app/chip/garage/garage-view.tsx`). Phải khớp với `GARAGE` trong `ships.cjs`. Mọi lớp của một xe dùng chung khung nên chồng `<img>` là khớp.
- **Sơn "Màu gốc"** (`paint-classic`) là thân kem `#FFF7ED`, nhấn cam `#F97316`, dải xanh, đúng tàu brand book. Màu ô sơn sửa ở cả `catalog.ts` lẫn `chip-items/make.cjs`.

### 3.2 Bộ phận 9KShip: mỗi chặng một món, đúng khoa học thật

> **Bảng chuẩn** (PM chốt 19/12/2026): bảng món lắp theo chặng ở mục này là bản chuẩn. Tài liệu 41 (PR #187) sẽ được chỉnh cho khớp.

**Chặng 1 · Trái Đất: "Cùng Chip đóng tàu"**, theo mốc XP của chặng:

| Mốc | Món |
|---|---|
| 25% | Khung tàu |
| 50% | Vỏ thân |
| 75% | Động cơ |
| 100% | Mũi tàu, rồi tàu cất cánh |

Bốn món này **chính là thân tàu** của PR #187, nên ở đây chỉ có hình biểu tượng trong lưới. Trên tàu, trang ghi "Thân tàu x/4".

**Chặng 2 đến 10:** mỗi chặng lắp thêm một món, có lớp vẽ riêng gắn lên tàu.

| Chặng | Món | Vì sao (một câu trên ô) |
|---|---|---|
| 2 Mặt Trăng | Chân đáp lò xo | Trọng lực bằng 1/6 Trái Đất; đế rộng để không lún bụi |
| 3 Sao Hỏa | Dù hãm | Không khí rất loãng; tàu đáp bung dù rồi bật động cơ |
| 4 Sao Kim | Khiên nhiệt | Mặt đất khoảng 465 °C |
| 5 Sao Thủy | Tấm che nắng | Gần Mặt Trời nhất |
| 6 Sao Mộc | Cánh pin Mặt Trời | Nắng chỉ khoảng 1/25 Trái Đất (tàu Juno của NASA dùng pin Mặt Trời rất lớn) |
| 7 Sao Thổ | Ăng-ten chảo | Tin nhắn về Trái Đất mất hơn một giờ |
| 8 Sao Thiên Vương | Đèn pha | Trục nghiêng khoảng 98°; mỗi cực có hàng chục năm đêm |
| 9 Sao Hải Vương | Chăn cách nhiệt vàng | Rất lạnh; tàu thật cũng quấn chăn nhiều lớp |
| 10 Mặt Trời | Kính lọc sáng | Không bao giờ nhìn thẳng Mặt Trời |

Chỗ khác với bản cũ ở tài liệu 41 (PR #187), sẽ sửa bên đó:
- Sao Hỏa dùng "dù hãm" thay "bánh xe", vì bánh xe thuộc về 9KCar.
- Sao Mộc dùng "cánh pin Mặt Trời", Sao Thổ dùng "ăng-ten chảo" (theo gợi ý của PM).
- Sao Hải Vương: "áo ấm" thành phụ kiện cho Chip (áo phao); tàu nhận "chăn cách nhiệt".

Chuyên gia cần kiểm lại câu chữ khoa học như mọi nội dung khác.

### 3.3 Phụ kiện cho Chip

Ô: đầu, mặt, cổ, lưng. Mỗi ô một món.

| id | Tên | Ô | Cách nhận |
|---|---|---|---|
| `scarf-blue` | Khăn xanh của Chip | cổ | Có sẵn (là một phần bản vẽ Chip) |
| `hat-builder` | Mũ thợ đóng tàu | đầu | Chặng Trái Đất đạt 25% |
| `goggles` | Kính bảo hộ | mặt | Đạt cấp 3 |
| `backpack` | Ba lô dụng cụ | lưng | Chơi 10 game khác nhau |
| `beanie` | Mũ len | đầu | Chuỗi 7 ngày chơi |
| `helmet` | Mũ phi hành gia | đầu | Xong chặng 1 |
| `headband` | Băng đô kỷ lục | đầu | Phá 5 kỷ lục của chính mình |
| `scarf-winter` | Khăn len đỏ | cổ | **Mùa Giáng Sinh 2026**: xong 1 chặng (tới 31/12). **Lỡ mùa:** đạt cấp 4, bất cứ lúc nào |
| `sunglasses` | Kính lọc nắng | mặt | Xong chặng 10 |
| `parka` | Áo phao | cổ | Xong chặng 9 |

Mũ len có chỗ cho hai tai; mũ phi hành gia bao trọn đầu. Vì cả hai cùng ô "đầu" nên không bao giờ chồng nhau (học từ `hides` của DiceBear).

### 3.4 Sơn và nhãn dán (dùng cho cả tàu, xe, xe ủi)

| id | Tên | Cách nhận |
|---|---|---|
| `paint-classic` | Màu gốc (thân kem, mũi cam, dải xanh như tàu brand book) | Có sẵn |
| `paint-sunset` | Cam hoàng hôn | Đạt cấp 2 |
| `paint-night` | Đêm sao | Chuỗi 3 ngày |
| `paint-snow` | Tuyết xanh | Chơi 10 lượt Xe ủi tuyết |
| `decal-star` | Ngôi sao Chip | Có sẵn |
| `decal-earth` | Trái Đất | Xong chặng 1 |
| `decal-boot` | Dấu giày Mặt Trăng | Xong chặng 2 |
| `decal-rings` | Vành đai Sao Thổ | Xong chặng 7 |
| `decal-blossom` | Hoa mai | **Tết 2027**: 10 ngày thử thách (tới 20/02/2027). **Lỡ mùa:** chuỗi 14 ngày |

Sơn chỉ là hai màu, thân và viền (học từ livery của OpenTTD): thêm màu không cần vẽ thêm.

### 3.5 Đồ trưng bày (kệ của Chip)

| id | Tên | Cách nhận |
|---|---|---|
| `shelf-globe` | Quả địa cầu | Đạt cấp 2 |
| `shelf-moon-rock` | Mẫu đá Mặt Trăng (bản đúc) | Xong chặng 2 |
| `shelf-trophy` | Cúp kỷ lục | Phá 20 kỷ lục của chính mình |

Đồ trưng bày và bộ phận tàu **không cần chọn**: có là hiện, như hiện vật trong bảo tàng.

## 4. Mô hình dữ liệu

### 4.1 Danh mục tĩnh trong code

- **Kiểu dữ liệu:** `ItemDef { id, kind, slot?, layer?, strap?, fits?, unlock, stage?, colors?, artPending?, signature? }`.
- **Không có trường giá, độ hiếm, xác suất.** Test chỉ cho phép đúng các trường trên.
- **Điều kiện mở** là một kiểu `Unlock`:
  - `start`, `level`, `stagePercent`, `stageDone`, `streak`, `games`, `bests`, `gameRounds`;
  - `season`, luôn kèm `until` (ngày hết mùa) và `later` (đường nhận lại).
- **id không bao giờ đổi.** Nếu buộc phải đổi, bản đọc cũ gặp id lạ thì quay về mặc định, không lỗi.

### 4.2 Quyền sở hữu: tính lại, không lưu

`src/lib/chip-items/unlock.ts`:
- `ownedIds(facts)`: tập món đã có;
- `progressOf(item, facts)`: `have/need` cho thanh tiến độ;
- `activeUnlock`: điều kiện đang hiện; hết mùa thì hiện đường `later`.

`facts` lấy từ các số **đã có**:

| Số | Nguồn |
|---|---|
| cấp | `totalXp` qua `levelForXp` |
| chặng xong, % chặng | `GET /api/journey`; cho nhóm là `/api/journey/group/[id]` |
| chuỗi dài nhất, số game khác nhau, số kỷ lục | `GET /api/player/me` (`longestStreak`, `stats.gamesPlayed`, `stats.personalBests`) |
| số mùa | `stats.loveSeasonChapters`, `stats.tet2027Days` |
| lượt Xe ủi tuyết | `gameStats` trên máy (IndexedDB) |

### 4.3 Đang mặc gì: IndexedDB và outbox

- **Lưu:** `Loadout = { vehicle, head, face, neck, back, paint, decal }`, nằm ở IndexedDB `meta`, khoá `chipLoadout:<playerId>`.
- **Đồng bộ:** mỗi lần đổi gửi sự kiện outbox `track` tên `chip_loadout`, props là bảy ô. Đi đúng đường đồng bộ hiện có, không cần bảng mới.
- **Ô luôn có món:** phương tiện, cổ (khăn), sơn, nhãn. **Ô được để trống:** đầu, mặt, lưng.

### 4.4 Chống tự cấp vật phẩm (kiểm phía server)

- **Không có gì để tự cấp.** Không có bảng "đã có món X". Món suy ra từ XP, chặng, chuỗi, kỷ lục, mà các số này máy chủ đã tự tính và đã khoá bằng RLS, trigger ở các tính năng trước.
- **Mọi lần đọc loadout đi qua `cleanLoadout(raw, owned)`:** bỏ id lạ, món sai ô, món chưa có. Máy chủ làm vậy trước khi hiện đồ của ai đó cho người khác (hồ sơ, ảnh chia sẻ, nhóm), với `owned` tính từ số liệu trên máy chủ. Sửa IndexedDB hay gửi sự kiện giả chỉ làm đổi **chính trang của mình**; người khác vẫn thấy đúng.
- **Một ngoại lệ nhỏ:** lượt Xe ủi tuyết đang đọc từ máy (bản thử). Khi đưa lên hồ sơ, máy chủ đọc `PlayerGameStat.rounds` của game đó (đã có sẵn).

### 4.5 Có cần bảng DB không?

**Không, ở bản này.** Chỉ cần khi chủ dự án muốn một trong hai việc dưới (mục 7):
- **Người khác thấy đồ của mình trên mọi máy**, kể cả khi mình chưa mở trang trên máy đó. Cần đọc loadout mới nhất ở máy chủ: một cột `jsonb` trên bảng người chơi, hoặc đọc sự kiện `chip_loadout` cuối cùng.
- **Nhóm Gia đình chọn sơn chung** cho tàu nhóm.

Khi đó gom **một migration**, test PGlite, phiên PM xin duyệt. **PR này không có SQL.**

### 4.6 Lớp vẽ

Học từ DiceBear và Open Peeps.

**Chip**
- Mọi lớp phụ kiện dùng cùng khung `6 0 196 206` với `docs/brand/chip-fox/chip-toan-than.svg`, nên nhiều thẻ `<img>` chồng trong một ô vuông là khớp.
- Thứ tự: `back` (ba lô) → `base` (Chip, chép nguyên file của PR #187) → `strap` (quai ba lô) → `neck` → `face` → `head`.

**9KShip, 9KCar, 9KPlow**
- Vẽ trong hệ toạ độ `0 0 200 240`, mặt đất y 206. Mỗi xe cắt theo khung riêng (`VEHICLE.box`): 9KShip `-6 -8 212 236`, 9KCar `8 54 184 172`, 9KPlow `2 54 200 172`.
- Thứ tự lớp của 9KShip: món sau thân → tàu (hoặc tàu đang đóng) → món trước thân → nhãn dán.

**Tải trang**
- Hình là file tĩnh, không phải JS, nên không làm nặng gói tải trang.
- Mỗi file 0,3–10 kB. Cả bộ 83 file khoảng 282 kB, nhưng trang chỉ tải hình đang hiện (một xe, một màu, các món đã lắp).

## 5. Hiện ở đâu

### 5.1 Garage của Chip: `/chip/garage` (bản thử đã làm)

**Điện thoại 390×844**, một cột:
1. Tiêu đề, một dòng giới thiệu, số món "x/38".
2. **Sân khấu**: Chip (trái) và phương tiện (phải) với đồ đang chọn, kệ trưng bày, dòng "Đang xem thử".
3. Bốn tab: Chip · 9KShip · Xe · Kệ trưng bày.
4. Lưới 2 cột. Mỗi ô có hình, nhãn trạng thái, tên, rồi:
   - món đã có: mô tả;
   - món chưa có: điều kiện, thanh tiến độ, đường nhận lại.
5. Khối "không hộp quà, không bán bằng tiền", nút "Mở Hành trình" và "Chơi game".

**Laptop 1440×900:**
- Sân khấu 32rem bên trái, dính khi cuộn (ngắn hơn màn hình). Lưới 4 cột bên phải (5 cột từ 1536).
- Không có dải trống hai bên.

**Cách dùng:**
- Bấm món đã có: mặc vào hoặc cởi ra.
- Bấm món chưa có: **xem thử** trên Chip hoặc tàu, kèm điều kiện. Không có nút mua; xem thử không đòi gì.
- Ô đang dùng có viền xanh và nhãn "Đang dùng". Ô chưa có có 🔒 và hình xám.

### 5.2 Thẻ Hành trình (trang chủ và `/journey`)

**Đã làm (lối vào):** nút "Garage" (cao 44 px) ở cuối thẻ Hành trình trang chủ, đứng cạnh link Hành trình (hai link riêng, không lồng nhau). Ở `/chip` có thêm một thẻ "Garage của Chip" dưới điện thoại của Chip. Không có mục trên menu chính (mục 7 câu 6). **Cập nhật 20/12/2026:** chủ dự án yêu cầu Chip có menu riêng; Garage là một mục con của Chip trong menu chính và một tab trên các trang `/chip/*` (`61-menu-cua-chip.md`).

Việc sau, cùng bước 4 của tài liệu 41.
- Hình tàu trên thẻ lấy bộ phận đã lắp (`fittedParts(facts)`) và sơn, nhãn đang chọn.
- Khi xong chặng, khoảnh khắc H3 thêm một dòng "Tàu lắp thêm: Chân đáp lò xo" kèm hình món.
- 390: hình tàu 56 px như thẻ hiện tại. 1440: 96 px.

### 5.3 Hồ sơ người chơi (`/user/[username]`)

Việc sau.
- Một ô "Chip của tôi": Chip với đồ đang mặc, phương tiện, 3 đồ trưng bày, và "x/38 món".
- Máy chủ dựng bằng `cleanLoadout` với số liệu của chính người đó.
- Hồ sơ mặc định riêng tư (A7), nên ô này chỉ hiện khi hồ sơ công khai.
- 390: ô cao 200 px dưới tên. 1440: nằm ở cột phụ.

### 5.4 Ảnh chia sẻ (OG 1200×630)

Việc sau.
- Ảnh "đã tới Mặt Trăng" dùng Chip với đồ đang mặc, đứng cạnh 9KShip có bộ phận đã lắp. Dựng ở máy chủ từ cùng các file SVG.
- Không ghi tên thật, không email.

### 5.5 Nhóm Gia đình: một 9KShip chung

Việc sau.
- Bộ phận tàu nhóm tính bằng `fittedParts(factsFrom(null, groupJourney, {}, today))`: theo chặng **của nhóm**, không theo từng người.
- Trên trang nhóm (`/friends/[id]`), sân khấu hiện tàu chung với các bộ phận đó.
- Sơn tàu nhóm (chủ dự án duyệt, mục 7 câu 5): **một màu chung**; người tạo nhóm đổi, thành viên khác đề xuất. Cần lưu ở máy chủ (mục 4.5), gom vào đợt SQL giai đoạn 2. Trước đó tàu nhóm dùng sơn và nhãn mặc định.
- 390: dưới hành tinh. 1440: cạnh hành tinh, trong phần "sân khấu".

## 6. So với màn tuỳ biến của game top (tự đánh giá)

So với Fortnite Locker, Rocket League Garage và Mario Kart 8 (chọn bộ phận):

**Đạt**
- Xem trước lớn, đổi tức thì.
- Biết chính xác điều kiện và tiến độ (hơn Fortnite ở chỗ không có món nào chỉ mua được).
- Xem thử món chưa có.
- Không cuộn ngang; nút ≥ 44 px.
- Chế độ tối.
- Không gọi mạng ra ngoài.

**Chưa bằng**
- Chưa có hoạt ảnh khi mặc (Rocket League quay xe 360°). Nên thêm: Chip nhún và lấp lánh khi đổi đồ, tôn trọng giảm chuyển động.
- Chưa có lọc "đã có / chưa có" và sắp theo "sắp mở". Với 38 món chưa cần; trên 60 món thì nên thêm.

Ảnh chụp: `docs/brand/chip-items/garage-*.png`. Bảng duyệt hình: `docs/brand/chip-items/board-{sang,toi}.png`.

## 7. Chủ dự án đã quyết (19/12/2026)

Chủ dự án trả lời nguyên văn: **"Duyệt cả 6"**, theo đề xuất của PM cho sáu câu hỏi dưới.

| # | Câu hỏi | Quyết định |
|---|---|---|
| 1 | Danh mục 38 món và điều kiện nhận | Giữ như PR này (mục 3). |
| 2 | Đồ mùa bị lỡ | Vẫn nhận lại được bằng đường khác: khăn len đỏ ở **cấp 4**, hoa mai ở **chuỗi 14 ngày**. Như đang làm. |
| 3 | Tên trang | **"Garage của Chip"**, đường dẫn `/chip/garage`. |
| 4 | Hiện đồ Chip trên hồ sơ và ảnh chia sẻ | **Chưa làm, để sau.** Migration lưu loadout ở máy chủ sẽ gom vào đợt SQL giai đoạn 2. Bây giờ **không viết migration**. Mục 5.3, 5.4 là việc sau. |
| 5 | Sơn tàu Gia đình | Tàu Gia đình dùng **chung một màu sơn**. **Người tạo nhóm được đổi**; thành viên khác chỉ được **đề xuất** màu. Chỉ ghi quy tắc này ở đây; làm mã khi có tàu Gia đình (mục 5.5). |
| 6 | Lối vào trang | Một **thẻ ở `/chip`** và một **nút "Garage" trên thẻ Hành trình** ở trang chủ. **Không** thêm vào menu chính. Đủ 12 ngôn ngữ. Đã làm trong PR này. |

Bảng món lắp theo chặng ở mục 3.2 là bảng chuẩn (PM chốt cùng ngày); tài liệu 41 chỉnh theo.

## 8. Tệp

| Tệp | Nội dung |
|---|---|
| `src/lib/chip-items/catalog.ts` | Danh mục |
| `src/lib/chip-items/unlock.ts` | Sở hữu, tiến độ, loadout |
| `src/lib/chip-items/facts.ts` | Lấy số liệu |
| `src/app/chip/garage/` | Trang, chữ 12 ngôn ngữ |
| `tools/brand/chip-items/make.cjs`, `board.cjs` | Vẽ hình. Chạy `node tools/brand/chip-items/make.cjs --board` |
| `public/brand/chip-items/` | 83 file SVG: phụ kiện Chip, Chip chép nguyên từ PR #187, ba xe × 4 màu sơn, tàu đang đóng, 9 món lắp (PR #195) |
| `tools/brand/9kship/ships.cjs` | Vẽ 9KShip, 9KCar, 9KPlow và 9 món (PR #195) |
| `tools/screens/garage-shots.cjs` | Chụp `garage-*.png` với người chơi giả, không mạng |
| `tests/player/chip-items.test.ts` | 16 test |
| `tools/perf/budget.mjs` | Thêm `/chip/garage/page` 175 kB |
| `tests/mobile/helpers.mjs` | Thêm `/chip/garage` vào `PAGES` |
| `src/components/chip/garage-entry.tsx`, `src/app/chip/page.tsx` | Thẻ lối vào ở `/chip` |
| `src/components/journey/hub/home-card.tsx` | Nút "Garage" trên thẻ Hành trình |
| `src/constants/i18n/*.ts` | 5 khoá mới (`garage.homeCard`, `garage.homeCardLabel`, `chip.garage.*`) × 12 ngôn ngữ |

## 9. Cập nhật 22/12/2026: ba món của Bộ khởi hành 9KShip (tài liệu 75, chờ duyệt ảnh)

Thêm `scarf-voyage` (khăn hành trình, cổ), `decal-ship` (nhãn 9KShip) và `shelf-logbook` (sổ tay hành trình, đồ trưng bày); danh mục nay 41 món. Điều kiện mới `asks`: xong 3 việc Chip nhờ, đếm lại từ số ngày xong thử thách và số mốc Hành trình. Vẫn không giá, không ngẫu nhiên, đã có thì không mất.

## 10. Cập nhật 24/12/2026: tô màu từng món

Người chơi tự tô 32 món theo vùng (trừ khăn xanh của Chip), miễn phí, 16 màu có sẵn từ đầu. Màu nằm trên bốn lớp sơn, không đổi danh mục hay điều kiện nhận. Chi tiết: [`139-to-mau-vat-pham-chip.md`](139-to-mau-vat-pham-chip.md).
