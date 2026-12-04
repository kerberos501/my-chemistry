// The book's register of measured or evaluated chemical constants (Phase S2.1, decision D2). Lessons, models, reviews and
// tests read real constants from here and nowhere else. Every entry records: the species and the equilibrium as written;
// the value as published (or as computed from published data, with the inputs); the temperature; the standard-state
// convention; the source with its location; the date it was verified; and its uncertainty or limitations.
// Checked by test/constants.test.mjs, which recomputes every derived value from its stated inputs.
//
// CONVENTIONS
// • All values are THERMODYNAMIC constants at 25 °C (298.15 K) and 0.1 MPa (1 bar): activities on the molality scale
//   (standard molality 1 mol/kg), extrapolated to zero ionic strength. The book uses them with CONCENTRATIONS (mol/L) in
//   place of activities, an approximation good for dilute solutions and stated wherever they are used (decision D7).
// • Ka and Ksp are stored as pK = −log₁₀ K, to the precision of the source; K = 10^−pK is derived, never stored twice.
// • status: 'evaluated' — a critically evaluated or primary thermodynamic source, cross-checked against an independent one
//           (or with a stated uncertainty); for polyprotic acids `stepStatus` gives the status of each step;
//           'single source' — one evaluated source only, not independently confirmed (usable, and flagged);
//           'conventional' — no evaluated source exists (indicator ranges); approximate, and labelled so.
// • Illustrative practice values are NOT in this register. They are made with `illustrative()` below, which labels them,
//   and they must never be presented as measured constants.
// • Excluded values (sources disagree, or no I = 0 value could be verified) are listed in EXCLUDED with the reason, so
//   that they are not added later without resolving the problem.
//
// LICENSING (as stated by each source; checked 2026-11-17; Part 6 sources revised 2026-12-01, phase A9.31). Individual
// numerical values are cited with attribution; no table is reproduced. IAPWS: publication allowed with attribution. Part 6
// takes no value from the NBS tables (A9.31): its acid and solubility constants come from the USGS WATEQ4F data (PHREEQC
// 3.8.6, under the USGS User Rights Notice packaged in assets/licenses/usgs-phreeqc-3.8.6/NOTICE.txt), from NBS J. Res.
// papers (U.S. government works), and from the IUPAC Digitized pKa Dataset v2.4a, CC BY-NC 4.0 (attribution: "Reproduced
// by permission of International Union of Pure and Applied Chemistry"; owner decision D4, 2026-12-01). Values located
// through the IUPAC dataset are cited to their original papers. Part 7 takes its thermochemistry from NASA CEA (THERMO_CEA,
// Apache License 2.0; owner-authorized Route B, 2026-12-02). No value here comes from the NBS tables: the legacy register
// built from them, its helpers and their tests were removed on 2026-12-02.

export const VERIFIED = '2026-11-17';

export const SOURCES = {
  IAPWS: { cite: 'International Association for the Properties of Water and Steam, IAPWS R11-24, Revised Release on the Ionization Constant of H2O (Boulder, June 2024)', url: 'https://iapws.org/technical-guidance/release/Ionization', terms: 'Publication in whole or in part is allowed in all countries provided that attribution is given to IAPWS.' },
  BP49: { cite: 'R. G. Bates and G. D. Pinching, J. Res. Natl. Bur. Stand. 42, 419 (1949), RP1982', url: 'https://nvlpubs.nist.gov/nistpubs/jres/42/jresv42n5p419_a1b.pdf', terms: 'U.S. government work.' },
  BA43: { cite: 'R. G. Bates and S. F. Acree, J. Res. Natl. Bur. Stand. 30, 129 (1943), RP1524', url: 'https://nvlpubs.nist.gov/nistpubs/jres/30/jresv30n2p129_A1b.pdf', terms: 'U.S. government work.' },
  B51: { cite: 'R. G. Bates, J. Res. Natl. Bur. Stand. 47, 127 (1951), RP2236', url: 'https://nvlpubs.nist.gov/nistpubs/jres/47/jresv47n3p127_a1b.pdf', terms: 'U.S. government work.' },
  IUPACDS: { cite: 'J. W. Zheng and O. Lafontant-Joseph, IUPAC Digitized pKa Dataset, v2.4a (2026), © International Union of Pure and Applied Chemistry, doi:10.5281/zenodo.22878440 (all versions: doi:10.5281/zenodo.7236452)', url: 'https://doi.org/10.5281/zenodo.22878440', terms: 'CC BY-NC 4.0 (https://creativecommons.org/licenses/by-nc/4.0/). Reproduced by permission of International Union of Pure and Applied Chemistry.', archive: 'Dissociation-Constants-v2.4.zip, MD5 18034660fc5a33df5ad356ce71745692 (as listed on the Zenodo record), SHA-256 af0901b62bdd031ee6e8eb510bd25ddd6f0e8ecea263e7e9cb63d69bd5fd5f69; file iupac_high-confidence_v2_4.csv. The licence and attribution sentence are those of the archive README (section License).', assessment: 'The compilation grades each value: Reliable, ΔpK ≤ ±0.005; Approximate, ΔpK ≤ ±0.04; Uncertain, larger (README).', modifications: 'This book (2026-12-01) uses single values from the file, rounded where stated, in its own calculations; nothing else from the dataset is reproduced.' },
  CODATA: { cite: 'J. D. Cox, D. D. Wagman and V. A. Medvedev, CODATA Key Values for Thermodynamics (Hemisphere, 1989)', url: 'https://www.codata.info/resources/databases/key1.html', terms: 'Values cited with attribution.' },
  WQ4F: { cite: 'U.S. Geological Survey, WATEQ4F thermodynamic data (J. W. Ball and D. K. Nordstrom, U.S. Geological Survey Open-File Report 91-183, 1991) as distributed with PHREEQC version 3.8.6-17100, file database/wateq4f.dat (file header dated 17 May 2024)', url: 'https://www.usgs.gov/software/phreeqc-version-3', terms: 'USGS User Rights Notice, packaged unchanged in assets/licenses/usgs-phreeqc-3.8.6/NOTICE.txt.', file: 'database/wateq4f.dat, SHA-256 7816c92eadd28f7e4703efa467a038a197748cd38f410d81aa7909fde1c8912f (from phreeqc-3.8.6-17100.tar.gz)', modifications: 'This book (2026-12-01) uses only the log K values of the records it names; pK = −log K, combined as stated in each entry and rounded to two decimals for display and calculation. Route B (2026-12-02): lesson 7.7 also uses the Halite record’s log K and delta_h (HALITE_WQ4F below), converted with 1 kcal = 4.184 kJ.' },
  CEA334: { cite: 'NASA Glenn Research Center, Chemical Equilibrium with Applications (CEA), release v3.3.4, file data/thermo.inp; B. J. McBride, M. J. Zehe and S. Gordon, NASA Glenn Coefficients for Calculating Thermodynamic Properties of Individual Species, NASA/TP-2002-211556 (2002), tables B1 and B2', url: 'https://github.com/nasa/cea', terms: 'Apache License 2.0; notice: “Copyright (c) 2025, United States Government as represented by the Administrator of the National Aeronautics and Space Administration”. Licence and notice packaged unchanged in assets/licenses/nasa-cea-v3.3.4/. Individual values cited with attribution; the file is not reproduced.' },
  LT: { cite: 'LibreTexts Chemistry, Reference Tables: Acid–Base Indicators', url: 'https://chem.libretexts.org/Ancillary_Materials/Reference/Reference_Tables/Acid-Base_Indicators', terms: 'CC BY-NC-SA 4.0. A secondary table without primary references.' },
};

