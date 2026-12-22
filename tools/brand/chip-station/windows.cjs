/**
 * Trạm 9KShip: what is outside the window, one drawing for each stage of the Journey
 * (docs/nghiep-vu/78-cua-so-tram-theo-chang.md). Used by make.cjs; the frame stays the same.
 *
 * Sizes and places are worked out from real numbers, not by eye:
 *  - Earth: true star positions, seen from Ho Chi Minh City on 22 December at 20:00.
 *  - Moon, Mars, Mercury share one zoom (PX_NEAR), so the discs compare as they do in the sky.
 *  - Europa, Miranda, Triton share another (PX_MOONS).
 *  - Saturn: ring edges, gap and the shadow on the rings from the radii in kilometres.
 * Daylight scenes show no stars: next to sunlit ground or a sunlit planet they are too faint.
 * On the airless scenes the viewer stands near the north pole of the near side: the planet sits low,
 * north is up, and the Sun lights the ground and the planet from the same side (the right).
 */
const O = '#1E1B4B';
const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
const f1 = (n) => +n.toFixed(1);
const poly = (pts) => 'M' + pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L') + 'Z';
const SKY = '#05060F';

// ── Real numbers (km) ───────────────────────────────────────────────────────────────────
const DATA = {
    earthR: 6371, moonOrbit: 384400,
    sunR: 695700, marsAu: 1.524, mercuryPerihelionAu: 0.3075, au: 149597870.7,
    jupiterR: 71492, europaOrbit: 671100,
    uranusR: 25559, mirandaOrbit: 129900, uranusRing: 51149,
    neptuneR: 24764, tritonOrbit: 354800,
    // Saturn: equator, pole, then the edges of the C, B and A rings.
    saturnR: 60268, saturnPolar: 54364, ringC: 74658, ringB: 92000, ringBOut: 117580, ringA: 122170, ringAOut: 136775, encke: 133589,
};
/** Apparent width in degrees of a ball of radius r seen from distance d. */
const width = (r, d) => 2 * deg(Math.asin(r / d));
const PX_NEAR = 28; // pixels a degree
const PX_MOONS = 8;
const DISC = {
    moon: (PX_NEAR * width(DATA.earthR, DATA.moonOrbit)) / 2,
    mars: (PX_NEAR * width(DATA.sunR, DATA.marsAu * DATA.au)) / 2,
    mercury: (PX_NEAR * width(DATA.sunR, DATA.mercuryPerihelionAu * DATA.au)) / 2,
    jupiter: (PX_MOONS * width(DATA.jupiterR, DATA.europaOrbit)) / 2,
    uranus: (PX_MOONS * width(DATA.uranusR, DATA.mirandaOrbit)) / 2,
    neptune: (PX_MOONS * width(DATA.neptuneR, DATA.tritonOrbit)) / 2,
};

/** The night side of a ball lit from the right; `lit` is the share of the disc in sunlight. */
const night = (cx, cy, r, lit, ry = r, fill = SKY) => {
    const one = (k, o) => {
        const x = Math.abs(2 * k - 1) * r;
        return `<path d="M${f1(cx)} ${f1(cy - ry)}A${f1(r)} ${f1(ry)} 0 0 0 ${f1(cx)} ${f1(cy + ry)}A${f1(x)} ${f1(ry)} 0 0 ${k > 0.5 ? 1 : 0} ${f1(cx)} ${f1(cy - ry)}Z" fill="${fill}" opacity="${o}"/>`;
    };
    return one(lit - 0.05, 0.35) + one(lit, 0.55) + one(lit + 0.04, 0.93);
};
/** A round crater on level ground, Sun low on the right: right inner wall dark, left wall bright. */
const crater = (x, y, r, dark, light) =>
    `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * 0.3)}" fill="${dark}"/><path d="M${x - r} ${y}A${r} ${f1(r * 0.3)} 0 0 0 ${x} ${f1(y + r * 0.3)}Q${f1(x - r * 0.55)} ${f1(y + r * 0.1)} ${x - r} ${y}Z" fill="${light}"/><path d="M${x - r} ${y}A${r} ${f1(r * 0.3)} 0 0 1 ${x + r} ${y}" fill="none" stroke="${light}" stroke-width="1.4"/>`;
