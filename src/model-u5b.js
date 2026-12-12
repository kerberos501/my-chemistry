// Working models for lessons 5.4–5.6.
// 5.4 (M5.1 extent view): how far a stated reaction goes for K from 10⁻¹² to 10¹², and the rules for combining K checked
//     on the same equilibrium mixture. Logic: src/extent.js (tested in test/part5-models.test.mjs).
// 5.5 (M5.2 ICE builder): complete an ICE table from starting values and one measurement, with feedback; impossible
//     values are refused with the reason. Logic: src/ice.js; table: src/ice-table.js.
// 5.6 (M5.2 direction panel): predict the direction from Q against K, see both on a logarithmic number line, and follow
//     the mixture's path through its compositions to equilibrium. Logic: src/direction.js.
import { esc, shell, slider, chips, onChips, dataTable, putTable, sci, still, SVGT } from './model-kit.js';
import { rich } from './math.js';
import { REACTIONS54, TEMPERATURE, deltaN, extentView, asMap, reverse, scale, lnQ, lnKReverse, lnKScale, lnKAdd, coupledLn, eqTeX } from './extent.js';
import { fromMeasured, fromTotal, kFrom, toIce, mark, inK } from './ice.js';
import { iceTable } from './ice-table.js';
import { CASES56, analyse } from './direction.js';
import { getPilot } from './achievements-pilot.js';

const m = tex => rich(`$${tex}$`);
/** A power of ten as TeX: 10^{3.5} shown as 3.16 \times 10^{3}. */
export const pow10TeX = lg => { const e = Math.floor(lg + 1e-12), mant = 10 ** (lg - e); return Math.abs(lg) < 3 ? `${Number((10 ** lg).toPrecision(3))}` : `${mant.toFixed(2)} \\times 10^{${e}}`; };
const pow10 = lg => m(pow10TeX(lg));
/** The percentage of A converted, as 5.4 writes it: '> 99.99', '< 0.01', or three significant figures (four where three would
 *  round up to 100, so that 99.97 % is never shown as 100 %). */
export const pctConverted = pct => { if (pct > 99.99) return '> 99.99'; if (pct < 0.01) return '< 0.01'; const s = pct.toPrecision(3); return Number(s) >= 100 ? pct.toPrecision(4) : s; };

