import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-river-detective',
    text: {
        vi: {
            title: 'Chip Thám Tử Qua Sông',
            summary: 'Chip Thám Tử Qua Sông là game suy luận: tính xem ai lên đò trước, ai quay về, để cả nhóm sang sông với ít lượt nhất.',
            body: `Chip Thám Tử Qua Sông là game suy luận dựa trên những câu đố qua sông rất xưa. Cả nhóm muốn sang bờ bên kia, nhưng chiếc đò nhỏ không chở hết một lần. Bạn tính xem ai đi trước và ai phải quay về.

## Cách chơi

Chạm hoặc bấm vào một bạn để mời lên đò, rồi chạm vào đò để chèo sang. Trên máy tính, phím số chọn bạn, phím cách để chèo, Z để lùi. Game có 28 vụ trong ba chương:

- **Cân nặng.** Đò chỉ chở được một số kg và nhiều nhất bốn bạn. Ai cũng biết chèo.
- **Trông nhau.** Chỉ Chip chèo đò. Có những bạn không được ở riêng với nhau khi vắng Chip.
- **Cầu đêm.** Mỗi lần nhiều nhất hai bạn qua cầu, luôn mang đèn. Cả hai đi theo bạn chậm hơn.

Đi đúng số "Ít nhất" ghi ở trên và không dùng gợi ý thì được ba sao. "Đò của ngày" có một câu đố mới mỗi ngày.

## Mẹo cho người mới

- **Cứ thử, sai không mất lượt.** Nếu chuyến đi phạm luật, đò không rời bến và game nói rõ lý do.
- **Tìm bạn hay gây chuyện nhất.** Ở chương Trông nhau, hãy nhìn ai có mặt trong nhiều cặp xung khắc nhất. Trong vụ sói, dê và bắp cải, đó là dê, nên dê đi trước.
- **Chở về không phải là đi lùi.** Vụ sói và dê chỉ xong khi bạn chịu chở dê quay lại một lần.
- **Nghĩ sẵn ai chèo về.** Ở chương Cân nặng, bạn nhẹ nhất bên kia bờ thường là người chèo về hợp nhất.
- **Ghép hai bạn chậm.** Ở Cầu đêm, nhiều vụ nhanh nhất khi hai bạn chậm đi chung một chuyến. Nhớ để sẵn một bạn nhanh ở bờ kia mang đèn về.

## Học được gì

Bạn tập nghĩ trước vài bước và kiểm tra từng khả năng. "Sổ thám tử" còn kể máy tính giải câu đố ra sao: nó thử mọi cách đi 1 lượt, rồi 2 lượt, rồi 3 lượt, cho tới khi cả nhóm sang bờ. Cách này gọi là tìm kiếm theo chiều rộng.

## Dành cho ai

Cả nhà có thể cùng nghĩ trên một màn hình. Các vụ đầu chỉ cần 3 tới 5 lượt. Vụ Cân nặng cuối cần tới 17 lượt.

## Câu hỏi thường gặp

**Thách bạn bè bằng cách nào?** Giải xong, bấm "Thách bạn" để lấy mã 7 ký tự. Bạn của bạn chọn "Nhập mã" và gặp đúng câu đố đó.
`,
            infobox: { 'Chế độ': '1 người, thách bạn bằng mã', 'Số màn': '28 vụ, thêm Đò của ngày', 'Điểm': 'Càng ít lượt, càng ít gợi ý càng cao' },
        },
        en: {
            title: 'Chip the River Detective',
            summary: 'Chip the River Detective is a logic game: work out who boards first and who comes back, so everyone crosses in the fewest trips.',
            body: `Chip the River Detective is a logic game based on very old river-crossing puzzles. A whole group wants to reach the far bank, but the little boat cannot take everybody at once. You work out who goes first and who has to come back.

## How to play

Tap or click somebody to invite them aboard, then tap the boat to row across. On a computer, number keys pick passengers, Space rows and Z undoes. There are 28 cases in three chapters:

- **Weight.** The boat carries only so many kilograms and four passengers at most. Anybody can row.
- **Get along.** Only Chip rows. Some pairs cannot be left together without him.
- **Bridge.** At most two cross at a time, always with the lamp. Both walk at the slower one's pace.

Match the "Best" number at the top without a hint and you get three stars. "Ferry of the day" brings a new puzzle every day.

## Tips for new players

- **Go ahead and try, mistakes cost no trips.** If a crossing breaks a rule, the boat stays put and the game tells you why.
- **Find the biggest troublemaker.** In Get along, see who appears in the most clashing pairs. With the wolf, the goat and the cabbage it is the goat, so the goat goes first.
- **Bringing someone back is not a step backwards.** The wolf and goat case only works if you take the goat back once.
- **Decide who will row back.** In Weight, the lightest one on the far bank is often the best choice.
- **Pair up the slow ones.** On the bridge, many cases are quickest when two slow walkers share a crossing. Have a fast one waiting on the far side to bring the lamp back.

## What you can learn

You practise thinking a few steps ahead and checking each possibility. The "Detective's notebook" also explains how a computer solves these puzzles: it tries every way to make 1 trip, then 2, then 3, until everybody is across. This is called breadth-first search.

## Who is it for?

Families can puzzle over one screen together. The first cases take only 3 to 5 trips. The last Weight case needs 17.

## Common questions

**How do I challenge a friend?** After solving a case, press "Challenge a friend" to get a 7-character code. Your friend picks "Enter a code" and meets the very same puzzle.
`,
            infobox: { Modes: '1 player, challenge a friend with a code', Levels: '28 cases, plus a ferry of the day', Score: 'Fewer trips and fewer hints score more' },
        },
    },
    gameIds: ['g9k-river-detective'],
    newsSlugs: ['river-detective-guide'],
    related: ['games/g9k-command-car', 'games/g9k-chip-taxi-puzzle'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
