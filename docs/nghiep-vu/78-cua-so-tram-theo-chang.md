# 78 · Cửa sổ Trạm 9KShip đổi cảnh theo chặng

Chủ dự án duyệt hướng ngày 22/12/2026 (qua phiên cha). Nhánh `claude/station-window-scenes`, nối tiếp tài liệu 75. Không có SQL, không có bảng mới.

**Trạng thái:** đã soát kiến thức (tài liệu 78b) và đã sửa theo kết quả. Phiên cha báo chủ dự án đã duyệt ảnh ngày 22/12/2026.

## 1. Ý chính

Trạm giữ nguyên, chỉ **cảnh ngoài cửa sổ** đổi theo chặng tàu của người chơi đã tới. Ý "giữ căn phòng, đổi khung cảnh" lấy từ roomGPT; không dùng mã, ảnh hay dịch vụ nào của họ.

Đây không phải đổi theme hành tinh: màu trang, căn phòng và mười món không đổi (tài liệu 23, luật file 03).

## 2. Luật

- **Tới chặng nào có cảnh chặng đó.** Chặng đã tới = số chặng đã xong + 1, tính trên tàu riêng, và chỉ tới chặng đã mở nội dung (`RELEASED_UP_TO`, nay là 2). Người chơi hôm nay thấy được cảnh Trái Đất và Mặt Trăng; tám cảnh còn lại tự có khi chặng mở, không phải sửa mã.
- Cần sửa món **Cửa sổ ngắm sao** (cấp 3) trước, như tài liệu 75. Chưa sửa thì vẫn thấy ván gỗ.
- **Cảnh đã mở không bao giờ khoá lại.** Số chặng đã xong không giảm, và máy cũng nhớ chặng xa nhất đã hiện, nên mất mạng vẫn còn đủ cảnh.
- **Xem lại cảnh cũ:** chạm cửa sổ, chọn cảnh trong thẻ. Lựa chọn được giữ cho tới khi tàu đến chặng mới; khi đó cửa sổ hiện cảnh mới.
- Không đếm ngược, không chấm đỏ, không nút "Nhận", không liệt kê cảnh còn thiếu. Chỉ có câu "Khi tàu của bạn tới chặng mới, cửa sổ có thêm một cảnh."
- Không người ngoài hành tinh, không UFO, không chuyện bí ẩn (luật A8).

## 3. Mười cảnh và nguồn

Cột "Ngoài đời" là câu người chơi đọc. Nguồn **đậm** là nguồn hiện trên trang (bấm mới mở).

