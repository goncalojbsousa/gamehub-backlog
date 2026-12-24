import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'space',
    slug: 'moon',
    text: {
        vi: {
            title: 'Mặt Trăng',
            summary: 'Mặt Trăng là thiên thể tự nhiên quay quanh Trái Đất, cách ta trung bình 384.400 km và luôn quay một mặt về phía ta.',
            body: `Mặt Trăng là người bạn đồng hành của Trái Đất. Đó cũng là nơi duy nhất ngoài Trái Đất mà con người từng đặt chân tới.

## Vì sao ta chỉ thấy một mặt?

Mặt Trăng đi hết một vòng quanh Trái Đất trong khoảng 27 ngày. Nó cũng mất đúng ngần ấy thời gian để tự quay một vòng. Hai chuyển động khớp nhau, nên từ Trái Đất ta luôn thấy cùng một mặt.

Bạn thử nhé: đi vòng quanh một cái ghế và luôn nhìn vào ghế. Đi hết một vòng, bạn cũng vừa tự xoay đúng một vòng.

## Trăng tròn, trăng khuyết

Mặt Trăng không tự phát sáng. Ánh trăng là ánh sáng Mặt Trời phản chiếu lại. Khi Mặt Trăng đi quanh Trái Đất, ta thấy phần được chiếu sáng lúc nhiều, lúc ít. Các hình dạng ấy lặp lại sau khoảng 29,5 ngày.

## Trên Mặt Trăng thế nào?

- **Nhẹ hơn:** trọng lực ở đó bằng khoảng 1/6 trên Trái Đất.
- **Nóng lạnh rất chênh:** chỗ có nắng lên tới khoảng 127 °C, chỗ tối xuống tới khoảng −173 °C.

## Mặt Trăng từ đâu ra?

Các nhà khoa học cho rằng khoảng 4,5 tỉ năm trước, một thiên thể cỡ Sao Hoả đã va vào Trái Đất còn non trẻ. Mặt Trăng hình thành từ vật chất bắn ra sau cú va chạm đó. Đây là cách giải thích được nhiều người ủng hộ, và vẫn đang được nghiên cứu thêm.
`,
            infobox: { 'Loại': 'Vệ tinh tự nhiên của Trái Đất', 'Bán kính trung bình': '1.737 km', 'Khoảng cách trung bình': '384.400 km', 'Một vòng quanh Trái Đất': '27,3 ngày', 'Từ trăng non tới trăng non': '29,5 ngày', 'Trọng lực': 'Khoảng 1/6 Trái Đất' },
        },
        en: {
            title: 'The Moon',
            summary: 'The Moon travels around Earth about 384,400 km away, and it always keeps the same side turned towards us.',
            body: `The Moon is Earth's companion in space. It is also the only place beyond Earth where people have ever walked.

## Why do we see only one side?

The Moon goes once around Earth in about 27 days. It takes exactly as long to spin once around itself. The two motions match, so from Earth we always see the same side.

Try it yourself: walk around a chair and keep facing it. By the time you are back where you started, you have turned around once too.

## Full moon, thin moon

The Moon makes no light of its own. Moonlight is sunlight bouncing off it. As the Moon travels around us, we see more or less of its sunlit half. The shapes repeat about every 29.5 days.

## What is it like up there?

- **Lighter steps:** gravity on the Moon is about one-sixth of Earth's.
- **Very hot, very cold:** about 127 °C in full sunlight, and about −173 °C in the dark.

## Where did the Moon come from?

Scientists think that about 4.5 billion years ago, an object the size of Mars struck the young Earth. The Moon formed from the material thrown out by that crash. This is the leading explanation, and research is still going on.
`,
            infobox: { Type: 'Natural satellite of Earth', 'Mean radius': '1,737 km', 'Average distance': '384,400 km', 'Once around Earth': '27.3 days', 'New moon to new moon': '29.5 days', Gravity: "About 1/6 of Earth's" },
        },
    },
    gameIds: ['g9k-orbit-launch'],
    related: ['glossary/gravity'],
    sources: [
        { title: 'NASA Science: Moon Facts', url: 'https://science.nasa.gov/moon/facts/', accessed: '2026-12-24' },
        { title: 'NASA NSSDCA: Moon Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html', accessed: '2026-12-24' },
        { title: 'NASA Science: Moon Phases', url: 'https://science.nasa.gov/moon/moon-phases/', accessed: '2026-12-24' },
        { title: 'NASA Science: Moon Formation', url: 'https://science.nasa.gov/moon/formation/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
