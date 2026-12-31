/**
 * Guide videos on a game's page (docs/nghiep-vu/159-video-huong-dan.md): which links are taken, which videos may be
 * shown and to whom, and that nothing is asked of YouTube before a press. The database's part is tested in
 * tools/db-test/guide-videos.test.sql.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { localeCodes } from '../../src/constants/locales';
import { CLIP_HOST, GUIDE_CLIPS, clipsOf } from '../../src/data/guide-clips';
import { ownGames } from '../../src/data/own-games';
import { guideCopy } from '../../src/lib/guide-videos/copy';
import { MAX_SECONDS, PER_DAY, PER_GAME, REPORT_REASONS, TOPICS, embedUrl, judge, mayWatchYouTube, parseAdminChange, parseGuide, parseReason, seconds, videoIdOf } from '../../src/lib/guide-videos/rules';
import { CSP_SOURCES } from '../../src/lib/security/csp';

const read = (p: string) => readFileSync(p, 'utf8');
const ID = 'dQw4w9WgXcQ';

test('only a link to one YouTube video is taken, and only its 11 characters are kept', () => {
    for (const ok of [
        `https://www.youtube.com/watch?v=${ID}`, `https://youtube.com/watch?list=PL1&v=${ID}&t=30s`, `http://m.youtube.com/watch?v=${ID}`, `https://youtu.be/${ID}?si=abc`, `youtu.be/${ID}`,
        ` https://www.youtube.com/shorts/${ID} `, `https://www.youtube.com/live/${ID}?feature=share`, `https://www.youtube-nocookie.com/embed/${ID}`,
    ]) assert.equal(videoIdOf(ok), ID, ok);
    for (const bad of [
        null, 5, '', 'abc', ID, `https://youtube.com.evil.com/watch?v=${ID}`, `https://evil.com/youtu.be/${ID}`, `https://notyoutube.com/watch?v=${ID}`, `https://youtube.com@evil.com/watch?v=${ID}`, `https://www.youtube.com/@kenh`,
        'https://www.youtube.com/watch?v=short', `https://www.youtube.com/watch?v=${ID}x`, `https://www.youtube.com/playlist?list=${ID}`, `javascript:alert('${ID}')`, `https://www.youtube.com/watch?v="><script>`, `https://youtu.be/${ID}`.padEnd(400, 'x'),
    ]) assert.equal(videoIdOf(bad), null, String(bad));
    assert.match(embedUrl(ID, 'vi'), /^https:\/\/www\.youtube-nocookie\.com\/embed\/dQw4w9WgXcQ\?/);
});

test('a request names a game, a link and one of four topics; words and sender are never read from it', () => {
    const url = `https://youtu.be/${ID}`;
    assert.deepEqual(parseGuide({ game: 'chess-3d', url, topic: 'HARD', userId: 'x', status: 'APPROVED', title: 'mua ngay' }), { slug: 'chess-3d', videoId: ID, topic: 'HARD' });
    assert.equal(parseGuide({ game: 'chess-3d', url: 'https://vimeo.com/1', topic: 'HARD' }), 'link');
    for (const bad of [null, {}, { game: '../x', url, topic: 'HARD' }, { game: 'chess-3d', url, topic: 'hard' }]) assert.equal(parseGuide(bad), null);
    assert.equal(parseReason({ reason: 'BAD' }), 'BAD');
    assert.equal(parseReason({ reason: 'x' }), null);
    assert.deepEqual(parseAdminChange({ id: '3', status: 'APPROVED' }), { id: '3', status: 'APPROVED' });
    for (const bad of [{ id: '3', status: 'WITHDRAWN' }, { id: 'x', status: 'APPROVED' }, null]) assert.equal(parseAdminChange(bad), null);
});

test('a video is fine only when YouTube says so on every point; anything missing is a no', () => {
    const good = { status: { privacyStatus: 'public', uploadStatus: 'processed', embeddable: true, madeForKids: false }, contentDetails: { duration: 'PT4M10S', contentRating: {} } };
    const with_ = (status: object, contentDetails: object = {}) => judge({ status: { ...good.status, ...status }, contentDetails: { ...good.contentDetails, ...contentDetails } });
    assert.equal(judge(good), 'ok');
    for (const none of [undefined, null, {}, { status: good.status }, { contentDetails: good.contentDetails }]) assert.equal(judge(none), 'gone');
    assert.equal(with_({ privacyStatus: 'unlisted' }), 'gone');
    assert.equal(with_({ uploadStatus: 'rejected' }), 'gone');
    assert.equal(with_({ embeddable: false }), 'blocked');
    assert.equal(with_({}, { regionRestriction: { blocked: ['VN'] } }), 'blocked');
    assert.equal(with_({}, { regionRestriction: { allowed: ['US'] } }), 'blocked');
    assert.equal(with_({ madeForKids: true }), 'kids');
    assert.equal(with_({ madeForKids: undefined }), 'kids');
    assert.equal(with_({}, { contentRating: { ytRating: 'ytAgeRestricted' } }), 'adult');
    assert.equal(with_({}, { duration: 'PT30M' }), 'ok');
    for (const duration of ['PT30M1S', 'PT2H', 'P1DT1S', 'P0D', 'PT0S', undefined]) assert.equal(with_({}, { duration }), 'long', String(duration));
    assert.equal(seconds('PT1H2M3S'), 3723);
    assert.equal(MAX_SECONDS, 1800);
});

test('YouTube is only for people known to be 18 or older; unknown age counts as a child', () => {
    assert.equal(mayWatchYouTube({ minor: false, birthYear: 1990 }, true, null), true);
    assert.equal(mayWatchYouTube({ minor: true, birthYear: 2015 }, true, '18+'), false);
    assert.equal(mayWatchYouTube({ minor: false, birthYear: null }, true, '18+'), false);
    assert.equal(mayWatchYouTube(null, true, '18+'), false);
    assert.equal(mayWatchYouTube(null, false, '18+'), true);
    for (const band of ['under13', '13-15', '16-17', null, undefined]) assert.equal(mayWatchYouTube(null, false, band), false);
});

test('the words are there in 12 languages, with their blanks', () => {
    const vi = guideCopy('vi');
    const blanks = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    for (const code of localeCodes) {
        const c = guideCopy(code);
        for (const key of Object.keys(vi) as Array<keyof typeof vi>) {
            assert.ok(c[key]?.trim(), `${code}.${key}`);
            assert.equal(blanks(c[key]), blanks(vi[key]), `${code}.${key}`);
        }
        for (const t of TOPICS) assert.ok(c[`t_${t}`]);
        for (const r of REPORT_REASONS) assert.ok(c[`r_${r}`]);
        assert.ok(c.hint.includes(String(MAX_SECONDS / 60)), code);
        assert.ok(c.n_rate.includes(String(PER_DAY)), code);
    }
});

test('nothing is asked of YouTube before a press, and no other language goes to the browser', () => {
    const dir = 'src/components/guide-videos/';
    const client = ['guide-videos-view', 'youtube-card', 'guide-sender'].map((f) => read(`${dir}${f}.tsx`));
    for (const s of client) {
        assert.doesNotMatch(s, /ytimg|img\.youtube|iframe_api|dangerouslySetInnerHTML/);
        assert.doesNotMatch(s, /import (?!type)[^;]*guide-videos\/copy'/);
    }
    assert.match(client[1], /\{playing \? \(\s*<iframe/);
    // Shorts links are welcome, and a failed YouTube check says so instead of the generic failure.
    assert.match(client[2], /\{c\.hint\} \{c\.shorts\}/);
    assert.match(client[2], /off: 'youtube', youtube: 'youtube'/);
    assert.ok(guideCopy('vi').n_youtube.includes('YouTube'));
    assert.match(client[0], /preload="none"/);
    assert.doesNotMatch(client[0], /autoPlay/);
    // The guest's age band decides what is drawn; it goes into no request.
    assert.doesNotMatch(client[0], /fetch\(/);
    // Under the frame, in the page's own slot; off without a key.
    assert.match(read('src/app/[lang]/play/[id]/page.tsx'), /<GuideInvite [^>]+\/>\s*\{\/\*[^*]*\*\/\}\s*<GuideVideos /);
    assert.match(read(`${dir}guide-videos.tsx`), /if \(!clips\.length && !open\) return null;/);
});

test('the same block is on the game’s own wiki page (never on a page about something else) and under Chip’s guide article for that game', () => {
    assert.match(
        read('src/app/[lang]/wiki/[category]/[slug]/page.tsx'),
        /page\.category === 'games' && games\[0\] \? <GuideVideos gameSlug=\{games\[0\]\.id\} cover=\{games\[0\]\.image\} path=\{wikiPath\(page\)\} locale=\{locale\} \/>/,
    );
    assert.match(
        read('src/app/[lang]/news/[slug]/page.tsx'),
        /news\.game \? <GuideVideos gameSlug=\{news\.game\} cover=\{newsCover\(news\)\} path=\{newsPath\(news\.slug\)\} locale=\{locale\} \/>/,
    );
});

test('the routes: signed in before anything is read, admins only for the queue, YouTube asked before every yes', () => {
    for (const f of ['src/app/api/guide-videos/route.ts', 'src/app/api/guide-videos/[id]/route.ts', 'src/app/api/guide-videos/[id]/report/route.ts']) {
        const s = read(f);
        const handler = s.slice(s.search(/export async function (POST|DELETE)/));
        assert.match(handler, /const banned = await refuseBanned\(\);\s*if \(banned\) return banned;\s*const user = await requireApiUser\(\);\s*if \(user instanceof NextResponse\) return user;/, f);
    }
    assert.equal(read('src/app/api/admin/guide-videos/route.ts').match(/await requireAdmin\(\)/g)?.length, 2);
    const db = read('src/lib/guide-videos/db.ts');
    assert.equal(db.match(/await ask\(\[/g)?.length, 3);
    assert.doesNotMatch(db, /(email|username|name): true/);
    assert.match(read('src/app/api/cron/nightly/route.ts'), /await recheckGuides\(askYouTube\)/);
    assert.doesNotMatch(read('src/lib/guide-videos/youtube.ts'), /[?&]key=/);
    // The admin reads the same reason, not "try again", when YouTube could not be asked.
    assert.match(read('src/components/admin/guide-videos-admin.tsx'), /error === 'youtube' \? c\.n_youtube/);
    // videos.list refuses maxResults next to id ("invalid filter parameter"): the id list itself is the bound.
    assert.doesNotMatch(read('src/lib/guide-videos/youtube.ts'), /maxResults/);
    // When YouTube cannot be asked, the answer is the plain `youtube` refusal (503), never a silent generic 500.
    for (const f of ['src/app/api/guide-videos/route.ts', 'src/app/api/admin/guide-videos/route.ts']) {
        assert.match(read(f), /note\.startsWith\('youtube_'\)/, f);
        assert.match(read(f), /\{ error: 'youtube' \}, \{ status: 503 \}/, f);
    }
    // A new submission rings the team's mailbox and waits on its own admin tab, badge showing the count.
    assert.match(read('src/app/api/guide-videos/route.ts'), /await notifyGuideVideo\(input\);/);
    const mail = read('src/lib/guide-videos/team-mail.ts');
    assert.match(mail, /sendToTeam\('guide-video'/);
    assert.doesNotMatch(mail, /userId/);
    assert.match(read('src/lib/mail/two-step.ts'), /'guide-video'/);
    const dash = read('src/components/admin/admin-dashboard.tsx');
    assert.match(dash, /\{ id: 'guides', name: guideVideosTitle\(locale\), icon: <FiVideo \/> \}/);
    assert.match(dash, /activeTab === 'guides'/);
    assert.doesNotMatch(read('src/components/admin/feedback-panel.tsx'), /GuideVideosAdmin/);
    assert.match(read('prisma/migrations/20270308090000_guide_videos/migration.sql'), new RegExp(`"status" = 'APPROVED' AND g\\."id" <> NEW\\."id"\\) >= ${PER_GAME}`));
});

test('Game9K’s own clips: a real own game, a short length, subtitles that exist, no file in the repository', () => {
    assert.ok(CSP_SOURCES['media-src'].includes(CLIP_HOST));
    assert.ok(CSP_SOURCES['img-src'].includes(CLIP_HOST));
    assert.equal(new Set(GUIDE_CLIPS.map((c) => c.id)).size, GUIDE_CLIPS.length);
    for (const c of GUIDE_CLIPS) {
        assert.match(c.id, /^[a-z0-9-]+$/);
        assert.ok(ownGames.some((g) => g.id === c.game), c.game);
        assert.ok(c.seconds > 0 && c.seconds <= 90, c.id);
        for (const l of c.subtitles ?? []) assert.ok(read(`public/guide-clips/${c.id}.${l}.vtt`).startsWith('WEBVTT'), `${c.id}.${l}`);
        assert.ok(!existsSync(`public/guide-clips/${c.id}.mp4`), 'clips live at CLIP_HOST');
    }
    assert.deepEqual(clipsOf('b', [{ id: 'x', game: 'a', seconds: 1 }, { id: 'y', game: 'b', seconds: 1 }]).map((c) => c.id), ['y']);
});
