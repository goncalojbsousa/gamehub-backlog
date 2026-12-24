# 131 · Chấm cổng 1: Chip xây làng xanh

Ngày: 24/12/2026. Chủ dự án yêu cầu "Chấm G làng xanh". Chỉ chấm điểm, chưa viết mã game. Công thức và ngưỡng: skill `game9k-own-game-quality`, cổng 1.

## 1. Kết luận

**G = 69,4. Chưa qua ngưỡng 70. Đề xuất: chưa làm lúc này.**

| Mục | Trọng số | Điểm | Nhân ra |
| --- | --- | --- | --- |
| Nhu cầu | 0,40 | 74 | 29,60 |
| Khoảng trống kho | 0,25 | 60 | 15,00 |
| Điểm, kỷ lục, Thách bạn | 0,20 | 75 | 15,00 |
| Làm đẹp trong một đợt | 0,15 | 65 | 9,75 |
| **G** | | | **69,35** |

Ba lý do chính:

1. **Trùng nhiều với hai game Chip.** Chip thiết kế vườn (PR #432, chưa gộp) đã có phần đặt đồ lên ô, ô cạnh nhau ảnh hưởng nhau và bóng cây làm mát. Chip Thắp Sáng Thành Phố đã có phần xây thành phố lớn dần và giảm phát thải.
2. **Repo Sky Metropolis cho rất ít thứ dùng được.** Luật của nó không xét vị trí công trình, nên phần hay nhất của làng xanh phải nghĩ và viết mới (mục 5).
3. **Quyền dùng mã chưa rõ.** Mã ghi tác giả là một người khác, `@ammaar` (mục 4).

**Điểm này sát ngưỡng và là đánh giá, không phải số đo.** Người chấm khắt khe ra khoảng 64,5, người chấm rộng tay ra khoảng 73,8:

| Cách chấm | Nhu cầu | Khoảng trống | Có điểm | Làm đẹp | G |
| --- | --- | --- | --- | --- | --- |
| Khắt khe | 70 | 50 | 75 | 60 | 64,5 |
| **Bản này** | 74 | 60 | 75 | 65 | **69,4** |
| Rộng tay | 76 | 72 | 76 | 68 | 73,8 |
| Bản này, nếu PR #432 không lên kệ | 74 | 76 | 75 | 65 | 73,4 |
| Bản này, nếu tính điểm bằng số ngày | 74 | 60 | 58 | 65 | 66,0 |

**Nên chấm lại khi** có một trong hai điều sau:

- Chip Thắp Sáng Thành Phố và Chip thiết kế vườn đã lên kệ đủ 21 ngày và có số liệu người chơi (cổng 5).
- Chủ dự án quyết không đưa Chip thiết kế vườn lên kệ. Khi đó G khoảng 73,4 và mục 6 là bản thiết kế để bắt đầu.

Trong lúc chờ, có thể mời studio nộp game xây thành phố, vì kho đang thiếu loại này (mục 3).

## 2. Nhu cầu: 74

### Ủng hộ

Số phiếu đọc trực tiếp từ trang của từng cổng ngày 24/12/2026:

| Game | Loại | Số phiếu | Điểm |
| --- | --- | --- | --- |
| [Village Builder](https://poki.com/en/g/village-builder) (Poki) | Xây làng | 59.575 | 4,2/5 |
| [Empire City](https://www.crazygames.com/game/empire-city) (CrazyGames) | Xây và quản lý thành phố | 58.349 | 8,7/10 |
| [Global City](https://www.crazygames.com/game/global-city-qkk) (CrazyGames) | Xây thành phố | 44.284 | 8,5/10 |
| [Stack City](https://poki.com/en/g/stack-city) (Poki) | Ghép và xếp chồng, chủ đề thành phố | 29.223 | 4,2/5 |
| [City Builder](https://www.crazygames.com/game/city-builder) (CrazyGames) | Xây thành phố | 8.476 | 9,0/10 |
| [City Idle](https://www.crazygames.com/game/cityidle) (CrazyGames) | Xây thành phố, thả máy tự chạy | 7.564 | 9,2/10 |
| [SuperCity 3D](https://www.crazygames.com/game/supercity-3d) (CrazyGames, ra 7/2026) | Xây thành phố | 3.238 | 9,2/10 |

- Trên YouTube Playables, 592 game Simulation có trung vị 260.000 lượt chơi, cao gần gấp bốn Brain & Puzzle (68.000) ([Playables Radar](https://playablesradar.com/), ước tính bên thứ ba, cập nhật 24/12/2026).
- `docs/research/kho-game-github-kieu-facebook-2026-12.md` cũng ghi "Xây dựng, mô phỏng" là loại kho chưa có.

### Chống lại

- **Chưa có số nào cho phần "làng sạch, làng mát".** Người chơi các game trên thích xây to và lên cấp. [Island Builder](https://www.crazygames.com/game/island-builder), gần ý xếp cho hợp chỗ hơn, chỉ có 1.385 phiếu.
- Các game Simulation đang tăng nhanh nhất trên Playables là game dọn dẹp và ASMR, không phải xây thành phố.
- Ba trong bảy game trên (City Builder, City Idle, SuperCity 3D) ghi không hỗ trợ điện thoại. Xây thành phố trên màn hình nhỏ là việc khó.
- **Số của Game9K chưa giúp được gì.** Bảng `PlayEvent` có 1.239 dòng từ 16/12. Chip Thắp Sáng Thành Phố, game gần chủ đề nhất, mới có 1 người mở, 0 giây chơi, nhưng nó lên kệ mới một ngày. Bảng `TrackEvent` không có sự kiện nào mang tên tìm kiếm, nên không đo được từ khoá ở `/search`.

Để so: Chip thiết kế vườn được 76 nhờ game đúng loại 52.680 phiếu, cộng game trang trí phòng tới 432.572 phiếu. Xây thành phố có game đúng loại ngang mức đó, nhưng không có nhóm gần kề lớn như vậy, nên thấp hơn một chút.

## 3. Khoảng trống kho: 60

### Game của nhà phát hành

Cách đếm: lọc 2.177 game trong `src/data/playcombo-games.json` bằng từ khoá thành phố, làng, đảo, đế chế, quản lý, dân cư, công trình, rồi đọc tên và mô tả của các game khớp. Chưa chơi thử từng game.

**Không có game nào cho tự đặt nhà, đường, xưởng lên ô để xây thành phố hay làng.** Gần nhất:

| Game | Kệ | Khác ở đâu |
| --- | --- | --- |
| City Fuse | TRIAL | Thả nhà cho ghép ba, không quản lý |
| Airport Simulator: Plane Tycoon | SHELF | Quản lý sân bay |
| Zoocraft | TRIAL | Quản lý vườn thú |
| Idle Zoo | SHELF | Vườn thú, bấm để kiếm tiền |
| My Sugar Factory | SHELF | Xưởng đường, bấm để kiếm tiền |
| Ant Colony | SHELF | Quản lý đàn kiến và đánh trận |

`GameCuration` hiện có 695 game SHELF, 1.301 TRIAL, 229 REMOVED; 50 game có `hasResultSdk`. Không game nào trong bảng trên có điểm gửi về Game9K.

Chỉ tính riêng nhóm này thì khoảng trống đáng khoảng 90.

### Game tự làm: trùng nhiều

`src/data/own-games.ts` có 51 game. So với những game gần nhất:

| | Làng xanh (đề xuất) | [Chip thiết kế vườn](https://github.com/xuankhanh1612/gamehub-backlog/pull/432) (PR #432) | [Chip Thắp Sáng Thành Phố](113-chip-thap-sang-thanh-pho.md) | [Pocket World](69-pocket-world-van-be-mat.md) |
| --- | --- | --- | --- | --- |
| Đặt đồ lên ô | Có | **Có** | Đặt nguồn điện lên bãi có sẵn, kéo dây | Có, đặt tự do lên hành tinh |
| Vị trí ảnh hưởng ô bên cạnh | Cây làm mát, xưởng làm bẩn | **Có:** cây che mát bốn hoặc tám ô quanh, ao giảm khô | Khoảng cách dây | Không tính điểm |
| Bóng mát tính vào điểm | Có | **Có:** 150 trên 1.000 điểm | Không | Không |
| Đặt xong rồi xem thời gian trôi | Theo ngày | **Có:** ba mùa | **Có:** 24 giờ | Có ngày đêm |
| Ngân sách ảo | Có | **Có:** "công" | Số món có hạn | Mở dần theo XP nhóm |
| Lớn dần theo dân số | Có | Không | **Có:** thêm một khu mỗi sáng | Không |
| Bớt ô nhiễm để được điểm | Có | Không | **Có:** phát thải nhân vào điểm | Không |
| Bản đồ chung mỗi ngày | Có | **Có** | **Có** | Không |
| Có điểm, có Thách bạn | Có | Có | Có | **Không,** là nơi nhóm cùng trang trí |

- **Với vườn của Chip: trùng về cách chơi.** Đổi nhà thành cây thì vòng chơi gần như một. Khác thật chỉ có dân số, tiền thu mỗi ngày, xưởng làm bẩn và giao thông.
- **Với Thắp Sáng Thành Phố: trùng về chủ đề.** Từ khoá tìm kiếm của game đó đã là "City building strategy".
- **Với Pocket World: trùng ít.** Cùng cảnh làng nhỏ xinh, nhưng Pocket World không có mục tiêu hay điểm.

Điểm 60 là mức giữa: kho của nhà phát hành trống thật, nhưng phần lớn chỗ trống ấy đã được hai game Chip lấp.

## 4. Quyền dùng mã

Đã đọc repo `khanhlegood3/Sky-Metropolis` ở commit `6dd159c`, bản clone công khai, chỉ đọc.

- Chủ dự án xác nhận ngày 24/12/2026 tài khoản này là của họ. Câu ghi nguồn nếu dùng mã: "Mã lấy từ `khanhlegood3/Sky-Metropolis`, commit `6dd159c`, dùng với sự đồng ý của chủ dự án."
- **Câu đó có thể chưa đủ.** Màn mở đầu và màn chơi đều ghi "Created by @ammaar", dẫn tới một tài khoản X. `metadata.json` đặt tên là "Remix Sky Metropolis", tức bản làm lại từ một ứng dụng khác. Một [trang hồ sơ bên ngoài](https://www.byca.click/profile/06bf2973-5290-40c4-93ea-fab2f0ac9b25) cũng ghi Sky Metropolis là ứng dụng Google AI Studio của @ammaar (đọc qua trích đoạn tìm kiếm). Chủ dự án sở hữu tài khoản GitHub, nhưng điều đó không chứng minh họ là tác giả mã gốc.
- Các tệp mã chính ghi `SPDX-License-Identifier: Apache-2.0`. Nếu dòng này do tác giả gốc đặt thì được dùng, miễn là giữ ghi chú bản quyền và ghi rõ chỗ đã sửa. Nhưng repo không có tệp LICENSE, mà cổng 3 của skill không nhận repo thiếu tệp này.

**Đề xuất: nếu làm thì viết mới hoàn toàn, không chép mã.** Ý tưởng "đặt công trình lên lưới, mỗi ngày thu tiền" là thể loại chung. Nếu vẫn muốn chép mã thì cần hỏi chủ dự án về bản gốc của @ammaar và giấy phép của nó trước.

## 5. Repo có gì dùng được

| Phần | Giữ hay bỏ | Lý do |
| --- | --- | --- |
| Lưới ô vuông | Giữ ý, đổi cỡ | 15x15 quá nhỏ để chạm trên điện thoại (mục 6) |
| Vòng ngày 2 giây | Giữ ý | Nhịp hợp lý, thêm nút dừng và tua nhanh |
| Bảng giá và thu nhập | **Bỏ** | Xưởng luôn hơn cửa hàng: hoàn vốn 10 ngày so với 13,3 ngày, không có mặt trái |
| Luật chơi | **Bỏ** | Vị trí không ảnh hưởng gì. Đường ghi "nối các công trình" nhưng không có tác dụng; công viên chỉ thêm 1 dân mỗi ngày. Không có thua, không có điểm |
| Gemini, `server.ts`, `genaiProxy.ts` | **Bỏ** | Gọi mạng ra ngoài. Lời nhắc cho phép tin "cynical" (mỉa mai) |
| Mục tiêu và tin | Viết mới | Mục tiêu từ danh sách soạn sẵn, tin từ câu mẫu, giọng tích cực |
| Cảnh 3D, React, react-three-fiber | **Bỏ** | Nặng và gọi mạng (dưới đây) |
| Ký hiệu "$", liên kết X | **Bỏ** | Trái luật cứng |

Trang gốc còn tải Tailwind từ `cdn.tailwindcss.com`, thư viện từ `esm.sh`, và ánh sáng nền từ `raw.githack.com`. Cả ba đều không được phép trong `public/g/`.

### Cỡ tải nếu giữ 3D

Đo bằng cách tự gói mã ngày 24/12/2026 (esbuild, nén gọn), chưa tính Tailwind, ánh sáng nền, hình và tiếng:

| Cách làm | Chưa nén | gzip |
| --- | --- | --- |
| Giữ nguyên repo (React, react-three-fiber, drei, three 0.173) | 1.191 kB | 335 kB |
| three r128 đã có trong `public/g/vendor/` | 603 kB | 149 kB |
| Chỉ phần three 0.173 cần cho lưới khối | 485 kB | 121 kB |
| **Canvas 2D** (toàn bộ thư mục Chip Thắp Sáng Thành Phố, để so) | **159 kB** | 53 kB |

Giữ nguyên repo thì riêng mã đã vượt 1 MB khi chưa nén. **Đề xuất canvas 2D góc nghiêng:** nhẹ, không cần WebGL, và kho đã có một game cảnh nghiêng kiểu này chạy 59 hình/giây trong `own-game-weights.json`.

## 6. Nếu sau này làm: bản thiết kế

### Cách chơi

- Chip làm trưởng làng. Một ván dài **30 ngày**, có nút dừng và tua nhanh.
- Bản đồ có sông và đồi, tạo từ hạt giống. "Làng hôm nay" cho mọi người cùng một bản đồ; Thách bạn gửi kèm hạt giống.
- Tiền đổi thành **"viên gạch"**: chỉ là điểm trong ván, không mua bán, không quy ra tiền thật.
- Người chơi dỡ công trình thì được trả lại một phần gạch. Làng không bao giờ sụp đổ; dân chỉ chuyển sang nhà khác.
- Năm mục tiêu soạn sẵn mỗi bản đồ, hiện từ đầu, thứ tự cố định. Không có gì ngẫu nhiên trong lúc chơi hay lúc nhận thưởng.

| Công trình | Tác dụng trong game |
| --- | --- |
| Nhà | Thêm dân, tối đa cao hơn khi mát và sạch |
| Cây, công viên | Làm mát các ô cạnh. **Không lọc sạch khói xưởng** (mục 7) |
| Xưởng | Nhiều gạch, làm bẩn không khí các ô gần |
| Cửa hàng | Ít gạch hơn, không làm bẩn |
| Đường | Nhà phải nối đường mới có người ở |
| Trạm xe buýt | Bớt xe trên đoạn đường gần đó |

### Tính điểm: không nên dùng số ngày

Đề xuất ban đầu là "số ngày đạt mục tiêu, ít hơn là tốt hơn". Đã thử bằng mô phỏng trên luật nháp (lưới 9x9, một bản đồ, bốn kiểu người chơi, 400 ván mỗi kiểu, tối đa 60 ngày; mục tiêu 400 dân, ít nhất 90% ở chỗ sạch):

| Kiểu người chơi | Đạt mục tiêu | Số ngày, giữa | Số kết quả khác nhau | Điểm 30 ngày, giữa | Số kết quả khác nhau |
| --- | --- | --- | --- | --- | --- |
| Bấm bừa | 41% | 33 | 33 | 4.300 | 355 |
| Nhiều xưởng, không nhìn chỗ | gần 0% | – | 1 | 3.785 | 335 |
| Nhìn chỗ, dùng cửa hàng | 100% | 20 | **4** | 8.795 | 118 |
| Nhìn chỗ, dùng xưởng | 100% | 18 | **4** | 11.910 | 198 |

- Tính bằng số ngày thì người chơi giỏi gần như **luôn hoà nhau**, còn người không đạt mục tiêu thì không có điểm.
- **Đề xuất: điểm là tổng số dân sống ở chỗ không khí sạch, cộng lại qua 30 ngày. Cao hơn là tốt hơn (DESC).** Ai chơi hết ván cũng có điểm, và điểm phân biệt được người chơi giỏi.
- Kỷ lục giữa các bản đồ khác nhau chưa so được thẳng. Khi làm phải chỉnh để mọi bản đồ khó ngang nhau, hoặc chỉ ghi kỷ lục ở một bản đồ cố định.

Mô phỏng chỉ thử cách tính điểm, chưa chứng minh game vui.

### Màn hình và điều khiển

- **Lưới 9x9, không phải 15x15.** Ở 390x844, ô trên lưới nghiêng 15x15 chỉ rộng khoảng 26 px; 9x9 được khoảng 43 px nhưng chỉ cao khoảng 22 px, vẫn dưới mức 44 px.
- Vì vậy **chạm hai bước**: chạm ô thì hiện bóng công trình và vùng ảnh hưởng, chạm nút "Đặt" to ở dưới để xác nhận. Kéo để đổi ô, chụm hai ngón để phóng to.
- 390x844: bản đồ ở giữa, một hàng công trình ở đáy, số dân, gạch, ngày ở trên.
- 1440x900: bản đồ chiếm phần lớn, bảng công trình bên trái, mục tiêu và tin bên phải. Chuột rê để xem trước, bấm để đặt.

### Lưu tiến trình

Dùng `G9K.load()` và `G9K.save()` theo [tài liệu 100](100-ban-luu-toan-cuc.md): giữ ván đang dở, mục tiêu đã đạt và sổ học tập. Có "Chơi lại từ đầu" kèm hộp xác nhận, giữ kỷ lục. Ván Thách bạn và ván ngày khai trong `round`.

### Điểm "có điểm, kỷ lục, Thách bạn": 75

Cùng hạt giống thì cùng bản đồ, không có may rủi, điểm không có trần. Trừ vì kỷ lục giữa các bản đồ khó so và một ván dài hơn các game đang được Thách bạn nhiều. Nếu giữ cách tính bằng số ngày thì mục này chỉ còn khoảng 58.

### Điểm "làm đẹp trong một đợt": 65

Vẽ nghiêng bằng canvas thì kho đã có kinh nghiệm. Trừ vì cần khoảng sáu loại công trình với vài mức lớn, người và xe đi lại, mà game cùng thể loại trên cổng khác thường có cảnh 3D đông đúc. Chưa mở được phần chơi của các game đó để so, nên đây là phỏng đoán.

## 7. Kiểm dữ kiện khoa học

Mạng của phiên chặn EPA, WHO, NBER, NACTO và nhiều trang tạp chí, nên ưu tiên bài gốc mở được trên PubMed Central. Không dùng Wikipedia.

- **Đã mở:** đọc được phần tóm tắt trên trang gốc.
- **Trích đoạn:** chỉ thấy câu do công cụ tìm kiếm trả về. **Chưa kiểm chứng.**

| Điều game định nói | Nguồn nói gì | Nguồn | Mức kiểm |
| --- | --- | --- | --- |
| Thành phố thường nóng hơn vùng quanh nó; ít cây và nhiều mặt bê tông là một phần lý do | Đúng ý này; nghiên cứu ở TP. Hồ Chí Minh | [PMC5922196](https://pmc.ncbi.nlm.nih.gov/articles/PMC5922196/) | Đã mở |
| Cây làm mát không khí quanh nó, rõ nhất lúc trưa nắng | Mát hơn khoảng 1,6 °C giữa trưa trời quang, ít hơn khi có mây; đo ở New Haven, Mỹ | [PMC10862499](https://pmc.ncbi.nlm.nih.gov/articles/PMC10862499/) | Đã mở |
| Mặt bê tông giữ nóng tới buổi tối | Ấm hơn rõ nhất lúc 17–20 giờ, khoảng 1,1 °C | cùng bài trên | Đã mở |
| Công viên mát hơn chỗ không có cây | Trung bình khoảng 1 °C (Bowler và cộng sự, 2010), do một bài khác dẫn lại | [PMC8910066](https://pmc.ncbi.nlm.nih.gov/articles/PMC8910066/) | **Chưa kiểm chứng** |
| Nhà máy thải chất độc làm bẩn không khí chủ yếu ở gần nó | Chỉ thấy ảnh hưởng trong vòng 1 dặm (khoảng 1,6 km); 1.600 nhà máy ở Mỹ | [PMC4847734](https://pmc.ncbi.nlm.nih.gov/articles/PMC4847734/) | Đã mở |
| Cây lọc sạch khói bụi | **Sai nếu nói mạnh.** Cây trong đô thị ở Anh chỉ giảm bụi PM2.5 trung bình khoảng 1%; giảm từ nguồn thải có ích hơn | [PMC7536036](https://pmc.ncbi.nlm.nih.gov/articles/PMC7536036/) | Đã mở |
| Hàng cây trên phố đông xe luôn làm sạch không khí | **Sai.** Mùa hè ở Rotterdam, phố đông xe nhiều cây có NO₂ và muội than cao hơn, vì tán lá giữ khí thải lại | [PMC11844741](https://pmc.ncbi.nlm.nih.gov/articles/PMC11844741/) | Đã mở |
| Khí thải xe giảm dần khi xa đường | Phần lớn về mức nền sau khoảng 115–570 m | [PMC6716115](https://pmc.ncbi.nlm.nih.gov/articles/PMC6716115/) | **Chưa kiểm chứng** |
| Người đi xe buýt chuyển sang ô tô riêng thì đường đông hơn | Mô hình cho đô thị Mỹ: 25% người đi xe công cộng và đi chung chuyển sang ô tô một mình thì mỗi ngày đi về lâu thêm 12 phút (New York) tới 20 phút (San Francisco) | [PMC9833534](https://pmc.ncbi.nlm.nih.gov/articles/PMC9833534/) | Đã mở |
| Xe công cộng ngừng chạy thì đường kẹt hơn | Los Angeles năm 2003: thời gian chậm trễ trên cao tốc tăng 47% | [NBER w18757](https://www.nber.org/papers/w18757) | **Chưa kiểm chứng** |
| Thêm xe buýt là hết kẹt đường | **Các nguồn không thống nhất.** Một nghiên cứu lớn ở Mỹ kết luận thêm đường hay thêm xe công cộng khó làm giảm kẹt xe | [NBER w15376](https://www.nber.org/papers/w15376) | **Chưa kiểm chứng** |

Hệ quả cho luật chơi:

- **Cây chỉ làm mát, không xoá khói.** Muốn sạch thì dời xưởng ra xa hoặc bớt xưởng.
- **Trạm xe buýt** chỉ nói "một xe chở được nhiều người, nên bớt xe riêng", không hứa hết kẹt đường.
- Số ô bị ảnh hưởng, số dân và số gạch là số của trò chơi. Sổ học tập phải ghi rõ.
- Các con số trên phần lớn đo ở Mỹ và châu Âu, không ghi thành số của Việt Nam.
- Chưa có tiến sĩ nào xác nhận. Chưa được ghi nhãn "Đã kiểm chứng kiến thức".

## 8. Luật cứng nếu làm

- Không gọi mạng ra ngoài, không AI lúc chơi; mọi tệp nằm trong `public/g/`.
- Không quảng cáo, không mua bán, không tiền thật.
- Không quay thưởng, không hộp quà, không phần thưởng phụ thuộc may rủi. Hạt giống chỉ dùng để tạo bản đồ và ai cũng thấy bản đồ trước khi đặt.
- Không máu me, không thiên tai gây chết người.
- Không camera, không micro, không hỏi hay hiện tên người chơi trong game.
- Đồ trang trí của Chip mà người chơi đã nhận không đi vào game và không ảnh hưởng luật chơi hay điểm ([tài liệu 44](44-he-vat-pham-chip.md), mục 2).
- Tên linh vật luôn viết "Chip". Đủ 12 ngôn ngữ như các game tự làm khác.
- Không lấy tên, hình hay giao diện của game xây thành phố có thương hiệu.

## 9. Cần chủ dự án quyết

1. Đồng ý **chưa làm**, chấm lại sau khi hai game Chip nói trên có số liệu?
2. Chip thiết kế vườn (PR #432) có lên kệ không? Đây là điều đổi điểm nhiều nhất.
3. Chủ dự án có biết bản gốc Sky Metropolis của @ammaar và giấy phép của nó không? Chỉ cần trả lời nếu muốn chép mã.
