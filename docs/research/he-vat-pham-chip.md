# Nghiên cứu: hệ vật phẩm cho Chíp (19/12/2026)

Mục đích: học cách các game và engine mã nguồn mở mô hình hoá vật phẩm, kho đồ, trang bị và ngoại hình nhiều lớp, cùng cách các game lớn làm đồ trang trí công bằng. Kết quả dùng cho thiết kế ở [`docs/nghiep-vu/44-he-vat-pham-chip.md`](../nghiep-vu/44-he-vat-pham-chip.md).

## Cách kiểm giấy phép

- Đọc **file giấy phép thật** trên nhánh mặc định của từng repo, ngày 19/12/2026: tải thẳng từ raw.githubusercontent.com hoặc clone nông (Veloren clone từ gitlab.com).
- API giấy phép của GitHub bị chặn trong phiên này nên không dùng.
- Trang openpeeps.com và avataaars.com không mở được. Với hai trang này chỉ ghi điều đọc gián tiếp, có đánh dấu.
- Luật của dự án (`docs/quy-tac/05`, mục Giấy phép):
  - Chỉ đưa vào dự án mã và hình có giấy phép MIT, Apache-2.0, BSD, zlib, CC0.
  - GPL, LGPL, CC-BY-SA chỉ để học ý tưởng.
  - Không lấy gì từ repo không có file LICENSE.

**Không có dòng mã hay hình nào trong bản này được chép từ các dự án dưới đây.** Mọi hình do `tools/brand/chip-items/make.cjs` vẽ mới bằng mã; Chíp lấy nguyên từ bản vẽ của PR #187.

## A. Dự án mã nguồn mở

