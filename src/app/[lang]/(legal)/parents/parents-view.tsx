'use client';

/**
 * `/parents`: what a parent asks before letting a child play here. Every line
 * is something the product does today (see docs/nghiep-vu/07-muoi-dieu.md);
 * what it does not do is said as plainly.
 */

import Link from '@/src/components/locale-link';
import { Footer } from '@/src/components/footer';
import { Navbar } from '@/src/components/navbar/navbar';
import { useLanguage } from '@/src/context/languageContext';
import { figure, overFigure } from '@/src/lib/shelves/shelf-figure';
import { catalogueLine } from './verified-line';

const vi = {
    title: 'Dành cho phụ huynh',
    lead: 'Con chơi gì, chơi bao lâu, ai liên lạc được với con, và ba mẹ làm được gì.',
    startTitle: 'Bắt đầu trong 4 bước',
    start: [
        ['Cùng con tạo tài khoản và khai đúng năm sinh của con.', 'Giới hạn giờ chơi và nhãn tuổi chỉ áp dụng khi Game9K biết con dưới 18 tuổi.'],
        ['Tạo nhóm gia đình.', 'Gửi mã mời cho con, rồi đặt bạn làm ba mẹ. Mỗi tuần cả nhà đua điểm với nhau.'],
        ['Cùng con bật “Cho ba mẹ đồng hành”.', 'Từ đó bạn thấy hôm nay con chơi game nào, bao nhiêu phút, và đặt số phút mỗi ngày.'],
        ['Gửi cho con một game bạn chọn.', 'Mở game, bấm “Chia sẻ”, chọn tên con: game hiện ở trang chủ của con. Hoặc gửi link qua Zalo, Messenger.'],
    ],
    startButton: 'Tạo nhóm gia đình',
    sections: [
        {
            title: 'Con chơi game gì?',
            lines: [
                'Kho có hơn {games} game, chọn từ hơn 20.000 game của nhà phát hành theo điểm người chơi chấm. Hơn {shelf} game được bày lên kệ sau khi xem lại tên, mô tả và bìa từng game. Chúng tôi chưa chơi hết từng game.',
                'Không có cờ bạc, game bài, mạt chược, cá cược. Chúng tôi gỡ cả game mở hòm vật phẩm ăn may.',
                'Game bắn súng, đánh nhau có nhãn 12+ hoặc 16+. Trang chủ không đề xuất game 16+, và tài khoản của con chưa đủ tuổi thì không mở được.',
                'Game do studio gửi phải có người của Game9K duyệt, và studio phải ký cam kết về nội dung và bản quyền.',
            ],
        },
        {
            title: 'Con chơi bao lâu?',
            lines: [
                'Dưới 18 tuổi: tối đa 60 phút mỗi game và 180 phút mỗi ngày, cộng trên mọi thiết bị của tài khoản. Trong nhóm gia đình, ba mẹ đặt được mức thấp hơn.',
                'Còn 10 phút thì trang báo trước. Hết giờ thì game dừng và không có nút chơi thêm.',
                'Chuỗi ngày có ngày nghỉ tự động, nên con nghỉ một hôm không mất chuỗi.',
                'Con chơi không đăng nhập thì chỉ được nhắc nghỉ sau 60 phút, không bị dừng.',
            ],
            link: ['/me/time', 'Xem giờ chơi'],
        },
        {
            title: 'Ai liên lạc được với con?',
            lines: [
                'Game9K không có chat và không có tin nhắn riêng.',
                'Con có thể viết góp ý riêng về một game (không bắt buộc). Chỉ đội Game9K đọc, không hiện công khai, không ai trả lời con ở đó, và tự xoá sau 180 ngày. Đội Game9K có thể chuyển ý đó cho studio làm game, không kèm con là ai. Số điện thoại, địa chỉ, tên trường… được tự động che trước khi lưu, nhưng bộ lọc có thể sót: hãy dặn con đừng ghi.',
                'Nhóm chỉ vào được bằng mã mời, mã hết hạn sau 24 giờ. Trong nhóm chỉ thấy biệt danh, điểm và kỷ lục con tự ghim.',
                'Hồ sơ và đánh giá của tài khoản dưới 18 tuổi luôn ở chế độ riêng tư.',
            ],
        },
        {
            title: 'Game9K biết gì về con?',
            lines: [
                'Chúng tôi chỉ hỏi năm sinh, không hỏi ngày tháng. Chúng tôi không bán dữ liệu cá nhân.',
                'Con chơi được mà không cần tài khoản; khi đó tiến trình lưu trên máy.',
                'Tài khoản trẻ em và dưới 18 tuổi không bao giờ bị đo cách dùng trang. Game9K chỉ dùng Microsoft Clarity với người lớn đã đăng nhập và tự bấm đồng ý; khách chưa đăng nhập cũng không bị đo. Clarity không bao giờ chạy trong game hay ở trang này.',
            ],
            link: ['/privacy', 'Đọc chính sách quyền riêng tư'],
        },
        {
            title: 'Điều ba mẹ cần biết thêm',
            lines: [
                'Phần lớn game chạy từ máy chủ của nhà phát hành game. Một số game có quảng cáo hoặc hỏi về dữ liệu của riêng họ bên trong khung game.',
                'Nhãn tuổi ban đầu dựa trên tên, mô tả và thể loại của game. Nếu bạn thấy game nào không hợp với trẻ, hãy báo cho chúng tôi để xem lại.',
            ],
            link: ['mailto:admin@game9k.com?subject=Game%20kh%C3%B4ng%20h%E1%BB%A3p%20v%E1%BB%9Bi%20tr%E1%BA%BB', 'Báo một game'],
        },
    ],
};
const en: typeof vi = {
    title: 'For parents',
    lead: 'What your child plays, for how long, who can reach them, and what you can do.',
    startTitle: 'Start in 4 steps',
    start: [
        ['Create the account together, with your child’s real birth year.', 'Play-time limits and age labels work only when Game9K knows your child is under 18.'],
        ['Start a family group.', 'Send your child the invite code, then set yourself as a parent. Race each other for points every week.'],
        ['Turn on “Let my parents follow along” together.', 'You then see which games your child played today, for how many minutes, and can set a daily limit.'],
        ['Send your child a game you picked.', 'Open a game, press “Share”, and pick your child’s name: it appears on their home page. Or send a link by Zalo or Messenger.'],
    ],
    startButton: 'Start a family group',
    sections: [
        {
            title: 'What does my child play?',
            lines: [
                'There are over {games} games, chosen from more than 20,000 by how players rated them. Over {shelf} make the shelves after each title, description and cover was checked. We have not played every game to the end.',
                'No gambling, card games, mahjong or betting. We also removed a game about opening chance-based item cases.',
                'Shooting and fighting games are labelled 12+ or 16+. The home page never suggests 16+ games, and an account that is too young cannot open them.',
                'Someone at Game9K reviews every game a studio sends, and the studio signs a declaration about its content and rights.',
            ],
        },
        {
            title: 'For how long?',
            lines: [
                'Under 18: up to 60 minutes per game and 180 minutes a day, added up over every device of the account. In a family group, parents can set less.',
                'A notice appears 10 minutes before the end. Then the game stops, with no “play more” button.',
                'The day streak has automatic rest days, so a day off does not break it.',
                'Without signing in, a child only gets a reminder to rest after 60 minutes; the game is not stopped.',
            ],
            link: ['/me/time', 'See play time'],
        },
        {
            title: 'Who can reach my child?',
            lines: [
                'Game9K has no chat and no private messages.',
                'Your child can write private feedback about a game (optional). Only the Game9K team reads it. It is never public, nobody answers there, and it is deleted after 180 days. The team may pass the idea on to the game’s studio, without saying who your child is. Phone numbers, addresses, school names and the like are covered automatically before anything is stored, but a filter can miss some: please remind your child not to write them.',
                'Groups open only with an invite code, which expires after 24 hours. Members see nicknames, points and records your child chose to pin.',
                'Profiles and reviews of accounts under 18 are always private.',
            ],
        },
        {
            title: 'What does Game9K know about my child?',
            lines: [
                'We ask only for the birth year, not the date. We do not sell personal data.',
                'Your child can play without an account; progress then stays on the device.',
                'Children and accounts under 18 are never measured. Game9K uses Microsoft Clarity only with signed-in adults who press Agree themselves; guests who are not signed in are not measured either. Clarity never runs inside a game or on this page.',
            ],
            link: ['/privacy', 'Read the privacy policy'],
        },
        {
            title: 'Also good to know',
            lines: [
                'Most games run on the servers of their game publishers. Some show their own ads or data questions inside the game frame.',
                'The first age labels come from each game’s title, description and category. If a game does not suit children, tell us and we will look again.',
            ],
            link: ['mailto:admin@game9k.com?subject=Game%20not%20suitable%20for%20children', 'Report a game'],
        },
    ],
};

