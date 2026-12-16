import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gameJsonLd } from '@/src/lib/catalog/jsonld';

test('game data for search engines is valid, carries the age and cannot close its script tag', () => {
    const out = gameJsonLd({ id: 'st-x', title: 'A</script><b>', url: 'https://example.com', image: '/g/a.webp', description: 'd', category: 'puzzle' }, 12, 'Giải đố');
    assert.equal(out.includes('<'), false);
    const data = JSON.parse(out);
    assert.equal(data.name, 'A</script><b>');
    assert.equal(data.typicalAgeRange, '12-');
    assert.match(data.image, /^https:\/\//);
});
