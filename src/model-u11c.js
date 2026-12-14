// Solutions models for Part 11, lessons 11.7–11.9 (College Chemistry I), powered by src/solutions.js.
//   11.7  Osmosis cell: pure water and a solution on either side of a semipermeable membrane; predict the flow, then set
//         the concentration, the temperature and a pressure applied to the solution, and watch osmosis stop at Π and
//         reverse above it.
//   11.8  Electrolyte explorer: effective particle factors i = νφ against molality for NaCl, CaCl₂ and MgSO₄ from
//         evaluated NIST data and an evaluated model, with measured points, and acetic acid as a weak electrolyte; every
//         value carries a badge saying where it comes from. No ion-pair fraction is ever shown for a strong electrolyte.
//   11.9  Molar-mass laboratory (synthetic data): a freezing-point series under five kinds of experimental error, with
//         the molar mass from one point, from a fit through the origin and from a free straight-line fit (src/quant.js).
import { esc, shell, chips, onChips, slider, dataTable, putTable, SVGT, sfNum } from './model-kit.js';
import { rich } from './math.js';
import {
  osmotic, columnMM, flowDirection, M_GRID, ELECTROLYTES, iEffective, PHI_SOURCES, PHI_NACL, PHI_CACL2, PHI_NACL_T, CACL2_FP,
  MGSO4_MEASURED, MGSO4, phiMgSO4, alphaWeak, KA_ACETIC, SERIES, seriesDT,
} from './solutions.js';
import { fitLine, fitOrigin } from './quant.js';

// fixed decimals with a true minus sign; a value that rounds to zero shows no sign (never “−0.000”)
const num = (x, d) => { if (!Number.isFinite(x)) return '–'; const t = x.toFixed(d); return /^-0(\.0+)?$/.test(t) ? t.slice(1) : t.replace(/^-/, '−'); };
const read = rows => rows.map(([k, v, small]) => `<p class="gb-p"><span class="lab">${rich(k)}</span><b>${rich(v)}</b>${small ? `<small>${rich(small)}</small>` : ''}</p>`).join('');
const LBL = 'class="vl" font-size="11" paint-order="stroke" stroke="var(--paper)" stroke-width="4" stroke-linejoin="round"';
const C = T => T - 273.15;

/* =================== 11.7 Osmosis and osmotic pressure =================== */

const f1 = v => v.toFixed(1);
const niceStep = (span, n = 4) => { const raw = span / n, p = 10 ** Math.floor(Math.log10(raw)); return [1, 2, 5, 10].map(k => k * p).find(v => v >= raw); };
const ticks = (lo, hi, n) => { const st = niceStep(hi - lo, n), out = []; for (let v = Math.ceil(lo / st - 1e-9) * st; v <= hi + 1e-9; v += st) out.push(Math.abs(v) < st / 1e6 ? 0 : v); return { st, out }; };
const tickText = (v, st) => num(v, Math.max(0, -Math.floor(Math.log10(st) + 1e-9)));
/** |Π − P| (atm) treated as osmotic balance. */
export const BALANCE_TOL = 0.005;

/** Osmosis-cell state: osmotic pressure (atm), the balancing water column (mm), the net flow under P applied, and its
 *  kind: 'still' (pure water on both sides, no pressure), 'pushed' (pure water on both sides, pressure applied: water is
 *  simply pushed through), 'osmosis' (into the solution), 'balance' (P = Π), or 'reverse' (out of the solution). */
export function osmosisState(c, T, P) {
  const Pi = osmotic(c, T), net = Pi - P;
  const kind = c === 0 ? (P > 0 ? 'pushed' : 'still') : Math.abs(net) <= BALANCE_TOL ? 'balance' : net > 0 ? 'osmosis' : 'reverse';
  return { c, T, P, Pi, torr: Pi * 760, h: columnMM(Pi, T), mPerAtm: columnMM(1, T) / 1000, net, kind, flow: flowDirection(Pi, P, BALANCE_TOL) };
}

/** The osmosis cell (its own 280-wide drawing), at the moment it starts: both levels equal. The arrow at the membrane is
 *  the net flow of water at that instant; the small arrows at the surfaces show which way each level begins to move. */
