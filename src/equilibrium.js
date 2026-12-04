// Chemical equilibrium (Part 5 numerical foundations). No page code here; tested in test/equilibrium.test.mjs.
//
// A reaction is a list of species with signed stoichiometric numbers ν (negative for reactants, positive for products)
// and a phase: 'g' (gas), 'aq' (solute), 's' or 'l' (pure solid or liquid). Pure solids and liquids have activity 1, so
// they never appear in Q or K, but their amounts still limit how far a reaction can go.
//
//   Q = Π aᵢ^νᵢ over gases and solutes, with aᵢ = [i]/(1 M) or Pᵢ/(1 bar)   (ideal behaviour: activities ≈ these ratios)
//   Kp = Kc (RT/c°P°)^Δn,  Δn = Σν over gases,  R = 0.083 144 626 L·bar/(mol·K)    (standard states 1 bar and 1 mol/L)
//   K(T) = K(T₀) exp[−(ΔH°/R)(1/T − 1/T₀)]   (van 't Hoff, with ΔH° taken as constant: an approximation)
//
// Solving for equilibrium. With amounts nᵢ = nᵢ⁰ + νᵢξ, ln Q is a strictly increasing function of the extent ξ (at fixed
// volume d lnQ/dξ = Σνᵢ²/nᵢ > 0; at fixed total pressure, Σνᵢ²/nᵢ − Δn²/n_gas ≥ 0 by the Cauchy–Schwarz inequality), so
// ln Q(ξ) = ln K has exactly one root between the limits where some amount reaches zero. It is found by bisection, which
// cannot fail. Near either limit the extent is written as a distance from that limit and bisected on a log scale, and the
// species that runs out there is computed from that distance directly, so amounts down to about 10⁻³⁰⁰ mol are resolved
// without round-off: K from 10⁻³⁰ to 10³⁰ gives the same relative accuracy as K near 1.
import { R_SI } from './gaslaw.js';

export const R_LBAR = R_SI / 100;          // L·bar/(mol·K), exact under the SI
export const STANDARD = { c: 1, P: 1 };     // mol/L and bar

const inQ = s => s.phase === 'g' || s.phase === 'aq';
/** Δn: the change in moles of gas for the reaction as written. */
export const deltaNgas = rx => rx.species.filter(s => s.phase === 'g').reduce((a, s) => a + s.nu, 0);

/** Q from activities (a map from species id to activity; solids and liquids are ignored). */
export function quotient(rx, act) {
  let lnQ = 0;
  for (const s of rx.species) if (inQ(s)) lnQ += s.nu * Math.log(act[s.id]);
  return Math.exp(lnQ);
}

/** Kp from Kc, and back. T in K; Kc on the mol/L scale, Kp on the bar scale. */
export const kpFromKc = (Kc, dn, T) => Kc * (R_LBAR * T / (STANDARD.c * STANDARD.P)) ** dn;
export const kcFromKp = (Kp, dn, T) => Kp / (R_LBAR * T / (STANDARD.c * STANDARD.P)) ** dn;

/** K at temperature T from K0 at T0 and a constant ΔH° (kJ/mol). */
export const kAtT = (K0, T0, dH_kJ, T) => K0 * Math.exp(-(dH_kJ * 1000 / R_SI) * (1 / T - 1 / T0));

// ---- The amounts at a given extent, written so that the species that runs out near a limit has no round-off ----
function amountsAt(rx, n0, where) {
  // where: { xi } for a plain extent, or { side: 'lo' | 'hi', d } for a distance d from a limit
  const out = {};
  for (const s of rx.species) {
    const n = n0[s.id] ?? 0;
    if (where.side && where.limiting.has(s.id)) out[s.id] = Math.abs(s.nu) * where.d;
    else out[s.id] = n + s.nu * (where.side === 'lo' ? where.lim + where.d : where.side === 'hi' ? where.lim - where.d : where.xi);
  }
  return out;
}

