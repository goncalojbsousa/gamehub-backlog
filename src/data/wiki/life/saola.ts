import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'saola',
    text: {
        vi: {
            title: 'Sao la',
            summary: 'Sao la (Pseudoryx nghetinhensis) là loài thú móng guốc cực hiếm, chỉ sống ở dãy Trường Sơn giữa Việt Nam và Lào.',
            body: `Năm 1992, trong một chuyến khảo sát ở Vũ Quang, Hà Tĩnh, các nhà khoa học thấy những cặp sừng lạ trong nhà người dân. Chúng thuộc về một loài thú lớn mà khoa học chưa từng biết tới. Người dân gọi nó là sao la. Năm 1993, loài này có tên khoa học: *Pseudoryx nghetinhensis*.

## Trông như linh dương, gần với bò

Sao la có hai sừng dài, gần như thẳng, và cả con đực lẫn con cái đều có sừng. Trên mặt có những vệt trắng rất dễ nhận ra. Nhìn thì giống linh dương, nhưng DNA cho thấy sao la gần với trâu, bò hơn.

## Sống ở đâu?

Sao la chỉ có ở rừng ẩm của dãy Trường Sơn, dọc biên giới Việt Nam và Lào. Chưa ai nghiên cứu được lâu ngoài tự nhiên, nên ta còn biết rất ít về đời sống của chúng.

## Vì sao hiếm đến vậy?

Mối nguy lớn nhất là bẫy dây trong rừng. Người ta thường đặt bẫy để bắt thú khác, nhưng sao la cũng mắc phải. Rừng bị chia cắt cũng làm các nhóm nhỏ khó gặp nhau.

Lần cuối máy ảnh trong rừng chụp được sao la là năm 2013. Một ước tính năm 2015 cho rằng có thể còn 50–300 con. Tới nay chưa ai chắc còn bao nhiêu.

Một nghiên cứu năm 2025 đọc DNA của 26 con cho thấy sao la chia thành hai nhóm khá khác nhau. Nếu tìm được chúng và cho hai nhóm gặp nhau, cơ hội cứu loài sẽ cao hơn.

## Bạn giúp được gì?

- Không mua đồ làm từ thú rừng.
- Kể cho bạn bè nghe về sao la.
- Ủng hộ những người gỡ bẫy và giữ rừng.

## Gặp sao la trong game

Sao la là một trong 24 loài vật của Chip Đoán Con Gì. Gợi ý: "Con này có sừng không?" là một câu hỏi hay.
`,
            infobox: {
                'Tên khoa học': 'Pseudoryx nghetinhensis',
                'Giới': 'Động vật (Animalia)',
                'Họ': 'Trâu bò (Bovidae)',
                'Kích thước': 'Cao 80–90 xentimet tới vai, nặng khoảng 80–100 kilogam',
                'Nơi sống': 'Rừng ẩm thường xanh, dãy Trường Sơn',
                'Tình trạng': 'Cực kỳ nguy cấp (IUCN)',
            },
        },
        en: {
            title: 'Saola',
            summary: 'The saola (Pseudoryx nghetinhensis) is an extremely rare hoofed mammal found only in the Annamite Mountains of Vietnam and Laos.',
            body: `In 1992, on a survey in Vu Quang, Vietnam, scientists noticed unusual horns in the homes of local people. They belonged to a large mammal that science had never recorded. People there called it saola. In 1993 it received its scientific name, *Pseudoryx nghetinhensis*.

## Looks like an antelope, closer to cattle

The saola has two long, almost straight horns, and both males and females carry them. White markings on the face make it easy to recognise. It looks like an antelope, but its DNA places it closer to cattle and buffalo.

## Where does it live?

Only in the wet forests of the Annamite Mountains, along the border of Vietnam and Laos. Nobody has been able to study it in the wild for long, so we still know very little about how it lives.

## Why so rare?

The greatest danger is wire snares in the forest. They are usually set for other animals, but saola get caught too. Broken-up forest also makes it hard for small groups to meet.

A camera trap last photographed a saola in 2013. An estimate from 2015 suggested that 50–300 might remain. Nobody is sure how many are left today.

A 2025 study read the DNA of 26 animals and found two quite different groups. If they can be found and brought together, the species would have a better chance.

## What can you do?

- Never buy things made from wild animals.
- Tell your friends about the saola.
- Support the people who remove snares and protect forests.

## The saola in our games

The saola is one of 24 animals in Chip's Animal Guess. A hint: "Does it have horns?" is a good question.
`,
            infobox: {
                'Scientific name': 'Pseudoryx nghetinhensis',
                Kingdom: 'Animals (Animalia)',
                Family: 'Cattle family (Bovidae)',
                Size: '80–90 centimetres at the shoulder, about 80–100 kilograms',
                Habitat: 'Wet evergreen forest, Annamite Mountains',
                Status: 'Critically Endangered (IUCN)',
            },
        },
    },
    gameIds: ['g9k-animal-guess'],
    related: ['life/green-turtle', 'life/gene'],
    sources: [
        { title: 'Genomes of critically endangered saola are shaped by population structure and purging (2025)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12173715/', accessed: '2026-12-24' },
        { title: 'IUCN, IUCN SSC experts urge for immediate action to find Saola', url: 'https://iucn.org/news/species-survival-commission/202108/iucn-ssc-experts-urge-immediate-action-find-saola-its-too-late', accessed: '2026-12-24' },
        { title: 'WWF, Saola', url: 'https://www.worldwildlife.org/species/saola/', accessed: '2026-12-24' },
        { title: 'Animal Diversity Web (University of Michigan), Pseudoryx nghetinhensis', url: 'https://animaldiversity.org/accounts/Pseudoryx_nghetinhensis/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
