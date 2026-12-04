// Solving PV = nRT for any variable, with units and significant figures (lesson 4.12).
// No page code here, so every rearrangement, conversion and edge case is tested in Node (test/gaslaw.test.mjs).
//
// Rounding: every intermediate value is kept unrounded inside the calculation (T in kelvin, converted volumes);
// only the values written into the steps are rounded, and the answer is rounded once, at the end.
//
// The solver works the way a student should: it picks the value of R that matches the pressure unit,
// converts every other quantity to match that R, rearranges, substitutes with units, and rounds once,
// to the fewest significant figures in the data. Unit-conversion factors and R are exact or carry
// more figures than any data, so they never limit the answer.
import { readNumber, sigFigs, formatNumber } from './ui.js';

/**
 * R = N_A × k, exact under the SI since 2019 (both constants are defined exactly; NIST, CODATA 2022):
 * N_A = 6.022 140 76 × 10²³ mol⁻¹ and k = 1.380 649 × 10⁻²³ J/K, so R = 8.314 462 618 153 24 J/(mol·K) exactly.
 * The values printed for students (8.314, 0.08206, 62.36) are rounded approximations of it. Every value here is derived from it.
 */
export const N_A = 6.02214076e23, K_B = 1.380649e-23;
export const R_SI = N_A * K_B;
const RL = per => R_SI / per;   // R in L·(unit)/(mol·K), given the unit's size in Pa ÷ 1000 (L = 10⁻³ m³)
/** R in the units that go with each pressure unit (volume in L, except Pa, which goes with m³). */
export const R_FOR = {
  atm: { R: RL(101.325), shown: '0.08206', unit: 'L·atm/(mol·K)', V: 'L' },
  mmHg: { R: RL(101.325 / 760), shown: '62.36', unit: 'L·mmHg/(mol·K)', V: 'L' },
  torr: { R: RL(101.325 / 760), shown: '62.36', unit: 'L·torr/(mol·K)', V: 'L' },
  kPa: { R: RL(1), shown: '8.314', unit: 'L·kPa/(mol·K)', V: 'L' },
  bar: { R: RL(100), shown: '0.08314', unit: 'L·bar/(mol·K)', V: 'L' },
  Pa: { R: R_SI, shown: '8.314', unit: 'J/(mol·K) = Pa·m³/(mol·K)', V: 'm³' },
};
/** Pressure units, in atm per unit (all exact). */
export const P_UNITS = { atm: 1, mmHg: 1 / 760, torr: 1 / 760, kPa: 1 / 101.325, bar: 1 / 1.01325, Pa: 1 / 101325 };
/** Volume units, in L per unit (exact). */
export const V_UNITS = { L: 1, mL: 0.001, 'm³': 1000 };
export const T_UNITS = ['K', '°C'];
export const FIND = { P: 'pressure', V: 'volume', n: 'amount (moles)', T: 'temperature', M: 'molar mass', d: 'density' };
/** What each kind of problem needs. */
export const NEEDS = { P: ['n', 'V', 'T'], V: ['P', 'n', 'T'], n: ['P', 'V', 'T'], T: ['P', 'V', 'n'], M: ['m', 'P', 'V', 'T'], d: ['P', 'M', 'T'] };
const NAME = { P: 'pressure P', V: 'volume V', n: 'amount n', T: 'temperature T', m: 'mass m', M: 'molar mass M' };

const fig = (text) => { const f = sigFigs(text); return f ? f[1] : null; };   // "250" counts as 3 (the generous reading)
const dp = text => { const m = String(text).trim().match(/\.(\d*)/); return m ? m[1].length : 0; };
const show = (v, sf) => formatNumber(v, sf).replace('-', '−');
/** A kelvin value rounded to sf figures, then converted to °C keeping the same decimal places: 305 K → 32 °C. */
export const celsius = (K, sf) => { const d = Math.max(0, sf - 1 - Math.floor(Math.log10(Math.abs(K)))); return (Number(K.toPrecision(sf)) - 273.15).toFixed(d).replace('-', '−'); };

/**
 * Solves an ideal-gas problem.
 *   find: 'P' | 'V' | 'n' | 'T' | 'M' | 'd'
 *   given: { P: {text, unit}, V: {text, unit}, n: {text}, T: {text, unit}, m: {text}, M: {text} }  (only the ones needed)
 *   out: the unit wanted for the answer (a pressure unit for P, 'L' or 'mL' for V, 'K' or '°C' for T)
 * Returns { ok: true, value, unit, sf, text, steps: [...], meaning, warnings: [...] } or { ok: false, errors: [...] }.
 */