/** Water. The book's introductory value and the evaluated value are kept apart on purpose. */
export const WATER = {
  equilibrium: '2 H₂O(l) ⇌ H₃O⁺(aq) + OH⁻(aq)',
  intro: { Kw: 1.0e-14, pKw: 14.00, sf: 2, T: 298.15, label: 'introductory rounded value used for calculations in this book (2 significant figures, so pKw = 14.00)' },
  evaluated: { pKw: 13.99, T: 298.15, p: '0.1 MPa', source: 'IAPWS', location: 'Table 3, first data row (footnote b: liquid density at 0.1 MPa below 100 °C), 25 °C column', convention: 'ions at unit molality (1 mol/kg), water as pure liquid; Kw dimensionless', uncertainty: 'deviations of experimental data from the formulation generally do not exceed 0.05 in pKw below 200 °C (§5)', verified: VERIFIED,
    crossCheck: [{ source: 'WQ4F', value: 14.00, how: 'species OH⁻ (#152): H2O = OH- + H+, log_k −14 (delta_h 13.362 kcal); given to the nearest whole number, so it confirms only that pKw ≈ 14' }] },
  /** pKw at other temperatures (Phase S2.2, decision D2), for the College extension of 6.1 and model M6.1 only. Values as
   *  published (2 decimals), read from the release PDF on 2026-11-19; Kw = 10^−pKw is derived, never stored. They are
   *  EVALUATED (IAPWS) values: a calculation that uses one of them does not also use the rounded intro value. */
  temperatures: {
    note: 'IAPWS R11-24 Table 3 gives pKw from 0 °C to 1000 °C; only the rows a lesson needs are entered, each with its own conditions.',
    source: 'IAPWS', location: 'Table 3, first data row ("p sat", footnote b)',
    conditions: 'footnote b: computed with the density of liquid water at 0.1 MPa below 100 °C, and of the saturated liquid at and above 100 °C',
    convention: 'IAPWS thermodynamic convention: ions at unit molality (1 mol/kg), water as pure liquid; Kw dimensionless (same as `evaluated`)',
    uncertainty: 'IAPWS §5: in the liquid region below 200 °C and 200 MPa, deviations of experimental data from the calculated pKw do not generally exceed 0.05. This describes agreement with measurements; it is not a stated confidence interval.',
    verified: '2026-11-19',
    rows: [
      { tC: 0, T: 273.15, pKw: 14.95, state: 'liquid, 0.1 MPa' },
      { tC: 25, T: 298.15, pKw: 13.99, state: 'liquid, 0.1 MPa' },
      { tC: 50, T: 323.15, pKw: 13.26, state: 'liquid, 0.1 MPa' },
      { tC: 75, T: 348.15, pKw: 12.70, state: 'liquid, 0.1 MPa' },
      { tC: 100, T: 373.15, pKw: 12.25, state: 'saturated liquid (about 0.101 MPa)' },
    ],
  },
};
/** The IAPWS row at a tabulated temperature (°C), with Kw derived; throws for a temperature not in the register. */
export const waterAt = tC => {
  const row = WATER.temperatures.rows.find(r => r.tC === tC);
  if (!row) throw new RangeError(`No register value of pKw at ${tC} °C`);
  return { ...row, Kw: 10 ** -row.pKw, mode: 'evaluated', source: WATER.temperatures.source };
};

/** Acid dissociation constants. `pKa` is stepwise (pKa₁ < pKa₂ < …). `charge` is the charge of the fully protonated form
 *  (as src/acidbase.js expects). Weak bases appear as their conjugate acids (NH₄⁺, CH₃NH₃⁺, C₅H₅NH⁺): Kb = Kw ÷ Ka.
 *  WQ4F values are stored as displayed (two decimals); `logK` keeps the file's value and `how` the arithmetic. */
export const ACIDS = [
  { id: 'acetic', name: 'acetic acid', formula: 'CH₃COOH', equilibrium: 'CH₃COOH ⇌ H⁺ + CH₃COO⁻', charge: 0, pKa: [4.76], status: 'evaluated',
    sources: [{ source: 'IUPACDS', value: 4.76, location: 'serjeant2043, pKa1, 25 °C (iupac_high-confidence_v2_4.csv line 15215, reference code E13)', original: 'A. J. Ellis, J. Chem. Soc. 1963, 2299 (conductance; remark "m=0.01")', assessment: 'Approximate', uncertainty: '±0.04 (the compilation’s Approximate class)' },
      { source: 'IUPACDS', value: 4.76, location: 'serjeant2043, pKa1, 25 °C (lines 15217 and 15218, reference code L67)', original: 'D. A. Lown, H. R. Thirsk and W. F. K. Wynne-Jones, Trans. Faraday Soc. 66, 51 (1970) (conductance; remarks "m=0.01" and "P=1 (bar)")', assessment: 'Approximate' }],
    limitations: 'Approximate value at 25 °C (±0.04): the dataset rows record measurements at m = 0.01 and do not say whether they were extrapolated to zero ionic strength. No acetic-acid row at 25 °C is graded Reliable in v2.4a. The row with 4.757 (line 15206) carries a misattached remark and is not used.', verified: '2026-12-01' },
  { id: 'formic', name: 'formic acid', formula: 'HCOOH', equilibrium: 'HCOOH ⇌ H⁺ + HCOO⁻', charge: 0, pKa: [3.739], status: 'evaluated',
    sources: [{ source: 'IUPACDS', value: 3.739, location: 'serjeant2002 (pKa1, 25 °C, reference code P87)', original: 'J. E. Prue and A. J. Read, Trans. Faraday Soc. 62, 1271 (1966) (emf, m = 0.0003–0.05)', assessment: 'Reliable (±0.005)', uncertainty: '±0.005' },
      { source: 'IUPACDS', value: 3.737, location: 'serjeant2002 (pKa1, 25 °C, reference code B53)', assessment: 'Reliable' }],
    limitations: 'Thermodynamic, as graded by the compilation (Reliable).', verified: '2026-12-01' },
  { id: 'benzoic', name: 'benzoic acid', formula: 'C₆H₅COOH', equilibrium: 'C₆H₅COOH ⇌ H⁺ + C₆H₅COO⁻', charge: 0, pKa: [4.205], status: 'evaluated',
    sources: [{ source: 'IUPACDS', value: 4.205, location: 'serjeant3388 (25 °C, reference code K30)', original: 'E. J. King and J. E. Prue, J. Chem. Soc. 1961, 275 (emf, m = 0.005–0.02)', assessment: 'Reliable (±0.005)' },
      { source: 'IUPACDS', value: 4.204, location: 'serjeant3388 (reference code B91)', original: 'Bolton, Fleming and Hall, J. Am. Chem. Soc. 94, 1033 (1972), from thermodynamic data', assessment: 'Reliable' }],
    limitations: 'Thermodynamic.', verified: VERIFIED },
  { id: 'hydrofluoric', name: 'hydrofluoric acid', formula: 'HF', equilibrium: 'HF ⇌ H⁺ + F⁻', charge: 0, pKa: [3.18], status: 'single source',
    sources: [{ source: 'WQ4F', location: 'species HF (#202): H+ + F- = HF, log_k 3.18', logK: 3.18, how: 'pKa = log K of the association = 3.18' }],
    limitations: 'HF also forms HF₂⁻ (not modelled). No independent evaluated pKa was opened.', verified: '2026-12-01' },
  { id: 'ammonium', name: 'ammonium ion', formula: 'NH₄⁺', base: 'ammonia, NH₃', equilibrium: 'NH₄⁺ ⇌ H⁺ + NH₃', charge: 1, pKa: [9.245], status: 'evaluated',
    sources: [{ source: 'BP49', value: 9.2449, location: 'Table 3 (journal p. 426), 25 °C: −log Ka = 9.2449 ± 0.0010; −log Kb = 4.751', uncertainty: '±0.0010' },
      { source: 'WQ4F', value: 9.252, location: 'species NH₃ (#26): NH4+ = NH3 + H+, log_k −9.252', note: 'cross-check; used instead of 9.245 only where a calculation combines NH₄⁺ with another WATEQ4F constant (lesson 6.5 Example 7)' }],
    limitations: 'Thermodynamic (molality scale, emf without liquid junction).', verified: VERIFIED },
  { id: 'methylammonium', name: 'methylammonium ion', formula: 'CH₃NH₃⁺', base: 'methylamine, CH₃NH₂', equilibrium: 'CH₃NH₃⁺ ⇌ H⁺ + CH₃NH₂', charge: 1, pKa: [10.66], status: 'evaluated',
    sources: [{ source: 'IUPACDS', value: 10.657, location: 'perrin2 (pKaH1, 25 °C, reference code H31)', original: 'H. S. Harned and B. B. Owen, J. Am. Chem. Soc. 52, 5079 (1930)', assessment: 'Reliable' },
      { source: 'IUPACDS', value: 10.62, location: 'perrin2 (pKaH1, 25 °C, reference code B146; remark "(m), K=0.7, I=0.0006 to 0.02")', assessment: 'Approximate' }],
    limitations: 'The two dataset rows differ by 0.04; the Reliable row (I = 0.03 to 1.5) does not state explicitly that its value is extrapolated to I = 0.', verified: '2026-12-01' },
  { id: 'pyridinium', name: 'pyridinium ion', formula: 'C₅H₅NH⁺', base: 'pyridine, C₅H₅N', equilibrium: 'C₅H₅NH⁺ ⇌ H⁺ + C₅H₅N', charge: 1, pKa: [5.23], status: 'evaluated',
    sources: [{ source: 'IUPACDS', value: 5.229, location: 'perrin_supp5003 (pKaH1, 25 °C, reference code G30)', original: 'R. W. Green, Aust. J. Chem. 22, 721 (1969) (spectrophotometric with emf; I ≈ 10⁻⁴)', assessment: 'Reliable' },
      { source: 'IUPACDS', value: 5.22, location: 'perrin1018 (reference code A63)', original: 'Andon, Cox and Herington, Trans. Faraday Soc. 50, 918 (1954)', assessment: 'Approximate' }],
    limitations: 'Measured at very low ionic strength, not stated as extrapolated to I = 0.', verified: VERIFIED },
  { id: 'carbonic', name: 'carbonic acid (CO₂(aq) + H₂CO₃)', formula: 'H₂CO₃*', equilibrium: 'CO₂(aq) + H₂O ⇌ H⁺ + HCO₃⁻;  HCO₃⁻ ⇌ H⁺ + CO₃²⁻', charge: 0, pKa: [6.35, 10.33], status: 'evaluated', stepStatus: ['single source', 'evaluated'],
    sources: [{ source: 'WQ4F', location: 'species CO₂ (file comment: “could be used instead of H2CO3”): CO3-2 + 2 H+ = CO2 + H2O, log_k 16.681; species HCO₃⁻ (#68): H+ + CO3-2 = HCO3-, log_k 10.329', logK: [16.681, 10.329], how: 'pKa₁ = 16.681 − 10.329 = 6.352, shown as 6.35; pKa₂ = 10.329, shown as 10.33', steps: [{ pK: 6.352 }, { pK: 10.329 }] },
      { source: 'CODATA', value: 10.327, step: 1, location: 'key values (ΔfH°, S°) for HCO₃⁻ and CO₃²⁻; ΔrG° = ΔrH° − TΔrS°', note: 'cross-check of pKa₂' }],
    limitations: 'pKa₁ refers to the analytical sum CO₂(aq) + H₂CO₃ (the usual convention, the same as the WATEQ4F CO₂ species); the true H₂CO₃ is a much stronger acid. CO₂ exchange with air is not modelled.', verified: '2026-12-01' },
  { id: 'phosphoric', name: 'phosphoric acid', formula: 'H₃PO₄', equilibrium: 'H₃PO₄ ⇌ H⁺ + H₂PO₄⁻;  H₂PO₄⁻ ⇌ H⁺ + HPO₄²⁻;  HPO₄²⁻ ⇌ H⁺ + PO₄³⁻', charge: 0, pKa: [2.148, 7.198, 12.35], status: 'evaluated', stepStatus: ['evaluated', 'evaluated', 'single source'],
    sources: [{ source: 'B51', value: 2.148, step: 0, location: 'abstract and Table 5 (journal p. 134): 2.148 ± 0.005 at 25 °C', uncertainty: '±0.005' },
      { source: 'BA43', value: 7.198, step: 1, location: 'Table 5 (journal p. 145): K₂ × 10⁸ = 6.34', uncertainty: '±0.001' },
      { source: 'WQ4F', location: 'species HPO₄²⁻ (#15): H+ + PO4-3 = HPO4-2, log_k 12.346; species H₂PO₄⁻ (#16): 2 H+ + PO4-3 = H2PO4-, log_k 19.553 (H₃PO₄ is not in the file)', logK: [12.346, 19.553], how: 'pKa₃ = 12.346, shown as 12.35; the file’s pKa₂ = 19.553 − 12.346 = 7.207 is a cross-check of step 2 only', steps: [null, { pK: 7.207 }, { pK: 12.346 }] }],
    limitations: 'Each step has its own source (Bates 1951; Bates and Acree 1943; WATEQ4F): a calculation that uses all three steps combines three sources, and says so. pKa₃ rests on WATEQ4F alone (single source).', verified: '2026-12-01' },
  { id: 'hydrogensulfate', name: 'hydrogen sulfate ion (second step of sulfuric acid)', formula: 'HSO₄⁻', equilibrium: 'HSO₄⁻ ⇌ H⁺ + SO₄²⁻', charge: -1, pKa: [1.99], status: 'evaluated',
    sources: [{ source: 'WQ4F', location: 'species HSO₄⁻ (#89): H+ + SO4-2 = HSO4-, log_k 1.988', logK: 1.988, how: 'pKa = 1.988, shown as 1.99; Ka is calculated from the shown 1.99', steps: [{ pK: 1.988 }] },
      { source: 'CODATA', value: 1.98, location: 'key values, ΔrG° = ΔrH° − TΔrS°' }],
    limitations: 'The first proton of H₂SO₄ is strong (entered as HSO₄⁻ in src/acidbase.js). Lesson 1.12 (Semester 1) uses Ka₂ = 1.2 × 10⁻² from OpenStax (pKa 1.92); its code is deliberately left unchanged (decision D4 of S2.1), and the difference is recorded in the S2.1 report.', verified: '2026-12-01' },
];

