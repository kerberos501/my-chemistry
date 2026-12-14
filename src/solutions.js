// Solutions engine for Part 11 (College Chemistry I): Phase A, lessons 11.1–11.4, and Phase B, lessons 11.5–11.9. No DOM.
//   11.1  ideal mixing: ΔS_mix = −nR Σ xᵢ ln xᵢ and ΔG_mix = −TΔS_mix (ΔH_mix = 0), and the symmetric regular-solution
//         (one-parameter Margules) Gibbs energy of mixing with its phase-stability classification (binodal, spinodal).
//   11.2  Henry's law: Henry solubility constants H(298.15 K) and their temperature coefficients B = d ln H / d(1/T)
//         from R. Sander (2023), Atmos. Chem. Phys. 23, 10901–12440 (file HscpSI.f90, ref. 190: Wilhelm, Battino and
//         Wilcock, Chem. Rev. 77, 219–262, 1977), as printed there to 2 significant figures; the water vapor in moist
//         air from IAPWS SR1-86(1992) (src/mixtures.js psat).
//   11.3  Raoult's law for a nonvolatile solute in water, with water's vapor pressure from IAPWS (psat).
//   11.4  ideal binary vapor–liquid equilibrium of n-hexane (A) and n-heptane (B) from NIST Chemistry WebBook Antoine
//         parameters (C. B. Willingham, W. J. Taylor, J. M. Pignocco and F. D. Rossini, J. Res. Natl. Bur. Stand. 35,
//         219–244, 1945): P–x–y at a fixed temperature and T–x–y at a fixed pressure, never outside the parameters'
//         published temperature ranges; and a symmetric Margules model with illustrative pure-component pressures for
//         positive and negative deviations and azeotropes.
//   11.5  boiling-point elevation ΔTb = Kb·m, and the ideal-solution boiling curve (Raoult's law with the Clausius–
//         Clapeyron vapor-pressure curve) of which Kb·m is the dilute limit.
//   11.6  freezing-point depression ΔTf = Kf·m, and the ideal-solution freezing curve (Schröder–van Laar equation).
//         Water's constants are those of OpenStax Chemistry 2e Table 11.2 (Kb 0.512, Kf 1.86 °C kg/mol); a second route
//         from the book's own enthalpies (lesson 2.4: ΔHvap 40.7, ΔHfus 6.01 kJ/mol) gives the same values. Ethanol's Kb
//         and cyclohexane's Kf are calculated here, K = R T² M / ΔH, from NIST Chemistry WebBook phase-change data.
//   11.7  osmotic pressure Π = iMRT and the height of the water column that balances it (IAPWS liquid density).
//   11.8  electrolytes: osmotic coefficients φ at 298.15 K from NIST J. Phys. Chem. Ref. Data evaluations (NaCl: Hamer
//         and Wu 1972, Table 16; CaCl₂: Staples and Nuttall 1977, Table 26), NaCl at 273 K and 298 K (Archer 1992,
//         Table 9), measured CaCl₂ freezing points (Gibbard and Fong 1975, in Staples and Nuttall 1977, Table 19), and
//         MgSO₄ from the extended ion-interaction (Pitzer) model of Archer and Rard (1998) with the parameters printed
//         by Miladinović, Ninković, Todorović and Rard (LLNL report, 2007, OSTI 942037, Table 3): it reproduces that
//         report's Table 6 and the calculated column of its Table 4 to 5 × 10⁻⁵. The
//         effective particle multiplier is i = νφ; no ion-pair fraction is ever calculated for a strong electrolyte.
//   11.9  molar mass from freezing-point depression and from osmotic pressure, with the 10.1 uncertainty rules and the
//         10.2 straight-line fits (src/quant.js), and four kinds of experimental error on synthetic data.
// Every calculation keeps full precision; only the page rounds what it reports.
import { psat, rhoLiquid, boilingPoint, MMHG_PA, G, R_LATM } from './mixtures.js';
import { fitLine, fitOrigin, quadRel } from './quant.js';

export const R = 8.314462618;            // J mol⁻¹ K⁻¹ (CODATA 2018, exact)
export const ATM_PA = 101325;            // Pa per atm (exact)
export const BAR_PA = 1e5;               // Pa per bar (exact)
export const TORR_PA = MMHG_PA;          // Pa per torr (101325/760, exact)
export const T0 = 298.15;                // K, reference temperature of the Henry constants

/* ---------- 11.1 Mixing ---------- */

const xlnx = x => (x > 0 ? x * Math.log(x) : 0);

