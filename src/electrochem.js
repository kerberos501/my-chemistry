// Electrochemistry helpers (Phase P8-0): pure functions, no DOM. Part 8's potentials come from src/data/wateq4f.js through
// src/cell.js (A9.30); Part 8 uses only F, F_WATER and the unit helpers from this file. The legacy helpers that read
// a formation-data register, and the NBS register itself, were removed on 2026-12-02.
// Units: E in V, ΔG in kJ/mol, T in K, F in C/mol. Conventions: reduction potentials (IUPAC); E°cell = E°cathode − E°anode;
// ΔG° = −nFE°, where n is the amount of electrons transferred in the balanced reaction as written.
import { N_A, R_SI } from './gaslaw.js';

/** Elementary charge, exact under the SI since 2019 (NIST, CODATA 2022): e = 1.602 176 634 × 10⁻¹⁹ C. */
export const E_CHARGE = 1.602176634e-19;
/** Faraday constant F = N_A·e, exact: 96 485.332 123 310 0184 C/mol (the double below is its nearest binary value). */
export const F = N_A * E_CHARGE;

/** Water density factor for dilute solutions at 298.15 K: c/c° ≈ f·m/m° with f = ρ(water)·m°/c° ≈ 0.997 05 (1 bar).
 *  The same value the book states in lesson 7.7 and Review 7. */
export const F_WATER = 0.99705;

const finite = (x, what) => { if (typeof x !== 'number' || !Number.isFinite(x)) throw new Error(`${what} must be a finite number`); return x; };
const kelvin = T => { finite(T, 'T'); if (!(T > 0)) throw new Error('T must be above 0 K'); return T; };
const electrons = n => { finite(n, 'n'); if (!(n > 0)) throw new Error('n must be positive'); return n; };

/** ΔG° (kJ/mol) from E° (V) for n electrons: ΔG° = −nFE°. */
export const dGfromE = (E, n) => -electrons(n) * F * finite(E, 'E') / 1000;
/** E° (V) from ΔG° (kJ/mol) for n electrons: E° = −ΔG°/(nF). */
export const eFromDG = (dG_kJ, n) => -finite(dG_kJ, 'ΔG') * 1000 / (electrons(n) * F);
/** ln K from E°: ln K = nFE°/(RT). */
export const lnKfromE = (E, n, T = 298.15) => electrons(n) * F * finite(E, 'E') / (R_SI * kelvin(T));
/** The Nernst equation E = E° − (RT/nF) ln Q (Q from activities on the same standard state as E°). */
export const nernst = (E0, n, Q, T = 298.15) => {
  finite(Q, 'Q'); if (!(Q > 0)) throw new Error('Q must be positive');
  return finite(E0, 'E°') - R_SI * kelvin(T) / (electrons(n) * F) * Math.log(Q);
};

/* ---- molality against molarity (book's ideal mol/L convention) -------------------------------------------
 * With c/c° = f·m/m° for every aqueous species, Kc = Km·f^Δν_aq and Qc = Qm·f^Δν_aq.
 * So E°c − E°m = (RT/nF)·Δν_aq·ln f ≈ −0.076 mV × Δν_aq/n at 298.15 K: its sign follows Δν_aq; it is not a universal
 * unsigned correction. The physical E is the same whichever basis is used, provided E° and Q are on the SAME basis.
 * Mixing them (a molarity Q in the molal E° equation) gives an error of +(RT/nF)·Δν_aq·|ln f|, the opposite sign. */
export const kMolarFromMolal = (Km, dnu, f = F_WATER) => finite(Km, 'K') * f ** finite(dnu, 'Δν');
export const qMolarFromMolal = (Qm, dnu, f = F_WATER) => finite(Qm, 'Q') * f ** finite(dnu, 'Δν');
/** E°c − E°m (V) = (RT/nF)·Δν_aq·ln f. */
export const eStdShift = (n, dnu, T = 298.15, f = F_WATER) => R_SI * kelvin(T) / (electrons(n) * F) * finite(dnu, 'Δν') * Math.log(f);
export const eStdMolarFromMolal = (Em, n, dnu, T = 298.15, f = F_WATER) => finite(Em, 'E°') + eStdShift(n, dnu, T, f);