/* ---------------------------------------------------------------- 5.4 the extent view -------------------------- */
const OPS = ['Reverse it', 'Multiply by 2', 'Multiply by ½', 'Add B ⇌ C'];
function m54(host) {
  let k = 0, logK = 0, logc = 0, op = 0, logK2 = 1;
  const $ = shell(host, { label: 'the size of K', title: 'How far does K take a reaction?',
    sub: 'Choose a reaction and slide K across twenty-four powers of ten. The equilibrium mixture is calculated for the stated starting amount; then change the equation and compare the rule’s K with Q for the new equation.',
    body: `${chips('rx', REACTIONS54.map(r => `$${r.tex}$`), 0, 'Reaction')}
      <p class="m54-state" id="m54s"></p>
      <div class="ctrl">${slider('m54k', 'log K', -12, 12, 0.5, logK)}${slider('m54c', 'Starting concentration (log scale)', -3, 1, 0.1, logc)}</div>
      <div class="scroll fig-scroll"><svg viewBox="0 0 520 150" role="img" aria-labelledby="m54t"><title id="m54t">Bars for the equilibrium concentration of each species</title><g id="m54g" ${SVGT}></g></svg></div>
      <p class="margin" id="m54e" aria-live="polite"></p><div id="m54d"></div>
      <h3 class="m52-h">Change the equation</h3>
      ${chips('op', OPS, 0, 'Change the equation')}
      <div class="ctrl" id="m54k2c" hidden>${slider('m54k2', 'log K₂ for B ⇌ C', -12, 12, 0.5, logK2)}</div>
      <div id="m54op" class="m53-w" aria-live="polite"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>Hypothetical solutes A, B and C in an ideal solution at ${TEMPERATURE}, in a 1.00 L container; concentrations stand for activities (lesson 5.2), on the mol/L scale.</li>
        <li>Each reactant starts at the concentration shown and no product is present at the start. K is fixed at this temperature: changing K here means imagining a different reaction (or a different temperature), not changing this one.</li>
        <li>The mixture is found by solving Q = K exactly (bisection on the extent, src/equilibrium.js), accurate for any K in the range shown.</li>
        <li>Reverse and multiply are checked on the same equilibrium mixture. “Add B ⇌ C” shows a different mixture, one in which both equilibria hold at once; there the rule follows directly from the two expressions, so it illustrates rather than tests.</li></ul></details>` });
  const rx = () => REACTIONS54[k];
  const draw = () => {
    const r = rx(), c0 = 10 ** logc, v = extentView(r, c0, logK), ids = r.species.map(s => s.id);
    $('m54ko').textContent = `K = ${sci(10 ** logK, 3)}`; $('m54co').textContent = `${sci(c0, 3)} M`;
    $('m54s').innerHTML = `Reaction ${m(r.tex)} at ${TEMPERATURE}. Start: ${r.species.filter(s => s.nu < 0).map(s => m(`[\\ce{${s.id}}]_0`)).join(' = ')} = ${sci(c0, 3)} M, no products, in 1.00 L.`;
    const max = Math.max(...ids.map(id => v.conc[id]), c0);
    $('m54g').innerHTML = ids.map((id, j) => { const x = v.conc[id], w = Math.max(x / max * 340, x > 0 ? 1 : 0), y = 14 + j * 42;
      return `<text x="10" y="${y + 18}" font-size="15">[${id}]</text><rect x="54" y="${y}" width="${w.toFixed(1)}" height="26" fill="${j ? 'var(--paper)' : 'var(--part)'}" stroke="currentColor" stroke-width="1.2"${j === 2 ? ' stroke-dasharray="4 3"' : ''}/><text x="${(60 + w).toFixed(1)}" y="${y + 18}" font-size="13">${esc(sci(x, 3))} M</text>`; }).join('');
    const pct = v.fraction * 100, dif = deltaN(r) !== 0;
    // describe the actual mixture; the rough guide from K alone is noted separately when the powers do not balance
    const kind = v.fraction >= 0.999 ? 'mostly products' : v.fraction <= 0.001 ? 'mostly reactants' : 'a substantial mixture of both';
    const guide = logK >= 3 ? 'product-favored' : logK <= -3 ? 'reactant-favored' : 'a mixture';
    $('m54e').innerHTML = `${pctConverted(pct)} % of A is converted at equilibrium: ${kind} at this concentration.${dif ? ` (The rough guide from K alone says ${guide}.)` : ''}<small>Check: ${m('\\ln Q - \\ln K')} = ${Math.abs(v.lnQ - v.lnK) < 1e-9 ? '0 (to within 10⁻⁹)' : (v.lnQ - v.lnK).toExponential(1)}, so the mixture satisfies K. ${dif ? `The powers on top and bottom add to different totals (Δn = ${deltaN(r)}), so at the same K a different starting concentration gives a different percentage: try the second slider.` : 'The powers on top and bottom add to the same total (Δn = 0), so the percentage is the same at any starting concentration: the second slider changes the amounts, not the percentage.'}</small>`;
    putTable($('m54d'), dataTable('The equilibrium mixture (mol/L)', ['Species', 'Start', 'Equilibrium'], ids.map(id => [id, sci(r.species.find(s => s.id === id).nu < 0 ? c0 : 0, 3), sci(v.conc[id], 4)])));
    // combine
    const base = asMap(r), lnK = v.lnK;
    $('m54k2c').hidden = op !== 3; $('m54k2o').textContent = `K₂ = ${sci(10 ** logK2, 3)}`;
    let html;
    if (op === 3) {
      if (r.id !== 'A=B') html = `<p>Adding B ⇌ C is set up for ${m('\\ce{A <=> B}')}: choose that reaction to try it.</p>`;
      else {
        const lnK2 = logK2 * Math.LN10, ln = coupledLn(c0, lnK, lnK2), conc = { A: Math.exp(ln.A), B: Math.exp(ln.B), C: Math.exp(ln.C) };
        const sum = { A: -1, C: 1 }, pred = lnKAdd(lnK, lnK2);
        html = `<p>${m('\\ce{A <=> B}')} (K₁) + ${m('\\ce{B <=> C}')} (K₂) = ${m(eqTeX(sum))}</p><p>Rule: ${m('K = K_1K_2')} = ${pow10(pred / Math.LN10)}. In a solution where both equilibria hold (here [A] = ${sci(conc.A, 3)}, [B] = ${sci(conc.B, 3)}, [C] = ${sci(conc.C, 3)} M, from the starting amount and the two constants), ${m('Q = [\\ce{C}] \\div [\\ce{A}]')} = ${pow10((ln.C - ln.A) / Math.LN10)}.</p><p class="m53-u">This one is an illustration, not an independent test: because [B] = K₁[A] and [C] = K₂[B] both hold, [C] ÷ [A] = K₁K₂ follows directly, which is exactly the multiple-equilibria rule.</p>`;
      }
    } else {
      const [eq, pred, rule] = op === 0 ? [reverse(base), lnKReverse(lnK), 'K^\\prime = 1/K'] : op === 1 ? [scale(base, 2), lnKScale(lnK, 2), 'K^\\prime = K^2'] : [scale(base, 0.5), lnKScale(lnK, 0.5), 'K^\\prime = K^{1/2}'];
      html = `<p>New equation: ${m(eqTeX(eq))}</p><p>Rule: ${m(rule)} = ${pow10(pred / Math.LN10)}. Check: Q for the new equation, from the same equilibrium mixture, is ${pow10(lnQ(eq, v.conc) / Math.LN10)}. The mixture has not changed; only its description has.</p>`;
    }
    $('m54op').innerHTML = html;
  };
  $('m54k').addEventListener('input', e => { logK = Number(e.target.value); draw(); });
  $('m54c').addEventListener('input', e => { logc = Number(e.target.value); draw(); });
  $('m54k2').addEventListener('input', e => { logK2 = Number(e.target.value); draw(); });
  onChips(host, 'rx', i => { k = i; draw(); });
  onChips(host, 'op', i => { op = i; draw(); });
  draw();
}