/** Ideal mixing of nA mol of A with nB mol of B at T kelvin: ΔH = 0, ΔS = −nR Σ x ln x (J/K), ΔG = −TΔS (J). */
export function idealMixing(nA, nB, T) {
  const n = nA + nB;
  if (!(nA >= 0 && nB >= 0 && n > 0 && T > 0)) return null;
  const xA = nA / n, dS = -n * R * (xlnx(xA) + xlnx(1 - xA));
  return { n, xA, xB: 1 - xA, dH: 0, dS, dG: -T * dS };
}

/** Gibbs energy of mixing per mole of mixture, divided by RT, for a symmetric regular solution with parameter A. */
export const gMixRT = (x, A) => xlnx(x) + xlnx(1 - x) + A * x * (1 - x);
/** Its second derivative with respect to x: 1/(x(1 − x)) − 2A. Negative means the mixture is unstable to any small change. */
export const d2gMixRT = (x, A) => 1 / (x * (1 - x)) - 2 * A;

/** Spinodal compositions (where the second derivative is zero), for A > 2; otherwise null. */
export function spinodal(A) {
  if (!(A > 2)) return null;
  const r = Math.sqrt(1 - 2 / A) / 2;
  return [0.5 - r, 0.5 + r];
}

/** Binodal (coexistence) compositions for A > 2: by symmetry the common tangent is horizontal, so ln(x/(1 − x)) = A(2x − 1). */
export function binodal(A) {
  if (!(A > 2)) return null;
  const f = x => Math.log(x / (1 - x)) - A * (2 * x - 1);
  let lo = 1e-15, hi = 0.5 - 1e-12;   // f(lo) < 0 (log term dominates), f(just below ½) > 0 when A > 2
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; }
  const x = (lo + hi) / 2;
  return [x, 1 - x];
}

/**
 * Phase stability of a symmetric regular solution at composition x:
 *   'stable-single-phase' outside the binodal; 'metastable' between binodal and spinodal (two phases at equilibrium, but
 *   a nucleation barrier); 'spinodal-unstable' inside the spinodal; 'critical' at A = 2, x = ½ exactly.
 * vleDomainSupported is false when A ≥ 2, because a single-phase vapor–liquid diagram over the full range does not exist.
 */
export function stability(A, x) {
  const d2gRT = x === 0.5 && A === 2 ? 0 : d2gMixRT(x, A);
  const b = binodal(A), s = spinodal(A);
  let regime;
  if (A === 2 && x === 0.5) regime = 'critical';
  else if (!b) regime = 'stable-single-phase';
  else if (x <= b[0] || x >= b[1]) regime = 'stable-single-phase';
  else if (x > s[0] && x < s[1]) regime = 'spinodal-unstable';
  else regime = 'metastable';
  return { A, x, d2gRT, regime, phaseSplit: regime === 'metastable' || regime === 'spinodal-unstable', binodal: b, spinodal: s, vleDomainSupported: A < 2 };
}

/** The molecules of the 11.1 picture: N molecules at overall x_A, as one liquid or as two layers. The total of A is
 *  round(x·N) whatever happens; when the mixture separates, the A-rich layer holds round(φ·N) molecules (at least one in
 *  each layer), where φ = (x − x₁)/(x₂ − x₁) is its amount fraction by the lever rule (x₁ < x₂ the binodal
 *  compositions). Of the ways to share the A molecules that keep the totals and leave the upper layer at least as rich
 *  in A as the lower, the one closest to the layer compositions x₂ and x₁ (fewest molecules out of place) is drawn, so A
 *  and B are conserved exactly, only whole molecules appear, and a one-molecule layer near the binodal is never wrong. */
export function layerParticles(x, A, N = 40) {
  const nA = Math.round(x * N), st = stability(A, x);
  if (!st.phaseSplit) return { N, nA, nB: N - nA, split: false, layers: [{ n: N, nA, x }] };
  const [b0, b1] = st.binodal, phi = (x - b0) / (b1 - b0);
  const nHi = Math.min(N - 1, Math.max(1, Math.round(phi * N))), nLo = N - nHi;
  let aHi = null, best = Infinity;
  for (let a = Math.max(0, nA - nLo); a <= Math.min(nHi, nA); a++) {
    if (a / nHi < (nA - a) / nLo) continue;
    const err = Math.abs(a - b1 * nHi) + Math.abs(nA - a - b0 * nLo);
    if (err < best - 1e-12) { best = err; aHi = a; }
  }
  return { N, nA, nB: N - nA, split: true, phi, layers: [{ n: nHi, nA: aHi, x: b1 }, { n: nLo, nA: nA - aHi, x: b0 }] };
}

/* ---------- 11.2 Henry's law ---------- */

