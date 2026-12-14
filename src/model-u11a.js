// Solutions models for Part 11, lessons 11.1 and 11.2 (College Chemistry I), powered by src/solutions.js.
//   11.1  Mixing explorer: an ideal solution (ΔH_mix = 0) with its entropy and Gibbs energy of mixing against composition
//         and temperature; then a symmetric regular solution (unlike molecules attract each other less) whose Gibbs
//         energy curve develops two minima above A = 2, with the binodal (two layers) and spinodal marked.
//   11.2  Gas-solubility vessel: predict what doubling a gas's partial pressure does to the dissolved amount, then change
//         the partial pressure and the temperature and see the dissolved molecules and the straight Henry's-law line.
//         Henry constants are Sander (2023) values as printed (2 significant figures); water vapor from IAPWS.
import { esc, shell, chips, onChips, slider, dataTable, putTable, SVGT, sfNum } from './model-kit.js';
import { rich, svgRich } from './math.js';
import { R, ATM_PA, HENRY, HENRY_SOURCE, idealMixing, gMixRT, stability, layerParticles, henryH, henryAxes, dissolved, moistAirPartial } from './solutions.js';

const num = (x, d) => (Number.isFinite(x) ? x.toFixed(d).replace(/^-/, '−') : '–');
// readout rows: label, value and note may hold $…$ maths (typeset by the book's renderer, src/math.js)
const read = rows => rows.map(([k, v, small]) => `<p class="gb-p"><span class="lab">${rich(k)}</span><b>${rich(v)}</b>${small ? `<small>${rich(small)}</small>` : ''}</p>`).join('');
const M = s => rich(`$${s}$`);
const XA = 'x_\\text{A}', XB = 'x_\\text{B}', DH = '\\Delta H_\\text{mix}', DS = '\\Delta S_\\text{mix}', DG = '\\Delta G_\\text{mix}';
// a slider's visible label with typeset maths (the kit's slider() escapes its label as plain text)
const mathLabel = (host, id, s) => { const l = host.querySelector(`label[for="${id}"]`); if (l) l.innerHTML = rich(s); };
const sup = n => String(n).replace(/-/g, '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
/** A value to `sf` significant figures in student notation: 2.7 × 10⁻⁴ (never e-notation, never −0). */
const sci = (x, sf) => {
  if (!Number.isFinite(x)) return '–';
  if (x === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)));
  if (e >= -2 && e < 4) return sfNum(x, sf).replace(/^-/, '−');
  const [m, ex] = x.toExponential(sf - 1).split('e');
  return `${m.replace(/^-/, '−')} × 10${sup(Number(ex))}`;
};
// a fixed, reproducible scatter of positions for particles in a box (the same seed gives the same picture)
const scatter = (n, seed, x0, y0, w, h, r = 6) => {
  let s = seed >>> 0; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const pts = [];
  for (let i = 0; i < n; i++) pts.push([x0 + r + rnd() * (w - 2 * r), y0 + r + rnd() * (h - 2 * r)]);
  return pts;
};

/* =================== 11.1 Mixing =================== */

const MIX_VIEWS = [`Ideal solution ($${DH} = 0$)`, 'Regular solution (unlike molecules attract less)'];

