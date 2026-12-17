/**
 * "Mùa Yêu Thương" · chapter 3, "Theo ngôi sao" (3 tin, 1 tin sai): the question bank. SERVER ONLY: it holds the
 * answers, and an answer leaves the server only after the player picked (tests/player/
 * client-bundle.test.ts keeps this file out of every browser bundle).
 *
 * 8 days × 3 sets, about the real sky and stars (no set about life beyond the Earth). Each set: 3 short pieces of news about space, exactly one wrong; why it is
 * wrong, a source a family can open, and, where the site can show it, a way to check it with the
 * real coordinates of the Solar System page. Set 0 of a day is the one shown; sets 1 and 2 are
 * spares, swapped in by hand (SWAP below) if a set turns out to be unclear. Nothing random.
 *
 * Written for children: one fact per line, numbers rounded the way the source rounds them.
 * Vietnamese and English; the other languages show the English text (docs/nghiep-vu/28 mục 6).
 */

import { quizDays } from './campaign';

export interface Text {
    vi: string;
    en: string;
}

export interface QuizSet {
    id: string;
    statements: readonly [Text, Text, Text];
    /** Index of the wrong statement. */
    wrong: 0 | 1 | 2;
    why: Text;
    source: { name: string; url: string };
    /** How to check it yourself on /journey/system (real JPL coordinates), when the site can show it. */
    check?: Text;
}

const t = (vi: string, en: string): Text => ({ vi, en });

const NASA = (path: string, name = 'NASA') => ({ name, url: `https://science.nasa.gov/${path}` });

