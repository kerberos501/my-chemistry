// Stoichiometry with masses, gases and solutions (lesson 4.13). No page code here; tested in test/stoich.test.mjs.
//
// Every route is the mole bridge of lesson 1.6, with more kinds of pier:
//   given quantity → moles of the given substance → mole ratio from the balanced equation → moles wanted → wanted quantity.
// Masses use molar masses (lesson 1.4), gases use PV = nRT (lesson 4.12), solutions use molarity (lesson 1.9).
// All intermediate values are kept unrounded; only the shown steps and the final answer are rounded.
import { mm } from './chem.js';
import { readNumber, sigFigs, formatNumber } from './ui.js';

export const R_LATM = 6.02214076e23 * 1.380649e-23 / 101.325;   // L·atm/(mol·K), exact (N_A × k ÷ 101.325 kPa/atm)
export const P_ATM = { atm: 1, mmHg: 1 / 760, kPa: 1 / 101.325 };   // atm per unit, exact

const sp = (n, formula, f, phase) => ({ n, formula, f, phase, M: mm(formula) });
/** Balanced, real reactions. Each species: coefficient n, formula for molar mass, display f, phase. */
export const REACTIONS = [
  { id: 'caco3', name: 'Heating limestone', L: [sp(1, 'CaCO3', 'CaCO₃', 's')], R: [sp(1, 'CaO', 'CaO', 's'), sp(1, 'CO2', 'CO₂', 'g')] },
  { id: 'zn', name: 'Zinc with hydrochloric acid', L: [sp(1, 'Zn', 'Zn', 's'), sp(2, 'HCl', 'HCl', 'aq')], R: [sp(1, 'ZnCl2', 'ZnCl₂', 'aq'), sp(1, 'H2', 'H₂', 'g')] },
  { id: 'nahco3', name: 'Baking soda with hydrochloric acid', L: [sp(1, 'NaHCO3', 'NaHCO₃', 's'), sp(1, 'HCl', 'HCl', 'aq')], R: [sp(1, 'NaCl', 'NaCl', 'aq'), sp(1, 'H2O', 'H₂O', 'l'), sp(1, 'CO2', 'CO₂', 'g')] },
  { id: 'h2o2', name: 'Decomposing hydrogen peroxide', L: [sp(2, 'H2O2', 'H₂O₂', 'aq')], R: [sp(2, 'H2O', 'H₂O', 'l'), sp(1, 'O2', 'O₂', 'g')] },
  { id: 'nan3', name: 'Early airbags: sodium azide', L: [sp(2, 'NaN3', 'NaN₃', 's')], R: [sp(2, 'Na', 'Na', 's'), sp(3, 'N2', 'N₂', 'g')] },
  { id: 'nh3', name: 'Making ammonia', L: [sp(1, 'N2', 'N₂', 'g'), sp(3, 'H2', 'H₂', 'g')], R: [sp(2, 'NH3', 'NH₃', 'g')] },
  { id: 'c3h8', name: 'Burning propane', L: [sp(1, 'C3H8', 'C₃H₈', 'g'), sp(5, 'O2', 'O₂', 'g')], R: [sp(3, 'CO2', 'CO₂', 'g'), sp(4, 'H2O', 'H₂O', 'l')] },
];
export const species = r => [...r.L, ...r.R];
export const equation = r => `${r.L.map(s => `${s.n > 1 ? s.n + ' ' : ''}${s.f}(${s.phase})`).join(' + ')} → ${r.R.map(s => `${s.n > 1 ? s.n + ' ' : ''}${s.f}(${s.phase})`).join(' + ')}`;
/** Atom counts on each side, to prove a reaction is balanced. */
export function atoms(side) {
  const c = {};
  for (const s of side) for (const [, el, k] of s.formula.matchAll(/([A-Z][a-z]?)(\d*)/g)) c[el] = (c[el] ?? 0) + s.n * (Number(k) || 1);
  return c;
}

