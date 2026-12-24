import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'phishing',
    text: {
        vi: {
            title: 'Tin nhắn lừa đảo',
            summary: 'Tin nhắn lừa đảo giả làm người quen hoặc một công ty để dụ bạn đưa mật khẩu hay thông tin cá nhân.',
            body: `Chúng thường hối thúc, hứa tặng quà hoặc doạ khoá tài khoản để bạn làm vội. Đừng bấm link và đừng trả lời. Hãy dừng lại, đưa cho người lớn xem, rồi tự mở trang chính thức để kiểm tra. Lỡ bấm rồi thì nói ngay với ba mẹ; đó không phải là lỗi đáng xấu hổ.

## Ví dụ

Tin nhắn viết: “Bạn được tặng vật phẩm hiếm, gửi mật khẩu để nhận.” Không nơi tử tế nào hỏi mật khẩu của bạn như thế.
`,
            infobox: { 'Cách gọi khác': 'lừa đảo qua mạng, phishing' },
        },
        en: {
            title: 'Phishing',
            summary: 'Phishing messages pretend to be from a friend or a company to get your password or personal information.',
            body: `They often rush you, promise a gift or threaten to lock your account so that you act without thinking. Do not tap the link and do not reply. Stop, show it to a grown-up, then open the official site yourself to check. If you already tapped, tell a parent right away; it is nothing to be ashamed of.

## Example

A message says: “You have been given a rare item, send your password to get it.” No honest service asks for your password like that.
`,
            infobox: { 'Also called': 'scam message' },
        },
    },
    related: ['glossary/password', 'glossary/personal-information', 'glossary/two-step-verification'],
    sources: [
        { title: 'FTC: Talking to your kids about text scams', url: 'https://consumer.ftc.gov/consumer-alerts/2025/03/parents-talking-your-kids-about-text-scams', accessed: '2026-12-24' },
        { title: 'CISA: Secure Yourself & Your Family', url: 'https://www.cisa.gov/secure-our-world/secure-yourself-your-family', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