export const HENRY_SOURCE = 'R. Sander (2023), Compilation of Henry’s law constants (version 5.0.0) for water as solvent, Atmos. Chem. Phys. 23, 10901–12440, doi:10.5194/acp-23-10901-2023 (HscpSI.f90, ref. 190: E. Wilhelm, R. Battino and R. J. Wilcock, Chem. Rev. 77, 219–262, 1977)';
/** Henry solubility constants H (mol m⁻³ Pa⁻¹) at 298.15 K and B = d ln H / d(1/T) (K), as printed (2 significant figures). */
export const HENRY = {
  O2: { name: 'O₂', label: 'Oxygen, O₂', cas: '7782-44-7', H: 1.3e-5, B: 1500, M: 31.998, air: 0.2095 },
  N2: { name: 'N₂', label: 'Nitrogen, N₂', cas: '7727-37-9', H: 6.4e-6, B: 1300, M: 28.014, air: 0.7808 },
  CO2: { name: 'CO₂', label: 'Carbon dioxide, CO₂', cas: '124-38-9', H: 3.3e-4, B: 2400, M: 44.009, air: null },
};

/** H at T kelvin: H(T) = H(298.15 K) exp(B (1/T − 1/298.15 K)), mol m⁻³ Pa⁻¹. */
export const henryH = (gas, T) => HENRY[gas].H * Math.exp(HENRY[gas].B * (1 / T - 1 / T0));
/** The same constant in mol L⁻¹ atm⁻¹ (the unit chemistry textbooks usually print). */
export const henryMperAtm = (gas, T) => henryH(gas, T) * ATM_PA / 1000;

/** Dissolved gas at a partial pressure P (Pa) and T kelvin: c = H(T) P, in mol L⁻¹ and mg L⁻¹. */
export function dissolved(gas, P, T) {
  const H = henryH(gas, T), c = (H * P) / 1000;
  return { gas, T, P, H, c, mgL: c * HENRY[gas].M * 1000 };
}

/** Axes of the 11.2 Henry's-law graph. The pressure axis is the smallest of 0.25, 0.5, 1, 2 and 4 atm that holds the
 *  current point and, before a doubling, the doubled point too (so pressing "Double" never rescales the graph), and
 *  after one the starting point; the concentration axis is H(T) times that pressure, rounded up to whole steps of
 *  1, 2 or 5 × 10ⁿ mol/L. Both axes are linear from zero, so c = H·P is the exact straight line through the origin. */
export function henryAxes(gas, T, P, P0 = null, Pmax = 4 * ATM_PA) {
  const ref = Math.max(P, P0 === null ? Math.min(2 * P, Pmax) : P0);
  const Pax = [0.25, 0.5, 1, 2, 4].find(a => a * ATM_PA >= ref * 1.04) ?? 4;
  const pStep = { 0.25: 0.05, 0.5: 0.1, 1: 0.2, 2: 0.5, 4: 1 }[Pax];
  const cTop = (henryH(gas, T) * Pax * ATM_PA) / 1000, e = Math.floor(Math.log10(cTop)), u = cTop / 10 ** e;
  const cStep = [0.1, 0.2, 0.5, 1, 2, 5].find(s => Math.ceil(u / s - 1e-9) <= 6);
  const nC = Math.ceil(u / cStep - 1e-9);
  return { Pax, pTicks: Array.from({ length: Math.round(Pax / pStep) + 1 }, (_, i) => i * pStep), exp: e,
    cTicks: Array.from({ length: nC + 1 }, (_, i) => i * cStep), cMax: nC * cStep * 10 ** e };
}

/** Partial pressure (Pa) of a gas of dry-air mole fraction x in air saturated with water vapor at T and total pressure Ptot (Pa). */
export const moistAirPartial = (x, Ptot, T) => x * (Ptot - psat(T));

/* ---------- 11.3 Raoult's law, nonvolatile solute ---------- */

export const M_WATER = 18.015;
export const SOLUTES = {
  glycerol: { name: 'glycerol', formula: 'C₃H₈O₃', M: 92.094 },
  glucose: { name: 'glucose', formula: 'C₆H₁₂O₆', M: 180.156 },
  sucrose: { name: 'sucrose', formula: 'C₁₂H₂₂O₁₁', M: 342.297 },
};

/** Water with a dissolved nonvolatile, nonelectrolyte solute: P = χ(water) P°(water, T). Pressures in torr. */
export function raoult(gSolute, Msolute, gWater, T) {
  if (!(gSolute >= 0 && Msolute > 0 && gWater > 0)) return null;
  const nSolute = gSolute / Msolute, nWater = gWater / M_WATER, chiWater = nWater / (nWater + nSolute);
  const P0 = psat(T) / TORR_PA, P = chiWater * P0;
  return { nSolute, nWater, chiWater, chiSolute: 1 - chiWater, P0, P, dP: P0 - P };
}