/** A rock with its long shadow, by default to the left (Sun on the right); `to` is where the shadow ends. */
const rock = (x, y, s, dark, light, shadow, [tx, ty] = [-3.4, 0.3]) =>
    `<path d="M${f1(x - s * 0.7)} ${f1(y - s * 0.3)}L${f1(x + s * tx)} ${f1(y + s * ty)}L${f1(x + s * 0.8)} ${f1(y + s * 0.42)}Z" fill="${shadow}" opacity="0.7"/><path d="M${f1(x - s)} ${f1(y + s * 0.4)}L${f1(x - s * 0.6)} ${f1(y - s * 0.6)}L${f1(x + s * 0.2)} ${f1(y - s * 0.9)}L${f1(x + s)} ${f1(y + s * 0.4)}Z" fill="${light}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><path d="M${f1(x - s)} ${f1(y + s * 0.4)}L${f1(x - s * 0.6)} ${f1(y - s * 0.6)}L${f1(x + s * 0.2)} ${f1(y - s * 0.9)}L${f1(x - s * 0.1)} ${f1(y + s * 0.4)}Z" fill="${dark}"/>`;
const ground = (d, fill, sw = 2.4) => `<path d="${d}V190H0Z" fill="${fill}" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"/>`;
const sky = (fill) => `<rect width="340" height="190" fill="${fill}"/>`;