export function osmosisCellSvg(r) {
  const pure = r.c === 0;
  let g = `<text x="10" y="18" font-size="13" font-weight="600">The cell at the start: levels equal</text>`;
  g += `<path d="M40 50V200a20 20 0 0 0 20 20H220a20 20 0 0 0 20-20V50" fill="none" stroke="currentColor" stroke-width="2"/>`;
  g += `<path d="M80 50V180H200V50" fill="none" stroke="currentColor" stroke-width="2"/>`;
  // the liquid on each side as one shape that follows the tube’s rounded bottom; any solution is tinted darker than
  // pure water, however dilute
  const tint = pure ? 0.10 : Math.min(0.42, 0.22 + 0.4 * r.c);
  g += `<path class="side-water" d="M42 110V200a18 18 0 0 0 18 18H140V180H78V110Z" fill="var(--part)" fill-opacity="0.10"/>`;
  g += `<path class="side-solution" d="M238 110V200a18 18 0 0 1-18 18H140V180H202V110Z" fill="var(--part)" fill-opacity="${tint.toFixed(2)}"/>`;
  g += `<line x1="140" y1="180" x2="140" y2="220" stroke="currentColor" stroke-width="2.5" stroke-dasharray="3 3"/>`;
  g += `<text x="140" y="236" text-anchor="middle" font-size="12">membrane (passes water only)</text>`;
  g += `<text x="60" y="44" text-anchor="middle" font-size="12">pure water</text><text x="220" y="44" text-anchor="middle" font-size="12">${pure ? 'pure water' : `${num(r.c, 3)} M solution`}</text>`;
  if (r.P > 0) {
    g += `<rect x="203" y="102" width="34" height="8" fill="currentColor"/><line x1="220" y1="102" x2="220" y2="78" stroke="currentColor" stroke-width="2"/>`;
    g += `<path d="M220 62v12m-5-6l5 6l5-6" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="228" y="72" font-size="12">P</text>`;
  }
  // solute particles: at least one for any solute, more as the concentration rises (schematic, at most 8)
  const nSol = pure ? 0 : Math.min(8, Math.max(1, Math.round(r.c * 16)));
  for (let i = 0; i < nSol; i++) g += `<rect class="solute" x="${150 + (i % 4) * 11}" y="${186 + Math.floor(i / 4) * 14}" width="8" height="8" rx="2" fill="currentColor" fill-opacity="0.8"/>`;
  // the net flow of water across the membrane, at this instant
  const arrow = (dir, len, y, w = 3) => { const xa = 140 - (dir * len) / 2, xb = 140 + (dir * len) / 2; return `<path class="flow" data-dir="${dir}" d="M${xa} ${y}H${xb}m${-dir * 7} -5l${dir * 7} 5l${-dir * 7} 5" fill="none" stroke="var(--part)" stroke-width="${w}"/>`; };
  const lvl = (x, up) => `<path class="level" data-up="${up ? 1 : 0}" d="M${x} ${up ? 104 : 90}v${up ? -14 : 14}m-5 ${up ? 6 : -6}l5 ${up ? -6 : 6}l5 ${up ? 6 : -6}" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
  if (r.kind === 'osmosis' || r.kind === 'reverse' || r.kind === 'pushed') {
    const dir = r.kind === 'osmosis' ? 1 : -1, len = 18 + 36 * Math.min(1, Math.abs(r.net) / 6);
    g += arrow(dir, len, 166) + `<text x="140" y="152" text-anchor="middle" ${LBL}>net flow now</text>`;
    // each level's arrow just outside its arm, beside the surface
    g += lvl(26, dir < 0) + lvl(254, dir > 0);
  } else {
    g += arrow(1, 22, 160, 1.6) + arrow(-1, 22, 172, 1.6) + `<text x="140" y="148" text-anchor="middle" ${LBL}>${r.kind === 'balance' ? 'equal flow both ways' : 'no net flow'}</text>`;
  }
  return g;
}

/** The pressure scale (its own 280-wide drawing): Π and the applied pressure as bars, read in atm on the left and as the
 *  height of a water column at this temperature on the right, so the balancing column can be read off the same bar. */
export function osmosisScaleSvg(r) {
  const top = Math.max(0.5, 1.15 * Math.max(r.Pi, r.P)), y0 = 214, Y = p => y0 - (p / top) * 160, x0 = 52, x1 = 228;
  let g = `<text x="10" y="18" font-size="13" font-weight="600">Pressure on the solution</text>`;
  g += `<text x="10" y="40" font-size="12">atm</text><text x="270" y="40" text-anchor="end" font-size="12">m of water</text>`;
  g += `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}" stroke="currentColor"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="50" stroke="currentColor"/><line x1="${x1}" y1="${y0}" x2="${x1}" y2="50" stroke="currentColor"/>`;
  const a = ticks(0, top, 4);
  for (const p of a.out) g += `<line x1="${x0 - 4}" y1="${f1(Y(p))}" x2="${x0}" y2="${f1(Y(p))}" stroke="currentColor"/><text x="${x0 - 7}" y="${f1(Y(p) + 4)}" text-anchor="end" font-size="12">${tickText(p, a.st)}</text>`;
  const b = ticks(0, top * r.mPerAtm, 4);
  for (const h of b.out) { const y = Y(h / r.mPerAtm); g += `<line x1="${x1}" y1="${f1(y)}" x2="${x1 + 4}" y2="${f1(y)}" stroke="currentColor"/><text x="${x1 + 7}" y="${f1(y + 4)}" font-size="12">${tickText(h, b.st)}</text>`; }
  g += `<rect class="bar-pi" x="72" y="${f1(Y(r.Pi))}" width="56" height="${f1(y0 - Y(r.Pi))}" fill="var(--part)" fill-opacity="0.55" stroke="currentColor"/>`;
  g += `<rect class="bar-p" x="152" y="${f1(Y(r.P))}" width="56" height="${f1(y0 - Y(r.P))}" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
  g += `<text x="100" y="230" text-anchor="middle" font-size="12">Π</text><text x="180" y="230" text-anchor="middle" font-size="12">applied P</text>`;
  g += `<text x="100" y="${f1(Y(r.Pi) - 5)}" text-anchor="middle" ${LBL}>${r.c === 0 ? '0' : sfNum(r.Pi, 3)}</text><text x="180" y="${f1(Y(r.P) - 5)}" text-anchor="middle" ${LBL}>${pText(r.P)}</text>`;
  g += `<text x="140" y="250" text-anchor="middle" font-size="12">1 atm = ${num(r.mPerAtm, 2)} m of water at ${num(C(r.T), 1)} °C</text>`;
  return g;
}

/** The applied pressure as shown: to 0.1 atm as set on the slider, or to 3 significant figures when set off the
 *  slider's steps (by “Apply exactly Π”). */
const pText = P => (Math.abs(P * 10 - Math.round(P * 10)) > 1e-9 ? sfNum(P, 3) : num(P, 1));

/** What happens in the cell now, as one sentence (shared by the feedback and the caption). */
export function osmosisNow(r) {
  const Pi = sfNum(r.Pi, 3), P = pText(r.P);
  if (r.kind === 'still') return 'both sides are pure water, so water crosses the membrane equally both ways: no net flow.';
  if (r.kind === 'pushed') return `both sides are pure water, so there is no osmosis; the ${P} atm applied simply pushes water through the membrane, out of the right arm. That is pressure-driven flow, not reverse osmosis.`;
  if (r.kind === 'balance') return `the applied ${P} atm equals Π = ${Pi} atm, so water crosses equally both ways: no net flow (osmotic balance).`;
  if (r.kind === 'reverse') return `the applied ${P} atm is more than Π = ${Pi} atm, so water is pushed out of the solution: reverse osmosis.`;
  return r.P > 0 ? `the applied ${P} atm is less than Π = ${Pi} atm, so water still flows into the solution, only more slowly.`
    : `fewer water molecules reach the membrane from the solution side, so the net flow is into the solution (osmosis). It would take Π = ${Pi} atm on the solution to stop it.`;
}

/** 11.7 prediction feedback: the verdict on the prediction (equal levels and no applied pressure: water flows into the
 *  solution), then the state on show, rebuilt at every render from the concentration, temperature and pressure. */
export function osmosisFeedback(pred, r) {
  if (pred === null) return '';
  const lead = pred === 0 ? 'Your prediction is right: with equal levels and no extra pressure, water flows into the solution.' : 'Not this time: with equal levels and no extra pressure, water flows into the solution.';
  return `${lead} Now, at ${num(r.c, 3)} M, ${num(C(r.T), 1)} °C and ${pText(r.P)} atm applied: ${osmosisNow(r)}`;
}

/** The caption under the 11.7 drawings: what the picture shows (the start), what happens over time, and the end state. */
export function osmosisCaption(r) {
  const start = 'The cell is drawn at the start, with both levels equal; the arrow at the membrane is the net flow of water at that instant and the small arrows show which way each level begins to move.';
  if (r.kind === 'still') return `${start} With pure water on both sides nothing changes over time.`;
  if (r.kind === 'pushed') return `${start} Over time the right arm empties into the left for as long as the pressure is applied.`;
  if (r.kind === 'balance') return `${start} At osmotic balance the levels stay where they are: this is the equilibrium state.`;
  if (r.kind === 'reverse') return `${start} Over time pure water collects on the left and the solution grows more concentrated, so its Π rises until it equals the applied pressure; then the flow stops.`;
  return `${start} Over time the solution’s level rises. Flow stops when the extra height of the solution pushes back with Π − P = ${sfNum(r.net, 3)} atm: a column about ${sfNum(r.net * r.mPerAtm, 3)} m of water, read on the right-hand scale, and far taller than this drawing of a cell about 0.2 m high. (A little less in practice: the water flowing in dilutes the solution.)`;
}

function mountOsmosis(host) {
  let c = 0.100, T = 298.15, P = 0, pred = null;
  const $ = shell(host, {
    label: 'osmosis cell',
    title: 'Which way does the water move?',
    sub: 'A membrane passes water but not the dissolved nonelectrolyte (i = 1). Predict, then set the concentration, the temperature and the pressure applied to the solution.',
    body: `<p class="lab" aria-hidden="true">Predict first: with both arms filled to the same level and no extra pressure, water flows</p>
      ${chips('op', ['into the solution', 'out of the solution', 'neither way'], -1, 'Your prediction for the flow of water')}
      <p id="m11op" class="aside" aria-live="polite"></p>
      <div class="quant-sl ctrl">${slider('m11oc', 'Molarity of solute (mol/L)', 0, 0.5, 0.005, c)}</div>
      <div class="quant-sl ctrl">${slider('m11oT', 'Temperature', 0, 40, 0.5, 25)}</div>
      <div class="quant-sl ctrl">${slider('m11oP', 'Pressure applied to the solution (atm above the pure-water side)', 0, 15, 0.1, P)}</div>
      <p class="quant-row"><button type="button" id="m11obal">Apply exactly Π (osmotic balance)</button> <button type="button" id="m11o0">No applied pressure</button></p>
      <div class="fig-pair">
        <svg id="m11osvg" viewBox="0 0 280 246" role="img" aria-labelledby="m11ot"><title id="m11ot">The osmosis cell at the start, with the net flow of water</title><g id="m11og" ${SVGT}></g></svg>
        <svg id="m11osvg2" viewBox="0 0 280 262" role="img" aria-labelledby="m11ot2"><title id="m11ot2">Osmotic pressure and applied pressure, in atm and in metres of water</title><g id="m11og2" ${SVGT}></g></svg>
      </div>
      <p id="m11ocap" class="aside" aria-live="polite"></p>
      <div id="m11or" class="gb-read" aria-live="polite"></div>
      <div id="m11otab"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li><b>Ideal dilute solution of a nonelectrolyte:</b> Π = MRT, with R = 0.082057366 L atm mol⁻¹ K⁻¹ (exact) and a perfect membrane that passes only water.</li>
        <li><b>What the cell shows:</b> the moment the cell starts, with both levels equal. The arrow at the membrane is the direction of the net flow of water at that instant and grows with |Π − P|; the small arrows show which way each level begins to move. The caption says what happens over time and where it stops.</li>
        <li><b>Column height:</b> the water column h = Π/(ρg) that would balance Π, with water’s density at the chosen temperature (IAPWS) and g = 9.80665 m/s². The pressure drawing reads the same bars in atm and in metres of water; the cell itself is not to scale.</li>
        <li><b>The solution:</b> tinted darker than pure water and drawn with at least one solute square for any solute; more squares as the concentration rises (schematic, at most 8).</li>
      </ul></details>`,
  });
  const render = () => {
    const r = osmosisState(c, T, P);
    $('m11oco').textContent = `${num(c, 3)} M`; $('m11oTo').textContent = `${num(C(T), 1)} °C`; $('m11oPo').textContent = `${pText(P)} atm`;
    $('m11og').innerHTML = osmosisCellSvg(r);
    $('m11og2').innerHTML = osmosisScaleSvg(r);
    $('m11op').textContent = osmosisFeedback(pred, r);
    $('m11ocap').textContent = osmosisCaption(r);
    $('m11obal').disabled = c === 0;
    $('m11osvg').setAttribute('aria-label', `${c === 0 ? 'Pure water on both sides' : `${num(c, 3)} M solution against pure water`} at ${num(C(T), 1)} °C, levels equal at the start, ${pText(P)} atm applied: ${osmosisNow(r)}`);
    $('m11osvg2').setAttribute('aria-label', `Osmotic pressure ${r.c === 0 ? '0' : sfNum(r.Pi, 3)} atm, a water column of ${r.c === 0 ? '0' : sfNum(r.h / 1000, 3)} m; applied pressure ${pText(P)} atm.`);
    $('m11or').innerHTML = read([
      ['$\\Pi = MRT$', `${r.c === 0 ? '0' : sfNum(r.Pi, 3)} atm`, `${r.c === 0 ? '0' : sfNum(r.torr, 3)} torr`],
      ['Balancing water column', r.h >= 1000 ? `${sfNum(r.h / 1000, 3)} m` : `${num(r.h, 1)} mm`, `at ${num(C(T), 1)} °C; read on the right-hand scale`],
      ['Applied pressure', `${pText(P)} atm`, P > 0 && c > 0 ? `Π − P = ${num(r.net, 2)} atm` : ''],
      ['Net flow of water', r.kind === 'pushed' ? 'out of the right arm (pushed, not osmosis)' : r.kind === 'still' ? 'none: pure water on both sides' : r.flow, ''],
    ]);
    putTable($('m11otab'), dataTable(`Osmotic pressure at ${num(C(T), 1)} °C as a table`, ['M (mol/L)', 'Π (atm)', 'Π (torr)', 'Water column (m)'],
      [0.001, 0.01, 0.05, 0.1, 0.2, 0.3, 0.5].map(v => { const q = osmosisState(v, T, 0); return [num(v, 3), sfNum(q.Pi, 3), sfNum(q.torr, 3), sfNum(q.h / 1000, 3)]; })));
  };
  const setP = v => { P = v; $('m11oP').value = String(Math.round(P * 10) / 10); render(); };
  onChips(host, 'op', i => { pred = i; render(); });
  $('m11oc').addEventListener('input', e => { c = Number(e.target.value); render(); });
  $('m11oT').addEventListener('input', e => { T = Number(e.target.value) + 273.15; render(); });
  $('m11oP').addEventListener('input', e => { P = Number(e.target.value); render(); });
  $('m11obal').addEventListener('click', () => setP(osmotic(c, T)));
  $('m11o0').addEventListener('click', () => setP(0));
  render();
}

/* =================== 11.8 Electrolytes =================== */

const SALT_KEYS = ['NaCl', 'CaCl2', 'MgSO4', 'HOAc'];
const LX = m => 60 + ((Math.log10(m) + 3) / (Math.log10(3.2) + 3)) * 420;   // log molality axis, 0.001–3.2 mol/kg
/** The molalities offered for each solute: the rows printed in both NIST tables, plus NaCl's printed 2.5 and 3.0 mol/kg
 *  (Hamer and Wu). No other solute is offered beyond its own data. */
export const gridFor = key => (key === 'NaCl' ? [...M_GRID, 2.5, 3.0] : M_GRID);

// a tabulated molality as the tables print it (1.0 and 2.0, not 1 and 2)
const mText = v => (v >= 1 ? v.toFixed(1) : String(v));

/** Extra points for each salt: NaCl at 273 K (Archer), CaCl₂ near its freezing point (Gibbard and Fong), MgSO₄
 *  isopiestic measurements (Miladinović–Rard report, Table 1); each as { m, i, label }. */
export function extraPoints(key) {
  if (key === 'NaCl') return Object.entries(PHI_NACL_T).map(([m, [p273]]) => ({ m: Number(m), i: 2 * p273, label: 'evaluated, 273 K' })).sort((a, b) => a.m - b.m);
  if (key === 'CaCl2') return CACL2_FP.map(([m, , p273]) => ({ m, i: 3 * p273, label: 'derived from a measured freezing point' }));
  if (key === 'MgSO4') return MGSO4_MEASURED.map(p => ({ m: p.m, i: 2 * p.phi, label: 'measured (isopiestic), 298.15 K' }));
  return [];
}

/** What the open squares are, for each solute (the graph's legend and the table). */
export const SQUARE_LEGEND = {
  NaCl: 'i = 2φ at 0 °C (273 K), Archer’s evaluation',
  CaCl2: 'i = 3φ at the freezing point, derived from measured depressions',
  MgSO4: 'i = 2φ from isopiestic measurements at 25 °C',
};
const CURVE_LEGEND = { NaCl: 'i = 2φ at 25 °C, evaluated', CaCl2: 'i = 3φ at 25 °C, evaluated', MgSO4: 'i = 2φ at 25 °C, evaluated model', HOAc: 'i = 1 + α at 25 °C, calculated' };

export function electroSvg(key, m) {
  const e = ELECTROLYTES[key], top = key === 'CaCl2' ? 4.3 : 3.4, Y = i => 236 - ((i - 0.7) / (top - 0.7)) * 176;
  let g = `<text x="14" y="18" font-size="12.5" font-weight="600">Effective particles per formula unit, i, against molality (log scale)</text>`;
  // the legend: every symbol on the graph, drawn as it appears there
  g += `<line x1="16" y1="34" x2="34" y2="34" stroke="var(--part)" stroke-width="2"/>${key === 'NaCl' || key === 'CaCl2' ? '<circle cx="25" cy="34" r="3" fill="var(--part)"/>' : ''}<text x="40" y="38" font-size="11">${CURVE_LEGEND[key]}</text>`;
  if (SQUARE_LEGEND[key]) g += `<rect x="21" y="45" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="40" y="53" font-size="11">${SQUARE_LEGEND[key]}</text>`;
  g += `<circle cx="${SQUARE_LEGEND[key] ? 330 : 260}" cy="34" r="6" fill="none" stroke="currentColor" stroke-width="2.2"/><text x="${SQUARE_LEGEND[key] ? 341 : 271}" y="38" font-size="11">the molality chosen</text>`;
  g += `<line x1="60" y1="236" x2="480" y2="236" stroke="currentColor"/><line x1="60" y1="236" x2="60" y2="60" stroke="currentColor"/>`;
  for (const v of [0.001, 0.01, 0.1, 1]) g += `<text x="${LX(v)}" y="252" text-anchor="middle" font-size="11">${v}</text>`;
  g += `<text x="270" y="268" text-anchor="middle" font-size="11">molality (mol/kg)</text>`;
  for (const v of top > 4 ? [1, 2, 3, 4] : [1, 1.5, 2, 2.5, 3]) g += `<text x="54" y="${Y(v) + 4}" text-anchor="end" font-size="11">${num(v, 1)}</text>`;
  g += `<text x="66" y="70" font-size="11">i</text>`;
  // reference-line labels: ν at the left, above its line, where every curve lies below it (at 3.0 mol/kg NaCl rises above
  // ν = 2 at the right end); i = 1 at the left above its line, clear of the axis, except for the weak acid, whose curve
  // runs just above i = 1 all the way across, so its label goes under the line at the left (where the curve, and the
  // chosen ring at small molality, are highest above it), still clear of the axis
  g += `<line x1="60" y1="${Y(e.nu)}" x2="480" y2="${Y(e.nu)}" stroke="currentColor" stroke-dasharray="6 3"/><text class="lbl-nu" x="80" y="${f1(Y(e.nu) - 8)}" ${LBL}>ν = ${e.nu}: every ion independent</text>`;
  const oneY = key === 'HOAc' ? Y(1) + 13.5 : Y(1) - 6;
  g += `<line x1="60" y1="${Y(1)}" x2="480" y2="${Y(1)}" stroke="currentColor" stroke-dasharray="2 3"/><text class="lbl-one" x="80" y="${f1(oneY)}" ${LBL}>i = 1: nonelectrolyte</text>`;
  let pts;
  if (key === 'MgSO4') pts = Array.from({ length: 81 }, (_, k) => 10 ** (-3 + (k / 80) * (Math.log10(3.2) + 3))).map(v => ({ m: v, i: 2 * phiMgSO4(v) }));
  else if (key === 'HOAc') pts = Array.from({ length: 81 }, (_, k) => 10 ** (-3 + (k / 80) * (Math.log10(3.2) + 3))).map(v => ({ m: v, i: 1 + alphaWeak(KA_ACETIC, v) }));
  else pts = Object.entries(key === 'NaCl' ? PHI_NACL : PHI_CACL2).map(([v, p]) => ({ m: Number(v), i: e.nu * p })).sort((a, b) => a.m - b.m);
  g += `<polyline fill="none" stroke="var(--part)" stroke-width="2" points="${pts.map(p => `${LX(p.m).toFixed(1)},${Y(p.i).toFixed(1)}`).join(' ')}"/>`;
  if (key === 'NaCl' || key === 'CaCl2') for (const p of pts) g += `<circle cx="${LX(p.m)}" cy="${Y(p.i)}" r="3" fill="var(--part)"/>`;
  for (const p of extraPoints(key)) g += `<rect class="sq" x="${LX(p.m) - 4}" y="${Y(p.i) - 4}" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
  const cur = iEffective(key, m);
  g += `<circle class="cur" cx="${LX(m)}" cy="${Y(cur.i)}" r="6" fill="none" stroke="currentColor" stroke-width="2.2"/>`;
  return g;
}

