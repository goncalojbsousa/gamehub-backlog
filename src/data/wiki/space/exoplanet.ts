import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'space',
    slug: 'exoplanet',
    text: {
        vi: {
            title: 'Ngoại hành tinh',
            summary: 'Ngoại hành tinh là hành tinh ở ngoài Hệ Mặt Trời, phần lớn quay quanh một ngôi sao khác. Đã có hơn 6.000 hành tinh được xác nhận.',
            body: `Mặt Trời là một ngôi sao và có hành tinh. Vậy các ngôi sao khác thì sao? Câu trả lời là có, rất nhiều. Các nhà khoa học tin rằng trong thiên hà của chúng ta, hành tinh còn nhiều hơn sao.

## Làm sao tìm được?

Ngoại hành tinh rất xa và mờ, nên thường không chụp ảnh trực tiếp được. Các nhà thiên văn tìm bằng cách gián tiếp:

- **Quá cảnh:** khi hành tinh đi ngang trước ngôi sao, ngôi sao tối đi một chút. Khoảng ba phần tư số ngoại hành tinh đã biết được tìm ra bằng cách này.
- **Sao lắc lư:** hành tinh kéo ngôi sao khiến nó lắc nhẹ, làm màu ánh sáng đổi rất ít.

Kính thiên văn Kepler và TESS của NASA đã tìm ra hàng nghìn hành tinh. Kính Roman, phóng tháng 8/2026, được kỳ vọng sẽ tìm thêm rất nhiều.

## Có những loại nào?

Có hành tinh khí to hơn Sao Mộc mà bay sát ngôi sao, nóng hơn 1.000 °C. Có hành tinh đá cỡ Trái Đất. Có loại nằm giữa Trái Đất và Sao Hải Vương, loại mà Hệ Mặt Trời không có. Hệ TRAPPIST-1, cách ta khoảng 40 năm ánh sáng, có bảy hành tinh cỡ Trái Đất.

Tên gọi theo quy tắc: tên ngôi sao rồi tới chữ cái, bắt đầu từ **b**. Ví dụ, 51 Pegasi b, tìm ra năm 1995, là hành tinh đầu tiên được biết quay quanh một ngôi sao giống Mặt Trời.

## Ở đó có sự sống không?

**Cho tới nay chưa tìm thấy.** Trái Đất vẫn là nơi duy nhất ta biết có sự sống.

Các nhà khoa học quan tâm tới "vùng ở được", nơi nhiệt độ có thể cho nước ở thể lỏng. Nằm trong vùng này không có nghĩa là hành tinh có nước hay có sự sống. Kính thiên văn James Webb đang nghiên cứu khí quyển của một số hành tinh để hiểu thêm.

## Trên Game9K

[Bầu trời hành tinh xa](/journey/sky) hiện mọi ngoại hành tinh trong dữ liệu của NASA. Kéo thanh năm để xem chúng lần lượt được tìm ra, chạm vào một chấm để đọc số liệu.
`,
            infobox: {
                'Là gì': 'Hành tinh ngoài Hệ Mặt Trời',
                'Đã xác nhận': '6.488 (NASA Exoplanet Archive, ngày 19/12/2026)',
                'Lần đầu xác nhận': 'Năm 1992',
                'Gần nhất': 'Proxima Centauri b, khoảng 4,2 năm ánh sáng',
                'Cách tìm nhiều nhất': 'Phương pháp quá cảnh',
            },
        },
        en: {
            title: 'Exoplanets',
            summary: 'An exoplanet is a planet outside our Solar System, usually orbiting another star. More than 6,000 have been confirmed.',
            body: `The Sun is a star, and it has planets. What about other stars? They have them too, and plenty. Scientists think our galaxy holds more planets than stars.

## How do we find them?

Exoplanets are so far and faint that we can rarely photograph them. Astronomers look for clues instead:

- **Transit:** when a planet crosses in front of its star, the star dims a little. About three quarters of the known exoplanets were found this way.
- **Wobble:** a planet tugs its star back and forth, which shifts the colour of the starlight very slightly.

NASA’s Kepler and TESS telescopes have found thousands. The Roman telescope, launched in August 2026, is expected to find many more.

## What kinds are there?

Some are gas planets bigger than Jupiter that skim their star at more than 1,000 °C. Some are rocky and Earth-sized. Others fall between Earth and Neptune, a kind our Solar System does not have. The TRAPPIST-1 system, about 40 light-years away, has seven planets the size of Earth.

Names follow a rule: the star’s name, then a letter, starting from **b**. For example 51 Pegasi b, found in 1995, was the first planet known around a star like the Sun.

## Is there life out there?

**None has been found so far.** Earth is still the only place we know that has life.

Scientists are interested in the "habitable zone", where temperatures could allow liquid water. Being in that zone does not mean a planet has water or life. The James Webb telescope is studying the atmospheres of some planets to learn more.

## On Game9K

The [sky of distant planets](/journey/sky) shows every exoplanet in NASA’s data. Drag the year slider to watch them being discovered, and tap a dot to read its numbers.
`,
            infobox: {
                'What it is': 'A planet outside the Solar System',
                'Confirmed': '6,488 (NASA Exoplanet Archive, 19 December 2026)',
                'First confirmed': '1992',
                'Nearest': 'Proxima Centauri b, about 4.2 light-years',
                'Most productive method': 'Transit',
            },
        },
    },
    related: ['space/light-year', 'space/jupiter', 'space/earth', 'space/orbit', 'glossary/exoplanet'],
    sources: [
        { title: 'NASA · Exoplanets', url: 'https://science.nasa.gov/exoplanets/', accessed: '2026-12-24' },
        { title: 'NASA · Exoplanets: Facts', url: 'https://science.nasa.gov/exoplanets/facts/', accessed: '2026-12-24' },
        { title: 'NASA Exoplanet Archive · Planetary Systems Composite Data', url: 'https://exoplanetarchive.ipac.caltech.edu/', accessed: '2026-12-19' },
        { title: 'NASA · Basics of Spaceflight, chapter 1: The Solar System', url: 'https://science.nasa.gov/learn/basics-of-space-flight/chapter1-1/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