// ── 1 · Earth: the real evening sky of December ─────────────────────────────────────────
// Right ascension (h), declination (°), magnitude, colour (J2000).
const STARS = {
    Betelgeuse: [5.919, 7.407, 0.5, '#FFB37A'], Rigel: [5.242, -8.202, 0.13, '#BFD9FF'], Bellatrix: [5.419, 6.35, 1.64, '#CFE0FF'], Saiph: [5.796, -9.67, 2.06, '#CFE0FF'],
    Mintaka: [5.533, -0.299, 2.23, '#CFE0FF'], Alnilam: [5.604, -1.202, 1.69, '#CFE0FF'], Alnitak: [5.679, -1.943, 1.77, '#CFE0FF'], Hatysa: [5.591, -5.91, 2.77, '#CFE0FF'], Meissa: [5.586, 9.934, 3.39, '#CFE0FF'], Pi3Ori: [4.831, 6.961, 3.19, '#F5F3FF'],
    Aldebaran: [4.599, 16.509, 0.86, '#FFC08A'], Elnath: [5.438, 28.608, 1.65, '#CFE0FF'], ZetaTau: [5.627, 21.143, 3, '#CFE0FF'], GammaTau: [4.33, 15.628, 3.65, '#FFE2B8'], DeltaTau: [4.382, 17.543, 3.76, '#FFE2B8'], EpsilonTau: [4.477, 19.18, 3.53, '#FFE2B8'], Theta2Tau: [4.478, 15.871, 3.4, '#F5F3FF'],
    Alcyone: [3.791, 24.105, 2.87, '#CFE0FF'], Atlas: [3.819, 24.053, 3.63, '#CFE0FF'], Electra: [3.748, 24.113, 3.7, '#CFE0FF'], Maia: [3.763, 24.368, 3.87, '#CFE0FF'],
    Sirius: [6.752, -16.716, -1.46, '#E6F0FF'], Mirzam: [6.378, -17.956, 1.98, '#CFE0FF'], Adhara: [6.977, -28.972, 1.5, '#CFE0FF'], Wezen: [7.14, -26.393, 1.83, '#FFF3D6'], Procyon: [7.655, 5.225, 0.37, '#FFF8E7'], Gomeisa: [7.453, 8.289, 2.9, '#CFE0FF'],
    Alhena: [6.629, 16.399, 1.93, '#F5F3FF'], Castor: [7.577, 31.888, 1.58, '#F5F3FF'], Pollux: [7.755, 28.026, 1.14, '#FFD9A8'], Capella: [5.278, 45.998, 0.08, '#FFF1C2'], Menkalinan: [5.992, 44.947, 1.9, '#F5F3FF'],
    Pi1Ori: [4.915, 10.151, 4.65, '#F5F3FF'], Pi2Ori: [4.843, 8.9, 4.36, '#F5F3FF'], Pi4Ori: [4.853, 5.605, 3.69, '#CFE0FF'], Pi5Ori: [4.904, 2.441, 3.72, '#CFE0FF'], Pi6Ori: [4.975, 1.714, 4.47, '#FFC08A'], EtaOri: [5.408, -2.397, 3.36, '#CFE0FF'], SigmaOri: [5.646, -2.6, 3.8, '#CFE0FF'], MuOri: [6.04, 9.647, 4.12, '#F5F3FF'], XiOri: [6.199, 14.209, 4.48, '#CFE0FF'], NuOri: [6.126, 14.768, 4.42, '#CFE0FF'],
    ThetaAur: [5.995, 37.213, 2.62, '#F5F3FF'], IotaAur: [4.95, 33.166, 2.69, '#FFC08A'], EtaAur: [5.109, 41.234, 3.17, '#CFE0FF'], EpsilonAur: [5.033, 43.823, 3, '#FFF3D6'],
    MuGem: [6.383, 22.514, 2.88, '#FFB37A'], EtaGem: [6.248, 22.507, 3.28, '#FFB37A'], EpsilonGem: [6.732, 25.131, 3.06, '#FFE2B8'], XiGem: [6.755, 12.896, 3.35, '#FFF3D6'], ZetaGem: [7.068, 20.57, 3.79, '#FFF3D6'], LambdaTau: [4.011, 12.49, 3.47, '#CFE0FF'], BetaMon: [6.48, -7.033, 3.7, '#CFE0FF'], NuEri: [4.605, -3.352, 3.93, '#CFE0FF'], MuEri: [4.758, -3.255, 4.02, '#CFE0FF'],
    MuLep: [5.216, -16.205, 3.31, '#CFE0FF'], EpsilonLep: [5.091, -22.371, 3.19, '#FFC08A'], ZetaLep: [5.783, -14.822, 3.55, '#F5F3FF'], EtaLep: [5.94, -14.168, 3.71, '#F5F3FF'],
    Arneb: [5.545, -17.822, 2.58, '#FFF3D6'], Nihal: [5.471, -20.759, 2.84, '#FFE9C2'], Cursa: [5.131, -5.086, 2.79, '#F5F3FF'], Zaurak: [3.967, -13.509, 2.95, '#FFC08A'], Menkar: [3.038, 4.09, 2.53, '#FFC08A'], Phact: [5.661, -34.074, 2.65, '#CFE0FF'], Furud: [6.338, -30.063, 3.02, '#CFE0FF'],
};
const PLACE = { lat: 10.8, lon: 106.7 };
/** Local sidereal time (h) on 22 December 2026, 20:00 in Vietnam = 13:00 UT. */
const LST = (() => {
    const jd = Date.UTC(2026, 11, 22, 13) / 86400000 + 2440587.5;
    return (((18.697374558 + 24.06570982441908 * (jd - 2451545) + PLACE.lon / 15) % 24) + 24) % 24;
})();
function altAz([ra, dec]) {
    const h = rad((LST - ra) * 15), d = rad(dec), l = rad(PLACE.lat);
    const alt = Math.asin(Math.sin(l) * Math.sin(d) + Math.cos(l) * Math.cos(d) * Math.cos(h));
    const az = Math.atan2(-Math.cos(d) * Math.sin(h), Math.sin(d) * Math.cos(l) - Math.cos(d) * Math.cos(h) * Math.sin(l));
    return [deg(alt), (deg(az) + 360) % 360];
}
const LOOK = { alt: 33, az: 94, px: 2.9 };
/** Stereographic: the shapes of constellations stay true. */
function onGlass(star) {
    const [alt, az] = altAz(star).map(rad);
    const a0 = rad(LOOK.alt), dz = az - rad(LOOK.az);
    const c = Math.sin(a0) * Math.sin(alt) + Math.cos(a0) * Math.cos(alt) * Math.cos(dz);
    const k = (2 / (1 + c)) * deg(1) * LOOK.px;
    return [170 + k * Math.cos(alt) * Math.sin(dz), 95 - k * (Math.cos(a0) * Math.sin(alt) - Math.sin(a0) * Math.cos(alt) * Math.cos(dz))];
}
function earth() {
    let b = `<defs><linearGradient id="s" x2="0" y2="1"><stop offset="0" stop-color="#0B1030"/><stop offset="1" stop-color="#24306B"/></linearGradient></defs>` + sky('url(#s)');
    for (const st of Object.values(STARS)) {
        const [x, y] = onGlass(st).map(f1);
        if (x < 14 || x > 326 || y < 14 || y > 160) continue;
        const r = f1(Math.max(0.7, 2.9 - st[2] * 0.6));
        if (st[2] < 1) b += `<circle cx="${x}" cy="${y}" r="${f1(r * 2.2)}" fill="${st[3]}" opacity="0.22"/>`;
        b += `<circle cx="${x}" cy="${y}" r="${r}" fill="${st[3]}"/>`;
    }
    const tree = (x, y, s) => `<path d="M${x} ${y}V${y - s}M${x} ${y - s}q${f1(-s * 0.4)} ${f1(-s * 0.25)} ${f1(-s * 0.7)} ${f1(s * 0.12)}M${x} ${y - s}q${f1(s * 0.4)} ${f1(-s * 0.25)} ${f1(s * 0.7)} ${f1(s * 0.12)}M${x} ${y - s}q${f1(-s * 0.2)} ${f1(-s * 0.5)} ${f1(-s * 0.55)} ${f1(-s * 0.35)}M${x} ${y - s}q${f1(s * 0.2)} ${f1(-s * 0.5)} ${f1(s * 0.55)} ${f1(-s * 0.35)}" fill="none" stroke="#0A1A24" stroke-width="2.4" stroke-linecap="round"/>`;
    return b + ground('M0 156Q50 144 104 154Q160 162 214 155Q276 144 340 156', '#16324A') + ground('M0 166Q70 154 150 164Q240 172 340 158', '#0E2230') + tree(286, 164, 24) + tree(302, 163, 16) + tree(44, 162, 18);
}

