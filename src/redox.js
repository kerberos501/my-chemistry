// Half-reaction balancing (Phase P8-A): pure functions, no DOM. Used by lesson 8.1 and model M8.1 (src/model-u8a.js).
// This is NOT a general solver for typed equations: it runs the textbook half-reaction method on CURATED reactions whose
// two half-reactions are given (one species on each side of each half), and every step it produces is checked for
// atom and charge balance. Acidic solution: O with H₂O, H with H⁺, charge with e⁻. Basic solution (College): balance as
// if acidic, then add one OH⁻ to both sides for each H⁺, combine H⁺ + OH⁻ into H₂O and cancel again.
const SUB = { '₀': 0, '₁': 1, '₂': 2, '₃': 3, '₄': 4, '₅': 5, '₆': 6, '₇': 7, '₈': 8, '₉': 9 };
const SUP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
export const H2O = 'H₂O', HP = 'H⁺', OHM = 'OH⁻', EL = 'e⁻';
const STATE = { [H2O]: 'l', [HP]: 'aq', [OHM]: 'aq', [EL]: '' };

/** Atoms and charge of a formula written with Unicode subscripts and a superscript charge, e.g. Cr(OH)₄⁻, VO²⁺, e⁻. */
export function parse(f) {
  if (f === EL) return { atoms: {}, charge: -1 };
  let s = f, charge = 0;
  const m = s.match(/([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([⁺⁻])$/);
  if (m) { charge = (m[1] ? Number([...m[1]].map(c => SUP[c]).join('')) : 1) * (m[2] === '⁺' ? 1 : -1); s = s.slice(0, -m[0].length); }
  const read = str => {
    const out = {}; let i = 0;
    const num = () => { let d = ''; while (i < str.length && str[i] in SUB) d += SUB[str[i++]]; return d ? Number(d) : 1; };
    while (i < str.length) {
      if (str[i] === '(') {
        let depth = 1, j = i + 1; while (depth) { if (j >= str.length) throw new Error(`unbalanced bracket in ${f}`); if (str[j] === '(') depth++; if (str[j] === ')') depth--; j++; }
        const inner = read(str.slice(i + 1, j - 1)); i = j; const n = num();
        for (const [e, k] of Object.entries(inner)) out[e] = (out[e] ?? 0) + k * n;
      } else {
        const el = str.slice(i).match(/^[A-Z][a-z]?/); if (!el) throw new Error(`cannot read ${f}`);
        i += el[0].length; out[el[0]] = (out[el[0]] ?? 0) + num();
      }
    }
    return out;
  };
  return { atoms: read(s), charge };
}

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const lcm = (a, b) => a / gcd(a, b) * b;
/** A side is an ordered list of [formula, coefficient]; a half or reaction is { left, right }. */
const clone = x => ({ left: x.left.map(t => [...t]), right: x.right.map(t => [...t]) });
const add = (side, f, k) => { const t = side.find(x => x[0] === f); if (t) t[1] += k; else side.push([f, k]); };
const coef = (side, f) => side.find(x => x[0] === f)?.[1] ?? 0;

/** Totals of each element and of charge on one side. */
export function tally(side) {
  const atoms = {}; let charge = 0;
  for (const [f, k] of side) { const p = parse(f); for (const [e, n] of Object.entries(p.atoms)) atoms[e] = (atoms[e] ?? 0) + k * n; charge += k * p.charge; }
  return { atoms, charge };
}
/** Element-by-element and charge comparison of the two sides: rows of [label, left, right, balanced]. */
export function ledger(x) {
  const l = tally(x.left), r = tally(x.right), els = [...new Set([...Object.keys(l.atoms), ...Object.keys(r.atoms)])];
  return [...els.map(e => [e, l.atoms[e] ?? 0, r.atoms[e] ?? 0, (l.atoms[e] ?? 0) === (r.atoms[e] ?? 0)]), ['charge', l.charge, r.charge, l.charge === r.charge]];
}
export const isBalanced = x => ledger(x).every(r => r[3]);

/** Text of one side or equation: coefficient 1 omitted, states from the reaction (water l, ions aq, e⁻ none). */
export function sideText(side, states = {}) {
  return side.filter(([, k]) => k !== 0).map(([f, k]) => `${k === 1 ? '' : k + ' '}${f}${(states[f] ?? STATE[f]) ? `(${states[f] ?? STATE[f]})` : ''}`).join(' + ');
}
export const eqText = (x, states = {}) => `${sideText(x.left, states)} → ${sideText(x.right, states)}`;

/* ------------------------------------------------------------------ the steps ------------------------------------------ */
function balanceOthers(h) {
  const x = clone(h);
  if (x.left.length !== 1 || x.right.length !== 1) throw new Error('each curated half has one species on each side');
  const [L, R] = [parse(x.left[0][0]).atoms, parse(x.right[0][0]).atoms];
  const els = [...new Set([...Object.keys(L), ...Object.keys(R)])].filter(e => e !== 'H' && e !== 'O');
  if (els.length) {
    const e = els[0], a = L[e] ?? 0, b = R[e] ?? 0;
    if (!a || !b) throw new Error(`${e} appears on one side only`);
    const m = lcm(a, b); x.left[0][1] = m / a; x.right[0][1] = m / b;
  }
  const t = ledger(x).filter(r => r[0] !== 'H' && r[0] !== 'O' && r[0] !== 'charge');
  if (!t.every(r => r[3])) throw new Error('atoms other than O and H do not balance');
  return x;
}
function balanceO(h) {
  const x = clone(h), d = (tally(x.left).atoms.O ?? 0) - (tally(x.right).atoms.O ?? 0);
  if (d > 0) add(x.right, H2O, d); else if (d < 0) add(x.left, H2O, -d);
  return { x, water: d === 0 ? null : { n: Math.abs(d), side: d > 0 ? 'right' : 'left' } };
}
function balanceH(h) {
  const x = clone(h), d = (tally(x.left).atoms.H ?? 0) - (tally(x.right).atoms.H ?? 0);
  if (d > 0) add(x.right, HP, d); else if (d < 0) add(x.left, HP, -d);
  return { x, hplus: d === 0 ? null : { n: Math.abs(d), side: d > 0 ? 'right' : 'left' } };
}
function balanceCharge(h) {
  const x = clone(h), d = tally(x.left).charge - tally(x.right).charge;
  if (d > 0) add(x.left, EL, d); else if (d < 0) add(x.right, EL, -d);
  if (d === 0) throw new Error('a half-reaction must transfer electrons');
  return { x, electrons: { n: Math.abs(d), side: d > 0 ? 'left' : 'right' } };
}
const scale = (h, k) => ({ left: h.left.map(([f, c]) => [f, c * k]), right: h.right.map(([f, c]) => [f, c * k]) });
function sum(a, b) {
  const x = { left: [], right: [] };
  for (const s of ['left', 'right']) for (const h of [a, b]) for (const [f, k] of h[s]) add(x[s], f, k);
  return x;
}
/** Cancel species that appear on both sides; returns the cancelled formulas. */
function cancel(x) {
  const out = [];
  for (const [f] of x.left) {
    const l = coef(x.left, f), r = coef(x.right, f);
    if (l && r) { const m = Math.min(l, r); add(x.left, f, -m); add(x.right, f, -m); out.push(f); }
  }
  x.left = x.left.filter(t => t[1] !== 0); x.right = x.right.filter(t => t[1] !== 0);
  return out;
}

/** Runs the half-reaction method on a curated reaction and returns every stage, checked. */
export function solve(rx) {
  const states = rx.states ?? {};
  const halves = { ox: { left: rx.ox.left.map(f => [f, 1]), right: rx.ox.right.map(f => [f, 1]) }, red: { left: rx.red.left.map(f => [f, 1]), right: rx.red.right.map(f => [f, 1]) } };
  const atoms = { ox: balanceOthers(halves.ox), red: balanceOthers(halves.red) };
  const o = { ox: balanceO(atoms.ox), red: balanceO(atoms.red) };
  const h = { ox: balanceH(o.ox.x), red: balanceH(o.red.x) };
  const c = { ox: balanceCharge(h.ox.x), red: balanceCharge(h.red.x) };
  if (c.ox.electrons.side !== 'right') throw new Error('oxidation half must release electrons');
  if (c.red.electrons.side !== 'left') throw new Error('reduction half must take electrons');
  for (const k of ['ox', 'red']) if (!isBalanced(c[k].x)) throw new Error(`${k} half not balanced`);
  const eo = c.ox.electrons.n, er = c.red.electrons.n, L = lcm(eo, er);
  const eq = { ox: scale(c.ox.x, L / eo), red: scale(c.red.x, L / er) };
  const added = sum(eq.ox, eq.red);
  if (coef(added.left, EL) !== coef(added.right, EL)) throw new Error('electrons do not cancel');
  const net = clone(added); net.left = net.left.filter(t => t[0] !== EL); net.right = net.right.filter(t => t[0] !== EL);
  const afterElectrons = clone(net);
  const cancelled = cancel(net);
  let basic = null;
  if (rx.medium === 'basic') {
    const before = clone(net), side = coef(net.left, HP) ? 'left' : coef(net.right, HP) ? 'right' : null;
    if (side) {
      const k = coef(net[side], HP);
      // k OH⁻ added to both sides: on the H⁺ side they combine with the k H⁺ to give k H₂O
      add(net[side === 'left' ? 'right' : 'left'], OHM, k);
      net[side] = net[side].filter(t => t[0] !== HP); add(net[side], H2O, k);
      const again = cancel(net);
      basic = { before, side, n: k, cancelled: again };
    } else basic = { before, side: null, n: 0, cancelled: [] };
  }
  const g = [...net.left, ...net.right].reduce((a, [, k]) => gcd(a, k), 0);
  const order = x => {   // skeleton species in their skeleton order, then H⁺, OH⁻ and H₂O
    const rank = f => { const i = [...rx.skeleton.left, ...rx.skeleton.right].indexOf(f); return i >= 0 && f !== H2O ? i : 100 + [HP, OHM, H2O, EL].indexOf(f); };
    return { left: [...x.left].sort((a, b) => rank(a[0]) - rank(b[0])), right: [...x.right].sort((a, b) => rank(a[0]) - rank(b[0])) };
  };
  const final = order(scale(net, 1 / g));
  if (!isBalanced(final)) throw new Error('final equation not balanced');
  if ([...final.left, ...final.right].some(([f]) => f === EL || (rx.medium === 'basic' && f === HP))) throw new Error('electrons (or H⁺ in base) left in the net equation');
  if (basic) basic.before = order(basic.before);
  return { states, halves, atoms, o, h, c, eo, er, L, eq, added: order(added), afterElectrons: order(afterElectrons), cancelled, basic, divisor: g, final, n: L / g, text: eqText(final, states) };
}

/** Electrons implied by the oxidation-number change: |to − from| × atoms of the element in the half's species. */
export const electronsFromOxidationNumbers = (half, side) => {
  const k = half.left.find(t => parse(t[0]).atoms[side.el]) ?? half.right.find(t => parse(t[0]).atoms[side.el]);
  return Math.abs(side.to - side.from) * parse(k[0]).atoms[side.el] * k[1];
};

/* --------------------------------------------------------------- curated reactions --------------------------------------- */
/** The reactions M8.1 offers. Each was balanced by hand and is re-derived and checked by solve() in the tests.
 *  ox and red give the element whose oxidation number changes, from → to, and the species in each half. */
export const REACTIONS = [
  { id: 'vanadyl', name: 'Permanganate and vanadyl ions', medium: 'acidic',
    states: { 'MnO₄⁻': 'aq', 'VO²⁺': 'aq', 'Mn²⁺': 'aq', 'VO₂⁺': 'aq' },
    skeleton: { left: ['MnO₄⁻', 'VO²⁺'], right: ['Mn²⁺', 'VO₂⁺'] },
    ox: { el: 'V', from: 4, to: 5, left: ['VO²⁺'], right: ['VO₂⁺'] }, red: { el: 'Mn', from: 7, to: 2, left: ['MnO₄⁻'], right: ['Mn²⁺'] } },
  { id: 'aluminum-nickel', name: 'Aluminum in nickel(II) ions', medium: 'acidic',
    states: { 'Al': 's', 'Ni²⁺': 'aq', 'Al³⁺': 'aq', 'Ni': 's' },
    skeleton: { left: ['Al', 'Ni²⁺'], right: ['Al³⁺', 'Ni'] },
    ox: { el: 'Al', from: 0, to: 3, left: ['Al'], right: ['Al³⁺'] }, red: { el: 'Ni', from: 2, to: 0, left: ['Ni²⁺'], right: ['Ni'] } },
  { id: 'silver-nitrate', name: 'Silver in nitric acid (NO forms)', medium: 'acidic',
    states: { 'Ag': 's', 'NO₃⁻': 'aq', 'Ag⁺': 'aq', 'NO': 'g' },
    skeleton: { left: ['Ag', 'NO₃⁻'], right: ['Ag⁺', 'NO'] },
    ox: { el: 'Ag', from: 0, to: 1, left: ['Ag'], right: ['Ag⁺'] }, red: { el: 'N', from: 5, to: 2, left: ['NO₃⁻'], right: ['NO'] } },
  { id: 'dichromate-nitrous', name: 'Dichromate and nitrous acid', medium: 'acidic',
    states: { 'Cr₂O₇²⁻': 'aq', 'HNO₂': 'aq', 'Cr³⁺': 'aq', 'NO₃⁻': 'aq' },
    skeleton: { left: ['Cr₂O₇²⁻', 'HNO₂'], right: ['Cr³⁺', 'NO₃⁻'] },
    ox: { el: 'N', from: 3, to: 5, left: ['HNO₂'], right: ['NO₃⁻'] }, red: { el: 'Cr', from: 6, to: 3, left: ['Cr₂O₇²⁻'], right: ['Cr³⁺'] } },
  { id: 'peroxide-iodide', name: 'Hydrogen peroxide and iodide', medium: 'acidic',
    states: { 'H₂O₂': 'aq', 'I⁻': 'aq', 'I₂': 'aq' },
    skeleton: { left: ['H₂O₂', 'I⁻'], right: ['I₂', 'H₂O'] },
    ox: { el: 'I', from: -1, to: 0, left: ['I⁻'], right: ['I₂'] }, red: { el: 'O', from: -1, to: -2, left: ['H₂O₂'], right: ['H₂O'] } },
  { id: 'nitrous-disproportionation', name: 'Nitrous acid disproportionating', medium: 'acidic',
    states: { 'HNO₂': 'aq', 'NO₃⁻': 'aq', 'NO': 'g' },
    skeleton: { left: ['HNO₂'], right: ['NO₃⁻', 'NO'] },
    ox: { el: 'N', from: 3, to: 5, left: ['HNO₂'], right: ['NO₃⁻'] }, red: { el: 'N', from: 3, to: 2, left: ['HNO₂'], right: ['NO'] } },
  { id: 'hypochlorite-chromite', name: 'Hypochlorite and Cr(OH)₄⁻ in base', medium: 'basic',
    states: { 'ClO⁻': 'aq', 'Cr(OH)₄⁻': 'aq', 'Cl⁻': 'aq', 'CrO₄²⁻': 'aq' },
    skeleton: { left: ['ClO⁻', 'Cr(OH)₄⁻'], right: ['Cl⁻', 'CrO₄²⁻'] },
    ox: { el: 'Cr', from: 3, to: 6, left: ['Cr(OH)₄⁻'], right: ['CrO₄²⁻'] }, red: { el: 'Cl', from: 1, to: -1, left: ['ClO⁻'], right: ['Cl⁻'] } },
  { id: 'chlorine-base', name: 'Chlorine disproportionating in base', medium: 'basic',
    states: { 'Cl₂': 'g', 'Cl⁻': 'aq', 'ClO⁻': 'aq' },
    skeleton: { left: ['Cl₂'], right: ['Cl⁻', 'ClO⁻'] },
    ox: { el: 'Cl', from: 0, to: 1, left: ['Cl₂'], right: ['ClO⁻'] }, red: { el: 'Cl', from: 0, to: -1, left: ['Cl₂'], right: ['Cl⁻'] } },
];
export const reactionById = Object.fromEntries(REACTIONS.map(r => [r.id, r]));

/* ------------------------------------------------------------------ guided steps ---------------------------------------- */
export const STEP_NAMES = ['Skeleton', 'Who changes', 'Halves', 'Oxygen', 'Hydrogen', 'Charge', 'Equal electrons', 'Add', 'Cancel', 'Check'];
const where = (v, what) => (v ? `${v.n} ${what} on the ${v.side}` : `No ${what} needed`);
const other = v => ({ ...v, side: v.side === 'left' ? 'right' : 'left' });
const halfText = (x, st) => eqText(x, st);
const rotate = (arr, k) => arr.map((_, i) => arr[(i + k) % arr.length]);
/** Three options for "how many X, and on which side?", exactly one right. */
function sideOptions(v, what, k) {
  const opts = v ? [where(v, what), where(other(v), what), where(null, what)] : [where(null, what), where({ n: 1, side: 'left' }, what), where({ n: 1, side: 'right' }, what)];
  const r = rotate(opts, k % 3); return { opts: r, a: r.indexOf(opts[0]) };
}

/** The ten guided steps for a curated reaction: for each, the lines shown, a prediction question with options, and why. */
export function steps(rx) {
  const s = solve(rx), st = s.states, H = x => halfText(x, st);
  const skel = { left: rx.skeleton.left.map(f => [f, 1]), right: rx.skeleton.right.map(f => [f, 1]) };
  const same = rx.ox.el === rx.red.el;
  const els = [...new Set([...rx.skeleton.left, ...rx.skeleton.right].flatMap(f => Object.keys(parse(f).atoms)))];
  const pairText = (l, r) => `${l} → ${r}`;
  const oxPair = pairText(rx.ox.left[0], rx.ox.right[0]), redPair = pairText(rx.red.left[0], rx.red.right[0]);
  const mixed = same ? pairText(rx.red.right[0], rx.ox.right[0]) : pairText(rx.red.left[0], rx.ox.right[0]);
  const ox2 = same ? [`${rx.ox.el}: it is both oxidized and reduced`, `${rx.ox.el} is only reduced`, `${els.find(e => e !== rx.ox.el) ?? 'O'} is oxidized`]
    : [rx.ox.el, rx.red.el, els.find(e => e !== rx.ox.el && e !== rx.red.el) ?? 'O'];
  const elOpts = rotate(ox2, 1);
  const lc = s.L, cand = [...new Set([s.eo * s.er, s.eo + s.er, 2 * lc, lc + 1].filter(v => v !== lc))].slice(0, 2);
  const eqOpts = rotate([lc, ...cand].map(v => `${v} electrons`), 2);
  const sign = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
  const dupe = s.cancelled.concat(s.basic?.cancelled ?? []).filter((f, i, a) => a.indexOf(f) === i);
  const dupeText = dupe.length ? dupe.join(' and ') : 'None';
  const cancelOpts = dupe.length ? [dupeText, 'None', rx.skeleton.left[0]] : ['None', H2O, HP];
  const cOpts = rotate(cancelOpts, 1);
  const nOpts = rotate([s.n, ...[...new Set([2 * s.n, s.eo, s.er, s.L, s.n + 1, s.n + 2].filter(v => v !== s.n))].slice(0, 2)].map(v => `n = ${v}`), 2);
  const red = { o: s.o.red.water, h: s.h.red.hplus, e: s.c.red.electrons };
  const O = sideOptions(red.o, 'H₂O', 1), Hh = sideOptions(red.h, 'H⁺', 2), E = sideOptions(red.e, 'e⁻', 0);
  const basicNote = s.basic ? (s.basic.side ? ` In basic solution, add ${s.basic.n} OH⁻ to both sides: on the ${s.basic.side}, ${s.basic.n} H⁺ + ${s.basic.n} OH⁻ become ${s.basic.n} H₂O; then cancel water again.` : ' In basic solution there is no H⁺ left to neutralize.') : '';
  const ox = rx.ox, rd = rx.red;
  return [
    { name: STEP_NAMES[0], lines: [['Skeleton (not balanced)', H(skel)]], why: 'Start from the species that react and form. The skeleton is not balanced in atoms or in charge.' },
    { name: STEP_NAMES[1], q: 'Which element is oxidized?', opts: elOpts, a: elOpts.indexOf(ox2[0]),
      lines: [['Oxidized', `${ox.el}: ${sign(ox.from)} → ${sign(ox.to)}`], ['Reduced', `${rd.el}: ${sign(rd.from)} → ${sign(rd.to)}`]],
      why: same ? `The oxidation number of ${ox.el} rises in one product and falls in the other: a disproportionation.` : `${ox.el} rises from ${sign(ox.from)} to ${sign(ox.to)} (loses electrons); ${rd.el} falls from ${sign(rd.from)} to ${sign(rd.to)} (gains electrons).` },
    { name: STEP_NAMES[2], q: 'Which pair makes the oxidation half-reaction?', opts: rotate([oxPair, redPair, mixed], 2), a: rotate([oxPair, redPair, mixed], 2).indexOf(oxPair),
      lines: [['Oxidation half', H(s.atoms.ox)], ['Reduction half', H(s.atoms.red)]],
      why: 'Each half keeps one element’s change. Atoms other than O and H are balanced first, with coefficients only.' },
    { name: STEP_NAMES[3], q: 'In the reduction half, how many H₂O, and on which side, balance oxygen?', opts: O.opts, a: O.a,
      lines: [['Oxidation half', H(s.o.ox.x)], ['Reduction half', H(s.o.red.x)]],
      why: `Add H₂O to the side short of oxygen. Reduction half: ${where(red.o, 'H₂O').replace(/^No /, 'no ')}; oxidation half: ${where(s.o.ox.water, 'H₂O').replace(/^No /, 'no ')}.` },
    { name: STEP_NAMES[4], q: 'In the reduction half, how many H⁺, and on which side, balance hydrogen?', opts: Hh.opts, a: Hh.a,
      lines: [['Oxidation half', H(s.h.ox.x)], ['Reduction half', H(s.h.red.x)]],
      why: `Add H⁺ to the side short of hydrogen. Reduction half: ${where(red.h, 'H⁺').replace(/^No /, 'no ')}; oxidation half: ${where(s.h.ox.hplus, 'H⁺').replace(/^No /, 'no ')}.` },
    { name: STEP_NAMES[5], q: 'In the reduction half, how many electrons, and on which side, balance charge?', opts: E.opts, a: E.a,
      lines: [['Oxidation half', H(s.c.ox.x)], ['Reduction half', H(s.c.red.x)]],
      why: `Electrons go on the more positive side. Reduction takes ${s.er} e⁻ (left); oxidation releases ${s.eo} e⁻ (right). The electron count matches the oxidation-number change.` },
    { name: STEP_NAMES[6], q: 'What is the smallest number of electrons both halves can share?', opts: eqOpts, a: eqOpts.indexOf(`${lc} electrons`),
      lines: [[`Oxidation half × ${s.L / s.eo}`, H(s.eq.ox)], [`Reduction half × ${s.L / s.er}`, H(s.eq.red)]],
      why: `The lowest common multiple of ${s.eo} and ${s.er} is ${lc}: multiply every coefficient in a half, never just the electrons.` },
    { name: STEP_NAMES[7], q: 'When the two halves are added, what happens to the electrons?', opts: ['They stay on the reactant side', 'They cancel: the same number is on each side', 'They stay on the product side'], a: 1,
      lines: [['Sum of the halves', H(s.added)], ['Electrons cancelled', H(s.afterElectrons)]],
      why: `${lc} e⁻ appear on each side and cancel. Electrons never appear in the net equation.` },
    { name: STEP_NAMES[8], q: 'Which species still appear on both sides and must be cancelled?', opts: cOpts, a: cOpts.indexOf(cancelOpts[0]),
      lines: [[s.basic ? 'Net equation (acidic form)' : 'Net equation', H(s.basic ? s.basic.before : s.final)], ...(s.basic ? [['In basic solution', eqText(s.final, st)]] : [])],
      why: `${dupe.length ? `Cancel ${dupeText} from both sides.` : 'Nothing appears on both sides.'}${basicNote}${s.divisor > 1 ? ` Every coefficient is then divisible by ${s.divisor}, so divide through.` : ''}` },
    { name: STEP_NAMES[9], q: 'What is n, the number of electrons transferred in the equation as written?', opts: nOpts, a: nOpts.indexOf(`n = ${s.n}`),
      lines: [['Balanced', s.text]],
      why: `Atoms and charge balance on both sides (see the table). n = ${s.n}: the electrons that cancelled when the halves were added${s.divisor > 1 ? `, divided by ${s.divisor}` : ''}.` },
  ];
}
