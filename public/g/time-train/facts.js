/**
 * Đoàn Tàu Thời Gian · the 54 wagons, [Vietnamese, English]. Every year has its source in docs/nghiep-vu/110b-nguon-doan-tau-thoi-gian.md.
 * y: the year, below zero for BC. about: true when historians give it as "about". route: sci | world | vn.
 * name goes on the wagon, clue is read before the wagon is placed (never a year in it), text after it, and in the notebook.
 */
(function (root) {
    'use strict';
    var F = {};
    function add(route, id, y, name, clue, text, about) { F[id] = { id: id, route: route, y: y, name: name, clue: clue, text: text, about: !!about }; }

    // ─── Khoa học và phát minh ───
    add('sci', 'paper', 105, ['Giấy của Thái Luân', 'Cai Lun’s paper'], ['Vỏ cây, giẻ và lưới cũ biến thành tờ giấy.', 'Bark, rags and old nets turn into a sheet.'],
        ['Sử nhà Hán ghi Thái Luân trình vua cách làm giấy từ vỏ cây, sợi gai, giẻ và lưới cũ. Khảo cổ còn tìm thấy mảnh giấy sớm hơn nữa.', 'Han records say Cai Lun showed the emperor how to make paper from bark, hemp, rags and nets. Even older scraps have been dug up.']);
    add('sci', 'printing', 1455, ['Sách in Gutenberg', 'Gutenberg’s book'], ['Chữ kim loại rời, xếp xong lại dùng tiếp.', 'Metal letters that can be set again and again.'],
        ['Cuốn sách lớn đầu tiên ở châu Âu in bằng chữ kim loại rời: một bộ Kinh Thánh khoảng 180 bản, in ở Mainz, Đức.', 'The first major book in Europe printed with movable metal type: a Bible of about 180 copies, made in Mainz, Germany.'], true);
    add('sci', 'copernicus', 1543, ['Mặt Trời ở giữa', 'The Sun in the middle'], ['Một cuốn sách để Trái Đất quay quanh Mặt Trời.', 'A book that sends the Earth around the Sun.'],
        ['Copernicus in sách nói Trái Đất và các hành tinh quay quanh Mặt Trời. Phải hơn một thế kỷ sau ý này mới được nhiều người chấp nhận.', 'Copernicus’s book put the Earth and planets in orbit around the Sun. It took over a century to be widely accepted.']);
    add('sci', 'jupiter-moons', 1610, ['Mặt trăng Sao Mộc', 'Moons of Jupiter'], ['Bốn chấm sáng nhỏ nhìn qua kính thiên văn.', 'Four small dots seen through a telescope.'],
        ['Galileo thấy bốn chấm sáng đổi chỗ quanh Sao Mộc. Đó là bốn mặt trăng lớn nhất của hành tinh này.', 'Galileo saw four dots changing places around Jupiter. They are the planet’s four largest moons.']);
    add('sci', 'gravity', 1687, ['Định luật Newton', 'Newton’s laws'], ['Một quy luật cho cả quả táo và Mặt Trăng.', 'One rule for an apple and for the Moon.'],
        ['Sách Principia của Newton nêu ba định luật chuyển động và định luật vạn vật hấp dẫn.', 'Newton’s Principia set out three laws of motion and the law of universal gravitation.']);
    add('sci', 'watt-engine', 1769, ['Máy hơi nước Watt', 'Watt’s steam engine'], ['Máy chạy bằng hơi nước, nay tốn ít than hơn.', 'A steam engine that now burns less coal.'],
        ['James Watt nhận bằng sáng chế cho bình ngưng riêng, giúp máy tốn ít than hơn hẳn. Ông cải tiến máy hơi nước đã có từ trước.', 'James Watt patented the separate condenser, which saved a lot of coal. He improved an engine that already existed.']);
    add('sci', 'balloon', 1783, ['Khinh khí cầu', 'Hot-air balloon'], ['Con người lần đầu rời mặt đất, nhờ khí nóng.', 'Hot air lifts people off the ground.'],
        ['Hai người bay qua Paris bằng khinh khí cầu của anh em Montgolfier. Hai tháng trước đó, một con cừu, một con vịt và một con gà trống đã bay thử.', 'Two men flew over Paris in a Montgolfier balloon. Two months earlier a sheep, a duck and a rooster had gone first.']);
    add('sci', 'vaccine', 1796, ['Vắc-xin đậu mùa', 'Smallpox vaccine'], ['Bệnh nhẹ của bò giúp người tránh bệnh nặng.', 'A mild cow illness guards against a grave one.'],
        ['Bác sĩ Jenner dùng mủ đậu bò để phòng bệnh đậu mùa. Năm 1980, thế giới tuyên bố đã xoá sổ bệnh này.', 'Doctor Jenner used cowpox to protect against smallpox. In 1980 the world declared the disease gone.']);
    add('sci', 'battery', 1800, ['Pin Volta', 'Volta’s battery'], ['Đĩa kim loại xếp chồng, kẹp vải tẩm nước muối.', 'A pile of metal discs with salty cloth between.'],
        ['Volta chồng các đĩa kim loại xen với vải tẩm nước muối. Đây là nguồn đầu tiên cho dòng điện chạy liên tục.', 'Volta stacked metal discs with salty cloth between them: the first source of a steady electric current.']);
    add('sci', 'first-railway', 1825, ['Đường sắt hơi nước', 'Steam railway'], ['Đầu máy kéo toa than và toa khách, ai cũng xem.', 'An engine pulls coal and people along rails.'],
        ['Tuyến Stockton – Darlington ở Anh khai trương. Đây là đường sắt công cộng đầu tiên dùng đầu máy hơi nước.', 'The Stockton and Darlington line opened in England: the first public railway to use steam locomotives.']);
    add('sci', 'periodic-table', 1869, ['Bảng tuần hoàn', 'Periodic table'], ['Xếp các nguyên tố thành bảng, chừa cả ô trống.', 'Elements in a table, with gaps left on purpose.'],
        ['Mendeleev xếp các nguyên tố thành bảng và chừa ô trống cho chất chưa ai biết. Sáu năm sau, gallium được tìm ra, khớp với một ô.', 'Mendeleev left gaps in his table for elements nobody knew. Six years later gallium was found, and it fitted one.']);
    add('sci', 'telephone', 1876, ['Điện thoại Bell', 'Bell’s telephone'], ['Giọng nói chạy qua dây sang phòng bên.', 'A voice runs down a wire to the next room.'],
        ['Bell nhận bằng sáng chế điện thoại. Ba ngày sau, trợ lý Watson ở phòng bên nghe rõ ông nói qua dây.', 'Bell received his telephone patent. Three days later his helper Watson heard him clearly from another room.']);
    add('sci', 'x-ray', 1895, ['Tia X', 'X-rays'], ['Lần đầu thấy xương mà không cần mổ.', 'Bones seen for the first time without surgery.'],
        ['Röntgen tìm ra một loại tia đi xuyên qua da nhưng bị xương cản lại. Ông chụp bàn tay của vợ mình.', 'Röntgen found rays that pass through skin but are stopped by bone. He took a picture of his wife’s hand.']);
    add('sci', 'airplane', 1903, ['Máy bay Wright', 'Wright airplane'], ['Hai anh em, một động cơ, 12 giây trên không.', 'Two brothers, one engine, 12 seconds in the air.'],
        ['Máy bay có động cơ của anh em Wright bay được 12 giây, xa chừng 37 mét.', 'The Wright brothers’ powered airplane flew for 12 seconds and about 37 metres.']);
    add('sci', 'penicillin', 1928, ['Penicillin', 'Penicillin'], ['Một đĩa nuôi vi khuẩn bị mốc, và điều bất ngờ.', 'A mouldy dish of bacteria holds a surprise.'],
        ['Fleming thấy vi khuẩn chết quanh một vết mốc trong đĩa nuôi. Từ đó có penicillin, một thuốc kháng sinh.', 'Fleming saw bacteria die around a patch of mould. That led to penicillin, an antibiotic.']);
    add('sci', 'dna', 1953, ['Chuỗi xoắn DNA', 'DNA double helix'], ['Hai sợi xoắn vào nhau, giữ bản thiết kế sự sống.', 'Two twisted strands hold the plan of life.'],
        ['Watson và Crick công bố hình chuỗi xoắn kép. Ảnh tia X của Rosalind Franklin đăng cùng số tạp chí.', 'Watson and Crick published the double helix. Rosalind Franklin’s X-ray image appeared in the same issue.']);
    add('sci', 'moon-landing', 1969, ['Lên Mặt Trăng', 'Moon landing'], ['Dấu giày đầu tiên trên một thế giới khác.', 'The first boot print on another world.'],
        ['Neil Armstrong và Buzz Aldrin đi trên Mặt Trăng trong chuyến Apollo 11. Michael Collins bay chờ trên quỹ đạo.', 'Neil Armstrong and Buzz Aldrin walked on the Moon on Apollo 11 while Michael Collins stayed in orbit.']);
    add('sci', 'black-hole', 2019, ['Ảnh hố đen', 'Black hole picture'], ['Nhiều kính thiên văn khắp Trái Đất cùng chụp.', 'Telescopes across the Earth take one picture.'],
        ['Các nhà khoa học công bố ảnh hố đen đầu tiên, ở thiên hà M87. Các đài khắp Trái Đất ghép lại như một kính khổng lồ.', 'Scientists showed the first image of a black hole, in galaxy M87. Telescopes around the Earth worked as one giant eye.']);

    // ─── Thế giới ───
    add('world', 'great-pyramid', -2560, ['Kim tự tháp Giza', 'Pyramid of Giza'], ['Núi đá do người xếp, lăng của vua Khufu.', 'A hill of stone, tomb of King Khufu.'],
        ['Đại kim tự tháp là lăng của vua Khufu, ban đầu cao khoảng 146 mét. Năm xây chỉ được ước tính.', 'The Great Pyramid is the tomb of King Khufu and first stood about 146 metres high. Its date is an estimate.'], true);
    add('world', 'ancient-olympics', -776, ['Thế vận hội cổ đại', 'Ancient Olympics'], ['Một cuộc chạy đua ở Olympia, có ghi tên người thắng.', 'A foot race at Olympia, and the winner’s name.'],
        ['Đây là kỳ Thế vận hội cổ đại đầu tiên còn ghi chép. Koroibos thắng cuộc chạy. Có thể đã có những kỳ sớm hơn.', 'The first ancient Olympics on record. Koroibos won the foot race. There may have been earlier Games.']);
    add('world', 'qin-unification', -221, ['Nhà Tần thống nhất', 'Qin unites China'], ['Nhiều nước về một mối, chung chữ viết và cân đo.', 'Many states become one, with one script.'],
        ['Tần Thuỷ Hoàng thống nhất Trung Quốc rồi dùng chung một kiểu chữ, một loại tiền và một hệ cân đo.', 'Qin Shi Huang united China, then set one script, one money and one system of measures.']);
    add('world', 'colosseum', 80, ['Đấu trường La Mã', 'The Colosseum'], ['Khán đài tròn cho hàng vạn người ở Rome.', 'A round arena for tens of thousands in Rome.'],
        ['Hoàng đế Titus mở cửa đấu trường, chứa được khoảng 50.000 khán giả.', 'Emperor Titus opened the arena, which held about 50,000 people.']);
    add('world', 'magna-carta', 1215, ['Đại Hiến chương', 'Magna Carta'], ['Một văn bản nói rằng vua cũng phải theo luật.', 'A charter saying even a king must obey the law.'],
        ['Vua John của Anh đóng ấn vào Magna Carta. Từ đó có ý tưởng: vua cũng không đứng trên luật.', 'King John of England sealed Magna Carta, with its idea that even a king is not above the law.']);
    add('world', 'forbidden-city', 1420, ['Tử Cấm Thành', 'Forbidden City'], ['Cung điện lớn giữa Bắc Kinh, mái ngói vàng.', 'A great palace in Beijing with golden roofs.'],
        ['Cung điện của nhà Minh ở Bắc Kinh hoàn thành sau khoảng 14 năm. Các hoàng đế sống ở đây gần năm thế kỷ.', 'The Ming palace in Beijing was finished after about 14 years. Emperors lived there for nearly five centuries.']);
    add('world', 'columbus', 1492, ['Columbus tới châu Mỹ', 'Columbus’s voyage'], ['Ba con tàu buồm từ Tây Ban Nha đi về hướng tây.', 'Three ships sail west from Spain.'],
        ['Đoàn tàu của Columbus tới quần đảo Bahamas. Người Taíno đã sống ở đó từ trước.', 'Columbus’s ships reached the Bahamas, where the Taíno people were already living.']);
    add('world', 'around-the-world', 1522, ['Vòng quanh thế giới', 'Around the world'], ['Con tàu Victoria về bến sau gần ba năm.', 'The ship Victoria comes home after three years.'],
        ['Đoàn của Magellan đi vòng quanh Trái Đất. Ông mất dọc đường, Elcano đưa tàu Victoria về cùng 18 người.', 'Magellan’s fleet circled the Earth. He died on the way; Elcano brought the Victoria home with 18 people.']);
    add('world', 'us-independence', 1776, ['Nước Mỹ độc lập', 'US independence'], ['Mười ba thuộc địa tách khỏi nước Anh.', 'Thirteen colonies leave Britain.'],
        ['Ngày 4 tháng 7, mười ba thuộc địa thông qua Tuyên ngôn Độc lập. Nước Mỹ ra đời.', 'On 4 July thirteen colonies adopted the Declaration of Independence. The United States was born.']);
    add('world', 'french-revolution', 1789, ['Cách mạng Pháp', 'French Revolution'], ['Paris: người dân đòi tự do và quyền bình đẳng.', 'Paris: people ask for liberty and equal rights.'],
        ['Cách mạng Pháp bắt đầu. Tháng 8, Quốc hội thông qua Tuyên ngôn Nhân quyền và Dân quyền.', 'The French Revolution began. In August the Assembly adopted the Declaration of the Rights of Man.']);
    add('world', 'eiffel-tower', 1889, ['Tháp Eiffel', 'Eiffel Tower'], ['Tháp sắt cao 300 mét cho một hội chợ.', 'An iron tower 300 metres high, for a fair.'],
        ['Tháp Eiffel xây xong sau khoảng hai năm, kịp cho hội chợ thế giới ở Paris.', 'The Eiffel Tower was finished in about two years, in time for the World’s Fair in Paris.']);
    add('world', 'women-vote', 1893, ['Phụ nữ được bầu cử', 'Women win the vote'], ['New Zealand đi trước cả thế giới.', 'New Zealand goes first.'],
        ['New Zealand là nước tự quản đầu tiên cho mọi phụ nữ trưởng thành quyền bầu cử.', 'New Zealand became the first self-governing country to give all adult women the vote.']);
    add('world', 'modern-olympics', 1896, ['Olympic hiện đại', 'Modern Olympics'], ['Đại hội thể thao xưa trở lại, ở Athens.', 'An old sports festival returns, in Athens.'],
        ['Kỳ Olympic hiện đại đầu tiên diễn ra ở Athens, có vận động viên của 14 nước.', 'The first modern Olympic Games were held in Athens, with athletes from 14 nations.']);
    add('world', 'first-world-cup', 1930, ['World Cup đầu tiên', 'First World Cup'], ['Mười ba đội bóng gặp nhau ở Uruguay.', 'Thirteen football teams meet in Uruguay.'],
        ['Uruguay đăng cai và vô địch kỳ World Cup bóng đá đầu tiên. Có 13 đội tham dự.', 'Uruguay hosted and won the first football World Cup. Thirteen teams took part.']);
    add('world', 'united-nations', 1945, ['Liên Hợp Quốc', 'United Nations'], ['Các nước lập một nơi để cùng giữ hoà bình.', 'Countries build a place to keep the peace.'],
        ['Liên Hợp Quốc ra đời ngày 24 tháng 10 với 51 nước thành viên đầu tiên.', 'The United Nations began on 24 October with 51 founding members.']);
    add('world', 'everest', 1953, ['Lên đỉnh Everest', 'Top of Everest'], ['Hai người đứng trên đỉnh núi cao nhất.', 'Two climbers stand on the highest mountain.'],
        ['Tenzing Norgay và Edmund Hillary là hai người đầu tiên được ghi nhận lên tới đỉnh Everest.', 'Tenzing Norgay and Edmund Hillary were the first people known to reach the top of Everest.']);
    add('world', 'asean', 1967, ['ASEAN ra đời', 'ASEAN is founded'], ['Năm nước Đông Nam Á bắt tay nhau ở Bangkok.', 'Five nations join hands in Bangkok.'],
        ['Indonesia, Malaysia, Philippines, Singapore và Thái Lan lập ASEAN. Việt Nam gia nhập năm 1995.', 'Indonesia, Malaysia, the Philippines, Singapore and Thailand founded ASEAN. Viet Nam joined in 1995.']);
    add('world', 'child-rights', 1989, ['Quyền trẻ em', 'Rights of the child'], ['Lời hứa của các nước với mọi bạn nhỏ.', 'A promise from countries to every child.'],
        ['Liên Hợp Quốc thông qua Công ước về Quyền trẻ em. Việt Nam là nước châu Á đầu tiên phê chuẩn, năm 1990.', 'The UN adopted the Convention on the Rights of the Child. Viet Nam was the first in Asia to ratify it, in 1990.']);

    // ─── Việt Nam ───
    add('vn', 'trung-sisters', 40, ['Hai Bà Trưng', 'The Trưng Sisters'], ['Hai chị em phất cờ khởi nghĩa ở Hát Môn.', 'Two sisters raise their flag at Hát Môn.'],
        ['Mùa xuân, Trưng Trắc và Trưng Nhị dựng cờ khởi nghĩa ở Hát Môn, chống lại sự cai trị của nhà Hán.', 'In spring, Trưng Trắc and Trưng Nhị began their uprising at Hát Môn against Han rule.']);
    add('vn', 'van-xuan', 544, ['Nước Vạn Xuân', 'Vạn Xuân'], ['Lý Bí lên ngôi, đặt một tên nước mới.', 'Lý Bí takes the throne and names a new state.'],
        ['Lý Bí lên ngôi vua, đặt tên nước là Vạn Xuân, dựng kinh đô ở vùng cửa sông Tô Lịch.', 'Lý Bí became king, named the state Vạn Xuân and set his capital by the mouth of the Tô Lịch river.']);
    add('vn', 'bach-dang-938', 938, ['Bạch Đằng, Ngô Quyền', 'Bạch Đằng, Ngô Quyền'], ['Cọc nhọn dưới sông, chờ con nước rút.', 'Stakes in the river wait for the tide to fall.'],
        ['Ngô Quyền thắng quân Nam Hán trên sông Bạch Đằng, mở ra thời kì độc lập lâu dài.', 'Ngô Quyền defeated the Southern Han on the Bạch Đằng river and opened a long era of independence.']);
    add('vn', 'thang-long', 1010, ['Dời đô Thăng Long', 'Move to Thăng Long'], ['Kinh đô rời Hoa Lư ra vùng đất rộng.', 'The capital leaves Hoa Lư for open land.'],
        ['Lý Thái Tổ dời đô từ Hoa Lư ra thành Đại La và đổi tên thành Thăng Long, nay là Hà Nội.', 'King Lý Thái Tổ moved the capital from Hoa Lư to Đại La and renamed it Thăng Long, today’s Hà Nội.']);
    add('vn', 'temple-of-literature', 1070, ['Dựng Văn Miếu', 'Temple of Literature'], ['Nơi tôn vinh việc học, phía nam kinh thành.', 'A place that honours learning, south of the citadel.'],
        ['Văn Miếu được dựng thời vua Lý Thánh Tông. Vài năm sau, Quốc Tử Giám được lập ở cùng khu.', 'The Temple of Literature was built under King Lý Thánh Tông. The Imperial Academy followed a few years later.']);
    add('vn', 'bach-dang-1288', 1288, ['Bạch Đằng, nhà Trần', 'Bạch Đằng, the Trần'], ['Kế cọc sông lần nữa, do Trần Hưng Đạo chỉ huy.', 'River stakes again, led by Trần Hưng Đạo.'],
        ['Trần Hưng Đạo dùng cọc gỗ và nước thuỷ triều, thắng quân Nguyên trên sông Bạch Đằng.', 'Trần Hưng Đạo used wooden stakes and the tide to defeat the Yuan fleet on the Bạch Đằng river.']);
    add('vn', 'ho-citadel', 1397, ['Thành nhà Hồ', 'Hồ Citadel'], ['Toà thành ghép từ những khối đá rất lớn.', 'A citadel of very large stone blocks.'],
        ['Toà thành ở Thanh Hoá được dựng bằng những khối đá vôi lớn. Nay là di sản thế giới.', 'This citadel in Thanh Hoá was built of huge limestone blocks. It is now a World Heritage site.']);
    add('vn', 'le-loi', 1428, ['Lê Lợi lên ngôi', 'Lê Lợi is crowned'], ['Từ núi rừng Lam Sơn tới ngai vàng.', 'From the Lam Sơn hills to the throne.'],
        ['Khởi nghĩa Lam Sơn thắng lợi, Lê Lợi lên ngôi vua, mở đầu triều Lê sơ.', 'The Lam Sơn uprising succeeded and Lê Lợi became king, starting the Later Lê dynasty.']);
    add('vn', 'doctoral-steles', 1484, ['Bia tiến sĩ đầu tiên', 'Doctoral steles'], ['Tên người đỗ được khắc lên đá, trên lưng rùa.', 'Scholars’ names in stone, on a turtle’s back.'],
        ['Vua Lê Thánh Tông cho dựng những tấm bia tiến sĩ đầu tiên ở Văn Miếu. Nay còn 82 tấm.', 'King Lê Thánh Tông had the first steles for doctoral graduates set up at the Temple of Literature. 82 remain.']);
    add('vn', 'ngoc-hoi', 1789, ['Ngọc Hồi – Đống Đa', 'Ngọc Hồi – Đống Đa'], ['Vua Quang Trung hành quân thần tốc dịp Tết.', 'King Quang Trung’s swift march at Tết.'],
        ['Vua Quang Trung chỉ huy quân Tây Sơn thắng quân Thanh ở Ngọc Hồi và Đống Đa.', 'King Quang Trung led the Tây Sơn army to victory over the Qing at Ngọc Hồi and Đống Đa.']);
    add('vn', 'saigon-my-tho', 1885, ['Tàu Sài Gòn – Mỹ Tho', 'Sài Gòn – Mỹ Tho train'], ['Tiếng còi tàu đầu tiên trên đất Việt Nam.', 'The first train whistle in Viet Nam.'],
        ['Tuyến đường sắt đầu tiên của Việt Nam bắt đầu chạy, dài khoảng 70 km.', 'Viet Nam’s first railway line began to run. It was about 70 km long.']);
    add('vn', 'long-bien-bridge', 1902, ['Cầu Long Biên', 'Long Biên Bridge'], ['Cầu thép dài bắc qua sông Hồng.', 'A long steel bridge over the Red River.'],
        ['Cầu Long Biên ở Hà Nội khánh thành sau hơn ba năm xây. Tàu hoả vẫn chạy trên cầu.', 'Long Biên Bridge in Hà Nội opened after more than three years of work. Trains still cross it.']);
    add('vn', 'independence', 1945, ['Tuyên ngôn Độc lập', 'Independence 2 Sept'], ['Một bản tuyên ngôn ở Quảng trường Ba Đình.', 'A declaration is read at Ba Đình Square.'],
        ['Ngày 2 tháng 9, Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập. Nước Việt Nam Dân chủ Cộng hoà ra đời.', 'On 2 September President Hồ Chí Minh read the Declaration of Independence of the Democratic Republic of Vietnam.']);
    add('vn', 'dien-bien-phu', 1954, ['Điện Biên Phủ', 'Điện Biên Phủ'], ['Chiến dịch 55 ngày ở thung lũng Mường Thanh.', 'A 55-day campaign in the Mường Thanh valley.'],
        ['Chiến dịch Điện Biên Phủ kết thúc thắng lợi ngày 7 tháng 5. Hiệp định Giơ-ne-vơ được ký trong tháng 7.', 'The Điện Biên Phủ campaign ended in victory on 7 May. The Geneva Accords were signed in July.']);
    add('vn', 'reunification', 1975, ['Thống nhất đất nước', 'Reunification'], ['Ngày cuối tháng 4 ở Dinh Độc Lập.', 'The last day of April at Independence Palace.'],
        ['Ngày 30 tháng 4, Chiến dịch Hồ Chí Minh toàn thắng, chiến tranh kết thúc, đất nước thống nhất.', 'On 30 April the Hồ Chí Minh Campaign ended in victory. The war was over and the country was reunified.']);
    add('vn', 'pham-tuan', 1980, ['Phạm Tuân bay lên', 'Phạm Tuân in space'], ['Người Việt Nam đầu tiên nhìn Trái Đất từ vũ trụ.', 'The first Vietnamese to see Earth from space.'],
        ['Phạm Tuân bay trên tàu Soyuz 37 cùng Viktor Gorbatko. Ông cũng là người châu Á đầu tiên vào vũ trụ.', 'Phạm Tuân flew on Soyuz 37 with Viktor Gorbatko. He was also the first Asian in space.']);
    add('vn', 'hue-heritage', 1993, ['Huế, di sản thế giới', 'Huế World Heritage'], ['UNESCO ghi tên một cố đô bên sông Hương.', 'UNESCO lists an old capital on the Perfume River.'],
        ['Quần thể di tích Cố đô Huế là di sản thế giới đầu tiên của Việt Nam được UNESCO ghi danh.', 'The Complex of Huế Monuments was the first World Heritage site in Viet Nam listed by UNESCO.']);
    add('vn', 'vinasat', 2008, ['Vệ tinh VINASAT-1', 'VINASAT-1'], ['Việt Nam có vệ tinh viễn thông của riêng mình.', 'Viet Nam gets its own telecom satellite.'],
        ['VINASAT-1, vệ tinh viễn thông đầu tiên của Việt Nam, được tên lửa Ariane 5 đưa lên quỹ đạo.', 'VINASAT-1, Viet Nam’s first telecom satellite, was carried to orbit by an Ariane 5 rocket.']);

    var api = { FACTS: F, IDS: Object.keys(F), ROUTES: ['sci', 'world', 'vn'] };
    if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TrainFacts = api;
})(this);
