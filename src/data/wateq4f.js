// Standard electrode potentials for Part 8 (Phase A9.30): from the USGS WATEQ4F thermodynamic data distributed with PHREEQC.
// Source: PHREEQC version 3.8.6-17100 (U.S. Geological Survey, released 2025-01-07), file database/wateq4f.dat
// (SHA-256 7816c92eadd28f7e4703efa467a038a197748cd38f410d81aa7909fde1c8912f), the WATEQ4F data of J. W. Ball and
// D. K. Nordstrom (1991, U.S. Geological Survey Open-File Report 91-183) as revised for PHREEQC. Terms: the USGS User Rights
// Notice, packaged unchanged in assets/licenses/usgs-phreeqc-3.8.6/NOTICE.txt.
// Modifications (2026-12-01, this book): the log K values of the records named below were copied; each half-reaction is
// written as a reduction; its potential is calculated and rounded to 0.1 mV. No other part of the file is used.
//
// Convention. PHREEQC writes half-reactions with the electron as a species. For a reduction ox + n e⁻ = red with log K,
// E° = (RT ln 10 / F) × log K / n at 298.15 K, against the standard hydrogen electrode, 2 H⁺ + 2 e⁻ = H₂(g), whose
// log K is 0 here (the file's 2 H+ + 2 e- = H2 and H2(g) = H2 both have log K −3.15). Where the file writes an oxidation
// (a metal giving up electrons), the reduction has the opposite log K. Aqueous species are on the molality basis.

/** RT ln 10 / F at 298.15 K, V, from the exact SI constants: R = N_A·k, F = N_A·e. */
const N_A = 6.02214076e23, K_B = 1.380649e-23, E_CHARGE = 1.602176634e-19;
export const SLOPE_298 = (N_A * K_B) * 298.15 * Math.LN10 / (N_A * E_CHARGE);

/** The records used, exactly as written in wateq4f.dat (reaction, log K at 25 °C, ΔH in kcal/mol where used). */
export const RECORDS = {
  AgMetal: { block: 'PHASES', reaction: 'Ag = Ag+ + e-', logK: -13.51, dH_kcal: 25.234 },
  CuMetal: { block: 'PHASES', reaction: 'Cu = Cu+ + e-', logK: -8.76, dH_kcal: 17.13 },
  ZnMetal: { block: 'PHASES', reaction: 'Zn = Zn+2 + 2 e-', logK: 25.757, dH_kcal: -36.78 },
  Cerargyrite: { block: 'PHASES', reaction: 'AgCl = Ag+ + Cl-', logK: -9.75, dH_kcal: 15.652 },
  'Cu+2/Cu+': { block: 'SOLUTION_SPECIES', reaction: 'Cu+2 + e- = Cu+', logK: 2.72, dH_kcal: 1.65 },
  'O2/H2O': { block: 'SOLUTION_SPECIES', reaction: '2 H2O = O2 + 4 H+ + 4 e-', logK: -86.08 },
  'O2(g)': { block: 'PHASES', reaction: 'O2 = O2', logK: -2.8983, note: 'the file notes: log K from llnl.dat, Aug 23, 2005' },
  'H2/H+': { block: 'SOLUTION_SPECIES', reaction: '2 H+ + 2 e- = H2', logK: -3.15 },
  'H2(g)': { block: 'PHASES', reaction: 'H2 = H2', logK: -3.15 },
};
const r = RECORDS;

/** Each reduction: log K (from the records, signs and sums as noted), electrons n, and how it is built. */
export const REDUCTIONS = {
  o2: { text: 'O₂(g) + 4 H⁺(aq) + 4 e⁻ → 2 H₂O(l)', n: 4, logK: -r['O2/H2O'].logK + r['O2(g)'].logK, from: 'reverse of 2 H2O = O2 + 4 H+ + 4 e-, plus O2(g) = O2' },
  ag: { text: 'Ag⁺(aq) + e⁻ → Ag(s)', n: 1, logK: -r.AgMetal.logK, from: 'reverse of AgMetal' },
  cu1cu: { text: 'Cu⁺(aq) + e⁻ → Cu(s)', n: 1, logK: -r.CuMetal.logK, from: 'reverse of CuMetal' },
  cu: { text: 'Cu²⁺(aq) + 2 e⁻ → Cu(s)', n: 2, logK: r['Cu+2/Cu+'].logK - r.CuMetal.logK, from: 'Cu+2 + e- = Cu+, plus the reverse of CuMetal' },
  agcl: { text: 'AgCl(s) + e⁻ → Ag(s) + Cl⁻(aq)', n: 1, logK: -r.AgMetal.logK + r.Cerargyrite.logK, from: 'reverse of AgMetal, plus Cerargyrite' },
  cu2cu1: { text: 'Cu²⁺(aq) + e⁻ → Cu⁺(aq)', n: 1, logK: r['Cu+2/Cu+'].logK, from: 'Cu+2 + e- = Cu+' },
  h: { text: '2 H⁺(aq) + 2 e⁻ → H₂(g)', n: 2, logK: r['H2/H+'].logK - r['H2(g)'].logK, from: '2 H+ + 2 e- = H2, minus H2(g) = H2: zero, the reference' },
  zn: { text: 'Zn²⁺(aq) + 2 e⁻ → Zn(s)', n: 2, logK: -r.ZnMetal.logK, from: 'reverse of ZnMetal' },
};

/** E° (V) before rounding, from log K. */
export const exactE = id => { const x = REDUCTIONS[id]; return SLOPE_298 * x.logK / x.n; };
/** The book's standard potentials (V): the values above rounded to 0.1 mV. Every cell potential, ΔG° and log K in Part 8 is
 *  calculated from these rounded values, so a student working from the tables reproduces each answer. */
export const E_BOOK = Object.freeze(Object.fromEntries(Object.keys(REDUCTIONS).map(id => [id, Math.round(exactE(id) * 1e4) / 1e4 + 0])));

/** ΔH° (kJ/mol) of Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s) from the records' ΔH (thermochemical calorie, 4.184 J):
 *  Zn → Zn²⁺ + 2 e⁻ (ZnMetal) plus Cu²⁺ + 2 e⁻ → Cu (the reverse of CuMetal and of Cu+2 + e- = Cu+, written as the oxidation of Cu⁺). */
export const DH_ZNCU_KJ = (r.ZnMetal.dH_kcal - (r.CuMetal.dH_kcal - r['Cu+2/Cu+'].dH_kcal)) * 4.184;

export const SOURCE = { name: 'USGS WATEQ4F (PHREEQC 3.8.6-17100, database/wateq4f.dat)', sha256: '7816c92eadd28f7e4703efa467a038a197748cd38f410d81aa7909fde1c8912f',
  notice: 'assets/licenses/usgs-phreeqc-3.8.6/NOTICE.txt', url: 'https://www.usgs.gov/software/phreeqc-version-3' };
