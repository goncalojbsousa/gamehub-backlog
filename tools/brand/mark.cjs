// Game9K mark: the "9" is a small planet with an orbit, a four-point gold star, two dots.
const NIGHT = '#1E1B4B', GOLD = '#FBBF24', DEEP = '#0B1026', CREAM = '#F7F5F2';
let UID = 0;
const R = (d) => (d * Math.PI) / 180;
function orbitPt(cx, cy, rx, ry, rot, t) {
  const x = rx * Math.cos(R(t)), y = ry * Math.sin(R(t));
  return [cx + x * Math.cos(R(rot)) - y * Math.sin(R(rot)), cy + x * Math.sin(R(rot)) + y * Math.cos(R(rot))];
}
function star(cx, cy, s, fill) {
  const k = s * 0.22; // waist
  return `<path d="M${cx} ${cy - s} C${cx + k} ${cy - k} ${cx + k} ${cy - k} ${cx + s} ${cy} C${cx + k} ${cy + k} ${cx + k} ${cy + k} ${cx} ${cy + s} C${cx - k} ${cy + k} ${cx - k} ${cy + k} ${cx - s} ${cy} C${cx - k} ${cy - k} ${cx - k} ${cy - k} ${cx} ${cy - s}Z" fill="${fill}"/>`;
}
/**
 * opts: ink (planet + tail), ring (orbit + star), bg (gap colour), detail ('full'|'small'),
 * season: undefined|'christmas'|'tet'|'forty'|'renewal'|'connect'
 */
