import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'bomber-friends',
    text: {
        vi: {
            title: 'Bomber Friends',
            summary: 'Bomber Friends là game đặt bom trong mê cung: phá khối chắn, tìm chìa khoá, hạ hết đối thủ rồi thoát ra.',
            body: `Bomber Friends là game đặt bom trong mê cung nhìn từ trên xuống, nét vẽ hoạt hình. Bạn dùng bom phá các khối chắn để tìm chìa khoá, hạ hết đối thủ rồi ra cửa. Bom cũng có thể chặn đường của chính bạn, nên đặt chỗ nào là phải tính.

## Cách chơi

| Phím | Việc |
| --- | --- |
| Bốn mũi tên | Di chuyển |
| A | Đặt bom |
| B | Trêu đối thủ |
| Y | Phóng to, thu nhỏ |

Chìa khoá nằm trong một khối phá được. Phá khối còn rơi ra các biểu tượng giúp nhân vật mạnh hơn.

## Mẹo cho người mới

- **Tìm đường lui trước khi đặt bom.** Quả bom chắn lối, bạn dễ tự nhốt mình trong ngõ cụt.
- **Vừa lùi vừa đặt bom.** Đối thủ đuổi theo sẽ gặp bom thay vì gặp bạn.
- **Phá khối khi chung quanh vắng.** Lúc đó bạn yên tâm tìm chìa khoá và đồ nâng sức.
- **Lắp đá quý vào ô chỉ số.** Chúng tăng chỉ số lâu dài, dùng được cho các màn sau.

## Dành cho ai

Game hợp với người thích mê cung và thích tính trước vài bước. Hình vẽ hoạt hình, không máu me.

## Câu hỏi thường gặp

**Bom của mình có làm mình thua không?** Có. Hãy đứng khuất sau một góc tường trước khi bom nổ.
`,
            infobox: { 'Chế độ': '1 người, chơi theo màn', 'Thể loại': 'Mê cung, hành động' },
        },
        en: {
            title: 'Bomber Friends',
            summary: 'Bomber Friends is a maze game with bombs: break blocks, find the key, clear your rivals and get out.',
            body: `Bomber Friends is a cartoon maze game seen from above. You use bombs to break blocks and find the key, clear every rival, then head for the exit. Bombs can block your own way too, so think about where you put them.

## How to play

| Key | What it does |
| --- | --- |
| Arrow keys | Move |
| A | Place a bomb |
| B | Taunt |
| Y | Zoom in and out |

The key is hidden in one of the breakable blocks. Blocks also drop icons that make your character stronger.

## Tips for new players

- **Plan your way out before placing a bomb.** A bomb blocks the path, and it is easy to shut yourself in a dead end.
- **Drop bombs as you back away.** Anyone chasing you meets a bomb instead of you.
- **Break blocks while things are quiet.** That is the safe time to look for the key and boosts.
- **Put gems into the stat slots.** They raise your stats for later levels too.

## Who is it for?

Players who like mazes and planning a few steps ahead. The style is cartoonish, with no gore.

## Common questions

**Can my own bomb knock me out?** Yes. Get behind a corner before it goes off.
`,
            infobox: { Modes: '1 player, level by level', Genre: 'Maze, action' },
        },
    },
    gameIds: ['bomber-friends'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
