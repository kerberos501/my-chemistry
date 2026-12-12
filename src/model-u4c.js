// Phase A3: the rate models for lessons 4.2 (a sliding tangent), 4.3 (the rate-law explorer) and 4.4 (the method of
// initial rates). Every number comes from src/kinetics.js; this file only draws, words and wires. The shared graph
// function here is also used by src/model-u4d.js (lessons 4.5 and 4.6).
import { esc, shell, chips, onChips, slider, dataTable, putTable, SVGT, sci, sfNum } from './model-kit.js';
import * as K from './kinetics.js';
import { getPilot } from './achievements-pilot.js';

/** A number with a typographic minus, to sf significant figures (scientific notation for very small or large values). */
export const num = (x, sf = 3) => (x === 0 ? '0' : sci(x, sf));
const SUPX = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/** Always in scientific notation, as measured rates are reported: 9.0 × 10⁻⁴, 3.6 × 10⁻³. */
export function sciAlways(x, sf) {
  const [m, e] = x.toExponential(sf - 1).split('e');
  return `${m.replace('-', '−')} × 10${String(Number(e)).replace('-', '⁻').replace(/\d/g, d => SUPX[d])}`;
}

/**
 * A line graph that also handles negative values (ln[A]). spec = { x: [lo, hi], y: [lo, hi], xLabel, yLabel,
 * xTicks: [values], yTicks: [values], series: [{ pts: [[x, y]], dash?, dots?, color? }], lines: [{ pts: [[x, y], [x, y]], dash?, color? }],
 * marks: [{ x, y, label }] } → SVG content for a 520 × 280 box. Values outside the box are clipped.
 */
export function graph(spec) {
  const [x0, x1] = spec.x, [y0, y1] = spec.y, L = 66, R = 500, T = 18, B = 228;
  const X = v => L + (v - x0) / (x1 - x0) * (R - L), Y = v => B - (v - y0) / (y1 - y0) * (B - T);
  const f = v => v.toFixed(1);
  let g = `<defs><clipPath id="${spec.id}c"><rect x="${L}" y="${T - 4}" width="${R - L}" height="${B - T + 8}"/></clipPath></defs>`;
  g += `<path d="M${L} ${T}V${B}H${R}" fill="none" stroke="currentColor" stroke-width="1.3"/>`;
  for (const v of spec.yTicks) g += `<path d="M${L} ${f(Y(v))}H${R}" stroke="currentColor" stroke-width="0.5" opacity="0.3"/><text x="${L - 6}" y="${f(Y(v) + 4)}" text-anchor="end" font-size="11">${esc(spec.fmtY ? spec.fmtY(v) : String(v).replace('-', '−'))}</text>`;
  for (const v of spec.xTicks) g += `<path d="M${f(X(v))} ${B}v5" stroke="currentColor"/><text x="${f(X(v))}" y="${B + 18}" text-anchor="middle" font-size="11">${v}</text>`;
  if (y0 < 0 && y1 > 0) g += `<path d="M${L} ${f(Y(0))}H${R}" stroke="currentColor" stroke-width="0.9"/>`;
  g += `<text x="${(L + R) / 2}" y="${B + 40}" text-anchor="middle" font-size="12">${esc(spec.xLabel)}</text><text transform="translate(16 ${(T + B) / 2}) rotate(-90)" text-anchor="middle" font-size="12">${esc(spec.yLabel)}</text>`;
  let inner = '';
  for (const s of spec.series ?? []) {
    if (s.pts.length > 1 && !s.noLine) inner += `<path d="M${s.pts.map(([x, y]) => `${f(X(x))} ${f(Y(y))}`).join('L')}" fill="none" stroke="${s.color ?? 'var(--part)'}" stroke-width="2.2"${s.dash ? ` stroke-dasharray="${s.dash}"` : ''}/>`;
    if (s.dots) for (const [x, y] of s.pts) inner += `<circle cx="${f(X(x))}" cy="${f(Y(y))}" r="3.4" fill="${s.color ?? 'var(--part)'}"/>`;
    if (s.label && s.pts.length) { const [x, y] = s.pts.at(-1); inner += `<text x="${f(Math.min(X(x) + 4, R - 2))}" y="${f(Y(y) - 6)}" font-size="12" font-weight="650" text-anchor="${X(x) > R - 30 ? 'end' : 'start'}">${esc(s.label)}</text>`; }
  }
  for (const l of spec.lines ?? []) inner += `<path d="M${f(X(l.pts[0][0]))} ${f(Y(l.pts[0][1]))}L${f(X(l.pts[1][0]))} ${f(Y(l.pts[1][1]))}" stroke="${l.color ?? 'currentColor'}" stroke-width="${l.width ?? 1.8}"${l.dash ? ` stroke-dasharray="${l.dash}"` : ''}/>`;
  for (const m of spec.marks ?? []) inner += `<circle cx="${f(X(m.x))}" cy="${f(Y(m.y))}" r="${m.r ?? 5}" fill="none" stroke="currentColor" stroke-width="2"/>${m.label ? `<text x="${f(X(m.x) + (m.dx ?? 8))}" y="${f(Y(m.y) + (m.dy ?? -8))}" font-size="11.5">${esc(m.label)}</text>` : ''}`;
  return g + `<g clip-path="url(#${spec.id}c)">${inner}</g>`;
}
const svgBox = (id, title) => `<div class="scroll fig-scroll"><svg id="${id}" viewBox="0 0 520 280" role="img" aria-labelledby="${id}t ${id}d"><title id="${id}t">${esc(title)}</title><desc id="${id}d"></desc><g id="${id}g" ${SVGT}></g></svg></div>`;
const ticks = (lo, hi, step) => { const out = []; for (let v = lo; v <= hi + 1e-9; v += step) out.push(Math.round(v * 1e6) / 1e6); return out; };
const predictRow = (attr, opts, label = 'Your prediction') => `<p class="lab" aria-hidden="true">${esc(label)}</p>${chips(attr, opts, -1, label)}<p id="${attr}f" class="m81-why" aria-live="polite"></p>`;