const SOURCE_NOTE = {
  NaCl: `Curve and dots: φ at 25 °C, ${PHI_SOURCES.hamerWu}. Squares: φ at 273 K, ${PHI_SOURCES.archer}.`,
  CaCl2: `Curve and dots: φ at 25 °C, ${PHI_SOURCES.staples}. Squares: 3φ near the freezing point, which Gibbard and Fong derived from the freezing-point depressions they measured; ${PHI_SOURCES.gibbard}.`,
  MgSO4: `Curve: ${PHI_SOURCES.rard}. Squares: φ measured by isopiestic equilibration, from the same report (Table 1, y = 0); its Table 4 sets these six values beside the model’s (mean absolute deviation 0.0013).`,
  HOAc: 'Curve: i = 1 + α, with α from Ka = α²m/(1 − α) and Ka = 1.8 × 10⁻⁵ at 25 °C (ideal weak-acid equilibrium, molality taken as concentration).',
};

/** What i means at this point, as one sentence. */
export function electroNow(key, m) {
  const r = iEffective(key, m), e = ELECTROLYTES[key], at = `${e.name} at ${mText(m)} mol/kg`;
  if (key === 'HOAc') return `${at}: i = 1 + α = ${num(r.i, 3)}. A weak acid: only ${num(100 * (r.i - 1), 2)}% of its molecules split into ions, so it acts as barely more than one particle.`;
  const phi = key === 'MgSO4' ? num(r.phi, 4) : String(r.phi);
  if (Math.abs(r.i - e.nu) < 0.005 * e.nu) return `${at}: i = ${e.nu} × ${phi} = ${num(r.i, 3)}, close to ν = ${e.nu}: the attractions between the ions and their hold on water nearly cancel here.`;
  if (r.i < e.nu) return `${at}: i = ${e.nu} × ${phi} = ${num(r.i, 3)}, fewer than ν = ${e.nu}: each ion is surrounded by an atmosphere of oppositely charged ions, which lowers its independent effect.`;
  return `${at}: i = ${e.nu} × ${phi} = ${num(r.i, 3)}, more than ν = ${e.nu}. The salt does not give more particles than its ions: φ above 1 means the solution behaves as if it had more, mainly because the ions hold water molecules tightly in their hydration shells, leaving less free water to act as solvent.`;
}

