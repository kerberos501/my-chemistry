// ICE tables: the logic, separate from any page, so lesson 5.5's builder and later acid–base and solubility lessons can
// share it. Tested in test/ice.test.mjs; drawn with src/ice-table.js.
//
// A reaction is a list of species { id, ce, nu, phase } (ν negative for reactants; phase 'g', 'aq', 's' or 'l').
// Amounts are concentrations (mol/L) for K_c or partial pressures (atm or bar) for K_p, in a rigid container at constant
// temperature, where both change in proportion to the coefficients. Pure solids and liquids have no concentration or
// partial pressure in the table and are left out of K.
import { readNumber } from './ui.js';

export const inK = s => s.phase === 'g' || s.phase === 'aq';
const tol = v => 1e-12 * Math.max(1, Math.abs(v));

/** The extent per liter (or per atm) x and the equilibrium row from a starting row and one measured equilibrium value.
 *  init: one number per species (null for solids and liquids). measured: { i, value }.
 *  Returns { ok: true, x, eq } or { ok: false, reason } with a reason a student can act on. */
export function fromMeasured(rx, init, measured, unit = 'M') {
  const s = rx.species[measured.i];
  if (!s) return { ok: false, reason: 'Choose which species was measured.' };
  if (!inK(s)) return { ok: false, reason: `${s.ce} is a pure ${s.phase === 's' ? 'solid' : 'liquid'}: it has no ${unit === 'M' ? 'concentration' : 'partial pressure'} to measure in the table.` };
  if (!(measured.value >= 0) || !Number.isFinite(measured.value)) return { ok: false, reason: 'A measured concentration or pressure cannot be negative.' };
  const bad = startProblem(rx, init); if (bad) return bad;
  const x = (measured.value - init[measured.i]) / s.nu;
  return smallChange(withX(rx, init, x, unit), Math.abs(measured.value - init[measured.i]), init[measured.i], unit);
}

const startProblem = (rx, init) => { for (const [k, t] of rx.species.entries()) if (inK(t) && !(init[k] >= 0 && Number.isFinite(init[k]))) return { ok: false, reason: `Give a starting value of zero or more for ${t.ce}.` }; return null; };
/** A change that is a tiny difference between two nearly equal numbers fixes x poorly (lesson 5.5, significant figures). */
function smallChange(res, change, start, unit) {
  if (res.ok && change > 0 && change < 1e-3 * start && !res.warning) res.warning = `The measured change (${fmt(change)} ${unit}) is less than 0.1 % of the starting value, so x, and therefore K, is poorly determined. Measure a quantity that changes more.`;
  return res;
}

/** The same from a measured total pressure (gases only): Σ P = Σ P₀ + Δn·x, so x = (P_total − Σ P₀) ÷ Δn. */
export function fromTotal(rx, init, total, unit = 'atm') {
  const gases = rx.species.map((s, k) => [s, k]).filter(([s]) => s.phase === 'g');
  if (rx.species.some(s => s.phase === 'aq')) return { ok: false, reason: 'A total pressure works only when every species in K is a gas.' };
  const dn = gases.reduce((a, [s]) => a + s.nu, 0), p0 = gases.reduce((a, [, k]) => a + init[k], 0);
  if (dn === 0) return { ok: false, reason: 'The moles of gas are the same on both sides (Δn = 0), so the total pressure never changes and cannot reveal x.' };
  if (!(total > 0)) return { ok: false, reason: 'A total pressure must be greater than zero.' };
  const bad = startProblem(rx, init); if (bad) return bad;
  return smallChange(withX(rx, init, (total - p0) / dn, unit), Math.abs(total - p0), p0, unit);
}

function withX(rx, init, x, unit) {
  const eq = rx.species.map((s, k) => (inK(s) ? init[k] + s.nu * x : null));
  for (const [k, s] of rx.species.entries()) {
    if (!inK(s)) continue;
    if (eq[k] < -tol(init[k])) {
      const most = s.nu < 0 ? `at most ${fmt(init[k] / -s.nu)} ${unit} of reaction` : `the reverse reaction only until ${s.ce} is used up`;
      return { ok: false, reason: `Impossible: this would leave ${s.ce} at ${fmt(eq[k])} ${unit}, a negative amount. The starting ${s.ce} allows ${most}; check the measurement or the starting values.` };
    }
    if (eq[k] < 0) eq[k] = 0;
  }
  const zero = rx.species.find((s, k) => inK(s) && eq[k] === 0);
  if (zero) return { ok: false, reason: `This would leave ${zero.ce} at exactly zero. An equilibrium mixture contains some of every species in K (otherwise K would be 0 or infinitely large), so this cannot be an equilibrium; check the measurement or the starting values.` };
  const res = { ok: true, x, eq };
  const used = rx.species.find((s, k) => inK(s) && init[k] > 0 && eq[k] < 1e-6 * init[k]);
  if (used) res.warning = `${used.ce} is almost used up (less than a millionth of its starting value remains), and its equilibrium value is a small difference of nearly equal numbers, so K is poorly determined.`;
  return res;
}

const fmt = v => (Math.abs(v) >= 1e-3 && Math.abs(v) < 1e4 ? Number(v.toPrecision(3)).toString() : v.toExponential(2));

/** K from the equilibrium row (solids and liquids left out). Infinity if a reactant in K is zero. */
export function kFrom(rx, eq) {
  let lnK = 0;
  for (const [k, s] of rx.species.entries()) if (inK(s)) lnK += s.nu * Math.log(eq[k]);
  return Math.exp(lnK);
}

/** The Change row as TeX, for a forward (dir = 1) or reverse (dir = −1) reaction: −2x, +x, … ; '—' for solids. */
export const changeCells = (rx, dir = 1) => rx.species.map(s => (inK(s) ? `$${s.nu * dir < 0 ? '-' : '+'}${Math.abs(s.nu) === 1 ? '' : Math.abs(s.nu)}x$` : '—'));

/** An ICE object for src/ice-table.js from a starting row and a result. Values to `sf` significant figures. */
export function toIce(rx, init, res, { unit = 'M', caption, sf = 3 } = {}) {
  const shown = rx.species.map((s, k) => [s, k]).filter(([s]) => inK(s));
  const num = v => (v === 0 ? '0' : Math.abs(v) >= 1e-3 && Math.abs(v) < 1e4 ? v.toPrecision(sf) : `$${v.toExponential(sf - 1).replace(/e([+-]?)(\d+)/, (m, sg, e) => ` \\times 10^{${sg === '-' ? '-' : ''}${e}}`)}$`);
  const dir = res.x < 0 ? -1 : 1, ch = changeCells(rx, dir);
  return { caption: caption ?? 'ICE table', unit, head: shown.map(([s]) => `$\\ce{${s.ce}}$`),
    rows: [{ label: 'Initial', cells: shown.map(([, k]) => num(init[k])) }, { label: 'Change', cells: shown.map(([, k]) => ch[k]) }, { label: 'Equilibrium', cells: shown.map(([, k]) => num(res.eq[k])) }] };
}

/** Marks a typed value against the right one: right when within one unit in the third significant figure (the
 *  table shows three), or within 1 × 10⁻⁶ of zero. */
export function mark(typed, right) {
  const v = readNumber(String(typed));
  if (v === null || !Number.isFinite(v)) return 'unread';
  if (right === 0) return Math.abs(v) <= 1e-6 ? 'right' : 'wrong';
  const place = 10 ** (Math.floor(Math.log10(Math.abs(right))) - 2);
  return Math.abs(v - right) <= place * (1 + 1e-9) ? 'right' : 'wrong';
}