/* ---------- 11.4 Volatile binary mixtures ---------- */

export const ANTOINE_SOURCE = 'NIST Chemistry WebBook (SRD 69), Antoine parameters from C. B. Willingham, W. J. Taylor, J. M. Pignocco and F. D. Rossini, J. Res. Natl. Bur. Stand. 35, 219–244 (1945)';
/** log₁₀(P/bar) = A − B/(T/K + C), valid only within [Tmin, Tmax] K. */
export const ANTOINE = {
  hexane: { name: 'n-hexane', cas: '110-54-3', A: 4.00266, B: 1171.53, C: -48.784, Tmin: 286.18, Tmax: 342.69 },
  heptane: { name: 'n-heptane', cas: '142-82-5', A: 4.02832, B: 1268.636, C: -56.199, Tmin: 299.07, Tmax: 372.43 },
};
export const T_LO = Math.max(ANTOINE.hexane.Tmin, ANTOINE.heptane.Tmin);   // 299.07 K
export const T_HI = Math.min(ANTOINE.hexane.Tmax, ANTOINE.heptane.Tmax);   // 342.69 K

/** Vapor pressure in bar at T kelvin; NaN outside the published range (never extrapolated). */
export function pAntoine(c, T) {
  const p = ANTOINE[c];
  if (!(T >= p.Tmin && T <= p.Tmax)) return NaN;
  return 10 ** (p.A - p.B / (T + p.C));
}
/** Normal-form inversion: the temperature (K) at which the pure liquid's vapor pressure equals P bar; NaN if outside the range. */
export function tAntoine(c, P) {
  const p = ANTOINE[c], T = p.B / (p.A - Math.log10(P)) - p.C;
  const EPS = 1e-9;   // K: floating-point round-off at a published range end (e.g. 299.07 K) is not extrapolation
  return T >= p.Tmin - EPS && T <= p.Tmax + EPS ? Math.min(Math.max(T, p.Tmin), p.Tmax) : NaN;
}

/** Ideal P–x–y at fixed T (K): P = xA PA° + xB PB°, yA = xA PA° / P. Pressures in bar. */
export function pxy(T, xA) {
  const PA = pAntoine('hexane', T), PB = pAntoine('heptane', T);
  if (!(T >= T_LO && T <= T_HI) || !(xA >= 0 && xA <= 1)) return null;
  const P = xA * PA + (1 - xA) * PB;
  return { T, xA, PA, PB, P, yA: (xA * PA) / P };
}

const bisect = (f, lo, hi, n = 200) => { let flo = f(lo); for (let i = 0; i < n; i++) { const m = (lo + hi) / 2, fm = f(m); if ((fm < 0) === (flo < 0)) { lo = m; flo = fm; } else hi = m; } return (lo + hi) / 2; };

/** Ideal bubble point at fixed P (bar): the T (K) where xA PA°(T) + xB PB°(T) = P; with the vapor composition yA. */
export function bubbleT(P, xA) {
  const lo = tAntoine('hexane', P), hi = tAntoine('heptane', P);
  if (!(lo >= T_LO && hi <= T_HI) || !(xA >= 0 && xA <= 1)) return null;
  const T = xA === 1 ? lo : xA === 0 ? hi : bisect(t => xA * pAntoine('hexane', t) + (1 - xA) * pAntoine('heptane', t) - P, lo, hi);
  return { P, xA, T, yA: (xA * pAntoine('hexane', T)) / P };
}

/** Ideal dew point at fixed P (bar): the T (K) where yA P/PA° + yB P/PB° = 1; with the liquid composition xA. */
export function dewT(P, yA) {
  const lo = tAntoine('hexane', P), hi = tAntoine('heptane', P);
  if (!(lo >= T_LO && hi <= T_HI) || !(yA >= 0 && yA <= 1)) return null;
  const T = yA === 1 ? lo : yA === 0 ? hi : bisect(t => (yA * P) / pAntoine('hexane', t) + ((1 - yA) * P) / pAntoine('heptane', t) - 1, lo, hi);
  return { P, yA, T, xA: (yA * P) / pAntoine('hexane', T) };
}

/** Relative volatility αAB = PA°/PB° at T. */
export const alpha = T => pAntoine('hexane', T) / pAntoine('heptane', T);