/** 11.8 prediction feedback: the verdict on the prediction (CaCl₂ at 0.100 mol/kg acts as fewer than 3 particles), then
 *  the solute and molality on show, rebuilt at every render. */
export function electroFeedback(pred, key = 'CaCl2', m = 0.1) {
  if (pred === null) return '';
  const r0 = iEffective('CaCl2', 0.1);
  const lead = `${pred === 0 ? 'Your prediction is right' : 'Not this time'}: in 0.100 mol/kg CaCl₂ at 25 °C each formula unit acts as i = 3 × ${r0.phi} = ${num(r0.i, 3)} particles, fewer than 3.`;
  if (key === 'CaCl2' && m === 0.1) return `${lead} That is the point on show: the ions’ atmospheres of opposite charge lower their effect. Move the molality up to 1.0 mol/kg to see i pass 3.`;
  const hint = key === 'CaCl2' && m < 1 ? ' Keep moving the molality up: at 1.0 mol/kg i passes 3.' : '';
  return `${lead} Now, ${electroNow(key, m)}${hint}`;
}

/** The freezing-point estimate from i at 25 °C, and the 0 °C value where one is printed (NaCl, Archer 1992). */
export function freezeEstimate(key, m) {
  const r = iEffective(key, m), est = r.i * 1.86 * m, ideal = (key === 'HOAc' ? 1 : r.nu) * 1.86 * m;
  const p273 = key === 'NaCl' && PHI_NACL_T[m] ? PHI_NACL_T[m][0] : null;
  return { est, ideal, at273: p273 === null ? null : 2 * p273 * 1.86 * m, p273 };
}

