// M7.2 — the standard-entropy table panel (Phase P7-B, lesson 7.2), its ΔG(T) mode (Phase P7-C, lesson 7.4), and, for
// lesson 7.6 (Phase P7-D), one entry with two modes: M7.2 K(T) and M7.4 G(ξ). Every S° comes from the Part 7 register
// (THERMO_CEA: NASA CEA v3.3.4, 298.15 K, gases at 1 bar; Route B, 2026-12-02) through src/thermo.js, which also refuses an unbalanced reaction; this file adds only the reaction
// list, the prediction from moles of gas, rounding to the data's precision, and presentation.
import { esc, shell, chips, onChips, slider, dataTable, putTable, SVGT } from './model-kit.js';
import { species, dSrxn, dHrxn, dGrxn, dGofT, crossoverT, signCase, isBalanced } from './thermo.js';
import { THERMO_CEA_STANDARD } from './data/constants.js';
import { R_SI } from './gaslaw.js';

const r = (...t) => t.map(([id, nu]) => ({ id, nu }));
/** Reactions built only from register ids. */
export const REACTIONS = [
  { id: 'ch4', label: 'Methane burning', rx: r(['CH4(g)', -1], ['O2(g)', -2], ['CO2(g)', 1], ['H2O(l)', 2]) },
  { id: 'nh4cl', label: 'Ammonium chloride decomposing', rx: r(['NH4Cl(s)', -1], ['NH3(g)', 1], ['HCl(g)', 1]) },
  { id: 'so3', label: 'Sulfur trioxide forming', rx: r(['SO2(g)', -2], ['O2(g)', -1], ['SO3(g)', 2]) },
  { id: 'nh3', label: 'Ammonia forming', rx: r(['N2(g)', -1], ['H2(g)', -3], ['NH3(g)', 2]) },
  { id: 'n2o4', label: 'NO₂ dimerizing', rx: r(['NO2(g)', -2], ['N2O4(g)', 1]) },
  { id: 'steam', label: 'Water vapor forming from its elements', rx: r(['H2(g)', -1], ['O2(g)', -0.5], ['H2O(g)', 1]) },
  { id: 'br2', label: 'Bromine vaporizing', rx: r(['Br2(l)', -1], ['Br2(g)', 1]) },
  { id: 'co2', label: 'Graphite burning', rx: r(['C(graphite)', -1], ['O2(g)', -1], ['CO2(g)', 1]) },
  { id: 'h2o2', label: 'Hydrogen peroxide decomposing', rx: r(['H2O2(l)', -2], ['H2O(l)', 2], ['O2(g)', 1]) },
  { id: 'h2o', label: 'Liquid water forming from its elements', rx: r(['H2(g)', -1], ['O2(g)', -0.5], ['H2O(l)', 1]) },
  { id: 'al2o3', label: 'Aluminum oxide forming', rx: r(['Al(s)', -2], ['O2(g)', -1.5], ['Al2O3(s)', 1]) },
];
export const SCALES = [1, 2];   // halving can create exact rounding ties at the data’s precision, so it is not offered

/** Scale (and optionally reverse) a reaction. */
export const transform = (rx, k, reverse) => rx.map(s => ({ ...s, nu: s.nu * k * (reverse ? -1 : 1) }));
/** Change in moles of gas. */
export const dnGas = rx => rx.reduce((a, s) => a + (species(s.id).state === 'g' ? s.nu : 0), 0);
/** The prediction a student can make from moles of gas: 'positive', 'negative' or 'small' (no change in gas). */
export const predictFromGas = rx => { const d = dnGas(rx); return d > 0 ? 'positive' : d < 0 ? 'negative' : 'small'; };
/** Decimal places of a register value as shown (its `shown` string keeps trailing zeros). */
const places = x => (String(x).split('.')[1] ?? '').length;
const shownS = e => e.shown.S;
/** ΔS° and the decimal places it can be quoted to (the fewest among the S° values used). */
export function evaluate(rx) {
  if (!isBalanced(rx)) throw new Error('reaction is not balanced');
  const dp = Math.min(...rx.map(s => places(shownS(species(s.id)))));
  const terms = rx.map(s => { const e = species(s.id); return { ...s, e, nS: s.nu * e.S }; });
  return { dS: dSrxn(rx), dp, terms, dn: dnGas(rx) };
}
/** A register formula for display: an allotrope label moves inside the state, so “C (diamond)(s)” reads “C(s, diamond)”. */
export const disp = e => e.formula.replace(/^(.+?) \(([^)]+)\)\((s|l|g)\)$/, '$1($3, $2)');
/** Coefficients as written in an equation: whole numbers, or halves as fractions. */
export function coef(x) {
  const a = Math.abs(x);
  if (Number.isInteger(a)) return a === 1 ? '' : String(a);
  if (Number.isInteger(a * 2)) return a === 0.5 ? '½' : `${String(a * 2).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}⁄₂`;
  if (Number.isInteger(a * 4)) return a === 0.25 ? '¼' : a === 0.75 ? '¾' : `${String(a * 4).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}⁄₄`;
  return String(a);
}
export const equation = rx => {
  const side = sgn => rx.filter(s => Math.sign(s.nu) === sgn).map(s => `${coef(s.nu)}${coef(s.nu) ? ' ' : ''}${disp(species(s.id))}`).join(' + ');
  return `${side(-1)} → ${side(1)}`;
};
/** Round half away from zero, as the lessons state for exact ties (a sum such as −163.315 is stored just below the half). */
export const roundAway = (x, dp) => Math.sign(x) * Math.round(Math.abs(x) * 10 ** dp + 1e-6) / 10 ** dp;
const num = (x, dp) => roundAway(x, dp).toFixed(dp).replace('-', '−');
const signWord = (dS, dn) => (dn === 0 && Math.abs(dS) < 20 ? 'small' : dS > 0 ? 'positive' : 'negative');

