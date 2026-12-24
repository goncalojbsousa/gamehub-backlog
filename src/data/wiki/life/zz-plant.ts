import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'zz-plant',
    text: {
        vi: {
            title: 'Cây kim tiền',
            summary: 'Kim tiền (Zamioculcas zamiifolia) có lá bóng và củ trữ nước dưới đất, nên rất chịu khô. Cây có độc với chó mèo.',
            body: `Kim tiền là cây dành cho người hay quên tưới. Mỗi cành trông như một chiếc lông chim với những lá chét bóng loáng.

## Có nuôi chó mèo?

Đại học Bang North Carolina xếp cây vào mức **độc vừa** với chó và mèo. Lá có calcium oxalate; ăn nhiều lá có thể bị nôn và tiêu chảy. Danh sách của ASPCA chưa có loài này. Nếu nghi thú nuôi đã ăn phải cây, hãy gọi bác sĩ thú y ngay và mang theo ảnh hoặc một chiếc lá.

## Chăm cây

- **Ánh sáng:** Đẹp nhất ở chỗ sáng gián tiếp. Nắng chiếu thẳng làm cháy lá.
- **Tưới:** Mùa hè tưới hai lần mỗi tháng nếu đất đã khô hẳn. Mùa đông chỉ một lần mỗi tháng.
- **Độ ẩm:** Nguồn của chúng tôi không ghi mức độ ẩm riêng. Cây rất chịu khô, chỉ sợ rễ bị ướt lâu.

## Có gì hay?

Cả một "cành" kim tiền thật ra là một chiếc lá kép. Thân thật là củ nằm dưới đất, nơi cây cất nước.
`,
            infobox: {
                'Tên khoa học': 'Zamioculcas zamiifolia',
                'Họ': 'Ráy (Araceae)',
                'Quê gốc': 'Đông và Nam Phi',
                'Ánh sáng': 'Sáng gián tiếp, chịu được chỗ rất tối',
                'Tưới': 'Khoảng hai lần mỗi tháng, khi đất khô hẳn',
                'Độ ẩm': 'Không cần chăm riêng',
                'Chó mèo': 'Độc vừa (Đại học Bang North Carolina)',
            },
        },
        en: {
            title: 'ZZ plant',
            summary: 'The ZZ plant (Zamioculcas zamiifolia) has glossy leaves and an underground store of water, so it copes with drought. It is toxic to dogs and cats.',
            body: `This is the plant for people who forget to water. Each stalk looks like a feather with shiny leaflets.

## Do you have pets?

North Carolina State University rates it as **medium** toxicity to cats and dogs. The leaves contain calcium oxalate; eating a lot can cause vomiting and diarrhoea. The ASPCA lists do not include this species. If you think a pet has eaten it, call a vet straight away and bring a photo or a leaf.

## Caring for it

- **Light:** It does best in bright, indirect light. Direct sun scorches the leaves.
- **Watering:** In summer water twice a month if the soil has dried out completely. In winter once a month is enough.
- **Humidity:** Our source gives no separate advice on humidity. The plant copes well with drought and only dislikes wet roots.

## Good to know

A whole "branch" is really one compound leaf. The true stem is the rhizome under the soil, where the plant keeps its water.
`,
            infobox: {
                'Scientific name': 'Zamioculcas zamiifolia',
                'Family': 'Arum family (Araceae)',
                'Native to': 'Eastern and southern Africa',
                'Light': 'Indirect light; copes with very low light',
                'Watering': 'About twice a month, once fully dry',
                'Humidity': 'No special care',
                'Dogs and cats': 'Medium toxicity (NC State University)',
            },
        },
    },
    related: ['life/houseplants', 'life/golden-pothos', 'life/peace-lily', 'life/photosynthesis'],
    sources: [
        { title: 'NC State Extension, Zamioculcas zamiifolia', url: 'https://plants.ces.ncsu.edu/plants/zamioculcas-zamiifolia/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