function mountElectro(host) {
  let key = 'CaCl2', k = M_GRID.indexOf(0.1), pred = null;
  const $ = shell(host, {
    label: 'electrolyte explorer',
    title: 'How many particles does a formula unit really give?',
    sub: 'Choose a solute and a molality. Each value is marked with where it comes from: evaluated data, an evaluated model, a measurement, or a calculation.',
    body: `${chips('es', SALT_KEYS.map(s => `${ELECTROLYTES[s].name} (${ELECTROLYTES[s].kind})`), 1, 'Solute')}
      <p class="lab" aria-hidden="true">Predict first: in 0.100 mol/kg CaCl₂ at 25 °C, each formula unit acts as</p>
      ${chips('ep', ['fewer than 3 particles', 'exactly 3 particles', 'more than 3 particles'], -1, 'Your prediction for the particles from each formula unit of CaCl₂')}
      <p id="m11ep" class="aside" aria-live="polite"></p>
      <div class="quant-sl ctrl">${slider('m11em', 'Molality (mol/kg), tabulated values', 0, M_GRID.length - 1, 1, k)}</div>
      <div class="scroll fig-scroll"><svg id="m11esvg" viewBox="0 0 520 276" role="img" aria-labelledby="m11et"><title id="m11et">Effective particle factor against molality</title><g id="m11eg" ${SVGT}></g></svg></div>
      <div id="m11er" class="gb-read" aria-live="polite"></div>
      <div id="m11etab"></div>
      <div id="m11efp"></div>
      <details class="gb-assume"><summary>Where the numbers come from, and what they assume</summary><ul>
        <li><b>NaCl (evaluated):</b> <i>${esc(PHI_SOURCES.hamerWu)}</i>, offered up to 3.0 mol/kg as printed; at 273 K, <i>${esc(PHI_SOURCES.archer)}</i>.</li>
        <li><b>CaCl₂ (evaluated; derived from measurements):</b> <i>${esc(PHI_SOURCES.staples)}</i>. Gibbard and Fong measured freezing-point depressions; the osmotic coefficients at the freezing point are derived from those measurements (<i>${esc(PHI_SOURCES.gibbard)}</i>). The table under the graph shows both, with the factor i = ΔTf/(Kf·m) that follows from each measured depression.</li>
        <li><b>MgSO₄ (evaluated model; measured):</b> <i>${esc(PHI_SOURCES.rard)}</i>. The model is used only up to ${MGSO4.mMax} mol/kg, its stated range.</li>
        <li><b>Acetic acid (calculated):</b> a weak electrolyte, i = 1 + α, with Ka = 1.8 × 10⁻⁵ treated as ideal.</li>
        <li><b>Why i can exceed ν:</b> i = νφ counts the effect on the solvent, not the particles. At high molality φ rises above 1 because the ions bind water in their hydration shells, so less water is free to act as solvent; the solution then behaves as if it held more particles than ions.</li>
        <li><b>The freezing-point estimate:</b> ΔTf ≈ iKf·m uses i from φ at 25 °C, Kf = 1.86 °C kg/mol, and the dilute-limit form. It assumes that φ at the freezing point equals φ at 25 °C (for 0.500 mol/kg NaCl, 0.9108 at 0 °C against 0.9218 at 25 °C), and it ignores how Kf·m bends at high molality; both errors grow as the solution becomes more concentrated.</li>
        <li><b>No ion-pair fraction</b> is shown for the strong electrolytes: their i < ν comes from attractions between all the ions, not from a countable fraction of pairs.</li>
      </ul></details>`,
  });
  const render = () => {
    const grid = gridFor(key), m = grid[k], r = iEffective(key, m), e = ELECTROLYTES[key], fe = freezeEstimate(key, m);
    $('m11emo').textContent = `${mText(m)} mol/kg`;
    $('m11eg').innerHTML = electroSvg(key, m);
    $('m11ep').textContent = electroFeedback(pred, key, m);
    $('m11esvg').setAttribute('aria-label', `${e.name} at ${mText(m)} mol/kg: i = ${num(r.i, 3)} (${r.tag}), against ν = ${e.nu}.${SQUARE_LEGEND[key] ? ` Open squares: ${SQUARE_LEGEND[key]}.` : ''}`);
    $('m11er').innerHTML = read([
      ['Solute', `${e.name}, ${e.kind}`, `ν = ${e.nu} ${key === 'HOAc' ? 'if fully ionized' : 'ions per formula unit'}`],
      [key === 'HOAc' ? 'Fraction ionized α' : 'Osmotic coefficient φ at 25 °C', key === 'HOAc' ? `${num(100 * (r.i - 1), 2)}%` : (key === 'MgSO4' ? num(r.phi, 4) : String(r.phi)), `badge: ${r.tag}`],
      ['Effective particles i', num(r.i, 3), key === 'HOAc' ? 'i = 1 + α' : `i = νφ (${num((100 * r.i) / e.nu, 1)}% of ν)`],
      ['$\\Delta T_\\text{f}$ estimate in water, from i at 25 °C', `${sfNum(fe.est, 3)} °C`, `$iK_\\text{f}m$, assuming φ at the freezing point equals φ at 25 °C; ideal i = ${key === 'HOAc' ? 1 : e.nu} gives ${sfNum(fe.ideal, 3)} °C${fe.at273 === null ? '' : `; with φ at 0 °C (${fe.p273}), ${sfNum(fe.at273, 3)} °C`}`],
    ]);
    putTable($('m11etab'), dataTable(`${e.name}: effective particle factor as a table`, ['m (mol/kg)', key === 'HOAc' ? 'α' : 'φ', 'i', 'Badge'],
      grid.map(v => { const q = iEffective(key, v); return [mText(v), key === 'HOAc' ? num(q.i - 1, 4) : num(q.phi, 4), num(q.i, 3), q.tag]; })
        .concat(extraPoints(key).map(p => [num(p.m, 4), '', num(p.i, 3), `open square: ${p.label}`]))));
    if (key === 'CaCl2') putTable($('m11efp'), dataTable('CaCl₂: measured freezing-point depressions and the coefficients derived from them (Gibbard and Fong)', ['m (mol/kg)', 'ΔTf measured (K)', 'i = ΔTf/(1.86 m)', 'φ at the freezing point, derived', '3φ'],
      CACL2_FP.map(([mm, dT, p273]) => [num(mm, 5), num(dT, 4), num(dT / (1.86 * mm), 3), num(p273, 4), num(3 * p273, 3)])));
    else $('m11efp').innerHTML = '';
    $('m11esrc').textContent = SOURCE_NOTE[key];
  };
  host.querySelector('#m11efp').insertAdjacentHTML('afterend', '<p id="m11esrc" class="aside"></p>');
  onChips(host, 'es', i => {
    const was = gridFor(key)[k]; key = SALT_KEYS[i];
    const grid = gridFor(key); k = grid.indexOf(was); if (k < 0) k = grid.length - 1;
    $('m11em').max = String(grid.length - 1); $('m11em').value = String(k); render();
  });
  onChips(host, 'ep', i => { pred = i; render(); });
  $('m11em').addEventListener('input', e => { k = Number(e.target.value); render(); });
  render();
}