function idealSvg(x, T) {
  // ΔS_mix (J/K) and ΔG_mix (kJ) for 1.000 mol in total, against x_A, at T
  const X = v => 60 + v * 420, n = 101;
  const pts = Array.from({ length: n }, (_, i) => i / (n - 1));
  const dS = v => (v <= 0 || v >= 1 ? 0 : idealMixing(v, 1 - v, T).dS), dG = v => (v <= 0 || v >= 1 ? 0 : idealMixing(v, 1 - v, T).dG / 1000);
  const Sy = s => 110 - (s / 6.5) * 80, Gmin = -R * 400 * Math.LN2 / 1000 * 1.08, Gy = g => 150 + (g / Gmin) * 110;
  let g = '';
  g += svgRich(`Entropy of mixing, $${DS}$ (J/K)`, 14, 20, { size: 12.5, weight: 600, width: 400 });
  g += `<line x1="60" y1="110" x2="480" y2="110" stroke="currentColor"/><line x1="60" y1="110" x2="60" y2="26" stroke="currentColor"/>`;
  for (const s of [0, 2, 4, 6]) g += `<text x="54" y="${Sy(s) + 4}" text-anchor="end" font-size="11">${s}</text>`;
  g += `<polyline fill="none" stroke="var(--part)" stroke-width="2.2" points="${pts.map(v => `${X(v).toFixed(1)},${Sy(dS(v)).toFixed(1)}`).join(' ')}"/>`;
  g += svgRich(`Gibbs energy of mixing, $${DG}$ (kJ) at ${num(T, 0)} K`, 14, 138, { size: 12.5, weight: 600, width: 400 });
  g += `<line x1="60" y1="150" x2="480" y2="150" stroke="currentColor"/><line x1="60" y1="150" x2="60" y2="266" stroke="currentColor"/>`;
  for (const v of [0, -1, -2]) g += `<text x="54" y="${Gy(v) + 4}" text-anchor="end" font-size="11">${num(v, 0)}</text>`;
  g += `<polyline fill="none" stroke="var(--part)" stroke-width="2.2" points="${pts.map(v => `${X(v).toFixed(1)},${Gy(dG(v)).toFixed(1)}`).join(' ')}"/>`;
  for (let i = 0; i <= 4; i++) { const v = i / 4; g += `<text x="${X(v)}" y="284" text-anchor="middle" font-size="11">${num(v, 2)}</text>`; }
  g += svgRich(`Mole fraction of A, $${XA}$`, 270, 302, { anchor: 'middle', size: 11.5, width: 300 });
  const r = idealMixing(x, 1 - x, T);
  g += `<line x1="${X(x)}" y1="26" x2="${X(x)}" y2="266" stroke="currentColor" stroke-dasharray="4 3"/>`;
  g += `<circle cx="${X(x)}" cy="${Sy(r.dS)}" r="5" fill="var(--part)" stroke="currentColor"/><circle cx="${X(x)}" cy="${Gy(r.dG / 1000)}" r="5" fill="var(--part)" stroke="currentColor"/>`;
  return g;
}

function regularSvg(x, A) {
  const X = v => 60 + v * 420, n = 241;
  const pts = Array.from({ length: n }, (_, i) => 0.002 + (i / (n - 1)) * 0.996);
  const ys = pts.map(v => gMixRT(v, A)), lo = Math.min(-0.75, ...ys), hi = Math.max(0.1, ...ys);
  const Y = v => 30 + ((hi - v) / (hi - lo)) * 220;
  const st = stability(A, x);
  let g = '';
  g += `<text x="14" y="18" font-size="12.5" font-weight="600">Gibbs energy of mixing per mole ÷ RT, with A = ${num(A, 2)}</text>`;
  if (st.spinodal) g += `<rect x="${X(st.spinodal[0])}" y="26" width="${X(st.spinodal[1]) - X(st.spinodal[0])}" height="228" fill="var(--bad)" fill-opacity="0.12"/>`;
  if (st.binodal) {
    g += `<line x1="${X(st.binodal[0])}" y1="${Y(gMixRT(st.binodal[0], A))}" x2="${X(st.binodal[1])}" y2="${Y(gMixRT(st.binodal[1], A))}" stroke="currentColor" stroke-width="1.4" stroke-dasharray="6 4"/>`;
    for (const b of st.binodal) g += `<circle cx="${X(b)}" cy="${Y(gMixRT(b, A))}" r="4.5" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
    g += `<text x="${X(0.5)}" y="${Y(gMixRT(st.binodal[0], A)) + 16}" text-anchor="middle" font-size="11">common tangent: two layers</text>`;
  }
  const z = Y(0);
  g += `<line x1="60" y1="${z}" x2="480" y2="${z}" stroke="currentColor" stroke-width="0.8" stroke-dasharray="2 3"/><text x="54" y="${z + 4}" text-anchor="end" font-size="11">0</text>`;
  g += `<line x1="60" y1="254" x2="480" y2="254" stroke="currentColor"/><line x1="60" y1="254" x2="60" y2="26" stroke="currentColor"/>`;
  g += `<polyline fill="none" stroke="var(--part)" stroke-width="2.2" points="${pts.map((v, i) => `${X(v).toFixed(1)},${Y(ys[i]).toFixed(1)}`).join(' ')}"/>`;
  for (let i = 0; i <= 4; i++) { const v = i / 4; g += `<text x="${X(v)}" y="270" text-anchor="middle" font-size="11">${num(v, 2)}</text>`; }
  g += svgRich(`Mole fraction of A, $${XA}$`, 270, 288, { anchor: 'middle', size: 11.5, width: 300 });
  g += `<line x1="${X(x)}" y1="26" x2="${X(x)}" y2="254" stroke="currentColor" stroke-dasharray="4 3"/><circle cx="${X(x)}" cy="${Y(gMixRT(x, A))}" r="5.5" fill="var(--part)" stroke="currentColor"/>`;
  return g;
}

// a 10 × 4 box of 40 molecules: well mixed, or two layers whose sizes and compositions come from the lever rule and
// the binodal (layerParticles in src/solutions.js), so the numbers of A and B always match the overall composition.
// The A-rich layer fills the cells from the top left; a stepped line marks the boundary when it ends mid-row.
export function boxSvg(x, A) {
  const lp = layerParticles(x, A, 40), cells = [];
  const pick = (n, count, seed) => { const idx = Array.from({ length: n }, (_, i) => i); let s = seed; for (let i = n - 1; i > 0; i--) { s = (s * 1103515245 + 12345) >>> 0; const j = s % (i + 1); [idx[i], idx[j]] = [idx[j], idx[i]]; } return new Set(idx.slice(0, count)); };
  let start = 0;
  lp.layers.forEach((L, k) => {
    const a = pick(L.n, L.nA, k ? 3 : 11);
    for (let i = 0; i < L.n; i++) cells.push([(start + i) % 10, Math.floor((start + i) / 10), a.has(i), lp.split ? (k ? 'lower' : 'upper') : 'one']);
    start += L.n;
  });
  let g = `<rect x="40" y="20" width="440" height="176" rx="8" fill="none" stroke="currentColor" stroke-width="1.4"/>`;
  for (const [c, r, isA, layer] of cells) {
    const cx = 62 + c * 44, cy = 42 + r * 44;
    g += isA ? `<circle class="pa" data-layer="${layer}" cx="${cx}" cy="${cy}" r="14" fill="var(--part)" fill-opacity="0.85" stroke="currentColor"/>`
      : `<rect class="pb" data-layer="${layer}" x="${cx - 13}" y="${cy - 13}" width="26" height="26" rx="4" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
  }
  if (lp.split) {
    const n = lp.layers[0].n, row = Math.floor(n / 10), rem = n % 10, yr = 20 + row * 44;
    g += rem === 0 ? `<line class="boundary" x1="40" y1="${yr}" x2="480" y2="${yr}" stroke="currentColor" stroke-width="2.4"/>`
      : `<polyline class="boundary" fill="none" stroke="currentColor" stroke-width="2.4" points="40,${yr + 44} ${40 + rem * 44},${yr + 44} ${40 + rem * 44},${yr} 480,${yr}"/>`;
  }
  g += `<text x="40" y="220" font-size="13">● molecule of A</text><text x="180" y="220" font-size="13">□ molecule of B</text>`;
  g += `<text x="40" y="238" font-size="13">${lp.split ? 'Two layers: the line is the boundary.' : 'One liquid.'}</text>`;
  return g;
}

