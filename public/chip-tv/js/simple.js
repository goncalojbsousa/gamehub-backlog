// simple.js — one box, one button: a sentence becomes a cartoon.
(function () {
  const $ = (id) => document.getElementById(id);
  const { parseTemplate, compileCustom, StepRunner, runOp, renderTokens } = Director;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  Lex.init(VERBS, ADJS, ADVERBS);
  Sk.toon = true;
  Sk.font = '"Bricolage Grotesque", system-ui, sans-serif';
  const S = new Stage($('stage'));
  Sfx.on = false;

  // ---------------------------------------------------------------- the dictionary
  // Wraps every word the engine can draw in a blank, so "a purple dragon dances on the moon"
  // becomes "a [adjective] [noun] [verb] on the [place]" filled with those same words.
  const STOP = new Set('a an the and or but of to in on at into onto with for from by is are was were be been it its his her their my our your this that then so very too just up down out over under off i you he she they we me him them us not no yes'.split(' '));
  const look = (w, d) => { for (const s of Lex.stems(w)) if (Lex.dicts[d].has(s)) return true; return false; };
  function quick(text) {
    const parts = text.trim().slice(0, 200).split(/\s+/).filter(Boolean);
    const words = {}; const out = []; let n = 0, prev = null, place = null;
    parts.forEach((part, i) => {
      const m = part.match(/^([^A-Za-z0-9']*)([A-Za-z0-9'-]+)([^A-Za-z0-9']*)$/);
      if (!m) { out.push(part); prev = null; return; }
      const [, pre, w, post] = m; const lw = w.toLowerCase();
      const before = parts.slice(Math.max(0, i - 2), i).map((x) => x.toLowerCase().replace(/[^a-z]/g, ''));
      const prep = /^(on|to|at|in|into|under|inside|across|near|behind|outside)$/;
      const afterPrep = prep.test(before[1] || '') || (/^(the|a|an)$/.test(before[1] || '') && prep.test(before[0] || ''));
      let type = null;
      if (Chip.isName(lw)) type = 'name';
      else if (!STOP.has(lw)) {
        // "to the store": a building gets drawn on stage, and the scene moves to where it would be
        const bld = look(lw, 'noun') && THINGS[Lex.noun(lw).key].building;
        if (afterPrep && look(lw, 'place') && !bld) type = 'place';
        else if (look(lw, 'noun')) { type = 'noun'; if (afterPrep && bld && look(lw, 'place')) place = place || Lex.place(lw).key; }
        else if (look(lw, 'verb')) type = 'verb';
        else if (look(lw, 'adj')) type = 'adjective';
        else if (/^[A-Z]/.test(w) && !/ly$/.test(lw) && (i > 0 || (parts[1] && look(parts[1].toLowerCase().replace(/[^a-z]/g, ''), 'verb')))) type = 'name';
      }
      if (!type) { out.push(part); prev = null; return; }
      // two nouns in a row are one thing: "pizza shop", "ice cream", "space station"
      if (type === 'noun' && prev && prev.type === 'noun' && !prev.post && !pre) {
        words[prev.k] += ' ' + w; prev.post = post;
        out[out.length - 1] = `${prev.pre}[noun:${prev.k}]${post}`;
        return;
      }
      const k = type[0] + (++n);
      words[k] = w;
      out.push(`${pre}[${type}:${k}]${post}`);
      prev = { type, k, pre, post };
    });
    if (!n) return { title: 'Your cartoon', story: '[sound:s1]', words: { s1: text.slice(0, 40) } };
    return { title: 'Your cartoon', story: out.join(' '), words, place };
  }

  // A few more beats after the sentence, so a film runs a little longer: the star does
  // something, shouts, a surprise guest turns up, and everyone joins in at the end.
  const FUN = {
    verbs: ['dance', 'spin', 'jump', 'flip', 'bounce', 'laugh', 'sing', 'float', 'wave', 'shake'],
    end: ['dance', 'laugh', 'jump', 'spin', 'sing', 'bounce'],
    sounds: ['HOORAY', 'WOW', 'YAHOO', 'OH NO', 'WHEEE', 'TA-DA', 'UH-OH', 'YIPPEE', 'HOLY MOLY', 'WOO-HOO'],
    adjs: ['giant', 'tiny', 'sparkly', 'silly', 'spooky', 'fuzzy', 'wobbly', 'rainbow'],
    guests: ['dinosaur', 'robot', 'unicorn', 'banana', 'duck', 'penguin', 'dragon', 'octopus', 'pineapple', 'helicopter', 'train', 'snail'],
  };
  function more(q, short) {
    if (!q || !q.words || q.story === '[sound:s1]') return q;
    const words = Object.assign({}, q.words);
    const used = new Set(Object.values(words).map((w) => Lex.stems(String(w).toLowerCase())[0]));
    for (const w of Object.values(words)) { const v = Lex.verb(String(w)).key; if (v) used.add(v); const nn = Lex.noun(String(w)); if (nn.known) used.add(nn.key); }
    const fresh = (list) => { const pool = list.filter((x) => !used.has(x)); const v = Util.pick(pool.length ? pool : list); used.add(v); return v; };
    let n = 0; const put = (v) => { const k = 'x' + (++n); words[k] = v; return k; };
    const star = q.story.match(/\[(name|noun):(\w+)\]/);
    const beats = [];
    if (star && !short) {
      const who = star[1] === 'name' ? `{${star[2]}}` : `the {${star[2]}}`;
      const Who = who[0] === 't' ? 'T' + who.slice(1) : who;
      const pool = [
        () => `Then ${who} began to [verb:${put(fresh(FUN.verbs))}]!`,
        () => `${Who} yelled [sound:${put(fresh(FUN.sounds))}]!`,
        () => { const g = put(fresh(FUN.guests)); return `Suddenly a [adjective:${put(fresh(FUN.adjs))}] [noun:${g}] appeared! The {${g}} began to [verb:${put(fresh(FUN.verbs))}].`; },
      ];
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      beats.push(pool[0](), pool[1]());
    }
    beats.push(`Everyone began to [verb:${put(fresh(FUN.end))}]!`);
    let story = q.story.trim();
    if (!/[.!?]$/.test(story)) story += '.';
    return Object.assign({}, q, { story: story + ' ' + beats.join(' '), words });
  }

  // Bản tiếng Việt: diễn đúng câu người dùng viết, rồi thêm vài nhịp có Chip
  const VFUN = [['dance', 'nhảy múa'], ['spin', 'xoay vòng'], ['jump', 'nhảy tưng tưng'], ['flip', 'lộn nhào'], ['laugh', 'cười khúc khích'], ['sing', 'hát vang'], ['wave', 'vẫy tay']];
  const VGUEST = [['dinosaur', 'khủng long'], ['robot', 'người máy'], ['unicorn', 'kỳ lân'], ['penguin', 'chim cánh cụt'], ['dragon', 'rồng'], ['octopus', 'bạch tuộc'], ['duck', 'vịt']];
  const VSOUND = ['HOAN HÔ', 'QUÁ ĐÃ', 'Ồ WOW', 'YEAH', 'TUYỆT VỜI'];
  function moreVi(q) {
    const words = Object.assign({}, q.words);
    const a = Util.pick(VFUN), g = Util.pick(VGUEST), end = Util.pick(VFUN), sound = Util.pick(VSOUND);
    Object.assign(words, { v1: a[0], g1: g[0], s1: sound, v2: end[0] });
    const beats = [
      ['Chip yelled [sound:s1]!', `Chip reo lên: “${sound}!”`],
      ['Suddenly a [noun:g1] appeared! The {g1} began to [verb:v1].', `Bỗng ${g[1]} xuất hiện và ${a[1]}!`],
      ['Everyone began to [verb:v2]!', `Cả nhà cùng ${end[1]} với Chip!`],
    ];
    return { words, beats };
  }
  // short: a card film, which gets sent and saved, keeps the sentence plus one closing beat
  function scriptFor(text, short) {
    Vi.on = Vi.isVietnamese(text);
    if (!Vi.on) return build(more(quick(text), short));
    const en = Vi.toEnglish(text) || 'Chip waves';
    const q = quick(en);
    const first = !q.words || q.story === '[sound:s1]' ? { words: { v0: 'wave' }, story: 'Chip [verb:v0]' } : q;
    const m = moreVi(first);
    if (short) m.beats = m.beats.slice(-1);
    const c = build(Object.assign({}, first, { words: m.words, story: first.story.replace(/[.!?]?$/, '.') + ' ' + m.beats.map((b) => b[0]).join(' ') }));
    // nơi chốn lấy thẳng từ câu tiếng Việt (kể cả tên hai chữ)
    const where = Vi.segment(text.split(/\s+/).map((w) => w.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '')).filter(Boolean)).find((s) => s.type === 'p');
    if (where) c.story.place = Lex.place(where.en).key || c.story.place;
    const own = c.story.steps.length - (short ? 1 : 4); // đủ: 3 nhịp thêm = 4 câu; ngắn: 1 câu
    c.caps = [...Array(Math.max(1, own)).fill(text), ...(short ? [m.beats[0][1]] : [m.beats[0][1], m.beats[1][1], m.beats[1][1], m.beats[2][1]])];
    return c;
  }

  function build(r) {
    if (!r || typeof r.story !== 'string') return null;
    const story = compileCustom(r.story.slice(0, 1600), String(r.title || 'Your cartoon').slice(0, 60));
    const blanks = story.steps.flatMap((s) => parseTemplate(s.text).filter((t) => t.t === 'blank'));
    if (!blanks.length) return null;
    const given = r.words && typeof r.words === 'object' ? r.words : {};
    const words = {};
    // open on the place the sentence names, or on a random one if it names none
    const pb = blanks.find((b) => b.type === 'place'), named = pb && given[pb.key] && Lex.place(String(given[pb.key]));
    story.place = named && named.key ? named.key : r.place && PLACES[r.place] ? r.place : Util.pick(Object.keys(PLACES).filter((k) => !k.startsWith('_')));
    for (const b of blanks) {
      const w = given[b.key];
      words[b.key] = typeof w === 'string' && w.trim() ? w.trim().slice(0, 40) : Util.pick((TYPES[b.type] || TYPES.word).ideas);
    }
    return { story, words };
  }

  // ---------------------------------------------------------------- the picture
  // The engine draws to a hidden canvas. Every frame, compose() copies it onto the TV picture
  // (a 4:3 canvas), lays any title card, static or credits on top, then ages it like an old
  // tube: black-and-white unless the Colour knob is on, scanlines, grain, hum bar, dark corners.
  S.fixedWidth = 1280; S.resize();
  const PW = 1024, PH = 768;   // the tube is 4:3
  const scr = document.createElement('canvas'); scr.width = PW; scr.height = PH;
  const sc = scr.getContext('2d');
  // the two dials run 0-10: colour (0 is black and white) and volume (0 is mute)
  const tv = { px: 320, levels: 6, sat: 10, vol: 6, lastSat: 10, lastVol: 6, sub: null, mode: null, onChange: null, scan: true,
    get colour() { return this.sat > 0; }, get muted() { return this.vol === 0; } };
  const mk = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
  const noise = (n, a) => mk(n, n, (g) => { const img = g.createImageData(n, n); for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = a; } g.putImageData(img, 0, 0); });
  const FX = {
    scan: sc.createPattern(mk(1, 4, (g) => { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, 0, 1, 1); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, 1, 1, 1); }), 'repeat'),
    grain: sc.createPattern(noise(192, 30), 'repeat'),
    snow: sc.createPattern(noise(256, 255), 'repeat'),
    vig: (() => { const g = sc.createRadialGradient(PW / 2, PH / 2, PH * 0.4, PW / 2, PH / 2, PW * 0.62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); return g; })()
  };
  // everything the set writes on screen uses a blocky caption/teletext face, a touch larger since it runs small
  const SERIF = 'head', SANS = 'body', FACE = '"VT323", "Courier New", monospace';
  const fontOf = (size) => `${Math.round(size * 1.45)}px ${FACE}`;
  if (document.fonts) document.fonts.load(`40px ${FACE}`).catch(() => {});
  function text(t, y, size, font, alpha) {
    sc.globalAlpha = alpha == null ? 1 : alpha;
    sc.font = fontOf(size, font);
    sc.shadowColor = 'rgba(255,250,235,.45)'; sc.shadowBlur = 10;   // phosphor bloom
    let s = size;
    while (sc.measureText(t).width > PW * 0.86 && s > 14) { s -= 2; sc.font = fontOf(s, font); }
    sc.fillText(t, PW / 2, y);
    sc.globalAlpha = 1; sc.shadowBlur = 0;
  }
  // Pixel art: shrink the cartoon to a low resolution and blow it back up with hard square pixels.
  // Each chunky pixel comes from a 2x2 block: where the block holds a line (one pixel far from the
  // rest) that pixel wins, so outlines stay solid instead of fading out; elsewhere the block is averaged. A gentle contrast curve and a few flat levels finish the look.
  const mid = document.createElement('canvas'), lo = document.createElement('canvas');
  const mg = mid.getContext('2d', { willReadFrequently: true }), lg = lo.getContext('2d');
  let loImg = null;
  function pixelate(src, sx, sy, sw, sh) {
    const cols = tv.px, rows = Math.round(cols * 3 / 4), W = cols * 2;
    if (lo.width !== cols) { lo.width = cols; lo.height = rows; mid.width = W; mid.height = rows * 2; loImg = lg.createImageData(cols, rows); }
    mg.imageSmoothingEnabled = true; mg.imageSmoothingQuality = 'high';
    mg.drawImage(src, sx, sy, sw, sh, 0, 0, mid.width, mid.height);
    const m = mg.getImageData(0, 0, mid.width, mid.height).data, d = loImg.data;
    const L = tv.levels, step = 255 / (L - 1);
    const curve = (v) => { v /= 255; v = v < 0.5 ? 2 * v * v : 1 - 2 * (1 - v) * (1 - v); return Math.round(v * 255 / step) * step; };
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i0 = ((y * 2) * W + x * 2) * 4, idx = [i0, i0 + 4, i0 + W * 4, i0 + W * 4 + 4];
      let sum = 0, r = 0, g = 0, b = 0; const lum = [];
      for (const i of idx) { const l = m[i] * 0.3 + m[i + 1] * 0.59 + m[i + 2] * 0.11; lum.push(l); sum += l; r += m[i]; g += m[i + 1]; b += m[i + 2]; }
      // the pixel that stands out most from its block: a dark line on a light scene, or a light line on a dark one
      let dark = idx[0], best = -1; for (let k = 0; k < 4; k++) { const dv = Math.abs(lum[k] - sum / 4); if (dv > best) { best = dv; dark = idx[k]; } }
      const o = (y * cols + x) * 4;
      if (best > 34) { d[o] = curve(m[dark]); d[o + 1] = curve(m[dark + 1]); d[o + 2] = curve(m[dark + 2]); }
      else { d[o] = curve(r / 4); d[o + 1] = curve(g / 4); d[o + 2] = curve(b / 4); }
      d[o + 3] = 255;
    }
    lg.putImageData(loImg, 0, 0);
    sc.imageSmoothingEnabled = false;
    sc.drawImage(lo, 0, 0, PW, PH);
    sc.imageSmoothingEnabled = true;
  }

  function compose(now) {
    const k = S.canvas.width / 1280;
    sc.globalCompositeOperation = 'source-over';
    pixelate(S.canvas, 100 * k, 0, 1080 * k, 720 * k);   // trim the sides a little, like overscan, then go chunky
    const m = tv.mode;
    if (m) {
      sc.textAlign = 'center'; sc.textBaseline = 'middle'; sc.fillStyle = '#0d0c0a';
      if (m.k === 'static') {
        sc.save(); sc.translate(-Math.random() * 256, -Math.random() * 256); sc.fillStyle = FX.snow; sc.fillRect(0, 0, PW + 256, PH + 256); sc.restore();
        sc.fillStyle = 'rgba(0,0,0,.45)'; sc.fillRect(0, PH / 2 - 50, PW, 100);
        sc.fillStyle = '#f2ead8'; text(L('Đang dò đài…', 'Tuning in…'), PH / 2, 54, SERIF);
      } else if (m.k === 'card') {
        sc.fillRect(0, 0, PW, PH);
        const a = Math.min(1, (now - m.t0) / 500);
        sc.fillStyle = '#efe6d2';
        text(L('Game9K giới thiệu', 'Game9K presents'), PH * 0.3, 30, SANS, a * 0.8);
        text(m.title, PH * 0.5, 70, SERIF, a);
        text(L('đạo diễn: ', 'directed by ') + m.by, PH * 0.7, 32, SANS, a * 0.85);
      } else if (m.k === 'end') {
        sc.fillRect(0, 0, PW, PH);
        sc.fillStyle = '#efe6d2';
        text(L('Hết', 'The End'), PH * 0.34, 92, SERIF);
        text(m.title, PH * 0.56, 34, SERIF, 0.9);
        text(L('Chơi vui, nghỉ đúng giờ nhé!', 'Have fun, and take a break on time!'), PH * 0.74, 24, SANS, 0.7);
      } else if (m.k === 'roll') {
        sc.fillRect(0, 0, PW, PH);
        let y = PH + 40 - (now - m.t0) * 0.1;
        sc.fillStyle = '#efe6d2';
        for (const l of m.lines) { if (y > -80 && y < PH + 80) text(l.t, y, l.s, l.f, l.a); y += l.h; }
        if (y < -40) m.done = true;
      }
    }
    if (tv.sat < 10) { sc.globalAlpha = 1 - tv.sat / 10; sc.globalCompositeOperation = 'saturation'; sc.fillStyle = '#808080'; sc.fillRect(0, 0, PW, PH); sc.globalAlpha = 1; }
    sc.globalCompositeOperation = 'multiply'; sc.fillStyle = '#f2e6d1'; sc.fillRect(0, 0, PW, PH);
    sc.globalCompositeOperation = 'source-over';
    // closed captions: the sentence being acted out, along the bottom of the picture
    if (!m && tv.sub) subtitles(tv.sub);
    // on-screen display when a dial is turned, like an old set's menu text
    const o = tv.osd, oa = o ? 1 - Math.max(0, (now - o.t0 - 1400) / 400) : 0;
    if (oa > 0) {
      sc.save(); sc.globalAlpha = oa; sc.textAlign = 'left'; sc.textBaseline = 'middle';
      sc.font = `66px ${FACE}`; sc.lineWidth = 8; sc.strokeStyle = 'rgba(0,0,0,.75)';
      const lv = o.k === 'colour' ? tv.sat : tv.vol;
      const label = o.k === 'colour' ? (lv ? L('MÀU', 'COLOUR') : L('ĐEN TRẮNG', 'BLACK & WHITE')) : (lv ? L('ÂM LƯỢNG', 'VOLUME') : L('TẮT TIẾNG', 'MUTE'));
      sc.strokeText(label, 70, 90); sc.fillStyle = o.k === 'colour' && lv ? '#7dff8a' : '#f4f1e8'; sc.fillText(label, 70, 90);
      if (lv) { sc.font = `60px ${FACE}`; sc.strokeText(String(lv), 70 + 10 * 34 + 14, 141); sc.fillText(String(lv), 70 + 10 * 34 + 14, 141); }
      for (let i = 0; i < 10; i++) { sc.fillStyle = 'rgba(0,0,0,.7)'; sc.fillRect(66 + i * 34, 124, 30, 34); sc.fillStyle = i < lv ? (o.k === 'colour' ? `hsl(${i * 34},90%,60%)` : '#f4f1e8') : 'rgba(255,255,255,.18)'; sc.fillRect(70 + i * 34, 128, 22, 26); }
      sc.restore();
    }
    if (tv.scan) { sc.fillStyle = FX.scan; sc.fillRect(0, 0, PW, PH); }
    sc.save(); sc.translate(-Math.random() * 192, -Math.random() * 192); sc.fillStyle = FX.grain; sc.fillRect(0, 0, PW + 192, PH + 192); sc.restore();
    const y = ((now / 7000) % 1) * PH * 1.6 - PH * 0.3;
    const hb = sc.createLinearGradient(0, y - 70, 0, y + 70);
    hb.addColorStop(0, 'rgba(255,255,255,0)'); hb.addColorStop(0.5, 'rgba(255,255,255,.06)'); hb.addColorStop(1, 'rgba(255,255,255,0)');
    sc.fillStyle = hb; sc.fillRect(0, y - 70, PW, 140);
    sc.fillStyle = `rgba(255,255,255,${(Math.random() * 0.025).toFixed(3)})`; sc.fillRect(0, 0, PW, PH);
    sc.fillStyle = FX.vig; sc.fillRect(0, 0, PW, PH);
    if (tv.recording) { sc.save(); sc.textAlign = 'right'; sc.textBaseline = 'top'; sc.font = `34px ${FACE}`; sc.lineWidth = 6; sc.strokeStyle = 'rgba(0,0,0,.7)'; sc.strokeText('game9k.com/chip/tv', PW - 28, 24); sc.fillStyle = '#ffd27a'; sc.fillText('game9k.com/chip/tv', PW - 28, 24); sc.restore(); }
  }
  // captions: white on black boxes, the words it drew picked out in gold, wrapped to two lines
  function subtitles(segs) {
    const size = 60, pad = 14, lh = 60, maxW = PW * 0.84;
    sc.save(); sc.textBaseline = 'middle'; sc.textAlign = 'left';
    const words = [];
    for (const g of segs) for (const w of g.v.split(/(\s+)/)) if (w) words.push({ w, hi: g.hi });
    const lines = [[]]; let width = 0;
    const wOf = (x) => { sc.font = `${size}px ${FACE}`; return sc.measureText(x.w).width; };
    for (const x of words) {
      const ww = wOf(x);
      if (/^\s+$/.test(x.w)) { if (lines[lines.length - 1].length) { lines[lines.length - 1].push(x); width += ww; } continue; }
      if (width + ww > maxW && lines[lines.length - 1].length && lines.length < 2) { lines.push([]); width = 0; }
      lines[lines.length - 1].push(x); width += ww;
    }
    const bottom = PH - 58;
    lines.forEach((ln, i) => {
      while (ln.length && /^\s+$/.test(ln[ln.length - 1].w)) ln.pop();
      const lw = ln.reduce((t, x) => t + wOf(x), 0), y = bottom - (lines.length - 1 - i) * lh;
      let x = (PW - lw) / 2;
      sc.fillStyle = 'rgba(0,0,0,.78)'; sc.fillRect(x - pad, y - lh / 2 + 3, lw + pad * 2, lh - 6);
      for (const p of ln) { const ww = wOf(p); sc.fillStyle = p.hi ? '#ffd76a' : '#f6f2e8'; sc.fillText(p.w, x, y); x += ww; }
    });
    sc.restore();
  }

  // ---------------------------------------------------------------- the dials: click, scroll, drag or arrow keys
  let unlocked = false;   // browsers only allow sound after someone touches the page
  const soundOn = () => { Sfx.on = unlocked && tv.vol > 0; if (Sfx.ctx()) Sfx.out().gain.value = Math.pow(tv.vol / 10, 1.6) * 1.3; };
  // the mechanical clunk of a detent: a real sound, so it plays even when the set is muted
  function clunk(pitch) {
    try { const ac = Sfx.ctx(); if (!ac) return; const b = ac.createBuffer(1, ac.sampleRate * 0.045, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 7);
      const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); src.buffer = b; f.type = 'bandpass'; f.frequency.value = pitch || 1900; f.Q.value = 1.4; g.gain.value = 0.45;
      src.connect(f).connect(g).connect(ac.destination); src.start(); } catch (e) {}
  }
  function setDial(k, level, how) {
    level = Math.max(0, Math.min(10, Math.round(level)));
    const prev = k === 'colour' ? tv.sat : tv.vol;
    if (k === 'colour') { tv.sat = level; if (level) tv.lastSat = level; } else { tv.vol = level; if (level) tv.lastVol = level; }
    unlocked = true; soundOn();
    tv.osd = { k, t0: performance.now() };
    if (level !== prev || how === 'click') clunk(k === 'colour' ? 1700 : 2100);
    if (k === 'sound' && level && level !== prev) {
      // the set answers at its new loudness: a speaker pop of static when it comes on, then a beep per notch
      if (!prev) Sfx.noise(0.35, 0.35, 5200, 0, 0.7);
      Sfx.tone('sine', 640 + level * 70, 640 + level * 70, 0.09, 0.16, prev ? 0 : 0.18);
    }
    sync();
  }
  const turn = (k, d) => setDial(k, (k === 'colour' ? tv.sat : tv.vol) + d, 'turn');
  const toggle = (k) => k === 'colour' ? setDial(k, tv.sat ? 0 : tv.lastSat, 'click') : setDial(k, tv.vol ? 0 : tv.lastVol, 'click');
  window.TVScreen = {
    canvas: scr, compose, state: tv, turn, stage: S,
    toggleColour() { toggle('colour'); },
    toggleSound() { toggle('sound'); }
  };
  function wire(el, k) {
    let drag = null, dragged = false, acc = 0;
    // the dial keeps sending out rings until someone has a go with it
    const used = (e) => { if (e.key !== 'Tab' && e.key !== 'Shift') el.classList.add('used'); };
    ['pointerdown', 'wheel', 'keydown'].forEach((ev) => el.addEventListener(ev, used, { passive: true }));
    el.addEventListener('click', () => { if (dragged) { dragged = false; return; } toggle(k); });
    el.addEventListener('wheel', (e) => { e.preventDefault(); acc += e.deltaY; while (Math.abs(acc) >= 40) { turn(k, acc < 0 ? 1 : -1); acc -= Math.sign(acc) * 40; } }, { passive: false });
    el.addEventListener('keydown', (e) => {
      const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 3, PageDown: -3 }[e.key];
      if (e.key === 'Home') { e.preventDefault(); setDial(k, 0, 'turn'); } else if (e.key === 'End') { e.preventDefault(); setDial(k, 10, 'turn'); } else if (d) { e.preventDefault(); turn(k, d); }
    });
    el.addEventListener('pointerdown', (e) => { drag = { y: e.clientY, x: e.clientX }; dragged = false; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const moved = (drag.y - e.clientY) + (e.clientX - drag.x);   // up or right turns it up
      if (Math.abs(moved) >= 16) { dragged = true; turn(k, Math.sign(moved)); drag.y = e.clientY; drag.x = e.clientX; }
    });
    const end = () => { drag = null; };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }

  // ---------------------------------------------------------------- director's name (remembered)
  const store = { get() { try { return localStorage.getItem('dl-director') || ''; } catch (e) { return ''; } }, set(v) { try { localStorage.setItem('dl-director', v); } catch (e) {} } };
  $('who').value = store.get();
  $('who').addEventListener('change', () => store.set($('who').value.trim()));
  const director = () => $('who').value.trim().slice(0, 40) || L('Bạn', 'You');

  // ---------------------------------------------------------------- player
  let R = 0, last = null;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  function caption(step, words, line) {
    if (line) { tv.sub = [{ v: line }]; $('cap').textContent = line; return; }
    const marked = renderTokens(parseTemplate(step.text), words, (v) => `${v}`, () => '___');
    tv.sub = marked.split(/([^]*)/).filter(Boolean).map((v) => v[0] === '' ? { v: v.slice(1, -1), hi: true } : { v });
    $('cap').textContent = tv.sub.map((g) => g.v).join('');
  }

  async function film(c, run) {
    const { story, words } = c;
    S.reset(story.place); S.crowdLimit = story.crowd || 4;
    for (const op of story.setup || []) { await runOp(S, op, words); if (run !== R) return false; }
    for (const step of story.steps) {
      if (run !== R) return false;
      caption(step, words, c.caps && c.caps[story.steps.indexOf(step)]);
      await new StepRunner(S, step, words).run();
      if (run !== R) return false;
      await S.wait(1.1);
    }
    return run === R;
  }

  function cast(c) {
    const seen = new Set(), stars = [], places = [], sounds = [];
    let adj = null;
    for (const step of c.story.steps) for (const t of parseTemplate(step.text)) {
      if (t.t !== 'blank') { if (t.t === 'ref' || /\S/.test(t.v)) adj = null; continue; }
      const w = c.words[t.key]; if (!w) continue;
      const k = w.toLowerCase();
      if (t.type === 'adjective' || t.type === 'color') { adj = w; continue; }
      if (['name', 'noun', 'animal', 'food', 'plural'].includes(t.type) && !seen.has(k)) { seen.add(k); stars.push(t.type === 'name' ? w : `${adj ? adj + ' ' : ''}${w}`); }
      else if (t.type === 'place' && !places.includes(w)) places.push(w);
      else if (t.type === 'sound' && !sounds.includes(w)) sounds.push(w);
      adj = null;
    }
    const cap1 = (n) => (Vi.on ? String(n).split(' ').map(Vi.word).reverse().join(' ') : String(n)).replace(/^the /i, '').replace(/^./, (m) => m.toUpperCase());
    return { stars: stars.slice(0, 6).map(cap1), places: places.slice(0, 3).map(cap1), sounds: sounds.slice(0, 3).map(cap1) };
  }

  function creditLines(c) {
    const { stars, places, sounds } = cast(c);
    const out = [{ t: L('Hết', 'The End'), s: 92, f: SERIF, h: 120 }, { t: c.title, s: 44, f: SERIF, h: 130 }];
    const role = (r, names) => { if (!names.length) return; out.push({ t: r, s: 24, f: SANS, a: 0.7, h: 44 }); names.forEach((n, i) => out.push({ t: n, s: 40, f: SERIF, h: i === names.length - 1 ? 96 : 52 })); };
    role(L('Đạo diễn', 'Directed by'), [c.by]); role(L('Diễn viên', 'Starring'), ['Chip', ...stars.filter((n) => !Chip.isName(n))]); role(L('Bối cảnh', 'Location'), places); role(L('Tiếng động', 'Sounds'), sounds); role(L('Linh vật', 'Mascot'), ['Chip · Game9K']);
    out.push({ t: L('Chơi vui, nghỉ đúng giờ nhé!', 'Have fun, and take a break on time!') + ' · game9k.com', s: 22, f: SANS, a: 0.6, h: 40 });
    return out;
  }

  async function reel(c, run) {
    S.speedMul = c.card ? 2 : 1;   // card films are short enough to post
    tv.sub = null; $('cap').textContent = c.title + L(', đạo diễn ', ', directed by ') + c.by;
    tv.mode = { k: 'card', t0: performance.now(), title: c.title, by: c.by };
    Sfx.play('music');
    await sleep(3000); if (run !== R) return false;
    tv.mode = null;
    if (!(await film(c, run))) return false;
    await S.wait(0.8); if (run !== R) return false;
    tv.sub = null; $('cap').textContent = L('Hết', 'The End');
    // a card film ends on one still card instead of rolling credits
    if (c.card) { tv.mode = { k: 'end', title: c.title }; await sleep(3000); if (run !== R) { hush(); return false; } hush(); return true; }
    const m = { k: 'roll', t0: performance.now(), lines: creditLines(c), done: false };
    tv.mode = m;
    if (Sfx.on) Sfx.music.start(0.22);
    while (!m.done) { await sleep(200); if (run !== R) { hush(); return false; } }
    hush();
    return true;
  }
  const hush = () => { if (Sfx.music.timer) Sfx.music.stop(0.6); };

  async function show(c) {
    hush();
    const run = ++R; tv.mode = null;
    $('again').hidden = true; toTV();
    $('share').hidden = !c.card;
    if (!(await reel(c, run))) return false;
    tv.mode = null; $('cap').textContent = L('Xem lại, hoặc viết câu chuyện mới.', 'Replay it, or type a new one.');
    $('again').hidden = false;
    return true;
  }

  function toTV() {
    const t = $('room'), r = t.getBoundingClientRect();
    if (r.top < -r.height * 0.3 || r.bottom > innerHeight + r.height * 0.3) t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }

  const nice = (t) => t.replace(/\s+/g, ' ').trim().replace(/[.!?]+$/, '').replace(/^./, (m) => m.toUpperCase()).slice(0, 60);

  // ---------------------------------------------------------------- demo loop until someone types
  const DEMO = L(['Chip nhảy múa trên mặt trăng', 'Một con rồng màu tím hát trong công viên', 'Chip tặng quà ở Bắc Cực'], ['Chip dances on the moon', 'a purple dragon sings in the park', 'Chip flies to the north pole']);
  let demo = true, started = false;
  tv.mode = { k: 'static' };   // snow until the first reel starts
  // the demo waits for the set to be on screen, so its title card isn't missed while the room loads
  async function startDemo() {
    if (started) return; started = true;
    const run = ++R;
    for (let i = 0; demo && run === R; i++) {
      const c = scriptFor(DEMO[i % DEMO.length]);
      c.title = nice(DEMO[i % DEMO.length]); c.by = 'Chip';
      if (!(await reel(c, run)) || !demo) break;
      await S.wait(1);
    }
  }
  // a film someone sent (#f=who.does.what.where) plays instead of the demo
  const sent = (location.hash.match(/^#f=([a-z.]+)$/) || [])[1];
  const first = Cards.pick(sent) ? () => { if (!started) draw(Cards.sentence(sent), sent); } : startDemo;
  TVScreen.ready = first;
  setTimeout(first, 12000);   // in case the set never reports in


  function draw(text, card) {
    demo = false; started = true; tv.mode = null;
    store.set($('who').value.trim());
    unlocked = true; soundOn();
    const c = card ? Cards.seeded(card, () => scriptFor(text, true)) : scriptFor(text);
    c.title = nice(text);
    // a card film can be sent and saved, so it carries no typed text, not even the director's name
    c.card = card || null;
    c.by = card ? L('Bạn', 'You') : director();
    last = c;
    show(c);
  }

  $('f').onsubmit = (e) => {
    e.preventDefault();
    const t = $('q').value.trim();
    if (!t) { $('q').focus(); $('q').animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 250 }); return; }
    draw(t);
  };
  for (const b of document.querySelectorAll('.ideas button:not(#use-cards)')) b.onclick = () => { $('q').value = b.textContent; draw(b.textContent); };
  $('again').onclick = () => { if (!last) return; if (!last.card) last.by = director(); show(last); };

  // ---------------------------------------------------------------- cards: build, send, QR, save
  const selects = Cards.SETS.map(([vi, en, list], i) => {
    const s = document.createElement('select');
    s.setAttribute('aria-label', L(vi, en));
    for (const [id, a, b] of list) s.add(new Option(L(a, b), id));
    const chosen = Cards.pick(sent);
    if (chosen) s.value = chosen[i][0];
    $('picks').appendChild(s);
    return s;
  });
  const code = () => selects.map((s) => s.value).join('.');
  const mode = (cards) => { $('cards').hidden = !cards; $('typing').hidden = cards; };
  $('use-cards').onclick = () => mode(true);
  $('use-typing').onclick = () => mode(false);
  $('film-cards').onclick = () => draw(Cards.sentence(code()), code());
  if (Cards.pick(sent)) mode(true);

  const link = () => { const lang = new URLSearchParams(location.search).get('lang') || 'vi'; return `${location.origin}${lang === 'vi' ? '' : '/' + lang}/chip/tv#f=${last.card}`; };
  const note = (t) => { $('note').textContent = t; };
  $('send').onclick = async () => {
    const url = link();
    try {
      if (navigator.share) await navigator.share({ title: last.title, url });
      else { await navigator.clipboard.writeText(url); note(L('Đã chép link. Dán vào tin nhắn để gửi.', 'Link copied. Paste it into a message.')); }
    } catch (e) { if (!e || e.name !== 'AbortError') note(url); }
  };
  $('qr').onclick = () => {
    const q = qrcode(0, 'M'); q.addData(link()); q.make();
    $('qr-box').innerHTML = q.createSvgTag({ cellSize: 6, margin: 4, scalable: true });
    $('qr-dialog').showModal();
  };

  // Save: play the film again from the start while recording the picture and the sound, on this device only.
  const TYPE = window.MediaRecorder && scr.captureStream && ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find((t) => MediaRecorder.isTypeSupported(t));
  $('save').hidden = !TYPE;
  let file = null;
  $('save').onclick = async () => {
    if (tv.recording) return;
    unlocked = true; soundOn();
    const film = last, stream = scr.captureStream(30), track = Sfx.streamTrack();
    if (track) stream.addTrack(track);
    const rec = new MediaRecorder(stream, { mimeType: TYPE, videoBitsPerSecond: 2000000 }), parts = [];
    rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
    const stopped = new Promise((r) => { rec.onstop = r; });
    tv.recording = true; $('save').disabled = true; $('keep').hidden = true;
    note(L('Đang quay, giữ màn hình này mở đến hết phim…', 'Recording, keep this screen open until the film ends…'));
    rec.start(1000);
    const whole = await show(film);
    rec.stop(); await stopped;
    tv.recording = false; $('save').disabled = false;
    stream.getVideoTracks().forEach((t) => t.stop());
    if (!whole) { note(''); return; }
    const type = TYPE.split(';')[0];
    file = new File(parts, `chip-tv.${type === 'video/mp4' ? 'mp4' : 'webm'}`, { type });
    note(L('Quay xong.', 'Your film is ready.')); $('keep').hidden = false;
  };
  $('keep').onclick = async () => {
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  };

  function sync() {
    for (const [id, v] of [['vol', tv.vol], ['tint', tv.sat]]) {
      $(id).setAttribute('aria-valuenow', String(v));
      $(id).setAttribute('aria-valuetext', v ? String(v) : L('tắt', 'off'));
      $(id).querySelector('em').textContent = v ? String(v) : L('tắt', 'off');
    }
    if (tv.onChange) tv.onChange();
  }
  wire($('vol'), 'sound');
  wire($('tint'), 'colour');
  sync();
})();