/* ---------------------------------------------------------------- 5.5 the ICE builder --------------------------- */
const s = (id, ce, nu, phase = 'g') => ({ id, ce, nu, phase });
/** Experiments for the builder: the lesson's worked example and examples, with editable numbers. */
export const CASES55 = [
  { id: 'pcl5', label: '$\\ce{PCl5 <=> PCl3 + Cl2}$', unit: 'M', species: [s('PCl5', 'PCl5', -1), s('PCl3', 'PCl3', 1), s('Cl2', 'Cl2', 1)], init: [0.210, 0, 0], measured: { i: 2, value: 0.0620 } },
  { id: 'so3', label: '$\\ce{2 SO3 <=> 2 SO2 + O2}$', unit: 'M', species: [s('SO3', 'SO3', -2), s('SO2', 'SO2', 2), s('O2', 'O2', 1)], init: [0.0600, 0, 0], measured: { i: 2, value: 0.00900 } },
  { id: 'wgs', label: '$\\ce{CO + H2O <=> CO2 + H2}$ (from products)', unit: 'M', species: [s('CO', 'CO', -1), s('H2O', 'H2O', -1), s('CO2', 'CO2', 1), s('H2', 'H2', 1)], init: [0, 0, 0.0480, 0.0480], measured: { i: 0, value: 0.0153 } },
  { id: 'n2o4', label: '$\\ce{N2O4 <=> 2 NO2}$ (total pressure)', unit: 'atm', species: [s('N2O4', 'N2O4', -1), s('NO2', 'NO2', 2)], init: [0.620, 0], total: 0.854 },
  { id: 'boud', label: '$\\ce{C(s) + CO2 <=> 2 CO}$ (total pressure)', unit: 'atm', species: [s('C', 'C', -1, 's'), s('CO2', 'CO2', -1), s('CO', 'CO', 2)], init: [null, 0.735, 0], total: 1.083 },
];
const COEF = ['−3x', '−2x', '−x', '+x', '+2x', '+3x'], COEFV = [-3, -2, -1, 1, 2, 3];
/** The builder's entry table as an editable ICE object (src/ice-table.js): the Initial row as text, a labelled select for
 *  each Change and a labelled input for each Equilibrium value. Control ids m55c<j> and m55e<j> (j = species index). */
