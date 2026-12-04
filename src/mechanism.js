// Reaction mechanisms (lesson 4.9). No page code here; tested in test/mechanism.test.mjs.
//
// Each mechanism is a list of elementary steps. The engine integrates their mass-action rate laws numerically
// (classical fourth-order Runge-Kutta) from the starting concentrations, WITHOUT using the slow-step or
// fast-equilibrium shortcuts. It waits until the short-lived intermediates have settled, then measures the rate at
// which product appears. Doubling one reactant and measuring again gives that reactant's order:
//   order = log₂(rate with the reactant doubled ÷ rate at the base concentrations).
// This is the method of initial rates (lesson 4.4) carried out on the simulated mechanism.
// The textbook rate law (from the slow step, with any fast equilibrium used to replace the intermediate) is shown
// beside the measured one. They agree when the fast steps really are fast; when they are not, the shortcut fails,
// and the measured order shows it.
//
// Assumptions, stated on the page: hypothetical species; arbitrary but consistent units (M and s); constant
// temperature and volume; each step is elementary, so its rate law follows its coefficients; the fast equilibria have
// small equilibrium constants; the reactants are held at their starting values while the intermediates settle,
// as in the first moments of an initial-rate run. "Speed-up" multiplies every fast
// rate constant, keeping each equilibrium constant fixed.

export const SPEEDS = [1, 10, 100, 1000];
export const LIMITS = { c: [0.1, 1], maxSteps: 400000 };

/** Step format: { r: {species: coefficient}, p: {...}, k(speed), kr?(speed), label, fast }. */
export const MECHS = [
  {
    id: 'slow-first', name: 'Slow step first',
    reactants: ['A', 'B'], product: 'P', nu: 1, overall: 'A + 2 B → P',
    steps: [
      { r: { A: 1, B: 1 }, p: { I: 1 }, k: () => 1, label: 'A + B → I', speed: 'slow' },
      { r: { I: 1, B: 1 }, p: { P: 1 }, k: s => 1 * s, label: 'I + B → P', speed: 'fast' },
    ],
    law: 'rate = k₁[A][B]', orders: { A: 1, B: 1 },
    predict: c => 1 * c.A * c.B,
    why: 'The slow step comes first, so its own rate law is the answer. B is also used in step 2, but step 2 comes after the bottleneck and does not change the rate.',
    ss: 'Without any shortcut (steady state for I, which is used as fast as it forms), rate = k₁[A][B] at every speed-up: with the slow step first, the prediction holds even when step 2 is not much faster.',
  },
  {
    id: 'fast-eq', name: 'Fast equilibrium, then slow',
    reactants: ['A', 'B'], product: 'P', nu: 1, overall: 'A + 2 B → P', K: 1e-3,
    steps: [
      { r: { A: 1, B: 1 }, p: { I: 1 }, k: s => 1e-3 * s, kr: s => 1 * s, label: 'A + B ⇌ I', speed: 'fast pre-equilibrium' },
      { r: { I: 1, B: 1 }, p: { P: 1 }, k: () => 1, label: 'I + B → P', speed: 'slow' },
    ],
    law: 'rate = k[A][B]²', orders: { A: 1, B: 2 },
    predict: c => 1 * 1e-3 * c.A * c.B * c.B,
    why: 'Rate = k₂[I][B]. I is an intermediate; the fast equilibrium gives k₁[A][B] = k₋₁[I], so [I] = K[A][B] and rate = k₂K[A][B]².',
    ss: 'Without the shortcut (steady state for I), rate = k₁k₂[A][B]² ÷ (k₋₁ + k₂[B]). This becomes k₂K[A][B]² only when k₋₁ ≫ k₂[B], that is, when the reverse of step 1 is much faster than step 2.',
  },
  {
    id: 'half', name: 'Three steps, half order',
    reactants: ['X₂', 'Y₂'], product: 'XY', nu: 2, overall: 'X₂ + Y₂ → 2 XY', K: 1e-5,
    steps: [
      { r: { 'X₂': 1 }, p: { X: 2 }, k: s => 1e-5 * 100 * s, kr: s => 100 * s, label: 'X₂ ⇌ 2 X', speed: 'fast pre-equilibrium' },
      { r: { X: 1, 'Y₂': 1 }, p: { 'XY₂': 1 }, k: () => 1, label: 'X + Y₂ → XY₂', speed: 'slow' },
      { r: { 'XY₂': 1, X: 1 }, p: { XY: 2 }, k: s => 500 * s, label: 'XY₂ + X → 2 XY', speed: 'fast' },
    ],
    law: 'rate = k[X₂]^½[Y₂]', orders: { 'X₂': 0.5, 'Y₂': 1 },
    predict: c => 1 * Math.sqrt(1e-5 * c['X₂']) * c['Y₂'],
    why: 'Rate = k₂[X][Y₂]. From the fast equilibrium, k₁[X₂] = k₋₁[X]², so [X] = (K[X₂])^½ and rate = k₂K^½[X₂]^½[Y₂]. Step 3 comes after the slow step and does not appear.',
    ss: 'Without the shortcut (steady state for X and XY₂), [X] solves k₋₁[X]² + k₂[Y₂][X] = k₁[X₂]. If k₋₁[X] is not much larger than k₂[Y₂], X is used up before step 1 can balance; in the extreme, step 1 itself limits the rate and the orders tend to 1 in X₂ and 0 in Y₂.',
  },
];

