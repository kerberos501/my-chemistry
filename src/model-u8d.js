// M8.4 — the Nernst explorer (Phase P8-C2), mounted for lesson 8.5. Choose a cell, set the two ion concentrations
// (ideal, mol/L, on logarithmic sliders), and read Q, E and the direction; the graph is E against log₁₀Q, a straight line
// that crosses E = 0 where Q = K. The run-down panel follows a finite-volume cell (0.100 L per compartment) from its
// starting composition to equilibrium by progress, not by time. All numbers come from src/nernst.js; this file only draws.
import { esc, shell, chips, onChips, slider, dataTable, putTable, SVGT } from './model-kit.js';
import { SYSTEMS, SLOPE, standard, nernst, line, rundown } from './nernst.js';
import { pow10 } from './cell.js';

export const LOG_RANGE = [-4, 0];          // the model's slider range for concentrations, mol/L (a model limit, not a law)
export const VOL = 0.100;                  // L per compartment in the run-down
/** Signed number with a typographic minus; a value that rounds to zero is written without a sign (never “−0.0000”). */
export const sgn = (v, d) => { const t = Math.abs(v).toFixed(d); return Number(t) === 0 ? t : `${v < 0 ? '−' : '+'}${t}`; };
const SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/** An amount in scientific notation, e.g. “1.000 × 10⁻¹ mol”. */
export function sciText(x, unit, d = 3) {
  if (!(x > 0)) return `0 ${unit}`;
  const e = Math.floor(Math.log10(x)), m = x / 10 ** e, r = Number(m.toFixed(d)) >= 10 ? [1, e + 1] : [m, e];
  return r[1] === 0 ? `${r[0].toFixed(d)} ${unit}` : `${r[0].toFixed(d)} × 10${String(r[1]).replace('-', '⁻').replace(/\d/g, k => SUPD[k])} ${unit}`;
}
/** A concentration written from its log₁₀, e.g. "2.0 × 10⁻³ mol/L", or "10⁻³⁷·⁹ mol/L" when it is extremely small. */
export function concText(logc) {
  if (!Number.isFinite(logc)) return 'not defined';
  if (logc < -12) return `${pow10(logc, 1)} mol/L`;
  const e = Math.floor(logc), m = 10 ** (logc - e);
  const mm = Number(m.toFixed(1)) >= 10 ? 1 : m, ee = Number(m.toFixed(1)) >= 10 ? e + 1 : e;
  return ee === 0 ? `${mm.toFixed(1)} mol/L` : `${mm.toFixed(1)} × 10${String(ee).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])} mol/L`;
}
/** The x range of the graph: from below the current log Q to past log K, always finite. */
export function xRange(logQ, logK) {
  const lo = Math.min(-5, Math.floor(logQ) - 1, Math.floor(logK) - 2), hi = Math.max(Math.ceil(logK) + 2, Math.ceil(logQ) + 1, 2);
  return [lo, hi];
}
/** Words for the direction, including what a negative E means. */
export function directionText(r) {
  if (r.direction === 'forward') return `E > 0: the reaction runs as written, so the left electrode is the anode. Q < K.`;
  if (r.direction === 'reverse') return `E < 0: the reaction runs the other way, so the electrode written as the anode is really the cathode. Q > K.`;
  return 'E = 0: Q = K, the cell is at equilibrium and no current flows (a dead cell). E° itself is not zero.';
}

/** Near the end of a run-down with a large K, E is still close to E° although the progress slider is almost at 100 %:
 *  the rest of the fall happens while the last traces of the cathode ion are used (E is continuous in progress, but far
 *  steeper there than one 1 % step can show). r, r0, r99 and eq are the states at p, at the start, at 99 % and at
 *  equilibrium. Returns the note only when E is still above half its start AND at 99 % still above half its present value
 *  (so most of what is left falls in the last step); otherwise ''. */
export function steepNote(sys, r, r0, r99, eq, p) {
  if (!(p >= 0.9 && p < 1) || r.atEquilibrium || !(r.E > 0.5 * r0.E) || !(r99.E > 0.5 * r.E)) return '';
  return `E is still ${sgn(r.E, 4)} V: it stays near its starting value until almost all the ${sys.cathodeIon} is used up. At equilibrium only ${concText(eq.logCc)} of it is left, so most of the remaining fall to E = 0 happens within the last step of this slider (99\u00a0% to 100\u00a0%). The fall is steep but continuous; it is not a jump in the chemistry.`;
}

