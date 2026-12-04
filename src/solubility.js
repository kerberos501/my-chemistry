// Solubility and precipitation engine for Part 6 (Phase S2.1; model M6.6 will draw from it). Pure functions; no DOM.
// Tested against independent references in test/solubility-engine.test.mjs (test/solubility.test.mjs is lesson 1.10's).
//
// A salt is { name, Ksp, cation: { name, charge, nu }, anion: { name, charge, nu } }, for example
//   Ag₂CrO₄: cation Ag⁺ (charge +1, nu 2), anion CrO₄²⁻ (charge −2, nu 1);   Hg₂Cl₂: cation Hg₂²⁺ (+2, nu 1), anion Cl⁻ (−1, nu 2).
// MERCURY(I) is the dimer Hg₂²⁺, so Hg₂Cl₂ dissolves to ONE cation and TWO anions (Ksp = s·(2s)² = 4s³).
//
// WHAT IS SOLVED, AND HOW
// 1. One salt with its own solid (dissolve, common ion, mixing): REUSES src/equilibrium.js (decision D5). The reaction
//    MₐXᵦ(s) ⇌ a M + b X is solved by bisection on the extent at fixed volume, with the solid's available amount as a
//    limit. If the solid runs out before Q reaches Ksp the result is UNSATURATED (all dissolved, Q < Ksp): no equilibrium
//    is forced. If no solid is present and Q > Ksp, the solid forms until Q = Ksp. If no solid is present and Q ≤ Ksp,
//    nothing happens (the solution is unsaturated or exactly saturated).
// 2. Several salts sharing ONE common ion (selective precipitation; hydroxides of several metals with a base): the
//    complementarity conditions are, for each salt k,
//        solid k present  ⇒  Qₖ = Kspₖ;        solid k absent  ⇒  Qₖ ≤ Kspₖ;        amounts ≥ 0.
//    For a given free concentration r of the shared ion, each partner ion's free concentration is
//        pₖ(r) = min( Tₖ , (Kspₖ ÷ r^aₖ)^(1/bₖ) )
//    (the first branch: no solid k; the second: solid k present and saturated). The shared ion's mass balance
//        r + Σₖ (aₖ ÷ bₖ)·(Tₖ − pₖ(r)) = T_shared
//    has a left side that strictly increases with r, so it has exactly one root (existence and uniqueness), found by
//    bisection on log r. Which solids are present then follows from the root: phases appear and disappear exactly at
//    their thresholds, every amount is non-negative, and mass is conserved by construction. Only this "one shared ion"
//    topology is supported; systems in which two different ions are each shared by several salts are rejected.
// 3. Thresholds, precipitation order, remaining fractions, hydroxide precipitation pH, and (Going further) solubility
//    at a fixed pH for a salt of a weak acid, using α-fractions from src/acidbase.js.
//
// ASSUMPTIONS (stated wherever the engine is used): ideal solutions (activity coefficients 1; no activity correction);
// no ion pairing and no complex formation (for example AgCl₂⁻ in excess chloride, which really raises solubility); no
// hydrolysis of the dissolved ions except where a pH function says so; pure solids of activity 1, of the stated
// composition (no solid solutions, no polymorph changes); volumes add on mixing; 25 °C (Ksp values are for 25 °C);
// equilibrium only (supersaturation and the rate of precipitation are not modelled).
import { equilibrate } from './equilibrium.js';
import { alphas, KW_BOOK } from './acidbase.js';

export const DOMAIN = { C: [0, 10], Ksp: [1e-60, 1e2], V: [1e-6, 1e3] };

