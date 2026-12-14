// Solutions models for Part 11, lessons 11.3–11.6 (College Chemistry I), powered by src/solutions.js.
//   11.3  Vapor-pressure bench: dissolve a nonvolatile solute in water, predict, then see fewer water molecules escape
//         at the surface and read the lowered vapor pressure on the straight Raoult's-law line (water from IAPWS).
//   11.4  Vapor–liquid diagrams for n-hexane + n-heptane (NIST WebBook Antoine parameters, used only inside their
//         published ranges): P–x–y at a fixed temperature and T–x–y at a fixed pressure, each with its fixed condition
//         labelled prominently, distillation stages, and an illustrative nonideal pair (symmetric Margules) with
//         positive or negative deviations and azeotropes.
//   11.5  Boiling-point bench: the solution's vapor-pressure curve reaches 1 atm at a higher temperature; the straight
//         line Kb·m beside the ideal-solution curve, for water, ethanol and benzene.
//   11.6  Freezing-point bench: solute particles at the surface of the solid, and the straight line Kf·m beside the
//         ideal-solution (Schröder–van Laar) curve, for water, benzene and cyclohexane.
import { esc, shell, chips, onChips, slider, dataTable, putTable, SVGT, sfNum } from './model-kit.js';
import { rich, svgRich } from './math.js';
import {
  SOLUTES, raoult, ANTOINE_SOURCE, T_LO, T_HI, pxy, bubbleT, dewT, alpha, ILLUSTRATIVE, A_UI, margulesPxy, azeotrope,
  SOLVENTS, K_SOURCE, dHFromK, chiSolvent, dTb, dTf, boilIdeal, freezeIdeal, pClausius,
} from './solutions.js';

// fixed decimals with a true minus sign; a value that rounds to zero shows no sign (never “−0.00”)
const num = (x, d) => { if (!Number.isFinite(x)) return '–'; const t = x.toFixed(d); return /^-0(\.0+)?$/.test(t) ? t.slice(1) : t.replace(/^-/, '−'); };
// readout rows: label, value and note may hold $…$ maths (typeset by the book's renderer, src/math.js)
const read = rows => rows.map(([k, v, small]) => `<p class="gb-p"><span class="lab">${rich(k)}</span><b>${rich(v)}</b>${small ? `<small>${rich(small)}</small>` : ''}</p>`).join('');
const M = s => rich(`$${s}$`);
const XA = 'x_\\text{A}', XB = 'x_\\text{B}', YA = 'y_\\text{A}', PA0 = 'P_\\text{A}^\\circ', PB0 = 'P_\\text{B}^\\circ', GA = '\\gamma_\\text{A}', GB = '\\gamma_\\text{B}';
const AXIS = (what) => svgRich(`Mole fraction of ${what} ($${XA}$ liquid, $${YA}$ vapor)`, 270, 300, { anchor: 'middle', size: 11.5, width: 380 });
const TORR_PER_BAR = 750.0616827;
const C = T => T - 273.15;

/* =================== 11.3 Raoult's law =================== */

const SOLUTE_KEYS = ['glycerol', 'glucose', 'sucrose'];