export function solveGas(find, given, out) {
  const errors = [], warnings = [], steps = [];
  if (!NEEDS[find]) return { ok: false, errors: [`Choose what to solve for: ${Object.keys(FIND).join(', ')}.`] };
  const q = {}, figs = [];
  for (const k of NEEDS[find]) {
    const g = given?.[k] ?? {}, v = readNumber(g.text ?? '');
    if (!Number.isFinite(v)) { errors.push(`Enter a number for the ${NAME[k]}.`); continue; }
    const f = fig(g.text);
    if (k === 'P') {
      if (!(g.unit in P_UNITS)) { errors.push(`Choose a pressure unit (${Object.keys(P_UNITS).join(', ')}).`); continue; }
      if (v <= 0) { errors.push('The pressure must be greater than zero.'); continue; }
      q.P = { v, unit: g.unit, text: g.text.trim() }; figs.push([f, 'P']);
    } else if (k === 'V') {
      if (!(g.unit in V_UNITS)) { errors.push(`Choose a volume unit (${Object.keys(V_UNITS).join(', ')}).`); continue; }
      if (v <= 0) { errors.push('The volume must be greater than zero: a gas always fills some space.'); continue; }
      q.V = { v, unit: g.unit, text: g.text.trim() }; figs.push([f, 'V']);
    } else if (k === 'T') {
      if (!T_UNITS.includes(g.unit)) { errors.push('Choose a temperature unit (K or °C).'); continue; }
      const K = g.unit === '°C' ? v + 273.15 : v;
      if (K <= 0) { errors.push(`${g.text.trim()} ${g.unit} is ${g.unit === '°C' ? `${show(K, 4)} K, ` : ''}at or below absolute zero (0 K = −273.15 °C). No gas can have that temperature.`); continue; }
      // a Celsius reading keeps its decimal places when 273.15 is added
      // round half up, robust to binary error (298.15 is stored as 298.1499…, which toFixed would round down)
      const Ktext = g.unit === '°C' ? (Math.round(K * 10 ** dp(g.text) + 1e-9) / 10 ** dp(g.text)).toFixed(dp(g.text)) : g.text.trim();
      q.T = { v: K, text: g.text.trim(), unit: g.unit, Ktext }; figs.push([fig(Ktext), 'T']);
      if (K < 50) warnings.push(`${Ktext} K is far colder than any ordinary gas sample (most gases are liquid or solid there). Check that the unit should not be °C.`);
    } else {
      if (v <= 0) { errors.push(`The ${NAME[k]} must be greater than zero.`); continue; }
      q[k] = { v, text: g.text.trim() }; figs.push([f, k]);
    }
  }
  if (find === 'P' && out !== undefined && !(out in P_UNITS)) errors.push('Choose a unit for the pressure.');
  if (find === 'V' && out !== undefined && !['L', 'mL'].includes(out)) errors.push('Choose L or mL for the volume.');
  if (errors.length) return { ok: false, errors };

  // Which R: the one matching the pressure unit (given, or wanted for the answer).
  const pUnit = find === 'P' ? (out ?? 'atm') : q.P.unit, r = R_FOR[pUnit], Vw = r.V;
  steps.push(`Choose R to match the pressure unit, ${pUnit}: R = ${r.shown} ${r.unit}.${Vw === 'm³' ? ' With pascals, volume must be in m³.' : ''}`);
  if (q.T) steps.push(q.T.unit === '°C'
    ? `Temperature must be in kelvin: T = ${q.T.text} °C + 273.15 = ${q.T.Ktext} K to the decimal places of the data${Number(q.T.Ktext) !== q.T.v ? ` (the calculation keeps the unrounded ${+q.T.v.toFixed(6)} K; only the displayed value is rounded)` : ''}.`
    : `T = ${q.T.text} K, already in kelvin.`);
  let Vw_v;
  if (q.V) {
    Vw_v = q.V.v * V_UNITS[q.V.unit] / V_UNITS[Vw];
    if (q.V.unit !== Vw) steps.push(`Volume must be in ${Vw} to match R: V = ${q.V.text} ${q.V.unit} = ${show(Vw_v, Math.max(4, fig(q.V.text) ?? 4))} ${Vw} (an exact conversion; the calculation uses the unrounded value).`);
  }
  const sf = Math.min(...figs.map(f => f[0] ?? 3)), lim = figs.filter(f => f[0] === sf).map(f => NAME[f[1]]);
  const T = q.T?.v, n = q.n?.v, P = q.P?.v, Rv = r.R;
  let value, unit, eqn, sub, units, meaning;

  if (find === 'P') {
    eqn = 'P = nRT ÷ V'; value = n * Rv * T / Vw_v; unit = pUnit;
    sub = `P = (${q.n.text} mol)(${r.shown} ${r.unit})(${q.T.Ktext} K) ÷ (${show(Vw_v, 4)} ${Vw})`;
    units = `mol × ${r.unit} × K ÷ ${Vw} = ${pUnit}`;
    meaning = `${q.n.text} mol of any ideal gas at ${q.T.Ktext} K in ${q.V.text} ${q.V.unit} pushes on its container with ${show(value, sf)} ${pUnit}.`;
  } else if (find === 'V') {
    eqn = 'V = nRT ÷ P'; value = n * Rv * T / P; unit = Vw;
    sub = `V = (${q.n.text} mol)(${r.shown} ${r.unit})(${q.T.Ktext} K) ÷ (${q.P.text} ${pUnit})`;
    units = `mol × ${r.unit} × K ÷ ${pUnit} = ${Vw}`;
    const want = out ?? 'L', inL = value * V_UNITS[Vw];
    if (want !== Vw) { value = inL / V_UNITS[want]; unit = want; }
    meaning = `At ${q.P.text} ${pUnit} and ${q.T.Ktext} K, ${q.n.text} mol of any ideal gas fills ${show(value, sf)} ${unit}, whatever the gas.`;
  } else if (find === 'n') {
    eqn = 'n = PV ÷ (RT)'; value = P * Vw_v / (Rv * T); unit = 'mol';
    sub = `n = (${q.P.text} ${pUnit})(${show(Vw_v, 4)} ${Vw}) ÷ ((${r.shown} ${r.unit})(${q.T.Ktext} K))`;
    units = `${pUnit} × ${Vw} ÷ (${r.unit} × K) = mol`;
    meaning = `That is ${show(value * 6.02214076e23, sf)} particles: Avogadro’s number times the moles.`;
  } else if (find === 'T') {
    eqn = 'T = PV ÷ (nR)'; value = P * Vw_v / (n * Rv); unit = 'K';
    sub = `T = (${q.P.text} ${pUnit})(${show(Vw_v, 4)} ${Vw}) ÷ ((${q.n.text} mol)(${r.shown} ${r.unit}))`;
    units = `${pUnit} × ${Vw} ÷ (mol × ${r.unit}) = K`;
    if (out === '°C') { value -= 273.15; unit = '°C'; }
    meaning = `The gas must be at ${show(unit === '°C' ? value + 273.15 : value, sf)} K${unit === '°C' ? `, which is ${celsius(value + 273.15, sf)} °C` : ''}. The answer comes out in kelvin; convert to °C only at the end, keeping the same decimal places.`;
  } else if (find === 'M') {
    eqn = 'M = mRT ÷ (PV)   (from n = m ÷ M)'; value = q.m.v * Rv * T / (P * Vw_v); unit = 'g/mol';
    sub = `M = (${q.m.text} g)(${r.shown} ${r.unit})(${q.T.Ktext} K) ÷ ((${q.P.text} ${pUnit})(${show(Vw_v, 4)} ${Vw}))`;
    units = `g × ${r.unit} × K ÷ (${pUnit} × ${Vw}) = g/mol`;
    meaning = `Compare ${show(value, sf)} g/mol with the molar masses of likely gases to identify it.`;
  } else {
    eqn = 'd = PM ÷ (RT)   (from n ÷ V = P ÷ RT, times M)'; unit = Vw === 'm³' ? 'g/m³' : 'g/L'; value = P * q.M.v / (Rv * T);
    sub = `d = (${q.P.text} ${pUnit})(${q.M.text} g/mol) ÷ ((${r.shown} ${r.unit})(${q.T.Ktext} K))`;
    units = `${pUnit} × g/mol ÷ (${r.unit} × K) = ${unit}`;
    const air = 1 * 28.96 / (0.082057366 * 298.15);   // dry air at 1 atm and 25 °C, g/L
    meaning = `A denser gas than air (about ${air.toFixed(2)} g/L at 1 atm and 25 °C) sinks in it; a less dense one rises. Density rises with P and M and falls with T.`;
  }
  steps.push(`Rearrange PV = nRT: ${eqn}.`);
  steps.push(`Substitute, with units: ${sub}.`);
  steps.push(`Check the units: ${units}.`);
  if (!Number.isFinite(value)) return { ok: false, errors: ['These values do not give a finite answer.'] };
  if (find === 'T' && unit === '°C' && value + 273.15 <= 0) return { ok: false, errors: ['These values give a temperature at or below absolute zero, which is impossible: check them.'] };
  const text = unit === '°C' ? `${celsius(value + 273.15, sf)} °C` : `${show(value, sf)} ${unit}`;
  steps.push(unit === '°C'
    ? `Answer: ${show(value + 273.15, sf)} K to ${sf} significant figure${sf === 1 ? '' : 's'}, the fewest in the data (${lim.join(', ')}); subtracting 273.15 keeps the same decimal places: ${text}.`
    : `Answer: ${text}, to ${sf} significant figure${sf === 1 ? '' : 's'}, the fewest in the data (${lim.join(', ')}).`);
  return { ok: true, value, unit, sf, text, steps, meaning, warnings };
}
