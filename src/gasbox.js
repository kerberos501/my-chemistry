// The physics behind the gas box (lesson 4.11). No page code here, so the tests can run it in Node.
//
// The model: argon atoms as points in a box 20.0 cm tall and 20.0 cm deep, with a piston setting its width.
// Motion is three-dimensional: each atom has x, y and z velocities and bounces elastically off all six walls.
// Atoms never collide with each other (an ideal gas; in a real gas such collisions do not change the pressure
// of an ideal gas and are left out). The page draws only a side view (x and y); depth is flattened.
//
// Each drawn dot stands for MOL_PER_DOT moles of atoms, so a dot carries that much mass. Pressure is measured
// the way a gauge would: the momentum the dots deliver to the walls, per second, per square meter.
// Expected value: exactly nRT/V, because the dots' kinetic energy is set to (3/2)nRT (see setTemperature).

export const R = 6.02214076e23 * 1.380649e-23;   // J/(mol·K): N_A × k, exact under the SI (NIST, CODATA 2022)
export const R_LATM = R / 101.325;                // L·atm/(mol·K), the same constant (1 atm = 101.325 kPa exactly)
export const ATM = 101325;               // Pa per atm
export const M = 0.039948;               // kg/mol, argon
export const MOL_PER_DOT = 0.0020;       // mol of atoms represented by one dot
export const HEIGHT = 0.200, DEPTH = 0.200;   // m: the box's fixed height (y) and depth (z)
export const LIMITS = { V: [2.0, 10.0], T: [100, 1000], dots: [20, 200] };   // L, K, dots

/** A small, fast, repeatable random number generator (mulberry32). */
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const normal = r => { let u = 0; while (u === 0) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); };

const widthOf = V => V / 1000 / (HEIGHT * DEPTH);   // V in L → box width in m
export const moles = g => g.x.length * MOL_PER_DOT;
export const area = g => 2 * (g.Lx * HEIGHT + HEIGHT * DEPTH + g.Lx * DEPTH);   // all six walls, m²
/** The ideal-gas prediction, P = nRT/V, in atm. */
export const idealP = g => (moles(g) * R * g.T) / (g.V / 1000) / ATM;

/** Adds `count` dots at random places with Maxwell–Boltzmann velocities for temperature T. */
function addDots(g, count) {
  const s = Math.sqrt((R * g.T) / M);   // standard deviation of one velocity component, m/s
  for (let i = 0; i < count; i++) {
    g.x.push(g.r() * g.Lx); g.y.push(g.r() * HEIGHT); g.z.push(g.r() * DEPTH);
    g.vx.push(s * normal(g.r)); g.vy.push(s * normal(g.r)); g.vz.push(s * normal(g.r));
  }
}

/** Mean of v² over all dots, m²/s². */
export const meanV2 = g => g.vx.reduce((a, v, i) => a + v * v + g.vy[i] ** 2 + g.vz[i] ** 2, 0) / g.x.length;

/**
 * Sets the temperature exactly. Each velocity component is scaled so that the mean of vx², of vy² and of vz² is
 * each RT/M: the dots' kinetic energy is exactly (3/2)nRT, shared equally among the three directions.
 * The shapes of the distributions are kept. Sharing equally matters: the dots never collide with each other,
 * so nothing else would even out the directions, and with only a few hundred dots an uneven share would bias
 * the measured pressure by about 1% (found by the tests). In a real gas, collisions keep the shares equal.
 */
export function setTemperature(g, T) {
  g.T = T;
  const n = g.x.length, want = (R * T) / M;
  for (const k of ['vx', 'vy', 'vz']) {
    const v = g[k], f = Math.sqrt(want / (v.reduce((a, u) => a + u * u, 0) / n));
    for (let i = 0; i < n; i++) v[i] *= f;
  }
}

/** Moves the piston at once to give volume V (in L). Positions stretch with the box; speeds and T are unchanged. */
export function setVolume(g, V) {
  const L = widthOf(V), f = L / g.Lx;
  for (let i = 0; i < g.x.length; i++) g.x[i] *= f;
  g.V = V; g.Lx = L;
}

/** Changes the number of dots. New dots get velocities for the current T; then T is set exactly again. */
export function setDots(g, count) {
  const now = g.x.length;
  if (count > now) addDots(g, count - now);
  else for (const k of ['x', 'y', 'z', 'vx', 'vy', 'vz']) g[k].length = count;
  setTemperature(g, g.T);
}

