// Aqueous acid–base equilibrium engine for Part 6 (Phase S2.1; models M6.1, M6.3, M6.4 and M6.5 will draw from it).
// Pure functions; no DOM. Tested against independent references in test/acidbase.test.mjs.
//
// WHAT IS SOLVED
// A solution is a list of components with fixed total (analytical) concentrations in mol/L:
//   { type: 'ion', name, C, charge }                 a spectator ion of a strong electrolyte: Na⁺ from NaOH, Cl⁻ from
//                                                     HCl, Ca²⁺ from Ca(OH)₂ (charge +2). It carries charge, nothing else.
//   { type: 'acid', name, C, pKa: [pKa₁, …], charge } an acid–base system HₙA. `charge` is the charge of the FULLY
//                                                     protonated form: 0 for CH₃COOH or H₃PO₄, +1 for NH₄⁺, −1 for HSO₄⁻.
//                                                     pKa values are stepwise and must increase (pKa₁ < pKa₂ < …).
// A strong acid is its spectator anion (HCl → Cl⁻), and a strong base its cation (NaOH → Na⁺): the H⁺ or OH⁻ they release
// appears through the charge balance. Sulfuric acid is NOT treated as fully ionized twice: its first proton is strong
// (so it is entered as the system HSO₄⁻, charge −1) and its second step HSO₄⁻ ⇌ H⁺ + SO₄²⁻ is an equilibrium (pKa₂).
// A weak base B is entered as its conjugate acid system BH⁺ (charge +1) together with nothing else: the charge balance
// then makes [OH⁻] exceed [H⁺] by [BH⁺].
//
// Three conditions fix the solution (ideal, 25 °C unless another Kw is given):
//   mass balance   each acid system's total C is split among its protonation states by α-fractions;
//   equilibrium    each step's Ka, and Kw = [H⁺][OH⁻] (water's autoionization is always included);
//   electroneutrality  [H⁺] + Σ(positive charge) = [OH⁻] + Σ(negative charge).
// The unknown is h = [H⁺] (mol/L). The residual
//   f(h) = h − Kw/h + Σ_ions q·C + Σ_acids C·(z − n̄(h)),   n̄ = mean number of protons LOST per molecule,
// is STRICTLY INCREASING in h for every system of this kind: h and −Kw/h increase, and dn̄/d ln h = −Var(j) ≤ 0 for each
// acid system (j = protons lost), so −n̄ never decreases. f → −∞ as h → 0 and f → +∞ as h → ∞, so exactly one
// physical root exists (existence and uniqueness), and bisection on log h always finds it. This holds for any mixture
// of independent acid systems and spectator ions with fixed totals; it is NOT claimed for systems with precipitation,
// complexation, gas loss or activity corrections, which this engine does not model.
//
// CONCENTRATION AGAINST ACTIVITY. The result is the concentration-based pH, pHc = −log₁₀([H⁺] ÷ 1 mol/L), with
// tabulated (thermodynamic) Ka values used as if activity coefficients were 1. That is the book's stated convention
// (decision D7). The thermodynamic pH, −log a(H⁺), differs as ionic strength grows; `activityNote` reports the ionic
// strength and a Davies-equation estimate of the size of that difference, but the engine never claims an activity pH.
//
// NUMERICS. α-fractions are evaluated in log space (log-sum-exp), so pKa values from −5 to 25 and concentrations from
// 10⁻¹² to 10 mol/L neither overflow nor cancel. Bisection on log₁₀ h runs to a bracket narrower than 10⁻¹³ in log h
// (≈ 2 × 10⁻¹³ relative in h); the residual at the root is reported. Inputs outside the supported domain are rejected
// with a reason rather than returning a number that cannot be trusted.

import { WATER } from './data/constants.js';

/** The book's rounded introductory Kw at 25 °C, from the register (src/data/constants.js), where the evaluated IAPWS
 *  value (pKw = 13.99) is recorded separately. Pass another Kw to solve() to use it. */
export const KW_BOOK = WATER.intro.Kw;
const LN10 = Math.LN10;

/** The supported input domain (concentrations in mol/L). */
export const DOMAIN = { C: [0, 10], pKa: [-5, 25], Kw: [1e-16, 1e-11], maxSteps: 6 };

