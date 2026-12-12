// Reusable quantitative-work model for Part 10 (College Chemistry I: lessons 10.1, 10.2, 10.3), powered by src/quant.js.
// Three views in one module, each opening by default on its own lesson:
//   1. Replicates (10.1): synthetic replicate sets or your own four values against an accepted value; dot plot with the
//      accepted value, the mean, the spread ±s and the standard uncertainty of the mean ±s/√n; uncertainty rounded to
//      1 significant figure by default, with the leading-1 convention as an option.
//   2. Calibration (10.2): synthetic standards, a free least-squares line, the same slope with the intercept dropped, or
//      a separate refit through the origin; residual plot; include/exclude standards; unknown signal and dilution.
//   3. Concentration (10.3): aqueous NaCl at 20 °C with sourced densities, or custom mass percent and density;
//      mass percent, molality and mole fraction need only molar masses, molarity needs the density.
import { esc, shell, chips, onChips, slider, dataTable, putTable, SVGT, sfNum } from './model-kit.js';
import {
  REPLICATE_PRESETS, CALIBRATION_PRESETS, CONC_PRESETS, DENSITY_SOURCE, M_WATER,
  replicateSummary, fitLine, fitOrigin, signRuns, rangeCheck, fromMassPercent, roundUncertainty,
} from './quant.js';

const VIEWS = ['Replicates', 'Calibration', 'Concentration'];
const FITS = ['Free intercept (y = mx + b)', 'Drop b, keep the same slope', 'Refit through the origin (y = m₀x)'];
const DILUTIONS = [1, 2, 4, 5, 10];
const num = (x, d) => (Number.isFinite(x) ? x.toFixed(d).replace(/^-/, '−') : '–');
const signed = (x, d) => (Number.isFinite(x) ? (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x).toFixed(d) : '–');
const read = rows => rows.map(([k, v, small]) => `<p class="gb-p"><span class="lab">${esc(k)}</span><b>${esc(v)}</b>${small ? `<small>${esc(small)}</small>` : ''}</p>`).join('');

/* ---------- drawings ---------- */

function replicateSvg(xs, accepted, s, unit) {
  const lo0 = Math.min(...xs, accepted, s.mean - s.s), hi0 = Math.max(...xs, accepted, s.mean + s.s);
  const pad = Math.max((hi0 - lo0) * 0.15, 0.02), lo = lo0 - pad, hi = hi0 + pad;
  const X = v => 40 + ((v - lo) / (hi - lo)) * 440;
  let g = '';
  g += `<line x1="40" y1="150" x2="480" y2="150" stroke="currentColor" stroke-width="1.2"/>`;
  const step = (hi - lo) / 5;
  for (let i = 0; i <= 5; i++) { const v = lo + i * step, x = X(v); g += `<line x1="${x}" y1="150" x2="${x}" y2="155" stroke="currentColor"/><text x="${x}" y="170" text-anchor="middle" font-size="10.5">${num(v, 3)}</text>`; }
  g += `<text x="260" y="188" text-anchor="middle" font-size="11">Delivered volume (${esc(unit)})</text>`;
  // accepted value: dashed vertical line, labelled
  g += `<line x1="${X(accepted)}" y1="24" x2="${X(accepted)}" y2="150" stroke="currentColor" stroke-width="1.4" stroke-dasharray="5 4"/>`;
  g += `<text x="${X(accepted)}" y="18" text-anchor="middle" font-size="10.5">accepted ${num(accepted, 2)}</text>`;
  // replicates: open circles, stacked if they coincide
  const seen = {};
  xs.forEach(x => { const k = x.toFixed(4); seen[k] = (seen[k] ?? 0) + 1; g += `<circle cx="${X(x)}" cy="${132 - (seen[k] - 1) * 13}" r="5.2" fill="none" stroke="var(--part)" stroke-width="2"/>`; });
  g += `<text x="44" y="122" font-size="10.5">○ single results</text>`;
  // spread ±s (thin bar) and uncertainty of the mean ±s/√n (thick bar), mean as a diamond
  const ym = 78, yu = 56;
  g += `<line x1="${X(s.mean - s.s)}" y1="${ym}" x2="${X(s.mean + s.s)}" y2="${ym}" stroke="currentColor" stroke-width="1.4"/>`;
  g += `<line x1="${X(s.mean - s.s)}" y1="${ym - 6}" x2="${X(s.mean - s.s)}" y2="${ym + 6}" stroke="currentColor"/><line x1="${X(s.mean + s.s)}" y1="${ym - 6}" x2="${X(s.mean + s.s)}" y2="${ym + 6}" stroke="currentColor"/>`;
  g += `<text x="${X(s.mean + s.s) + 6}" y="${ym + 4}" font-size="10.5">±s (spread)</text>`;
  g += `<line x1="${X(s.mean - s.uMean)}" y1="${yu}" x2="${X(s.mean + s.uMean)}" y2="${yu}" stroke="var(--part)" stroke-width="5"/>`;
  g += `<text x="${X(s.mean + s.uMean) + 6}" y="${yu + 4}" font-size="10.5">±s/√n (mean)</text>`;
  g += `<path d="M${X(s.mean)} ${yu - 9}l7 9l-7 9l-7 -9z" fill="var(--part)" stroke="currentColor" stroke-width="1"/>`;
  g += `<text x="${X(s.mean)}" y="${yu - 13}" text-anchor="middle" font-size="10.5">◆ mean</text>`;
  return g;
}

