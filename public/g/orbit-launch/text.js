/** Chip Phóng Tàu · words, [Vietnamese, English]. Facts are in notes.js, their sources in docs/nghiep-vu/108b-orbit-launch-sources.md. */
(function (root) {
    'use strict';
    var X = {
        TITLE: ['Chip Phóng Tàu', 'Chip’s Orbit Launch'],
        BODY: {
            moon: ['Mặt Trăng', 'the Moon'], mercury: ['Sao Thủy', 'Mercury'], venus: ['Sao Kim', 'Venus'], earth: ['Trái Đất', 'Earth'], mars: ['Sao Hỏa', 'Mars'], jupiter: ['Sao Mộc', 'Jupiter'],
            saturn: ['Sao Thổ', 'Saturn'], uranus: ['Sao Thiên Vương', 'Uranus'], neptune: ['Sao Hải Vương', 'Neptune'], pluto: ['Sao Diêm Vương', 'Pluto'], comet: ['sao chổi 67P', 'comet 67P'], station: ['trạm 9K', 'the 9K station'],
        },
        CHAPTERS: [
            { name: ['Bẻ lái', 'Bend'], say: ['Lực hút bẻ cong đường bay', 'Gravity bends the path'] },
            { name: ['Mượn lực', 'Borrow'], say: ['Hành tinh đang chạy cho tàu thêm tốc độ', 'Moving planets lend you speed'] },
            { name: ['Đốt đúng lúc', 'Burn'], say: ['Bệ phóng yếu, nên phải bật động cơ khi đang bay', 'The launch pad is weak, so fire the engine on the way'] },
            { name: ['Chuyến đi lớn', 'Grand tour'], say: ['Chụp ảnh nhiều thế giới trong một chuyến', 'Photograph many worlds in one trip'] },
        ],
        // name, what to do
        MISSION: {
            moon: [['Lên Mặt Trăng', 'To the Moon'], ['Xoay hướng, chọn lực, rồi bấm Phóng.', 'Set the direction and the power, then launch.']],
            mars: [['Hẹn ở Sao Hỏa', 'A date with Mars'], ['Mặt Trăng ở giữa đường. Bay ngang thì nó kéo lệch.', 'The Moon is on the way and tugs as you pass.']],
            behind: [['Trạm sau lưng Sao Kim', 'Behind Venus'], ['Sao Kim chắn đường thẳng. Hãy nhờ nó bẻ cong đường bay.', 'Venus blocks the straight way. Let it bend your path.']],
            home: [['Vòng Mặt Trăng về nhà', 'Around the Moon and home'], ['Chụp ảnh Mặt Trăng rồi về nhà. Phóng mạnh quá là không quay về được.', 'Photograph the Moon and come home. Too much power and you will not return.']],
            mercury: [['Ghé Sao Kim, tới Sao Thủy', 'Venus, then Mercury'], ['Đi sát Sao Kim để rẽ sang Sao Thủy.', 'Pass close to Venus to turn towards Mercury.']],
            bends: [['Đường cong chữ S', 'The S-bend'], ['Hai hành tinh băng kéo về hai phía.', 'Two ice giants pull two ways.']],
            juno: [['Trái Đất đẩy một cái', 'A push from Earth'], ['Từ đây Mặt Trời kéo tàu lại. Hãy lướt sau lưng Trái Đất để được kéo theo.', 'From here on the Sun pulls you back. Slip in behind Earth and be pulled along.']],
            pluto: [['Đường tắt tới Sao Diêm Vương', 'Short cut to Pluto'], ['Mượn tốc độ của Sao Mộc.', 'Borrow speed from Jupiter.']],
            voyager1: [['Từ Sao Mộc sang Sao Thổ', 'Jupiter to Saturn'], ['Sao Mộc nặng nhất, nên bẻ lái mạnh nhất.', 'Jupiter is the heaviest and turns you the most.']],
            messenger: [['Hãm bớt ở Sao Kim', 'Slow down at Venus'], ['Chụp ảnh Sao Kim rồi tới Sao Thủy.', 'Photograph Venus, then reach Mercury.']],
            galileo: [['Hai lần mượn lực', 'Borrow twice'], ['Sao Kim rồi Trái Đất, đích là Sao Mộc.', 'Venus, then Earth. The goal is Jupiter.']],
            cassini: [['Đường vòng tới Sao Thổ', 'The long way to Saturn'], ['Đường vòng có khi đỡ tốn nhiên liệu hơn đường thẳng.', 'A detour can cost less fuel than a straight line.']],
            burn: [['Bệ phóng yếu', 'A weak launch pad'], ['Bệ này phóng không đủ mạnh. Vừa bay lên thì giữ nút để đốt thêm.', 'This pad is not strong enough. Hold the button right after launch to burn more.']],
            deep: [['Đẩy nhẹ trước Sao Mộc', 'A nudge before Jupiter'], ['Đốt một chút khi còn ở xa, đường bay phía sau Sao Mộc đổi rất nhiều.', 'A short burn from far away changes the path behind Jupiter a lot.']],
            juice: [['Mặt Trăng rồi Trái Đất', 'Moon, then Earth'], ['Chụp ảnh cả hai rồi sang Sao Kim.', 'Photograph both, then go to Venus.']],
            rosetta: [['Đuổi theo sao chổi', 'Chase the comet'], ['Ghé Sao Hỏa rồi bắt kịp sao chổi 67P.', 'Pass Mars, then catch comet 67P.']],
            uranus: [['Sao Thổ chỉ đường', 'Saturn shows the way'], ['Chụp ảnh Sao Thổ, rồi tới Sao Thiên Vương.', 'Photograph Saturn, then reach Uranus.']],
            neptune: [['Hành tinh xa nhất', 'The farthest planet'], ['Ghé Sao Thiên Vương để tới Sao Hải Vương.', 'Pass Uranus on the way to Neptune.']],
            photos: [['Hai tấm ảnh', 'Two photos'], ['Chụp Mặt Trăng và Sao Hỏa rồi về trạm.', 'Photograph the Moon and Mars, then dock.']],
            inner: [['Phía trong Hệ Mặt Trời', 'The inner planets'], ['Chụp Sao Kim, Sao Thủy, rồi tới Sao Hỏa.', 'Photograph Venus and Mercury, then reach Mars.']],
            there: [['Đi rồi về', 'There and back'], ['Chụp Mặt Trăng, Sao Hỏa, rồi về Trái Đất.', 'Photograph the Moon and Mars, then come home.']],
            giants: [['Ba hành tinh khổng lồ', 'Three giants'], ['Chụp Sao Mộc, Sao Thổ, rồi tới Sao Thiên Vương.', 'Photograph Jupiter and Saturn, then reach Uranus.']],
            vvej: [['Con đường của Cassini', 'Cassini’s road'], ['Chụp Sao Kim, Sao Mộc, rồi tới Sao Thổ.', 'Photograph Venus and Jupiter, then reach Saturn.']],
            grand: [['Chuyến đi lớn', 'The grand tour'], ['Chụp Sao Mộc, Sao Thổ, Sao Thiên Vương, rồi tới Sao Hải Vương.', 'Photograph Jupiter, Saturn and Uranus, then reach Neptune.']],
        },
        DAY: [['Chuyến bay hôm nay', 'Flight of the day'], ['Mỗi ngày một bản đồ mới, ai cũng như nhau.', 'A new map every day, the same for everybody.']],
        // the first minute
        FIRST: [
            ['Kéo trên màn hình để xoay tàu. Kéo xa hơn là mạnh hơn.', 'Drag on the map to turn the ship. Drag farther for more power.'],
            ['Chấm trắng là đường tàu sẽ bay lúc đầu.', 'The white dots show how the flight begins.'],
        ],
        MOVING: ['Vòng nét đứt là nơi hành tinh sẽ tới khi tàu bay qua.', 'A dashed circle shows where the planet will be when you get there.'],
        // what happened, and one thought to try next (never the answer)
        END: {
            fall: [['Tàu rơi trở lại', 'The ship fell back'], ['Chưa đủ nhanh để thoát lực hút. Thêm chút lực xem sao?', 'Not fast enough to escape. A little more power?']],
            crash: [['Bay gần quá!', 'Too close!'], ['Càng gần, lực hút càng mạnh. Thử lách ra xa một chút?', 'The closer you are, the harder it pulls. Try a little wider?']],
            lost: [['Tàu bay ra khỏi bản đồ', 'The ship left the map'], ['Nhìn vệt bay vừa rồi: nó cần cong nhiều hơn hay ít hơn?', 'Look at your last trail: should it bend more, or less?']],
            sun: [['Mặt Trời kéo tàu lại', 'The Sun pulled you back'], ['Tàu leo dốc nên chậm dần. Thêm lực, hay mượn lực của ai đó?', 'Climbing away from the Sun slows the ship. More power, or a lift from somebody?']],
            late: [['Chuyến bay kéo dài quá', 'The flight took too long'], ['Tàu bay chậm hoặc bị giữ lại. Thêm chút lực, hoặc đổi góc xem sao?', 'The ship was slow, or was held back. A little more power, or another angle?']],
            photo: [['Tới nơi mà còn thiếu ảnh', 'There, but a photo is missing'], ['Bay qua vòng tròn có máy ảnh trước đã nhé.', 'Fly through the rings with a camera first.']],
        },
        UI: {
            play: ['Bay thôi', 'Fly'], next: ['Bay tiếp', 'Continue'], missions: ['24 chuyến bay', '24 missions'], day: ['Hôm nay', 'Today'], two: ['2 người', '2 players'], book: ['Sổ bay', 'Logbook'],
            launch: ['Phóng', 'Launch'], burn: ['Giữ để đốt', 'Hold to burn'], again: ['Bay lại', 'Fly again'], stop: ['Dừng', 'Stop'], fuel: ['Nhiên liệu', 'Fuel'], best: ['Chip bay hết', 'Chip used'], home: ['Màn chính', 'Home'], close: ['Đóng', 'Close'],
            left: ['Xoay trái', 'Turn left'], right: ['Xoay phải', 'Turn right'], less: ['Bớt lực', 'Less power'], more: ['Thêm lực', 'More power'], show: ['Xem đường của Chip', 'See Chip’s path'], showing: ['Đường của Chip', 'Chip’s path'], pause: ['Tạm dừng', 'Pause'], paused: ['Tạm dừng', 'Paused'], resume: ['Bay tiếp', 'Resume'],
            arrived: ['Tới nơi rồi!', 'You made it!'], used: ['đã dùng', 'used'], tries: ['lần phóng', 'launches'], points: ['điểm', 'points'], lent: ['Nhanh thêm', 'Faster by'], braked: ['Chậm bớt', 'Slower by'], nextMission: ['Chuyến tiếp theo', 'Next mission'], better: ['Ít nhiên liệu hơn cả Chip!', 'Less fuel than Chip!'], record: ['Kỷ lục mới của bạn', 'Your new best'],
            turned: ['Bẻ lái', 'Turned'], snap: ['Tách!', 'Snap!'], real: ['Sứ mệnh có thật', 'Real missions'], tips: ['Chip mách', 'Chip’s tips'], simple: ['Game đã giản lược', 'What is simplified'], empty: ['Bay xong một chuyến là có trang đầu tiên.', 'Finish a mission to get your first page.'], noTips: ['Khi bạn bị kẹt, điều Chip mách sẽ nằm ở đây.', 'When you get stuck, what Chip says is kept here.'],
            restart: ['Chơi lại từ đầu', 'Start over'], restartSay: ['24 chuyến bay sẽ mở lại từ chuyến 1. Sổ học tập vẫn còn, và bạn mở lại được bản này khi đổi ý.', 'The 24 missions start again from mission 1. Your notebook stays, and you can bring this save back if you change your mind.'], keep: ['Giữ nguyên', 'Keep it as it is'], restore: ['Mở lại bản trước đó', 'Bring back the earlier save'],
            pages: ['trang', 'pages'], locked: ['Bay xong chuyến trước để mở', 'Finish the one before to open'], goal: ['Tới', 'Reach'], homeward: ['Về', 'Return to'], shoot: ['Chụp', 'Photograph'],
            duel: ['Hai người, một máy', 'Two players, one device'], duelSay: ['Thay phiên phóng trên cùng bản đồ, mỗi người 3 lần. Ai tới nơi với ít nhiên liệu hơn thì được một ngôi sao. Chơi 3 bản đồ.', 'Take turns on the same map, 3 launches each. Whoever arrives on less fuel gets a star. Three maps.'], turn: ['Lượt', 'Turn'], blue: ['Xanh', 'Blue'], gold: ['Vàng', 'Gold'], nobody: ['Chưa ai tới nơi', 'Nobody arrived'], both: ['Hai bạn dùng bằng nhau', 'You used the same'], gets: ['được một sao', 'gets a star'], wins: ['thắng!', 'wins!'], draw: ['Hoà nhau rồi!', 'It is a draw!'], nextMap: ['Bản đồ tiếp', 'Next map'], start: ['Bắt đầu', 'Start'], rematch: ['Chơi ván nữa', 'Play again'], map: ['Bản đồ', 'Map'], pass: ['Đưa máy cho', 'Hand over to'],
            keys: ['Phím mũi tên: xoay và đổi lực · Space: phóng, giữ để đốt', 'Arrow keys: turn and power · Space: launch, hold to burn'],
        },
        SIMPLE: [
            ['Lực hút tính đúng theo định luật Newton: xa gấp đôi thì yếu đi bốn lần.', 'The pull follows Newton’s law: twice as far, four times weaker.'],
            ['Khối lượng và kích thước đã được ép lại cho vừa màn hình. Thứ tự nặng nhẹ, to nhỏ vẫn đúng. Ngoài đời Sao Mộc nặng gấp khoảng 318 lần Trái Đất, trong game chỉ mạnh gấp gần 6 lần.', 'Masses and sizes are squeezed to fit the screen, in their true order. The real Jupiter has about 318 times the mass of Earth; here it pulls not quite 6 times as hard.'],
            ['Khoảng cách và thời gian không theo tỉ lệ. Chuyến bay vài năm rút lại thành vài giây.', 'Distances and times are not to scale. Years of flight become seconds.'],
            ['Vị trí các hành tinh được sắp lại cho từng chuyến, không phải vị trí thật của một ngày nào.', 'The planets are placed for each mission. It is not the real sky of any day.'],
            ['Mặt Trời nằm ngoài mép bản đồ và chỉ có lực hút từ chương 2. Hành tinh chạy quanh Mặt Trời chậm hơn so với tỉ lệ thật, còn nơi xuất phát thì đứng yên.', 'The Sun is beyond the edge of the map and pulls only from chapter 2 on. Planets run round it more slowly than the true scale, and the launch place stands still.'],
            ['Bản đồ phẳng. Tàu thật bay trong không gian ba chiều.', 'The map is flat. Real ships fly in three dimensions.'],
            ['Trong game, tới gần là tính tới nơi. Tàu thật còn phải hãm lại mới vào được quỹ đạo.', 'Here, getting near counts as arriving. A real ship must brake to enter orbit.'],
        ],
    };
    if (typeof module !== 'undefined' && module.exports) module.exports = X; else root.OrbitText = X;
})(this);