/* =================== 11.9 Molar mass from colligative properties =================== */

const MODES = ['none', 'offset', 'reference', 'drift', 'gain', 'random'];
const MODE_LABEL = ['No error', 'Shared probe offset', 'Wrong reference', 'Drifting reading', 'Gain error', 'Random scatter'];
// fixed synthetic scatter sets (standard deviation about 0.010 °C), so the page is reproducible
const SCATTER = [[0.009, -0.012, 0.004, -0.002], [-0.006, 0.011, -0.010, 0.006], [0.013, 0.001, -0.008, -0.007], [-0.011, -0.004, 0.012, 0.002]];
export const SCATTER_SETS = SCATTER.length;

/** The series under one error mode (scatter set k for 'random'), with the molar mass from each method. */
export function labState(mode, k = 0) {
  const dT = mode === 'random' ? seriesDT('none').map((d, j) => d + SCATTER[k % SCATTER.length][j]) : seriesDT(mode);
  const line = fitLine(SERIES.w, dT), orig = fitOrigin(SERIES.w, dT);
  const single = (SERIES.Kf * SERIES.w[1]) / dT[1], origin = SERIES.Kf / orig.m, free = SERIES.Kf / line.m;
  return { mode, k, dT, line, orig, single, origin, free };
}

/** The free-fit molar mass from each scatter set: the spread that more measurements would narrow. */
export const scatterSpread = () => { const v = SCATTER.map((_, k) => labState('random', k).free); return [Math.min(...v), Math.max(...v)]; };

const pct = v => { const t = num(Math.abs(v), 1); return t === '0.0' ? '0.0%' : `${v > 0 ? '+' : '−'}${t}%`; };

/** The explanation under the graph for each mode; the random one names the set on show and the spread over all sets. */
export function modeNote(mode, k = 0) {
  if (mode === 'none') return 'Every depression is exact: all three methods give 150.0 g/mol.';
  if (mode === 'offset') return 'The probe reads 0.12 °C high on every reading, the pure solvent included, so the offset cancels in each ΔTf: all three methods give 150.0 g/mol.';
  if (mode === 'reference') return 'The probe reads 0.12 °C high, but the textbook 0.00 °C is used for the pure solvent: every ΔTf is 0.12 °C too small. The free fit puts the error in its intercept and keeps the right slope.';
  if (mode === 'drift') return 'The reading creeps up 0.020 °C per run after the pure solvent was read, and the solutions were run in order of concentration: the points stay on a straight line through the origin, but its slope is wrong, so all three methods agree on a wrong value. Only re-reading the pure solvent at the end, or a random run order, reveals it.';
  if (mode === 'gain') return 'The probe stretches every temperature difference by 5%: the slope is 5% too large in every method. Only calibrating at two known temperatures reveals it.';
  const [a, b] = scatterSpread();
  return `Synthetic random scatter, set ${k + 1} of ${SCATTER_SETS} (standard deviation about 0.010 °C). The residual plot and the last column of the table show it. Across the ${SCATTER_SETS} sets the free fit gives ${num(a, 1)} to ${num(b, 1)} g/mol. More solutions, or repeated readings averaged, narrow that spread (roughly as 1/√n, for n readings); no number of extra measurements removes a systematic error such as a wrong reference, drift or gain.`;
}

