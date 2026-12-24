import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'world',
    slug: '9kship',
    text: {
        vi: {
            title: '9KShip',
            summary: '9KShip là phi thuyền của Chip: phóng ngôi sao tới một game trên trang, và lớn dần theo Hành trình Hệ Mặt Trời.',
            body: `9KShip là phi thuyền của Chip. Bạn thấy tàu ở góc dưới bên trái trang chủ và trang Chơi game. Khi bạn đang chơi một game, tàu không hiện, để màn hình chỉ có game.

## Phóng sao tới một game

Có hai cách:

- **Chạm vào tàu:** ngôi sao bay thẳng tới một game bất kỳ đang thấy trên màn hình, rồi game đó mở ra. Đổi ý lúc sao còn bay thì chạm chỗ khác.
- **Kéo ngược rồi thả, như ná cao su:** bạn tự nhắm. Kéo càng dài, sao bay càng xa. Ô sáng viền vàng là ô sao sẽ tới. Tới nơi, bạn chọn "Chơi game này" hoặc "Phóng lại".

Dùng bàn phím thì nhấn Tab tới tàu, dùng phím mũi tên để chọn ô, phím + và − để đổi tầm bay, Enter để phóng.

Sao rơi ra ngoài thì chỉ việc nhắm lại. Không tính lượt, không thưởng, không phạt. Tàu chỉ giúp bạn chọn một game để chơi.

## Tàu lớn dần theo Hành trình

Trong Garage của Chip, 9KShip được lắp thêm từng bộ phận khi tàu riêng của bạn đi qua các mốc:

| Mốc | Bộ phận |
| --- | --- |
| 25% chặng Trái Đất | Khung tàu |
| 50% chặng Trái Đất | Vỏ thân |
| 75% chặng Trái Đất | Động cơ |
| Xong chặng Trái Đất | Mũi tàu |
| Xong chặng Mặt Trăng | Chân đáp lò xo |

Các bộ phận sau đó gắn với những chặng sau, từ Sao Hỏa tới Mặt Trời. Các chặng này **sắp ra mắt**.

Bạn cũng đổi được màu sơn và nhãn dán. Thứ đã nhận thì giữ mãi, và không món nào phải mua.

## Trạm 9KShip

Trạm là nhà chứa tàu. Lúc đầu trạm tối và bừa bộn. Mười món trong trạm, từ đèn, kính hiển vi tới khoang xe, tự sửa xong khi bạn đạt mốc bằng cách chơi game như thường. Sửa xong một món thì trạm sáng thêm một chút.
`,
            infobox: { 'Loại': 'Phi thuyền', 'Hoa tiêu': 'Chip', 'Ở đâu': 'Góc dưới bên trái trang chủ và trang Chơi game', 'Nơi sửa tàu': 'Garage và Trạm 9KShip' },
        },
        en: {
            title: '9KShip',
            summary: "The 9KShip is Chip's spaceship: launch a star at a game on the page, and watch the ship grow along the Solar System Journey.",
            body: `The 9KShip is Chip's spaceship. It sits in the bottom left corner of the home page and the Play page. It disappears while you are in a game, so the screen belongs to the game alone.

## Launch a star at a game

There are two ways to do it:

- **Tap the ship:** a star flies straight to one of the games you can see, and that game opens. Changed your mind while the star is flying? Tap anywhere else.
- **Pull back and let go, like a slingshot:** you do the aiming. The longer the pull, the farther the star flies. The tile with the gold outline is where it will land. Then choose to play that game or launch again.

On a keyboard, press Tab to reach the ship, the arrow keys to pick a tile, + and − to change the range, and Enter to launch.

If the star misses, simply aim again. Nothing is counted, won or lost. The ship just helps you pick something to play.

## A ship that grows

In Chip's Garage, the 9KShip gains a new part each time your own ship passes a milestone:

| Milestone | Part |
| --- | --- |
| 25% of the Earth stage | Ship frame |
| 50% of the Earth stage | Hull panels |
| 75% of the Earth stage | Engines |
| Earth stage complete | Nose cone |
| Moon stage complete | Spring landing legs |

Later parts belong to later stages, from Mars to the Sun. Those stages are **coming soon**.

You can also change the paint and the decal. What you have earned stays yours, and nothing has to be bought.

## The 9KShip Station

The station is the ship's hangar. It starts out dark and untidy. Ten things in it, from the lights and the microscope to the car bay, mend themselves as you reach milestones just by playing. Each repair makes the room a little brighter.
`,
            infobox: { Type: 'Spaceship', Navigator: 'Chip', Where: 'Bottom left of the home page and the Play page', Workshops: 'The Garage and the 9KShip Station' },
        },
    },
    related: ['world/chip', 'world/solar-system-journey'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
