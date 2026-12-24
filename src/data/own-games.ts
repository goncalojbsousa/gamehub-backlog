import type { PlayComboGame } from './playcombo';

export { idFromSlug, playPath, publicPlaySlugs } from './play-path';

/**
 * An own game in the list below. `updatedOn` and `updateNote` (doc 71, kệ "Có bản
 * mới cho bạn") stand in for a studio's live build: set both when a new version
 * of the game ships, and the game shows on the shelf of everyone who really
 * played it before that moment, for 30 days. `updatedOn` is a Vietnam time,
 * e.g. '2026-12-23T10:00:00+07:00'; `updateNote` says in at most 120 characters
 * what the player will see, in Vietnamese and English. Leave both out otherwise.
 */
export interface OwnGame extends PlayComboGame {
    /** Vietnamese only, no English sentence at the end (owner, 23/12/2026; tests/player/own-games.test.ts). */
    description: string;
    /**
     * What kind of game it is, in a few English words ("Memory matching game."): searched and compared
     * with the publishers' English blurbs (`matchText`), never shown. The English description shown
     * on /en goes in own-games-en.ts.
     */
    searchEn: string;
    updatedOn?: string;
    updateNote?: { vi: string; en: string };
}

/**
 * Games made by Game9K, served from `public/g/`. They report every round and
 * its score through `public/g/g9k.js`, so personal bests, "Thách bạn" (C2) and
 * the "Chơi cùng bạn" shelf work with them; publishers' embeds send no score.
 *
 * The URL is a path on this site. GameCuration rows (skills, hasResultSdk) come
 * from migrations 20261217090000_own_games, 20261224090000_own_game_snow_plow and
 * 20261226090000_own_games_batch2 (docs/nghiep-vu/21-game-tu-lam-dot-2.md).
 * 'g9k-dau-phao-tuyet' has its row in 20261231100000_own_game_snow_duel and
 * 'g9k-gap-chuoi' in 20270107110000_own_game_gap_chuoi (docs/nghiep-vu/29-game-gap-chuoi.md),
 * 'g9k-co-vua-3d' in 20270114090000_own_game_co_vua_3d (docs/nghiep-vu/32-co-vua-3d.md),
 * 'g9k-me-cung-giang-sinh' in 20270116090000_own_game_me_cung_giang_sinh (docs/nghiep-vu/36-me-cung-giang-sinh.md),
 * 'g9k-co-vua-thang-dau' in 20270117090000_own_game_co_vua_thang_dau (docs/nghiep-vu/40-co-vua-thang-dau.md),
 * 'g9k-chip-courier' in 20270121110000_own_game_chip_courier (docs/nghiep-vu/59-chip-giao-hang.md),
 * 'g9k-chip-taxi-puzzle' in 20270121100000_own_game_chip_taxi_puzzle (docs/nghiep-vu/60-chip-taxi-xep-xe.md),
 * 'g9k-forest-reveal' and 'g9k-grid-reveal' in 20270122100000_own_games_reveal (docs/nghiep-vu/65-game-to-hien-hinh.md),
 * 'g9k-pond-drop' in 20261222140000_own_game_pond_drop (docs/nghiep-vu/74-pond-drop.md),
 * 'g9k-leaf-cell' in 20270122140100_own_game_leaf_cell (docs/nghiep-vu/82-leaf-cell.md),
 * 'g9k-molecule-lab' in 20270122140000_own_game_molecule_lab (docs/nghiep-vu/81-molecule-lab.md),
 * 'g9k-nerve-path' in 20261222160800_own_game_nerve_path (docs/nghiep-vu/88-nerve-path.md),
 * 'g9k-heart-beat' in 20261222160700_own_game_heart_beat (docs/nghiep-vu/87-heart-beat.md),
 * 'g9k-rice-field' in 20261222185000_own_game_rice_field (docs/nghiep-vu/85-rice-field.md),
 * 'g9k-pea-garden' in 20270123084000_own_game_pea_garden (docs/nghiep-vu/84-pea-garden.md),
 * 'g9k-meal-journey' in 20261222180600_own_game_meal_journey (docs/nghiep-vu/86-meal-journey.md),
 * 'g9k-carbon-chain' in 20261222170300_own_game_carbon_chain (docs/nghiep-vu/83-carbon-chain.md),
 * 'g9k-immune-team' in 20261222193000_own_game_immune_team (docs/nghiep-vu/89-bao-ve-co-the.md),
 * 'g9k-organ-tank' in 20261222201500_own_game_organ_tank (docs/nghiep-vu/91-organ-tank.md),
 * 'g9k-light-city' in 20261223173000_own_game_light_city (docs/nghiep-vu/113-chip-thap-sang-thanh-pho.md),
 * 'g9k-cell-patrol' in 20261222200000_own_game_cell_patrol (docs/nghiep-vu/90-cell-patrol.md),
 * 'g9k-river-detective' in 20261223030000_own_game_river_detective (docs/nghiep-vu/92-river-detective.md),
 * 'g9k-chip-runner' in 20261223100000_own_game_chip_runner (docs/nghiep-vu/93-chip-runner.md),
 * 'g9k-command-car' in 20261223170000_own_game_command_car (docs/nghiep-vu/109-chip-ra-lenh.md),
 * 'g9k-fair-slice' and 'g9k-animal-guess' in 20261223160000_own_games_edu_batch1 (docs/nghiep-vu/99-chia-phan-va-doan-con-gi.md),
 * 'g9k-music-hall' in 20261223183000_own_game_music_hall (docs/nghiep-vu/107-chip-hoa-nhac.md),
 * 'g9k-winter-bells' in 20261223150000_own_game_winter_bells (docs/nghiep-vu/105-winter-bells.md),
 * 'g9k-english-hunt' in 20261223180000_own_game_english_hunt (docs/nghiep-vu/111-chip-tim-do-tieng-anh.md),
 * 'g9k-earth-pin' in 20270127020000_own_game_earth_pin (docs/nghiep-vu/106-chip-tha-ghim-trai-dat.md),
 * 'g9k-bridge-builder' in 20261223171500_own_game_bridge_builder (docs/nghiep-vu/112-chip-bac-cau.md),
 * 'g9k-orbit-launch' in 20261223153400_own_game_orbit_launch (docs/nghiep-vu/108-chip-phong-tau.md).
 */