// ── 2 · The Moon: Earth low over the near side ──────────────────────────────────────────
// Rough coasts (longitude, latitude), only to be recognised at this size.
const LAND = [
    [[-10, 36], [0, 44], [-2, 48], [8, 54], [10, 58], [6, 62], [20, 70], [45, 67], [70, 72], [105, 77], [140, 72], [178, 68], [162, 60], [156, 52], [142, 58], [136, 54], [141, 48], [130, 42], [127, 36], [122, 40], [118, 38], [122, 30], [117, 24], [109, 21], [106, 18], [109, 13], [105, 9], [100, 13], [103, 2], [98, 9], [95, 17], [90, 22], [80, 15], [77, 8], [73, 18], [67, 25], [57, 26], [59, 22], [52, 16], [44, 12], [35, 28], [36, 36], [27, 37], [22, 38], [14, 44], [18, 40], [12, 38], [4, 43]],
    [[-6, 35], [10, 37], [20, 32], [32, 31], [43, 12], [51, 12], [40, -3], [40, -15], [33, -26], [26, -34], [18, -34], [12, -17], [9, 3], [-8, 5], [-17, 14], [-10, 30]],
    [[114, -22], [122, -17], [131, -12], [137, -12], [141, -12], [146, -19], [153, -26], [150, -37], [140, -38], [131, -31], [116, -35]],
    [[96, 5], [104, -2], [106, -6], [100, -1]], [[109, 1], [117, 6], [117, -3], [111, -3]], [[131, -1], [142, -3], [150, -10], [138, -8]], [[44, -16], [50, -15], [47, -25], [44, -24]],
];
function globe(cx, cy, r, lon0, lat0, shapes, fill) {
    const p0 = rad(lat0);
    return shapes
        .map((pts) => {
            const dense = pts.flatMap((a, i) => { const z = pts[(i + 1) % pts.length]; return [0, 0.25, 0.5, 0.75].map((t) => [a[0] + (z[0] - a[0]) * t, a[1] + (z[1] - a[1]) * t]); });
            return poly(dense.map(([lo, la]) => {
                const l = rad(lo - lon0), p = rad(la);
                let x = Math.cos(p) * Math.sin(l), y = Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l);
                const z = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l);
                if (z < 0) { const h = Math.hypot(x, y) || 1; x /= h; y /= h; } // behind: pressed to the edge
                return [cx + r * x, cy - r * y];
            }));
        })
        .map((d) => `<path d="${d}" fill="${fill}"/>`).join('');
}
function moon() {
    const r = f1(DISC.moon), cx = 246, cy = 68;
    const cloud = (x, y, w, h, a) => `<ellipse cx="${cx + x}" cy="${cy + y}" rx="${w}" ry="${h}" transform="rotate(${a} ${cx + x} ${cy + y})" fill="#FFFFFF" opacity="0.85"/>`;
    const ball =
        `<defs><clipPath id="e"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath></defs><g clip-path="url(#e)"><g transform="rotate(16 ${cx} ${cy})"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#2563EB"/>` +
        globe(cx, cy, r, 92, 8, LAND, '#4E9A5B') + `<ellipse cx="${cx}" cy="${f1(cy + r)}" rx="13" ry="3.4" fill="#F8FAFC"/><ellipse cx="${cx}" cy="${f1(cy - r)}" rx="9" ry="2.4" fill="#F8FAFC"/>` +
        cloud(6, -3, 8, 1.6, -12) + cloud(12, 8, 9, 1.7, 14) + cloud(-2, 13, 10, 1.6, 6) + cloud(10, -14, 8, 1.4, -20) + cloud(-8, 3, 6, 1.3, 20) + cloud(4, 19, 10, 1.5, 3) + `</g></g>` + night(cx, cy, r, 0.62);
    return (
        sky(SKY) + ball +
        ground('M0 130Q30 112 66 120Q96 104 134 122Q180 134 224 124Q276 108 340 126', '#8B8D94') + ground('M0 144Q80 134 170 142Q260 148 340 138', '#A9ABB2') +
        crater(84, 158, 26, '#5F626B', '#D6D8DE') + crater(230, 152, 15, '#5F626B', '#D6D8DE') + crater(290, 165, 20, '#5F626B', '#D6D8DE') + crater(148, 150, 7, '#5F626B', '#D6D8DE') + crater(182, 168, 9, '#5F626B', '#D6D8DE') +
        rock(206, 166, 7, '#6E717A', '#D9DBE1', '#3A3C46') + rock(42, 150, 5, '#6E717A', '#D9DBE1', '#3A3C46')
    );
}

