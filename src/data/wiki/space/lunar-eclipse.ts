import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'space',
    slug: 'lunar-eclipse',
    text: {
        vi: {
            title: 'Nguyệt thực',
            summary: 'Nguyệt thực xảy ra khi Trái Đất đi vào giữa Mặt Trời và Mặt Trăng, bóng Trái Đất phủ lên trăng và có lúc làm trăng đỏ như đồng.',
            body: `Nguyệt thực dễ xem hơn nhật thực nhiều. Cứ ở nửa Trái Đất đang là ban đêm và trời quang là thấy, không cần kính bảo vệ.

## Các loại nguyệt thực

- **Toàn phần:** cả Mặt Trăng đi vào vùng bóng tối nhất. Trăng mờ đi và ngả màu cam đỏ.
- **Một phần:** chỉ một phần Mặt Trăng bị bóng tối che, như bị khuyết một góc.
- **Nửa tối:** Mặt Trăng chỉ đi qua vùng bóng nhạt bên ngoài. Trăng tối đi rất ít, nhiều khi khó nhận ra.

## Vì sao trăng đỏ?

Trái Đất che hết ánh nắng chiếu thẳng, nhưng khí quyển vẫn bẻ cong một ít ánh sáng tới Mặt Trăng. Trên đường đi, ánh sáng xanh bị tán xạ ra khắp nơi, còn lại màu đỏ và cam. Đó cũng là lý do hoàng hôn có màu đỏ.

Nói cách khác, trăng đỏ được chiếu bằng mọi bình minh và hoàng hôn trên Trái Đất cùng lúc. Không khí càng nhiều bụi và mây, trăng càng đỏ.

## Vì sao không phải rằm nào cũng có?

Quỹ đạo Mặt Trăng nghiêng khoảng 5 độ. Phần lớn các đêm trăng tròn, Mặt Trăng đi phía trên hoặc phía dưới bóng Trái Đất.

Đừng nhầm nguyệt thực với trăng khuyết hằng tháng. Trăng khuyết là do ta nhìn nửa sáng từ các góc khác nhau, không phải do bóng Trái Đất. Xem trang [Mặt Trăng](/wiki/space/moon).

## Nguyệt thực đáng xem ở Việt Nam

Theo lịch Hẹn giờ thiên văn của Game9K, giờ Việt Nam:

- **7/7/2028, khoảng 01:19:** nguyệt thực một phần.
- **31/12/2028, khoảng 23:52:** nguyệt thực toàn phần, ngay trước năm mới.

Đó là lúc bóng che nhiều nhất. Năm 2027 chỉ có nguyệt thực nửa tối, rất khó thấy bằng mắt thường.

## Trên Game9K

Các lần nguyệt thực nằm trong [Hẹn giờ thiên văn](/events#astro), kèm cảnh 3D để xem bóng Trái Đất ở đâu.
`,
            infobox: {
                'Thứ tự thẳng hàng': 'Mặt Trời, Trái Đất, Mặt Trăng',
                'Xảy ra vào': 'Đêm trăng tròn',
                'Các loại': 'Toàn phần, một phần, nửa tối',
                'Kéo dài': 'Vài giờ',
                'An toàn': 'Nhìn bằng mắt thường được',
            },
        },
        en: {
            title: 'Lunar eclipse',
            summary: 'A lunar eclipse happens when Earth passes between the Sun and the Moon. Its shadow dims the Moon and can turn it coppery red.',
            body: `A lunar eclipse is much easier to catch than a solar one. If it is night where you are and the sky is clear, you can see it, with no special glasses.

## Types of lunar eclipse

- **Total:** the whole Moon enters the darkest part of the shadow. It dims and turns orange-red.
- **Partial:** only part of the Moon is covered, as if a corner were missing.
- **Penumbral:** the Moon passes through the faint outer shadow. It darkens so little that you may not notice.

## Why does the Moon turn red?

Earth blocks the direct sunlight, but its air bends a little light towards the Moon. On the way, blue light is scattered in all directions, leaving red and orange. Sunsets are red for the same reason.

In other words, a red Moon is lit by every sunrise and sunset on Earth at once. The more dust and cloud in the air, the redder it looks.

## Why not at every full moon?

The Moon’s orbit is tilted by about 5 degrees. At most full moons it passes above or below Earth’s shadow.

Do not confuse an eclipse with the Moon’s monthly phases. Phases come from seeing the lit half from different angles, not from Earth’s shadow. See [the Moon](/wiki/space/moon).

## Worth watching from Viet Nam

From Game9K’s Sky appointments calendar, in Viet Nam time (UTC+7):

- **7 July 2028, about 01:19:** partial lunar eclipse.
- **31 December 2028, about 23:52:** total lunar eclipse, just before the new year.

These are the moments when the shadow covers the most. In 2027 there are only penumbral eclipses, which are very hard to see.

## On Game9K

Lunar eclipses are listed in [Sky appointments](/events#astro), with a 3D scene that shows where Earth’s shadow falls.
`,
            infobox: {
                'Order in line': 'Sun, Earth, Moon',
                'Happens at': 'Full moon',
                'Types': 'Total, partial, penumbral',
                'Lasts': 'A few hours',
                'Safety': 'Fine to watch with bare eyes',
            },
        },
    },
    related: ['space/solar-eclipse', 'space/moon', 'space/earth', 'glossary/orbit'],
    sources: [
        { title: 'NASA · Eclipses and the Moon', url: 'https://science.nasa.gov/moon/eclipses/', accessed: '2026-12-24' },
        { title: 'NASA · Types of Eclipses', url: 'https://science.nasa.gov/eclipses/types/', accessed: '2026-12-24' },
        { title: 'NASA · Moon Phases', url: 'https://science.nasa.gov/moon/moon-phases/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
