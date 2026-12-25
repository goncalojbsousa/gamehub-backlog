import { test } from 'node:test';
import assert from 'node:assert/strict';
import { browserLocale } from '../../src/lib/i18n/browser-locale';

test('browserLocale follows the first supported browser language', () => {
    assert.equal(browserLocale(['en-US', 'en']), 'en');
    assert.equal(browserLocale(['ar-SA']), 'ar');
    assert.equal(browserLocale(['de-DE', 'fr-FR']), 'fr');
    assert.equal(browserLocale(['vi-VN', 'en-US']), 'vi');
    assert.equal(browserLocale(['pt-BR']), 'pt');
});

test('browserLocale keeps the default when nothing fits or for crawlers', () => {
    assert.equal(browserLocale(['de-DE', 'nl']), null);
    assert.equal(browserLocale([]), null);
    assert.equal(browserLocale(['en-US'], 'Mozilla/5.0 (compatible; Googlebot/2.1)'), null);
    assert.equal(browserLocale(['en-US'], 'Mozilla/5.0 HeadlessChrome/120'), null);
});
