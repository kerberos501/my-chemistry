// Small drawings that appear with the answer to a worked example, where the answer is easier to see than to read.
import { lewis } from './model-u3a.js';
import { svgRich } from './math.js';
import { titrationCurve } from './acidbase.js';
import { acidById } from './data/constants.js';

const A = (el, x, y) => ({ el, x, y });
const ring = (el, n, r, start = -90) => Array.from({ length: n }, (_, i) => { const t = (start + i * 360 / n) * Math.PI / 180; return A(el, Math.round(r * Math.cos(t)), Math.round(r * Math.sin(t))); });
const star = (n, orders = []) => Array.from({ length: n }, (_, i) => [0, i + 1, orders[i] ?? 1]);
const svg = (h, title, body) => `<svg viewBox="0 0 520 ${h}" role="img" aria-label="${title}"><g fill="currentColor" font-family="inherit" font-size="13">${body}</g></svg>`;
const cap = (x, y, t) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="12.5">${t}</text>`;
/** A structure drawn with σ bonds in black and π bonds in color. */
const sticks = (s, cx, cy, mark = []) => s.bonds.map(([i, j, o], n) => { const a = s.atoms[i], b = s.atoms[j], dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  return Array.from({ length: o }, (_, q) => { const off = [0, 6, -6][q]; return `<path d="M${cx + a.x + ux * 12 - uy * off} ${cy + a.y + uy * 12 + ux * off}L${cx + b.x - ux * 12 - uy * off} ${cy + b.y - uy * 12 + ux * off}" stroke="${q || mark.includes(n) ? 'var(--part)' : 'currentColor'}" stroke-width="${q || mark.includes(n) ? 2.8 : 2}"/>`; }).join(''); }).join('')
  + s.atoms.map(a => `<text x="${cx + a.x}" y="${cy + a.y + 5.5}" text-anchor="middle" font-size="16" font-weight="650">${a.el}</text>`).join('');

const no3 = d => ({ atoms: [A('N', 0, 4), A('O', 0, -46), A('O', -46, 34), A('O', 46, 34)], bonds: star(3, [0, 1, 2].map(i => (i === d ? 2 : 1))), lp: [0, ...[0, 1, 2].map(i => (i === d ? 2 : 3))] });
const fcNo3 = d => ['+1', ...[0, 1, 2].map(i => (i === d ? '0' : '−1'))];

/** Lesson 6.6 structures as data (Phase S2.4), so tests can check every contributor's electron count, connectivity and
 *  formal charges. `fc` lists the formal charge drawn beside each atom (undefined: not labelled); `charge` is the ion's
 *  charge. Contributors of one species keep the same atoms in the same places; only bonds and lone pairs move. 'CH₃' is a
 *  methyl group drawn as one label (one bond, formal charge 0). */
const acetate = d => ({ atoms: [A('CH₃', -62, 0), A('C', 0, 0), A('O', 34, -38), A('O', 34, 38)], bonds: [[0, 1, 1], [1, 2, d ? 1 : 2], [1, 3, d ? 2 : 1]], lp: [0, 0, d ? 3 : 2, d ? 2 : 3], fc: [undefined, '0', d ? '−1' : '0', d ? '0' : '−1'], charge: -1 });
const nitrite = d => ({ atoms: [A('N', 0, 12), A('O', -46, -18), A('O', 46, -18)], bonds: [[0, 1, d ? 1 : 2], [0, 2, d ? 2 : 1]], lp: [1, d ? 3 : 2, d ? 2 : 3], fc: ['0', d ? '−1' : '0', d ? '0' : '−1'], charge: -1 });
export const STRUCT66 = {
  HF: { atoms: [A('H', -28, 0), A('F', 28, 0)], bonds: [[0, 1, 1]], lp: [0, 3], fc: ['δ+', 'δ−'], charge: 0, partial: true },
  HCl: { atoms: [A('H', -32, 0), A('Cl', 32, 0)], bonds: [[0, 1, 1]], lp: [0, 3], fc: ['δ+', 'δ−'], charge: 0, partial: true },
  acetate: [acetate(0), acetate(1)],
  nitrite: [nitrite(0), nitrite(1)],
  hypochlorite: { atoms: [A('Cl', -26, 0), A('O', 26, 0)], bonds: [[0, 1, 1]], lp: [3, 3], fc: ['0', '−1'], charge: -1 },
  perchlorate: { atoms: [A('Cl', 0, 0), A('O', 0, -46), A('O', 46, 0), A('O', 0, 46), A('O', -46, 0)], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]], lp: [0, 3, 3, 3, 3], fc: ['+3', '−1', '−1', '−1', '−1'], charge: -1 },
};
const L66 = (st, cx, cy) => lewis(st, cx, cy, st.fc);
const arrow = (x, y) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="20">↔</text>`;