/** The main graph: the points, the true line, the fit through the origin and the free fit, each line named at its right
 *  end by a label joined to it by a short leader (lines that end at the same place share one label). */
export function labSvg(r) {
  const X = w => 60 + (w / 90) * 340, top = 1.15, Y = d => 236 - ((d + 0.2) / (top + 0.2)) * 200;
  let g = `<text x="14" y="18" font-size="12.5" font-weight="600">Synthetic data: freezing-point depression against grams of solute per kg of water</text>`;
  g += `<line x1="60" y1="${Y(0)}" x2="400" y2="${Y(0)}" stroke="currentColor"/><line x1="60" y1="236" x2="60" y2="30" stroke="currentColor"/>`;
  for (const w of [0, 20, 40, 60, 80]) g += `<text x="${X(w)}" y="252" text-anchor="middle" font-size="11">${w}</text>`;
  g += `<text x="230" y="268" text-anchor="middle" font-size="11">w (g of solute per kg of water)</text>`;
  for (const d of [-0.2, 0, 0.2, 0.4, 0.6, 0.8, 1.0]) g += `<text x="54" y="${Y(d) + 4}" text-anchor="end" font-size="11">${num(d, 1)}</text>`;
  g += `<text x="66" y="40" font-size="11">ΔTf (°C)</text>`;
  const lines = [
    { name: 'true line', end: (SERIES.Kf * 90) / SERIES.M, b: 0, attr: 'stroke="currentColor" stroke-width="1" stroke-dasharray="2 3"' },
    { name: 'through the origin', end: r.orig.m * 90, b: 0, attr: 'stroke="currentColor" stroke-width="1.6" stroke-dasharray="6 3"' },
    { name: 'free fit', end: r.line.b + r.line.m * 90, b: r.line.b, attr: 'stroke="var(--part)" stroke-width="2.2"' },
  ];
  for (const l of lines) g += `<line x1="${X(0)}" y1="${f1(Y(l.b))}" x2="${X(90)}" y2="${f1(Y(l.end))}" ${l.attr}/>`;
  SERIES.w.forEach((w, j) => { g += `<circle cx="${X(w)}" cy="${f1(Y(r.dT[j]))}" r="5" fill="var(--part)" stroke="currentColor"/>`; });
  // group lines ending within 1.5 px; a group's label has one line per name (one line for all three), and the labels are
  // spread so that each starts at least 14 px below the last line of the one above
  const groups = [];
  for (const l of [...lines].sort((p, q) => Y(p.end) - Y(q.end))) {
    const last = groups.at(-1);
    if (last && Math.abs(Y(l.end) - last.y) < 1.5) last.names.push(l.name); else groups.push({ y: Y(l.end), names: [l.name] });
  }
  let prev = -Infinity;
  for (const gr of groups) { gr.text = gr.names.length === 3 ? ['all three lines'] : gr.names.map((t, i, a) => (i < a.length - 1 ? `${t} =` : t)); gr.ly = Math.max(gr.y - 6.5 * (gr.text.length - 1), prev + 14); prev = gr.ly + 13 * (gr.text.length - 1); }
  for (const gr of groups) {
    const xl = X(90) + 17, last = gr.ly + 13 * (gr.text.length - 1);
    g += `<path class="leader" d="M${X(90) + 2} ${f1(gr.y)}L${X(90) + 10} ${f1((gr.ly + last) / 2)}H${X(90) + 14}" fill="none" stroke="currentColor" stroke-width="0.8"/>`;
    g += `<text class="line-label" data-top="${f1(gr.ly)}" data-bottom="${f1(last)}" x="${xl}" y="${f1(gr.ly + 4)}" font-size="11">${gr.text.map((t, i) => `<tspan x="${xl}" dy="${i ? 13 : 0}">${t}</tspan>`).join('')}</text>`;
  }
  return g;
}

/** The residuals of the free fit, as stems from a zero line (the last column of the table), with the scatter's standard
 *  deviation shaded in random mode. */
export function residualSvg(r) {
  const res = r.line.residuals, lim = Math.max(0.02, 1.25 * Math.max(...res.map(Math.abs))), X = w => 60 + (w / 90) * 340, Y = v => 66 - (v / lim) * 42;
  let g = `<text x="14" y="16" font-size="12" font-weight="600">Residuals of the free fit (°C): measured minus fitted</text>`;
  if (r.mode === 'random') g += `<rect x="60" y="${f1(Y(0.010))}" width="340" height="${f1(Y(-0.010) - Y(0.010))}" fill="var(--part)" fill-opacity="0.12"/><text x="404" y="${f1(Y(0.010) + 4)}" font-size="10.5">±0.010 °C</text>`;
  g += `<line x1="60" y1="${Y(0)}" x2="400" y2="${Y(0)}" stroke="currentColor"/><line x1="60" y1="${Y(lim)}" x2="60" y2="${Y(-lim)}" stroke="currentColor"/>`;
  for (const v of [-lim, 0, lim]) g += `<text x="54" y="${f1(Y(v) + 4)}" text-anchor="end" font-size="10.5">${num(v, 3)}</text>`;
  SERIES.w.forEach((w, j) => { g += `<line x1="${X(w)}" y1="${Y(0)}" x2="${X(w)}" y2="${f1(Y(res[j]))}" stroke="currentColor" stroke-width="1.4"/><circle class="res" cx="${X(w)}" cy="${f1(Y(res[j]))}" r="4" fill="var(--part)" stroke="currentColor"/><text x="${X(w)}" y="124" text-anchor="middle" font-size="10.5">${w}</text>`; });
  if (res.every(v => Math.abs(v) < 5e-5)) g += `<text x="230" y="${Y(0) - 8}" text-anchor="middle" ${LBL}>all residuals 0: the points lie exactly on the free fit</text>`;
  return g;
}

