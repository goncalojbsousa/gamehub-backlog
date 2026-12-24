import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'world',
    slug: 'leaderboards',
    text: {
        vi: {
            title: 'Bảng xếp hạng',
            summary: 'Mỗi game có điểm đều có bảng cho nhóm và cho toàn Game9K, theo ngày, theo tuần và mọi lúc, chia thành 10 vùng.',
            body: `Mỗi game có tính điểm đều có bảng xếp hạng riêng. Trang Bảng xếp hạng gom Top 3 hôm nay của các game đó vào một chỗ.

## Hai phạm vi, ba khoảng thời gian

- **Nhóm của tôi:** so với bạn bè và gia đình trong nhóm. Bảng này đứng trước.
- **Toàn Game9K:** so với mọi người chơi.

Mỗi bảng xem được theo **Hôm nay**, **Tuần này** (tính từ thứ Hai) và **Mọi lúc**, theo giờ Việt Nam.

## Mười vùng mang tên Hành trình

Người chơi trên bảng được chia thành mười vùng, đặt tên theo mười chặng của Hành trình Hệ Mặt Trời. Nhóm 10% điểm cao nhất ở vùng Mặt Trời. Nhóm 10% thấp nhất ở vùng Trái Đất. Bảng cho biết bạn cần thêm bao nhiêu điểm để tới vùng kế tiếp.

Vùng trên bảng khác với chặng của tàu. Vùng tính theo điểm trong một game, còn chặng tính theo XP bạn góp.

## Vượt chính mình

Dưới bảng có phần so kỷ lục tuần này với tuần trước của chính bạn. Bạn không cần đứng đầu bảng mới thấy mình giỏi lên.

## Tên của bạn hiện thế nào?

Trên bảng Toàn Game9K, tên chỉ hiện khi bạn từ 18 tuổi, có tên người dùng, để hồ sơ công khai và không tắt hiện tên. Các trường hợp khác hiện là "Phi hành gia" kèm một mã ngắn:

- khách chưa đăng nhập;
- người dưới 18 tuổi;
- thành viên nhóm gia đình;
- người để hồ sơ riêng tư.

## Luật chơi đẹp

Chỉ điểm hợp lệ mới lên bảng. Hai người bằng điểm thì cùng hạng. Bảng không có giải thưởng, không cược, và không gửi tin báo ai vừa vượt bạn.
`,
            infobox: { 'Phạm vi': 'Nhóm của tôi, Toàn Game9K', 'Khoảng thời gian': 'Hôm nay, Tuần này, Mọi lúc', 'Số vùng': '10', 'Giải thưởng': 'Không có' },
        },
        en: {
            title: 'Leaderboards',
            summary: 'Every game that keeps score has boards for your group and for all of Game9K, by day, week and all time, in ten zones.',
            body: `Every game that keeps score has its own leaderboard. The Leaderboards page brings today's top three of those games together.

## Two circles, three time spans

- **My groups:** you against the friends and family in your groups. This board comes first.
- **All of Game9K:** you against every player.

Each board can show **today**, **this week** (starting on Monday) or **all time**, in Vietnam time.

## Ten zones named after the Journey

Players on a board are split into ten zones, named after the ten stages of the Solar System Journey. The top 10% of scores are in the Sun zone, the lowest 10% in the Earth zone. The board tells you how many more points take you to the next zone.

A zone is not the same as your ship's stage. A zone depends on your score in one game; a stage depends on the XP you have earned.

## Beating yourself

Below the board, you can compare this week's record with your own from last week. You do not have to be first to see that you are getting better.

## How does my name appear?

On the All of Game9K board, your name shows only if you are 18 or older, have a username, keep your profile public and have not turned your name off. Everyone else appears as an "Astronaut" with a short tag:

- guests who are not signed in;
- players under 18;
- members of a family group;
- people with a private profile.

## Fair play

Only valid scores enter a board. Equal scores share a rank. There are no prizes, no betting, and no messages telling you that someone has overtaken you.
`,
            infobox: { Circles: 'My groups, All of Game9K', 'Time spans': 'Today, this week, all time', Zones: '10', Prizes: 'None' },
        },
    },
    gameIds: ['g9k-2048', 'g9k-xay-thap', 'g9k-ban-sao'],
    related: ['world/friend-challenges', 'world/solar-system-journey', 'world/levels'],
    newsSlugs: ['tower-stack-guide', 'star-raid-guide'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
