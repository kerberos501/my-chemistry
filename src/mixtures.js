// Gas mixtures and collecting a gas over water (lesson 4.14). No page code here; tested in test/mixtures.test.mjs.
//
// Water's vapor pressure and liquid density come from IAPWS, "Revised Supplementary Release on Saturation Properties
// of Ordinary Water Substance", IAPWS SR1-86(1992) (W. Wagner and A. Pruss), equations (1) and (2), valid from the
// triple point to the critical point, 273.16 K to 647.096 K. Its verification table is reproduced in the tests:
// p = 611.657 Pa at 273.16 K and 0.101325 MPa at 373.1243 K; liquid density 999.789 and 958.365 kg/m³.
// The engine evaluates the equation at any temperature in that range; the lesson's 5-100 °C table is a classroom
// selection of its values. Gas collection over water (collect) is limited to 0.01-100 °C, an open trough near 1 atm.
import { readNumber, sigFigs, formatNumber } from './ui.js';

const TC = 647.096, PC = 22.064e6, RHOC = 322;   // K, Pa, kg/m³ (IAPWS SR1-86(1992), section 2)
const A = [-7.85951783, 1.84408259, -11.7866497, 22.6807411, -15.9618719, 1.80122502];
const B = [1.99274064, 1.09965342, -0.510839303, -1.75493479, -45.5170352, -6.74694450e5];
export const T_MIN = 273.16, T_MAX = 647.096;
export const MMHG_PA = 101325 / 760;   // Pa per mmHg (exact by the definition 760 mmHg = 1 atm, as used in chemistry)
export const G = 9.80665;              // m/s², standard gravity (exact by definition)
export const R_LATM = 6.02214076e23 * 1.380649e-23 / 101.325;   // L·atm/(mol·K), exact

/** Water's saturation vapor pressure, Pa, at T kelvin: IAPWS SR1-86(1992), equation (1). */
export function psat(T) {
  if (!(T >= T_MIN && T <= T_MAX)) return NaN;
  const t = 1 - T / TC;
  return PC * Math.exp((TC / T) * (A[0] * t + A[1] * t ** 1.5 + A[2] * t ** 3 + A[3] * t ** 3.5 + A[4] * t ** 4 + A[5] * t ** 7.5));
}
/** Density of liquid water at saturation, kg/m³, at T kelvin: IAPWS SR1-86(1992), equation (2). */
export function rhoLiquid(T) {
  if (!(T >= T_MIN && T <= T_MAX)) return NaN;
  const t = 1 - T / TC, e = [1 / 3, 2 / 3, 5 / 3, 16 / 3, 43 / 3, 110 / 3];
  return RHOC * (1 + B.reduce((s, b, i) => s + b * t ** e[i], 0));
}

/** The vapor-pressure table printed in lesson 4.14: °C, mmHg and kPa, each to 4 significant figures. */
export const TABLE_TEMPS = [5, 10, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 40, 45, 50, 60, 70, 80, 90, 100];
export const vaporTable = () => TABLE_TEMPS.map(c => { const p = psat(c + 273.15); return [c, Number((p / MMHG_PA).toPrecision(4)), Number((p / 1000).toPrecision(4))]; });
/** Linear interpolation in the printed table (mmHg), as a student would do between two rows. */
export function interpolate(c) {
  const t = vaporTable();
  if (c < t[0][0] || c > t.at(-1)[0]) return NaN;
  for (let i = 1; i < t.length; i++) if (c <= t[i][0]) { const [c0, p0] = t[i - 1], [c1, p1] = t[i]; return p0 + (p1 - p0) * (c - c0) / (c1 - c0); }
  return NaN;
}

/** The temperature, °C, at which water boils under a pressure of P mmHg (inverts psat by bisection); NaN outside the range. */
export function boilingPoint(Pmmhg) {
  const p = Pmmhg * MMHG_PA;
  if (!(p >= psat(T_MIN) && p <= PC)) return NaN;
  let lo = T_MIN, hi = T_MAX;
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (psat(m) < p) lo = m; else hi = m; }
  return (lo + hi) / 2 - 273.15;
}

/** Pressure, in mmHg, of a column of water h millimeters tall at T kelvin: ρgh. */
export const waterColumn = (hmm, T) => rhoLiquid(T) * G * (hmm / 1000) / MMHG_PA;

const P_MMHG = { mmHg: 1, torr: 1, atm: 760, kPa: 760 / 101.325 };   // mmHg per unit, exact
const V_L = { L: 1, mL: 0.001 };
const fig = t => { const f = sigFigs(t); return f ? f[1] : null; };
const show = (v, sf) => formatNumber(v, sf).replace('-', '−');
const kelvin = (text, unit) => { const v = readNumber(text); return unit === '°C' ? v + 273.15 : v; };
const kText = (text, unit) => { if (unit !== '°C') return String(text).trim(); const d = (String(text).split('.')[1] ?? '').length; return (Math.round((readNumber(text) + 273.15) * 10 ** d + 1e-9) / 10 ** d).toFixed(d); };