/** What each method gives in the mode on show, as one sentence. */
export function labNow(mode, k = 0) {
  const r = labState(mode, k), three = `free fit ${num(r.free, 1)} g/mol, through the origin ${num(r.origin, 1)}, one point ${num(r.single, 1)}`;
  if (mode === 'none' || mode === 'offset') return `all three give 150.0 g/mol${mode === 'offset' ? ', because the offset cancels in each ΔTf' : ''}.`;
  if (mode === 'reference') return `${three}: only the free fit is right; its intercept, ${num(r.line.b, 3)} °C, takes up the error.`;
  if (mode === 'drift' || mode === 'gain') return `all three give ${num(r.free, 1)} g/mol (${pct(((r.free - 150) / 150) * 100)}): the points lie exactly on a straight line through the origin, so no fit can reveal the error.`;
  return `${three} (scatter set ${k + 1} of ${SCATTER_SETS}): the residuals show the scatter, and each method misses 150.0 g/mol by a little.`;
}

/** 11.9 prediction feedback: the verdict on the prediction (with a wrong reference, the free fit survives), then the
 *  error mode and scatter set on show, rebuilt at every render. */
export function labFeedback(pred, mode = 'reference', k = 0) {
  if (pred === null) return '';
  const r = labState('reference');
  const lead = `${pred === 0 ? 'Your prediction is right' : 'Not this time'}: with a wrong reference, only the free straight-line fit gives 150.0 g/mol; the fit through the origin gives ${num(r.origin, 1)} g/mol and one point ${num(r.single, 1)} g/mol.`;
  if (mode === 'reference') return `${lead} That is the error on show: the free fit’s intercept, ${num(r.line.b, 3)} °C, takes it up.`;
  return `${lead} Now, with “${MODE_LABEL[MODES.indexOf(mode)]}”: ${labNow(mode, k)} Choose “Wrong reference” to see the case you predicted.`;
}

function mountLab(host) {
  let mode = 'none', k = 0, pred = null;
  const $ = shell(host, {
    label: 'molar-mass laboratory',
    title: 'Which calculation survives the error?',
    sub: 'Synthetic data: four solutions of an unknown (true M = 150.0 g/mol) in water, Kf = 1.860 °C kg/mol. Switch on an error and compare three ways of finding M.',
    body: `<p class="lab" aria-hidden="true">Predict first: the probe reads 0.12 °C high, but the textbook 0.00 °C is used for pure water. Which method still gives 150 g/mol?</p>
      ${chips('lp', ['the free straight-line fit', 'one point', 'the fit through the origin', 'none of them'], -1, 'Your prediction for the method that survives a wrong reference temperature')}
      <p id="m11lp" class="aside" aria-live="polite"></p>
      ${chips('lm', MODE_LABEL, 0, 'Experimental error')}
      <p class="quant-row"><button type="button" id="m11lnew">Another synthetic scatter</button> <span id="m11lset" aria-live="polite"></span></p>
      <div class="scroll fig-scroll"><svg id="m11lsvg" viewBox="0 0 520 276" role="img" aria-labelledby="m11lt"><title id="m11lt">Freezing-point depression against concentration with the true line and two fitted lines</title><g id="m11lg" ${SVGT}></g></svg></div>
      <div class="scroll fig-scroll"><svg id="m11lres" viewBox="0 0 520 132" role="img" aria-labelledby="m11lrt"><title id="m11lrt">Residuals of the free fit</title><g id="m11lrg" ${SVGT}></g></svg></div>
      <p id="m11lnote" class="aside" aria-live="polite"></p>
      <div id="m11lr" class="gb-read" aria-live="polite"></div>
      <div id="m11ltab"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li><b>Synthetic data:</b> made up for teaching; ΔTf = Kf·w/M for a nonelectrolyte with M = 150.0 g/mol, w = 20.0, 40.0, 60.0 and 80.0 g per kg of water, then each error applied exactly.</li>
        <li><b>Fits:</b> least squares (lesson 10.2): the free fit y = mx + b, and a separate fit forced through the origin, y = m₀x. M = Kf / slope; the single point uses w = 40.0 g/kg.</li>
        <li><b>Random scatter:</b> ${SCATTER_SETS} fixed sets with a standard deviation of about 0.010 °C, so the page gives the same results each time; “Another synthetic scatter” steps through them and works only with “Random scatter” chosen.</li>
        <li><b>Residuals:</b> each measured ΔTf minus the free fit at that w, drawn under the graph and listed in the table’s last column.</li>
      </ul></details>`,
  });
  const render = () => {
    const r = labState(mode, k), rnd = mode === 'random';
    $('m11lnew').disabled = !rnd;
    $('m11lset').textContent = rnd ? `Scatter set ${k + 1} of ${SCATTER_SETS}` : 'Only with “Random scatter”: the other errors have no scatter to change.';
    $('m11lg').innerHTML = labSvg(r);
    $('m11lrg').innerHTML = residualSvg(r);
    $('m11lp').textContent = labFeedback(pred, mode, k);
    $('m11lnote').textContent = modeNote(mode, k);
    $('m11lsvg').setAttribute('aria-label', `${MODE_LABEL[MODES.indexOf(mode)]}${rnd ? `, set ${k + 1}` : ''}: free fit ${num(r.free, 1)} g/mol, intercept ${num(r.line.b, 3)} °C; through the origin ${num(r.origin, 1)} g/mol; one point ${num(r.single, 1)} g/mol; true 150.0 g/mol.`);
    $('m11lres').setAttribute('aria-label', `Residuals of the free fit: ${r.line.residuals.map(v => `${num(v, 4)} °C`).join(', ')}.`);
    $('m11lr').innerHTML = read([
      ['One point (w = 40.0)', `${num(r.single, 1)} g/mol`, pct(((r.single - 150) / 150) * 100)],
      ['Fit through the origin', `${num(r.origin, 1)} g/mol`, pct(((r.origin - 150) / 150) * 100)],
      ['Free straight-line fit', `${num(r.free, 1)} g/mol`, `${pct(((r.free - 150) / 150) * 100)}; intercept ${num(r.line.b, 3)} °C, R² = ${num(r.line.r2, 4)}`],
    ]);
    putTable($('m11ltab'), dataTable('The series and the residuals of the free fit as a table', ['w (g/kg)', 'ΔTf used (°C)', 'True ΔTf (°C)', 'Free-fit residual (°C)'],
      SERIES.w.map((w, j) => [num(w, 1), num(r.dT[j], 3), num((SERIES.Kf * w) / SERIES.M, 3), num(r.line.residuals[j], 4)])));
  };
  onChips(host, 'lp', i => { pred = i; render(); });
  onChips(host, 'lm', i => { mode = MODES[i]; render(); });
  $('m11lnew').addEventListener('click', () => { if (mode !== 'random') return; k = (k + 1) % SCATTER.length; render(); });
  render();
}

export default {
  '11.7': host => mountOsmosis(host),
  '11.8': host => mountElectro(host),
  '11.9': host => mountLab(host),
};