| Chặng | Nhìn từ đâu | Trong hình | Ngoài đời | Nguồn |
| --- | --- | --- | --- | --- |
| 1 Trái Đất | Mặt đất, buổi tối tháng 12 ở Việt Nam | Sao thật quanh chòm Lạp Hộ đang mọc nằm nghiêng ở phía đông; Sirius, Aldebaran, Capella | Betelgeuse màu cam đỏ nguội hơn Rigel màu trắng xanh | **[NASA · Betelgeuse](https://science.nasa.gov/universe/what-is-betelgeuse-inside-the-strange-volatile-star/)**, **[NASA · chòm Lạp Hộ, so với Rigel](https://science.nasa.gov/universe/stories/quick-reads/discovering-the-universe-through-the-constellation-orion/)**, [NASA · Visible light](https://science.nasa.gov/ems/09_visiblelight/) |
| 2 Mặt Trăng | Mặt gần, vùng gần cực bắc | Trời đen giữa ban ngày, Trái Đất có pha, đất xám nhiều hố, bóng dài | Trái Đất gần như đứng yên trên trời và có pha | **[NASA StarChild](https://starchild.gsfc.nasa.gov/docs/StarChild/questions/question58.html)**, **[trời đen cả ngày lẫn đêm](https://starchild.gsfc.nasa.gov/docs/StarChild/questions/question52.html)** |
| 3 Sao Hỏa | Mặt đất, hoàng hôn | Trời vàng nâu, quầng xanh lam quanh Mặt Trời nhỏ | Bụi mịn làm trời quanh Mặt Trời lặn xanh lam, phần còn lại vàng tới cam | **[NASA · hoàng hôn trên Sao Hỏa](https://science.nasa.gov/solar-system/planets/mars/what-does-a-sunrise-sunset-look-like-on-mars/)**, [ảnh PIA19400](https://photojournal.jpl.nasa.gov/catalog/PIA19400) |
| 4 Sao Kim | Mặt đất | Phiến đá phẳng, ánh sáng cam, xa thì mờ, không thấy Mặt Trời | Venera 13 đáp năm 1982, chụp phiến đá phẳng trong ánh sáng cam | **[NASA NTRS · ánh sáng cam](https://ntrs.nasa.gov/citations/19870039592)**, **[NASA NSSDC](https://nssdc.gsfc.nasa.gov/imgcat/html/object_page/v13_vg261_262.html)** |
| 5 Sao Thủy | Mặt đất, ban ngày | Trời đen (suy ra, xem mục 4), Mặt Trời to, nhiều hố | Lúc gần nhất, Mặt Trời rộng gấp hơn ba lần nhìn từ Trái Đất | **[NASA · Mercury](https://www.nasa.gov/wp-content/uploads/2009/12/mercury_lithograph.pdf)** |
| 6 Sao Mộc | **Vệ tinh Europa** | Vỏ băng có gờ đôi và khe; Sao Mộc với dải mây và Vết Đỏ Lớn ở nam bán cầu | Europa luôn quay một mặt về Sao Mộc, vỏ băng nhiều vết nứt và gờ | **[ESA · Europa](https://sci.esa.int/web/juice/-/59906-juice-s-secondary-target-europa)**, **[NASA · Europa](https://science.nasa.gov/jupiter/jupiter-moons/europa/europa-facts/)** |
| 7 Sao Thổ | **Từ tàu** | Vành C, B, khe Cassini, vành A, khe Encke; bóng hành tinh in lên vành | Vành là vô số mảnh băng, phần lớn dày khoảng 10 m | **[NASA · Cassini](https://science.nasa.gov/mission/cassini/science/rings/)** |
| 8 Sao Thiên Vương | **Vệ tinh Miranda** | Đĩa xanh nhạt rất to, vành mảnh nhìn gần như nghiêng cạnh, vách đá cao | Verona Rupes cao nhiều kilômét, Voyager 2 chụp năm 1986 | **[NASA APOD](https://science.nasa.gov/image-article/apod-2020-november-29-verona-rupes-tallest-known-cliff-in-the-solar-system/)**, [NASA Space Place](https://spaceplace.nasa.gov/cliff-jumping/en/) |
| 9 Sao Hải Vương | **Vệ tinh Triton** | Băng hồng nhạt, lớp mù mỏng, hai cột phun bị gió thổi ngang | Voyager 2 thấy cột khí và bụi cao khoảng 8 km (1989) | **[NASA · cột phun trên Triton](https://science.nasa.gov/photojournal/tritons-volcanic-plumes/)**, [NASA · Triton](https://science.nasa.gov/neptune/moons/triton/) |
| 10 Mặt Trời | **Từ tàu, qua kính lọc** | Đĩa trắng ngà, rìa tối dần, vết đen | Nhìn từ vũ trụ Mặt Trời màu trắng; vết đen nguội hơn xung quanh; đừng nhìn thẳng vào Mặt Trời | **[NASA · màu Mặt Trời](https://science.gsfc.nasa.gov/attic/eclipse2017.gsfc.nasa.gov/what-color-sun.html)**, **[NASA · Sunspots](https://science.nasa.gov/sun/sunspots/)**, [an toàn khi nhìn](https://science.nasa.gov/eclipses/future-eclipses/eclipse-2023/safety/) |

Màu Sao Thiên Vương và Sao Hải Vương vẽ gần giống nhau, Sao Hải Vương xanh hơn một chút, theo nghiên cứu của Đại học Oxford năm 2024 dùng dữ liệu Hubble và VLT ([bản tin](https://www.ox.ac.uk/news/2024-01-05-new-images-reveal-what-neptune-and-uranus-really-look-0)). Ảnh Voyager xanh đậm quen thuộc đã bị tăng tương phản.

## 4. Vì sao hình đúng

`tools/brand/chip-station/windows.cjs` tính từ số thật rồi mới vẽ; phiên kiểm chứng đổi số trong `DATA` là kiểm lại được.

- **Sao trên Trái Đất:** xích kinh, xích vĩ J2000, đổi ra độ cao và phương vị ở TP. Hồ Chí Minh, 20 giờ ngày 22/12/2026. Chỉ vẽ sao sáng trong danh sách, không thêm sao ngẫu nhiên. Không vẽ Mặt Trăng, dù tối hôm đó trăng gần tròn, vì cảnh dùng cho cả mùa.
- **Độ to trên trời:**

| Nhóm cùng độ phóng | Vật | Bề ngang trên trời |
| --- | --- | --- |
| Mặt Trăng, Sao Hỏa, Sao Thủy | Trái Đất từ Mặt Trăng | 1,9° |
| | Mặt Trời từ Sao Hỏa | 0,35° |
| | Mặt Trời từ Sao Thủy (điểm gần nhất) | 1,7° |
| Các vệ tinh | Sao Mộc từ Europa | 12,2° |
| | Sao Thiên Vương từ Miranda | 22,7° |
| | Sao Hải Vương từ Triton | 8,0° |

  So sánh to nhỏ chỉ đúng trong cùng một nhóm. Cửa sổ giống ống kính phóng to, không phải góc nhìn của mắt.
- **Ánh sáng:** ở Mặt Trăng, Europa, Miranda, Triton, Mặt Trời ở bên phải, nên hành tinh sáng bên phải và bóng đổ sang trái. Ở Sao Hỏa Mặt Trời ở phía trước, nên bóng đổ về phía cửa sổ.
- **Không có sao ở cảnh ban ngày trên nơi không có không khí** và cảnh từ tàu: mặt đất hay hành tinh được chiếu sáng làm mắt và máy ảnh không thấy sao mờ.
- **Vành Sao Thổ:** mép các vành theo kilômét; bóng hành tinh trên vành tính bằng hình học.
- **Vết đen:** nhân của vết lớn nhất rộng khoảng hai Trái Đất, đúng tỉ lệ với đĩa Mặt Trời.

### Chỗ đã đơn giản hoá

- Lục địa, mây, đồi núi, hố, khe băng là hình phác, không phải một địa điểm có thật. Chiều cao vách Miranda và cột phun Triton không theo tỉ lệ.
- Vách trong hình không phải Verona Rupes thật. Chỗ đứng gần cực bắc của Miranda và Triton chỉ để vẽ; vách và cột phun thật đều ở nửa nam.
- Vành Sao Thiên Vương ngoài đời rất tối; hình vẽ sáng hơn để nhìn thấy.
- Vết đen vẽ màu nâu cho dễ thấy. Thật ra vết đen vẫn sáng, chỉ tối hơn phần xung quanh.
- Quầng sáng quanh Mặt Trời ở Sao Thủy là độ chói, không phải khí quyển hay vành nhật hoa.

### Đã kiểm chứng (tài liệu 78b)

Phiên kiểm chứng soát ngày 22/12/2026, kết quả ở `78b-kiem-chung-cua-so-tram.md` (PR #307): 9 cảnh đúng, 1 cảnh sửa câu (Sao Thủy, bản tiếng Việt), 0 sai. Đã sửa theo danh sách ở mục 4 của tài liệu đó.

1. **Sao Kim:** đường dẫn ESA cũ đã hỏng (404), thay bằng bản ghi NASA NTRS nói thẳng ánh sáng chiếu xuống có màu cam. Đường dẫn NSSDC đổi từ trang mục lục sang trang ảnh có câu về phiến đá phẳng. Câu viết "trong ánh sáng màu cam", không viết "đá màu cam".
2. **Trời đen ban ngày ở Sao Thủy** là suy ra: StarChild 52 nói trời trên Mặt Trăng đen cả ngày vì không có khí quyển, và Sao Thủy chỉ có lớp khí cực loãng. Chưa có trang NASA/ESA nói thẳng về Sao Thủy.
3. **Chiều cao Verona Rupes:** các trang NASA ghi từ 5 km tới 20 km, nên câu chữ giữ "nhiều kilômét".
4. **Số trong `windows.cjs`:** bán kính các hành tinh lớn, quỹ đạo ba vệ tinh, mép vành Sao Thổ và toạ độ 66 sao đã đối chiếu, xem mục 3 của 78b. Mép vành Sao Thiên Vương, bán kính Mặt Trời, Trái Đất và khoảng cách Sao Hỏa, Sao Thủy, Mặt Trăng chưa thấy bảng NASA, mới khớp kiến thức nền.

5. **Sao Hỏa, Triton, Trái Đất:** hai trang `www.jpl.nasa.gov` chặn công cụ tự động nên không kiểm được, đã thay bằng trang NASA khác nói cùng ý. Trái Đất thêm trang có câu so Betelgeuse với Rigel.

Cả 15 đường dẫn hiện trên trang đã mở được ngày 22/12/2026. Còn lại: 10 bản dịch chưa có người bản ngữ đọc.

## 5. Kỹ thuật

| Tệp | Việc |
| --- | --- |
| `tools/brand/chip-station/windows.cjs` | Vẽ mười cảnh; `make.cjs` lồng vào khung cửa sổ cũ |
| `public/brand/chip-station/window.svg`, `window-<chặng>.svg` | Cảnh Trái Đất là `window.svg`; mỗi file dưới 11 kB, chưa nén |
| `src/lib/chip/window.ts` | Luật: chặng đã tới, cảnh đang mở, cảnh đang hiện (hàm thuần) |
| `src/components/chip-window/` | Phần cảnh trong thẻ cửa sổ, chữ 12 ngôn ngữ, nguồn |
| `tools/screens/window-shots.cjs` | Chụp ảnh từng cảnh |
| `tests/player/chip-window.test.ts`, `tests/mobile/chip-station.test.mjs` | Test luật, số đo, câu chữ; test trên trình duyệt |

- **Lưu trên máy:** IndexedDB `meta`, khoá `chipWindow:<playerId>` = `{ reached, pick }`. Không gửi lên máy chủ. Đổi máy thì cảnh vẫn đủ vì tính lại từ Hành trình; chỉ lựa chọn "xem cảnh cũ" là riêng từng máy.
- **Tải:** phòng chỉ tải một cảnh. Phần chọn cảnh tải khi mở thẻ cửa sổ. `/chip/station` 171,1/175 kB.
- Không gọi mạng ra ngoài. Nguồn là đường dẫn, chỉ mở khi người chơi bấm.

## 6. Ảnh

Người chơi giả lập. Cảnh từ Sao Hỏa trở đi được mở sẵn bằng bộ nhớ máy để chụp, vì chặng chưa phát hành.

| Cảnh | 390×844 | 1440×900 |
| --- | --- | --- |
| Trái Đất | ![](anh/78-earth-390.webp) | ![](anh/78-earth-1440.webp) |
| Mặt Trăng | ![](anh/78-moon-390.webp) | ![](anh/78-moon-1440.webp) |
| Sao Hỏa | ![](anh/78-mars-390.webp) | ![](anh/78-mars-1440.webp) |
| Sao Kim | ![](anh/78-venus-390.webp) | ![](anh/78-venus-1440.webp) |
| Sao Thủy | ![](anh/78-mercury-390.webp) | ![](anh/78-mercury-1440.webp) |
| Sao Mộc | ![](anh/78-jupiter-390.webp) | ![](anh/78-jupiter-1440.webp) |
| Sao Thổ | ![](anh/78-saturn-390.webp) | ![](anh/78-saturn-1440.webp) |
| Sao Thiên Vương | ![](anh/78-uranus-390.webp) | ![](anh/78-uranus-1440.webp) |
| Sao Hải Vương | ![](anh/78-neptune-390.webp) | ![](anh/78-neptune-1440.webp) |
| Mặt Trời | ![](anh/78-sun-390.webp) | ![](anh/78-sun-1440.webp) |
| Chế độ tối | ![](anh/78-moon-toi-390.webp) | ![](anh/78-moon-toi-1440.webp) |
| Khác | ![Tiếng Ả Rập](anh/78-moon-ar-390.webp) | ![Chọn lại cảnh cũ](anh/78-chon-canh-390.webp) |
