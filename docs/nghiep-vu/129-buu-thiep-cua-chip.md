# 129 · Bưu thiếp của Chip (đã duyệt, chờ người đọc lại dữ kiện)

Ngày: 24/12/2026. Trạng thái: chủ dự án đã duyệt **hướng đi, phong cách hình, 12 nơi và cả sáu câu ở mục 8** (24/12/2026). Dữ kiện đã đối chiếu với văn bản gốc, còn hai câu về Đồng Văn thiếu nguồn gốc chính thức ([129b](129b-kiem-chung-buu-thiep.md)); chữ chưa lên web khi chưa có người đọc lại. Chưa có mã tính năng, chưa có migration.

**Ý chính:** Chip đi tới những nơi có thật trên Trái Đất và gửi về một bưu thiếp. Người chơi mở bưu thiếp bằng cách chơi game. Mỗi tấm có một hình Chip ở nơi đó, 2–3 dòng kiến thức có nguồn, và gửi được cho bạn bè, người thân.

## 1. Vì sao làm, nối vào tài liệu 45 ở đâu

- **Thêm lý do để chơi tiếp mà không ép.** Nhà của Chip hiện có việc nhỏ mỗi ngày và Chip lớn theo chặng. Chặng Trái Đất cần 1.500 XP, tức 25 ngày tới 2,5 tháng (tài liệu 23, mục 5). Bưu thiếp chia quãng dài đó thành các mốc nhỏ.
- **Đúng lớp "học qua Chip"** (luật P8): kiến thức chỉ hiện ngoài lúc chơi, không câu đố, không chấm điểm.
- **Có thứ đẹp để gửi.** Việc "Chụp ảnh" trong tài liệu 45 (mục 2.2) mới có trong thiết kế, chưa có trong mã. Bưu thiếp dùng cùng đường chia sẻ `src/lib/share`.

| Tài liệu 45 | Bưu thiếp nối vào thế nào |
| --- | --- |
| Mục 2.1, từ game sang Chip | Thêm một phản ứng: tới mốc thì Chip gửi về một bưu thiếp. |
| Mục 2.2, Chụp ảnh | Khối "Bưu thiếp" đặt ở chỗ dành cho Chụp ảnh. Khi làm Chụp ảnh thì hai mục đứng cạnh nhau. |
| Mục 4, Chip lớn lên | Dùng chung số liệu: chặng Hành trình và cấp bậc. |
| Mục 7, luật cứng | Giữ nguyên toàn bộ, gồm "ẩn được Chip" và "không thông báo đẩy về Chip". |
| Mục 13, Chip đi cùng ngoài đời | **Không phải** tính năng vị trí. Không GPS, không bản đồ, không mời người chơi tới nơi trong tranh. |

Đây là một mục của Nhà của Chip, không phải game mới (P1). Không hiện khi đang chơi (P2).

## 2. Bộ đầu: 12 bưu thiếp

### 2.1 Nơi và điều kiện mở

Sáu nơi ở Việt Nam, sáu nơi trên thế giới. Mỗi tấm có **đúng một** điều kiện, không trùng nhau, xếp từ dễ tới khó.

| Số | Nơi | Slug | Điều kiện mở | Tư thế Chip |
| --- | --- | --- | --- | --- |
| 1 | Vịnh Hạ Long | `ha-long-bay` | Xong 1 thử thách ngày | Vẫy tay |
| 2 | Phố cổ Hội An | `hoi-an` | Lên cấp 2 (100 XP) | Toàn thân |
| 3 | Ruộng bậc thang Mù Cang Chải | `mu-cang-chai` | Đi được 25% chặng Trái Đất | Chỉ đường |
| 4 | Đồng bằng sông Cửu Long | `mekong-delta` | Xong thử thách ngày ở 3 ngày bất kỳ | Chân dung |
| 5 | Rạn san hô Great Barrier, Úc | `great-barrier-reef` | Lên cấp 3 (400 XP) | Toàn thân |
| 6 | Phong Nha – Kẻ Bàng | `phong-nha` | Đi được 50% chặng Trái Đất | Suy nghĩ |
| 7 | Đồng cỏ Serengeti, Tanzania | `serengeti` | Xong thử thách ngày ở 7 ngày bất kỳ | Ngủ |
| 8 | Cao nguyên đá Đồng Văn | `dong-van` | Đi được 75% chặng Trái Đất | Vui mừng |
| 9 | Hẻm núi Grand Canyon, Hoa Kỳ | `grand-canyon` | Lên cấp 4 (1.225 XP) | Vẫy tay |
| 10 | Rừng ngập Amazon, Brazil | `amazon` | Xong thử thách ngày ở 15 ngày bất kỳ | Chân dung |
| 11 | Sông băng Vatnajökull, Iceland | `vatnajokull` | Xong chặng Trái Đất | Vui mừng |
| 12 | Biển Wadden (Hà Lan, Đức, Đan Mạch) | `wadden-sea` | Xong chặng Mặt Trăng | Chỉ đường |

