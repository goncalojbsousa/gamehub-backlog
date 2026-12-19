#!/usr/bin/env node
/**
 * Lab numbers for a page on a mid-range phone, against a running build:
 *   npx next start -p 3078 &  node tools/perf/vitals.cjs [path ...]
 *
 * 390x844, CPU slowed 4x and "slow 4G" (150 ms, 1.6 Mbps down, 750 kbps up),
 * the Lighthouse mobile preset. Prints LCP (and its element), CLS, TBT (long
 * tasks over 50 ms until load + 5 s), requests and bytes by type. Median of
 * RUNS (default 3) cold loads. Base URL: VITALS_BASE (default http://localhost:3078).
 */
const { chromium } = require('playwright');

const BASE = process.env.VITALS_BASE || 'http://localhost:3078';
const RUNS = Number(process.env.RUNS || 3);

async function once(browser, route) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const types = new Map();
    const bytes = {};
    let requests = 0;
    cdp.on('Network.responseReceived', (e) => types.set(e.requestId, e.type));
    cdp.on('Network.loadingFinished', (e) => {
        requests += 1;
        const t = types.get(e.requestId) || 'Other';
        bytes[t] = (bytes[t] || 0) + e.encodedDataLength;
    });
    await page.addInitScript(() => {
        window.__v = { lcp: 0, lcpEl: '', cls: 0, tasks: [] };
        new PerformanceObserver((l) => {
            for (const e of l.getEntries()) {
                window.__v.lcp = e.startTime;
                const el = e.element;
                window.__v.lcpEl = el ? `${el.tagName.toLowerCase()}${el.currentSrc ? ' ' + el.currentSrc.slice(0, 90) : ' "' + (el.textContent || '').trim().slice(0, 50) + '"'}` : e.url;
            }
        }).observe({ type: 'largest-contentful-paint', buffered: true });
        new PerformanceObserver((l) => {
            for (const e of l.getEntries()) if (!e.hadRecentInput) window.__v.cls += e.value;
        }).observe({ type: 'layout-shift', buffered: true });
        new PerformanceObserver((l) => {
            for (const e of l.getEntries()) window.__v.tasks.push([e.startTime, e.duration]);
        }).observe({ type: 'longtask', buffered: true });
    });
    await page.goto(BASE + route, { waitUntil: 'load', timeout: 120000 });
    await page.waitForTimeout(5000);
    const v = await page.evaluate(() => {
        const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0;
        const tbt = window.__v.tasks.filter(([s]) => s >= fcp).reduce((a, [, d]) => a + Math.max(0, d - 50), 0);
        return { fcp, lcp: window.__v.lcp, lcpEl: window.__v.lcpEl, cls: window.__v.cls, tbt, longTasks: window.__v.tasks.length };
    });
    await context.close();
    return { ...v, requests, bytes };
}

const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
(async () => {
    const routes = process.argv.slice(2);
    const browser = await chromium.launch();
    for (const route of routes.length ? routes : ['/']) {
        const runs = [];
        for (let i = 0; i < RUNS; i += 1) runs.push(await once(browser, route));
        const kb = (t) => (median(runs.map((r) => r.bytes[t] || 0)) / 1024).toFixed(1);
        const total = (median(runs.map((r) => Object.values(r.bytes).reduce((a, b) => a + b, 0))) / 1024).toFixed(1);
        console.log(JSON.stringify({
            route,
            fcp: Math.round(median(runs.map((r) => r.fcp))),
            lcp: Math.round(median(runs.map((r) => r.lcp))),
            cls: Number(median(runs.map((r) => r.cls)).toFixed(3)),
            tbt: Math.round(median(runs.map((r) => r.tbt))),
            longTasks: median(runs.map((r) => r.longTasks)),
            requests: median(runs.map((r) => r.requests)),
            kB: { total, script: kb('Script'), image: kb('Image'), document: kb('Document'), css: kb('Stylesheet'), font: kb('Font'), fetch: kb('Fetch') },
            lcpEl: runs[runs.length - 1].lcpEl,
        }));
    }
    await browser.close();
})();
