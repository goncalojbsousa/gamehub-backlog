import fs from 'node:fs';
import path from 'node:path';
const dir = process.argv[2];
const files = [...fs.readdirSync(path.join(dir, 'src')).map((f) => path.join(dir, 'src', f)), path.join(dir, 'index.html')];
const re = /\{\s*"?titolo"?\s*:\s*"((?:[^"\\]|\\.)*)"\s*,\s*"?url"?\s*:\s*"((?:[^"\\]|\\.)*)"\s*,\s*"?img"?\s*:\s*"((?:[^"\\]|\\.)*)"\s*,\s*"?desc"?\s*:\s*"((?:[^"\\]|\\.)*)"\s*,\s*"?categoria"?\s*:\s*"((?:[^"\\]|\\.)*)"/g;
const out = [];
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8');
  let n = 0;
  for (const m of s.matchAll(re)) { out.push({ file: path.basename(f), title: m[1], url: m[2], image: m[3], description: m[4], categoria: m[5] }); n++; }
  console.error(path.basename(f), n);
}
fs.writeFileSync(process.argv[3], JSON.stringify(out));
console.error('total', out.length, 'unique urls', new Set(out.map((g) => g.url)).size);
