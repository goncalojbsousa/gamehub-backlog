import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'renewable-energy',
    text: {
        vi: {
            title: 'Năng lượng tái tạo',
            summary: 'Năng lượng tái tạo là năng lượng từ nguồn được thiên nhiên bù lại liên tục, như nắng, gió và nước chảy.',
            body: `Khác với than hay dầu, những nguồn này không cạn đi khi ta dùng. Điểm khó là chúng không có đều: ban đêm không có nắng, có hôm lại lặng gió. Vì vậy người ta kết hợp nhiều nguồn và cất bớt điện vào pin.

## Ví dụ

Trong Chip Thắp Sáng Thành Phố, pin mặt trời đủ điện buổi trưa, còn buổi tối phải nhờ gió, thuỷ điện hoặc pin trữ.
`,
        },
        en: {
            title: 'Renewable energy',
            summary: 'Renewable energy comes from sources that nature keeps refilling, such as sunlight, wind and flowing water.',
            body: `Unlike coal or oil, these sources do not run out as we use them. The hard part is that they are not steady: there is no sunshine at night, and some days have no wind. So people combine several sources and store some electricity in batteries.

## Example

In Chip Lights Up the City, solar panels give plenty of power at noon, but in the evening you need wind, hydropower or batteries.
`,
            infobox: { 'Also called': 'renewables' },
        },
    },
    gameIds: ['g9k-light-city'],
    related: ['glossary/photosynthesis', 'glossary/climate'],
    sources: [
        { title: 'U.S. EIA: Renewable energy explained', url: 'https://www.eia.gov/energyexplained/renewable-sources/types-and-usage.php', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