/** Which kinds of quantity a species can be measured as. */
export const KINDS = { mass: 'mass (g)', gas: 'gas volume', solution: 'solution volume and molarity', moles: 'moles' };
export const kindsFor = s => ['mass', 'moles', ...(s.phase === 'g' ? ['gas'] : []), ...(s.phase === 'aq' ? ['solution'] : [])];

const fig = t => { const f = sigFigs(t); return f ? f[1] : null; };
const show = (v, sf) => formatNumber(v, sf).replace('-', '−');
const kelvin = (text, unit) => (unit === '°C' ? readNumber(text) + 273.15 : readNumber(text));
/** A temperature written in kelvin to the decimal places of the data, rounded half up (298.15 is stored as 298.1499…). */
const kText = (text, unit) => { if (unit !== '°C') return String(text).trim(); const d = (String(text).split('.')[1] ?? '').length; return (Math.round((readNumber(text) + 273.15) * 10 ** d + 1e-9) / 10 ** d).toFixed(d); };

/**
 * Reads a quantity of one species and returns its moles, with the conversion written out.
 * q: { kind, value (text), unit?, P (text), Punit, T (text), Tunit, M (text, molarity) }
 */
function toMoles(s, q, errors, figs) {
  const v = readNumber(q.value);
  if (!Number.isFinite(v) || v <= 0) { errors.push(`Enter a positive number for the ${KINDS[q.kind]} of ${s.f}.`); return null; }
  figs.push(fig(q.value));
  if (q.kind === 'mass') return { mol: v / s.M, step: `${q.value} g ${s.f} × (1 mol ${s.f} ÷ ${s.M.toFixed(2)} g ${s.f})` };
  if (q.kind === 'moles') return { mol: v, step: `${q.value} mol ${s.f}` };
  if (q.kind === 'solution') {
    const M = readNumber(q.M);
    if (!Number.isFinite(M) || M <= 0) { errors.push(`Enter a positive molarity for ${s.f}.`); return null; }
    figs.push(fig(q.M));
    return { mol: v / 1000 * M, step: `${q.value} mL × (1 L ÷ 1000 mL) × (${q.M} mol ${s.f} ÷ 1 L)` };
  }
  const gas = gasConditions(s, q, errors, figs);
  if (!gas) return null;
  return { mol: gas.P * v / (R_LATM * gas.T), step: `n = PV ÷ (RT) = (${gas.Ptext})(${q.value} L) ÷ ((0.08206 L·atm/(mol·K))(${gas.Ttext}))` };
}
function gasConditions(s, q, errors, figs) {
  if (s.phase !== 'g') { errors.push(`${s.f} is not a gas here, so it has no gas volume.`); return null; }
  const P = readNumber(q.P), T = kelvin(q.T, q.Tunit);
  if (!Number.isFinite(P) || P <= 0 || !(q.Punit in P_ATM)) { errors.push(`Enter a positive pressure for ${s.f}.`); return null; }
  if (!Number.isFinite(T) || T <= 0) { errors.push(`The temperature of ${s.f} must be above absolute zero.`); return null; }
  const Kt = kText(q.T, q.Tunit); figs.push(fig(q.P)); figs.push(fig(Kt));
  const Patm = P * P_ATM[q.Punit];
  return { P: Patm, T, Ptext: q.Punit === 'atm' ? `${q.P} atm` : `${show(Patm, 4)} atm`, Ttext: `${Kt} K` };
}

/**
 * The full bridge: a quantity of one species to a quantity of another in the same reaction.
 * from: { s (index into species), kind, value, ... }   to: { s, kind, P, Punit, T, Tunit, M }
 * Returns { ok, value, unit, text, sf, piers: [ {label, text} ], factors } or { ok: false, errors }.
 */