function mountTable(host) {
  let ri = 0, si = 0, rev = false, revealed = false;
  const $ = shell(host, { label: 'standard-entropy table panel', title: 'ΔS° from a table',
    sub: 'Choose a reaction, predict the sign of ΔS° from the moles of gas, then reveal the products-minus-reactants sum.',
    body: `<div id="m72rx"></div><div id="m72sc"></div>
      <div class="pick"><button type="button" class="btn2" id="m72rev" aria-pressed="false">Reverse the equation</button></div>
      <p id="m72eq" class="m53-w"></p>
      <div id="m72p" class="m53-w" aria-live="polite"></div>
      <div id="m72r" aria-live="polite"></div>
      <div id="m72d"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>Standard molar entropies S° at ${THERMO_CEA_STANDARD.T} K from the book’s register: NASA CEA thermodynamic data (release v3.3.4, as tabulated in NASA/TP-2002-211556), rounded to 0.01 J/(mol·K), with each record named. Gases are at 1 bar; NASA’s pure solids and liquids are at 1 atm, a difference far too small to show here.</li>
        <li>ΔS° is per mole of reaction as written, for pure reactants and products in their standard states. Scaling the equation scales ΔS°; reversing it changes the sign.</li>
        <li>The result is quoted to the fewest decimal places among the S° values used; a result exactly halfway is rounded away from zero, as in the lessons.</li>
        <li>The prediction from moles of gas is a rule of thumb: when the moles of gas do not change, ΔS° is usually small and its sign depends on the details.</li></ul></details>` });

  const current = () => transform(REACTIONS[ri].rx, SCALES[si], rev);
  const predict = () => {
    if (revealed) { $('m72p').innerHTML = ''; return; }
    $('m72p').innerHTML = `<p><b>Predict first.</b> Count the moles of gas on each side. Will ΔS° be positive, negative, or small?</p>
      <div class="chips" role="group" aria-label="Your prediction"><button type="button" data-p72="positive">Positive</button><button type="button" data-p72="negative">Negative</button><button type="button" data-p72="small">Small (no change in moles of gas)</button><button type="button" data-p72="skip">Show me without predicting</button></div>`;
    host.querySelectorAll('[data-p72]').forEach(b => b.addEventListener('click', () => {
      const c = b.dataset.p72, v = evaluate(current()), right = signWord(v.dS, v.dn);
      revealed = true; draw();
      $('m72p').innerHTML = `<p>${c === 'skip' ? '' : c === right ? '<b>Right.</b> ' : '<b>Not quite.</b> '}Moles of gas change by ${v.dn > 0 ? '+' : v.dn < 0 ? '−' : ''}${coef(v.dn) || (v.dn ? '1' : '0')}; ΔS° = ${num(v.dS, v.dp)} J/(mol·K).</p>`;
    }));
  };
  const draw = () => {
    const rx = current(), v = evaluate(rx);
    $('m72eq').textContent = equation(rx);
    $('m72rev').setAttribute('aria-pressed', String(rev));
    if (!revealed) { $('m72r').innerHTML = ''; putTable($('m72d'), dataTable('The register values used', ['Species', 'S° (J/(mol·K))', 'Source record'], v.terms.map(t => [disp(t.e), shownS(t.e), t.e.source.location]))); return; }
    const prod = v.terms.filter(t => t.nu > 0), reac = v.terms.filter(t => t.nu < 0), sum = ts => ts.reduce((a, t) => a + Math.abs(t.nS), 0);
    const line = ts => ts.map(t => `${coef(t.nu) || '1'} × ${shownS(t.e)}`).join(' + ');
    $('m72r').innerHTML = `<div class="gb-read"><p class="gb-p"><span class="lab">Products</span><b>${esc(line(prod))} = ${sum(prod).toFixed(3).replace(/\.?0+$/, '')} J/K</b></p>
      <p class="gb-p"><span class="lab">Reactants</span><b>${esc(line(reac))} = ${sum(reac).toFixed(3).replace(/\.?0+$/, '')} J/K</b></p>
      <p class="gb-p"><span class="lab">ΔS° (products − reactants)</span><b>${num(v.dS, v.dp)} J/(mol·K)</b><small>quoted to ${v.dp} decimal place${v.dp === 1 ? '' : 's'}; per mole of reaction as written</small></p></div>`;
    putTable($('m72d'), dataTable('The sum as a table', ['Species', 'Coefficient', 'S° (J/(mol·K))', 'Coefficient × S°', 'Source record'],
      v.terms.map(t => [disp(t.e), (t.nu < 0 ? '−' : '+') + (coef(t.nu) || '1'), shownS(t.e), (t.nS < 0 ? '−' : '+') + Math.abs(t.nS).toFixed(3).replace(/\.?0+$/, ''), t.e.source.location])));
  };
  const reset = () => { revealed = false; draw(); predict(); };
  const wire = () => {
    $('m72rx').innerHTML = chips('m72x', REACTIONS.map(x => x.label), ri, 'Reaction');
    onChips(host, 'm72x', i => { ri = i; reset(); });
    $('m72sc').innerHTML = chips('m72s', ['As written', 'Doubled'], si, 'Scale the equation');
    onChips(host, 'm72s', i => { si = i; reset(); });
  };
  $('m72rev').addEventListener('click', () => { rev = !rev; reset(); });
  wire(); draw(); predict();
}