/** Checks a solution and returns it, or throws a RangeError naming what is wrong. */
export function validate(components, Kw = KW_BOOK) {
  if (!(Kw >= DOMAIN.Kw[0] && Kw <= DOMAIN.Kw[1])) throw new RangeError(`Kw must lie between ${DOMAIN.Kw[0]} and ${DOMAIN.Kw[1]} (water between about 0 °C and 100 °C); got ${Kw}`);
  if (!Array.isArray(components)) throw new RangeError('a solution is a list of components');
  const names = new Set();
  for (const c of components) {
    const who = c?.name ?? c?.type ?? 'a component';
    if (c?.type !== 'ion' && c?.type !== 'acid') throw new RangeError(`${who}: type must be 'ion' or 'acid'`);
    if (typeof c.name !== 'string' || !c.name) throw new RangeError('every component needs a name');
    if (names.has(c.name)) throw new RangeError(`${c.name}: two components share this name; give each a different name`);
    names.add(c.name);
    if (!(Number.isFinite(c.C) && c.C >= DOMAIN.C[0] && c.C <= DOMAIN.C[1])) throw new RangeError(`${who}: concentration must be a number from 0 to ${DOMAIN.C[1]} mol/L; got ${c.C}`);
    if (!Number.isInteger(c.charge) || Math.abs(c.charge) > 6) throw new RangeError(`${who}: charge must be a whole number`);
    if (c.type === 'ion' && c.charge === 0) throw new RangeError(`${who}: a spectator ion must carry a charge`);
    if (c.type === 'acid') {
      if (!Array.isArray(c.pKa) || !c.pKa.length || c.pKa.length > DOMAIN.maxSteps) throw new RangeError(`${who}: give 1 to ${DOMAIN.maxSteps} stepwise pKa values`);
      for (const p of c.pKa) if (!(Number.isFinite(p) && p >= DOMAIN.pKa[0] && p <= DOMAIN.pKa[1])) throw new RangeError(`${who}: each pKa must lie between ${DOMAIN.pKa[0]} and ${DOMAIN.pKa[1]}; got ${p}`);
      for (let i = 1; i < c.pKa.length; i++) if (!(c.pKa[i] > c.pKa[i - 1])) throw new RangeError(`${who}: stepwise pKa values must increase (each proton is harder to remove than the last)`);
    }
  }
  return components;
}

/** log of Σ exp(terms), stably. */
const logSumExp = t => { const m = Math.max(...t); return m === -Infinity ? -Infinity : m + Math.log(t.reduce((s, x) => s + Math.exp(x - m), 0)); };

/** α-fractions of an acid system at a given log₁₀ h: alpha[j] is the fraction that has lost j protons (j = 0 … n). */
export function alphas(pKa, logh) {
  const n = pKa.length, lnh = logh * LN10, terms = [];
  let cum = 0;   // ln of Ka₁·Ka₂·…·Ka_j
  for (let j = 0; j <= n; j++) { if (j) cum += -pKa[j - 1] * LN10; terms.push((n - j) * lnh + cum); }
  const L = logSumExp(terms);
  return terms.map(t => Math.exp(t - L));
}
/** Mean number of protons lost and its variance (both from α), for the charge balance and the buffer capacity. */
function lossStats(pKa, logh) {
  const a = alphas(pKa, logh);
  let mean = 0, sq = 0;
  a.forEach((x, j) => { mean += j * x; sq += j * j * x; });
  return { a, mean, variance: Math.max(0, sq - mean * mean) };
}

/** The charge-balance residual f(h) in mol/L (positive − negative charge), at log₁₀ h. Strictly increasing. */
export function residual(components, logh, Kw = KW_BOOK) {
  const h = 10 ** logh;
  let f = h - Kw / h;
  for (const c of components) f += c.type === 'ion' ? c.charge * c.C : c.C * (c.charge - lossStats(c.pKa, logh).mean);
  return f;
}

/**
 * Solves a solution for its pH. Returns
 *   { pH, h, oh, logh, species: { name: [concentration of each protonation state, j = 0 … n] }, residual,
 *     iterations, ionicStrength, warnings: [text] }
 * or throws RangeError for invalid input. `pH` here is the concentration-based pHc (see the header).
 */
export function solve(components, { Kw = KW_BOOK } = {}) {
  validate(components, Kw);
  const state = solveCore(components, Kw);
  state.ionicStrength = ionicStrength(components, state);
  state.warnings = warningsFor(components, state);
  return state;
}

/** The solver itself, for an already-validated solution (or for conditional constants, which need not keep the
 *  stepwise order: the monotonicity argument holds for any positive Ka values). */
