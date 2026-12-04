// Solution methods for lesson 5.7 (model "M5.2 solver panel"): the ICE equation as a polynomial in x, the perfect-square
// shortcut, the small-x approximation with its percentage check, both roots of a quadratic with the physical one chosen,
// the textbook (naive) quadratic formula for comparison, successive approximation, and the exact answer from the book's
// equilibrium engine. Pure functions; tested in test/methods.test.mjs.
//
// A setup is { species: [{ id, ce, nu, phase }], init: [one number per species, null for pure solids/liquids], K }.
// Amounts are concentrations (mol/L) or partial pressures (atm); the arithmetic is the same, because Q is evaluated with
// whichever the K belongs to. x is the extent per liter (or per atm): each amount is init + ν·x.
import { equilibrate, extentLimits } from './equilibrium.js';

const inK = s => s.phase === 'g' || s.phase === 'aq';
const mul = (p, q) => { const r = Array(p.length + q.length - 1).fill(0); p.forEach((a, i) => q.forEach((b, j) => { r[i + j] += a * b; })); return r; };
const pow = (p, n) => { let r = [1]; for (let i = 0; i < n; i++) r = mul(r, p); return r; };
const trim = p => { const r = p.slice(); while (r.length > 1 && Math.abs(r.at(-1)) === 0) r.pop(); return r; };

/** The ICE equation Π products − K·Π reactants = 0 as polynomial coefficients [c0, c1, c2, …] in x (ascending powers).
 *  Only species in K enter; each contributes (init + νx)^|ν|. */
export function polynomial({ species, init, K }) {
  let top = [1], bottom = [1];
  species.forEach((s, i) => { if (!inK(s)) return; const f = pow([init[i], s.nu], Math.abs(s.nu)); if (s.nu > 0) top = mul(top, f); else bottom = mul(bottom, f); });
  const n = Math.max(top.length, bottom.length), out = [];
  for (let k = 0; k < n; k++) out.push((top[k] ?? 0) - K * (bottom[k] ?? 0));
  return trim(out);
}

/** The range of x that keeps every amount ≥ 0 (pure solids/liquids included when an amount is given for them). */
export function limits({ species, init }) {
  const n0 = Object.fromEntries(species.map((s, i) => [s.id, init[i] ?? (inK(s) ? 0 : 1e300)]));
  const { lo, hi } = extentLimits({ species }, n0);
  return { lo, hi };
}

/** The exact answer from the engine (bisection on the extent). Returns { x, amounts, lnQ } or throws with a reason. */
export function exact(setup) {
  const { species, init, K } = setup;
  if (!(K > 0) || !Number.isFinite(K)) throw new RangeError('K must be a positive, finite number');
  species.forEach((s, i) => { if (inK(s) && !(init[i] >= 0)) throw new RangeError(`${s.ce}: give a starting amount of zero or more`); });
  const n0 = Object.fromEntries(species.map((s, i) => [s.id, inK(s) ? init[i] : 1e6]));
  const r = equilibrate({ species }, n0, K, { V: 1, basis: 'c' });
  return { x: r.xi, amounts: species.map(s => (inK(s) ? r.n[s.id] : null)), lnQ: r.lnQ };
}

/** Both roots of a quadratic a x² + b x + c = 0: by the stable form (no cancellation) and by the textbook formula. */
export function quadraticRoots(a, b, c) {
  const disc = b * b - 4 * a * c;
  if (disc < 0) return { stable: [], naive: [] };
  const sq = Math.sqrt(disc), q = -0.5 * (b + Math.sign(b || 1) * sq);
  const stable = [q / a, q === 0 ? -b / a - q / a : c / q].sort((u, v) => u - v);
  const naive = [(-b - sq) / (2 * a), (-b + sq) / (2 * a)].sort((u, v) => u - v);
  return { stable, naive };
}

/** The quadratic method, when the ICE equation is of degree 2: both roots, the physical one, and whether the textbook
 *  formula loses precision in the smallest equilibrium amount (naiveError: its worst relative error in an amount). */
