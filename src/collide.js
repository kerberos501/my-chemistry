// An idealized collision simulation for lesson 4.1 (Phase A4): hard disks of two kinds, A and B, moving in a square
// box in two dimensions. No DOM, no hidden global state; every run is reproducible from its seed.
//
// What is simulated. Disks of equal mass m move in straight lines, bounce off the walls specularly and collide
// elastically with each other (equal masses exchange the components of velocity along the line of centres), so the
// total kinetic energy is conserved and the speeds keep a Maxwell–Boltzmann spread. A collision is detected when two
// disks overlap while approaching (their relative velocity points toward each other along the line of centres), which
// counts each encounter once.
//
// What counts as successful. Only A–B collisions can react. An A–B collision meets the energy criterion when the kinetic
// energy of relative motion along the line of centres, E = ½μ(v_rel · n̂)² with μ = m/2, is at least the threshold Eₐ;
// it is successful when, in addition, it passes an orientation (steric) factor p, drawn from the seeded generator. With
// p = 1 every energetic collision succeeds. The fraction of collisions meeting the energy criterion is, by kinetic theory,
// exp(−Eₐ/RT): collisions are weighted by their approach speed, which makes the line-of-centres energy exponentially
// distributed in any number of dimensions. The tests check the simulation against this, and the collision frequency
// against its expected scaling with concentration (∝ [A][B]) and temperature (∝ √T).
//
// Units. Positions are in box lengths (the box is 1 × 1) and time in model time units, which are not calibrated to
// seconds: rates are given per model time unit, a relative index, not a measured rate. Energies are reduced so that
// kT = T/300 (T in kelvins); a molar threshold Eₐ (kJ/mol) becomes Eₐ·1000/(R·300) in these units, so Eₐ/RT has its
// real value. Nothing is consumed: A and B are counted, not used up, so the concentrations stay as set (like an initial rate).
import { rng } from './gasbox.js';

export const R = 6.02214076e23 * 1.380649e-23;   // J/(mol·K), exact (SI 2019)
export const L = 1, RADIUS = 0.018, MASS = 1;
// One model time unit = 2500 steps of 0.0004. The step is small enough that even fast pairs at 1200 K move only a small
// fraction of a diameter per step, so collisions are neither missed nor mistimed (a step five times longer measurably
// under-counted the energetic collisions at high temperature).
export const DT = 0.0004, STEPS_PER_UNIT = 2500;
export const LIMITS = { n: [1, 60], T: [100, 1200], Ea: [0, 30], p: [0, 1] };

const fail = msg => { throw new RangeError(msg); };
const check = (v, [lo, hi], what) => (typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi ? v : fail(`${what} must be between ${lo} and ${hi}`));
const normal = r => { let u = 0; while (u === 0) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); };
/** kT in the model's energy units (k × 300 K). */
export const kT = T => T / 300;
/** A molar threshold (kJ/mol) in the model's energy units. */
export const epsilonOf = Ea => Ea * 1000 / (R * 300);

/** A fresh, reproducible system: nA disks of A and nB of B on a jittered grid, velocities from a 2D Maxwell–Boltzmann
 *  distribution at T, rescaled so that the mean kinetic energy per disk is exactly kT (two dimensions). */
export function create({ nA = 20, nB = 20, T = 300, seed = 1 } = {}) {
  check(nA, LIMITS.n, 'the number of A'); check(nB, LIMITS.n, 'the number of B'); check(T, LIMITS.T, 'T');
  if (!Number.isInteger(nA) || !Number.isInteger(nB)) fail('particle numbers must be whole numbers');
  const n = nA + nB, r = rng(seed), side = Math.ceil(Math.sqrt(n)), cell = L / side;
  if (cell < 2.4 * RADIUS) fail('too many particles for the box');
  const cells = Array.from({ length: side * side }, (_, i) => i);
  for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
  const s = { x: [], y: [], vx: [], vy: [], type: [], T, t: 0, rand: r, seed, counts: { all: 0, energetic: 0, success: 0 } };
  const jit = cell / 2 - 1.1 * RADIUS;
  for (let k = 0; k < n; k++) {
    const c = cells[k], cx = (c % side + 0.5) * cell, cy = (Math.floor(c / side) + 0.5) * cell;
    s.x.push(cx + (r() * 2 - 1) * jit); s.y.push(cy + (r() * 2 - 1) * jit);
    s.vx.push(normal(r)); s.vy.push(normal(r)); s.type.push(k < nA ? 'A' : 'B');
  }
  // remove net drift, then scale to mean kinetic energy kT per disk
  const mx = s.vx.reduce((a, v) => a + v, 0) / n, my = s.vy.reduce((a, v) => a + v, 0) / n;
  for (let i = 0; i < n; i++) { s.vx[i] -= mx; s.vy[i] -= my; }
  const f = Math.sqrt(kT(T) / (kineticEnergy(s) / n));
  for (let i = 0; i < n; i++) { s.vx[i] *= f; s.vy[i] *= f; }
  return s;
}

