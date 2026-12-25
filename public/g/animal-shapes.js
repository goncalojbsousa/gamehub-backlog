/**
 * Game9K's own animal silhouettes, shared by Chip Tô Rừng (forest-reveal) and Chip Tranh Ô Số
 * (grid-reveal). Drawn by Game9K from basic shapes in a 100x100 box (y down, ground near y = 90),
 * docs/nghiep-vu/65-game-to-hien-hinh.md. No outside artwork.
 *
 * Parts: ['e', cx, cy, rx, ry, deg] ellipse · ['c', cx, cy, r] circle · ['s', [x, y, ...]] smooth
 * closed curve · ['p', [x, y, ...]] polygon · ['w', width, [x, y, ...]] thick line with round ends.
 * A part whose kind starts with '-' is a hole (an eye, the inside of an ear, a tail tip), cut after
 * every solid part: it stays white when the animal appears.
 *
 * pal: 3-4 colours of the animal for the coloured pixel picture of Chip Tranh Ô Số; paint: one
 * character per part, the colour index of that part ('-' for a hole); later parts paint over earlier
 * ones. bg: the soft background behind the coloured picture. fact: one short, checked fact [vi, en].
 */
(function (root) {
    'use strict';

    function mirror(pts) {
        var out = [];
        for (var i = 0; i < pts.length; i += 2) out.push(100 - pts[i], pts[i + 1]);
        return out;
    }
    /** A dome of spikes: hedgehog backs, fluffy manes. */
    function spikes(cx, cy, rx, ry, from, to, n, out) {
        var pts = [];
        for (var i = 0; i <= n * 2; i++) {
            var a = (from + (to - from) * i / (n * 2)) * Math.PI / 180, k = i % 2 ? out : 1;
            pts.push(+(cx + Math.cos(a) * rx * k).toFixed(1), +(cy + Math.sin(a) * ry * k).toFixed(1));
        }
        return pts;
    }

    var ANIMALS = [
        // Trang tập: one small fish.
        { id: 'fish', vi: 'Cá nhỏ', en: 'Little fish', pal: ['#f2a03d', '#e2603a', '#ffd88a'], bg: '#cfe8ee', paint: '01112-',
            fact: ['Cá thở bằng mang: nước đi qua mang, mang lấy khí ô-xy hoà tan trong nước.', 'Fish breathe with gills: water flows over them and they take the oxygen dissolved in it.'],
            parts: [
                ['e', 52, 50, 24, 15, 0], ['p', [32, 50, 12, 33, 17, 50, 12, 67]], ['p', [44, 37, 55, 25, 62, 37]], ['p', [48, 63, 55, 73, 60, 63]],
                ['e', 52, 55, 16, 6, 0], ['-c', 66, 46, 3.2],
            ] },

        // Rừng
        { id: 'chip', vi: 'Cáo Chip', en: 'Chip the fox', pal: ['#e8772e', '#fff1de', '#4a2a1a', '#1f1a2e'], bg: '#dcebd0', paint: '01022222222220---3-',
            fact: ['Cáo đỏ nghe được tiếng chuột sột soạt dưới lớp tuyết dày rồi nhảy vồ đúng chỗ.', 'A red fox can hear a mouse moving under deep snow, then pounce on the very spot.'],
            parts: [
                ['s', [27, 51, 36, 44, 54, 43, 66, 44, 73, 50, 70, 60, 58, 64, 40, 64, 30, 62, 25, 57]],
                ['e', 70, 55, 4.5, 6.5, -20],
                ['s', [62, 48, 63, 40, 67, 33, 74, 29, 81, 30, 87, 34, 98, 40, 96, 42, 87, 44, 79, 48, 72, 55]],
                ['p', [67, 35, 68, 17, 77, 30]], ['p', [75, 31, 84, 16, 84, 34]],
                ['w', 3, [66, 59, 67, 74, 66, 86]], ['w', 3, [60, 62, 60, 86]], ['w', 3, [37, 61, 34, 74, 36, 86]], ['w', 3, [43, 62, 44, 86]],
                ['e', 67, 87.5, 2.8, 1.6, 0], ['e', 60, 87.5, 2.8, 1.6, 0], ['e', 36, 87.5, 2.8, 1.6, 0], ['e', 44, 87.5, 2.8, 1.6, 0],
                ['s', [31, 57, 20, 61, 9, 59, 2, 50, 0, 38, 4, 27, 12, 21, 19, 25, 16, 33, 16, 41, 22, 46, 31, 47]],
                ['-e', 9.5, 27.5, 4, 3.6, 30], ['-p', [69.5, 32, 70, 23, 74.5, 29.5]], ['-p', [77.5, 30.5, 82, 22, 82, 32]],
                ['e', 97.5, 41, 1.6, 1.3, 0], ['-c', 81, 36, 1.5],
            ] },
        { id: 'rabbit', vi: 'Thỏ', en: 'Rabbit', pal: ['#a88a6d', '#f3ece2', '#6b5444', '#e8a0a8'], bg: '#dcebd0', paint: '00001--23-',
            fact: ['Răng cửa của thỏ mọc suốt đời, nên thỏ phải gặm cỏ và cành cây để mài răng.', "A rabbit's front teeth never stop growing, so it gnaws grass and twigs to wear them down."],
            parts: [
                ['s', [38, 62, 48, 54, 60, 58, 66, 70, 64, 84, 52, 88, 38, 88, 30, 80, 30, 70]],
                ['e', 64, 48, 11, 9, -12], ['e', 57, 26, 4, 15, -12], ['e', 66, 27, 4, 15, 14],
                ['c', 29, 76, 6], ['-e', 57, 25, 1.5, 10, -12], ['-e', 66, 26, 1.5, 10, 14],
                ['e', 66, 87, 7, 3, 0], ['e', 74.5, 50, 1.6, 1.3, 0], ['-c', 68, 45.5, 1.8],
            ] },
        { id: 'squirrel', vi: 'Sóc', en: 'Squirrel', pal: ['#b5653a', '#f2d9b8', '#6e3a20', '#8a5a2b'], bg: '#dcebd0', paint: '0000132-',
            fact: ['Sóc chôn hạt để dành cho mùa đông; hạt nào quên đào lên có thể mọc thành cây mới.', 'Squirrels bury nuts for winter; the ones they forget can grow into new trees.'],
            parts: [
                ['s', [48, 50, 60, 54, 64, 68, 60, 84, 46, 88, 38, 80, 40, 62]],
                ['s', [52, 40, 56, 33, 64, 32, 72, 37, 78, 44, 73, 48, 62, 51, 54, 48]], ['p', [56, 36, 58, 21, 65, 33]],
                ['s', [44, 86, 30, 86, 20, 74, 20, 56, 26, 40, 34, 26, 44, 17, 55, 17, 58, 24, 49, 26, 41, 36, 37, 50, 39, 64, 45, 77]],
                ['e', 54, 72, 5, 9, 0], ['e', 68, 62, 5, 4.5, 0], ['e', 54, 88, 9, 3, 0], ['-c', 68, 40, 1.8],
            ] },
        { id: 'hedgehog', vi: 'Nhím', en: 'Hedgehog', pal: ['#8a6a4a', '#e8d2b0', '#4a3424', '#1e1b2e'], bg: '#dcebd0', paint: '2133-',
            fact: ['Nhím gai có vài nghìn chiếc gai; gặp nguy, nó cuộn tròn thành một quả bóng gai.', 'A hedgehog has several thousand spines; in danger it rolls into a prickly ball.'],
            parts: [
                ['p', spikes(48, 74, 32, 26, 180, 340, 11, 1.2).concat([78, 80, 20, 84])],
                ['s', [66, 64, 80, 65, 92, 74, 89, 79, 76, 82, 64, 80]], ['c', 92, 75, 2.6], ['e', 50, 86, 26, 3, 0], ['-c', 80, 71, 1.8],
            ] },
        { id: 'bear', vi: 'Gấu nâu', en: 'Brown bear', pal: ['#7a4e2d', '#b58a62', '#3a2414'], bg: '#dcebd0', paint: '00000001-2-',
            fact: ['Gấu nâu có mũi cực thính, ngửi được mùi thức ăn từ rất xa.', 'A brown bear has a superb nose and can smell food from very far away.'],
            parts: [
                ['s', [16, 54, 24, 40, 42, 34, 58, 38, 68, 46, 68, 62, 58, 68, 26, 68, 16, 62]],
                ['s', [64, 44, 72, 36, 82, 38, 92, 46, 92, 51, 82, 53, 70, 56]], ['c', 72, 37, 4.2],
                ['s', [18, 58, 32, 58, 32, 86, 20, 88]], ['s', [36, 62, 46, 62, 46, 86, 37, 88]],
                ['s', [50, 62, 60, 62, 60, 86, 51, 88]], ['s', [60, 56, 68, 54, 70, 87, 61, 88]],
                ['e', 86, 48, 6, 3.4, 10], ['-c', 72, 37, 1.8], ['c', 92.5, 48, 1.6], ['-c', 80, 43.5, 1.8],
            ] },
        { id: 'deer', vi: 'Nai', en: 'Deer', pal: ['#b07a4a', '#f1e3cc', '#5a3a22'], bg: '#dcebd0', paint: '000-000001222-',
            fact: ['Gạc của nai đực rụng đi và mọc lại mỗi năm.', "A stag's antlers fall off and grow back every year."],
            parts: [
                ['e', 44, 56, 22, 11, 0], ['p', [56, 52, 63, 30, 72, 31, 68, 56]],
                ['s', [62, 30, 69, 24, 78, 26, 89, 33, 87, 37, 76, 38, 67, 37]], ['-c', 77, 30, 1.6], ['p', [64, 29, 55, 21, 66, 25]],
                ['w', 4.5, [27, 60, 30, 74, 28, 89]], ['w', 4.5, [36, 62, 37, 89]], ['w', 4.5, [54, 62, 56, 89]], ['w', 4.5, [61, 60, 63, 89]],
                ['e', 22, 51, 4, 2.5, -20],
                ['w', 2.6, [71, 26, 74, 15, 80, 7, 74, 16, 70, 6]], ['w', 2.6, [67, 26, 63, 16, 57, 10, 63, 17, 58, 18]], ['e', 87.5, 34.5, 1.6, 1.3, 0],
                ['-e', 60, 50, 3, 1.4, -60],
            ] },

        // Đồng cỏ
        { id: 'sheep', vi: 'Cừu', en: 'Sheep', pal: ['#ddd6e6', '#3a3434', '#b8aec6'], bg: '#e3efc9', paint: '00000000111111-',
            fact: ['Lông cừu mọc liên tục; mỗi năm một con cừu cho vài ki-lô-gam len.', "A sheep's wool keeps growing; one sheep gives a few kilograms of wool a year."],
            parts: [
                ['c', 28, 54, 10], ['c', 37, 44, 11], ['c', 50, 41, 11], ['c', 61, 47, 10], ['c', 58, 59, 10], ['c', 44, 61, 11], ['c', 30, 62, 9], ['c', 45, 52, 14],
                ['e', 74, 48, 8.5, 6.5, 24], ['e', 69, 41, 5, 2.4, -30],
                ['w', 3.6, [33, 66, 33, 88]], ['w', 3.6, [41, 68, 41, 88]], ['w', 3.6, [53, 68, 53, 88]], ['w', 3.6, [60, 66, 61, 88]],
                ['-c', 76, 46, 1.6],
            ] },
        { id: 'snail', vi: 'Ốc sên', en: 'Snail', pal: ['#c8763a', '#e8c9a0', '#7a4a2a'], bg: '#e3efc9', paint: '01112-0-1',
            fact: ['Ốc sên tiết ra chất nhờn để trườn êm, bám được cả trên mặt kính.', 'A snail lays down slime to glide smoothly, even up a pane of glass.'],
            parts: [
                ['c', 44, 56, 21],
                ['s', [16, 84, 28, 77, 64, 75, 74, 66, 78, 52, 87, 51, 90, 60, 86, 76, 70, 85, 22, 88]],
                ['w', 1.8, [80, 54, 77, 39]], ['w', 1.8, [86, 54, 91, 40]], ['c', 77, 39, 2.3],
                ['-c', 44, 56, 12], ['c', 44, 56, 6.5], ['-c', 44, 56, 2.4], ['c', 91, 40, 2.3],
            ] },
        { id: 'cat', vi: 'Mèo', en: 'Cat', pal: ['#5d6470', '#e9e3d8', '#2c3038', '#e79aa0'], bg: '#e3efc9', paint: '00000--13--',
            fact: ['Ria mèo rất nhạy, giúp mèo cảm nhận đồ vật quanh mình cả trong bóng tối.', "A cat's whiskers are very sensitive and help it feel its way, even in the dark."],
            parts: [
                ['s', [40, 48, 54, 46, 62, 58, 63, 76, 59, 89, 36, 89, 29, 78, 31, 60]],
                ['e', 56, 36, 12, 10.5, 0], ['p', [45, 33, 46, 15, 56, 27]], ['p', [57, 27, 67, 15, 68, 33]],
                ['s', [35, 86, 20, 87, 11, 80, 9, 68, 13, 64, 16, 74, 24, 81, 35, 82]],
                ['-p', [48, 29, 48.5, 20, 53.5, 27]], ['-p', [59.5, 27, 64.5, 20, 65, 29]],
                ['e', 50, 76, 7, 12, 0], ['e', 56, 41, 1.8, 1.4, 0],
                ['-e', 51, 35, 1.8, 2.6, 0], ['-e', 61, 35, 1.8, 2.6, 0],
            ] },
        { id: 'butterfly', vi: 'Bướm', en: 'Butterfly', pal: ['#f08a24', '#3a2a2a', '#ffd36b'], bg: '#e3efc9', paint: '002211111----',
            fact: ['Bướm nếm vị bằng chân: các cơ quan cảm nhận vị nằm ở bàn chân.', 'Butterflies taste with their feet: their taste sensors are on their legs.'],
            parts: [
                ['s', [50, 46, 40, 30, 26, 19, 13, 21, 10, 35, 21, 48, 40, 52]], ['s', mirror([50, 46, 40, 30, 26, 19, 13, 21, 10, 35, 21, 48, 40, 52])],
                ['s', [50, 52, 36, 56, 22, 66, 24, 81, 36, 81, 46, 66]], ['s', mirror([50, 52, 36, 56, 22, 66, 24, 81, 36, 81, 46, 66])],
                ['e', 50, 55, 2.8, 18, 0], ['w', 1.4, [50, 38, 43, 23]], ['w', 1.4, [50, 38, 57, 23]], ['c', 43, 23, 2], ['c', 57, 23, 2],
                ['-c', 26, 32, 4.5], ['-c', 74, 32, 4.5], ['-c', 33, 70, 3.2], ['-c', 67, 70, 3.2],
            ] },
        { id: 'rooster', vi: 'Gà trống', en: 'Rooster', pal: ['#c8502e', '#d8332f', '#2f4a3a', '#f2b33d'], bg: '#e3efc9', paint: '0011233333-',
            fact: ['Gà trống gáy lúc rạng sáng nhờ đồng hồ sinh học trong cơ thể, không chỉ vì thấy ánh sáng.', 'A rooster crows at dawn by its inner body clock, not only because it sees light.'],
            parts: [
                ['s', [30, 50, 44, 44, 58, 46, 66, 56, 60, 68, 44, 72, 32, 66]],
                ['s', [55, 50, 57, 32, 63, 23, 71, 24, 74, 32, 69, 41, 67, 52]],
                ['s', [59, 23, 61, 15, 64, 19, 67, 12, 70, 18, 74, 15, 73, 25]], ['e', 70, 38, 2.2, 3.6, 0],
                ['s', [35, 54, 22, 38, 15, 20, 24, 23, 31, 33, 29, 17, 38, 22, 41, 39, 43, 47]],
                ['p', [72, 28, 81, 31, 72, 34]],
                ['w', 2.6, [46, 70, 46, 87]], ['w', 2.6, [55, 70, 57, 87]], ['w', 2.2, [41, 88, 51, 88]], ['w', 2.2, [52, 88, 62, 88]],
                ['-c', 68, 30, 1.5],
            ] },
        { id: 'horse', vi: 'Ngựa', en: 'Horse', pal: ['#9a5b34', '#3a2418', '#5a3a22'], bg: '#e3efc9', paint: '0001100001-',
            fact: ['Ngựa ngủ được khi đứng, nhờ các khớp chân tự khoá lại.', 'A horse can sleep standing up: its leg joints lock in place.'],
            parts: [
                ['e', 44, 50, 22, 11, 0], ['p', [55, 46, 66, 24, 76, 28, 66, 52]],
                ['s', [66, 24, 72, 18, 79, 20, 91, 35, 89, 40, 83, 40, 74, 33]], ['p', [70, 22, 72, 12, 76, 21]],
                ['s', [24, 44, 16, 50, 11, 70, 15, 72, 21, 58, 26, 50]],
                ['w', 4, [28, 56, 24, 72, 27, 89]], ['w', 4, [36, 58, 36, 89]], ['w', 4, [55, 58, 58, 74, 55, 89]], ['w', 4, [62, 56, 64, 89]],
                ['s', [64, 22, 70, 20, 62, 34, 57, 44, 54, 42]], ['-c', 78, 27, 1.6],
            ] },

        // Sông
        { id: 'duck', vi: 'Vịt', en: 'Duck', pal: ['#a3927c', '#2f7a52', '#f0b23a', '#f4efe6', '#7d6d5a'], bg: '#cfe5ea', paint: '001342-',
            fact: ['Vịt chải dầu từ một tuyến gần đuôi lên lông, nên nước trượt đi và da không bị ướt.', 'A duck spreads oil from a gland near its tail over its feathers, so water rolls off.'],
            parts: [
                ['s', [14, 60, 22, 53, 34, 51, 52, 51, 64, 54, 70, 61, 66, 69, 56, 73, 30, 73, 18, 68]],
                ['p', [17, 58, 6, 48, 24, 54]],
                ['s', [58, 56, 57, 45, 59, 37, 65, 31, 73, 30, 79, 34, 80, 41, 75, 46, 69, 49, 68, 58]],
                ['e', 62, 52, 6, 2, -60],
                ['s', [30, 58, 44, 55, 56, 58, 48, 63, 33, 63]],
                ['s', [77, 37, 87, 38, 91, 41, 86, 44, 77, 43]], ['-c', 71, 36, 1.6],
            ] },
        { id: 'turtle', vi: 'Rùa', en: 'Turtle', pal: ['#4f7a3a', '#8fb06a', '#2f4a26'], bg: '#cfe5ea', paint: '0111112-2----',
            fact: ['Rùa không chui ra khỏi mai được: mai liền với xương sống và xương sườn.', "A turtle can't leave its shell: the shell is joined to its spine and ribs."],
            parts: [
                ['s', [22, 66, 27, 50, 40, 40, 56, 40, 69, 50, 73, 66]],
                ['s', [68, 58, 80, 55, 89, 59, 88, 66, 73, 67]], ['e', 33, 70, 7, 5, 0], ['e', 62, 70, 7, 5, 0], ['p', [24, 63, 14, 68, 24, 68]],
                ['e', 48, 66, 27, 4, 0], ['e', 48, 64, 23, 2, 0], ['-c', 83, 59, 1.6], ['e', 48, 64.5, 24, 1.6, 0],
                ['-e', 47, 51, 5, 4, 0], ['-e', 35, 57, 4, 3.2, -10], ['-e', 60, 57, 4, 3.2, 10], ['-e', 47, 59.5, 3.5, 1.4, 0],
            ] },
        { id: 'carp', vi: 'Cá chép', en: 'Carp', pal: ['#ef7a2f', '#fff3e6', '#d4502a'], bg: '#cfe5ea', paint: '022221--',
            fact: ['Cá chép có râu ở mép miệng để dò tìm thức ăn dưới bùn.', 'A carp has barbels by its mouth to feel for food in the mud.'],
            parts: [
                ['s', [16, 50, 25, 40, 44, 34, 64, 37, 80, 45, 87, 52, 80, 58, 64, 64, 44, 66, 25, 60]],
                ['p', [19, 50, 4, 35, 9, 50, 4, 65]], ['p', [43, 36, 52, 23, 59, 37]], ['p', [41, 63, 46, 74, 53, 63]],
                ['w', 1.2, [84, 55, 93, 61]], ['e', 52, 46, 9, 6, -10], ['-c', 77, 47, 2.2], ['-s', [70, 41, 73, 49, 70, 57, 68, 49]],
            ] },
        { id: 'swan', vi: 'Thiên nga', en: 'Swan', pal: ['#f4f4f8', '#f08a2a', '#2c2c34', '#d8d8e4'], bg: '#bfe0ea', paint: '0033001-',
            fact: ['Thiên nga thường sống thành đôi rất lâu, nhiều đôi gắn bó suốt đời.', 'Swans pair for a long time, and many pairs stay together for life.'],
            parts: [
                ['s', [16, 66, 26, 55, 48, 51, 66, 55, 73, 64, 66, 75, 28, 77, 15, 72]], ['p', [18, 64, 8, 50, 28, 57]],
                ['s', [30, 58, 42, 46, 54, 50, 46, 58]], ['s', [28, 62, 44, 57, 58, 62, 42, 67]],
                ['w', 6, [62, 58, 66, 46, 64, 34, 60, 26, 63, 18, 69, 16]], ['e', 71, 18, 6, 4.6, 10], ['p', [75, 15, 87, 21, 75, 22]], ['-c', 71, 16.5, 1.4],
            ] },
        { id: 'heron', vi: 'Cò', en: 'Heron', pal: ['#f2f2ee', '#f2c14e', '#4a5a6a'], bg: '#cfe5ea', paint: '0001222-',
            fact: ['Cò đứng thật yên chờ cá bơi tới, rồi mổ xuống rất nhanh.', 'A heron stands very still until a fish swims close, then strikes in a flash.'],
            parts: [
                ['s', [38, 40, 52, 35, 61, 41, 60, 51, 48, 57, 34, 61, 22, 66, 31, 51]],
                ['w', 4, [55, 40, 61, 30, 57, 22, 63, 14]], ['e', 66, 14, 5.4, 4, 0], ['p', [68, 12, 88, 16, 68, 17]],
                ['w', 2, [47, 56, 47, 90]], ['w', 2, [50, 58, 57, 69, 50, 73]], ['w', 1.4, [62, 12, 54, 9]], ['-c', 66.5, 13, 1.3],
            ] },

        // Núi
        { id: 'goat', vi: 'Dê núi', en: 'Mountain goat', pal: ['#ece6da', '#4a4038', '#bfb6a6'], bg: '#d6dff0', paint: '0021111110-',
            fact: ['Móng dê núi có đệm mềm ở giữa nên bám chắc trên vách đá dốc.', "A mountain goat's hooves have soft pads that grip steep rock."],
            parts: [
                ['s', [24, 50, 33, 42, 58, 42, 64, 48, 62, 61, 27, 61]],
                ['s', [56, 46, 61, 31, 70, 28, 78, 34, 81, 40, 76, 43, 66, 43, 64, 51]], ['p', [75, 42, 72, 53, 69, 42]],
                ['w', 3.2, [64, 31, 59, 20, 50, 17, 45, 24]], ['p', [62, 30, 64, 24, 67, 30]],
                ['w', 3.8, [29, 58, 29, 86]], ['w', 3.8, [38, 59, 38, 86]], ['w', 3.8, [54, 59, 54, 86]], ['w', 3.8, [60, 58, 62, 86]],
                ['p', [24, 48, 18, 46, 24, 53]], ['-c', 72, 34, 1.6],
            ] },
        { id: 'eagle', vi: 'Đại bàng', en: 'Eagle', pal: ['#5a3a24', '#f6f3ea', '#f2b33d'], bg: '#d6dff0', paint: '000121-',
            fact: ['Mắt đại bàng tinh gấp nhiều lần mắt người, nhìn rõ con mồi nhỏ từ trên cao.', "An eagle's eyes are several times sharper than ours; it spots small prey from high up."],
            parts: [
                ['s', [50, 46, 36, 40, 22, 30, 5, 28, 13, 36, 3, 40, 15, 44, 7, 50, 21, 52, 36, 55, 48, 57]],
                ['s', mirror([50, 46, 36, 40, 22, 30, 5, 28, 13, 36, 3, 40, 15, 44, 7, 50, 21, 52, 36, 55, 48, 57])],
                ['e', 50, 54, 7.5, 14, 0], ['e', 50, 37, 6, 6, 0], ['p', [47, 40, 50, 48, 53, 40]], ['p', [43, 64, 57, 64, 61, 81, 39, 81]],
                ['-c', 48, 36, 1.2],
            ] },
        { id: 'wolf', vi: 'Sói', en: 'Wolf', pal: ['#7f8790', '#d7dbe0', '#3d4248'], bg: '#d6dff0', paint: '0000100002-21',
            fact: ['Sói sống và đi săn theo bầy, mỗi bầy thường là một gia đình.', 'Wolves live and hunt in packs, and a pack is usually one family.'],
            parts: [
                ['e', 42, 53, 21, 10, -3], ['s', [55, 49, 61, 41, 68, 36, 75, 36, 85, 40, 92, 44, 90, 48, 79, 50, 71, 55, 62, 60]],
                ['p', [65, 40, 65, 26, 72, 37]], ['p', [70, 37, 74, 26, 77, 38]], ['p', [59, 56, 64, 66, 67, 54]],
                ['w', 4.2, [27, 57, 25, 73, 27, 88]], ['w', 4.2, [35, 59, 35, 88]], ['w', 4.2, [53, 58, 54, 88]], ['w', 4.2, [59, 55, 61, 88]],
                ['s', [23, 46, 12, 50, 5, 64, 7, 73, 13, 71, 17, 61, 25, 56]], ['-c', 77, 41, 1.5], ['c', 91.5, 45.5, 1.5],
                ['e', 44, 58.5, 15, 4.5, -3],
            ] },
        { id: 'yak', vi: 'Bò Tây Tạng', en: 'Yak', pal: ['#3e3029', '#e8dcc0', '#6a5446'], bg: '#d6dff0', paint: '0010000-0',
            fact: ['Bò Tây Tạng có bộ lông rất dày, sống được trên núi cao hơn 4.000 mét, nơi lạnh và ít ô-xy.', 'Yaks have very thick coats and live above 4,000 metres, where it is cold and thin on oxygen.'],
            parts: [
                ['s', [16, 44, 30, 35, 56, 35, 66, 41, 72, 52, 70, 67, 64, 72, 60, 66, 55, 74, 49, 67, 40, 74, 34, 67, 26, 74, 20, 66, 16, 56]],
                ['s', [63, 44, 74, 43, 83, 52, 80, 61, 69, 60]], ['w', 2.6, [70, 44, 75, 36, 82, 34]],
                ['w', 4.4, [27, 70, 27, 87]], ['w', 4.4, [36, 70, 36, 87]], ['w', 4.4, [55, 70, 55, 87]], ['w', 4.4, [63, 68, 63, 87]],
                ['-c', 75, 49, 1.5], ['w', 2.2, [18, 48, 12, 64]],
            ] },
        { id: 'leopard', vi: 'Báo tuyết', en: 'Snow leopard', pal: ['#d8d4c8', '#6a6a6a', '#2e2e2e'], bg: '#d6dff0', paint: '002200001-1111',
            fact: ['Báo tuyết dùng chiếc đuôi dài để giữ thăng bằng trên vách đá và quấn quanh mình cho ấm.', 'A snow leopard uses its long tail for balance on cliffs and wraps it round itself for warmth.'],
            parts: [
                ['e', 44, 56, 21, 9, -3], ['s', [60, 52, 66, 44, 76, 43, 84, 49, 82, 56, 72, 59, 62, 60]], ['p', [68, 45, 69, 37, 74, 44]], ['p', [75, 44, 79, 38, 80, 46]],
                ['w', 4.6, [29, 60, 27, 74, 29, 88]], ['w', 4.6, [37, 62, 37, 88]], ['w', 4.6, [53, 62, 53, 88]], ['w', 4.6, [60, 60, 62, 88]],
                ['w', 5.8, [26, 55, 15, 60, 9, 69, 9, 79, 14, 86]], ['-c', 78, 49, 1.5],
                ['c', 36, 53, 3.2], ['c', 47, 51, 3.2], ['c', 54, 58, 3], ['c', 41, 60, 2.8],
            ] },

        // Biển
        { id: 'crab', vi: 'Cua', en: 'Crab', pal: ['#d9472b', '#f08a5d', '#7a1f14'], bg: '#cfe0ef', paint: '000000000000000122--',
            fact: ['Cua thường bò ngang vì chân của chúng gập dễ nhất theo chiều sang hai bên.', 'Crabs usually walk sideways because their legs bend most easily that way.'],
            parts: [
                ['e', 50, 58, 21, 12.5, 0],
                ['w', 3.4, [32, 52, 24, 44, 22, 36]], ['w', 3.4, [68, 52, 76, 44, 78, 36]],
                ['s', [14, 34, 18, 24, 28, 22, 32, 30, 25, 30, 26, 36, 20, 40]], ['s', mirror([14, 34, 18, 24, 28, 22, 32, 30, 25, 30, 26, 36, 20, 40])],
                ['w', 2.6, [32, 62, 20, 66, 14, 74]], ['w', 2.6, [34, 66, 24, 74, 20, 82]], ['w', 2.6, [38, 68, 32, 78, 30, 86]],
                ['w', 2.6, [68, 62, 80, 66, 86, 74]], ['w', 2.6, [66, 66, 76, 74, 80, 82]], ['w', 2.6, [62, 68, 68, 78, 70, 86]],
                ['w', 2, [44, 47, 42, 39]], ['w', 2, [56, 47, 58, 39]], ['c', 42, 38, 2.8], ['c', 58, 38, 2.8], ['e', 50, 54, 14, 5, 0],
                ['c', 42, 38, 1.2], ['c', 58, 38, 1.2], ['-e', 44, 63, 3, 1.4, 20], ['-e', 56, 63, 3, 1.4, -20],
            ] },
        { id: 'dolphin', vi: 'Cá heo', en: 'Dolphin', pal: ['#6f8fa8', '#dce8f0', '#3e566a'], bg: '#cfe0ef', paint: '02221-',
            fact: ['Cá heo là thú chứ không phải cá: chúng thở bằng phổi qua lỗ thở trên đỉnh đầu.', 'Dolphins are mammals, not fish: they breathe air through a blowhole on top of the head.'],
            parts: [
                ['s', [12, 70, 21, 53, 36, 41, 56, 36, 72, 40, 82, 45, 93, 45, 87, 52, 74, 54, 60, 50, 44, 52, 30, 60, 21, 73]],
                ['p', [49, 39, 57, 24, 63, 39]], ['p', [61, 50, 58, 61, 68, 52]], ['p', [14, 68, 2, 74, 10, 75, 7, 86, 20, 73]],
                ['s', [40, 52, 56, 48, 72, 51, 86, 50, 74, 54, 58, 51, 44, 54]], ['-c', 78, 43, 1.6],
            ] },
        { id: 'octopus', vi: 'Bạch tuộc', en: 'Octopus', pal: ['#c2588a', '#e79ac0', '#7a2a54'], bg: '#cfe0ef', paint: '0100000--1',
            fact: ['Bạch tuộc có ba quả tim và máu màu xanh lam.', 'An octopus has three hearts and blue blood.'],
            parts: [
                ['e', 50, 31, 18, 17, 0], ['e', 50, 45, 14, 6, 0],
                ['w', 5, [38, 46, 30, 60, 22, 64, 18, 58]], ['w', 5, [44, 48, 40, 66, 34, 80, 28, 82]], ['w', 5, [50, 48, 50, 70, 46, 84]],
                ['w', 5, [56, 48, 60, 66, 66, 80, 72, 82]], ['w', 5, [62, 46, 70, 60, 78, 64, 82, 58]],
                ['-e', 44, 36, 2.2, 3, 0], ['-e', 56, 36, 2.2, 3, 0], ['e', 44, 22, 5, 3, -30],
            ] },
        { id: 'seahorse', vi: 'Cá ngựa', en: 'Seahorse', pal: ['#f0a53a', '#f7d27a', '#b86a20'], bg: '#cfe0ef', paint: '0022-1',
            fact: ['Ở loài cá ngựa, cá bố mang trứng trong túi bụng cho tới khi cá con nở.', 'In seahorses, the father carries the eggs in a belly pouch until they hatch.'],
            parts: [
                ['s', [52, 13, 61, 11, 64, 19, 59, 26, 63, 36, 64, 51, 58, 64, 50, 71, 47, 80, 53, 84, 56, 80, 54, 76, 59, 78, 58, 88, 47, 91, 40, 84, 41, 72, 47, 60, 49, 49, 45, 38, 46, 27, 49, 19]],
                ['w', 4, [58, 18, 73, 21]], ['p', [60, 40, 70, 42, 62, 52]], ['p', [52, 12, 54, 6, 57, 11]], ['-c', 56, 17, 1.6],
                ['e', 57, 50, 4, 9, 10],
            ] },
        { id: 'seal', vi: 'Hải cẩu', en: 'Seal', pal: ['#6b6e78', '#a9adb6', '#2e3038'], bg: '#cfe0ef', paint: '0222-1',
            fact: ['Hải cẩu có lớp mỡ dày dưới da để giữ ấm trong nước biển lạnh.', 'A seal has a thick layer of blubber under its skin to stay warm in cold sea water.'],
            parts: [
                ['s', [12, 79, 20, 68, 38, 58, 54, 48, 62, 35, 69, 28, 78, 28, 83, 34, 81, 40, 73, 44, 68, 56, 67, 76, 61, 85, 30, 87]],
                ['p', [14, 78, 4, 70, 6, 82, 16, 86]], ['p', [58, 78, 70, 90, 50, 88]], ['w', 1, [80, 37, 90, 36]], ['-c', 74, 33, 1.6],
                ['s', [40, 78, 56, 66, 64, 72, 60, 84, 44, 86]],
            ] },
    ];

    /** Every part as a closed polygon of [x, y] points (100x100 box). */
    function flatten(part) {
        var kind = part[0].replace('-', ''), pts = [], i, n;
        if (kind === 'e' || kind === 'c') {
            var cx = part[1], cy = part[2], rx = part[3], ry = kind === 'c' ? part[3] : part[4];
            var rot = kind === 'e' ? (part[5] || 0) * Math.PI / 180 : 0, cs = Math.cos(rot), sn = Math.sin(rot);
            n = 48;
            for (i = 0; i < n; i++) {
                var a = i / n * Math.PI * 2, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
                pts.push([cx + x * cs - y * sn, cy + x * sn + y * cs]);
            }
            return [pts];
        }
        if (kind === 'p') {
            for (i = 0; i < part[1].length; i += 2) pts.push([part[1][i], part[1][i + 1]]);
            return [pts];
        }
        if (kind === 's') {
            var c = part[1], m = c.length / 2;
            for (i = 0; i < m; i++) {
                var p0 = (i - 1 + m) % m, p1 = i, p2 = (i + 1) % m, p3 = (i + 2) % m;
                for (var s = 0; s < 8; s++) {
                    var t = s / 8, t2 = t * t, t3 = t2 * t;
                    var f = function (a0, a1, a2, a3) { return 0.5 * (2 * a1 + (-a0 + a2) * t + (2 * a0 - 5 * a1 + 4 * a2 - a3) * t2 + (-a0 + 3 * a1 - 3 * a2 + a3) * t3); };
                    pts.push([f(c[p0 * 2], c[p1 * 2], c[p2 * 2], c[p3 * 2]), f(c[p0 * 2 + 1], c[p1 * 2 + 1], c[p2 * 2 + 1], c[p3 * 2 + 1])]);
                }
            }
            return [pts];
        }
        if (kind === 'w') {
            // A thick line: one quad per segment and a round cap at every point.
            var w = part[1] / 2, l = part[2], polys = [];
            for (i = 0; i < l.length; i += 2) polys.push(flatten(['c', l[i], l[i + 1], w])[0]);
            for (i = 0; i + 3 < l.length; i += 2) {
                var dx = l[i + 2] - l[i], dy = l[i + 3] - l[i + 1], d = Math.hypot(dx, dy) || 1, nx = -dy / d * w, ny = dx / d * w;
                polys.push([[l[i] + nx, l[i + 1] + ny], [l[i + 2] + nx, l[i + 3] + ny], [l[i + 2] - nx, l[i + 3] - ny], [l[i] - nx, l[i + 1] - ny]]);
            }
            return polys;
        }
        throw new Error('unknown part ' + part[0]);
    }

    /** Same turning for every polygon, so a nonzero fill is their union. */
    function counterClockwise(poly) {
        var a = 0;
        for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) a += (poly[j][0] - poly[i][0]) * (poly[j][1] + poly[i][1]);
        return a < 0 ? poly.slice().reverse() : poly;
    }
    /** { solid: [polygon], holes: [polygon], painted: [{ polys, colour }] } for an animal. */
    function polygons(animal) {
        var solid = [], holes = [], painted = [];
        animal.parts.forEach(function (part, i) {
            var hole = part[0].charAt(0) === '-', polys = flatten(part).map(counterClockwise);
            (hole ? holes : solid).push.apply(hole ? holes : solid, polys);
            if (!hole) painted.push({ polys: polys, colour: animal.paint ? +animal.paint.charAt(i) || 0 : 0 });
        });
        return { solid: solid, holes: holes, painted: painted };
    }

    function inPoly(poly, x, y) {
        var inside = false;
        for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
            var xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
            if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        return inside;
    }
    /** Is (x, y) of the 100x100 box inside the animal? */
    function contains(shape, x, y) {
        for (var h = 0; h < shape.holes.length; h++) if (inPoly(shape.holes[h], x, y)) return false;
        for (var s = 0; s < shape.solid.length; s++) if (inPoly(shape.solid[s], x, y)) return true;
        return false;
    }

    /** The colour index of the animal at (x, y): the last painted part there, or -1 outside. */
    function colourAt(shape, x, y) {
        if (!contains(shape, x, y)) return -1;
        for (var k = shape.painted.length - 1; k >= 0; k--) {
            var p = shape.painted[k];
            for (var j = 0; j < p.polys.length; j++) if (inPoly(p.polys[j], x, y)) return p.colour;
        }
        return 0;
    }

    /** Fills the silhouette on a canvas whose 100x100 box maps to (ox, oy, size). */
    function fill(ctx, shape, ox, oy, size) {
        var k = size / 100;
        function trace(polys) {
            ctx.beginPath();
            polys.forEach(function (poly) {
                poly.forEach(function (p, i) { ctx[i ? 'lineTo' : 'moveTo'](ox + p[0] * k, oy + p[1] * k); });
                ctx.closePath();
            });
        }
        trace(shape.solid); ctx.fill('nonzero');
        if (shape.holes.length) {
            var op = ctx.globalCompositeOperation;
            ctx.globalCompositeOperation = 'destination-out';
            trace(shape.holes); ctx.fill('nonzero');
            ctx.globalCompositeOperation = op;
        }
    }

    var api = { ANIMALS: ANIMALS, polygons: polygons, contains: contains, colourAt: colourAt, fill: fill, inPoly: inPoly };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.AnimalShapes = api;
})(this);