/** Checks a salt and returns it, or throws a RangeError naming what is wrong. */
export function validateSalt(salt) {
  const who = salt?.name ?? 'the salt';
  if (!(salt?.Ksp >= DOMAIN.Ksp[0] && salt.Ksp <= DOMAIN.Ksp[1])) throw new RangeError(`${who}: Ksp must be a positive number between ${DOMAIN.Ksp[0]} and ${DOMAIN.Ksp[1]}`);
  for (const k of ['cation', 'anion']) {
    const ion = salt[k];
    if (!ion || typeof ion.name !== 'string' || !Number.isInteger(ion.charge) || !Number.isInteger(ion.nu) || ion.nu < 1) throw new RangeError(`${who}: the ${k} needs a name, a whole-number charge and a positive whole-number count`);
  }
  if (!(salt.cation.charge > 0 && salt.anion.charge < 0)) throw new RangeError(`${who}: the cation must be positive and the anion negative`);
  if (salt.cation.charge * salt.cation.nu + salt.anion.charge * salt.anion.nu !== 0) throw new RangeError(`${who}: the formula is not electrically neutral (${salt.cation.nu}×${salt.cation.charge} + ${salt.anion.nu}×${salt.anion.charge} ≠ 0)`);
  return salt;
}
const conc = (x, what) => { if (!(Number.isFinite(x) && x >= DOMAIN.C[0] && x <= DOMAIN.C[1])) throw new RangeError(`${what}: a concentration from 0 to ${DOMAIN.C[1]} mol/L is needed; got ${x}`); return x; };

/** The textbook relation for a salt in pure water: Ksp = aᵃ bᵇ s^(a+b), so s = (Ksp ÷ (aᵃ bᵇ))^(1/(a+b)). */
export function solubilityInWater(salt) {
  validateSalt(salt);
  const a = salt.cation.nu, b = salt.anion.nu;
  return Math.exp((Math.log(salt.Ksp) - a * Math.log(a) - b * Math.log(b)) / (a + b));
}
/** The inverse: Ksp from a molar solubility s. */
export const kspFromSolubility = (salt, s) => (salt.cation.nu * s) ** salt.cation.nu * (salt.anion.nu * s) ** salt.anion.nu;
/** Q for given free ion concentrations. */
export const quotient = (salt, cCation, cAnion) => cCation ** salt.cation.nu * cAnion ** salt.anion.nu;

/**
 * One salt in a volume V (L) of solution that already holds the ions at `cation` and `anion` mol/L, with `solid` mol of
 * the salt available (Infinity for "excess"). Uses equilibrate (src/equilibrium.js).
 * Returns { status, s, cation, anion, solid, Q, Ksp } where status is
 *   'saturated'     solid remains and Q = Ksp;
 *   'unsaturated'   no solid remains (it all dissolved, or none was there) and Q ≤ Ksp;
 *   'precipitated'  no solid was there, the ions exceeded Ksp, and solid formed until Q = Ksp.
 * s is the change in dissolved salt (mol/L, negative when solid forms).
 */
export function equilibrateSalt(salt, { V = 1, solid = Infinity, cation = 0, anion = 0 } = {}) {
  validateSalt(salt); conc(cation, `${salt.cation.name}`); conc(anion, `${salt.anion.name}`);
  if (!(V >= DOMAIN.V[0] && V <= DOMAIN.V[1])) throw new RangeError(`the volume must lie between ${DOMAIN.V[0]} and ${DOMAIN.V[1]} L`);
  if (!(solid >= 0)) throw new RangeError('the amount of solid cannot be negative');
  const a = salt.cation.nu, b = salt.anion.nu, Q0 = quotient(salt, cation, anion);
  const done = (status, M, X, left, s) => ({ status, s, cation: M, anion: X, solid: left, Q: quotient(salt, M, X), Ksp: salt.Ksp });
  if (solid === 0) {   // no solid: nothing can dissolve; it can only form
    if (Q0 < salt.Ksp * (1 - 1e-12)) return done('unsaturated', cation, anion, 0, 0);
    if (Q0 <= salt.Ksp * (1 + 1e-12)) return done('saturated', cation, anion, 0, 0);   // exactly saturated, no solid
  }
  // an "excess" of solid: enough to saturate the solution many times over (the extent is then limited by Ksp only)
  const n0solid = Number.isFinite(solid) ? solid : 10 * V * (solubilityInWater(salt) + 1);
  const rx = { species: [{ id: 'solid', phase: 's', nu: -1 }, { id: 'M', phase: 'aq', nu: a }, { id: 'X', phase: 'aq', nu: b }] };
  const r = equilibrate(rx, { solid: n0solid, M: cation * V, X: anion * V }, salt.Ksp, { V, basis: 'c' });
  const M = r.n.M / V, X = r.n.X / V, left = Number.isFinite(solid) ? r.n.solid : Infinity;
  if (r.status === 'exhausted') return done('unsaturated', M, X, 0, r.xi / V);   // all the solid dissolved, Q < Ksp
  return done(solid === 0 ? 'precipitated' : 'saturated', M, X, left, r.xi / V);
}

