import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const LANGS = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];
const page = readFileSync('src/app/[lang]/roadmap/roadmap.tsx', 'utf8');
const load = async (l: string): Promise<Record<string, string>> => (await import(`../../src/constants/i18n/${l}`)).default;

test('/roadmap says dates are targets and labels what is not live, in 12 languages', async () => {
    assert.match(page, /t\('roadmap\.datesNote'\)/);
    for (const l of LANGS) {
        const t = await load(l);
        for (const k of ['datesNote', 'statusPlanned', 'lineLive', 'lineRetired']) assert.ok(t[`roadmap.${k}`], `${l}: ${k}`);
        assert.ok(t['roadmap.datesNote'].includes(t['roadmap.statusPlanned']), `${l}: the note names the label the page shows`);
        for (let i = 1; i <= 8; i += 1) assert.ok(t[`roadmap.item.5.0.0.features.${i}`], `${l}: ${i}`);
    }
});

test('/roadmap: Zalo sign-in, payments and Plus are "coming soon", never a finished line', async () => {
    const soon = page.match(/const SOON = new Set\(\[(.*?)\]\)/)?.[1] ?? '';
    for (const id of ['5.0.0.features.6', '5.0.0.features.7', '5.0.0.features.8', '5.0.0.improvements.1']) assert.ok(soon.includes(`'${id}'`), id);
    for (const l of LANGS) {
        const t = await load(l);
        assert.match(t['roadmap.item.5.0.0.features.6'], /Zalo/, l);
        assert.match(t['roadmap.item.5.0.0.features.7'], /Launchpad/, l);
        assert.match(t['roadmap.item.5.0.0.features.8'], /Game9K Plus/, l);
        assert.doesNotMatch(t['roadmap.item.4.0.0.features.7'], /Zalo/, l);
        assert.doesNotMatch(t['roadmap.item.2.0.0.features.5'], /Steam/, l);
    }
});
