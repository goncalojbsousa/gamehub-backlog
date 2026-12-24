import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'world',
    slug: 'family-groups',
    text: {
        vi: {
            title: 'Nhóm gia đình',
            summary: 'Nhóm gia đình để cả nhà cùng đua XP mỗi tuần, gửi game cho nhau, và để ba mẹ đồng hành với giờ chơi của con.',
            body: `Nhóm gia đình là nơi cả nhà cùng chơi trên Game9K: đua XP mỗi tuần, gửi game cho nhau và cùng đi một con tàu trong Hành trình Hệ Mặt Trời.

## Bắt đầu

1. Đăng nhập, mở trang Gia đình và tạo một nhóm.
2. Tạo mã mời rồi gửi cho người nhà. Mã dùng được 24 giờ, tối đa 49 lượt, và nhóm thu hồi được bất cứ lúc nào.
3. Người nhà nhập mã hoặc quét mã QR để vào nhóm.

Mỗi người vào được tối đa 5 nhóm, tính cả nhóm bạn. Mỗi nhóm có tối đa 50 người.

## Cả nhà làm gì được?

- **Đua XP tuần:** bảng tính lại từ mỗi thứ Hai.
- **Gửi game cho nhau:** kèm một trong bốn lời nhắn soạn sẵn, như "Mình cùng chơi game này nhé!". Nhóm không có ô nhắn tin tự do.
- **Đi cùng một con tàu:** XP của cả nhà góp chung vào Hành trình.

## Ba mẹ đồng hành

Chủ nhóm chọn ai là ba mẹ. Người đó phải từ 18 tuổi theo năm sinh trong tài khoản.

Con dưới 18 tuổi tự bật mục **Cho ba mẹ đồng hành** trên tài khoản của mình. Khi bật, ba mẹ thấy hôm nay con chơi game nào, bao lâu, và đặt được số phút mỗi ngày. Con phải tự bật để người lạ không giả làm gia đình được. Con tắt thì ba mẹ thấy ngay.

## Luôn bật cho mọi tài khoản dưới 18 tuổi

- Tối đa 60 phút mỗi game và 180 phút mỗi ngày.
- Luôn hiện ẩn danh trên bảng xếp hạng Toàn Game9K.

Nhóm gia đình không bao giờ hiện trên Bản đồ 9K, và chơi cùng chỉ diễn ra trong phòng có lời mời, không ghép với người lạ.
`,
            infobox: { 'Cần đăng nhập': 'Có', 'Số người tối đa': '50', 'Mã mời': 'Dùng được 24 giờ', 'Tin nhắn tự do': 'Không có', 'Chi phí': 'Miễn phí' },
        },
        en: {
            title: 'Family groups',
            summary: "A family group lets everyone race for weekly XP, send each other games, and helps parents follow a child's play time.",
            body: `A family group is where the whole family plays together on Game9K: race for XP each week, send each other games and travel on one ship in the Solar System Journey.

## Getting started

1. Sign in, open the Family page and create a group.
2. Make an invite code and send it to your family. A code works for 24 hours and up to 49 times, and the group can cancel it at any time.
3. They type the code or scan the QR code to join.

Each person can be in up to 5 groups, friend groups included. A group holds up to 50 people.

## What can a family do?

- **Race for weekly XP:** the board starts afresh every Monday.
- **Send each other games:** with one of four ready-made lines, such as "Let's play this together!". There is no free-text messaging.
- **Travel on one ship:** everyone's XP goes towards the same Journey.

## Parents following along

The group's owner chooses who the parents are. A parent must be 18 or older by the birth year on their account.

A child under 18 turns on **Let my parents follow along** in their own account. Parents can then see which games were played today and for how long, and set the minutes per day. The child turns it on personally so that a stranger cannot pose as family. If it is turned off, parents see that at once.

## Always on for accounts under 18

- At most 60 minutes per game and 180 minutes a day.
- Always anonymous on the All of Game9K leaderboard.

Family groups never show on the 9K map, and playing together only happens in rooms you are invited to, never with strangers.
`,
            infobox: { 'Sign-in needed': 'Yes', 'Largest size': '50 people', 'Invite code': 'Works for 24 hours', 'Free-text messages': 'None', Price: 'Free' },
        },
    },
    gameIds: ['g9k-o-an-quan', 'g9k-fair-slice', 'g9k-animal-guess'],
    related: ['world/solar-system-journey', 'world/friend-challenges', 'world/leaderboards'],
    newsSlugs: ['mandarin-square-capturing-guide'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