// ---------------------------------------------------------------------------------------------------------------------
// ΔG(T) mode (lesson 7.4). ΔG°(T) ≈ ΔH°(298.15 K) − TΔS°(298.15 K): ΔH° and ΔS° are held at their register values.
// The plotted range is an instructional window of 298.15 ± 100 K (a teaching convention, not a validated accuracy range),
// clipped where the book has a sourced phase boundary: liquid water exists at 1 bar from the triple point to the 1-bar
// boiling point of the IAPWS equation (273.16–372.756 K). Where no boundary is sourced, the assumed phase is named and the
// window is not claimed to be physically validated.
export const T_REF = 298.15;
export const WINDOW = [198.15, 398.15];   // T_REF ± 100 K, written exactly
export const WATER_LIQUID = [273.16, 372.756];   // K at 1 bar: IAPWS SR1-86 triple point and 1-bar boiling point (src/mixtures.js)
/** The plotted temperature range for a reaction, and notes on phases the book cannot source. */
export function domainOf(rx) {
  let [lo, hi] = WINDOW; const notes = [];
  if (rx.some(s => s.id === 'H2O(l)')) { lo = Math.max(lo, WATER_LIQUID[0]); hi = Math.min(hi, WATER_LIQUID[1]); notes.push('Liquid water at 1 bar: limited to 273.16–372.756 K (IAPWS).'); }
  const unsourced = [...new Set(rx.map(s => s.id).filter(id => id !== 'H2O(l)' && species(id).state !== 'g'))];
  if (unsourced.length) notes.push(`No sourced phase boundary for ${unsourced.map(id => disp(species(id))).join(', ')} in this book: the phase written is assumed across the range, which is not a claim that it is stable there.`);
  return { lo, hi, notes };
}
const r2 = (...t) => t.map(([id, nu]) => ({ id, nu }));
/** Reactions for the ΔG(T) mode, from register ids only. */
export const G_REACTIONS = [
  { id: 'o3', label: 'Ozone from oxygen', rx: r2(['O2(g)', -3], ['O3(g)', 2]) },
  { id: 'nh3', label: 'Ammonia forming', rx: r2(['N2(g)', -1], ['H2(g)', -3], ['NH3(g)', 2]) },
  { id: 'nh4cl', label: 'Ammonium chloride decomposing', rx: r2(['NH4Cl(s)', -1], ['NH3(g)', 1], ['HCl(g)', 1]) },
  { id: 'n2o4', label: 'N₂O₄ dissociating', rx: r2(['N2O4(g)', -1], ['NO2(g)', 2]) },
  { id: 'vap', label: 'Water to 1-bar vapor', rx: r2(['H2O(l)', -1], ['H2O(g)', 1]) },
  { id: 'br2', label: 'Bromine to 1-bar vapor', rx: r2(['Br2(l)', -1], ['Br2(g)', 1]) },
  { id: 'feco', label: 'Iron oxide with CO', rx: r2(['Fe2O3(s)', -1], ['CO(g)', -3], ['Fe(s)', 2], ['CO2(g)', 3]) },
  { id: 'co', label: 'Carbon monoxide burning', rx: r2(['CO(g)', -2], ['O2(g)', -1], ['CO2(g)', 2]) },
];
const CASE_TEXT = { all: 'ΔH° < 0 and ΔS° > 0: ΔG° is negative at every temperature in the model', none: 'ΔH° > 0 and ΔS° < 0: ΔG° is positive at every temperature in the model', low: 'both negative: favored below the crossover', high: 'both positive: favored above the crossover', boundary: 'ΔH° or ΔS° is zero' };
/** Everything the ΔG(T) mode shows for one reaction at temperature T (kelvins). */
export function gibbsAt(rx, T) {
  const H = dHrxn(rx), S = dSrxn(rx), d = domainOf(rx), Tc = crossoverT(H, S);
  const inRange = Tc !== null && Tc >= d.lo && Tc <= d.hi;
  return { H, S, G: dGofT(H, S, T), G298: { formation: dGrxn(rx), fromHS: dGofT(H, S, T_REF) }, case: signCase(H, S), caseText: CASE_TEXT[signCase(H, S)],
    Tc, crossover: Tc === null ? 'none' : inRange ? 'plotted' : 'outside', domain: d };
}
/** The plotted points: n + 1 evenly spaced temperatures across the reaction's range, with ΔG° at each. */
export function gibbsPoints(rx, n = 20) {
  const H = dHrxn(rx), S = dSrxn(rx), { lo, hi } = domainOf(rx);
  return Array.from({ length: n + 1 }, (_, i) => { const T = lo + (hi - lo) * i / n; return { T, G: dGofT(H, S, T) }; });
}
const kj = (x, dp = 2) => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(dp);