/* ───────────────────────── 4.2 The sliding tangent ───────────────────────── */

/** The reaction of the 4.2 model: 2 A → B, with the disappearance of A first order: −d[A]/dt = k[A]. */
export const M42 = { A0: 0.900, k: 0.0120, tMax: 240, a: 2 };
/** Everything the 4.2 model shows at time t, with an average over [t, t + dt]. */
export function tangentAt(t, dt) {
  const { A0, k, a } = M42, A = K.concentration(1, A0, k, t), B = (A0 - A) / a;
  const s = K.slope(1, A0, k, t), t2 = Math.min(M42.tMax, t + dt), A2 = K.concentration(1, A0, k, t2);
  return { t, A, B, slope: s, disappear: K.disappearanceRate(1, A0, k, t), reaction: K.reactionRate(a, 1, A0, k, t), t2, A2, average: t2 > t ? K.averageRate(t, A, t2, A2) : null, end: K.disappearanceRate(1, A0, k, t2) };
}

function m42(host) {
  let t = 30, dt = 60;
  const $ = shell(host, { label: 'Sliding tangent', title: 'The rate is the slope, and it changes',
    sub: 'Slide the tangent (solid red) along the curve. Its slope is d[A]/dt at that instant; the green dotted line joins two points and gives the average rate over that interval.',
    body: `<p class="m81-line"><span>Reaction:</span> 2 A → B. Measured: A disappears by first-order kinetics, −d[A]/dt = k[A], with k = 0.0120 s⁻¹ and [A]₀ = 0.900 M.</p>
      ${predictRow('m42p', ['The tangent gets steeper', 'It stays the same', 'It gets less steep'], 'Predict first: as time goes on, the tangent to the [A] curve…')}
      <div class="ctrl">${slider('m42t', 'time of the tangent, t', 0, 240, 1, t)}</div>
      <div class="ctrl">${slider('m42w', 'interval for the average rate, Δt', 10, 120, 10, dt)}</div>
      ${svgBox('m42s', '[A] and [B] against time, with the tangent and the average-rate line')}
      <div id="m42r" aria-live="polite"></div>
      <div id="m42d"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>One measured rate law, first order in A, at one temperature; the curve is computed from it, not measured, so it has no scatter.</li>
        <li>Three different rates, kept apart: the slope d[A]/dt is negative; the rate at which A disappears, −d[A]/dt, is positive; the rate of reaction, −½ d[A]/dt = d[B]/dt, is half as large because 2 A are used for each B formed.</li>
        <li>Particles: each second, a fixed fraction of the A molecules present react (k = 0.0120 s⁻¹ means about 1.2 % per second at first). Fewer A molecules left means fewer react each second, so the curve flattens. No mechanism is implied.</li></ul></details>` });
  let guess = null;
  onChips(host, 'm42p', i => { guess = i; $('m42pf').textContent = i === 2 ? 'Right: the slope gets less steep, because there is less A left to react.' : 'Not quite: move the tangent to later times and watch its slope.'; });
  const draw = () => {
    const r = tangentAt(t, dt), xs = ticks(0, 240, 2);
    const A = xs.map(x => [x, K.concentration(1, M42.A0, M42.k, x)]), B = A.map(([x, y]) => [x, (M42.A0 - y) / 2]);
    const half = 70, tan = [[t - half, r.A - r.slope * half], [t + half, r.A + r.slope * half]];
    $('m42sg').innerHTML = graph({ id: 'm42s', x: [0, 240], y: [0, 1], xTicks: ticks(0, 240, 40), yTicks: ticks(0, 1, 0.2), xLabel: 'time (s)', yLabel: 'concentration (M)',
      series: [{ pts: A, label: '[A]' }, { pts: B, color: 'currentColor', dash: '6 4', label: '[B]' }],
      lines: [{ pts: tan, color: 'var(--bad)', width: 2.2 }, ...(r.average !== null ? [{ pts: [[r.t, r.A], [r.t2, r.A2]], dash: '2 3', width: 2.6, color: 'var(--good)' }] : [])],
      marks: [{ x: t, y: r.A, label: `tangent at t = ${t} s` }, ...(r.average !== null ? [{ x: r.t2, y: r.A2, label: 'end of the average' }] : [])] });
    $('m42sd').textContent = `[A] falls from 0.900 M at 0 s to ${num(K.concentration(1, M42.A0, M42.k, 240))} M at 240 s, curving and flattening; [B] rises to ${num((M42.A0 - K.concentration(1, M42.A0, M42.k, 240)) / 2)} M. The tangent at t = ${t} s has slope ${num(r.slope)} M/s.`;
    $('m42to').textContent = `${t} s`; $('m42wo').textContent = `${dt} s`;
    $('m42r').innerHTML = `<div class="m81-line"><span>At t = ${t} s:</span> [A] = ${num(r.A)} M; [B] = ${num(r.B)} M</div>
      <div class="m81-line"><span>Slope of the tangent, d[A]/dt:</span> −k[A] = −(0.0120 s⁻¹)(${num(r.A)} M) = <b>${num(r.slope)} M/s</b></div>
      <div class="m81-line"><span>Rate at which A disappears, −d[A]/dt:</span> ${num(r.disappear)} M/s</div>
      <div class="m81-line"><span>Rate of reaction, −½ d[A]/dt = d[B]/dt:</span> ${num(r.reaction)} M/s</div>
      ${r.average !== null ? `<div class="m81-line"><span>Average rate from ${t} s to ${r.t2} s, −Δ[A]/Δt:</span> (${num(r.A)} − ${num(r.A2)}) M ÷ ${r.t2 - t} s = ${num(r.average)} M/s</div>
      <p class="m81-why">The average (${num(r.average)} M/s) lies between the instantaneous rates at the two ends of the interval (${num(r.disappear)} and ${num(r.end)} M/s): the rate keeps falling across the interval, so no single instant tells the whole story.</p>` : '<p class="m81-why">The interval would run past the end of the graph: move the tangent earlier to compare with an average.</p>'}`;
    const rows = ticks(0, 240, 30).map(x => { const q = tangentAt(x, 0); return [`${x}`, num(q.A), num(q.B), num(q.slope), num(q.disappear)]; });
    putTable($('m42d'), dataTable('Numbers on the graph', ['t (s)', '[A] (M)', '[B] (M)', 'd[A]/dt (M/s)', '−d[A]/dt (M/s)'], rows));
  };
  $('m42t').addEventListener('input', e => { t = Number(e.target.value); draw(); });
  $('m42w').addEventListener('input', e => { dt = Number(e.target.value); draw(); });
  draw();
}