function mark({ ink = NIGHT, ring = GOLD, bg = CREAM, detail = 'full', season, k = true } = {}) {
  const cx = 46, cy = 42, r = 21;
  const o = { cx, cy, rx: 37, ry: 11.5, rot: -22 };
  const sw = detail === 'small' ? 6 : 4.2;
  const p0 = orbitPt(o.cx, o.cy, o.rx, o.ry, o.rot, 180), p1 = orbitPt(o.cx, o.cy, o.rx, o.ry, o.rot, 0);
  const arc = (sweep) => `M${p0[0].toFixed(2)} ${p0[1].toFixed(2)} A${o.rx} ${o.ry} ${o.rot} 0 ${sweep} ${p1[0].toFixed(2)} ${p1[1].toFixed(2)}`;
  const back = arc(1), front = arc(0);
  const tail = `M${cx + r - 6} ${cy} V${cy + 18} C${cx + r - 6} ${cy + 38} ${cx + 2} ${cy + 46} ${cx - 16} ${cy + 46}`;
  const out = [];
  const ringStroke = (d, extra = '') => `<path d="${d}" fill="none" stroke="${ring}" stroke-width="${sw}" stroke-linecap="round"${extra}/>`;
  // orbit behind the planet
  if (season === 'forty') {
    for (let i = 0; i < 40; i++) { const [x, y] = orbitPt(o.cx, o.cy, o.rx, o.ry, o.rot, 180 + (i * 360) / 40); if (Math.sin(R(180 + (i * 360) / 40)) < 0) out.push(`<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="1.5" fill="${ring}"/>`); }
  } else out.push(ringStroke(back));
  // the 9: tail then planet
  out.push(`<path d="${tail}" fill="none" stroke="${ink}" stroke-width="${detail === 'small' ? 13.5 : 12}" stroke-linecap="round"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${ink}"/>`);
  // orbit in front, with a thin gap in the background colour so it reads as passing in front
  if (season === 'forty') {
    for (let i = 0; i < 40; i++) { const a = 180 + (i * 360) / 40; const [x, y] = orbitPt(o.cx, o.cy, o.rx, o.ry, o.rot, a); if (Math.sin(R(a)) >= 0) out.push(`<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${detail === 'small' ? 2.4 : 1.7}" fill="${ring}" stroke="${bg}" stroke-width="1.2"/>`); }
  } else {
    const id = `g9k-clip-${++UID}`;
    out.push(`<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r + 0.5}"/></clipPath>`);
    out.push(`<path d="${front}" fill="none" stroke="${bg}" stroke-width="${sw + 3.4}" clip-path="url(#${id})"/>`);
    out.push(ringStroke(front));
  }
  // two friends on the orbit
  if (detail === 'full' && season !== 'forty') {
    for (const t of [212, 232]) { const [x, y] = orbitPt(o.cx, o.cy, o.rx, o.ry, o.rot, t); out.push(`<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="2.9" fill="${ink}"/>`); }
  }
  // the K: same weight and round ends as the 9; its upper arm reaches for the star
  if (k) {
    const kx = 101, top = 27, bot = 88, jy = 63;
    out.push(`<path d="M${kx} ${top} V${bot}" fill="none" stroke="${ink}" stroke-width="${detail === 'small' ? 13.5 : 12}" stroke-linecap="round"/>`);
    out.push(`<path d="M${kx + 2} ${jy} L${kx + 24} ${top + 14}" fill="none" stroke="${ink}" stroke-width="${detail === 'small' ? 13.5 : 12}" stroke-linecap="round"/>`);
    out.push(`<path d="M${kx + 9} ${jy - 7} L${kx + 27} ${bot}" fill="none" stroke="${ink}" stroke-width="${detail === 'small' ? 13.5 : 12}" stroke-linecap="round"/>`);
  }
  // the star: at the tip of the K's upper arm (or where the orbit ends, for the 9 alone)
  const [sx, sy] = k ? [138, 25] : [p1[0] + 4, p1[1] - 12];
  const s = detail === 'small' ? 13 : 11;
  if (season === 'christmas') {
    out.push(`<circle cx="${sx}" cy="${sy}" r="${s * 0.95}" fill="${ring}" opacity="0.22"/>`);
    out.push(star(sx, sy, s * 1.1, ring));
    for (const [x, y, k] of [[14, 14, 3], [24, 6, 2], [88, 66, 2.6]]) out.push(`<g stroke="${ring}" stroke-width="1.3" stroke-linecap="round"><path d="M${x - k} ${y}H${x + k}M${x} ${y - k}V${y + k}M${x - k * 0.7} ${y - k * 0.7}L${x + k * 0.7} ${y + k * 0.7}M${x - k * 0.7} ${y + k * 0.7}L${x + k * 0.7} ${y - k * 0.7}"/></g>`);
  } else if (season === 'tet') {
    // five-petal apricot blossom
    const pr = s * 0.48;
    for (let i = 0; i < 5; i++) { const a = -90 + i * 72; const px = sx + Math.cos(R(a)) * pr * 0.95, py = sy + Math.sin(R(a)) * pr * 0.95; out.push(`<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="${pr.toFixed(2)}" fill="${ring}"/>`); }
    out.push(`<circle cx="${sx}" cy="${sy}" r="${(pr * 0.45).toFixed(2)}" fill="${ink}"/>`);
  } else if (season === 'renewal') {
    out.push(star(sx, sy, s, ring));
    // sprout on top of the planet
    out.push(`<path d="M${cx - 2} ${cy - r + 1} C${cx - 3} ${cy - r - 7} ${cx - 2} ${cy - r - 10} ${cx} ${cy - r - 12}" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>`);
    out.push(`<path d="M${cx} ${cy - r - 10} C${cx + 6} ${cy - r - 17} ${cx + 13} ${cy - r - 14} ${cx + 13} ${cy - r - 14} C${cx + 10} ${cy - r - 7} ${cx + 4} ${cy - r - 6} ${cx} ${cy - r - 10}Z" fill="${ring}"/>`);
    out.push(`<path d="M${cx - 1} ${cy - r - 6} C${cx - 6} ${cy - r - 12} ${cx - 12} ${cy - r - 10} ${cx - 12} ${cy - r - 10} C${cx - 9} ${cy - r - 4} ${cx - 4} ${cy - r - 3} ${cx - 1} ${cy - r - 6}Z" fill="${ring}"/>`);
  } else if (season === 'connect') {
    const pts = [[sx, sy, s * 0.8], [sx - 16, sy - 9, s * 0.45], [sx - 30, sy - 4, s * 0.38], [sx + 4, sy + 17, s * 0.4]];
    out.push(`<path d="M${pts[2][0]} ${pts[2][1]} L${pts[1][0]} ${pts[1][1]} L${pts[0][0]} ${pts[0][1]} L${pts[3][0]} ${pts[3][1]}" fill="none" stroke="${ring}" stroke-width="1.2" stroke-dasharray="1.5 2.2" stroke-linecap="round"/>`);
    for (const [x, y, k] of pts) out.push(star(x, y, k, ring));
  } else out.push(star(sx, sy, s, ring));
  return out.join('');
}
// The 9K mark is drawn in a 150 x 100 box. Square tiles (app icon) centre it.
function svg(inner, { size = 100, bg = null, rounded = false, pad = 0, wide = true } = {}) {
  if (!bg && !rounded) {
    const w = wide ? 150 : 100;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 100" width="${Math.round((size * w) / 100)}" height="${size}">${inner}</svg>`;
  }
  // square tile: fit the 150-wide drawing inside, centred
  const w = wide ? 150 : 100, inside = 100 - 2 * pad, sc = inside / w, oy = (100 - 100 * sc) / 2;
  const b = `<rect width="100" height="100" ${rounded ? 'rx="22"' : ''} fill="${bg}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}">${b}<g transform="translate(${pad} ${oy.toFixed(2)}) scale(${sc.toFixed(4)})">${inner}</g></svg>`;
}
module.exports = { mark, svg, NIGHT, GOLD, DEEP, CREAM };