/** Equilibrium stages at fixed T (P–x–y) or fixed P (T–x–y): each stage condenses the vapor and boils it again. */
export function stages(xA0, n, { T, P }) {
  const out = []; let x = xA0;
  for (let i = 0; i < n; i++) {
    const r = T !== undefined ? pxy(T, x) : bubbleT(P, x);
    if (!r) return null;
    out.push(r); x = r.yA;
  }
  return out;
}

/* Symmetric Margules model for a nonideal binary (illustrative): ln γA = A xB², ln γB = A xA². */
export const ILLUSTRATIVE = { PA: 100.0, PB: 60.0 };   // torr, illustrative pure-component vapor pressures (not a real pair)
export const A_UI = [-2.0, 1.95];                      // the single-phase diagram is drawn only for A below 2

/** Modified-Raoult P–x–y with Margules activity coefficients. */
export function margulesPxy(xA, A, PA = ILLUSTRATIVE.PA, PB = ILLUSTRATIVE.PB) {
  const xB = 1 - xA, gA = Math.exp(A * xB * xB), gB = Math.exp(A * xA * xA);
  const pA = xA * gA * PA, pB = xB * gB * PB, P = pA + pB;
  return { xA, A, gA, gB, pA, pB, P, yA: pA / P, ideal: xA * PA + xB * PB };
}

/** Azeotrope of the symmetric Margules model: γA PA° = γB PB°  ⇒  xA = ½ (1 + ln(PA°/PB°)/A), if it lies inside (0, 1). */
export function azeotrope(A, PA = ILLUSTRATIVE.PA, PB = ILLUSTRATIVE.PB) {
  if (A === 0) return null;
  const x = 0.5 * (1 + Math.log(PA / PB) / A);
  if (!(x > 0 && x < 1)) return null;
  const r = margulesPxy(x, A, PA, PB);
  return { xA: x, gA: r.gA, gB: r.gB, P: r.P, kind: A > 0 ? 'minimum-boiling (pressure maximum)' : 'maximum-boiling (pressure minimum)' };
}

/* ---------- 11.5 and 11.6 Boiling-point elevation and freezing-point depression ---------- */

/** Water's normal boiling point at 1 atm from the IAPWS vapor-pressure equation (lesson 4.14): 373.124 K (99.97 °C). */
export const TB_WATER = boilingPoint(760) + 273.15;
export const TF_WATER = 273.15;                        // K, normal freezing point of water at 1 atm
export const K_SOURCE = 'OpenStax Chemistry 2e (2019), section 11.4, Table 11.2';
export const NIST_PHASE = 'NIST Chemistry WebBook (SRD 69), phase-change data';
/** Water's enthalpies used across the book (lesson 2.4): ΔHvap 40.7 kJ/mol at 100 °C, ΔHfus 6.01 kJ/mol at 0 °C. */
export const DH_VAP_WATER = 40700, DH_FUS_WATER = 6010;   // J/mol
/** The thermodynamic constants of a dilute ideal solution: K = R T² M / ΔH, in K kg mol⁻¹ (M in kg/mol). */
export const kFromEnthalpy = (T, Mg, dH) => (R * T * T * (Mg / 1000)) / dH;
/** The enthalpy (J/mol) that gives a tabulated constant K the same dilute limit: ΔH = R T² M / K. */
export const dHFromK = (T, Mg, K) => (R * T * T * (Mg / 1000)) / K;

/**
 * Solvents for 11.5–11.9. Water's Kb and Kf are OpenStax Table 11.2's; ethanol's Kb and cyclohexane's Kf are calculated
 * from NIST WebBook data (ethanol: Tboil 351.5 K, average; ΔvapH 38.56 kJ/mol at 351.5 K, Majer and Svoboda 1985;
 * cyclohexane: Tfus 279.6 K, average; ΔfusH 2.68 kJ/mol at 279.8 K, Domalski and Hearing 1996), rounded to 3 significant
 * figures. Benzene is OpenStax Table 11.2 as printed.
 */
export const SOLVENTS = {
  water: { name: 'water', formula: 'H₂O', M: 18.015, Tb: TB_WATER, Kb: 0.512, Tf: TF_WATER, Kf: 1.86, source: K_SOURCE },
  ethanol: { name: 'ethanol', formula: 'C₂H₅OH', M: 46.069, Tb: 351.5, Kb: 1.23, dHvap: 38560, source: NIST_PHASE },
  cyclohexane: { name: 'cyclohexane', formula: 'C₆H₁₂', M: 84.162, Tf: 279.6, Kf: 20.4, dHfus: 2680, source: NIST_PHASE },
  benzene: { name: 'benzene', formula: 'C₆H₆', M: 78.114, Tb: 80.1 + 273.15, Kb: 2.53, Tf: 5.5 + 273.15, Kf: 5.12, source: K_SOURCE },
};