// Lesson 1.4 (A9.10): a single-element mass spectrum drawn to scale from the lesson's table (NIST isotopic masses and
// IUPAC representative abundances). x: 34–38 u over 400 px; y: 0–100 % over 130 px.
export const CL_SPECTRUM = [{ label: '³⁵Cl', m: 34.969, pct: 75.76 }, { label: '³⁷Cl', m: 36.966, pct: 24.24 }];
const spectrum = () => {
  const X = m => 80 + (m - 34) * 100, Y = p => 170 - p * 1.3;
  const ticks = [34, 35, 36, 37, 38].map(m => `<path d="M${X(m)} 170v5" stroke="currentColor"/><text x="${X(m)}" y="189" text-anchor="middle" font-size="12">${m}</text>`).join('');
  const yt = [0, 25, 50, 75, 100].map(p => `<path d="M75 ${Y(p)}h5" stroke="currentColor"/><text x="70" y="${Y(p) + 4}" text-anchor="end" font-size="12">${p}</text>`).join('');
  const bars = CL_SPECTRUM.map(s => `<rect x="${(X(s.m) - 5).toFixed(1)}" y="${Y(s.pct).toFixed(1)}" width="10" height="${(s.pct * 1.3).toFixed(1)}"/><text x="${X(s.m).toFixed(1)}" y="${(Y(s.pct) - 8).toFixed(1)}" text-anchor="middle" font-size="12.5">${s.label}: ${s.m} u, ${s.pct}%</text>`).join('');
  return svg(214, 'Mass spectrum of naturally occurring chlorine, drawn to scale: two peaks. Chlorine-35 at 34.969 u has a relative abundance of 75.76%; chlorine-37 at 36.966 u has 24.24%, so the first peak is about three times as tall. The same values are in the table of chlorine isotopes.',
    `<path d="M80 30V170H480" fill="none" stroke="currentColor" stroke-width="1.4"/>${ticks}${yt}${bars}<text x="280" y="208" text-anchor="middle" font-size="12.5">mass (u)</text><text transform="translate(24 100) rotate(-90)" text-anchor="middle" font-size="12.5">relative abundance (%)</text>`);
};
// Lesson 1.9 (A9.10): particles of a pure substance, a solution and a heterogeneous mixture (filled and open circles are
// two kinds of particle).
const particles = () => {
  const dot = (x, y, filled) => `<circle cx="${x}" cy="${y}" r="6" ${filled ? '' : 'fill="none" stroke="currentColor" stroke-width="1.5"'}/>`;
  const grid = (ox, pick) => Array.from({ length: 20 }, (_, k) => { const c = k % 5, r = Math.floor(k / 5); return dot(ox + 19 + c * 28, 32 + r * 24, pick(c, r)); }).join('');
  const box = ox => `<rect x="${ox}" y="12" width="150" height="104" rx="4" fill="none" stroke="currentColor"/>`;
  return svg(150, 'Three boxes of particles drawn as circles. Left, a pure substance: every particle is the same kind, all filled circles. Middle, a homogeneous mixture, a solution: filled and open circles, two kinds of particle, spread evenly with no boundaries. Right, a heterogeneous mixture: filled circles fill the left part of the box and open circles the right part, with a dashed boundary between the two regions.',
    box(15) + grid(15, () => true) + box(185) + grid(185, (c, r) => (c + r) % 2 === 0) + box(355) + grid(355, c => c < 2)
    + '<path d="M416 14V114" stroke="currentColor" stroke-dasharray="4 3"/>'
    + [[90, 'pure substance'], [260, 'homogeneous mixture'], [430, 'heterogeneous mixture']].map(([x, t]) => `<text x="${x}" y="140" text-anchor="middle" font-size="14">${t}</text>`).join(''));
};

// Lesson 2.7 (A9.11): the calibration line of example 2, drawn to scale from its standards (slope by least squares
// through the origin) with the unknown read off the line.
export const CAL_STANDARDS = [[2.00, 0.105], [4.00, 0.208], [6.00, 0.315], [8.00, 0.418], [10.00, 0.523]];
export const CAL_UNKNOWN = 0.367;
const calibration = () => {
  const k = CAL_STANDARDS.reduce((t, [c, a]) => t + c * a, 0) / CAL_STANDARDS.reduce((t, [c]) => t + c * c, 0), cu = CAL_UNKNOWN / k;
  const X = c => 80 + c * 38, Y = a => 170 - a * 230;
  const xt = [0, 2, 4, 6, 8, 10].map(c => `<path d="M${X(c)} 170v5" stroke="currentColor"/><text x="${X(c)}" y="189" text-anchor="middle" font-size="12">${c}</text>`).join('');
  const yt = [0, 0.2, 0.4, 0.6].map(a => `<path d="M75 ${Y(a)}h5" stroke="currentColor"/><text x="70" y="${Y(a) + 4}" text-anchor="end" font-size="12">${a.toFixed(1)}</text>`).join('');
  const pts = CAL_STANDARDS.map(([c, a]) => `<circle cx="${X(c).toFixed(1)}" cy="${Y(a).toFixed(1)}" r="4.5"/>`).join('');
  return svg(214, `Calibration line for a blue dye, drawn to scale: absorbance against concentration for five standards from 2.00 to 10.00 × 10⁻⁶ M. The points lie on a straight line through the origin with a slope of ${k.toFixed(4)} per 10⁻⁶ M. A dashed line from the unknown’s absorbance, ${CAL_UNKNOWN}, meets the calibration line above a concentration of ${cu.toFixed(2)} × 10⁻⁶ M.`,
    `<path d="M80 30V170H480" fill="none" stroke="currentColor" stroke-width="1.4"/>${xt}${yt}<path d="M${X(0)} ${Y(0)}L${X(10.5).toFixed(1)} ${Y(10.5 * k).toFixed(1)}" stroke="currentColor" stroke-width="1.6"/>${pts}`
    + `<path d="M80 ${Y(CAL_UNKNOWN).toFixed(1)}H${X(cu).toFixed(1)}V170" fill="none" stroke="currentColor" stroke-dasharray="4 3"/><text x="88" y="${(Y(CAL_UNKNOWN) - 7).toFixed(1)}" font-size="12.5">unknown: A = ${CAL_UNKNOWN}, c = ${cu.toFixed(2)}</text>`
    + '<text x="280" y="208" text-anchor="middle" font-size="12.5">concentration (10⁻⁶ M)</text><text transform="translate(24 100) rotate(-90)" text-anchor="middle" font-size="12.5">absorbance</text>');
};
// Lesson 3.10 (A9.11): the δ− end of a polar molecule pushes the electron cloud of a non-polar atom away.
const induced = () => svg(160, 'A polar HCl molecule beside an argon atom. HCl is drawn as a small H circle marked δ+ joined to a larger Cl circle marked δ−. The argon atom’s electron cloud, shown dashed in its undisturbed position, is pushed away from the δ− chlorine end, so the near side of the argon atom becomes δ+ and the far side δ−. A double-headed arrow between the chlorine end and the near side of the argon atom marks the attraction between opposite partial charges.',
  '<circle cx="96" cy="70" r="15" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="96" y="75" text-anchor="middle">H</text><circle cx="140" cy="70" r="24" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="140" y="75" text-anchor="middle">Cl</text>'
  + '<text x="96" y="42" text-anchor="middle" font-size="15">δ+</text><text x="140" y="38" text-anchor="middle" font-size="15">δ−</text>'
  + '<circle cx="330" cy="70" r="36" fill="none" stroke="currentColor" stroke-dasharray="3 3"/><ellipse cx="342" cy="70" rx="42" ry="33" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="330" cy="70" r="3"/><text x="330" y="92" text-anchor="middle" font-size="12">Ar</text>'
  + '<text x="290" y="40" text-anchor="middle" font-size="15">δ+</text><text x="392" y="40" text-anchor="middle" font-size="15">δ−</text>'
  + '<path d="M172 70H290" stroke="currentColor" stroke-width="1.4"/><path d="M172 70l8-5v10z M290 70l-8-5v10z"/>'
  + cap(260, 132, 'the δ− end of HCl pushes argon’s electron cloud away:') + cap(260, 150, 'a dipole is induced, and the facing charges attract'));
