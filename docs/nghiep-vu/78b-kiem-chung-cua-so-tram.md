# 78b · Kiểm chứng cửa sổ Trạm 9KShip theo chặng

Ngày soát: 22/12/2026. Bản được đọc: PR #305, commit `86df0ff` (`docs/nghiep-vu/78-cua-so-tram-theo-chang.md`, `tools/brand/chip-station/windows.cjs`, `src/components/chip-window/copy.ts` và `sources.ts`). Tài liệu này chỉ ghi kết quả, không sửa mã của #305.

## 1. Kết quả

| Mức | Số cảnh | Cảnh |
| --- | --- | --- |
| Đúng | 9 | Trái Đất, Mặt Trăng, Sao Hỏa, Sao Kim, Sao Mộc, Sao Thổ, Sao Thiên Vương, Sao Hải Vương, Mặt Trời |
| Sửa câu | 1 | Sao Thủy (chỉ bản tiếng Việt) |
| Sai | 0 | |

Ngoài câu chữ, có **hai nguồn hiển thị cần đổi hoặc thêm** (Sao Kim, Mặt Trăng) và ba chỗ nên ghi rõ hơn trong tài liệu 78. Mục 4 liệt kê đủ.

### Giới hạn cần biết

- **Phiên này cũng không mở được trang NASA, ESA hay Oxford.** Mạng của môi trường chặn các tên miền đó (lỗi 403 từ proxy). Vì vậy mọi trang dưới đây đọc ở mức **trích đoạn**: thấy qua công cụ tìm kiếm, chưa đọc nguyên trang. Riêng yêu cầu "mở trang gốc từng nguồn" **chưa làm được**.
- Tìm kiếm có trả về các đường dẫn hiển thị trên trang, nên các trang đó có tồn tại. Chưa bấm thử từng đường dẫn.
- Phần tính toán (mục 3) chạy lại bằng máy, không phụ thuộc mạng.
- Đã vẽ và nhìn mười hình từ `windows.cjs`. Chưa soát hết mười ngôn ngữ dịch, chỉ so câu Sao Thủy.

## 2. Từng câu người chơi đọc

