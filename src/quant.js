// Quantitative-work engine for Part 10 (College Chemistry I: lessons 10.1, 10.2, 10.3). No DOM.
//   10.1  replicate statistics: mean, sample standard deviation s (the spread of single results), the standard
//         uncertainty of the mean s/√n, %RSD, percent error, quadrature propagation of uncorrelated standard
//         uncertainties, and uncertainty rounding (1 significant figure by default; optional leading-1 convention).
//   10.2  linear calibration: ordinary least squares with a free intercept, a separate least-squares refit through the
//         origin, residuals, residual sign runs, inverse prediction, and the calibrated-range check.
//   10.3  concentration units: mass percent, molality, mole fraction, and molarity, where molarity needs the solution
//         density whenever the composition is given by mass.
// Every calculation keeps full precision; rounding happens only in the reporting helpers.

const sum = xs => xs.reduce((a, x) => a + x, 0);

/* ---------- 10.1 Replicates and uncertainty ---------- */

export const mean = xs => sum(xs) / xs.length;

/** Sample standard deviation (n − 1 in the denominator): the typical spread of a single replicate result. */
export function sampleSD(xs) {
  if (xs.length < 2) return NaN;
  const m = mean(xs);
  return Math.sqrt(sum(xs.map(x => (x - m) ** 2)) / (xs.length - 1));
}

/** Standard uncertainty of the mean, s/√n: how well the average itself is known (random error only). */
export const uncertaintyOfMean = xs => sampleSD(xs) / Math.sqrt(xs.length);

/** Relative standard deviation as a percentage of the mean. */
export const rsd = xs => (100 * sampleSD(xs)) / Math.abs(mean(xs));

/** Percent error of a value against an accepted value (signed: negative means below the accepted value). */
export const percentError = (value, accepted) => (100 * (value - accepted)) / accepted;

/** Combined standard uncertainty of a sum or difference of uncorrelated quantities: √(u₁² + u₂² + …). */
export const quadAbs = (...us) => Math.sqrt(sum(us.map(u => u * u)));

/** Combined standard uncertainty of a product or quotient q of uncorrelated quantities given as [value, u] pairs:
 *  u_q = |q| √((u₁/x₁)² + (u₂/x₂)² + …). */
export const quadRel = (q, ...pairs) => Math.abs(q) * Math.sqrt(sum(pairs.map(([x, u]) => (u / x) ** 2)));

/** Rounds an uncertainty for reporting: 1 significant figure by default; with leading1, 2 significant figures when the
 *  first digit is 1 (0.0136 → 0.014 rather than 0.01). Returns the rounded value and the number of decimal places
 *  (negative when the last kept digit lies left of the units place). */
export function roundUncertainty(u, { leading1 = false } = {}) {
  if (!(u > 0) || !Number.isFinite(u)) return { u: 0, places: null, sf: 0 };
  let e = Math.floor(Math.log10(u));
  let lead = Math.floor(u / 10 ** e + 1e-9);
  // 0.0996 to 1 s.f. becomes 0.1: recompute the exponent after rounding
  const r1 = Number((u / 10 ** e).toFixed(0));
  if (r1 >= 10) { e += 1; lead = 1; }
  const sf = leading1 && lead === 1 ? 2 : 1;
  const places = sf - 1 - e;
  const rounded = Number(u.toFixed(Math.max(0, Math.min(20, places))));
  const value = places >= 0 ? rounded : Math.round(u / 10 ** -places) * 10 ** -places;
  return { u: value, places, sf };
}

/** Rounds a value to the same decimal place as its rounded uncertainty. */
export function roundToPlaces(x, places) {
  if (places === null) return x;
  if (places >= 0) return Number(x.toFixed(Math.min(20, places)));
  return Math.round(x / 10 ** -places) * 10 ** -places;
}

const fixed = (x, places) => (places >= 0 ? x.toFixed(places) : String(Math.round(x)));
const minus = s => s.replace(/^-/, '−');

/** "value ± u unit" with the value rounded to the last decimal place of the rounded uncertainty. */
export function reportValue(x, u, { leading1 = false, unit = '' } = {}) {
  const r = roundUncertainty(u, { leading1 });
  if (r.places === null) return { text: `${minus(String(x))}${unit ? ` ${unit}` : ''}`, value: x, u: 0, places: null, sf: 0 };
  const value = roundToPlaces(x, r.places);
  const p = Math.max(0, r.places);
  return { text: `${minus(fixed(value, p))} ± ${fixed(r.u, p)}${unit ? ` ${unit}` : ''}`, value, u: r.u, places: r.places, sf: r.sf };
}

