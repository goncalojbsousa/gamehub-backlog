import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'rover',
    text: {
        vi: {
            title: 'Xe tự hành',
            summary: 'Xe tự hành là robot có bánh, chạy trên bề mặt một thiên thể khác để chụp ảnh và nghiên cứu đất đá.',
            body: `NASA đã đưa năm xe tự hành lên Sao Hỏa, trong đó có Curiosity và Perseverance. Tín hiệu từ Trái Đất tới đó mất từ vài phút tới hơn 20 phút, nên không thể lái như xe đồ chơi. Các kỹ sư gửi trước cả một danh sách lệnh để xe tự làm.

## Ví dụ

Trong Chip Ra Lệnh, bạn cũng xếp sẵn các khối lệnh “đi tới”, “rẽ”, “lặp” rồi mới cho xe chạy.
`,
            infobox: { 'Cách gọi khác': 'robot tự hành' },
        },
        en: {
            title: 'Rover',
            summary: 'A rover is a robot on wheels that drives across another world to take pictures and study its rocks and soil.',
            body: `NASA has sent five rovers to Mars, among them Curiosity and Perseverance. A signal from Earth takes from a few minutes to more than 20 minutes to get there, so nobody can steer one like a toy car. Engineers send a whole list of commands ahead of time and the rover carries them out.

## Example

In Chip in Command, you also line up the blocks “forward”, “turn” and “repeat” before the rover starts moving.
`,
        },
    },
    gameIds: ['g9k-command-car'],
    related: ['space/mars', 'glossary/algorithm', 'glossary/planet'],
    sources: [
        { title: 'NASA Space Place: The Mars Rovers', url: 'https://spaceplace.nasa.gov/mars-rovers/en/', accessed: '2026-12-24' },
        { title: 'NASA: Speaking Percy’s Language', url: 'https://science.nasa.gov/blog/speaking-percys-language-how-to-talk-so-perseverance-will-listen/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
