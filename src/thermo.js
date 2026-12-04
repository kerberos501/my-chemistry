// Thermodynamics II helpers (Phase P7-A0; Route B 2026-12-02): pure functions, no DOM. Standard values come only from the
// Part 7 register THERMO_CEA (src/data/constants.js: NASA CEA v3.3.4, 298.15 K; gases at 1 bar). Energies: ΔH and ΔG in
// kJ/mol, S and ΔS in J/(mol·K). Assumptions stated where they are made: constant ΔH° and ΔS° over a temperature range is
// an approximation; ΔG = ΔG° + RT ln Q uses activities relative to the standard state (gases in bar).
// Deferred: the Gibbs-energy-against-extent curve G(ξ) is planned for lesson 7.6 and is NOT implemented here.
// registerOps(byId) builds the register sums for a register keyed by id; the exported helpers bind it to THERMO_CEA.
import { R_SI } from './gaslaw.js';
import { thermoCeaById } from './data/constants.js';

export { R_SI };
export const T_STD = 298.15;

const finite = (x, what) => { if (typeof x !== 'number' || !Number.isFinite(x)) throw new Error(`${what} must be a finite number`); return x; };
const kelvin = T => { finite(T, 'T'); if (!(T > 0)) throw new Error('T must be above 0 K'); return T; };

/** Register-bound sums. A reaction is a list of { id, nu } with nu < 0 for reactants and nu > 0 for products. */
export function registerOps(byId) {
  const species = id => { const s = byId[id]; if (!s) throw new Error(`no register entry for ${id}`); return s; };
  /** Element totals Σ ν·n(element); a balanced reaction gives every total 0. */
  const elementBalance = rx => {
    if (!Array.isArray(rx) || !rx.length) throw new Error('reaction must be a non-empty list');
    const tot = {};
    for (const { id, nu } of rx) {
      finite(nu, 'ν'); if (nu === 0) throw new Error('ν must be non-zero');
      for (const [el, n] of Object.entries(species(id).comp)) tot[el] = (tot[el] || 0) + nu * n;
    }
    return tot;
  };
  const isBalanced = (rx, tol = 1e-9) => Object.values(elementBalance(rx)).every(v => Math.abs(v) <= tol);
  /** Σ ν·X(species) for X in dfH, dfG, S; throws if the reaction is not element-balanced. */
  const reactionSum = (rx, key) => {
    if (!['dfH', 'dfG', 'S'].includes(key)) throw new Error('key must be dfH, dfG or S');
    if (!isBalanced(rx)) throw new Error('reaction is not balanced');
    return rx.reduce((a, { id, nu }) => a + nu * species(id)[key], 0);
  };
  /** ΔfS° of a compound: S°(compound) − Σ S°(reference elements), from its formation reaction (not its absolute S°). */
  const dfS = (id, refs) => {
    const s = species(id);
    if (s.reference) return 0;
    let sum = 0;
    for (const [el, n] of Object.entries(s.comp)) {
      const r = refs[el];
      if (!r) throw new Error(`no reference form given for ${el}`);
      const e = species(r);
      if (!e.reference) throw new Error(`${r} is not a reference form`);
      const atoms = Object.values(e.comp)[0];
      sum += (n / atoms) * e.S;
    }
    return s.S - sum;
  };
  return { species, elementBalance, isBalanced, reactionSum, dfS,
    dHrxn: rx => reactionSum(rx, 'dfH'),    // kJ/mol
    dGrxn: rx => reactionSum(rx, 'dfG'),    // kJ/mol
    dSrxn: rx => reactionSum(rx, 'S') };    // J/(mol·K), from absolute S°
}

/** The Part 7 bindings (THERMO_CEA). */
export const { species, elementBalance, isBalanced, reactionSum, dHrxn, dGrxn, dSrxn, dfS } = registerOps(thermoCeaById);

/** Surroundings at constant T and p: ΔS_surr = −ΔH/T (J/(mol·K), ΔH in kJ/mol). */
export const dSsurr = (dH_kJ, T) => -finite(dH_kJ, 'ΔH') * 1000 / kelvin(T);
export const dSuniv = (dH_kJ, dS_J, T) => finite(dS_J, 'ΔS') + dSsurr(dH_kJ, T);

/** ΔG = ΔH − TΔS (kJ/mol), assuming ΔH and ΔS constant at the given values. */
export const dGofT = (dH_kJ, dS_J, T) => finite(dH_kJ, 'ΔH') - kelvin(T) * finite(dS_J, 'ΔS') / 1000;

