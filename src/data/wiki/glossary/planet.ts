import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'planet',
    text: {
        vi: {
            title: 'Hành tinh',
            summary: 'Hành tinh là thiên thể lớn, gần tròn, bay quanh một ngôi sao và không tự phát sáng như sao.',
            body: `Ta thấy hành tinh sáng trên bầu trời vì chúng phản chiếu ánh sáng Mặt Trời. Trong Hệ Mặt Trời, một hành tinh còn phải đủ lớn để dọn sạch các vật nhỏ quanh đường bay của mình. Theo cách xếp đó, Hệ Mặt Trời có 8 hành tinh, còn Sao Diêm Vương là hành tinh lùn.

## Ví dụ

Từ trong ra ngoài là Sao Thủy, Sao Kim, Trái Đất, Sao Hỏa, Sao Mộc, Sao Thổ, Sao Thiên Vương và Sao Hải Vương.
`,
        },
        en: {
            title: 'Planet',
            summary: 'A planet is a large, nearly round body that travels around a star and does not shine by itself the way a star does.',
            body: `Planets look bright in our sky because they reflect sunlight. In our solar system, a planet must also be big enough to have cleared smaller objects from around its path. By that rule there are 8 planets, and Pluto is a dwarf planet.

## Example

From the inside out they are Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune.
`,
        },
    },
    related: ['space/earth', 'space/pluto', 'glossary/exoplanets', 'glossary/orbit', 'glossary/gravity'],
    sources: [
        { title: 'NASA Space Place: What Is a Planet?', url: 'https://spaceplace.nasa.gov/planet-what-is/en/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
