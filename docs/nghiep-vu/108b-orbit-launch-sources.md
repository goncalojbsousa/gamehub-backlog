# 108b · Nguồn kiến thức của Chip Phóng Tàu

Tra ngày 23/12/2026. **Chưa có tiến sĩ nào xác nhận.** Cột "Cách đọc": *Gốc* là đã mở trang và thấy con số; *Trích* là đọc qua đoạn trích của kết quả tìm kiếm trên nasa.gov hoặc esa.int, chưa đọc cả trang.

## 1. Số liệu hành tinh dùng trong luật chơi

- Khối lượng: [NASA NSSDCA, Planetary Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/) (Gốc, bản cập nhật 13/11/2026).
- Bán kính trung bình: lấy lại từ `src/lib/journey/ephemeris.ts` của Hành trình Hệ Mặt Trời, để cả trang dùng một bộ số. Test so hai nơi với nhau.

## 2. Từng trang sổ

| Trang sổ (`flight-…`) | Con số | Nguồn | Cách đọc |
| --- | --- | --- | --- |
| moon | 384.400 km; 1,6 và 9,8 m/s² | [Moon Facts](https://science.nasa.gov/moon/facts/); Fact Sheet | Trích; Gốc |
| mars | Vận tốc thoát 11,2 và 5,0 km/s | Fact Sheet | Gốc |
| behind | 4,87 ÷ 5,97 = 0,816 | Fact Sheet, tự chia | Gốc |
| home | Đốt 34 giây, vòng qua Mặt Trăng về nhà | [Houston, We've Had a Problem](https://www.nasa.gov/history/houston-weve-had-a-problem/) và các trang Apollo 13 của NASA | Trích |
| mercury | 5/2/1974 và 29/3/1974; tàu đầu tiên dùng một hành tinh để tới hành tinh khác | [Mariner 10](https://science.nasa.gov/mission/mariner-10/) | Trích |
| bends | 86,8 ÷ 5,97 = 14,5; 102 ÷ 5,97 = 17,1. Chỉ Voyager 2 từng tới | Fact Sheet, tự chia; [Voyager 2](https://science.nasa.gov/mission/voyager/voyager-2/) | Gốc; Trích |
| juno | 9/10/2013; thêm khoảng 3,9 km/s; tới Sao Mộc 2016 | [JPL 2013-360](https://www.jpl.nasa.gov/news/nasas-juno-gives-starship-like-view-of-earth-flyby/) | Trích |
| pluto | 28/2/2007; 9.000 dặm/giờ (khoảng 14.500 km/giờ); ngắn lại chừng ba năm; 14/7/2015 | [NASA 18/1/2007](https://www.nasa.gov/news-release/nasa-spacecraft-en-route-to-pluto-prepares-for-jupiter-encounter/), [APL](https://pluto.jhuapl.edu/Mission/The-Path-to-Pluto-and-Beyond.php) | Gốc; Trích |
| voyager1 | 5/3/1979 và 12/11/1980 | [Voyager 1 tới Sao Mộc](https://www.nasa.gov/history/40-years-ago-voyager-1-explores-jupiter/), [tới Sao Thổ](https://www.nasa.gov/history/40-years-ago-voyager-1-explores-saturn/) | Trích |
| messenger | Trái Đất 1, Sao Kim 2, Sao Thủy 3; 18/3/2011 (giờ UTC) | [Tài liệu báo chí NASA](https://www.nasa.gov/wp-content/uploads/2015/04/525164main_mercurymoi_pk.pdf) | Trích |
| galileo | 10/2/1990; 8/12/1990; 8/12/1992; 7/12/1995 | [Galileo](https://science.nasa.gov/mission/galileo/) | Gốc |
| cassini | Khoảng 7 km/s ở Sao Kim năm 1998; 1/7/2004 (giờ UTC) | [Dòng thời gian Cassini](https://science.nasa.gov/mission/cassini/the-journey/timeline/) | Gốc |
| burn | Khái niệm đốt để đổi vận tốc | Suy ra từ các chuyến ở trên (Apollo 13, Rosetta) | |
| deep | Hiệu ứng Oberth; Artemis I | [NTRS 20100033146](https://ntrs.nasa.gov/citations/20100033146), [NTRS 20230010126](https://ntrs.nasa.gov/api/citations/20230010126/downloads/Artemis1%20Offnominal%20Trajectory%20Design%20and%20Optimization%20Rev%201.pdf) | Trích |
| juice | 19 và 20/8/2024; lần đầu tiên; 100–150 kg nhiên liệu | [ESA](https://www.esa.int/Science_Exploration/Space_Science/Juice/Juice_rerouted_to_Venus_in_world_s_first_lunar-Earth_flyby) | Trích |
| rosetta | 2005, 2007 (hai lần), 2009; 6/8/2014 | [ESA, dòng thời gian Rosetta](https://www.esa.int/Education/Teach_with_Rosetta/Rosetta_timeline) | Trích |
| uranus | 24/1/1986; 81.500 km | [Voyager 2](https://science.nasa.gov/mission/voyager/voyager-2/) | Trích |
| neptune | 12 năm thay vì 30 năm; 25/8/1989; 4.800 km | [Planetary Voyage](https://science.nasa.gov/mission/voyager/planetary-voyage/) | Gốc (30 thành 12 năm); Trích |
| photos | 3,7 m/s² ở cả Sao Hỏa và Sao Thủy | Fact Sheet | Gốc |
| inner | Chín lần lướt qua: 1 Trái Đất, 2 Sao Kim, 6 Sao Thủy; phóng 20/10/2018 | [ESA BepiColombo](https://www.esa.int/Science_Exploration/Space_Science/BepiColombo/BepiColombo_flies_by_Venus_en_route_to_Mercury) | Trích |
| there | 22/9/2017 và 24/9/2023, bang Utah | [OSIRIS-REx](https://science.nasa.gov/mission/osiris-rex/) | Trích |
| giants | 12/1974 và 1/9/1979 | [Pioneer 11](https://science.nasa.gov/mission/pioneer-11/) | Trích |
| vvej | 1998, 1999 (hai lần), 30/12/2000; gần bảy năm | [Quỹ đạo Cassini](https://science.nasa.gov/resource/cassini-trajectory/), dòng thời gian Cassini | Trích; Gốc |
| grand | Khoảng 175 năm một lần, không cần động cơ lớn | [Planetary Voyage](https://science.nasa.gov/mission/voyager/planetary-voyage/) | Gốc |

## 3. Trang "Chip mách"

- `behind`, `front`, `same`: [A Gravity Assist Primer](https://science.nasa.gov/learn/basics-of-space-flight/primer/) (Gốc). Trang này nói tốc độ so với hành tinh lúc vào và ra bằng nhau, và Galileo bay trước mặt mặt trăng Io để giảm năng lượng.
- `escape`: Fact Sheet (Gốc).
- `closer`, `slower`, `climb`: định luật hấp dẫn của Newton, kiến thức phổ thông.
- `camera`: lời khuyên cách chơi, không phải kiến thức.
- `deep`: như trang `deep` ở bảng trên.

## 4. Chỗ các nguồn không khớp nhau

- Juno: đa số trang NASA ghi 3,9 km/s, một tài liệu báo chí của JPL ghi 7,3 km/s. Game dùng 3,9 vì có trong thông cáo năm 2013.
- New Horizons: các nguồn ghi ba, 3,7 hoặc năm năm. Game viết "chừng ba năm".
- Ngày Voyager 2 tới Sao Thổ (25 hay 26/8/1981) khác nhau vì múi giờ, nên game không ghi ngày này.
- BepiColombo: chưa kiểm được trạng thái vào quỹ đạo cuối năm 2026, nên game chỉ nói về số lần lướt qua.
- Trang NASA về Parker Solar Probe không nêu số lần qua Sao Kim, nên không đưa vào game.
