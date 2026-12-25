/**
 * Studio terms, version STUDIO_TERMS_VERSION (lib/studio/declaration). Written
 * for Game9K after comparing the developer terms of Poki, CrazyGames and
 * itch.io with Decrees 147/2024 and 17/2023. A change of substance needs a new
 * version date, so that every signature points at the text that was signed.
 */
import type { LegalText } from './legal-doc';

export const STUDIO_TERMS: Record<'vi' | 'en', LegalText> = {
    vi: {
        title: 'Điều khoản dành cho studio',
        updated: 'Phiên bản 16/12/2026. Bản tiếng Việt là bản chính.',
        intro: [
            'Điều khoản này áp dụng giữa Game9K và cá nhân hoặc công ty gửi game ("studio"). Mỗi lần gửi game, studio đọc và ký điện tử điều khoản này cùng một bản khai quyền. Game9K lưu lại phiên bản, người ký và thời điểm ký.',
        ],
        sections: [
            {
                heading: '1. Ai được ký',
                blocks: [['Người ký đủ 18 tuổi.', 'Nếu ký thay công ty, người ký xác nhận mình có thẩm quyền, và công ty là bên chịu ràng buộc.', 'Thông tin về studio và chủ quyền phải đúng và được cập nhật khi thay đổi.']],
            },
            {
                heading: '2. Game vẫn là của studio',
                blocks: [
                    'Studio giữ toàn bộ quyền sở hữu trí tuệ. Studio chỉ cho phép Game9K, không độc quyền, trên toàn thế giới và không thu phí:',
                    ['hiển thị game qua đường link studio gửi, trong khung nhúng trên Game9K;', 'dùng tên game, ảnh bìa, ảnh chụp màn hình và mô tả để giới thiệu game;', 'chơi thử, đo tốc độ tải và thống kê lượt chơi.'],
                    'Studio được đưa game lên nơi khác. Game9K không sửa mã nguồn, không bán lại và không cho bên khác dùng lại game. Quyền này hết khi game được rút.',
                ],
            },
            {
                heading: '3. Cam kết về quyền',
                blocks: [
                    'Studio cam kết có đủ quyền với mọi phần của game: mã nguồn, hình ảnh, âm thanh, phông chữ, tên và nhân vật. Cụ thể:',
                    [
                        'game do studio tự làm, hoặc có văn bản cho phép của chủ quyền, hoặc dùng giấy phép mã nguồn mở cho phép phát hành lại;',
                        'người tham gia làm game đã chuyển quyền cho studio;',
                        'game không sao chép game khác và không dùng thương hiệu, nhân vật của người khác khi chưa được phép;',
                        'không có thoả thuận độc quyền nào cấm đưa game lên Game9K.',
                    ],
                    'Studio giữ giấy tờ chứng minh và gửi cho Game9K khi được hỏi.',
                ],
            },
            {
                heading: '4. Mã nguồn mở và AI',
                blocks: [
                    [
                        'Game mã nguồn mở phải ghi đúng tên giấy phép và link mã nguồn. Game9K hiện hai thông tin này ở trang chơi.',
                        'Không nhận giấy phép cấm dùng cho mục đích thương mại (NC) hoặc cấm làm bản phái sinh (ND).',
                        'Nếu dùng AI để tạo hình ảnh, âm thanh, lời thoại hay mã, studio khai công cụ và phần đã dùng, và bảo đảm điều khoản của công cụ cho phép phát hành.',
                    ],
                ],
            },
            {
                heading: '5. Nội dung không nhận',
                blocks: [
                    [
                        'cờ bạc, cá cược, mô phỏng trò chơi có thưởng của casino, hình ảnh lá bài, mạt chược ăn tiền, vật phẩm đổi ra tiền;',
                        'nội dung khiêu dâm, bạo lực ghê rợn, kích động thù ghét, ma tuý, hoặc vi phạm pháp luật Việt Nam;',
                        'mã độc, đào tiền ảo, chuyển hướng sang trang khác;',
                        'chat mở với người lạ.',
                    ],
                    'Studio khai độ tuổi phù hợp theo bốn mức 00+, 12+, 16+, 18+ của Nghị định 147/2024/NĐ-CP. Game9K có thể nâng mức tuổi.',
                ],
            },
            {
                heading: '6. Dữ liệu người chơi và trẻ em',
                blocks: [
                    [
                        'Mặc định game không thu thập dữ liệu cá nhân và không gắn công cụ theo dõi của bên thứ ba.',
                        'Nếu có thu thập, studio phải khai, có trang chính sách quyền riêng tư, xin đồng ý trước và tự chịu trách nhiệm theo pháp luật về bảo vệ dữ liệu cá nhân.',
                        'Không hỏi tên thật, số điện thoại, địa chỉ hay ảnh của trẻ em.',
                    ],
                ],
            },
            {
                heading: '7. Quảng cáo và tiền',
                blocks: [
                    [
                        'Gửi game miễn phí. Game9K không thu phí studio.',
                        'Hiện Game9K không đặt quảng cáo vào game của studio, chưa chia doanh thu và chưa trả tiền cho studio.',
                        'Khi Game9K mở chia doanh thu, tỷ lệ và cách trả tiền nằm trong một thoả thuận riêng. Studio có quyền nhận hoặc từ chối, và Game9K không đặt quảng cáo vào game khi studio chưa đồng ý.',
                        'Game không có quảng cáo riêng, không bán vật phẩm, không có link bán hàng.',
                    ],
                ],
            },
            {
                heading: '8. Kiểm tra và thử nghiệm',
                blocks: [
                    [
                        'Đội Game9K kiểm tra quyền, an toàn, công bằng và kỹ thuật trong 5 ngày làm việc. Kết quả "cần sửa" hoặc "từ chối" luôn kèm lý do bằng văn bản.',
                        'Game được duyệt chạy thử 14 ngày. Sau đó Game9K quyết định đưa lên kệ, thử thêm hay trả lại, dựa trên số liệu mà studio cũng xem được.',
                        'Được duyệt không có nghĩa là Game9K xác nhận studio có quyền với game.',
                        'Nội dung tại link chơi phải giống bản đã duyệt. Thay đổi lớn thì gửi lại để kiểm tra.',
                    ],
                ],
            },
            {
                heading: '9. Rút game và gỡ game',
                blocks: [
                    [
                        'Chủ studio rút game bất cứ lúc nào ở trang Cổng studio. Game ngừng hiện trên Game9K ngay sau đó, chậm nhất vài phút do bộ nhớ đệm.',
                        'Game9K có thể ngừng hiện một game và báo lý do ở trang Cổng studio. Nếu game gây hại, vi phạm pháp luật hoặc điều khoản này, Game9K gỡ ngay.',
                        'Lịch sử chơi và số liệu ẩn danh đã có được giữ lại. Bản khai quyền được giữ để giải quyết tranh chấp.',
                    ],
                ],
            },
            {
                heading: '10. Khi có khiếu nại bản quyền',
                blocks: [
                    'Game9K làm theo Nghị định 17/2023/NĐ-CP:',
                    [
                        'nhận khiếu nại đủ hồ sơ: tạm ẩn game trong 72 giờ và báo cho cả hai bên;',
                        'studio có 10 ngày làm việc để phản đối kèm chứng cứ; không phản đối thì game bị gỡ hẳn;',
                        'có phản đối hợp lệ: game được mở lại trong 72 giờ và phản đối được chuyển cho bên khiếu nại;',
                        'khi toà án hoặc cơ quan có thẩm quyền yêu cầu bằng văn bản, Game9K làm theo, chậm nhất 24 giờ.',
                    ],
                    'Studio nhiều lần vi phạm bản quyền sẽ bị khoá.',
                ],
            },
            {
                heading: '11. Trách nhiệm',
                blocks: [
                    'Studio chịu trách nhiệm và bồi thường thiệt hại thực tế, hợp lý cho Game9K nếu bên thứ ba khiếu kiện vì studio khai sai hoặc vi phạm điều khoản này.',
                    'Game9K cung cấp cổng miễn phí, không bảo đảm số lượt chơi hay thời gian hoạt động liên tục. Trong phạm vi pháp luật cho phép, Game9K không chịu trách nhiệm về lợi nhuận bị mất. Giới hạn này không áp dụng với lỗi cố ý.',
                ],
            },
            {
                heading: '12. Thay đổi, luật áp dụng',
                blocks: [
                    [
                        'Game9K báo trước ít nhất 30 ngày khi đổi nội dung quan trọng, trừ khi pháp luật buộc đổi sớm hơn. Studio không đồng ý thì rút game trước ngày áp dụng.',
                        'Áp dụng pháp luật Việt Nam. Hai bên thương lượng trước; không xong thì đưa ra toà án có thẩm quyền tại Việt Nam.',
                        'Liên hệ: admin@game9k.com.',
                    ],
                ],
            },
        ],
    },
    en: {
        title: 'Studio terms',
        updated: 'Version of 16 December 2026. The Vietnamese text prevails.',
        intro: [
            'These terms apply between Game9K and the person or company sending a game (the “studio”). Each time a studio sends a game it reads and signs these terms electronically, together with a rights declaration. Game9K keeps the version, the signer and the time.',
        ],
        sections: [
            {
                heading: '1. Who may sign',
                blocks: [['The signer is at least 18.', 'Someone signing for a company confirms they have the authority to do so; the company is then the party bound.', 'Details about the studio and the rights owner must be true and kept up to date.']],
            },
            {
                heading: '2. The game stays yours',
                blocks: [
                    'The studio keeps all intellectual property. It only lets Game9K, on a non-exclusive, worldwide and royalty-free basis:',
                    ['show the game from the link the studio sent, embedded on Game9K;', 'use the game’s name, cover, screenshots and description to present it;', 'test it, measure loading speed and count plays.'],
                    'The studio may publish the game anywhere else. Game9K does not change its code, resell it or let others reuse it. This permission ends when the game is withdrawn.',
                ],
            },
            {
                heading: '3. Rights you confirm',
                blocks: [
                    'The studio confirms it holds the rights to every part of the game: code, images, sound, fonts, names and characters. In particular:',
                    [
                        'the studio made the game, or has written permission from its owner, or uses an open-source licence that allows redistribution;',
                        'the people who worked on it have assigned their rights to the studio;',
                        'it does not copy another game or use someone else’s brand or characters without permission;',
                        'no exclusive deal forbids putting it on Game9K.',
                    ],
                    'The studio keeps the proof and sends it to Game9K when asked.',
                ],
            },
            {
                heading: '4. Open source and AI',
                blocks: [
                    [
                        'An open-source game states its licence and a link to its source. Game9K shows both on the play page.',
                        'Non-commercial (NC) and no-derivatives (ND) licences are not accepted.',
                        'If AI made any images, sound, text or code, the studio says which tools and which parts, and makes sure the tools’ terms allow publishing.',
                    ],
                ],
            },
            {
                heading: '5. What we do not accept',
                blocks: [
                    [
                        'gambling, betting, casino-style prize games, playing-card imagery, mahjong for money, items that convert to money;',
                        'sexual content, gruesome violence, hatred, drugs, or anything against Vietnamese law;',
                        'malware, crypto mining, redirects to other sites;',
                        'open chat with strangers.',
                    ],
                    'The studio states an age rating among 00+, 12+, 16+ and 18+, as in Decree 147/2024/ND-CP. Game9K may raise it.',
                ],
            },
            {
                heading: '6. Player data and children',
                blocks: [
                    [
                        'By default a game collects no personal data and carries no third-party trackers.',
                        'If it does collect data, the studio says so, publishes a privacy policy, asks for consent first and answers for it under data protection law.',
                        'Never ask children for their real name, phone number, address or photo.',
                    ],
                ],
            },
            {
                heading: '7. Ads and money',
                blocks: [
                    [
                        'Sending a game is free.',
                        'Today Game9K puts no ads in studio games, shares no revenue and pays studios nothing.',
                        'When revenue sharing opens, the rate and payment will be set in a separate agreement the studio may accept or refuse. Game9K puts no ads in a game before the studio agrees.',
                        'The game carries no ads of its own, sells no items and has no shopping links.',
                    ],
                ],
            },
            {
                heading: '8. Review and trial',
                blocks: [
                    [
                        'The team checks rights, safety, fairness and performance within 5 working days. “Changes needed” and “rejected” always come with written reasons.',
                        'An approved game runs a 14-day trial. Game9K then shelves it, extends the trial or returns it, based on numbers the studio can also see.',
                        'Approval does not mean Game9K confirms the studio’s rights.',
                        'What the link serves must match what was approved. Send large changes for review again.',
                    ],
                ],
            },
            {
                heading: '9. Withdrawal and removal',
                blocks: [
                    [
                        'The studio’s owner can withdraw a game at any time from the studio portal. It stops showing on Game9K right away, at most a few minutes later because of caching.',
                        'Game9K may stop showing a game and gives the reason in the studio portal. A game that is harmful, unlawful or breaks these terms is removed at once.',
                        'Play history and anonymous statistics are kept. Rights declarations are kept to settle disputes.',
                    ],
                ],
            },
            {
                heading: '10. Copyright claims',
                blocks: [
                    'Game9K follows Decree 17/2023/ND-CP:',
                    [
                        'on a complete claim, the game is hidden within 72 hours and both sides are told;',
                        'the studio has 10 working days to object with evidence; without an objection the game is removed for good;',
                        'on a valid objection, the game is back within 72 hours and the objection goes to the claimant;',
                        'a written request from a court or competent authority is carried out within 24 hours.',
                    ],
                    'Studios that repeatedly infringe are suspended.',
                ],
            },
            {
                heading: '11. Liability',
                blocks: [
                    'The studio answers for, and compensates Game9K for, actual and reasonable losses from third-party claims caused by a false declaration or a breach of these terms.',
                    'Game9K offers the portal for free and guarantees neither a number of plays nor uninterrupted service. As far as the law allows, Game9K is not liable for lost profit. This limit does not cover intentional wrongdoing.',
                ],
            },
            {
                heading: '12. Changes and law',
                blocks: [
                    [
                        'Game9K gives at least 30 days’ notice of important changes, unless the law requires them sooner. A studio that disagrees withdraws its games before they apply.',
                        'Vietnamese law applies. The parties negotiate first, then go to the competent court in Vietnam.',
                        'Contact: admin@game9k.com.',
                    ],
                ],
            },
        ],
    },
};
