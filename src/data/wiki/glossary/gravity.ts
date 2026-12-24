import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'gravity',
    text: {
        vi: {
            title: 'Trọng lực',
            summary: 'Trọng lực là lực mà Trái Đất hay một thiên thể khác kéo mọi vật về phía tâm của nó.',
            body: `Thả quả bóng ra, nó rơi xuống. Trái Đất đang kéo nó đấy. Lực kéo đó là trọng lực.

- **Vật nào có khối lượng cũng có lực hút.** Khối lượng càng lớn thì hút càng mạnh.
- **Càng gần thì hút càng mạnh.** Ra xa thì lực yếu dần.

## Ví dụ

Lực hấp dẫn giữ các hành tinh đi quanh Mặt Trời, và giữ [Mặt Trăng](/wiki/space/moon) đi quanh Trái Đất.

## Hay nhầm

Phi hành gia trên trạm vũ trụ lơ lửng không phải vì ở đó hết trọng lực. Trọng lực ở độ cao ấy vẫn bằng khoảng 90% trên mặt đất. Họ lơ lửng vì cả người lẫn trạm cùng rơi tự do quanh Trái Đất.
`,
            infobox: { 'Cách gọi khác': 'lực hấp dẫn, lực hút Trái Đất' },
        },
        en: {
            title: 'Gravity',
            summary: 'Gravity is the force by which Earth, or any other body in space, pulls things towards its center.',
            body: `Let go of a ball and it falls. Earth is pulling it. That pull is gravity.

- **Anything with mass has gravity.** More mass, stronger pull.
- **Closer means stronger.** Far away, the pull fades.

## For example

Gravity keeps the planets going around the Sun, and [the Moon](/wiki/space/moon) going around Earth.

## A common mix-up

Astronauts on the space station do not float because gravity is gone. Up there it is still about 90% as strong as on the ground. They float because they and the station are falling freely around Earth together.
`,
            infobox: { 'Also called': 'gravitational force, gravitational pull' },
        },
    },
    gameIds: ['g9k-orbit-launch'],
    related: ['space/gravity', 'space/moon', 'glossary/orbit'],
    sources: [
        { title: 'NASA Space Place: What Is Gravity?', url: 'https://spaceplace.nasa.gov/what-is-gravity/en/', accessed: '2026-12-24' },
        { title: 'NASA: What Is Microgravity? (Grades 5-8)', url: 'https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-microgravity-grades-5-8/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
