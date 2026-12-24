import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'privacy',
    text: {
        vi: {
            title: 'Quyền riêng tư',
            summary: 'Quyền riêng tư là quyền được tự quyết định ai biết điều gì về mình.',
            body: `Trên mạng, quyền riêng tư nghĩa là bạn biết trang web giữ thông tin nào, dùng để làm gì và ai xem được. Trên Game9K, hồ sơ mới mặc định ở chế độ riêng tư, và hồ sơ của người dưới 18 tuổi luôn riêng tư. Muốn đăng ảnh hay kể chuyện về bạn bè, hãy hỏi bạn ấy trước.

## Ví dụ

Bạn chụp một tấm ảnh nhóm rất vui. Trước khi đăng, bạn hỏi từng người: “Mình đăng được không?”
`,
        },
        en: {
            title: 'Privacy',
            summary: 'Privacy is the right to decide for yourself who knows what about you.',
            body: `Online, it means knowing what a website keeps about you, what it is used for and who can see it. On Game9K, new profiles are private by default, and profiles of players under 18 are always private. Before you post a photo of friends or tell a story about them, ask them first.

## Example

You take a great group photo. Before posting it, you ask everyone in it: “Is it OK if I share this?”
`,
        },
    },
    related: ['glossary/personal-information', 'glossary/nickname', 'glossary/cookie'],
    sources: [
        { title: 'FTC: Protecting personal information, parents versus kids', url: 'https://consumer.ftc.gov/consumer-alerts/2025/08/parents-versus-kids-challenge-who-knows-more-about-protecting-personal-information', accessed: '2026-12-24' },
    ],
    commonTitle: ['en'],
    updated: '2026-12-24',
} satisfies WikiPage;