// ── 3 · Mars: a blue sunset in a butterscotch sky ───────────────────────────────────────
function mars() {
    const x = 236, y = 104, r = f1(DISC.mars);
    return (
        `<defs><linearGradient id="s" x2="0" y2="1"><stop offset="0" stop-color="#8F6A45"/><stop offset="0.75" stop-color="#CDA06B"/></linearGradient><radialGradient id="g" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="92"><stop offset="0" stop-color="#F2FAFF"/><stop offset="0.1" stop-color="#BFE0F7"/><stop offset="0.42" stop-color="#86B4D6" stop-opacity="0.78"/><stop offset="1" stop-color="#86B4D6" stop-opacity="0"/></radialGradient></defs>` +
        sky('url(#s)') + `<rect width="340" height="190" fill="url(#g)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#FFFFFF"/>` +
        `<path d="M0 118L40 112L78 116L120 106L166 114L210 119L262 114L300 104L340 110V190H0Z" fill="#8E5B45" opacity="0.75"/>` +
        ground('M0 134Q54 122 110 130Q190 140 250 128Q300 122 340 130', '#8A4327') + ground('M0 150Q90 138 176 150Q260 160 340 144', '#6E321D') +
        `<path d="M20 156Q70 148 120 155M44 164Q90 158 138 165M214 158Q264 152 316 157M196 167Q250 162 300 168" fill="none" stroke="#A9593A" stroke-width="2" stroke-linecap="round"/>` +
        // The Sun is ahead, so shadows run towards the window.
        [[152, 158, 7], [72, 143, 4.5], [284, 146, 5.5], [184, 146, 3.6]].map(([a, c, s]) => rock(a, c, s, '#4A2014', '#A85C3E', '#2E110A', [((a - x) / 100) * 2.6, 2])).join('')
    );
}

// ── 4 · Venus: flat slabs in thick orange light ─────────────────────────────────────────
function venus() {
    // Slabs in rows, wider towards the viewer; offsets are fixed, not random.
    let slabs = '';
    [[128, 5, 22], [136, 8, 32], [148, 12, 46], [164, 18, 66]].forEach(([y, h, w], row) => {
        for (let i = -1; i < 340 / w + 1; i++) {
            const x = i * w + ((row * 17) % w), j = ((i * 7 + row * 5) % 5) - 2;
            const top = [[x + 3 + j, y + 1], [x + w * 0.55, y - 1 - (j & 1)], [x + w - 4 + j, y + 2], [x + w - 1, y + h * 0.6], [x + w * 0.5 + j, y + h - 2], [x + 1, y + h * 0.65]];
            slabs += `<path d="${poly(top.map(([a, c]) => [a, c + 2.4]))}" fill="#4A3216"/><path d="${poly(top)}" fill="${['#9A7136', '#A87C3C', '#8C652F'][(i + row + 6) % 3]}"/>`;
        }
    });
    return (
        `<defs><linearGradient id="s" x2="0" y2="1"><stop offset="0" stop-color="#C9782A"/><stop offset="0.66" stop-color="#F0B355"/></linearGradient><linearGradient id="h" x2="0" y2="1"><stop offset="0" stop-color="#F0B355"/><stop offset="1" stop-color="#F0B355" stop-opacity="0"/></linearGradient></defs>` +
        sky('url(#s)') + `<path d="M0 122Q90 112 170 119Q260 125 340 114V190H0Z" fill="#D59A47"/><path d="M0 127Q120 121 340 125V190H0Z" fill="#6F4D22"/>${slabs}<rect y="112" width="340" height="34" fill="url(#h)" opacity="0.75"/>`
    );
}

// ── 5 · Mercury: a big Sun in a black sky ───────────────────────────────────────────────
function mercury() {
    const x = 262, y = 74, r = f1(DISC.mercury);
    return (
        `<defs><radialGradient id="g" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="62"><stop offset="0.36" stop-color="#FFF6D8" stop-opacity="0.55"/><stop offset="1" stop-color="#FFF6D8" stop-opacity="0"/></radialGradient></defs>` +
        sky(SKY) + `<circle cx="${x}" cy="${y}" r="62" fill="url(#g)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#FFFDF2"/>` +
        ground('M0 116L26 104L58 112L92 96L128 114L170 120L214 114L258 122L300 112L340 118', '#6F655C') + ground('M0 136Q80 124 170 134Q260 142 340 130', '#94877A') +
        crater(66, 150, 30, '#4B433D', '#CDBFAF') + crater(200, 146, 17, '#4B433D', '#CDBFAF') + crater(276, 161, 25, '#4B433D', '#CDBFAF') + crater(140, 163, 14, '#4B433D', '#CDBFAF') + crater(126, 142, 6, '#4B433D', '#CDBFAF') + crater(240, 140, 5, '#4B433D', '#CDBFAF') + crater(28, 168, 8, '#4B433D', '#CDBFAF')
    );
}

