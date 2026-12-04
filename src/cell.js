// Galvanic cells and standard potentials (Phase P8-B): pure functions, no DOM. Used by lessons 8.2 and 8.3 and by models
// M8.2 (src/model-u8b.js) and M8.3 (src/model-u8c.js).
// A9.30: every standard potential here comes from the USGS WATEQ4F data (src/data/wateq4f.js): E° = (RT ln 10/F) log K / n
// for the reduction, against the standard hydrogen electrode, rounded to 0.1 mV (E_BOOK). Cell potentials, ΔG° and log K are
// calculated from those rounded values, so they follow from the numbers students see. No formation-data register is used
// in Part 8. Couples not in the WATEQ4F data, or whose published values disagree, are listed in UNAVAILABLE.
import { F } from './electrochem.js';
import { E_BOOK } from './data/wateq4f.js';
import { R_SI } from './gaslaw.js';
import { A } from './chem.js';
import { ledger, eqText } from './redox.js';

/** Reduction couples. ox and red are [formula, coefficient] lists for the reduction ox + ne e⁻ → red; electrode is the solid
 *  that conducts (the metal itself, or inert platinum for a gas couple). Potentials: E_BOOK in src/data/wateq4f.js.
 *  A9.30: Cl₂/Cl⁻, Na⁺/Na and Ca²⁺/Ca are no longer offered (not in the WATEQ4F data); O₂/H₂O in acid is the gas couple. */
export const COUPLES = [
  { id: 'o2', label: 'O₂/H₂O', ox: [['O₂', 1], ['H⁺', 4]], red: [['H₂O', 2]], ne: 4, states: { 'O₂': 'g', 'H⁺': 'aq', 'H₂O': 'l' }, electrode: 'Pt' },
  { id: 'ag', label: 'Ag⁺/Ag', ox: [['Ag⁺', 1]], red: [['Ag', 1]], ne: 1, states: { 'Ag⁺': 'aq', 'Ag': 's' }, electrode: 'Ag' },
  { id: 'cu', label: 'Cu²⁺/Cu', ox: [['Cu²⁺', 1]], red: [['Cu', 1]], ne: 2, states: { 'Cu²⁺': 'aq', 'Cu': 's' }, electrode: 'Cu' },
  { id: 'h', label: 'H⁺/H₂', ox: [['H⁺', 2]], red: [['H₂', 1]], ne: 2, states: { 'H⁺': 'aq', 'H₂': 'g' }, electrode: 'Pt' },
  { id: 'zn', label: 'Zn²⁺/Zn', ox: [['Zn²⁺', 1]], red: [['Zn', 1]], ne: 2, states: { 'Zn²⁺': 'aq', 'Zn': 's' }, electrode: 'Zn' },
];
export const coupleById = Object.fromEntries(COUPLES.map(c => [c.id, c]));
/** Couples a beaker cell can really use (a couple marked referenceOnly would be excluded; none is, since A9.30). */
export const AQUEOUS_ELECTRODES = COUPLES.filter(c => !c.referenceOnly).map(c => c.id);

/** Cautions for a pair of couples: reference-only metals react with water, and their ions are not reduced to the metal
 *  from water (water is reduced to H₂ instead). Empty when both couples are practical aqueous electrodes. */
export function cautions(x) {
  const out = [];
  for (const c of [x.anode, x.cathode]) if (c.referenceOnly) out.push(`${c.label} is a reference value: its metal reacts with water, so it cannot serve as an ordinary electrode in an aqueous cell.`);
  if (x.cathode.referenceOnly) out.push(`In water, ${x.cathode.ox[0][0]} would not be reduced to the metal: water is reduced to H₂ first, so this pairing is a thermodynamic comparison only.`);
  if (out.length) out.push('The potentials compare driving forces under standard conditions; whether a cell can actually be built, and what happens at real electrodes, also depends on competing reactions such as the reduction of water.');
  return out;
}

