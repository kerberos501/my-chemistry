// The size of K and the rules for combining K (lesson 5.4, model "M5.1 extent view"). Pure functions; tested in
// test/extent.test.mjs. The equilibrium mixtures come from src/equilibrium.js (bisection on the extent, resolved for
// K from 10⁻³⁰ to 10³⁰). Reactions use hypothetical solutes A, B, C at a stated temperature (25 °C), with
// concentrations on the mol/L scale and ideal behavior (activities ≈ concentrations ÷ 1 mol/L).
import { equilibrate } from './equilibrium.js';

const sp = (id, nu) => ({ id, nu, phase: 'aq' });
/** The reactions the extent view offers. `c0` is the starting concentration of each reactant (mol/L). */
export const REACTIONS54 = [
  { id: 'A=B', tex: '\\ce{A <=> B}', species: [sp('A', -1), sp('B', 1)] },
  { id: 'A=2B', tex: '\\ce{A <=> 2 B}', species: [sp('A', -1), sp('B', 2)] },
  { id: 'A+B=2C', tex: '\\ce{A + B <=> 2 C}', species: [sp('A', -1), sp('B', -1), sp('C', 2)] },
];
export const TEMPERATURE = '25 °C';
/** Δn for the species in K: the total of the powers on top minus the total on the bottom. When it is 0, diluting the
 *  mixture changes top and bottom equally, and the fraction converted does not depend on the concentration. */
export const deltaN = rx => rx.species.reduce((a, s) => a + s.nu, 0);

/** The equilibrium mixture for reaction `rx`, each reactant starting at c0 mol/L (in 1 L), and K = 10^logK.
 *  Returns { conc: { id: mol/L }, fraction (of A converted), lnQ, lnK }. */
export function extentView(rx, c0, logK) {
  if (!(c0 > 0)) throw new RangeError('the starting concentration must be greater than 0');
  if (!Number.isFinite(logK) || Math.abs(logK) > 30) throw new RangeError('log K must be between −30 and 30');
  const n0 = Object.fromEntries(rx.species.map(s => [s.id, s.nu < 0 ? c0 : 0]));
  const r = equilibrate(rx, n0, 10 ** logK, { V: 1, basis: 'c' });
  return { conc: r.n, fraction: (c0 - r.n.A) / c0, lnQ: r.lnQ, lnK: logK * Math.LN10 };
}

// ---- Combining equations ----
/** An equation as a map from species to coefficient (negative for reactants). */
export const asMap = rx => Object.fromEntries(rx.species.map(s => [s.id, s.nu]));
export const reverse = eq => Object.fromEntries(Object.entries(eq).map(([k, v]) => [k, -v]));
export const scale = (eq, n) => Object.fromEntries(Object.entries(eq).map(([k, v]) => [k, v * n]));
export function add(e1, e2) {
  const out = { ...e1 };
  for (const [k, v] of Object.entries(e2)) out[k] = (out[k] ?? 0) + v;
  for (const k of Object.keys(out)) if (Math.abs(out[k]) < 1e-12) delete out[k];
  return out;
}
/** ln K for the combined equation, by the rules: reverse → −ln K; × n → n ln K; add → ln K₁ + ln K₂. Working in
 *  ln K keeps the rules exact for constants far beyond the range of ordinary numbers. */
export const lnKReverse = lnK => -lnK;
export const lnKScale = (lnK, n) => n * lnK;
export const lnKAdd = (lnK1, lnK2) => lnK1 + lnK2;
/** ln Q for an equation (a map) and a mixture of concentrations (mol/L). */
export const lnQ = (eq, conc) => Object.entries(eq).reduce((a, [k, v]) => a + v * Math.log(conc[k]), 0);

/** ln of each concentration when A ⇌ B (K₁) and B ⇌ C (K₂) are both at equilibrium, starting from c0 of A:
 *  [A] = c0 ÷ (1 + K₁ + K₁K₂), computed in logs so that extreme constants do not overflow. */
export function coupledLn(c0, lnK1, lnK2) {
  const terms = [0, lnK1, lnK1 + lnK2], m = Math.max(...terms);
  const lnDen = m + Math.log(terms.reduce((a, t) => a + Math.exp(t - m), 0));
  const lnA = Math.log(c0) - lnDen;
  return { A: lnA, B: lnA + lnK1, C: lnA + lnK1 + lnK2 };
}

/** Writes an equation map as TeX for \ce{}: reactants ⇌ products, fractional coefficients as a/b. */
export function eqTeX(eq) {
  const coef = v => { const a = Math.abs(v); if (a === 1) return ''; if (Number.isInteger(a)) return `${a} `; const d = [2, 3, 4].find(q => Number.isInteger(a * q)); return d ? `${a * d}/${d} ` : `${a} `; };
  const side = sgn => Object.entries(eq).filter(([, v]) => Math.sign(v) === sgn).map(([k, v]) => `${coef(v)}${k}`).join(' + ');
  return `\\ce{${side(-1)} <=> ${side(1)}}`;
}

/** Scale-aware comparison of two logarithms: equal when they differ by no more than rel × max(1, |a|, |b|). A fixed
 *  absolute tolerance would be too strict for ln K near ±69 (K = 10^±30) and too loose near 0. */
export const sameLn = (a, b, rel = 1e-10) => Math.abs(a - b) <= rel * Math.max(1, Math.abs(a), Math.abs(b));
