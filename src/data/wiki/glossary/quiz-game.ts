import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'quiz-game',
    text: {
        vi: {
            title: 'Game đố vui',
            summary: 'Game đố vui là thể loại hỏi và đáp: bạn trả lời câu hỏi bằng hiểu biết, trí nhớ hoặc phép loại trừ.',
            body: `Không biết đáp án vẫn chơi được, vì bạn có thể loại dần những lựa chọn chắc chắn sai. Trả lời sai cũng có ích: bạn thường nhớ lâu chính những câu từng sai.

## Ví dụ

Trong Chip Đoán Con Gì, bạn hỏi “Nó có biết bay không?” để loại bớt nhiều con vật chỉ bằng một câu.
`,
            infobox: { 'Cách gọi khác': 'đố vui, trắc nghiệm' },
        },
        en: {
            title: 'Quiz game',
            summary: 'A quiz game is a genre of questions and answers, solved with knowledge, memory or ruling things out.',
            body: `You can play even when you do not know the answer, because you can cross out the choices that are surely wrong. Wrong answers help too: people often remember best the ones they once missed.

## Example

In Chip’s Animal Guess, you ask “Can it fly?” and rule out many animals with a single question.
`,
            infobox: { 'Also called': 'trivia' },
        },
    },
    gameIds: ['g9k-animal-guess'],
    related: ['glossary/game-genre', 'glossary/puzzle-game'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