/** Temperature where ΔH − TΔS = 0 (K); null when ΔH and ΔS have opposite signs or either is zero (no crossover). */
export function crossoverT(dH_kJ, dS_J) {
  finite(dH_kJ, 'ΔH'); finite(dS_J, 'ΔS');
  if (dH_kJ === 0 || dS_J === 0 || Math.sign(dH_kJ) !== Math.sign(dS_J)) return null;
  return dH_kJ * 1000 / dS_J;
}

/** Spontaneity class from the signs of ΔH and ΔS (constant-value approximation). */
export function signCase(dH_kJ, dS_J) {
  finite(dH_kJ, 'ΔH'); finite(dS_J, 'ΔS');
  if (dH_kJ < 0 && dS_J > 0) return 'all';
  if (dH_kJ > 0 && dS_J < 0) return 'none';
  if (dH_kJ < 0 && dS_J < 0) return 'low';
  if (dH_kJ > 0 && dS_J > 0) return 'high';
  return 'boundary';
}

/** ΔG° ↔ K, kept in logarithms so extreme values never overflow: ln K = −ΔG°/(RT). */
export const lnK = (dG_kJ, T) => -finite(dG_kJ, 'ΔG°') * 1000 / (R_SI * kelvin(T));
export const log10K = (dG_kJ, T) => lnK(dG_kJ, T) / Math.LN10;
export const dGfromLnK = (lnk, T) => -R_SI * kelvin(T) * finite(lnk, 'ln K') / 1000;
export const dGfromK = (K, T) => { finite(K, 'K'); if (!(K > 0)) throw new Error('K must be positive'); return dGfromLnK(Math.log(K), T); };
/** K as a number when representable, otherwise { mantissa, exponent } from log10 K. */
export function kValue(dG_kJ, T) {
  const lg = log10K(dG_kJ, T);
  const e = Math.floor(lg);
  return { log10: lg, mantissa: 10 ** (lg - e), exponent: e, value: Math.abs(lg) < 300 ? 10 ** lg : null };
}

/** ΔG = ΔG° + RT ln Q (kJ/mol); Q must be positive. */
export function dGatQ(dG0_kJ, T, Q) {
  finite(Q, 'Q'); if (!(Q > 0)) throw new Error('Q must be positive');
  return finite(dG0_kJ, 'ΔG°') + R_SI * kelvin(T) * Math.log(Q) / 1000;
}

/** Exact binomial coefficient C(n, k) as a BigInt. */
export function binom(n, k) {
  if (!Number.isInteger(n) || !Number.isInteger(k) || n < 0) throw new Error('n and k must be non-negative integers');
  if (k < 0 || k > n) return 0n;
  k = Math.min(k, n - k);
  let r = 1n;
  for (let i = 1; i <= k; i++) r = r * BigInt(n - k + i) / BigInt(i);
  return r;
}

/** N distinguishable particles in two equal halves: multiplicity W of each macrostate (k on the left), and the total 2^N. */
export function halves(N) {
  if (!Number.isInteger(N) || N < 1) throw new Error('N must be a positive integer');
  const W = Array.from({ length: N + 1 }, (_, k) => binom(N, k));
  return { W, total: 1n << BigInt(N) };
}

/** Einstein solid: ways to share q quanta among N oscillators, C(q + N − 1, q). */
export function einstein(N, q) {
  if (!Number.isInteger(N) || N < 1 || !Number.isInteger(q) || q < 0) throw new Error('N ≥ 1 and q ≥ 0 integers');
  return binom(q + N - 1, q);
}

/** Boltzmann entropy per mole of systems, R ln W (J/(mol·K)); W may be a BigInt. */
export function rLnW(W) {
  const w = typeof W === 'bigint' ? W : BigInt(W);
  if (w < 1n) throw new Error('W must be at least 1');
  const s = w.toString(), d = Math.min(15, s.length);
  return R_SI * (Math.log(Number(s.slice(0, d))) + (s.length - d) * Math.LN10);
}

/** Isothermal ideal-gas volume change, reversible: ΔS = nR ln(V2/V1) (J/K). */
export function dSisothermal(n, V1, V2) {
  for (const [x, w] of [[n, 'n'], [V1, 'V1'], [V2, 'V2']]) { finite(x, w); if (!(x > 0)) throw new Error(`${w} must be positive`); }
  return n * R_SI * Math.log(V2 / V1);
}

export const kJtoJ = x => finite(x, 'value') * 1000;
export const JtokJ = x => finite(x, 'value') / 1000;
export const cToK = c => finite(c, 'value') + 273.15;
