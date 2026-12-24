import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'personal-information',
    text: {
        vi: {
            title: 'Thông tin cá nhân',
            summary: 'Thông tin cá nhân là những điều cho biết bạn là ai hoặc tìm bạn ở đâu, như tên thật, địa chỉ, số điện thoại.',
            body: `Tên trường, ảnh khuôn mặt, ngày sinh và lịch đi học cũng là thông tin cá nhân. Từng mẩu nhỏ có vẻ vô hại, nhưng ghép lại thì người lạ có thể biết khá nhiều về bạn. Chỉ chia sẻ khi thật cần, và trẻ em nên hỏi ba mẹ trước.

## Ví dụ

Tấm ảnh mặc đồng phục trước cổng trường cho biết cả khuôn mặt lẫn tên trường của bạn. Ảnh chụp bữa sáng thì an toàn hơn nhiều.
`,
            infobox: { 'Cách gọi khác': 'dữ liệu cá nhân' },
        },
        en: {
            title: 'Personal information',
            summary: 'Personal information is anything that tells people who you are or where to find you, like your real name, address or phone number.',
            body: `Your school’s name, a photo of your face, your birthday and your class times count too. Each small piece looks harmless, but put together they can tell a stranger quite a lot. Share it only when it is really needed, and children should ask a parent first.

## Example

A photo in uniform at the school gate shows both your face and your school’s name. A picture of your breakfast is much safer.
`,
            infobox: { 'Also called': 'personal data' },
        },
    },
    related: ['glossary/privacy', 'glossary/nickname', 'glossary/phishing'],
    sources: [
        { title: 'FTC: Protecting personal information, parents versus kids', url: 'https://consumer.ftc.gov/consumer-alerts/2025/08/parents-versus-kids-challenge-who-knows-more-about-protecting-personal-information', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