// ── 6 · Jupiter from Europa ─────────────────────────────────────────────────────────────
function jupiter() {
    const r = f1(DISC.jupiter), ry = f1(r * 0.935), cx = 236, cy = 86;
    // Latitudes (north positive) of the darker belts and the polar hoods.
    const belts = [[90, 48, '#B7A48F'], [31, 24, '#C7A07A'], [18, 7, '#A9683F'], [-7, -20, '#B0724A'], [-28, -34, '#C19A78'], [-50, -90, '#AD9C8A']];
    const y = (lat) => cy - ry * Math.sin(rad(lat));
    const spotY = f1(y(-22));
    return (
        sky(SKY) +
        `<defs><clipPath id="j"><ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${ry}"/></clipPath></defs><g clip-path="url(#j)"><rect x="180" y="30" width="112" height="112" fill="#EAD9BE"/>` +
        belts.map(([a, z, c]) => `<rect x="180" y="${f1(y(a))}" width="112" height="${f1(y(z) - y(a))}" fill="${c}"/>`).join('') +
        `<path d="M190 ${f1(y(6))}q8 3 16 0t16 0t16 0t16 0t16 0t16 0M190 ${f1(y(-21))}q7 -3 14 0t14 0t14 0" fill="none" stroke="#F4E8D2" stroke-width="1.6"/><ellipse cx="258" cy="${spotY}" rx="7.6" ry="4.6" fill="#F0DFC6"/><ellipse cx="258" cy="${spotY}" rx="5.6" ry="3.4" fill="#C4552D"/></g>` +
        night(cx, cy, +r, 0.72, +ry) +
        ground('M0 130L44 124L90 129L140 123L190 128L246 122L300 128L340 123', '#C3D3DF') + ground('M0 142Q90 135 180 141Q270 146 340 137', '#E3EDF3') +
        // Double ridges and cracks, brownish along the edges.
        `<path d="M-6 170Q90 152 200 145M60 190Q150 160 344 150M206 190Q226 162 282 147M8 148Q80 160 150 190" fill="none" stroke="#A97F62" stroke-width="5" opacity="0.6"/><path d="M-6 170Q90 152 200 145M60 190Q150 160 344 150M206 190Q226 162 282 147M8 148Q80 160 150 190" fill="none" stroke="#F8FBFD" stroke-width="2"/>` +
        `<path d="M110 146L132 152L126 160M250 160L276 164L300 160M30 158L48 166" fill="none" stroke="#8FA9BC" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`
    );
}

