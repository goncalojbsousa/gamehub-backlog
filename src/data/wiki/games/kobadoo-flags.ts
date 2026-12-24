import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'kobadoo-flags',
    text: {
        vi: {
            title: 'Kobadoo Flags',
            summary: 'Kobadoo Flags là game trí nhớ về quốc kỳ: nhìn các lá cờ, nhớ thứ tự rồi chọn lại cho đúng.',
            body: `Kobadoo Flags là game luyện trí nhớ bằng quốc kỳ của các nước. Game cho bạn xem một dãy cờ, rồi bạn chọn lại từng lá theo đúng thứ tự. Càng đi xa, thử thách càng khó hơn.

## Cách chơi theo nhà phát hành

Trên máy tính, bấm chuột vào các lá cờ theo đúng thứ tự. Trên điện thoại, chạm vào từng lá.

- **Học theo từng vùng.** Nhà phát hành khuyên học cờ của một khu vực mỗi lần, và gom các lá có hình giống nhau để so sánh.

## Học được gì

Bạn luyện cách giữ một dãy thông tin trong đầu trong thời gian ngắn, và làm quen với hình dáng quốc kỳ của nhiều nước. Game không kể về lịch sử hay ý nghĩa của từng lá cờ.

## Dành cho ai

Game hợp với người thích quốc kỳ, thích địa lý, hoặc muốn một trò ngắn cần tập trung. Cả nhà có thể thay phiên nhau xem ai nhớ được dãy dài hơn.

## Câu hỏi thường gặp

**Có cần thuộc quốc kỳ trước không?** Không. Bạn chỉ cần nhớ thứ tự, và gặp nhiều lần thì các lá cờ sẽ quen dần.
`,
            infobox: { 'Chế độ': '1 người', 'Thể loại': 'Trí nhớ, quốc kỳ' },
        },
        en: {
            title: 'Kobadoo Flags',
            summary: 'Kobadoo Flags is a memory game about national flags: look at the flags, remember their order, then pick them again.',
            body: `Kobadoo Flags is a memory game built on the flags of the world. It shows you a run of flags, and you pick them again in the same order. The further you get, the harder it becomes.

## How to play, according to the publisher

On a computer, click the flags in the right order. On a phone, tap them.

- **Learn one region at a time.** The makers suggest studying flags by region and grouping the ones that look alike to compare them.

## What you can learn

You practise holding a sequence in your head for a short time, and you get used to what many national flags look like. The game does not cover the history or meaning of each flag.

## Who is it for?

Players who like flags and geography, or want a short game that takes real focus. A family can take turns and see who remembers the longest run.

## Common questions

**Do I need to know the flags first?** No. You only need their order, and the flags grow familiar as you meet them again.
`,
            infobox: { Modes: '1 player', Genre: 'Memory, flags' },
        },
    },
    gameIds: ['kobadoo-flags'],
    related: ['games/g9k-earth-pin', 'games/g9k-animal-guess', 'games/g9k-time-train'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
