import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'world',
    slug: 'daily-challenge',
    text: {
        vi: {
            title: 'Thử thách ngày',
            summary: 'Mỗi ngày một game và một mục tiêu nhỏ, giống nhau cho mọi người chơi. Làm xong thì có 20 XP.',
            body: `Thử thách ngày là một game và một mục tiêu nhỏ, đổi mới mỗi ngày. Mọi người chơi nhận cùng một thử thách. Làm xong thì bạn có **20 XP**.

## Mục tiêu trông thế nào?

Thử thách có một trong ba kiểu:

- **Theo lượt:** chơi 3 lượt của game đó.
- **Theo phút:** chơi game đó trong 10 phút.
- **Theo điểm:** đạt một số điểm. Kiểu này do đội Game9K đặt riêng cho một số ngày.

Bạn không cần thắng. Hai kiểu đầu chỉ cần chơi.

## Game được chọn ra sao?

- Game nằm trong kho tuyển chọn của Game9K và hợp với mọi lứa tuổi.
- Kỹ năng đổi theo ngày: suy luận, trí nhớ, phản xạ, ngôn ngữ, toán, sáng tạo.
- Hệ thống tránh lặp lại một game trong vòng 30 ngày.

Trong Mùa Giáng Sinh và dịp Tết, thử thách ngày cũng chính là game trong ngày của sự kiện.

## Ngày mới bắt đầu lúc nào?

Lúc 0 giờ, theo giờ Việt Nam. Tiến độ cập nhật vài giây sau mỗi lượt chơi.

## Bỏ lỡ một ngày có sao không?

Không sao. Bạn không mất XP hay cấp bậc. Chuỗi ngày có một ngày nghỉ tự động mỗi tuần, và hôm sau lại có một thử thách mới.
`,
            infobox: { 'Nhịp': 'Mỗi ngày một thử thách', 'Đổi mới lúc': '0 giờ, giờ Việt Nam', 'Phần thưởng': '20 XP', 'Dành cho': 'Mọi người chơi' },
        },
        en: {
            title: 'Daily challenge',
            summary: 'One game and one small goal every day, the same for every player. Finish it for 20 XP.',
            body: `The daily challenge is one game with one small goal, new every day. Every player gets the same one. Finishing it earns you **20 XP**.

## What does a goal look like?

There are three kinds:

- **Rounds:** play 3 rounds of the game.
- **Minutes:** play the game for 10 minutes.
- **Score:** reach a certain score. The Game9K team sets these by hand for some days.

You do not have to win. For the first two, playing is all it takes.

## How is the game chosen?

- It comes from Game9K's selected catalogue and suits every age.
- The skill changes from day to day: logic, memory, reflexes, language, maths, creativity.
- The system avoids repeating a game within 30 days.

During the Christmas season and Lunar New Year, the daily challenge is also the event's game of the day.

## When does a new day start?

At midnight, Vietnam time. Your progress updates a few seconds after each round.

## What if I miss a day?

Nothing is taken away. You keep your XP and your level. A streak has one automatic rest day a week, and there is a new challenge the next day.
`,
            infobox: { Rhythm: 'One challenge a day', 'Changes at': 'Midnight, Vietnam time', Reward: '20 XP', For: 'Every player' },
        },
    },
    related: ['world/levels', 'world/friend-challenges', 'events/christmas-2026', 'events/lunar-new-year-2027'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
