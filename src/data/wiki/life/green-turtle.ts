import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'green-turtle',
    text: {
        vi: {
            title: 'Rùa xanh',
            summary: 'Rùa xanh (Chelonia mydas) là rùa biển lớn, khi trưởng thành ăn chủ yếu cỏ biển và tảo. Ở Việt Nam, chúng đẻ trứng nhiều nhất tại Côn Đảo.',
            body: `Tên gọi "rùa xanh" không phải vì mai màu xanh. Màu xanh nằm ở lớp mỡ trong người, do cỏ biển và tảo mà chúng ăn.

## Người làm vườn của biển

Rùa xanh trưởng thành ăn chủ yếu cỏ biển và tảo. Chúng gặm cỏ ngắn như máy cắt cỏ, và cỏ non lại mọc lên. Rùa con thì ăn tạp hơn, cả những con vật nhỏ.

## Quay về bãi biển quê nhà

- Rùa cái thường phải 25–35 tuổi mới bắt đầu đẻ.
- Cứ 2–5 năm, chúng bơi một chặng rất dài để về vùng bãi nơi mình từng nở.
- Mỗi ổ có khoảng 110 trứng. Mỗi mùa, rùa mẹ đẻ vài ổ, cách nhau chừng hai tuần.
- Rùa con nở ra, bò về phía mặt biển sáng rồi tự bơi đi.

Ở Việt Nam, Vườn quốc gia Côn Đảo là nơi rùa xanh lên đẻ nhiều nhất. Năm 2025, nơi này ghi nhận 987 rùa mẹ, con số cao nhất từ trước tới nay.

## Điều gì làm khó rùa?

- Lưới đánh cá vô tình bắt phải rùa.
- Túi ni lông trôi nổi mà rùa ăn nhầm.
- Đèn sáng ven biển làm rùa con bò lạc hướng.
- Bãi cát bị xói lở.

## Nếu bạn gặp rùa lên bãi

Đứng xa, giữ im lặng, không bật đèn, không chụp ảnh có đèn nháy và không chạm vào rùa hay trứng. Hãy báo cho người lớn hoặc cán bộ bảo vệ biển.

## Gặp rùa xanh trong game

Rùa xanh là một trong 24 loài vật của Chip Đoán Con Gì.
`,
            infobox: {
                'Tên khoa học': 'Chelonia mydas',
                'Giới': 'Động vật (Animalia)',
                'Lớp': 'Bò sát',
                'Kích thước': 'Dài khoảng 0,9–1,2 mét, thường nặng khoảng 135–160 kilogam',
                'Nơi sống': 'Biển nhiệt đới và cận nhiệt đới',
                'Tuổi thọ': 'Ước tính 70 năm trở lên',
            },
        },
        en: {
            title: 'Green turtle',
            summary: 'The green turtle (Chelonia mydas) is a large sea turtle whose adults eat mostly seagrass and algae. In Vietnam most nest at Con Dao.',
            body: `The green turtle is not named after a green shell. The green is in its body fat, and it comes from the seagrass and algae it eats.

## Gardener of the sea

Adult green turtles eat mostly seagrass and algae. They crop the seagrass short like a lawnmower, and fresh shoots grow back. Young turtles have a more mixed diet that includes small animals.

## Back to the home beach

- Females usually start nesting at 25–35 years old.
- Every 2–5 years they swim a very long way back to the area where they hatched.
- Each nest holds about 110 eggs. A mother lays several nests in a season, about two weeks apart.
- The hatchlings crawl towards the bright sea and swim off on their own.

In Vietnam, Con Dao National Park has the most nesting green turtles. In 2025 it recorded 987 nesting females, the highest number so far.

## What makes life hard for them?

- Fishing nets that catch turtles by accident.
- Floating plastic bags that turtles eat by mistake.
- Bright lights by the shore that lead hatchlings the wrong way.
- Beaches being washed away.

## If you meet a turtle on the beach

Stay well back, keep quiet, use no lights or camera flash, and do not touch the turtle or her eggs. Tell a grown-up or a ranger.

## The green turtle in our games

The green turtle is one of 24 animals in Chip's Animal Guess.
`,
            infobox: {
                'Scientific name': 'Chelonia mydas',
                Kingdom: 'Animals (Animalia)',
                Class: 'Reptiles',
                Size: 'About 0.9–1.2 metres long, typically about 135–160 kilograms',
                Habitat: 'Tropical and subtropical seas',
                'Life span': 'Estimated 70 years or more',
            },
        },
    },
    gameIds: ['g9k-animal-guess'],
    related: ['life/saola', 'life/photosynthesis'],
    sources: [
        { title: 'NOAA Fisheries, Green Turtle', url: 'https://www.fisheries.noaa.gov/species/green-turtle', accessed: '2026-12-24' },
        { title: 'IOSEA Marine Turtles (CMS), Over Three Decades of Safeguarding Nesting Beaches in Con Dao', url: 'https://iosea-turtles.cms.int/news/over-three-decades-safeguarding-nesting-beaches-con-dao-vietnam', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
