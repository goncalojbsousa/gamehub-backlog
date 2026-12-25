import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'events',
    slug: 'total-solar-eclipse-2027',
    text: {
        vi: {
            title: 'Nhật thực toàn phần (02/08/2027)',
            summary: 'Ngày 02/08/2027, Mặt Trăng che kín Mặt Trời trên một dải từ miền nam Tây Ban Nha qua Bắc Phi tới Ả Rập.',
            body: `Ngày 02/08/2027 có nhật thực toàn phần. Ở những nơi nằm trong dải bóng của Mặt Trăng, Mặt Trời bị che kín trong ít phút và trời tối lại giữa ban ngày.

## Thấy ở đâu?

- **Che kín hoàn toàn:** miền nam Tây Ban Nha, Bắc Phi (gồm Maroc, Algeria, Tunisia, Libya và Ai Cập), Ả Rập Xê Út và Yemen. Dải này đi qua vùng Luxor của Ai Cập.
- **Che một phần:** hầu hết châu Âu, nhiều nơi ở châu Phi, Trung Đông, Đông Nam Á và một số vùng khác.

**Ở Việt Nam** không có nhật thực toàn phần. Theo tính toán của Game9K, một số nơi ở miền Trung và miền Nam có thể thấy Mặt Trời bị che một phần nhỏ, từ khoảng 18 giờ tới lúc Mặt Trời lặn. Càng về phía nam càng rõ hơn; Hà Nội không thấy.

## Toàn phần khác hình khuyên thế nào?

Trong nhật thực toàn phần, Mặt Trăng trông đủ lớn để che kín Mặt Trời. Trong nhật thực hình khuyên, Mặt Trăng ở xa hơn, trông nhỏ hơn và để lại một vòng sáng.

## Nhìn cho an toàn

Chỉ trong ít phút Mặt Trời bị che kín hoàn toàn thì mới nhìn được bằng mắt thường. Trước và sau lúc đó phải đeo kính xem nhật thực. Ở Việt Nam, Mặt Trời không lúc nào bị che kín, nên phải đeo kính suốt thời gian xem, kể cả lúc hoàng hôn. Kính râm không đủ an toàn. Không nhìn Mặt Trời qua ống nhòm, máy ảnh hay kính thiên văn khi chưa gắn kính lọc chuyên dụng ở phía trước ống kính.

## Trên Game9K

- Giờ cực đại là **17:06** ngày 02/08/2027, giờ Việt Nam.
- Cuộc hẹn được báo trên trang Sự kiện từ cuối tháng 5/2027.
- Mở cảnh 3D trong khoảng 10 phút trước hoặc sau giờ đó thì có huy hiệu "Tôi đã ở đó".
`,
            infobox: { 'Ngày': '02/08/2027', 'Lúc cực đại': '17:06 giờ Việt Nam', 'Loại': 'Nhật thực toàn phần', 'Dải toàn phần': 'Nam Tây Ban Nha, Bắc Phi, Ả Rập Xê Út, Yemen', 'Thấy từ Việt Nam': 'Chỉ một phần, tuỳ nơi' },
        },
        en: {
            title: 'Total solar eclipse (2 August 2027)',
            summary: 'On 2 August 2027 the Moon covers the Sun completely along a path from southern Spain across North Africa to Arabia.',
            body: `There is a total solar eclipse on 2 August 2027. Along the path of the Moon's shadow the Sun is completely covered for a few minutes, and the sky darkens in the middle of the day.

## Where can it be seen?

- **Total:** southern Spain, North Africa (including Morocco, Algeria, Tunisia, Libya and Egypt), Saudi Arabia and Yemen. The path crosses the area of Luxor in Egypt.
- **Partial:** most of Europe, much of Africa, the Middle East, Southeast Asia and some other regions.

**In Vietnam** the eclipse is not total. By Game9K's calculation, parts of central and southern Vietnam may see a small part of the Sun covered, from about 18:00 until sunset. It is clearer farther south; Hanoi will not see it.

## How is this different from an annular eclipse?

In a total eclipse the Moon looks large enough to cover the whole Sun. In an annular eclipse the Moon is farther away, looks smaller and leaves a bright ring.

## Watching safely

You can look without protection only during the few minutes when the Sun is completely covered. Before and after that you need eclipse glasses. In Vietnam the Sun is never fully covered, so keep them on the whole time, even at sunset. Sunglasses are not safe enough. Never look at the Sun through binoculars, a camera or a telescope unless a proper solar filter is fixed over the front.

## On Game9K

- The peak is at **17:06** on 2 August 2027, Vietnam time.
- The appointment is announced on the Events page from the end of May 2027.
- Open the 3D scene within about 10 minutes either side to earn the "I was there" badge.
`,
            infobox: { Date: '2 August 2027', Peak: '17:06 Vietnam time (UTC+7)', Type: 'Total solar eclipse', 'Path of totality': 'Southern Spain, North Africa, Saudi Arabia, Yemen', 'Seen from Vietnam': 'Partial only, in some places' },
        },
    },
    related: ['events/annular-solar-eclipse-2027', 'events/sky-appointments'],
    sources: [
        { title: 'NASA Science: Future Eclipses', url: 'https://science.nasa.gov/eclipses/future-eclipses/', accessed: '2026-12-24' },
        { title: 'NASA Science: Types of Solar Eclipses', url: 'https://science.nasa.gov/eclipses/types/', accessed: '2026-12-24' },
        { title: 'NASA Science: Eclipse Viewing Safety', url: 'https://science.nasa.gov/eclipses/safety/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