function raoultSvg(r) {
  // left: 20 surface sites (water molecules escape, solute molecules do not); right: P against χ(water)
  const sites = 20, nSol = Math.round(r.chiSolute * sites);
  const solAt = new Set(Array.from({ length: nSol }, (_, i) => Math.floor(((i + 0.5) * sites) / Math.max(nSol, 1))));
  let g = `<text x="14" y="18" font-size="12.5" font-weight="600">At the surface</text>`;
  g += `<rect x="20" y="130" width="230" height="90" fill="var(--part)" fill-opacity="0.10"/><line x1="20" y1="130" x2="250" y2="130" stroke="currentColor" stroke-width="1.4"/>`;
  for (let i = 0; i < sites; i++) {
    const cx = 28 + (i % 10) * 22.5, cy = 142 + Math.floor(i / 10) * 24;
    if (solAt.has(i)) g += `<rect x="${cx - 8}" y="${cy - 8}" width="16" height="16" rx="3" fill="currentColor" fill-opacity="0.75"/>`;
    else {
      g += `<circle cx="${cx}" cy="${cy}" r="7" fill="var(--part)" stroke="currentColor" stroke-width="0.8"/>`;
      if (i < 10) g += `<path d="M${cx} ${cy - 12}v-30m-4 6l4-6l4 6" fill="none" stroke="currentColor" stroke-width="1.2"/>`;
    }
  }
  const nVap = Math.round((r.P / 60) * 26);
  for (let i = 0; i < nVap; i++) g += `<circle cx="${30 + ((i * 37) % 210)}" cy="${36 + ((i * 53) % 52)}" r="4" fill="none" stroke="currentColor" stroke-width="1.3"/>`;
  g += `<text x="135" y="236" text-anchor="middle" font-size="11">● water  ■ solute  ↑ escaping</text>`;
  const X = c => 300 + c * 190, pMax = 60, Y = p => 210 - (p / pMax) * 180;
  g += `<text x="290" y="18" font-size="12.5" font-weight="600">Raoult’s law: P = χ(water) P°</text>`;
  g += `<line x1="300" y1="210" x2="492" y2="210" stroke="currentColor"/><line x1="300" y1="210" x2="300" y2="28" stroke="currentColor"/>`;
  for (const c of [0, 0.5, 1]) g += `<text x="${X(c)}" y="226" text-anchor="middle" font-size="11">${num(c, 1)}</text>`;
  for (const p of [0, 20, 40, 60]) g += `<text x="294" y="${Y(p) + 4}" text-anchor="end" font-size="11">${p}</text>`;
  g += `<text x="396" y="244" text-anchor="middle" font-size="11">χ(water)</text><text x="304" y="40" font-size="11">P (torr)</text>`;
  g += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(1)}" y2="${Y(r.P0)}" stroke="var(--part)" stroke-width="2"/>`;
  g += `<circle cx="${X(1)}" cy="${Y(r.P0)}" r="4.5" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
  g += `<line x1="${X(r.chiWater)}" y1="${Y(r.P)}" x2="${X(r.chiWater)}" y2="210" stroke="currentColor" stroke-dasharray="3 3"/>`;
  g += `<circle cx="${X(r.chiWater)}" cy="${Y(r.P)}" r="5.5" fill="var(--part)" stroke="currentColor"/>`;
  return g;
}

function mountRaoult(host) {
  let key = 'glycerol', g = 25.0, w = 100.0, T = 298.15;
  const $ = shell(host, {
    label: 'vapor-pressure bench',
    title: 'A dissolved solute lowers the vapor pressure',
    sub: 'Choose a nonvolatile solute, predict, then set the masses and the temperature. Water’s vapor pressure comes from the IAPWS equation.',
    body: `${chips('rs', SOLUTE_KEYS.map(k => `${SOLUTES[k].name} (${SOLUTES[k].formula})`), 0, 'Solute')}
      <p class="lab" aria-hidden="true">Predict first: compared with pure water at the same temperature, the water vapor pressure above this solution is</p>
      ${chips('rp', ['higher', 'the same', 'lower'], -1, 'Your prediction for the vapor pressure above the solution')}
      <p id="m11rp" class="aside" aria-live="polite"></p>
      <div class="quant-sl ctrl">${slider('m11rg', 'Mass of solute (g)', 0, 100, 0.5, g)}</div>
      <div class="quant-sl ctrl">${slider('m11rw', 'Mass of water (g)', 50, 250, 5, w)}</div>
      <div class="quant-sl ctrl">${slider('m11rT', 'Temperature', 10, 60, 0.5, 25)}</div>
      <div class="scroll fig-scroll"><svg id="m11rsvg" viewBox="0 0 520 252" role="img" aria-labelledby="m11rt"><title id="m11rt">Surface of the solution and the Raoult’s-law line</title><g id="m11rgr" ${SVGT}></g></svg></div>
      <div id="m11rr" class="gb-read" aria-live="polite"></div>
      <div id="m11rtab"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li><b>Ideal solution, nonvolatile molecular solute:</b> the solute adds no vapor and does not form ions, and P = χ(water)·P°(water). Real solutions deviate slightly at high concentration.</li>
        <li><b>Water’s vapor pressure:</b> IAPWS SR1-86(1992) at the chosen temperature; molar masses water 18.015, glycerol 92.094, glucose 180.156, sucrose 342.297 g/mol.</li>
        <li><b>The picture:</b> 20 surface sites, with solute particles in proportion to the mole fraction of solute (rounded); only the top row is drawn escaping. Vapor circles are in proportion to the vapor pressure.</li>
      </ul></details>`,
  });
  const render = () => {
    const r = raoult(g, SOLUTES[key].M, w, T);
    $('m11rgo').textContent = `${num(g, 1)} g`; $('m11rwo').textContent = `${num(w, 0)} g`; $('m11rTo').textContent = `${num(C(T), 1)} °C`;
    $('m11rgr').innerHTML = raoultSvg(r);
    $('m11rsvg').setAttribute('aria-label', `χ(water) ${num(r.chiWater, 4)}; vapor pressure ${num(r.P, 2)} torr against ${num(r.P0, 2)} torr for pure water at ${num(C(T), 1)} °C.`);
    $('m11rr').innerHTML = read([
      ['Amounts', `${sfNum(r.nSolute, 4)} mol solute`, `${sfNum(r.nWater, 4)} mol water`],
      ['χ(water)', num(r.chiWater, 4), `χ(solute) = ${num(r.chiSolute, 4)}`],
      ['Pure water P°', `${num(r.P0, 2)} torr`, `at ${num(C(T), 1)} °C (IAPWS)`],
      ['Solution P = χ(water) P°', `${num(r.P, 2)} torr`, `lowered by ${num(r.dP, 2)} torr`],
    ]);
    putTable($('m11rtab'), dataTable(`Vapor pressure against solute mass (${SOLUTES[key].name} in ${num(w, 0)} g water, ${num(C(T), 1)} °C)`, ['Solute (g)', 'χ(water)', 'P (torr)', 'Lowering (torr)'],
      [0, 10, 25, 50, 75, 100].map(m => { const q = raoult(m, SOLUTES[key].M, w, T); return [num(m, 0), num(q.chiWater, 4), num(q.P, 2), num(q.dP, 2)]; })));
  };
  onChips(host, 'rs', i => { key = SOLUTE_KEYS[i]; render(); });
  onChips(host, 'rp', i => {
    $('m11rp').textContent = (i === 2 ? 'Your prediction is right. ' : 'Not this time. ') + 'The vapor pressure is lower: solute particles take up part of the surface, so fewer water molecules escape each second, and equilibrium is reached at a lower pressure. Slide the solute mass to zero to see pure water’s P°.';
  });
  $('m11rg').addEventListener('input', e => { g = Number(e.target.value); render(); });
  $('m11rw').addEventListener('input', e => { w = Number(e.target.value); render(); });
  $('m11rT').addEventListener('input', e => { T = Number(e.target.value) + 273.15; render(); });
  render();
}

/* =================== 11.4 Volatile binary mixtures =================== */

const VLE_VIEWS = ['Pressure–composition (fixed temperature)', 'Temperature–composition (fixed pressure)', 'Nonideal pair (illustrative)'];

// Curve and endpoint labels: class "vl" (checked for overlaps in the tests) and a paper-colored halo, so a label stays
// readable where a tie line or curve passes close by, on screen and in print.
const LBL = 'class="vl" font-size="11" paint-order="stroke" stroke="var(--paper)" stroke-width="4" stroke-linejoin="round"';

// pressure–composition diagram at fixed T (torr), with tie line and stages. Both lines rise to the right, so the
// bubble-point label ends at x 0.62 and runs leftward above its line, the heptane label sits below the left end and
// the hexane label above the right end: each runs toward the side its curve moves away from.
export function pxySvg(T, stages) {
  const a = pxy(T, 1), b = pxy(T, 0), PA = a.PA * TORR_PER_BAR, PB = b.PB * TORR_PER_BAR;
  const X = v => 70 + v * 400, top = PA * 1.08, Y = p => 266 - (p / top) * 214;
  const dewP = y => 1 / (y / PA + (1 - y) / PB);
  const xs = Array.from({ length: 101 }, (_, i) => i / 100);
  let g = `<rect x="8" y="6" width="504" height="34" rx="6" fill="var(--part)" fill-opacity="0.14" stroke="var(--part)"/>`;
  g += `<text x="20" y="29" font-size="17" font-weight="700">Fixed temperature: ${num(C(T), 1)} °C</text>`;
  g += `<line x1="70" y1="266" x2="470" y2="266" stroke="currentColor"/><line x1="70" y1="266" x2="70" y2="50" stroke="currentColor"/><line x1="470" y1="266" x2="470" y2="50" stroke="currentColor"/>`;
  for (let i = 0; i <= 4; i++) g += `<text x="${X(i / 4)}" y="282" text-anchor="middle" font-size="11">${num(i / 4, 2)}</text>`;
  g += AXIS('n-hexane');
  for (let p = 0; p <= top; p += 50) g += `<text x="64" y="${Y(p) + 4}" text-anchor="end" font-size="11">${p}</text>`;
  g += `<text x="76" y="60" font-size="11">P (torr)</text>`;
  g += `<polyline fill="none" stroke="var(--part)" stroke-width="2.2" points="${xs.map(v => `${X(v).toFixed(1)},${Y(v * PA + (1 - v) * PB).toFixed(1)}`).join(' ')}"/>`;
  g += `<polyline fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="6 3" points="${xs.map(v => `${X(v).toFixed(1)},${Y(dewP(v)).toFixed(1)}`).join(' ')}"/>`;
  g += `<text x="${X(0.62)}" y="${Y(0.62 * PA + 0.38 * PB) - 9}" text-anchor="end" ${LBL}>bubble-point line (liquid above)</text>`;
  g += `<text x="${X(0.42)}" y="${Y(dewP(0.42)) + 18}" ${LBL}>dew-point line (vapor below)</text>`;
  g += `<text x="76" y="${Y(PB) + 17}" ${LBL}>heptane ${num(PB, 1)}</text><text x="464" y="${Y(PA) - 8}" text-anchor="end" ${LBL}>hexane ${num(PA, 1)}</text>`;
  // stages: liquid x → vapor y at the same P (tie line), then condensed vapor becomes the next liquid
  for (const s of stages) {
    const P = s.P * TORR_PER_BAR;
    g += `<line x1="${X(s.xA)}" y1="${Y(P)}" x2="${X(s.yA)}" y2="${Y(P)}" stroke="currentColor" stroke-width="1.4"/>`;
    g += `<circle cx="${X(s.xA)}" cy="${Y(P)}" r="4.8" fill="var(--part)" stroke="currentColor"/><circle cx="${X(s.yA)}" cy="${Y(P)}" r="4.8" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
  }
  return g;
}