/** Solubility products from the USGS WATEQ4F data (A9.31): MₐXᵦ(s) ⇌ a M + b X, Ksp = 10^(log K) as written in the file
 *  (for brucite the file writes the reaction with H⁺, so pKsp = 2 × 14.00 − 16.84 with the file's own log Kw = −14). */
const salt = (id, formula, [cation, cz, a], [anion, az, b], record, pKsp, crossCheck, status, limitations) => ({
  id, formula, equilibrium: `${formula}(s) ⇌ ${a > 1 ? a + ' ' : ''}${cation}(aq) + ${b > 1 ? b + ' ' : ''}${anion}(aq)`,
  cation: { name: cation, charge: cz, nu: a }, anion: { name: anion, charge: az, nu: b }, pKsp, status,
  sources: [{ source: 'WQ4F', ...record }, ...crossCheck],
  limitations: `Thermodynamic Ksp (activities, I → 0) for the pure solid. ${limitations}`, verified: '2026-12-01',
});
export const SALTS = [
  salt('AgCl', 'AgCl', ['Ag⁺', 1, 1], ['Cl⁻', -1, 1], { location: 'phase Cerargyrite (#439): AgCl = Ag+ + Cl-, log_k −9.75', logK: -9.75 }, 9.75, [{ source: 'CODATA', value: 9.748 }], 'evaluated', 'In excess chloride, AgCl₂⁻ forms and raises the real solubility (not modelled).'),
  salt('AgBr', 'AgBr', ['Ag⁺', 1, 1], ['Br⁻', -1, 1], { location: 'phase Bromyrite (#438): AgBr = Ag+ + Br-, log_k −12.27', logK: -12.27 }, 12.27, [], 'single source', 'No independent cross-check was opened.'),
  salt('AgI', 'AgI', ['Ag⁺', 1, 1], ['I⁻', -1, 1], { location: 'phase Iodyrite (#442): AgI = Ag+ + I-, log_k −16.07', logK: -16.07 }, 16.07, [], 'single source', 'No independent cross-check was opened.'),
  salt('Ag2CO3', 'Ag₂CO₃', ['Ag⁺', 1, 2], ['CO₃²⁻', -2, 1], { location: 'phase Ag2CO3 (#440): Ag2CO3 = 2 Ag+ + CO3-2, log_k −11.07', logK: -11.07 }, 11.07, [], 'single source', 'Used ONLY for idealized stoichiometric comparisons (lesson 6.10). Carbonate reacts with water (CO₃²⁻ + H₂O ⇌ HCO₃⁻ + OH⁻, Kb = Kw ÷ Ka₂ ≈ 2 × 10⁻⁴), so in a real saturated solution most of the dissolved carbonate is HCO₃⁻ and the real solubility is several times the ideal value from 4s³; the ideal model ignores this.'),
  salt('BaSO4', 'BaSO₄', ['Ba²⁺', 2, 1], ['SO₄²⁻', -2, 1], { location: 'phase Barite (#144): BaSO4 = Ba+2 + SO4-2, log_k −9.97', logK: -9.97 }, 9.97, [], 'single source', 'No independent cross-check was opened.'),
  salt('MgOH2', 'Mg(OH)₂', ['Mg²⁺', 2, 1], ['OH⁻', -1, 2], { location: 'phase Brucite (#19): Mg(OH)2 + 2 H+ = Mg+2 + 2 H2O, log_k 16.84; species OH⁻ (#152): H2O = OH- + H+, log_k −14', logK: 16.84, how: 'pKsp = 2 × 14.00 − 16.84 = 11.16' }, 11.16, [], 'single source', 'Brucite. MgOH⁺ formation is not modelled (WATEQ4F gives log K −11.44 for Mg²⁺ + H₂O ⇌ MgOH⁺ + H⁺: under 1 % of the magnesium near pH 9).'),
  salt('PbI2', 'PbI₂', ['Pb²⁺', 2, 1], ['I⁻', -1, 2], { location: 'phase PbI2 (#467): PbI2 = Pb+2 + 2 I-, log_k −8.07', logK: -8.07 }, 8.07, [], 'single source', 'Lead–iodide complexes (PbI⁺, log K 1.94 in the same file) are not modelled; in a saturated solution they are not negligible.'),
];

/** Indicator colour-change ranges. No IUPAC or NIST source for these exists that could be opened; they are conventional
 *  and approximate, and published tables differ by a few tenths. Use them as ranges, never as precise constants. */
export const INDICATORS = [
  { id: 'phenolphthalein', name: 'phenolphthalein', range: [8.2, 10.0], colors: ['colorless', 'pink'], variants: [[8.0, 9.6]] },
  { id: 'methylOrange', name: 'methyl orange', range: [3.1, 4.4], colors: ['red', 'yellow'], variants: [[3.2, 4.4]] },
  { id: 'bromothymolBlue', name: 'bromothymol blue', range: [6.0, 7.6], colors: ['yellow', 'blue'], variants: [] },
  { id: 'methylRed', name: 'methyl red', range: [4.8, 6.0], colors: ['red', 'yellow'], variants: [[4.4, 6.2]] },
  { id: 'thymolBlueAcid', name: 'thymol blue (first change)', range: [1.2, 2.8], colors: ['red', 'yellow'], variants: [] },
  { id: 'thymolBlueBase', name: 'thymol blue (second change)', range: [8.0, 9.6], colors: ['yellow', 'blue'], variants: [] },
].map(x => ({ ...x, status: 'conventional', source: 'LT', verified: VERIFIED, limitations: 'Approximate visual transition range; tables differ. Phenolphthalein 8.2–10.0 matches lesson 1.12.' }));