export function quadraticMethod(setup) {
  const p = polynomial(setup);
  if (p.length !== 3) return { applicable: false, reason: p.length > 3 ? `The equation is of degree ${p.length - 1}, not a quadratic.` : 'The equation is linear: solve it directly.' };
  const [c, b, a] = p, { lo, hi } = limits(setup), { stable, naive } = quadraticRoots(a, b, c);
  const tol = 1e-12 * Math.max(1, Math.abs(lo), Math.abs(hi));
  const physical = stable.find(r => r >= lo - tol && r <= hi + tol);
  const rejected = stable.filter(r => r !== physical).map(r => ({ x: r, why: r < lo ? 'it would make a species that is used up negative' : 'it would use up more of a species than was present' }));
  // precision is lost where it matters, in the SMALLEST equilibrium amount: compare the amounts that the textbook root
  // and the stable root give with those from the engine (which computes a nearly used-up species directly)
  // (flagged when the worst amount is off by more than 1 part in 10⁴, i.e. in the 4th significant figure)
  let naiveError = 0;
  try {
    const ex = exact(setup), naivePhys = naive.find(r => r >= lo - tol && r <= hi + tol) ?? naive[1];
    const fromNaive = amountsAt(setup, naivePhys);
    naiveError = Math.max(0, ...ex.amounts.map((v, i) => (v === null ? 0 : Math.abs((fromNaive[i] ?? 0) - v) / Math.max(Math.abs(v), 1e-300))));
  } catch { /* no exact answer: leave the flag off */ }
  return { applicable: true, a, b, c, roots: stable, naive, physical, rejected, precisionLoss: naiveError > 1e-4, naiveError, lo, hi };
}

/** The perfect-square shortcut: both sides of K are squares of linear expressions when the reactant side is two species
 *  with coefficient 1 and equal starting amounts and the product side is one species with coefficient 2 (or the mirror
 *  image). Then (p₀ + 2x) ÷ (r₀ − x) = √K exactly. */
export function perfectSquare({ species, init, K }) {
  const sp = species.map((s, i) => ({ ...s, i })).filter(inK), react = sp.filter(s => s.nu < 0), prod = sp.filter(s => s.nu > 0);
  const square = (two, one) => one.length === 1 && one[0].nu ** 2 === 4 && two.length === 2 && two.every(s => Math.abs(s.nu) === 1) && init[two[0].i] === init[two[1].i];
  if (square(react, prod)) {
    const r0 = init[react[0].i], p0 = init[prod[0].i], k = Math.sqrt(K);
    return { applicable: true, x: (k * r0 - p0) / (2 + k), form: 'products' };
  }
  if (square(prod, react)) {
    const p0 = init[prod[0].i], r0 = init[react[0].i], k = Math.sqrt(K);          // the mirror image: (p₀ + x)/(r₀ − 2x) = √K
    return { applicable: true, x: (k * r0 - p0) / (1 + 2 * k), form: 'reactants' };
  }
  // two species on each side, each with coefficient 1, equal starting amounts in each pair: (p₀ + x)² ÷ (r₀ − x)² = K
  const pair = two => two.length === 2 && two.every(t => Math.abs(t.nu) === 1) && init[two[0].i] === init[two[1].i];
  if (pair(react) && pair(prod)) {
    const r0 = init[react[0].i], p0 = init[prod[0].i], k = Math.sqrt(K);
    return { applicable: true, x: (k * r0 - p0) / (1 + k), form: 'pairs' };
  }
  return { applicable: false, reason: 'The two sides are not perfect squares (it needs a single squared term on each side: for example two reactants with equal starting amounts and one product with coefficient 2, or two equal pairs).' };
}

/** The small-x approximation: species that start at zero change by νx; every other species is held at its starting
 *  amount. Returns { x, percent } (percent = largest x used up as a share of a starting amount), or not applicable. */