/* ───────────────────────── 4.3 The rate-law explorer ───────────────────────── */

export const M43 = { k: 0.400 };
/** The rate and its description for the 4.3 model. */
export function explorer(A, B, m, n) {
  const orders = { A: m, B: n }, overall = m + n, r = K.rate(M43.k, { A, B }, orders);
  return { rate: r, overall, units: K.kUnits(overall), fraction: r / M43.k };
}
const ORDNAME = ['zero', 'first', 'second'];
/** Rate factors from doubling or halving: written exactly (4, 2, 1, ½, ¼). */
const exact = x => ({ 4: '4', 2: '2', 1: '1', 0.5: '½', 0.25: '¼' })[x] ?? num(x);

function m43(host) {
  let A = 0.40, B = 0.40, m = 1, n = 2, guess = null;
  const $ = shell(host, { label: 'Rate-law explorer', title: 'What an order does to the rate',
    sub: 'Choose the measured order in each reactant, set the concentrations, and read the rate. Then predict what doubling or halving will do.',
    body: `<p class="m81-line"><span>Reaction:</span> A + 2 B → products. The orders are measured, not read from the coefficients: here you choose them, as if comparing different measured rate laws.</p>
      <div class="m52-row"><p class="lab" aria-hidden="true">Order in A</p>${chips('m43m', ['0', '1', '2'], m, 'Order in A')}</div>
      <div class="m52-row"><p class="lab" aria-hidden="true">Order in B</p>${chips('m43n', ['0', '1', '2'], n, 'Order in B')}</div>
      <div class="ctrl">${slider('m43a', '[A]', 0, 1, 0.05, A)}</div>
      <div class="ctrl">${slider('m43b', '[B]', 0, 1, 0.05, B)}</div>
      <p id="m43law" class="m81-line"></p>
      <div class="m43-meter" aria-hidden="true"><div id="m43bar"></div></div><p class="m81-why" style="margin-top:0">Rate meter: from 0 to 0.400 M/s, the rate with both concentrations at 1.00 M.</p>
      <div id="m43r" aria-live="polite"></div>
      ${predictRow('m43p', ['× ¼', '× ½', '× 1', '× 2', '× 4'], 'Predict the factor, then press a button')}
      <p><button type="button" class="btn2 sm" data-m43x="A2">Double [A]</button> <button type="button" class="btn2 sm" data-m43x="A.5">Halve [A]</button> <button type="button" class="btn2 sm" data-m43x="B2">Double [B]</button> <button type="button" class="btn2 sm" data-m43x="B.5">Halve [B]</button></p>
      <div id="m43x" aria-live="polite"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>k = 0.400 at one fixed temperature, with no catalyst. Its units change with the overall order so that the rate always comes out in M/s; k itself does not depend on concentration.</li>
        <li>The meter runs from 0 to the rate when both concentrations are 1.00 M.</li>
        <li>A rate law holds over the conditions in which it was measured. A zero-order reactant still has to be present: at [A] = 0 the reaction stops, whatever the order.</li></ul></details>` });
  const FACT = [0.25, 0.5, 1, 2, 4];
  onChips(host, 'm43p', i => { guess = i; $('m43pf').textContent = `You predicted ${['× ¼', '× ½', '× 1', '× 2', '× 4'][i]}. Now press a button.`; });
  const draw = () => {
    const e = explorer(A, B, m, n);
    $('m43ao').textContent = `${A.toFixed(2)} M`; $('m43bo').textContent = `${B.toFixed(2)} M`;
    $('m43law').innerHTML = `<span>Rate law:</span> rate = k[A]${m === 1 ? '' : m === 2 ? '²' : '⁰'}[B]${n === 1 ? '' : n === 2 ? '²' : '⁰'}; overall order ${e.overall}; k = 0.400 ${esc(e.units)}`;
    $('m43bar').style.width = `${(100 * e.fraction).toFixed(1)}%`;
    const stop = A === 0 || B === 0;
    $('m43r').innerHTML = `<div class="m81-line"><span>Rate:</span> ${stop ? `<b>0 M/s</b> ([${A === 0 ? 'A' : 'B'}] = 0)` : `0.400 × (${A.toFixed(2)})${m === 1 ? '' : m === 2 ? '²' : '⁰'} × (${B.toFixed(2)})${n === 1 ? '' : n === 2 ? '²' : '⁰'} = <b>${num(e.rate)} M/s</b>`}</div>
      <p class="m81-why">${stop ? `${A === 0 ? 'A' : 'B'} has run out, so there is no reaction: the rate is zero even if the order in it is zero. A zero-order law describes the rate only while the reactant is present.` : `Order ${m} in A: [A] counts ${m === 0 ? 'not at all (any [A] above zero gives the same factor)' : m === 1 ? 'in direct proportion' : 'as its square'}. Order ${n} in B: [B] counts ${n === 0 ? 'not at all' : n === 1 ? 'in direct proportion' : 'as its square'}.`}</p>`;
  };
  host.querySelectorAll('[data-m43x]').forEach(b => b.addEventListener('click', () => {
    const [sp, f] = [b.dataset.m43x[0], Number(b.dataset.m43x.slice(1))];
    const before = explorer(A, B, m, n), A1 = sp === 'A' ? A * f : A, B1 = sp === 'B' ? B * f : B;
    if (A1 > 1 + 1e-9 || B1 > 1 + 1e-9) { $('m43x').innerHTML = `<p class="m81-why">That would take [${sp}] above 1.00 M, the top of this model’s range. Halve it first.</p>`; return; }
    if ((sp === 'A' ? A : B) === 0) { $('m43x').innerHTML = `<p class="m81-why">[${sp}] is zero: doubling zero leaves zero, and the rate stays zero. Set a concentration above zero first.</p>`; return; }
    const factor = K.rateFactor({ A: m, B: n }, { [sp]: f }), ord = sp === 'A' ? m : n;
    A = A1; B = B1; $('m43a').value = A; $('m43b').value = B; draw();
    const after = explorer(A, B, m, n), told = guess === null ? '' : Math.abs(FACT[guess] - factor) < 1e-9 ? ' Your prediction was right.' : ` You predicted ${['× ¼', '× ½', '× 1', '× 2', '× 4'][guess]}; look at the order in ${sp}.`;
    $('m43x').innerHTML = `<div class="m81-line"><span>${f === 2 ? 'Doubling' : 'Halving'} [${sp}]:</span> rate ${num(before.rate)} → ${num(after.rate)} M/s, a factor of ${f === 2 ? '2' : '(½)'}${['⁰', '¹', '²'][ord]} = <b>${exact(factor)}</b>.${esc(told)}</div>
      <p class="m81-why">The ${ORDNAME[ord]}-order exponent turns a ×${f === 2 ? '2' : '½'} change in [${sp}] into ×${exact(factor)} in the rate; the other concentration and k did not change.</p>`;
    guess = null; host.querySelectorAll('[data-m43p]').forEach(x => x.setAttribute('aria-pressed', 'false')); $('m43pf').textContent = '';
  }));
  onChips(host, 'm43m', i => { m = i; draw(); });
  onChips(host, 'm43n', i => { n = i; draw(); });
  $('m43a').addEventListener('input', e => { A = Number(e.target.value); draw(); });
  $('m43b').addEventListener('input', e => { B = Number(e.target.value); draw(); });
  draw();
}