/**
 * Gases mixed without reacting. Each gas is given either as moles (n) or by its own container (P, V, T), and all
 * end up in one container of volume V at temperature T. Moles are conserved; each gas's partial pressure is the
 * pressure it would exert alone in the final container (Dalton's law).
 *   gases: [{ name, n } | { name, P, Punit, V, Vunit, T, Tunit }]   final: { V, Vunit, T, Tunit }   out: pressure unit
 */
export function mix(gases, final, out = 'atm') {
  const errors = [], figs = [], steps = [], parts = [];
  if (!Array.isArray(gases) || gases.length < 1) return { ok: false, errors: ['Add at least one gas.'] };
  const Vf = readNumber(final?.V) * (V_L[final?.Vunit] ?? NaN), Tf = kelvin(final?.T, final?.Tunit);
  if (!(Vf > 0)) errors.push('The final container needs a volume greater than zero.');
  if (!(Tf > 0)) errors.push('The final temperature must be above absolute zero (0 K = −273.15 °C).');
  if (!(out in P_MMHG)) errors.push('Choose a pressure unit for the answer.');
  for (const [i, g] of gases.entries()) {
    const name = g.name ?? `gas ${i + 1}`;
    if (g.n !== undefined) {
      const n = readNumber(g.n);
      if (!(n > 0)) { errors.push(`${name}: the amount must be greater than zero.`); continue; }
      parts.push({ name, n }); figs.push(fig(g.n)); steps.push(`${name}: n = ${g.n} mol (given).`);
    } else {
      const P = readNumber(g.P) * (P_MMHG[g.Punit] ?? NaN) / 760, V = readNumber(g.V) * (V_L[g.Vunit] ?? NaN), T = kelvin(g.T, g.Tunit);
      if (!(P > 0)) { errors.push(`${name}: its starting pressure must be greater than zero.`); continue; }
      if (!(V > 0)) { errors.push(`${name}: its starting volume must be greater than zero.`); continue; }
      if (!(T > 0)) { errors.push(`${name}: its starting temperature must be above absolute zero.`); continue; }
      const n = P * V / (R_LATM * T);
      parts.push({ name, n }); figs.push(fig(g.P), fig(g.V), fig(kText(g.T, g.Tunit)));
      steps.push(`${name}: n = PV ÷ (RT) = (${show(P, 4)} atm)(${show(V, 4)} L) ÷ ((0.08206 L·atm/(mol·K))(${kText(g.T, g.Tunit)} K)) = ${show(n, 4)} mol.`);
    }
  }
  if (errors.length) return { ok: false, errors };
  figs.push(fig(final.V), fig(kText(final.T, final.Tunit)));
  const sf = Math.min(...figs.filter(Boolean)), ntot = parts.reduce((s, p) => s + p.n, 0), conv = P_MMHG[out] / 760;
  steps.push(`Mixing without reaction conserves moles: n(total) = ${parts.map(p => show(p.n, 4)).join(' + ')} = ${show(ntot, 4)} mol.`);
  for (const p of parts) { p.X = p.n / ntot; p.P = p.n * R_LATM * Tf / Vf / conv; }
  const Ptot = parts.reduce((s, p) => s + p.P, 0);
  steps.push(`Each gas fills the whole final container: P(gas) = n(gas)RT ÷ V, with T = ${kText(final.T, final.Tunit)} K and V = ${show(Vf, 4)} L.`);
  for (const p of parts) steps.push(`${p.name}: P = (${show(p.n, 4)} mol)(0.08206 L·atm/(mol·K))(${kText(final.T, final.Tunit)} K) ÷ (${show(Vf, 4)} L) = ${show(p.P, sf)} ${out}; mole fraction X = ${show(p.n, 4)} ÷ ${show(ntot, 4)} = ${show(p.X, sf)}.`);
  steps.push(`Dalton’s law: P(total) = ${parts.map(p => show(p.P, sf)).join(' + ')} = ${show(Ptot, sf)} ${out}. Check: P(gas) = X × P(total) for each gas.`);
  return { ok: true, parts, ntot, Ptot, unit: out, sf, text: `${show(Ptot, sf)} ${out}`, steps };
}

/**
 * Collecting a gas over water. The gas inside the tube is wet: P(inside) = P(gas) + P(water vapor).
 * level: millimeters the water inside the tube stands above the water outside (negative if below).
 * Water standing higher inside means the gas is pulling it up: P(inside) = P(atm) − ρgh. Lower inside: P(inside) > P(atm).
 *   { Patm, Punit, T (°C), V?, Vunit? }  Returns the inside pressure, water's vapor pressure, dry-gas pressure and moles.
 */