function solveCore(components, Kw) {
  // bracket: f(lo) < 0 < f(hi). Every term is bounded by the total charge present, so these limits always bracket.
  const total = components.reduce((s, c) => s + c.C * (Math.abs(c.charge) + (c.pKa?.length ?? 0)), 0);
  let lo = Math.log10(Kw / (total + 1)) - 1, hi = Math.log10(total + 1) + 1, it = 0;
  if (!(residual(components, lo, Kw) < 0 && residual(components, hi, Kw) > 0)) throw new RangeError('could not bracket the pH (this should not happen for a valid solution)');
  while (hi - lo > 1e-13 && it < 200) { const m = (lo + hi) / 2; if (residual(components, m, Kw) > 0) hi = m; else lo = m; it++; }
  if (hi - lo > 1e-13) throw new RangeError('the pH did not converge');
  const logh = (lo + hi) / 2, h = 10 ** logh, oh = Kw / h;
  const species = {};
  for (const c of components) if (c.type === 'acid') species[c.name] = alphas(c.pKa, logh).map(a => a * c.C);
  return { pH: -logh, h, oh, logh, species, residual: residual(components, logh, Kw), iterations: it, Kw };
}

/** Ionic strength I = ½ Σ c z² (mol/L), from every ion actually present at the solved state. */
export function ionicStrength(components, state) {
  let I = state.h + state.oh;
  for (const c of components) {
    if (c.type === 'ion') I += c.C * c.charge * c.charge;
    else state.species[c.name].forEach((x, j) => { const z = c.charge - j; I += x * z * z; });
  }
  return I / 2;
}

/** Davies equation at 25 °C: log₁₀ γ for an ion of charge z at ionic strength I (mol/L), A = 0.509. Reasonable up to
 *  I ≈ 0.1–0.5; an estimate, not data. */
export const daviesLogGamma = (z, I) => { const r = Math.sqrt(I); return -0.509 * z * z * (r / (1 + r) - 0.3 * I); };

/**
 * Going further: an ESTIMATE of the activity-based pH, pHa = −log₁₀(γ_H·[H⁺]), for comparison with the book's
 * concentration pH. Each Ka is turned into a concentration constant with Davies activity coefficients,
 *   step j: form j (charge z − j) ⇌ H⁺ + form j+1:   Ka′ = Ka·γ(z − j) ÷ (γ(1)·γ(z − j − 1)),   Kw′ = Kw ÷ γ(1)²,
 * the equilibrium is re-solved, and the ionic strength is iterated to self-consistency. The size and even the SIGN of
 * pHa − pHc depend on the system: with [H⁺] fixed by a strong acid, pHa is higher; in a buffer, pHa is lower
 * (pHa ≈ pKa + log(γ[A⁻]/[HA])). Returns { I, pHc, pHa, shift, valid (I ≤ 0.5), iterations, text }.
 */
export function activityEstimate(components, { Kw = KW_BOOK } = {}) {
  const ideal = solve(components, { Kw });
  let I = ideal.ionicStrength, st = ideal, it = 0;
  for (; it < 200; it++) {
    const lg = z => daviesLogGamma(z, I), g1 = lg(1);
    const cond = components.map(c => (c.type !== 'acid' ? c : { ...c, pKa: c.pKa.map((p, j) => p - (lg(c.charge - j) - g1 - lg(c.charge - j - 1))) }));
    st = solveCore(cond, Kw / 10 ** (2 * g1));
    const next = ionicStrength(components, st);
    if (Math.abs(next - I) <= 1e-13 + 1e-11 * I) { I = next; break; }
    I = next;
  }
  const pHa = -(st.logh + daviesLogGamma(1, I)), shift = pHa - ideal.pH;
  return { I, pHc: ideal.pH, pHa, shift, valid: I <= 0.5, iterations: it,
    text: `Ionic strength ${I.toPrecision(2)} M: a Davies estimate puts the activity-based pH ${Math.abs(shift).toFixed(2)} ${shift >= 0 ? 'higher' : 'lower'} than this concentration pH${I > 0.5 ? ' (outside the range where the estimate is reasonable)' : ''}.` };
}

function warningsFor(components, state) {
  const w = [];
  if (state.ionicStrength > 0.01) w.push(`Ionic strength ${state.ionicStrength.toPrecision(2)} M: activity effects are not modelled, so the concentration pH may differ from a measured pH by a few hundredths or more.`);
  if (components.some(c => c.C > 1)) w.push('A concentration above 1 mol/L: ideal behaviour is a poor approximation here.');
  if (state.pH < 0 || state.pH > 14) w.push('The pH lies outside 0–14: possible, but such solutions are far from ideal.');
  return w;
}

/* ------------------------------------------------------------------ mixing, titration, buffers ------------------- */