/** The range of extents that keeps every amount ≥ 0, and which species reach zero at each end. */
export function extentLimits(rx, n0) {
  let lo = -Infinity, hi = Infinity;
  for (const s of rx.species) {
    const n = n0[s.id] ?? 0;
    if (s.nu > 0) lo = Math.max(lo, -n / s.nu); else if (s.nu < 0) hi = Math.min(hi, n / -s.nu);
  }
  const at = (lim, sign) => new Set(rx.species.filter(s => Math.sign(s.nu) === sign && Math.abs((n0[s.id] ?? 0) + s.nu * lim) <= 1e-12 * Math.max(1, n0[s.id] ?? 0)).map(s => s.id));
  return { lo, hi, loSpecies: at(lo, 1), hiSpecies: at(hi, -1) };
}

/** ln of the activity of each gas or solute, for the conditions: { V } (L) at fixed volume, or { P } (bar) at fixed
 *  total pressure; basis 'c' (mol/L) or 'p' (bar); T in K; inert = moles of an unreactive gas. */
function lnQOf(rx, n, cond) {
  const { basis = 'c', T, V, P, inert = 0 } = cond;
  let nGas = inert;
  for (const s of rx.species) if (s.phase === 'g') nGas += n[s.id];
  const vol = P !== undefined ? nGas * R_LBAR * T / P : V;   // at fixed P the volume follows the moles of gas
  let lnQ = 0;
  for (const s of rx.species) {
    if (!inQ(s)) continue;
    const a = s.phase === 'g' && basis === 'p' ? n[s.id] * R_LBAR * T / vol / STANDARD.P : n[s.id] / vol / STANDARD.c;
    lnQ += s.nu * Math.log(a);
  }
  return lnQ;
}

/** Q for amounts n (mol) under the same conditions object that equilibrate() takes. */
export const reactionQuotient = (rx, n, cond) => Math.exp(lnQOf(rx, n, cond));
/** The total pressure (bar) of the gases, including any inert gas, at fixed volume. */
export function totalPressure(rx, n, { V, T, inert = 0 }) {
  let ng = inert;
  for (const s of rx.species) if (s.phase === 'g') ng += n[s.id];
  return ng * R_LBAR * T / V;
}

const bisect = (f, lo, hi, n = 240) => { for (let i = 0; i < n; i++) { const m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; } return (lo + hi) / 2; };

/**
 * Equilibrium amounts for a reaction from initial amounts n0 (mol) and K (on the scale of `cond.basis`).
 * Returns { status: 'ok', xi, n, lnQ, Q } or, when a pure solid or liquid runs out before Q reaches K,
 * { status: 'exhausted', species, xi, n, Q } (no equilibrium: one phase is used up). Throws for impossible inputs.
 */
export function equilibrate(rx, n0, K, cond) {
  if (!(K > 0) || !Number.isFinite(K)) throw new RangeError('K must be a positive, finite number');
  if (cond.V === undefined && cond.P === undefined) throw new RangeError('give a volume V (L) or a total pressure P (bar)');
  if ((cond.basis === 'p' || cond.P !== undefined) && !(cond.T > 0)) throw new RangeError('a temperature T (K) is needed for pressures');
  for (const s of rx.species) if ((n0[s.id] ?? 0) < 0) throw new RangeError(`negative amount of ${s.id}`);
  const { lo, hi, loSpecies, hiSpecies } = extentLimits(rx, n0);
  if (!(hi > lo)) throw new RangeError('no reaction is possible from these amounts');
  const lnK = Math.log(K);
  // Pure phases that set a limit: if one runs out before Q reaches K, there is no equilibrium.
  const pure = s => s.phase === 's' || s.phase === 'l';
  const exhaustedAt = side => [...(side === 'lo' ? loSpecies : hiSpecies)].filter(id => pure(rx.species.find(s => s.id === id)));
  const g = where => lnQOf(rx, amountsAt(rx, n0, where), cond) - lnK;
  const finite = Number.isFinite(lo) && Number.isFinite(hi);
  if (!finite) throw new RangeError('every amount is unlimited: give at least one reactant and one product limit');
  const mid = (lo + hi) / 2, gm = g({ xi: mid });
  let where;
  if (gm === 0) where = { xi: mid };
  else {
    const side = gm > 0 ? 'lo' : 'hi', lim = side === 'lo' ? lo : hi, limiting = side === 'lo' ? loSpecies : hiSpecies;
    const pureOut = exhaustedAt(side);
    // In log-distance from the limit: g increases with d on the low side and decreases with d on the high side.
    const dMax = (hi - lo) / 2, dMin = Math.max(dMax * 1e-300, 1e-300);
    const gd = ld => { const v = g({ side, lim, limiting, d: Math.exp(ld) }); return side === 'lo' ? v : -v; };
    if (pureOut.length) {
      // At the limit the pure phase is gone but every gas and solute is still present: Q is finite there.
      const gAtLimit = lnQOf(rx, amountsAt(rx, n0, { side, lim, limiting, d: 0 }), cond) - lnK;
      if ((side === 'lo' && gAtLimit > 0) || (side === 'hi' && gAtLimit < 0)) {
        const n = amountsAt(rx, n0, { side, lim, limiting, d: 0 });
        return { status: 'exhausted', species: pureOut, xi: lim, n, Q: Math.exp(gAtLimit + lnK) };
      }
    }
    const ld = bisect(gd, Math.log(dMin), Math.log(dMax));
    where = { side, lim, limiting, d: Math.exp(ld) };
  }
  const n = amountsAt(rx, n0, where), lnQ = lnQOf(rx, n, cond);
  const xi = where.side === 'lo' ? where.lim + where.d : where.side === 'hi' ? where.lim - where.d : where.xi;
  return { status: 'ok', xi, n, lnQ, Q: Math.exp(lnQ) };
}

