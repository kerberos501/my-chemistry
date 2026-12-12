// Phase A3: the models for lessons 4.5 (first-order decay with half-lives beside its straight ln plot) and 4.6 (one data
// set plotted three ways). Every number comes from src/kinetics.js; the graph function is shared with src/model-u4c.js.
import { esc, shell, chips, onChips, slider, dataTable, putTable, sfNum } from './model-kit.js';
import * as K from './kinetics.js';
import { graph, num } from './model-u4c.js';
import { getPilot } from './achievements-pilot.js';

const svgBox = (id, title) => `<div class="scroll fig-scroll"><svg id="${id}" viewBox="0 0 520 280" role="img" aria-labelledby="${id}t ${id}d"><title id="${id}t">${esc(title)}</title><desc id="${id}d"></desc><g id="${id}g" font-family="Source Serif 4, Georgia, serif" font-size="13.5" fill="currentColor"></g></svg></div>`;
const ticks = (lo, hi, step) => { const out = []; for (let v = lo; v <= hi + 1e-9; v += step) out.push(Math.round(v * 1e6) / 1e6); return out; };
const predictRow = (attr, opts, label) => `<p class="lab" aria-hidden="true">${esc(label)}</p>${chips(attr, opts, -1, label)}<p id="${attr}f" class="m81-why" aria-live="polite"></p>`;
/** A round axis: [lo, hi, step] covering [a, b] with about four steps of 1, 2, 2.5 or 5 × 10ⁿ. */
export function niceScale(a, b) {
  const raw = (b - a) / 4 || 1, p = 10 ** Math.floor(Math.log10(raw)), m = raw / p;
  const step = (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
  return [Math.floor(a / step + 1e-9) * step, Math.ceil(b / step - 1e-9) * step, step];
}
const fix = (x, d) => { const t = x.toFixed(d); return Number(t) === 0 ? (0).toFixed(d) : t.replace('-', '−'); };

/* ───────────────────────── 4.5 First-order decay and half-life ───────────────────────── */

export const M45 = { tMax: 120 };
/** Half-life markers within the graph: [n, t = n·t½, [A] = [A]₀/2ⁿ] for n = 1, 2, … while t ≤ tMax. */
export function halfLifeMarks(A0, k, tMax = M45.tMax) {
  const h = K.halfLife(1, A0, k), out = [];
  for (let n = 1; n * h <= tMax + 1e-9 && n <= 12; n++) out.push([n, n * h, A0 / 2 ** n]);
  return out;
}
/** The y range of the ln[A] graph: whole numbers around ln[A]₀ and ln[A] at the end of the graph. */
export function lnRange(A0, k, tMax = M45.tMax) {
  const top = Math.log(A0), bot = Math.log(K.concentration(1, A0, k, tMax));
  return [Math.floor(bot - 0.05), Math.max(0, Math.ceil(top - 1e-9))];   // a margin, so the line never ends exactly on the bottom edge
}

function m45(host) {
  let A0 = 0.80, k = 0.035, t = 20;
  const $ = shell(host, { label: 'First-order decay', title: 'The same fraction in every half-life',
    sub: 'Set [A]₀ and k, and move the time marker. The curve halves in equal times; the ln[A] plot of the same numbers is a straight line of slope −k.',
    body: `${predictRow('m45p', ['Half as long', 'The same', 'Twice as long'], 'Predict first: at the same k, if [A]₀ is doubled, the half-life is…')}
      <div class="ctrl">${slider('m45a', '[A]₀', 0.2, 1, 0.05, A0)}</div>
      <div class="ctrl">${slider('m45k', 'k', 0.01, 0.1, 0.005, k)}</div>
      <div class="ctrl">${slider('m45t', 'time marker, t', 0, 120, 1, t)}</div>
      ${svgBox('m45c', '[A] against time, with the half-lives marked')}
      ${svgBox('m45l', 'ln[A] against time, a straight line')}
      <div id="m45r" aria-live="polite"></div>
      <div id="m45d"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>A single reactant A disappearing by first-order kinetics, −d[A]/dt = k[A], at one temperature (k in min⁻¹, t in minutes). The curves are computed, so they have no scatter; real data scatter about them.</li>
        <li>ln[A] means ln([A]/1 M), the logarithm of a pure number. It is negative whenever [A] is below 1 M.</li>
        <li>A first-order reactant approaches zero but never reaches it in the equation: after ten half-lives about 0.1 % remains.</li></ul></details>
      <details class="gb-assume"><summary>Where the equation comes from (enrichment)</summary><p>The rate law says d[A]/dt = −k[A]. Separating the variables gives d[A]/[A] = −k dt; integrating from [A]₀ at t = 0 gives ln[A] − ln[A]₀ = −kt, so [A] = [A]₀e<sup>−kt</sup>. Setting [A] = [A]₀/2 gives ln 2 = kt½, so t½ = ln 2/k, with no [A]₀ in it.</p></details>` });
  onChips(host, 'm45p', i => { $('m45pf').textContent = i === 1 ? 'Right: t½ = ln 2/k contains no [A]₀. Double [A]₀ with the slider and watch the markers stay put.' : 'Not quite: t½ = ln 2/k contains no [A]₀. Double [A]₀ with the slider and watch the half-life markers.'; });
  const draw = () => {
    const xs = ticks(0, 120, 1), h = K.halfLife(1, A0, k), A = K.concentration(1, A0, k, t), marks = halfLifeMarks(A0, k), [lo, hi] = lnRange(A0, k);
    $('m45ao').textContent = `${A0.toFixed(2)} M`; $('m45ko').textContent = `${k.toFixed(3)} min⁻¹`; $('m45to').textContent = `${t} min`;
    $('m45cg').innerHTML = graph({ id: 'm45c', x: [0, 120], y: [0, 1], xTicks: ticks(0, 120, 20), yTicks: ticks(0, 1, 0.2), xLabel: 'time (min)', yLabel: '[A] (M)',
      series: [{ pts: xs.map(x => [x, K.concentration(1, A0, k, x)]), label: '[A]' }],
      lines: marks.flatMap(([n, tm, Am]) => [{ pts: [[tm, 0], [tm, Am]], dash: '3 3', width: 1.2 }, { pts: [[0, Am], [tm, Am]], dash: '3 3', width: 1.2 }]),
      marks: [...marks.slice(0, 3).map(([n, tm, Am]) => ({ x: tm, y: Am, r: 3.5, label: `${n} t½`, dx: 6, dy: 16 })), { x: t, y: A, label: `t = ${t} min` }] });
    const yt = ticks(lo, hi, hi - lo > 8 ? 2 : 1);
    $('m45lg').innerHTML = graph({ id: 'm45l', x: [0, 120], y: [lo, hi], xTicks: ticks(0, 120, 20), yTicks: yt, xLabel: 'time (min)', yLabel: 'ln[A]',
      series: [{ pts: [[0, Math.log(A0)], [120, Math.log(A0) - k * 120]], label: 'ln[A]' }], marks: [{ x: t, y: Math.log(A), label: '' }] });
    $('m45cd').textContent = `[A] starts at ${A0.toFixed(2)} M and halves every ${num(h)} min: ${marks.slice(0, 4).map(([n, tm, Am]) => `${num(Am)} M at ${num(tm)} min`).join(', ')}${marks.length > 4 ? ', and so on' : ''}.`;
    $('m45ld').textContent = `A straight line from ln[A] = ${fix(Math.log(A0), 3)} at 0 min to ${fix(Math.log(A0) - 120 * k, 3)} at 120 min; slope −k = −${k.toFixed(3)} min⁻¹.`;
    const nh = t / h;
    $('m45r').innerHTML = `<div class="m81-line"><span>Half-life:</span> t½ = ln 2 ÷ k = 0.6931 ÷ ${k.toFixed(3)} min⁻¹ = <b>${num(h)} min</b>, whatever [A]₀ is.</div>
      <div class="m81-line"><span>At t = ${t} min:</span> [A] = [A]₀e<sup>−kt</sup> = ${A0.toFixed(2)} M × e<sup>−${fix(k * t, 3)}</sup> = <b>${num(A)} M</b> (${num(nh)} half-lives; fraction left (½)<sup>${num(nh)}</sup> = ${num(A / A0)}).</div>
      <div class="m81-line"><span>ln plot:</span> ln[A] = ln[A]₀ − kt = ${fix(Math.log(A0), 3)} − ${fix(k * t, 3)} = ${fix(Math.log(A), 3)}; slope −k = −${k.toFixed(3)} min⁻¹, intercept ln[A]₀.</div>
      <p class="m81-why">Each half-life removes half of what is left, so equal times give equal fractions, not equal amounts: the curve flattens, but its logarithm falls by the same amount (ln 2 = 0.693) every ${num(h)} min.</p>`;
    putTable($('m45d'), dataTable('Numbers on the two graphs', ['t (min)', '[A] (M)', 'ln[A]'], ticks(0, 120, 10).map(x => { const a = K.concentration(1, A0, k, x); return [`${x}`, num(a), fix(Math.log(a), 3)]; })));
  };
  $('m45a').addEventListener('input', e => { A0 = Number(e.target.value); draw(); });
  $('m45k').addEventListener('input', e => { k = Number(e.target.value); draw(); });
  $('m45t').addEventListener('input', e => { t = Number(e.target.value); draw(); });
  draw();
}

/* ───────────────────────── 4.6 One data set, three plots ───────────────────────── */

/** Three runs, each computed exactly from its law; named neutrally so the name does not give the order away. */
export const RUNS = [
  { name: 'Run 1', order: 2, A0: 0.600, k: 0.0400 },
  { name: 'Run 2', order: 0, A0: 0.600, k: 4.00e-3 },
  { name: 'Run 3', order: 1, A0: 0.600, k: 0.0150 },
];
export const TIMES = [0, 20, 40, 60, 80, 100, 120], LONG = [0, 20, 40, 60, 80, 100, 120, 140, 160, 180, 200];
const PLOT = ['[A]', 'ln[A]', '1/[A]'], UNIT = ['M', '', 'M⁻¹'], ORDER = ['zero', 'first', 'second'];
/** The analysis of one run: the three plots of the same data, and what the straight one gives. */
export function analyse(run, long = false) {
  // A zero-order run that has run out ([A] = 0) no longer follows any of the three laws: those points are kept in the
  // table but left out of all three fits and plots (and ln 0, 1/0 do not exist anyway).
  const pts = K.series(run.order, run.A0, run.k, long ? LONG : TIMES), used = pts.filter(p => p[1] > 0), r = K.threePlots(used);
  const best = r.order === null ? null : { order: r.order, ...K.fromLine(r.order, r.plots[r.order].fit), fit: r.plots[r.order].fit };
  return { pts, ...r, excluded: pts.length - used.length, best };
}

function m46(host) {
  let ri = 0, long = false, guess = null, shown = false;
  const $ = shell(host, { label: 'Three plots', title: 'Which plot is straight?',
    sub: 'Read the data for one run, predict which plot of it will be a straight line, then reveal all three. The straight one names the order and gives k and [A]₀.',
    body: `<div>${chips('m46r', RUNS.map(r => r.name), ri, 'Run')}</div>
      <p><label><input type="checkbox" id="m46x"> Extend the run to 200 s</label></p>
      <div id="m46t"></div>
      ${predictRow('m46p', ['[A] against t', 'ln[A] against t', '1/[A] against t'], 'Your prediction: which plot will be straight?')}
      <p><button type="button" class="btn2 sm" id="m46go" disabled>Reveal the three plots</button></p>
      <div id="m46plots" hidden>
        ${svgBox('m460', 'Plot 1: [A] against time')}${svgBox('m461', 'Plot 2: ln[A] against time')}${svgBox('m462', 'Plot 3: 1/[A] against time')}
        <div id="m46r" aria-live="polite"></div>
      </div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>Each run is computed exactly from one rate law with [A]₀ = 0.600 M, so its straight plot is perfectly straight. Real measurements scatter, and the test is then which plot is straight within the scatter.</li>
        <li>A plot is called straight here when no point lies further than one part in a million of its range from the best straight line; the curved plots miss by much more.</li>
        <li>ln[A] means ln([A]/1 M). A concentration of zero has no logarithm and no reciprocal, so such points cannot go on those two plots.</li></ul></details>` });
  const table = () => {
    const a = analyse(RUNS[ri], long);
    $('m46t').innerHTML = `<div class="scroll"><table class="mx-tab"><caption>${esc(RUNS[ri].name)}: [A] against time</caption><thead><tr><th scope="col">t (s)</th><th scope="col">[A] (M)</th>${shown ? '<th scope="col">ln[A]</th><th scope="col">1/[A] (M⁻¹)</th>' : ''}</tr></thead><tbody>${a.pts.map(([t, A]) => `<tr><th scope="row">${t}</th><td>${A === 0 ? '0' : sfNum(A, 4)}</td>${shown ? `<td>${A === 0 ? 'not defined' : fix(Math.log(A), 4)}</td><td>${A === 0 ? 'not defined' : sfNum(1 / A, 4)}</td>` : ''}</tr>`).join('')}</tbody></table></div>`;
    return a;
  };
  const reset = () => { shown = false; guess = null; $('m46plots').hidden = true; $('m46go').disabled = true; $('m46pf').textContent = ''; host.querySelectorAll('[data-m46p]').forEach(x => x.setAttribute('aria-pressed', 'false')); table(); };
  const reveal = () => {
    shown = true; const a = table(), run = RUNS[ri], tMax = long ? 200 : 120;
    a.plots.forEach((p, i) => {
      const ys = p.data.map(d => d[1]), [y0, y1, step] = niceScale(Math.min(...ys), Math.max(...ys)), f = p.fit;
      const dec = step >= 1 ? 0 : step >= 0.1 ? 1 : 2;
      $(`m46${i}g`).innerHTML = graph({ id: `m46${i}`, x: [0, tMax], y: [y0, y1], xTicks: ticks(0, tMax, 40), yTicks: ticks(y0, y1, step), fmtY: v => fix(v, dec), xLabel: 'time (s)', yLabel: PLOT[i] + (UNIT[i] ? ` (${UNIT[i]})` : ''),
        series: [{ pts: p.data, dots: true, noLine: true }], lines: f ? [{ pts: [[0, f.intercept], [tMax, f.intercept + f.slope * tMax]], dash: '5 4', width: 1.4 }] : [] });
      $(`m46${i}d`).textContent = `${p.data.length} points of ${PLOT[i]} against time, with the best straight line dashed. ${p.linear ? 'The points lie on the line.' : `The points curve away from the line (largest gap ${num(100 * f.maxResidual, 2)} % of the range).`}${a.excluded ? ` ${a.excluded} point${a.excluded > 1 ? 's' : ''} with [A] = 0 ${a.excluded > 1 ? 'are' : 'is'} left out.` : ''}`;
    });
    const b = a.best;
    if (!b) { $('m46r').innerHTML = '<p class="m81-why">None of the three plots is straight for these data, so no order can be read from them.</p>'; $('m46plots').hidden = false; return; }
    const rightGuess = guess === b.order;
    $('m46pf').textContent = rightGuess ? 'Your prediction was right.' : `Not this time: the straight plot is ${PLOT[b.order]} against t.`;
    const units = K.kUnits(b.order), f = b.fit;
    $('m46r').innerHTML = `<div class="m81-line"><span>Straight:</span> plot ${b.order + 1}, ${PLOT[b.order]} against t, so the reaction is <b>${ORDER[b.order]} order</b> in A. The other two plots curve.</div>
      <div class="m81-line"><span>Slope:</span> ${sfNum(f.slope, 3)} ${esc(b.order === 0 ? 'M/s' : b.order === 1 ? 's⁻¹' : 'M⁻¹·s⁻¹')}, so k = ${b.order === 2 ? '+slope' : '−slope'} = <b>${sfNum(b.k, 3)} ${esc(units)}</b>.</div>
      <div class="m81-line"><span>Intercept:</span> ${b.order === 0 ? `[A]₀ = ${sfNum(f.intercept, 3)} M` : b.order === 1 ? `ln[A]₀ = ${fix(f.intercept, 4)}, so [A]₀ = e<sup>${fix(f.intercept, 4)}</sup> = ${sfNum(b.A0, 3)} M` : `1/[A]₀ = ${sfNum(f.intercept, 4)} M⁻¹, so [A]₀ = 1 ÷ ${sfNum(f.intercept, 4)} = ${sfNum(b.A0, 3)} M`}.</div>
      <p class="m81-why">${[
        'Zero order: the rate does not depend on [A], so equal times remove equal amounts and [A] falls in a straight line, until A runs out. Then it simply stops: the zero-order law describes the rate only while A is present.',
        'First order: equal times remove equal fractions, so [A] curves, but ln[A] falls by the same amount in each equal time. 1/[A] curves upward.',
        'Second order: the rate falls with [A]², faster than for first order, so the curve flattens more; 1/[A] rises in a straight line of slope +k. ln[A] still curves.'][b.order]}${a.excluded ? ` In the extended run, [A] reaches 0 at ${num(K.depletionTime(0, run.A0, run.k))} s; the ${a.excluded} later points are left out of all three plots: the reaction has stopped, so they follow none of the laws, and neither ln 0 nor 1/0 exists.` : ''}</p>`;
    $('m46plots').hidden = false;
    getPilot().recordM46RunRevealed(b.order);
  };
  onChips(host, 'm46r', i => { ri = i; reset(); });
  onChips(host, 'm46p', i => { guess = i; $('m46go').disabled = false; $('m46pf').textContent = `Prediction noted: ${PLOT[i]} against t. Now reveal the plots.`; if (shown) reveal(); });
  $('m46x').addEventListener('change', e => { long = e.target.checked; if (shown) reveal(); else table(); });
  $('m46go').addEventListener('click', reveal);
  reset();
}

export default { '4.5': m45, '4.6': m46 };