| # | Dự án | Giấy phép (đọc từ file) | Dùng được mã? |
|---|---|---|---|
| 1 | [GLoot](https://github.com/peter-kish/gloot) (Godot) | `LICENSE`: **MIT**, © 2022 Peter Kish | Được, nhưng không cần |
| 2 | [Luanti (Minetest)](https://github.com/luanti-org/luanti) | `LICENSE.txt`: mã **LGPL-2.1-or-later**; hình và tiếng **CC BY-SA 3.0** (vài ngoại lệ) | Chỉ học ý tưởng |
| 3 | [Veloren](https://gitlab.com/veloren/veloren) | `LICENSE`: **GPL-3.0**. Hình lẫn nhiều giấy phép, có file **CC BY-NC-SA 4.0** (cấm thương mại), xem `assets/credits.ron` | Chỉ học ý tưởng |
| 4 | [OpenTTD](https://github.com/OpenTTD/OpenTTD) | `COPYING.md`: **GPL-2.0-only**. Hình (OpenGFX) tải riêng, chưa kiểm | Chỉ học ý tưởng |
| 5 | [Cataclysm: DDA](https://github.com/CleverRaven/Cataclysm-DDA) | `LICENSE.txt`: **CC BY-SA 3.0** cho cả mã lẫn dữ liệu | Chỉ học ý tưởng |
| 6 | [Mindustry](https://github.com/Anuken/Mindustry) | `LICENSE`: **GPL-3.0** | Chỉ học ý tưởng |
| 7 | [DiceBear](https://github.com/dicebear/dicebear) | `LICENSE`: **MIT**, © 2026 Florian Körner. **Hình mỗi kiểu có giấy phép riêng**: CC0 (các kiểu của DiceBear, lorelei, open-peeps, notionists), CC BY 4.0 (adventurer, big-smile, micah…), điều khoản riêng không phải SPDX (avataaars, bottts) | Mã được; hình tuỳ kiểu |
| 8 | [Open Peeps](https://www.openpeeps.com) (Pablo Stanley) | **Chưa kiểm trực tiếp** (trang bị chặn). Siêu dữ liệu của DiceBear ghi **CC0 1.0** | Chỉ học cách chia phần |
| 9 | [Inventory System](https://github.com/expressobits/inventory-system) (Godot, C++) | `LICENSE`: **MIT**, © 2023 Expresso Bits | Được, nhưng không cần |
| 10 | [avataaars](https://github.com/fangpenlin/avataaars) | `LICENSE`: **MIT** (mã). Hình gốc của Pablo Stanley theo điều khoản riêng, **chưa kiểm** | Chỉ học |

### Học được gì

**1. GLoot (MIT)**
- **Định nghĩa và bản thể tách nhau.** Định nghĩa vật phẩm nằm trong một cây "prototype" JSON, có kế thừa (`inherits`). Bản thể chỉ giữ id của định nghĩa và những thuộc tính khác định nghĩa (`addons/gloot/core/inventory_item.gd`).
  - Ta làm: danh mục tĩnh trong code. Người chơi không có "bản thể" nào được lưu, vì đồ trang trí không có thuộc tính riêng từng chiếc.
- **Ràng buộc là đối tượng riêng gắn vào kho:** `GridConstraint`, `WeightConstraint`, `ItemCountConstraint`.
- **`ItemSlot` giữ đúng một món** (`docs/item_slot.md`). Lọc theo loại ô thì tự làm thêm.
  - Ta làm: mỗi món có đúng một `slot`, kiểm bằng `toggleItem` và `cleanLoadout`.

**2. Luanti (LGPL, chỉ học)**
- **Nhóm là nhãn có số** (`groups = {crumbly=3}`, `doc/lua_api.md` mục Groups): engine và mod khác dùng được món mà không cần biết nó là gì.
- **Bản thể rất gọn:** "itemstring" `<tên> [số lượng] [độ mòn] [metadata]`. Mọi hành vi nằm trong định nghĩa.
- **`register_alias`:** đổi tên món mà dữ liệu cũ vẫn đọc được.
  - Ta làm: id không bao giờ đổi. Nếu buộc phải đổi, `cleanLoadout` bỏ id lạ và trả về mặc định, không lỗi.

**3. Veloren (GPL-3.0, chỉ học)**
- **`ItemDef` và `Item` tách nhau.** Định nghĩa dùng chung qua `Arc`; bản thể chỉ có số lượng và id (`common/src/comp/inventory/item/mod.rs`).
- **Ô trang bị có kiểu.** `EquipSlot::can_hold(item_kind)` (`common/src/comp/inventory/slot.rs`).
- **Ngoại hình tách khỏi dữ liệu.** Một manifest riêng nối id vật phẩm với mô hình và độ lệch (`assets/voxygen/voxel/humanoid_glider_manifest.ron`).
  - Ta làm: danh mục không chứa hình; hình nằm ở `public/brand/chip-items/<id>.svg` theo quy ước tên.
- **Bài học giấy phép:** hình của Veloren lẫn cả loại "cấm thương mại". Không bao giờ lấy hình chỉ vì repo "là mã nguồn mở".

**4. OpenTTD (GPL-2.0, chỉ học)**
- **Livery chỉ là dữ liệu màu.** `struct Livery { colour1, colour2 }` (`src/livery.h`) tô lại một hình có sẵn: rất nhiều kiểu sơn mà không cần vẽ thêm.
  - Ta làm: món sơn chỉ là hai màu (`colors: [thân, viền]`).
- **Chuỗi dự phòng.** Livery của nhóm → nhóm cha → công ty → mặc định (`GetEngineLivery`, `src/vehicle.cpp`).
  - Ta làm: ô trống hay món không hợp lệ quay về `DEFAULT_LOADOUT`.
- **Mở theo mốc và lưu theo từng chủ:** `EngineInfo.base_intro`, `company_avail`.
  - Ta làm: bộ phận tàu mở theo chặng Hành trình.

**5. Cataclysm: DDA (CC BY-SA 3.0, chỉ học)**
- **Thứ tự lớp áo và xung đột là dữ liệu.** `PERSONAL`, `SKINTIGHT`, `NORMAL`, `WAIST`, `OUTER`…; cờ `OVERSIZE` cấm mặc gì đè lên (`doc/JSON/ITEM.md`).
  - Ta làm: `LAYER_ORDER = back, base, strap, neck, face, head`.
- **`copy-from` có `relative`, `extend`, `delete`.** Chính dự án khuyên đừng lạm dụng kế thừa (`doc/JSON/JSON_INHERITANCE.md`).
  - Ta làm: danh mục phẳng, không kế thừa. 38 món đọc là hiểu.

**6. Mindustry (GPL-3.0, chỉ học)**
- **Cây công nghệ viết trong code:** `TechTree.node(content, requirements, objectives)`. Mục tiêu có kiểu `SectorComplete`, `OnPlanet`… (`core/src/mindustry/game/Objectives.java`).
  - Ta làm: kiểu `Unlock` có `stageDone`, `level`, `streak`…
- **Mọi thứ mở được có chung một gốc** (`UnlockableContent`), có cờ `alwaysUnlocked`.
  - Ta làm: `{ kind: 'start' }` cho bốn món có sẵn.
- **Tiến độ hiện từng phần.**
  - Ta làm: `progressOf` trả `have/need` để vẽ thanh tiến độ.

**7. DiceBear (MIT mã; hình tuỳ kiểu)**
- **Kiểu ảnh là JSON khai báo các phần;** thứ tự trong cây là thứ tự vẽ.
- **Mỗi biến thể có nhãn** (`headwear:cap`) và có thể **`hides`** một phần khác (khăn che râu). Không cho ẩn dây chuyền.
  - Ta làm: một ô `head` cho mọi loại mũ, nên mũ phi hành gia và mũ len không bao giờ chồng nhau.
- **Bài học giấy phép:** cùng một thư viện MIT nhưng nhiều kiểu hình là CC BY 4.0 (phải ghi tên) hoặc điều khoản riêng.

**8. Open Peeps (CC0 theo DiceBear, chưa kiểm trực tiếp)**
- **Chia người thành vài phần đổi được:** thân, đầu, nét mặt, râu, khẩu trang, phụ kiện; mỗi phần nhiều biến thể; phụ kiện có xác suất thấp.
  - Ta làm: giữ ý **chia phần**, bỏ **xác suất**. Người chơi tự chọn, không có gì ngẫu nhiên.

**9. Inventory System của expressobits (MIT)**
- **`ItemDefinition` có `categories` và `properties`; `ItemStack` chỉ có `item_id`, `amount`.**
- **Thuộc tính riêng từng chiếc chỉ cho phép khi `max_stack = 1`.**
  - Ta làm: đồ trang trí của Chíp không chồng, không có thuộc tính riêng nên không cần bản thể.

**10. avataaars (MIT mã)**
- **Ngoại hình là một bộ props, mỗi prop chọn một giá trị** (`topType`, `accessoriesType`…).
  - Ta làm: kiểu `Loadout` = một id cho mỗi ô.
- **Điểm yếu:** phụ kiện nằm lồng trong phần "tóc/mũ", nên hai phần dính nhau. Cách của DiceBear (các phần phẳng, có `hides`) sạch hơn; ta theo DiceBear.

## B. Đồ trang trí công bằng ở game lớn

Nguồn đọc qua kết quả tìm kiếm, chưa mở trang gốc; xem liên kết để kiểm lại.

| Game hay luật | Họ làm gì | Ta học gì |
|---|---|---|
| **Fortnite** ([Epic help](https://www.epicgames.com/help/c-202300000001636/c-202300000001721/do-fortnite-outfits-provide-a-gameplay-advantage-a202300000085778)) | Ghi rõ "chỉ để trang trí, không lợi thế". Đồ trông to hơn vẫn cùng vùng va chạm. | Ghi một dòng "chỉ để trang trí" ngay trên trang. Không món nào đổi điểm hay tầm nhìn trong game. |
| **Rocket League 2019** ([PC Gamer](https://www.pcgamer.com/heres-what-will-replace-loot-boxes-in-rocket-league)) | Bỏ rương ngẫu nhiên trả tiền, thay bằng "Blueprint": biết chính xác món sẽ nhận trước khi bỏ công. | Mỗi ô hiện **đúng điều kiện và tiến độ**. Người chơi biết trước sẽ nhận gì. |
| **Apple 3.1.1 (2017), Google Play (2019)** ([PC Gamer](https://www.pcgamer.com/apple-now-requires-app-store-games-to-disclose-loot-box-odds/), [Fenwick](https://fenwick.com/insights/publications/google-play-now-requires-disclosure-of-loot-box-odds)) | Bắt công bố tỉ lệ nếu bán đồ ngẫu nhiên. | Với trang cho trẻ em, cách đơn giản nhất là **không có tỉ lệ nào để công bố**. |
| **Bỉ 2018** ([PC Gamer](https://www.pcgamer.com/belgiums-gambling-commission-rules-against-loot-boxes-in-overwatch-fifa-18-and-csgo/)) | Hộp quà trả tiền trong Overwatch, FIFA 18, CS:GO bị coi là cờ bạc. | Không bao giờ kết hợp "may rủi + có giá trị". Luật A2 của ta đã cấm. |
| **Animal Crossing: New Horizons, bảo tàng** ([Nookipedia](https://nookipedia.com/wiki/Museum)) | Mỗi món tặng một lần, bảo tàng mở thêm phòng theo mốc. | **Kệ trưng bày** của Chíp lớn dần theo công sức, không mua được. |
| **Old School RuneScape, Collection Log** ([OSRS Wiki](https://oldschool.runescape.wiki/w/Collection_log)) | Sổ ghi mọi món đã có, kèm hạng theo số món. | Đếm "x/38 món" ở đầu trang. Không xếp hạng ai hơn ai. |
| **Splatoon** ([Inkipedia](https://splatoonwiki.org/wiki/Gear_ability)) | Ba ô cố định: mũ, áo, giày. | Số ô ít và cố định (đầu, mặt, cổ, lưng). Bỏ chỉ số, chỉ giữ ngoại hình. |
| **Mario Kart 8 Deluxe** ([MarioWiki](https://mariowiki.com/Mario_Kart_8_Deluxe_in-game_statistics)) | Xe ghép từ thân, bánh, cánh. | Tàu 9KShip ghép từ bộ phận. Ở ta, **bộ phận không có chỉ số**. |

## C. Những gì chưa kiểm được

- Giấy phép Open Peeps và điều khoản hình avataaars: chỉ có thông tin gián tiếp.
- Veloren và Mindustry: GPL-3.0 "only" hay "or-later" chưa xác định (không ảnh hưởng: ta không dùng mã của họ).
- Giấy phép OpenGFX/OpenSFX của OpenTTD.
- Phần B đọc qua đoạn trích kết quả tìm kiếm.

## D. Năm đến tám dự án đáng học nhất

1. **DiceBear** (MIT; hình tuỳ kiểu): chia lớp, nhãn, `hides`.
2. **Veloren** (GPL-3.0, chỉ học): `ItemDef` tách `Item`, ô trang bị có kiểu, manifest ngoại hình riêng.
3. **OpenTTD** (GPL-2.0, chỉ học): sơn chỉ là hai màu, chuỗi dự phòng.
4. **Mindustry** (GPL-3.0, chỉ học): mở khoá bằng mục tiêu, `alwaysUnlocked`, tiến độ từng phần.
5. **Cataclysm: DDA** (CC BY-SA 3.0, chỉ học): thứ tự lớp áo và xung đột là dữ liệu.
6. **GLoot** (MIT): cây prototype, `ItemSlot` một món.
7. **Luanti** (LGPL-2.1+, chỉ học): nhóm là nhãn, bí danh khi đổi tên.
8. **Open Peeps** (CC0 theo DiceBear): chia người thành phần đổi được.
