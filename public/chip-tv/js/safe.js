// safe.js — luật nội dung Game9K (docs/quy-tac/02, A4, A6, A8): không người ngoài hành tinh,
// UFO, ma quỷ, siêu nhiên, không từ ngữ tôn giáo hay chết chóc.
(function () {
  const THING = ['alien', 'ghost', 'ufo', 'vampire', 'wizard', 'zombie', 'fairy', 'mermaid', 'bomb'];
  const WORD = /ghost|alien|martian|extraterrestrial|ufo|saucer|witch|magician|sorcerer|mage|zombie|mummy|dracula|vampire|fairy|fairies|pixie|angel|god|mermaid|merman|siren|demon|devil|haunted|cursed|undead|monstrous|drunk|die|dead|perish|deadly|shoot|hell|bomb|saintly|blessed/i;
  const clean = (o) => { if (o && o.aliases) o.aliases = o.aliases.filter((a) => !WORD.test(a) || /^(shield|seashell)$/.test(a)); };
  for (const k of THING) delete THINGS[k];
  Object.values(THINGS).forEach(clean);
  for (const set of [VERBS, ADJS, ADVERBS, PLACES]) Object.values(set).forEach(clean);
})();
