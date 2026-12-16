'use client';

/**
 * The automatic check of a game's page (POST /api/studio/check), shown on the
 * tester, on the submission form and to the reviewer. Runs by itself when the
 * address is complete and has stopped changing.
 */
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { SCAN_IDS, BLOCKING, type ScanId, type ScanReport } from '@/src/lib/studio/scan';
import { isHttpsUrl } from '@/src/lib/studio/fields';

const vi = {
    title: 'Máy tự kiểm tra link',
    running: 'Đang đọc trang game…',
    failed: 'Chưa kiểm tra được lúc này. Bạn vẫn gửi được game.',
    clean: 'Không thấy lỗi nào. Đội Game9K vẫn chơi thử trước khi đăng.',
    must: 'Phải sửa',
    should: 'Nên sửa',
    seen: 'Đã xem {n} mục, {ok} mục đạt.',
    again: 'Kiểm tra lại',
    fix: {
        open: 'Không mở được trang game. Kiểm tra link và thử mở ở cửa sổ ẩn danh.',
        frame: 'Máy chủ của game chặn nhúng. Bỏ X-Frame-Options, hoặc thêm https://game9khub.vercel.app vào frame-ancestors.',
        safe: 'Trang game tải mạng quảng cáo người lớn hoặc quảng cáo bật lên. Trẻ em chơi ở đây nên phải gỡ.',
        noAds: 'Trang game gọi mạng quảng cáo. Game9K không hiện quảng cáo riêng của game: hãy gỡ, hoặc dùng g9k.js tự động.',
        noTrackers: 'Trang game có công cụ theo dõi người chơi. Hãy gỡ ở bản gửi cho Game9K.',
        noGambling: 'Trang hoặc tên game có từ về cờ bạc. Game9K không nhận game cờ bạc, bài lá, casino.',
        secure: 'Trang game tải tệp qua http://. Trình duyệt sẽ chặn; đổi sang https://.',
        mobile: 'Thiếu thẻ viewport nên game sẽ bị thu nhỏ trên điện thoại.',
        rounds: 'Chưa thấy game báo lượt chơi. Thêm g9k.js để có kỷ lục và thách đấu.',
    } satisfies Record<ScanId, string>,
    portal: 'Game đã gắn SDK của cổng khác. Chỉ cần thêm một dòng g9k.js tự động, không phải viết thêm mã.',
};
const en: typeof vi = {
    title: 'Automatic link check',
    running: 'Reading the game’s page…',
    failed: 'The check is not available right now. You can still send the game.',
    clean: 'Nothing wrong found. The Game9K team still plays it before it goes live.',
    must: 'Must fix',
    should: 'Should fix',
    seen: '{ok} of {n} checks passed.',
    again: 'Check again',
    fix: {
        open: 'The game’s page does not open. Check the link in a private window.',
        frame: 'The game’s server refuses to be embedded. Remove X-Frame-Options, or add https://game9khub.vercel.app to frame-ancestors.',
        safe: 'The page loads an adult or pop-up ad network. Children play here, so it has to go.',
        noAds: 'The page calls an ad network. Game9K does not show a game’s own ads: remove them, or use the automatic g9k.js.',
        noTrackers: 'The page tracks players. Remove that from the build you send to Game9K.',
        noGambling: 'The page or the title mentions gambling. Game9K takes no gambling, playing card or casino games.',
        secure: 'The page loads files over http://. Browsers block them; use https://.',
        mobile: 'There is no viewport tag, so the game will look tiny on phones.',
        rounds: 'The game does not seem to report its rounds. Add g9k.js for personal bests and challenges.',
    },
    portal: 'The game already carries another portal’s SDK. One automatic g9k.js line is enough; there is no code to write.',
};

export function GameScan({ url, title = '', onReport }: { url: string; title?: string; onReport?: (r: ScanReport) => void }) {
    const { locale } = useLanguage();
    const c = locale.startsWith('vi') ? vi : en;
    const [state, setState] = useState<'idle' | 'running' | 'failed' | ScanReport>('idle');
    const [run, setRun] = useState(0);
    const report = useRef(onReport);
    report.current = onReport;
    const name = useRef(title);
    name.current = title;

    useEffect(() => {
        setState('idle');
        let host = '';
        try {
            host = new URL(url).hostname;
        } catch {
            return;
        }
        if (!isHttpsUrl(url) || !/\.[a-z]{2,}$/i.test(host)) return;
        const abort = new AbortController();
        const timer = setTimeout(async () => {
            setState('running');
            try {
                const res = await fetch('/api/studio/check', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url, title: name.current.slice(0, 80) }), signal: abort.signal });
                if (!res.ok) throw new Error(String(res.status));
                const data = (await res.json()) as ScanReport;
                setState(data);
                report.current?.(data);
            } catch {
                if (!abort.signal.aborted) setState('failed');
            }
        }, 700);
        return () => {
            clearTimeout(timer);
            abort.abort();
        };
    }, [url, run]);

    if (state === 'idle') return null;
    const done = typeof state === 'object' ? state : null;
    const wrong = done ? SCAN_IDS.filter((id) => done.checks[id] === 'fail' || (id === 'rounds' && done.rounds === 'portal')) : [];
    return (
        <section aria-live="polite" className="rounded-lg border border-border_detail bg-color_main p-3 text-sm text-color_text">
            <div className="flex items-center justify-between gap-3">
                <p className="font-semibold">{c.title}</p>
                {state !== 'running' ? (
                    <button type="button" onClick={() => setRun((n) => n + 1)} className="min-h-11 shrink-0 text-color_accent underline">{c.again}</button>
                ) : null}
            </div>
            {state === 'running' ? <p className="text-color_text_sec">{c.running}</p> : null}
            {state === 'failed' ? <p className="text-color_text_sec">{c.failed}</p> : null}
            {done && wrong.length === 0 ? <p>{c.clean}</p> : null}
            {done && wrong.length > 0 ? (
                <>
                    {done.checks.open === 'pass' ? <p className="text-xs text-color_text_sec">{c.seen.replace('{n}', String(SCAN_IDS.length)).replace('{ok}', String(SCAN_IDS.filter((id) => done.checks[id] === 'pass').length))}</p> : null}
                    <ul className="mt-2 space-y-2">
                        {wrong.map((id) => (
                            <li key={id}>
                                <span className={`mr-2 rounded-full px-2 py-0.5 text-xs font-medium ${BLOCKING.includes(id) ? 'bg-red-200 text-red-900 dark:bg-red-800 dark:text-red-50' : 'bg-amber-200 text-amber-900 dark:bg-amber-800 dark:text-amber-50'}`}>
                                    {BLOCKING.includes(id) ? c.must : c.should}
                                </span>
                                {id === 'rounds' && done.rounds === 'portal' ? c.portal : c.fix[id]}
                            </li>
                        ))}
                    </ul>
                </>
            ) : null}
        </section>
    );
}