// temperature–composition diagram at fixed P (°C). Both curves fall to the right, so the bubble-point label ends at
// x 0.75 and runs leftward below its curve; the endpoint labels sit above the left end and below the right end.
export function txySvg(P, stages) {
  const TA = bubbleT(P, 1).T, TB = bubbleT(P, 0).T, lo = C(TA) - 3, hi = C(TB) + 3;
  const X = v => 70 + v * 400, Y = t => 266 - ((t - lo) / (hi - lo)) * 214;
  const xs = Array.from({ length: 101 }, (_, i) => i / 100);
  let g = `<rect x="8" y="6" width="504" height="34" rx="6" fill="var(--part)" fill-opacity="0.14" stroke="var(--part)"/>`;
  g += `<text x="20" y="29" font-size="17" font-weight="700">Fixed pressure: ${num(P, 3)} bar (${num(P * TORR_PER_BAR, 1)} torr)</text>`;
  g += `<line x1="70" y1="266" x2="470" y2="266" stroke="currentColor"/><line x1="70" y1="266" x2="70" y2="50" stroke="currentColor"/><line x1="470" y1="266" x2="470" y2="50" stroke="currentColor"/>`;
  for (let i = 0; i <= 4; i++) g += `<text x="${X(i / 4)}" y="282" text-anchor="middle" font-size="11">${num(i / 4, 2)}</text>`;
  g += AXIS('n-hexane');
  for (let t = Math.ceil(lo / 10) * 10; t <= hi; t += 10) g += `<text x="64" y="${Y(t) + 4}" text-anchor="end" font-size="11">${t}</text>`;
  g += `<text x="64" y="58" text-anchor="end" font-size="11">T (°C)</text>`;
  g += `<polyline fill="none" stroke="var(--part)" stroke-width="2.2" points="${xs.map(v => `${X(v).toFixed(1)},${Y(C(bubbleT(P, v).T)).toFixed(1)}`).join(' ')}"/>`;
  g += `<polyline fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="6 3" points="${xs.map(v => `${X(v).toFixed(1)},${Y(C(dewT(P, v).T)).toFixed(1)}`).join(' ')}"/>`;
  g += `<text x="${X(0.75)}" y="${Y(C(bubbleT(P, 0.75).T)) + 19}" text-anchor="end" ${LBL}>bubble-point curve (liquid below)</text>`;
  g += `<text x="${X(0.50)}" y="${Y(C(dewT(P, 0.5).T)) - 12}" ${LBL}>dew-point curve (vapor above)</text>`;
  g += `<text x="76" y="${Y(C(TB)) - 8}" ${LBL}>heptane ${num(C(TB), 1)} °C</text><text x="464" y="${Math.min(Y(C(TA)) + 15, 261)}" text-anchor="end" ${LBL}>hexane ${num(C(TA), 1)} °C</text>`;
  for (const s of stages) {
    const t = C(s.T);
    g += `<line x1="${X(s.xA)}" y1="${Y(t)}" x2="${X(s.yA)}" y2="${Y(t)}" stroke="currentColor" stroke-width="1.4"/>`;
    g += `<circle cx="${X(s.xA)}" cy="${Y(t)}" r="4.8" fill="var(--part)" stroke="currentColor"/><circle cx="${X(s.yA)}" cy="${Y(t)}" r="4.8" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
  }
  return g;
}

function margulesSvg(A, x) {
  const xs = Array.from({ length: 201 }, (_, i) => i / 200), rs = xs.map(v => margulesPxy(v, A));
  const top = Math.max(130, ...rs.map(r => r.P)) * 1.06, X = v => 70 + v * 400, Y = p => 266 - (p / top) * 214;
  const az = azeotrope(A);
  let g = `<rect x="8" y="6" width="504" height="34" rx="6" fill="var(--part)" fill-opacity="0.14" stroke="var(--part)"/>`;
  g += svgRich(`Fixed temperature (illustrative pair: $${PA0}$ 100, $${PB0}$ 60 torr)`, 20, 29, { size: 17, weight: 700, width: 486 });
  g += `<line x1="70" y1="266" x2="470" y2="266" stroke="currentColor"/><line x1="70" y1="266" x2="70" y2="50" stroke="currentColor"/><line x1="470" y1="266" x2="470" y2="50" stroke="currentColor"/>`;
  for (let i = 0; i <= 4; i++) g += `<text x="${X(i / 4)}" y="282" text-anchor="middle" font-size="11">${num(i / 4, 2)}</text>`;
  g += AXIS('A');
  for (let p = 0; p <= top; p += 25) g += `<text x="64" y="${Y(p) + 4}" text-anchor="end" font-size="11">${p}</text>`;
  g += `<text x="76" y="60" font-size="11">P (torr)</text>`;
  g += `<line x1="${X(0)}" y1="${Y(ILLUSTRATIVE.PB)}" x2="${X(1)}" y2="${Y(ILLUSTRATIVE.PA)}" stroke="currentColor" stroke-width="1" stroke-dasharray="2 3"/>`;
  g += `<polyline fill="none" stroke="var(--part)" stroke-width="2.2" points="${rs.map(r => `${X(r.xA).toFixed(1)},${Y(r.P).toFixed(1)}`).join(' ')}"/>`;
  g += `<polyline fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="6 3" points="${rs.map(r => `${X(r.yA).toFixed(1)},${Y(r.P).toFixed(1)}`).join(' ')}"/>`;
  g += `<text x="76" y="${Y(ILLUSTRATIVE.PB) + (A >= 0 ? 16 : -6)}" ${LBL}>B ${ILLUSTRATIVE.PB}</text><text x="464" y="${Y(ILLUSTRATIVE.PA) + (A >= 0 ? 16 : -6)}" text-anchor="end" ${LBL}>A ${ILLUSTRATIVE.PA}</text>`;
  if (az) {
    g += `<circle cx="${X(az.xA)}" cy="${Y(az.P)}" r="6" fill="none" stroke="currentColor" stroke-width="2.2"/>`;
    g += `<text x="${X(az.xA)}" y="${Y(az.P) + (A > 0 ? -12 : 22)}" text-anchor="middle" font-size="11.5" font-weight="600">azeotrope</text>`;
  }
  const r = margulesPxy(x, A);
  g += `<line x1="${X(r.xA)}" y1="${Y(r.P)}" x2="${X(r.yA)}" y2="${Y(r.P)}" stroke="currentColor" stroke-width="1.4"/><circle cx="${X(r.xA)}" cy="${Y(r.P)}" r="4.8" fill="var(--part)" stroke="currentColor"/><circle cx="${X(r.yA)}" cy="${Y(r.P)}" r="4.8" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
  return g;
}

/** The 11.4 prediction feedback, about the vapor above an equimolar hexane–heptane liquid. It is rebuilt from the
 *  diagram on show at every render, with the same numbers as the banner and the readout, and is empty when it no longer
 *  applies: no prediction yet, another liquid composition, or the illustrative nonideal pair (not hexane and heptane). */
export function vleFeedback({ pred, view, x, Tfix, Pfix }) {
  if (pred === null || view === 2 || Math.abs(x - 0.5) > 1e-9) return '';
  const lead = pred === 0 ? 'Your prediction is right. ' : 'Not this time. ';
  if (view === 0) {
    const r = pxy(Tfix, 0.5);
    return `${lead}At the fixed temperature of ${num(C(Tfix), 1)} °C the equimolar liquid gives vapor with $${YA}$ = ${num(r.yA, 3)}: hexane’s vapor pressure is ${num(r.PA / r.PB, 2)} times heptane’s, so it supplies ${num(100 * r.yA, 0)}% of the vapor. Press “next stage” to condense that vapor and boil it again.`;
  }
  const b = bubbleT(Pfix, 0.5);
  return `${lead}At the fixed pressure of ${num(Pfix, 3)} bar the equimolar liquid boils at ${num(C(b.T), 2)} °C and gives vapor with $${YA}$ = ${num(b.yA, 3)}: again richer in hexane, the more volatile liquid. Press “next stage” to condense that vapor and boil it again.`;
}

function mountVLE(host) {
  let view = 0, Tfix = 303.15, Pfix = 0.350, x = 0.50, nStages = 1, A = 0.0, pred = null;
  const predText = () => vleFeedback({ pred, view, x, Tfix, Pfix });
  const $ = shell(host, {
    label: 'vapor–liquid diagrams',
    title: 'Which liquid is richer in the vapor?',
    sub: 'n-Hexane (A) and n-heptane (B), from NIST WebBook Antoine parameters. Read the fixed condition at the top of each diagram first: one fixes the temperature, the other fixes the pressure.',
    body: `${chips('vv', VLE_VIEWS, view, 'Diagram')}
      <p id="m11vfix" class="vle-fixed" aria-live="polite"></p>
      <p class="lab" aria-hidden="true">Predict first: the vapor above an equimolar liquid is</p>
      ${chips('vp', ['richer in hexane than the liquid', 'the same as the liquid', 'richer in heptane than the liquid'], -1, 'Your prediction for the vapor above an equimolar liquid')}
      <p id="m11vp" class="aside" aria-live="polite"></p>
      <div id="m11vT" class="quant-sl ctrl">${slider('m11vTs', 'Fixed temperature', 26, 69.5, 0.5, 30)}</div>
      <div id="m11vP" class="quant-sl ctrl">${slider('m11vPs', 'Fixed pressure (bar)', 0.215, 0.395, 0.005, 0.350)}</div>
      <div id="m11vA" class="quant-sl ctrl">${slider('m11vAs', 'Deviation parameter A (negative: unlike molecules attract more)', A_UI[0], A_UI[1], 0.05, 0)}</div>
      <div class="quant-sl ctrl">${slider('m11vx', 'Liquid mole fraction of the more volatile liquid', 0, 1, 0.01, x)}</div>
      <p id="m11vst" class="quant-row"><button type="button" id="m11vnext">Condense the vapor and boil it again (next stage)</button> <button type="button" id="m11vreset">Back to one stage</button></p>
      <div class="scroll fig-scroll"><svg id="m11vsvg" viewBox="0 0 520 316" role="img" aria-labelledby="m11vt"><title id="m11vt">Vapor–liquid equilibrium diagram</title><g id="m11vg" ${SVGT}></g></svg></div>
      <div id="m11vr" class="gb-read" aria-live="polite"></div>
      <div id="m11vtab"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li><b>Ideal solution for hexane and heptane:</b> Raoult’s law for each liquid and Dalton’s law for the vapor; the pure vapor pressures from log₁₀(P/bar) = A − B/(T/K + C) with the <i>${esc(ANTOINE_SOURCE)}</i>. The diagrams use only ${num(T_LO, 2)}–${num(T_HI, 2)} K, where both parameter sets apply, so the fixed pressure is limited to 0.215–0.395 bar.</li>
        <li><b>Stages:</b> each stage is one ideal equilibrium step: the vapor is condensed completely and that liquid is brought to equilibrium again (at the same temperature on the pressure diagram, at its own bubble point on the temperature diagram).</li>
        <li><b>Nonideal pair:</b> illustrative only (${M(`${PA0} = 100.0`)} and ${M(`${PB0} = 60.0`)} torr, not a real pair), with activity coefficients ${M(`\\ln ${GA} = A ${XB}^2`)} and ${M(`\\ln ${GB} = A ${XA}^2`)}. The slider stops at A = 1.95 because from A = 2 the liquids would split into two layers (lesson 11.1) and a single-liquid diagram no longer applies.</li>
      </ul></details>`,
  });
  const ideal = () => (view === 0 ? Array.from({ length: nStages }).reduce((acc, _, i) => { const r = pxy(Tfix, i ? acc.at(-1).yA : x); return r ? [...acc, r] : acc; }, [])
    : Array.from({ length: nStages }).reduce((acc, _, i) => { const r = bubbleT(Pfix, i ? acc.at(-1).yA : x); return r ? [...acc, r] : acc; }, []));
  const render = () => {
    $('m11vTso').textContent = `${num(C(Tfix), 1)} °C`; $('m11vPso').textContent = `${num(Pfix, 3)} bar`; $('m11vAso').textContent = num(A, 2); $('m11vxo').textContent = num(x, 2);
    $('m11vT').hidden = view !== 0; $('m11vP').hidden = view !== 1; $('m11vA').hidden = view !== 2; $('m11vst').hidden = view === 2;
    $('m11vp').innerHTML = rich(predText());
    if (view === 2) {
      const r = margulesPxy(x, A), az = azeotrope(A);
      $('m11vfix').textContent = 'Fixed temperature (illustrative pair): pressure against composition';
      $('m11vg').innerHTML = margulesSvg(A, x);
      $('m11vsvg').setAttribute('aria-label', `Illustrative nonideal pair at fixed temperature, A ${num(A, 2)}: ${az ? `azeotrope at a mole fraction of A of ${num(az.xA, 3)} and ${num(az.P, 2)} torr` : 'no azeotrope'}; liquid mole fraction of A ${num(x, 2)} gives vapor mole fraction of A ${num(r.yA, 3)} at ${num(r.P, 1)} torr.`);
      $('m11vr').innerHTML = read([
        ['Deviation from Raoult’s law', A > 0 ? 'positive (unlike molecules attract less)' : A < 0 ? 'negative (unlike molecules attract more)' : 'none: ideal', `$${GA}$ = ${num(r.gA, 3)}, $${GB}$ = ${num(r.gB, 3)}`],
        ['Total vapor pressure', `${num(r.P, 1)} torr`, `Raoult’s law alone: ${num(r.ideal, 1)} torr`],
        [`Vapor composition $${YA}$`, num(r.yA, 3), `liquid $${XA}$ = ${num(x, 2)}`],
        ['Azeotrope', az ? `$${XA} = ${YA}$ = ${num(az.xA, 3)}, ${num(az.P, 2)} torr` : 'none in this range', az ? az.kind : A === 0 ? '' : `needs |A| above ln(100/60) = ${num(Math.log(100 / 60), 3)}`],
      ]);
      putTable($('m11vtab'), dataTable('Illustrative nonideal pair as a table', [`$${XA}$`, 'P (torr)', `$${YA}$`, 'Raoult’s law P (torr)'],
        [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].map(v => { const q = margulesPxy(v, A); return [num(v, 1), num(q.P, 2), num(q.yA, 3), num(q.ideal, 2)]; })));
      return;
    }
    const st = ideal(), s0 = st[0];
    if (view === 0) {
      $('m11vfix').textContent = `Fixed temperature: ${num(C(Tfix), 1)} °C (pressure against composition)`;
      $('m11vg').innerHTML = pxySvg(Tfix, st);
      $('m11vsvg').setAttribute('aria-label', `Pressure–composition diagram at a fixed temperature of ${num(C(Tfix), 1)} °C: liquid mole fraction of A ${num(x, 2)} at ${num(s0.P * TORR_PER_BAR, 1)} torr gives vapor mole fraction of A ${num(s0.yA, 3)}; ${st.length} stage${st.length === 1 ? '' : 's'}, last vapor mole fraction of A ${num(st.at(-1).yA, 3)}.`);
      $('m11vr').innerHTML = read([
        ['Pure vapor pressures', `hexane ${num(s0.PA * TORR_PER_BAR, 1)} torr`, `heptane ${num(s0.PB * TORR_PER_BAR, 1)} torr; α = ${num(alpha(Tfix), 3)}`],
        [`Total $P = ${XA} ${PA0} + ${XB} ${PB0}$`, `${num(s0.P * TORR_PER_BAR, 1)} torr`, `liquid $${XA}$ = ${num(x, 2)}`],
        [`First vapor $${YA}$`, num(s0.yA, 3), s0.yA > x + 1e-9 ? 'richer in hexane than the liquid' : 'same as the liquid (a pure liquid)'],
        [`After ${st.length} stage${st.length === 1 ? '' : 's'}`, `$${YA}$ = ${num(st.at(-1).yA, 3)}`, 'each stage condenses the vapor and boils it again'],
      ]);
      putTable($('m11vtab'), dataTable(`Pressure–composition values at ${num(C(Tfix), 1)} °C as a table`, [`$${XA}$`, 'Bubble-point P (torr)', `$${YA}$ in equilibrium`],
        [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].map(v => { const q = pxy(Tfix, v); return [num(v, 1), num(q.P * TORR_PER_BAR, 2), num(q.yA, 3)]; })));
    } else {
      $('m11vfix').textContent = `Fixed pressure: ${num(Pfix, 3)} bar (temperature against composition)`;
      $('m11vg').innerHTML = txySvg(Pfix, st);
      $('m11vsvg').setAttribute('aria-label', `Temperature–composition diagram at a fixed pressure of ${num(Pfix, 3)} bar: liquid mole fraction of A ${num(x, 2)} boils at ${num(C(s0.T), 2)} °C giving vapor mole fraction of A ${num(s0.yA, 3)}; ${st.length} stage${st.length === 1 ? '' : 's'}, last vapor mole fraction of A ${num(st.at(-1).yA, 3)}.`);
      $('m11vr').innerHTML = read([
        ['Pure boiling points at this pressure', `hexane ${num(C(bubbleT(Pfix, 1).T), 2)} °C`, `heptane ${num(C(bubbleT(Pfix, 0).T), 2)} °C`],
        ['Bubble point of the liquid', `${num(C(s0.T), 2)} °C`, `liquid $${XA}$ = ${num(x, 2)}`],
        [`First vapor $${YA}$`, num(s0.yA, 3), `α = ${num(alpha(s0.T), 3)} at that temperature`],
        [`After ${st.length} stage${st.length === 1 ? '' : 's'}`, `$${YA}$ = ${num(st.at(-1).yA, 3)}`, `last stage boils at ${num(C(st.at(-1).T), 2)} °C`],
      ]);
      putTable($('m11vtab'), dataTable(`Temperature–composition values at ${num(Pfix, 3)} bar as a table`, [`$${XA}$ or $${YA}$`, 'Bubble point (°C)', `$${YA}$ at the bubble point`, 'Dew point (°C)', `$${XA}$ at the dew point`],
        [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].map(v => { const b = bubbleT(Pfix, v), d = dewT(Pfix, v); return [num(v, 1), num(C(b.T), 2), num(b.yA, 3), num(C(d.T), 2), num(d.xA, 3)]; })));
    }
  };
  onChips(host, 'vv', i => { view = i; render(); });
  onChips(host, 'vp', i => {
    pred = i; view = 0; x = 0.5; nStages = 1; Tfix = 303.15; $('m11vx').value = '0.5'; $('m11vTs').value = '30';
    host.querySelectorAll('[data-vv]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.vv === '0')));
    render();
  });
  $('m11vTs').addEventListener('input', e => { Tfix = Number(e.target.value) + 273.15; render(); });
  $('m11vPs').addEventListener('input', e => { Pfix = Number(e.target.value); render(); });
  $('m11vAs').addEventListener('input', e => { A = Number(e.target.value); render(); });
  $('m11vx').addEventListener('input', e => { x = Number(e.target.value); render(); });
  $('m11vnext').addEventListener('click', () => { if (nStages < 4) nStages += 1; render(); });
  $('m11vreset').addEventListener('click', () => { nStages = 1; render(); });
  const vl = host.querySelector('label[for="m11vx"]'); if (vl) vl.innerHTML = rich(`Liquid mole fraction of the more volatile liquid, $${XA}$`);
  render();
}

/* =================== 11.5 Boiling-point elevation =================== */

const BP_KEYS = ['water', 'ethanol', 'benzene'];
/** Decimal places of each solvent's transition temperatures, as its source gives them: water 99.97 °C (IAPWS) and
 *  0.00 °C; ethanol 351.5 K and cyclohexane 279.6 K (NIST, to 0.1 K, so 78.4 °C and 6.5 °C); benzene 80.1 and 5.5 °C
 *  (OpenStax). Temperatures are carried at full precision and rounded only for display. */
export const T_DP = { water: 2, ethanol: 1, benzene: 1, cyclohexane: 1 };
// the ideal-solution curve uses ΔHvap = R Tb² M / Kb, so it shares the tabulated Kb as its dilute limit
const bpSolvent = k => { const s = SOLVENTS[k]; return { ...s, dH: dHFromK(s.Tb, s.M, s.Kb) }; };
const M_MAX = 3;
const f1 = v => v.toFixed(1);
// the three marks shared by both panels and the legend: open ring = pure solvent, filled dot = ideal solution,
// open triangle = the straight line Kb·m (Kf·m)
const RING = (x, y) => `<circle class="mk-pure" cx="${f1(x)}" cy="${f1(y)}" r="4.5" fill="var(--paper)" stroke="currentColor" stroke-width="1.6"/>`;
const DOT = (x, y) => `<circle class="mk-ideal" cx="${f1(x)}" cy="${f1(y)}" r="5" fill="var(--part)" stroke="currentColor"/>`;
const TRI = (x, y) => `<path class="mk-lin" d="M${f1(x)} ${f1(y - 6.5)}l6 10.5h-12z" fill="var(--paper)" stroke="currentColor" stroke-width="1.6"/>`;
const niceStep = (span, n = 4) => { const raw = span / n, p = 10 ** Math.floor(Math.log10(raw)); return [1, 2, 5, 10].map(k => k * p).find(v => v >= raw); };
const ticks = (lo, hi, n) => { const st = niceStep(hi - lo, n), out = []; for (let v = Math.ceil(lo / st - 1e-9) * st; v <= hi + 1e-9; v += st) out.push(Math.abs(v) < st / 1e6 ? 0 : v); return { st, out }; };
const tickText = (v, st) => num(v, Math.max(0, -Math.floor(Math.log10(st) + 1e-9)));

/** Boiling-bench state at molality m: χ(solvent), the straight-line and ideal-curve elevations (K), both boiling points. */
export function boilState(k, m) {
  const s = bpSolvent(k), lin = dTb(m, s.Kb), ideal = boilIdeal(m, s) - s.Tb;
  return { k, s, m, dp: T_DP[k], chi: chiSolvent(m, s.M), lin, ideal, Tb: s.Tb, TbLin: s.Tb + lin, TbIdeal: s.Tb + ideal };
}

const LBL12 = 'class="vl" font-size="12" paint-order="stroke" stroke="var(--paper)" stroke-width="4" stroke-linejoin="round"';
/** The two-row legend of the molality graphs: the straight line with its triangle, the ideal curve with its dot. */
const legend2 = lin => `<line x1="10" y1="36" x2="30" y2="36" stroke="currentColor" stroke-width="1.6" stroke-dasharray="6 3"/>${TRI(20, 37)}<text x="36" y="40" font-size="12">${lin}</text><line x1="10" y1="55" x2="30" y2="55" stroke="var(--part)" stroke-width="2.2"/>${DOT(20, 55)}<text x="36" y="59" font-size="12">ideal solution</text>`;

/** Left panel of 11.5 (its own 280-wide drawing, readable on a phone): vapor pressure against temperature near the
 *  boiling point. The temperature axis is scaled to the current elevation, so the two crossings of the 1 atm line stay
 *  apart; each crossing drops to the axis with its temperature written below it, on opposite sides of the drop lines. */
export function boilVpSvg(r) {
  const { s } = r, t0 = C(s.Tb), span = Math.max(0.4, 1.9 * Math.max(r.lin, r.ideal)), lo = t0 - 0.3 * span, hi = t0 + span;
  const x0 = 50, x1 = 270, X = t => x0 + ((t - lo) / (hi - lo)) * (x1 - x0);
  const P = t => pClausius(t + 273.15, { Tb: s.Tb, dH: s.dH }), pLo = r.chi * P(lo), pHi = P(hi), Y = p => 206 - ((p - pLo) / (pHi - pLo)) * 128;
  const ts = Array.from({ length: 61 }, (_, i) => lo + (i / 60) * (hi - lo)), y1 = Y(760), dp = r.dp;
  let g = `<text x="8" y="18" font-size="13" font-weight="600">Vapor pressure near the boiling point</text>`;
  g += `<line x1="10" y1="36" x2="30" y2="36" stroke="currentColor" stroke-width="1.8"/>${RING(20, 36)}<text x="36" y="40" font-size="12">pure ${s.name}</text>`;
  g += `<line x1="146" y1="36" x2="166" y2="36" stroke="var(--part)" stroke-width="2.2"/>${DOT(156, 36)}<text x="172" y="40" font-size="12">solution (ideal)</text>`;
  g += `${TRI(20, 55)}<text x="36" y="58" font-size="12">Kb·m (dilute limit)</text>`;
  g += `<line x1="${x0}" y1="206" x2="${x1}" y2="206" stroke="currentColor"/><line x1="${x0}" y1="206" x2="${x0}" y2="68" stroke="currentColor"/>`;
  g += `<text x="${x0 + 5}" y="80" font-size="12">vapor pressure</text>`;
  g += `<line x1="${x0}" y1="${f1(y1)}" x2="${x1}" y2="${f1(y1)}" stroke="currentColor" stroke-dasharray="5 3"/><text x="${x0 - 4}" y="${f1(y1 + 4)}" text-anchor="end" font-size="12">1 atm</text>`;
  g += `<polyline fill="none" stroke="currentColor" stroke-width="1.8" points="${ts.map(t => `${f1(X(t))},${f1(Y(P(t)))}`).join(' ')}"/>`;
  if (r.m > 0) g += `<polyline fill="none" stroke="var(--part)" stroke-width="2.2" points="${ts.map(t => `${f1(X(t))},${f1(Y(r.chi * P(t)))}`).join(' ')}"/>`;
  const xp = X(t0), xi = X(C(r.TbIdeal)), xl = X(C(r.TbLin));
  g += `<line x1="${f1(xp)}" y1="${f1(y1)}" x2="${f1(xp)}" y2="230" stroke="currentColor" stroke-dasharray="2 3"/>`;
  // the ideal drop line stops at the axis, so it never runs behind a tick label; its value is written beside it, inside the plot
  if (r.m > 0) g += `<line class="drop-ideal" x1="${f1(xi)}" y1="${f1(y1)}" x2="${f1(xi)}" y2="206" stroke="var(--part)" stroke-width="1.4" stroke-dasharray="2 3"/>`;
  const { st, out } = ticks(lo, hi, 3);
  for (const t of out) g += `<line x1="${f1(X(t))}" y1="206" x2="${f1(X(t))}" y2="210" stroke="currentColor"/><text x="${f1(X(t))}" y="222" text-anchor="middle" ${LBL12} fill-opacity="0.8">${tickText(t, st)}</text>`;
  if (r.m > 0) {
    g += `<text class="t-pure" x="${f1(xp - 3)}" y="241" text-anchor="end" font-size="12.5" font-weight="700">${num(t0, dp)}</text>`;
    // the Kb·m value sits beside its triangle; the ideal value sits just above the axis, against its own drop line, unless
    // the Kb·m label is low (small elevations), when it moves right of that label and a short leader joins it to the line
    const tLin = num(C(r.TbLin), dp), linX = xl + 8, linY = y1 + 19, linEnd = linX + 6.8 * tLin.length;
    const ix = linY > 182 ? Math.max(xi + 6, linEnd + 8) : xi + 6;
    if (ix > xi + 6) g += `<line class="lead-ideal" x1="${f1(xi)}" y1="196" x2="${f1(ix - 3)}" y2="196" stroke="var(--part)" stroke-width="1.4"/>`;
    g += `${RING(xp, y1)}${DOT(xi, y1)}${TRI(xl, y1 + 13)}`;
    g += `<text class="t-ideal" x="${f1(ix)}" y="200" font-size="12.5" font-weight="700" fill="var(--part)" paint-order="stroke" stroke="var(--paper)" stroke-width="4" stroke-linejoin="round">${num(C(r.TbIdeal), dp)}</text>`;
    g += `<text class="t-lin" x="${f1(linX)}" y="${f1(linY)}" ${LBL12}>${tLin}</text>`;
  } else g += `${RING(xp, y1)}<text class="t-pure" x="${f1(xp)}" y="241" text-anchor="middle" font-size="12.5" font-weight="700">${num(t0, dp)}</text>`;
  g += `<text x="${(x0 + x1) / 2}" y="258" text-anchor="middle" font-size="12">T (°C); boiling points in bold</text>`;
  return g;
}

/** Right panel of 11.5 (its own 280-wide drawing): elevation against molality, the straight line and the ideal curve,
 *  each with the current molality marked by its own symbol. */
export function boilMolSvg(r) {
  const { s } = r, top = s.Kb * M_MAX * 1.08, x0 = 48, x1 = 266, X = m => x0 + (m / M_MAX) * (x1 - x0), Y = d => 206 - (d / top) * 132;
  const ms = Array.from({ length: 61 }, (_, i) => (i / 60) * M_MAX);
  let g = `<text x="8" y="18" font-size="13" font-weight="600">Elevation against molality</text>`;
  g += legend2('Kb·m (dilute limit)');
  g += `<line x1="${x0}" y1="206" x2="${x1}" y2="206" stroke="currentColor"/><line x1="${x0}" y1="206" x2="${x0}" y2="68" stroke="currentColor"/>`;
  for (const m of [0, 1, 2, 3]) g += `<text x="${X(m)}" y="222" text-anchor="middle" font-size="12">${m}</text>`;
  const { st, out } = ticks(0, top, 3);
  for (const d of out) g += `<text x="${x0 - 5}" y="${f1(Y(d) + 4)}" text-anchor="end" font-size="12">${tickText(d, st)}</text>`;
  g += `<text x="${(x0 + x1) / 2}" y="240" text-anchor="middle" font-size="12">molality (mol/kg)</text><text x="${x0 + 5}" y="80" font-size="12">ΔTb (°C)</text>`;
  g += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(M_MAX)}" y2="${f1(Y(s.Kb * M_MAX))}" stroke="currentColor" stroke-width="1.6" stroke-dasharray="6 3"/>`;
  g += `<polyline fill="none" stroke="var(--part)" stroke-width="2.2" points="${ms.map(m => `${f1(X(m))},${f1(Y(boilIdeal(m, s) - s.Tb))}`).join(' ')}"/>`;
  g += `<line x1="${f1(X(r.m))}" y1="206" x2="${f1(X(r.m))}" y2="${f1(Y(r.lin))}" stroke="currentColor" stroke-dasharray="2 3"/>`;
  g += `${TRI(X(r.m), Y(r.lin) - 3)}${DOT(X(r.m), Y(r.ideal) + 3)}`;
  return g;
}

/** How far the straight line and the ideal curve differ at the precision shown (°C), as a sentence. */
// d is the difference of the two temperatures as displayed, so the sentence matches the numbers beside it
const gapText = (tLin, tIdeal, lin, ideal, dp, word) => {
  const d = Math.abs(Number(tLin.toFixed(dp)) - Number(tIdeal.toFixed(dp)));
  if (d < 0.5 * 10 ** -dp) return `At this molality the two agree to the ${dp === 1 ? 'one decimal place' : `${dp} decimal places`} shown: ${word} is the straight-line limit of the curve for dilute solutions.`;
  return `Here the straight line gives a ${num(d, dp)} °C larger ${word === 'Kb·m' ? 'elevation' : 'depression'} (${num((100 * (lin - ideal)) / ideal, 0)}% more): ${word} is only the dilute limit, and the ideal curve bends away from it as the solution becomes more concentrated.`;
};

/** 11.5 prediction feedback: the verdict on the prediction (a solution boils higher than its solvent), then the state on
 *  show, rebuilt at every render from the solvent and molality. */
export function boilFeedback(pred, r) {
  if (pred === null) return '';
  const lead = pred === 0 ? 'Your prediction is right: a solution boils at a higher temperature than its solvent.' : 'Not this time: a solution boils at a higher temperature than its solvent.';
  const now = `Now, ${r.s.name} with ${num(r.m, 2)} mol/kg of solute:`;
  if (r.m === 0) return `${lead} ${now} there is no solute yet, so the two curves are one. Raise the molality to see the solution’s curve fall below the solvent’s and reach 1 atm later.`;
  const dp = r.dp;
  return `${lead} ${now} at ${num(C(r.Tb), dp)} °C its vapor pressure is only ${num(760 * r.chi, 1)} torr (χ = ${num(r.chi, 4)}), so it must be heated further to reach 1 atm. Kb·m gives ${num(C(r.TbLin), dp)} °C (triangle); the ideal-solution curve gives ${num(C(r.TbIdeal), dp)} °C (filled dot). ${gapText(C(r.TbLin), C(r.TbIdeal), r.lin, r.ideal, dp, 'Kb·m')}`;
}

function mountBoil(host) {
  let key = 'water', m = 1.0, pred = null;
  const $ = shell(host, {
    label: 'boiling-point bench',
    title: 'Why does a solution boil at a higher temperature?',
    sub: 'Choose a solvent, predict, then add a nonvolatile molecular solute. Read the boiling point where each vapor-pressure curve reaches 1 atm.',
    body: `${chips('bs', BP_KEYS.map(k => `${SOLVENTS[k].name} (${SOLVENTS[k].formula})`), 0, 'Solvent')}
      <p class="lab" aria-hidden="true">Predict first: under 1 atm, compared with the pure solvent, the solution boils</p>
      ${chips('bp', ['at a higher temperature', 'at the same temperature', 'at a lower temperature'], -1, 'Your prediction for the boiling point of the solution')}
      <p id="m11bp" class="aside" aria-live="polite"></p>
      <div class="quant-sl ctrl">${slider('m11bm', 'Molality of solute particles (mol/kg)', 0, M_MAX, 0.05, m)}</div>
      <div class="fig-pair">
        <svg id="m11bsvg" viewBox="0 0 280 262" role="img" aria-labelledby="m11bt"><title id="m11bt">Vapor-pressure curves of solvent and solution near the boiling point</title><g id="m11bg" ${SVGT}></g></svg>
        <svg id="m11bsvg2" viewBox="0 0 280 246" role="img" aria-labelledby="m11bt2"><title id="m11bt2">Boiling-point elevation against molality: the straight line and the ideal-solution curve</title><g id="m11bg2" ${SVGT}></g></svg>
      </div>
      <div id="m11br" class="gb-read" aria-live="polite"></div>
      <div id="m11btab"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li><b>Nonvolatile molecular solute, ideal solution:</b> the solute adds no vapor and forms no ions; the solution’s vapor pressure is χ(solvent)·P°(T) (Raoult’s law).</li>
        <li><b>Constants:</b> water Kb 0.512 °C kg/mol and benzene 2.53 (<i>${esc(K_SOURCE)}</i>); ethanol 1.23, calculated from NIST WebBook data (Tboil 351.5 K, that is 78.4 °C; ΔvapH 38.56 kJ/mol). Water’s boiling point at 1 atm is 99.97 °C (IAPWS, 373.124 K).</li>
        <li><b>Two predictions:</b> the straight line ΔTb = Kb·m (triangle) is the dilute limit. The ideal-solution curve (filled dot) is where χ(solvent)·P°(T) reaches 1 atm, with each solvent’s vapor pressure from the Clausius–Clapeyron equation and ΔHvap = R Tb² M/Kb, so the two share the same slope at low molality and separate as the solution becomes more concentrated. Real solutions at high molality differ from both.</li>
        <li><b>Rounding:</b> every quantity is carried at full precision (water’s boiling point as 99.974 °C) and only the reported result is rounded, so the model and the worked example give the same boiling point (101.00 °C for 2.0001 mol/kg).</li>
        <li><b>The left drawing:</b> its temperature axis is rescaled to the current elevation, so the crossings stay readable; the boiling points are written below the axis.</li>
      </ul></details>`,
  });
  const render = () => {
    const r = boilState(key, m), s = r.s, dp = r.dp;
    $('m11bmo').textContent = `${num(m, 2)} mol/kg`;
    $('m11bg').innerHTML = boilVpSvg(r);
    $('m11bg2').innerHTML = boilMolSvg(r);
    $('m11bp').textContent = boilFeedback(pred, r);
    $('m11bsvg').setAttribute('aria-label', `${s.name} with ${num(m, 2)} mol/kg of solute: the pure solvent's vapor pressure reaches 1 atm at ${num(C(s.Tb), dp)} °C, the ideal solution's at ${num(C(r.TbIdeal), dp)} °C; Kb·m gives ${num(C(r.TbLin), dp)} °C.`);
    $('m11bsvg2').setAttribute('aria-label', `Elevation at ${num(m, 2)} mol/kg: Kb·m ${sfNum(r.lin, 3)} °C, ideal-solution curve ${sfNum(r.ideal, 3)} °C.`);
    $('m11br').innerHTML = read([
      ['Pure solvent boils at', `${num(C(s.Tb), dp)} °C`, `$K_\\text{b}$ = ${s.Kb} °C kg/mol`],
      ['χ(solvent)', num(r.chi, 4), `vapor pressure at ${num(C(s.Tb), dp)} °C: ${num(760 * r.chi, 1)} torr`],
      ['Solution boils at, $\\Delta T_\\text{b} = K_\\text{b}\\,m$ (triangle)', `${num(C(r.TbLin), dp)} °C`, `elevation ${sfNum(r.lin, 3)} °C, the dilute limit`],
      ['Solution boils at, ideal-solution curve (filled dot)', `${num(C(r.TbIdeal), dp)} °C`, `elevation ${sfNum(r.ideal, 3)} °C`],
    ]);
    putTable($('m11btab'), dataTable(`Boiling-point elevation in ${s.name} as a table`, ['m (mol/kg)', 'χ(solvent)', 'Kb·m (°C)', 'Boiling point from Kb·m (°C)', 'Ideal solution (°C)', 'Boiling point, ideal (°C)'],
      [0, 0.5, 1, 1.5, 2, 2.5, 3].map(v => { const q = boilState(key, v); return [num(v, 1), num(q.chi, 4), sfNum(q.lin, 3), num(C(q.TbLin), dp), sfNum(q.ideal, 3), num(C(q.TbIdeal), dp)]; })));
  };
  onChips(host, 'bs', i => { key = BP_KEYS[i]; render(); });
  onChips(host, 'bp', i => { pred = i; render(); });
  $('m11bm').addEventListener('input', e => { m = Number(e.target.value); render(); });
  render();
}

/* =================== 11.6 Freezing-point depression =================== */

const FP_KEYS = ['water', 'benzene', 'cyclohexane'];
const fpSolvent = k => { const s = SOLVENTS[k]; return { ...s, dH: dHFromK(s.Tf, s.M, s.Kf) }; };
const F_MAX = 2;
/** The left drawing of 11.6 shows a sample of SAMPLE particles of the liquid touching the solid (12 columns × 10 rows). */
export const SAMPLE = 120;
// the order in which sample places take solute particles: a fixed spread (53 and 120 share no factor), so each new solute
// particle keeps the earlier ones where they were
const SOLUTE_ORDER = Array.from({ length: SAMPLE }, (_, k) => (k * 53 + 17) % SAMPLE);

/** Freezing-bench state at molality m: χ(solvent), the straight-line and ideal-curve depressions (K), both freezing
 *  points, and the solute particles in the drawn sample of the liquid (exact and rounded). */
export function freezeState(k, m) {
  const s = fpSolvent(k), lin = dTf(m, s.Kf), ideal = s.Tf - freezeIdeal(m, s), chi = chiSolvent(m, s.M), exact = (1 - chi) * SAMPLE;
  return { k, s, m, dp: T_DP[k], chi, lin, ideal, TfLin: s.Tf - lin, TfIdeal: s.Tf - ideal, solExact: exact, solDrawn: Math.round(exact) };
}

/** Left panel of 11.6 (its own 280-wide drawing): the solid and a sample of 120 particles of the liquid beside it, with
 *  solute particles in proportion to the solute mole fraction (rounded; none when fewer than half a particle). */
export function freezeSurfaceSvg(r) {
  const { s } = r, sol = new Set(SOLUTE_ORDER.slice(0, r.solDrawn));
  let g = `<text x="8" y="18" font-size="13" font-weight="600">At the surface of solid ${s.name}</text>`;
  g += `<circle cx="16" cy="35" r="5.5" fill="var(--part)" stroke="currentColor" stroke-width="0.8"/><text x="27" y="39" font-size="12">solvent in the solid</text>`;
  g += `<circle cx="156" cy="35" r="5.5" fill="none" stroke="currentColor" stroke-width="1.3"/><text x="167" y="39" font-size="12">in the liquid</text>`;
  g += `<rect x="10.5" y="48.5" width="11" height="11" rx="2" fill="currentColor" fill-opacity="0.8"/><text x="27" y="58" font-size="12">solute particle</text>`;
  g += `<path d="M168 54h-18m5 -4l-5 4l5 4" fill="none" stroke="currentColor" stroke-width="1.3"/><text x="174" y="58" font-size="12">joins the solid</text>`;
  g += `<rect x="10" y="68" width="58" height="156" fill="var(--part)" fill-opacity="0.2"/>`;
  for (let i = 0; i < 24; i++) g += `<circle cx="${21 + (i % 3) * 18}" cy="${77 + Math.floor(i / 3) * 19.5}" r="6" fill="var(--part)" stroke="currentColor" stroke-width="0.8"/>`;
  for (let i = 0; i < SAMPLE; i++) {
    const col = i % 12, row = Math.floor(i / 12), cx = 92 + col * 15, cy = 76 + row * 15.5;
    if (sol.has(i)) g += `<rect class="solute" x="${cx - 5}" y="${f1(cy - 5)}" width="10" height="10" rx="2" fill="currentColor" fill-opacity="0.8"/>`;
    else {
      g += `<circle cx="${cx}" cy="${f1(cy)}" r="5" fill="none" stroke="currentColor" stroke-width="1.2"/>`;
      if (col === 0) g += `<path class="joins" d="M${cx - 8} ${f1(cy)}h-12m4 -3.5l-4 3.5l4 3.5" fill="none" stroke="currentColor" stroke-width="1.1"/>`;
    }
  }
  g += `<text x="39" y="240" text-anchor="middle" font-size="12">solid</text>`;
  g += `<text x="174" y="240" text-anchor="middle" font-size="12">liquid: a sample of ${SAMPLE}</text>`;
  g += `<text x="174" y="256" text-anchor="middle" font-size="12">${r.m === 0 ? 'pure solvent: no solute' : r.solDrawn === 0 ? `solute ${num(r.solExact, 2)} per ${SAMPLE}: too few to draw` : `solute: ${r.solDrawn} drawn (${num(r.solExact, 1)} per ${SAMPLE})`}</text>`;
  return g;
}

/** Right panel of 11.6 (its own 280-wide drawing): depression against molality, the straight line and the ideal curve. */
export function freezeMolSvg(r) {
  const { s } = r, top = s.Kf * F_MAX * 1.08, x0 = 48, x1 = 266, X = m => x0 + (m / F_MAX) * (x1 - x0), Y = d => 206 - (d / top) * 132;
  const ms = Array.from({ length: 61 }, (_, i) => (i / 60) * F_MAX);
  let g = `<text x="8" y="18" font-size="13" font-weight="600">Depression against molality</text>`;
  g += legend2('Kf·m (dilute limit)');
  g += `<line x1="${x0}" y1="206" x2="${x1}" y2="206" stroke="currentColor"/><line x1="${x0}" y1="206" x2="${x0}" y2="68" stroke="currentColor"/>`;
  for (const m of [0, 0.5, 1, 1.5, 2]) g += `<text x="${X(m)}" y="222" text-anchor="middle" font-size="12">${num(m, 1)}</text>`;
  const { st, out } = ticks(0, top, 3);
  for (const d of out) g += `<text x="${x0 - 5}" y="${f1(Y(d) + 4)}" text-anchor="end" font-size="12">${tickText(d, st)}</text>`;
  g += `<text x="${(x0 + x1) / 2}" y="240" text-anchor="middle" font-size="12">molality (mol/kg)</text><text x="${x0 + 5}" y="80" font-size="12">ΔTf (°C)</text>`;
  g += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(F_MAX)}" y2="${f1(Y(s.Kf * F_MAX))}" stroke="currentColor" stroke-width="1.6" stroke-dasharray="6 3"/>`;
  g += `<polyline fill="none" stroke="var(--part)" stroke-width="2.2" points="${ms.map(m => `${f1(X(m))},${f1(Y(s.Tf - freezeIdeal(m, s)))}`).join(' ')}"/>`;
  g += `<line x1="${f1(X(r.m))}" y1="206" x2="${f1(X(r.m))}" y2="${f1(Y(r.lin))}" stroke="currentColor" stroke-dasharray="2 3"/>`;
  g += `${TRI(X(r.m), Y(r.lin) - 3)}${DOT(X(r.m), Y(r.ideal) + 3)}`;
  return g;
}

