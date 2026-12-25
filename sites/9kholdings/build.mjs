/**
 * Dựng trang 9kholdings.com ở 12 ngôn ngữ: public/index.html (tiếng Việt), public/<mã>/index.html, và sitemap.xml.
 *
 *   node sites/9kholdings/build.mjs            ghi mọi trang
 *   node sites/9kholdings/build.mjs --check    báo lỗi nếu trang cũ hơn build.mjs hay copy/
 *
 * Sửa chữ ở copy/<mã>.mjs, không sửa thẳng file .html. JavaScript duy nhất là assets/contact.js (hai form liên hệ); thiếu nó trang vẫn đủ, nút email thay cho form.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const TODO = '[chủ dự án điền]';

// ── Chủ dự án điền ở đây ────────────────────────────────────────────────────
/** Email chung của trang, hiện khi không có JavaScript hoặc form gửi lỗi. Form tự gửi qua game9k.com (src/lib/holdings-contact/). Không ghi email cá nhân ở đây. */
const EMAIL = { investors: 'admin@game9k.com', reviewers: 'admin@game9k.com' };
/** Dòng pháp nhân ở chân trang (tên đầy đủ, bang đăng ký, địa chỉ). Pháp nhân ở Mỹ (chủ dự án, 23/12/2026); chờ tên chính xác. Để trống thì trang không hiện dòng này. */
const LEGAL = { vi: '', en: '' };
// ────────────────────────────────────────────────────────────────────────────

const SITE = 'https://9kholdings.com';
const LANGS = {
    vi: 'Tiếng Việt', en: 'English', zh: '中文', es: 'Español', hi: 'हिन्दी', ar: 'العربية',
    fr: 'Français', pt: 'Português', ru: 'Русский', ja: '日本語', ko: '한국어', it: 'Italiano',
};
const OG_LOCALE = { vi: 'vi_VN', en: 'en_US', zh: 'zh_CN', es: 'es_ES', hi: 'hi_IN', ar: 'ar_AR', fr: 'fr_FR', pt: 'pt_BR', ru: 'ru_RU', ja: 'ja_JP', ko: 'ko_KR', it: 'it_IT' };
/** Ảnh chia sẻ có chữ riêng; ngôn ngữ khác dùng bản tiếng Anh (og.cjs). */
const OG_OWN = ['vi', 'en', 'es', 'fr', 'pt', 'it'];
/** Nhóm và đường dẫn, cùng thứ tự với `games` trong copy/. */
const GAMES = [['body', 'heart-beat'], ['body', 'meal-journey'], ['body', 'nerve-path'], ['body', 'immune-team'], ['body', 'cell-patrol'], ['body', 'organ-tank'], ['life', 'pond-drop'], ['life', 'leaf-cell'], ['life', 'pea-garden'], ['life', 'rice-field'], ['chem', 'molecule-lab'], ['chem', 'carbon-chain']];
const IDS = { vi: ['san-pham', 'kiem-chung', 'nha-dau-tu', 'studio', 'tien-si'], other: ['product', 'fact-checks', 'investors', 'studios', 'reviewers'] };
const SOURCES = [['Semrush', 'https://www.semrush.com/website/poki.com/overview/'], ['Semrush', 'https://www.semrush.com/website/crazygames.com/overview/'], ['UNICEF', 'https://www.unicef.org/innocenti/media/4181/file/DH-Viet-Nam-Report-2022.pdf']];
const T = Object.fromEntries(await Promise.all(Object.keys(LANGS).map(async (l) => [l, (await import(`./copy/${l}.mjs`)).default])));
const base = (l) => (l === 'vi' ? '/' : `/${l}/`);

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Huy hiệu 9K lấy từ logo Game9K đã duyệt, đứng cạnh chữ "Holdings". Chưa có logo riêng của 9K Holdings. */
const logo = fs.readFileSync(path.join(here, 'public/assets/game9k-logo.svg'), 'utf8');
const badge = [...logo.matchAll(/<path [^>]*\/>/g)].slice(1).map((m) => m[0]).join('');
const brand = `<svg viewBox="246 0 212 112" aria-hidden="true">${badge}</svg>`;

const mail = (to, subject, label, cls) => to === TODO
    ? `<a class="btn ${cls}" href="mailto:?subject=${encodeURIComponent(subject)}">${esc(label)}: ${TODO}</a>`
    : `<a class="btn ${cls}" href="mailto:${esc(to)}?subject=${encodeURIComponent(subject)}">${esc(label)}: <span dir="ltr">${esc(to)}</span></a>`;

