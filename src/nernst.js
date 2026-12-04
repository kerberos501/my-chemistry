// The Nernst equation (Phase P8-C2): pure functions, no DOM. Used by lesson 8.5 and model M8.4 (src/model-u8d.js).
// E = E° − (RT/nF) ln Q, with Q from activities: here ideal concentrations in mol/L stand in for activities (dilute
// solutions; solids have activity 1). E° comes from src/cell.js (USGS WATEQ4F, 1 mol/kg standard state). Because Q here is
// built from mol/L, E° and K are converted to the same mol/L basis with src/electrochem.js: E°c − E°m = (RT/nF)·Δν_aq·ln f.
// For the zinc–copper and concentration cells Δν_aq = 0 and nothing changes; for the copper–silver cell Δν_aq = −1.
// Logarithms are used throughout so that equilibrium constants like 10³⁷ never overflow and no plotted value is infinite.
import { R_SI } from './gaslaw.js';
import { F, eStdShift, F_WATER } from './electrochem.js';
import { cell } from './cell.js';

export const T_REF = 298.15;
/** RT ln 10 / F at 298.15 K: the Nernst slope for n = 1, in V. */
export const SLOPE = R_SI * T_REF * Math.LN10 / F;

/** Cells for the explorer. anodeIon is formed (+a per extent), cathodeIon is used up (−c per extent); both aqueous. */
export const SYSTEMS = [
  { id: 'zncu', label: 'Zinc–copper cell', a: 1, c: 1, anodeIon: 'Zn²⁺', cathodeIon: 'Cu²⁺', couples: ['zn', 'cu'] },
  { id: 'cuag', label: 'Copper–silver cell', a: 1, c: 2, anodeIon: 'Cu²⁺', cathodeIon: 'Ag⁺', couples: ['cu', 'ag'] },
  { id: 'conc', label: 'Copper concentration cell', a: 1, c: 1, anodeIon: 'Cu²⁺ (anode side)', cathodeIon: 'Cu²⁺ (cathode side)', couples: null },
];
export const systemById = Object.fromEntries(SYSTEMS.map(s => [s.id, s]));

/** Δν_aq of the cell reaction: aqueous products minus aqueous reactants (anode ion formed, cathode ion used up). */
export const deltaNuAq = sys => sys.a - sys.c;
/** E° and log₁₀K on the molality basis of the potentials (E0m) and converted to the mol/L basis used for Q (E0, logK).
 *  The concentration cell has E° = 0 and K = 1. */
export function standard(sys) {
  if (!sys.couples) return { E0m: 0, E0: 0, shift: 0, dnu: 0, n: 2, logK: 0, text: 'Cu(s) + Cu²⁺(aq, cathode side) → Cu²⁺(aq, anode side) + Cu(s)', notation: 'Cu(s) | Cu²⁺(aq, dilute) || Cu²⁺(aq, concentrated) | Cu(s)' };
  const x = cell(...sys.couples), dnu = deltaNuAq(sys), shift = eStdShift(x.n, dnu, T_REF, F_WATER), E0 = x.Ecell + shift;
  return { E0m: x.Ecell, E0, shift, dnu, n: x.n, logK: x.n * E0 / SLOPE, text: x.text, notation: x.notation };
}

const valid = v => typeof v === 'number' && Number.isFinite(v) && v > 0;
/** log₁₀Q for activities { anode, cathode } (each > 0): Q = a(anode ion)^a / a(cathode ion)^c. Returns null if invalid. */
export function logQ(sys, act) {
  if (!act || !valid(act.anode) || !valid(act.cathode)) return null;
  return sys.a * Math.log10(act.anode) - sys.c * Math.log10(act.cathode);
}
/** E (V) from E° and log₁₀Q at 298.15 K, or { error } for an invalid input. */
export function nernst(sys, act) {
  const s = standard(sys), lq = logQ(sys, act);
  if (lq === null) return { error: 'Concentrations must be positive numbers.' };
  const E = s.E0 - SLOPE / s.n * lq;
  return { ...s, logQ: lq, E, direction: E > 0 ? 'forward' : E < 0 ? 'reverse' : 'equilibrium' };
}
/** E against log₁₀Q: a straight line of slope −0.0592/n V per decade, crossing E = 0 at log₁₀Q = log₁₀K. */
export function line(sys, lo, hi, steps = 40) {
  const s = standard(sys);
  return Array.from({ length: steps + 1 }, (_, i) => { const x = lo + (hi - lo) * i / steps; return { logQ: x, E: s.E0 - SLOPE / s.n * x }; });
}

/* ---- run-down in a finite-volume cell ------------------------------------------------------------------------------- */
const log10sum = (p, q) => { const m = Math.max(p, q); return m === -Infinity ? -Infinity : m + Math.log10(10 ** (p - m) + 10 ** (q - m)); };
/** Equilibrium of a cell with compartment volumes va, vc (L) and initial concentrations ca0, cc0 (mol/L), solved in
 *  log space for L = log₁₀(moles of cathode ion left). Returns log₁₀ of that amount at equilibrium. */
export function equilibriumLogRemaining(sys, { va, vc, ca0, cc0 }) {
  const s = standard(sys), nA = ca0 * va, nC = cc0 * vc;
  const f = L => sys.a * Math.log10((nA + sys.a * (nC - 10 ** L) / sys.c) / va) - sys.c * (L - Math.log10(vc)) - s.logK;
  let lo = -400, hi = Math.log10(nC);
  if (f(hi) >= 0) return hi;                    // already at or past equilibrium: no forward reaction
  for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (f(mid) > 0) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
/** The state at progress p (0 to 1) of the way from the start to equilibrium. Not a time: no rate is modeled.
 *  Amounts never go negative; at p = 1, E = 0 (Q = K). Concentrations are also returned as log₁₀ so tiny ones stay finite. */
export function rundown(sys, init, p) {
  if (!(p >= 0 && p <= 1)) throw new Error('progress must be between 0 and 1');
  for (const k of ['va', 'vc', 'ca0', 'cc0']) if (!valid(init[k])) throw new Error(`${k} must be a positive number`);
  const s = standard(sys), nA = init.ca0 * init.va, nC = init.cc0 * init.vc, Leq = equilibriumLogRemaining(sys, init);
  const logR = p === 1 ? Leq : log10sum(p === 0 ? Math.log10(nC) : Math.log10((1 - p) * nC), p === 0 ? -Infinity : Math.log10(p) + Leq);
  // at p = 0 the start is exact (10 ** log10(n) can differ from n in the last bit, which showed as an extent of ~10⁻¹⁸ mol)
  const rem = p === 0 ? nC : 10 ** logR, xi = Math.max(0, (nC - rem) / sys.c), anode = nA + sys.a * xi;
  const logCa = Math.log10(anode / init.va), logCc = logR - Math.log10(init.vc);
  const lq = sys.a * logCa - sys.c * logCc, E = s.E0 - SLOPE / s.n * lq;
  return { xi, electrons: s.n * xi, anodeMol: anode, cathodeMol: rem, logCa, logCc, logQ: lq, E, atEquilibrium: p === 1 };
}