function mountGibbs(host) {
  let ri = 2, T = T_REF, revealed = false;
  const $ = shell(host, { label: 'Gibbs energy against temperature', title: 'ΔG° against temperature',
    sub: 'Choose a reaction and a temperature, predict the sign of ΔG°, then reveal ΔH°, ΔS°, ΔG° and the line across the model’s range.',
    body: `<div id="m74rx"></div>
      <div class="ctrl">${slider('m74t', 'temperature (K)', WINDOW[0], WINDOW[1], 1, T)}</div>
      <p id="m74eq" class="m53-w"></p>
      <div id="m74p" class="m53-w" aria-live="polite"></div>
      <div id="m74r" aria-live="polite"></div>
      <div class="scroll fig-scroll"><svg id="m74g" viewBox="0 0 520 280" role="img" aria-labelledby="m74gt"><title id="m74gt">ΔG° against temperature</title><g id="m74gg" ${SVGT}></g></svg></div>
      <div id="m74d"></div>
      <div class="pick"><button type="button" class="btn2 ghost" id="m74reset">Reset</button></div>
      ${dataTable('The four cases', ['ΔH°', 'ΔS°', 'With ΔH° and ΔS° held constant'], [['negative', 'positive', 'ΔG° < 0 at every temperature in the model'], ['positive', 'negative', 'ΔG° > 0 at every temperature in the model'], ['negative', 'negative', 'favored below the crossover'], ['positive', 'positive', 'favored above the crossover']])}
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>ΔG°(T) = ΔH° − TΔS° with ΔH° and ΔS° held at their 298.15 K values from the book’s register (NASA CEA, rounded to 0.01; gases at 1 bar). Both really change with temperature, so values away from 298.15 K are estimates.</li>
        <li>The temperature range is 198.15–398.15 K, a teaching window of 100 K either side of the data, not a validated accuracy range. Reactions with liquid water are limited to 273.16–372.756 K, where water is liquid at 1 bar (IAPWS). Other condensed phases have no sourced boundary in this book; the phase written is assumed, not shown to be stable.</li>
        <li>A crossover is drawn only inside the plotted range and is an estimate from constant properties, not a measured transition. Outside the range it is reported in words only. “Every temperature” describes the model, not real phase stability.</li>
        <li>All values are standard values (every species at 1 bar or pure); a real mixture has its own ΔG (lesson 7.6). Every value comes from one source, NASA CEA; values from other tables differ slightly.</li></ul></details>` });

  const cur = () => G_REACTIONS[ri].rx;
  const clampT = () => { const d = domainOf(cur()); T = Math.min(d.hi, Math.max(d.lo, T)); const s = $('m74t'); s.min = String(d.lo); s.max = String(d.hi); s.value = String(T); };
  const predict = () => {
    if (revealed) { $('m74p').innerHTML = ''; return; }
    $('m74p').innerHTML = `<p><b>Predict first.</b> At ${T.toFixed(2)} K, will ΔG° be negative (favored) or positive (not favored)?</p>
      <div class="chips" role="group" aria-label="Your prediction"><button type="button" data-p74="neg">Negative</button><button type="button" data-p74="pos">Positive</button><button type="button" data-p74="skip">Show me without predicting</button></div>`;
    host.querySelectorAll('[data-p74]').forEach(b => b.addEventListener('click', () => {
      const g = gibbsAt(cur(), T), right = g.G < 0 ? 'neg' : 'pos', c = b.dataset.p74;
      revealed = true; draw();
      $('m74p').innerHTML = `<p>${c === 'skip' ? '' : c === right ? '<b>Right.</b> ' : '<b>Not quite.</b> '}ΔG° = ΔH° − TΔS° = ${kj(g.H, 3)} − ${T.toFixed(2)} × (${kj(g.S / 1000, 5)}) = ${kj(g.G)} kJ/mol at ${T.toFixed(2)} K.</p>`;
    }));
  };
  const X = (t, d) => 60 + (t - d.lo) / (d.hi - d.lo) * 440;
  const drawGraph = (g, pts) => {
    const d = g.domain, gs = pts.map(p => p.G), top = Math.max(0, ...gs), bot = Math.min(0, ...gs), span = (top - bot) || 1, Y = v => 250 - (v - bot) / span * 220;
    let s = `<path d="M60 30V250H500" fill="none" stroke="currentColor"/><path d="M60 ${Y(0).toFixed(1)}H500" stroke="currentColor" stroke-dasharray="4 3"/><text x="496" y="${(Y(0) - 4).toFixed(1)}" text-anchor="end" font-size="10">ΔG° = 0</text>`;
    for (const t of [d.lo, (d.lo + d.hi) / 2, d.hi]) s += `<path d="M${X(t, d).toFixed(1)} 250v5" stroke="currentColor"/><text x="${X(t, d).toFixed(1)}" y="268" text-anchor="middle" font-size="10">${t.toFixed(0)}</text>`;
    s += `<text x="280" y="279" text-anchor="middle" font-size="11">temperature (K)</text><text x="14" y="140" font-size="11" transform="rotate(-90 14 140)" text-anchor="middle">ΔG° (kJ/mol)</text>`;
    s += `<text x="56" y="${Y(top) + 4}" text-anchor="end" font-size="10">${kj(top, 1)}</text><text x="56" y="${Y(bot) + 4}" text-anchor="end" font-size="10">${kj(bot, 1)}</text>`;
    if (revealed) {
      s += `<path d="M${pts.map(p => `${X(p.T, d).toFixed(1)} ${Y(p.G).toFixed(1)}`).join('L')}" fill="none" stroke="var(--part)" stroke-width="2.2"/>`;
      if (g.crossover === 'plotted') s += `<circle cx="${X(g.Tc, d).toFixed(1)}" cy="${Y(0).toFixed(1)}" r="5" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="${X(g.Tc, d).toFixed(1)}" y="${(Y(0) + 16).toFixed(1)}" text-anchor="middle" font-size="10">T* ≈ ${g.Tc.toFixed(1)} K (estimate)</text>`;
      s += `<path d="M${X(T, d).toFixed(1)} 30V250" stroke="currentColor" stroke-width="0.8"/><circle cx="${X(T, d).toFixed(1)}" cy="${Y(g.G).toFixed(1)}" r="4" fill="var(--part)"/>`;
      if (d.lo <= T_REF && T_REF <= d.hi) s += `<text x="${X(T_REF, d).toFixed(1)}" y="42" text-anchor="middle" font-size="10">298.15 K (data)</text>`;
    }
    $('m74gg').innerHTML = s;
    $('m74g').setAttribute('aria-label', revealed ? `Straight line of ΔG° against temperature from ${d.lo.toFixed(2)} K (${kj(pts[0].G)} kJ/mol) to ${d.hi.toFixed(2)} K (${kj(pts.at(-1).G)} kJ/mol). ${g.crossover === 'plotted' ? `It crosses zero at about ${g.Tc.toFixed(1)} K, an estimate.` : 'No crossover is drawn.'}` : 'Graph hidden until you predict.');
  };
  const draw = () => {
    const rx = cur(), g = gibbsAt(rx, T), pts = gibbsPoints(rx);
    $('m74eq').textContent = equation(rx);
    $('m74to').textContent = `${T.toFixed(2)} K (${(T - 273.15).toFixed(2).replace('-', '−')} °C)`;
    drawGraph(g, pts);
    if (!revealed) { $('m74r').innerHTML = ''; $('m74d').innerHTML = ''; return; }
    const tStar = g.crossover === 'none' ? 'no crossover at any positive temperature' : g.crossover === 'plotted' ? `T* = ΔH°/ΔS° ≈ ${g.Tc.toFixed(1)} K, inside the plotted range: an estimate, not a measured transition` : `T* = ΔH°/ΔS° ≈ ${g.Tc.toFixed(1)} K lies outside the plotted range: a constant-property extrapolation, not drawn`;
    $('m74r').innerHTML = `<div class="gb-read"><p class="gb-p"><span class="lab">ΔH° and ΔS° (298.15 K)</span><b>${kj(g.H, 3)} kJ/mol; ${kj(g.S, 3)} J/(mol·K)</b><small>${esc(g.caseText)}</small></p>
      <p class="gb-p"><span class="lab">ΔG° at ${T.toFixed(2)} K</span><b>${kj(g.G)} kJ/mol</b><small>${g.G < 0 ? 'negative: favored with every species in its standard state' : 'positive: not favored; the reverse is'}${Math.abs(T - T_REF) > 1e-9 ? '; estimate with ΔH° and ΔS° held constant' : ''}</small></p>
      <p class="gb-p"><span class="lab">Crossover</span><b>${esc(tStar)}</b></p>
      <p class="gb-p"><span class="lab">Two routes at 298.15 K</span><b>${kj(g.G298.formation)} kJ/mol from ΔfG°; ${kj(g.G298.fromHS)} kJ/mol from ΔH° − TΔS°</b><small>the difference is rounding in the published values; neither is averaged</small></p>
      ${g.domain.notes.map(n => `<p class="aside">${esc(n)}</p>`).join('')}</div>`;
    putTable($('m74d'), dataTable('The line as a table', ['T (K)', 'ΔG° (kJ/mol)'], pts.map(p => [p.T.toFixed(2), kj(p.G)])));
  };
  const wire = () => {
    $('m74rx').innerHTML = chips('m74x', G_REACTIONS.map(x => x.label), ri, 'Reaction');
    onChips(host, 'm74x', i => { ri = i; revealed = false; clampT(); draw(); predict(); });
  };
  $('m74t').addEventListener('input', e => { T = Number(e.target.value); clampT(); draw(); if (!revealed) predict(); });
  $('m74reset').addEventListener('click', () => { T = T_REF; revealed = false; clampT(); draw(); predict(); });
  wire(); clampT(); draw(); predict();
}