/** Solubility limits for sparingly soluble strong bases (Phase S2.2, decision D5), used to keep lesson 6.1 and model M6.1
 *  below saturation. Only calcium hydroxide has a verified source; Ba(OH)₂ and Sr(OH)₂ have none in the register, so the
 *  book does not offer them at chosen concentrations. Valid at 25 °C ONLY: no temperature-specific limit is entered. */
export const BASE_SOLUBILITY = [
  { id: 'portlandite', formula: 'Ca(OH)₂', equilibrium: 'Ca(OH)₂(s) ⇌ Ca²⁺(aq) + 2 OH⁻(aq)', T: 298.15, pKsp: 5.2, status: 'single source',
    sources: [{ source: 'WQ4F', location: 'Portlandite: Ca(OH)₂ + 2 H⁺ = Ca²⁺ + 2 H₂O, log_k 22.8 (delta_h −31 kcal); the same file gives log K = −14 for H₂O = OH⁻ + H⁺', how: 'pKsp = 2 × 14 − 22.8 = 5.2 (log_k given to one decimal place, so ±0.05 in pKsp from rounding alone)' }],
    idealSaturation: 'Ksp = [Ca²⁺][OH⁻]² = 4s³ for pure water, so s = (Ksp ÷ 4)^(1/3), about 0.0116 mol/L',
    limitations: 'The ideal estimate is a LOWER bound on the real solubility: activity coefficients below 1 and the ion pair CaOH⁺ both let more dissolve. 25 °C only; the solubility of Ca(OH)₂ falls as the temperature rises, so this limit must not be applied at other temperatures.',
    verified: '2026-11-19' },
];
/** The ideal saturated concentration (mol/L) of a M(OH)₂ base in pure water at 25 °C, s = (Ksp/4)^(1/3); a lower bound. */
export const idealSaturation = id => { const b = BASE_SOLUBILITY.find(x => x.id === id); if (!b) throw new RangeError(`No solubility entry for ${id}`); return Math.cbrt(10 ** -b.pKsp / 4); };

/** Acids used only for structure–acidity comparisons in lesson 6.6 (Phase S2.4, D3(b)). Kept OUT of ACIDS on purpose, so the
 *  M6.2 ladder and lesson 6.2's table are unchanged. PHREEQC/WATEQ4F conventions: log K at 25 °C, molal activities
 *  extrapolated to I = 0, read from the file on 2026-11-19 (SHA-256 15a0ad8a…). */
export const STRUCTURE_ACIDS = [
  { id: 'hydrogensulfide', name: 'hydrogen sulfide', formula: 'H₂S', equilibrium: 'H₂S ⇌ H⁺ + HS⁻', charge: 0, pKa: [6.994], status: 'single source',
    sources: [{ source: 'WQ4F', location: 'species HS⁻ (#91): H2S = HS- + H+, log_k −6.994 (delta_h 5.3 kcal; -analytical 11.17 −0.02386 −3279)' }],
    uncertainty: 'The source is internally inconsistent: its -analytical expression for the same reaction gives log K = −6.942 at 298.15 K, 0.05 from log_k. Quoted in lessons only as "about 7.0".',
    limitations: 'First step only. The second step (HS⁻ ⇌ S²⁻ + H⁺) is not entered: its value is disputed in the literature.', verified: '2026-11-19' },
];
/** First hydrolysis of hydrated metal ions (Phase S2.4, D3(b)), for the College part of lesson 6.5 ONLY as evidence that
 *  these ions are acidic. Never used to calculate a pH: further hydrolysis steps, polynuclear species, hydroxide
 *  precipitation and activity effects are not represented. Written as in the source, M³⁺ + H₂O ⇌ MOH²⁺ + H⁺; the same
 *  equilibrium as M(H₂O)₆³⁺ ⇌ M(H₂O)₅(OH)²⁺ + H⁺ with water of hydration not shown, so pKa = −log K. */
export const METAL_HYDROLYSIS = [
  { id: 'aluminium', ion: 'Al³⁺', aqua: 'Al(H₂O)₆³⁺', equilibrium: 'Al³⁺ + H₂O ⇌ AlOH²⁺ + H⁺', pKa: 5.0, status: 'single source',
    sources: [{ source: 'WQ4F', location: 'species AlOH⁺² (#80): Al+3 + H2O = AlOH+2 + H+, log_k −5 (-analytical −38.253 0 −656.27 14.327 0, which gives −5.003 at 298.15 K)' }],
    uncertainty: 'Given as −5 (no decimals); the analytical expression agrees (−5.003). No uncertainty stated by the source.', limitations: 'First step only; not used for pH.', verified: '2026-11-19' },
  { id: 'iron3', ion: 'Fe³⁺', aqua: 'Fe(H₂O)₆³⁺', equilibrium: 'Fe³⁺ + H₂O ⇌ FeOH²⁺ + H⁺', pKa: 2.19, status: 'single source',
    sources: [{ source: 'WQ4F', location: 'species FeOH⁺² (#1): Fe+3 + H2O = FeOH+2 + H+, log_k −2.19 (delta_h 10.4 kcal; no analytical expression)' }],
    uncertainty: 'No uncertainty stated by the source; no independent check opened.', limitations: 'First step only; not used for pH.', verified: '2026-11-19' },
];
/** Evaluates a PHREEQC -analytical expression A1 + A2·T + A3/T + A4·log₁₀T + A5/T² at temperature T (K). */
export const phreeqcLogK = ([a1, a2, a3, a4, a5], T = 298.15) => a1 + a2 * T + a3 / T + a4 * Math.log10(T) + a5 / (T * T);

/** Thermochemistry for Part 7 (owner-authorized Route B, 2026-12-02): S°, ΔfH° and ΔfG° at 298.15 K from ONE source, NASA
 *  CEA release v3.3.4, file data/thermo.inp (SHA-256 fa7746572952d74e249e818a82a35c113829742fb421a308e167185528884363),
 *  documented in NASA/TP-2002-211556 (McBride, Zehe and Gordon, 2002). Method, per species:
 *  • ΔfH°(298.15 K) is the value written in the record (J/mol in the file).
 *  • S°(298.15 K) is the record's 9-coefficient polynomial, S°/R = −a1/(2T²) − a2/T + a3 ln T + a4 T + a5 T²/2 + a6 T³/3
 *    + a7 T⁴/4 + b2, evaluated with NASA's R = 8.314510 J/(mol·K) (the report's appendix A; used ONLY for this polynomial).
 *    The report's fits are constrained to be exact at 298.15 K, and its tables B1 (gases) and B2 (condensed) tabulate the
 *    298.15 K values; every value below matches that table to its last digit (0.001), so the TABULATED value is used.
 *    Where the 2021 file update moved an interval's lower limit to 300 K, the evaluation 1.85 K below the limit is stated in
 *    the entry; it reproduces the tabulated value. An inverted interval (Ca(a): 300–298.15 K) is never evaluated.
 *  • ΔfG° = ΔfH° − T(S° − Σ S° of the reference elements), with every S° from the same table, rounded to 0.01 kJ/mol.
 *  • Displayed values (dfH, S, dfG) are rounded to 0.01; the book's keys are calculated from them. Two tabulated values lie
 *    exactly halfway (S° of Mg(s) 32.535, ΔfH° of CO(g) −110.535) and are shown to 0.001 instead.
 *  Standard state (the report, p. 10): ideal gas at 1 bar; pure condensed phases at 1 atm (the difference from 1 bar is
 *  V·Δp, under 0.1 J/mol for these solids and liquids (ethanol, the largest molar volume, 0.08 J/mol), far below 0.01 kJ/mol). No aqueous species: CEA has none
 *  (its H⁺, Na⁺, Cl⁻ records are gas-phase ions). Not in this register: C(diamond) (no CEA record), aqueous ions,
 *  NH₄NO₃(s), CaCl₂(s), KNO₃(s). Checked by test/part7-cea.test.mjs. */