export function entryIce(c) {
  const cols = c.species.map((sp, j) => [sp, j]).filter(([sp]) => inK(sp));
  return { caption: `Your ICE table (${c.unit})`, unit: c.unit, head: cols.map(([sp]) => `$\\ce{${sp.ce}}$`), rows: [
    { label: 'Initial', cells: cols.map(([, j]) => String(c.init[j])) },
    { label: 'Change', cells: cols.map(([sp, j]) => ({ input: 'select', id: `m55c${j}`, label: `Change in ${sp.ce}`, options: [['', 'choose'], ...COEF.map((t, q) => [String(COEFV[q]), t])] })) },
    { label: 'Equilibrium', cells: cols.map(([sp, j]) => ({ input: 'text', id: `m55e${j}`, label: `Equilibrium ${c.unit === 'M' ? 'concentration' : 'pressure'} of ${sp.ce}` })) }] };
}
function m55(host) {
  let k = 0, c = structuredClone(CASES55[0]);
  const $ = shell(host, { label: 'ICE tables', title: 'Build the ICE table, then find K',
    sub: 'Set the starting values and the measurement, fill in the Change and Equilibrium rows, and check them. An impossible measurement is refused, with the reason.',
    body: `${chips('cs', CASES55.map(x => x.label), 0, 'Experiment')}
      <div id="m55in" class="m55-in"></div>
      <div id="m55t"></div>
      <div class="gb-run"><button class="btn2" type="button" id="m55chk">Check my table</button><button class="btn2 ghost" type="button" id="m55show">Show me</button></div>
      <div id="m55fb" aria-live="polite"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>A rigid container at constant temperature, so concentrations (mol/L) and partial pressures (atm) both change in the ratio of the coefficients.</li>
        <li>Ideal behavior. K is calculated on the scale of the table, mol/L for ${m('K_\\text{c}')} or atm for ${m('K_\\text{p}')}; the dimensionless thermodynamic K would use activities (lesson 5.5).</li>
        <li>A pure solid has no concentration or partial pressure: it is not in the table’s amounts or in K, and some must remain.</li>
        <li>Your entries are marked right within one unit in the third significant figure; numbers such as 0.0620, 6.2e-2 or 6.2 × 10^-2 are all accepted.</li>
        <li>K is shown to three significant figures. When the measured change is a small difference of similar numbers, the data justify fewer (lesson 5.5).</li></ul></details>` });
  const inKs = () => c.species.map((sp, j) => [sp, j]).filter(([sp]) => inK(sp));
  const result = () => (c.total !== undefined ? fromTotal({ species: c.species }, c.init, c.total, c.unit) : fromMeasured({ species: c.species }, c.init, c.measured, c.unit));
  const inputs = () => {
    const q = c.unit === 'M' ? 'concentration' : 'pressure';
    $('m55in').innerHTML = `<p class="m55-row">${inKs().map(([sp, j]) => `<label>Starting ${m(c.unit === 'M' ? `[\\ce{${sp.ce}}]_0` : `P(\\ce{${sp.ce}})_0`)} <input id="m55i${j}" type="number" min="0" step="any" value="${c.init[j]}" inputmode="decimal"> ${c.unit}</label>`).join(' ')}</p>
      <p class="m55-row">${c.total !== undefined ? `<label>Measured total pressure at equilibrium <input id="m55m" type="number" min="0" step="any" value="${c.total}" inputmode="decimal"> atm</label>` : `<label>Measured equilibrium ${q} of ${m(`\\ce{${c.species[c.measured.i].ce}}`)} <input id="m55m" type="number" min="0" step="any" value="${c.measured.value}" inputmode="decimal"> ${c.unit}</label>`}</p>`;
    inKs().forEach(([, j]) => host.querySelector(`#m55i${j}`).addEventListener('change', e => { c.init[j] = Number(e.target.value); table(); }));
    $('m55m').addEventListener('change', e => { if (c.total !== undefined) c.total = Number(e.target.value); else c.measured.value = Number(e.target.value); table(); });
  };
  const table = () => { $('m55fb').innerHTML = ''; $('m55t').innerHTML = iceTable(entryIce(c), { className: 'm55-entry' }); };
  const solution = (res, intro) => {
    const r = { species: c.species }, K = kFrom(r, res.eq), Kn = c.unit === 'M' ? 'K_\\text{c}' : 'K_\\text{p}';
    return `${intro}${iceTable(toIce(r, c.init, res, { unit: c.unit, caption: 'The completed table' }))}<p>${m(`${Kn} = `)} ${sci(K, 3)} <span class="m53-u">(${c.unit === 'M' ? 'mol/L scale' : 'atm scale'}; x = ${sci(Math.abs(res.x), 3)} ${c.unit}${res.x < 0 ? ', reaction ran in reverse' : ''})</span></p>${res.warning ? `<p class="m52-no"><b>Caution.</b> ${esc(res.warning)}</p>` : ''}`;
  };
  $('m55chk').addEventListener('click', () => {
    const res = result();
    if (!res.ok) { $('m55fb').innerHTML = `<p class="m52-no"><b>Not possible.</b> ${esc(res.reason)}</p>`; return; }
    const dirn = res.x < 0 ? -1 : 1, notes = [];
    let all = true;
    for (const [sp, j] of inKs()) {
      const ch = Number(host.querySelector(`#m55c${j}`).value), want = sp.nu * dirn, typed = host.querySelector(`#m55e${j}`).value, mk = mark(typed, res.eq[j]);
      const chOK = ch === want;
      if (!chOK) { all = false; notes.push(`${m(`\\ce{${sp.ce}}`)}: the change is ${COEF[COEFV.indexOf(want)]}${!host.querySelector(`#m55c${j}`).value ? '' : `, not ${COEF[COEFV.indexOf(ch)]}`}: ${sp.nu < 0 ? 'a reactant' : 'a product'} with coefficient ${Math.abs(sp.nu)}${dirn < 0 ? ', and this experiment runs in reverse' : ''}.`); }
      if (mk !== 'right') { all = false; notes.push(`${m(`\\ce{${sp.ce}}`)}: ${mk === 'unread' ? 'type the equilibrium value' : 'equilibrium value not right yet'}: Initial + Change, with x = ${sci(Math.abs(res.x), 3)} ${c.unit}.`); }
    }
    $('m55fb').innerHTML = all ? solution(res, '<p class="m52-ok"><b>Right.</b> Every change follows the coefficients and every equilibrium value is right.</p>') : `<p class="m52-no"><b>Not yet.</b></p><ul class="m52-list">${notes.map(n => `<li>${n}</li>`).join('')}</ul>`;
  });
  $('m55show').addEventListener('click', () => {
    const res = result();
    if (!res.ok) { $('m55fb').innerHTML = `<p class="m52-no"><b>Not possible.</b> ${esc(res.reason)}</p>`; return; }
    const dirn = res.x < 0 ? -1 : 1;
    for (const [sp, j] of inKs()) { host.querySelector(`#m55c${j}`).value = String(sp.nu * dirn); host.querySelector(`#m55e${j}`).value = Number(res.eq[j].toPrecision(3)).toString(); }
    $('m55fb').innerHTML = solution(res, `<p class="m52-ok"><b>The table.</b> ${c.total !== undefined ? `The total pressure is the sum of the Equilibrium row, so x = (measured total − starting total) ÷ Δn.` : `The measured value fixes x: the change in ${esc(c.species[c.measured.i].ce)} divided by its coefficient.`}</p>`);
  });
  onChips(host, 'cs', i => { k = i; c = structuredClone(CASES55[k]); inputs(); table(); });
  inputs(); table();
}

/* ---------------------------------------------------------------- 5.6 the direction panel ----------------------- */
const DIRS = [['forward', 'Net forward'], ['reverse', 'Net reverse'], ['none', 'At equilibrium']];
function m56(host) {
  let k = 0, vals = CASES56[0].start.slice(), guess = null, timer = 0;
  const $ = shell(host, { label: 'direction from Q', title: 'Which way will this mixture go?',
    sub: 'Set the amounts, predict the direction, then check: Q and K on a logarithmic number line, which amounts rise and fall, and the mixture’s path to equilibrium.',
    body: `${chips('cs', CASES56.map(x => x.label), 0, 'Reaction')}
      <p class="m54-state" id="m56s"></p>
      <div class="ctrl" id="m56c"></div>
      <p class="lab" aria-hidden="true">Your prediction</p>${chips('pr', DIRS.map(d => d[1]), -1, 'Your prediction')}
      <div class="scroll fig-scroll"><svg viewBox="0 0 520 96" role="img" aria-labelledby="m56t"><title id="m56t">Q and K on a logarithmic number line</title><g id="m56g" ${SVGT}></g></svg></div>
      <p class="margin" id="m56e" aria-live="polite"></p>
      <div class="gb-run"><button class="btn2" type="button" id="m56go">Let it react</button></div>
      <div id="m56d"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>Each K is a practice value stated for the panel at a fixed temperature (not a measured constant); the mixtures are ideal, in a rigid 1.00 L container. ${m('K_\\text{c}')} is used with concentrations and ${m('K_\\text{p}')} (atm) with pressures.</li>
        <li>The direction comes from Q against K alone, a thermodynamic statement. It says which way the mixture goes if it reacts, not how fast.</li>
        <li>“Let it react” moves the mixture along its path through compositions, at even steps of the extent from the start to the equilibrium mixture (src/equilibrium.js). It is not a timeline: the real time depends on rate constants and catalysts, which are not modeled.</li>
        <li>Pure solids (C, CaCO₃, CaO) are never in Q. When ticked “present” they are in excess; untick one to see a missing solid block a direction.</li></ul></details>` });
  const c = () => CASES56[k];
  const unit = () => (c().basis === 'p' ? 'atm' : 'M');
  const sub = t => t.replace(/(\d)/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
  let logs = [];
  const reset = () => { guess = null; host.querySelectorAll('[data-pr]').forEach(b => b.setAttribute('aria-pressed', 'false')); };
  const controls = () => {
    logs = vals.map(v => (v > 0 ? Math.log10(v) : -2));
    $('m56c').innerHTML = c().species.map((sp, i) => (sp.phase === 's' ? '' : slider(`m56x${i}`, `${c().basis === 'p' ? 'P' : '['}${sub(sp.ce)}${c().basis === 'p' ? '' : ']'} (log scale)`, -4, 0.3, 0.01, logs[i].toFixed(2)))).join('')
      + `<p class="m56-tog">${c().species.map((sp, i) => (sp.phase === 's' ? `<label><input type="checkbox" data-solid="${i}" checked> ${esc(sub(sp.ce))} present (solid)</label>` : `<label><input type="checkbox" data-none="${i}"> no ${esc(sub(sp.ce))}</label>`)).join(' ')}</p>`;
    c().species.forEach((sp, i) => { if (sp.phase !== 's') host.querySelector(`#m56x${i}`).addEventListener('input', e => { logs[i] = Number(e.target.value); if (!host.querySelector(`[data-none="${i}"]`).checked) vals[i] = 10 ** logs[i]; reset(); draw(); }); });
    host.querySelectorAll('[data-none]').forEach(b => b.addEventListener('change', () => { const i = Number(b.dataset.none); vals[i] = b.checked ? 0 : 10 ** logs[i]; host.querySelector(`#m56x${i}`).disabled = b.checked; reset(); draw(); }));
    host.querySelectorAll('[data-solid]').forEach(b => b.addEventListener('change', () => { vals[Number(b.dataset.solid)] = b.checked ? null : 0; reset(); draw(); }));
  };
  const line = (lnQv, lnK) => {
    // Q = 0 or an infinitely large Q has no place on a log scale: it is drawn at the matching end of the line, labelled
    const edge = lnQv === -Infinity ? 'left' : lnQv === Infinity ? 'right' : null;
    const lk = lnK / Math.LN10, lq0 = edge || Number.isNaN(lnQv) ? lk : lnQv / Math.LN10;
    const lo = Math.floor(Math.min(lq0, lk) - 1.5), hi = Math.ceil(Math.max(lq0, lk) + 1.5), X = v => 30 + (v - lo) / (hi - lo) * 460;
    const lq = edge === 'left' ? lo : edge === 'right' ? hi : Number.isNaN(lnQv) ? NaN : lq0;
    let g = `<path d="M30 52H490" stroke="currentColor" stroke-width="1.2"/>`;
    for (let t = lo; t <= hi; t++) g += `<path d="M${X(t).toFixed(1)} 47V57" stroke="currentColor"/>${(hi - lo <= 12 || t % 2 === 0) ? `<text x="${X(t).toFixed(1)}" y="72" text-anchor="middle" font-size="11">10${t < 0 ? '⁻' : ''}${String(Math.abs(t)).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}</text>` : ''}`;
    g += `<path d="M${X(lk).toFixed(1)} 34V60" stroke="var(--part)" stroke-width="3"/><text x="${X(lk).toFixed(1)}" y="28" text-anchor="middle" font-size="13" fill="var(--part)" font-weight="650">K</text>`;
    if (Number.isFinite(lq)) g += `<circle cx="${X(lq).toFixed(1)}" cy="52" r="6" fill="var(--paper)" stroke="currentColor" stroke-width="2"/><text x="${X(lq).toFixed(1)}" y="90" text-anchor="${edge === 'left' ? 'start' : edge === 'right' ? 'end' : 'middle'}" font-size="13" font-weight="650">${edge === 'left' ? 'Q = 0 (off the scale)' : edge === 'right' ? 'Q infinitely large' : 'Q'}</text>`;
    if (Number.isFinite(lq) && Math.abs(lq - lk) > 0.05) g += `<path d="M${X(lq).toFixed(1)} 40L${X(lk).toFixed(1)} 40" stroke="currentColor" stroke-dasharray="4 3" marker-end=""/><path d="M${(X(lk) + (lk > lq ? -8 : 8)).toFixed(1)} 36L${X(lk).toFixed(1)} 40L${(X(lk) + (lk > lq ? -8 : 8)).toFixed(1)} 44" fill="none" stroke="currentColor"/>`;
    $('m56g').innerHTML = g;
  };
  const draw = (frac = null, a = analyse(c(), vals)) => {
    const C = c();
    C.species.forEach((sp, i) => { if (sp.phase !== 's') host.querySelector(`#m56x${i}o`).textContent = vals[i] === 0 ? 'none' : `${sci(vals[i], 3)} ${unit()}`; });
    $('m56s').innerHTML = `${m(C.basis === 'p' ? 'K_\\text{p}' : 'K_\\text{c}')} = ${sci(C.K, 3)} ${C.basis === 'p' ? `(atm, at ${C.T} K)` : '(at the panel’s temperature)'}, a practice value stated for this panel.`;
    const at = frac === null ? null : a.path[Math.round(frac * (a.path.length - 1))];
    const lnQnow = Math.log(at ? at.Q : a.Q);
    line(lnQnow, Math.log(C.K));
    const Qtxt = a.dir === 'undefined' ? 'undefined (a product and a reactant in Q are both missing)' : a.Q === Infinity ? 'infinitely large (a reactant in Q is missing), greater than any K' : a.Q === 0 ? '0 (a product in Q is missing), less than any K' : sci(a.Q, 3);
    const verdict = { forward: 'Q < K: net forward. Reactants fall and products rise until Q = K.', reverse: 'Q > K: net reverse. Products fall and reactants rise until Q = K.', none: 'Q = K: at equilibrium under these conditions; no net change.', undefined: 'No direction can be given.' }[a.dir];
    const told = guess === null ? 'Make a prediction first, or read the comparison below.' : guess === a.dir ? 'Your prediction is right.' : `Not this time: you predicted ${DIRS.find(d => d[0] === guess)[1].toLowerCase()}.`;
    const solidOut = a.exhausted ? C.species.filter(sp => a.exhausted.includes(sp.id)).map(sp => sp.ce).join(' and ') : '';
    const block = a.blocked ? ` Nothing can react: ${esc(a.blocked)}.` : solidOut && a.changes.every(ch => ch === 'none') ? ` But ${esc(solidOut)} is not present, so the mixture cannot react that way: Q tells the direction it would go; a missing solid blocks it.` : solidOut ? ` On the way, ${esc(solidOut)} runs out, so the mixture stops before Q reaches K.` : '';
    $('m56e').innerHTML = `${guess === null ? '' : told + ' '}Q = ${Qtxt}; K = ${sci(C.K, 3)}. ${verdict}${block}<small>${C.species.filter(sp => sp.phase !== 's').map(sp => `${sp.ce} ${a.changes[C.species.indexOf(sp)] === 'rise' ? '↑ rises' : a.changes[C.species.indexOf(sp)] === 'fall' ? '↓ falls' : '– no change'}`).join('; ')}. The comparison gives the direction only: how fast it happens depends on the rates.</small>`;
    if (a.path && !a.blocked) putTable($('m56d'), dataTable(`Start and equilibrium (${unit()})${at ? `; shown: ${Math.round(frac * 100)} % of the way along the path` : ''}`, ['Species', 'Start', at ? 'Now' : 'Equilibrium', 'Change'], C.species.filter(sp => sp.phase !== 's').map(sp => { const i = C.species.indexOf(sp); return [sp.ce, sci(vals[i], 3), sci(at ? at.values[i] : a.eq[i], 3), a.changes[i]]; })));
    else $('m56d').innerHTML = '';
  };
  onChips(host, 'pr', i => { guess = DIRS[i][0]; draw(); });
  const pilot = getPilot();
  $('m56go').addEventListener('click', () => {
    const a = analyse(c(), vals); clearTimeout(timer);
    if (a.blocked || !a.path) { draw(); return; }
    if (guess !== null && guess === a.dir && (a.dir === 'forward' || a.dir === 'reverse')) {
      pilot.recordM56DirectionRun(a.dir);
    }
    if (still()) { draw(1, a); return; }
    let step = 0; const n = a.path.length - 1;
    const run = () => { draw(step / n, a); if (step++ < n && host.isConnected) timer = setTimeout(run, 70); };
    run();
  });
  onChips(host, 'cs', i => { k = i; vals = CASES56[k].start.slice(); guess = null; host.querySelectorAll('[data-pr]').forEach(b => b.setAttribute('aria-pressed', 'false')); controls(); draw(); });
  controls(); draw();
}

export default { '5.4': m54, '5.5': m55, '5.6': m56 };