// ── 7 · Saturn from the ship ────────────────────────────────────────────────────────────
const VIEW = { tilt: rad(20), sunUp: rad(12), sunSide: rad(48) };
function saturn() {
    const R = 43, cx = 208, cy = 93, km = R / DATA.saturnR;
    const B = VIEW.tilt;
    // x right, y up, z to the viewer; n is the north pole, e1 and e2 span the ring plane.
    const n = [0, Math.cos(B), Math.sin(B)], e1 = [1, 0, 0], e2 = [0, Math.sin(B), -Math.cos(B)];
    const mix = (a, b, c) => [0, 1, 2].map((i) => a * e1[i] + b * e2[i] + c * n[i]);
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const sun = mix(Math.cos(VIEW.sunUp) * Math.sin(VIEW.sunSide), -Math.cos(VIEW.sunUp) * Math.cos(VIEW.sunSide), Math.sin(VIEW.sunUp));
    const at = (r, th) => mix(r * Math.cos(th), r * Math.sin(th), 0);
    const px = ([x, y]) => [cx + R * x, cy - R * y];
    const sinB = Math.sin(B);
    const half = (a, b, far) => {
        const [o, i] = [a * km, b * km].map(f1), s = far ? 1 : 0;
        return `M${f1(cx - o)} ${cy}A${o} ${f1(o * sinB)} 0 0 ${s} ${f1(cx + o)} ${cy}L${f1(cx + i)} ${cy}A${i} ${f1(i * sinB)} 0 0 ${1 - s} ${f1(cx - i)} ${cy}Z`;
    };
    const rings = (far) =>
        [[DATA.ringB, DATA.ringC, '#6E6253'], [DATA.ringBOut, DATA.ringB, '#E3CFA6'], [DATA.ringAOut, DATA.ringA, '#BFAE8E']].map(([o, i, c]) => `<path d="${half(o, i, far)}" fill="${c}" stroke="${c}" stroke-width="0.5"/>`).join('') +
        [[DATA.encke + 300, DATA.encke - 300, SKY], [104500, 103000, '#C9B48B'], [99500, 98400, '#CDB88F']].map(([o, i, c]) => `<path d="${half(o, i, far)}" fill="${c}"/>`).join('');
    // The planet's shadow on the rings: ring points with the planet between them and the Sun.
    const rs = Array.from({ length: 12 }, (_, i) => (DATA.ringC + ((DATA.ringAOut - DATA.ringC) * i) / 11) / DATA.saturnR);
    const edges = rs.map((r) => {
        const hit = [];
        for (let d = 0; d < 360; d += 0.5) {
            const p = at(r, rad(d)), along = dot(p, sun);
            if (along < 0 && Math.sqrt(r * r - along * along) < 1) hit.push(d);
        }
        return hit.length ? [r, Math.min(...hit), Math.max(...hit)] : null;
    }).filter(Boolean);
    const shadow = poly([...edges.map(([r, a]) => px(at(r, rad(a)))), ...edges.slice().reverse().map(([r, , z]) => px(at(r, rad(z))))]);
    // The rings' shadow on the ball: where a line from the Sun through a ring edge lands.
    const land = (r) => {
        const out = [];
        for (let d = 180; d <= 360; d += 5) {
            const p = at(r, rad(d)), b = dot(p, sun), q = b * b - (r * r - 1);
            if (q <= 0 || b - Math.sqrt(q) <= 0) continue;
            const t = b - Math.sqrt(q), x = p.map((v, i) => v - t * sun[i]);
            if (x[2] > 0) out.push(px(x));
        }
        return out;
    };
    const band = poly([...land(DATA.ringB / DATA.saturnR), ...land(DATA.ringBOut / DATA.saturnR).reverse()]);
    const ry = f1(R * Math.hypot((DATA.saturnPolar / DATA.saturnR) * Math.cos(B), Math.sin(B)));
    const lit = (1 + dot(sun, [0, 0, 1])) / 2;
    const stripe = (lat, w, c) => { const h = Math.sin(rad(lat)) * Math.cos(B), a = Math.cos(rad(lat)); const y = f1(cy - R * h * 0.92), x = f1(R * a); return `<path d="M${f1(cx - x)} ${y}A${x} ${f1(R * a * sinB)} 0 0 0 ${f1(cx + x)} ${y}" fill="none" stroke="${c}" stroke-width="${w}"/>`; };
    const ball = `<defs><clipPath id="b"><ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${ry}"/></clipPath></defs><g clip-path="url(#b)"><ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${ry}" fill="#EFD7A3"/>${stripe(62, 7, '#D8BE8C')}${stripe(38, 5, '#E3C68F')}${stripe(18, 4, '#F6E5BE')}${stripe(0, 6, '#F8EACB')}${stripe(-20, 5, '#DDBE86')}<path d="${band}" fill="#5B4A33" opacity="0.7"/></g>` + night(cx, cy, R, lit, +ry);
    return sky(SKY) + `<g transform="rotate(-10 ${cx} ${cy})">${rings(true)}<path d="${shadow}" fill="${SKY}"/>${ball}${rings(false)}</g>`;
}

// ── 8 · Uranus from Miranda ─────────────────────────────────────────────────────────────
function uranus() {
    const r = f1(DISC.uranus), ry = f1(r * 0.977), cx = 116, cy = 104;
    const ring = f1(PX_MOONS * deg(Math.asin(DATA.uranusRing / DATA.mirandaOrbit)));
    const line = (d, c, o) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="1.2" opacity="${o}"/>`;
    return (
        sky(SKY) +
        `<defs><radialGradient id="u" gradientUnits="userSpaceOnUse" cx="140" cy="96" r="100"><stop offset="0" stop-color="#D3EEF0"/><stop offset="0.75" stop-color="#B2DEE3"/><stop offset="1" stop-color="#8FC7D0"/></radialGradient></defs><ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${ry}" fill="url(#u)"/>` + night(cx, cy, +r, 0.8, +ry) +
        // Narrow dark rings, all but edge-on from Miranda.
        line(`M${f1(cx - ring)} ${cy}Q${cx} ${cy + 5} ${f1(cx + ring)} ${cy}`, '#8A9298', 0.75) + line(`M${f1(cx - r)} ${cy + 2}Q${cx} ${cy + 5} ${f1(cx + +r)} ${cy + 2}`, '#33444C', 0.9) +
        // Cliffs and grooved ground, lit from the right.
        ground('M0 128L52 132L86 126L130 136L180 132L212 128L228 76L262 68L300 74L340 64', '#8E959C') +
        `<path d="M228 76L208 150L238 150L250 72ZM262 68L252 150L276 150L282 71ZM300 74L300 150L318 150L322 68Z" fill="#5E666E"/><path d="M250 72L238 150M282 71L276 150M322 68L318 150" stroke="#C4CAD0" stroke-width="2.4"/>` +
        ground('M0 146Q80 138 170 144Q260 150 340 140', '#B4BAC0') +
        `<path d="M-4 156Q80 148 176 154T344 150M-4 166Q90 158 186 164T344 160M-4 176Q90 168 190 174T344 170" fill="none" stroke="#7C848C" stroke-width="2.4"/>` + crater(96, 160, 12, '#6A727A', '#DCE1E5') + crater(262, 164, 15, '#6A727A', '#DCE1E5')
    );
}