export const ownGames: OwnGame[] = [
    {
        id: 'g9k-lat-the',
        title: 'Lật thẻ trí nhớ',
        url: '/g/memory-match.html',
        image: '/g/covers/memory-match.png',
        description: 'Lật hai thẻ giống nhau để ghi điểm qua 3 bàn. Càng ít lật sai và càng nhanh thì điểm càng cao.',
        searchEn: 'Memory matching game.',
        category: 'memory',
    },
    {
        id: 'g9k-tinh-nham',
        title: 'Tính nhẩm 60 giây',
        url: '/g/mental-math.html',
        image: '/g/covers/mental-math.png',
        description: 'Trả lời càng nhiều phép tính càng tốt trong 60 giây. Đúng liên tiếp thì điểm nhân thêm, sai bị trừ 3 giây. Có chế độ 2 người cùng máy, mỗi người chọn một mức riêng.',
        searchEn: 'Mental maths game.',
        category: 'quiz',
    },
    {
        id: 'g9k-2048',
        title: 'Ghép số 2048',
        url: '/g/merge-2048.html',
        image: '/g/covers/merge-2048.png',
        description: 'Vuốt để dồn ô, hai ô giống nhau ghép thành một. Tính trước vài nước để đi xa hơn 2048.',
        searchEn: 'Classic number merging.',
        category: '2048',
    },
    {
        id: 'g9k-cham-nhanh',
        title: 'Chạm nhanh',
        url: '/g/quick-tap.html',
        image: '/g/covers/quick-tap.png',
        description: 'Chạm hình tròn xanh thật nhanh và tránh ô đỏ trong 45 giây. Càng phản xạ nhanh càng nhiều điểm.',
        searchEn: 'Reaction game.',
        category: 'arcade',
    },
    {
        id: 'g9k-xe-ui-tuyet',
        title: 'Xe ủi tuyết',
        url: '/g/snow-plow.html',
        image: '/g/covers/snow-plow.png',
        description: 'Lái xe ủi trên hành tinh tuyết 3D, dọn càng nhiều tuyết càng tốt trong 3 phút, ném bóng tuyết hạ trùm và nâng cấp máy ủi. Chơi một mình hoặc chơi cùng tối đa 4 bạn.',
        searchEn: '3D snow plow game, up to 4 players.',
        category: 'arcade',
    },
    {
        id: 'g9k-dau-phao-tuyet',
        title: 'Đấu pháo tuyết',
        url: '/g/snow-duel.html',
        image: '/g/covers/snow-duel.png',
        description: 'Hai người tuyết ném bóng tuyết qua đồi theo lượt: canh góc, lực và gió, chọn sáu kiểu ném từ chùm bông tuyết tới tuyết lăn. Đấu máy ba mức hoặc hai người chung máy.',
        searchEn: 'Turn-based snowball duel.',
        category: 'arcade',
    },
    {
        id: 'g9k-me-cung-giang-sinh',
        title: 'Mê cung Giáng Sinh',
        url: '/g/snow-maze.html',
        image: '/g/covers/snow-maze.png',
        description: 'Vuốt để đưa chim cánh cụt qua mê cung tuyết, nhặt chữ dọc đường cho đủ một từ Giáng Sinh rồi tới cây thông. 6 màn, mê cung mới mỗi lượt, bông tuyết thưởng điểm.',
        searchEn: 'Christmas word maze.',
        category: 'puzzle',
    },
    {
        id: 'g9k-xay-thap',
        title: 'Xây tháp',
        url: '/g/tower-stack.html',
        image: '/g/covers/tower-stack.png',
        description: 'Canh lúc cần cẩu đung đưa để thả từng tầng nhà cho thẳng. Đặt khít được thưởng, rơi ba lần là hết lượt. Điểm là số tầng.',
        searchEn: 'Tower stacking game.',
        category: 'arcade',
    },
    {
        id: 'g9k-ban-sao',
        title: 'Bắn sao trong vòng tròn',
        url: '/g/star-raid.html',
        image: '/g/covers/star-raid.png',
        description: 'Lái phi thuyền, bắn hạ những ngôi sao và hình khối tròn bay tới từ mọi phía, nhặt vật phẩm tăng sức mạnh qua từng cấp.',
        searchEn: 'Arena shooter with shapes.',
        category: 'arcade',
    },
    {
        id: 'g9k-sudoku',
        title: 'Sudoku 4 mức',
        url: '/g/sudoku.html',
        image: '/g/covers/sudoku.png',
        description: 'Điền số 1 đến 9 sao cho mỗi hàng, cột và khối 3×3 đủ chín số. Bốn mức từ Dễ đến Rất khó, giải càng nhanh càng tốt.',
        searchEn: 'Sudoku puzzle.',
        category: 'puzzle',
    },
    {
        id: 'g9k-o-an-quan',
        title: 'Ô ăn quan',
        url: '/g/mandarin-square-capturing.html',
        image: '/g/covers/mandarin-square-capturing.png',
        description: 'Trò chơi dân gian: rải quân quanh bàn mười ô dân, hai ô quan và ăn thật nhiều quân. Mỗi quan tính 10 điểm. Đấu máy hai mức hoặc hai người chung máy.',
        searchEn: 'Vietnamese mancala.',
        category: 'puzzle',
    },
    {
        id: 'g9k-co-caro',
        title: 'Cờ caro',
        url: '/g/gomoku.html',
        image: '/g/covers/gomoku.png',
        description: 'Xếp 5 quân liền hàng ngang, dọc hoặc chéo trước đối thủ. Đấu máy ba mức Dễ, Vừa, Khó, hoặc hai người chung máy. Thắng máy càng ít nước, điểm càng cao.',
        searchEn: 'Gomoku, five in a row.',
        category: 'puzzle',
    },
    {
        id: 'g9k-co-vua-3d',
        title: 'Cờ vua 3D',
        url: '/g/chess-3d.html',
        image: '/g/covers/chess-3d.png',
        description: 'Cờ vua 3D với quân đá dưới trời sao: đấu máy ba mức Dễ, Vừa, Khó hoặc hai người chung máy, kéo để xoay bàn, quân bị ăn vỡ thành mảnh đá. Thắng máy càng ít nước, điểm càng cao.',
        searchEn: '3D chess.',
        category: 'puzzle',
    },
    {
        id: 'g9k-co-vua-thang-dau',
        title: 'Cờ vua Thang Đấu',
        url: '/g/chess-ladder.html',
        image: '/g/covers/chess-ladder.png',
        description: 'Leo thang 8 đối thủ cờ vua, từ Bé Su 600 Elo tới Ông Đức 2000 Elo, mỗi người một lối đánh. Thắng để mở khoá người kế, có bảng ghi nước, đi lại và thành tích từng đối thủ.',
        searchEn: 'Chess ladder vs 8 bots.',
        category: 'puzzle',
    },
    {
        id: 'g9k-xep-bi',
        title: 'Xếp 5 bi cùng màu',
        url: '/g/five-balls.html',
        image: '/g/covers/five-balls.png',
        description: 'Đưa bi tới ô trống để xếp 5 bi cùng màu thẳng hàng và dọn chúng. Mỗi nước hụt lại có 3 bi mới, bàn đầy là hết lượt.',
        searchEn: 'Colour balls puzzle.',
        category: 'puzzle',
    },
    {
        id: 'g9k-ran-san-moi',
        title: 'Rắn săn mồi',
        url: '/g/snake.html',
        image: '/g/covers/snake.png',
        description: 'Vuốt để lái rắn ăn mồi và dài ra, tránh đâm tường hay cắn vào thân. Rắn càng dài càng nhanh. Điểm là độ dài con rắn.',
        searchEn: 'Snake game.',
        category: 'arcade',
    },
    {
        id: 'g9k-do-min',
        title: 'Dò mìn',
        url: '/g/minesweeper.html',
        image: '/g/covers/minesweeper.png',
        description: 'Mở hết các ô không có mìn, dựa vào con số cho biết số mìn xung quanh. Ba mức, cắm cờ bằng nhấn giữ. Giải càng nhanh càng tốt.',
        searchEn: 'Minesweeper.',
        category: 'puzzle',
    },
    {
        id: 'g9k-noi-so',
        title: 'Nối số 1→25',
        url: '/g/number-order.html',
        image: '/g/covers/number-order.png',
        description: 'Chạm lần lượt từ 1 đến 25 trên lưới xáo trộn càng nhanh càng tốt. Chạm nhầm bị cộng 2 giây. Rèn mắt và sự tập trung.',
        searchEn: 'Number order game.',
        category: 'quiz',
    },
    {
        id: 'g9k-gap-chuoi',
        title: 'Gấp chuỗi',
        url: '/g/chain-fold.html',
        image: '/g/covers/chain-fold.png',
        description: 'Kéo và xoay chuỗi hạt trên lưới để giấu các hạt cam sợ nước vào trong, cho chúng chạm nhau. 11 màn, từ 8 hạt tới các chuỗi chuẩn của giới khoa học.',
        searchEn: '2D folding puzzle (HP model).',
        category: 'puzzle',
    },
    {
        id: 'g9k-chip-courier',
        title: 'Chip Giao Hàng',
        url: '/g/chip-courier/index.html',
        image: '/g/covers/chip-courier.png',
        description: 'Lái xe cùng Chip qua thị trấn kênh đào 3D, giao hàng đúng thứ tự trước khi hết giờ, ném trúng tâm để nhân đôi điểm.',
        searchEn: '3D delivery driving.',
        category: 'racing',
    },
    {
        id: 'g9k-chip-taxi-puzzle',
        title: 'Chip Taxi Xếp Xe',
        url: '/g/chip-taxi-puzzle.html',
        image: '/g/covers/chip-taxi-puzzle.png',
        description: 'Kéo các xe trên bãi đỗ 6x6 để mở đường cho taxi của Chip ra cổng. 40 màn từ dễ tới rất khó, mỗi màn có số nước tối thiểu: càng ít nước càng nhiều sao. Có đi lùi, làm lại, gợi ý miễn phí, bàn 2D và 3D.',
        searchEn: 'Sliding car parking puzzle.',
        category: 'puzzle',
    },
    {
        id: 'g9k-forest-reveal',
        title: 'Chip Tô Rừng',
        url: '/g/forest-reveal.html',
        image: '/g/covers/forest-reveal.png',
        description: 'Chạm hoặc kéo để tô mọi vùng có chấm, để trắng vùng không chấm: một con vật hiện ra giữa hoa văn lá, sóng, núi. Rồi tìm 2 trái tim giấu trong tranh. 24 tranh qua rừng, đồng cỏ, sông, núi, biển, có tranh của ngày.',
        searchEn: 'Dot colouring reveal.',
        category: 'puzzle',
        updatedOn: '2026-12-22T12:10:00+07:00',
        updateNote: { vi: 'Chương mới Phủ chất liệu: 6 tranh ghép từ gỗ, đá, lá, nước, cỏ và tuyết', en: 'New Materials chapter: 6 pictures in wood, stone, leaf, water, grass and snow' },
    },
    {
        id: 'g9k-grid-reveal',
        title: 'Chip Tranh Ô Số',
        url: '/g/grid-reveal.html',
        image: '/g/covers/grid-reveal.png',
        description: 'Tô ô theo gợi ý số ở mỗi hàng và cột để hiện ra tranh con vật. 31 màn từ 5x5 tới 15x15, mỗi màn có đúng một lời giải, tìm bằng suy luận, không cần đoán. Có gợi ý, chế độ gạch ô và tranh của ngày.',
        searchEn: 'Logic picture puzzle.',
        category: 'puzzle',
    },
    {
        id: 'g9k-pond-drop',
        title: 'Chip Soi Giọt Nước Màu',
        url: '/g/pond-drop/index.html',
        image: '/g/covers/pond-drop.png',
        description: 'Nuôi chín nhóm sinh vật tí hon có thật và một loại virus trong một giọt nước: giữ đủ mồi cho thợ săn, chọn môi trường để đột biến có lợi lan ra, rồi mang bào nang sang giọt mới.',
        searchEn: 'Microbe evolution idle clicker.',
        category: 'puzzle',
    },
    {
        id: 'g9k-leaf-cell',
        title: 'Chip Thăm Tế Bào Lá',
        url: '/g/leaf-cell/index.html',
        image: '/g/covers/leaf-cell.png',
        description: 'Xây một tế bào lá có thật từ bên trong: lục lạp làm đường ban ngày, ty thể tạo ATP, ribosome dựng protein. Tìm chỗ nghẽn để nới, cất tinh bột cho ban đêm, rồi tự tay chia tế bào.',
        searchEn: 'Plant cell biology idle clicker.',
        category: 'puzzle',
    },
    {
        id: 'g9k-molecule-lab',
        title: 'Chip Ghép Phân Tử',
        url: '/g/molecule-lab/index.html',
        image: '/g/covers/molecule-lab.png',
        description: 'Kéo các nguyên tử chạm nhau để ghép phân tử đúng hoá trị, cân bằng 13 phản ứng hoá học có thật trên cân hai đĩa, rồi cho bình này làm ra nguyên liệu cho bình kia. Có thí nghiệm pH, kim loại và sổ phòng thí nghiệm.',
        searchEn: 'Chemistry lab idle puzzle.',
        category: 'puzzle',
    },
    {
        id: 'g9k-nerve-path',
        title: 'Chip Nối Đường Thần Kinh',
        url: '/g/nerve-path/index.html',
        image: '/g/covers/nerve-path.png',
        description: 'Nối đường tín hiệu từ mắt, tai, da tới não, tuỷ sống rồi tới cơ, qua 30 tình huống đời thường: chạm cốc nóng, bắt bóng, dừng đèn đỏ. Chọn đường ngắn, bọc bao myelin đúng chỗ để tín hiệu kịp nhịp.',
        searchEn: 'Nervous system connect puzzle.',
        category: 'puzzle',
    },
    {
        id: 'g9k-heart-beat',
        title: 'Chip Hoà Cùng Nhịp Đập',
        url: '/g/heart-beat/index.html',
        image: '/g/covers/heart-beat.png',
        description: 'Giúp tim, phổi và những hồng cầu dễ thương đưa O₂ tới sáu cơ quan: chỉnh nhịp tim, nhịp thở theo lúc nghỉ, đi nhanh hay đá bóng, tìm chỗ nghẽn để mở rộng mạng mao mạch.',
        searchEn: 'Heart and lungs idle management game.',
        category: 'puzzle',
    },
    {
        id: 'g9k-rice-field',
        title: 'Chip Chăm Ruộng Lúa',
        url: '/g/rice-field/index.html',
        image: '/g/covers/rice-field.png',
        description: 'Nuôi một khóm lúa qua 120 ngày, từ hạt nảy mầm tới bông chín: giữ rễ, thân và lá cân nhau, chỉnh mực nước, đọc màu lá để biết cây thiếu đạm, lân hay kali, rồi gặt hạt giống cho vụ sau.',
        searchEn: 'Rice plant growing idle game.',
        category: 'puzzle',
    },
    {
        id: 'g9k-pea-garden',
        title: 'Chip Trồng Vườn Đậu',
        url: '/g/pea-garden/index.html',
        image: '/g/covers/pea-garden.png',
        description: 'Trồng và lai đậu Hà Lan như Mendel: đoán tỉ lệ đời con, đếm 160 cây, xem ô Punnett rồi tìm giống thuần chủng. Năm vụ đi từ một tính trạng tới liên kết gene và di truyền quần thể.',
        searchEn: 'Pea breeding genetics idle garden.',
        category: 'puzzle',
    },
    {
        id: 'g9k-meal-journey',
        title: 'Chip Du Lịch Trong Bụng',
        url: '/g/meal-journey/index.html',
        image: '/g/covers/meal-journey.png',
        description: 'Gắp từng món rồi theo chân thức ăn từ miệng tới ruột già: nhỏ đúng enzyme đúng chỗ, đánh thức mười trợ thủ, giữ đủ năm nhóm chất và nấu bữa mới.',
        searchEn: 'Digestive system idle game.',
        category: 'puzzle',
    },
    {
        id: 'g9k-carbon-chain',
        title: 'Chip Nối Mạch Carbon',
        url: '/g/carbon-chain/index.html',
        image: '/g/covers/carbon-chain.png',
        description: 'Nối carbon và nhóm chức thành 30 chất hữu cơ có thật, xâu chúng thành 10 loại polymer như PE, nylon, tơ tằm, rồi chọn đúng vật liệu để làm đồ dùng. Hoá hữu cơ lớp 11, 12.',
        searchEn: 'Organic chemistry idle builder.',
        category: 'puzzle',
    },
    {
        id: 'g9k-immune-team',
        title: 'Chip Và Đội Bạch Cầu',
        url: '/g/immune-team/index.html',
        image: '/g/covers/immune-team.png',
        description: 'Điều khiển đại thực bào bảo vệ phổi, dạ dày, thận, gan, tim, não: kháng thể dán nhãn vi khuẩn, bạn ăn thật nhanh thành chuỗi. Chơi một mình, hai người cùng đội hoặc đấu nhau trên một máy.',
        searchEn: 'Immune system defense, 2 player.',
        category: 'arcade',
    },
    {
        id: 'g9k-organ-tank',
        title: 'Chip Và Xe Tăng Tí Hon',
        url: '/g/organ-tank/index.html',
        image: '/g/covers/organ-tank.png',
        description: 'Lái xe tăng tưởng tượng cùng Chip trong phổi, dạ dày, thận, gan, tim, não: bắn vi khuẩn, dựng khiên chặn đường, gọi hàng phòng thủ thật của cơ quan. Một mình, hai người cùng đội hoặc đấu nhau trên một máy.',
        searchEn: 'Tiny tank defense, 2 player.',
        category: 'arcade',
    },
    {
        id: 'g9k-light-city',
        title: 'Chip Thắp Sáng Thành Phố',
        url: '/g/light-city/index.html',
        image: '/g/covers/light-city.png',
        description: 'Đặt tấm pin mặt trời, tua-bin gió, đập thuỷ điện và pin trữ, rồi kéo dây tới nhà, trường học, bệnh viện. Xem biểu đồ để biết giờ nào thiếu điện, chạy cả ngày và nhìn thành phố lên đèn. Mười hai thành phố, thêm một thành phố lớn dần mỗi ngày.',
        searchEn: 'City building strategy: power grid, renewable energy.',
        category: 'puzzle',
    },
    {
        id: 'g9k-cell-patrol',
        title: 'Chip Tuần Tra Tế Bào',
        url: '/g/cell-patrol/index.html',
        image: '/g/covers/cell-patrol.png',
        description: 'Ăn virus để gọi đội bạch cầu, rồi cử tế bào T hay tế bào NK đi dọn năm khối tế bào lạ biết giấu thẻ và giơ phanh. Né bóng ru ngủ, dán kháng thể, chơi một mình hoặc hai người một máy.',
        searchEn: 'Immune system boss battle shooter.',
        category: 'arcade',
    },
    {
        id: 'g9k-river-detective',
        title: 'Chip Thám Tử Qua Sông',
        url: '/g/river-detective/index.html',
        image: '/g/covers/river-detective.png',
        description: 'Cùng thám tử nhí Chip suy luận 28 vụ qua sông: ai lên đò trước để không quá cân, sói và dê ngồi đâu, chiếc đèn qua cầu đêm. Mỗi ngày một câu đố mới, thách bạn bằng mã.',
        searchEn: 'River crossing logic puzzle.',
        category: 'puzzle',
    },
    {
        id: 'g9k-chip-runner',
        title: 'Chip Khám Phá Cơ Thể',
        url: '/g/chip-runner/index.html',
        image: '/g/covers/chip-runner.png',
        description: 'Chip thu nhỏ, chạy và nhảy đôi qua phổi, dạ dày, thận, gan, tim, não, phóng kháng thể vào vi khuẩn và virus có thật, giữ khiên đỡ bong bóng, gọi bạch cầu chạy cùng. Mỗi cơ quan có một đàn lớn ở cuối. Một người hoặc hai người cùng đội trên một máy.',
        searchEn: 'Side-scrolling platformer, 2 player.',
        category: 'platform',
    },
    {
        id: 'g9k-command-car',
        title: 'Chip Ra Lệnh',
        url: '/g/command-car/index.html',
        image: '/g/covers/command-car.png',
        description: 'Ghép khối lệnh để xe tự hành của Chip lấy mẫu đá và về trạm: đi tới, rẽ, lặp, nếu và hàm. 28 màn từ sân tập tới Mặt Trăng, Sao Hoả, càng ít khối càng nhiều sao. Mỗi ngày một đường mới.',
        searchEn: 'Block coding robot puzzle for kids.',
        category: 'puzzle',
    },
    {
        id: 'g9k-fair-slice',
        title: 'Chip Chia Phần',
        url: '/g/fair-slice/index.html',
        image: '/g/covers/fair-slice.png',
        description: 'Vuốt một nhát để cắt đúng một nửa, một phần ba hay 30% chiếc bánh, rồi chia đều cho cả nhà. Mười món mỗi lượt, đo lệch từng phần trăm. Có mâm của ngày và chế độ hai người một máy.',
        searchEn: 'Fraction slicing maths game, 2 player.',
        category: 'puzzle',
    },
    {
        id: 'g9k-animal-guess',
        title: 'Chip Đoán Con Gì',
        url: '/g/animal-guess/index.html',
        image: '/g/covers/animal-guess.png',
        description: 'Chip nghĩ tới một trong 24 loài vật có thật, từ sao la tới bạch tuộc. Hỏi câu có hoặc không thật khéo để loại dần và gọi đúng tên. Có sổ loài vật và chế độ hai người một máy.',
        searchEn: 'Animal guessing yes or no questions, 2 player.',
        category: 'quiz',
    },
    {
        id: 'g9k-music-hall',
        title: 'Chip Hoà Nhạc',
        url: '/g/music-hall/index.html',
        image: '/g/covers/music-hall.png',
        description: 'Chạm đúng nhịp để cùng Chip chơi bảy bài dân ca trên trống cơm, đàn T’rưng, sáo trúc, đàn tranh, đàn nguyệt và đàn bầu. Ba mức độ khó, chơi được cả khi tắt tiếng, có sổ nhạc cụ và chế độ hai bạn chung một bài.',
        searchEn: 'Music rhythm tap game, piano, folk instruments, 2 player.',
        category: 'arcade',
    },
    {
        id: 'g9k-winter-bells',
        title: 'Chip Rung Chuông Đêm Đông',
        url: '/g/winter-bells/index.html',
        image: '/g/covers/winter-bells.png',
        description: 'Rung dàn chuông tay đúng nhịp để thắp sáng từng ô cửa trong phố tuyết. Sáu giai điệu quen thuộc, ba mức từ dễ tới khó. Chơi một mình hoặc hai người một máy, mỗi người giữ nửa bộ chuông, cùng rung mới thành bài.',
        searchEn: 'Music rhythm game with bells, 2 player.',
        category: 'arcade',
    },
    {
        id: 'g9k-english-hunt',
        title: 'Chip Tìm Đồ Bằng Tiếng Anh',
        url: '/g/english-hunt/index.html',
        image: '/g/covers/english-hunt.png',
        description: 'Nghe Chip đọc tiếng Anh rồi chạm đúng món đồ trong tranh: căn bếp, lớp học, công viên, chợ quê, phòng ngủ, bãi biển. Đi từ một từ, tới cụm từ, rồi cả câu ngắn. Có sổ từ kèm phiên âm và tranh mới mỗi ngày.',
        searchEn: 'Hidden object game to learn English words, vocabulary and listening for kids.',
        category: 'quiz',
    },
    {
        id: 'g9k-earth-pin',
        title: 'Chip Thả Ghim Trái Đất',
        url: '/g/earth-pin/index.html',
        image: '/g/covers/earth-pin.png',
        description: 'Chip đưa manh mối về một nơi có thật: cảnh vật, khí hậu, con vật chỉ sống ở đó. Bạn thả ghim lên bản đồ thế giới, càng gần càng nhiều điểm. 10 chuyến đi, 50 nơi, mỗi ngày một đề chung cho mọi người. Chơi một mình hoặc hai người trên một máy.',
        searchEn: 'World map geography quiz, 2 player.',
        category: 'puzzle',
    },
    {
        id: 'g9k-bridge-builder',
        title: 'Chip Bắc Cầu',
        url: '/g/bridge-builder/index.html',
        image: '/g/covers/bridge-builder.png',
        description: 'Nối thanh gỗ, thép và dây cáp trong ngân sách để xe của Chip qua sông. Thanh bị kéo màu xanh, thanh bị nén màu cam, nên bạn biết ngay chỗ cần gia cố. 15 màn, từ nhịp gỗ nhỏ tới cầu dây văng, kèm sổ về những cây cầu có thật.',
        searchEn: 'Bridge building physics puzzle.',
        category: 'puzzle',
    },
    {
        id: 'g9k-orbit-launch',
        title: 'Chip Phóng Tàu',
        url: '/g/orbit-launch/index.html',
        image: '/g/covers/orbit-launch.png',
        description: 'Xoay hướng, chọn lực rồi phóng tàu cùng Chip. Lướt qua các hành tinh để mượn lực hút, như Voyager và Cassini từng làm, và tới đích với ít nhiên liệu nhất. 24 chuyến bay, mỗi ngày một bản đồ mới, hai người chơi trên một máy.',
        searchEn: 'Gravity slingshot space puzzle, planets, astronomy, 2 player.',
        category: 'puzzle',
    },
];