export function smallXMethod({ species, init, K }) {
  const sp = species.map((s, i) => ({ ...s, i })).filter(inK);
  const zero = sp.filter(s => !(init[s.i] > 0)), rest = sp.filter(s => init[s.i] > 0);
  if (!zero.length) return { applicable: false, reason: 'Nothing starts at zero, so there is no small quantity to keep: use an exact method.' };
  const sign = Math.sign(zero[0].nu);
  if (zero.some(s => Math.sign(s.nu) !== sign)) return { applicable: false, reason: 'Species start at zero on both sides: no reaction direction can be small.' };
  const pw = zero.reduce((a, s) => a + s.nu, 0);
  let ln = Math.log(K);
  for (const s of rest) ln -= s.nu * Math.log(init[s.i]);
  for (const s of zero) ln -= s.nu * Math.log(Math.abs(s.nu));
  const x = Math.exp(ln / pw) * (sign > 0 ? 1 : -1);
  const used = rest.filter(s => Math.sign(s.nu) === -sign).map(s => 100 * Math.abs(s.nu * x) / init[s.i]);
  return { applicable: true, x, percent: used.length ? Math.max(...used) : 0, passes: used.length ? Math.max(...used) < 5 : true };
}

/** Successive approximation for any degree: keep the zero-start species' x terms, evaluate every other term at the
 *  previous x, solve for a new x, repeat. Returns the iterates and whether they settled (relative change < 10⁻⁶). */
export function successive({ species, init, K }, maxRounds = 40) {
  const sp = species.map((s, i) => ({ ...s, i })).filter(inK), zero = sp.filter(s => !(init[s.i] > 0)), rest = sp.filter(s => init[s.i] > 0);
  const first = smallXMethod({ species, init, K });
  if (!first.applicable) return { applicable: false, reason: first.reason };
  const pw = zero.reduce((a, s) => a + s.nu, 0), sign = Math.sign(zero[0].nu), xs = [first.x];
  for (let k = 0; k < maxRounds; k++) {
    const x = xs.at(-1);
    let ln = Math.log(K);
    for (const s of rest) { const v = init[s.i] + s.nu * x; if (!(v > 0)) return { applicable: true, iterates: xs, settled: false, reason: 'A guess used up more than was present: the method failed here.' }; ln -= s.nu * Math.log(v); }
    for (const s of zero) ln -= s.nu * Math.log(Math.abs(s.nu));
    xs.push(Math.exp(ln / pw) * sign);
    if (Math.abs(xs.at(-1) - x) <= 1e-6 * Math.abs(x)) return { applicable: true, iterates: xs, settled: true };
  }
  return { applicable: true, iterates: xs, settled: false, reason: 'The guesses did not settle within the allowed rounds.' };
}

/** Amounts for a given x, and the relative error of a method's x against the exact one. */
export const amountsAt = ({ species, init }, x) => species.map((s, i) => (inK(s) ? init[i] + s.nu * x : null));
export const relError = (x, exactX) => Math.abs(x - exactX) / Math.max(Math.abs(exactX), 1e-300);

/** Very large K: let the reaction go to completion (the limiting reactant used up), then let a small amount y react
 *  back, found with the small-x idea on the reverse reaction. The remaining reactants are |ν|·y, computed directly, so
 *  no precision is lost in them. Applicable when every product starts at zero and the forward reaction is favored. */
export function completeAndBack({ species, init, K }) {
  const sp = species.map((s, i) => ({ ...s, i })).filter(inK);
  if (sp.some(s => s.nu > 0 && init[s.i] > 0)) return { applicable: false, reason: 'Products are present at the start; this shortcut assumes they start at zero.' };
  const react = sp.filter(s => s.nu < 0), xmax = Math.min(...react.map(s => init[s.i] / -s.nu));
  if (!(xmax > 0)) return { applicable: false, reason: 'A reactant is missing: nothing can react forward.' };
  const done = species.map((s, i) => (inK(s) ? init[i] + s.nu * xmax : init[i]));
  const back = smallXMethod({ species: species.map(s => ({ ...s, nu: -s.nu })), init: done, K: 1 / K });
  if (!back.applicable) return { applicable: false, reason: back.reason };
  const y = back.x;
  return { applicable: true, x: xmax - y, y, percent: back.percent, passes: back.passes,
    amounts: species.map((s, i) => (!inK(s) ? null : done[i] === 0 ? -s.nu * y : done[i] - s.nu * y)) };
}