/** 11.6 prediction feedback: the verdict on the prediction (a solution freezes lower than its solvent), then the state on
 *  show, rebuilt at every render from the solvent and molality. */
export function freezeFeedback(pred, r) {
  if (pred === null) return '';
  const lead = pred === 2 ? 'Your prediction is right: a solution starts to freeze at a lower temperature than its solvent.' : 'Not this time: a solution starts to freeze at a lower temperature than its solvent.';
  const now = `Now, ${r.s.name} with ${num(r.m, 2)} mol/kg of solute:`;
  if (r.m === 0) return `${lead} ${now} there is no solute yet. Raise the molality to watch solute particles appear among the liquid’s particles.`;
  const dp = r.dp;
  return `${lead} ${now} ${num(100 * (1 - r.chi), 2)}% of the liquid’s particles are solute, so solvent molecules reach the solid only ${num(100 * r.chi, 2)}% as often as from the pure liquid, while the solid loses molecules as fast as before. The solid melts back until a lower temperature slows its loss to match: Kf·m gives ${num(C(r.TfLin), dp)} °C (triangle), the ideal-solution curve ${num(C(r.TfIdeal), dp)} °C (filled dot). ${gapText(C(r.TfLin), C(r.TfIdeal), r.lin, r.ideal, dp, 'Kf·m')}`;
}

