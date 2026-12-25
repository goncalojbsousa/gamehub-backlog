import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-forest-reveal',
    text: {
        vi: {
            title: 'Chip Tô Rừng',
            summary: 'Chip Tô Rừng là game tô màu tìm hình: tô những vùng có chấm để một con vật hiện ra, rồi tìm hai trái tim giấu trong tranh.',
            body: `Chip Tô Rừng là game tô màu tìm hình. Lúc đầu, trang giấy chỉ có hoa văn lá, sóng hoặc núi và vài chấm màu cam. Tô hết các vùng có chấm thì một con vật hiện ra.

## Cách chơi

Chạm vào vùng có chấm để tô, hoặc giữ và kéo qua nhiều vùng. Trên máy tính, bạn bấm và kéo chuột y như vậy. Vùng không có chấm thì để trắng.

Khi con vật hiện ra, bạn đọc một điều thú vị về nó. Sau đó là phần tìm hai hình trái tim giấu trong hoa văn. Không muốn tìm thì bấm "Bỏ qua tim".

Có 24 tranh, từ rừng, đồng cỏ, sông, núi tới biển. Chương "Phủ chất liệu" có thêm 6 tranh: bạn chọn gỗ, đá, lá, nước, cỏ hay tuyết rồi phủ lên đúng chỗ. "Tranh của ngày" giống nhau cho mọi người.

## Mẹo cho người mới

- **Kéo thì không sợ lỗi.** Khi bạn kéo, game chỉ tô vùng có chấm và bỏ qua vùng trống. Chạm thẳng vào vùng trống mới bị cộng 5 giây.
- **Bắt đầu kéo từ chỗ chưa tô.** Nếu bạn đặt tay lên vùng đã tô rồi kéo, game hiểu là bạn muốn xoá.
- **Tìm tim thì cứ thong thả.** Đồng hồ dừng ngay khi bạn tô xong, và bấm nhầm lúc tìm tim cũng không mất gì.
- **Chưa thấy tim? Chờ một chút.** Sau khoảng 18 giây, một vòng mờ hiện lên gần một trái tim.

## Dành cho ai

Game hợp với bạn nhỏ thích tô màu và con vật, và với người lớn muốn vài phút yên tĩnh. Trang tập chỉ có ba chấm nên ai cũng làm quen được ngay.

## Câu hỏi thường gặp

**Ba sao tính thế nào?** Một sao vì tô xong tranh, một sao vì tô nhanh và ít lỗi, một sao vì tìm đủ hai trái tim.
`,
            infobox: { 'Chế độ': '1 người', 'Số tranh': '24 tranh, thêm 6 tranh phủ chất liệu', 'Điểm': 'Số chấm, tốc độ và số trái tim' },
        },
        en: {
            title: 'Chip Forest Reveal',
            summary: 'Chip Forest Reveal is a colouring game: fill the areas with a dot until an animal appears, then find two hearts hidden in the picture.',
            body: `Chip Forest Reveal is a colouring game with a surprise. At first the page shows only a pattern of leaves, waves or mountains and a few orange dots. Colour every area that has a dot and an animal appears.

## How to play

Tap an area with a dot to colour it, or hold and drag across several. On a computer, click and drag the mouse in the same way. Areas without a dot stay white.

When the animal appears, you can read something interesting about it. Then comes a search for two heart shapes hidden in the pattern. If you would rather not, press "Skip hearts".

There are 24 pictures, from forests, meadows, rivers and mountains to the sea. The materials chapter adds 6 more: you pick wood, stone, leaf, water, grass or snow and lay it in the right places. "Picture of the day" is the same for everyone.

## Tips for new players

- **Dragging is safe.** While you drag, the game only colours areas with a dot and passes over the empty ones. Only a direct tap on an empty area adds 5 seconds.
- **Start your drag on something uncoloured.** If you start on an area that is already coloured, the game thinks you want to erase.
- **Take your time with the hearts.** The clock stops the moment the colouring is done, and a wrong tap in the heart search costs nothing.
- **No heart in sight? Wait a little.** After about 18 seconds a faint ring shows up near one of them.

## Who is it for?

Children who love colouring and animals, and grown-ups who want a few quiet minutes. The practice page has just three dots, so anyone can get the idea at once.

## Common questions

**How do the three stars work?** One for finishing the picture, one for being quick with few slips, and one for finding both hearts.
`,
            infobox: { Mode: '1 player', Pictures: '24, plus 6 in the materials chapter', Score: 'Dots, speed and hearts found' },
        },
    },
    gameIds: ['g9k-forest-reveal'],
    newsSlugs: ['forest-reveal-guide'],
    related: ['games/g9k-grid-reveal', 'games/g9k-animal-guess'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
