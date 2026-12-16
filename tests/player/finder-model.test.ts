/** FINDER_MODEL only reaches the provider it belongs to. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { modelFor } from '../../src/lib/search/finder-model';

test('defaults per provider', () => {
    assert.equal(modelFor('groq', ''), 'openai/gpt-oss-120b');
    assert.equal(modelFor('claude', undefined), 'claude-opus-5-5');
});

test('a Claude model is used by Claude only', () => {
    assert.equal(modelFor('claude', 'claude-haiku-5-5'), 'claude-haiku-5-5');
    assert.equal(modelFor('groq', 'claude-haiku-5-5'), 'openai/gpt-oss-120b');
});

test('a Groq model is used by Groq only', () => {
    assert.equal(modelFor('groq', 'openai/gpt-oss-20b'), 'openai/gpt-oss-20b');
    assert.equal(modelFor('claude', 'openai/gpt-oss-20b'), 'claude-opus-5-5');
});
