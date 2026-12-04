// The kinetics engine (Phase A3): rate laws, integrated rate laws, slopes, the method of initial rates and the three
// straight-line tests, as pure functions. No DOM, no hidden state, no rounding: formatting belongs to the models.
//
// Units. Concentrations are in mol/L (M). Time may be in any one unit (s, min, h), used consistently: a rate constant
// in min⁻¹ goes with times in minutes. Rates come out in M per that time unit. Logarithms are of the concentration
// divided by 1 M (ln([A]/1 M)), the usual convention that makes the argument a pure number.
//
// Domains. Rate laws are empirical: their orders are measured, never read from the coefficients of the balanced
// equation, and they hold only over the conditions in which they were measured. Invalid input (negative or non-finite
// concentrations, rate constants or times) throws a RangeError with a plain message; nothing here returns NaN or ∞.
// The integrated laws are for one reactant A disappearing with coefficient 1 in the rate expression (−d[A]/dt = k[A]ⁿ);
// a coefficient other than 1 is handled explicitly by reactionRate.

const fail = msg => { throw new RangeError(msg); };
const finite = (x, what) => (typeof x === 'number' && Number.isFinite(x) ? x : fail(`${what} must be a finite number`));
const nonneg = (x, what) => (finite(x, what) >= 0 ? x : fail(`${what} cannot be negative`));
const positive = (x, what) => (finite(x, what) > 0 ? x : fail(`${what} must be greater than zero`));
const ORDER_INT = [0, 1, 2];
const intOrder = n => (ORDER_INT.includes(n) ? n : fail('integrated rate laws are provided for orders 0, 1 and 2 only'));

const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', '.': '·' };
const sup = s => String(s).replace(/[-0-9.]/g, c => SUP[c]);

/** The overall order: the sum of the orders. */
export const overallOrder = orders => Object.values(orders).reduce((t, m) => t + finite(m, 'an order'), 0);

/** Units of k for an overall order n, so that k × Mⁿ gives M per time unit: M^(1−n)·time⁻¹ (zero order M·s⁻¹,
 *  first s⁻¹, second M⁻¹·s⁻¹, third M⁻²·s⁻¹; a fractional order gives a fractional power, e.g. 1.5 → M⁻⁰·⁵·s⁻¹). */
export function kUnits(n, time = 's') {
  finite(n, 'the overall order');
  const p = Math.round((1 - n) * 1e9) / 1e9, t = `${time}⁻¹`;
  if (p === 0) return t;
  return `${p === 1 ? 'M' : `M${sup(p)}`}·${t}`;
}

/**
 * rate = k[A]^m[B]^n…, for concentrations ≥ 0 (M) and orders as measured. A reactant that has run out (concentration 0)
 * stops the reaction whatever its order: in particular a zero-order law does not keep consuming a reactant that is gone
 * (0⁰ is not taken as 1). A negative order needs a concentration above zero.
 */
export function rate(k, conc, orders) {
  nonneg(k, 'k');
  let r = k;
  for (const [s, m] of Object.entries(orders)) {
    finite(m, `the order in ${s}`);
    const c = nonneg(conc[s], `[${s}]`);
    if (c === 0) { if (m < 0) fail(`a negative order in ${s} needs [${s}] above zero`); return 0; }
    r *= c ** m;
  }
  return r;
}

/** k from a measured rate: k = rate ÷ Π[X]^order. Needs every concentration in the law above zero. */
export function kFrom(rateValue, conc, orders) {
  positive(rateValue, 'the rate');
  let d = 1;
  for (const [s, m] of Object.entries(orders)) d *= positive(conc[s], `[${s}]`) ** finite(m, `the order in ${s}`);
  return rateValue / d;
}

/** The factor by which the rate changes when each concentration is multiplied by its factor: Π factor^order. */
export function rateFactor(orders, factors) {
  let f = 1;
  for (const [s, m] of Object.entries(orders)) f *= positive(factors[s] ?? 1, `the factor for ${s}`) ** finite(m, `the order in ${s}`);
  return f;
}

/** Time at which a zero-order reactant runs out, [A]₀/k; null for orders 1 and 2, which only approach zero. */
export function depletionTime(n, A0, k) {
  intOrder(n); nonneg(A0, '[A]₀'); nonneg(k, 'k');
  if (n !== 0) return null;
  if (A0 === 0) return 0;
  return k === 0 ? null : A0 / k;
}

