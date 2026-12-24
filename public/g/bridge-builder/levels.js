/**
 * Mười lăm màn của Chip Bắc Cầu. Một ô = 2 mét; mặt đường nối từ (0,0) sang (gap,rise).
 * plan: một lời giải đã chạy thử, dùng cho nút "Bản vẽ" và cho test. gold: mức tiết kiệm để có sao thứ ba.
 */
(function (root) {
    'use strict';
    var R = 'road', W = 'wood', S = 'steel', C = 'cable';
    var LEVELS = [
        { id: 'plank', scene: 0, gap: 2, car: 'mini', mats: [R], anchors: [[0, 0], [2, 0]], low: 2, high: 2, budget: 60, gold: 40, plan: 'r0,0,2,0' },
        { id: 'strut', scene: 0, gap: 4, car: 'mini', mats: [R, W], anchors: [[0, 0], [4, 0], [0, -1], [4, -1]], low: 2, high: 2, budget: 200, gold: 130, plan: 'r0,0,2,0;r2,0,4,0;w0,-1,2,0;w2,0,4,-1' },
        { id: 'truss', scene: 0, gap: 4, car: 'mini', mats: [R, W], anchors: [[0, 0], [4, 0]], low: 0, high: 2, boat: [0, -9, 4, 0], budget: 240, gold: 165, plan: 'r0,0,2,0;r2,0,4,0;w0,0,1,1;w1,1,2,0;w2,0,3,1;w3,1,4,0;w1,1,3,1' },
        { id: 'warren', scene: 0, gap: 6, car: 'mini', mats: [R, W], anchors: [[0, 0], [6, 0]], low: 2, high: 2, budget: 380, gold: 270, plan: 'r0,0,2,0;r2,0,4,0;r4,0,6,0;w0,0,1,1;w1,1,2,0;w2,0,3,2;w3,2,4,0;w4,0,5,1;w5,1,6,0;w1,1,3,2;w3,2,5,1' },
        { id: 'boat', scene: 0, gap: 6, car: 'truck', mats: [R, W], anchors: [[0, 0], [6, 0], [0, -1], [6, -1], [0, -2], [6, -2]], low: 3, high: 2, boat: [2, -9, 4, -1], budget: 340, gold: 230, plan: 'r0,0,2,0;r2,0,4,0;r4,0,6,0;w0,-2,1,-1;w1,-1,2,0;w6,-2,5,-1;w5,-1,4,0;w0,-1,1,-1;w5,-1,6,-1;w0,0,1,-1;w6,0,5,-1' },
        { id: 'steel', scene: 1, gap: 6, car: 'bus', mats: [R, W, S], anchors: [[0, 0], [6, 0]], low: 2, high: 3, budget: 600, gold: 420, plan: 'r0,0,2,0;r2,0,4,0;r4,0,6,0;s0,0,1,2;s1,2,2,0;s2,0,3,2;s3,2,4,0;s4,0,5,2;s5,2,6,0;s1,2,3,2;s3,2,5,2' },
        { id: 'pier', scene: 1, gap: 8, car: 'truck', mats: [R, W], anchors: [[0, 0], [8, 0], [4, -1]], pier: [4, -1], low: 3, high: 2, budget: 540, gold: 380, plan: 'r0,0,2,0;r2,0,4,0;r4,0,6,0;r6,0,8,0;w4,-1,4,0;w4,-1,2,0;w4,-1,6,0;w0,0,1,1;w1,1,2,0;w2,0,3,1;w3,1,4,0;w4,0,5,1;w5,1,6,0;w6,0,7,1;w7,1,8,0;w1,1,3,1;w5,1,7,1' },
        { id: 'arch', scene: 1, gap: 8, car: 'truck', mats: [R, W, S], anchors: [[0, 0], [8, 0], [0, -3], [8, -3]], low: 4, high: 0, budget: 680, gold: 490, plan: 'r0,0,2,0;r2,0,4,0;r4,0,6,0;r6,0,8,0;s0,-3,2,-1;s2,-1,4,0;s4,0,6,-1;s6,-1,8,-3;w2,-1,2,0;w6,-1,6,0;w2,-1,0,0;w6,-1,8,0' },
        { id: 'ramp', scene: 1, gap: 6, rise: 1, max: { road: 2.3 }, car: 'truck', mats: [R, W, S], anchors: [[0, 0], [6, 1], [0, -1], [6, 0]], low: 2, high: 3, budget: 560, gold: 380, plan: 'r0,0,2,0;r2,0,4,1;r4,1,6,1;s0,0,1,1;w1,1,2,0;s2,0,3,2;w3,2,4,1;s4,1,5,2;s5,2,6,1;s1,1,3,2;s3,2,5,2' },
        { id: 'slim', scene: 1, gap: 8, car: 'bus', mats: [R, W, S], anchors: [[0, 0], [8, 0]], low: 0, high: 2, boat: [0, -9, 8, 0], budget: 780, gold: 550, plan: 'r0,0,2,0;r2,0,4,0;r4,0,6,0;r6,0,8,0;s0,0,1,1;s1,1,2,0;w2,0,3,2;w3,2,4,0;w4,0,5,2;w5,2,6,0;s6,0,7,1;s7,1,8,0;s1,1,3,2;s3,2,5,2;s5,2,7,1' },
        { id: 'stay', scene: 2, gap: 8, car: 'truck', mats: [R, W, C], anchors: [[0, 0], [8, 0], [0, 3], [8, 3]], towers: [[0, 3], [8, 3]], low: 1, high: 4, budget: 560, gold: 410, plan: 'r0,0,2,0;r2,0,4,0;r4,0,6,0;r6,0,8,0;c0,3,2,0;c0,3,4,0;c8,3,4,0;c8,3,6,0' },
        { id: 'fan', scene: 2, gap: 10, car: 'bus', mats: [R, W, C], anchors: [[0, 0], [10, 0], [5, 0], [5, 2], [5, 4]], pier: [5, 0], towers: [[5, 4]], low: 1, high: 4, budget: 600, gold: 420, plan: 'r0,0,2,0;r2,0,4,0;r4,0,5,0;r5,0,6,0;r6,0,8,0;r8,0,10,0;c5,4,2,0;c5,4,8,0;c5,2,4,0;c5,2,6,0' },
        { id: 'hang', scene: 2, gap: 10, car: 'truck', mats: [R, W, C], anchors: [[0, 0], [10, 0], [0, 4], [10, 4]], towers: [[0, 4], [10, 4]], low: 0, high: 4, boat: [0, -9, 10, 0], budget: 660, gold: 470, plan: 'r0,0,2,0;r2,0,4,0;r4,0,6,0;r6,0,8,0;r8,0,10,0;c0,4,2,2;c2,2,4,1;c4,1,6,1;c6,1,8,2;c8,2,10,4;c2,2,2,0;c4,1,4,0;c6,1,6,0;c8,2,8,0' },
        { id: 'rail', scene: 2, gap: 10, car: 'train', mats: [R, W, S], anchors: [[0, 0], [10, 0], [5, -1]], pier: [5, -1], low: 2, high: 3, budget: 760, gold: 500, plan: 'r0,0,2,0;r2,0,4,0;r4,0,6,0;r6,0,8,0;r8,0,10,0;s5,-1,4,0;s5,-1,6,0;s0,0,1,1;s1,1,2,0;s2,0,3,1;s3,1,4,0;s1,1,3,1;s10,0,9,1;s9,1,8,0;s8,0,7,1;s7,1,6,0;s9,1,7,1' },
        { id: 'grand', scene: 2, gap: 12, car: 'train', mats: [R, W, S, C], anchors: [[0, 0], [12, 0], [6, -1]], pier: [6, -1], low: 3, high: 4, budget: 1100, gold: 720, plan: 'r0,0,2,0;r2,0,4,0;r4,0,6,0;r6,0,8,0;r8,0,10,0;r10,0,12,0;s6,-1,6,0;s6,-1,4,0;s6,-1,8,0;s0,0,1,1;s1,1,2,0;s2,0,3,1;s3,1,4,0;s1,1,3,1;s12,0,11,1;s11,1,10,0;s10,0,9,1;s9,1,8,0;s11,1,9,1;s6,0,6,2;c6,2,4,0;c6,2,8,0;s3,1,6,2;s9,1,6,2' },
    ];
    LEVELS.forEach(function (l) { l.water = -Math.max(3.1, (l.low || 0) + 0.6); });
    if (typeof module === 'object' && module.exports) module.exports = LEVELS; else root.BridgeLevels = LEVELS;
})(typeof window === 'object' ? window : this);