const species = m => [...new Set(m.steps.flatMap(s => [...Object.keys(s.r), ...Object.keys(s.p)]))];

/** The net rate of each step (forward minus reverse) at concentrations c. */
function stepRates(m, c, speed) {
  return m.steps.map(s => {
    let f = s.k(speed);
    for (const [x, n] of Object.entries(s.r)) f *= c[x] ** n;
    let b = 0;
    if (s.kr) { b = s.kr(speed); for (const [x, n] of Object.entries(s.p)) b *= c[x] ** n; }
    return f - b;
  });
}

function derivs(m, c, speed, names) {
  const r = stepRates(m, c, speed), d = Object.fromEntries(names.map(x => [x, 0]));
  m.steps.forEach((s, i) => {
    for (const [x, n] of Object.entries(s.r)) d[x] -= n * r[i];
    for (const [x, n] of Object.entries(s.p)) d[x] += n * r[i];
  });
  return d;
}

/** Largest first-order rate coefficient a species can feel: sets a stable time step for the explicit integrator. */
function stiffness(m, c, speed) {
  let top = 0;
  for (const s of m.steps) {
    for (const [dir, side, other] of [[s.k(speed), s.r, s.p], [s.kr ? s.kr(speed) : 0, s.p, s.r]]) {
      if (!dir) continue;
      for (const x of Object.keys(side)) {
        let v = dir * side[x];
        for (const [y, n] of Object.entries(side)) v *= y === x ? n * Math.max(c[y], 1e-9) ** (n - 1) : Math.max(c[y], 1e-9) ** n;
        top = Math.max(top, v);
      }
    }
  }
  return top;
}

/** Simulate an initial-rate experiment: the reactants are held at their starting values (as in the first moments of a
 *  real run, before a measurable share is used up) while every other species evolves from zero under the full
 *  mechanism. When the intermediates have settled, the rate at which product appears is the measured initial rate. */
export function simulate(m, start, speed) {
  const names = species(m), held = new Set(m.reactants);
  let c = Object.fromEntries(names.map(x => [x, held.has(x) ? start[x] : 0]));
  const step = (cc) => { const d = derivs(m, cc, speed, names); for (const x of held) d[x] = 0; return d; };
  const rate = cc => derivs(m, cc, speed, names)[m.product] / m.nu;
  let steps = 0, t = 0, dt = 1e-9, last = NaN, settled = false;
  const add = (a, d, h) => Object.fromEntries(names.map(x => [x, a[x] + h * d[x]]));
  while (steps < LIMITS.maxSteps) {
    for (let j = 0; j < 50; j++, steps++) {
      dt = Math.min(0.05 / Math.max(stiffness(m, c, speed), 1e-9), 1.5 * dt);
      const k1 = step(c), k2 = step(add(c, k1, dt / 2)), k3 = step(add(c, k2, dt / 2)), k4 = step(add(c, k3, dt));
      c = Object.fromEntries(names.map(x => [x, c[x] + dt / 6 * (k1[x] + 2 * k2[x] + 2 * k3[x] + k4[x])]));
      t += dt;
    }
    const now = rate(c);
    if (now > 0 && Math.abs(now - last) / now < 1e-10) { settled = true; break; }
    last = now;
  }
  return { rate: rate(c), conc: c, t, steps, settled };
}

/** Measured orders by doubling each reactant in turn, with the textbook prediction beside them. */
export function measure(m, start, speed) {
  const base = simulate(m, start, speed);
  const orders = {}, runs = { base };
  for (const x of m.reactants) {
    const run = simulate(m, { ...start, [x]: 2 * start[x] }, speed);
    runs[x] = run;
    orders[x] = Math.log2(run.rate / base.rate);
  }
  return { base, runs, orders, predicted: m.predict(start), steps: Object.values(runs).reduce((s, r) => s + r.steps, 0) };
}

/** Sum the steps, cancelling species on both sides. Steps after a reversible one count once (forward). */
export function overallOf(m, times = m.steps.map(() => 1)) {
  const net = {};
  m.steps.forEach((s, i) => {
    for (const [x, n] of Object.entries(s.r)) net[x] = (net[x] ?? 0) - n * times[i];
    for (const [x, n] of Object.entries(s.p)) net[x] = (net[x] ?? 0) + n * times[i];
  });
  return Object.fromEntries(Object.entries(net).filter(([, n]) => n !== 0));
}