export const BANK: readonly (readonly [QuizSet, QuizSet, QuizSet])[] = [
    // Ngày 1 · Mặt Trời và Trái Đất
    [
        {
            id: 'd1-perihelion',
            statements: [
                t('Ánh sáng Mặt Trời mất khoảng 8 phút 20 giây để tới Trái Đất.', 'Sunlight takes about 8 minutes 20 seconds to reach the Earth.'),
                t('Mặt Trời là một ngôi sao.', 'The Sun is a star.'),
                t('Trái Đất gần Mặt Trời nhất vào tháng 7, nên tháng 7 là lúc nóng nhất.', 'The Earth is closest to the Sun in July, which is why July is hottest.'),
            ],
            wrong: 2,
            why: t(
                'Trái Đất gần Mặt Trời nhất vào đầu tháng 1 (cận nhật, năm nay 03/01/2027). Mùa nóng lạnh là do trục Trái Đất nghiêng, không phải do khoảng cách.',
                'The Earth is closest to the Sun in early January (perihelion, this year on 3 January 2027). Seasons come from the tilt of the axis, not the distance.'
            ),
            source: NASA('earth/facts/', 'NASA · Earth facts'),
            check: t('Mở bản đồ Hệ Mặt Trời, kéo thời gian tới 03/01 rồi tới 05/07 và so khoảng cách Trái Đất – Mặt Trời (AU).', 'Open the Solar System map, move the time to 3 Jan then to 5 Jul, and compare the Earth–Sun distance (AU).'),
        },
        {
            id: 'd1-solstice',
            statements: [
                t('Trục Trái Đất nghiêng khoảng 23,4°.', "The Earth's axis is tilted by about 23.4°."),
                t('Ngày Đông chí, ở Việt Nam ban ngày dài nhất năm.', 'On the December solstice, daytime in Việt Nam is the longest of the year.'),
                t('Trái Đất đi hết một vòng quanh Mặt Trời trong khoảng 365,25 ngày.', 'The Earth goes once around the Sun in about 365.25 days.'),
            ],
            wrong: 1,
            why: t(
                'Đông chí là ngày có ban ngày NGẮN nhất năm ở nửa bắc Trái Đất, trong đó có Việt Nam. Ban ngày dài nhất là Hạ chí, khoảng 21/6.',
                'The December solstice has the SHORTEST daytime of the year in the northern half of the Earth, Việt Nam included. The longest is the June solstice, around 21 June.'
            ),
            source: NASA('earth/facts/', 'NASA · Earth facts'),
        },
        {
            id: 'd1-sun-mass',
            statements: [
                t('Mặt Trời chiếm khoảng 99,8% khối lượng của cả Hệ Mặt Trời.', 'The Sun holds about 99.8% of the mass of the whole Solar System.'),
                t('Mặt Trời quay quanh Trái Đất mỗi ngày một vòng.', 'The Sun goes around the Earth once a day.'),
                t('Khoảng cách trung bình từ Trái Đất tới Mặt Trời là khoảng 150 triệu km, gọi là 1 AU.', 'The average Earth–Sun distance is about 150 million km, called 1 AU.'),
            ],
            wrong: 1,
            why: t(
                'Mặt Trời mọc và lặn vì Trái Đất tự quay quanh trục mỗi ngày một vòng. Còn Trái Đất thì đi quanh Mặt Trời, mỗi năm một vòng.',
                'The Sun rises and sets because the Earth spins on its axis once a day. The Earth goes around the Sun, once a year.'
            ),
            source: NASA('sun/facts/', 'NASA · Sun facts'),
            check: t('Trên bản đồ Hệ Mặt Trời, Mặt Trời luôn ở gốc toạ độ (0, 0, 0); Trái Đất đi một vòng quanh nó trong một năm.', 'On the Solar System map the Sun is always at the origin (0, 0, 0); the Earth goes around it once a year.'),
        },
    ],
    // Ngày 2 · Mặt Trăng
    [
        {
            id: 'd2-moonlight',
            statements: [
                t('Mặt Trăng luôn quay một mặt về phía Trái Đất.', 'The Moon always keeps the same side facing the Earth.'),
                t('Mặt Trăng tự phát ra ánh sáng giống Mặt Trời.', 'The Moon makes its own light, like the Sun.'),
                t('Ánh sáng đi từ Mặt Trăng tới Trái Đất mất khoảng 1,3 giây.', 'Light takes about 1.3 seconds to travel from the Moon to the Earth.'),
            ],
            wrong: 1,
            why: t('Mặt Trăng không tự phát sáng: nó phản chiếu ánh sáng Mặt Trời. Vì vậy mới có trăng tròn, trăng khuyết.', 'The Moon makes no light of its own: it reflects sunlight. That is why it has phases.'),
            source: NASA('moon/facts/', 'NASA · Moon facts'),
        },
        {
            id: 'd2-air',
            statements: [
                t('Khoảng cách trung bình từ Trái Đất tới Mặt Trăng là khoảng 384 400 km.', 'The average Earth–Moon distance is about 384,400 km.'),
                t('Năm 1969, con người lần đầu đặt chân lên Mặt Trăng (Apollo 11).', 'In 1969 people first walked on the Moon (Apollo 11).'),
                t('Trên Mặt Trăng có lớp không khí dày như trên Trái Đất.', 'The Moon has a thick layer of air, like the Earth.'),
            ],
            wrong: 2,
            why: t('Mặt Trăng gần như không có không khí, nên phi hành gia phải mặc đồ có bình dưỡng khí, và trên đó không có gió hay mây.', 'The Moon has almost no air: astronauts need suits with oxygen, and there is no wind or cloud there.'),
            source: NASA('moon/facts/', 'NASA · Moon facts'),
        },
        {
            id: 'd2-size',
            statements: [
                t('Mặt Trăng to bằng khoảng một nửa Trái Đất.', 'The Moon is about half the size of the Earth.'),
                t('Mặt Trăng đang xa dần Trái Đất, khoảng 3,8 cm mỗi năm.', 'The Moon is slowly moving away from the Earth, about 3.8 cm a year.'),
                t('Thuỷ triều lên xuống chủ yếu do lực hút của Mặt Trăng.', "Ocean tides are mostly caused by the Moon's pull."),
            ],
            wrong: 0,
            why: t('Đường kính Mặt Trăng khoảng 3 475 km, chỉ hơn một phần tư đường kính Trái Đất (khoảng 12 750 km).', "The Moon is about 3,475 km across, just over a quarter of the Earth's 12,750 km."),
            source: NASA('moon/facts/', 'NASA · Moon facts'),
        },
    ],
    // Ngày 3 · Sao Hoả và Sao Kim
    [
        {
            id: 'd3-mars-far',
            statements: [
                t('Sao Hoả có hai mặt trăng nhỏ là Phobos và Deimos.', 'Mars has two small moons, Phobos and Deimos.'),
                t('Sao Hoả ở gần Mặt Trời hơn Trái Đất.', 'Mars is closer to the Sun than the Earth is.'),
                t('Núi lửa Olympus Mons trên Sao Hoả cao gấp khoảng 2,5 lần đỉnh Everest.', 'The Olympus Mons volcano on Mars is about 2.5 times as tall as Mount Everest.'),
            ],
            wrong: 1,
            why: t('Sao Hoả là hành tinh thứ tư, xa Mặt Trời hơn Trái Đất: trung bình khoảng 1,5 AU, còn Trái Đất 1 AU.', 'Mars is the fourth planet, farther from the Sun than the Earth: about 1.5 AU on average, against 1 AU.'),
            source: NASA('mars/facts/', 'NASA · Mars facts'),
            check: t('Trên bản đồ Hệ Mặt Trời, so khoảng cách tới Mặt Trời (AU) của Trái Đất và Sao Hoả ở cùng một thời điểm.', 'On the Solar System map, compare the distance to the Sun (AU) of the Earth and Mars at the same moment.'),
        },
        {
            id: 'd3-venus',
            statements: [
                t('Sao Kim nóng hơn Sao Thuỷ, dù ở xa Mặt Trời hơn.', 'Venus is hotter than Mercury, even though it is farther from the Sun.'),
                t('Sao Kim tự quay một vòng lâu hơn thời gian nó đi một vòng quanh Mặt Trời.', 'Venus takes longer to spin once than to go once around the Sun.'),
                t('Sao Kim có nhiều mặt trăng nhất Hệ Mặt Trời.', 'Venus has more moons than any other planet.'),
            ],
            wrong: 2,
            why: t('Sao Kim không có mặt trăng nào (Sao Thuỷ cũng vậy). Các hành tinh khí khổng lồ như Sao Thổ, Sao Mộc mới có rất nhiều mặt trăng.', 'Venus has no moon at all (neither has Mercury). The giant planets, like Saturn and Jupiter, have the most moons.'),
            source: NASA('venus/facts/', 'NASA · Venus facts'),
        },
        {
            id: 'd3-opposition',
            statements: [
                t('Sao Hoả có màu đỏ vì bụi chứa sắt bị gỉ (ôxít sắt).', 'Mars looks red because its dust contains rusty iron (iron oxide).'),
                t('"Sao Hoả xung đối" nghĩa là Sao Hoả va vào Mặt Trời.', '"Mars at opposition" means Mars crashes into the Sun.'),
                t('Ánh sáng Mặt Trời tới Sao Hoả mất khoảng 12–13 phút.', 'Sunlight takes about 12–13 minutes to reach Mars.'),
            ],
            wrong: 1,
            why: t(
                'Xung đối là lúc Trái Đất nằm giữa Mặt Trời và Sao Hoả, ba thiên thể gần thẳng một hàng; Sao Hoả sáng và dễ nhìn cả đêm. Lần tới: 19/02/2027 (có trong lịch Hẹn giờ thiên văn).',
                'Opposition is when the Earth is between the Sun and Mars, nearly in one line; Mars is bright and up all night. Next one: 19 February 2027 (in the sky appointments).'
            ),
            source: NASA('mars/facts/', 'NASA · Mars facts'),
            check: t('Trên bản đồ Hệ Mặt Trời, kéo thời gian tới 19/02/2027: Mặt Trời, Trái Đất, Sao Hoả gần thẳng hàng.', 'On the Solar System map, move the time to 19 Feb 2027: the Sun, the Earth and Mars are nearly in line.'),
        },
    ],
    // Ngày 4 · Sao Mộc và Sao Thổ
    [
        {
            id: 'd4-jupiter-gas',
            statements: [
                t('Sao Mộc là hành tinh lớn nhất Hệ Mặt Trời.', 'Jupiter is the biggest planet in the Solar System.'),
                t('Vết Đỏ Lớn trên Sao Mộc là một cơn bão lớn hơn cả Trái Đất.', "Jupiter's Great Red Spot is a storm bigger than the Earth."),
                t('Sao Mộc có mặt đất bằng đá cứng để tàu vũ trụ đáp xuống.', 'Jupiter has a hard rocky ground where a spacecraft could land.'),
            ],
            wrong: 2,
            why: t('Sao Mộc là hành tinh khí khổng lồ, chủ yếu là hydro và heli; nó không có mặt đất cứng để đáp xuống.', 'Jupiter is a gas giant, mostly hydrogen and helium; it has no solid ground to land on.'),
            source: NASA('jupiter/facts/', 'NASA · Jupiter facts'),
        },
        {
            id: 'd4-rings',
            statements: [
                t('Chỉ có Sao Thổ là có vành đai.', 'Only Saturn has rings.'),
                t('Vành đai Sao Thổ chủ yếu là băng và đá.', "Saturn's rings are mostly ice and rock."),
                t('Sao Thổ nhẹ đến mức khối lượng riêng trung bình của nó nhỏ hơn nước.', 'Saturn is so light that its average density is less than water.'),
            ],
            wrong: 0,
            why: t('Sao Mộc, Sao Thiên Vương và Sao Hải Vương cũng có vành đai, chỉ mờ hơn nhiều nên khó thấy hơn.', 'Jupiter, Uranus and Neptune have rings too; they are just much fainter.'),
            source: NASA('saturn/facts/', 'NASA · Saturn facts'),
        },
        {
            id: 'd4-jupiter-far',
            statements: [
                t('Titan, mặt trăng lớn nhất của Sao Thổ, có bầu khí quyển dày.', "Titan, Saturn's largest moon, has a thick atmosphere."),
                t('Một năm của Sao Mộc dài khoảng 12 năm Trái Đất.', 'A year on Jupiter lasts about 12 Earth years.'),
                t('Sao Mộc ở gần Trái Đất hơn Sao Hoả.', 'Jupiter is closer to the Earth than Mars is.'),
            ],
            wrong: 2,
            why: t('Sao Mộc cách Mặt Trời khoảng 5,2 AU, xa hơn Sao Hoả nhiều (khoảng 1,5 AU), nên lúc nào cũng xa Trái Đất hơn Sao Hoả.', 'Jupiter is about 5.2 AU from the Sun, much farther out than Mars (about 1.5 AU), so it is always farther from the Earth than Mars.'),
            source: NASA('jupiter/facts/', 'NASA · Jupiter facts'),
            check: t('Trên bản đồ Hệ Mặt Trời, đọc toạ độ AU của Sao Hoả và Sao Mộc rồi so với Trái Đất.', 'On the Solar System map, read the AU coordinates of Mars and Jupiter and compare them with the Earth.'),
        },
    ],
    // Ngày 5 · Sao Thiên Vương, Sao Hải Vương, Diêm Vương Tinh
    [
        {
            id: 'd5-neptune-found',
            statements: [
                t('Trục quay của Sao Thiên Vương nghiêng gần như nằm ngang (khoảng 98°).', "Uranus's axis is tipped almost on its side (about 98°)."),
                t('Sao Hải Vương được nhìn thấy bằng mắt thường từ thời cổ đại.', 'Neptune has been seen with the naked eye since ancient times.'),
                t('Ánh sáng Mặt Trời tới Sao Hải Vương mất khoảng 4 giờ.', 'Sunlight takes about 4 hours to reach Neptune.'),
            ],
            wrong: 1,
            why: t('Sao Hải Vương quá mờ để thấy bằng mắt thường. Nó được tìm ra năm 1846 nhờ tính toán bằng toán học rồi mới nhìn thấy qua kính thiên văn.', 'Neptune is too faint for the naked eye. It was found in 1846: first predicted with mathematics, then seen through a telescope.'),
            source: NASA('neptune/facts/', 'NASA · Neptune facts'),
        },
        {
            id: 'd5-eight',
            statements: [
                t('Từ năm 2006, Diêm Vương Tinh được xếp vào nhóm hành tinh lùn.', 'Since 2006, Pluto has been classed as a dwarf planet.'),
                t('Hệ Mặt Trời hiện có 9 hành tinh.', 'The Solar System has 9 planets today.'),
                t('Tàu New Horizons bay ngang Diêm Vương Tinh năm 2015.', 'The New Horizons spacecraft flew past Pluto in 2015.'),
            ],
            wrong: 1,
            why: t('Theo Hiệp hội Thiên văn Quốc tế (IAU), Hệ Mặt Trời có 8 hành tinh: Thuỷ, Kim, Trái Đất, Hoả, Mộc, Thổ, Thiên Vương, Hải Vương.', 'By the International Astronomical Union (IAU), the Solar System has 8 planets: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune.'),
            source: { name: 'IAU · 2006 General Assembly: result of the votes', url: 'https://www.iau.org/IAU/Iau/News/PR2006/iau-2006-general-assembly-resolution-votes.aspx' },
            check: t('Bản đồ Hệ Mặt Trời trên Game9K vẽ đúng 8 hành tinh quanh Mặt Trời.', 'The Game9K Solar System map draws exactly 8 planets around the Sun.'),
        },
        {
            id: 'd5-ice',
            statements: [
                t('Sao Hải Vương có những cơn gió rất mạnh, tới khoảng 2 000 km/h.', 'Neptune has very strong winds, up to about 2,000 km/h.'),
                t('Một năm của Sao Hải Vương dài khoảng 165 năm Trái Đất.', 'A year on Neptune lasts about 165 Earth years.'),
                t('Sao Thiên Vương và Sao Hải Vương là hành tinh đá giống Trái Đất.', 'Uranus and Neptune are rocky planets like the Earth.'),
            ],
            wrong: 2,
            why: t('Sao Thiên Vương và Sao Hải Vương là "hành tinh băng khổng lồ": phần lớn là nước, amoniac và mêtan ở dạng đặc, không có mặt đất đá như Trái Đất.', 'Uranus and Neptune are "ice giants": mostly water, ammonia and methane in a dense form, with no rocky surface like the Earth.'),
            source: NASA('uranus/facts/', 'NASA · Uranus facts'),
        },
    ],
    // Ngày 6 · Ánh sáng, ngôi sao, sao băng
    [
        {
            id: 'd6-light-year',
            statements: [
                t('Ngôi sao gần Mặt Trời nhất là Proxima Centauri, cách khoảng 4,2 năm ánh sáng.', 'The nearest star to the Sun is Proxima Centauri, about 4.2 light-years away.'),
                t('"Năm ánh sáng" là một đơn vị đo thời gian.', 'A "light-year" is a unit of time.'),
                t('Ánh sáng đi khoảng 300 000 km mỗi giây.', 'Light travels about 300,000 km every second.'),
            ],
            wrong: 1,
            why: t('Năm ánh sáng là đơn vị đo KHOẢNG CÁCH: quãng đường ánh sáng đi trong một năm, khoảng 9 460 tỉ km.', 'A light-year is a unit of DISTANCE: how far light travels in a year, about 9.46 trillion km.'),
            source: { name: 'NASA JPL · Astronomical constants (speed of light)', url: 'https://ssd.jpl.nasa.gov/astro_par.html' },
        },
        {
            id: 'd6-meteors',
            statements: [
                t('Sao băng là những hạt bụi đá bốc cháy sáng khi lao vào khí quyển.', 'A shooting star is a grain of rock dust that glows as it burns up in the air.'),
                t('Mưa sao băng Quadrantids là lúc các ngôi sao thật rơi xuống Trái Đất.', 'The Quadrantid meteor shower is real stars falling to the Earth.'),
                t('Đỉnh mưa sao băng Quadrantids vào khoảng 3–4/1 hằng năm.', 'The Quadrantids peak around 3–4 January every year.'),
            ],
            wrong: 1,
            why: t('Sao băng không phải ngôi sao. Quadrantids là bụi của tiểu hành tinh 2003 EH1 mà Trái Đất đi xuyên qua mỗi đầu tháng 1. Một ngôi sao thật lớn hơn Trái Đất rất nhiều.', 'Shooting stars are not stars. The Quadrantids are dust from the asteroid 2003 EH1 that the Earth passes through each early January. A real star is far bigger than the Earth.'),
            source: { name: 'NASA · Meteors & meteorites; IMO calendar', url: 'https://science.nasa.gov/solar-system/meteors-meteorites/' },
        },
        {
            id: 'd6-daytime-stars',
            statements: [
                t('Mặt Trời là một ngôi sao cỡ trung bình.', 'The Sun is a medium-sized star.'),
                t('Khi nhìn một ngôi sao xa, ta thấy ánh sáng nó phát ra từ rất lâu trước đây.', 'When we look at a far star, we see light it sent out a long time ago.'),
                t('Ban ngày các ngôi sao biến mất khỏi bầu trời.', 'In the daytime the stars disappear from the sky.'),
            ],
            wrong: 2,
            why: t('Các ngôi sao vẫn ở đó cả ban ngày; ta không thấy vì bầu trời được Mặt Trời chiếu quá sáng. Lúc nhật thực toàn phần, trời tối lại và có thể thấy vài ngôi sao.', 'The stars are still there in the daytime; the sky lit by the Sun is just too bright. During a total solar eclipse the sky darkens and some stars appear.'),
            source: NASA('sun/facts/', 'NASA · Sun facts'),
        },
    ],
    // Ngày 7 · Giao hội và "ngôi sao Bêlem" (giả thuyết)
    [
        {
            id: 'd7-bethlehem',
            statements: [
                t('Một giả thuyết của Kepler: năm 7 TCN, Sao Mộc và Sao Thổ giao hội ba lần trong chòm Song Ngư.', 'One hypothesis, from Kepler: in 7 BC Jupiter and Saturn met three times in the sky, in Pisces.'),
                t('Các nhà khoa học đã chứng minh chắc chắn "ngôi sao Bêlem" là sao chổi Halley.', 'Scientists have proved for sure that the "star of Bethlehem" was Halley\'s Comet.'),
                t('"Giao hội" là khi hai hành tinh trông rất gần nhau trên bầu trời, dù thật ra cách nhau rất xa.', 'A "conjunction" is when two planets look very close in the sky, though they are really far apart.'),
            ],
            wrong: 1,
            why: t(
                'Chưa có gì được chứng minh. Về "ngôi sao Bêlem" chỉ có các GIẢ THUYẾT thiên văn: giao hội Mộc–Thổ năm 7 TCN (Kepler), một sao chổi, một sao mới bùng sáng... Halley ghé gần Mặt Trời khoảng năm 12 TCN, nên nhiều người cho là không khớp. Nhà thiên văn vẫn bàn tiếp.',
                'Nothing has been proved. For the "star of Bethlehem" there are only astronomical HYPOTHESES: the Jupiter–Saturn conjunction of 7 BC (Kepler), a comet, a nova... Halley passed the Sun around 12 BC, which many think does not fit. Astronomers still discuss it.'
            ),
            source: { name: 'Royal Museums Greenwich · What was the Star of Bethlehem?', url: 'https://www.rmg.co.uk/stories/topics/what-was-star-of-bethlehem' },
            check: t('Trên bản đồ Hệ Mặt Trời, kéo thời gian tới 21/12/2020: nhìn từ Trái Đất, Sao Mộc và Sao Thổ gần như cùng một hướng (lần "giao hội lớn" gần đây nhất).', 'On the Solar System map, move the time to 21 Dec 2020: seen from the Earth, Jupiter and Saturn point almost the same way (the latest "great conjunction").'),
        },
        {
            id: 'd7-conjunction-touch',
            statements: [
                t('Khi giao hội, hai hành tinh thật sự chạm vào nhau.', 'In a conjunction, the two planets really touch each other.'),
                t('Ngày 21/12/2020, Sao Mộc và Sao Thổ trông gần nhau nhất kể từ năm 1623.', 'On 21 Dec 2020, Jupiter and Saturn looked closer together than at any time since 1623.'),
                t('Sao Mộc và Sao Thổ "gặp nhau" trên bầu trời khoảng 20 năm một lần.', 'Jupiter and Saturn "meet" in our sky about once every 20 years.'),
            ],
            wrong: 0,
            why: t('Giao hội chỉ là nhìn từ Trái Đất hai hành tinh nằm gần cùng một hướng. Năm 2020, Sao Mộc và Sao Thổ vẫn cách nhau hơn 700 triệu km.', 'A conjunction only means that, seen from the Earth, two planets lie in almost the same direction. In 2020 Jupiter and Saturn were still more than 700 million km apart.'),
            source: NASA('jupiter/facts/', 'NASA · Jupiter facts'),
            check: t('Trên bản đồ Hệ Mặt Trời ngày 21/12/2020, đọc toạ độ AU của Sao Mộc và Sao Thổ: chúng cách xa nhau.', 'On the Solar System map on 21 Dec 2020, read the AU coordinates of Jupiter and Saturn: they are far apart.'),
        },
        {
            id: 'd7-wanderers',
            statements: [
                t('Chữ "hành tinh" (planet) bắt nguồn từ tiếng Hy Lạp nghĩa là "kẻ lang thang", vì chúng di chuyển giữa các ngôi sao.', 'The word "planet" comes from Greek for "wanderer", because planets move among the stars.'),
                t('Các hành tinh luôn đứng yên một chỗ trên bầu trời đêm.', 'The planets always stay in one place in the night sky.'),
                t('Sao Kim sáng đến mức thường được gọi là sao Mai hoặc sao Hôm.', 'Venus is so bright it is often called the morning or evening star.'),
            ],
            wrong: 1,
            why: t('Ngày qua ngày, các hành tinh đổi chỗ so với các ngôi sao phía sau, vì chúng và Trái Đất đều đang đi quanh Mặt Trời.', 'Day by day the planets shift against the background stars, because they and the Earth all go around the Sun.'),
            source: NASA('venus/facts/', 'NASA · Venus facts'),
            check: t('Trên bản đồ Hệ Mặt Trời, kéo thời gian vài tuần: các hành tinh đổi vị trí.', 'On the Solar System map, move the time by a few weeks: the planets change places.'),
        },
    ],
    // Ngày 8 · Sao chổi, Mặt Trăng, Đông chí
    [
        {
            id: 'd8-comet-tail',
            statements: [
                t('Nhân sao chổi là khối băng trộn bụi, thường rộng vài km.', "A comet's nucleus is ice mixed with dust, usually a few km across."),
                t('Đuôi sao chổi luôn kéo ra phía sau theo hướng nó đang bay.', "A comet's tail always trails behind it, along the way it flies."),
                t('Sao chổi Halley ghé gần Mặt Trời khoảng 76 năm một lần.', "Halley's Comet comes near the Sun about once every 76 years."),
            ],
            wrong: 1,
            why: t('Đuôi sao chổi luôn chĩa ra XA Mặt Trời, vì ánh sáng và gió Mặt Trời đẩy hơi và bụi. Khi sao chổi đi ra xa Mặt Trời, đuôi còn đi trước nó.', "A comet's tail always points AWAY from the Sun, pushed by sunlight and the solar wind. When the comet moves away from the Sun, the tail even goes ahead of it."),
            source: { name: 'NASA · Comets', url: 'https://science.nasa.gov/solar-system/comets/' },
        },
        {
            id: 'd8-moon-phases',
            statements: [
                t('Trăng tròn là lúc Mặt Trăng ở phía đối diện Mặt Trời, nhìn từ Trái Đất.', 'Full moon is when the Moon is opposite the Sun, as seen from the Earth.'),
                t('Từ trăng non tới trăng non tiếp theo mất khoảng 29,5 ngày.', 'From one new moon to the next takes about 29.5 days.'),
                t('Trăng khuyết là do bóng Trái Đất che Mặt Trăng mỗi đêm.', "The Moon's phases happen because the Earth's shadow covers it every night."),
            ],
            wrong: 2,
            why: t('Trăng khuyết là do ta nhìn phần được Mặt Trời chiếu sáng của Mặt Trăng từ các góc khác nhau. Bóng Trái Đất chỉ che Mặt Trăng khi có nguyệt thực, vài lần một năm.', "Phases come from seeing the Moon's sunlit half from different angles. The Earth's shadow only covers the Moon during a lunar eclipse, a few times a year."),
            source: NASA('moon/facts/', 'NASA · Moon facts'),
        },
        {
            id: 'd8-solstice-date',
            statements: [
                t('Sau Đông chí, ở Việt Nam ban ngày bắt đầu dài dần.', 'After the December solstice, days in Việt Nam start getting longer.'),
                t('Năm nào Đông chí cũng rơi đúng vào ngày 25/12.', 'The December solstice always falls on 25 December.'),
                t('Sao Bắc Cực gần như đứng yên ở hướng bắc trên bầu trời đêm.', 'Polaris, the North Star, stays almost still in the northern night sky.'),
            ],
            wrong: 1,
            why: t('Đông chí thường rơi vào 21 hoặc 22/12. Năm nay là 03:51 ngày 22/12/2026 giờ Việt Nam (tính bằng mã Hẹn giờ thiên văn của Game9K).', 'The December solstice usually falls on 21 or 22 December. This year it is at 03:51 on 22 Dec 2026, Việt Nam time (worked out by the Game9K sky-appointment code).'),
            source: NASA('earth/facts/', 'NASA · Earth facts'),
        },
    ],
];

/**
 * Hand swaps of a day's set (day → set number), e.g. { '2027-01-06': 1 } if set 0 of that day was
 * found unclear before its day. Empty: every day shows set 0. Never random, never per player.
 */
export const SWAP: Readonly<Record<string, 0 | 1 | 2>> = {};

/** The set shown on a chapter-3 day, the same for everyone; null outside 04–10/01. */
export function setFor(day: string): { setNo: 0 | 1 | 2; set: QuizSet } | null {
    const i = quizDays().indexOf(day);
    if (i < 0) return null;
    const setNo = SWAP[day] ?? 0;
    return { setNo, set: BANK[i][setNo] };
}

/** The set a stored answer refers to (its own set number, even if a swap came later). */
export function setOf(day: string, setNo: number): QuizSet | null {
    const i = quizDays().indexOf(day);
    if (i < 0 || setNo < 0 || setNo > 2) return null;
    return BANK[i][setNo];
}