export const THERMO_CEA_STANDARD = Object.freeze({ T: 298.15, p: 'gases 1 bar; pure solids and liquids 1 atm (NASA/TP-2002-211556, p. 10)', units: { S: 'J/(mol·K)', dfH: 'kJ/mol', dfG: 'kJ/mol' }, source: 'CEA334', R_NASA: 8.314510, shown: 'rounded to 0.01 from NASA’s tabulated values (S° of Mg(s) and ΔfH° of CO(g) to 0.001)' });
export const THERMO_CEA = [
  { id: 'H2(g)', formula: 'H₂(g)', phase: 'gas', state: 'g', comp: {'H': 2}, reference: true, dfH: 0, dfG: 0, S: 130.68, shown: { dfH: '0', dfG: '0', S: '130.68' }, tabulated: { dfH: 0.000, S: 130.681, where: 'NASA/TP-2002-211556 table B1: ΔfH° 0.000 kJ/mol, S° 130.681 J/(mol·K)' }, fileS: 130.681, source: { source: 'CEA334', location: 'record H2 (reference-date code tpis78), in range (200–1000 K)' } },
  { id: 'O2(g)', formula: 'O₂(g)', phase: 'gas', state: 'g', comp: {'O': 2}, reference: true, dfH: 0, dfG: 0, S: 205.15, shown: { dfH: '0', dfG: '0', S: '205.15' }, tabulated: { dfH: 0.000, S: 205.149, where: 'NASA/TP-2002-211556 table B1: ΔfH° 0.000 kJ/mol, S° 205.149 J/(mol·K)' }, fileS: 205.1495, source: { source: 'CEA334', location: 'record O2 (reference-date code tpis89), in range (200–1000 K)' } },
  { id: 'N2(g)', formula: 'N₂(g)', phase: 'gas', state: 'g', comp: {'N': 2}, reference: true, dfH: 0, dfG: 0, S: 191.61, shown: { dfH: '0', dfG: '0', S: '191.61' }, tabulated: { dfH: 0.000, S: 191.610, where: 'NASA/TP-2002-211556 table B1: ΔfH° 0.000 kJ/mol, S° 191.610 J/(mol·K)' }, fileS: 191.6097, source: { source: 'CEA334', location: 'record N2 (reference-date code tpis78), in range (200–1000 K)' } },
  { id: 'F2(g)', formula: 'F₂(g)', phase: 'gas', state: 'g', comp: {'F': 2}, reference: true, dfH: 0, dfG: 0, S: 202.79, shown: { dfH: '0', dfG: '0', S: '202.79' }, tabulated: { dfH: 0.000, S: 202.792, where: 'NASA/TP-2002-211556 table B1: ΔfH° 0.000 kJ/mol, S° 202.792 J/(mol·K)' }, fileS: 202.7924, source: { source: 'CEA334', location: 'record F2 (reference-date code tpis89), below range: the interval starts at 300 K (the 2021 file update); the polynomial for 300–1000 K is evaluated at 298.15 K, 1.85 K below it' } },
  { id: 'Cl2(g)', formula: 'Cl₂(g)', phase: 'gas', state: 'g', comp: {'Cl': 2}, reference: true, dfH: 0, dfG: 0, S: 223.08, shown: { dfH: '0', dfG: '0', S: '223.08' }, tabulated: { dfH: 0.000, S: 223.082, where: 'NASA/TP-2002-211556 table B1: ΔfH° 0.000 kJ/mol, S° 223.082 J/(mol·K)' }, fileS: 223.0818, source: { source: 'CEA334', location: 'record CL2 (reference-date code tpis89), below range: the interval starts at 300 K (the 2021 file update); the polynomial for 300–1000 K is evaluated at 298.15 K, 1.85 K below it' } },
  { id: 'Br2(l)', formula: 'Br₂(l)', phase: 'liquid', state: 'l', comp: {'Br': 2}, reference: true, dfH: 0, dfG: 0, S: 152.21, shown: { dfH: '0', dfG: '0', S: '152.21' }, tabulated: { dfH: 0.000, S: 152.210, where: 'NASA/TP-2002-211556 table B2: ΔfH° 0.000 kJ/mol, S° 152.210 J/(mol·K)' }, fileS: 152.21, source: { source: 'CEA334', location: 'record Br2(L) (reference-date code g 8/01), in range (265.9–332.503 K)' } },
  { id: 'Br2(g)', formula: 'Br₂(g)', phase: 'gas', state: 'g', comp: {'Br': 2}, reference: false, dfH: 30.91, dfG: 3.1, S: 245.47, shown: { dfH: '30.91', dfG: '3.10', S: '245.47' }, tabulated: { dfH: 30.910, S: 245.469, where: 'NASA/TP-2002-211556 table B1: ΔfH° 30.910 kJ/mol, S° 245.469 J/(mol·K)' }, fileS: 245.469, source: { source: 'CEA334', location: 'record Br2 (reference-date code tpis89), below range: the interval starts at 300 K (the 2021 file update); the polynomial for 300–1000 K is evaluated at 298.15 K, 1.85 K below it' } },
  { id: 'I2(s)', formula: 'I₂(s)', phase: 'crystal', state: 's', comp: {'I': 2}, reference: true, dfH: 0, dfG: 0, S: 116.14, shown: { dfH: '0', dfG: '0', S: '116.14' }, tabulated: { dfH: 0.000, S: 116.139, where: 'NASA/TP-2002-211556 table B2: ΔfH° 0.000 kJ/mol, S° 116.139 J/(mol·K)' }, fileS: 116.139, source: { source: 'CEA334', location: 'record I2(cr) (reference-date code tpis89), below range: the interval starts at 300 K (the 2021 file update); the polynomial for 300–386.75 K is evaluated at 298.15 K, 1.85 K below it' } },
  { id: 'I2(g)', formula: 'I₂(g)', phase: 'gas', state: 'g', comp: {'I': 2}, reference: false, dfH: 62.42, dfG: 19.32, S: 260.69, shown: { dfH: '62.42', dfG: '19.32', S: '260.69' }, tabulated: { dfH: 62.420, S: 260.687, where: 'NASA/TP-2002-211556 table B1: ΔfH° 62.420 kJ/mol, S° 260.687 J/(mol·K)' }, fileS: 260.6871, source: { source: 'CEA334', location: 'record I2 (reference-date code tpis89), below range: the interval starts at 300 K (the 2021 file update); the polynomial for 300–1000 K is evaluated at 298.15 K, 1.85 K below it' } },
  { id: 'C(graphite)', formula: 'C (graphite)(s)', phase: 'crystal (graphite)', state: 's', comp: {'C': 1}, reference: true, dfH: 0, dfG: 0, S: 5.73, shown: { dfH: '0', dfG: '0', S: '5.73' }, tabulated: { dfH: 0.000, S: 5.734, where: 'NASA/TP-2002-211556 table B2: ΔfH° 0.000 kJ/mol, S° 5.734 J/(mol·K)' }, fileS: 5.734, source: { source: 'CEA334', location: 'record C(gr) (reference-date code n 4/83), below range: the interval starts at 300 K (the 2021 file update); the polynomial for 300–600 K is evaluated at 298.15 K, 1.85 K below it' } },
  { id: 'S(rhombic)', formula: 'S (rhombic)(s)', phase: 'crystal (rhombic)', state: 's', comp: {'S': 1}, reference: true, dfH: 0, dfG: 0, S: 32.07, shown: { dfH: '0', dfG: '0', S: '32.07' }, tabulated: { dfH: 0.000, S: 32.070, where: 'NASA/TP-2002-211556 table B2: ΔfH° 0.000 kJ/mol, S° 32.070 J/(mol·K)' }, fileS: 32.07, source: { source: 'CEA334', location: 'record S(a) (reference-date code tpis89), below range: the interval starts at 300 K (the 2021 file update); the polynomial for 300–368.3 K is evaluated at 298.15 K, 1.85 K below it' } },
  { id: 'P(white)', formula: 'P (white)(s)', phase: 'crystal (white)', state: 's', comp: {'P': 1}, reference: true, dfH: 0, dfG: 0, S: 41.09, shown: { dfH: '0', dfG: '0', S: '41.09' }, tabulated: { dfH: 0.000, S: 41.090, where: 'NASA/TP-2002-211556 table B2: ΔfH° 0.000 kJ/mol, S° 41.090 J/(mol·K)' }, fileS: 41.09, source: { source: 'CEA334', location: 'record P(cr) (reference-date code tpis89), in range (195.4–317.3 K)' } },
  { id: 'Na(s)', formula: 'Na(s)', phase: 'crystal', state: 's', comp: {'Na': 1}, reference: true, dfH: 0, dfG: 0, S: 51.3, shown: { dfH: '0', dfG: '0', S: '51.30' }, tabulated: { dfH: 0.000, S: 51.300, where: 'NASA/TP-2002-211556 table B2: ΔfH° 0.000 kJ/mol, S° 51.300 J/(mol·K)' }, fileS: 51.3, source: { source: 'CEA334', location: 'record Na(cr) (reference-date code coda89), below range: the interval starts at 300 K (the 2021 file update); the polynomial for 300–371.01 K is evaluated at 298.15 K, 1.85 K below it' } },
  { id: 'Mg(s)', formula: 'Mg(s)', phase: 'crystal', state: 's', comp: {'Mg': 1}, reference: true, dfH: 0, dfG: 0, S: 32.535, shown: { dfH: '0', dfG: '0', S: '32.535' }, tabulated: { dfH: 0.000, S: 32.535, where: 'NASA/TP-2002-211556 table B2: ΔfH° 0.000 kJ/mol, S° 32.535 J/(mol·K)' }, fileS: 32.5351, source: { source: 'CEA334', location: 'record Mg(cr) (reference-date code srd 93), in range (100–298.15 K)' } },
  { id: 'Al(s)', formula: 'Al(s)', phase: 'crystal', state: 's', comp: {'Al': 1}, reference: true, dfH: 0, dfG: 0, S: 28.3, shown: { dfH: '0', dfG: '0', S: '28.30' }, tabulated: { dfH: 0.000, S: 28.300, where: 'NASA/TP-2002-211556 table B2: ΔfH° 0.000 kJ/mol, S° 28.300 J/(mol·K)' }, fileS: 28.3, source: { source: 'CEA334', location: 'record AL(cr) (reference-date code coda89), below range: the interval starts at 300 K (the 2021 file update); the polynomial for 300–933.61 K is evaluated at 298.15 K, 1.85 K below it' } },
  { id: 'Ca(s)', formula: 'Ca(s)', phase: 'crystal (α)', state: 's', comp: {'Ca': 1}, reference: true, dfH: 0, dfG: 0, S: 42.54, shown: { dfH: '0', dfG: '0', S: '42.54' }, tabulated: { dfH: 0.000, S: 42.536, where: 'NASA/TP-2002-211556 table B2: ΔfH° 0.000 kJ/mol, S° 42.536 J/(mol·K)' }, fileS: 42.5365, source: { source: 'CEA334', location: 'record Ca(a) (reference-date code srd 93), in range (298.15–716 K); its first interval is written 300–298.15 K (inverted) and is never evaluated' } },
  { id: 'Fe(s)', formula: 'Fe(s)', phase: 'crystal', state: 's', comp: {'Fe': 1}, reference: true, dfH: 0, dfG: 0, S: 27.32, shown: { dfH: '0', dfG: '0', S: '27.32' }, tabulated: { dfH: 0.000, S: 27.321, where: 'NASA/TP-2002-211556 table B2: ΔfH° 0.000 kJ/mol, S° 27.321 J/(mol·K)' }, fileS: 27.321, source: { source: 'CEA334', location: 'record Fe(a) (reference-date code j 3/78), below range: the interval starts at 300 K (the 2021 file update); the polynomial for 300–500 K is evaluated at 298.15 K, 1.85 K below it; the file has two Fe(a) records, below and above the magnetic transition; the lower one is used' } },
  { id: 'H2O(l)', formula: 'H₂O(l)', phase: 'liquid', state: 'l', comp: {'H': 2, 'O': 1}, reference: false, dfH: -285.83, dfG: -237.14, S: 69.94, shown: { dfH: '−285.83', dfG: '−237.14', S: '69.94' }, tabulated: { dfH: -285.830, S: 69.942, where: 'NASA/TP-2002-211556 table B2: ΔfH° -285.830 kJ/mol, S° 69.942 J/(mol·K)' }, fileS: 69.9422, source: { source: 'CEA334', location: 'record H2O(L) (reference-date code g 8/01), in range (273.15–373.15 K)' } },
  { id: 'H2O(g)', formula: 'H₂O(g)', phase: 'gas', state: 'g', comp: {'H': 2, 'O': 1}, reference: false, dfH: -241.83, dfG: -228.58, S: 188.83, shown: { dfH: '−241.83', dfG: '−228.58', S: '188.83' }, tabulated: { dfH: -241.826, S: 188.829, where: 'NASA/TP-2002-211556 table B1: ΔfH° -241.826 kJ/mol, S° 188.829 J/(mol·K)' }, fileS: 188.8291, source: { source: 'CEA334', location: 'record H2O (reference-date code g 8/89), in range (200–1000 K)' } },
  { id: 'H2O2(l)', formula: 'H₂O₂(l)', phase: 'liquid', state: 'l', comp: {'H': 2, 'O': 2}, reference: false, dfH: -187.78, dfG: -120.33, S: 109.6, shown: { dfH: '−187.78', dfG: '−120.33', S: '109.60' }, tabulated: { dfH: -187.780, S: 109.602, where: 'NASA/TP-2002-211556 table B2: ΔfH° -187.780 kJ/mol, S° 109.602 J/(mol·K)' }, fileS: 109.602, source: { source: 'CEA334', location: 'record H2O2(L) (reference-date code tpis89), in range (272.74–6000 K)' } },
  { id: 'O3(g)', formula: 'O₃(g)', phase: 'gas', state: 'g', comp: {'O': 3}, reference: false, dfH: 141.8, dfG: 162.29, S: 239.01, shown: { dfH: '141.80', dfG: '162.29', S: '239.01' }, tabulated: { dfH: 141.800, S: 239.010, where: 'NASA/TP-2002-211556 table B1: ΔfH° 141.800 kJ/mol, S° 239.010 J/(mol·K)' }, fileS: 239.0103, source: { source: 'CEA334', location: 'record O3 (reference-date code g 8/01), below range: the interval starts at 300 K (the 2021 file update); the polynomial for 300–1000 K is evaluated at 298.15 K, 1.85 K below it' } },
  { id: 'HCl(g)', formula: 'HCl(g)', phase: 'gas', state: 'g', comp: {'H': 1, 'Cl': 1}, reference: false, dfH: -92.31, dfG: -95.3, S: 186.9, shown: { dfH: '−92.31', dfG: '−95.30', S: '186.90' }, tabulated: { dfH: -92.310, S: 186.903, where: 'NASA/TP-2002-211556 table B1: ΔfH° -92.310 kJ/mol, S° 186.903 J/(mol·K)' }, fileS: 186.9034, source: { source: 'CEA334', location: 'record HCL (reference-date code tpis89), below range: the interval starts at 300 K (the 2021 file update); the polynomial for 300–1000 K is evaluated at 298.15 K, 1.85 K below it' } },
  { id: 'HBr(g)', formula: 'HBr(g)', phase: 'gas', state: 'g', comp: {'H': 1, 'Br': 1}, reference: false, dfH: -36.29, dfG: -53.36, S: 198.7, shown: { dfH: '−36.29', dfG: '−53.36', S: '198.70' }, tabulated: { dfH: -36.290, S: 198.700, where: 'NASA/TP-2002-211556 table B1: ΔfH° -36.290 kJ/mol, S° 198.700 J/(mol·K)' }, fileS: 198.7004, source: { source: 'CEA334', location: 'record HBr (reference-date code tpis89), below range: the interval starts at 300 K (the 2021 file update); the polynomial for 300–1000 K is evaluated at 298.15 K, 1.85 K below it' } },
  { id: 'HI(g)', formula: 'HI(g)', phase: 'gas', state: 'g', comp: {'H': 1, 'I': 1}, reference: false, dfH: 26.36, dfG: 1.56, S: 206.59, shown: { dfH: '26.36', dfG: '1.56', S: '206.59' }, tabulated: { dfH: 26.359, S: 206.592, where: 'NASA/TP-2002-211556 table B1: ΔfH° 26.359 kJ/mol, S° 206.592 J/(mol·K)' }, fileS: 206.5921, source: { source: 'CEA334', location: 'record HI (reference-date code j 9/61), below range: the interval starts at 300 K (the 2021 file update); the polynomial for 300–1000 K is evaluated at 298.15 K, 1.85 K below it' } },
  { id: 'H2S(g)', formula: 'H₂S(g)', phase: 'gas', state: 'g', comp: {'H': 2, 'S': 1}, reference: false, dfH: -20.6, dfG: -33.44, S: 205.82, shown: { dfH: '−20.60', dfG: '−33.44', S: '205.82' }, tabulated: { dfH: -20.600, S: 205.816, where: 'NASA/TP-2002-211556 table B1: ΔfH° -20.600 kJ/mol, S° 205.816 J/(mol·K)' }, fileS: 205.8162, source: { source: 'CEA334', location: 'record H2S (reference-date code g 4/01), below range: the interval starts at 300 K (the 2021 file update); the polynomial for 300–1000 K is evaluated at 298.15 K, 1.85 K below it' } },
  { id: 'CO(g)', formula: 'CO(g)', phase: 'gas', state: 'g', comp: {'C': 1, 'O': 1}, reference: false, dfH: -110.535, dfG: -137.18, S: 197.66, shown: { dfH: '−110.535', dfG: '−137.18', S: '197.66' }, tabulated: { dfH: -110.535, S: 197.660, where: 'NASA/TP-2002-211556 table B1: ΔfH° -110.535 kJ/mol, S° 197.660 J/(mol·K)' }, fileS: 197.6598, source: { source: 'CEA334', location: 'record CO (reference-date code tpis79), in range (200–1000 K)' } },
  { id: 'CO2(g)', formula: 'CO₂(g)', phase: 'gas', state: 'g', comp: {'C': 1, 'O': 2}, reference: false, dfH: -393.51, dfG: -394.38, S: 213.79, shown: { dfH: '−393.51', dfG: '−394.38', S: '213.79' }, tabulated: { dfH: -393.510, S: 213.787, where: 'NASA/TP-2002-211556 table B1: ΔfH° -393.510 kJ/mol, S° 213.787 J/(mol·K)' }, fileS: 213.7874, source: { source: 'CEA334', location: 'record CO2 (reference-date code g 9/99), in range (200–1000 K)' } },
  { id: 'CH4(g)', formula: 'CH₄(g)', phase: 'gas', state: 'g', comp: {'C': 1, 'H': 4}, reference: false, dfH: -74.6, dfG: -50.53, S: 186.37, shown: { dfH: '−74.60', dfG: '−50.53', S: '186.37' }, tabulated: { dfH: -74.600, S: 186.371, where: 'NASA/TP-2002-211556 table B1: ΔfH° -74.600 kJ/mol, S° 186.371 J/(mol·K)' }, fileS: 186.3711, source: { source: 'CEA334', location: 'record CH4 (reference-date code g 8/99), in range (200–1000 K)' } },
  { id: 'CH3OH(l)', formula: 'CH₃OH(l)', phase: 'liquid', state: 'l', comp: {'C': 1, 'H': 4, 'O': 1}, reference: false, dfH: -238.91, dfG: -166.64, S: 127.27, shown: { dfH: '−238.91', dfG: '−166.64', S: '127.27' }, tabulated: { dfH: -238.910, S: 127.270, where: 'NASA/TP-2002-211556 table B2: ΔfH° -238.910 kJ/mol, S° 127.270 J/(mol·K)' }, fileS: 127.27, source: { source: 'CEA334', location: 'record CH3OH(L) (reference-date code n12/84), in range (175.61–390 K)' } },
  { id: 'C2H5OH(l)', formula: 'C₂H₅OH(l)', phase: 'liquid', state: 'l', comp: {'C': 2, 'H': 6, 'O': 1}, reference: false, dfH: -277.51, dfG: -174.35, S: 160.1, shown: { dfH: '−277.51', dfG: '−174.35', S: '160.10' }, tabulated: { dfH: -277.510, S: 160.100, where: 'NASA/TP-2002-211556 table B2: ΔfH° -277.510 kJ/mol, S° 160.100 J/(mol·K)' }, fileS: 160.1, source: { source: 'CEA334', location: 'record C2H5OH(L) (reference-date code n12/84), in range (159–390 K)' } },
  { id: 'NH3(g)', formula: 'NH₃(g)', phase: 'gas', state: 'g', comp: {'N': 1, 'H': 3}, reference: false, dfH: -45.94, dfG: -16.41, S: 192.77, shown: { dfH: '−45.94', dfG: '−16.41', S: '192.77' }, tabulated: { dfH: -45.940, S: 192.770, where: 'NASA/TP-2002-211556 table B1: ΔfH° -45.940 kJ/mol, S° 192.770 J/(mol·K)' }, fileS: 192.7703, source: { source: 'CEA334', location: 'record NH3 (reference-date code tpis89), in range (200–1000 K)' } },
  { id: 'NO(g)', formula: 'NO(g)', phase: 'gas', state: 'g', comp: {'N': 1, 'O': 1}, reference: false, dfH: 91.27, dfG: 87.58, S: 210.75, shown: { dfH: '91.27', dfG: '87.58', S: '210.75' }, tabulated: { dfH: 91.271, S: 210.748, where: 'NASA/TP-2002-211556 table B1: ΔfH° 91.271 kJ/mol, S° 210.748 J/(mol·K)' }, fileS: 210.748, source: { source: 'CEA334', location: 'record NO (reference-date code tpis89), in range (200–1000 K)' } },
  { id: 'NO2(g)', formula: 'NO₂(g)', phase: 'gas', state: 'g', comp: {'N': 1, 'O': 2}, reference: false, dfH: 34.19, dfG: 52.32, S: 240.17, shown: { dfH: '34.19', dfG: '52.32', S: '240.17' }, tabulated: { dfH: 34.193, S: 240.171, where: 'NASA/TP-2002-211556 table B1: ΔfH° 34.193 kJ/mol, S° 240.171 J/(mol·K)' }, fileS: 240.171, source: { source: 'CEA334', location: 'record NO2 (reference-date code g 4/99), below range: the interval starts at 300 K (the 2021 file update); the polynomial for 300–1000 K is evaluated at 298.15 K, 1.85 K below it' } },
  { id: 'N2O(g)', formula: 'N₂O(g)', phase: 'gas', state: 'g', comp: {'N': 2, 'O': 1}, reference: false, dfH: 81.6, dfG: 103.72, S: 220.01, shown: { dfH: '81.60', dfG: '103.72', S: '220.01' }, tabulated: { dfH: 81.600, S: 220.010, where: 'NASA/TP-2002-211556 table B1: ΔfH° 81.600 kJ/mol, S° 220.010 J/(mol·K)' }, fileS: 220.0097, source: { source: 'CEA334', location: 'record N2O (reference-date code g 4/99), below range: the interval starts at 300 K (the 2021 file update); the polynomial for 300–1000 K is evaluated at 298.15 K, 1.85 K below it' } },
  { id: 'N2O4(g)', formula: 'N₂O₄(g)', phase: 'gas', state: 'g', comp: {'N': 2, 'O': 4}, reference: false, dfH: 11.11, dfG: 99.8, S: 304.45, shown: { dfH: '11.11', dfG: '99.80', S: '304.45' }, tabulated: { dfH: 11.111, S: 304.451, where: 'NASA/TP-2002-211556 table B1: ΔfH° 11.111 kJ/mol, S° 304.451 J/(mol·K)' }, fileS: 304.4507, source: { source: 'CEA334', location: 'record N2O4 (reference-date code tpis89), below range: the interval starts at 300 K (the 2021 file update); the polynomial for 300–1000 K is evaluated at 298.15 K, 1.85 K below it' } },
  { id: 'SO2(g)', formula: 'SO₂(g)', phase: 'gas', state: 'g', comp: {'S': 1, 'O': 2}, reference: false, dfH: -296.81, dfG: -300.09, S: 248.22, shown: { dfH: '−296.81', dfG: '−300.09', S: '248.22' }, tabulated: { dfH: -296.810, S: 248.222, where: 'NASA/TP-2002-211556 table B1: ΔfH° -296.810 kJ/mol, S° 248.222 J/(mol·K)' }, fileS: 248.2218, source: { source: 'CEA334', location: 'record SO2 (reference-date code tpis89), below range: the interval starts at 300 K (the 2021 file update); the polynomial for 300–1000 K is evaluated at 298.15 K, 1.85 K below it' } },
  { id: 'SO3(g)', formula: 'SO₃(g)', phase: 'gas', state: 'g', comp: {'S': 1, 'O': 3}, reference: false, dfH: -395.9, dfG: -371.08, S: 256.55, shown: { dfH: '−395.90', dfG: '−371.08', S: '256.55' }, tabulated: { dfH: -395.900, S: 256.547, where: 'NASA/TP-2002-211556 table B1: ΔfH° -395.900 kJ/mol, S° 256.547 J/(mol·K)' }, fileS: 256.5468, source: { source: 'CEA334', location: 'record SO3 (reference-date code tpis89), below range: the interval starts at 300 K (the 2021 file update); the polynomial for 300–1000 K is evaluated at 298.15 K, 1.85 K below it' } },
  { id: 'PCl5(g)', formula: 'PCl₅(g)', phase: 'gas', state: 'g', comp: {'P': 1, 'Cl': 5}, reference: false, dfH: -376, dfG: -306.95, S: 367.21, shown: { dfH: '−376.00', dfG: '−306.95', S: '367.21' }, tabulated: { dfH: -376.000, S: 367.209, where: 'NASA/TP-2002-211556 table B1: ΔfH° -376.000 kJ/mol, S° 367.209 J/(mol·K)' }, fileS: 367.2085, source: { source: 'CEA334', location: 'record PCL5 (reference-date code tpis89), below range: the interval starts at 300 K (the 2021 file update); the polynomial for 300–1000 K is evaluated at 298.15 K, 1.85 K below it' } },
  { id: 'NaCl(s)', formula: 'NaCl(s)', phase: 'crystal', state: 's', comp: {'Na': 1, 'Cl': 1}, reference: false, dfH: -411.26, dfG: -384.22, S: 72.15, shown: { dfH: '−411.26', dfG: '−384.22', S: '72.15' }, tabulated: { dfH: -411.260, S: 72.150, where: 'NASA/TP-2002-211556 table B2: ΔfH° -411.260 kJ/mol, S° 72.150 J/(mol·K)' }, fileS: 72.15, source: { source: 'CEA334', location: 'record NaCL(cr) (reference-date code tpis82), below range: the interval starts at 300 K (the 2021 file update); the polynomial for 300–500 K is evaluated at 298.15 K, 1.85 K below it' } },
  { id: 'MgO(s)', formula: 'MgO(s)', phase: 'crystal (periclase, macrocrystalline)', state: 's', comp: {'Mg': 1, 'O': 1}, reference: false, dfH: -601.6, dfG: -569.35, S: 26.95, shown: { dfH: '−601.60', dfG: '−569.35', S: '26.95' }, tabulated: { dfH: -601.600, S: 26.950, where: 'NASA/TP-2002-211556 table B2: ΔfH° -601.600 kJ/mol, S° 26.950 J/(mol·K)' }, fileS: 26.95, source: { source: 'CEA334', location: 'record MgO(cr) (reference-date code tpis96), below range: the interval starts at 300 K (the 2021 file update); the polynomial for 300–500 K is evaluated at 298.15 K, 1.85 K below it' } },
  { id: 'Al2O3(s)', formula: 'Al₂O₃(s)', phase: 'crystal (α, corundum)', state: 's', comp: {'Al': 2, 'O': 3}, reference: false, dfH: -1675.7, dfG: -1582.26, S: 50.92, shown: { dfH: '−1675.70', dfG: '−1582.26', S: '50.92' }, tabulated: { dfH: -1675.700, S: 50.920, where: 'NASA/TP-2002-211556 table B2: ΔfH° -1675.700 kJ/mol, S° 50.920 J/(mol·K)' }, fileS: 50.92, source: { source: 'CEA334', location: 'record AL2O3(a) (reference-date code tpis96), below range: the interval starts at 300 K (the 2021 file update); the polynomial for 300–500 K is evaluated at 298.15 K, 1.85 K below it' } },
  { id: 'Fe2O3(s)', formula: 'Fe₂O₃(s)', phase: 'crystal (hematite)', state: 's', comp: {'Fe': 2, 'O': 3}, reference: false, dfH: -824.25, dfG: -742.27, S: 87.4, shown: { dfH: '−824.25', dfG: '−742.27', S: '87.40' }, tabulated: { dfH: -824.248, S: 87.404, where: 'NASA/TP-2002-211556 table B2: ΔfH° -824.248 kJ/mol, S° 87.404 J/(mol·K)' }, fileS: 87.4038, source: { source: 'CEA334', location: 'record Fe2O3(cr) (reference-date code g 1/01), in range (298.15–600 K); the file has two Fe2O3(cr) records, below and above the Curie point; the lower one, which starts at 298.15 K, is used' } },
  { id: 'Ca(OH)2(s)', formula: 'Ca(OH)₂(s)', phase: 'crystal', state: 's', comp: {'Ca': 1, 'O': 2, 'H': 2}, reference: false, dfH: -985.9, dfG: -897.96, S: 83.4, shown: { dfH: '−985.90', dfG: '−897.96', S: '83.40' }, tabulated: { dfH: -985.900, S: 83.400, where: 'NASA/TP-2002-211556 table B2: ΔfH° -985.900 kJ/mol, S° 83.400 J/(mol·K)' }, fileS: 83.4, source: { source: 'CEA334', location: 'record Ca(OH)2(cr) (reference-date code tpis96), in range (100–500 K)' } },
  { id: 'NH4Cl(s)', formula: 'NH₄Cl(s)', phase: 'crystal', state: 's', comp: {'N': 1, 'H': 4, 'Cl': 1}, reference: false, dfH: -314.55, dfG: -203.09, S: 94.86, shown: { dfH: '−314.55', dfG: '−203.09', S: '94.86' }, tabulated: { dfH: -314.553, S: 94.860, where: 'NASA/TP-2002-211556 table B2: ΔfH° -314.553 kJ/mol, S° 94.860 J/(mol·K)' }, fileS: 94.86, source: { source: 'CEA334', location: 'record NH4CL(II) (reference-date code j 9/65), in range (298.15–457.7 K)' } },
].map(x => ({ ...x, status: 'evaluated', verified: '2026-12-02' }));

