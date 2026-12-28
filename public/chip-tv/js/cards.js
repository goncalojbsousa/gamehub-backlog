// cards.js — phim ghép bằng thẻ (docs/nghiep-vu/148): bốn thẻ thành một câu. Link gửi đi chỉ chứa mã thẻ,
// không có chữ tự do, nên không ai bắt Chip "nói" điều khác được. Mã đã phát hành thì không đổi hay xoá.
(function () {
  const SETS = [
    ['Ai', 'Who', [['chip', 'Chip', 'Chip'], ['grandma', 'Bà ngoại', 'Grandma'], ['cat', 'Con mèo', 'A cat'], ['dog', 'Con chó', 'A dog'], ['penguin', 'Chim cánh cụt', 'A penguin'], ['shark', 'Con cá mập', 'A shark'], ['rabbit', 'Con thỏ', 'A rabbit']]],
    ['Làm gì', 'Does', [['eats', 'ăn', 'eats'], ['chases', 'đuổi theo', 'chases'], ['hugs', 'ôm', 'hugs'], ['loves', 'yêu', 'loves'], ['gives', 'tặng', 'gives'], ['kicks', 'đá', 'kicks'], ['throws', 'ném', 'throws']]],
    ['Cái gì', 'What', [['cake', 'bánh kem', 'a cake'], ['pizza', 'pizza', 'a pizza'], ['ball', 'quả bóng', 'a ball'], ['gift', 'món quà', 'a present'], ['cactus', 'cây xương rồng', 'a cactus'], ['donut', 'bánh donut', 'a donut'], ['flower', 'bông hoa', 'a flower']]],
    ['Ở đâu', 'Where', [['moon', 'trên mặt trăng', 'on the moon'], ['park', 'ở công viên', 'in the park'], ['pole', 'ở Bắc Cực', 'at the north pole'], ['school', 'ở trường', 'at school'], ['beach', 'trên bãi biển', 'on the beach'], ['kitchen', 'trong bếp', 'in the kitchen']]],
  ];
  const pick = (code) => { const ids = String(code || '').split('.'); if (ids.length !== SETS.length) return null; const found = ids.map((id, i) => SETS[i][2].find((c) => c[0] === id)); return found.every(Boolean) ? found : null; };
  // the same code always gives the same extra beats, so the friend watches the film that was sent
  const seeded = (code, fn) => {
    let s = 2166136261; for (const ch of code) s = Math.imul(s ^ ch.charCodeAt(0), 16777619);
    const real = Math.random;
    Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    try { return fn(); } finally { Math.random = real; }
  };
  window.Cards = { SETS, pick, seeded, sentence: (code) => { const p = pick(code); return p && p.map((c) => L(c[1], c[2])).join(' '); } };
})();