/* ───────────────────────── 4.4 The method of initial rates ───────────────────────── */

/** Three original sets of initial-rate data, each computed exactly from its stated law (and given to the stated figures). */
export const SETS = [
  { name: 'Set 1: A + B → products', species: ['A', 'B'], k: 0.36, orders: { A: 2, B: 0 }, sf: 2, csf: 2,
    trials: [[0.050, 0.050], [0.100, 0.050], [0.050, 0.150], [0.100, 0.150]] },
  { name: 'Set 2: X + Y → products', species: ['X', 'Y'], k: 15, orders: { X: 1, Y: 2 }, sf: 2, csf: 2,
    trials: [[0.020, 0.010], [0.060, 0.010], [0.020, 0.030], [0.040, 0.020]] },
  { name: 'Set 3 (College): P + Q → products', species: ['P', 'Q'], k: 0.80, orders: { P: 1.5, Q: 1 }, sf: 3, csf: 3,
    trials: [[0.040, 0.10], [0.160, 0.10], [0.040, 0.20], [0.090, 0.050]] },
];
/** The trials of a set as { conc, rate }, the rate rounded to the set's figures as a measurement would be reported. */
export const trialsOf = s => s.trials.map(c => { const conc = Object.fromEntries(s.species.map((sp, i) => [sp, c[i]])); return { conc, rate: Number(K.rate(s.k, conc, s.orders).toPrecision(s.sf)) }; });
const SUPO = { 0: '⁰', 1: '', 2: '²', 1.5: '³ᐟ²' };
/** The finished 4.4 rate law: the overall order, k from each (rounded) trial rate with the found orders f, and their mean. */
export function kTable(d, f) {
  const ov = K.overallOrder(f), ks = d.map(t => K.kFrom(t.rate, t.conc, f)), km = ks.reduce((a, b) => a + b, 0) / ks.length;
  return { ov, ks, km };
}