// ---------------------------------------------------------------------------------------------------------------------
// Lesson 7.6, mode 1: K against temperature (M7.2 K(T)). One route throughout: ln K(T) = −ΔH°/(RT) + ΔS°/R with the
// 298.15 K register values held constant (route 2). The formation-value route (ΔG° from ΔfG°) is shown beside it at
// 298.15 K only. K is dimensionless on the 1-bar basis; Kc = K/(R_LBAR·T·c°/p°)^Δn is shown when Δn ≠ 0.
const R_LBAR_ = R_SI / 100;
export const K_REACTIONS = [
  { id: 'n2o4', label: 'N₂O₄ dissociating', rx: r2(['N2O4(g)', -1], ['NO2(g)', 2]) },
  { id: 'wgs', label: 'Water–gas shift', rx: r2(['CO(g)', -1], ['H2O(g)', -1], ['CO2(g)', 1], ['H2(g)', 1]) },
  { id: 'nh3', label: 'Ammonia forming', rx: r2(['N2(g)', -1], ['H2(g)', -3], ['NH3(g)', 2]) },
  { id: 'so3', label: 'Sulfur trioxide forming', rx: r2(['SO2(g)', -2], ['O2(g)', -1], ['SO3(g)', 2]) },
  { id: 'vap', label: 'Water to 1-bar vapor', rx: r2(['H2O(l)', -1], ['H2O(g)', 1]) },
  { id: 'nh4cl', label: 'Ammonium chloride decomposing', rx: r2(['NH4Cl(s)', -1], ['NH3(g)', 1], ['HCl(g)', 1]) },
  { id: 'no', label: 'Nitrogen monoxide forming', rx: r2(['N2(g)', -1], ['O2(g)', -1], ['NO(g)', 2]) },
];
/** K(T) by route 2, with the 298.15 K formation-value route alongside, and Kc when the moles of gas change. */
export function kAt(rx, T) {
  const H = dHrxn(rx), S = dSrxn(rx), dn = dnGas(rx), ln = -H * 1000 / (R_SI * T) + S / R_SI, lg = ln / Math.LN10;
  const lnf = -dGrxn(rx) * 1000 / (R_SI * T_REF);
  return { H, S, G: dGofT(H, S, T), ln, log10: lg, dn, log10c: dn === 0 ? lg : lg - dn * Math.log10(R_LBAR_ * T), route1At298: { ln: lnf, log10: lnf / Math.LN10 },
    Tc: crossoverT(H, S), domain: domainOf(rx) };
}
export function kPoints(rx, n = 20) {
  const { lo, hi } = domainOf(rx);
  return Array.from({ length: n + 1 }, (_, i) => { const T = lo + (hi - lo) * i / n; return { T, log10: kAt(rx, T).log10 }; });
}
/** A positive number from its base-10 logarithm, as text, without overflow. */
export function sciFromLog(lg, sf = 3) {
  let e = Math.floor(lg), m = 10 ** (lg - e);
  if (Number(m.toPrecision(sf)) >= 10) { m /= 10; e += 1; }
  return e === 0 ? m.toPrecision(sf) : `${m.toPrecision(sf)} × 10${String(e).replace('-', '⁻').replace(/\d/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c])}`;
}