export function collect({ Patm, Punit = 'mmHg', T, level = '0', V, Vunit = 'L' }) {
  const errors = [], P0 = readNumber(Patm) * (P_MMHG[Punit] ?? NaN), c = readNumber(T), K = c + 273.15, h = readNumber(level);
  if (!(P0 > 0)) errors.push('Physically impossible: enter a positive atmospheric pressure.');
  if (!Number.isFinite(c)) errors.push('Enter the water temperature in °C.');
  else if (K < T_MIN) errors.push('Outside this model’s range: it covers water from 0.01 °C (water’s triple point) to 100 °C. Below about 0 °C, at ordinary pressures, the water freezes, leaving no liquid to collect over.');
  else if (c > 100) errors.push('Outside this model’s range: it covers ordinary open-trough collection, from 0.01 °C to 100 °C. Near 1 atm, water above about 100 °C would boil; liquid water hotter than that needs a higher pressure, which this model does not include.');
  if (!Number.isFinite(h)) errors.push('Enter the difference in water levels (0 if they are equal).');
  if (errors.length) return { ok: false, errors };
  const pw = psat(K) / MMHG_PA, col = waterColumn(h, K), Pin = P0 - col, Pdry = Pin - pw, steps = [];
  steps.push(`Water’s vapor pressure at ${T} °C (IAPWS): ${show(pw, 4)} mmHg.`);
  if (h === 0) steps.push(`The water levels inside and outside are equal, so the gas in the tube is at atmospheric pressure: P(inside) = ${show(P0, 4)} mmHg.`);
  else steps.push(`The water inside stands ${Math.abs(h)} mm ${h > 0 ? 'above' : 'below'} the water outside. A water column of ${Math.abs(h)} mm presses ρgh = ${show(Math.abs(col), 3)} mmHg (water is about 13.6 times less dense than mercury), so P(inside) = ${show(P0, 4)} ${h > 0 ? '−' : '+'} ${show(Math.abs(col), 3)} = ${show(Pin, 4)} mmHg.`);
  if (!(Pin > 0)) return { ok: false, errors: [`Physically impossible: a water column ${Math.abs(h)} mm tall presses ${show(Math.abs(col), 4)} mmHg, more than the ${show(P0, 4)} mmHg atmosphere can hold up (about 10 m of water), so the water could not stand this high in the tube.`] };
  if (pw >= Pin) { const b = boilingPoint(Pin); return { ok: false, errors: [`Not possible at these conditions: at ${T} °C water’s vapor pressure (${show(pw, 4)} mmHg) is at least the pressure in the tube (${show(Pin, 4)} mmHg${h ? ', corrected for the water levels' : ''}). The water would boil, and no dry gas could be measured. ${Number.isFinite(b) ? `Boiling depends on pressure: at ${show(Pin, 4)} mmHg water boils at about ${b.toFixed(1)} °C.` : 'That is below water’s triple-point pressure (4.588 mmHg), where liquid water cannot exist at all.'}`] }; }
  steps.push(`The collected gas is wet. Dalton’s law: P(inside) = P(gas) + P(water), so P(gas) = ${show(Pin, 4)} − ${show(pw, 4)} = ${show(Pdry, 4)} mmHg.`);
  const out = { ok: true, Pin, pw, col, Pdry, steps, n: null };
  if (V !== undefined && V !== '') {
    const Vl = readNumber(V) * (V_L[Vunit] ?? NaN);
    if (!(Vl > 0)) return { ok: false, errors: ['Physically impossible: the volume of gas must be greater than zero.'] };
    // Significant figures: the volume's figures; the temperature's figures counted in kelvin, as the other engines do
    // (5.0 °C is 278.2 K, four figures, not two); and the dry-gas pressure's figures after the subtraction, which keeps
    // the decimal places of the barometer reading (the tabulated vapor pressure is more precise).
    // (The decimal places are counted in the barometer's own unit: 0.99 atm − 0.03 atm = 0.96 atm, two figures.)
    const dec = String(Patm).trim().split('.')[1]?.length ?? 0, inUnit = Pdry / (P_MMHG[Punit] ?? 1);
    const sfP = Math.max(1, Math.floor(Math.log10(inUnit)) + 1 + dec);
    const sf = Math.min(fig(V) ?? 3, fig(kText(T, '°C')) ?? 3, sfP);
    out.n = (Pdry / 760) * Vl / (R_LATM * K); out.sf = sf;
    steps.push(`Moles of dry gas: n = P(gas)V ÷ (RT) = (${show(Pdry / 760, 4)} atm)(${show(Vl, 4)} L) ÷ ((0.08206 L·atm/(mol·K))(${kText(T, '°C')} K)) = ${show(out.n, sf)} mol.`);
  }
  return out;
}