/** Molality (mol/kg) of g grams of a solute of molar mass M in gSolvent grams of solvent. */
export const molalityOf = (g, M, gSolvent) => (g / M) / (gSolvent / 1000);

/** Dilute-solution shifts: ΔTb = i Kb m and ΔTf = i Kf m (K, equal to °C differences). */
export const dTb = (m, Kb, i = 1) => i * Kb * m;
export const dTf = (m, Kf, i = 1) => i * Kf * m;

/** Mole fraction of solvent for molality m of particles (mol/kg) in a solvent of molar mass Mg (g/mol). */
export const chiSolvent = (m, Mg) => 1 / (1 + (m * Mg) / 1000);

/** Ideal-solution boiling point (K) of a solution with particle molality m: χ P°(T) = P_ext, with the Clausius–Clapeyron
 *  curve P°(T) = P_ext exp[−(ΔH/R)(1/T − 1/Tb)], so 1/T = 1/Tb + R ln χ / ΔH. Its dilute limit is Kb m with Kb = R Tb² M/ΔH. */
export const boilIdeal = (m, { Tb, M, dH }) => 1 / (1 / Tb + (R * Math.log(chiSolvent(m, M))) / dH);
/** Ideal-solution freezing point (K), the Schröder–van Laar equation ln χ = −(ΔHfus/R)(1/T − 1/Tf). Dilute limit: Kf m. */
export const freezeIdeal = (m, { Tf, M, dH }) => 1 / (1 / Tf - (R * Math.log(chiSolvent(m, M))) / dH);

/** Water's vapor-pressure curve near its boiling point, in torr, by Clausius–Clapeyron through 760 torr at Tb (the
 *  ideal-vapor curve whose dilute limit is Kb = R Tb² M/ΔHvap; used for the 11.5 picture). */
export const pClausius = (T, { Tb = TB_WATER, dH = DH_VAP_WATER, P0 = 760 } = {}) => P0 * Math.exp(-(dH / R) * (1 / T - 1 / Tb));

/* ---------- 11.7 Osmotic pressure ---------- */

/** Osmotic pressure in atm: Π = i c R T with c in mol/L (R = 0.082057366 L atm mol⁻¹ K⁻¹, exact). */
export const osmotic = (c, T, i = 1) => i * c * R_LATM * T;
/** Height (mm) of a water column at T kelvin whose pressure ρgh equals Π atm (IAPWS liquid density, standard gravity). */
export const columnMM = (PiAtm, T) => ((PiAtm * ATM_PA) / (rhoLiquid(T) * G)) * 1000;
/** Net flow of water through the membrane when a pressure P (atm, above the pure-water side) is applied to the solution. */
export const flowDirection = (Pi, Papplied, tol = 1e-9) => (Papplied < Pi - tol ? 'into the solution (osmosis)' : Papplied > Pi + tol ? 'out of the solution (reverse osmosis)' : 'none: equilibrium');

/* ---------- 11.8 Electrolytes ---------- */

export const PHI_SOURCES = {
  hamerWu: 'W. J. Hamer and Y.-C. Wu, J. Phys. Chem. Ref. Data 1, 1047–1099 (1972), Table 16 (p. 1067), doi:10.1063/1.3253108',
  staples: 'B. R. Staples and R. L. Nuttall, J. Phys. Chem. Ref. Data 6, 385–407 (1977), Table 26 (p. 402), doi:10.1063/1.555551',
  gibbard: 'H. F. Gibbard and S.-L. Fong (1975), as tabulated in B. R. Staples and R. L. Nuttall, J. Phys. Chem. Ref. Data 6, 385–407 (1977), Table 19 (p. 397)',
  archer: 'D. G. Archer, J. Phys. Chem. Ref. Data 21, 793–829 (1992), Table 9 (p. 819), doi:10.1063/1.555915',
  rard: 'J. Miladinović, R. Ninković, M. Todorović and J. A. Rard, isopiestic study of {yMgCl₂ + (1 − y)MgSO₄}(aq) at 298.15 K, Lawrence Livermore National Laboratory report UCRL-JRNL-231697 (2007, OSTI 942037): Table 3 parameters (MgSO₄ from D. G. Archer and J. A. Rard, J. Chem. Eng. Data 43, 791–806, 1998), Table 1 measurements, and Table 4 comparing them with the model',
};

/** Molalities (mol/kg) at which the 11.8 model reports φ: rows printed in both the NaCl and the CaCl₂ tables. */
export const M_GRID = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 1.0, 2.0];