/** Molar solubility of a salt with excess solid, in a solution already holding common ions (mol/L). */
export const molarSolubility = (salt, { cation = 0, anion = 0 } = {}) => {
  const r = equilibrateSalt(salt, { cation, anion });
  return r.s;   // ≥ 0 when the solution was below saturation; 0 when already saturated (Q₀ = Ksp)
};

/** Mixes solutions [{ V (mL), ions: { name: mol/L } }] (volumes add) and returns { V (mL), ions: { name: mol/L } }. */
export function mixSolutions(solutions) {
  const V = solutions.reduce((s, x) => s + x.V, 0);
  if (!(V > 0)) throw new RangeError('the total volume must be positive');
  const n = {};
  for (const x of solutions) {
    if (!(x.V >= 0)) throw new RangeError('every volume must be zero or more');
    for (const [k, c] of Object.entries(x.ions ?? {})) n[k] = (n[k] ?? 0) + conc(c, k) * x.V;
  }
  return { V, ions: Object.fromEntries(Object.entries(n).map(([k, v]) => [k, v / V])) };
}

/**
 * Several salts that share one ion (`shared`, the name of that ion) and each have a different partner ion. `totals`
 * gives each ion's total concentration (dissolved plus any solid, mol/L of solution). Returns
 *   { shared: free mol/L, free: { ion: mol/L }, solids: { salt: mol/L of solution }, present: [salt names],
 *     Q: { salt: Q }, saturated: { salt: boolean } }
 * Phases are found, not assumed: a salt's solid is present exactly when its Q would otherwise exceed Ksp.
 */
export function sharedIonEquilibrium(salts, shared, totals) {
  salts.forEach(validateSalt);
  const role = salts.map(s => (s.cation.name === shared ? { me: s.cation, other: s.anion } : s.anion.name === shared ? { me: s.anion, other: s.cation } : null));
  if (role.some(r => !r)) throw new RangeError(`every salt must contain the shared ion ${shared}`);
  const partners = role.map(r => r.other.name);
  if (new Set(partners).size !== partners.length) throw new RangeError('each salt must have a different partner ion (only one shared ion is supported)');
  if (partners.includes(shared)) throw new RangeError('a partner ion cannot also be the shared ion');
  const T = conc(totals[shared] ?? 0, shared), Tp = partners.map(p => conc(totals[p] ?? 0, p));
  const a = role.map(r => r.me.nu), b = role.map(r => r.other.nu);
  const partnerFree = (r, k) => (Tp[k] === 0 ? 0 : Math.min(Tp[k], Math.exp((Math.log(salts[k].Ksp) - a[k] * Math.log(r)) / b[k])));
  const balance = r => r + salts.reduce((s, _, k) => s + a[k] / b[k] * (Tp[k] - partnerFree(r, k)), 0) - T;
  let r;
  if (T === 0) r = 0;
  else {
    let lo = Math.log(T) - 800, hi = Math.log(T);   // balance(T) ≥ 0; balance(tiny) < 0 unless nothing can precipitate
    if (balance(Math.exp(lo)) >= 0) r = Math.exp(lo);
    else {
      for (let i = 0; i < 400 && hi - lo > 1e-14; i++) { const m = (lo + hi) / 2; if (balance(Math.exp(m)) > 0) hi = m; else lo = m; }
      r = Math.exp((lo + hi) / 2);
    }
  }
  const free = { [shared]: r }, solids = {}, Q = {}, saturated = {};
  salts.forEach((s, k) => {
    const p = r === 0 ? Tp[k] : partnerFree(r, k);
    free[partners[k]] = p;
    solids[s.name] = Math.max(0, (Tp[k] - p) / b[k]);
    Q[s.name] = r ** a[k] * p ** b[k];
    saturated[s.name] = solids[s.name] > 0;
  });
  return { shared: r, free, solids, present: salts.filter(s => saturated[s.name]).map(s => s.name), Q, saturated };
}