function calibrationSvg(set, use, line, residuals, unknown) {
  const xs = set.xs.filter((_, i) => use[i]);
  const xmax = Math.max(...set.xs, unknown?.x ?? 0) * 1.08, ymax = Math.max(...set.ys, unknown?.y ?? 0, line.m * xmax + line.b) * 1.08;
  const X = x => 56 + (x / xmax) * 430, Y = y => 196 - (y / ymax) * 170;
  let g = '';
  // calibrated-range band
  g += `<rect x="${X(Math.min(...xs))}" y="26" width="${X(Math.max(...xs)) - X(Math.min(...xs))}" height="170" fill="var(--part)" fill-opacity="0.08"/>`;
  g += `<text x="${X(Math.min(...xs)) + 4}" y="38" font-size="10">calibrated range</text>`;
  g += `<line x1="56" y1="196" x2="490" y2="196" stroke="currentColor"/><line x1="56" y1="196" x2="56" y2="22" stroke="currentColor"/>`;
  for (let i = 0; i <= 5; i++) { const x = (xmax / 5) * i; g += `<text x="${X(x)}" y="210" text-anchor="middle" font-size="10">${num(x, 1)}</text>`; }
  for (let i = 0; i <= 4; i++) { const y = (ymax / 4) * i; g += `<text x="50" y="${Y(y) + 3}" text-anchor="end" font-size="10">${num(y, 2)}</text>`; }
  g += `<text x="270" y="224" text-anchor="middle" font-size="10.5">Concentration c (mg L⁻¹)</text>`;
  g += `<text x="14" y="110" font-size="10.5" transform="rotate(-90 14 110)" text-anchor="middle">Absorbance A</text>`;
  g += `<line x1="${X(0)}" y1="${Y(line.b)}" x2="${X(xmax)}" y2="${Y(line.m * xmax + line.b)}" stroke="var(--part)" stroke-width="1.8"/>`;
  set.xs.forEach((x, i) => {
    g += use[i]
      ? `<circle cx="${X(x)}" cy="${Y(set.ys[i])}" r="4.6" fill="var(--part)" stroke="currentColor" stroke-width="0.8"/>`
      : `<circle cx="${X(x)}" cy="${Y(set.ys[i])}" r="4.6" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2 2"/>`;
  });
  if (unknown && Number.isFinite(unknown.x)) {
    g += `<line x1="56" y1="${Y(unknown.y)}" x2="${X(unknown.x)}" y2="${Y(unknown.y)}" stroke="currentColor" stroke-dasharray="3 3"/>`;
    g += `<line x1="${X(unknown.x)}" y1="${Y(unknown.y)}" x2="${X(unknown.x)}" y2="196" stroke="currentColor" stroke-dasharray="3 3"/>`;
    g += `<path d="M${X(unknown.x)} ${Y(unknown.y) - 7}l6 7l-6 7l-6 -7z" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
  }
  // residual plot underneath
  const rmax = Math.max(0.005, ...residuals.map(r => Math.abs(r))) * 1.2, R = r => 300 - (r / rmax) * 48;
  g += `<text x="56" y="244" font-size="11" font-weight="600">Residuals r = A − Â (measured minus line)</text>`;
  g += `<line x1="56" y1="300" x2="490" y2="300" stroke="currentColor" stroke-dasharray="4 3"/><text x="50" y="303" text-anchor="end" font-size="10">0</text>`;
  g += `<text x="50" y="${R(rmax / 1.2) + 3}" text-anchor="end" font-size="10">+${num(rmax / 1.2, 3)}</text><text x="50" y="${R(-rmax / 1.2) + 3}" text-anchor="end" font-size="10">−${num(rmax / 1.2, 3)}</text>`;
  let k = 0;
  set.xs.forEach((x, i) => {
    if (!use[i]) return;
    const r = residuals[k++], y = R(r);
    g += `<line x1="${X(x)}" y1="300" x2="${X(x)}" y2="${y}" stroke="currentColor" stroke-width="1"/>`;
    g += r >= 0 ? `<circle cx="${X(x)}" cy="${y}" r="4.4" fill="var(--part)" stroke="currentColor" stroke-width="0.8"/><text x="${X(x)}" y="${y - 8}" text-anchor="middle" font-size="10">+</text>`
      : `<circle cx="${X(x)}" cy="${y}" r="4.4" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="${X(x)}" y="${y + 16}" text-anchor="middle" font-size="11">−</text>`;
  });
  return g;
}

// The unit map is drawn in two layouts from the same values: wide (520 across, beside the text on a wide screen and in
// print) and tall (260 across, stacked, for a narrow panel), so its labels stay at a readable size. In both, the three
// mass-based units are joined by links labelled "molar masses", and molarity is reached only across the density bridge.
// Every label sits clear of the lines and boxes: the side labels outside the triangle, the bottom link drawn under the boxes.
function concSvg(r, hidden, warm, tall = false) {
  let g = '';
  const fs = tall ? { h: 12.5, t: 13, v: 12, e: 12, n: 12 } : { h: 11.5, t: 12.5, v: 11.5, e: 11, n: 11 };
  const node = (x, y, t, v, w = 124) => `<rect x="${x - w / 2}" y="${y - 24}" width="${w}" height="48" rx="7" fill="var(--paper)" stroke="var(--part)" stroke-width="1.8"/><text x="${x}" y="${y - 4}" text-anchor="middle" font-size="${fs.t}" font-weight="700">${esc(t)}</text><text x="${x}" y="${y + 14}" text-anchor="middle" font-size="${fs.v}">${esc(v)}</text>`;
  const line = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-width="1.6"/>`;
  const label = (x, y, anchor, t, extra = '') => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${fs.e}"${extra}>${esc(t)}</text>`;
  // L = layout: top node, bottom nodes, triangle-side links and their labels, the link under the boxes, the notes, the bridge, molarity
  const L = tall
    ? { hx: 130, top: [130, 62], bl: [64, 192], br: [196, 192], ls: [110, 86, 80, 168], rs: [150, 86, 180, 168], ll: [88, 128], rl: [172, 128], uy: 234, uly: 252, note: [130, 276] }
    : { hx: 165, top: [165, 66], bl: [66, 190], br: [264, 190], ls: [140, 90, 90, 166], rs: [190, 90, 240, 166], ll: [102, 132], rl: [228, 132], uy: 230, uly: 246, note: [165, 268] };
  g += `<text x="${L.hx}" y="20" text-anchor="middle" font-size="${fs.h}" font-weight="600">Mass-based units: molar masses only</text>`;
  g += line(...L.ls) + label(...L.ll, 'end', 'molar masses') + line(...L.rs) + label(...L.rl, 'start', 'molar masses');
  g += `<path d="M${L.bl[0]} ${L.bl[1] + 24}V${L.uy}H${L.br[0]}V${L.br[1] + 24}" fill="none" stroke="currentColor" stroke-width="1.6"/>` + label(L.hx, L.uly, 'middle', 'molar masses');
  g += node(...L.top, 'Mass percent w%', `${sfNum(r.massPercent, 3)} %`);
  g += node(...L.bl, 'Molality m', `${sfNum(r.molality, 3)} mol kg⁻¹`);
  g += node(...L.br, 'Mole fraction χ', `${sfNum(r.moleFraction, 3)}`);
  const note = warm ? (tall ? ['Unchanged on warming:', 'masses and amounts stay the same'] : ['Unchanged on warming: masses and amounts stay the same']) : ['Do not depend on temperature'];
  g += `<text x="${L.note[0]}" y="${L.note[1]}" text-anchor="middle" font-size="${fs.n}">${note.map((t, i) => `<tspan x="${L.note[0]}"${i ? ` dy="${fs.n + 3}"` : ''}>${esc(t)}</tspan>`).join('')}</text>`;
  // the volume bridge to molarity: beside the triangle (wide) or below it (tall)
  const ok = !hidden && r.molarity !== null, dash = ok ? '' : ' stroke-dasharray="5 4"', sw = ok ? 2 : 1.4;
  const lock = (x, y) => `<rect x="${x}" y="${y}" width="24" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M${x + 5} ${y}v-6a7 7 0 0 1 14 0v6" fill="none" stroke="currentColor" stroke-width="1.4"/>`;
  const status = ok ? 'supplied' : 'REQUIRED', molar = ok ? (warm ? 'smaller when warm' : `${sfNum(r.molarity, 3)} mol L⁻¹`) : 'needs ρ';
  if (tall) {
    const y0 = warm ? 306 : 292;
    g += `<line x1="130" y1="${y0}" x2="130" y2="${y0 + 54}" stroke="currentColor" stroke-width="${sw}"${dash}/>`;
    g += label(142, y0 + 22, 'start', 'density ρ') + label(142, y0 + 40, 'start', status, ' font-weight="700"');
    if (!ok) g += lock(98, y0 + 26);
    g += node(130, y0 + 80, 'Molarity M', molar);
    g += `<text x="130" y="${y0 + 124}" text-anchor="middle" font-size="${fs.n}"><tspan x="130">Volume of solution</tspan><tspan x="130" dy="${fs.n + 3}">in the denominator</tspan></text>`;
  } else {
    g += `<line x1="330" y1="128" x2="396" y2="128" stroke="currentColor" stroke-width="${sw}"${dash}/>`;
    g += label(363, 116, 'middle', 'density ρ') + label(363, 144, 'middle', status, ' font-weight="700"');
    if (!ok) g += lock(351, 168);
    g += node(458, 128, 'Molarity M', molar, 120);
    g += `<text x="458" y="172" text-anchor="middle" font-size="${fs.n}"><tspan x="458">Volume of solution</tspan><tspan x="458" dy="${fs.n + 2}">in the denominator</tspan></text>`;
  }
  return g;
}

/* ---------- the model ---------- */

function mountQuant(host, lesson) {
  let view = lesson === '10.1' ? 0 : lesson === '10.2' ? 1 : 2;
  // replicates
  let rp = 0, leading1 = false;
  let xs = [...REPLICATE_PRESETS[0].xs], accepted = REPLICATE_PRESETS[0].accepted;
  // calibration
  let cp = 0, fit = 0, dil = 3, yUnk = 0.510;
  let use = CALIBRATION_PRESETS[0].xs.map(() => true);
  // concentration
  let np = 2, hidden = false, warm = false;
  let w = CONC_PRESETS[2].w, rho = CONC_PRESETS[2].density;

  const $ = shell(host, {
    label: 'quantitative work bench',
    title: lesson === '10.1' ? 'Replicates, spread, and the uncertainty of the mean'
      : lesson === '10.2' ? 'Calibration lines and their residuals' : 'Concentration units and the density bridge',
    sub: 'Every data set marked synthetic was made up for teaching. Calculations keep full precision; only the reported values are rounded.',
    body: `${chips('qv', VIEWS, view, 'Model view')}
      <div id="m10r">
        <div id="m10rp"></div>
        <p class="quant-row">${[0, 1, 2, 3].map(i => `<label>Result ${i + 1} <input id="m10x${i}" type="number" step="any" inputmode="decimal"> mL</label>`).join(' ')}<label>Accepted value <input id="m10acc" type="number" step="any" inputmode="decimal"> mL</label></p>
        <div id="m10rl"></div>
        <p id="m10rn" class="aside"></p>
        <div class="scroll fig-scroll"><svg id="m10rsvg" viewBox="0 0 520 196" role="img" aria-labelledby="m10rt"><title id="m10rt">Replicate dot plot</title><g id="m10rg" ${SVGT}></g></svg></div>
        <div id="m10rr" class="gb-read" aria-live="polite"></div>
        <div id="m10rtab"></div>
      </div>
      <div id="m10c">
        <div id="m10cp"></div>
        <div id="m10cf"></div>
        <p class="lab">Standards used in the fit (activate to include or exclude)</p>
        <div id="m10cu" class="chips" role="group" aria-label="Standards in the fit"></div>
        <p id="m10cn" class="aside"></p>
        <div class="quant-sl ctrl">${slider('m10y', 'Unknown absorbance (after dilution)', 0.02, 1.80, 0.002, yUnk)}</div>
        <div id="m10cd"></div>
        <div class="scroll fig-scroll"><svg id="m10csvg" viewBox="0 0 520 360" role="img" aria-labelledby="m10ct"><title id="m10ct">Calibration plot with residual plot</title><g id="m10cg" ${SVGT}></g></svg></div>
        <div id="m10cr" class="gb-read" aria-live="polite"></div>
        <div id="m10ctab"></div>
      </div>
      <div id="m10n">
        <div id="m10np"></div>
        <p class="quant-row"><label>Mass percent NaCl <input id="m10w" type="number" min="0.1" max="26" step="any" inputmode="decimal"> %</label><label>Solution density <input id="m10rho" type="number" min="0.5" max="2" step="any" inputmode="decimal"> g mL⁻¹</label></p>
        <div id="m10nh"></div>
        <div id="m10nw"></div>
        <p id="m10nsrc" class="aside"></p>
        <div class="unit-map"><div class="um-wide"><div class="scroll fig-scroll"><svg id="m10nsvg" viewBox="0 0 520 280" role="img" aria-labelledby="m10nt"><title id="m10nt">Concentration unit map</title><g id="m10ng" ${SVGT}></g></svg></div></div><div class="um-tall"><svg id="m10nsvg2" viewBox="0 0 260 456" role="img" aria-labelledby="m10nt2"><title id="m10nt2">Concentration unit map</title><g id="m10ng2" ${SVGT}></g></svg></div></div>
        <div id="m10nr" class="gb-read" aria-live="polite"></div>
        <div id="m10ntab"></div>
      </div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li><b>Synthetic data:</b> every replicate set and calibration set is made up for teaching and labelled synthetic. The NaCl densities are measured values from the <i>${esc(DENSITY_SOURCE)}</i>; the custom entry is whatever you type.</li>
        <li><b>Spread versus the mean:</b> s describes how far a single result typically falls from the mean; s/√n is the standard uncertainty of the mean from random error alone. Neither reveals a systematic error: only comparison with an accepted value does.</li>
        <li><b>Rounding:</b> a reported uncertainty is rounded to 1 significant figure (or to 2 when its first digit is 1, with the leading-1 option), and the value is rounded to the same decimal place. All arithmetic uses unrounded values.</li>
        <li><b>Uncorrelated uncertainties:</b> combined standard uncertainties add in quadrature, which assumes the inputs vary independently.</li>
        <li><b>Calibration:</b> ordinary least squares treats concentrations as exact and absorbances as uncertain. "Drop b" keeps the free-fit slope and ignores the intercept; "refit through the origin" finds a new slope m₀ = Σxy/Σx². They give different answers.</li>
        <li><b>Warming:</b> the warmed state is qualitative. Molarity falls slightly because the solution expands; the model does not compute it because no density at the higher temperature is supplied.</li>
      </ul></details>`,
  });

  /* ---- replicates ---- */
  const setReplicateInputs = () => { xs.forEach((x, i) => { $(`m10x${i}`).value = String(x); }); $('m10acc').value = String(accepted); };
  const renderReplicates = () => {
    const s = replicateSummary(xs, accepted, { leading1, unit: 'mL' });
    $('m10rn').textContent = rp >= 0 ? REPLICATE_PRESETS[rp].note : 'Your own values (edited): not one of the synthetic sets.';
    $('m10rg').innerHTML = replicateSvg(xs, accepted, s, 'mL');
    $('m10rsvg').setAttribute('aria-label', `Replicate dot plot: mean ${num(s.mean, 3)} mL, accepted ${num(accepted, 2)} mL, s ${num(s.s, 4)} mL, standard uncertainty of the mean ${num(s.uMean, 4)} mL.`);
    const ru = roundUncertainty(s.uMean, { leading1 });
    $('m10rr').innerHTML = read([
      ['Mean (full precision)', `${num(s.mean, 4)} mL`],
      ['Spread of single results, s', `${num(s.s, 4)} mL`, `%RSD = ${num(s.rsd, 3)} %`],
      ['Uncertainty of the mean, s/√n', `${num(s.uMean, 4)} mL`, `n = ${s.n}; rounded to ${ru.sf} significant figure${ru.sf === 1 ? '' : 's'}${leading1 && ru.sf === 2 ? ' (leading digit 1)' : ''}`],
      ['Reported result', s.reportMean.text, 'mean ± standard uncertainty of the mean'],
      ['Percent error of the mean', `${signed(s.percentError, 2)} %`, `against the accepted ${num(accepted, 2)} mL, from the unrounded mean`],
    ]) + `<p class="gb-p gb-cmp"><span class="lab">Diagnosis</span><b>${esc(diagnose(s, accepted))}</b></p>`;
    putTable($('m10rtab'), dataTable('Replicates and deviations as a table', ['Result', 'Value (mL)', 'Deviation from mean (mL)', 'Squared deviation (mL²)'],
      xs.map((x, i) => [`${i + 1}`, num(x, 2), signed(s.deviations[i], 4), num(s.deviations[i] ** 2, 6)])));
  };
  const diagnose = (s, acc) => {
    const off = Math.abs(s.mean - acc), u = s.uMean;
    if (!(s.s > 0)) return 'All results identical: no spread to estimate.';
    if (off > 3 * u) return `The mean lies ${num(off / u, 1)} standard uncertainties from the accepted value: a systematic error is likely.`;
    return `The mean agrees with the accepted value within ${num(off / u, 1)} standard uncertainties; random scatter (s = ${num(s.s, 3)} mL) is the main limit.`;
  };
  $('m10rp').innerHTML = chips('qr', REPLICATE_PRESETS.map(p => p.label), rp, 'Replicate set (synthetic)');
  onChips(host, 'qr', i => { rp = i; xs = [...REPLICATE_PRESETS[i].xs]; accepted = REPLICATE_PRESETS[i].accepted; setReplicateInputs(); renderReplicates(); });
  $('m10rl').innerHTML = chips('ql', ['Uncertainty to 1 significant figure', 'Leading-1 convention (2 figures when the first digit is 1)'], 0, 'Uncertainty rounding');
  onChips(host, 'ql', i => { leading1 = i === 1; renderReplicates(); });
  const mine = () => { rp = -1; host.querySelectorAll('[data-qr]').forEach(b => b.setAttribute('aria-pressed', 'false')); };
  [0, 1, 2, 3].forEach(i => $(`m10x${i}`).addEventListener('change', e => { const v = Number(e.target.value); if (Number.isFinite(v) && e.target.value !== '') { xs[i] = v; mine(); renderReplicates(); } else e.target.value = String(xs[i]); }));
  $('m10acc').addEventListener('change', e => { const v = Number(e.target.value); if (v > 0) { accepted = v; mine(); renderReplicates(); } else e.target.value = String(accepted); });

  /* ---- calibration ---- */
  const renderUseChips = () => {
    const set = CALIBRATION_PRESETS[cp];
    $('m10cu').innerHTML = set.xs.map((x, i) => `<button type="button" data-qp="${i}" aria-pressed="${use[i]}">${esc(num(x, 2))} mg/L${use[i] ? '' : ' (excluded)'}</button>`).join('');
    host.querySelectorAll('[data-qp]').forEach(b => b.addEventListener('click', () => {
      const i = Number(b.dataset.qp);
      if (use[i] && use.filter(Boolean).length <= 3) { $('m10cn').textContent = 'Keep at least three standards in the fit.'; return; }
      use = use.map((u, j) => (j === i ? !u : u));
      b.setAttribute('aria-pressed', String(use[i]));
      b.textContent = `${num(set.xs[i], 2)} mg/L${use[i] ? '' : ' (excluded)'}`;
      renderCalibration();
    }));
  };
  const renderCalibration = () => {
    const set = CALIBRATION_PRESETS[cp];
    const cx = set.xs.filter((_, i) => use[i]), cy = set.ys.filter((_, i) => use[i]);
    const free = fitLine(cx, cy), origin = fitOrigin(cx, cy);
    const line = fit === 0 ? free : fit === 1 ? { m: free.m, b: 0 } : origin;
    const residuals = cx.map((x, i) => cy[i] - (line.m * x + line.b));
    const D = DILUTIONS[dil];
    const cFree = (yUnk - free.b) / free.m, cDrop = yUnk / free.m, cOrig = yUnk / origin.m;
    const cShown = fit === 0 ? cFree : fit === 1 ? cDrop : cOrig;
    const range = rangeCheck(cShown, cx), runs = signRuns(residuals);
    $('m10cn').textContent = set.note;
    $('m10cg').innerHTML = calibrationSvg(set, use, line, residuals, { x: cShown, y: yUnk });
    $('m10csvg').setAttribute('aria-label', `Calibration plot: ${FITS[fit]}, slope ${num(line.m, 4)} L/mg, intercept ${num(line.b, 4)}; residuals ${residuals.map(r => signed(r, 4)).join(', ')}.`);
    $('m10yo').textContent = num(yUnk, 3);
    const bias = x => `${signed(100 * (x - cFree) / cFree, 1)} % vs free fit`;
    $('m10cr').innerHTML = read([
      ['Free fit', `m = ${num(free.m, 4)} L mg⁻¹, b = ${signed(free.b, 4)}`, `R² = ${num(free.r2, 6)} (units: m is absorbance per mg/L; b is an absorbance)`],
      ['Refit through origin', `m₀ = ${num(origin.m, 4)} L mg⁻¹`, 'a different slope: m₀ = Σxy / Σx²'],
      ['Residual sign runs (shown line)', `${runs} run${runs === 1 ? '' : 's'} over ${residuals.length} standards`, runs <= 3 && residuals.length >= 6 ? 'few long runs: a curved pattern, whatever R² says' : 'look at the pattern, not only the size'],
      ['Diluted unknown', `free ${num(cFree, 3)} · drop b ${num(cDrop, 3)} · origin refit ${num(cOrig, 3)} mg L⁻¹`],
      [`Original sample (× ${D})`, `free ${num(cFree * D, 2)} · drop b ${num(cDrop * D, 2)} · origin refit ${num(cOrig * D, 2)} mg L⁻¹`, fit === 0 ? 'free fit is the reference' : bias(cShown)],
    ]) + `<p class="gb-p gb-cmp"><span class="lab">Range check</span><b>${range.inside ? `Inside the standards (${num(range.lo, 2)}–${num(range.hi, 2)} mg/L): interpolation.` : `Outside the standards (${range.side} ${num(range.side === 'above' ? range.hi : range.lo, 2)} mg/L): extrapolation. Dilute or add standards.`}</b></p>`;
    putTable($('m10ctab'), dataTable('Standards, fitted values and residuals as a table', ['c (mg/L)', 'A measured', 'In fit', 'Â on shown line', 'Residual'],
      set.xs.map((x, i) => { const yh = line.m * x + line.b; return [num(x, 2), num(set.ys[i], 3), use[i] ? 'yes' : 'no', num(yh, 4), signed(set.ys[i] - yh, 4)]; })));
  };
  $('m10cp').innerHTML = chips('qc', CALIBRATION_PRESETS.map(p => p.label), cp, 'Calibration set (synthetic)');
  onChips(host, 'qc', i => { cp = i; use = CALIBRATION_PRESETS[i].xs.map(() => true); renderUseChips(); renderCalibration(); });
  $('m10cf').innerHTML = chips('qf', FITS, fit, 'Line to use');
  onChips(host, 'qf', i => { fit = i; renderCalibration(); });
  $('m10cd').innerHTML = `<p class="lab">Dilution factor (final volume ÷ aliquot volume)</p>${chips('qd', DILUTIONS.map(d => `× ${d}`), dil, 'Dilution factor')}`;
  onChips(host, 'qd', i => { dil = i; renderCalibration(); });
  $('m10y').addEventListener('input', e => { yUnk = Number(e.target.value); renderCalibration(); });

  /* ---- concentration ---- */
  const renderConc = () => {
    const r = fromMassPercent(w, CONC_PRESETS[np].M, M_WATER, hidden ? null : rho);
    const p = CONC_PRESETS[np];
    $('m10nsrc').textContent = p.sourced ? `Measured density: ${DENSITY_SOURCE}.` : 'Custom entry: your own mass percent and density (not a sourced value).';
    $('m10ng').innerHTML = concSvg(r, hidden, warm);
    $('m10ng2').innerHTML = concSvg(r, hidden, warm, true);
    for (const id of ['m10nsvg', 'm10nsvg2']) $(id).setAttribute('aria-label', `Concentration map for ${num(w, 2)} % NaCl by mass: molality ${sfNum(r.molality, 3)} mol/kg, mole fraction ${sfNum(r.moleFraction, 3)}, molarity ${r.molarity === null ? 'needs the density' : `${sfNum(r.molarity, 3)} mol/L`}.`);
    $('m10nr').innerHTML = read([
      ['Basis', '100 g of solution', `${num(w, 2)} g NaCl + ${num(100 - w, 2)} g water`],
      ['Mass percent', `${sfNum(r.massPercent, 3)} %`, 'mass of solute ÷ mass of solution'],
      ['Molality', `${sfNum(r.molality, 3)} mol kg⁻¹`, `${sfNum(r.nSolute, 4)} mol ÷ ${num((100 - w) / 1000, 4)} kg water: no density used`],
      ['Mole fraction of NaCl', sfNum(r.moleFraction, 3), 'amount of NaCl ÷ total amount: no density used'],
      ['Molarity', r.molarity === null ? 'needs the solution density' : warm ? 'slightly smaller than at 20 °C' : `${sfNum(r.molarity, 3)} mol L⁻¹`,
        r.molarity === null ? 'volume of solution = mass ÷ density' : `volume = 100 g ÷ ${num(rho, 4)} g mL⁻¹ = ${num(r.volumeL * 1000, 2)} mL`],
    ]);
    putTable($('m10ntab'), dataTable('The four units side by side', ['Unit', 'Value', 'Denominator', 'Changes on warming?', 'Density needed from mass data?'], [
      ['Mass percent', `${sfNum(r.massPercent, 3)} %`, 'mass of solution', 'no', 'no'],
      ['Molality', `${sfNum(r.molality, 3)} mol/kg`, 'mass of solvent', 'no', 'no'],
      ['Mole fraction', sfNum(r.moleFraction, 3), 'total amount (mol)', 'no', 'no'],
      ['Molarity', r.molarity === null ? 'needs ρ' : `${sfNum(r.molarity, 3)} mol/L`, 'volume of solution', 'yes (falls slightly)', 'yes'],
    ]));
  };
  const setConcInputs = () => { $('m10w').value = String(w); $('m10rho').value = String(rho); };
  $('m10np').innerHTML = chips('qn', CONC_PRESETS.map(p => p.label), np, 'Solution');
  onChips(host, 'qn', i => { np = i; if (CONC_PRESETS[i].sourced) { w = CONC_PRESETS[i].w; rho = CONC_PRESETS[i].density; } setConcInputs(); renderConc(); });
  const toCustom = () => { const c = CONC_PRESETS.findIndex(p => !p.sourced); if (np !== c) { np = c; host.querySelectorAll('[data-qn]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.qn) === c))); } };
  $('m10w').addEventListener('change', e => { const v = Number(e.target.value); if (v > 0 && v < 100) { w = v; toCustom(); renderConc(); } else e.target.value = String(w); });
  $('m10rho').addEventListener('change', e => { const v = Number(e.target.value); if (v > 0) { rho = v; toCustom(); renderConc(); } else e.target.value = String(rho); });
  $('m10nh').innerHTML = chips('qh', ['Density supplied', 'Hide the density'], 0, 'Density');
  onChips(host, 'qh', i => { hidden = i === 1; renderConc(); });
  $('m10nw').innerHTML = chips('qw', ['At 20 °C', 'Warmed (qualitative)'], 0, 'Temperature');
  onChips(host, 'qw', i => { warm = i === 1; renderConc(); });

  const sync = () => { $('m10r').hidden = view !== 0; $('m10c').hidden = view !== 1; $('m10n').hidden = view !== 2; };
  onChips(host, 'qv', i => { view = i; sync(); });

  setReplicateInputs(); renderReplicates();
  renderUseChips(); renderCalibration();
  setConcInputs(); renderConc();
  sync();
}

export default {
  '10.1': host => mountQuant(host, '10.1'),
  '10.2': host => mountQuant(host, '10.2'),
  '10.3': host => mountQuant(host, '10.3'),
};