// Lesson 3.11 (A9.11): the TLC plate of example 1, drawn to scale (20 px per cm).
export const TLC = { front: 8.0, X: 6.0, Y: 2.0 };
const tlc = () => {
  const Y = d => 190 - d * 20;
  return svg(210, `A thin-layer chromatography plate drawn to scale. A pencil start line is near the bottom. The solvent front is ${TLC.front} cm above it. The mixture has separated into two spots in one lane: X, ${TLC.X} cm above the start line (Rf ${(TLC.X / TLC.front).toFixed(2)}), and Y, ${TLC.Y} cm above it (Rf ${(TLC.Y / TLC.front).toFixed(2)}).`,
    `<rect x="110" y="16" width="90" height="186" rx="3" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M110 ${Y(0)}H200" stroke="currentColor" stroke-dasharray="5 3"/><path d="M110 ${Y(TLC.front)}H200" stroke="currentColor"/>`
    + `<ellipse cx="155" cy="${Y(TLC.X)}" rx="9" ry="6"/><ellipse cx="155" cy="${Y(TLC.Y)}" rx="9" ry="6"/>`
    + `<text x="214" y="${Y(TLC.front) + 4}">solvent front (${TLC.front.toFixed(1)} cm)</text><text x="214" y="${Y(TLC.X) + 4}">X: ${TLC.X.toFixed(1)} cm, Rf ${(TLC.X / TLC.front).toFixed(2)}</text>`
    + `<text x="214" y="${Y(TLC.Y) + 4}">Y: ${TLC.Y.toFixed(1)} cm, Rf ${(TLC.Y / TLC.front).toFixed(2)}</text><text x="214" y="${Y(0) + 4}">start line</text><text x="96" y="${Y(4)}" text-anchor="end" font-size="12">silica plate</text>`);
};
// Lesson 3.12 (A9.11): a pure metal, a substitutional alloy and an interstitial alloy.
const alloys = () => {
  const atom = (x, y, filled) => `<circle cx="${x}" cy="${y}" r="11" ${filled ? '' : 'fill="none" stroke="currentColor" stroke-width="1.5"'}/>`;
  const lattice = (ox, pick) => Array.from({ length: 16 }, (_, k) => { const c = k % 4, r = Math.floor(k / 4); return atom(ox + 26 + c * 33, 26 + r * 27, pick(c, r)); }).join('');
  const gaps = ox => Array.from({ length: 9 }, (_, k) => { const c = k % 3, r = Math.floor(k / 3); return (c + r) % 2 === 0 ? `<circle cx="${ox + 42.5 + c * 33}" cy="${39.5 + r * 27}" r="4.5"/>` : ''; }).join('');
  const box = ox => `<rect x="${ox}" y="8" width="150" height="122" rx="4" fill="none" stroke="currentColor"/>`;
  return svg(162, 'Three boxes of metal atoms drawn as circles in a square lattice. Left, a pure metal: all the atoms are the same, open circles. Middle, a substitutional alloy: some open circles are replaced by filled circles of the same size, as zinc replaces copper in brass. Right, an interstitial alloy: the same open circles, with small filled dots in some of the spaces between them, as carbon sits between iron atoms in steel.',
    box(15) + lattice(15, () => false) + box(185) + lattice(185, (c, r) => ['1,0', '3,1', '0,2', '2,3'].includes(`${c},${r}`)) + box(355) + lattice(355, () => false) + gaps(355)
    + [[90, 'pure metal'], [260, 'substitutional alloy'], [430, 'interstitial alloy']].map(([x, t]) => `<text x="${x}" y="152" text-anchor="middle" font-size="14">${t}</text>`).join(''));
};

