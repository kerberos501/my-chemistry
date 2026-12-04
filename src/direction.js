// The direction of net change from Q against K (lesson 5.6, the direction panel of model M5.2). Pure functions; tested
// in test/direction.test.mjs.
//
// The "path" shown is a path through compositions: the amounts at evenly spaced fractions of the extent between the
// starting mixture and equilibrium (every amount changes linearly with the extent). It is not a time course: how long
// the change takes depends on rate constants, which this panel does not model.
import { equilibrate, direction as dir } from './equilibrium.js';
import { R_FOR } from './gaslaw.js';

const g = (id, ce, nu, phase = 'g') => ({ id, ce, nu, phase });
/** Mixtures for the panel. K values are practice values stated for the panel (not measured constants), matching the
 *  lessons where they appear. basis 'c' = mol/L; 'p' = atm in a rigid 1.00 L vessel at temperature T. */
export const CASES56 = [
  { id: 'n2o4', label: '$\\ce{N2O4(g) <=> 2 NO2(g)}$', basis: 'c', K: 0.0130, species: [g('N2O4', 'N2O4', -1), g('NO2', 'NO2', 2)], start: [0.0210, 0.0215] },
  { id: 'pcl5', label: '$\\ce{PCl5(g) <=> PCl3(g) + Cl2(g)}$', basis: 'c', K: 0.0260, species: [g('PCl5', 'PCl5', -1), g('PCl3', 'PCl3', 1), g('Cl2', 'Cl2', 1)], start: [0.0820, 0.0560, 0.0470] },
  { id: 'ch4', label: '$\\ce{CH4(g) + H2O(g) <=> CO(g) + 3 H2(g)}$', basis: 'c', K: 0.262, species: [g('CH4', 'CH4', -1), g('H2O', 'H2O', -1), g('CO', 'CO', 1), g('H2', 'H2', 3)], start: [0.0840, 0.0650, 0.0310, 0.198] },
  { id: 'boud', label: '$\\ce{C(s) + CO2(g) <=> 2 CO(g)}$', basis: 'p', T: 990, K: 1.25, species: [g('C', 'C', -1, 's'), g('CO2', 'CO2', -1), g('CO', 'CO', 2)], start: [null, 0.910, 0.640], excess: { C: 10 } },
  { id: 'caco3', label: '$\\ce{CaCO3(s) <=> CaO(s) + CO2(g)}$', basis: 'p', T: 1000, K: 0.120, species: [g('CaCO3', 'CaCO3', -1, 's'), g('CaO', 'CaO', 1, 's'), g('CO2', 'CO2', 1)], start: [null, null, 0.0500], excess: { CaCO3: 10, CaO: 10 } },
];
export const caseById = Object.fromEntries(CASES56.map(c => [c.id, c]));
const inQ = s => s.phase === 'g' || s.phase === 'aq';

/** Q for a case and its values (mol/L or atm). For a pure solid the value is null (present, in excess) or 0 (absent);
 *  solids are never in Q. Q is Infinity when a reactant in Q is zero. */
export function qOf(c, values) {
  let lnQ = 0;
  c.species.forEach((s, i) => { if (inQ(s)) lnQ += s.nu * Math.log(values[i]); });
  return Math.exp(lnQ);
}

/** Everything the panel shows for one mixture: Q, K, the direction, which amounts rise or fall, the equilibrium values,
 *  and the path through compositions. Pressures in atm are converted for the engine, which works in bar. */
export function analyse(c, values, steps = 24) {
  for (const [i, s] of c.species.entries()) if (inQ(s) && !(values[i] >= 0 && Number.isFinite(values[i]))) throw new RangeError(`${s.ce}: give a value of zero or more`);
  const Q = qOf(c, values), d = Number.isNaN(Q) ? 'undefined' : dir(Q === Infinity ? Number.MAX_VALUE : Q === 0 ? Number.MIN_VALUE : Q, c.K);
  const Ratm = R_FOR.atm.R, V = 1;
  const toN = (v, s) => (c.basis === 'p' ? v * V / (Ratm * c.T) : v * V);
  const n0 = Object.fromEntries(c.species.map((s, i) => [s.id, inQ(s) ? toN(values[i], s) : values[i] === 0 ? 0 : c.excess?.[s.id] ?? 10]));
  const dn = c.species.filter(s => s.phase === 'g').reduce((a, s) => a + s.nu, 0);
  // the engine's K is on the bar scale for pressures: K(bar) = K(atm) × 1.01325^Δn
  const Kengine = c.basis === 'p' ? c.K * 1.01325 ** dn : c.K;
  let r;
  try { r = equilibrate({ species: c.species }, n0, Kengine, c.basis === 'p' ? { V, T: c.T, basis: 'p' } : { V, basis: 'c' }); }
  catch (e) { return { Q, K: c.K, dir: d, blocked: e.message, changes: c.species.map(() => 'none') }; }
  const back = n => c.species.map(s => (inQ(s) ? (c.basis === 'p' ? n[s.id] * Ratm * c.T / V : n[s.id] / V) : null));
  const eq = back(r.n);
  const changes = c.species.map((s, i) => (r.xi === 0 || d === 'none' ? 'none' : (Math.sign(s.nu * r.xi) > 0 ? 'rise' : 'fall')));
  const path = [];
  for (let k = 0; k <= steps; k++) {
    const f = k / steps, n = Object.fromEntries(c.species.map(s => [s.id, n0[s.id] + s.nu * r.xi * f]));
    const vals = back(n); path.push({ f, values: vals, Q: qOf(c, vals) });
  }
  return { Q, K: c.K, dir: d, eq, changes, path, status: r.status, exhausted: r.status === 'exhausted' ? r.species : null };
}
