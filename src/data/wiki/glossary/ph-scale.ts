import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'ph-scale',
    text: {
        vi: {
            title: 'Thang pH',
            summary: 'Thang pH cho biết một dung dịch có tính acid, trung tính hay base, thường dùng các số từ 0 tới 14.',
            body: `Ở nhiệt độ phòng, số 7 là trung tính, nhỏ hơn 7 là acid, lớn hơn 7 là base. Mỗi bậc cách nhau mười lần: pH 3 có tính acid mạnh gấp mười lần pH 4. Không bao giờ nếm thử hoá chất để đoán; người ta dùng giấy quỳ hoặc máy đo.

## Ví dụ

Nước chanh có pH khoảng 2, nước tinh khiết là 7, còn nước pha baking soda khoảng 8,5.
`,
            infobox: { 'Cách gọi khác': 'pH, độ pH' },
        },
        en: {
            title: 'pH scale',
            summary: 'The pH scale shows whether a solution is acidic, neutral or basic, usually with numbers from 0 to 14.',
            body: `At room temperature 7 is neutral, below 7 is acidic and above 7 is basic. Each step is ten times the one before: pH 3 is ten times more acidic than pH 4. Never taste a chemical to find out; people use litmus paper or a meter.

## Example

Lemon juice has a pH of about 2, pure water is 7, and water with baking soda is about 8.5.
`,
            infobox: { 'Also called': 'pH' },
        },
    },
    gameIds: ['g9k-molecule-lab'],
    related: ['chemistry/ph-scale', 'chemistry/acid-and-base', 'glossary/chemical-reaction', 'glossary/molecule'],
    newsSlugs: ['molecule-lab-guide'],
    sources: [
        { title: 'OpenStax Chemistry 2e: 14.2 pH and pOH', url: 'https://openstax.org/books/chemistry-2e/pages/14-2-ph-and-poh', accessed: '2026-12-24' },
        { title: 'USGS Water Science School: pH and Water', url: 'https://www.usgs.gov/water-science-school/science/ph-and-water', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
