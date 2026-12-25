import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-light-city',
    text: {
        vi: {
            title: 'Chip Thắp Sáng Thành Phố',
            summary: 'Chip Thắp Sáng Thành Phố là game xếp lưới điện: đặt pin mặt trời, tua-bin gió, đập nước, pin trữ rồi kéo dây cho đèn sáng cả ngày.',
            body: `Chip Thắp Sáng Thành Phố là game giải đố về điện. Bạn đặt nguồn điện lên bản đồ, kéo dây tới nhà ở, trường học, bệnh viện, nhà máy, rồi cho chạy một ngày để xem đèn có sáng đủ 24 giờ không. Có 12 thành phố và một chế độ thành phố lớn dần.

## Cách chơi

| Việc cần làm | Máy tính | Điện thoại |
| --- | --- | --- |
| Chọn món | Bấm vào món, hoặc phím 1 tới 5 | Chạm vào món |
| Đặt món | Bấm vào bãi trống | Chạm vào bãi trống |
| Kéo dây | Kéo từ nơi này tới nơi kia | Kéo từ nơi này tới nơi kia |
| Xem từng giờ | Kéo trên biểu đồ, hoặc phím ← → | Vuốt trên biểu đồ |
| Lùi một bước, xem gợi ý | Z và H | Hai nút tròn |
| Chạy ngày | Phím cách | Nút "Chạy ngày" |

Mỗi bãi hợp với vài món: tua-bin cần bãi nhiều gió, đập cần bờ sông. Đường đậm trên biểu đồ là lượng điện thành phố cần. Ba sao là đủ điện cả ngày mà ít CO₂.

Ở "Thành phố lớn dần", mỗi ngày có thêm một khu mới cho tới khi kín bản đồ, và bạn chọn một món mang về. Thiếu điện thì độ vững của lưới giảm, về 0 là hết lượt.

## Mẹo cho người mới

- **Lo buổi tối trước.** Tấm pin mặt trời chỉ có điện khi trời sáng, còn nhà ở lại cần nhiều nhất lúc tối. Dòng chữ trên biểu đồ ghi rõ còn thiếu từ giờ nào.
- **Nối pin trữ với nguồn nắng hoặc gió.** Pin chỉ sạc bằng phần nắng, gió còn thừa. Không có dây dẫn tới phần thừa đó thì pin không giúp được lâu.
- **Xa quá thì đi qua khu ở giữa.** Dây chỉ dài tới một mức, nhưng điện đi tiếp được qua từng khu.
- **Dùng nhà máy khí sau cùng.** Nó bật được bất cứ lúc nào, nhưng nhiều CO₂ nên làm điểm giảm.

## Học được gì

Bạn thấy điện làm ra phải khớp với điện đang dùng ở từng giờ, và mỗi nguồn mạnh vào một lúc khác nhau. Pin không tạo ra điện, chỉ cất phần thừa, và hao mất một ít. Đây là mô hình đơn giản: mọi dây chở như nhau, và chưa tính phần hao trên dây.

## Dành cho ai

Người thích xếp đặt, thích thử rồi sửa. Màn đầu chỉ cần một tấm pin và một sợi dây, nên bạn nhỏ cũng tự làm được.

## Câu hỏi thường gặp

**"Thành phố lớn dần" của mọi người có giống nhau không?** Có. Trong một ngày (giờ Việt Nam), ai cũng bắt đầu với cùng một bản đồ. Hôm sau có bản đồ khác.
`,
            infobox: { 'Chế độ': '1 người', 'Số màn': '12 thành phố, thêm Thành phố lớn dần', 'Điểm': 'Lượng điện ổn định, trừ bớt khi nhiều CO₂' },
        },
        en: {
            title: 'Chip Lights Up the City',
            summary: 'Chip Lights Up the City is a power grid puzzle: place solar, wind, hydro and batteries, then draw lines so the lights stay on all day.',
            body: `Chip Lights Up the City is a puzzle game about electricity. You place power sources on a map, draw lines to homes, a school, a hospital or a factory, then run a day to see whether the lights stay on for all 24 hours. There are 12 cities, plus a mode with a city that keeps growing.

## How to play

| What to do | Computer | Phone |
| --- | --- | --- |
| Choose a piece | Click it, or keys 1 to 5 | Tap it |
| Place it | Click empty ground | Tap empty ground |
| Draw a line | Drag from one place to another | Drag from one place to another |
| Look at each hour | Drag on the chart, or ← → keys | Slide along the chart |
| Undo, get a hint | Z and H | The two round buttons |
| Run the day | Space | "Run the day" button |

Each kind of ground suits certain pieces: a turbine needs windy ground, a dam needs a river. The dark line on the chart is the power the city needs. Three stars means full power all day with little CO₂.

In "The growing city", a new district arrives each day until the map is full, and you choose one piece to take home. Shortages wear down the grid's strength, and at 0 the run ends.

## Tips for new players

- **Plan for the evening first.** Solar panels work only while the sun is up, yet homes need most after dark. The line of text above the chart tells you which hours run short.
- **Link the battery to sun or wind.** It charges only from spare solar and wind power. With no path to that surplus, it cannot help for long.
- **Too far? Go through a district in between.** A single line only reaches so far, but power passes on through each district.
- **Leave the gas plant for last.** It works at any hour, but its high CO₂ lowers your score.

## What you can learn

You see that the power made has to match the power used hour by hour, and that each source is strong at a different time. A battery makes no electricity; it stores what is spare and loses a little on the way. This is a simple model: every line carries the same amount, and losses in the lines are left out.

## Who is it for?

People who like arranging things, trying them out and fixing them. The first city needs just one solar panel and one line, so younger players can manage it alone.

## Common questions

**Is the growing city the same for everyone?** Yes. On any one day (Vietnam time), everybody starts with the same map. The next day brings a different one.
`,
            infobox: { Modes: '1 player', Cities: '12, plus The growing city', Score: 'Steady power supplied, less for high CO₂' },
        },
    },
    gameIds: ['g9k-light-city'],
    related: ['games/g9k-bridge-builder'],
    sources: [
        { title: 'Utility-scale batteries and pumped storage return about 80% of the electricity they store, U.S. EIA', url: 'https://www.eia.gov/todayinenergy/detail.php?id=46756', accessed: '2026-12-23' },
        { title: 'Renewable Power Generation Costs in 2024, IRENA', url: 'https://www.irena.org/Digital-Report/Renewable-Power-Generation-Costs-in-2024', accessed: '2026-12-23' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
