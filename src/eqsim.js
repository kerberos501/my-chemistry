// Dynamic equilibrium simulator: calculation prototype for model M5.1 (no page code yet; tested in test/eqsim.test.mjs).
//
// Two elementary reversible reactions in a well-mixed box of fixed size Ω (particles per unit concentration):
//   'A=B'   A ⇌ B          forward rate k_f[A],          reverse rate k_r[B];   K = [B]/[A]  = k_f/k_r
//   '2A=B'  2 A ⇌ B        forward rate k_f[A]²,         reverse rate k_r[B];   K = [B]/[A]² = k_f/k_r  (per unit concentration)
// Rates are rates of reaction (events per unit time per unit volume), so d[B]/dt = forward − reverse in both cases.
// K = k_f/k_r holds because these are single elementary steps; it is not a rule for overall reactions with mechanisms.
//
// Stochastic part: Gillespie's direct method (exact for this model). Event propensities, in events per unit time:
//   A → B: k_f·n_A;  B → A: k_r·n_B;  2A → B: k_f·n_A(n_A − 1)/Ω;  B → 2A: k_r·n_B.
// For large Ω these reduce to Ω × the deterministic rates. Times are in arbitrary units (the model has no real clock).
// Deterministic part: the rate equations, solved exactly for A ⇌ B and by fourth-order Runge–Kutta for 2A ⇌ B.
import { rng } from './gasbox.js';

const SYSTEMS = {
  'A=B': { prop: (s, p) => [p.kf * s.A, p.kr * s.B], apply: [s => { s.A--; s.B++; }, s => { s.A++; s.B--; }] },
  '2A=B': { prop: (s, p) => [p.kf * s.A * (s.A - 1) / p.omega, p.kr * s.B], apply: [s => { s.A -= 2; s.B++; }, s => { s.A += 2; s.B--; }] },
};

/**
 * Runs the stochastic simulation. p = { system, kf, kr, omega, A, B, tEnd, dt, seed }.
 * Returns samples every dt: { t, A, B, fwd, rev } where fwd and rev are the numbers of forward and reverse events in the
 * preceding interval (divide by dt for rates). Reproducible for a given seed.
 */
export function simulate(p) {
  const sys = SYSTEMS[p.system];
  if (!sys) throw new RangeError(`unknown system ${p.system}`);
  if (!(p.kf >= 0 && p.kr >= 0) || (p.system === '2A=B' && !(p.omega > 0))) throw new RangeError('rate constants must be ≥ 0 and Ω > 0');
  const r = rng(p.seed ?? 1), s = { A: p.A, B: p.B }, out = [{ t: 0, A: s.A, B: s.B, fwd: 0, rev: 0 }];
  let t = 0, next = p.dt, fwd = 0, rev = 0;
  while (t < p.tEnd) {
    const [a1, a2] = sys.prop(s, p), a0 = a1 + a2;
    const tNext = a0 > 0 ? t - Math.log(1 - r()) / a0 : Infinity;   // exponential waiting time (1 − r avoids log 0)
    while (next <= Math.min(tNext, p.tEnd) + 1e-12) { out.push({ t: next, A: s.A, B: s.B, fwd, rev }); fwd = rev = 0; next += p.dt; }
    if (tNext > p.tEnd) break;
    t = tNext;
    if (r() * a0 < a1) { sys.apply[0](s); fwd++; } else { sys.apply[1](s); rev++; }
  }
  return out;
}

/** Deterministic concentrations [A](t), [B](t) for the same system (concentrations = counts/Ω). */
export function deterministic(p, times) {
  const omega = p.omega ?? 1, A0 = p.A / omega, B0 = p.B / omega;
  if (p.system === 'A=B') {
    const k = p.kf + p.kr, Aeq = p.kr * (A0 + B0) / k;
    return times.map(t => { const A = Aeq + (A0 - Aeq) * Math.exp(-k * t); return { t, A, B: A0 + B0 - A }; });
  }
  // 2A ⇌ B: d[B]/dt = kf[A]² − kr[B], [A] = A0 + 2B0 − 2[B]; RK4 with a step well below the relaxation time
  const tot = A0 + 2 * B0, f = B => p.kf * (tot - 2 * B) ** 2 - p.kr * B;
  const res = []; let B = B0, t = 0;
  const h = Math.min(0.01 / (p.kr + 4 * p.kf * tot + 1e-12), (times.at(-1) || 1) / 2000);
  for (const target of times) {
    while (t < target - 1e-15) {
      const step = Math.min(h, target - t);
      const k1 = f(B), k2 = f(B + step * k1 / 2), k3 = f(B + step * k2 / 2), k4 = f(B + step * k3);
      B += step * (k1 + 2 * k2 + 2 * k3 + k4) / 6; t += step;
    }
    res.push({ t: target, A: tot - 2 * B, B });
  }
  return res;
}

/** The deterministic equilibrium (concentrations) from K = kf/kr and the conserved total. */
export function equilibriumConc(p) {
  const omega = p.omega ?? 1, A0 = p.A / omega, B0 = p.B / omega, K = p.kf / p.kr;
  if (p.system === 'A=B') { const tot = A0 + B0; return { A: tot / (1 + K), B: K * tot / (1 + K) }; }
  // B = K A², A + 2B = tot → 2K A² + A − tot = 0 (positive root, stable form)
  const tot = A0 + 2 * B0, A = 2 * tot / (1 + Math.sqrt(1 + 8 * K * tot));
  return { A, B: (tot - A) / 2 };
}

/** Time averages over samples with t ≥ from: mean counts and mean forward and reverse event rates. */
export function averages(samples, from, dt) {
  const s = samples.filter(x => x.t >= from && x.t > 0);
  const mean = k => s.reduce((a, x) => a + x[k], 0) / s.length;
  return { A: mean('A'), B: mean('B'), fwdRate: mean('fwd') / dt, revRate: mean('rev') / dt, n: s.length };
}