/** The caption under the 11.6 drawings: the sample and the arrival rate, as text that stays in view on a phone. */
export function freezeCaption(r) {
  if (r.m === 0) return `Pure ${r.s.name}: every particle of the liquid beside the solid can join it.`;
  return `In the liquid, ${num(100 * (1 - r.chi), 2)}% of the particles are solute: ${num(r.solExact, 2)} in a sample of ${SAMPLE}, drawn as ${r.solDrawn}. Solvent molecules arrive at the solid at ${num(100 * r.chi, 2)}% of the pure-liquid rate.`;
}

function mountFreeze(host) {
  let key = 'water', m = 0.5, pred = null;
  const $ = shell(host, {
    label: 'freezing-point bench',
    title: 'Why does a solution freeze at a lower temperature?',
    sub: 'Choose a solvent, predict, then add a molecular solute. Only the solvent freezes; the solute stays in the liquid.',
    body: `${chips('fs', FP_KEYS.map(k => `${SOLVENTS[k].name} (${SOLVENTS[k].formula})`), 0, 'Solvent')}
      <p class="lab" aria-hidden="true">Predict first: compared with the pure solvent, the solution starts to freeze</p>
      ${chips('fp', ['at a higher temperature', 'at the same temperature', 'at a lower temperature'], -1, 'Your prediction for the freezing point of the solution')}
      <p id="m11fp" class="aside" aria-live="polite"></p>
      <div class="quant-sl ctrl">${slider('m11fm', 'Molality of solute particles (mol/kg)', 0, F_MAX, 0.02, m)}</div>
      <div class="fig-pair">
        <svg id="m11fsvg" viewBox="0 0 280 258" role="img" aria-labelledby="m11ft"><title id="m11ft">The solid and a sample of the liquid beside it</title><g id="m11fg" ${SVGT}></g></svg>
        <svg id="m11fsvg2" viewBox="0 0 280 246" role="img" aria-labelledby="m11ft2"><title id="m11ft2">Freezing-point depression against molality: the straight line and the ideal-solution curve</title><g id="m11fg2" ${SVGT}></g></svg>
      </div>
      <p id="m11fcap" class="aside" aria-live="polite"></p>
      <div id="m11fr" class="gb-read" aria-live="polite"></div>
      <div id="m11ftab"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li><b>Molecular solute, ideal solution, pure solid:</b> the solute forms no ions and does not enter the solid.</li>
        <li><b>Constants:</b> water Kf 1.86 and benzene 5.12 °C kg/mol (<i>${esc(K_SOURCE)}</i>); cyclohexane 20.4 °C kg/mol, calculated from NIST WebBook data (Tfus 279.6 K, that is 6.5 °C; ΔfusH 2.68 kJ/mol).</li>
        <li><b>Two predictions:</b> the straight line ΔTf = Kf·m (triangle) is the dilute limit. The ideal-solution curve (filled dot) is the Schröder–van Laar equation with ΔHfus = R Tf² M/Kf, so the two share the same slope at low molality. They separate as the solution becomes more concentrated, most of all for cyclohexane, whose large Kf makes even 1 mol/kg a concentrated solution. Real solutions at high molality differ from both.</li>
        <li><b>The picture:</b> a sample of ${SAMPLE} particles of the liquid next to the solid, with the solute particles in proportion to the solute mole fraction, rounded to whole particles (none when fewer than half a particle). Each solvent molecule touching the solid has an arrow; a solute particle there has none. The solute places follow a fixed spread, so they do not jump about as the molality changes.</li>
      </ul></details>`,
  });
  const render = () => {
    const r = freezeState(key, m), s = r.s, dp = r.dp;
    $('m11fmo').textContent = `${num(m, 2)} mol/kg`;
    $('m11fg').innerHTML = freezeSurfaceSvg(r);
    $('m11fg2').innerHTML = freezeMolSvg(r);
    $('m11fcap').textContent = freezeCaption(r);
    $('m11fp').textContent = freezeFeedback(pred, r);
    $('m11fsvg').setAttribute('aria-label', `${s.name}: the solid beside a sample of ${SAMPLE} particles of the liquid, ${r.solDrawn} of them solute.`);
    $('m11fsvg2').setAttribute('aria-label', `Depression at ${num(m, 2)} mol/kg: Kf·m ${sfNum(r.lin, 3)} °C, ideal-solution curve ${sfNum(r.ideal, 3)} °C.`);
    $('m11fr').innerHTML = read([
      ['Pure solvent freezes at', `${num(C(s.Tf), dp)} °C`, `$K_\\text{f}$ = ${s.Kf} °C kg/mol`],
      ['χ(solvent)', num(r.chi, 4), 'only the solvent joins the solid'],
      ['Solution freezes at, $\\Delta T_\\text{f} = K_\\text{f}\\,m$ (triangle)', `${num(C(r.TfLin), dp)} °C`, `depression ${sfNum(r.lin, 3)} °C, the dilute limit`],
      ['Solution freezes at, ideal-solution curve (filled dot)', `${num(C(r.TfIdeal), dp)} °C`, `depression ${sfNum(r.ideal, 3)} °C`],
    ]);
    putTable($('m11ftab'), dataTable(`Freezing-point depression in ${s.name} as a table`, ['m (mol/kg)', 'χ(solvent)', 'Kf·m (°C)', 'Freezing point from Kf·m (°C)', 'Ideal solution (°C)', 'Freezing point, ideal (°C)'],
      [0, 0.25, 0.5, 1, 1.5, 2].map(v => { const q = freezeState(key, v); return [num(v, 2), num(q.chi, 4), sfNum(q.lin, 3), num(C(q.TfLin), dp), sfNum(q.ideal, 3), num(C(q.TfIdeal), dp)]; })));
  };
  onChips(host, 'fs', i => { key = FP_KEYS[i]; render(); });
  onChips(host, 'fp', i => { pred = i; render(); });
  $('m11fm').addEventListener('input', e => { m = Number(e.target.value); render(); });
  render();
}

export default {
  '11.3': host => mountRaoult(host),
  '11.4': host => mountVLE(host),
  '11.5': host => mountBoil(host),
  '11.6': host => mountFreeze(host),
};