/**
 * Own games taken off the shelves (17/12/2026): below the UI gate of skill
 * game9k-own-game-quality next to the top games of their genre
 * (docs/research/steel-storm-va-loc-game-tu-lam.md). They leave every list,
 * search, suggestion, daily challenge and the sitemap, but `/play/<id>` still
 * opens them, so old links, personal bests and "Thách bạn" keep working.
 * Taking one out of this set puts it back.
 */
export const RETIRED_OWN_GAMES: ReadonlySet<string> = new Set([
    'g9k-lat-the',
    'g9k-cham-nhanh',
    'g9k-xep-bi',
    'g9k-ran-san-moi',
    'g9k-noi-so',
]);

const OWN_IDS: ReadonlySet<string> = new Set(ownGames.map((g) => g.id));

export function isOwnGame(id: string): boolean {
    return OWN_IDS.has(id);
}

/** Skills of our own games: the fallback shelves use it when the database is away. */
export const OWN_GAME_SKILLS: Readonly<Record<string, readonly [string, string?]>> = {
    'g9k-lat-the': ['MEMORY'],
    'g9k-tinh-nham': ['MATH'],
    'g9k-2048': ['LOGIC', 'MATH'],
    'g9k-cham-nhanh': ['REFLEX'],
    'g9k-xe-ui-tuyet': ['REFLEX', 'LOGIC'],
    'g9k-dau-phao-tuyet': ['LOGIC', 'MATH'],
    'g9k-me-cung-giang-sinh': ['LOGIC'],
    'g9k-xay-thap': ['REFLEX'],
    'g9k-ban-sao': ['REFLEX'],
    'g9k-sudoku': ['LOGIC', 'MATH'],
    'g9k-o-an-quan': ['LOGIC', 'MATH'],
    'g9k-co-caro': ['LOGIC'],
    'g9k-co-vua-3d': ['LOGIC'],
    'g9k-co-vua-thang-dau': ['LOGIC'],
    'g9k-xep-bi': ['LOGIC'],
    'g9k-ran-san-moi': ['REFLEX'],
    'g9k-do-min': ['LOGIC'],
    'g9k-noi-so': ['REFLEX', 'MATH'],
    'g9k-gap-chuoi': ['LOGIC'],
    'g9k-chip-courier': ['REFLEX', 'LOGIC'],
    'g9k-chip-taxi-puzzle': ['LOGIC'],
    'g9k-forest-reveal': ['CREATIVITY', 'REFLEX'],
    'g9k-grid-reveal': ['LOGIC'],
    'g9k-pond-drop': ['LOGIC', 'MATH'],
    'g9k-leaf-cell': ['LOGIC', 'MATH'],
    'g9k-molecule-lab': ['LOGIC', 'MATH'],
    'g9k-nerve-path': ['LOGIC', 'MATH'],
    'g9k-heart-beat': ['LOGIC', 'MATH'],
    'g9k-rice-field': ['LOGIC', 'MATH'],
    'g9k-pea-garden': ['LOGIC', 'MATH'],
    'g9k-meal-journey': ['LOGIC', 'REFLEX'],
    'g9k-carbon-chain': ['LOGIC', 'MEMORY'],
    'g9k-immune-team': ['REFLEX', 'LOGIC'],
    'g9k-organ-tank': ['REFLEX', 'LOGIC'],
    'g9k-light-city': ['LOGIC', 'MATH'],
    'g9k-cell-patrol': ['REFLEX', 'LOGIC'],
    'g9k-river-detective': ['LOGIC', 'MATH'],
    'g9k-chip-runner': ['REFLEX', 'LOGIC'],
    'g9k-command-car': ['LOGIC', 'MATH'],
    'g9k-fair-slice': ['MATH', 'REFLEX'],
    'g9k-animal-guess': ['LOGIC', 'MEMORY'],
    'g9k-music-hall': ['REFLEX', 'MEMORY'],
    'g9k-winter-bells': ['REFLEX', 'CREATIVITY'],
    'g9k-english-hunt': ['LANGUAGE', 'MEMORY'],
    'g9k-earth-pin': ['MEMORY', 'LOGIC'],
    'g9k-bridge-builder': ['LOGIC', 'CREATIVITY'],
    'g9k-orbit-launch': ['LOGIC', 'MATH'],
};

/**
 * Real citizen-science games offered under one of our own games (rule "Không nói
 * quá", docs/quy-tac/01-san-pham.md): our game is a simple model and adds nothing
 * to research; these outside games are where players do help real science.
 * Shown on the Game9K page, never inside the game frame.
 */
export const OWN_GAME_SCIENCE_LINKS: Readonly<Record<string, ReadonlyArray<{ name: string; url: string }>>> = {
    'g9k-gap-chuoi': [
        { name: 'Foldit', url: 'https://fold.it/' },
        { name: 'Eterna', url: 'https://eternagame.org/' },
        { name: 'Phylo', url: 'https://phylo.cs.mcgill.ca/' },
    ],
};

/**
 * Own games where a lower score is better: the score is a time in seconds.
 * GameCuration.scoreOrder holds the same (migration 20261226090000); a lost
 * round of these games is sent without a score.
 */
export const OWN_GAMES_LOWER_IS_BETTER: ReadonlySet<string> = new Set(['g9k-sudoku', 'g9k-do-min', 'g9k-noi-so']);