| Cảnh | Kết luận | Nguồn nói gì | Nguồn (trích đoạn) |
| --- | --- | --- | --- |
| Trái Đất: Betelgeuse cam đỏ nguội hơn Rigel trắng xanh | **Đúng** | Rigel nóng hơn Betelgeuse hàng nghìn độ nên sáng màu trắng xanh | [NASA · Orion](https://science.nasa.gov/universe/discovering-the-universe-through-the-constellation-orion/), [NASA · Visible Light](https://science.nasa.gov/ems/09_visiblelight/) |
| Mặt Trăng: Trái Đất gần như đứng yên, có pha, trời đen | **Đúng**, thiếu nguồn hiển thị cho chữ "đen" | Trang 58: Trái Đất gần như ở nguyên một chỗ và đủ các pha mỗi tháng. Trang 52: trên Mặt Trăng trời đen cả ngày lẫn đêm | [StarChild 58](https://starchild.gsfc.nasa.gov/docs/StarChild/questions/question58.html), [StarChild 52](https://starchild.gsfc.nasa.gov/docs/StarChild/questions/question52.html) |
| Sao Hỏa: xanh lam quanh Mặt Trời lặn, xa hơn vàng cam | **Đúng** | "The rest of the sky is yellow to orange" (Mark Lemmon) | [NASA JPL](https://www.jpl.nasa.gov/news/nasas-curiosity-rover-views-serene-sundown-on-mars/) |
| Sao Kim: Venera 13, năm 1982, phiến đá phẳng, ánh sáng cam | **Đúng**, nhưng nguồn ESA không đỡ được chữ "cam" | Xem mục 2.1 | [NTRS 19870039592](https://ntrs.nasa.gov/citations/19870039592), [NSSDC](https://nssdc.gsfc.nasa.gov/imgcat/html/object_page/v13_vg261_262.html) |
| Sao Thủy: Mặt Trời "to gấp hơn ba lần" | **Sửa câu** (bản tiếng Việt) | Xem mục 2.2 | [NASA · Mercury lithograph](https://www.nasa.gov/wp-content/uploads/2009/12/mercury_lithograph.pdf) |
| Sao Mộc: Europa một mặt hướng về Sao Mộc, nhiều vết nứt và gờ | **Đúng** | "always showing the same face towards Jupiter" (ESA); có gờ cao hàng trăm mét (NASA) | [ESA](https://sci.esa.int/web/juice/-/59906-juice-s-secondary-target-europa), [NASA](https://science.nasa.gov/jupiter/jupiter-moons/europa/europa-facts/) |
| Sao Thổ: vô số mảnh băng, phần lớn chỗ dày khoảng 10 mét | **Đúng** | Trang Cassini ghi khoảng 10 mét. Trang NASA khác ghi "dưới 100 mét ở phần lớn chỗ", không trái nhau | [NASA · Cassini](https://science.nasa.gov/mission/cassini/science/rings/), [NASA · Saturn's Rings](https://science.nasa.gov/resource/saturns-rings-2/) |
| Sao Thiên Vương: Verona Rupes cao nhiều kilômét | **Đúng, nên giữ nguyên** | Xem mục 2.3 | [NASA APOD](https://science.nasa.gov/image-article/apod-2020-november-29-verona-rupes-tallest-known-cliff-in-the-solar-system/) |
| Sao Hải Vương: cột khí và bụi trên Triton cao khoảng 8 kilômét, năm 1989 | **Đúng** | Cột thẳng đứng gần 8 km, rồi gió kéo đi khoảng 150 km. Hình vẽ cột đứng rồi gập ngang là đúng | [NASA JPL](https://www.jpl.nasa.gov/news/voyager-2-discovers-eruption-on-triton/), [PIA14448](https://www.jpl.nasa.gov/images/pia14448-tritons-dark-plume/) |
| Mặt Trời: trắng khi nhìn từ vũ trụ, vết đen nguội hơn xung quanh | **Đúng** | Từ Trạm Vũ trụ, nhìn qua kính lọc, Mặt Trời màu trắng. Vết đen khoảng 4.000 K, xung quanh khoảng 6.000 K | [NASA · màu Mặt Trời](https://science.gsfc.nasa.gov/attic/eclipse2017.gsfc.nasa.gov/what-color-sun.html), [NASA · Sunspots](https://science.nasa.gov/sun/sunspots/) |

Màu hai hành tinh xanh cũng đúng: theo nhóm Irwin (MNRAS, 2024), hai hành tinh có màu xanh khá giống nhau, Sao Hải Vương xanh lam hơn một chút ([Oxford](https://www.ox.ac.uk/news/2024-01-05-new-images-reveal-what-neptune-and-uranus-really-look-0)).

### 2.1 Sao Kim: ánh sáng cam có thật, nguồn ESA thì không nói

- Trích đoạn trang ESA chỉ nói đây là ảnh do tàu Venera 13 chụp ngày 1/3/1982, vùng gần Phoebe Regio. **Không thấy câu nào về màu cam.** Ba lượt tìm riêng trên esa.int đều không ra.
- Nguồn nói thẳng là bài "The Color of the Surface of Venus" (Science, 1986; bản ghi NASA NTRS): ảnh Venera 13 được xử lý để bỏ ảnh hưởng của **"orange-colored incident radiation"**, tức ánh sáng chiếu xuống có màu cam. Sau khi bỏ, mặt đá tối và gần như không màu.
- Chú thích ảnh NSSDC cũng ghi khó biết màu thật vì khí quyển Sao Kim lọc mất ánh sáng xanh lam.
- Câu trong game viết "trong ánh sáng màu cam", không viết "đá màu cam", nên **đúng**. Tránh đổi thành "đá màu cam".

### 2.2 Sao Thủy

- **"To gấp hơn ba lần" dễ hiểu nhầm.** NASA nói về bề ngang. Tính lại: 1,73° so với 0,53°, tức rộng gấp 3,25 lần, còn diện tích gấp hơn 10 lần. Bản tiếng Anh viết "as wide", cả mười bản dịch cũng nói về bề rộng. Chỉ bản tiếng Việt mơ hồ.
- **Trời đen ban ngày:** chưa thấy trang NASA/ESA nào nói thẳng về Sao Thủy. Có một trang trên máy chủ Đại học Oregon nói thẳng: trời luôn đen vì gần như không có khí quyển để tán xạ ánh sáng ([trang](https://pages.uoregon.edu/kmatthew/satellite/mercury.htm)), nhưng trang đó ghi Mặt Trời to 2,5 lần, tức mức trung bình. Suy luận vẫn chắc: StarChild 52 nói trời trên Mặt Trăng đen cả ngày vì không có khí quyển, và [NASA · Mercury](https://science.nasa.gov/mercury/facts/) nói Sao Thủy chỉ có lớp khí cực loãng. Hình **đúng**; câu người chơi đọc không nhắc tới trời đen nên không cần thêm nguồn hiển thị.

### 2.3 Verona Rupes cao bao nhiêu

Các trang NASA không thống nhất:

| Nguồn | Con số |
| --- | --- |
| [NASA APOD 2020](https://science.nasa.gov/image-article/apod-2020-november-29-verona-rupes-tallest-known-cliff-in-the-solar-system/) | ước lượng 20 km |
| [NASA Space Place](https://spaceplace.nasa.gov/cliff-jumping/en/) | hơn 6 dặm, khoảng 10 km |
| [Phỏng vấn Chloe Beddingfield, NASA](https://www.nasa.gov/general/interview-with-chloe-beddingfield/) | tới 10 km |
| [Chú thích ảnh PIA00044](https://photojournal.jpl.nasa.gov/catalog/PIA00044) | một vách đứt gãy lớn trên Miranda, có thể 5 km (trích đoạn không gọi tên Verona Rupes) |

"Nhiều kilômét" đúng với mọi con số trên. **Không nên ghi 20 km** và không nên gọi là "cao nhất Hệ Mặt Trời" như một điều chắc chắn.

## 3. Số trong `windows.cjs`

### Bán kính và quỹ đạo

| Số | Trong mã | Bảng của NASA/JPL | Kết luận |
| --- | --- | --- | --- |
| Bán kính Sao Mộc | 71.492 km | 71.492 ([NSSDC](https://nssdc.gsfc.nasa.gov/planetary/factsheet/jupiterfact.html)) | Đúng |
| Bán kính Sao Thổ, xích đạo và cực | 60.268 / 54.364 | 60.268 / 54.364 ([NSSDC](https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturnfact.html)) | Đúng |
| Bán kính Sao Thiên Vương | 25.559 | 25.559 ([NSSDC](https://nssdc.gsfc.nasa.gov/planetary/factsheet/uranusfact.html)) | Đúng |
| Bán kính Sao Hải Vương | 24.764 | trích đoạn chỉ hiện 24.765 ([NSSDC](https://nssdc.gsfc.nasa.gov/planetary/factsheet/neptunefact.html)) | Đúng, lệch 1 km |
| Độ dẹt khi vẽ, Mộc và Thiên Vương | 0,935 / 0,977 | 66.854/71.492 = 0,935; 24.973/25.559 = 0,977 | Đúng |
| Europa cách Sao Mộc | 671.100 | 671.100 ([JPL](https://ssd.jpl.nasa.gov/sats/elem/sep.html)) | Đúng |
| Miranda cách Sao Thiên Vương | 129.900 | 129.900 ([NSSDC](https://nssdc.gsfc.nasa.gov/planetary/factsheet/uraniansatfact.html)) | Đúng |
| Triton cách Sao Hải Vương | 354.800 | 354.760 ([NSSDC](https://nssdc.gsfc.nasa.gov/planetary/factsheet/neptuniansatfact.html)), khoảng 354.800 (JPL) | Đúng |
| Mép trong vành C / B | 74.658 / 92.000 | khoảng 74.500 / 92.000 ([JPL](https://www2.jpl.nasa.gov/saturn/fact.html)) | Đúng |
| Mép ngoài vành B | 117.580 | khoảng 117.600 (JPL) | Đúng |
| Vành A, mép trong / ngoài | 122.170 / 136.775 | 122.340 / 136.780 ([NSSDC](https://nssdc.gsfc.nasa.gov/planetary/factsheet/satringfact.html)) | Đúng, lệch dưới 0,2% |
| Khe Encke | 133.589 | 133.410 (NSSDC), khoảng 133.600 (JPL) | Đúng |

Chỗ lệch lớn nhất ở vành là 179 km, bằng khoảng 0,13 điểm vẽ. Không nhìn thấy, không cần sửa. Chưa thấy bảng NASA cho mép vành Sao Thiên Vương (51.149 km), bán kính Mặt Trời, Trái Đất và khoảng cách Sao Hỏa, Sao Thủy, Mặt Trăng; các số này khớp **kiến thức nền**.

Độ to trên trời tính lại khớp cả sáu dòng của tài liệu 78: 1,9° · 0,35° · 1,7° · 12,2° · 22,7° · 8,0°.

### Toạ độ sao

- So cả **66 sao** với danh mục sao của gói mã nguồn mở `d3-celestial` 0.7.35: lệch nhiều nhất **0,012°**.
- So thêm 27 sao có trong thư viện thiên văn `ephem`: lệch nhiều nhất 0,012°.
- Độ sáng khớp trong 0,15 cấp, trừ Zeta Geminorum (3,79 trong mã, 4,01 trong danh mục). Đây là sao biến quang nên cả hai đều chấp nhận được.

### Bầu trời tháng 12 ở Việt Nam

**Đúng.** Tính bằng `ephem` cho TP. Hồ Chí Minh, 20 giờ ngày 22/12/2026, so với công thức trong mã:

| Sao | Trong mã: cao / hướng | `ephem`: cao / hướng |
| --- | --- | --- |
| Betelgeuse | 34,7° / 88° (đông) | 34,3° / 88° |
| Rigel | 40,6° / 111° | 40,3° / 111° |
| Sirius | 16,9° / 111° | 16,6° / 111° |
| Aldebaran | 54,4° / 77° | 54,1° / 77° |
| Capella | 37,3° / 39° (đông bắc) | 36,9° / 39° |

Betelgeuse mọc lúc mấy giờ (giờ Việt Nam):

| Nơi | 1/12 | 22/12 | 31/12 |
| --- | --- | --- | --- |
| TP. Hồ Chí Minh | 18:59 | 17:37 | 17:01 |
| Đà Nẵng | 18:50 | 17:28 | 16:52 |
| Hà Nội | 18:56 | 17:34 | 16:58 |

- Vậy cả tháng 12, từ khoảng 20 giờ trở đi, khắp Việt Nam đều thấy Betelgeuse ở phía đông nếu trời quang.
- Hình đúng cho **giữa và cuối tháng**. Đầu tháng, lúc 20 giờ Lạp Hộ còn thấp và Sirius vừa mới mọc (20:07 ngày 1/12 ở TP. Hồ Chí Minh); phải đợi thêm khoảng một tiếng rưỡi mới giống hình. Câu "một buổi tối tháng 12" vẫn đúng.
- Lúc đó Mặt Trăng ở chòm Kim Ngưu, sáng 96%, tức nằm ngay vùng trời này. Tài liệu 78 đã ghi rõ lý do không vẽ.
- Sao Mộc và Sao Hỏa chưa mọc, Sao Thổ ở phía tây: hình không thiếu hành tinh nào.

### Hình vẽ

- Vết Đỏ Lớn rộng khoảng 16.400 km theo tỉ lệ hình, đúng cỡ thật (hơn một Trái Đất; kiến thức nền), nằm ở 22° nam: đúng.
- Vành Sao Thiên Vương gần như nghiêng cạnh khi nhìn từ Miranda: đúng, quỹ đạo Miranda chỉ nghiêng khoảng 4,3°.
- Hướng sáng, phần tối của hành tinh và bóng đổ khớp nhau ở các cảnh đã xem.
- **Verona Rupes nằm ở 18,3° nam, 347,8° đông** ([USGS](https://planetarynames.wr.usgs.gov/Feature/6359)), gần giữa mặt hướng về Sao Thiên Vương. Đứng ở đó, hành tinh ở **trên cao**, không sát chân trời như hình. Mã ghi người xem đứng gần cực bắc, còn Voyager 2 chủ yếu chụp nửa nam của Miranda.
- Hai cột phun đã biết trên Triton cũng ở nửa nam (khoảng 49° và 57° nam), không ở gần cực bắc.
- Hai điểm trên không làm sai câu nào, vì tài liệu 78 đã nói hình không phải một địa điểm có thật. Chỉ cần ghi thêm một dòng.

## 4. Danh sách sửa

**Nên sửa trước khi gộp #305:**

1. `copy.ts`, tiếng Việt, `mercury.life`: đổi thành **"Khi Sao Thủy ở gần Mặt Trời nhất, Mặt Trời trông rộng gấp hơn ba lần so với nhìn từ Trái Đất."**
2. `sources.ts`, `venus`: thay đường dẫn ESA bằng `https://ntrs.nasa.gov/citations/19870039592` (tên "NASA"). Giữ đường dẫn NSSDC cho ý phiến đá phẳng.
3. `sources.ts`, `moon`: thêm `https://starchild.gsfc.nasa.gov/docs/StarChild/questions/question52.html` cho ý trời đen.

**Nên ghi rõ trong tài liệu 78 (không đổi gì trên màn hình):**

4. Bảng mục 3 và mục 4, Sao Thủy: ghi "Mặt Trời rộng gấp hơn ba lần"; trời đen là suy ra từ StarChild 52 và lớp khí cực loãng.
5. "Chỗ đã đơn giản hoá": thêm "Vách trong hình không phải Verona Rupes thật, và chỗ đứng gần cực bắc của Miranda, Triton chỉ để vẽ; vách và cột phun thật ở nửa nam."
6. "Cần phiên kiểm chứng xem kỹ", điểm 4: đã đối chiếu, dẫn sang tài liệu này.

**Không cần sửa:** số trong `windows.cjs`, hình vẽ, câu Verona Rupes, câu Venera 13.

## 5. Còn lại

- Mở nguyên trang các nguồn hiển thị khi mạng cho phép. Cần các tên miền: `science.nasa.gov`, `www.nasa.gov`, `www.jpl.nasa.gov`, `starchild.gsfc.nasa.gov`, `science.gsfc.nasa.gov`, `nssdc.gsfc.nasa.gov`, `ntrs.nasa.gov`, `www.esa.int`, `sci.esa.int`.
- Mười bản dịch cần người bản ngữ đọc.