/**
 * Selective precipitation as the shared ion is added: the free shared-ion concentration at which each salt BEGINS to
 * precipitate from partner concentrations `partners` (mol/L), r* = (Ksp ÷ [partner]^b)^(1/a), in increasing order, and
 * the fraction of the first partner still dissolved when the next salt begins (ignoring dilution by the reagent).
 */
export function precipitationOrder(salts, shared, partners) {
  const rows = salts.map(s => {
    validateSalt(s);
    const me = s.cation.name === shared ? s.cation : s.anion, other = me === s.cation ? s.anion : s.cation, c = conc(partners[other.name], other.name);
    return { salt: s.name, partner: other.name, threshold: c > 0 ? Math.exp((Math.log(s.Ksp) - other.nu * Math.log(c)) / me.nu) : Infinity, a: me.nu, b: other.nu, Ksp: s.Ksp, c };
  }).sort((x, y) => x.threshold - y.threshold);
  rows.forEach((row, i) => {
    row.never = !Number.isFinite(row.threshold);   // no partner ion: this salt never precipitates
    if (!i || row.never || !(rows[0].c > 0)) return;
    const first = rows[0], r = row.threshold, left = Math.min(first.c, Math.exp((Math.log(first.Ksp) - first.a * Math.log(r)) / first.b));
    row.firstRemaining = left / first.c;   // fraction of the first partner still in solution when this salt begins
  });
  return rows;
}

/** The pH at which a hydroxide M(OH)ₙ begins to precipitate from [M] mol/L: [OH⁻] = (Ksp ÷ [M])^(1/n). */
export function hydroxidePrecipitationPH(salt, cMetal, Kw = KW_BOOK) {
  validateSalt(salt);
  if (salt.anion.name !== 'OH-' && salt.anion.name !== 'OH⁻') throw new RangeError(`${salt.name} is not a hydroxide`);
  if (salt.cation.nu !== 1) throw new RangeError('only hydroxides M(OH)ₙ with one metal ion per formula are supported');
  if (!(conc(cMetal, salt.cation.name) > 0)) throw new RangeError('the metal ion concentration must be positive');
  const oh = Math.exp((Math.log(salt.Ksp) - Math.log(cMetal)) / salt.anion.nu);
  return { oh, pOH: -Math.log10(oh), pH: -Math.log10(Kw / oh) };
}

/** Going further: molar solubility at a FIXED pH (a buffered solution) of a salt whose anion is the fully deprotonated
 *  form of an acid system with stepwise pKa values: Ksp = (a·s)ᵃ (α·b·s)ᵇ, α = the fraction of the anion's system that
 *  is fully deprotonated at that pH (src/acidbase.js). Lower pH → smaller α → larger s. */
export function solubilityAtPH(salt, pH, anionPKa) {
  validateSalt(salt);
  if (!Number.isFinite(pH)) throw new RangeError('give a pH');
  if (!Array.isArray(anionPKa) || !anionPKa.length || anionPKa.some((p, i) => !Number.isFinite(p) || (i && !(p > anionPKa[i - 1])))) throw new RangeError('give the anion system’s stepwise pKa values, increasing');
  const al = alphas(anionPKa, -pH).at(-1), a = salt.cation.nu, b = salt.anion.nu;
  if (!(al > 0)) throw new RangeError('at this pH essentially none of the anion is unprotonated');
  return Math.exp((Math.log(salt.Ksp) - a * Math.log(a) - b * Math.log(b) - b * Math.log(al)) / (a + b));
}