/** Everything 10.1 reports about one replicate set against an accepted value. */
export function replicateSummary(xs, accepted, opts = {}) {
  const n = xs.length, m = mean(xs), s = sampleSD(xs), um = s / Math.sqrt(n);
  return {
    n, mean: m, s, uMean: um, rsd: (100 * s) / Math.abs(m), percentError: percentError(m, accepted),
    deviations: xs.map(x => x - m),
    reportMean: reportValue(m, um, opts),   // the result: mean ± standard uncertainty of the mean
    reportSpread: reportValue(m, s, opts),  // spread of single results: mean ± s (not the uncertainty of the mean)
  };
}

/* ---------- 10.2 Linear calibration ---------- */

/** Ordinary least squares with a free intercept: y = m x + b. */
export function fitLine(xs, ys) {
  const n = xs.length, xb = mean(xs), yb = mean(ys);
  const sxx = sum(xs.map(x => (x - xb) ** 2));
  const sxy = sum(xs.map((x, i) => (x - xb) * (ys[i] - yb)));
  const syy = sum(ys.map(y => (y - yb) ** 2));
  const m = sxy / sxx, b = yb - m * xb;
  const residuals = xs.map((x, i) => ys[i] - (m * x + b));
  const sse = sum(residuals.map(r => r * r));
  return { kind: 'free', n, m, b, xbar: xb, ybar: yb, sxx, sxy, r2: syy > 0 ? 1 - sse / syy : 1, sse, residuals };
}

/** A separate least-squares refit forced through the origin: y = m₀ x, with m₀ = Σxy / Σx². */
export function fitOrigin(xs, ys) {
  const sxx0 = sum(xs.map(x => x * x)), sxy0 = sum(xs.map((x, i) => x * ys[i]));
  const m = sxy0 / sxx0;
  const residuals = xs.map((x, i) => ys[i] - m * x);
  return { kind: 'origin', n: xs.length, m, b: 0, residuals, sse: sum(residuals.map(r => r * r)) };
}

/** Number of runs of same-signed residuals (zero residuals are skipped). Few long runs suggest curvature. */
export function signRuns(residuals, tol = 1e-12) {
  const signs = residuals.filter(r => Math.abs(r) > tol).map(Math.sign);
  if (!signs.length) return 0;
  let runs = 1;
  for (let i = 1; i < signs.length; i++) if (signs[i] !== signs[i - 1]) runs++;
  return runs;
}

/** x from a measured signal y on a fitted line; b = 0 for a line through the origin. */
export const inverse = (y, { m, b }) => (y - b) / m;

/** Where a back-calculated concentration falls against the range of the standards. */
export function rangeCheck(x, xs) {
  const lo = Math.min(...xs), hi = Math.max(...xs);
  return { lo, hi, inside: x >= lo && x <= hi, side: x < lo ? 'below' : x > hi ? 'above' : 'inside' };
}

/** Three ways to turn a measured unknown signal into a concentration in the original (undiluted) sample:
 *  free fit; dropping the intercept but keeping the free-fit slope; and the separate refit through the origin. */
export function unknownThreeWays(xs, ys, yUnknown, dilutionFactor = 1) {
  const free = fitLine(xs, ys), origin = fitOrigin(xs, ys);
  const cFree = inverse(yUnknown, free);
  const cDrop = yUnknown / free.m;            // same slope, intercept ignored
  const cOrigin = yUnknown / origin.m;        // different slope, refit with b = 0
  return {
    free, origin,
    diluted: { free: cFree, dropIntercept: cDrop, origin: cOrigin },
    original: { free: cFree * dilutionFactor, dropIntercept: cDrop * dilutionFactor, origin: cOrigin * dilutionFactor },
    range: rangeCheck(cFree, xs),
  };
}

/* ---------- 10.3 Concentration units ---------- */

/** Composition from masses: grams of solute and of solvent, molar masses in g/mol, and an optional solution
 *  density in g/mL. Molarity is null (with needsDensity true) when no density is supplied. */
export function fromMasses(gSolute, gSolvent, MSolute, MSolvent, density = null) {
  const nSolute = gSolute / MSolute, nSolvent = gSolvent / MSolvent, gSolution = gSolute + gSolvent;
  const out = {
    nSolute, nSolvent, gSolution,
    massPercent: (100 * gSolute) / gSolution,
    molality: nSolute / (gSolvent / 1000),
    moleFraction: nSolute / (nSolute + nSolvent),
    molarity: null, volumeL: null, needsDensity: true,
  };
  if (density !== null && density !== undefined && density > 0) {
    out.volumeL = gSolution / density / 1000;
    out.molarity = nSolute / out.volumeL;
    out.needsDensity = false;
  }
  return out;
}

/** Basis 100 g of solution. */
export const fromMassPercent = (w, MSolute, MSolvent, density = null) => fromMasses(w, 100 - w, MSolute, MSolvent, density);

/** Basis 1 kg of solvent. */
export const fromMolality = (mol, MSolute, MSolvent, density = null) => fromMasses(mol * MSolute, 1000, MSolute, MSolvent, density);

