import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'world',
    slug: 'game-plan',
    text: {
        vi: {
            title: 'Game Plan: lộ trình chơi 3 chặng',
            summary: 'Viết điều bạn muốn rèn, Game9K xếp một lộ trình ba chặng khoảng 20 phút từ kho game tuyển chọn.',
            body: `Game Plan biến một mục tiêu thành một buổi chơi ngắn. Bạn viết điều mình muốn vào ô tìm kiếm, ví dụ "rèn trí nhớ" hay "chơi cùng em gái", và nhận một lộ trình ba chặng.

## Ba chặng

| Chặng | Khoảng | Để làm gì |
| --- | --- | --- |
| 1. Khởi động | 5 phút | Game nhẹ, màn đầu dễ thắng |
| 2. Rèn luyện | 10 phút | Game khớp với kỹ năng bạn cần |
| 3. Gắn kết | 5 phút | Khép lại nhẹ nhàng, rủ ai đó chơi cùng nếu được |

Khi mục tiêu nói về gia đình hay bạn bè, chặng 3 có thể là một game hai người chơi chung một máy.

## Game đến từ đâu?

Mọi game đều có thật trong kho tuyển chọn của Game9K. Lộ trình không chọn game từ 16 tuổi trở lên. Cùng một mục tiêu luôn ra cùng một lộ trình, nên bạn gửi link cho ai thì người đó cũng thấy như bạn.

Nếu mục tiêu là một môn học và kho có game dạy môn đó, lộ trình ưu tiên các game ấy.

## Theo dõi tiến độ

Xong chặng nào, bạn đánh dấu ✓ chặng đó. Dấu ✓ lưu trên máy đang dùng; đăng nhập thì giữ được trên mọi máy. Chơi cùng người thân thì bạn có thể đánh dấu thêm là đã chơi cùng nhau. Việc này không bắt buộc.

## Mẹo viết mục tiêu

- Nói rõ một kỹ năng: trí nhớ, suy luận, tính toán, tiếng Anh, tập trung, sáng tạo.
- Nói rõ chơi với ai: một mình, với bạn, với gia đình.
- Lộ trình chưa hợp ý thì viết lại cụ thể hơn. Khi mô tả chưa đủ rõ, trang sẽ nói thẳng với bạn.
`,
            infobox: { 'Số chặng': '3', 'Tổng thời gian': 'Khoảng 20 phút', 'Bắt đầu ở': 'Ô tìm kiếm' },
        },
        en: {
            title: 'Game Plan: a session in 3 stages',
            summary: 'Write what you want to practise and Game9K builds a three-stage plan of about 20 minutes from its selected games.',
            body: `A Game Plan turns a goal into one short session. Type what you want into the search box, such as "train my memory" or "play with my little sister", and you get a plan in three stages.

## The three stages

| Stage | About | What it is for |
| --- | --- | --- |
| 1. Warm-up | 5 minutes | A light game with an easy first level |
| 2. Practice | 10 minutes | Games that match the skill you asked for |
| 3. Together | 5 minutes | A gentle finish, with someone else if you can |

When the goal is about family or friends, stage 3 can be a game for two people on one device.

## Where do the games come from?

Every game is a real one from Game9K's selected catalogue. A plan never picks games rated 16 and over. The same goal always gives the same plan, so whoever you send the link to sees exactly what you see.

If the goal is a school subject and the catalogue has games that teach it, those come first.

## Keeping track

Tick each stage as you finish it. The ticks are kept on the device you are using; sign in to keep them everywhere. If you played with someone, you can mark that too. It is never required.

## Tips for writing a goal

- Name one skill: memory, logic, maths, English, focus, creativity.
- Say who is playing: just you, a friend, the family.
- If the plan is not what you had in mind, try again with more detail. When a description is too vague to match, the page tells you so.
`,
            infobox: { Stages: '3', 'Total time': 'About 20 minutes', 'Start from': 'The search box' },
        },
    },
    gameIds: ['g9k-lat-the', 'g9k-sudoku', 'g9k-o-an-quan'],
    related: ['world/family-groups', 'world/daily-challenge'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