/** [A] at time t ≥ 0 by the integrated rate law of order n. Zero order stops at 0 when A runs out (never negative). */
export function concentration(n, A0, k, t) {
  intOrder(n); nonneg(A0, '[A]₀'); nonneg(k, 'k'); nonneg(t, 'the time');
  if (A0 === 0) return 0;
  if (n === 0) return Math.max(0, A0 - k * t);
  if (n === 1) return A0 * Math.exp(-k * t);
  return 1 / (1 / A0 + k * t);
}

/**
 * Time for [A] to fall from A0 to A. Throws when the target cannot be reached: above A0, below zero, zero for
 * orders 1 and 2 (approached, never reached), or any fall at all when k = 0.
 */
export function timeTo(n, A0, k, A) {
  intOrder(n); positive(A0, '[A]₀'); nonneg(k, 'k'); nonneg(A, 'the target concentration');
  if (A > A0) fail('a reactant cannot rise above its starting concentration as it reacts');
  if (A === A0) return 0;
  if (k === 0) fail('with k = 0 there is no reaction, so the concentration never falls');
  if (n === 0) return (A0 - A) / k;
  if (A === 0) fail(`a ${n === 1 ? 'first' : 'second'}-order reactant approaches zero but never reaches it`);
  if (n === 1) return Math.log(A0 / A) / k;
  return (1 / A - 1 / A0) / k;
}

/** Half-life from [A]₀ and k: zero [A]₀/(2k) (shorter as A runs down), first ln 2/k (constant), second 1/(k[A]₀) (longer). */
export function halfLife(n, A0, k) {
  intOrder(n); positive(k, 'k (with k = 0 there is no half-life)');
  if (n === 1) return Math.LN2 / k;
  positive(A0, '[A]₀');
  return n === 0 ? A0 / (2 * k) : 1 / (k * A0);
}

/**
 * The signed slope of the concentration–time curve, d[A]/dt (M per time unit, negative while A is used up):
 * zero −k (0 once A has run out), first −k[A], second −k[A]².
 */
export function slope(n, A0, k, t) {
  const A = concentration(n, A0, k, t);
  if (A === 0) return 0;
  return 0 - (n === 0 ? k : n === 1 ? k * A : k * A * A);   // 0 − x, so that k = 0 gives +0, not −0
}

/** The rate at which A disappears, −d[A]/dt: positive. */
export const disappearanceRate = (n, A0, k, t) => -slope(n, A0, k, t) + 0;

/** The rate of reaction for a coefficient a of A in the balanced equation: −(1/a) d[A]/dt. With a ≠ 1 this differs from −d[A]/dt. */
export function reactionRate(a, n, A0, k, t) {
  positive(a, 'the coefficient of A');
  return disappearanceRate(n, A0, k, t) / a;
}

/** Average rate of disappearance over an interval: −Δ[A]/Δt, from two measured points. */
export function averageRate(t1, A1, t2, A2) {
  finite(t1, 't₁'); finite(t2, 't₂'); nonneg(A1, '[A]₁'); nonneg(A2, '[A]₂');
  if (t2 === t1) fail('an average rate needs two different times');
  return -(A2 - A1) / (t2 - t1);
}

const REL = 1e-9;
const same = (a, b) => Math.abs(a - b) <= REL * Math.max(Math.abs(a), Math.abs(b));

/**
 * The order in one reactant from two initial-rate trials { conc: { A, B, … }, rate }. It is found only when exactly
 * one concentration differs and every other one is the same; otherwise the comparison is reported as insufficient,
 * with the reason. m = ln(rate₂/rate₁) ÷ ln([X]₂/[X]₁).
 */
export function orderFromPair(t1, t2) {
  const species = [...new Set([...Object.keys(t1.conc), ...Object.keys(t2.conc)])];
  for (const s of species) { positive(t1.conc[s], `[${s}] in the first trial`); positive(t2.conc[s], `[${s}] in the second trial`); }
  if (!(t1.rate > 0 && t2.rate > 0 && Number.isFinite(t1.rate) && Number.isFinite(t2.rate))) return { status: 'insufficient', reason: 'both trials need a measured rate above zero' };
  const changed = species.filter(s => !same(t1.conc[s], t2.conc[s]));
  if (changed.length === 0) return { status: 'insufficient', reason: 'no concentration changes between these trials, so they cannot show an order', changed };
  if (changed.length > 1) return { status: 'insufficient', reason: `${changed.map(s => `[${s}]`).join(' and ')} both change, so the change in rate cannot be assigned to one reactant`, changed };
  const s = changed[0], cRatio = t2.conc[s] / t1.conc[s], rRatio = t2.rate / t1.rate;
  return { status: 'ok', species: s, cRatio, rRatio, order: Math.log(rRatio) / Math.log(cRatio), changed };
}

