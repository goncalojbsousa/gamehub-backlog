import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-orbit-launch',
    text: {
        vi: {
            title: 'Chip Phóng Tàu',
            summary: 'Chip Phóng Tàu là game giải đố bằng lực hút: chọn hướng, chọn lực rồi phóng tàu tới đích với ít nhiên liệu nhất.',
            body: `Chip Phóng Tàu là game giải đố bằng lực hút của các hành tinh. Bạn chọn hướng và lực rồi phóng, con tàu tự bay theo đường cong. Có 24 chuyến bay, từ lên Mặt Trăng cho tới một vòng qua các hành tinh khổng lồ.

## Cách chơi

| Việc cần làm | Máy tính | Điện thoại |
| --- | --- | --- |
| Xoay tàu, chọn lực | Kéo trên bản đồ, hoặc phím mũi tên | Kéo trên màn hình, kéo xa hơn là mạnh hơn |
| Chỉnh từng chút | Phím mũi tên hoặc các nút nhỏ | Các nút nhỏ cạnh nút "Phóng" |
| Phóng | Phím cách | Nút "Phóng" |
| Đốt động cơ khi đang bay (từ chuyến 13) | Giữ phím cách | Giữ nút "Giữ để đốt" |

Chấm trắng cho thấy đoạn đầu của đường bay. Từ chuyến 7, các hành tinh chạy quanh Mặt Trời, và vòng nét đứt là nơi hành tinh sẽ tới khi tàu bay qua. Có chuyến phải bay qua vòng tròn máy ảnh trước rồi mới tới đích.

Bay hỏng thì phóng lại, hướng và lực vẫn giữ nguyên.

## Mẹo cho người mới

- **Đừng phóng hết lực.** Càng ít nhiên liệu càng nhiều sao. Chuyến lên Mặt Trăng chỉ cần 39% nhiên liệu.
- **Muốn cong nhiều thì bay chậm lại.** Tàu chậm ở gần hành tinh lâu hơn nên bị bẻ lái nhiều hơn.
- **Lướt qua sau lưng hành tinh để nhanh thêm.** Từ chuyến 7, bay qua phía trước thường làm tàu chậm lại.
- **Nhìn vệt bay cũ rồi chỉnh từng chút.** Mỗi lần chỉ đổi hướng hoặc đổi lực, bạn sẽ thấy rõ cái nào có tác dụng.
- **Kẹt quá thì xem đường của Chip.** Nút này hiện ra sau bốn lần phóng hỏng. Dùng nó thì chuyến đó được nhiều nhất 2 sao.

## Học được gì

Game tính lực hút theo định luật Newton: xa gấp đôi thì yếu đi bốn lần. Tàu vũ trụ thật cũng mượn lực hành tinh. Năm 1974, Mariner 10 bay ngang Sao Kim để tới Sao Thủy. Khoảng cách, thời gian và khối lượng trong game đã ép lại cho vừa màn hình.

## Dành cho ai

Game hợp với người từ khoảng 9 tuổi, thích thử đi thử lại cho tới khi ra. Hai người chung một máy thì thay phiên phóng trên ba bản đồ.

## Câu hỏi thường gặp

**Bị kẹt ở một chuyến thì có đi tiếp được không?** Được. Hai chuyến phía sau chuyến xa nhất bạn đã xong luôn mở sẵn.
`,
            infobox: { 'Chế độ': '1 người, hoặc 2 người chung một máy', 'Số màn': '24 chuyến bay, thêm một bản đồ mỗi ngày', 'Điểm': 'Ít nhiên liệu và ít lần phóng hơn thì cao hơn' },
        },
        en: {
            title: 'Chip’s Orbit Launch',
            summary: 'Chip’s Orbit Launch is a gravity puzzle: choose a direction and a power, launch the ship and reach the goal on as little fuel as you can.',
            body: `Chip's Orbit Launch is a puzzle game built on the pull of planets. You choose a direction and a power, launch, and the ship follows its own curved path. There are 24 missions, from a trip to the Moon to a tour of the giant planets.

## How to play

| What to do | Computer | Phone |
| --- | --- | --- |
| Turn the ship, set the power | Drag on the map, or arrow keys | Drag on the screen; farther means stronger |
| Make small changes | Arrow keys or the small buttons | The small buttons beside "Launch" |
| Launch | Space | "Launch" button |
| Fire the engine in flight (from mission 13) | Hold Space | Hold the "Hold to burn" button |

White dots show how the flight begins. From mission 7 the planets move around the Sun, and a dashed circle marks where a planet will be when you get there. Some missions ask you to fly through rings with a camera before you reach the goal.

If a flight fails, launch again. Your direction and power stay as they were.

## Tips for new players

- **Do not use full power.** Less fuel means more stars. The trip to the Moon needs only 39% of the tank.
- **For a sharper bend, fly slower.** A slow ship stays near the planet longer, so it turns more.
- **Slip past behind a planet to gain speed.** From mission 7 on, crossing in front of one often slows you down instead.
- **Look at your last trail and change a little.** Adjust only the direction or only the power each time, and you will see which one helps.
- **Really stuck? See Chip's path.** The button appears after four failed launches. Use it and that mission gives 2 stars at most.

## What you can learn

The game works out gravity with Newton's law: twice as far away, four times weaker. Real spacecraft borrow a planet's pull too. In 1974 Mariner 10 flew past Venus to reach Mercury. Distances, times and masses in the game are squeezed to fit the screen.

## Who is it for?

Players from about age 9 who enjoy trying again until it works. Two people on one device take turns launching on three maps.

## Common questions

**Can I move on if I am stuck on a mission?** Yes. The two missions after the farthest one you have finished are always open.
`,
            infobox: { Modes: '1 player, or 2 players on one device', Stages: '24 missions, plus a new map every day', Score: 'Higher with less fuel and fewer launches' },
        },
    },
    gameIds: ['g9k-orbit-launch'],
    newsSlugs: [],
    related: ['space/moon', 'glossary/gravity'],
    sources: [
        { title: 'NASA, A Gravity Assist Primer', url: 'https://science.nasa.gov/learn/basics-of-space-flight/primer/', accessed: '2026-12-23' },
        { title: 'NASA, Mariner 10', url: 'https://science.nasa.gov/mission/mariner-10/', accessed: '2026-12-23' },
        { title: 'NASA NSSDCA, Planetary Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/', accessed: '2026-12-23' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