export function bridge(r, from, to) {
  const all = species(r), A = all[from.s], B = all[to.s], errors = [], figs = [];
  if (!A || !B) return { ok: false, errors: ['Choose two substances from the reaction.'] };
  if (!kindsFor(A).includes(from.kind)) errors.push(`${A.f} cannot be measured as a ${KINDS[from.kind]}.`);
  if (!kindsFor(B).includes(to.kind)) errors.push(`${B.f} cannot be found as a ${KINDS[to.kind]}.`);
  if (errors.length) return { ok: false, errors };
  const a = toMoles(A, from, errors, figs);
  let gasB = null, MB = null;
  if (to.kind === 'gas') gasB = gasConditions(B, to, errors, figs);
  if (to.kind === 'solution') { MB = readNumber(to.M); if (!Number.isFinite(MB) || MB <= 0) errors.push(`Enter a positive molarity for ${B.f}.`); else figs.push(fig(to.M)); }
  if (errors.length || !a) return { ok: false, errors };
  const molB = a.mol * B.n / A.n, sf = Math.min(...figs.filter(Boolean));
  let value, unit, last;
  if (to.kind === 'mass') { value = molB * B.M; unit = `g ${B.f}`; last = `${show(molB, sf + 2)} mol ${B.f} × (${B.M.toFixed(2)} g ${B.f} ÷ 1 mol ${B.f})`; }
  else if (to.kind === 'moles') { value = molB; unit = `mol ${B.f}`; last = `${show(molB, sf + 2)} mol ${B.f}`; }
  else if (to.kind === 'solution') { value = molB / MB * 1000; unit = `mL of ${to.M} M ${B.f}`; last = `${show(molB, sf + 2)} mol ${B.f} × (1 L ÷ ${to.M} mol ${B.f}) × (1000 mL ÷ 1 L)`; }
  else { value = molB * R_LATM * gasB.T / gasB.P; unit = `L ${B.f}`; last = `V = nRT ÷ P = (${show(molB, sf + 2)} mol)(0.08206 L·atm/(mol·K))(${gasB.Ttext}) ÷ (${gasB.Ptext})`; }
  const piers = [
    { label: `given: ${KINDS[from.kind]} of ${A.f}`, text: a.step },
    { label: `moles of ${A.f}`, text: `${show(a.mol, sf + 2)} mol ${A.f}` },
    { label: 'mole ratio from the equation', text: `× (${B.n} mol ${B.f} ÷ ${A.n} mol ${A.f})` },
    { label: `moles of ${B.f}`, text: `${show(molB, sf + 2)} mol ${B.f}` },
    { label: `wanted: ${KINDS[to.kind]} of ${B.f}`, text: `${last} = ${show(value, sf)} ${unit}` },
  ];
  return { ok: true, value, unit, sf, text: `${show(value, sf)} ${unit}`, molA: a.mol, molB, piers };
}

/**
 * Gas-to-gas shortcut: at the same temperature and pressure, volume ratios equal mole ratios (Avogadro).
 * Returns { applies: true, ratio } or { applies: false, why }.
 */
export function volumeRatio(r, sa, sb, condA, condB) {
  const all = species(r), A = all[sa], B = all[sb];
  if (A.phase !== 'g' || B.phase !== 'g') return { applies: false, why: `${A.phase !== 'g' ? A.f : B.f} is not a gas, so its volume does not follow the gas laws.` };
  const same = (x, y) => Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x));
  if (!same(kelvin(condA.T, condA.Tunit), kelvin(condB.T, condB.Tunit))) return { applies: false, why: 'The two gases are at different temperatures, so equal volumes do not hold equal numbers of moles.' };
  if (!same(readNumber(condA.P) * P_ATM[condA.Punit], readNumber(condB.P) * P_ATM[condB.Punit])) return { applies: false, why: 'The two gases are at different pressures, so equal volumes do not hold equal numbers of moles.' };
  return { applies: true, ratio: B.n / A.n };
}

/**
 * Limiting reactant from given moles of each reactant. Returns the limiting reactant, moles of a chosen product,
 * and moles of each excess reactant left over.
 */
export function limiting(r, molesOfReactants, productIndex) {
  const shares = r.L.map((s, i) => molesOfReactants[i] / s.n);
  const k = shares.indexOf(Math.min(...shares)), extent = shares[k], P = r.R[productIndex];
  return { limiting: k, extent, product: extent * P.n, left: r.L.map((s, i) => molesOfReactants[i] - extent * s.n) };
}
