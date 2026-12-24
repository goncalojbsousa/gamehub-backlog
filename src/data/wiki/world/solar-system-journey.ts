import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'world',
    slug: 'solar-system-journey',
    text: {
        vi: {
            title: 'Hành trình Hệ Mặt Trời',
            summary: 'Mỗi người chơi, nhóm bạn hay gia đình là một con tàu, góp XP để đi qua 10 chặng từ Trái Đất tới Mặt Trời.',
            body: `Trong Hành trình Hệ Mặt Trời, mỗi người chơi, mỗi nhóm bạn và mỗi gia đình là một con tàu. Bạn chơi game để góp XP, và tàu đi dần từ Trái Đất tới Mặt Trời.

## Mười chặng, một con đường

Thứ tự các chặng cố định và giống nhau cho mọi tàu. Không rẽ nhánh, không ngẫu nhiên.

| Chặng | Nơi đến | XP mỗi người | Trạng thái |
| --- | --- | --- | --- |
| 1 | Trái Đất | 1.500 | Đã mở |
| 2 | Mặt Trăng | 600 | Đã mở |
| 3 | Sao Hỏa | 1.200 | Sắp ra mắt, dự kiến 01/03/2027 |
| 4 | Sao Kim | 1.200 | Sắp ra mắt |
| 5 | Sao Thủy | 800 | Sắp ra mắt |
| 6 | Sao Mộc | 1.500 | Sắp ra mắt |
| 7 | Sao Thổ | 1.500 | Sắp ra mắt |
| 8 | Sao Thiên Vương | 1.200 | Sắp ra mắt |
| 9 | Sao Hải Vương | 1.200 | Sắp ra mắt |
| 10 | Mặt Trời | 1.500 | Sắp ra mắt |

Đây là thứ tự của chuyến đi trong trò chơi, không phải thứ tự các hành tinh tính từ Mặt Trời.

## Cách tàu đi tới

- Mọi game có tính lượt đều góp XP. Bạn không phải chơi một game nhất định.
- Mỗi người góp tối đa **60 XP một ngày**, nên chơi đều vui hơn chơi dồn.
- Mục tiêu của một chặng là số XP mỗi người nhân với số thành viên. Nhóm được tính từ 2 tới 6 người, dù nhóm đông hơn.
- Tàu tới một chặng chưa mở thì đứng chờ. XP vẫn được giữ và cộng tiếp.

## Tàu riêng và tàu nhóm

Ai cũng có tàu riêng, kể cả khách chưa đăng nhập. Vào một nhóm bạn hay nhóm gia đình thì bạn đi thêm cùng tàu của nhóm đó.

Ở chặng Trái Đất, nhóm mở dần từng món cho Trái Đất chung: cối xay gió, thuyền buồm, hồ nước, rừng cây. Món đã mở không bao giờ khoá lại.

## Hệ Mặt Trời đúng vị trí thật

[Trang Hệ Mặt Trời của tàu](/journey/system) đặt các hành tinh theo vị trí thật lúc bạn xem, tính từ số liệu quỹ đạo của NASA JPL. Bạn chọn được khoảng cách "Thật" hoặc "Dễ nhìn", và tua thời gian tới lui.
`,
            infobox: { 'Số chặng': '10', 'Điểm đầu': 'Trái Đất', 'Điểm cuối': 'Mặt Trời', 'Đã mở': 'Chặng 1 và 2', 'Góp tối đa': '60 XP mỗi người mỗi ngày' },
        },
        en: {
            title: 'Solar System Journey',
            summary: 'Every player, friend group and family is a ship, earning XP to travel ten stages from Earth to the Sun.',
            body: `On the Solar System Journey, every player, every friend group and every family is a ship. You play games to earn XP, and the ship travels step by step from Earth to the Sun.

## Ten stages, one road

The order is fixed and the same for every ship. There are no branches and nothing is random.

| Stage | Destination | XP per person | Status |
| --- | --- | --- | --- |
| 1 | Earth | 1,500 | Open |
| 2 | The Moon | 600 | Open |
| 3 | Mars | 1,200 | Coming soon, expected 1 March 2027 |
| 4 | Venus | 1,200 | Coming soon |
| 5 | Mercury | 800 | Coming soon |
| 6 | Jupiter | 1,500 | Coming soon |
| 7 | Saturn | 1,500 | Coming soon |
| 8 | Uranus | 1,200 | Coming soon |
| 9 | Neptune | 1,200 | Coming soon |
| 10 | The Sun | 1,500 | Coming soon |

This is the route of the voyage in the game, not the order of the planets from the Sun.

## How the ship moves

- Every game that counts rounds adds XP. You never have to play one particular game.
- Each person adds at most **60 XP a day**, so a little now and then works better than one long session.
- A stage's target is the XP per person multiplied by the number of members. A group counts as 2 to 6 people, even when it is larger.
- A ship that reaches a stage that is not open yet waits there. Its XP is kept and keeps adding up.

## Your ship and your group's ship

Everyone has a ship of their own, guests included. Join a friend group or a family group and you also travel on that group's ship.

During the Earth stage, a group unlocks things for its shared Earth one by one: a windmill, a sailing boat, a lake, a forest. What has been unlocked never locks again.

## Planets where they really are

The ship's [Solar System page](/journey/system) places the planets where they really are at the moment you look, worked out from NASA JPL orbital data. You can switch between true and easy-to-read distances, and move time backwards and forwards.
`,
            infobox: { Stages: '10', Start: 'Earth', Finish: 'The Sun', Open: 'Stages 1 and 2', 'Daily limit': '60 XP per person' },
        },
    },
    related: ['world/9kship', 'world/family-groups', 'world/levels', 'events/sky-appointments'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