// Lesson 7.6, mode 2: Gibbs energy against extent (M7.4 G(ξ)) for N₂O₄(g) ⇌ 2NO₂(g) at 298.15 K and a fixed total
// pressure, ideal gases. G(ξ) = Σ nᵢ[μᵢ° + RT ln(yᵢ p/p°)] with μᵢ° = ΔfG°ᵢ (a reference offset common to every ξ).
// nᵢ ln yᵢ → 0 as nᵢ → 0, so G is finite at the ends; the slope dG/dξ = ΔG° + RT ln Q diverges there and is returned as
// ±Infinity, never computed from ln 0.
export const PRESSURES = [0.1, 1, 10];   // bar
export const STARTS = [{ label: '1 mol N₂O₄', n1: 1, n2: 0 }, { label: '2 mol NO₂', n1: 0, n2: 2 }, { label: '0.5 mol N₂O₄ and 1 mol NO₂', n1: 0.5, n2: 1 }];
const MU1 = () => species('N2O4(g)').dfG, MU2 = () => species('NO2(g)').dfG;
const xlx = x => (x > 0 ? x * Math.log(x) : 0);
export const xiLimits = s => ({ lo: -s.n2 / 2, hi: s.n1 });
export function amounts(s, xi) { const n1 = s.n1 - xi, n2 = s.n2 + 2 * xi; return { n1: Math.max(0, n1), n2: Math.max(0, n2), n: Math.max(0, n1) + Math.max(0, n2) }; }
/** G in kJ (relative to the elements' reference) at extent ξ, total pressure p (bar), T = 298.15 K. */
export function gibbs(s, xi, p, T = T_REF) {
  const { n1, n2, n } = amounts(s, xi), RT = R_SI * T / 1000;
  return n1 * MU1() + n2 * MU2() + RT * (xlx(n1) + xlx(n2) - xlx(n) + n * Math.log(p));
}
/** dG/dξ = ΔG = ΔG° + RT ln Q (kJ/mol); ±Infinity at an end where a species is absent. */
export function slope(s, xi, p, T = T_REF) {
  const { n1, n2, n } = amounts(s, xi), dG0 = 2 * MU2() - MU1(), RT = R_SI * T / 1000;
  if (n2 === 0 && n1 > 0) return -Infinity;
  if (n1 === 0 && n2 > 0) return Infinity;
  return dG0 + RT * (2 * Math.log(n2 / n) - Math.log(n1 / n) + Math.log(p));
}
/** Equilibrium extent by bisection on the slope, which increases monotonically from −∞ to +∞ across the limits. */
export function xiEq(s, p, T = T_REF) {
  let { lo, hi } = xiLimits(s);
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (slope(s, m, p, T) < 0) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
export const quotientAt = (s, xi, p) => { const { n1, n2, n } = amounts(s, xi); return n1 > 0 ? (n2 / n) ** 2 / (n1 / n) * p : Infinity; };
export const kN2O4 = (T = T_REF) => Math.exp(-(2 * MU2() - MU1()) * 1000 / (R_SI * T));
export function gibbsPointsXi(s, p, n = 40) { const { lo, hi } = xiLimits(s); return Array.from({ length: n + 1 }, (_, i) => { const xi = lo + (hi - lo) * i / n; return { xi, G: gibbs(s, xi, p) }; }); }

function mountEquilibrium(host) {
  let mode = 0, ri = 0, T = T_REF, revealed = false, si = 0, pi = 1, xi = 0;
  const $ = shell(host, { label: 'Gibbs energy and equilibrium constants', title: 'ΔG°, K and the minimum of G',
    sub: 'Mode 1: how K changes with temperature. Mode 2: how the Gibbs energy of a mixture changes as the reaction proceeds.',
    body: `<div id="m76mode"></div>
      <div id="m76k">
        <div id="m76rx"></div>
        <div class="ctrl">${slider('m76t', 'temperature (K)', WINDOW[0], WINDOW[1], 1, T)}</div>
        <p id="m76eq" class="m53-w"></p>
      </div>
      <div id="m76x" hidden>
        <div id="m76st"></div><div id="m76pr"></div>
        <div class="ctrl">${slider('m76xi', 'extent of reaction ξ (mol)', -1, 1, 0.005, 0)}</div>
      </div>
      <div id="m76p" class="m53-w" aria-live="polite"></div>
      <div class="scroll fig-scroll"><svg id="m76g" viewBox="0 0 520 280" role="img" aria-labelledby="m76gt"><title id="m76gt">Equilibrium graph</title><g id="m76gg" ${SVGT}></g></svg></div>
      <div id="m76r" aria-live="polite"></div>
      <div id="m76d"></div>
      <div class="pick"><button type="button" class="btn2 ghost" id="m76reset">Reset</button></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>Values from the book’s register (NASA CEA; 298.15 K, gases at 1 bar). K and Q are dimensionless: each gas pressure is divided by 1 bar. Kc uses R = 0.083145 L·bar/(mol·K) and 1 mol/L.</li>
        <li>K against temperature: ln K = −ΔH°/(RT) + ΔS°/R with ΔH° and ΔS° held at their 298.15 K values (one route for the whole line), inside the same teaching window as lesson 7.4 (198.15–398.15 K; liquid water 273.16–372.756 K). The formation-value route is shown at 298.15 K only; the two differ slightly through table rounding. Values away from 298.15 K are estimates; a K = 1 point outside the plotted range is reported in words, not drawn.</li>
        <li>Gibbs energy against extent: N₂O₄ and NO₂ as ideal gases at 298.15 K and a fixed total pressure (10 bar is still treated as ideal, an approximation). G is measured from the elements’ reference, an offset that does not move the minimum. At an end where a gas is absent, G is finite but its slope is infinitely steep.</li></ul></details>` });

  const curK = () => K_REACTIONS[ri].rx, curS = () => STARTS[si], curP = () => PRESSURES[pi];
  const clampT = () => { const d = domainOf(curK()); T = Math.min(d.hi, Math.max(d.lo, T)); const s = $('m76t'); s.min = String(d.lo); s.max = String(d.hi); s.value = String(T); };
  const setXi = () => { const { lo, hi } = xiLimits(curS()); xi = Math.min(hi, Math.max(lo, xi)); const s = $('m76xi'); s.min = String(lo); s.max = String(hi); s.step = String((hi - lo) / 200); s.value = String(xi); };
  const predict = () => {
    if (revealed) { $('m76p').innerHTML = ''; return; }
    const q = mode === 0 ? `At ${T.toFixed(2)} K, is K greater or less than 1?` : `At ξ = ${xi.toFixed(3)} mol, will the mixture react forward (ξ increases) or in reverse?`;
    const o = mode === 0 ? [['gt', 'K > 1'], ['lt', 'K < 1']] : [['f', 'Forward'], ['r', 'Reverse']];
    $('m76p').innerHTML = `<p><b>Predict first.</b> ${q}</p><div class="chips" role="group" aria-label="Your prediction">${o.map(([k, l]) => `<button type="button" data-p76="${k}">${l}</button>`).join('')}<button type="button" data-p76="skip">Show me without predicting</button></div>`;
    host.querySelectorAll('[data-p76]').forEach(b => b.addEventListener('click', () => {
      const c = b.dataset.p76; let right, msg;
      if (mode === 0) { const k = kAt(curK(), T); right = k.log10 > 0 ? 'gt' : 'lt'; msg = `log₁₀K = ${k.log10.toFixed(2).replace('-', '−')} at ${T.toFixed(2)} K: ΔG° is ${k.G < 0 ? 'negative' : 'positive'}.`; }
      else { const sl = slope(curS(), xi, curP()); right = sl < 0 ? 'f' : 'r'; msg = `The slope dG/dξ = ΔG is ${Number.isFinite(sl) ? `${sl.toFixed(2).replace('-', '−')} kJ/mol` : sl < 0 ? '−∞ (a product is absent)' : '+∞ (a reactant is absent)'}: G ${sl < 0 ? 'falls as ξ increases, so the reaction goes forward' : 'rises as ξ increases, so the reaction goes in reverse'}.`; }
      revealed = true; draw();
      $('m76p').innerHTML = `<p>${c === 'skip' ? '' : c === right ? '<b>Right.</b> ' : '<b>Not quite.</b> '}${msg}</p>`;
    }));
  };
  const axes = (xl, yl) => `<path d="M60 30V250H500" fill="none" stroke="currentColor"/><text x="280" y="276" text-anchor="middle" font-size="11">${xl}</text><text x="14" y="140" font-size="11" transform="rotate(-90 14 140)" text-anchor="middle">${yl}</text>`;
  const drawK = () => {
    const rx = curK(), k = kAt(rx, T), pts = kPoints(rx), d = k.domain, ys = pts.map(p => p.log10), top = Math.max(0, ...ys), bot = Math.min(0, ...ys), span = (top - bot) || 1;
    const X = t => 60 + (t - d.lo) / (d.hi - d.lo) * 440, Y = v => 250 - (v - bot) / span * 220;
    let g = axes('temperature (K)', 'log₁₀K (dimensionless)') + `<path d="M60 ${Y(0).toFixed(1)}H500" stroke="currentColor" stroke-dasharray="4 3"/><text x="496" y="${(Y(0) - 4).toFixed(1)}" text-anchor="end" font-size="10">K = 1</text>`;
    for (const t of [d.lo, (d.lo + d.hi) / 2, d.hi]) g += `<text x="${X(t).toFixed(1)}" y="264" text-anchor="middle" font-size="10">${t.toFixed(0)}</text>`;
    g += `<text x="56" y="${Y(top) + 4}" text-anchor="end" font-size="10">${top.toFixed(1).replace('-', '−')}</text><text x="56" y="${Y(bot) + 4}" text-anchor="end" font-size="10">${bot.toFixed(1).replace('-', '−')}</text>`;
    const inRange = k.Tc !== null && k.Tc >= d.lo && k.Tc <= d.hi;
    if (revealed) {
      g += `<path d="M${pts.map(p => `${X(p.T).toFixed(1)} ${Y(p.log10).toFixed(1)}`).join('L')}" fill="none" stroke="var(--part)" stroke-width="2.2"/><circle cx="${X(T).toFixed(1)}" cy="${Y(k.log10).toFixed(1)}" r="4" fill="var(--part)"/>`;
      if (inRange) g += `<circle cx="${X(k.Tc).toFixed(1)}" cy="${Y(0).toFixed(1)}" r="5" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="${X(k.Tc).toFixed(1)}" y="${(Y(0) + 16).toFixed(1)}" text-anchor="middle" font-size="10">K = 1 near ${k.Tc.toFixed(1)} K (estimate)</text>`;
    }
    $('m76gg').innerHTML = g;
    $('m76g').setAttribute('aria-label', revealed ? `log₁₀K against temperature, a curve from ${d.lo.toFixed(2)} K (${pts[0].log10.toFixed(2).replace('-', '−')}) to ${d.hi.toFixed(2)} K (${pts.at(-1).log10.toFixed(2).replace('-', '−')}).${inRange ? ` K = 1 near ${k.Tc.toFixed(1)} K, an estimate.` : ''}` : 'Graph hidden until you predict.');
    $('m76eq').textContent = equation(rx);
    if (!revealed) { $('m76r').innerHTML = ''; $('m76d').innerHTML = ''; return; }
    const k1 = k.Tc === null ? 'no temperature gives K = 1 (ΔH° and ΔS° have opposite signs)' : inRange ? `K = 1 near ${k.Tc.toFixed(1)} K, inside the plotted range: an estimate` : `K = 1 would need about ${k.Tc.toFixed(0)} K, outside the plotted range: a constant-property extrapolation, not drawn`;
    $('m76r').innerHTML = `<div class="gb-read"><p class="gb-p"><span class="lab">At ${T.toFixed(2)} K (ΔH°, ΔS° held at 298.15 K values)</span><b>K = ${sciFromLog(k.log10)}</b><small>ΔH° ${kj(k.H, 3)} kJ/mol, ΔS° ${kj(k.S, 3)} J/(mol·K), ΔG° ${kj(k.G)} kJ/mol; ln K ${k.ln.toFixed(3).replace('-', '−')}, log₁₀K ${k.log10.toFixed(3).replace('-', '−')}; dimensionless, gases relative to 1 bar</small></p>
      ${k.dn !== 0 ? `<p class="gb-p"><span class="lab">Kc (1 mol/L basis, Δn = ${k.dn > 0 ? '+' : '−'}${Math.abs(k.dn)})</span><b>${sciFromLog(k.log10c)}</b><small>K divided by (RT c°/p°) raised to the power Δn, with R = 0.083145 L·bar/(mol·K); also dimensionless</small></p>` : '<p class="gb-p"><span class="lab">Kc</span><b>equal to K</b><small>Δn = 0</small></p>'}
      <p class="gb-p"><span class="lab">At 298.15 K by the formation-value route</span><b>K = ${sciFromLog(k.route1At298.log10)}</b><small>from ΔfG°; the line uses ΔH° − TΔS° throughout, which gives ${sciFromLog(kAt(rx, T_REF).log10)} at 298.15 K; the difference is table rounding</small></p>
      <p class="gb-p"><span class="lab">K = 1</span><b>${esc(k1)}</b></p>${k.domain.notes.map(n => `<p class="aside">${esc(n)}</p>`).join('')}</div>`;
    putTable($('m76d'), dataTable('The line as a table', ['T (K)', 'log₁₀K'], pts.map(p => [p.T.toFixed(2), p.log10.toFixed(3).replace('-', '−')])));
  };
  const drawX = () => {
    const s = curS(), p = curP(), pts = gibbsPointsXi(s, p), { lo, hi } = xiLimits(s), xe = xiEq(s, p), Ge = gibbs(s, xe, p);
    const gs = pts.map(q => q.G), top = Math.max(...gs), bot = Math.min(...gs, Ge), span = (top - bot) || 1, X = v => 60 + (v - lo) / (hi - lo) * 440, Y = v => 250 - (v - bot) / span * 220;
    let g = axes('extent of reaction ξ (mol)', 'G, relative (kJ)');
    for (const v of [lo, (lo + hi) / 2, hi]) g += `<text x="${X(v).toFixed(1)}" y="264" text-anchor="middle" font-size="10">${v.toFixed(2).replace('-', '−')}</text>`;
    g += `<text x="56" y="${Y(top) + 4}" text-anchor="end" font-size="10">${top.toFixed(1).replace('-', '−')}</text><text x="56" y="${Y(bot) + 4}" text-anchor="end" font-size="10">${bot.toFixed(1).replace('-', '−')}</text>`;
    const sl = slope(s, xi, p);
    if (revealed) {
      g += `<path d="M${pts.map(q => `${X(q.xi).toFixed(1)} ${Y(q.G).toFixed(1)}`).join('L')}" fill="none" stroke="var(--part)" stroke-width="2.2"/>`;
      g += `<path d="M${X(xe).toFixed(1)} 30V250" stroke="currentColor" stroke-dasharray="4 3" stroke-width="0.8"/><rect x="${(X(xe) - 4).toFixed(1)}" y="${(Y(Ge) - 4).toFixed(1)}" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="${(X(xe) + 8).toFixed(1)}" y="${(Y(Ge) - 10).toFixed(1)}" text-anchor="start" font-size="10">minimum: ξ = ${xe.toFixed(3)}, Q = K</text>`;
      g += `<circle cx="${X(xi).toFixed(1)}" cy="${Y(gibbs(s, xi, p)).toFixed(1)}" r="4" fill="var(--part)"/>`;
    }
    $('m76gg').innerHTML = g;
    $('m76g').setAttribute('aria-label', revealed ? `G against extent from ξ = ${lo.toFixed(2)} to ${hi.toFixed(2)} at ${p} bar: a curve with its minimum at ξ = ${xe.toFixed(3)}, where Q = K.` : 'Graph hidden until you predict.');
    $('m76xio').textContent = `${xi.toFixed(3)} mol`;
    if (!revealed) { $('m76r').innerHTML = ''; $('m76d').innerHTML = ''; return; }
    const a = amounts(s, xi), Q = quotientAt(s, xi, p), K = kN2O4();
    const slT = Number.isFinite(sl) ? `${sl.toFixed(3).replace('-', '−')} kJ/mol` : sl < 0 ? '−∞ (NO₂ absent: some forward reaction must occur)' : '+∞ (N₂O₄ absent: some reverse reaction must occur)';
    $('m76r').innerHTML = `<div class="gb-read"><p class="gb-p"><span class="lab">At ξ = ${xi.toFixed(3)} mol, ${p} bar</span><b>slope dG/dξ = ΔG = ${esc(slT)}</b><small>n(N₂O₄) ${a.n1.toFixed(3)}, n(NO₂) ${a.n2.toFixed(3)} mol; y(N₂O₄) ${a.n ? (a.n1 / a.n).toFixed(3) : '—'}, y(NO₂) ${a.n ? (a.n2 / a.n).toFixed(3) : '—'}; Q = ${Number.isFinite(Q) ? (Q > 0 ? sciFromLog(Math.log10(Q)) : '0') : '∞'}</small></p>
      <p class="gb-p"><span class="lab">Equilibrium (minimum of G)</span><b>ξ = ${xe.toFixed(3)} mol, where Q = K = ${sciFromLog(Math.log10(K))}</b><small>found by setting the slope to zero; the plotted minimum is not read from the screen</small></p></div>`;
    putTable($('m76d'), dataTable('The curve as a table', ['ξ (mol)', 'G, relative (kJ)'], pts.map(q => [q.xi.toFixed(3).replace('-', '−'), q.G.toFixed(3)])));
  };
  const draw = () => { $('m76k').hidden = mode !== 0; $('m76x').hidden = mode !== 1; $('m76to').textContent = `${T.toFixed(2)} K`; if (mode === 0) drawK(); else drawX(); };
  const wire = () => {
    $('m76mode').innerHTML = chips('m76m', ['K against temperature', 'G against extent'], mode, 'Mode');
    onChips(host, 'm76m', i => { mode = i; revealed = false; wire(); draw(); predict(); });
    $('m76rx').innerHTML = chips('m76r_', K_REACTIONS.map(x => x.label), ri, 'Reaction');
    onChips(host, 'm76r_', i => { ri = i; revealed = false; clampT(); draw(); predict(); });
    $('m76st').innerHTML = chips('m76s', STARTS.map(x => `Start: ${x.label}`), si, 'Starting mixture');
    onChips(host, 'm76s', i => { si = i; xi = 0; revealed = false; setXi(); draw(); predict(); });
    $('m76pr').innerHTML = chips('m76q', PRESSURES.map(x => `${x} bar`), pi, 'Total pressure');
    onChips(host, 'm76q', i => { pi = i; revealed = false; draw(); predict(); });
  };
  $('m76t').addEventListener('input', e => { T = Number(e.target.value); clampT(); revealed = false; draw(); predict(); });
  $('m76xi').addEventListener('input', e => { xi = Number(e.target.value); revealed = false; draw(); predict(); });
  $('m76reset').addEventListener('click', () => { ri = 0; T = T_REF; si = 0; pi = 1; xi = 0; revealed = false; wire(); clampT(); setXi(); draw(); predict(); });
  wire(); clampT(); setXi(); draw(); predict();
}

export default { '7.2': mountTable, '7.4': mountGibbs, '7.6': mountEquilibrium };