/** The nearest half-integer to a measured order, if it lies within tol of it; otherwise null (no clean value claimed). */
export function niceOrder(m, tol = 0.05) {
  finite(m, 'the order');
  const r = Math.round(m * 2) / 2;
  return Math.abs(m - r) <= tol ? r : null;
}

/**
 * The whole rate law from a set of trials, if the data establish it: for each species, an order from a controlled pair;
 * then k from every trial (they should agree). Returns { status: 'ok', orders, k: [k per trial], kMean, spread } or
 * { status: 'insufficient', missing: [species without a controlled pair] }.
 */
export function rateLawFrom(trials, species) {
  const orders = {}, from = {};
  for (let i = 0; i < trials.length; i++) for (let j = i + 1; j < trials.length; j++) {
    const r = orderFromPair(trials[i], trials[j]);
    if (r.status === 'ok' && !(r.species in orders)) { orders[r.species] = r.order; from[r.species] = [i, j]; }
  }
  const missing = species.filter(s => !(s in orders));
  if (missing.length) return { status: 'insufficient', missing, orders, from };
  const ks = trials.map(t => kFrom(t.rate, t.conc, orders)), kMean = ks.reduce((a, b) => a + b, 0) / ks.length;
  return { status: 'ok', orders, from, k: ks, kMean, spread: (Math.max(...ks) - Math.min(...ks)) / kMean };
}

/** Points [t, [A]] of the integrated law at the given times (zero order: 0 after A runs out). */
export const series = (n, A0, k, times) => times.map(t => [t, concentration(n, A0, k, t)]);

/** Least-squares line through (x, y): slope, intercept and the largest residual relative to the y range. Needs ≥ 2 points. */
export function linearFit(pts) {
  if (!Array.isArray(pts) || pts.length < 2) fail('a straight-line fit needs at least two points');
  for (const [x, y] of pts) { finite(x, 'x'); finite(y, 'y'); }
  const n = pts.length, mx = pts.reduce((a, p) => a + p[0], 0) / n, my = pts.reduce((a, p) => a + p[1], 0) / n;
  const sxx = pts.reduce((a, p) => a + (p[0] - mx) ** 2, 0);
  if (sxx === 0) fail('a straight-line fit needs at least two different x values');
  const m = pts.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / sxx, b = my - m * mx;
  const ys = pts.map(p => p[1]), range = Math.max(...ys) - Math.min(...ys) || 1;
  const maxResidual = Math.max(...pts.map(([x, y]) => Math.abs(y - (m * x + b)))) / range;
  return { slope: m, intercept: b, maxResidual };
}

/**
 * The three straight-line tests on one data set [[t, [A]], …]: [A], ln[A] and 1/[A] against t. Points with [A] = 0 are
 * left out of the ln and 1/[A] plots (ln 0 and 1/0 are not defined) and counted in `excluded`. A plot is called linear
 * when its largest residual is within tol of its y range (ideal, computed data; real measurements scatter).
 */
export function threePlots(pts, tol = 1e-6) {
  if (!Array.isArray(pts) || pts.length < 3) fail('the three-plot test needs at least three points');
  for (const [t, A] of pts) { nonneg(t, 'a time'); nonneg(A, 'a concentration'); }
  const pos = pts.filter(p => p[1] > 0);
  const make = (name, data) => { const fit = data.length >= 2 ? linearFit(data) : null; return { name, data, fit, linear: !!fit && data.length >= 3 && fit.maxResidual <= tol }; };
  const plots = [make('[A]', pts.map(([t, A]) => [t, A])), make('ln[A]', pos.map(([t, A]) => [t, Math.log(A)])), make('1/[A]', pos.map(([t, A]) => [t, 1 / A]))];
  const linear = plots.filter(p => p.linear).map(p => p.name);
  const order = linear.length === 1 ? { '[A]': 0, 'ln[A]': 1, '1/[A]': 2 }[linear[0]] : null;
  return { plots, linear, order, excluded: pts.length - pos.length };
}

/** k and [A]₀ from the straight plot of a given order: zero (slope −k, intercept [A]₀), first (−k, ln[A]₀), second (+k, 1/[A]₀). */
export function fromLine(n, fit) {
  intOrder(n);
  if (n === 0) return { k: -fit.slope, A0: fit.intercept };
  if (n === 1) return { k: -fit.slope, A0: Math.exp(fit.intercept) };
  return { k: fit.slope, A0: 1 / fit.intercept };
}