/** `verifiedGames`: games an expert panel verified (S7, doc 20 §4); the line changes from 10 up. `games`: games on the shelves now. `library`: every game that opens. */
export function ParentsPage({ verifiedGames = 0, games, library }: { verifiedGames?: number; games: number; library: number }) {
    const { locale } = useLanguage();
    const lang = locale.startsWith('vi') ? 'vi' : 'en';
    const c = lang === 'vi' ? vi : en;
    const say = (line: string) =>
        catalogueLine(line, lang, verifiedGames).replace('{games}', figure(library, lang)).replace('{shelf}', figure(overFigure(games), lang));
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <div className="container mx-auto max-w-3xl px-4 py-6">
                <h1 className="text-2xl font-bold text-color_text sm:text-4xl">{c.title}</h1>
                <p className="mt-3 text-lg text-color_text_sec">{c.lead}</p>

                <section aria-labelledby="pa-start" className="mt-8 rounded-lg border border-border_detail bg-color_sec p-5">
                    <h2 id="pa-start" className="text-xl font-semibold text-color_text">{c.startTitle}</h2>
                    <ol className="mt-4 space-y-4">
                        {c.start.map(([step, why], i) => (
                            <li key={step} className="flex gap-4">
                                <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-color_accent font-semibold text-white dark:text-background">{i + 1}</span>
                                <div>
                                    <p className="font-medium text-color_text">{step}</p>
                                    <p className="text-sm text-color_text_sec">{why}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                    <Link href="/family" className="mt-5 inline-block rounded-lg bg-color_accent px-5 py-3 font-semibold text-white dark:text-background hover:opacity-90">{c.startButton}</Link>
                </section>

                {c.sections.map((s) => (
                    <section key={s.title} className="mt-10">
                        <h2 className="text-xl font-semibold text-color_text">{s.title}</h2>
                        <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-color_text">
                            {s.lines.map((line) => (
                                <li key={line}>{say(line)}</li>
                            ))}
                        </ul>
                        {'link' in s && s.link ? (
                            <a href={s.link[0]} className="mt-3 inline-flex min-h-11 items-center font-medium text-color_accent hover:underline">{s.link[1]}</a>
                        ) : null}
                    </section>
                ))}
            </div>
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
