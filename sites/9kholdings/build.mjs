/**
 * Dựng trang 9kholdings.com: public/index.html (tiếng Việt) và public/en/index.html (English).
 *
 *   node sites/9kholdings/build.mjs            ghi hai trang
 *   node sites/9kholdings/build.mjs --check    báo lỗi nếu hai trang cũ hơn file này
 *
 * Sửa chữ ở đây, không sửa thẳng file .html. Hai trang không có JavaScript.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const TODO = '[chủ dự án điền]';

// ── Chủ dự án điền ở đây ────────────────────────────────────────────────────
/** Email nhận thư. Còn TODO thì Dockerfile từ chối đóng gói, nên ô trống không lên trang thật. */
const EMAIL = { investors: TODO, reviewers: TODO };
/** Dòng pháp nhân ở chân trang (tên đầy đủ, bang đăng ký, địa chỉ). Pháp nhân ở Mỹ (chủ dự án, 23/12/2026); chờ tên chính xác. Để trống thì trang không hiện dòng này. */
const LEGAL = { vi: '', en: '' };
// ────────────────────────────────────────────────────────────────────────────

const SITE = 'https://9kholdings.com';
const GAMES = [
    ['body', 'heart-beat', 'Chip Hoà Cùng Nhịp Đập', 'Chip in Rhythm with the Heart'],
    ['body', 'meal-journey', 'Chip Du Lịch Trong Bụng', 'Chip Travels Through the Gut'],
    ['body', 'nerve-path', 'Chip Nối Đường Thần Kinh', 'Chip Connects the Nerves'],
    ['body', 'immune-team', 'Chip Và Đội Bạch Cầu', 'Chip and the White Blood Cells'],
    ['body', 'cell-patrol', 'Chip Tuần Tra Tế Bào', 'Chip on Cell Patrol'],
    ['body', 'organ-tank', 'Chip Và Xe Tăng Tí Hon', 'Chip and the Tiny Tank'],
    ['life', 'pond-drop', 'Chip Soi Giọt Nước Màu', 'Chip Explores a Drop of Water'],
    ['life', 'leaf-cell', 'Chip Thăm Tế Bào Lá', 'Chip Visits a Leaf Cell'],
    ['life', 'pea-garden', 'Chip Trồng Vườn Đậu', 'Chip Grows a Pea Garden'],
    ['life', 'rice-field', 'Chip Chăm Ruộng Lúa', 'Chip Tends a Rice Field'],
    ['chem', 'molecule-lab', 'Chip Ghép Phân Tử', 'Chip Builds Molecules'],
    ['chem', 'carbon-chain', 'Chip Nối Mạch Carbon', 'Chip Links Carbon Chains'],
];