/** A new gas: `dots` dots (each MOL_PER_DOT mol of argon) at T kelvin in V liters. `seed` makes runs repeatable. */
export function createGas({ dots = 100, T = 300, V = 5.0, seed = 1 } = {}) {
  const g = { T, V, Lx: widthOf(V), r: rng(seed), x: [], y: [], z: [], vx: [], vy: [], vz: [] };
  addDots(g, dots);
  setTemperature(g, T);
  return g;
}

/**
 * Moves every dot forward by dt seconds, bouncing elastically off the walls, and returns the momentum delivered
 * to the walls (N·s) and, if `hits` is an array, where the x and y walls were hit (for drawing).
 */
export function step(g, dt, hits = null) {
  const m = MOL_PER_DOT * M;   // kg carried by one dot
  let impulse = 0;
  const axis = (pos, vel, L, i, wall) => {
    let p = pos[i] + vel[i] * dt, v = vel[i];
    while (p < 0 || p > L) {   // reflect, possibly more than once in a long step
      impulse += 2 * m * Math.abs(v);
      if (p < 0) { p = -p; if (hits) hits.push([wall, 0, i]); } else { p = 2 * L - p; if (hits) hits.push([wall, 1, i]); }
      v = -v;
    }
    pos[i] = p; vel[i] = v;
  };
  for (let i = 0; i < g.x.length; i++) { axis(g.x, g.vx, g.Lx, i, 'x'); axis(g.y, g.vy, HEIGHT, i, 'y'); axis(g.z, g.vz, DEPTH, i, 'z'); }
  return impulse;
}

/** Pressure, in atm, from the momentum delivered to the walls in a time dt. */
export const pressureOf = (g, impulse, dt) => impulse / (dt * area(g)) / ATM;

/**
 * A running average of pressure since the last change, with its standard error. Each sample is the pressure
 * over one time step. Samples are not independent (each dot hits the walls in a repeating pattern), so the
 * standard error comes from batch means: the run is cut into BATCHES equal stretches, and the spread of the
 * stretches' averages, divided by √BATCHES, says how far the overall average is likely to be from the true value.
 * What the number means, measured over 1600 independent runs (test/gasbox.test.mjs and docs/gasbox-validation.md):
 * it is NOT a true standard error. The typical (rms) error of the average is about a third of it, and the true value
 * nRT/V lies within ± this amount in about 99% of runs, for the conditions tested (20-200 dots, 150-1000 K, 2-9 L, runs of
 * 1-40 ms). That is an empirical figure for those conditions, not a guarantee. The page labels it a cautious uncertainty bound.
 */
export const BATCHES = 10;
export const KEEP = 1 << 17;   // samples kept before compaction (pairs averaged): bounded memory on long runs
export function averager() {
  let samples = [], t = 0, stride = 1, acc = 0, k = 0;
  return {
    // Every stored sample stands for the same number of steps (stride). At KEEP samples, neighbouring pairs are averaged
    // and the stride doubles, so the mean is unchanged, the batches stay equal in time, and memory stays bounded.
    add(p, dt) {
      t += dt; acc += p;
      if (++k < stride) return;
      samples.push(acc / stride); acc = 0; k = 0;
      if (samples.length >= KEEP) { samples = Array.from({ length: samples.length >> 1 }, (_, i) => (samples[2 * i] + samples[2 * i + 1]) / 2); stride *= 2; }
    },
    reset() { samples = []; t = 0; stride = 1; acc = 0; k = 0; },
    get n() { return samples.length; }, get time() { return t; },
    get mean() { return samples.length ? samples.reduce((a, b) => a + b, 0) / samples.length : NaN; },
    get se() {
      const per = Math.floor(samples.length / BATCHES);
      if (per < 2) return NaN;
      // ten consecutive batches covering every sample (sizes differ by at most one), so no sample is left out of the bound
      const n = samples.length, cut = b => Math.round(b * n / BATCHES);
      const means = Array.from({ length: BATCHES }, (_, b) => { const s = samples.slice(cut(b), cut(b + 1)); return s.reduce((a, x) => a + x, 0) / s.length; });
      const m = means.reduce((a, b) => a + b, 0) / BATCHES;
      return Math.sqrt(means.reduce((a, x) => a + (x - m) ** 2, 0) / (BATCHES - 1) / BATCHES);
    },
  };
}

/** Runs the gas for `steps` steps of dt and returns the averaged pressure and the per-step pressures' spread. */
export function measure(g, steps, dt) {
  const a = averager(); let sum2 = 0, sum = 0;
  for (let k = 0; k < steps; k++) { const p = pressureOf(g, step(g, dt), dt); a.add(p, dt); sum += p; sum2 += p * p; }
  const m = sum / steps;
  return { mean: a.mean, se: a.se, sd: Math.sqrt(Math.max(0, sum2 / steps - m * m)), time: a.time };
}