function m44(host) {
  let si = 0, i = 0, j = 1, guess = null, shown = false;
  const found = [{}, {}, {}];
  const $ = shell(host, { label: 'Method of initial rates', title: 'One change at a time',
    sub: 'Pick two experiments. If only one concentration changed, predict the order, then show the working. Find every order, then the rate law and k.',
    body: `<div>${chips('m44s', SETS.map(s => s.name), si, 'Data set')}</div>
      <div id="m44t"></div>
      <div class="m52-row"><label for="m44i">First experiment</label> <select id="m44i"></select></div>
      <div class="m52-row"><label for="m44j">Second experiment</label> <select id="m44j"></select></div>
      <div id="m44c" aria-live="polite"></div>
      <div id="m44pp">${predictRow('m44p', ['0', '1', '2', 'Something else'], 'Your prediction for the order')}</div>
      <p><button type="button" class="btn2 sm" id="m44go">Show the working</button></p>
      <div id="m44w" aria-live="polite"></div>
      <h3 class="m81-why">The rate law so far</h3>
      <div id="m44law" aria-live="polite"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>Each rate is an initial rate, measured at the starting concentrations, at one temperature. The data were made for this model from the stated law, then rounded to the figures a measurement would report; real measurements scatter more.</li>
        <li>An order can be read only from two experiments in which exactly one concentration changes. A pair in which two change cannot give either order on its own, but it can check the finished rate law.</li>
        <li>Set 3 has a fractional order (taught in lesson 4.4 as a college extension): 4ᵐ = 8 gives m = 3/2.</li></ul></details>` });
  const set = () => SETS[si], data = () => trialsOf(set());
  const fill = () => {
    const s = set(), d = data(), sp = s.species;
    $('m44t').innerHTML = `<div class="scroll"><table class="mx-tab"><caption>${esc(s.name)}: initial rates</caption><thead><tr><th scope="col">Experiment</th>${sp.map(x => `<th scope="col">[${x}] (M)</th>`).join('')}<th scope="col">Initial rate (M/s)</th></tr></thead><tbody>${d.map((t, k) => `<tr><th scope="row">${k + 1}</th>${sp.map(x => `<td>${sfNum(t.conc[x], s.csf)}</td>`).join('')}<td>${sciAlways(t.rate, s.sf)}</td></tr>`).join('')}</tbody></table></div>`;
    const opts = d.map((_, k) => `<option value="${k}">Experiment ${k + 1}</option>`).join('');
    $('m44i').innerHTML = opts; $('m44j').innerHTML = opts; $('m44i').value = String(i); $('m44j').value = String(j);
  };
  const compare = () => {
    const s = set(), d = data(), r = K.orderFromPair(d[i], d[j]);
    shown = false; guess = null; $('m44w').innerHTML = ''; $('m44pf').textContent = '';
    host.querySelectorAll('[data-m44p]').forEach(x => x.setAttribute('aria-pressed', 'false'));
    const ch = s.species.map(x => `[${x}] ${Math.abs(d[i].conc[x] - d[j].conc[x]) < 1e-12 ? 'stays at' : 'changes:'} ${sfNum(d[i].conc[x], s.csf)}${Math.abs(d[i].conc[x] - d[j].conc[x]) < 1e-12 ? '' : ` → ${sfNum(d[j].conc[x], s.csf)}`} M`).join('; ');
    const ok = r.status === 'ok';
    $('m44pp').hidden = !ok; $('m44go').hidden = !ok;
    $('m44c').innerHTML = `<div class="m81-line"><span>Experiments ${i + 1} and ${j + 1}:</span> ${esc(ch)}.</div>${ok ? `<p class="m81-why">Only [${r.species}] changes, so any change in the rate is caused by [${r.species}] alone. Predict its order.</p>` : `<p class="m81-why">${esc(i === j ? 'Pick two different experiments.' : `This pair cannot give an order: ${r.reason}. Choose a pair in which only one concentration changes.`)}${r.changed?.length > 1 && found[si] && s.species.every(x => x in found[si]) ? ' (It can still check the finished rate law below.)' : ''}</p>`}`;
    return r;
  };
  const work = () => {
    const s = set(), d = data(), r = K.orderFromPair(d[i], d[j]);
    if (r.status !== 'ok') return;
    const m = r.order, nice = K.niceOrder(m), sp = r.species;
    found[si][sp] = nice ?? m; shown = true;
    const g = guess === null ? '' : (guess === 3 ? (nice !== 0 && nice !== 1 && nice !== 2) : nice === guess) ? ' Your prediction was right.' : ' Compare the working with your prediction.';
    $('m44w').innerHTML = `<ol class="m81-steps"><li>Ratio of concentrations: [${sp}]₂ ÷ [${sp}]₁ = ${sfNum(d[j].conc[sp], s.csf)} ÷ ${sfNum(d[i].conc[sp], s.csf)} = ${num(r.cRatio)}.</li>
      <li>Ratio of rates: ${sciAlways(d[j].rate, s.sf)} ÷ ${sciAlways(d[i].rate, s.sf)} = ${num(r.rRatio)}.</li>
      <li>${num(r.rRatio)} = (${num(r.cRatio)})ᵐ, so m = ln ${num(r.rRatio)} ÷ ln ${num(r.cRatio)} = ${num(m, 3)}${nice === null ? '' : `, so the order in ${sp} is ${nice === 1.5 ? '3/2' : nice}`}.</li></ol><p class="m81-why">${esc(g)}</p>`;
    law();
    if (s.species.every(x => x in found[si])) getPilot().recordM44RateLawComplete(si);
  };
  const law = () => {
    const s = set(), d = data(), f = found[si], missing = s.species.filter(x => !(x in f));
    if (missing.length) { $('m44law').innerHTML = `<p>${s.species.filter(x => x in f).map(x => `Order in ${x}: ${f[x] === 1.5 ? '3/2' : f[x]}.`).join(' ') || 'No order found yet.'} Still needed: the order in ${missing.join(' and ')}, from a pair in which only that concentration changes.</p>`; return; }
    const { ov, ks, km } = kTable(d, f);
    const lawText = `rate = k${s.species.map(x => (f[x] === 0 ? '' : `[${x}]${SUPO[f[x]] ?? ''}`)).join('')}`;
    $('m44law').innerHTML = `<div class="m81-line"><span>Rate law:</span> <b>${esc(lawText)}</b>; overall order ${ov === 1.5 ? '3/2' : ov === 2.5 ? '5/2' : ov}${s.species.some(x => f[x] === 0) ? ` (${s.species.filter(x => f[x] === 0).map(x => `[${x}]⁰ = 1, so ${x} does not appear`).join('; ')})` : ''}.</div>
      <div class="m81-line"><span>k from each experiment:</span> ${ks.map((v, k) => `${k + 1}: ${num(v, s.sf)}`).join('; ')} ${esc(K.kUnits(ov))}</div>
      <div class="m81-line"><span>k:</span> <b>${num(km, s.sf)} ${esc(K.kUnits(ov))}</b>, to ${s.sf} significant figures, as the rates are given.</div>
      <p class="m81-why">Every experiment gives the same k, including the one in which two concentrations change: that row checks the rate law rather than finding it.</p>`;
  };
  onChips(host, 'm44s', k => { si = k; i = 0; j = 1; fill(); compare(); law(); });
  onChips(host, 'm44p', k => { guess = k; $('m44pf').textContent = `Prediction noted: ${['0', '1', '2', 'something else'][k]}. Now show the working.`; });
  $('m44i').addEventListener('change', e => { i = Number(e.target.value); compare(); });
  $('m44j').addEventListener('change', e => { j = Number(e.target.value); compare(); });
  $('m44go').addEventListener('click', work);
  fill(); compare(); law();
}

export default { '4.2': m42, '4.3': m43, '4.4': m44 };
