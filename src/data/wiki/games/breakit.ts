import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'breakit',
    text: {
        vi: {
            title: 'Breakit',
            summary: 'Breakit là game ngắm và bắn bóng: phá các khối đang rơi trước khi chúng chạm đất.',
            body: `Breakit là game ngắm bắn kiểu phá gạch. Các khối rơi dần từ trên xuống, còn bạn bắn những quả bóng nảy để phá chúng. Khối chạm đất là thua, và càng về sau khối càng rơi nhanh.

## Cách chơi

Kéo chuột hoặc ngón tay để ngắm, thả ra để bắn. Bóng nảy khi chạm vật cản, nên một phát bắn khéo có thể trúng nhiều khối.

## Mẹo cho người mới

- **Phá khối thấp nhất trước.** Khối đó sẽ chạm đất sớm nhất.
- **Bắn chéo để bóng nảy nhiều lần.** Bóng bay thẳng thường chỉ trúng một khối.
- **Nhìn cách các khối rơi.** Đoán được chỗ khối sắp tới thì bạn ngắm kịp.
- **Giữ tay thật vững lúc thả.** Lệch một chút là đường bóng khác hẳn.

## Dành cho ai

Game hợp với người thích ngắm bắn chính xác và thích nhìn bóng nảy. Lượt chơi ngắn, chơi được cả bằng chuột lẫn bằng tay.
`,
            infobox: { 'Chế độ': '1 người', 'Thể loại': 'Ngắm bắn, phá khối' },
        },
        en: {
            title: 'Breakit',
            summary: 'Breakit is an aim-and-shoot game: break the falling blocks before they reach the ground.',
            body: `Breakit is an aiming game in the brick-breaking family. Blocks fall slowly from the top while you fire bouncing balls to break them. You lose when a block reaches the ground, and the blocks fall faster as you go.

## How to play

Drag the mouse or a finger to aim, and let go to fire. The balls bounce off whatever they hit, so one clever shot can hit several blocks.

## Tips for new players

- **Break the lowest block first.** It will reach the ground soonest.
- **Shoot at an angle.** A straight shot often hits only one block.
- **Watch how the blocks fall.** If you can guess where one will be, you can aim in time.
- **Keep a steady hand as you let go.** A tiny slip changes the whole path of the ball.

## Who is it for?

Players who like precise aiming and watching balls bounce. Rounds are short, and mouse and touch both work.
`,
            infobox: { Modes: '1 player', Genre: 'Aiming, block breaking' },
        },
    },
    gameIds: ['breakit'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
