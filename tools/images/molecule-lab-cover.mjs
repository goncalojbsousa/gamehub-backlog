// Ảnh bìa Chip Ghép Phân Tử, vẽ bằng chính hình của game (public/g/molecule-lab/stage.js).
//   node tools/images/molecule-lab-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const code = ['core', 'stage'].map((f) => `<script>${readFileSync(`public/g/molecule-lab/${f}.js`, 'utf8')}</script>`).join('');
const font = readFileSync('public/g/chip-courier/fonts/display-latin.woff2').toString('base64');
const paint = `
const c = document.getElementById('c').getContext('2d'), A = LabArt;
let g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#8fdcf0'); g.addColorStop(1, '#eef8dd'); c.fillStyle = g; c.fillRect(0, 0, 1200, 900);
c.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 9; i++) { c.save(); c.translate(760, 330); c.rotate(i * 0.698); c.beginPath(); c.moveTo(0, 0); c.lineTo(1300, -120); c.lineTo(1300, 120); c.fill(); c.restore(); }
g = c.createLinearGradient(0, 740, 0, 900); g.addColorStop(0, '#eab676'); g.addColorStop(1, '#c98748'); c.fillStyle = g; c.fillRect(0, 740, 1200, 160); c.fillStyle = '#f7cf98'; c.fillRect(0, 740, 1200, 12);
c.fillStyle = 'rgba(94,52,18,.25)'; c.beginPath(); c.ellipse(330, 836, 290, 34, 0, 0, 7); c.fill();
const flask = () => { c.beginPath(); c.moveTo(255, 250); c.lineTo(255, 430); c.lineTo(75, 760); c.quadraticCurveTo(45, 830, 120, 832); c.lineTo(540, 832); c.quadraticCurveTo(615, 830, 585, 760); c.lineTo(405, 430); c.lineTo(405, 250); c.closePath(); };
flask(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); c.save(); flask(); c.clip(); g = c.createLinearGradient(0, 560, 0, 830); g.addColorStop(0, '#47b0f2'); g.addColorStop(1, '#1c6fd0'); c.fillStyle = g; c.fillRect(0, 565, 700, 300); c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(330, 565, 170, 20, 0, 0, 7); c.fill();
[[200, 760, 20], [270, 660, 15], [360, 740, 24], [440, 680, 17], [330, 610, 12], [500, 780, 15], [150, 800, 12], [410, 790, 12]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = 'rgba(255,255,255,.4)'; c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(); });
c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.moveTo(275, 300); c.lineTo(296, 300); c.lineTo(296, 440); c.lineTo(150, 740); c.lineTo(116, 740); c.lineTo(275, 440); c.fill(); c.restore();
flask(); c.lineWidth = 13; c.lineJoin = 'round'; c.strokeStyle = '#33708f'; c.stroke(); c.lineCap = 'round'; c.lineWidth = 26; c.beginPath(); c.moveTo(240, 248); c.lineTo(420, 248); c.stroke();
[[330, 190, 26], [300, 110, 18], [365, 60, 24]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = 'rgba(255,255,255,.65)'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#4aa7d8'; c.stroke(); });
c.save(); c.shadowColor = 'rgba(31,58,77,.35)'; c.shadowBlur = 30; c.shadowOffsetY = 14; A.cluster(c, 'H2O', 795, 350, 168, 1); c.restore(); A.cluster(c, 'H2O', 795, 350, 168, 1);
A.cluster(c, 'CO2', 860, 700, 66, 1); A.cluster(c, 'O2', 545, 110, 48, 1); A.cluster(c, 'NH3', 1100, 110, 40, 1);
`;
const browser = await chromium.launch(), tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<style>@font-face{font-family:'Baloo 2';font-weight:800;src:url(data:font/woff2;base64,${font})}</style><body style="margin:0"><canvas id="c" width="1200" height="900"></canvas>${code}`);
await tab.evaluate(() => document.fonts.load('800 60px "Baloo 2"'));
await tab.addScriptTag({ content: `(() => {${paint}})()` });
const shot = await tab.screenshot(); await browser.close();
if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/molecule-lab';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 200, dither: 0.4, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 78 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 78 }).toFile(`${base}-320.webp`);
console.log('cover done');