/** Combines solutions [{ components, V (mL) }] into one, assuming volumes add. Components with the same name, type and
 *  charge (and the same pKa list, for acids) are merged; their amounts add. */
export function mix(solutions) {
  const Vt = solutions.reduce((s, x) => s + x.V, 0);
  if (!(Vt > 0)) throw new RangeError('the total volume must be positive');
  const out = new Map();
  for (const { components, V } of solutions) {
    if (!(V >= 0)) throw new RangeError('every volume must be zero or more');
    for (const c of components) {
      const key = `${c.type}|${c.name}|${c.charge}|${(c.pKa ?? []).join(',')}`;
      const n = c.C * V;   // mmol, since V is in mL
      if (out.has(key)) out.get(key).n += n; else out.set(key, { ...c, n });
    }
  }
  return { V: Vt, components: [...out.values()].map(({ n, ...c }) => ({ ...c, C: n / Vt })) };
}

/**
 * The stoichiometric segments of a titration of an analyte { components, V (mL) } with a strong acid or strong base.
 * Proton accounting: S = Σ q·C·V over spectator ions + Σ z·C·V over acid systems (the charge of everything in its fully
 * protonated form, in mmol). Each acid system contributes one step per pKa, of amount C·V.
 *   At the start, the S "missing" protons are missing from the LOWEST-pKa steps (the strongest acid groups give theirs
 *   up first), and if S < 0 there are −S protons of strong acid in excess.
 *   A strong BASE removes protons: the strong-acid excess first, then the protons still present, lowest pKa first.
 *   A strong ACID protonates sites: any strong-base excess first (S > Σ steps), then the deprotonated sites, HIGHEST pKa
 *   first (the strongest base sites take protons first).
 * Each segment: { kind: 'strong' | 'weak', pKa (weak only), amount (mmol), start, end (mL of titrant), complete }.
 * `complete` is true when the whole step lies in the segment; only then is its midpoint a half-equivalence point
 * (pH ≈ pKa). Throws when the titrant is neither a strong acid nor a strong base.
 */
export function titrationSegments(analyte, titrant) {
  const q = titrant.components.filter(c => c.type === 'ion').reduce((s, c) => s + c.C * c.charge, 0);   // > 0 base, < 0 acid (eq/L)
  if (q === 0) throw new RangeError('the titrant must be a strong acid or a strong base');
  if (titrant.components.some(c => c.type === 'acid')) throw new RangeError('the titrant must be a strong acid or base only');
  const V = analyte.V, S = analyte.components.reduce((s, c) => s + c.C * c.charge, 0) * V;   // mmol
  const steps = analyte.components.filter(c => c.type === 'acid').flatMap(c => c.pKa.map(pKa => ({ pKa, n: c.C * V }))).sort((a, b) => a.pKa - b.pKa);
  const total = steps.reduce((s, x) => s + x.n, 0), tiny = 1e-12 * Math.max(1e-300, total + Math.abs(S));
  // protons missing from each step at the start (lowest pKa first)
  let missing = Math.max(0, S);
  const state = steps.map(st => { const gone = Math.min(st.n, missing); missing -= gone; return { ...st, gone, present: st.n - gone }; });
  const segs = [];
  if (q > 0) {
    if (S < -tiny) segs.push({ kind: 'strong', amount: -S, complete: true });
    for (const st of state) if (st.present > tiny) segs.push({ kind: 'weak', pKa: st.pKa, amount: st.present, complete: st.gone <= tiny });
  } else {
    if (S - total > tiny) segs.push({ kind: 'strong', amount: S - total, complete: true });
    for (const st of [...state].reverse()) if (st.gone > tiny) segs.push({ kind: 'weak', pKa: st.pKa, amount: st.gone, complete: st.present <= tiny });
  }
  let acc = 0;
  for (const g of segs) { g.start = acc / Math.abs(q); acc += g.amount; g.end = acc / Math.abs(q); }
  return segs;
}
/** The equivalence volumes (mL): the end of every segment. */
export const equivalenceVolumes = (analyte, titrant) => titrationSegments(analyte, titrant).map(g => g.end);
/** The half-equivalence volumes (mL): the midpoints of COMPLETE weak segments only, where pH ≈ pKa. */
export const halfEquivalenceVolumes = (analyte, titrant) => titrationSegments(analyte, titrant).filter(g => g.kind === 'weak' && g.complete).map(g => ({ v: (g.start + g.end) / 2, pKa: g.pKa }));

/** pH after adding volume v (mL) of titrant to the analyte. */
export const titrationPoint = (analyte, titrant, v, opts) => solve(mix([analyte, { components: titrant.components, V: v }]).components, opts);

