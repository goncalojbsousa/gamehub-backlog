import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'paramecium',
    text: {
        vi: {
            title: 'Trùng giày',
            summary: 'Trùng giày (Paramecium) là sinh vật chỉ có một tế bào, bơi trong ao bằng hàng nghìn lông nhỏ và lọc vi khuẩn để ăn.',
            body: `Lấy một giọt nước ao đặt dưới kính hiển vi ở lớp học, bạn có thể thấy một chấm hình đế giày đang vừa bơi vừa xoay. Đó là trùng giày.

## Một tế bào làm mọi việc

Trùng giày không có miệng, tim hay chân như ta, nhưng trong một tế bào có đủ "đồ nghề":

- **Lông bơi:** hàng nghìn sợi, quạt nhịp nhàng như mái chèo.
- **Rãnh miệng:** lông ở đây cuốn vi khuẩn vào.
- **Không bào tiêu hoá:** chiếc túi nhỏ để tiêu hoá mồi.
- **Không bào co bóp:** bơm bớt nước thừa ra ngoài. Nếu không có nó, tế bào sẽ phồng lên.

## Hai loại nhân

Trùng giày có một nhân lớn lo việc hằng ngày và một hoặc vài nhân nhỏ giữ bản DNA để truyền lại. Ở loài *Paramecium tetraurelia*, nhân lớn chứa tới khoảng 800 bản DNA.

## Đụng tường thì lùi

Khi chạm vật cản, trùng giày đổi chiều quạt lông, lùi lại, xoay đi rồi bơi tiếp. Nó làm được vậy mà không cần não hay dây thần kinh.

## Trong lưới thức ăn

Trùng giày ăn vi khuẩn. Đến lượt nó, nhiều động vật nhỏ trong nước lại ăn trùng giày. Nhờ vậy năng lượng đi từ vi khuẩn lên các loài lớn hơn.

## Gặp trùng giày trong game

Trong Chip Soi Giọt Nước Màu, trùng giày là thợ săn. Mỗi đàn cần đủ vi khuẩn làm mồi thì mới lớn được.
`,
            infobox: {
                'Tên khoa học': 'Paramecium (một chi, có nhiều loài)',
                'Nhóm': 'Sinh vật nguyên sinh, trùng lông bơi',
                'Kích thước': 'Dài khoảng 50–300 micromet',
                'Nơi sống': 'Ao, suối nước ngọt',
                'Thức ăn': 'Chủ yếu là vi khuẩn',
                'Sinh sản': 'Phân đôi theo chiều ngang',
            },
        },
        en: {
            title: 'Paramecium',
            summary: 'Paramecium is a single-celled pond dweller that swims with thousands of tiny hairs and filters bacteria out of the water to eat.',
            body: `Put a drop of pond water under the microscope at school and you may see a slipper-shaped speck, swimming and spinning at once. That is Paramecium.

## One cell does it all

Paramecium has no mouth, heart or legs like ours, but its single cell is well equipped:

- **Cilia:** thousands of tiny hairs that beat in rhythm like oars.
- **Oral groove:** the cilia here sweep bacteria inside.
- **Food vacuoles:** little bags where the food is digested.
- **Contractile vacuoles:** they pump extra water out. Without them the cell would swell up.

## Two kinds of nucleus

Paramecium has a large nucleus for everyday work and one or a few small ones that keep the DNA to pass on. In *Paramecium tetraurelia*, the large nucleus holds about 800 copies of the DNA.

## Bump, back up, try again

When it hits something, Paramecium reverses its cilia, backs away, turns and swims on. It manages this with no brain and no nerves.

## In the food web

Paramecium eats bacteria. Many small water animals eat Paramecium in turn. That is how energy moves from bacteria up to larger creatures.

## Paramecium in our games

In Chip and the Colorful Drop, Paramecium is a hunter. Each group needs enough bacteria as food before it can grow.
`,
            infobox: {
                'Scientific name': 'Paramecium (a genus with many species)',
                Group: 'Protists, ciliates',
                Size: 'About 50–300 micrometres long',
                Habitat: 'Freshwater ponds and streams',
                Food: 'Mostly bacteria',
                Reproduction: 'Splitting crosswise in two',
            },
        },
    },
    gameIds: ['g9k-pond-drop'],
    related: ['life/cell', 'life/bacteria', 'life/tardigrade'],
    newsSlugs: ['pond-drop-guide'],
    sources: [
        { title: 'A Review for the Special Issue on Paramecium as a Modern Model Organism (2023)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10143506/', accessed: '2026-12-24' },
        { title: 'OpenStax Biology 2e, 23.3 Groups of Protists', url: 'https://openstax.org/books/biology-2e/pages/23-3-groups-of-protists', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
