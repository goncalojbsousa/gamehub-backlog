import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'golf-orbit',
    text: {
        vi: {
            title: 'Golf Orbit',
            summary: 'Golf Orbit là game đánh golf một chạm: canh thanh lực, đánh bóng bay thật xa và nâng cấp để cú sau xa hơn.',
            body: `Golf Orbit là game golf vui nhộn, trong đó bóng có thể bay xa hơn hẳn sân golf thường. Bạn canh thanh lực để đánh, xem bóng bay và nảy, rồi dùng xu nâng cấp cho cú sau.

## Cách chơi theo nhà phát hành

Bấm chuột hoặc chạm để dừng thanh lực; chỗ dừng quyết định bóng bay cao và xa tới đâu. Nếu bóng dừng trên bãi cỏ quanh lỗ, bạn được đẩy bóng vào lỗ: giữ, kéo để chọn hướng và lực, rồi thả. Bóng vào lỗ thì số xu được nhân lên.

- **Nâng sức mạnh trước.** Cú đánh xa hơn thì phần thưởng theo quãng đường cũng nhiều hơn.
- **Đừng chỉ nhắm cú hoàn hảo.** Đưa bóng tới gần lỗ rồi đẩy vào nhiều khi được nhiều xu hơn.

## Dành cho ai

Game hợp với người muốn một trò nhẹ nhàng, mỗi lượt chỉ vài giây. Không cần biết luật golf.
`,
            infobox: { 'Chế độ': '1 người', 'Điều khiển': 'Một chạm' },
        },
        en: {
            title: 'Golf Orbit',
            summary: 'Golf Orbit is a one-tap golf game: time the power bar, send the ball flying and upgrade to go further next time.',
            body: `Golf Orbit is a playful golf game where the ball can fly much further than on any real course. You time a power bar, watch the ball soar and bounce, then spend coins to improve the next shot.

## How to play, according to the publisher

Click or tap to stop the power bar; where it stops decides how high and far the ball goes. If the ball comes to rest on the green, you get to putt: hold, drag to choose direction and power, then let go. Coins are multiplied when the ball drops in the hole.

- **Upgrade strength first.** Longer shots also earn more for distance.
- **Do not only chase the perfect shot.** Landing near the hole and putting in often pays more.

## Who is it for?

Anyone who wants a light game with rounds of a few seconds. You do not need to know the rules of golf.
`,
            infobox: { Modes: '1 player', Controls: 'One tap' },
        },
    },
    gameIds: ['golf-orbit'],
    related: ['games/g9k-snow-duel', 'games/g9k-orbit-launch', 'games/breakit'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