/** NaCl(aq), 298.15 K, molality basis: φ as printed (3 decimals), Hamer and Wu (1972) Table 16. */
export const PHI_NACL = { 0.001: 0.988, 0.002: 0.984, 0.005: 0.976, 0.01: 0.968, 0.02: 0.959, 0.05: 0.944, 0.1: 0.933, 0.2: 0.924, 0.3: 0.921, 0.4: 0.920, 0.5: 0.921, 1.0: 0.936, 2.0: 0.984, 2.5: 1.013, 3.0: 1.045 };
/** CaCl₂(aq), 298.15 K: φ as printed (4 decimals), Staples and Nuttall (1977) Table 26. */
export const PHI_CACL2 = { 0.001: 0.9623, 0.002: 0.9493, 0.005: 0.9274, 0.01: 0.9076, 0.02: 0.8866, 0.05: 0.8619, 0.1: 0.8516, 0.2: 0.8568, 0.3: 0.8721, 0.4: 0.8915, 0.5: 0.9134, 0.8: 0.9884, 0.9: 1.0159, 1.0: 1.0444, 2.0: 1.3754 };
/** NaCl(aq) at 0.1 MPa: φ at 273 K and 298 K, Archer (1992) Table 9. */
export const PHI_NACL_T = { 0.1: [0.9316, 0.9322], 0.5: [0.9108, 0.9218], 1.0: [0.9157, 0.9371], 3.0: [1.0107, 1.0486] };
/** CaCl₂(aq) freezing points (Gibbard and Fong 1975), Staples and Nuttall Table 19: m (mol/kg), depression (K), φ(273), φ(298). */
export const CACL2_FP = [
  [0.02755, 0.1362, 0.8860, 0.8816], [0.04930, 0.2394, 0.8703, 0.8655], [0.11290, 0.5406, 0.8583, 0.8533],
  [0.14445, 0.6913, 0.8579, 0.8529], [0.52900, 2.7323, 0.9267, 0.9195], [0.72735, 3.9541, 0.9758, 0.9669],
];
/** MgSO₄(aq), 298.15 K: Archer and Rard's extended Pitzer parameters as printed in the Miladinović–Rard report (2007), Table 3. */
export const MGSO4 = { Aphi: 0.391475, b: 1.2, b0: -0.03089, b1: 3.7687, b2: -37.3659, c0: 0.016406, c1: 0.34549, a1: 1.4, a2: 12.0, w: 1.0, mMax: 3.6176 };
/** φ of MgSO₄(aq) (a 2:2 salt, I = 4m) from that model:
 *  φ − 1 = −4Aφ√I/(1 + b√I) + m[β⁽⁰⁾ + β⁽¹⁾e^(−α₁√I) + β⁽²⁾e^(−α₂√I)] + 4m²[C⁽⁰⁾ + C⁽¹⁾e^(−ω√I)]. */
export function phiMgSO4(m) {
  const p = MGSO4, s = Math.sqrt(4 * m);
  return 1 - (4 * p.Aphi * s) / (1 + p.b * s) + m * (p.b0 + p.b1 * Math.exp(-p.a1 * s) + p.b2 * Math.exp(-p.a2 * s)) + 4 * m * m * (p.c0 + p.c1 * Math.exp(-p.w * s));
}
/** Miladinović–Rard report (2007), Table 1, y = 0 (pure MgSO₄): measured isopiestic ionic strengths I (m = I/4) and φ.
 *  Its Table 4 lists the same six φ(exp.) beside φ(calc.) from this model (mean absolute deviation 0.0013). */
export const MGSO4_MEASURED = [[2.8888, 0.5219], [4.2872, 0.5347], [5.8360, 0.5736], [7.7876, 0.6542], [9.5492, 0.7508], [12.5600, 0.9669]].map(([I, phi]) => ({ m: I / 4, phi }));

/** Acetic acid, a weak electrolyte: degree of ionization α from Ka = α² m/(1 − α) (ideal, molality ≈ concentration). */
export const KA_ACETIC = 1.8e-5;
export const alphaWeak = (Ka, m) => (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * m)) / (2 * m);

