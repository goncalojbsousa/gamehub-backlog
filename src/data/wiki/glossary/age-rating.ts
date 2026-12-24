import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'age-rating',
    text: {
        vi: {
            title: 'Nhãn tuổi',
            summary: 'Nhãn tuổi cho biết một game phù hợp với người từ bao nhiêu tuổi trở lên.',
            body: `Nhãn tuổi nói về nội dung, không nói về độ khó: game 12+ không có nghĩa là khó hơn. Trên Game9K, game bắn súng và đánh nhau có nhãn 12+ hoặc 16+. Tài khoản chưa đủ tuổi thì không mở được những game đó, nên khai đúng năm sinh rất quan trọng.

## Ví dụ

Em 9 tuổi, anh 13 tuổi. Muốn chơi cùng nhau, hai anh em chọn một game không có nhãn 12+.
`,
            infobox: { 'Cách gọi khác': 'giới hạn độ tuổi' },
        },
        en: {
            title: 'Age rating',
            summary: 'An age rating tells you from what age a game is suitable.',
            body: `It is about the content, not the difficulty: a 12+ game is not necessarily harder. On Game9K, shooting and fighting games are labelled 12+ or 16+. An account that is too young cannot open them, which is why giving the right birth year matters.

## Example

One child is 9 and the other is 13. To play together, they pick a game without a 12+ label.
`,
            infobox: { 'Also called': 'age label' },
        },
    },
    related: ['glossary/report-content', 'glossary/screen-time-limit', 'glossary/parent-companion'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