/** Which way a mixture will go: 'forward' (Q < K), 'reverse' (Q > K) or 'none' (Q = K within rel). */
export function direction(Q, K, rel = 1e-9) {
  if (Math.abs(Math.log(Q / K)) <= rel) return 'none';
  return Q < K ? 'forward' : 'reverse';
}

// ---- Tools for the lessons' methods ----

/** The roots of ax² + bx + c = 0 in a numerically stable form (no cancellation), smallest first; [] if none are real. */
export function quadratic(a, b, c) {
  if (a === 0) return b === 0 ? [] : [-c / b];
  const disc = b * b - 4 * a * c;
  if (disc < 0) return [];
  const q = -0.5 * (b + Math.sign(b || 1) * Math.sqrt(disc));
  const r = [q / a, q === 0 ? 0 : c / q];
  return r.sort((x, y) => x - y);
}

/** The physically meaningful root: the one that keeps every amount (given by f(x) ≥ 0 for each) non-negative. */
export const physicalRoot = (roots, ok) => roots.find(ok);

/**
 * The small-x approximation for concentrations: species that start at zero change by νᵢx; every other species is held
 * at its starting concentration. Valid only if all the zero-start species are on the same side of the equation.
 * Returns { x, percent } where percent is the largest change as a percentage of a starting concentration that x uses up
 * (the usual "5% check" compares this with 5%, a convention, not a law).
 */
export function smallX(rx, c0, K) {
  const zero = rx.species.filter(s => inQ(s) && !(c0[s.id] > 0)), rest = rx.species.filter(s => inQ(s) && c0[s.id] > 0);
  if (!zero.length) throw new RangeError('small-x needs at least one species starting at zero');
  const sign = Math.sign(zero[0].nu);
  if (zero.some(s => Math.sign(s.nu) !== sign)) throw new RangeError('zero-start species must all be on one side');
  // Q ≈ Π_zero (|ν|x)^ν · Π_rest c0^ν = K  →  x^(Σν_zero) = K / (Π_rest c0^ν · Π_zero |ν|^ν)
  const p = zero.reduce((a, s) => a + s.nu, 0);
  let lnRhs = Math.log(K);
  for (const s of rest) lnRhs -= s.nu * Math.log(c0[s.id]);
  for (const s of zero) lnRhs -= s.nu * Math.log(Math.abs(s.nu));
  const x = Math.exp(lnRhs / p);
  // percent of a starting concentration consumed (species on the other side from the zero-start ones)
  const used = rest.filter(s => Math.sign(s.nu) === -sign).map(s => 100 * Math.abs(s.nu) * x / c0[s.id]);
  return { x, percent: used.length ? Math.max(...used) : 0 };
}