/** Couples deliberately not offered with a number: not in the WATEQ4F data used here (A9.30), or published values disagree. */
export const UNAVAILABLE = [
  { label: 'Cl₂/Cl⁻', why: 'not in the USGS WATEQ4F data this book uses for potentials' },
  { label: 'Na⁺/Na', why: 'not in the USGS WATEQ4F data this book uses for potentials' },
  { label: 'Ca²⁺/Ca', why: 'not in the USGS WATEQ4F data this book uses for potentials' },
  { label: 'Fe²⁺/Fe', why: 'published values disagree; not used for numbers in this book yet' },
  { label: 'Ni²⁺/Ni', why: 'published values disagree; not used for numbers in this book yet' },
  { label: 'Mg²⁺/Mg', why: 'no second source has been checked; not used for numbers in this book yet' },
  { label: 'Al³⁺/Al', why: 'no second source has been checked; not used for numbers in this book yet' },
];

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const lcm = (a, b) => a / gcd(a, b) * b;

/** The reduction half-reaction as text, with states; scale multiplies every coefficient. */
export const halfText = (c, scale = 1) => eqText({ left: [...c.ox.map(([f, k]) => [f, k * scale]), ['e⁻', c.ne * scale]], right: c.red.map(([f, k]) => [f, k * scale]) }, c.states);
/** The oxidation (the reduction reversed) as text. */
export const oxText = (c, scale = 1) => eqText({ left: c.red.map(([f, k]) => [f, k * scale]), right: [...c.ox.map(([f, k]) => [f, k * scale]), ['e⁻', c.ne * scale]] }, c.states);

/** E° (V) of a couple's reduction (WATEQ4F, rounded to 0.1 mV). scale, the multiple of the half-reaction, does not change it:
 *  E° is intensive. */
export function eStd(c, scale = 1) {
  if (!(scale > 0)) throw new Error('scale must be positive');
  if (c.id === 'h') return 0;   // the standard hydrogen electrode: zero by definition
  const e = E_BOOK[c.id];
  if (typeof e !== 'number') throw new Error(`no potential for ${c.id}`);
  return e;
}
/** The potential rounded to 3 decimal places, the precision the lessons display. */
export const e3 = c => Math.round(eStd(c) * 1000) / 1000;
/** A signed volt string with a typographic minus, e.g. "−0.7619 V" (4 decimals, the precision of the book's table). */
export const volts = (v, d = 4) => `${v < 0 ? '−' : v > 0 ? '+' : ''}${Math.abs(v).toFixed(d)} V`;

/** The couples ordered from the strongest oxidizing agent (most positive E°) to the strongest reducing agent. */
export const ladder = () => [...COUPLES].sort((a, b) => eStd(b) - eStd(a));

/** A galvanic cell from two couples: the one with the higher E° is the cathode (reduction). Also the cell as written the
 *  other way round (reverse), which has E°cell of the opposite sign and does not run spontaneously as written. */
export function cell(idA, idB) {
  const a = coupleById[idA], b = coupleById[idB];
  if (!a || !b || a === b) throw new Error('choose two different couples');
  const [cat, an] = eStd(a) >= eStd(b) ? [a, b] : [b, a];
  const L = lcm(cat.ne, an.ne), kc = L / cat.ne, ka = L / an.ne;
  const states = { ...cat.states, ...an.states };
  const overall = { left: [...an.red.map(([f, k]) => [f, k * ka]), ...cat.ox.map(([f, k]) => [f, k * kc])], right: [...an.ox.map(([f, k]) => [f, k * ka]), ...cat.red.map(([f, k]) => [f, k * kc])] };
  if (!ledger(overall).every(r => r[3])) throw new Error('overall reaction not balanced');
  const E = Math.round((eStd(cat) - eStd(an)) * 1e4) / 1e4;   // exact difference of the tabulated 4-decimal values
  return { cathode: cat, anode: an, n: L, Ecell: E, Ecell3: Math.round(E * 1000) / 1000, spontaneous: E > 0, states, overall,
    text: eqText(overall, states), reverseText: eqText({ left: overall.right, right: overall.left }, states), reverseE: -E,
    cathodeHalf: halfText(cat, kc), anodeHalf: oxText(an, ka), notation: notation(an, cat) };
}

/** Cell notation as plain text: anode on the left, cathode on the right; | a phase boundary, || the salt bridge. */
export function notation(an, cat) {
  const sp = (c, f) => `${f}(${c.states[f]})`;
  // From each electrode toward the bridge: the conducting solid, any gas, then the dissolved species next to the bridge.
  const outward = c => { const all = [...c.ox, ...c.red].map(([f]) => f).filter(f => c.states[f] !== 'l'), solid = all.filter(f => c.states[f] === 's'), gas = all.filter(f => c.states[f] === 'g'), aq = all.filter(f => c.states[f] === 'aq');
    return [...(c.electrode === 'Pt' ? ['Pt(s)'] : solid.map(f => sp(c, f))), ...gas.map(f => sp(c, f)), ...aq.map(f => sp(c, f))]; };
  const left = outward(an).join(' | '), right = [...outward(cat)].reverse().join(' | ');
  return `${left} || ${right}`;
}

