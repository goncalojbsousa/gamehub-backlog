import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const site = path.resolve('sites/9kholdings');
const LANGS = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];
const pages = LANGS.map((l) => (l === 'vi' ? 'public/index.html' : `public/${l}/index.html`)).map((f) => ({ f, html: fs.readFileSync(path.join(site, f), 'utf8') }));
const css = fs.readFileSync(path.join(site, 'public/assets/site.css'), 'utf8');

test('9kholdings.com: the pages match build.mjs', () => {
    execFileSync('node', [path.join(site, 'build.mjs'), '--check'], { stdio: 'pipe' });
});

test('9kholdings.com: no script, no form, nothing loaded from another site', () => {
    for (const { f, html } of pages) {
        assert.doesNotMatch(html, /<script|<form|<iframe|\sstyle=/i, f);
        for (const [, url] of html.matchAll(/<(?:img|link rel="(?:stylesheet|preload|icon|apple-touch-icon)")[^>]*?(?:src|href)="([^"]+)"/g)) assert.match(url, /^\/assets\//, f);
    }
    assert.doesNotMatch(css, /@import|https?:/);
});

test('9kholdings.com: every local file a page names is there', () => {
    for (const { f, html } of pages) {
        const local = [...html.matchAll(/(?:https:\/\/9kholdings\.com)?(\/assets\/[\w./-]+)/g)].map((m) => m[1]);
        assert.ok(local.length > 15, f);
        for (const u of local) assert.ok(fs.existsSync(path.join(site, 'public', u)), `${f}: ${u}`);
        for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`id="${id}"`), `${f}: #${id}`);
    }
});

test('9kholdings.com: the copy keeps the content rules', () => {
    for (const { f, html } of pages) assert.doesNotMatch(html, /Chíp|奇普|チップ|칩(?!니)|Чип|चिप|تشيب|nobel|crypto|\bNFT\b|gacha|casino|cờ bạc|gambl/i, f);
});

test('9kholdings.com: the 12 languages have the same parts, and link to each other', async () => {
    const shape = (v: unknown): unknown => Array.isArray(v) ? v.map(shape) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).sort().map(([k, x]) => [k, shape(x)])) : typeof v;
    const load = async (l: string) => (await import(path.join(site, 'copy', `${l}.mjs`))).default;
    const vi = shape(await load('vi'));
    for (const [i, l] of LANGS.entries()) {
        assert.deepEqual(shape(await load(l)), vi, l);
        const { html } = pages[i];
        assert.ok(html.includes(`<html lang="${l}" dir="${l === 'ar' ? 'rtl' : 'ltr'}">`), l);
        assert.equal([...html.matchAll(/rel="alternate" hreflang=/g)].length, 13, l);
        for (const o of LANGS) assert.ok(html.includes(`href="${o === 'vi' ? '/' : `/${o}/`}" hreflang="${o}"`), `${l} -> ${o}`);
        assert.doesNotMatch(html, /undefined|\[object/, l);
    }
});
