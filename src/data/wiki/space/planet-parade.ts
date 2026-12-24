import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'space',
    slug: 'planet-parade',
    text: {
        vi: {
            title: 'Diễu hành hành tinh',
            summary: 'Diễu hành hành tinh là lúc nhiều hành tinh cùng xếp gần một hàng, nhìn từ Mặt Trời hoặc trên bầu trời của chúng ta.',
            body: `"Diễu hành hành tinh" không phải thuật ngữ chính thức của thiên văn học. Người ta dùng tên này cho hai chuyện khác nhau.

## 1. Nhìn từ Trái Đất

Có những buổi tối hoặc rạng sáng, bốn hay năm hành tinh cùng hiện trên trời. Chúng luôn nằm dọc theo một đường, vì mọi hành tinh đi quanh Mặt Trời trên gần cùng một mặt phẳng. Đường đó gọi là **hoàng đạo**.

Vì vậy, chuyện các hành tinh nằm thành đường không lạ. Điều đáng xem là được thấy nhiều hành tinh cùng một lúc. Cảnh này thường kéo dài vài tuần, không phải chỉ một đêm.

## 2. Nhìn từ Mặt Trời

Hãy tưởng tượng bạn đứng ở Mặt Trời. Thỉnh thoảng, vài hành tinh cùng nằm về một phía, trong một góc hẹp. Đây là cách [Hẹn giờ thiên văn](/events#astro) của Game9K tính: ít nhất bốn hành tinh nằm trong góc 15 độ. Kiểu này không đều: có năm gặp hai ba lần, có khi gần chục năm không có lần nào.

## Có thẳng tắp thật không?

Không bao giờ thẳng tuyệt đối. Các [quỹ đạo](/wiki/space/orbit) nghiêng lệch nhau vài độ, và các hành tinh cách nhau hàng trăm triệu km. "Thẳng hàng" chỉ có nghĩa là cùng về một phía.

## Mẹo ngắm

- Tìm nơi thoáng, nhìn được chân trời.
- Hành tinh sáng và ít nhấp nháy hơn sao.
- Sao Thủy ở rất thấp, chỉ thấy ngay sau hoàng hôn hoặc trước bình minh.
- Sao Thiên Vương và Sao Hải Vương quá mờ. Muốn thấy cần kính thiên văn.
- Đợi Mặt Trời lặn hẳn rồi mới dùng ống nhòm.

## Trên Game9K

Trước mỗi lần diễu hành, Game9K công bố tuần diễn ra. Nhóm bạn kéo thanh thời gian trong cảnh 3D để tự tìm lúc các hành tinh xếp gần nhau nhất. Ai tìm đúng cũng đạt.
`,
            infobox: {
                'Tên khác': 'Các hành tinh thẳng hàng',
                'Cách tính của Game9K': 'Từ 4 hành tinh trong góc tối đa 15°, nhìn từ Mặt Trời',
                'Thấy bằng mắt thường': 'Sao Thủy, Sao Kim, Sao Hỏa, Sao Mộc, Sao Thổ',
                '4–5 hành tinh trên trời cùng lúc': 'Vài năm một lần',
            },
        },
        en: {
            title: 'Planet parade',
            summary: 'A planet parade is when several planets line up roughly together, either seen from the Sun or in our own sky.',
            body: `"Planet parade" is not an official term in astronomy. People use it for two different things.

## 1. Seen from Earth

On some evenings or early mornings, four or five planets are in the sky together. They always lie along a line, because all the planets travel around the Sun in nearly the same flat plane. That line is called the **ecliptic**.

So planets lying in a line is nothing unusual. The treat is seeing so many at once. It usually lasts for weeks, not just one night.

## 2. Seen from the Sun

Imagine standing on the Sun. Now and then several planets lie in the same direction, inside a narrow angle. This is how Game9K’s [Sky appointments](/events#astro) count it: at least four planets within 15 degrees. It comes unevenly: two or three times in some years, then nothing for almost ten.

## Is it really a straight line?

Never a perfect one. The [orbits](/wiki/space/orbit) are tilted by a few degrees, and the planets are hundreds of millions of kilometres apart. "In line" only means "on the same side".

## Tips for watching

- Find an open place where you can see the horizon.
- Planets are bright and twinkle less than stars.
- Mercury stays very low, just after sunset or just before sunrise.
- Uranus and Neptune are too faint. You need a telescope for them.
- Wait until the Sun has fully set before using binoculars.

## On Game9K

Before each parade, Game9K announces the week. Your group drags the time slider in the 3D scene to find when the planets line up best. Everyone who finds it succeeds.
`,
            infobox: {
                'Also called': 'Planetary alignment',
                'How Game9K counts it': '4 or more planets within 15°, seen from the Sun',
                'Visible without a telescope': 'Mercury, Venus, Mars, Jupiter, Saturn',
                '4–5 planets in the sky at once': 'Every few years',
            },
        },
    },
    related: ['space/opposition', 'space/orbit', 'space/astronomical-unit', 'space/jupiter', 'glossary/planet'],
    sources: [
        { title: 'NASA · Planetary Alignments and Planet Parades', url: 'https://science.nasa.gov/solar-system/skywatching/planetary-alignments-and-planet-parades/', accessed: '2026-12-24' },
        { title: 'NASA · Orbits and Kepler’s Laws', url: 'https://science.nasa.gov/solar-system/orbits-and-keplers-laws/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