/** Total kinetic energy (model units). */
export const kineticEnergy = s => s.vx.reduce((a, v, i) => a + 0.5 * MASS * (v * v + s.vy[i] ** 2), 0);

/** Changes the temperature by scaling every velocity by √(T_new/T_old): positions and directions are kept. */
export function setTemperature(s, T) {
  check(T, LIMITS.T, 'T');
  const f = Math.sqrt(T / s.T);
  for (let i = 0; i < s.vx.length; i++) { s.vx[i] *= f; s.vy[i] *= f; }
  s.T = T;
}

/**
 * Advances the system by `steps` steps of DT. Returns this batch's counts of A–B collisions: all, energetic (line-of-
 * centres energy ≥ Eₐ) and successful (energetic and passing the orientation factor p), with the energy of each A–B
 * collision (model units) for inspection.
 */
export function advance(s, steps, { Ea = 5, p = 1 } = {}) {
  check(Ea, LIMITS.Ea, 'Eₐ'); check(p, LIMITS.p, 'the orientation factor');
  if (!Number.isInteger(steps) || steps < 0) fail('steps must be a whole number of at least 0');
  const eps = epsilonOf(Ea), n = s.x.length, d2 = (2 * RADIUS) ** 2, mu = MASS / 2, batch = { all: 0, energetic: 0, success: 0, energies: [] };
  for (let k = 0; k < steps; k++) {
    for (let i = 0; i < n; i++) {
      s.x[i] += s.vx[i] * DT; s.y[i] += s.vy[i] * DT;
      if (s.x[i] < RADIUS) { s.x[i] = 2 * RADIUS - s.x[i]; s.vx[i] = Math.abs(s.vx[i]); } else if (s.x[i] > L - RADIUS) { s.x[i] = 2 * (L - RADIUS) - s.x[i]; s.vx[i] = -Math.abs(s.vx[i]); }
      if (s.y[i] < RADIUS) { s.y[i] = 2 * RADIUS - s.y[i]; s.vy[i] = Math.abs(s.vy[i]); } else if (s.y[i] > L - RADIUS) { s.y[i] = 2 * (L - RADIUS) - s.y[i]; s.vy[i] = -Math.abs(s.vy[i]); }
    }
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const dx = s.x[i] - s.x[j], dy = s.y[i] - s.y[j], r2 = dx * dx + dy * dy;
      if (r2 >= d2 || r2 === 0) continue;
      const dvx = s.vx[i] - s.vx[j], dvy = s.vy[i] - s.vy[j], dot = dvx * dx + dvy * dy;
      if (dot >= 0) continue;                       // separating: not a new collision
      const dist = Math.sqrt(r2), nx = dx / dist, ny = dy / dist, vn = dvx * nx + dvy * ny;   // vn < 0
      if (s.type[i] !== s.type[j]) {
        const E = 0.5 * mu * vn * vn;
        batch.all++; batch.energies.push(E);
        if (E >= eps) { batch.energetic++; if (p >= 1 || s.rand() < p) batch.success++; }
      }
      s.vx[i] -= vn * nx; s.vy[i] -= vn * ny; s.vx[j] += vn * nx; s.vy[j] += vn * ny;   // equal masses: exchange normal components
    }
  }
  s.t += steps * DT;
  for (const k of ['all', 'energetic', 'success']) s.counts[k] += batch[k];
  return batch;
}

/** The fraction of collisions whose line-of-centres energy is at least Eₐ, from kinetic theory: exp(−Eₐ/RT). */
export const energeticFraction = (Ea, T) => Math.exp(-(Ea * 1000) / (R * T));

/** Runs a fresh system for a number of model time units and returns the totals (used by the tests and the model). */
export function run({ nA = 20, nB = 20, T = 300, Ea = 5, p = 1, seed = 1, units = 1 } = {}) {
  const s = create({ nA, nB, T, seed });
  advance(s, Math.round(units * STEPS_PER_UNIT), { Ea, p });
  return { ...s.counts, time: s.t, state: s };
}