/** Feedback after the 11.1 prediction (pred: index of the chosen chip, or null). Rebuilt from the current composition and
 *  A at every render, so it never describes a setting that is no longer on show. */
export function mixFeedback({ pred, x, A }) {
  if (pred === null || pred === undefined) return '';
  const lp = layerParticles(x, A, 40), st = stability(A, x);
  const layers = () => { const [up, lo] = lp.layers; return `layers of $${XA}$ = ${num(st.binodal[0], 3)} and ${num(st.binodal[1], 3)}: ${up.nA} A and ${up.n - up.nA} B above, ${lo.nA} A and ${lo.n - lo.nA} B below`; };
  if (Math.abs(x - 0.5) < 1e-9 && Math.abs(A - 2.5) < 1e-9) {
    return `${pred === 1 ? 'Your prediction is right. ' : 'Not this time. '}At A = 2.5 the curve has two minima, so the equimolar mixture lowers its Gibbs energy by splitting into ${layers()}. Now lower A (as warming would) and watch the layers merge at A = 2.`;
  }
  const now = `Your prediction was about A = 2.5 and an equimolar mixture. Now, at A = ${num(A, 2)} and $${XA}$ = ${num(x, 2)}:`;
  if (lp.split) return `${now} the mixture separates into ${layers()}; in all ${lp.nA} A and ${lp.nB} B.`;
  if (st.binodal) return `${now} one liquid, because this composition lies outside the two layer compositions ($${XA}$ = ${num(st.binodal[0], 3)} and ${num(st.binodal[1], 3)}); ${lp.nA} A and ${lp.nB} B mixed evenly.`;
  return `${now} one liquid: with A at 2 or less the curve has a single minimum, so the layers have merged; ${lp.nA} A and ${lp.nB} B mixed evenly.`;
}

/** The counts under the container, as text that stays in view on a phone (the drawing itself may scroll sideways). */
export function boxCaption(x, A) {
  const lp = layerParticles(x, A, 40);
  if (!lp.split) return `In all: ${lp.nA} A + ${lp.nB} B, mixed evenly.`;
  const [up, lo] = lp.layers;
  return `Upper (A-rich) layer: ${up.nA} A + ${up.n - up.nA} B. Lower (B-rich) layer: ${lo.nA} A + ${lo.n - lo.nA} B. In all: ${lp.nA} A + ${lp.nB} B.`;
}