const T = {
    vi: {
        title: '9K Holdings: công ty mẹ của Game9K',
        desc: '9K Holdings xây Game9K, cổng game miễn phí cho người Việt, có 12 game về cơ thể người, sinh học và hoá học. Kiến thức trong game được ghi nguồn để tiến sĩ kiểm và ký.',
        skip: 'Tới nội dung chính', menu: 'Menu', other: 'English', otherHref: '/en/', play: 'https://game9k.com', p: 'https://game9k.com',
        nav: [['san-pham', 'Sản phẩm'], ['kiem-chung', 'Kiểm chứng'], ['nha-dau-tu', 'Nhà đầu tư'], ['studio', 'Studio'], ['tien-si', 'Tiến sĩ']],
        h1: 'Chơi vui, và hiểu đúng thế giới',
        lead: '9K Holdings là công ty mẹ của Game9K, cổng game miễn phí cho người Việt. Chúng tôi làm game về trái tim, tế bào, phân tử, rồi ghi nguồn kiến thức để tiến sĩ kiểm và ký.',
        cta1: 'Chơi thử Game9K', cta2: 'Dành cho nhà đầu tư',
        shot: 'Màn chơi Chip Hoà Cùng Nhịp Đập: tim và phổi đưa hồng cầu tới não, ruột, cơ bắp và da',
        nums: [['Hơn 1.970', 'game đã tuyển chọn'], ['12', 'game khoa học tự làm'], ['12', 'ngôn ngữ giao diện'], ['0 đồng', 'để chơi mọi game']],
        numsNote: 'Kho game đếm ngày 20/12/2026. Số game khoa học kiểm trên game9k.com ngày 23/12/2026.',
        prodH: 'Game9K: mở trình duyệt là chơi',
        prodP: 'Không cài đặt, không bắt đăng ký trước. Chơi một mình, cùng bạn bè hay cả nhà. Dưới đây là 12 game khoa học đang chạy, chạm vào để chơi.',
        groups: { body: 'Cơ thể người', life: 'Sinh học', chem: 'Hoá học' },
        gamesNote: 'Các game này dùng mô hình đơn giản để dễ chơi và không thay lời khuyên của bác sĩ. Kiến thức trong game đang chờ tiến sĩ kiểm.',
        chipH: 'Chip đi cùng mọi hành trình',
        chipP: 'Chip là chú cáo hoa tiêu của Game9K. Chip nhảy vào dòng máu, lái tàu qua Hệ Mặt Trời, trồng đậu, chăm lúa. Một nhân vật quen giúp người chơi đi từ game này sang game khác mà không thấy lạ.',
        misH: 'Chung tay chăm sóc thế giới con người được trao tặng, và thương yêu nhau.',
        misP: 'Đó là sứ mệnh của Game9K. Chơi để hiểu thế giới, sống để thương nhau.',
        chkH: 'Một game nói về trái tim thì phải nói đúng',
        chkP: 'Chúng tôi đã xây quy trình để tiến sĩ kiểm kiến thức trong game và ký tên chịu trách nhiệm.',
        steps: [['Ghi nguồn', 'Mỗi câu kiến thức trong game được ghi lại kèm bài báo, sách giáo khoa hay cơ sở dữ liệu.'], ['Tiến sĩ đối chiếu', 'Người đúng chuyên môn kiểm từng câu và có toàn quyền nói “không đạt”.'], ['Ký cho đúng một bản', 'Nhãn “Đã kiểm chứng kiến thức” chỉ dành cho bản game đã xem.'], ['Game đổi thì nhãn tắt', 'Nhãn chỉ hiện lại khi tiến sĩ kiểm bản mới.']],
        barH: 'Chúng tôi tự soi lỗi trước',
        barP: '93 câu trong game Chip Soi Giọt Nước Màu, bản tự rà soát ngày 22/12/2026',
        bar: ['Đúng', 'Đúng, nên nói rõ hơn', 'Sai, đã sửa hết', 'Chưa đủ nguồn'],
        barNote: 'Đây là rà soát nội bộ có AI hỗ trợ, không phải chữ ký của tiến sĩ. Đến 23/12/2026 chưa game nào có nhãn.',
        advH: 'Chỗ đứng riêng của Game9K',
        advP: 'Cổng game lớn rất giỏi chọn game vui. Nền tảng giáo dục rất giỏi dạy. Game9K nối hai điều đó cho gia đình Việt.',
        cols: ['', 'Cổng game lớn', 'Nền tảng giáo dục', 'Game9K'],
        rows: [['Vì sao người ta vào', 'Để giải trí', 'Để học', 'Để giải trí, rồi hiểu thêm'], ['Ai kiểm kiến thức', 'Thường không thấy nói tới', 'Một số nơi có chuyên gia', 'Tiến sĩ ký cho từng bản game (chuẩn bị mời)'], ['Người chơi xem được gì', 'Điểm và lượt thích', 'Bài học theo lớp', 'Số câu đã kiểm và danh sách nguồn'], ['Hợp với gia đình Việt', 'Làm cho toàn cầu', 'Phần lớn theo chương trình nước ngoài', 'Tiếng Việt là chính, có nhóm gia đình']],
        advNote: 'Nhận định của 9K Holdings từ các trang công khai, xem ngày 23/12/2026.',
        invH: 'Thị trường đã có. Chúng tôi còn rất sớm.',
        invP: 'Người Việt đã chơi nhiều trên các cổng game web quốc tế. Chúng tôi nói thẳng mình đang ở đâu để bạn dễ quyết định.',
        facts: [['17 triệu', 'lượt truy cập từ Việt Nam vào ba cổng Poki, CrazyGames và Y8 trong tháng 11/2026, theo ước tính', 'Semrush', 'https://www.semrush.com/website/poki.com/overview/'], ['Thứ 3', 'là vị trí ước tính của Việt Nam trong các nguồn truy cập của CrazyGames, sau Mỹ và Ấn Độ, tháng 11/2026', 'Semrush', 'https://www.semrush.com/website/crazygames.com/overview/'], ['49%', 'trẻ 12–17 tuổi có dùng internet ở Việt Nam chơi game trực tuyến ít nhất mỗi tuần, khảo sát 2020–2021', 'UNICEF', 'https://www.unicef.org/innocenti/media/4181/file/DH-Viet-Nam-Report-2022.pdf']],
        factsNote: 'Đây là số của thị trường, không phải số của Game9K.',
        state: [['Đã có', ['Game9K chạy thật tại game9k.com', '12 game khoa học tự làm', 'Quy trình tiến sĩ ký từng bản game', 'Nhóm gia đình, giới hạn giờ chơi']], ['Đang làm', ['Chuẩn bị mời những tiến sĩ đầu tiên', 'Đo tỉ lệ người chơi quay lại', 'Chuẩn bị hồ sơ pháp lý để hỏi luật sư']], ['Chưa có', ['Doanh thu', 'Game có nhãn “Đã kiểm chứng kiến thức”', 'Lượng người chơi lớn']]],
        invBtn: 'Viết cho chúng tôi', invSub: 'Nhà đầu tư quan tâm Game9K',
        stH: 'Studio ở bất cứ nước nào, đưa game của bạn lên kệ',
        stP: 'Game9K nhận game HTML5 từ studio Việt Nam và quốc tế, kể cả bản mẫu đang thử.',
        st: ['Không đòi độc quyền', 'Mỗi game được người thật xem trước khi lên kệ', 'Có số liệu chơi thật để bạn cải thiện game', 'Bị trả về thì được biết rõ vì sao và gửi lại được'],
        stBtn: 'Gửi game', stHref: 'https://game9k.com/studio/submit',
        phH: 'Mời tiến sĩ làm giám khảo khoa học',
        phP: 'Nếu bạn có bằng tiến sĩ về y sinh, sinh học, hoá học, giáo dục hay tâm lý, chúng tôi muốn nhờ bạn chơi thử và chỉ ra chỗ sai.',
        ph: ['Bạn chọn game đúng chuyên môn của mình', 'Danh sách câu và nguồn đã được chuẩn bị sẵn', 'Bạn có toàn quyền nói “không đạt”', 'Chữ ký chỉ gắn với bản game bạn đã xem', 'Trang game chỉ ghi lĩnh vực của bạn, không ghi tên'],
        phBtn: 'Tôi muốn tham gia', phSub: 'Tôi muốn làm giám khảo khoa học cho Game9K',
        foot: '9K Holdings là công ty mẹ của Game9K.', footNote: 'Trang này không dùng cookie và không theo dõi người xem.',
        links: [['Game9K', 'https://game9k.com'], ['Báo chí', 'https://game9k.com/press'], ['Studio', 'https://game9k.com/studio'], ['Giấy phép font', '/assets/fonts/OFL.txt']],
    },
    en: {
        title: '9K Holdings: the parent company of Game9K',
        desc: '9K Holdings builds Game9K, a free game portal for Vietnamese players, with 12 games on the human body, biology and chemistry. Facts are logged with sources for PhDs to check and sign.',
        skip: 'Skip to main content', menu: 'Menu', other: 'Tiếng Việt', otherHref: '/', play: 'https://game9k.com/en', p: 'https://game9k.com/en',
        nav: [['product', 'Product'], ['fact-checks', 'Fact checks'], ['investors', 'Investors'], ['studios', 'Studios'], ['reviewers', 'PhD reviewers']],
        h1: 'Play for fun. Get the world right.',
        lead: '9K Holdings is the parent company of Game9K, a free game portal for Vietnamese players. We make games about hearts, cells and molecules, and log our sources so PhDs can check the facts and sign.',
        cta1: 'Play on Game9K', cta2: 'For investors',
        shot: 'The game Chip in Rhythm with the Heart: heart and lungs send red blood cells to the organs',
        nums: [['1,970+', 'curated games'], ['12', 'science games of our own'], ['12', 'interface languages'], ['Free', 'to play, every game']],
        numsNote: 'Library counted on 20 December 2026. Science games checked on game9k.com on 23 December 2026.',
        prodH: 'Game9K: open a browser and play',
        prodP: 'Nothing to install and no sign-up before you play. Play alone, with friends or with the whole family. These 12 science games are live now. Tap one to play.',
        groups: { body: 'The human body', life: 'Biology', chem: 'Chemistry' },
        gamesNote: 'These games use simple models to stay playable and do not replace medical advice. Their facts are waiting for PhD review.',
        chipH: 'Chip comes along on every trip',
        chipP: 'Chip is the fox who navigates Game9K. Chip dives into the bloodstream, flies through the Solar System, grows peas and tends rice. A familiar face helps players move from one game to the next.',
        misH: 'Together, take care of the world people have been given, and love each other.',
        misP: 'That is the mission of Game9K. Play to understand the world, live to care for each other.',
        chkH: 'A game about the heart has to get the heart right',
        chkP: 'We have built a process for PhDs to check the facts in a game and sign for them.',
        steps: [['Log the source', 'Every fact in a game is recorded with a paper, textbook or database behind it.'], ['A PhD checks it', 'Someone in the field reviews each statement and is free to say no.'], ['Sign one exact build', 'The “Fact-checked” label covers only the build that was reviewed.'], ['Change the game, lose the label', 'It returns only after a PhD checks the new build.']],
        barH: 'We look for our own mistakes first',
        barP: '93 statements in Chip Explores a Drop of Water, internal review of 22 December 2026',
        bar: ['Correct', 'Correct, could be clearer', 'Wrong, all fixed', 'Not enough sources'],
        barNote: 'This was an internal review assisted by AI, not a PhD signature. As of 23 December 2026 no game carries the label yet.',
        advH: 'Where Game9K stands',
        advP: 'Large portals are great at picking fun games. Education platforms are great at teaching. Game9K joins the two for Vietnamese families.',
        cols: ['', 'Large game portals', 'Education platforms', 'Game9K'],
        rows: [['Why people come', 'To have fun', 'To learn', 'To have fun, then understand more'], ['Who checks the facts', 'Usually not stated', 'Experts, on some platforms', 'A PhD signs each build (invitations coming)'], ['What players can see', 'Scores and likes', 'Lessons by grade', 'Number of facts checked and the sources'], ['Fit for Vietnamese families', 'Built for a global audience', 'Mostly foreign curricula', 'Vietnamese first, with family groups']],
        advNote: 'The view of 9K Holdings, based on public pages seen on 23 December 2026.',
        invH: 'The market is here. We are very early.',
        invP: 'People in Vietnam already play a lot on international web game portals. We say plainly where we stand, so you can decide.',
        facts: [['17 million', 'estimated visits from Vietnam to Poki, CrazyGames and Y8 in November 2026', 'Semrush', 'https://www.semrush.com/website/poki.com/overview/'], ['3rd', 'is Vietnam’s estimated rank among CrazyGames’ sources of traffic, after the US and India, November 2026', 'Semrush', 'https://www.semrush.com/website/crazygames.com/overview/'], ['49%', 'of internet-using children aged 12–17 in Vietnam play online games at least weekly, 2020–2021 survey', 'UNICEF', 'https://www.unicef.org/innocenti/media/4181/file/DH-Viet-Nam-Report-2022.pdf']],
        factsNote: 'These figures describe the market, not Game9K.',
        state: [['In place', ['Game9K, live at game9k.com', '12 science games of our own', 'A process for PhDs to sign each build', 'Family groups and play-time limits']], ['In progress', ['Preparing to invite the first PhDs', 'Measuring how many players return', 'Preparing our legal questions for counsel']], ['Not yet', ['Revenue', 'A game with the “Fact-checked” label', 'A large player base']]],
        invBtn: 'Write to us', invSub: 'Investor interest in Game9K',
        stH: 'Studios anywhere, put your game on our shelf',
        stP: 'Game9K accepts HTML5 games from studios in Vietnam and abroad, including playable prototypes.',
        st: ['No exclusivity', 'A person looks at every game before it goes live', 'Real play data to improve your game', 'If a game is sent back, you learn why and can resubmit'],
        stBtn: 'Submit a game', stHref: 'https://game9k.com/en/studio/submit',
        phH: 'PhDs, be our science reviewers',
        phP: 'If you hold a PhD in biomedicine, biology, chemistry, education or psychology, we would like you to play and tell us what is wrong.',
        ph: ['You choose games in your own field', 'The statements and sources are prepared for you', 'You are free to say no', 'Your signature covers only the build you reviewed', 'The game page shows your field, not your name'],
        phBtn: 'I would like to join', phSub: 'I would like to review science in Game9K games',
        foot: '9K Holdings is the parent company of Game9K.', footNote: 'This page uses no cookies and does not track visitors.',
        links: [['Game9K', 'https://game9k.com/en'], ['Press', 'https://game9k.com/en/press'], ['Studio', 'https://game9k.com/en/studio'], ['Font licence', '/assets/fonts/OFL.txt']],
    },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Huy hiệu 9K lấy từ logo Game9K đã duyệt, đứng cạnh chữ "Holdings". Chưa có logo riêng của 9K Holdings. */
const logo = fs.readFileSync(path.join(here, 'public/assets/game9k-logo.svg'), 'utf8');
const badge = [...logo.matchAll(/<path [^>]*\/>/g)].slice(1).map((m) => m[0]).join('');
const brand = `<svg viewBox="246 0 212 112" aria-hidden="true">${badge}</svg>`;

const mail = (to, subject, label, cls) => to === TODO
    ? `<a class="btn ${cls}" href="mailto:?subject=${encodeURIComponent(subject)}">${esc(label)}: ${TODO}</a>`
    : `<a class="btn ${cls}" href="mailto:${esc(to)}?subject=${encodeURIComponent(subject)}">${esc(label)}</a>`;

function page(lang) {
    const t = T[lang];
    const url = lang === 'vi' ? `${SITE}/` : `${SITE}/en/`;
    const [prod, chk, inv, st, ph] = t.nav.map(([id]) => id);
    const navLinks = t.nav.map(([id, label]) => `<a href="#${id}">${esc(label)}</a>`);
    const games = (g, cls) => `<ul class="games ${cls}">${GAMES.filter((x) => x[0] === g).map(([, slug, vi, en]) =>
        `<li><a href="${t.p}/play/g9k-${slug}"><img src="/assets/games/${slug}.webp" width="480" height="360" alt="" loading="lazy" decoding="async"><span>${esc(lang === 'vi' ? vi : en)}</span></a></li>`).join('')}</ul>`;
    const ticks = (a) => `<ul class="ticks">${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    const counts = [69, 12, 7, 5];
    return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.desc)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="vi" href="${SITE}/">
<link rel="alternate" hreflang="en" href="${SITE}/en/">
<link rel="alternate" hreflang="x-default" href="${SITE}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="9K Holdings">
<meta property="og:locale" content="${lang === 'vi' ? 'vi_VN' : 'en_US'}">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/assets/og-${lang}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(t.h1)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1d4ed8">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/be-vietnam-pro-latin-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css">
</head>
<body>
<a class="skip" href="#main">${esc(t.skip)}</a>
<header>
<a class="brand" href="${t.otherHref === '/' ? '/en/' : '/'}">${brand}Holdings</a>
<nav aria-label="${esc(t.menu)}">${navLinks.join('')}</nav>
<a class="lang" href="${t.otherHref}" hreflang="${lang === 'vi' ? 'en' : 'vi'}" lang="${lang === 'vi' ? 'en' : 'vi'}">${t.other}</a>
<details><summary>${esc(t.menu)}</summary><ul>${navLinks.map((a) => `<li>${a}</li>`).join('')}</ul></details>
</header>
<main id="main">
<section class="band two hero">
<div><h1>${esc(t.h1)}</h1><p class="lead">${esc(t.lead)}</p>
<p class="btns"><a class="btn white" href="${t.play}">${esc(t.cta1)}</a><a class="btn ghost" href="#${inv}">${esc(t.cta2)}</a></p></div>
<div class="shot"><img class="game" src="/assets/hero-${lang}.webp" srcset="/assets/hero-${lang}-720.webp 720w, /assets/hero-${lang}.webp 1200w" sizes="(min-width:1000px) 640px, 92vw" width="1200" height="750" alt="${esc(t.shot)}" fetchpriority="high"><img class="chip" src="/assets/chip-wave.svg" width="400" height="400" alt="Chip"></div>
</section>
<section class="band nums"><dl>${t.nums.map(([n, l]) => `<div><dt>${esc(l)}</dt><dd>${esc(n)}</dd></div>`).join('')}</dl><p class="small">${esc(t.numsNote)}</p></section>
<section class="band" id="${prod}"><h2>${esc(t.prodH)}</h2><p class="lead">${esc(t.prodP)}</p>
<h3 class="group">${esc(t.groups.body)}</h3>${games('body', 'six')}
<div class="pair"><div><h3 class="group">${esc(t.groups.life)}</h3>${games('life', '')}</div><div><h3 class="group">${esc(t.groups.chem)}</h3>${games('chem', 'k2')}</div></div>
<p class="small">${esc(t.gamesNote)}</p></section>
<section class="band mission"><h2>${esc(t.misH)}</h2><p class="lead">${esc(t.misP)}</p><div class="wide"><img src="/assets/chip-family.svg" width="1600" height="560" alt="" loading="lazy"></div></section>
<section class="band two check" id="${chk}"><div><h2>${esc(t.chkH)}</h2><p class="lead">${esc(t.chkP)}</p>
<ol class="steps">${t.steps.map(([a, b]) => `<li><div><h3>${esc(a)}</h3><p>${esc(b)}</p></div></li>`).join('')}</ol></div>
<figure class="card"><h3>${esc(t.barH)}</h3><p>${esc(t.barP)}</p>
<div class="bar" aria-hidden="true">${counts.map((_, i) => `<i class="c${i + 1} w${i + 1}"></i>`).join('')}</div>
<ul class="key">${counts.map((n, i) => `<li><i class="c${i + 1}"></i>${esc(t.bar[i])}<b>${n}</b></li>`).join('')}</ul>
<p class="small">${esc(t.barNote)}</p></figure></section>
<section class="band"><h2>${esc(t.advH)}</h2><p class="lead">${esc(t.advP)}</p>
<table><thead><tr>${t.cols.map((c, i) => i ? `<th scope="col"${i === 3 ? ' class="us"' : ''}>${esc(c)}</th>` : '<td></td>').join('')}</tr></thead>
<tbody>${t.rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map((c, i) => `<td data-l="${esc(t.cols[i + 1])}"${i === 2 ? ' class="us"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>
<p class="small">${esc(t.advNote)}</p></section>
<section class="band invest" id="${inv}"><h2>${esc(t.invH)}</h2><p class="lead">${esc(t.invP)}</p>
<div class="facts">${t.facts.map(([n, l, s, h]) => `<div><b>${esc(n)}</b><p>${esc(l)}</p><a href="${h}" rel="noopener">${esc(s)}</a></div>`).join('')}</div><p class="small">${esc(t.factsNote)}</p>
<div class="state">${t.state.map(([h, a]) => `<section><h3>${esc(h)}</h3><ul>${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>`).join('')}</div>
<p class="btns">${mail(EMAIL.investors, t.invSub, t.invBtn, 'white')}</p></section>
<section class="band two"><div><h2>${esc(t.chipH)}</h2><p class="lead">${esc(t.chipP)}</p></div><img class="pic" src="/assets/chip-in-ship.svg" width="400" height="400" alt="Chip, 9KShip" loading="lazy"></section>
<section class="band two check" id="${st}"><div><h2>${esc(t.stH)}</h2><p class="lead">${esc(t.stP)}</p></div><div class="card">${ticks(t.st)}<p class="btns"><a class="btn blue" href="${t.stHref}">${esc(t.stBtn)}</a></p></div></section>
<section class="band two phd" id="${ph}"><div><h2>${esc(t.phH)}</h2><p class="lead">${esc(t.phP)}</p>${ticks(t.ph)}<p class="btns">${mail(EMAIL.reviewers, t.phSub, t.phBtn, 'blue')}</p></div><img class="pic" src="/assets/chip-think.svg" width="400" height="400" alt="" loading="lazy"></section>
</main>
<footer class="band"><p><strong>${esc(t.foot)}</strong></p>${LEGAL[lang] ? `<p>${esc(LEGAL[lang])}</p>` : ''}
<ul>${t.links.map(([l, h]) => `<li><a href="${h}">${esc(l)}</a></li>`).join('')}</ul><p>© 2026 9K Holdings. ${esc(t.footNote)}</p></footer>
</body>
</html>
`;
}

const out = { vi: 'public/index.html', en: 'public/en/index.html' };
let stale = false;
for (const lang of ['vi', 'en']) {
    const file = path.join(here, out[lang]);
    const html = page(lang);
    if (process.argv.includes('--check')) stale ||= !fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== html;
    else fs.writeFileSync(file, html);
}
if (stale) { console.error('Trang cũ hơn build.mjs: chạy node sites/9kholdings/build.mjs'); process.exit(1); }
if (Object.values(EMAIL).includes(TODO)) console.warn('Còn email chưa điền trong build.mjs (EMAIL). Dockerfile sẽ từ chối đóng gói.');
