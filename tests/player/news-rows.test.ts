/** /news on a wide screen: no hole beside the topics, whatever the number of articles (src/lib/news/rows.ts). */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NEWS_COLUMNS, topicRows } from '../../src/lib/news/rows';

test('the topics fill every row of /news, each once and never narrower than its cards', () => {
    for (let seed = 1; seed < 2000; seed++) {
        const topics = [7, 11, 13, 17, 19, 23, 29].slice(0, 1 + (seed % 7)).map((p, i): [number, number] => [i, 1 + ((seed * p) % 9)]);
        const out = topicRows(topics);
        assert.deepEqual(out.map((x) => x.topic).sort(), topics.map(([id]) => id));
        let filled = 0;
        for (const { topic, span } of out) {
            assert.ok(span >= Math.min(topics[topic][1], NEWS_COLUMNS));
            filled += span;
            assert.ok(filled <= NEWS_COLUMNS, 'a topic crosses the edge');
            if (filled === NEWS_COLUMNS) filled = 0;
        }
        assert.equal(filled, 0, `hole with ${JSON.stringify(topics)}`);
    }
});