/** Electrode mass changes (g) when `mol` moles of electrons pass: the anode metal dissolves, the cathode metal plates out.
 *  Platinum (gas couples) does not change. */
export function massChange(c, mol) {
  const metal = m => (m.electrode === 'Pt' ? null : m.electrode);
  const an = metal(c.anode), cat = metal(c.cathode);
  return { anode: an ? -mol / c.anode.ne * A[an] : 0, cathode: cat ? mol / c.cathode.ne * A[cat] : 0 };
}

/** The salt bridge (KNO₃(aq)) during discharge: anions move toward the anode compartment, cations toward the cathode. */
export const BRIDGE = { salt: 'KNO₃', anion: 'NO₃⁻', cation: 'K⁺', anionTo: 'anode', cationTo: 'cathode' };

/* ---- P8-C: thermodynamics of cells (lesson 8.4) ---------------------------------------------------------------------- */
/** RT ln 10 / F at 298.15 K (V): log₁₀K = nE°/V_NERNST, and the Nernst slope per electron. */
export const V_NERNST = R_SI * 298.15 * Math.LN10 / F;
/** AgCl(s) + e⁻ → Ag(s) + Cl⁻(aq) (lesson 8.4, College), from WATEQ4F, rounded to 0.1 mV. */
export const eAgCl = () => E_BOOK.agcl;
/** Cu²⁺ + e⁻ → Cu⁺ and Cu⁺ + e⁻ → Cu, from WATEQ4F, rounded to 0.1 mV. */
export const eCu2Cu1 = () => E_BOOK.cu2cu1;
export const eCu1Cu = () => E_BOOK.cu1cu;
/** E° of a half-reaction made by ADDING half-reactions [{ E, n }]: through ΔG° = −nFE°, so E° = Σ nᵢE°ᵢ / Σ nᵢ.
 *  (Never the plain sum of the potentials.) */
export function combineViaDeltaG(parts) {
  const n = parts.reduce((a, p) => a + p.n, 0);
  if (!(n > 0)) throw new Error('electrons must not cancel when half-reactions are combined into a half-reaction');
  return -parts.reduce((a, p) => a + -p.n * F * p.E, 0) / (n * F);
}
/** The E°–ΔG°–K triangle for the cell from two couples, for the reaction as written: doubled multiplies every coefficient
 *  by 2, reversed writes it the other way round. ΔG° in kJ/mol of reaction; ln K and log₁₀K at 298.15 K. */
export function triangle(idA, idB, { doubled = false, reversed = false } = {}) {
  const x = cell(idA, idB), k = doubled ? 2 : 1, s = reversed ? -1 : 1;
  const n = x.n * k, E = s * x.Ecell, dG = -n * F * E / 1000, lnK = n * F * E / (R_SI * 298.15);
  const sc = side => side.map(([f, c]) => [f, c * k]);
  const eq = reversed ? { left: sc(x.overall.right), right: sc(x.overall.left) } : { left: sc(x.overall.left), right: sc(x.overall.right) };
  return { cell: x, n, E, dG, lnK, log10K: lnK / Math.LN10, text: eqText(eq, x.states), spontaneous: E > 0,
    signs: E > 0 ? 'E° > 0, ΔG° < 0, K > 1: product-favored under standard conditions' : 'E° < 0, ΔG° > 0, K < 1: reactant-favored under standard conditions; the reverse is spontaneous' };
}

/** A power of ten written with superscripts, e.g. pow10(37.237, 2) → "10³⁷·²⁴", pow10(−37.94, 1) → "10⁻³⁷·⁹". */
export function pow10(x, d = 2) {
  const t = Math.abs(x).toFixed(d), sign = Number(t) === 0 ? '' : x < 0 ? '⁻' : '';
  return `10${sign}${t.replace(/\d/g, k => '⁰¹²³⁴⁵⁶⁷⁸⁹'[k]).replace('.', '·')}`;
}
