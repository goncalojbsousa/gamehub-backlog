/** The 2D sticker table: its faces match the sizes the print sheet names, and a sticker stays on its face. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FLAT_SURFACES, MIN_FLAT_MM, clampToSurface, maxStickerMm } from '../../src/lib/chip/sticker-flat';
import { TARGET_PRINT_SPECS } from '../../src/lib/chip/sticker-print';
import { TARGET_OBJECTS } from '../../src/lib/chip/sticker-preview';

test('every face has the width and height its print spec names', () => {
    for (const { id } of TARGET_OBJECTS) {
        const { w, h } = FLAT_SURFACES[id];
        assert.ok(TARGET_PRINT_SPECS[id].dimensionsLabel.startsWith(`${w} × ${h}`), id);
        const size = TARGET_PRINT_SPECS[id].defaultStickerMm;
        assert.ok(size >= MIN_FLAT_MM && size <= maxStickerMm(id), id);
    }
});

test('a sticker cannot leave its face', () => {
    assert.deepEqual(clampToSurface('phone', -5, 900), { x: 0, y: 160 });
    assert.deepEqual(clampToSurface('laptop', 100, 80), { x: 100, y: 80 });
});
