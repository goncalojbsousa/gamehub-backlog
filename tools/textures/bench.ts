// Đo thời gian vẽ từng chất liệu (ms) ở cỡ 256/512/1024: node --import tsx tools/textures/bench.ts
import { generateSync, MATERIALS } from '../../src/lib/procedural-textures/core';
for (const size of [256, 512, 1024]) {
    const row: string[] = [];
    for (const n of MATERIALS) {
        const t0 = performance.now();
        generateSync(n, { size, seed: 3 });
        row.push(`${n} ${Math.round(performance.now() - t0)}`);
    }
    console.log(size, row.join(' · '));
}
