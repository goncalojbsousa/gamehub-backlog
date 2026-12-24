import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'space',
    slug: 'light-year',
    text: {
        vi: {
            title: 'Năm ánh sáng',
            summary: 'Năm ánh sáng là quãng đường ánh sáng đi trong một năm, khoảng 9,46 nghìn tỉ km. Đây là đơn vị đo khoảng cách, không phải thời gian.',
            body: `Nghe có chữ "năm" nên dễ tưởng là thời gian. Thật ra nó giống câu "nhà mình cách trường 10 phút đi xe": dùng thời gian để nói về quãng đường.

## Ánh sáng nhanh cỡ nào?

Mỗi giây ánh sáng đi gần 300.000 km, tức là hơn bảy vòng quanh Trái Đất. Theo những gì ta biết, không có gì đi nhanh hơn ánh sáng trong chân không.

| Từ | Tới Trái Đất mất |
| --- | --- |
| Mặt Trăng | Khoảng 1,3 giây |
| Mặt Trời | Khoảng 8 phút 19 giây |
| Sao Hỏa | Khoảng 3 tới 22 phút |
| Sao Hải Vương | Khoảng 4 giờ |
| Proxima Centauri | Khoảng 4,24 năm |

## Nhìn xa là nhìn về quá khứ

Ánh sáng cần thời gian để tới mắt ta. Vì vậy ta thấy Mặt Trời của 8 phút trước. Ta thấy Proxima Centauri của hơn 4 năm trước. Ngôi sao càng xa, ánh sáng ta thấy càng cũ.

Dải Ngân Hà, thiên hà của chúng ta, rộng khoảng 100.000 năm ánh sáng.

## Có đi tới các vì sao được không?

Với tàu ngày nay thì mất quá lâu. NASA tính rằng một máy bay chở khách sẽ cần khoảng 5 triệu năm để tới ngôi sao gần nhất. Vì vậy, ta tìm hiểu các ngôi sao bằng kính thiên văn.

## Trên Game9K

- [Phòng thí nghiệm quỹ đạo](/journey/system/lab) cho biết hôm nay ánh sáng từ mỗi hành tinh về Trái Đất mất bao lâu.
- [Bầu trời hành tinh xa](/journey/sky) ghi khoảng cách tới từng hành tinh bằng năm ánh sáng.
`,
            infobox: {
                'Là đơn vị đo': 'Khoảng cách',
                'Bằng': 'Khoảng 9,46 nghìn tỉ km',
                'Tính theo AU': 'Khoảng 63.000 AU',
                'Tốc độ ánh sáng': '299.792,458 km mỗi giây',
                'Sao gần Mặt Trời nhất': 'Proxima Centauri, 4,24 năm ánh sáng',
            },
        },
        en: {
            title: 'Light-year',
            summary: 'A light-year is how far light travels in one year, about 9.46 trillion km. It measures distance, not time.',
            body: `The word "year" makes it sound like time. It is more like saying "school is ten minutes away by bike": you use time to describe a distance.

## How fast is light?

Every second light covers almost 300,000 km, more than seven trips around Earth. As far as we know, nothing travels faster than light in empty space.

| From | Time to reach Earth |
| --- | --- |
| The Moon | About 1.3 seconds |
| The Sun | About 8 minutes 19 seconds |
| Mars | About 3 to 22 minutes |
| Neptune | About 4 hours |
| Proxima Centauri | About 4.24 years |

## Looking far is looking back

Light needs time to reach your eyes. So you see the Sun as it was 8 minutes ago, and Proxima Centauri as it was more than 4 years ago. The farther the star, the older the light.

The Milky Way, our own galaxy, is about 100,000 light-years across.

## Could we travel to the stars?

Not with today’s spacecraft: it would take far too long. NASA works out that a passenger jet would need about 5 million years to reach the nearest star. So we study the stars with telescopes instead.

## On Game9K

- The [orbit lab](/journey/system/lab) shows how long light from each planet takes to reach Earth today.
- The [sky of distant planets](/journey/sky) gives the distance to each planet in light-years.
`,
            infobox: {
                'Measures': 'Distance',
                'Equals': 'About 9.46 trillion km',
                'In AU': 'About 63,000 AU',
                'Speed of light': '299,792.458 km a second',
                'Nearest star to the Sun': 'Proxima Centauri, 4.24 light-years',
            },
        },
    },
    related: ['space/astronomical-unit', 'space/exoplanet', 'space/sun', 'glossary/light-year'],
    sources: [
        { title: 'NASA · What Is a Light-year?', url: 'https://science.nasa.gov/exoplanets/what-is-a-light-year/', accessed: '2026-12-24' },
        { title: 'NASA · Cosmic Distances', url: 'https://science.nasa.gov/solar-system/cosmic-distances/', accessed: '2026-12-24' },
        { title: 'NASA · Sun: Facts', url: 'https://science.nasa.gov/sun/facts/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
