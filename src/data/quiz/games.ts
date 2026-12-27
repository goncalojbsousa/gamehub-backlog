import type { WikiQuestion } from '@/src/lib/wiki/types';

/**
 * "Chip đố bạn" (doc 118) questions for our own games, in the two languages a
 * page is written in. One source for the whole feature: the game's wiki page,
 * its news article, its play page and the 24/7 daily quiz (src/lib/quiz/daily.ts)
 * all read from here, so they ask the same questions. A wrong answer is crossed out
 * and the reader picks again. Only /chip/quiz keeps a score (rule P8, doc 144).
 */
export interface GameQuiz {
    vi: WikiQuestion[];
    en: WikiQuestion[];
}

export const GAME_QUIZZES: Record<string, GameQuiz> = {
    'g9k-lat-the': {
        vi: [
            { ask: 'Lượt lật nào giúp bạn ghi điểm?', options: ['Hai tấm thẻ cạnh nhau', 'Hai tấm thẻ giống nhau', 'Hai tấm thẻ cùng một hàng', 'Hai tấm thẻ chưa lật lần nào'], answer: 1, why: 'Chỉ khi hai tấm thẻ giống nhau bạn mới ghi điểm.' },
            { ask: 'Một lượt chơi Lật thẻ trí nhớ có mấy bàn?', options: ['Hai', 'Bốn', 'Ba', 'Năm'], answer: 2, why: 'Game chơi qua ba bàn, từng bàn một.' },
            { ask: 'Cách nào cho điểm cao nhất?', options: ['Lật thật nhiều thẻ, sai cũng được', 'Chơi thật chậm để khỏi sai', 'Luôn lật lại cặp đã đúng', 'Lật sai ít và xong nhanh'], answer: 3, why: 'Điểm tính cả số lần lật sai lẫn thời gian.' },
        ],
        en: [
            { ask: 'Which flip scores you points?', options: ['Two neighbouring cards', 'Two matching cards', 'Two cards in the same row', 'Two cards never flipped before'], answer: 1, why: 'You only score when the two cards match.' },
            { ask: 'How many boards are in one run of the memory game?', options: ['Two', 'Four', 'Three', 'Five'], answer: 2, why: 'A run goes through three boards, one after another.' },
            { ask: 'What gets the highest score?', options: ['Flipping as much as possible, mistakes and all', 'Playing very slowly to avoid mistakes', 'Flipping solved pairs again', 'Few wrong flips and a fast finish'], answer: 3, why: 'Both wrong flips and time count.' },
        ],
    },
    'g9k-tinh-nham': {
        vi: [
            { ask: 'Một lượt Tính nhẩm kéo dài bao lâu?', options: ['30 giây', '60 giây', '90 giây', '120 giây'], answer: 1, why: 'Bạn có 60 giây để trả lời càng nhiều phép tính càng tốt.' },
            { ask: 'Trả lời sai thì chuyện gì xảy ra?', options: ['Bị trừ 3 giây', 'Bị trừ 1 giây', 'Phải làm lại đúng phép tính đó', 'Hết lượt luôn'], answer: 0, why: 'Mỗi câu sai bị trừ 3 giây.' },
            { ask: 'Ở chế độ 2 người cùng máy, mức khó được chọn thế nào?', options: ['Cả hai buộc phải cùng một mức', 'Máy tự chọn cho cả hai', 'Người vào sau phải chơi mức khó nhất', 'Mỗi người chọn một mức riêng'], answer: 3, why: 'Mỗi người chọn mức của mình, nên người lớn và trẻ em chơi chung được.' },
        ],
        en: [
            { ask: 'How long is one mental math round?', options: ['30 seconds', '60 seconds', '90 seconds', '120 seconds'], answer: 1, why: 'You have 60 seconds to answer as many sums as you can.' },
            { ask: 'What happens after a wrong answer?', options: ['You lose 3 seconds', 'You lose 1 second', 'You must redo the same sum', 'The round ends'], answer: 0, why: 'Each wrong answer costs 3 seconds.' },
            { ask: 'In two-player mode, how is the level chosen?', options: ['Both must use the same one', 'The game picks for both', 'The second player gets the hardest', 'Each player picks their own'], answer: 3, why: 'Each player picks a level, so adults and children can play together.' },
        ],
    },
    'g9k-2048': {
        vi: [
            { ask: 'Hai ô cùng số 8 trượt vào nhau thì được gì?', options: ['Một ô 8', 'Một ô 16', 'Một ô 64', 'Hai ô đổi chỗ cho nhau'], answer: 1, why: 'Hai ô bằng nhau ghép thành một ô có số gấp đôi.' },
            { ask: 'Mỗi lần vuốt, các ô di chuyển thế nào?', options: ['Chỉ ô bạn chạm vào di chuyển', 'Mỗi ô đi đúng một ô', 'Tất cả cùng dồn về phía vuốt', 'Chỉ các ô bằng nhau di chuyển'], answer: 2, why: 'Một lần vuốt dồn cả bàn về một phía.' },
            { ask: 'Từ hai ô 512 bạn tạo được ô nào?', options: ['612', '1000', '2048', '1024'], answer: 3, why: '512 + 512 = 1024; thêm một ô 1024 nữa mới ra 2048.' },
        ],
        en: [
            { ask: 'What do two 8 tiles make when they slide together?', options: ['One 8 tile', 'One 16 tile', 'One 64 tile', 'They swap places'], answer: 1, why: 'Equal tiles merge into one with double the number.' },
            { ask: 'How do tiles move on each swipe?', options: ['Only the tile you touch moves', 'Each moves exactly one square', 'They all slide that way', 'Only equal tiles move'], answer: 2, why: 'One swipe pushes the whole board to one side.' },
            { ask: 'Which tile do two 512 tiles make?', options: ['612', '1000', '2048', '1024'], answer: 3, why: '512 + 512 = 1024; you need a second 1024 to reach 2048.' },
        ],
    },
    'g9k-cham-nhanh': {
        vi: [
            { ask: 'Trong Chạm nhanh, bạn nên chạm vào gì?', options: ['Hình tròn xanh', 'Ô đỏ', 'Cả hai, miễn là nhanh', 'Khoảng trống giữa các hình'], answer: 0, why: 'Chạm hình tròn xanh và tránh ô đỏ.' },
            { ask: 'Một lượt chơi dài bao lâu?', options: ['30 giây', '60 giây', '90 giây', '45 giây'], answer: 3, why: 'Một lượt kéo dài 45 giây.' },
            { ask: 'Muốn điểm cao cần nhất điều gì?', options: ['Chạm liên tục khắp màn hình', 'Đợi ô đỏ hiện ra rồi mới chạm', 'Phản xạ nhanh mà không chạm nhầm', 'Chỉ chạm ở giữa màn hình'], answer: 2, why: 'Phản xạ càng nhanh càng nhiều điểm, còn ô đỏ thì phải tránh.' },
        ],
        en: [
            { ask: 'What should you tap in Quick Tap?', options: ['Green circles', 'Red squares', 'Both, as long as you are fast', 'The space between shapes'], answer: 0, why: 'Tap the green circles and avoid the red squares.' },
            { ask: 'How long is a round?', options: ['30 seconds', '60 seconds', '90 seconds', '45 seconds'], answer: 3, why: 'A round lasts 45 seconds.' },
            { ask: 'What matters most for a high score?', options: ['Tapping all over the screen', 'Waiting for a red square first', 'Fast reactions without wrong taps', 'Tapping only in the middle'], answer: 2, why: 'The faster you react the more you score, and red squares must be avoided.' },
        ],
    },
    'g9k-xe-ui-tuyet': {
        vi: [
            { ask: 'Ngoài dọn tuyết, bạn dùng gì để hạ trùm?', options: ['Bóng tuyết', 'Tia la-de', 'Lưỡi ủi húc thẳng', 'Đạn pháo'], answer: 0, why: 'Bạn ném bóng tuyết để hạ trùm.' },
            { ask: 'Một lượt ủi tuyết dài bao lâu?', options: ['1 phút', '3 phút', '5 phút', '10 phút'], answer: 1, why: 'Bạn có 3 phút để dọn càng nhiều tuyết càng tốt.' },
            { ask: 'Chơi chung được tối đa thêm mấy bạn?', options: ['1 bạn', '2 bạn', '4 bạn', '8 bạn'], answer: 2, why: 'Bạn chơi một mình hoặc cùng tối đa 4 bạn.' },
        ],
        en: [
            { ask: 'Besides clearing snow, what do you use to beat the boss?', options: ['Snowballs', 'A laser', 'Ramming with the blade', 'Cannon shells'], answer: 0, why: 'You throw snowballs to take down the boss.' },
            { ask: 'How long is a snow-plow round?', options: ['1 minute', '3 minutes', '5 minutes', '10 minutes'], answer: 1, why: 'You have 3 minutes to clear as much snow as possible.' },
            { ask: 'How many friends can join you at most?', options: ['1', '2', '4', '8'], answer: 2, why: 'You can play alone or with up to 4 friends.' },
        ],
    },
    'g9k-dau-phao-tuyet': {
        vi: [
            { ask: 'Đấu pháo tuyết diễn ra theo cách nào?', options: ['Hai bên ném cùng lúc, ai nhanh hơn thắng', 'Một bên ném, bên kia chỉ chạy né', 'Hai bên thay phiên nhau ném qua đồi', 'Hai bên chạy đuổi nhau trên đồi'], answer: 2, why: 'Hai người tuyết ném bóng tuyết qua đồi theo lượt.' },
            { ask: 'Ngoài góc và lực, còn gì làm lệch đường bay?', options: ['Nhiệt độ', 'Giờ trong ngày', 'Màu quả tuyết', 'Gió'], answer: 3, why: 'Phải canh cả góc, lực và gió.' },
            { ask: 'Có mấy kiểu ném để chọn?', options: ['Sáu', 'Ba', 'Bốn', 'Mười'], answer: 0, why: 'Có sáu kiểu ném, từ chùm bông tuyết tới tuyết lăn.' },
        ],
        en: [
            { ask: 'How does the snow duel work?', options: ['Both throw at once, fastest wins', 'One throws, the other only dodges', 'Taking turns to throw over a hill', 'Both chase each other on the hill'], answer: 2, why: 'Two snowmen throw over a hill, turn by turn.' },
            { ask: 'Besides angle and power, what bends the flight?', options: ['Temperature', 'Time of day', 'Snowball colour', 'Wind'], answer: 3, why: 'You have to judge angle, power and wind.' },
            { ask: 'How many kinds of throw are there?', options: ['Six', 'Three', 'Four', 'Ten'], answer: 0, why: 'There are six, from a snow cluster to a rolling snowball.' },
        ],
    },
    'g9k-me-cung-giang-sinh': {
        vi: [
            { ask: 'Bạn đưa con vật nào qua mê cung tuyết?', options: ['Tuần lộc', 'Gấu trắng', 'Chim cánh cụt', 'Cáo tuyết'], answer: 2, why: 'Bạn vuốt để đưa chim cánh cụt qua mê cung.' },
            { ask: 'Trước khi tới cây thông, bạn cần nhặt gì?', options: ['Đủ ba chiếc chuông', 'Đủ chữ cái của một từ Giáng Sinh', 'Chìa khoá mở cổng', 'Đủ mười bông tuyết'], answer: 1, why: 'Nhặt chữ cho đủ một từ Giáng Sinh; bông tuyết chỉ để thưởng điểm.' },
            { ask: 'Mê cung Giáng Sinh có mấy màn?', options: ['6', '3', '9', '12'], answer: 0, why: 'Có 6 màn, mỗi lượt là một mê cung mới.' },
        ],
        en: [
            { ask: 'Which animal do you guide through the snow maze?', options: ['A reindeer', 'A polar bear', 'A penguin', 'A snow fox'], answer: 2, why: 'You swipe to guide a penguin through the maze.' },
            { ask: 'What must you collect before reaching the tree?', options: ['Three bells', 'All the letters of a Christmas word', 'The gate key', 'Ten snowflakes'], answer: 1, why: 'Collect the letters of a Christmas word; snowflakes are only bonus points.' },
            { ask: 'How many levels does the Christmas maze have?', options: ['6', '3', '9', '12'], answer: 0, why: 'There are 6 levels, with a new maze every run.' },
        ],
    },
    'g9k-xay-thap': {
        vi: [
            { ask: 'Kỹ năng chính trong Xây tháp là gì?', options: ['Kéo từng tầng đặt vào chỗ', 'Xoay tầng cho khớp hình', 'Bấm thật nhanh để thả nhiều tầng', 'Canh đúng lúc để thả tầng đang đung đưa'], answer: 3, why: 'Bạn canh lúc cần cẩu đung đưa để thả cho thẳng.' },
            { ask: 'Đặt một tầng thật khít thì được gì?', options: ['Tháp thấp đi một tầng', 'Cần cẩu đung đưa nhanh gấp đôi', 'Được thưởng', 'Lượt chơi kết thúc'], answer: 2, why: 'Đặt khít được thưởng.' },
            { ask: 'Khi nào thì hết lượt?', options: ['Làm rơi một lần', 'Làm rơi ba lần', 'Hết 60 giây', 'Tháp đủ 10 tầng'], answer: 1, why: 'Rơi ba lần là hết lượt; điểm là số tầng.' },
        ],
        en: [
            { ask: 'What is the key skill in Tower Stack?', options: ['Dragging each floor into place', 'Rotating floors to fit', 'Tapping fast to drop many floors', 'Timing the drop of a swinging floor'], answer: 3, why: 'You time the swinging crane so the floor lands straight.' },
            { ask: 'What do you get for a perfect drop?', options: ['One floor removed', 'A crane twice as fast', 'A bonus', 'The run ends'], answer: 2, why: 'A snug fit earns a bonus.' },
            { ask: 'When is the run over?', options: ['After one miss', 'After three drops miss', 'After 60 seconds', 'At 10 floors'], answer: 1, why: 'Three falls end the run; your score is the number of floors.' },
        ],
    },
    'g9k-ban-sao': {
        vi: [
            { ask: 'Mục tiêu bắn trong game này là gì?', options: ['Phi thuyền của người chơi khác', 'Ngôi sao và hình khối tròn bay tới', 'Bong bóng cùng màu', 'Gạch xếp trên đỉnh màn hình'], answer: 1, why: 'Bạn lái phi thuyền bắn hạ sao và khối tròn.' },
            { ask: 'Vật bay tới từ hướng nào?', options: ['Chỉ từ phía trên', 'Chỉ từ hai bên', 'Từ mọi phía', 'Chỉ từ phía sau'], answer: 2, why: 'Chúng bay tới từ mọi phía, nên phải nhìn khắp vòng.' },
            { ask: 'Nhặt vật phẩm để làm gì?', options: ['Đổi tên phi thuyền', 'Mua màn chơi mới', 'Làm chậm thời gian mãi mãi', 'Tăng sức mạnh qua từng cấp'], answer: 3, why: 'Vật phẩm giúp phi thuyền mạnh dần qua các cấp.' },
        ],
        en: [
            { ask: 'What do you shoot in this game?', options: ['Other players\' ships', 'Incoming stars and round shapes', 'Same-coloured bubbles', 'Bricks along the top'], answer: 1, why: 'You fly a ship and shoot stars and round shapes.' },
            { ask: 'Where do the targets come from?', options: ['Only the top', 'Only left and right', 'All sides', 'Only behind'], answer: 2, why: 'They come from every side, so watch the whole circle.' },
            { ask: 'What are the pickups for?', options: ['Renaming your ship', 'Buying new levels', 'Slowing time for good', 'Powering up level by level'], answer: 3, why: 'Pickups make your ship stronger as you level up.' },
        ],
    },
    'g9k-sudoku': {
        vi: [
            { ask: 'Một ô 3×3 đã có 1–8, ô trống còn lại là số nào?', options: ['1', '9', '8', '0'], answer: 1, why: 'Mỗi khối 3×3 phải có đủ từ 1 đến 9.' },
            { ask: 'Trong một hàng, điều nào đúng?', options: ['Tổng chín số phải bằng 50', 'Số giống nhau được đứng xa nhau', 'Mỗi số từ 1 đến 9 xuất hiện đúng một lần', 'Các số phải tăng dần'], answer: 2, why: 'Không số nào lặp lại trong hàng, cột hay khối.' },
            { ask: 'Sudoku ở đây có mấy mức?', options: ['Hai', 'Ba', 'Sáu', 'Bốn'], answer: 3, why: 'Bốn mức, từ Dễ đến Rất khó.' },
        ],
        en: [
            { ask: 'A 3×3 box already has 1–8. What goes in the last cell?', options: ['1', '9', '8', '0'], answer: 1, why: 'Every 3×3 box must hold 1 to 9.' },
            { ask: 'Which is true of a row?', options: ['The nine numbers add to 50', 'Repeats are fine if far apart', 'Each of 1–9 appears exactly once', 'Numbers must go up in order'], answer: 2, why: 'No number repeats in a row, column or box.' },
            { ask: 'How many levels does this Sudoku have?', options: ['Two', 'Three', 'Six', 'Four'], answer: 3, why: 'Four levels, from Easy to Very hard.' },
        ],
    },
    'g9k-o-an-quan': {
        vi: [
            { ask: 'Bàn Ô ăn quan có những ô nào?', options: ['Tám ô dân và hai ô quan', 'Mười hai ô dân và một ô quan', 'Mười ô dân và hai ô quan', 'Chín ô bằng nhau'], answer: 2, why: 'Bàn gồm mười ô dân và hai ô quan.' },
            { ask: 'Trong game này, mỗi quan tính mấy điểm?', options: ['1', '10', '5', '20'], answer: 1, why: 'Mỗi quan tính 10 điểm.' },
            { ask: 'Một nước đi bắt đầu bằng việc gì?', options: ['Bốc quân ở một ô rồi rải quanh bàn', 'Gieo xúc xắc để biết số ô', 'Đẩy một quân sang ô bên cạnh', 'Đặt thêm quân mới vào ô quan'], answer: 0, why: 'Bạn rải quân quanh bàn rồi ăn thật nhiều quân.' },
        ],
        en: [
            { ask: 'What squares make up the board?', options: ['Eight citizen and two mandarin squares', 'Twelve citizen and one mandarin square', 'Ten citizen and two mandarin squares', 'Nine equal squares'], answer: 2, why: 'The board has ten small squares and two mandarin squares.' },
            { ask: 'How many points is a mandarin piece worth here?', options: ['1', '10', '5', '20'], answer: 1, why: 'Each mandarin piece counts for 10.' },
            { ask: 'How does a move start?', options: ['Pick up a square\'s pieces and sow them', 'Roll dice for the number of squares', 'Push one piece to the next square', 'Add a new piece to a mandarin square'], answer: 0, why: 'You sow pieces around the board and capture as many as you can.' },
        ],
    },
    'g9k-co-caro': {
        vi: [
            { ask: 'Cần mấy quân liền hàng để thắng?', options: ['3', '4', '5', '6'], answer: 2, why: 'Xếp 5 quân liền hàng trước đối thủ.' },
            { ask: 'Đối thủ có 4 quân liền, một đầu bị chặn, đầu kia trống. Bạn nên làm gì?', options: ['Tự xếp hàng 2 quân ở góc', 'Chặn ngay đầu còn trống', 'Đặt quân thật xa để giăng bẫy', 'Chặn thêm ở đầu đã bị chặn'], answer: 1, why: 'Không chặn đầu trống thì đối thủ đặt quân thứ năm và thắng.' },
            { ask: 'Khi đấu máy, thắng thế nào được điểm cao hơn?', options: ['Thắng bằng càng ít nước', 'Kéo ván càng dài càng tốt', 'Lấp kín bàn cờ', 'Chỉ thắng theo đường chéo'], answer: 0, why: 'Thắng máy càng ít nước, điểm càng cao.' },
        ],
        en: [
            { ask: 'How many in a row do you need to win?', options: ['3', '4', '5', '6'], answer: 2, why: 'Line up 5 pieces before your opponent does.' },
            { ask: 'Your opponent has 4 in a row, open at one end only. What now?', options: ['Start your own pair in a corner', 'Block the open end at once', 'Play far away to set a trap', 'Block the closed end again'], answer: 1, why: 'Leave it open and their fifth piece wins.' },
            { ask: 'Against the computer, which win scores higher?', options: ['One with fewer moves', 'The longest possible game', 'One that fills the board', 'Only a diagonal one'], answer: 0, why: 'The fewer moves you need, the higher the score.' },
        ],
    },
    'g9k-co-vua-3d': {
        vi: [
            { ask: 'Trong cờ vua, quân nào đi theo hình chữ L?', options: ['Mã', 'Tượng', 'Xe', 'Hậu'], answer: 0, why: 'Mã đi hình chữ L và nhảy qua được quân khác.' },
            { ask: 'Muốn nhìn bàn cờ từ góc khác thì làm sao?', options: ['Chạm hai lần vào quân Vua', 'Kéo để xoay bàn', 'Chơi lại ván mới', 'Đổi ngôn ngữ'], answer: 1, why: 'Bạn kéo để xoay bàn cờ 3D.' },
            { ask: 'Quân bị ăn trong bản 3D này sẽ ra sao?', options: ['Bay ra mép bàn đứng đó', 'Đổi sang màu đối thủ', 'Vỡ thành mảnh đá', 'Chìm dần xuống bàn'], answer: 2, why: 'Quân bị ăn vỡ thành mảnh đá.' },
        ],
        en: [
            { ask: 'In chess, which piece moves in an L shape?', options: ['Knight', 'Bishop', 'Rook', 'Queen'], answer: 0, why: 'The knight moves in an L and can jump over pieces.' },
            { ask: 'How do you view the board from another angle?', options: ['Double-tap the king', 'Drag to rotate it', 'Start a new game', 'Change the language'], answer: 1, why: 'Drag to turn the 3D board.' },
            { ask: 'What happens to a captured piece here?', options: ['It waits at the board\'s edge', 'It changes side', 'It shatters into stone', 'It sinks into the board'], answer: 2, why: 'A captured piece breaks into stone shards.' },
        ],
    },
    'g9k-co-vua-thang-dau': {
        vi: [
            { ask: 'Thang Đấu có mấy đối thủ?', options: ['8', '5', '10', '12'], answer: 0, why: 'Bạn leo 8 đối thủ, từ 600 tới 2000 Elo.' },
            { ask: 'Chỉ số Elo cao hơn nghĩa là gì?', options: ['Người chơi nhiều tuổi hơn', 'Người đã chơi nhanh hơn', 'Người cầm quân trắng', 'Người chơi mạnh hơn'], answer: 3, why: 'Elo đo sức cờ: số càng cao càng mạnh.' },
            { ask: 'Làm sao mở khoá đối thủ kế tiếp?', options: ['Chơi đủ ba ván bất kỳ', 'Đi lại thật nhiều nước', 'Thắng đối thủ đang đấu', 'Ghi lại toàn bộ nước đi'], answer: 2, why: 'Thắng thì người kế mới mở.' },
        ],
        en: [
            { ask: 'How many opponents are on the ladder?', options: ['8', '5', '10', '12'], answer: 0, why: 'You climb past 8 opponents, from 600 to 2000 Elo.' },
            { ask: 'What does a higher Elo rating mean?', options: ['An older player', 'A faster player', 'The player with white', 'A stronger player'], answer: 3, why: 'Elo measures strength: higher is stronger.' },
            { ask: 'How do you unlock the next opponent?', options: ['Play any three games', 'Take back many moves', 'Beat the current one', 'Write down every move'], answer: 2, why: 'Win to unlock the next one.' },
        ],
    },
    'g9k-xep-bi': {
        vi: [
            { ask: 'Cần xếp mấy viên bi cùng màu thẳng hàng để dọn?', options: ['5', '3', '4', '6'], answer: 0, why: 'Xếp 5 bi cùng màu thẳng hàng là dọn được.' },
            { ask: 'Nước đi không dọn được bi nào thì sao?', options: ['Mất một lượt đi', 'Có thêm 3 bi mới', 'Bi vừa chuyển quay về chỗ cũ', 'Cả bàn đổi màu'], answer: 1, why: 'Mỗi nước hụt lại có 3 bi mới.' },
            { ask: 'Lượt chơi kết thúc khi nào?', options: ['Khi đi đủ 50 nước', 'Khi dọn được hàng đầu tiên', 'Khi bàn đầy bi', 'Khi hết 3 phút'], answer: 2, why: 'Bàn đầy là hết lượt.' },
        ],
        en: [
            { ask: 'How many same-coloured balls in a line get cleared?', options: ['5', '3', '4', '6'], answer: 0, why: 'Line up 5 of one colour to clear them.' },
            { ask: 'What happens after a move that clears nothing?', options: ['You lose a turn', '3 new balls appear', 'The ball goes back', 'The board changes colour'], answer: 1, why: 'Every miss brings 3 new balls.' },
            { ask: 'When does the run end?', options: ['After 50 moves', 'After the first cleared line', 'When the board is full', 'After 3 minutes'], answer: 2, why: 'A full board ends the run.' },
        ],
    },
    'g9k-ran-san-moi': {
        vi: [
            { ask: 'Ăn mồi xong, rắn thay đổi thế nào?', options: ['Ngắn bớt', 'Dài thêm', 'Đổi hướng tự động', 'Đi xuyên được tường'], answer: 1, why: 'Ăn mồi thì rắn dài ra; điểm là độ dài.' },
            { ask: 'Điều nào làm hết lượt?', options: ['Đi quá lâu không ăn', 'Rẽ quá nhiều lần', 'Cắn vào thân mình', 'Ăn hai mồi liên tiếp'], answer: 2, why: 'Đâm tường hay cắn vào thân là thua.' },
            { ask: 'Rắn càng dài thì game khó hơn vì sao?', options: ['Bàn chơi nhỏ lại', 'Mồi biến mất nhanh', 'Nút điều khiển bị đảo', 'Rắn đi càng nhanh'], answer: 3, why: 'Rắn càng dài càng nhanh.' },
        ],
        en: [
            { ask: 'What happens to the snake after eating?', options: ['It gets shorter', 'It grows longer', 'It turns by itself', 'It can pass through walls'], answer: 1, why: 'Food makes it longer, and length is your score.' },
            { ask: 'Which of these ends the run?', options: ['Going too long without food', 'Turning too often', 'Biting your own body', 'Eating twice in a row'], answer: 2, why: 'Hitting a wall or your body ends it.' },
            { ask: 'Why does a longer snake make it harder?', options: ['The board shrinks', 'Food vanishes sooner', 'The controls flip', 'It moves faster'], answer: 3, why: 'The longer the snake, the faster it goes.' },
        ],
    },
    'g9k-do-min': {
        vi: [
            { ask: 'Ô mở ra hiện số 3 nghĩa là gì?', options: ['Cách đó 3 ô có mìn', 'Còn 3 mìn trên cả bàn', 'Có 3 mìn ở các ô xung quanh', 'Bạn còn 3 lượt'], answer: 2, why: 'Con số đếm mìn ở các ô sát bên.' },
            { ask: 'Cắm cờ lên một ô bằng cách nào?', options: ['Chạm nhanh một lần', 'Nhấn giữ ô đó', 'Vuốt ngang qua ô', 'Lắc điện thoại'], answer: 1, why: 'Nhấn giữ để cắm cờ.' },
            { ask: 'Khi nào bạn thắng?', options: ['Mở hết các ô không có mìn', 'Cắm đủ cờ, đúng hay sai đều được', 'Mở được một ô mìn', 'Mở được nửa bàn'], answer: 0, why: 'Chỉ cần mở hết ô an toàn.' },
        ],
        en: [
            { ask: 'An opened square shows 3. What does it mean?', options: ['A mine is 3 squares away', '3 mines are left in total', '3 mines in the surrounding squares', 'You have 3 tries left'], answer: 2, why: 'The number counts the mines right next to it.' },
            { ask: 'How do you flag a square?', options: ['Tap it once', 'Press and hold it', 'Swipe across it', 'Shake the phone'], answer: 1, why: 'Press and hold to plant a flag.' },
            { ask: 'When do you win?', options: ['When every safe square is open', 'When enough flags are placed, right or wrong', 'When you open a mine', 'When half the board is open'], answer: 0, why: 'Opening all safe squares wins.' },
        ],
    },
    'g9k-noi-so': {
        vi: [
            { ask: 'Bạn phải chạm các số theo thứ tự nào?', options: ['Từ 25 về 1', 'Số lẻ trước, số chẵn sau', 'Theo từng hàng trên lưới', 'Từ 1 lên 25'], answer: 3, why: 'Chạm lần lượt từ 1 đến 25.' },
            { ask: 'Chạm nhầm một số thì sao?', options: ['Bị cộng 2 giây', 'Bị trừ 2 giây vào tổng giờ', 'Phải làm lại từ số 1', 'Lưới xáo lại'], answer: 0, why: 'Mỗi lần nhầm bị cộng 2 giây.' },
            { ask: 'Game này rèn điều gì?', options: ['Tính nhân chia', 'Mắt nhanh và sự tập trung', 'Chính tả', 'Khéo tay vẽ hình'], answer: 1, why: 'Trò tìm số rèn mắt và sự tập trung.' },
        ],
        en: [
            { ask: 'In what order do you tap the numbers?', options: ['25 down to 1', 'Odd first, then even', 'Row by row', '1 up to 25'], answer: 3, why: 'Tap from 1 to 25 in turn.' },
            { ask: 'What does a wrong tap cost?', options: ['2 seconds added', '2 seconds taken off your time', 'Starting again at 1', 'The grid reshuffles'], answer: 0, why: 'Each mistake adds 2 seconds.' },
            { ask: 'What does this game train?', options: ['Multiplication', 'Quick eyes and focus', 'Spelling', 'Drawing'], answer: 1, why: 'Hunting numbers trains your eyes and focus.' },
        ],
    },
    'g9k-gap-chuoi': {
        vi: [
            { ask: 'Hạt màu nào “sợ nước” và cần giấu vào trong?', options: ['Hạt cam', 'Hạt ở hai đầu chuỗi', 'Mọi hạt đều như nhau', 'Hạt nằm ngoài cùng'], answer: 0, why: 'Các hạt cam sợ nước nên cần nằm bên trong, chạm nhau.' },
            { ask: 'Trò này mô phỏng đơn giản chuyện gì có thật?', options: ['ADN nhân đôi', 'Protein gấp lại thành hình', 'Tế bào phân chia', 'Nước đóng băng'], answer: 1, why: 'Chuỗi protein cũng gấp để phần kỵ nước lẩn vào trong.' },
            { ask: 'Gấp chuỗi có mấy màn?', options: ['5', '20', '11', '50'], answer: 2, why: '11 màn, từ 8 hạt tới các chuỗi chuẩn của giới khoa học.' },
        ],
        en: [
            { ask: 'Which beads are water-fearing and should hide inside?', options: ['The orange ones', 'The two end beads', 'All beads alike', 'The outermost ones'], answer: 0, why: 'Orange beads avoid water, so tuck them inside, touching.' },
            { ask: 'Which real process does this simplify?', options: ['DNA copying itself', 'Proteins folding into shape', 'Cells dividing', 'Water freezing'], answer: 1, why: 'Protein chains also fold to bury their water-fearing parts.' },
            { ask: 'How many levels does Chain Fold have?', options: ['5', '20', '11', '50'], answer: 2, why: '11 levels, from 8 beads up to scientists\' benchmark chains.' },
        ],
    },
    'g9k-chip-courier': {
        vi: [
            { ask: 'Giao hàng trong Chip Giao Hàng phải theo quy tắc nào?', options: ['Nhà gần nhất trước, không tính giờ', 'Đúng thứ tự, trước khi hết giờ', 'Giao một lần cho mọi nhà', 'Chỉ giao nhà có mái đỏ'], answer: 1, why: 'Giao đúng thứ tự trước khi hết giờ.' },
            { ask: 'Ném gói hàng trúng đâu thì nhân đôi điểm?', options: ['Trúng tâm đích', 'Trúng mái nhà', 'Trúng xe của Chip', 'Xuống kênh'], answer: 0, why: 'Ném trúng tâm nhân đôi điểm.' },
            { ask: 'Chip lái xe qua khung cảnh nào?', options: ['Đường cao tốc trong sa mạc', 'Đường hầm dưới biển', 'Trạm vũ trụ', 'Thị trấn kênh đào 3D'], answer: 3, why: 'Bối cảnh là thị trấn kênh đào 3D.' },
        ],
        en: [
            { ask: 'What is the delivery rule in Chip Courier?', options: ['Nearest house first, no timer', 'Right order, before time runs out', 'All houses at once', 'Red roofs only'], answer: 1, why: 'Deliver in order before the clock runs out.' },
            { ask: 'Where must a parcel land to double the points?', options: ['The bullseye', 'The roof', 'Chip\'s car', 'The canal'], answer: 0, why: 'Hitting the centre doubles your points.' },
            { ask: 'Where does Chip drive?', options: ['A desert highway', 'An undersea tunnel', 'A space station', 'A 3D canal town'], answer: 3, why: 'The setting is a 3D canal town.' },
        ],
    },
    'g9k-chip-taxi-puzzle': {
        vi: [
            { ask: 'Làm cách nào đưa taxi của Chip ra cổng?', options: ['Nhấc xe chắn ra khỏi bãi', 'Cho taxi nhảy qua xe khác', 'Trượt các xe chắn đường đi chỗ khác', 'Xoay cả bãi đỗ'], answer: 2, why: 'Bạn kéo các xe trong bãi 6×6 để mở đường.' },
            { ask: 'Muốn được nhiều sao thì cần gì?', options: ['Di chuyển mọi xe ít nhất một lần', 'Không bao giờ dùng đi lùi', 'Giải thật chậm', 'Giải bằng càng ít nước càng tốt'], answer: 3, why: 'Càng ít nước càng nhiều sao.' },
            { ask: 'Game có bao nhiêu màn?', options: ['40', '12', '24', '100'], answer: 0, why: '40 màn, từ dễ tới rất khó.' },
        ],
        en: [
            { ask: 'How do you get Chip\'s taxi out?', options: ['Lift them out of the lot', 'Jump the taxi over them', 'Slide the blocking cars aside', 'Rotate the whole lot'], answer: 2, why: 'You drag cars around a 6×6 lot to clear a path.' },
            { ask: 'How do you earn more stars?', options: ['Move every car at least once', 'Never use undo', 'Solve slowly', 'Solve in fewer moves'], answer: 3, why: 'Fewer moves mean more stars.' },
            { ask: 'How many levels are there?', options: ['40', '12', '24', '100'], answer: 0, why: '40 levels, from easy to very hard.' },
        ],
    },
    'g9k-forest-reveal': {
        vi: [
            { ask: 'Vùng nào trong tranh cần được tô?', options: ['Vùng có chấm', 'Vùng không có chấm', 'Mọi vùng', 'Chỉ các vùng ở viền'], answer: 0, why: 'Tô vùng có chấm, để trắng vùng không chấm.' },
            { ask: 'Tô đúng xong thì cái gì hiện ra?', options: ['Một dãy số', 'Bản đồ kho báu', 'Tên của bạn', 'Một con vật giữa hoa văn'], answer: 3, why: 'Một con vật hiện ra giữa hoa văn lá, sóng, núi.' },
            { ask: 'Sau khi con vật hiện ra, còn phải tìm gì?', options: ['3 chiếc lá vàng', '1 chiếc chìa khoá', '2 trái tim giấu trong tranh', '5 ngôi sao'], answer: 2, why: 'Tranh nào cũng giấu 2 trái tim.' },
        ],
        en: [
            { ask: 'Which areas should you colour?', options: ['Areas with a dot', 'Areas without a dot', 'Every area', 'Only the edges'], answer: 0, why: 'Fill the dotted areas and leave the others white.' },
            { ask: 'What appears when you finish colouring?', options: ['A row of numbers', 'A treasure map', 'Your name', 'An animal among the patterns'], answer: 3, why: 'An animal emerges from the leaf, wave and mountain patterns.' },
            { ask: 'After the animal appears, what is left to find?', options: ['3 golden leaves', 'A key', '2 hidden hearts', '5 stars'], answer: 2, why: 'Each picture hides 2 hearts.' },
        ],
    },
    'g9k-grid-reveal': {
        vi: [
            { ask: 'Gợi ý “3” ở một hàng nghĩa là gì?', options: ['Có 3 ô tô liền nhau trong hàng', 'Tô ô thứ 3 của hàng', 'Có 3 nhóm ô trong hàng', 'Chừa trống 3 ô'], answer: 0, why: 'Mỗi số là độ dài một nhóm ô tô liền nhau.' },
            { ask: 'Hàng rộng 5 ô có gợi ý “5” thì làm gì?', options: ['Tô một ô ở giữa', 'Tô cả năm ô', 'Gạch cả hàng', 'Phải đoán'], answer: 1, why: 'Nhóm 5 ô lấp kín hàng 5 ô, chắc chắn đúng.' },
            { ask: 'Mỗi màn có mấy lời giải?', options: ['Hai', 'Nhiều, miễn đẹp', 'Đúng một', 'Tuỳ kích thước'], answer: 2, why: 'Đúng một lời giải, tìm bằng suy luận, không cần đoán.' },
        ],
        en: [
            { ask: 'What does the clue “3” on a row mean?', options: ['3 filled squares in one block', 'Fill the 3rd square', '3 separate blocks', 'Leave 3 squares empty'], answer: 0, why: 'Each number is the length of a block of filled squares.' },
            { ask: 'A 5-wide row has the clue “5”. What do you do?', options: ['Fill the middle one', 'Fill all five', 'Cross out the row', 'Guess'], answer: 1, why: 'A block of 5 fills the whole row for certain.' },
            { ask: 'How many solutions does each puzzle have?', options: ['Two', 'Many, if they look nice', 'Exactly one', 'It depends on the size'], answer: 2, why: 'Exactly one, found by logic with no guessing.' },
        ],
    },
    'g9k-pond-drop': {
        vi: [
            { ask: 'Giữ thợ săn sống được trong giọt nước cần gì?', options: ['Đủ con mồi cho chúng', 'Bỏ hết con mồi', 'Chỉ nuôi toàn thợ săn', 'Không cho loài nào sinh sản'], answer: 0, why: 'Thợ săn hết mồi thì chết đói, nên phải giữ cân bằng.' },
            { ask: 'Đột biến có lợi lan rộng nhờ đâu?', options: ['Màu của giọt nước', 'Số lần chạm màn hình', 'Tên đặt cho sinh vật', 'Môi trường bạn chọn'], answer: 3, why: 'Chọn môi trường để cá thể mang đột biến có lợi sinh sôi hơn.' },
            { ask: 'Muốn sang giọt nước mới, bạn mang theo gì?', options: ['Trứng ếch', 'Hạt giống cây', 'Bào nang', 'Cả giọt nước cũ'], answer: 2, why: 'Bào nang là dạng ngủ giúp sinh vật tí hon vượt lúc khó.' },
        ],
        en: [
            { ask: 'What keeps the hunters alive in the drop?', options: ['Enough prey for them', 'Removing all prey', 'Keeping only hunters', 'Stopping all breeding'], answer: 0, why: 'Hunters starve without prey, so keep a balance.' },
            { ask: 'What makes a helpful mutation spread?', options: ['The drop\'s colour', 'How often you tap', 'The creature\'s name', 'The environment you choose'], answer: 3, why: 'Pick conditions where carriers of the mutation breed more.' },
            { ask: 'What do you carry to the next drop?', options: ['Frog eggs', 'Plant seeds', 'Cysts', 'The whole old drop'], answer: 2, why: 'A cyst is a resting form that gets tiny life through hard times.' },
        ],
    },
    'g9k-animal-cell': {
        vi: [
            { ask: 'Tế bào trong game này là loại nào?', options: ['Tế bào động vật', 'Tế bào thực vật', 'Vi khuẩn', 'Nấm men'], answer: 0, why: 'Bạn cắt mở một tế bào động vật 3D.' },
            { ask: 'Bào quan nào tạo phần lớn ATP cho tế bào động vật?', options: ['Ribosome', 'Ty thể', 'Bộ máy Golgi', 'Lysosome'], answer: 1, why: 'Ty thể là nơi hô hấp tế bào tạo phần lớn ATP.' },
            { ask: 'ADN của tế bào chủ yếu nằm ở đâu?', options: ['Trong lysosome', 'Trên màng tế bào', 'Trong nhân', 'Trong bộ máy Golgi'], answer: 2, why: 'Phần lớn ADN nằm trong nhân.' },
        ],
        en: [
            { ask: 'What kind of cell is in this game?', options: ['An animal cell', 'A plant cell', 'A bacterium', 'Yeast'], answer: 0, why: 'You cut open a 3D animal cell.' },
            { ask: 'Which organelle makes most of an animal cell\'s ATP?', options: ['Ribosome', 'Mitochondrion', 'Golgi apparatus', 'Lysosome'], answer: 1, why: 'Cell respiration in mitochondria makes most ATP.' },
            { ask: 'Where is most of the cell\'s DNA?', options: ['In lysosomes', 'On the cell membrane', 'In the nucleus', 'In the Golgi'], answer: 2, why: 'Most DNA is in the nucleus.' },
        ],
    },
    'g9k-leaf-cell': {
        vi: [
            { ask: 'Ban ngày, bào quan nào làm ra đường?', options: ['Ty thể', 'Ribosome', 'Nhân', 'Lục lạp'], answer: 3, why: 'Lục lạp quang hợp, làm ra đường khi có ánh sáng.' },
            { ask: 'Bào quan nào biến đường thành ATP?', options: ['Ty thể', 'Lục lạp', 'Ribosome', 'Không bào'], answer: 0, why: 'Ty thể phân giải đường và tạo ATP.' },
            { ask: 'Cất tinh bột ban ngày để làm gì?', options: ['Làm lá có màu xanh', 'Dùng vào ban đêm khi không quang hợp', 'Chặn ánh nắng', 'Tạo ra khí CO₂ cho ban ngày'], answer: 1, why: 'Đêm không có ánh sáng, tế bào dùng tinh bột dự trữ.' },
        ],
        en: [
            { ask: 'Which organelle makes sugar in daylight?', options: ['Mitochondrion', 'Ribosome', 'Nucleus', 'Chloroplast'], answer: 3, why: 'Chloroplasts make sugar by photosynthesis.' },
            { ask: 'Which organelle turns sugar into ATP?', options: ['Mitochondrion', 'Chloroplast', 'Ribosome', 'Vacuole'], answer: 0, why: 'Mitochondria break down sugar and make ATP.' },
            { ask: 'Why store starch during the day?', options: ['To colour the leaf green', 'To use at night without light', 'To block sunlight', 'To make CO₂ for daytime'], answer: 1, why: 'With no light at night, the cell lives on its stored starch.' },
        ],
    },
    'g9k-molecule-lab': {
        vi: [
            { ask: 'Một nguyên tử oxy và hai nguyên tử hydro ghép thành gì?', options: ['Khí metan', 'Muối ăn', 'Nước', 'Khí oxy'], answer: 2, why: 'H₂O là nước.' },
            { ask: 'Cân bằng phản ứng hoá học nghĩa là gì?', options: ['Số phân tử ở hai vế bằng nhau', 'Số nguyên tử mỗi loại ở hai vế bằng nhau', 'Hai vế giống hệt nhau', 'Chỉ cần số oxy bằng nhau'], answer: 1, why: 'Nguyên tử không tự sinh ra hay mất đi.' },
            { ask: 'Dung dịch có pH bằng 2 thì sao?', options: ['Có tính axit', 'Trung tính', 'Có tính bazơ', 'Là nước tinh khiết'], answer: 0, why: 'pH dưới 7 là axit, 7 là trung tính.' },
        ],
        en: [
            { ask: 'One oxygen and two hydrogen atoms make what?', options: ['Methane', 'Table salt', 'Water', 'Oxygen gas'], answer: 2, why: 'H₂O is water.' },
            { ask: 'What does balancing a reaction mean?', options: ['Equal numbers of molecules', 'Equal atoms of each element on both sides', 'Identical sides', 'Only oxygen has to match'], answer: 1, why: 'Atoms are neither created nor destroyed.' },
            { ask: 'What is a solution with pH 2?', options: ['Acidic', 'Neutral', 'Basic', 'Pure water'], answer: 0, why: 'Below 7 is acidic; 7 is neutral.' },
        ],
    },
    'g9k-nerve-path': {
        vi: [
            { ask: 'Chạm cốc nóng, tín hiệu đi đường nào?', options: ['Da tới tuỷ sống rồi tới cơ tay', 'Da thẳng tới dạ dày', 'Mắt tới tim', 'Cơ tay tới da rồi dừng'], answer: 0, why: 'Phản xạ rút tay đi qua tuỷ sống nên rất nhanh.' },
            { ask: 'Bao myelin giúp gì cho tín hiệu thần kinh?', options: ['Đi chậm lại', 'Đi nhanh hơn', 'Đổi thành âm thanh', 'Dừng ở giữa đường'], answer: 1, why: 'Myelin bọc sợi trục giúp xung thần kinh truyền nhanh.' },
            { ask: 'Game có bao nhiêu tình huống đời thường?', options: ['10', '20', '30', '50'], answer: 2, why: '30 tình huống: chạm cốc nóng, bắt bóng, dừng đèn đỏ…' },
        ],
        en: [
            { ask: 'You touch a hot cup. Which way does the signal go?', options: ['Skin to spinal cord to arm muscle', 'Skin straight to the stomach', 'Eyes to heart', 'Arm muscle to skin, then stop'], answer: 0, why: 'The withdrawal reflex runs through the spinal cord, so it is fast.' },
            { ask: 'What does myelin do for a nerve signal?', options: ['Slows it down', 'Speeds it up', 'Turns it into sound', 'Stops it midway'], answer: 1, why: 'Myelin wraps the axon so impulses travel faster.' },
            { ask: 'How many everyday situations are there?', options: ['10', '20', '30', '50'], answer: 2, why: '30 situations: a hot cup, catching a ball, stopping at a red light…' },
        ],
    },
    'g9k-heart-beat': {
        vi: [
            { ask: 'Phân tử nào trong hồng cầu chở ôxy?', options: ['Insulin', 'Hemoglobin', 'Keratin', 'Collagen'], answer: 1, why: 'Hemoglobin gắn ôxy ở phổi và nhả ở cơ quan.' },
            { ask: 'Đang đá bóng, tim và phổi nên thế nào?', options: ['Tim chậm lại, thở nhanh hơn', 'Tim nhanh hơn, nín thở', 'Tim đập nhanh hơn, thở nhanh hơn', 'Giữ như lúc ngủ'], answer: 2, why: 'Cơ làm việc nhiều nên cần nhiều ôxy hơn.' },
            { ask: 'Trao đổi ôxy với mô diễn ra ở đâu?', options: ['Động mạch chủ', 'Van tim', 'Khí quản', 'Mao mạch'], answer: 3, why: 'Thành mao mạch rất mỏng nên ôxy đi qua được.' },
        ],
        en: [
            { ask: 'Which molecule in red cells carries oxygen?', options: ['Insulin', 'Haemoglobin', 'Keratin', 'Collagen'], answer: 1, why: 'Haemoglobin picks up oxygen in the lungs and releases it in the organs.' },
            { ask: 'What should heart and lungs do during football?', options: ['Heart slows, breathing speeds up', 'Heart speeds up, breathing stops', 'Both speed up', 'Stay as in sleep'], answer: 2, why: 'Working muscles need more oxygen.' },
            { ask: 'Where does oxygen pass into the tissues?', options: ['The aorta', 'Heart valves', 'The windpipe', 'Capillaries'], answer: 3, why: 'Capillary walls are thin enough for oxygen to cross.' },
        ],
    },
    'g9k-rice-field': {
        vi: [
            { ask: 'Game theo khóm lúa trong khoảng bao lâu?', options: ['30 ngày', '60 ngày', '120 ngày', '365 ngày'], answer: 2, why: 'Từ hạt nảy mầm tới bông chín là 120 ngày.' },
            { ask: 'Lá lúa già vàng đều từ chóp thường báo thiếu gì?', options: ['Vôi', 'Đạm (N)', 'Muối', 'Cát'], answer: 1, why: 'Thiếu đạm thì lá già vàng trước.' },
            { ask: 'Ba chất dinh dưỡng nào bạn đọc qua màu lá?', options: ['Đạm, lân, kali', 'Sắt, muối, vôi', 'Đường, tinh bột, béo', 'Ôxy, nitơ khí, CO₂'], answer: 0, why: 'Đạm (N), lân (P), kali (K).' },
        ],
        en: [
            { ask: 'How long does the game follow the rice plant?', options: ['30 days', '60 days', '120 days', '365 days'], answer: 2, why: 'From sprouting seed to ripe grain takes 120 days.' },
            { ask: 'Older rice leaves yellowing from the tip usually signal a lack of what?', options: ['Lime', 'Nitrogen', 'Salt', 'Sand'], answer: 1, why: 'With too little nitrogen the old leaves yellow first.' },
            { ask: 'Which three nutrients do you read from leaf colour?', options: ['Nitrogen, phosphorus, potassium', 'Iron, salt, lime', 'Sugar, starch, fat', 'Oxygen, nitrogen gas, CO₂'], answer: 0, why: 'N, P and K.' },
        ],
    },
    'g9k-pea-garden': {
        vi: [
            { ask: 'Game dạy lai đậu theo nhà khoa học nào?', options: ['Mendel', 'Darwin', 'Pasteur', 'Newton'], answer: 0, why: 'Gregor Mendel tìm ra quy luật di truyền nhờ đậu Hà Lan.' },
            { ask: 'Lai Aa × Aa (A trội), tỉ lệ kiểu hình đời con thường là?', options: ['1 trội : 1 lặn', '3 trội : 1 lặn', 'Toàn trội', '1 trội : 3 lặn'], answer: 1, why: 'Ô Punnett cho AA, Aa, Aa, aa.' },
            { ask: '“Thuần chủng” nghĩa là gì?', options: ['Cây cao nhất vườn', 'Cây lai từ hai giống khác nhau', 'Tự thụ phấn luôn cho đời con giống mình', 'Cây không ra hạt'], answer: 2, why: 'Giống thuần chủng mang hai alen giống nhau.' },
        ],
        en: [
            { ask: 'Whose pea experiments does the game follow?', options: ['Mendel', 'Darwin', 'Pasteur', 'Newton'], answer: 0, why: 'Gregor Mendel found the laws of inheritance with peas.' },
            { ask: 'Cross Aa × Aa (A dominant). What is the usual trait ratio?', options: ['1 : 1', '3 dominant : 1 recessive', 'All dominant', '1 dominant : 3 recessive'], answer: 1, why: 'The Punnett square gives AA, Aa, Aa, aa.' },
            { ask: 'What does “true-breeding” mean?', options: ['The tallest plant', 'A cross of two varieties', 'Self-pollination gives offspring like itself', 'A plant with no seeds'], answer: 2, why: 'A true-breeding plant carries two identical alleles.' },
        ],
    },
    'g9k-meal-journey': {
        vi: [
            { ask: 'Enzyme trong nước bọt bắt đầu tiêu hoá chất nào?', options: ['Chất béo', 'Vitamin', 'Nước', 'Tinh bột'], answer: 3, why: 'Amylase trong nước bọt cắt tinh bột ngay từ miệng.' },
            { ask: 'Phần lớn chất dinh dưỡng được hấp thụ ở đâu?', options: ['Ruột non', 'Thực quản', 'Dạ dày', 'Ruột già'], answer: 0, why: 'Ruột non có nhiều nhung mao để hấp thụ.' },
            { ask: 'Game nhắc giữ đủ mấy nhóm chất?', options: ['Hai', 'Năm', 'Ba', 'Chín'], answer: 1, why: 'Giữ đủ năm nhóm chất và nấu bữa mới.' },
        ],
        en: [
            { ask: 'Which food does saliva\'s enzyme start to digest?', options: ['Fat', 'Vitamins', 'Water', 'Starch'], answer: 3, why: 'Salivary amylase starts breaking starch in the mouth.' },
            { ask: 'Where are most nutrients absorbed?', options: ['Small intestine', 'Oesophagus', 'Stomach', 'Large intestine'], answer: 0, why: 'The small intestine\'s villi absorb them.' },
            { ask: 'How many food groups does the game ask you to cover?', options: ['Two', 'Five', 'Three', 'Nine'], answer: 1, why: 'Keep all five groups and cook a new meal.' },
        ],
    },
    'g9k-carbon-chain': {
        vi: [
            { ask: 'Một nguyên tử carbon thường tạo mấy liên kết?', options: ['1', '4', '2', '6'], answer: 1, why: 'Carbon có hoá trị 4 nên nối được thành mạch dài.' },
            { ask: 'PE (polyethylene) được ghép từ đơn vị nào?', options: ['Glucose', 'Axit amin', 'Ethylene', 'Nước'], answer: 2, why: 'Nhiều phân tử ethylene nối nhau thành PE.' },
            { ask: 'Tơ tằm là polymer chủ yếu gồm gì?', options: ['Đường glucose', 'Ethylene', 'Chất béo', 'Protein từ các axit amin'], answer: 3, why: 'Sợi tơ tằm là protein.' },
        ],
        en: [
            { ask: 'How many bonds does a carbon atom usually make?', options: ['1', '4', '2', '6'], answer: 1, why: 'Carbon\'s four bonds let it build long chains.' },
            { ask: 'Which unit is PE (polyethylene) built from?', options: ['Glucose', 'Amino acids', 'Ethylene', 'Water'], answer: 2, why: 'Many ethylene molecules join into PE.' },
            { ask: 'Silk is a polymer made mainly of what?', options: ['Glucose sugar', 'Ethylene', 'Fats', 'Protein from amino acids'], answer: 3, why: 'Silk fibre is protein.' },
        ],
    },
    'g9k-immune-team': {
        vi: [
            { ask: 'Bạn điều khiển loại tế bào nào?', options: ['Đại thực bào', 'Hồng cầu', 'Tiểu cầu', 'Tế bào thần kinh'], answer: 0, why: 'Đại thực bào là tế bào miễn dịch “ăn” vi khuẩn.' },
            { ask: 'Kháng thể giúp đại thực bào thế nào?', options: ['Chở ôxy cho nó', 'Làm nó phân đôi', 'Che nó khỏi ánh sáng', 'Dán nhãn để nhận ra vi khuẩn'], answer: 3, why: 'Vi khuẩn bị kháng thể bám vào dễ bị ăn hơn.' },
            { ask: 'Game có những kiểu chơi nào?', options: ['Chỉ một mình', 'Chỉ đấu trực tuyến', 'Một mình, cùng đội hoặc đấu nhau', 'Chỉ bốn người'], answer: 2, why: 'Chơi một mình, hai người cùng đội hoặc đấu trên một máy.' },
        ],
        en: [
            { ask: 'Which cell do you control?', options: ['A macrophage', 'A red blood cell', 'A platelet', 'A nerve cell'], answer: 0, why: 'Macrophages are immune cells that engulf bacteria.' },
            { ask: 'How do antibodies help the macrophage?', options: ['They bring it oxygen', 'They split it in two', 'They shade it from light', 'They tag bacteria to be recognised'], answer: 3, why: 'Antibody-coated bacteria are easier to eat.' },
            { ask: 'How can you play?', options: ['Solo only', 'Online versus only', 'Solo, as a team or against each other', 'Four players only'], answer: 2, why: 'Play alone, two as a team, or two head to head on one device.' },
        ],
    },
    'g9k-organ-tank': {
        vi: [
            { ask: 'Xe tăng trong game là gì?', options: ['Một chiếc xe tưởng tượng', 'Một loại tế bào có thật', 'Một thiết bị y tế đang dùng', 'Một loại thuốc'], answer: 0, why: 'Xe tăng tí hon là tưởng tượng; hàng phòng thủ của cơ quan thì có thật.' },
            { ask: 'Dạ dày có hàng phòng thủ thật nào chống vi khuẩn?', options: ['Lớp lông vũ', 'Axit mạnh', 'Xương bao quanh', 'Ánh sáng'], answer: 1, why: 'Axit dạ dày diệt nhiều vi khuẩn theo thức ăn vào.' },
            { ask: 'Đường thở giữ và đẩy bụi, vi khuẩn ra nhờ gì?', options: ['Móng tay', 'Mật', 'Chất nhầy và lông chuyển', 'Insulin'], answer: 2, why: 'Chất nhầy bắt bụi, lông chuyển quét lên trên.' },
        ],
        en: [
            { ask: 'What is the tank in this game?', options: ['An imaginary vehicle', 'A real kind of cell', 'A medical device in use', 'A medicine'], answer: 0, why: 'The tiny tank is make-believe; the organ defences are real.' },
            { ask: 'Which real defence does the stomach have against germs?', options: ['Feathers', 'Strong acid', 'A bone casing', 'Light'], answer: 1, why: 'Stomach acid kills many germs that arrive with food.' },
            { ask: 'How do the airways trap and remove germs?', options: ['Fingernails', 'Bile', 'Mucus and cilia', 'Insulin'], answer: 2, why: 'Mucus traps them and cilia sweep them up.' },
        ],
    },
    'g9k-light-city': {
        vi: [
            { ask: 'Nguồn điện nào ngừng phát vào ban đêm?', options: ['Pin mặt trời', 'Đập thuỷ điện', 'Tua-bin gió', 'Pin trữ đã sạc'], answer: 0, why: 'Không có nắng thì tấm pin mặt trời không phát điện.' },
            { ask: 'Pin trữ dùng để làm gì?', options: ['Tạo ra gió', 'Đo mực nước đập', 'Trang trí thành phố', 'Giữ điện dư để dùng lúc thiếu'], answer: 3, why: 'Sạc lúc thừa, xả lúc thiếu.' },
            { ask: 'Làm sao biết giờ nào thành phố thiếu điện?', options: ['Đếm số nhà', 'Nhìn màu dây điện', 'Xem biểu đồ', 'Đợi hết ngày rồi đoán'], answer: 2, why: 'Biểu đồ chỉ ra giờ thiếu điện.' },
        ],
        en: [
            { ask: 'Which source stops producing at night?', options: ['Solar panels', 'Hydro dam', 'Wind turbines', 'A charged battery'], answer: 0, why: 'Without sunlight, solar panels produce nothing.' },
            { ask: 'What is the battery for?', options: ['Making wind', 'Measuring the dam level', 'Decoration', 'Saving spare power for shortages'], answer: 3, why: 'Charge when there is extra, discharge when short.' },
            { ask: 'How do you find the hours short of power?', options: ['Count the houses', 'Look at wire colours', 'Read the chart', 'Guess at the end of the day'], answer: 2, why: 'The chart shows when power runs short.' },
        ],
    },
    'g9k-cell-patrol': {
        vi: [
            { ask: 'Trong game, ăn virus có tác dụng gì?', options: ['Đổi màu cơ thể', 'Nạp pin cho đèn', 'Gọi đội bạch cầu', 'Làm tế bào lạ mạnh lên'], answer: 2, why: 'Ăn virus để gọi đội bạch cầu tới.' },
            { ask: 'Bạn cử ai đi dọn các khối tế bào lạ?', options: ['Hồng cầu', 'Tế bào T hoặc tế bào NK', 'Tiểu cầu', 'Tế bào xương'], answer: 1, why: 'Tế bào T và NK tiêu diệt được tế bào bất thường.' },
            { ask: 'Tế bào lạ “giơ phanh” để làm gì?', options: ['Để tế bào miễn dịch ngừng tấn công nó', 'Để chạy nhanh hơn', 'Để sinh ra ôxy', 'Để gọi thêm bạch cầu'], answer: 0, why: 'Một số tế bào ung thư bật “phanh” miễn dịch để né tránh.' },
        ],
        en: [
            { ask: 'What does eating viruses do in this game?', options: ['Changes the body\'s colour', 'Charges a lamp', 'Calls in the white blood cells', 'Strengthens rogue cells'], answer: 2, why: 'Eating viruses summons the white-cell team.' },
            { ask: 'Whom do you send against the rogue cell clumps?', options: ['Red blood cells', 'T cells or NK cells', 'Platelets', 'Bone cells'], answer: 1, why: 'T cells and NK cells can destroy abnormal cells.' },
            { ask: 'Why do rogue cells pull the “brake”?', options: ['To stop immune cells attacking them', 'To move faster', 'To make oxygen', 'To call more white cells'], answer: 0, why: 'Some cancer cells trigger immune brakes to escape.' },
        ],
    },
    'g9k-river-detective': {
        vi: [
            { ask: 'Game có bao nhiêu vụ qua sông?', options: ['10', '50', '28', '100'], answer: 2, why: 'Có 28 vụ, thêm câu đố mới mỗi ngày.' },
            { ask: 'Sói, dê, bắp cải: đò chỉ chở thêm một thứ. Chuyến đầu chở gì?', options: ['Sói', 'Bắp cải', 'Không chở gì', 'Dê'], answer: 3, why: 'Để lại sói với bắp cải thì không ai ăn ai.' },
            { ask: 'Trong các vụ về đò, giới hạn thường phải tính là gì?', options: ['Đò không được quá cân', 'Đò chỉ đi một chiều', 'Không ai được ngồi', 'Chỉ đi vào ban đêm'], answer: 0, why: 'Phải chọn ai lên trước để không quá cân.' },
        ],
        en: [
            { ask: 'How many river cases are there?', options: ['10', '50', '28', '100'], answer: 2, why: 'There are 28 cases, plus a new puzzle each day.' },
            { ask: 'Wolf, goat, cabbage: the boat takes one of them. What goes first?', options: ['The wolf', 'The cabbage', 'Nothing', 'The goat'], answer: 3, why: 'The wolf and cabbage can safely stay together.' },
            { ask: 'What limit do the boat cases make you respect?', options: ['The boat\'s weight limit', 'One-way trips only', 'Nobody may sit', 'Night crossings only'], answer: 0, why: 'You choose who boards first without overloading it.' },
        ],
    },
    'g9k-chip-runner': {
        vi: [
            { ask: 'Chip bắn gì vào vi khuẩn và virus?', options: ['Bóng tuyết', 'Tia la-de', 'Kháng thể', 'Đá cuội'], answer: 2, why: 'Chip phóng kháng thể vào vi khuẩn và virus.' },
            { ask: 'Chip làm gì để đỡ bong bóng?', options: ['Nhắm mắt', 'Giữ khiên', 'Đứng yên', 'Bắn thêm bong bóng'], answer: 1, why: 'Giữ khiên để đỡ bong bóng.' },
            { ask: 'Cuối mỗi cơ quan có gì chờ?', options: ['Một đàn lớn', 'Một câu đố toán', 'Một cửa hàng', 'Một chiếc thuyền'], answer: 0, why: 'Mỗi cơ quan có một đàn lớn ở cuối.' },
        ],
        en: [
            { ask: 'What does Chip fire at bacteria and viruses?', options: ['Snowballs', 'Lasers', 'Antibodies', 'Pebbles'], answer: 2, why: 'Chip launches antibodies at them.' },
            { ask: 'How does Chip block the bubbles?', options: ['By closing its eyes', 'By holding a shield', 'By standing still', 'By blowing more bubbles'], answer: 1, why: 'Hold the shield to block them.' },
            { ask: 'What waits at the end of each organ?', options: ['A big swarm', 'A maths puzzle', 'A shop', 'A boat'], answer: 0, why: 'Each organ ends with a big swarm.' },
        ],
    },
    'g9k-command-car': {
        vi: [
            { ask: 'Lệnh nào giúp xe làm lại một việc nhiều lần mà chỉ viết một lần?', options: ['Rẽ trái', 'Đi tới', 'Lặp', 'Dừng'], answer: 2, why: 'Khối lặp chạy lại các lệnh bên trong.' },
            { ask: 'Khối “nếu” dùng để làm gì?', options: ['Làm mãi không dừng', 'Chỉ làm khi điều kiện đúng', 'Xoá chương trình', 'Tăng tốc xe'], answer: 1, why: 'Lệnh điều kiện cho xe tự quyết định.' },
            { ask: 'Muốn được nhiều sao thì chương trình nên thế nào?', options: ['Dùng ít khối', 'Dùng thật nhiều khối', 'Không dùng lặp', 'Chỉ có lệnh đi tới'], answer: 0, why: 'Càng ít khối càng nhiều sao.' },
        ],
        en: [
            { ask: 'Which block repeats a task you write only once?', options: ['Turn left', 'Forward', 'Repeat', 'Stop'], answer: 2, why: 'A repeat block runs its contents again.' },
            { ask: 'What is the “if” block for?', options: ['Looping forever', 'Acting only when a condition is true', 'Deleting the program', 'Speeding up'], answer: 1, why: 'A condition lets the rover decide.' },
            { ask: 'What earns more stars?', options: ['Using fewer blocks', 'Using many blocks', 'Never repeating', 'Only forward blocks'], answer: 0, why: 'Fewer blocks mean more stars.' },
        ],
    },
    'g9k-fair-slice': {
        vi: [
            { ask: 'Bạn cắt đồ ăn bằng cách nào?', options: ['Chạm từng miếng', 'Vuốt một nhát', 'Kéo cho bánh giãn ra', 'Chọn số trong danh sách'], answer: 1, why: 'Vuốt một nhát để cắt.' },
            { ask: 'Phần nào lớn hơn?', options: ['30%', 'Một phần tư', 'Một phần ba', 'Hai phần mười'], answer: 2, why: '1/3 ≈ 33,3%, lớn hơn 30%.' },
            { ask: 'Một lượt chơi có mấy món?', options: ['3', '5', '20', '10'], answer: 3, why: 'Mười món mỗi lượt.' },
        ],
        en: [
            { ask: 'How do you cut the food?', options: ['By tapping pieces', 'With one swipe', 'By stretching it', 'By picking a number'], answer: 1, why: 'One swipe makes the cut.' },
            { ask: 'Which share is the biggest?', options: ['30%', 'One quarter', 'One third', 'Two tenths'], answer: 2, why: '1/3 ≈ 33.3%, more than 30%.' },
            { ask: 'How many dishes are in one run?', options: ['3', '5', '20', '10'], answer: 3, why: 'Ten dishes per run.' },
        ],
    },
    'g9k-animal-guess': {
        vi: [
            { ask: 'Chip nghĩ tới một loài trong số bao nhiêu loài?', options: ['12', '24', '50', '100'], answer: 1, why: 'Một trong 24 loài vật có thật.' },
            { ask: 'Bạn được hỏi Chip kiểu câu nào?', options: ['Câu hỏi tên con vật khác', 'Câu đố toán', 'Câu trả lời có hoặc không', 'Câu nào Chip cũng kể dài'], answer: 2, why: 'Hỏi câu có/không để loại dần.' },
            { ask: 'Câu hỏi đầu tiên nào thường loại được nhiều loài nhất?', options: ['Câu chỉ đúng với một loài', 'Câu loài nào cũng “có”', 'Câu đã hỏi rồi', 'Câu chia các loài còn lại thành hai nửa'], answer: 3, why: 'Chia đôi thì dù trả lời sao cũng loại được một nửa.' },
        ],
        en: [
            { ask: 'Chip picks one animal out of how many?', options: ['12', '24', '50', '100'], answer: 1, why: 'One of 24 real animals.' },
            { ask: 'What kind of questions do you ask?', options: ['Questions naming other animals', 'Maths riddles', 'Yes-or-no questions', 'Long story questions'], answer: 2, why: 'Yes/no questions narrow things down.' },
            { ask: 'Which first question usually rules out most?', options: ['One true for just one animal', 'One every animal answers yes to', 'One already asked', 'One that splits the rest in half'], answer: 3, why: 'A half-and-half question removes half either way.' },
        ],
    },
    'g9k-music-hall': {
        vi: [
            { ask: 'Chip chơi mấy bài dân ca?', options: ['Ba', 'Năm', 'Bảy', 'Mười'], answer: 2, why: 'Bảy bài dân ca.' },
            { ask: 'Nhạc cụ Việt Nam nào chỉ có một dây?', options: ['Đàn tranh', 'Đàn nguyệt', 'Đàn T’rưng', 'Đàn bầu'], answer: 3, why: 'Đàn bầu chỉ có một dây mà vẫn ngân được nhiều nốt.' },
            { ask: 'Đàn T’rưng được làm chủ yếu bằng gì?', options: ['Ống tre nứa', 'Đồng', 'Đá', 'Da trâu'], answer: 0, why: 'Đàn T’rưng là dàn ống tre nứa của Tây Nguyên.' },
        ],
        en: [
            { ask: 'How many folk songs does Chip play?', options: ['Three', 'Five', 'Seven', 'Ten'], answer: 2, why: 'Seven folk songs.' },
            { ask: 'Which Vietnamese instrument has just one string?', options: ['Đàn tranh', 'Đàn nguyệt', 'T’rưng', 'Đàn bầu'], answer: 3, why: 'The đàn bầu makes many notes from a single string.' },
            { ask: 'What is the T’rưng mainly made of?', options: ['Bamboo tubes', 'Brass', 'Stone', 'Buffalo hide'], answer: 0, why: 'The T’rưng is a set of bamboo tubes from the Central Highlands.' },
        ],
    },
    'g9k-winter-bells': {
        vi: [
            { ask: 'Làm gì để thắp sáng các ô cửa?', options: ['Bấm thật nhanh mọi chuông', 'Kéo đèn từ nhà này sang nhà khác', 'Rung chuông đúng nhịp', 'Đợi trời tối'], answer: 2, why: 'Rung đúng nhịp thì ô cửa sáng lên.' },
            { ask: 'Game có mấy giai điệu?', options: ['Ba', 'Sáu', 'Mười', 'Mười hai'], answer: 1, why: 'Sáu giai điệu quen thuộc, ba mức.' },
            { ask: 'Chơi hai người thì chia việc thế nào?', options: ['Mỗi người giữ nửa bộ chuông', 'Một người rung, một người xem', 'Thay nhau chơi cả bài', 'Mỗi người chơi một bài khác'], answer: 0, why: 'Mỗi người giữ nửa bộ, cùng rung mới thành bài.' },
        ],
        en: [
            { ask: 'How do you light up the windows?', options: ['Hit every bell fast', 'Drag lamps between houses', 'Ring the bells on the beat', 'Wait for dark'], answer: 2, why: 'Ringing in time lights the windows.' },
            { ask: 'How many melodies are there?', options: ['Three', 'Six', 'Ten', 'Twelve'], answer: 1, why: 'Six familiar melodies at three levels.' },
            { ask: 'How do two players share the work?', options: ['Each holds half the bells', 'One rings, one watches', 'They take turns with whole songs', 'Each plays a different song'], answer: 0, why: 'With half each, only together do you get the tune.' },
        ],
    },
    'g9k-english-hunt': {
        vi: [
            { ask: 'Chip đọc “spoon”, bạn chạm vào gì?', options: ['Cái nĩa', 'Cái bát', 'Cái thìa', 'Cái đĩa'], answer: 2, why: 'Spoon là cái thìa.' },
            { ask: 'Chip nói “under the table” thì tìm đồ ở đâu?', options: ['Trên mặt bàn', 'Cạnh bàn', 'Sau cái ghế', 'Dưới gầm bàn'], answer: 3, why: 'Under nghĩa là ở dưới.' },
            { ask: 'Game nâng độ khó ra sao?', options: ['Từ một từ, tới cụm từ, rồi câu ngắn', 'Từ câu dài xuống một chữ cái', 'Chỉ tăng tốc độ đọc', 'Đổi sang thứ tiếng khác'], answer: 0, why: 'Đi từ từ đơn tới câu ngắn.' },
        ],
        en: [
            { ask: 'Chip says “spoon”. What do you tap?', options: ['The fork', 'The bowl', 'The spoon', 'The plate'], answer: 2, why: 'You tap the object Chip names.' },
            { ask: 'Chip says “under the table”. Where do you look?', options: ['On top of it', 'Beside it', 'Behind a chair', 'Below the table'], answer: 3, why: '“Under” means below.' },
            { ask: 'How does it get harder?', options: ['Word, then phrase, then short sentence', 'From long sentences to single letters', 'Only faster speech', 'A different language'], answer: 0, why: 'It builds from single words to short sentences.' },
        ],
    },
    'g9k-earth-pin': {
        vi: [
            { ask: 'Ghim thế nào thì được nhiều điểm?', options: ['Càng gần nơi đúng càng tốt', 'Đúng châu lục là đủ điểm tối đa', 'Gần biển nhất', 'Gần xích đạo nhất'], answer: 0, why: 'Điểm tính theo khoảng cách.' },
            { ask: 'Manh mối có con gấu túi (koala) hoang dã, bạn ghim ở đâu?', options: ['Brazil', 'Canada', 'Kenya', 'Úc'], answer: 3, why: 'Koala hoang dã chỉ sống ở Úc.' },
            { ask: 'Đề mỗi ngày của game thế nào?', options: ['Mỗi người một đề riêng', 'Chỉ người đăng nhập mới có', 'Mọi người chung một đề', 'Đổi theo từng giờ'], answer: 2, why: 'Mỗi ngày một đề chung.' },
        ],
        en: [
            { ask: 'How do you score more?', options: ['Pin as close as you can', 'The right continent gives full marks', 'Pin near the sea', 'Pin near the equator'], answer: 0, why: 'Points depend on distance.' },
            { ask: 'The clue shows wild koalas. Where do you pin?', options: ['Brazil', 'Canada', 'Kenya', 'Australia'], answer: 3, why: 'Wild koalas live only in Australia.' },
            { ask: 'How does the daily challenge work?', options: ['Each player gets a different one', 'Only signed-in players get it', 'Everyone gets the same one', 'It changes hourly'], answer: 2, why: 'There is one shared challenge a day.' },
        ],
    },
    'g9k-bridge-builder': {
        vi: [
            { ask: 'Trong game, thanh đang bị kéo hiện màu gì?', options: ['Cam', 'Xanh', 'Tím', 'Trắng'], answer: 1, why: 'Kéo màu xanh, nén màu cam.' },
            { ask: 'Hình nào làm kết cấu cầu cứng vững, khó méo?', options: ['Hình vuông không chéo', 'Hình thoi', 'Tam giác', 'Hình chữ nhật không chéo'], answer: 2, why: 'Tam giác giữ nguyên hình khi chịu lực.' },
            { ask: 'Dây cáp chịu tốt loại lực nào?', options: ['Lực nén', 'Không lực nào', 'Chỉ lực xoắn', 'Lực kéo'], answer: 3, why: 'Dây mềm kéo thì chắc, ép thì chùng.' },
        ],
        en: [
            { ask: 'What colour is a beam under tension?', options: ['Orange', 'Blue', 'Purple', 'White'], answer: 1, why: 'Tension is blue, compression is orange.' },
            { ask: 'Which shape keeps a bridge frame rigid?', options: ['Square without a diagonal', 'Rhombus', 'Triangle', 'Rectangle without a diagonal'], answer: 2, why: 'A triangle cannot deform without breaking a side.' },
            { ask: 'Which force does a cable handle well?', options: ['Compression', 'Neither', 'Only twisting', 'Tension'], answer: 3, why: 'A cable is strong when pulled and slack when pushed.' },
        ],
    },
    'g9k-orbit-launch': {
        vi: [
            { ask: 'Lướt sát hành tinh để làm gì?', options: ['Đổ thêm nhiên liệu', 'Làm mát tàu', 'Đổi màu tàu', 'Mượn lực hút để đổi hướng và tốc độ'], answer: 3, why: 'Đây là cách “hỗ trợ hấp dẫn”.' },
            { ask: 'Tàu thật nào đã dùng cách mượn lực hút này?', options: ['Titanic', 'Concorde', 'Voyager', 'Hindenburg'], answer: 2, why: 'Voyager và Cassini đều mượn lực hút hành tinh.' },
            { ask: 'Ở mỗi chuyến, điều gì đáng khen?', options: ['Đốt hết nhiên liệu', 'Tới đích với ít nhiên liệu nhất', 'Bay vòng lâu nhất', 'Chạm vào mọi hành tinh'], answer: 1, why: 'Mục tiêu là tới đích và tiết kiệm nhiên liệu.' },
        ],
        en: [
            { ask: 'Why skim past a planet?', options: ['To refuel', 'To cool the ship', 'To repaint it', 'To use its gravity to turn and speed up'], answer: 3, why: 'This is a gravity assist.' },
            { ask: 'Which real craft used gravity assists?', options: ['Titanic', 'Concorde', 'Voyager', 'Hindenburg'], answer: 2, why: 'Voyager and Cassini both did.' },
            { ask: 'What is the best way to finish a flight?', options: ['Burn all the fuel', 'Arrive using the least fuel', 'Orbit as long as possible', 'Hit every planet'], answer: 1, why: 'Reach the target and save fuel.' },
        ],
    },
    'g9k-time-train': {
        vi: [
            { ask: 'Bạn xếp các toa tàu theo gì?', options: ['Thứ tự thời gian', 'Thứ tự bảng chữ cái', 'Độ dài tên sự kiện', 'Khoảng cách địa lý'], answer: 0, why: 'Sự kiện xảy ra trước đứng trước.' },
            { ask: 'Trong ba phát minh này, cái nào ra đời trước?', options: ['Bóng đèn điện', 'Điện thoại', 'Máy bay', 'Bánh xe'], answer: 3, why: 'Bánh xe có từ hàng nghìn năm trước.' },
            { ask: 'Game có bao nhiêu toa mốc thời gian?', options: ['12', '24', '54', '100'], answer: 2, why: '54 toa: phát minh, thế giới và lịch sử Việt Nam.' },
        ],
        en: [
            { ask: 'How do you order the carriages?', options: ['By time', 'Alphabetically', 'By length of name', 'By distance'], answer: 0, why: 'Earlier events go first.' },
            { ask: 'Which of these came first?', options: ['The electric light bulb', 'The telephone', 'The aeroplane', 'The wheel'], answer: 3, why: 'The wheel is thousands of years old.' },
            { ask: 'How many time carriages are there?', options: ['12', '24', '54', '100'], answer: 2, why: '54: inventions, world and Vietnamese history.' },
        ],
    },
    'g9k-chip-family-tree-18': {
        vi: [
            { ask: 'Cha của ông bà được gọi là gì?', options: ['Chắt', 'Cháu', 'Cụ', 'Chút'], answer: 2, why: 'Trên ông bà là cụ.' },
            { ask: 'Con của cháu được gọi là gì?', options: ['Cụ', 'Chắt', 'Kỵ', 'Bác'], answer: 1, why: 'Con, cháu, rồi tới chắt.' },
            { ask: 'Ngoài tên từng đời, game còn cho biết gì?', options: ['Cách gọi ở miền Bắc và miền Nam', 'Ngày giỗ của từng người', 'Cách nấu cỗ', 'Họ phổ biến nhất'], answer: 0, why: 'Một số đời, hai miền gọi khác nhau.' },
        ],
        en: [
            { ask: 'What is the Vietnamese word for your grandparents\' parents?', options: ['Chắt', 'Cháu', 'Cụ', 'Chút'], answer: 2, why: 'Above ông bà comes cụ.' },
            { ask: 'What is your grandchild\'s child called?', options: ['Cụ', 'Chắt', 'Kỵ', 'Bác'], answer: 1, why: 'Con (child), cháu (grandchild), then chắt.' },
            { ask: 'Besides the names, what does the game teach?', options: ['Northern and Southern usage', 'Each ancestor\'s memorial day', 'Feast recipes', 'The most common surname'], answer: 0, why: 'Some generations are named differently in the North and South.' },
        ],
    },
    'g9k-rice-breeder': {
        vi: [
            { ask: 'Game đặt việc lai lúa ở vùng nào?', options: ['Tây Nguyên', 'Sa mạc Sahara', 'Dãy Himalaya', 'Đồng bằng sông Cửu Long'], answer: 3, why: 'Bối cảnh là mùa ngập, mặn, hạn ở đồng bằng sông Cửu Long.' },
            { ask: 'Vì sao nên xem ADN của cây con?', options: ['Biết cây nào mang gene mong muốn trước khi gieo', 'Để cây lớn nhanh gấp đôi', 'Để khỏi phải tưới', 'Để đổi mùa'], answer: 0, why: 'Chọn giống bằng dấu ADN giúp chọn đúng và sớm.' },
            { ask: 'Một lượt chơi trải qua mấy mùa?', options: ['Hai', 'Tám', 'Bốn', 'Mười hai'], answer: 1, why: 'Đếm giạ lúa qua tám mùa.' },
        ],
        en: [
            { ask: 'Where is the rice breeding set?', options: ['The Central Highlands', 'The Sahara', 'The Himalayas', 'The Mekong Delta'], answer: 3, why: 'It is about flood, salt and drought in the Mekong Delta.' },
            { ask: 'Why check the seedlings\' DNA?', options: ['To know which carry the wanted genes before sowing', 'To double their growth', 'To skip watering', 'To change the season'], answer: 0, why: 'DNA markers let breeders choose early and accurately.' },
            { ask: 'How many seasons are in one game?', options: ['Two', 'Eight', 'Four', 'Twelve'], answer: 1, why: 'You count the harvest over eight seasons.' },
        ],
    },
    'g9k-chip-spot-the-mistake': {
        vi: [
            { ask: 'Con nhện trong mô hình nào dưới đây là vẽ sai?', options: ['Nhện tám chân', 'Nhện biết giăng tơ', 'Nhện sáu chân', 'Nhện có nhiều mắt'], answer: 2, why: 'Nhện có tám chân.' },
            { ask: 'Vì sao “cá voi có mang” là sai?', options: ['Cá voi không cần thở', 'Cá voi thở qua da', 'Mang cá voi nằm ở đuôi', 'Cá voi thở bằng phổi'], answer: 3, why: 'Cá voi là thú, phải trồi lên để thở.' },
            { ask: 'Gà mọc răng có đúng không?', options: ['Không, gà ngày nay không có răng', 'Đúng, gà trống có răng', 'Đúng, khi gà già', 'Chỉ gà con có răng'], answer: 0, why: 'Chim hiện đại không có răng.' },
        ],
        en: [
            { ask: 'Which spider model is wrong?', options: ['One with eight legs', 'One that spins silk', 'One with six legs', 'One with several eyes'], answer: 2, why: 'Spiders have eight legs.' },
            { ask: 'Why is a whale with gills wrong?', options: ['Whales don\'t breathe', 'Whales breathe through skin', 'Their gills are on the tail', 'Whales breathe with lungs'], answer: 3, why: 'Whales are mammals and surface to breathe.' },
            { ask: 'Can a chicken have teeth?', options: ['No, modern chickens have none', 'Yes, roosters do', 'Yes, when old', 'Only chicks do'], answer: 0, why: 'Modern birds have no teeth.' },
        ],
    },
    'g9k-tide-maze': {
        vi: [
            { ask: 'Chip đi qua khu rừng nào?', options: ['Rừng ngập mặn', 'Rừng thông trên núi', 'Rừng khộp', 'Rừng tre'], answer: 0, why: 'Chip đi trong rừng ngập mặn.' },
            { ask: 'Khi nước lên thì mê cung thế nào?', options: ['Đường rộng ra', 'Rác biến mất hết', 'Cây tự mọc đầy', 'Đường chìm xuống'], answer: 3, why: 'Nước lên đường chìm, nước rút mở lại.' },
            { ask: 'Rừng ngập mặn giúp gì cho bờ biển?', options: ['Làm nước ngọt hơn hẳn', 'Tạo ra cát trắng', 'Giảm sóng, giữ đất', 'Ngăn mưa'], answer: 2, why: 'Rễ đước chằng chịt giữ bùn và làm yếu sóng.' },
        ],
        en: [
            { ask: 'Which forest does Chip cross?', options: ['A mangrove forest', 'A mountain pine forest', 'A dry dipterocarp forest', 'A bamboo grove'], answer: 0, why: 'Chip walks through mangroves.' },
            { ask: 'What happens to the maze when the tide rises?', options: ['Paths widen', 'All litter vanishes', 'Trees fill in by themselves', 'Paths go under water'], answer: 3, why: 'The tide floods paths and reopens them as it falls.' },
            { ask: 'How do mangroves help the coast?', options: ['They turn seawater fresh', 'They make white sand', 'They calm waves and hold soil', 'They stop rain'], answer: 2, why: 'Their tangled roots trap mud and weaken waves.' },
        ],
    },
    'g9k-chip-garden-design': {
        vi: [
            { ask: 'Một năm trong vườn đi qua những mùa nào?', options: ['Xuân, hạ, thu, đông', 'Chỉ mùa mưa', 'Mùa mưa, mùa khô, mùa nóng', 'Mùa tuyết và mùa nắng'], answer: 2, why: 'Ba mùa: mưa, khô, nóng.' },
            { ask: 'Cây ưa bóng nên trồng ở đâu?', options: ['Giữa chỗ nắng gắt', 'Trên lối đi', 'Đâu cũng như nhau', 'Cạnh cây lớn che mát'], answer: 3, why: 'Cây lớn tạo bóng râm cho ô bên cạnh.' },
            { ask: 'Game có bao nhiêu loại để xếp vào vườn?', options: ['19 loài cây', '5 loài cây', '50 loài cây', '100 loài cây'], answer: 0, why: '19 loài cây có thật ở Việt Nam, trên năm mảnh đất.' },
        ],
        en: [
            { ask: 'Which seasons pass over the garden?', options: ['Spring, summer, autumn, winter', 'Rainy only', 'Rainy, dry and hot', 'Snowy and sunny'], answer: 2, why: 'Three seasons: rainy, dry and hot.' },
            { ask: 'Where should a shade-loving plant go?', options: ['In full harsh sun', 'On the path', 'Anywhere', 'Beside a big tree'], answer: 3, why: 'A big tree shades the neighbouring squares.' },
            { ask: 'How many plant species can you place?', options: ['19', '5', '50', '100'], answer: 0, why: '19 real Vietnamese plants across five plots.' },
        ],
    },
    'g9k-chip-zoo': {
        vi: [
            { ask: 'Mỗi lần tìm ra Chip, bạn được gì?', options: ['Một chiếc khăn mới', 'Một thẻ về loài vật có thật', 'Thêm một phút', 'Một vé rút thưởng'], answer: 1, why: 'Mỗi lần thấy Chip mở một thẻ có ghi nguồn.' },
            { ask: 'Chim cánh cụt hoàng đế sống ngoài tự nhiên ở đâu?', options: ['Bắc Cực', 'Đông Phi', 'Nam Cực', 'Amazon'], answer: 2, why: 'Chim cánh cụt hoàng đế chỉ sống ở Nam Cực.' },
            { ask: 'Chip trốn trong mấy khu vườn thú?', options: ['Hai', 'Tám', 'Mười hai', 'Năm'], answer: 3, why: 'Năm khu, từ đồng cỏ Đông Phi tới Nam Cực.' },
        ],
        en: [
            { ask: 'What do you get each time you find Chip?', options: ['A new scarf', 'A card about a real animal', 'An extra minute', 'A prize-draw ticket'], answer: 1, why: 'Each find opens a sourced card.' },
            { ask: 'Where do emperor penguins live in the wild?', options: ['The Arctic', 'East Africa', 'Antarctica', 'The Amazon'], answer: 2, why: 'Emperor penguins live only in Antarctica.' },
            { ask: 'How many zoo areas does Chip hide in?', options: ['Two', 'Eight', 'Twelve', 'Five'], answer: 3, why: 'Five areas, from East African savanna to Antarctica.' },
        ],
    },
    'g9k-color-lab': {
        vi: [
            { ask: 'Đèn đỏ chiếu chồng lên đèn xanh lá ra màu gì?', options: ['Nâu', 'Tím', 'Đen', 'Vàng'], answer: 3, why: 'Trộn ánh sáng là trộn cộng: đỏ + xanh lá = vàng.' },
            { ask: 'Vì sao thêm mực thì màu tối đi?', options: ['Mực tự phát ra bóng tối', 'Mực làm giấy mỏng đi', 'Mỗi lớp mực hút bớt ánh sáng', 'Mực phản xạ thêm ánh sáng'], answer: 2, why: 'Mực hấp thụ một phần ánh sáng; càng nhiều càng ít ánh sáng trở lại mắt.' },
            { ask: 'Cách nào được nhiều điểm?', options: ['Pha thật nhiều lần', 'Khớp màu với càng ít lần pha', 'Chỉ dùng một đèn', 'Chọn màu tối nhất'], answer: 1, why: 'Càng ít lần pha càng nhiều điểm.' },
        ],
        en: [
            { ask: 'Red light plus green light gives what?', options: ['Brown', 'Purple', 'Black', 'Yellow'], answer: 3, why: 'Light mixes additively: red + green = yellow.' },
            { ask: 'Why does adding ink darken a colour?', options: ['Ink gives off darkness', 'Ink thins the paper', 'Each ink absorbs some light', 'Ink reflects more light'], answer: 2, why: 'Inks absorb light, so less reaches your eye.' },
            { ask: 'How do you score more?', options: ['Mix many times', 'Match with fewer mixes', 'Use one lamp only', 'Pick the darkest colour'], answer: 1, why: 'Fewer mixes mean more points.' },
        ],
    },
    'g9k-green-village': {
        vi: [
            { ask: 'Muốn không khí khu nhà sạch hơn, nên làm gì với xưởng?', options: ['Đặt xưởng giữa khu nhà', 'Dời xưởng ra xa nhà', 'Xây thêm xưởng cạnh trường', 'Bỏ hết cây quanh xưởng'], answer: 1, why: 'Xưởng ở xa thì khói bụi ít tới nhà.' },
            { ask: 'Trồng cây cạnh nhà giúp gì?', options: ['Nhà mát hơn', 'Nhà có thêm điện', 'Đường ngắn hơn', 'Sông rộng hơn'], answer: 0, why: 'Cây che nắng và làm mát.' },
            { ask: 'Đặt trạm xe buýt để làm gì?', options: ['Thêm khói', 'Che mát sân trường', 'Giữ nước sông', 'Bớt xe trên đường'], answer: 3, why: 'Có xe buýt thì ít người đi xe riêng.' },
        ],
        en: [
            { ask: 'To give homes cleaner air, what should you do with the workshop?', options: ['Put it among the houses', 'Move it away from houses', 'Add one next to a school', 'Cut the trees around it'], answer: 1, why: 'A distant workshop sends less smoke to homes.' },
            { ask: 'What do trees beside a house do?', options: ['Keep it cooler', 'Give it electricity', 'Shorten roads', 'Widen the river'], answer: 0, why: 'Trees give shade and cooling.' },
            { ask: 'Why place bus stops?', options: ['More smoke', 'To shade the schoolyard', 'To hold back the river', 'Fewer cars on the road'], answer: 3, why: 'With buses, fewer people drive.' },
        ],
    },
    'g9k-chip-spine-disc': {
        vi: [
            { ask: 'Game chăm sóc bộ phận nào?', options: ['Đĩa đệm ở thắt lưng', 'Khớp gối', 'Khớp vai', 'Cổ tay'], answer: 0, why: 'Bạn chăm đĩa đệm thắt lưng qua một ngày.' },
            { ask: 'Nhấc thùng nặng thế nào đỡ hại lưng hơn?', options: ['Cúi gập lưng, chân thẳng', 'Vặn người trong lúc nhấc', 'Giữ thùng thật xa người', 'Gập gối, giữ thùng sát người'], answer: 3, why: 'Giữ vật sát người làm lực ép lên đĩa đệm nhỏ hơn.' },
            { ask: 'Khi nằm ngủ, đĩa đệm thường thế nào?', options: ['Bị ép mạnh nhất', 'Biến mất', 'Hút nước trở lại', 'Hoá thành xương'], answer: 2, why: 'Lúc nằm đĩa bớt chịu tải nên hút nước lại.' },
        ],
        en: [
            { ask: 'Which body part do you look after?', options: ['A lower-back disc', 'The knee', 'The shoulder', 'The wrist'], answer: 0, why: 'You care for a lumbar disc through a day.' },
            { ask: 'Which way of lifting a box is kinder to your back?', options: ['Bend the back, legs straight', 'Twist while lifting', 'Hold it far out', 'Bend the knees, keep it close'], answer: 3, why: 'Keeping the load close lowers the force on the discs.' },
            { ask: 'What do discs usually do while you sleep?', options: ['Get squeezed hardest', 'Disappear', 'Soak water back up', 'Turn into bone'], answer: 2, why: 'Unloaded at night, discs take water back in.' },
        ],
    },
    'g9k-chip-tallest-tower': {
        vi: [
            { ask: 'Tháp trong game cao bao nhiêu?', options: ['324 m', '452 m', '1000 m', '828 m'], answer: 3, why: 'Chip và đội kỹ sư xây tháp 828 m.' },
            { ask: 'Vì sao phải thử mô hình trong hầm gió?', options: ['Để biết gió làm tháp lắc ra sao', 'Để làm khô bê tông', 'Để đo độ sâu móng', 'Để sơn tháp'], answer: 0, why: 'Gió là thử thách lớn với nhà rất cao.' },
            { ask: 'Ngày nóng, vì sao người ta cho đá vào bê tông?', options: ['Làm bê tông nặng hơn', 'Giữ bê tông mát để khỏi nứt', 'Để bê tông đông thành băng', 'Để đổi màu bê tông'], answer: 1, why: 'Bê tông nóng quá khi đông kết dễ bị nứt.' },
        ],
        en: [
            { ask: 'How tall is the tower?', options: ['324 m', '452 m', '1000 m', '828 m'], answer: 3, why: 'Chip and the engineers build an 828 m tower.' },
            { ask: 'Why test a model in a wind tunnel?', options: ['To see how wind makes the tower sway', 'To dry the concrete', 'To measure the foundations', 'To paint it'], answer: 0, why: 'Wind is a major challenge for very tall buildings.' },
            { ask: 'On hot days, why mix ice into concrete?', options: ['To make it heavier', 'To keep it cool and avoid cracks', 'To freeze it solid', 'To change its colour'], answer: 1, why: 'Concrete that cures too hot can crack.' },
        ],
    },
};

/** The quiz of one game, or undefined when it has none. */
export function gameQuiz(gameId: string): GameQuiz | undefined {
    return GAME_QUIZZES[gameId];
}
