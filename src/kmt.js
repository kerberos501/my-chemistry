// Kinetic molecular theory (lesson 4.15). No page code here; tested in test/kmt.test.mjs.
//
// Maxwell-Boltzmann distributions for an ideal gas in thermal equilibrium at temperature T (kelvin):
//   speeds:   f(v) = 4π (M / 2πRT)^(3/2) v² exp(−Mv² / 2RT)          per (m/s), M in kg/mol
//   energies: g(E) = (2/√π) (RT)^(−3/2) √E exp(−E / RT)               per (J/mol), E = translational kinetic energy per mole
// Both are probability densities: each has total area exactly 1. The energy distribution contains no M, so every ideal
// gas at the same T has the same one. Characteristic speeds: most probable √(2RT/M) < mean √(8RT/πM) < rms √(3RT/M).
// Mean translational kinetic energy: (3/2)RT per mole, (3/2)kT per molecule. Graham: rate₁/rate₂ = √(M₂/M₁) at one T.
// Constants: exact SI values (2019 redefinition; NIST CODATA 2022).

export const N_A = 6.02214076e23, K_B = 1.380649e-23, R = N_A * K_B;   // mol⁻¹, J/K, J/(mol·K)

/** Gases offered in the model, with molar masses in g/mol as rounded in this book (for example N = 14.01, so N₂ = 28.02). */
export const GASES = [
  { id: 'H2', f: 'H₂', M: 2.016 }, { id: 'He', f: 'He', M: 4.003 }, { id: 'CH4', f: 'CH₄', M: 16.04 }, { id: 'Ne', f: 'Ne', M: 20.18 },
  { id: 'N2', f: 'N₂', M: 28.02 }, { id: 'O2', f: 'O₂', M: 32.00 }, { id: 'Ar', f: 'Ar', M: 39.95 }, { id: 'CO2', f: 'CO₂', M: 44.01 },
  { id: 'Kr', f: 'Kr', M: 83.80 }, { id: 'Xe', f: 'Xe', M: 131.3 }, { id: 'UF6', f: 'UF₆', M: 352.0 },
];
export const LIMITS = { T: [50, 3000], M: [1, 500] };   // what the model accepts (K, g/mol)

const kg = Mg => Mg / 1000;
/** Speed distribution f(v), per (m/s). M in g/mol, T in K, v in m/s. */
export function fSpeed(v, Mg, T) {
  const a = kg(Mg) / (2 * R * T);   // s²/m²
  return v < 0 ? 0 : 4 * Math.PI * (a / Math.PI) ** 1.5 * v * v * Math.exp(-a * v * v);
}
/** Energy distribution g(E), per (J/mol). E in J/mol, T in K. Independent of the molar mass. */
export function gEnergy(E, T) {
  const RT = R * T;
  return E < 0 ? 0 : (2 / Math.sqrt(Math.PI)) * RT ** -1.5 * Math.sqrt(E) * Math.exp(-E / RT);
}
export const vMostProbable = (Mg, T) => Math.sqrt(2 * R * T / kg(Mg));
export const vMean = (Mg, T) => Math.sqrt(8 * R * T / (Math.PI * kg(Mg)));
export const vRms = (Mg, T) => Math.sqrt(3 * R * T / kg(Mg));
/** Mean translational kinetic energy: per mole (J/mol) and per molecule (J). */
export const keMolar = T => 1.5 * R * T;
export const keMolecule = T => 1.5 * K_B * T;
/** The most probable translational energy, RT/2 per mole: the peak of g(E). Not the KE at the most probable speed (RT). */
export const eMostProbable = T => R * T / 2;
/** Graham's law: rate of effusion of gas 1 ÷ rate of gas 2, same temperature and pressure. */
export const grahamRatio = (M1, M2) => Math.sqrt(M2 / M1);

/** Simpson's rule on [a, b] with n (even) intervals. */
export function integrate(f, a, b, n = 2000) {
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return s * h / 3;
}
/** Fraction of molecules faster than v (from the speed distribution), by integration up to 12 rms speeds. */
export const fractionFaster = (v, Mg, T) => integrate(x => fSpeed(x, Mg, T), v, 12 * vRms(Mg, T), 4000);
/** Fraction of molecules with translational energy above E (J/mol): closed form erfc(√x) + 2√(x/π) e^(−x), x = E/RT. */
export function fractionAbove(E, T) {
  const x = E / (R * T);
  return erfc(Math.sqrt(x)) + 2 * Math.sqrt(x / Math.PI) * Math.exp(-x);
}
/** Complementary error function: the Taylor series of erf for x < 3, a continued fraction for x ≥ 3 (checked in the tests). */
export function erfc(x) {
  if (x < 0) return 2 - erfc(-x);
  if (x < 3) {   // erf series: (2/√π) Σ (−1)^n x^(2n+1) / (n!(2n+1))
    let term = x, sum = x;
    for (let n = 1; n < 200; n++) { term *= -x * x / n; const add = term / (2 * n + 1); sum += add; if (Math.abs(add) < 1e-17) break; }
    return 1 - 2 / Math.sqrt(Math.PI) * sum;
  }
  let f = 0;   // erfc x = e^(−x²)/√π · 1/(x + (1/2)/(x + 1/(x + (3/2)/(x + …))))
  for (let k = 60; k >= 1; k--) f = (k / 2) / (x + f);
  return Math.exp(-x * x) / Math.sqrt(Math.PI) / (x + f);
}

/** Reads a model state, refusing what it cannot show. */
export function check(Mg, T) {
  const errors = [];
  if (!(Mg > 0)) errors.push('Physically impossible: a molar mass must be positive.');
  else if (!(Mg >= LIMITS.M[0] && Mg <= LIMITS.M[1])) errors.push(`Outside this model’s range: choose a molar mass from ${LIMITS.M[0]} to ${LIMITS.M[1]} g/mol.`);
  if (!(T > 0)) errors.push('Physically impossible: a temperature must be above absolute zero, 0 K.');
  else if (!(T >= LIMITS.T[0] && T <= LIMITS.T[1])) errors.push(`Outside this model’s range: it shows ${LIMITS.T[0]} K to ${LIMITS.T[1]} K, where most gases behave nearly ideally and molecules stay intact.`);
  return errors;
}