/**
 * A titration curve from 0 to vMax mL: a uniform grid, refined wherever consecutive pH values differ by more than
 * `maxStep` pH units (so the steep part near equivalence is resolved), plus the exact equivalence and half-equivalence
 * volumes. Returns { points: [{ v, pH }], equivalence: [mL], half: [mL] }.
 */
export function titrationCurve(analyte, titrant, { vMax, n = 100, maxStep = 0.2, Kw = KW_BOOK } = {}) {
  const eq = equivalenceVolumes(analyte, titrant), half = halfEquivalenceVolumes(analyte, titrant).map(h => h.v);
  vMax ??= 1.5 * (eq.at(-1) ?? analyte.V);
  const at = v => ({ v, pH: titrationPoint(analyte, titrant, v, { Kw }).pH });
  let pts = [...new Set([...Array.from({ length: n + 1 }, (_, k) => vMax * k / n), ...eq.filter(v => v <= vMax), ...half.filter(v => v <= vMax)])].sort((a, b) => a - b).map(at);
  // halve every interval whose pH step exceeds maxStep, down to 10⁻⁹ mL; a strong–strong equivalence point is so steep
  // that it needs about 15 halvings of a 0.5 mL interval. Any step still larger is reported, not hidden.
  for (let pass = 0; pass < 60; pass++) {
    const next = [pts[0]];
    let added = false;
    for (let i = 1; i < pts.length; i++) {
      if (Math.abs(pts[i].pH - pts[i - 1].pH) > maxStep && pts[i].v - pts[i - 1].v > 1e-9) { next.push(at((pts[i].v + pts[i - 1].v) / 2)); added = true; }
      next.push(pts[i]);
    }
    pts = next;
    if (!added) break;
  }
  const unresolved = pts.slice(1).filter((p, i) => Math.abs(p.pH - pts[i].pH) > maxStep).map(p => p.v);
  return { points: pts, equivalence: eq, half, unresolved };
}

/** Buffer capacity β = dC(strong base)/dpH (mol/L per pH unit), exactly: β = ln 10 · (h + Kw/h + Σ C·Var(j)). */
export function bufferCapacity(components, state) {
  let b = state.h + state.oh;
  for (const c of components) if (c.type === 'acid') b += c.C * lossStats(c.pKa, state.logh).variance;
  return LN10 * b;
}

/* ------------------------------------------------------------------ approximations, with their conditions ------- */

/** The weak-acid approximation x ≈ √(Ka·C) for a monoprotic acid alone in water, with its checks:
 *  percent = x ÷ C × 100 (the 5 % check) and water = whether x ≥ 10·√Kw (water's own H⁺ negligible). */
export function weakAcidApprox(C, pKa, Kw = KW_BOOK) {
  if (!(C > 0 && C <= DOMAIN.C[1])) throw new RangeError('the approximation needs a positive concentration');
  if (!(pKa >= DOMAIN.pKa[0] && pKa <= DOMAIN.pKa[1])) throw new RangeError('pKa outside the supported range');
  const Ka = 10 ** -pKa, x = Math.sqrt(Ka * C), percent = 100 * x / C;
  return { x, pH: -Math.log10(x), percent, passes5: percent <= 5, waterNegligible: x >= 10 * Math.sqrt(Kw), valid: percent <= 5 && x >= 10 * Math.sqrt(Kw) };
}

/** Henderson–Hasselbalch, pH = pKa + log(nBase ÷ nAcid), with its validity checks against the solved state:
 *  the ratio within 0.1–10, and both components at least 100 times [H⁺] and [OH⁻] (so neither is changed by them). */
export function hendersonHasselbalch(pKa, cAcid, cBase, state) {
  if (!(cAcid > 0 && cBase > 0)) throw new RangeError('Henderson–Hasselbalch needs both the acid and its conjugate base present');
  const pH = pKa + Math.log10(cBase / cAcid), ratio = cBase / cAcid;
  const out = { pH, ratio, ratioOK: ratio >= 0.1 && ratio <= 10 };
  if (state) { const m = 100 * Math.max(state.h, state.oh); out.amountsOK = cAcid >= m && cBase >= m; out.valid = out.ratioOK && out.amountsOK; out.error = pH - state.pH; }
  return out;
}

/** The strong acid closed form, including water: [H⁺] = (C + √(C² + 4Kw)) ÷ 2 (stable for every C ≥ 0). */
export const strongAcidH = (C, Kw = KW_BOOK) => (C + Math.sqrt(C * C + 4 * Kw)) / 2;