function mountMixing(host) {
  let view = 0, x = 0.40, T = 298, A = 0;
  const $ = shell(host, {
    label: 'mixing explorer',
    title: 'Why two liquids mix, and when they do not',
    sub: 'Ideal mixing is driven by entropy alone. Make unlike molecules attract each other less and watch the Gibbs energy curve decide between one liquid and two layers.',
    body: `${chips('xv', MIX_VIEWS, view, 'Model view')}
      <div id="m11i">
        <div class="quant-sl ctrl">${slider('m11x', 'Mole fraction of A', 0.02, 0.98, 0.01, x)}</div>
        <div class="quant-sl ctrl">${slider('m11T', 'Temperature', 250, 400, 1, T)}</div>
        <div class="scroll fig-scroll"><svg id="m11isvg" viewBox="0 0 520 318" role="img" aria-labelledby="m11it"><title id="m11it">Entropy and Gibbs energy of ideal mixing against composition</title><g id="m11ig" ${SVGT}></g></svg></div>
        <div id="m11ir" class="gb-read" aria-live="polite"></div>
        <div id="m11itab"></div>
      </div>
      <div id="m11g">
        <p class="lab" aria-hidden="true">Predict first: with A = 2.5 (unlike molecules attract each other much less), an equimolar mixture will</p>
        ${chips('xp', ['stay one liquid', 'split into two layers'], -1, 'Your prediction for an equimolar mixture at A = 2.5')}
        <p id="m11gp" class="aside" aria-live="polite"></p>
        <div class="quant-sl ctrl">${slider('m11gx', 'Mole fraction of A', 0.02, 0.98, 0.01, 0.5)}</div>
        <div class="quant-sl ctrl">${slider('m11A', 'Interaction parameter A (energy ÷ RT)', 0, 3, 0.05, A)}</div>
        <div class="scroll fig-scroll"><svg id="m11bsvg" viewBox="0 0 520 244" role="img" aria-labelledby="m11bt"><title id="m11bt">Molecules in the container</title><g id="m11bg" ${SVGT}></g></svg></div>
        <p id="m11bc" class="lab" aria-live="polite"></p>
        <div class="scroll fig-scroll"><svg id="m11gsvg" viewBox="0 0 520 304" role="img" aria-labelledby="m11gt"><title id="m11gt">Gibbs energy of mixing of a regular solution</title><g id="m11gg" ${SVGT}></g></svg></div>
        <div id="m11gr" class="gb-read" aria-live="polite"></div>
        <div id="m11gtab"></div>
      </div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li><b>Ideal solution:</b> unlike molecules attract each other exactly as like molecules do, so ${M(`${DH} = 0`)} and ${M(`${DS} = -nR(${XA} \\ln ${XA} + ${XB} \\ln ${XB})`)}, with R = 8.314462618 J mol⁻¹ K⁻¹. The amounts total 1.000 mol.</li>
        <li><b>Regular solution:</b> the same entropy of mixing plus an energy of mixing ${M(`A RT ${XA} ${XB}`)} per mole of mixture, symmetric in A and B. It is a teaching model (one-parameter Margules), not data for a particular pair of liquids.</li>
        <li><b>Two layers:</b> for A above 2 the curve has two minima. Mixtures between the common-tangent points (the binodal, open circles) separate into two layers of those compositions; in the shaded spinodal region even the smallest fluctuation grows. Between binodal and spinodal a single liquid can persist for a while (metastable).</li>
        <li><b>The picture:</b> the container shows 40 molecules, as many of A as the overall composition gives (rounded to a whole molecule). When the mixture separates, the size of each layer follows the lever rule and its make-up follows the layer compositions, both rounded to whole molecules, so the totals of A and B never change.</li>
      </ul></details>`,
  });
  const renderIdeal = () => {
    const r = idealMixing(x, 1 - x, T);
    $('m11xo').textContent = num(x, 2); $('m11To').textContent = `${num(T, 0)} K`;
    $('m11ig').innerHTML = idealSvg(x, T);
    $('m11isvg').setAttribute('aria-label', `Ideal mixing at a mole fraction of A of ${num(x, 2)} and ${num(T, 0)} K: entropy of mixing +${num(r.dS, 2)} J/K, Gibbs energy of mixing ${num(r.dG / 1000, 3)} kJ for 1.000 mol.`);
    $('m11ir').innerHTML = read([
      [`$${DH}$`, '0 kJ', 'ideal: no heat exchanged'],
      [`$${DS}$`, `+${num(r.dS, 2)} J/K`, `$-nR(${XA} \\ln ${XA} + ${XB} \\ln ${XB})$, n = 1.000 mol`],
      [`$${DG} = -T${DS}$`, `${num(r.dG / 1000, 3)} kJ`, 'negative at every composition: the liquids mix'],
    ]);
    putTable($('m11itab'), dataTable('Ideal mixing values as a table (1.000 mol in total)', [`$${XA}$`, `$${DS}$ (J/K)`, `$${DG}$ at ${num(T, 0)} K (kJ)`],
      [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map(v => { const q = idealMixing(v, 1 - v, T); return [num(v, 1), `+${num(q.dS, 3)}`, num(q.dG / 1000, 4)]; })));
  };
  let gx = 0.5, gpred = null;
  const REG = { 'stable-single-phase': 'one liquid (stable)', metastable: 'two layers at equilibrium (a single liquid is only metastable here)', 'spinodal-unstable': 'two layers (unstable: separates at once)', critical: 'critical point: just about to split' };
  const renderRegular = () => {
    const st = stability(A, gx);
    $('m11gxo').textContent = num(gx, 2); $('m11Ao').textContent = num(A, 2);
    $('m11bg').innerHTML = boxSvg(gx, A);
    $('m11bc').textContent = boxCaption(gx, A);
    $('m11gp').innerHTML = rich(mixFeedback({ pred: gpred, x: gx, A }));
    $('m11gg').innerHTML = regularSvg(gx, A);
    const lp = layerParticles(gx, A, 40), [lu, ll] = lp.layers;
    $('m11bsvg').setAttribute('aria-label', `Container of 40 molecules, ${lp.nA} of A and ${lp.nB} of B, at a mole fraction of A of ${num(gx, 2)} with A ${num(A, 2)}: ${lp.split ? `two liquid layers, the upper with ${lu.nA} A and ${lu.n - lu.nA} B, the lower with ${ll.nA} A and ${ll.n - ll.nA} B` : 'one mixed liquid'}.`);
    $('m11gsvg').setAttribute('aria-label', `Gibbs energy of mixing over RT with A ${num(A, 2)}: ${st.binodal ? `two minima; layers with mole fractions of A of ${num(st.binodal[0], 3)} and ${num(st.binodal[1], 3)}` : 'a single minimum'}.`);
    $('m11gr').innerHTML = read([
      [`$${DG}$ ÷ RT at this $${XA}$`, num(gMixRT(gx, A), 4), 'per mole of mixture'],
      ['Curvature d²(ΔG/RT)/dx²', num(st.d2gRT, 3), st.d2gRT < 0 ? 'negative: unstable to any small change' : 'positive: stable to small changes'],
      ['Outcome', REG[st.regime]],
      ['Layer compositions (binodal)', st.binodal ? `$${XA}$ = ${num(st.binodal[0], 3)} and ${num(st.binodal[1], 3)}` : 'none: A is 2 or less'],
    ]);
    putTable($('m11gtab'), dataTable('Regular-solution curve as a table', [`$${XA}$`, `$${DG}$ ÷ RT`, 'Outcome'],
      [0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.95].map(v => [num(v, 2), num(gMixRT(v, A), 4), REG[stability(A, v).regime]])));
  };
  onChips(host, 'xp', i => {
    gpred = i; A = 2.5; gx = 0.5; $('m11A').value = String(A); $('m11gx').value = String(gx); renderRegular();
  });
  $('m11x').addEventListener('input', e => { x = Number(e.target.value); renderIdeal(); });
  $('m11T').addEventListener('input', e => { T = Number(e.target.value); renderIdeal(); });
  $('m11gx').addEventListener('input', e => { gx = Number(e.target.value); renderRegular(); });
  $('m11A').addEventListener('input', e => { A = Number(e.target.value); renderRegular(); });
  mathLabel(host, 'm11x', `Mole fraction of A, $${XA}$`); mathLabel(host, 'm11gx', `Mole fraction of A, $${XA}$`);
  const sync = () => { $('m11i').hidden = view !== 0; $('m11g').hidden = view !== 1; };
  onChips(host, 'xv', i => { view = i; sync(); });
  renderIdeal(); renderRegular(); sync();
}

/* =================== 11.2 Henry's law =================== */

const GASES = ['O2', 'N2', 'CO2'];
const PMAX = 4 * ATM_PA;   // Pa, the largest partial pressure on the slider (4.00 atm)
const PER_ATM = 40;         // circles per atm of partial pressure, and per the dissolved amount at 1 atm and 0 °C

// the vessel: gas above the water and dissolved gas below, both counted to scale (its own 280-wide drawing)
function vesselSvg(gas, P, T) {
  const c = dissolved(gas, P, T).c, c1 = dissolved(gas, ATM_PA, 273.15).c;
  const nGas = Math.round((P / ATM_PA) * PER_ATM), nLiq = Math.round((c / c1) * PER_ATM);
  let g = `<text x="14" y="18" font-size="12.5" font-weight="600">${esc(HENRY[gas].name)} above and in water at ${num(T - 273.15, 1)} °C</text>`;
  g += `<rect x="40" y="28" width="210" height="212" rx="6" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
  g += `<rect x="41" y="134" width="208" height="105" fill="var(--part)" fill-opacity="0.10"/><line x1="40" y1="134" x2="250" y2="134" stroke="currentColor" stroke-width="1.4"/>`;
  for (const [px, py] of scatter(nGas, 11, 42, 30, 206, 102, 4)) g += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3.2" fill="none" stroke="currentColor" stroke-width="1.4"/>`;
  for (const [px, py] of scatter(nLiq, 29, 42, 136, 206, 102, 4)) g += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3.2" fill="var(--part)" stroke="currentColor" stroke-width="0.8"/>`;
  g += `<text x="145" y="256" text-anchor="middle" font-size="11">○ gas   ● dissolved (counts to scale)</text>`;
  return g;
}

// Henry's-law graph (its own 320-wide drawing, readable on a phone): c against P at this temperature on linear axes
// from zero (henryAxes in src/solutions.js), the exact line c = H·P, and the starting and current points, each with
// dashed guides to both axes so a doubling can be read off both scales.
export function henrySvg(gas, P, T, P0) {
  const ax = henryAxes(gas, T, P, P0, PMAX), H = henryH(gas, T), cAt = p => (H * p) / 1000;
  const x0 = 62, x1 = 302, y0 = 238, y1 = 60, X = p => x0 + (p / (ax.Pax * ATM_PA)) * (x1 - x0), Y = c => y0 - (c / ax.cMax) * (y0 - y1);
  const tick = v => String(Number(v.toFixed(3)));
  let g = `<text x="10" y="20" font-size="14" font-weight="700">Henry’s law at ${num(T - 273.15, 1)} °C: c = H·P</text>`;
  g += `<text x="10" y="39" font-size="12">a straight line through zero</text>`;
  g += `<text x="${x0}" y="${y1 - 8}" font-size="12">c (10${sup(ax.exp)} mol/L)</text>`;
  for (const t of ax.cTicks) { const y = Y(t * 10 ** ax.exp); g += `<line x1="${x0 - 4}" y1="${y}" x2="${x1}" y2="${y}" stroke="currentColor" stroke-opacity="${t ? 0.15 : 1}"/><text x="${x0 - 7}" y="${y + 4}" text-anchor="end" font-size="12">${tick(t)}</text>`; }
  for (const t of ax.pTicks) { const x = X(t * ATM_PA); g += `<line x1="${x}" y1="${y0}" x2="${x}" y2="${y0 + 4}" stroke="currentColor"/><text x="${x}" y="${y0 + 18}" text-anchor="middle" font-size="12">${tick(t)}</text>`; }
  g += `<line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1}" stroke="currentColor"/>`;
  g += `<text x="${(x0 + x1) / 2}" y="${y0 + 38}" text-anchor="middle" font-size="12">Partial pressure P (atm)</text>`;
  g += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(ax.Pax * ATM_PA)}" y2="${Y(cAt(ax.Pax * ATM_PA))}" stroke="var(--part)" stroke-width="2"/>`;
  const mark = (p, cls, fill, label) => {
    const x = X(p), y = Y(cAt(p));
    let m = `<g class="${cls}" data-p-atm="${(p / ATM_PA).toFixed(5)}" data-c="${cAt(p).toExponential(5)}">`;
    m += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y0}" stroke="currentColor" stroke-dasharray="3 3"/><line x1="${x0}" y1="${y}" x2="${x}" y2="${y}" stroke="currentColor" stroke-dasharray="3 3"/>`;
    m += `<circle cx="${x}" cy="${y}" r="6.5" fill="${fill}" stroke="currentColor" stroke-width="2"/>`;
    if (label) m += `<text x="${x - 10}" y="${y - 10}" text-anchor="end" font-size="12.5" font-weight="700">${label}</text>`;
    return m + '</g>';
  };
  const both = P0 !== null && Math.abs(P0 - P) > 1;
  if (both) g += mark(P0, 'hstart', 'var(--paper)', 'start');
  g += mark(P, 'hnow', 'var(--part)', both ? (Math.abs(P / P0 - 2) < 1e-9 ? 'doubled' : 'now') : '');
  return g;
}