/** Values deliberately NOT in the register, with the reason. */
export const EXCLUDED = [
  { id: 'E:Fe2+/Fe', what: 'E° of Fe²⁺/Fe for numerical teaching examples', reason: 'Not in the WATEQ4F data used for Part 8, and the published values checked earlier disagree by about 0.04 V; not used in unqualified numerical examples. Any use must present both values as a sourced discrepancy.' },
  { id: 'E:Ni2+/Ni', what: 'E° of Ni²⁺/Ni for numerical teaching examples', reason: 'Not in the WATEQ4F data used for Part 8, and the published values checked earlier disagree by about 0.02 V; not used in unqualified numerical examples.' },
  { id: 'E:Mg2+/Mg', what: 'E° of Mg²⁺/Mg for numerical teaching examples', reason: 'Not in the WATEQ4F data used for Part 8, and no evaluated source for this couple has been checked; it is not used in numerical examples.' },
  { id: 'E:Al3+/Al', what: 'E° of Al³⁺/Al for numerical teaching examples', reason: 'Not in the WATEQ4F data used for Part 8, and no evaluated source for this couple has been checked; it is not used in numerical examples.' },
  { id: 'CaF2', what: 'Ksp of CaF₂ (fluorite)', reason: 'The USGS WATEQ4F file gives pKsp 10.6, and another tabulation checked earlier disagrees by more than 0.1; the disagreement is unresolved.' },
  { id: 'calcite', what: 'Ksp of CaCO₃ (calcite)', reason: 'WATEQ4F gives pKsp 8.48, and another tabulation checked earlier disagrees by more than 0.1; unresolved (the commonly cited evaluated value was not opened).' },
  { id: 'Ag2CrO4', what: 'Ksp of Ag₂CrO₄', reason: 'A9.31: its only register source was the NBS tables, which Part 6 no longer uses; WATEQ4F has no chromium data. Lesson 6.10 uses Ag₂CO₃ (idealized) and lessons 6.11–6.12 a labelled hypothetical 2:1 salt instead.' },
  { id: 'Hg2Cl2', what: 'Ksp of Hg₂Cl₂', reason: 'A9.31: its only usable source was the NBS tables (CODATA was a cross-check); WATEQ4F has no mercury data. Hg₂²⁺ stoichiometry is taught symbolically; numerical items are deferred.' },
  { id: 'hypochlorous', what: 'pKa of HOCl', reason: 'A9.31: NBS tables only; not in WATEQ4F or the IUPAC dataset. HOCl appears in qualitative comparisons only.' },
  { id: 'nitrous', what: 'pKa of HNO₂', reason: 'A9.31: NBS tables only; not in WATEQ4F or the IUPAC dataset. HNO₂ appears in qualitative comparisons only.' },
  { id: 'oxalic', what: 'pKa values of oxalic acid', reason: 'No pKa₁ at zero ionic strength could be verified from an opened source; an incomplete diprotic system is not entered.' },
];