- **Nối với Hành trình:** 11 tấm đi cùng chặng Trái Đất. Tấm 12 gắn với chặng Mặt Trăng vì thuỷ triều ở Biển Wadden chủ yếu do Mặt Trăng.
- **Mốc 25%, 50%, 75%** trùng mốc đóng tàu 9KShip trong Garage. Hiện chỉ hai chặng đã phát hành (`RELEASED_UP_TO = 2`), nên không tấm nào đòi chặng 3 trở đi.
- "Ngày bất kỳ" nghĩa là không cần liền nhau. Không có chuỗi ngày.
- Thêm bộ mới khi mở chặng Sao Hỏa, chọn nơi trên Trái Đất giống bề mặt của chặng đó.

### 2.2 Dữ kiện và nguồn

> **Đã đối chiếu với văn bản gốc ngày 24/12/2026**, xem từng câu ở [tài liệu 129b](129b-kiem-chung-buu-thiep.md): 26 câu khớp, 4 câu đã sửa. Hai câu về Đồng Văn đã đổi sang cách nói chung hơn (chủ dự án duyệt 25/12/2026), **còn thiếu nguồn gốc chính thức**. Vẫn cần người đọc lại trước khi chữ lên web.

| Số | Câu cho người chơi (bản nháp) | Nguồn |
| --- | --- | --- |
| 1 | Vịnh Hạ Long và quần đảo Cát Bà có 1.133 đảo lớn nhỏ. · Nhiều đảo là những cột đá vôi nhô lên từ mặt biển. · Năm 2023, UNESCO mở rộng khu di sản để gồm cả quần đảo Cát Bà. | [UNESCO, kỳ họp 45](https://whc.unesco.org/archive/2023/whc23-45com-19-en.pdf), [Bộ VHTTDL](https://bvhttdl.gov.vn/vinh-ha-long-va-quan-dao-cat-ba-duoc-unesco-cong-nhan-la-di-san-the-gioi-20230916222854897.htm) |
| 2 | Từ thế kỷ 15 tới 19, đây là một thương cảng nhỏ buôn bán với nhiều nước. · Mặt nhà quay ra phố để đón khách, lưng nhà mở ra sông để bốc dỡ hàng. | [UNESCO 2014](https://whc.unesco.org/archive/2014/whc14-38com-8E-en.pdf) |
| 3 | Người Mông dẫn nước suối vào thửa cao nhất rồi cho chảy tràn xuống các thửa thấp. · Bậc thang làm nước chảy chậm lại, nhờ đó đất dốc bớt bị xói mòn. · Nơi đây là di tích quốc gia đặc biệt từ cuối năm 2019. | [Bộ VHTTDL](https://bvhttdl.gov.vn/di-tich-quoc-gia-dac-biet-ruong-bac-thang-mu-cang-chai-net-van-hoa-dac-sac-vung-cao-20251111103405198.htm), [xếp hạng, 1/2020](https://bvhttdl.gov.vn/diem-bao-hoat-dong-nganh-van-hoa-the-thao-va-du-lich-ngay-6-1-2020-20200106114132781.htm), [FAO](https://openknowledge.fao.org/handle/20.500.14283/cc3414en) |
| 4 | Sông Mê Kông bắt nguồn từ cao nguyên Tây Tạng và đổ ra Biển Đông. · Phù sa sông mang về bồi nên đồng bằng. · Khoảng một nửa lượng lúa gạo của Việt Nam đến từ đây. | [Uỷ hội sông Mê Kông](https://www.mrcmekong.org/geography/), [USGS](https://pubs.usgs.gov/wsp/1608r/report.pdf), [Ngân hàng Thế giới](https://documents1.worldbank.org/curated/en/777141562733684045/pdf/Looking-at-Comparable-Deltas-Experiences-from-Mekong.pdf) |
| 5 | San hô là động vật, không phải cây. · Mỗi con san hô nhỏ tự xây một bộ xương đá vôi, lâu ngày nối lại thành rạn. · Khu này có khoảng 3.000 rạn, trải dài khoảng 2.300 km. | [NOAA](https://oceanservice.noaa.gov/facts/coral.html), [NOAA, Great Barrier](https://oceanservice.noaa.gov/facts/gbrlargeststructure.html) |
| 6 | Vùng đá vôi này bắt đầu hình thành từ khoảng 400 triệu năm trước. · Nơi đây có hơn 100 km hang động và sông ngầm. · Hang Sơn Đoòng được cho là có lối hang lớn nhất thế giới. | [UNESCO 2015](https://whc.unesco.org/archive/2015/whc15-39com-8B-en.pdf) |
| 7 | Mỗi năm, các đàn linh dương đầu bò, linh dương gazelle và ngựa vằn đi một vòng khoảng 1.000 km. · Chúng đi để tìm cỏ và nước. | [UNESCO 2012](https://whc.unesco.org/archive/2012/whc12-36com-8Ee.pdf) |
| 8 | Phần lớn vùng này là núi đá vôi. · Đá ở đây giữ nhiều hoá thạch rất cổ. · Đây là Công viên địa chất toàn cầu UNESCO đầu tiên của Việt Nam. | [Bộ VHTTDL](https://bvhttdl.gov.vn/tiem-nang-lon-cho-du-lich-vung-nui-20251105093449557.htm), [UNESCO (chưa mở được)](https://www.unesco.org/en/iggp/dong-van-karst-plateau-unesco-global-geopark) |
| 9 | Sông Colorado bắt đầu tạo hẻm núi này khoảng 6 triệu năm trước. · Hẻm sâu khoảng 1,6 km. · Đá ở đáy hẻm già khoảng 1,8 tới 2 tỉ năm. | [NPS, số liệu](https://www.nps.gov/grca/learn/management/statistics.htm), [NPS, hỏi đáp](https://www.nps.gov/grca/faqs.htm) |
| 10 | Nơi sông Negro gặp sông Solimões có những khu rừng ngập nước. · Hai loài cá heo nước ngọt sống ở đây. | [UNESCO 2015](https://whc.unesco.org/archive/2015/whc15-39com-8E-en.pdf) |
| 11 | Có mười núi lửa trung tâm ở đây, tám ngọn nằm dưới băng. · Núi lửa hoạt động dưới băng có thể gây lũ bất ngờ. | [UNESCO, tin 2019](https://whc.unesco.org/en/news/2002) |
| 12 | Đây là vùng bãi cát và bùn thuỷ triều liền một dải lớn nhất thế giới. · Sức hút của Mặt Trăng là nguyên nhân chính của thuỷ triều. · Mỗi năm có 10–12 triệu con chim dừng chân. | [UNESCO 2014](https://whc.unesco.org/archive/2014/whc14-38com-16en.pdf), [NOAA](https://oceanservice.noaa.gov/education/tutorial_tides/tides02_cause.html) |

**Số liệu các nguồn ghi khác nhau, và cách đã chọn:**

- Hạ Long: 1.133 đảo cho cả khu hiện nay; tài liệu cũ của UNESCO ghi khoảng 1.600.
- Đồng Văn: tỉ lệ đá vôi mỗi nơi ghi một khác, từ 60% tới trên 90%, nên câu chỉ ghi "phần lớn".
- Grand Canyon: hai trang của NPS ghi 1,8 tỉ và gần 2 tỉ năm, nên câu ghi cả khoảng.
- Phong Nha: văn bản UNESCO 2015 ghi hơn 104 km hang; số 220 km chưa mở được trang gốc.
- Chiều dài sông Mê Kông (4.763 tới gần 5.000 km) và diện tích ruộng Mù Cang Chải lệch nhiều, nên **không đưa vào câu**.
- Đàn thú Serengeti: "hai triệu" là số cũ, nên không ghi số con.

### 2.3 Nơi không chọn

- Nơi có trọng tâm tôn giáo (đền, chùa, nhà thờ, thánh địa). Hội An vẽ nhà phố, đèn lồng và sông; **không vẽ Chùa Cầu**.
- Nơi gắn với chuyện kỳ bí (luật A8).
- Nơi đang có chiến sự hoặc tranh chấp.

## 3. Luật cứng

1. Không ngẫu nhiên, không hộp quà, không mua, không tiền ảo, không tấm "hiếm".
2. Thẻ khoá ghi rõ điều kiện và tiến độ. Không tấm bí mật. **Chỉ khoá hình; phần chữ kiến thức ai cũng đọc được.**
3. Không hạn chót, không đếm ngược. Vắng bao lâu cũng không mất gì.
4. Đã mở thì không khoá lại.
5. Mở bưu thiếp **không cộng XP**, không huy hiệu, không bảng xếp hạng ai có nhiều hơn.
6. Không thông báo đẩy.
7. Không AI tạo ảnh, không tải ảnh lên, không camera hay micro, không gọi mạng ra ngoài.
8. Không chữ, tên hay logo thương hiệu trong hình.

## 4. Luồng

### 4.1 Từ khoá tới chia sẻ

```
Thẻ khoá: hình xám, tên nơi, một điều kiện, tiến độ, 2–3 dòng kiến thức ──► [▶ Chơi game cùng Chip]
     │  tới mốc
     ▼
Lần sau vào Nhà của Chip: "Chip gửi về một bưu thiếp từ Phố cổ Hội An" ──► [Xem]
     ▼
Thẻ mở: hình màu, vẫn phần chữ đó và link nguồn ──► [Gửi bưu thiếp] [Tải ảnh] [▶ Chơi game]
     ▼
Người nhận mở /s/<code>: thấy đủ bưu thiếp đó ──► [▶ Chơi game cùng Chip]
```

- **Chữ kiến thức nằm sẵn trong HTML** của `/chip/postcards/<slug>` cho mọi người, để ai cũng học được và Google đọc được. Trạng thái khoá hay mở chỉ đổi hình và khối điều kiện, tính trên máy sau khi trang tải.
- **Báo tấm mới** chỉ ở Nhà của Chip và trang bưu thiếp. Không popup, không chen vào thẻ kết quả (P15 chỉ cho một bước tiếp theo ở đó).
- **Người chơi cũ** đủ điều kiện nhiều tấm thì mở hết một lượt, với một dòng: "Chip gửi về 5 bưu thiếp".
- **Người mới** chưa có tấm nào vẫn thấy tấm đầu dễ đạt nhất và nút vào game.
- **Khách** chưa đăng nhập dùng được, vì tiến độ đã có danh tính khách.

| Đường dẫn | Trang |
| --- | --- |
| `/chip/home` | Khối "Bưu thiếp": tối đa 3 tấm mới nhất và link "Xem tất cả" |
| `/chip/postcards` | Bộ sưu tập |
| `/chip/postcards/ha-long-bay` | Một tấm |

Khi làm: thêm từ `postcards` và các slug vào `tests/player/english-urls.test.ts`, thêm trang vào sitemap, `tests/mobile/helpers.mjs` và `tools/perf/budget.mjs`.

### 4.2 Trạng thái lưu ở đâu: không cần bảng mới

**"Đã mở" không lưu, mà tính lại mỗi lần xem**, giống đồ trong Garage (`src/lib/chip-items/unlock.ts`). Máy người chơi không tự cấp tấm được, và gộp tài khoản khách không làm lệch.

| Điều kiện | Đọc từ | Có sẵn? |
| --- | --- | --- |
| Lên cấp | `totalXp` → `levelForXp()` | Có |
| 25%, 50%, 75%, xong chặng | `GET /api/journey`, tàu **riêng** | Có |
| Thử thách ngày ở N ngày | `stats.challengeDays` trong `GET /api/player/me` | Có. Cần thêm loại điều kiện `challengeDays` vào mã. |
| Nhãn "Mới" | IndexedDB, store `meta`, khoá `chipPostcards:<playerId>` | Dùng store cũ, không tăng `DB_VERSION` |

**Chỉ tính tàu riêng, không tính tàu nhóm.** Nếu tính tàu nhóm thì người rời nhóm có thể bị khoá lại tấm đã mở, trái luật 4 ở mục 3. Sau này đổi điều kiện của một tấm chỉ được làm **dễ hơn**, vì cùng lý do đó.

### 4.3 Chia sẻ, và bản nháp SQL

`src/lib/share` ghi mỗi link vào `ShareLink`, cột `kind` có danh sách cố định. Muốn có loại `POSTCARD` thì cần nới danh sách đó. **Đây là thay đổi database duy nhất**: không bảng mới, không cột mới.

- `score` giữ số thứ tự của tấm (1–12), theo cách JOURNEY, ASTRO, ORBIT và IDEA đang làm. Số đã dùng thì không đổi.
- Máy chủ kiểm tấm đó đã mở thật với người gửi rồi mới ghi link.
- Khi mất mạng hoặc máy chủ chưa nhận, link dự phòng (`fallbackPath`) là `/chip/postcards/<slug>`.
- Không có ô nhắn tự do. Lời nhắn chọn từ vài câu soạn sẵn.

Bản nháp ở [`129-buu-thiep-cua-chip-sql-nhap/`](129-buu-thiep-cua-chip-sql-nhap/): `postcard_share.migration.sql` và `postcard_share.test.sql`. Đã chạy trên PGlite sau 133 migration hiện có, test mới và mọi test cũ đều qua. Hai tệp **không** nằm trong `prisma/migrations/`, chưa đụng Supabase. Lõi của migration:

```sql
-- "ShareLink_kind_check" thêm 'POSTCARD' vào danh sách đang có, rồi:
ALTER TABLE "ShareLink" ADD CONSTRAINT "ShareLink_postcard_check"
    CHECK ("kind" <> 'POSTCARD' OR ("score" IS NOT NULL AND "score" BETWEEN 1 AND 999 AND "gameSlug" IS NULL));
```

## 5. Phong cách hình

- **Vẽ bằng mã**, SVG, giống bộ Chip: [`docs/brand/chip-postcards/make.cjs`](../brand/chip-postcards/make.cjs). Chạy lại ra đúng tệp cũ. Bản phác đã có đủ 12 hình.
- **Khổ hình 3:2** (600 × 400), viền giấy trắng ngà do trang vẽ. Ảnh chia sẻ 1200 × 630 đặt hình trên nền giấy.
- **Chip nổi, nền lùi:** chỉ Chip có viền xanh đêm. Nền là mảng phẳng không viền, tối đa một dải chuyển màu ở bầu trời.
- **Ba lớp:** xa nhạt, giữa rõ, gần đậm. Mỗi nơi có một dấu dễ nhận ra ngay ở ô nhỏ 160 px.
- **Không chữ trong hình** để dùng chung cho 12 ngôn ngữ. **Không bản đồ, không quốc kỳ.**
- **Tấm khoá** dùng chính hình đó, chuyển xám bằng CSS, nên không tốn thêm tệp.

| Nhóm màu | Mã |
| --- | --- |
| Chip (giữ nguyên, tài liệu 41) | `#F97316` `#FFF7ED` `#7C2D12` `#2563EB` `#FBBF24` `#1E1B4B` |
| Trời ngày, trời chiều | `#A9DBEE` → `#FDF3DC`, `#F7B98B` → `#FFF0D2` |
| Biển, sông phù sa, băng | `#5DB3B0`, `#C7A673`, `#D6E8F2` |
| Cây, lúa chín | `#4E8F63`, `#F3D36B` |
| Đá vôi, đá đỏ, hang | `#DCD8C6`, `#C96F50`, `#6B5257` |
| Giấy, viền giấy | `#FFFDF7`, `#E8DFCA` |

| Ngân sách | Mức | Bản phác |
| --- | --- | --- |
| Một hình SVG (gồm Chip), nén gzip | ≤ 5 kB | 1,7–2,8 kB |
| Cả 12 hình, nén gzip | ≤ 40 kB | 24,1 kB |
| Ảnh chia sẻ, mỗi tấm | ≤ 60 kB (WebP hoặc PNG) | Chưa làm |

Ảnh ngoài màn đầu tải lười. Khối ở `/chip/home` tải sau trang, vì trang này đã dùng 166/175 kB JS (tài liệu 45, mục 19). Nơi nào quá phức tạp cho SVG thì dùng WebP nhỏ, vẫn do người vẽ.

## 6. Rủi ro và việc cần người đọc lại

| Rủi ro | Cách xử lý |
| --- | --- |
| **Hai câu về Đồng Văn thiếu nguồn gốc chính thức** | Người có chuyên môn địa lý đọc lại theo [129b](129b-kiem-chung-buu-thiep.md), mục 4. Chưa xong thì chưa lên web. |
| **Tên tỉnh sau sắp xếp năm 2025** | Đã khớp Nghị quyết 202/2025/QH15 (129b, mục 2): Hội An thuộc Đà Nẵng, Phong Nha thuộc Quảng Trị, Đồng Văn thuộc Tuyên Quang, Mù Cang Chải thuộc Lào Cai. |
| **Hình sai thực tế** | Hình là tranh minh hoạ, trang ghi "Tranh vẽ, không theo tỉ lệ thật". Cần người xem lại: dáng thuyền, nhà Hội An, loài san hô, cá heo sông Amazon, núi lửa bốc khói. |
| **Chủ quyền** | Không vẽ bản đồ. Nếu sau này có bản đồ Việt Nam thì phải đủ Hoàng Sa, Trường Sa và qua người duyệt. |
| **Người Mông ở Mù Cang Chải** | Chỉ nói về kỹ thuật làm ruộng. Nhờ người am hiểu đọc lại. Không mặc trang phục dân tộc cho Chip. |
| **Bản dịch 12 ngôn ngữ** | Tên nơi dùng tên chính thức của UNESCO ở ngôn ngữ đó, không tự dịch. Người bản ngữ đọc lại số, đơn vị và tên riêng. "Chip" giữ chữ Latin. |
| **Thành việc phải làm** | Không nhắc, không đếm ngược, không tấm giới hạn thời gian. |

**Đo sau khi ra mắt:** số người mở trang bưu thiếp, số bấm "Chơi game" từ đó, số link gửi. Giữ mục này nếu lượt chơi mỗi người và tỉ lệ quay lại không giảm.

## 7. Bản phác

HTML tĩnh trong [`docs/brand/chip-postcards/`](../brand/chip-postcards/). Chụp lại bằng `node docs/brand/chip-postcards/shots.cjs`. Người chơi giả định: cấp 3, 480 XP, 32% chặng Trái Đất, 4 ngày xong thử thách.

| | 390×844 | 1440×900 |
| --- | --- | --- |
| Đã mở | ![Vịnh Hạ Long đã mở, điện thoại](../brand/chip-postcards/1-postcard-open-390.webp) | ![Vịnh Hạ Long đã mở, máy tính](../brand/chip-postcards/1-postcard-open-1440.webp) |
| Còn khoá | ![Phong Nha còn khoá, điện thoại](../brand/chip-postcards/2-postcard-locked-390.webp) | ![Phong Nha còn khoá, máy tính](../brand/chip-postcards/2-postcard-locked-1440.webp) |
| Bộ sưu tập | ![Bộ sưu tập, điện thoại](../brand/chip-postcards/3-collection-390.webp) | ![Bộ sưu tập, máy tính](../brand/chip-postcards/3-collection-1440.webp) |

Cả trang trên điện thoại: các tệp `-390-full.webp`. Khối "Bưu thiếp" trong `/chip/home` chưa vẽ.

## 8. Quyết định của chủ dự án

> Chủ dự án (nguyên văn, 24/12/2026): "Duyệt hình và 12 nơi" (câu 1–2, trả lời trong phiên này). "Duyệt 439 và 440" (câu 3–6, theo đề xuất phiên điều phối gửi kèm, do phiên điều phối chuyển lại).

| # | Câu hỏi | Quyết định |
| --- | --- | --- |
| 1 | Duyệt phong cách hình? | **Đã duyệt.** |
| 2 | Duyệt 12 nơi? | **Đã duyệt.** |
| 3 | Dùng mốc 25%, 50%, 75% của chặng Trái Đất, ngoài mốc xong chặng? | **Có.** Nếu chỉ tính xong chặng thì người chơi chờ 25 ngày trở lên mới có tấm từ Hành trình. |
| 4 | Người chưa mở có đọc được kiến thức không? | **Có, chỉ khoá hình.** Tốt cho việc học và cho Google. Bản phác 2 đã sửa theo. |
| 5 | Thêm loại link `POSTCARD` (một migration nhỏ)? | **Có.** Migration chỉ đẩy một lần khi cả tính năng xong. Tới lúc đó SQL nháp vẫn nằm ngoài `prisma/migrations/`. |
| 6 | Ai kiểm chứng dữ kiện địa lý? | Phiên AI đã đối chiếu từng dòng với văn bản gốc (129b). **Vẫn cần người đọc lại.** Chưa xong thì chữ chưa lên web. |