// ── 9 · Neptune from Triton ─────────────────────────────────────────────────────────────
function neptune() {
    const r = f1(DISC.neptune), ry = f1(r * 0.983), cx = 250, cy = 68;
    const pit = (x, y, s) => `<ellipse cx="${x}" cy="${y}" rx="${s}" ry="${f1(s * 0.32)}" fill="#C79C93"/><path d="M${x - s} ${y}A${s} ${f1(s * 0.32)} 0 0 0 ${x + s} ${y}" fill="none" stroke="#FBEAE4" stroke-width="1.6"/>`;
    return (
        `<defs><linearGradient id="s" gradientUnits="userSpaceOnUse" x1="0" y1="104" x2="0" y2="130"><stop offset="0" stop-color="#8FB4D8" stop-opacity="0"/><stop offset="1" stop-color="#8FB4D8" stop-opacity="0.45"/></linearGradient><clipPath id="n"><ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${ry}"/></clipPath></defs>` +
        sky(SKY) + `<g transform="rotate(20 ${cx} ${cy})"><g clip-path="url(#n)"><rect x="210" y="30" width="80" height="80" fill="#A9D3E8"/><rect x="210" y="52" width="80" height="7" fill="#9ACAE3"/><rect x="210" y="78" width="80" height="9" fill="#97C7E1"/><path d="M252 83q7 -2.4 14 0M240 88q5 -1.6 9 0M258 50q6 -2 12 0" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/></g></g>` + night(cx, cy, +r, 0.66, +ry) +
        `<rect y="104" width="340" height="30" fill="url(#s)"/>` +
        // Two dark plumes rise straight up, then the thin wind carries them off level.
        `<path d="M74 128C75 112 74 100 77 90Q80 83 92 83L160 86Q120 89 94 90Q83 92 81 100C80 110 80 120 80 128Z" fill="#5B5563" opacity="0.92"/><path d="M34 130C35 118 34 110 36 103Q38 98 46 98L84 100Q60 103 47 104Q40 105 39 111V130Z" fill="#5B5563" opacity="0.75"/>` +
        ground('M0 128Q60 122 120 127Q200 133 270 125Q310 121 340 126', '#DDB9AF') + ground('M0 142Q90 134 180 141Q270 147 340 138', '#F0D8CF') +
        `<path d="M60 132L128 130L90 135ZM206 134L262 131L232 136Z" fill="#8C7680" opacity="0.7"/>` +
        [[40, 154, 15], [84, 162, 19], [132, 152, 13], [178, 162, 18], [226, 153, 14], [276, 163, 20], [312, 151, 12], [20, 168, 12]].map((a) => pit(...a)).join('')
    );
}

// ── 10 · The Sun from the ship, through a filter ────────────────────────────────────────
function sun() {
    const r = 108, cx = 236, cy = 112, earthPx = (DATA.earthR / DATA.sunR) * r;
    // Groups in the two belts of sunspots; the biggest dark core is about two Earths wide.
    const spot = (x, y, k) => { const s = f1(earthPx * k); return `<ellipse cx="${x}" cy="${y}" rx="${f1(s * 2.1)}" ry="${f1(s * 1.7)}" fill="#D9A45C"/><ellipse cx="${x}" cy="${y}" rx="${s}" ry="${f1(s * 0.8)}" fill="#5A3416"/>`; };
    return (
        `<defs><radialGradient id="g" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="#FFFEFA"/><stop offset="0.7" stop-color="#FFF8E4"/><stop offset="0.93" stop-color="#F6E3B8"/><stop offset="1" stop-color="#DDBB7C"/></radialGradient></defs>` +
        sky(SKY) + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#g)"/>` +
        spot(204, 82, 2) + spot(214, 85, 1.2) + spot(219, 81, 0.8) + spot(262, 78, 1.1) + spot(268, 80, 0.7) + spot(250, 142, 1.7) + spot(260, 145, 1) + spot(192, 140, 0.8) +
        // The filter: a tinted pane with a bright edge, over the whole glass.
        `<rect width="340" height="190" fill="#F59E0B" opacity="0.07"/>`
    );
}

/** In the order of STAGE_IDS (src/lib/journey/stages.ts). */
const SCENES = { earth, moon, mars, venus, mercury, jupiter, saturn, uranus, neptune, sun };
module.exports = { SCENES, DISC, DATA, STARS, altAz, onGlass, width, LST };
