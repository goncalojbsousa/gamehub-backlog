import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chatStarters } from '@/src/lib/chip/chat-starters';
import { SKILLS } from '@/src/lib/player/skillMeta';

test('the skill starter is Logic until the player has a lowest skill', () => {
    for (const none of [undefined, null]) assert.ok(chatStarters(none).includes('skill.LOGIC'));
});

test('the skill starter follows the lowest skill, in the same place', () => {
    for (const skill of SKILLS) {
        const list = chatStarters(skill);
        assert.equal(list[3], `skill.${skill}`);
        assert.equal(list.length, 6);
        assert.equal(list.filter((v) => v.startsWith('skill.')).length, 1);
    }
});