function mountHenry(host) {
  let gas = 'O2', T = 298.15, P = moistAirPartial(HENRY.O2.air, ATM_PA, 298.15), P0 = null;
  const airP = (g, t) => moistAirPartial(HENRY[g].air ?? 0, ATM_PA, t);
  const $ = shell(host, {
    label: 'gas solubility vessel',
    title: 'How much gas does water hold?',
    sub: 'Predict, then change the gas’s partial pressure and the temperature. Henry’s-law constants: Sander (2023), as printed to 2 significant figures.',
    body: `${chips('hg', GASES.map(k => HENRY[k].label), 0, 'Gas')}
      <p class="lab" aria-hidden="true">Predict first: if the partial pressure of the gas is doubled at the same temperature, the dissolved concentration will</p>
      ${chips('hp', ['halve', 'stay the same', 'rise, but by less than double', 'double'], -1, 'Your prediction: doubling the partial pressure makes the dissolved concentration')}
      <p class="quant-row"><button type="button" id="m11h2">Double the partial pressure</button> <button type="button" id="m11hair">Back to air at 1 atm, 25.0 °C (worked example)</button></p>
      <p id="m11hp" class="aside" aria-live="polite"></p>
      <div class="quant-sl ctrl">${slider('m11P', 'Partial pressure of the gas (kPa)', 0, 405, 0.1, 20.6)}</div>
      <div class="quant-sl ctrl">${slider('m11hT', 'Water temperature', 0, 40, 0.5, 25)}</div>
      <div class="henry-pair">
        <svg id="m11hsvg" viewBox="0 0 280 266" role="img" aria-labelledby="m11ht"><title id="m11ht">Gas above water and dissolved gas</title><g id="m11hg" ${SVGT}></g></svg>
        <svg id="m11hcsvg" viewBox="0 0 320 290" role="img" aria-labelledby="m11hct"><title id="m11hct">Henry’s-law graph of dissolved concentration against partial pressure</title><g id="m11hcg" ${SVGT}></g></svg>
      </div>
      <div id="m11hr" class="gb-read" aria-live="polite"></div>
      <div id="m11htab"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li><b>Henry’s law:</b> c = H·P for the gas’s own partial pressure, with H at 298.15 K and its temperature coefficient B from <i>${esc(HENRY_SOURCE)}</i>: O₂ 1.3 × 10⁻⁵ (B 1500 K), N₂ 6.4 × 10⁻⁶ (B 1300 K), CO₂ 3.3 × 10⁻⁴ mol m⁻³ Pa⁻¹ (B 2400 K). H(T) = H(298.15 K) exp[B(1/T − 1/298.15 K)].</li>
        <li><b>Significant figures:</b> the constants have 2 significant figures, so the concentrations are reported to 2. High-precision dissolved-oxygen tables (Benson and Krause, 1984) give 8.26 mg/L for air-saturated water at 25 °C and 1 atm, about 3.5% below this model’s 8.6 mg/L.</li>
        <li><b>Moist air:</b> the air preset uses dry-air mole fractions (O₂ 0.2095, N₂ 0.7808) times the total pressure minus water’s vapor pressure (IAPWS). CO₂ has no air preset here; its dissolved amount from air is tiny.</li>
        <li><b>Dilute, nonreacting gas:</b> the dissolved gas is dilute and does not react with water (for CO₂, the small fraction that forms ions is ignored).</li>
        <li><b>The graph:</b> both axes start at zero and are scaled to the current point (and the doubled point before a doubling), from 0.25 to 4 atm, so the line c = H·P and the points on it are exact; the dashed guides read each point off both axes.</li>
        <li><b>The picture:</b> 40 open circles per atm of partial pressure above the water, and 40 filled circles for the amount that dissolves at 1 atm and 0 °C below it, so both counts are to scale (up to 160 at 4 atm).</li>
      </ul></details>`,
  });
  const syncSliders = () => { $('m11P').value = String(Math.round(P / 100) / 10); $('m11hT').value = String(Math.round((T - 273.15) * 2) / 2); };
  // the feedback after a doubling belongs to that exact state; any later change of gas, pressure or temperature, or the
  // worked-example reset, replaces or clears it, so it never describes a graph that is no longer shown
  let doubledAt = null;
  const render = () => {
    const d = dissolved(gas, P, T);
    $('m11Po').textContent = `${num(P / 1000, 1)} kPa (${num(P / ATM_PA, 3)} atm)`;
    $('m11hTo').textContent = `${num(T - 273.15, 1)} °C`;
    $('m11hg').innerHTML = vesselSvg(gas, P, T);
    $('m11hcg').innerHTML = henrySvg(gas, P, T, P0);
    $('m11hsvg').setAttribute('aria-label', `${HENRY[gas].name} at ${num(P / 1000, 1)} kPa and ${num(T - 273.15, 1)} °C: ${Math.round((P / ATM_PA) * PER_ATM)} gas molecules drawn above the water and ${Math.round((d.c / dissolved(gas, ATM_PA, 273.15).c) * PER_ATM)} dissolved below.`);
    const ratio = P0 !== null && P0 > 0 ? d.c / dissolved(gas, P0, T).c : null;
    $('m11hcsvg').setAttribute('aria-label', `Henry’s-law graph at ${num(T - 273.15, 1)} °C: a straight line through zero.${ratio === null ? '' : ` Starting point ${num(P0 / ATM_PA, 3)} atm and ${sci(dissolved(gas, P0, T).c, 2)} mol per liter;`} ${ratio === null ? 'Current point' : 'now'} ${num(P / ATM_PA, 3)} atm and ${sci(d.c, 2)} mol per liter${ratio === null ? '' : `, × ${num(ratio, 2)} on both axes`}.`);
    if (doubledAt && (doubledAt.gas !== gas || doubledAt.P !== P || doubledAt.T !== T)) { doubledAt = null; $('m11hp').textContent = ''; }
    $('m11hr').innerHTML = read([
      ['Henry constant H at this temperature', `${sci(d.H, 2)} mol m⁻³ Pa⁻¹`, `= ${sci(d.H * ATM_PA / 1000, 2)} mol L⁻¹ atm⁻¹`],
      ['Dissolved concentration c = H·P', `${sci(d.c, 2)} mol/L`, `${sci(d.mgL, 2)} mg/L`],
      ['Compared with the starting point', ratio === null ? 'press “Double the partial pressure”' : `c × ${num(ratio, 2)}`, ratio === null ? '' : `P × ${num(P / P0, 2)}: from ${num(P0 / ATM_PA, 3)} to ${num(P / ATM_PA, 3)} atm, and c from ${sci(dissolved(gas, P0, T).c, 2)} to ${sci(d.c, 2)} mol/L`],
    ]);
    putTable($('m11htab'), dataTable(`Henry’s-law line for ${HENRY[gas].name} at ${num(T - 273.15, 1)} °C as a table`, ['Partial pressure (atm)', 'Partial pressure (kPa)', 'c (mol/L)', 'c (mg/L)'],
      [0.2, 0.5, 1, 2, 3, 4].map(a => { const q = dissolved(gas, a * ATM_PA, T); return [num(a, 1), num(a * ATM_PA / 1000, 1), sci(q.c, 2), sci(q.mgL, 2)]; })));
    $('m11hair').disabled = HENRY[gas].air === null;
  };
  onChips(host, 'hg', i => { gas = GASES[i]; P0 = null; if (HENRY[gas].air !== null) P = airP(gas, T); else P = ATM_PA; $('m11hp').textContent = ''; syncSliders(); render(); });
  onChips(host, 'hp', () => { $('m11hp').textContent = 'Now press “Double the partial pressure” and compare the dissolved concentration.'; });
  $('m11h2').addEventListener('click', () => {
    const pressed = host.querySelector('[data-hp][aria-pressed="true"]');
    if (P * 2 > PMAX) { $('m11hp').textContent = 'That would go beyond 4 atm; lower the pressure first.'; return; }
    P0 = P; P *= 2; doubledAt = { gas, P, T }; syncSliders(); render();
    const told = !pressed ? 'You did not predict first. ' : pressed.dataset.hp === '3' ? 'Your prediction is right. ' : 'Not this time. ';
    $('m11hp').textContent = `${told}Both doubled: the pressure from ${num(P0 / ATM_PA, 3)} to ${num(P / ATM_PA, 3)} atm and the dissolved concentration from ${sci(dissolved(gas, P0, T).c, 2)} to ${sci(dissolved(gas, P, T).c, 2)} mol/L, so the point moved twice as far along each axis. Twice as many molecules strike the surface each second, so twice as many must be dissolved before escape keeps pace. That proportionality is Henry’s law, c = H·P.`;
  });
  $('m11hair').addEventListener('click', () => { T = 298.15; P = airP(gas, T); P0 = null; doubledAt = null; syncSliders(); render(); $('m11hp').textContent = `Back to the starting point, air at 1 atm and 25.0 °C. ${gas === 'O2' ? 'Worked example: P(O₂) = 0.2095 × (101 325 − 3169.8) Pa = 20 563.5 Pa, so c = 2.7 × 10⁻⁴ mol/L (8.6 mg/L).' : 'The air is saturated with water vapor.'}`; });
  $('m11P').addEventListener('input', e => { P = Number(e.target.value) * 1000; render(); });
  // a new temperature changes H, so the comparison with the starting point (made at one temperature) is cleared
  $('m11hT').addEventListener('input', e => { T = Number(e.target.value) + 273.15; P0 = null; render(); });
  syncSliders(); render();
}

export default {
  '11.1': host => mountMixing(host),
  '11.2': host => mountHenry(host),
};