// Lesson 3.9 (A9.13): potential energy against internuclear distance, a Morse curve with parameters close to H₂'s
// (Dₑ = 458 kJ/mol, rₑ = 74 pm, a = 0.0194 pm⁻¹). An illustrative model curve, not measured data.
export const MORSE = { De: 458, re: 74, a: 0.0194 };
export const morse = r => MORSE.De * ((1 - Math.exp(-MORSE.a * (r - MORSE.re))) ** 2 - 1);
const pecurve = () => {
  const X = r => 70 + (r - 20) * 1.4, Y = e => 70 - e * 0.26;      // r: 20–320 pm; E: about +150 to −500 kJ/mol
  const pts = []; for (let r = 35; r <= 320; r += 1) pts.push(`${X(r).toFixed(1)} ${Y(morse(r)).toFixed(1)}`);
  const xt = [50, 100, 150, 200, 250, 300].map(r => `<path d="M${X(r)} 205v5" stroke="currentColor"/><text x="${X(r)}" y="224" text-anchor="middle" font-size="12">${r}</text>`).join('');
  const yt = [100, 0, -100, -200, -300, -400, -500].map(e => `<path d="M65 ${Y(e).toFixed(1)}h5" stroke="currentColor"/><text x="60" y="${(Y(e) + 4).toFixed(1)}" text-anchor="end" font-size="12">${e === 0 ? '0' : e > 0 ? '+' + e : '−' + -e}</text>`).join('');
  return svg(246, 'A potential-energy curve for two atoms, drawn from a Morse model with values close to those of the hydrogen molecule; illustrative, not measured data. The horizontal axis is the internuclear distance from 20 to 320 picometers; the vertical axis is potential energy in kilojoules per mole. At large distance the curve levels off at zero, the separated atoms. Moving left, the energy falls to a minimum of −458 kJ/mol at 74 pm, the equilibrium bond length; the depth of this well, 458 kJ/mol, corresponds to the bond energy. At shorter distances the energy rises steeply, crossing zero near 38 pm, where repulsion between the nuclei dominates.',
    `<path d="M70 20V205H490" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M70 ${Y(0)}H490" stroke="currentColor" stroke-dasharray="2 3"/>${xt}${yt}`
    + `<path d="M${pts.join('L')}" fill="none" stroke="currentColor" stroke-width="2"/>`
    + `<path d="M${X(74)} ${Y(-458)}V205" stroke="currentColor" stroke-dasharray="4 3"/><path d="M${X(74)} ${Y(0)}V${Y(-458)}" stroke="currentColor"/><path d="M${X(74)} ${Y(0)}l-4 8h8z M${X(74)} ${Y(-458)}l-4 -8h8z"/>`
    + `<text x="${X(130)}" y="${Y(-390)}" font-size="12.5">well depth: 458 kJ/mol ≈ bond energy</text><text x="${X(78)}" y="200" font-size="12.5">bond length 74 pm</text>`
    + `<text x="${X(250)}" y="${Y(0) - 8}" text-anchor="middle" font-size="12.5">separated atoms: E = 0</text><text x="${X(40)}" y="${Y(120)}" font-size="12.5">repulsion</text><text x="${X(200)}" y="${Y(-160)}" font-size="12.5">attraction</text>`
    + '<text x="280" y="242" text-anchor="middle" font-size="12.5">internuclear distance (pm)</text><text transform="translate(18 110) rotate(-90)" text-anchor="middle" font-size="12.5">potential energy (kJ/mol)</text>');
};

// Lesson 3.12 (A9.14A): why an ionic crystal is brittle. Two layers of alternating ions; shifting the top layer by one
// position puts like charges side by side. Cations (+) are drawn smaller than anions (−), as in NaCl.
const brittle = () => {
  const ion = (x, y, plus) => plus ? `<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14">+</text>`
    : `<circle cx="${x}" cy="${y}" r="13" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="16">−</text>`;
  const row = (ox, y, start, n = 6) => Array.from({ length: n }, (_, k) => ion(ox + k * 34, y, (k + start) % 2 === 0)).join('');
  return svg(170, 'Two side-by-side drawings of two layers of an ionic crystal, each layer an alternating row of small positive ions and larger negative ions. Left, before the blow: every positive ion sits above a negative ion and every negative ion above a positive ion, so neighbouring layers attract. Right, after the top layer is pushed one position sideways: each positive ion now sits above a positive ion and each negative ion above a negative ion, and arrows mark the repulsion that splits the crystal along that plane.',
    row(22, 40, 0) + row(22, 78, 1) + cap(107, 112, 'before: opposite charges') + cap(107, 128, 'face each other (attraction)')
    + `<path d="M232 59h40" stroke="currentColor" stroke-width="1.5"/><path d="M272 59l-8-5v10z"/><text x="252" y="50" text-anchor="middle" font-size="12">force</text>`
    + row(322, 40, 0, 5) + row(288, 78, 1, 6)
    + [0, 1, 2, 3, 4].map(k => `<path d="M${322 + k * 34} 54v10" stroke="currentColor" stroke-dasharray="2 2"/><path d="M${318 + k * 34} 58l4 -5l4 5 M${318 + k * 34} 60l4 5l4 -5" fill="none" stroke="currentColor"/>`).join('')
    + cap(400, 112, 'after a shift: like charges') + cap(400, 128, 'face each other (repulsion: it splits)'));
};
// Lesson 3.12 (A9.14A): crystalline solid, amorphous solid and liquid, all with particles in close contact. Particles
// are the same kind throughout; short strokes mark vibration (solids), arrows mark translation (liquid).
const AMORPHOUS = [[24, 30], [50, 24], [78, 33], [104, 25], [130, 32], [33, 55], [62, 58], [90, 54], [117, 60], [26, 82], [52, 86], [80, 80], [107, 87], [132, 80], [40, 106], [94, 108], [124, 106], [66, 108]];
const LIQUID = [[26, 28], [54, 32], [80, 24], [110, 30], [134, 40], [36, 56], [64, 60], [96, 54], [124, 66], [22, 84], [50, 86], [78, 82], [104, 90], [134, 94], [34, 108], [64, 110], [92, 110], [120, 112]];
const phases = () => {
  const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
  const box = ox => `<rect x="${ox}" y="10" width="150" height="114" rx="4" fill="none" stroke="currentColor"/>`;
  const crystal = ox => Array.from({ length: 20 }, (_, k) => dot(ox + 19 + (k % 5) * 28, 25 + Math.floor(k / 5) * 28)).join('');
  const amorph = ox => AMORPHOUS.map(([x, y]) => dot(ox + x, y)).join('');
  const liquid = ox => LIQUID.map(([x, y]) => dot(ox + x, y)).join('') + [[54, 32, 14, -8], [96, 54, -14, 6], [78, 82, 12, 10], [124, 66, 6, 14]].map(([x, y, dx, dy]) => `<path d="M${ox + x} ${y}l${dx} ${dy}" stroke="currentColor" stroke-width="1.6"/><circle cx="${ox + x + dx}" cy="${y + dy}" r="2.2"/>`).join('');
  return svg(156, 'Three boxes of identical particles drawn as circles, all in close contact. Left, a crystalline solid: the particles sit in a regular, repeating square pattern. Middle, an amorphous solid: the particles are just as closely packed but in no regular pattern. Right, a liquid: the particles are close together and irregular, like the amorphous solid, but short arrows show some of them moving past their neighbours; in the two solids the particles only vibrate about fixed positions.',
    box(15) + crystal(15) + box(185) + amorph(185) + box(355) + liquid(355)
    + [[90, 'crystalline solid'], [260, 'amorphous solid'], [430, 'liquid (particles move)']].map(([x, t]) => `<text x="${x}" y="146" text-anchor="middle" font-size="14">${t}</text>`).join(''));
};