/** Basis 1 mol of solution particles (solute + solvent). */
export const fromMoleFraction = (chi, MSolute, MSolvent, density = null) => fromMasses(chi * MSolute, (1 - chi) * MSolvent, MSolute, MSolvent, density);

/** From molarity to the mass-based units: needs the density (basis 1 L of solution). Returns null without it. */
export function fromMolarity(M, MSolute, MSolvent, density = null) {
  if (!(density > 0)) return null;
  const gSolution = density * 1000, gSolute = M * MSolute;
  return fromMasses(gSolute, gSolution - gSolute, MSolute, MSolvent, density);
}

/** Osmotic pressure Π = i M R T (atm with R = 0.082057 L atm mol⁻¹ K⁻¹). Uses molarity directly: no density needed. */
export const osmoticPressure = (i, M, T, R = 0.082057366) => i * M * R * T;

/* ---------- Data for the model ---------- */

/** Synthetic replicate sets (labelled as such in the lesson and the model): a 25.00 mL pipet check by weighing water. */
export const REPLICATE_PRESETS = [
  { id: 'teamA', label: 'Team A (tight, off target)', accepted: 25.00, unit: 'mL', xs: [24.62, 24.64, 24.61, 24.65], note: 'Synthetic data. Tight cluster below 25.00 mL: high precision, systematic error.' },
  { id: 'teamB', label: 'Team B (scattered, on target)', accepted: 25.00, unit: 'mL', xs: [24.85, 25.18, 24.91, 25.10], note: 'Synthetic data. Mean close to 25.00 mL but wide scatter: random error dominates.' },
  { id: 'good', label: 'Accurate and precise', accepted: 25.00, unit: 'mL', xs: [24.99, 25.02, 25.00, 25.01], note: 'Synthetic data. Small scatter around the accepted value.' },
  { id: 'outlier', label: 'One suspect result', accepted: 25.00, unit: 'mL', xs: [24.98, 25.01, 25.00, 24.62], note: 'Synthetic data. One delivery far from the rest inflates s; look for a recorded cause before rejecting it.' },
];

/** Synthetic calibration sets for 10.2 (absorbance at 510 nm, 1.00 cm cell, Fe(II)–phenanthroline style). */
export const CALIBRATION_PRESETS = [
  { id: 'offset', label: 'Linear with blank offset', xs: [1.00, 2.00, 3.00, 4.00, 5.00], ys: [0.214, 0.409, 0.606, 0.801, 0.995], note: 'Synthetic data. A small uncorrected reagent blank gives a non-zero intercept.' },
  { id: 'rolloff', label: 'High-absorbance roll-off', xs: [1.00, 2.00, 3.00, 4.00, 5.00, 8.00, 10.00], ys: [0.214, 0.409, 0.606, 0.801, 0.995, 1.440, 1.660], note: 'Synthetic data. The top standards bend below the line: R² stays high but the residuals arch.' },
  { id: 'outlier', label: 'One mis-made standard', xs: [1.00, 2.00, 3.00, 4.00, 5.00], ys: [0.214, 0.409, 0.660, 0.801, 0.995], note: 'Synthetic data. The 3.00 mg/L standard reads high: one large residual stands out.' },
  { id: 'noisy', label: 'Noisy low signal', xs: [0.20, 0.40, 0.60, 0.80, 1.00], ys: [0.058, 0.090, 0.131, 0.150, 0.215], note: 'Synthetic data. Small absorbances near the noise level scatter without a pattern.' },
];

/** Aqueous NaCl at 20 °C: densities from the CRC Handbook of Chemistry and Physics, 86th ed. (2005), Concentrative
 *  Properties of Aqueous Solutions, as reproduced on Wikipedia’s Sodium chloride (data page), read 2026-12-09. */
export const DENSITY_SOURCE = 'CRC Handbook of Chemistry and Physics, 86th ed. (D. R. Lide, ed., 2005), Concentrative Properties of Aqueous Solutions: aqueous NaCl at 20 °C';
export const M_NACL = 58.44, M_WATER = 18.015, M_KBR = 119.00;
export const CONC_PRESETS = [
  { id: 'nacl5', label: '5.0 wt% NaCl, 20 °C', solute: 'NaCl', M: M_NACL, w: 5.0, density: 1.0340, sourced: true },
  { id: 'nacl10', label: '10.0 wt% NaCl, 20 °C', solute: 'NaCl', M: M_NACL, w: 10.0, density: 1.0707, sourced: true },
  { id: 'nacl20', label: '20.0 wt% NaCl, 20 °C', solute: 'NaCl', M: M_NACL, w: 20.0, density: 1.1478, sourced: true },
  { id: 'custom', label: 'Custom (enter w% and density)', solute: 'NaCl', M: M_NACL, w: 10.0, density: 1.0707, sourced: false },
];