/** The salts of the 11.8 model; i = νφ is the effective number of particles per formula unit (osmotic). */
export const ELECTROLYTES = {
  NaCl: { name: 'NaCl', nu: 2, kind: 'strong (1:1)', phi: m => PHI_NACL[m], tag: 'evaluated', source: PHI_SOURCES.hamerWu },
  CaCl2: { name: 'CaCl₂', nu: 3, kind: 'strong (2:1)', phi: m => PHI_CACL2[m], tag: 'evaluated', source: PHI_SOURCES.staples },
  MgSO4: { name: 'MgSO₄', nu: 2, kind: 'strong (2:2)', phi: m => phiMgSO4(m), tag: 'evaluated (model)', source: PHI_SOURCES.rard },
  HOAc: { name: 'CH₃COOH', nu: 2, kind: 'weak', i: m => 1 + alphaWeak(KA_ACETIC, m), tag: 'calculated', source: 'Ka = 1.8 × 10⁻⁵ at 25 °C, ideal weak-acid equilibrium' },
};
/** Effective particle multiplier at molality m: i = νφ (strong) or 1 + α (weak, one extra particle per ionized molecule). */
export function iEffective(key, m) {
  const e = ELECTROLYTES[key];
  if (e.i) return { m, i: e.i(m), phi: null, nu: e.nu, tag: e.tag };
  const phi = e.phi(m);
  return { m, phi, nu: e.nu, i: e.nu * phi, tag: e.tag };
}
/** Apparent van 't Hoff factor from a measured freezing-point depression: i = ΔTf / (Kf m). */
export const iApparent = (dT, m, Kf = 1.86) => dT / (Kf * m);

/* ---------- 11.9 Molar mass from colligative properties ---------- */

/** Molar mass (g/mol) from a freezing-point depression: M = Kf · g(solute) / (ΔTf · kg(solvent)). */
export const molarMassFP = (Kf, gSolute, kgSolvent, dT) => (Kf * gSolute) / (dT * kgSolvent);
/** The same with standard uncertainties (10.1 quadrature for a product and quotient; Kf taken as exact). */
export function molarMassFPu({ Kf, g, ug, kg, ukg, T0, uT0, T, uT }) {
  const dT = T0 - T, udT = Math.hypot(uT0, uT), M = molarMassFP(Kf, g, kg, dT);
  const rel = [ug / g, ukg / kg, udT / dT], u = quadRel(M, [g, ug], [kg, ukg], [dT, udT]);
  const tot = rel.reduce((a, r) => a + r * r, 0);
  return { dT, udT, M, u, share: { solute: (rel[0] ** 2) / tot, solvent: (rel[1] ** 2) / tot, dT: (rel[2] ** 2) / tot } };
}

/** Synthetic cryoscopy series of 11.9: w grams of solute per kilogram of solvent, true M = 150.0 g/mol, Kf = 1.860. */
export const SERIES = { w: [20.0, 40.0, 60.0, 80.0], M: 150.0, Kf: 1.860 };
export const ERROR_MODES = ['none', 'offset', 'reference', 'drift', 'gain'];
/** The depressions a student would calculate under each error mode (all synthetic):
 *   none       true ΔT = Kf w / M;
 *   offset     the probe reads 0.12 °C high on every reading, pure solvent included: the shift cancels in ΔT;
 *   reference  the probe reads 0.12 °C high, but the textbook 0.00 °C is used for the pure solvent: ΔT 0.12 °C too small;
 *   drift      the reading creeps up 0.020 °C per run after the pure-solvent reading: run k gives ΔT 0.020k °C too small;
 *   gain       the probe stretches every temperature difference by 5%: ΔT × 1.05. */
export function seriesDT(mode, { w, M, Kf } = SERIES) {
  const t = w.map(x => (Kf * x) / M);
  if (mode === 'reference') return t.map(d => d - 0.12);
  if (mode === 'drift') return t.map((d, k) => d - 0.020 * (k + 1));
  if (mode === 'gain') return t.map(d => d * 1.05);
  return t.map(d => d + 0.12 - 0.12);   // 'none' and 'offset' (the shared offset cancels exactly)
}
/** Molar mass three ways from a series: one point (the second, w = 40.0), a fit through the origin, and a free fit. */
export function seriesMolarMass(mode, s = SERIES) {
  const dT = seriesDT(mode, s), line = fitLine(s.w, dT), orig = fitOrigin(s.w, dT);
  return { dT, single: (s.Kf * s.w[1]) / dT[1], origin: s.Kf / orig.m, free: s.Kf / line.m, line, orig };
}

/** Osmometry of a polymer (synthetic, 25.0 °C): Π/(cRT) = 1/M + B c, so a free straight-line fit of Π/(cRT) against the
 *  mass concentration c (g/L) has intercept 1/M (mol/g). */
export const OSMOMETRY = { c: [2.0, 4.0, 6.0, 8.0], y: [2.74e-5, 2.98e-5, 3.22e-5, 3.46e-5], T: 298.15 };
export function osmometryM({ c, y } = OSMOMETRY) {
  const f = fitLine(c, y);
  return { fit: f, M: 1 / f.b, B: f.m };
}