/** Nút email cho lúc không có JavaScript, và form ẩn mà contact.js bật lên. Độ dài khớp HOLDINGS_MAX, ô bẫy khớp HOLDINGS_TRAP (src/lib/holdings-contact/handle.ts). */
const contact = (topic, to, subject, label, cls, f) => `<p class="btns">${mail(to, subject, label, cls)}</p>
<form class="contact" data-topic="${topic}" ${['sending', 'done', 'check', 'fail'].map((k) => `data-${k}="${esc(f[k])}"`).join(' ')} aria-label="${esc(label)}" hidden>
<h3>${esc(label)}</h3>
<div class="row"><label>${esc(f.name)}<input name="name" autocomplete="name" maxlength="100" required></label>
<label>${esc(f.email)}<input name="email" type="email" autocomplete="email" maxlength="254" dir="ltr" required></label></div>
<label>${esc(f.message)}<textarea name="message" rows="4" maxlength="4000" required></textarea></label>
<input class="trap" name="g9k_leave_empty" tabindex="-1" autocomplete="off" aria-hidden="true">
<p class="small">${esc(f.privacy)}</p>
<button class="btn ${cls}" type="submit">${esc(f.send)}</button>
<p role="status"></p>
</form>`;

function page(lang) {
    const t = T[lang];
    const url = SITE + base(lang);
    const game9k = lang === 'vi' ? 'https://game9k.com' : `https://game9k.com/${lang}`;
    const ids = IDS[lang] ?? IDS.other;
    const [prod, chk, inv, st, ph] = ids;
    const navLinks = t.nav.map((label, i) => `<a href="#${ids[i]}">${esc(label)}</a>`);
    const langLinks = Object.entries(LANGS).map(([l, name]) => `<li><a href="${base(l)}" hreflang="${l}" lang="${l}" dir="auto"${l === lang ? ' aria-current="true"' : ''}>${name}</a></li>`).join('');
    const og = `/assets/og-${OG_OWN.includes(lang) ? lang : 'en'}.jpg`;
    const shot = lang === 'vi' ? 'vi' : 'en';
    const footLinks = [game9k, `${game9k}/press`, `${game9k}/studio`, '/assets/fonts/OFL.txt'];
    const legal = LEGAL[lang] || LEGAL.en;
    const games = (g, cls) => `<ul class="games ${cls}">${GAMES.map(([k, slug], i) => [k, slug, t.games[i]]).filter((x) => x[0] === g).map(([, slug, name]) =>
        `<li><a href="${game9k}/play/g9k-${slug}"><img src="/assets/games/${slug}.webp" width="480" height="360" alt="" loading="lazy" decoding="async"><span>${esc(name)}</span></a></li>`).join('')}</ul>`;
    const ticks = (a) => `<ul class="ticks">${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    const cards = (a) => `<div class="state">${a.map(([h, li]) => `<section><h3>${esc(h)}</h3><ul>${li.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>`).join('')}</div>`;
    const pairs = (a, [l, r]) => `<div class="pairs">${a.map(([p, q]) => `<div><h3><small>${esc(l)}</small>${esc(p)}</h3><p><small>${esc(r)}</small>${esc(q)}</p></div>`).join('')}</div>`;
    const counts = [69, 12, 7, 5];
    return `<!doctype html>
<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.desc)}">
<link rel="canonical" href="${url}">
${Object.keys(LANGS).map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE}${base(l)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="9K Holdings">
<meta property="og:locale" content="${OG_LOCALE[lang]}">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(t.h1)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1d4ed8">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/be-vietnam-pro-latin-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v=2">
<script src="/assets/contact.js" defer></script>
</head>
<body>
<a class="skip" href="#main">${esc(t.skip)}</a>
<header>
<a class="brand" href="${base(lang)}">${brand}Holdings</a>
<nav aria-label="${esc(t.menu)}">${navLinks.join('')}</nav>
<details class="langs"><summary aria-label="${esc(t.langs)}: ${LANGS[lang]}">${LANGS[lang]}</summary><ul>${langLinks}</ul></details>
<details class="menu"><summary>${esc(t.menu)}</summary><ul>${navLinks.map((a) => `<li>${a}</li>`).join('')}</ul></details>
</header>
<main id="main">
<section class="band two hero">
<div><h1>${esc(t.h1)}</h1><p class="lead">${esc(t.lead)}</p>
<p class="btns"><a class="btn white" href="${game9k}">${esc(t.cta1)}</a><a class="btn ghost" href="#${inv}">${esc(t.cta2)}</a></p></div>
<div class="shot"><img class="game" src="/assets/hero-${shot}.webp" srcset="/assets/hero-${shot}-720.webp 720w, /assets/hero-${shot}.webp 1200w" sizes="(min-width:1000px) 640px, 92vw" width="1200" height="750" alt="${esc(t.shot)}" fetchpriority="high"><img class="chip" src="/assets/chip-wave.svg" width="400" height="400" alt="Chip"></div>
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
<section class="band invest" id="${inv}"><h2>${esc(t.invH)}</h2><p class="lead">${esc(t.invP)}</p>
<div class="facts">${t.facts.map(([n, l], i) => [n, l, ...SOURCES[i]]).map(([n, l, s, h]) => `<div><b>${esc(n)}</b><p>${esc(l)}</p><a href="${h}" rel="noopener">${esc(s)}</a></div>`).join('')}</div><p class="small">${esc(t.factsNote)}</p></section>
<section class="band"><h2>${esc(t.probH)}</h2>${pairs(t.prob, t.probL)}</section>
<section class="band check"><h2>${esc(t.advH)}</h2><p class="lead">${esc(t.advP)}</p>
<table><thead><tr>${t.cols.map((c, i) => i ? `<th scope="col"${i === 3 ? ' class="us"' : ''}>${esc(c)}</th>` : '<td></td>').join('')}</tr></thead>
<tbody>${t.rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map((c, i) => `<td data-l="${esc(t.cols[i + 1])}"${i === 2 ? ' class="us"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>
<p class="small">${esc(t.advNote)}</p></section>
<section class="band"><h2>${esc(t.bizH)}</h2><p class="lead">${esc(t.bizP)}</p>${cards(t.biz)}</section>
<section class="band invest"><h2>${esc(t.mapH)}</h2><p class="lead"><strong>${esc(t.mapP)}</strong></p>${cards(t.state)}
<p class="btns"><a class="btn ghost" href="${game9k}/roadmap">${esc(t.mapLink)}</a></p></section>
<section class="band"><h2>${esc(t.riskH)}</h2><p class="lead">${esc(t.riskP)}</p>
<dl class="risks">${t.risks.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></section>
<section class="band two check"><h2>${esc(t.ruleH)}</h2><div class="card">${ticks(t.rules)}</div></section>
<section class="band invest ask">${contact('investor', EMAIL.investors, t.invSub, t.invBtn, 'white', t.form)}<p class="small">${esc(t.offer)}</p></section>
<section class="band two"><div><h2>${esc(t.chipH)}</h2><p class="lead">${esc(t.chipP)}</p></div><img class="pic" src="/assets/chip-in-ship.svg" width="400" height="400" alt="Chip, 9KShip" loading="lazy"></section>
<section class="band two check" id="${st}"><div><h2>${esc(t.stH)}</h2><p class="lead">${esc(t.stP)}</p></div><div class="card">${ticks(t.st)}<p class="btns"><a class="btn blue" href="${game9k}/studio/submit">${esc(t.stBtn)}</a></p></div></section>
<section class="band two phd" id="${ph}"><div><h2>${esc(t.phH)}</h2><p class="lead">${esc(t.phP)}</p>${ticks(t.ph)}${contact('reviewer', EMAIL.reviewers, t.phSub, t.phBtn, 'blue', t.form)}</div><img class="pic" src="/assets/chip-think.svg" width="400" height="400" alt="" loading="lazy"></section>
</main>
<footer class="band"><p><strong>${esc(t.foot)}</strong></p>${legal ? `<p>${esc(legal)}</p>` : ''}
<ul>${t.links.map((l, i) => `<li><a href="${footLinks[i]}">${esc(l)}</a></li>`).join('')}</ul><ul aria-label="${esc(t.langs)}">${langLinks}</ul><p>© 2026 9K Holdings. ${esc(t.footNote)}</p></footer>
</body>
</html>
`;
}

const files = Object.fromEntries(Object.keys(LANGS).map((l) => [l === 'vi' ? 'index.html' : `${l}/index.html`, page(l)]));
files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.keys(LANGS).map((l) => `<url><loc>${SITE}${base(l)}</loc></url>`).join('\n')}
</urlset>
`;
const stale = [];
for (const [name, text] of Object.entries(files)) {
    const file = path.join(here, 'public', name);
    if (!process.argv.includes('--check')) {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, text);
    } else if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== text) stale.push(name);
}
if (stale.length) { console.error(`Trang cũ: ${stale.join(', ')}. Chạy node sites/9kholdings/build.mjs`); process.exit(1); }
if (Object.values(EMAIL).includes(TODO)) console.warn('Còn email chưa điền trong build.mjs (EMAIL). Dockerfile sẽ từ chối đóng gói.');
