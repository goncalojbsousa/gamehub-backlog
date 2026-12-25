import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-bridge-builder',
    text: {
        vi: {
            title: 'Chip Bắc Cầu',
            summary: 'Chip Bắc Cầu là game xây dựng: nối các thanh gỗ, thép và dây cáp thành cây cầu đủ vững để xe chạy qua, trong một ngân sách.',
            body: `Chip Bắc Cầu là game xây dựng. Bạn nối các thanh đường, gỗ, thép và cáp thành một cây cầu, rồi cho xe chạy thử. Màu của từng thanh cho thấy thanh nào đang bị kéo, thanh nào đang bị nén.

## Cách chơi

Kéo từ chấm này sang chấm khác để đặt một thanh, bằng chuột hoặc ngón tay. Các chấm vàng là chỗ neo chắc vào bờ. Mỗi thanh tốn tiền, và thanh trên cao hiện tổng chi phí so với ngân sách. Xong thì bấm "Chạy thử".

Trên máy tính có thêm phím tắt: phím cách để chạy thử, Z để lùi, X để gỡ thanh, các phím số để đổi vật liệu.

Có 15 màn, từ nhịp cầu nhỏ ở làng ven suối tới cây cầu lớn trên vịnh đêm. Xe qua sông được một sao, không gãy thanh nào được hai sao, thêm cả tiết kiệm thì được ba sao.

## Mẹo cho người mới

- **Dựng hình tam giác.** Ở màn 2, chỉ có mặt đường thì cầu gập ngay ở chỗ nối giữa. Thêm hai thanh chống chéo là đứng vững.
- **Xây bằng gỗ trước, thay thép sau.** Chạy thử, rồi chạm vào thanh vừa gãy và đổi sang thép. Ở màn 6, chỉ thay vài thanh như vậy đã đủ ba sao, còn thép toàn bộ thì quá mức tiết kiệm.
- **Giữ thanh bị nén thật ngắn.** Thanh màu cam mà dài thì dễ cong rồi gãy. Thanh gỗ dài hơn khoảng 3,4 mét đã bắt đầu yếu đi khi bị nén.
- **Chạm vào thanh sau khi chạy thử.** Game cho biết thanh đó bị kéo hay nén bao nhiêu phần trăm sức.
- **Để nút "Đối xứng" bật.** Bạn xây một bên, bên kia tự có.

## Học được gì

Bạn thấy lực kéo và lực nén bằng màu xanh và màu cam, và hiểu vì sao cầu có nhiều tam giác: ba thanh nối thành tam giác không bị xô lệch, còn khung bốn cạnh thì có. "Sổ cầu đường" kể thêm về cầu có thật như cầu Long Biên và cầu Cần Thơ. Game là mô hình đơn giản, không có gió và không tính mặt cầu bị võng.

## Dành cho ai

Game hợp với người thích lắp ráp và thử đi thử lại. Bạn nhỏ chơi tốt ở vài màn đầu. Các màn cầu dây ở Vịnh đêm cần nghĩ lâu hơn.

## Câu hỏi thường gặp

**Bí quá thì sao?** Bấm "Bản vẽ" để xem một cách xây mẫu, điểm lượt đó bớt 100. Bản vẽ giúp xe qua sông, nhưng ở vài màn vẫn chưa đủ tiết kiệm để có ba sao.
`,
            infobox: { 'Chế độ': '1 người', 'Số màn': '15', 'Điểm': 'Tiết kiệm tiền và cầu còn dư sức' },
        },
        en: {
            title: 'Chip\'s Bridge Builder',
            summary: 'Chip\'s Bridge Builder is a building game: join wood, steel and cables into a bridge strong enough for the car, within a budget.',
            body: `Chip's Bridge Builder is a building game. You join pieces of road, wood, steel and cable into a bridge, then send a car across to test it. The colour of each bar shows whether it is being pulled or pushed.

## How to play

Drag from one dot to another to place a bar, with a mouse or a finger. Gold dots are firm anchors in the banks. Every bar costs money, and the meter at the top shows your total against the budget. When you are ready, press "Test".

On a computer there are shortcuts too: Space to test, Z to undo, X to remove bars and the number keys to change material.

There are 15 levels, from a small span at the village stream to a great bridge across the bay at night. Getting across earns one star, breaking nothing makes it two, and staying thrifty as well makes it three.

## Tips for new players

- **Build triangles.** On level 2, a bare road folds at the joint in the middle. Two slanted props are enough to hold it.
- **Start with wood, swap in steel later.** Run a test, then tap the bar that broke and change it to steel. On level 6, swapping a few bars this way is enough for three stars, while steel everywhere costs too much.
- **Keep pushed bars short.** A long orange bar tends to bend and break. Wood longer than about 3.4 metres already gets weaker when it is pushed.
- **Tap a bar after a test.** The game tells you whether it was pulled or pushed, and how close it came to its limit.
- **Leave "Mirror" on.** You build one side and the other side builds itself.

## What you can learn

You see pulls and pushes as blue and orange, and find out why bridges are full of triangles: three bars joined in a triangle cannot lean over, while a four-sided frame can. The "Bridge notebook" tells you about real bridges in Vietnam, such as Long Bien and Can Tho. The game is a simple model, with no wind and no sagging road.

## Who is it for?

Anyone who likes putting things together and trying again. Younger children do well on the first few levels. The cable bridges in the night bay take more thought.

## Common questions

**What if I am stuck?** Press "Plan" to see one way to build it, for 100 points less that round. The plan gets the car across, but on a few levels it is not thrifty enough for three stars.
`,
            infobox: { Mode: '1 player', Levels: '15', Score: 'Money saved and strength to spare' },
        },
    },
    gameIds: ['g9k-bridge-builder'],
    newsSlugs: [],
    related: ['games/g9k-light-city'],
    sources: [
        { title: 'TeachEngineering, lesson on trusses (cub_trusses_lesson01)', url: 'https://www.teachengineering.org/lessons/view/cub_trusses_lesson01', accessed: '2026-12-23' },
        { title: 'TeachEngineering, lesson on bridges (cub_brid_lesson01)', url: 'https://www.teachengineering.org/lessons/view/cub_brid_lesson01', accessed: '2026-12-23' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