/* ------------------------------------------------------------------ access ---------------------------------------- */
export const acidById = Object.fromEntries(ACIDS.map(a => [a.id, a]));
export const saltById = Object.fromEntries(SALTS.map(s => [s.id, s]));
/** Part 7's register (NASA CEA). */
export const thermoCeaById = Object.fromEntries(THERMO_CEA.map(s => [s.id, s]));

/** Halite from the USGS WATEQ4F data (source WQ4F; Route B, 2026-12-02): the log K route for dissolution in lesson 7.7,
 *  replacing the earlier NBS-table ion sums. Copied exactly from wateq4f.dat, phase "Halite 64" (line 2121 of the pinned file). One K at
 *  one temperature gives only ΔG°; ΔH° is the record's delta_h (thermochemical calorie), and ΔS° = (ΔH° − ΔG°)/T. */
export const HALITE_WQ4F = Object.freeze({ source: 'WQ4F', phase: 'Halite', reaction: 'NaCl = Na+ + Cl-', logK: 1.582, dH_kcal: 0.918,
  location: 'database/wateq4f.dat, PHASES: Halite 64 (line 2121): NaCl = Na+ + Cl-, log_k 1.582, delta_h 0.918 kcal', basis: 'molality: ions on the 1 mol/kg basis, ideal', verified: '2026-12-02' });
/** Ka values (stepwise) of an acid from the register. */
export const kaOf = id => acidById[id].pKa.map(p => 10 ** -p);
/** Kb of the conjugate base of the LAST step of an acid, from Ka·Kb = Kw (Kw: the book's introductory value unless given). */
export const kbOfConjugate = (id, Kw = WATER.intro.Kw) => Kw / kaOf(id).at(-1);
/** Ksp of a salt from the register. */
export const kspOf = id => 10 ** -saltById[id].pKsp;
/** An acid as a component for src/acidbase.js, at total concentration C (mol/L). */
export const acidComponent = (id, C) => ({ type: 'acid', name: acidById[id].formula, C, pKa: [...acidById[id].pKa], charge: acidById[id].charge });
/** A salt for src/solubility.js. */
export const saltFor = id => { const s = saltById[id]; return { name: s.formula, Ksp: kspOf(id), cation: { ...s.cation }, anion: { ...s.anion } }; };

/** An ILLUSTRATIVE practice value: labelled, and never to be presented as a measured constant. */
export const illustrative = (value, what = 'value') => Object.freeze({ value, illustrative: true, label: `illustrative ${what}, not a measured constant` });
