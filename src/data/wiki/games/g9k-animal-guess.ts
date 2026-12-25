import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-animal-guess',
    text: {
        vi: {
            title: 'Chip Đoán Con Gì',
            summary: 'Chip Đoán Con Gì là game hỏi đáp: Chip nghĩ tới một trong 24 loài vật có thật, bạn hỏi câu có hoặc không để tìm ra.',
            body: `Chip Đoán Con Gì là game hỏi đáp về loài vật. Chip giấu trong đầu một trong 24 loài có thật, từ sao la tới bạch tuộc. Bạn hỏi những câu chỉ trả lời "Có" hoặc "Không", rồi gọi đúng tên con vật.

## Cách chơi

Mỗi lần, Chip đưa ra vài câu hỏi. Chạm hoặc bấm vào câu bạn muốn hỏi; trên máy tính có thể dùng phím 1 tới 4. Những con không hợp với câu trả lời sẽ mờ đi. Khi đã chắc, chạm vào con vật và chọn "Đoán con này!".

Một lượt có năm con, mỗi con tối đa 200 điểm. Con nào tìm ra sẽ được ghi vào "Sổ loài vật".

## Mẹo cho người mới

- **Chọn câu chia đôi số con còn lại.** Lúc đầu, 11 trong 24 con có răng, nên câu "Có răng?" rất đáng hỏi. Câu chỉ đúng với một hai con thường loại được rất ít.
- **Đếm trước khi hỏi.** Trong các câu đang hiện, luôn có câu tốt nhất. Hỏi câu đó thì không mất điểm nào.
- **Còn hai con thì cứ hỏi tiếp.** Câu hỏi khéo không tốn điểm, còn đoán sai mất 50 điểm.
- **Chạm vào con đã mờ để biết vì sao.** Game nhắc lại đặc điểm đã loại con đó.

## Học được gì

Bạn tập phân loại loài vật theo đặc điểm: có xương sống không, nuôi con bằng sữa không, thở bằng mang không. Có những câu trả lời làm nhiều người bất ngờ. Dơi ngựa lớn biết bay nhưng là thú, không phải chim. Cá mập voi là loài cá lớn nhất, và trứng của nó nở ngay trong bụng mẹ. Sao la chỉ sống ở dãy Trường Sơn, thuộc Việt Nam và Lào.

## Dành cho ai

Game hợp với bạn nhỏ yêu động vật, và với cả nhà ngồi cùng nhau. Bạn chưa đọc nhanh thì nên có người lớn đọc câu hỏi giúp.

## Câu hỏi thường gặp

**Hai người chơi được không?** Được, trên một máy. Hai bạn thay lượt hỏi hoặc đoán. Ai tìm ra 3 con trước thì thắng.

**Câu trả lời nói về con vật nào?** Về con trưởng thành khoẻ mạnh ngoài tự nhiên. Vì vậy ếch được tính là không có đuôi, dù nòng nọc có đuôi.
`,
            infobox: { 'Chế độ': '1 người, hoặc 2 người một máy', 'Một lượt': '5 con vật', 'Điểm': 'Tối đa 1.000, hỏi khéo thì không mất điểm' },
        },
        en: {
            title: 'Chip\'s Animal Guess',
            summary: 'Chip\'s Animal Guess is a question game: Chip thinks of one of 24 real animals and you ask yes-or-no questions to find it.',
            body: `Chip's Animal Guess is a question game about animals. Chip has one of 24 real species in mind, from the saola to the octopus. You ask questions that can only be answered "Yes" or "No", then name the animal.

## How to play

Each time, Chip offers a few questions. Tap or click the one you want to ask; on a computer you can also use keys 1 to 4. Animals that do not fit the answer fade out. When you are sure, tap an animal and choose "This is my guess!".

A round has five animals, each worth up to 200 points. Every animal you find goes into the "Animal notebook".

## Tips for new players

- **Pick the question that splits the rest in half.** At the start, 11 of the 24 animals have teeth, so "Has teeth?" is well worth asking. A question that fits only one or two animals usually rules out very few.
- **Count before you ask.** The best question is always among the ones on screen. Asking it costs no points.
- **Two left? Keep asking.** A good question is free, while a wrong guess costs 50 points.
- **Tap a faded animal to see why.** The game reminds you which feature ruled it out.

## What you can learn

You practise sorting animals by their features: whether they have a backbone, feed their young with milk or breathe with gills. Some answers surprise people. The large flying fox can fly, yet it is a mammal and not a bird. The whale shark is the largest fish, and its eggs hatch inside the mother. The saola lives only in the Annamite mountains of Vietnam and Laos.

## Who is it for?

Children who love animals, and families sitting together. If a child does not read quickly yet, a grown-up can read the questions aloud.

## Common questions

**Can two people play?** Yes, on one device. You take turns to ask or guess, and the first to find 3 animals wins.

**Which animal do the answers describe?** A healthy adult in the wild. That is why the frog counts as having no tail, although a tadpole has one.
`,
            infobox: { Modes: '1 player, or 2 players on one device', 'One round': '5 animals', Score: 'Up to 1,000, good questions cost nothing' },
        },
    },
    gameIds: ['g9k-animal-guess'],
    newsSlugs: [],
    related: ['games/g9k-earth-pin'],
    sources: [
        { title: 'Animal Diversity Web, Pteropus vampyrus (large flying fox)', url: 'https://animaldiversity.org/accounts/Pteropus_vampyrus/', accessed: '2026-12-23' },
        { title: 'FishBase, Rhincodon typus (whale shark)', url: 'https://www.fishbase.se/summary/Rhincodon-typus', accessed: '2026-12-23' },
        { title: 'Animal Diversity Web, Pseudoryx nghetinhensis (saola)', url: 'https://animaldiversity.org/accounts/Pseudoryx_nghetinhensis/', accessed: '2026-12-23' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