function mount(host) {
  let si = 0, la = -1, lc = 0, p = 0;
  const $ = shell(host, { label: 'Nernst explorer', title: 'How concentration changes E',
    sub: 'Set the two ion concentrations and read E. Then let the cell run down toward equilibrium.',
    body: `<div>${chips('m85s', SYSTEMS.map(s => s.label), si, 'Cell')}</div>
      <p id="m85eq" class="m81-line"></p>
      <div class="ctrl">${slider('m85a', 'log₁₀ of the anode-side ion concentration', LOG_RANGE[0], LOG_RANGE[1], 0.1, la)}</div>
      <div class="ctrl">${slider('m85c', 'log₁₀ of the cathode-side ion concentration', LOG_RANGE[0], LOG_RANGE[1], 0.1, lc)}</div>
      <div id="m85r" aria-live="polite"></div>
      <div class="scroll fig-scroll"><svg id="m85g" viewBox="0 0 520 280" role="img" aria-labelledby="m85gt m85gd"><title id="m85gt">E against log₁₀Q</title><desc id="m85gd"></desc><g id="m85gg" ${SVGT}></g></svg></div>
      <div id="m85d"></div>
      <h3 class="m81-why">Run-down (0.100 L in each compartment)</h3>
      <div class="ctrl">${slider('m85p', 'progress toward equilibrium (not time), %', 0, 100, 1, 0)}</div>
      <div id="m85rd" aria-live="polite"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>Ideal dilute solutions: concentrations in mol/L stand in for activities; solids have activity 1. Real solutions at these concentrations deviate from ideal behavior.</li>
        <li>E° comes from lesson 8.3’s table (U.S. Geological Survey WATEQ4F data, 1 mol/kg standard state) and is converted to the mol/L basis of Q where the reaction changes the number of dissolved ions (copper–silver: +0.04 mV); 298.15 K.</li>
        <li>The sliders cover 1 × 10⁻⁴ to 1 mol/L. That is this model’s range, not a limit of chemistry.</li>
        <li>Run-down: each compartment holds 0.100 L, nothing else reacts, and the electrodes never run out. The slider measures progress toward equilibrium, not time: no rate is modeled.</li></ul></details>` });

  const sys = () => SYSTEMS[si];
  const draw = () => {
    const s = sys(), st = standard(s), r = nernst(s, { anode: 10 ** la, cathode: 10 ** lc });
    $('m85eq').innerHTML = `<span>Cell reaction:</span> ${esc(st.text)}; n = ${st.n}; E° = ${esc(sgn(st.E0, 4))} V. <span>Notation:</span> ${esc(st.notation)}`;
    $('m85ao').textContent = concText(la); $('m85co').textContent = concText(lc);
    if (r.error) { $('m85r').innerHTML = `<p>${esc(r.error)}</p>`; return; }
    $('m85r').innerHTML = `<div class="m81-line"><span>Q:</span> ${esc(pow10(r.logQ, 2))} (log₁₀Q = ${esc(sgn(r.logQ, 2))}); K = ${esc(pow10(st.logK, 2))}</div>
      <div class="m81-line"><span>E:</span> E° − (0.0592 V/${st.n}) log₁₀Q = ${esc(sgn(st.E0, 4))} − (${(SLOPE / st.n).toFixed(5)})(${esc(sgn(r.logQ, 2))}) = <b>${esc(sgn(r.E, 4))} V</b></div>
      <p class="m81-why">${esc(directionText(r))}</p>`;
    const [lo, hi] = xRange(r.logQ, st.logK), pts = line(s, lo, hi, 2);
    const Es = [...pts.map(q => q.E), 0, r.E], top = Math.max(...Es), bot = Math.min(...Es), span = top - bot || 1;
    const X = x => 60 + (x - lo) / (hi - lo) * 430, Y = e => 240 - (e - bot) / span * 200;
    let g = `<path d="M60 30V240H490" fill="none" stroke="currentColor"/><path d="M60 ${Y(0).toFixed(1)}H490" stroke="currentColor" stroke-dasharray="4 3"/><text x="488" y="${(Y(0) - 4).toFixed(1)}" text-anchor="end" font-size="10">E = 0</text>`;
    g += `<text x="275" y="270" text-anchor="middle" font-size="11">log₁₀Q</text><text x="14" y="135" font-size="11" transform="rotate(-90 14 135)" text-anchor="middle">E (V)</text>`;
    for (const x of [lo, 0, hi]) g += `<text x="${X(x).toFixed(1)}" y="254" text-anchor="middle" font-size="10">${sgn(x, 0)}</text>`;
    g += `<text x="56" y="${(Y(top) + 4).toFixed(1)}" text-anchor="end" font-size="10">${sgn(top, 2)}</text><text x="56" y="${(Y(bot) + 4).toFixed(1)}" text-anchor="end" font-size="10">${sgn(bot, 2)}</text>`;
    g += `<path d="M${X(pts[0].logQ).toFixed(1)} ${Y(pts[0].E).toFixed(1)}L${X(pts.at(-1).logQ).toFixed(1)} ${Y(pts.at(-1).E).toFixed(1)}" stroke="var(--part)" stroke-width="2.2"/>`;
    g += `<circle cx="${X(r.logQ).toFixed(1)}" cy="${Y(r.E).toFixed(1)}" r="5" fill="var(--part)"/><text x="${(X(r.logQ) + 8).toFixed(1)}" y="${(Y(r.E) - 8).toFixed(1)}" font-size="11">now</text>`;
    g += `<rect x="${(X(st.logK) - 5).toFixed(1)}" y="${(Y(0) - 5).toFixed(1)}" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="${X(st.logK).toFixed(1)}" y="${(Y(0) + 18).toFixed(1)}" text-anchor="middle" font-size="11">Q = K</text>`;
    $('m85gg').innerHTML = g;
    $('m85gd').textContent = `A straight line from log₁₀Q = ${sgn(lo, 0)} (E = ${sgn(pts[0].E, 3)} V) to ${sgn(hi, 0)} (E = ${sgn(pts.at(-1).E, 3)} V), slope −0.0592/${st.n} V per unit of log₁₀Q. The current point (circle) is at log₁₀Q = ${sgn(r.logQ, 2)}, E = ${sgn(r.E, 3)} V. The square marks Q = K at log₁₀Q = ${sgn(st.logK, 2)}, where E = 0.`;
    const rows = [...line(s, lo, hi, 4).map(q => [sgn(q.logQ, 2), sgn(q.E, 4), '']), [sgn(r.logQ, 2), sgn(r.E, 4), 'current'], [sgn(st.logK, 2), '0.0000', 'Q = K']].sort((u, v) => Number(u[0].replace('−', '-')) - Number(v[0].replace('−', '-')));
    putTable($('m85d'), dataTable('Points on the graph', ['log₁₀Q', 'E (V)', 'Note'], rows));
    drawRun();
  };
  const drawRun = () => {
    const s = sys(), ca0 = 10 ** la, cc0 = 10 ** lc, st = standard(s), r0 = nernst(s, { anode: ca0, cathode: cc0 });
    if (r0.error) return;
    if (r0.direction !== 'forward') { $('m85rd').innerHTML = `<p>${r0.direction === 'equilibrium' ? 'The cell starts at equilibrium: nothing to run down.' : 'As set, E < 0, so the cell would run the other way. Swap the two concentrations (or read it as the reverse reaction) to run it down.'}</p>`; return; }
    const init = { va: VOL, vc: VOL, ca0, cc0 }, r = rundown(s, init, p / 100), note = steepNote(s, r, r0, rundown(s, init, 0.99), rundown(s, init, 1), p / 100);
    $('m85rd').innerHTML = `<div class="m81-line"><span>Progress ${p}%:</span> extent ${sciText(r.xi, 'mol')}; electrons passed ${sciText(r.electrons, 'mol')}</div>
      <div class="m81-line"><span>${esc(s.anodeIon)}:</span> ${esc(concText(r.logCa))}; <span>${esc(s.cathodeIon)}:</span> ${esc(concText(r.logCc))}</div>
      <div class="m81-line"><span>E:</span> ${esc(sgn(r.E, 4))} V${r.atEquilibrium ? ': equilibrium. Q = K, E = 0, the cell is “dead”. The electrodes still hold electrons; there is simply no driving force left.' : ''}</div>${note ? `
      <p class="m81-why">${esc(note)}</p>` : ''}`;
  };
  onChips(host, 'm85s', i => { si = i; draw(); });
  $('m85a').addEventListener('input', e => { la = Number(e.target.value); draw(); });
  $('m85c').addEventListener('input', e => { lc = Number(e.target.value); draw(); });
  $('m85p').addEventListener('input', e => { p = Number(e.target.value); $('m85po').textContent = `${p}%`; drawRun(); });
  $('m85po').textContent = '0%';
  draw();
}

export default { '8.5': mount };
