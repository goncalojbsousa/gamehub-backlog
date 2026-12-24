# 113 · Chip Thắp Sáng Thành Phố

Trạng thái (23/12/2026): đã vào main (PR #373). Có một migration, áp lên Supabase khi chủ dự án cho phép.

| | |
| --- | --- |
| Mã game | `g9k-light-city`, chơi ở `/play/g9k-light-city`, file ở `public/g/light-city/` |
| Môn, tuổi | Vật lý, năng lượng; hợp nhất từ 10 tuổi (nhãn kho: ALL, vì không có gì phải giới hạn) |
| Thể loại | Sắp đặt và nối mạng, chơi theo màn |
| Kỹ năng | LOGIC, phụ MATH |
| Mã và hình | Viết mới, vẽ mới bằng code. Mặt Chip là hình có sẵn của Game9K. Không dùng thư viện. Font Baloo 2 và Plus Jakarta Sans, SIL OFL 1.1. Nhạc tự sinh bằng WebAudio |

## 1. Cổng 1: Vì sao làm

Chủ dự án duyệt ngày 23/12/2026 theo [báo cáo game giáo dục](../research/game-giao-duc-the-gioi-2026-12.md), mục 4.2 số 10.

| Bằng chứng | Số | Nguồn |
| --- | --- | --- |
| Một game nối tuyến giao thông trả phí | Bán hơn 1 triệu bản | [Game Developer](https://www.gamedeveloper.com/console/-i-mini-metro-i-surpasses-1-million-sold), lấy từ báo cáo |
| Game nối dây trên Poki | 92.298 phiếu | [Poki](https://poki.com/en/g/draw-wire), lấy từ báo cáo |
| Game đúng chủ đề đường dây điện | Mới có 908 phiếu | Lấy từ báo cáo. **Nhu cầu về đúng chủ đề điện chưa rõ** |

G = 0,40·70 + 0,25·90 + 0,20·72 + 0,15·70 = **75,4**. Điểm từng mục là đánh giá, không phải số đo.

**Không nhái:** không có tuyến màu, ga hình tròn/tam giác, khách chờ hay nền trắng tối giản. Bản đồ là phong cảnh nhìn chéo có núi, ruộng lúa, biển, nhà ống; luật chơi là cân điện theo giờ.

## 2. Cách chơi

Đặt nguồn lên bãi hợp với nó, kéo dây tới các khu, xem biểu đồ dự báo, rồi bấm **Chạy ngày** và nhìn thành phố đi qua 24 giờ. Mỗi lần thay đổi, biểu đồ tính lại ngay và ghi giờ nào còn thiếu. Vuốt trên biểu đồ thì bản đồ chuyển tới giờ đó.

- **Mười hai thành phố.** Ba màn đầu có Chip chỉ từng bước. Mở sẵn một màn phía sau màn chưa xong.
- **Thành phố lớn dần.** Mỗi sáng thêm một khu và chọn một trong ba món ghi rõ tên, không có gì ngẫu nhiên lúc nhận. Thiếu điện thì độ vững của lưới giảm; về 0 thì hết lượt. Cả nước cùng một bản đồ trong ngày (giờ Việt Nam). Không chuỗi ngày, không đếm ngược.
- **Gợi ý:** chỉ một bước tiếp theo, tính từ đúng tình huống đang chơi. Không trừ điểm.

| Khu | Lúc cần nhiều |
| --- | --- |
| Khu nhà ở | Buổi tối |
| Trường học | Ban ngày |
| Bệnh viện | Suốt ngày đêm, được cấp trước |
| Nhà máy | Giờ làm việc |

## 3. Lượt chơi và điểm

- Mở một thành phố là `round_start`. Hết ngày (hoặc lưới hết vững) là `round_end` có điểm. Bỏ giữa chừng thì `round_end` không điểm.
- **Điểm, cao hơn là tốt hơn:** mỗi MW có điện ổn định trong một giờ được 10 điểm; giờ thiếu điện chỉ tính nửa phần nhận được. Nhân với 1 − 0,3 × (phát thải trung bình ÷ 490). Màn thường cộng 25 điểm cho mỗi món còn thừa khi được từ 2 sao.
- **Sao:** 3 khi ít nhất 99,5% giờ ổn định và không quá 100 g CO₂ mỗi kWh; 2 từ 93%; 1 từ 75%.
- Vì sao một kỷ lục cho cả game vẫn có nghĩa: thành phố lớn dần cho điểm cao hơn hẳn các màn, nên kỷ lục là của chế độ này.

## 4. Số liệu và nguồn

Chưa có tiến sĩ nào ký. Game không ghi nhãn kiểm chứng.

### Phát thải cả vòng đời, gam CO₂ tương đương mỗi kWh, giá trị giữa

| Nguồn điện | Trong game | Khoảng trong nguồn |
| --- | --- | --- |
| Mặt trời, nhà máy lớn | 48 | 18–180 |
| Gió trên bờ | 11 | 7–56 |
| Thuỷ điện | 24 | 1–2.200, khác nhau nhiều giữa các hồ |
| Khí, chu trình hỗn hợp | 490 | 410–650 |

Nguồn gốc: IPCC AR5 WG3, Annex III, bảng A.III.2 (2014). **Phiên này đọc các số qua bảng chép lại ở [Wikipedia](https://en.wikipedia.org/wiki/Life-cycle_greenhouse_gas_emissions_of_energy_sources)** vì mạng chặn ipcc.ch. Người duyệt nên mở bản gốc.

### Các số khác

| Điều game nói | Số | Nguồn | Đọc bằng cách nào |
| --- | --- | --- | --- |
| Hệ số công suất trung bình của điện mặt trời mới, 2024 | 17,4%, sổ ghi "khoảng 17%" | [IRENA, Renewable Power Generation Costs in 2024](https://www.irena.org/Digital-Report/Renewable-Power-Generation-Costs-in-2024) | Trích đoạn tìm kiếm |
| Gió trên bờ mới, 2024 (chỉ dùng để đối chiếu) | 34% | Như trên | Trích đoạn tìm kiếm |
| Tua-bin bắt đầu quay và tự dừng | 3,5 m/s và 25 m/s | [NREL, mẫu DOE GE 1.5 MW](https://nrel.github.io/turbine-models/DOE_GE_1.5MW_77.html). Mỗi loại tua-bin khác nhau một ít | Trích đoạn tìm kiếm |
| Pin lớn trả lại điện đã cất | 82%, trung bình các trạm ở Mỹ năm 2019 | [EIA, 12/02/2021](https://www.eia.gov/todayinenergy/detail.php?id=46756) | Trích đoạn tìm kiếm |
| Trung Nam Thuận Nam, Ninh Thuận (nay thuộc Khánh Hòa) | 450 MW | [baochinhphu.vn](https://en.baochinhphu.vn/urgent-efforts-underway-to-complete-vns-largest-solar-power-plant-11138304.htm), [GEM](https://gem.wiki/Thu%E1%BA%ADn_Nam_(Trung_Nam)_solar_farm) | Trích đoạn tìm kiếm |
| Điện gió Bạc Liêu (nay thuộc Cà Mau) | 62 tua-bin, 99,2 MW | [baodauthau.vn](https://baodauthau.vn/nha-may-dien-gio-bac-lieu-chinh-thuc-hoat-dong-post8799.html) | Trích đoạn tìm kiếm |
| Thuỷ điện Sơn La | 6 tổ máy, 2.400 MW, 10,246 tỷ kWh mỗi năm, sổ ghi "khoảng 10 tỷ" | [Tiền Phong](https://tienphong.vn/xa-hoi/606310/Thu-tuong-cat-bang-khanh-thanh-cong-trinh-Thuy-dien-Son-La-tpol.html), [VietNamNet](https://vietnamnet.vn/nhung-cot-moc-dang-nho-o-thuy-dien-son-la-101972.html) | Trích đoạn tìm kiếm |
| Thuỷ điện tích năng Bác Ái, đang xây | 1.200 MW | [Báo Đầu tư](https://baodautu.vn/giao-evn-trien-khai-du-an-thuy-dien-tich-nang-bac-ai-ninh-thuan-cong-suat-1200-mw-d57333.html) | Trích đoạn tìm kiếm |
| Giờ cao điểm | 17 giờ 30 đến 22 giờ 30, trừ Chủ nhật | Quyết định 963/QĐ-BCT ngày 22/4/2026, theo [Tuổi Trẻ](https://tuoitre.vn/bo-cong-thuong-ra-van-ban-noi-ro-ve-dieu-chinh-khung-gio-tinh-gia-dien-20260425082225061.htm) | Trích đoạn tìm kiếm |

Mức chạy của Sơn La tự tính: 10,246 tỷ kWh ÷ (2.400 MW × 8.760 giờ) = 48,7%, tức "gần một nửa". Game dùng 48% để đặt lượng nước mỗi ngày.

### Chỗ game làm đơn giản đi

- Mọi dây chở như nhau, nhiều nhất 4 MW, chưa tính hao hụt trên dây. Điện tự tìm lối còn chỗ; lưới thật chia dòng theo định luật Kirchhoff.
- Dây đầy thì không chở thêm. Lưới thật có thiết bị ngắt dây khi quá tải.
- Đường cong dùng điện, tốc độ gió và mây do game đặt, chỉ giữ ý thật: nhà ở cần nhất buổi tối.
- Chưa tính phát thải khi làm ra pin lưu trữ.
- Tấm pin 4 MW, tua-bin 3 MW, pin 4 MW và 16 MWh là cỡ hợp lý ngoài đời, nhưng cùng một ô trên bản đồ nên hình không đúng tỉ lệ.
- Game không chấm "nguồn tốt, nguồn xấu". Điện khí được ghi cả điểm mạnh (bật khi cần) lẫn điểm yếu (nhiều CO₂).

## 5. Sổ học tập

Chín mục trong `notes.js`: năm nguồn điện, giờ cao điểm, đường dây, gió quá mạnh, nhiều nguồn cùng làm. Gặp trong lúc chơi thì ghi. Mỗi mục có nguồn.

Chuẩn chung: [tài liệu 101](101-chip-goi-y-va-so-tay-hoc-tap.md). Mục gặp được đi vào sổ của game và sổ chung ở `/me/notebook` (`src/data/learn/g9k-light-city.json`, sinh bằng `tools/learn/build-notes.mts`).

Tab "Chip mách" giữ năm mẹo. Chip nói khi sai lần hai cùng kiểu, hoặc khi đứng yên lâu mà vẫn thiếu điện; im ở ba màn đầu (đã có chỉ dẫn từng bước) và lúc ngày đang chạy.

| Kẹt ở đâu | Câu gợi ý |
| --- | --- |
| Kéo dây quá xa | "Có khu nào nằm giữa hai chỗ này không nhỉ?" |
| Hết dây | "Có dây nào chở rất ít điện không? Gỡ thử xem." |
| Đặt sai bãi | "Nhìn dấu trên bãi: nắng, gió hay nước? Món nào hợp nhỉ?" |
| Thiếu điện buổi tối | "Hết nắng rồi thì buổi tối trông vào nguồn nào nhỉ?" |
| Thiếu điện khi có dây đầy | "Có dây màu cam kìa. Điện còn lối nào khác để đi không?" |

## 6. Bản lưu

Qua `G9K.load()` và `G9K.save()` ([tài liệu 100](100-ban-luu-toan-cuc.md)), khoá cũ `g9k_light_city_v1` được nhận vào một lần.

- **Lưu gì:** sao và điểm từng màn, kỷ lục, sổ, màn đang xây dở (`city`), thành phố lớn dần đang dở (`run`). Hai việc dở giữ riêng, chơi màn không làm mất thành phố lớn dần. Tổng dưới 3 kB.
- **`progress`:** tổng số sao, tối đa 36.
- **Dựng lại** bằng chính luật chơi (`resume()` trong `core.js`); dữ liệu sai thì bỏ phần dở đó, giữ phần còn lại.
- **Lượt chơi:** mở lại việc dở thì `round_start` ở thao tác đầu tiên. Đóng game khi ngày đang chạy thì ngày đó chạy lại từ sáng.
- **Chơi lại từ đầu** ở màn tạm dừng: hỏi lại một lần, xoá sao và việc dở, giữ kỷ lục và sổ; lần chơi cũ mở lại được.

## 7. Cổng 2: giao diện

Ảnh ở `docs/nghiep-vu/anh/light-city/`, chụp lại bằng `node tools/games/light-city-shots.mjs`.

**So với game cùng loại** (23/12/2026, chỉ xem, không chép): đã xem trang Tycoon Games và trang Draw Wire của Poki, trang City Builder của CrazyGames. **Chưa xem được cảnh chơi bên trong** vì mạng của phiên chặn máy chủ chứa game, nên phần so dưới đây chỉ dựa vào ảnh bìa và trang ngoài.

| | Trên Poki và CrazyGames | Game này |
| --- | --- | --- |
| Ảnh bìa | Một nhân vật to, nền sáng, màu mạnh | Chip to ở giữa, thành phố đêm sáng đèn. Tối hơn mặt bằng Poki, nhưng rõ chủ đề và không cần chữ |
| Tải | City Builder báo 21 MB trước khi vào chơi | Khoảng 0,1 MB |
| Cảnh | Chưa kết luận được | Phong cảnh nhìn chéo đầy màn hình ở cả hai cỡ, có núi, ruộng, biển, xe chạy; đổi màu theo từng giờ |

- **Được:** lúc trời tối và từng khu lên đèn là khoảnh khắc đẹp nhất, đến ở mọi màn. Các công trình cùng một nét. Biểu đồ dự báo cho biết ngay việc vừa làm có ích không.
- **Còn yếu:** (1) khu nhà ở nào cũng cùng một hình; (2) thành phố lớn dần trên điện thoại có 12 bãi và tới 8 khu, khá đông; (3) khi ngày đang chạy người chơi chủ yếu ngồi xem, dù vẫn sửa lưới được; (4) chưa có người thật chơi thử.

**Tự chấm cổng 2: 8/10.** Đủ để đưa chủ dự án xem ảnh. Kết luận "đẹp ngang game top" còn thiếu phần so cảnh chơi.

## 8. Kỹ thuật

- `core.js`: luật và mô phỏng (tìm luồng lớn nhất mỗi 15 phút), màn chơi, thành phố trong ngày. `art.js`: hình. `text.js`, `notes.js`: chữ. `sound.js`: nhạc. `game.js`: màn hình.
- Độ nặng đo bằng `tools/perf/own-game-weight.mjs`: tải 125 kB, 59 khung hình mỗi giây ở màn đầu, khi máy bị làm chậm 6 lần và không có GPU. Cùng cách đo, màn 12 có 17–33 khung hình; mã của game chỉ chiếm khoảng 6% thời gian, phần còn lại là tô điểm ảnh, việc mà điện thoại thật giao cho GPU. **Chưa đo trên điện thoại thật.** Máy không theo kịp thì game tự vẽ ít điểm ảnh hơn.
- Phần đứng yên nằm ở một lớp riêng, chỉ vẽ lại khi giờ hoặc lưới đổi.
- Dừng khi chuyển tab. Không gọi mạng.
- Bàn phím: Space chạy ngày, phím mũi tên xem từng giờ, 1–5 chọn món, Z lùi, H gợi ý. **Đặt món và kéo dây vẫn cần chuột hoặc chạm.**
- Chữ trong game có tiếng Việt và tiếng Anh. Tên có 12 ngôn ngữ; mười bản ngoài Việt và Anh chưa có người bản ngữ đọc lại.
- Test: `tests/player/light-city.test.ts`, `tests/mobile/light-city.test.mjs`, `tools/db-test/own_game_light_city.test.sql`.
- Migration `20261223173000_own_game_light_city`: một dòng `GameCuration`.

## 9. Việc còn lại

1. ~~Chủ dự án duyệt ảnh.~~ Đã duyệt 23/12/2026.
2. ~~Nối "Chip mách" và `G9K.save`.~~ Xong 23/12/2026.
3. Game **chưa nằm trong kệ Game giáo dục**. Kệ có bốn môn, không môn nào hợp với năng lượng, và mỗi môn phải có ít nhất hai game. Môn Vật lý sẽ mở cùng game cầu.
4. Vài bạn 10 tuổi trở lên chơi thử, nhất là màn 4 đến 6.
5. Tiến sĩ xem mục 4, mở bản gốc IPCC, IRENA, EIA.
6. Áp migration sau khi gộp.