// The two A9.14B2B particle drawings use a narrow drawing (300 units wide, at most 400 px on screen) so that their labels
// stay legible at phone width: at 375 px the figure is about 276 px wide, a scale of about 0.9.
const narrow = (w, h, title, body) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}" style="max-width:400px;margin:0 auto"><g fill="currentColor" font-family="inherit" font-size="13">${body}</g></svg>`;
// Lesson 3.1 (A9.14B2B): one schematic layer of an ionic lattice, 6 × 4 ions alternating in charge. Cations are drawn
// smaller than anions, as Na⁺ is smaller than Cl⁻. One Na⁺ and its four Cl⁻ neighbors are drawn bold; the four nearest
// Na⁺, on the diagonals (√2 times as far), are dashed. Exported so tests can count the ions and check the neighbors.
export const LATTICE = { cols: 6, rows: 4, step: 40, ox: 50, oy: 30, centre: [2, 2] };
export const latticeIons = () => Array.from({ length: LATTICE.rows * LATTICE.cols }, (_, k) => { const r = Math.floor(k / LATTICE.cols), c = k % LATTICE.cols; return { r, c, plus: (r + c) % 2 === 0 }; });
const lattice = () => {
  const { step: s, ox, oy, centre: [r0, c0] } = LATTICE;
  const near = ({ r, c }) => Math.abs(r - r0) + Math.abs(c - c0) === 1, diag = ({ r, c }) => Math.abs(r - r0) === 1 && Math.abs(c - c0) === 1;
  const ion = (x, y, plus, w = 1.5, dash = '') => plus ? `<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="currentColor" stroke-width="${w}"${dash}/><text x="${x}" y="${y + 5.5}" text-anchor="middle" font-size="16">+</text>`
    : `<circle cx="${x}" cy="${y}" r="17" fill="none" stroke="currentColor" stroke-width="${w}"${dash}/><text x="${x}" y="${y + 6.5}" text-anchor="middle" font-size="20">−</text>`;
  const ions = latticeIons().map(p => { const bold = (p.r === r0 && p.c === c0) || near(p); return ion(ox + p.c * s, oy + p.r * s, p.plus, bold ? 3.4 : 1.5, diag(p) ? ' stroke-dasharray="3.5 3"' : ''); }).join('');
  const t = (y, txt) => `<text x="12" y="${y}" font-size="13">${txt}</text>`;
  return narrow(300, 336, 'One flat layer of an ionic solid, drawn schematically as 4 rows of 6 ions: small circles marked plus are sodium ions, Na⁺, and larger circles marked minus are chloride ions, Cl⁻. The charges alternate along every row and every column, so there are 12 Na⁺ and 12 Cl⁻: a 1 to 1 ratio, total charge +12 − 12 = 0, formula NaCl. One Na⁺ near the middle and its four nearest neighbors, above, below, left and right, all Cl⁻, are drawn with bold outlines: the closest ions attract. The four nearest Na⁺ ions to it lie on the diagonals, about 1.4 times as far away, drawn with dashed outlines: like charges are farther apart, so their repulsion is weaker. No two ions of the same charge touch. The pattern repeats in all three dimensions.',
    ions
    + ion(26, 190, true) + `<text x="44" y="195" font-size="13">Na⁺ (smaller)</text>`
    + ion(166, 190, false) + `<text x="190" y="195" font-size="13">Cl⁻ (larger)</text>`
    + t(230, 'bold: one Na⁺ and its 4 nearest') + t(247, 'neighbors, all Cl⁻ (attraction)')
    + t(269, 'dashed: the nearest Na⁺ ions, on the') + t(286, 'diagonals, 1.4 × farther (repulsion)')
    + t(308, 'count: 12 Na⁺, 12 Cl⁻ → 1 : 1 → NaCl')
    + t(326, 'one layer; the pattern repeats in 3-D'));
};
// Lesson 1.9 (A9.14B2B): the same volume of water with three units of solute dissolved, one box above the other. Top,
// calcium chloride: 3 Ca²⁺ and 6 Cl⁻, separate; water drawn around one ion of each kind (oxygen toward the cation, a
// hydrogen toward the anion). Bottom, glucose: 3 intact molecules, water hydrogen-bonded to one. Most water is not
// drawn. Boxes: x 10–290, y 12–182 (top) and 212–382 (bottom). Exported for the tests.
export const SOLUTION = {
  boxes: [[10, 12, 280, 170], [10, 212, 280, 170]],
  ca: [[80, 75], [210, 60], [160, 135]], cl: [[205, 135], [140, 55], [45, 140], [110, 118], [250, 95], [105, 160]],
  glucose: [[85, 270], [215, 265], [160, 340]],
  caWater: [0, 90, 180, 270], clWater: [0, 90, 270], glWater: [0, 90, 180],
};
const solutions = () => {
  const P = (x, y, a, d) => [x + d * Math.cos(a * Math.PI / 180), y + d * Math.sin(a * Math.PI / 180)];
  const O = (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5"/>`, H = (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="none" stroke="currentColor" stroke-width="1.3"/>`;
  // water beside a particle at angle a: oxygen toward a cation (hydrogens away), or one hydrogen toward an anion or glucose
  const waterO = (cx, cy, a, d) => { const [x, y] = P(cx, cy, a, d); return O(x, y) + H(...P(x, y, a + 52, 9)) + H(...P(x, y, a - 52, 9)); };
  const waterH = (cx, cy, a, d) => { const [x, y] = P(cx, cy, a, d); return O(x, y) + H(...P(x, y, a + 180, 9)) + H(...P(x, y, a + 75.5, 9)); };
  const ca = (x, y) => `<circle cx="${x}" cy="${y}" r="16" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="${x}" y="${y + 4.5}" text-anchor="middle" font-size="12">Ca²⁺</text>`;
  const cl = (x, y) => `<circle cx="${x}" cy="${y}" r="18" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14">Cl⁻</text>`;
  const hex = (x, y, r = 18) => `<path d="M${Array.from({ length: 6 }, (_, k) => P(x, y, 30 + k * 60, r).map(v => v.toFixed(1)).join(' ')).join('L')}Z" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
  const S = SOLUTION, [a0] = S.ca, [c0] = S.cl, [g0] = S.glucose;
  const box = ([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="none" stroke="currentColor"/>`;
  const t = (x, y, txt) => `<text x="${x}" y="${y}" font-size="13">${txt}</text>`;
  return narrow(300, 512, 'Two boxes holding the same volume of solution, one above the other. Top, calcium chloride solution: 3 small circles labeled Ca²⁺ and 6 larger circles labeled Cl⁻, nine separate ions spread through the box, with no CaCl₂ units left; total charge 3 × (+2) + 6 × (−1) = 0, and there are twice as many Cl⁻ as Ca²⁺. Water molecules, a filled oxygen circle with two small open hydrogen circles, are drawn around one Ca²⁺ ion with their oxygen ends toward it, and around one Cl⁻ ion with one hydrogen toward it. Bottom, glucose solution: 3 intact glucose molecules, drawn as hexagons, with three water molecules beside one of them, each joined by a dotted line, a hydrogen bond. In both boxes most water molecules are not drawn: water fills all the space.',
    S.boxes.map(box).join('')
    + S.ca.map(([x, y]) => ca(x, y)).join('') + S.cl.map(([x, y]) => cl(x, y)).join('')
    + S.caWater.map(a => waterO(a0[0], a0[1], a, 25)).join('') + S.clWater.map(a => waterH(c0[0], c0[1], a, 34)).join('')
    + S.glucose.map(([x, y]) => hex(x, y)).join('')
    + S.glWater.map(a => { const [x1, y1] = P(g0[0], g0[1], a, 19), [x2, y2] = P(g0[0], g0[1], a, 29); return waterH(g0[0], g0[1], a, 41) + `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="currentColor" stroke-width="1.6" stroke-dasharray="1.5 2.5"/>`; }).join('')
    + cap(150, 200, 'calcium chloride solution') + cap(150, 400, 'glucose solution')
    + ca(26, 428) + t(46, 433, 'calcium ion') + cl(160, 428) + t(184, 433, 'chloride ion')
    + hex(26, 464, 14) + t(46, 469, 'one glucose molecule, C₆H₁₂O₆')
    + waterO(22, 492, 0, 0) + t(46, 490, 'water: O (filled) with two H; most')
    + t(46, 506, 'water not drawn; dotted: hydrogen bond'));
};

export const SKETCH = {
  '1.4 sections[1]': spectrum,
  '1.9 sections[1]': solutions,
  '3.1 sections[2]': lattice,
  '1.9 sections[0]': particles,
  '2.7 sections[1]': calibration,
  '3.10 sections[0]': induced,
  '3.11 sections[0]': tlc,
  '3.12 sections[0]': alloys,
  '3.9 sections[2]': pecurve,
  '3.12 sections[1]': brittle,
  '3.12 sections[3]': phases,
  '3.2': () => svg(90, 'The Lewis structure of carbon dioxide: two double bonds, two lone pairs on each oxygen', lewis({ atoms: [A('C', 0, 0), A('O', -58, 0), A('O', 58, 0)], bonds: [[0, 1, 2], [0, 2, 2]], lp: [0, 2, 2] }, 150, 44) + `<text x="270" y="38">4 bonding pairs + 4 lone pairs</text><text x="270" y="58">= 16 electrons, an octet on every atom</text>`),
  '3.3': () => svg(150, 'The three resonance structures of the nitrate ion with the formal charge on each atom', [0, 1, 2].map(d => lewis(no3(d), 90 + d * 170, 66, fcNo3(d))).join('') + `<text x="175" y="72" text-anchor="middle" font-size="18">↔</text><text x="345" y="72" text-anchor="middle" font-size="18">↔</text>` + cap(260, 142, 'the double bond can be on any of the three oxygens: the real ion is the average')),
  '3.4': () => svg(170, 'The Lewis structure of sulfur hexafluoride: six bonds to sulfur', lewis({ atoms: [A('S', 0, 0), ...ring('F', 6, 58)], bonds: star(6), lp: [0, 3, 3, 3, 3, 3, 3] }, 150, 84) + `<text x="290" y="74">6 bonds × 2 = 12 electrons on S</text><text x="290" y="94">6 F × 3 lone pairs × 2 = 36</text><text x="290" y="114">12 + 36 = 48 ✓</text>`),
  '3.7': () => svg(150, 'Lewis structures of methanal and ammonia', lewis({ atoms: [A('C', 0, 10), A('O', 0, -42), A('H', -46, 40), A('H', 46, 40)], bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1]], lp: [0, 2, 0, 0] }, 120, 62) + cap(120, 142, 'H₂CO: 3 domains on C → sp²')
    + lewis({ atoms: [A('N', 0, 0), A('H', -50, 26), A('H', 50, 26), A('H', 0, 52)], bonds: star(3), lp: [1, 0, 0, 0] }, 380, 50) + cap(380, 142, 'NH₃: 3 bonds + 1 lone pair = 4 domains → sp³')),
  '3.8': () => svg(130, 'Propene drawn in full: eight sigma bonds in black and one pi bond in color', sticks({ atoms: [A('C', -60, 0), A('C', 0, 0), A('C', 60, 0), A('H', -92, -36), A('H', -92, 36), A('H', 0, -44), A('H', 60, -44), A('H', 106, 0), A('H', 60, 44)], bonds: [[0, 1, 2], [1, 2, 1], [0, 3, 1], [0, 4, 1], [1, 5, 1], [2, 6, 1], [2, 7, 1], [2, 8, 1]] }, 150, 62)
    + `<text x="250" y="48">each line between atoms: one σ (8 in all)</text><text x="250" y="70" fill="var(--part)" font-weight="650">the second line of C=C: one π</text>`),
  '3.10': () => svg(130, 'Methylamine drawn in full, with its nitrogen to hydrogen bonds marked', sticks({ atoms: [A('C', -30, 0), A('N', 30, 0), A('H', -30, -44), A('H', -76, 0), A('H', -30, 44), A('H', 62, -36), A('H', 62, 36)], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1], [1, 5, 1], [1, 6, 1]] }, 130, 62, [4, 5])
    + `<circle cx="150" cy="58" r="1.9"/><circle cx="150" cy="66" r="1.9"/><text x="225" y="48" fill="var(--part)" font-weight="650">H bonded to N → hydrogen bonding</text><text x="225" y="70">the three H atoms on carbon take no part</text>`),
  // Lesson 6.6: in-depth worked examples carry their own drawings (deeper.js looks up '<lesson> examples[<n>]').
  '6.6 examples[0]': () => svg(120, 'Hydrogen fluoride and hydrogen chloride as Lewis structures with partial charges: hydrogen partly positive, the halogen partly negative with three lone pairs. The H–F bond is the more polar but also the much stronger bond, and the fluoride ion is much smaller than the chloride ion.',
    L66(STRUCT66.HF, 110, 50) + L66(STRUCT66.HCl, 370, 50) + cap(110, 104, 'H–F: more polar, but short and strong') + cap(370, 104, 'H–Cl: less polar, longer and weaker')),
  '6.6 examples[2]': () => svg(140, 'The two resonance structures of the acetate ion. In the first, the upper oxygen is double-bonded and neutral and the lower oxygen is single-bonded with three lone pairs and a charge of minus one; in the second, the two oxygens swap roles. The atoms do not move; the real ion is the average, with the negative charge shared by both oxygens.',
    L66(STRUCT66.acetate[0], 140, 58) + arrow(260, 64) + L66(STRUCT66.acetate[1], 380, 58) + cap(260, 132, 'same atoms, electrons moved: the charge is shared by both oxygen atoms')),
  '6.6 examples[3]': () => svg(130, 'The two resonance structures of the nitrite ion. Nitrogen has one lone pair and a formal charge of zero; one oxygen is double-bonded and neutral, the other single-bonded with a charge of minus one, and the two swap in the second structure. Nitrate has three such structures, as in lesson 3.3.',
    L66(STRUCT66.nitrite[0], 140, 64) + arrow(260, 64) + L66(STRUCT66.nitrite[1], 380, 64) + cap(260, 122, 'nitrite: charge shared by 2 O · nitrate (lesson 3.3): shared by 3 O')),
  '6.6 examples[4]': () => svg(160, 'The hypochlorite ion and the perchlorate ion. In hypochlorite the negative charge sits on the single oxygen. In perchlorate, drawn here with single bonds and the octet rule, chlorine carries plus three and each of the four equivalent oxygens minus one, so the net charge of minus one is spread over four oxygen atoms.',
    L66(STRUCT66.hypochlorite, 110, 70) + L66(STRUCT66.perchlorate, 380, 70) + cap(110, 148, 'ClO⁻: charge on one O') + cap(380, 148, 'ClO₄⁻: net −1 shared by four equivalent O')),
  '3.13': () => { const a = 110, R = a * Math.SQRT2 / 4, x = 60, y = 14; return svg(150, 'One face of a face-centered cubic cell: the atoms touch along the face diagonal, which is four radii long',
    `<clipPath id="sk313"><rect x="${x}" y="${y}" width="${a}" height="${a}"/></clipPath><g clip-path="url(#sk313)">${[[0, 0], [a, 0], [0, a], [a, a], [a / 2, a / 2]].map(([p, q]) => `<circle cx="${x + p}" cy="${y + q}" r="${R}" fill="var(--part)" opacity="0.3" stroke="currentColor"/>`).join('')}</g><rect x="${x}" y="${y}" width="${a}" height="${a}" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M${x} ${y + a}L${x + a} ${y}" stroke="var(--bad)" stroke-width="3"/>
    <text x="${x + a / 2}" y="${y + a + 16}" text-anchor="middle" font-style="italic">a</text><text x="230" y="46">face diagonal = r + 2r + r = 4r</text>${svgRich('by Pythagoras it is also $a\\sqrt{2}$', 230, 68)}${svgRich('$a\\sqrt{2} = 4r$, so $a = \\dfrac{4r}{\\sqrt{2}} = r\\sqrt{8}$', 230, 100, { weight: 650, width: 290 })}`); },
  // Lesson 6.7 (Phase S2.5): the amounts of each partner in a weak acid alone, a salt alone, and a buffer (to scale).
  '6.7 examples[1]': () => svg(170, 'Bar chart of the two partners in three 0.050 M solutions, drawn to scale. Acetic acid alone: a full bar of CH₃COOH and an acetate bar too small to see. Sodium acetate alone: a full bar of acetate and an acetic acid bar too small to see. The buffer: full bars of both. Only the buffer has a large amount of both partners.',
    [['acetic acid alone', 0.049, 0.00094], ['sodium acetate alone', 0.0000053, 0.050], ['buffer (both)', 0.050, 0.050]].map(([name, ha, a], i) => { const x = 60 + i * 160, hA = Math.max(1, ha / 0.05 * 100), hB = Math.max(1, a / 0.05 * 100);
      return `<rect x="${x}" y="${125 - hA}" width="40" height="${hA}" fill="currentColor" opacity="0.75"/><rect x="${x + 48}" y="${125 - hB}" width="40" height="${hB}" fill="var(--part)"/>`
        + `<text x="${x + 20}" y="${140}" text-anchor="middle" font-size="11.5">HA</text><text x="${x + 68}" y="${140}" text-anchor="middle" font-size="11.5">A⁻</text>` + cap(x + 44, 160, name); }).join('')
    + '<line x1="40" y1="125.5" x2="500" y2="125.5" stroke="currentColor" stroke-width="1"/><text x="40" y="16" font-size="12">amount of each partner (to scale, 0.050 M full height)</text>'),
  // Lesson 6.9 (Phase S2.6): the worked titration drawn from the full-equilibrium engine (no hand-drawn points).
  '6.9': () => { const an = { V: 40.0, components: [{ type: 'acid', name: 'acetic', C: 0.0750, pKa: acidById.acetic.pKa, charge: 0 }] }, ti = { components: [{ type: 'ion', name: 'Na', C: 0.120, charge: 1 }] };
    const c = titrationCurve(an, ti, { vMax: 35 }), X = v => 60 + v / 35 * 420, Y = p => 182 - p / 14 * 160, pt = v => c.points.reduce((a, b) => (Math.abs(b.v - v) < Math.abs(a.v - v) ? b : a));
    const h = pt(12.5), e = pt(25.0);
    return svg(215, `Titration curve of 40.0 mL of 0.0750 M acetic acid with 0.120 M NaOH, from 0 to 35 mL, computed from the full equilibrium. The pH starts at 2.94, rises quickly, then flattens through the buffer region, passing pH 4.76 at the half-equivalence point (12.5 mL). It rises steeply near the equivalence point at 25.0 mL, where the pH is 8.71, then levels off near 12.`,
      `<path d="M60 22V182H480" fill="none" stroke="currentColor"/>` + [0, 7, 14].map(p => `<text x="54" y="${Y(p) + 4}" text-anchor="end" font-size="11">${p}</text>`).join('') + [0, 10, 20, 30].map(v => `<text x="${X(v)}" y="198" text-anchor="middle" font-size="11">${v}</text>`).join('')
      + `<text x="270" y="212" text-anchor="middle" font-size="11.5">NaOH added (mL)</text><text x="20" y="100" font-size="11.5" transform="rotate(-90 20 100)" text-anchor="middle">pH</text>`
      + `<path d="M${c.points.map(p => `${X(p.v).toFixed(1)} ${Y(p.pH).toFixed(1)}`).join('L')}" fill="none" stroke="var(--part)" stroke-width="2.4"/>`
      + `<circle cx="${X(h.v)}" cy="${Y(h.pH)}" r="4" fill="currentColor"/><text x="${X(h.v) + 8}" y="${Y(h.pH) + 16}" font-size="11.5">half-equivalence: pH ≈ pKa = 4.76</text>`
      + `<circle cx="${X(e.v)}" cy="${Y(e.pH)}" r="4" fill="currentColor"/><text x="${X(e.v) - 8}" y="${Y(e.pH) - 4}" text-anchor="end" font-size="11.5">equivalence: 25.0 mL, pH 8.71</text>`
      + `<text x="${X(5)}" y="${Y(6.4)}" text-anchor="middle" font-size="11">buffer region</text><text x="${X(31)}" y="${Y(10.3)}" text-anchor="middle" font-size="11">excess OH⁻</text>`); },
};
