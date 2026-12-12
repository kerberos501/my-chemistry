// M7.1 — the microstate counter (Phase P7-B), mounted for lesson 7.1; and M7.3 — the universe view (Phase P7-C), mounted
// for lesson 7.3, at the end of this file. Two modes: N distinguishable particles in two
// equal halves of a box, and q energy quanta shared between two small Einstein solids. Every count is exact (BigInt
// binomial coefficients from src/thermo.js); probabilities are ratios of those counts. The pure functions below are what
// the tests check against brute-force enumeration; the mount code only draws them.
import { esc, shell, slider, chips, onChips, dataTable, putTable, supn, SVGT } from './model-kit.js';
import { halves, einstein, dHrxn, dSrxn, dSsurr } from './thermo.js';
import { domainOf, equation, T_REF } from './model-u7b.js';

export const N_RANGE = [2, 20];            // particles in the box
export const OSC_RANGE = [1, 6];           // oscillators in each solid
export const Q_RANGE = [1, 12];            // quanta shared between the solids

/** Rows for N particles in two halves: k on the left, W, and its probability (W / 2ᴺ). */
export function halvesRows(N) {
  const { W, total } = halves(N);
  return W.map((w, k) => ({ k, W: w, p: Number(w) / Number(total) }));
}
/** The macrostate(s) with the most microstates, by k. */
export const mostProbable = rows => { const m = rows.reduce((a, r) => (r.W > a ? r.W : a), 0n); return rows.filter(r => r.W === m).map(r => r.k); };

/** Rows for two Einstein solids with nA and nB oscillators sharing q quanta: qA in solid A, W_A, W_B and W_A·W_B. */
export function solidsRows(nA, nB, q) {
  return Array.from({ length: q + 1 }, (_, qA) => { const wA = einstein(nA, qA), wB = einstein(nB, q - qA); return { qA, wA, wB, W: wA * wB }; });
}
/** The total over every split equals the count for one solid of nA + nB oscillators holding all q quanta. */
export const solidsTotal = rows => rows.reduce((a, r) => a + r.W, 0n);

export const fmtP = p => { if (p >= 0.001) return String(Number(p.toPrecision(3))); const [m, e] = p.toExponential(2).split('e'); return `${m} × 10${supn(Number(e))}`; };

function mountMicrostates(host) {
  let mode = 0, N = 4, nA = 3, nB = 3, q = 6, revealed = false;
  const $ = shell(host, { label: 'microstate counter', title: 'Count the ways',
    sub: 'Predict which arrangement has the most microstates, then reveal the exact counts.',
    body: `<div id="m71mode"></div>
      <div id="m71box">
        <div class="ctrl">${slider('m71n', 'number of particles', N_RANGE[0], N_RANGE[1], 1, N)}</div>
      </div>
      <div id="m71sol" hidden>
        <div class="ctrl">${slider('m71a', 'oscillators in solid A', OSC_RANGE[0], OSC_RANGE[1], 1, nA)}</div>
        <div class="ctrl">${slider('m71b', 'oscillators in solid B', OSC_RANGE[0], OSC_RANGE[1], 1, nB)}</div>
        <div class="ctrl">${slider('m71q', 'energy quanta shared', Q_RANGE[0], Q_RANGE[1], 1, q)}</div>
      </div>
      <div id="m71p" class="m53-w" aria-live="polite"></div>
      <div class="scroll fig-scroll"><svg id="m71g" viewBox="0 0 520 260" role="img" aria-labelledby="m71gt"><title id="m71gt">Microstates for each macrostate</title><g id="m71gg" ${SVGT}></g></svg></div>
      <div id="m71r" aria-live="polite"></div>
      <div id="m71d"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>Particles are distinguishable and each is equally likely to be in either half, so every microstate is equally likely. The halves have equal volume.</li>
        <li>Energy comes in equal quanta; each oscillator can hold any whole number of them, and every way of sharing them is equally likely (an Einstein solid). The two solids exchange quanta but nothing else.</li>
        <li>Counts are exact whole numbers. Real samples contain about 10²³ particles, far beyond what can be drawn: the model shows the trend that makes the spread-out arrangement overwhelmingly probable.</li></ul></details>` });

  const rows = () => (mode === 0 ? halvesRows(N) : solidsRows(nA, nB, q));
  const predict = () => {
    if (revealed) { $('m71p').innerHTML = ''; return; }
    const opts = mode === 0 ? [['ends', 'All on one side'], ['even', 'An even split'], ['same', 'Every split equally likely']]
      : [['allA', 'Solid A holds all the energy'], ['shared', 'The energy is shared out between A and B'], ['same', 'Every split equally likely']];
    $('m71p').innerHTML = `<p><b>Predict first.</b> ${mode === 0 ? `With ${N} particles, which macrostate has the most microstates?` : `With ${q} quanta between solid A (${nA} oscillators) and solid B (${nB}), where is the total number of microstates largest?`}</p>
      <div class="chips" role="group" aria-label="Your prediction">${opts.map(([k, t]) => `<button type="button" data-p71="${k}">${esc(t)}</button>`).join('')}<button type="button" data-p71="skip">Show me without predicting</button></div>`;
    host.querySelectorAll('[data-p71]').forEach(b => b.addEventListener('click', () => {
      const c = b.dataset.p71, right = mode === 0 ? 'even' : 'shared';
      revealed = true; draw();
      $('m71p').innerHTML = `<p>${c === 'skip' ? '' : c === right ? '<b>Right.</b> ' : '<b>Not quite.</b> '}${mode === 0 ? 'The even split has the most ways to choose which particles are on the left.' : 'The product W(A) × W(B) is largest when the quanta are shared out; with A holding everything, B has only one way to be empty.'}</p>`;
    }));
  };
  const drawGraph = r => {
    const max = r.reduce((a, x) => (x.W > a ? x.W : a), 0n), n = r.length, w = 450 / n;
    let g = `<path d="M50 20V220H500" fill="none" stroke="currentColor"/>`;
    r.forEach((x, i) => {
      const h = revealed ? 200 * Number(x.W) / Number(max) : 0, lab = mode === 0 ? x.k : x.qA;
      g += `<rect x="${(52 + i * w).toFixed(1)}" y="${(220 - h).toFixed(1)}" width="${Math.max(1, w - 4).toFixed(1)}" height="${h.toFixed(1)}" fill="var(--part)"/>`;
      if (n <= 13 || i % 2 === 0) g += `<text x="${(52 + i * w + (w - 4) / 2).toFixed(1)}" y="236" text-anchor="middle" font-size="10">${lab}</text>`;
    });
    g += `<text x="275" y="254" text-anchor="middle" font-size="11">${mode === 0 ? 'particles in the left half' : 'quanta in solid A'}</text><text x="14" y="120" font-size="11" transform="rotate(-90 14 120)" text-anchor="middle">${revealed ? 'microstates (relative)' : 'predict first'}</text>`;
    $('m71gg').innerHTML = g;
    const best = mode === 0 ? mostProbable(r) : mostProbable(r.map(x => ({ k: x.qA, W: x.W })));
    $('m71g').setAttribute('aria-label', revealed ? `Bar chart: the largest count is ${max} microstates, at ${best.join(' and ')} ${mode === 0 ? 'particles on the left' : 'quanta in solid A'}; the ends have ${r[0].W} and ${r.at(-1).W}.` : 'Bar chart hidden until you predict.');
  };
  const readout = r => {
    if (!revealed) { $('m71r').innerHTML = ''; $('m71d').innerHTML = ''; return; }
    if (mode === 0) {
      const tot = 2n ** BigInt(N), best = mostProbable(r);
      $('m71r').innerHTML = `<div class="gb-read"><p class="gb-p"><span class="lab">Total microstates</span><b>2${supn(N)} = ${tot}</b><small>each particle can be in either half</small></p>
        <p class="gb-p"><span class="lab">Most probable split</span><b>${best.map(k => `${k} left, ${N - k} right`).join(' or ')}</b><small>${r[best[0]].W} microstates, probability ${fmtP(r[best[0]].p)}</small></p>
        <p class="gb-p"><span class="lab">All on the left</span><b>1 microstate</b><small>probability ${fmtP(r[N].p)}</small></p></div>`;
      putTable($('m71d'), dataTable('The counts as a table', ['Left', 'Right', 'Microstates W', 'Probability'], r.map(x => [String(x.k), String(N - x.k), String(x.W), fmtP(x.p)])));
    } else {
      const tot = solidsTotal(r), best = mostProbable(r.map(x => ({ k: x.qA, W: x.W })));
      $('m71r').innerHTML = `<div class="gb-read"><p class="gb-p"><span class="lab">Most probable sharing</span><b>${best.map(k => `A ${k}, B ${q - k}`).join(' or ')}</b><small>${r[best[0]].W} of ${tot} microstates in all</small></p>
        <p class="gb-p"><span class="lab">A holds all ${q} quanta</span><b>${r[q].W} microstates</b><small>B has only one way to hold nothing</small></p></div>`;
      putTable($('m71d'), dataTable('The counts as a table', ['Quanta in A', 'Quanta in B', 'W(A)', 'W(B)', 'W(A) × W(B)'], r.map(x => [String(x.qA), String(q - x.qA), String(x.wA), String(x.wB), String(x.W)])));
    }
  };
  const draw = () => {
    $('m71box').hidden = mode !== 0; $('m71sol').hidden = mode !== 1;
    $('m71no').textContent = `${N} particles`; $('m71ao').textContent = `${nA}`; $('m71bo').textContent = `${nB}`; $('m71qo').textContent = `${q} quanta`;
    const r = rows(); drawGraph(r); readout(r);
  };
  const modes = () => { $('m71mode').innerHTML = chips('m71m', ['Particles in two halves', 'Energy shared between two solids'], mode, 'Mode'); onChips(host, 'm71m', i => { mode = i; revealed = false; modes(); draw(); predict(); }); };
  const change = (id, set) => $(id).addEventListener('input', e => { set(Number(e.target.value)); revealed = false; draw(); predict(); });
  change('m71n', v => { N = v; }); change('m71a', v => { nA = v; }); change('m71b', v => { nB = v; }); change('m71q', v => { q = v; });
  modes(); draw(); predict();
}

// ---------------------------------------------------------------------------------------------------------------------
// M7.3 — universe view (lesson 7.3). ΔS_sys = ΔS° and ΔH° from the register at 298.15 K, held constant at other
// temperatures; ΔS_surr = −ΔH°/T for surroundings acting as a reservoir at T and constant pressure; ΔS_univ = the sum.
// Values are per mole of reaction as written, in J/(mol·K). The temperature range is M7.2's: 298.15 ± 100 K, limited for
// liquid water to 273.16–372.756 K.
const r3 = (...t) => t.map(([id, nu]) => ({ id, nu }));
export const U_REACTIONS = [
  { id: 'ch4', label: 'Methane burning', rx: r3(['CH4(g)', -1], ['O2(g)', -2], ['CO2(g)', 1], ['H2O(l)', 2]) },
  { id: 'nh3', label: 'Ammonia forming', rx: r3(['N2(g)', -1], ['H2(g)', -3], ['NH3(g)', 2]) },
  { id: 'n2o4', label: 'N₂O₄ dissociating', rx: r3(['N2O4(g)', -1], ['NO2(g)', 2]) },
  { id: 'nh4cl', label: 'Ammonium chloride forming from its gases', rx: r3(['NH3(g)', -1], ['HCl(g)', -1], ['NH4Cl(s)', 1]) },
  { id: 'so3', label: 'Sulfur trioxide forming', rx: r3(['SO2(g)', -2], ['O2(g)', -1], ['SO3(g)', 2]) },
];
/** The three entropy changes, J/(mol·K), for a reaction (reversed if asked) at T kelvins. */
export function universe(rx, T, reverse = false) {
  const k = reverse ? -1 : 1, H = k * dHrxn(rx), sys = k * dSrxn(rx), surr = dSsurr(H, T);
  return { H, sys, surr, univ: sys + surr, verdict: Math.abs(sys + surr) < 1e-9 ? 'equilibrium' : sys + surr > 0 ? 'spontaneous' : 'not spontaneous' };
}
/** One shared signed axis for the three bars: the largest magnitude sets the scale. */
export const sharedScale = u => Math.max(Math.abs(u.sys), Math.abs(u.surr), Math.abs(u.univ)) || 1;
const sg = (x, dp = 1) => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(dp);

function mountUniverse(host) {
  let ri = 0, rev = false, T = T_REF, revealed = false;
  const $ = shell(host, { label: 'universe view', title: 'System, surroundings, universe',
    sub: 'Choose a reaction, its direction and a temperature, predict the sign of ΔS for the universe, then reveal all three entropy changes on one scale.',
    body: `<div id="m73rx"></div>
      <div class="pick"><button type="button" class="btn2" id="m73rev" aria-pressed="false">Reverse the reaction</button><button type="button" class="btn2 ghost" id="m73reset">Reset</button></div>
      <div class="ctrl">${slider('m73t', 'temperature of the surroundings (K)', 198.15, 398.15, 1, T)}</div>
      <p id="m73eq" class="m53-w"></p>
      <div id="m73p" class="m53-w" aria-live="polite"></div>
      <div class="scroll fig-scroll"><svg id="m73g" viewBox="0 0 520 204" role="img" aria-labelledby="m73gt"><title id="m73gt">Entropy changes of the system, surroundings and universe</title><g id="m73gg" ${SVGT}></g></svg></div>
      <div id="m73r" aria-live="polite"></div>
      <div id="m73d"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>ΔH° and ΔS° of the reaction from the book’s register (NASA CEA, rounded to 0.01; 298.15 K, gases at 1 bar), per mole of reaction as written, with every species in its standard state.</li>
        <li>The surroundings are a reservoir at the chosen temperature and constant pressure, so they gain entropy −ΔH/T, with ΔH converted to joules and T in kelvins.</li>
        <li>Away from 298.15 K, ΔH° and ΔS° are held at their 298.15 K values, so the numbers are estimates. The range is 100 K either side of the data, a teaching window; reactions with liquid water stay within 273.16–372.756 K, where water is liquid at 1 bar (IAPWS).</li>
        <li>Reversing the reaction changes the sign of every term. The bars share one scale, so their lengths can be compared directly. Every value comes from one source, NASA CEA.</li></ul></details>` });
  const cur = () => U_REACTIONS[ri].rx;
  const clampT = () => { const d = domainOf(cur()); T = Math.min(d.hi, Math.max(d.lo, T)); const s = $('m73t'); s.min = String(d.lo); s.max = String(d.hi); s.value = String(T); };
  const predict = () => {
    if (revealed) { $('m73p').innerHTML = ''; return; }
    $('m73p').innerHTML = `<p><b>Predict first.</b> At ${T.toFixed(2)} K, is ΔS for the universe positive, zero or negative?</p>
      <div class="chips" role="group" aria-label="Your prediction"><button type="button" data-p73="spontaneous">Positive</button><button type="button" data-p73="equilibrium">Zero</button><button type="button" data-p73="not spontaneous">Negative</button><button type="button" data-p73="skip">Show me without predicting</button></div>`;
    host.querySelectorAll('[data-p73]').forEach(b => b.addEventListener('click', () => {
      const u = universe(cur(), T, rev), c = b.dataset.p73;
      revealed = true; draw();
      $('m73p').innerHTML = `<p>${c === 'skip' ? '' : c === u.verdict ? '<b>Right.</b> ' : '<b>Not quite.</b> '}${u.sys < 0 && u.univ > 0 ? 'The system’s entropy falls, but the surroundings gain more.' : u.sys > 0 && u.univ < 0 ? 'The system’s entropy rises, but the surroundings lose more.' : 'Add the two terms to find the total.'}</p>`;
    }));
  };
  const drawBars = u => {
    const m = sharedScale(u), X0 = 260, W = 230, x = v => X0 + v / m * W;
    let g = `<path d="M${X0} 8V180" stroke="currentColor"/><text x="${X0}" y="196" text-anchor="middle" font-size="10">0</text><text x="${X0 - W}" y="196" text-anchor="middle" font-size="10">${sg(-m, 0)}</text><text x="${X0 + W}" y="196" text-anchor="middle" font-size="10">${sg(m, 0)}</text>`;
    [['system', u.sys], ['surroundings', u.surr], ['universe', u.univ]].forEach(([lab, v], i) => {
      const y = 8 + i * 58, a = Math.min(x(v), X0), w = Math.abs(x(v) - X0);
      g += `<text x="8" y="${y + 12}" font-size="12">ΔS ${lab}${revealed ? `: ${sg(v)} J/(mol·K)` : ''}</text>`;
      if (revealed) g += `<rect x="${a.toFixed(1)}" y="${y + 20}" width="${w.toFixed(1)}" height="24" fill="${i === 2 ? 'var(--part)' : 'none'}" stroke="currentColor" stroke-width="${i === 2 ? 0 : 1.4}"${i === 1 ? ' stroke-dasharray="5 3"' : ''}/>`;
    });
    $('m73gg').innerHTML = g;
    $('m73g').setAttribute('aria-label', revealed ? `Bars on one scale in J/(mol·K): system ${sg(u.sys)}, surroundings ${sg(u.surr)}, universe ${sg(u.univ)}.` : 'Bars hidden until you predict.');
  };
  const draw = () => {
    const rx = cur(), u = universe(rx, T, rev), d = domainOf(rx);
    $('m73eq').textContent = rev ? equation(rx.map(s => ({ ...s, nu: -s.nu }))) : equation(rx);
    $('m73rev').setAttribute('aria-pressed', String(rev));
    $('m73to').textContent = `${T.toFixed(2)} K (${(T - 273.15).toFixed(2).replace('-', '−')} °C)`;
    drawBars(u);
    if (!revealed) { $('m73r').innerHTML = ''; $('m73d').innerHTML = ''; return; }
    $('m73r').innerHTML = `<div class="gb-read"><p class="gb-p"><span class="lab">ΔS of the universe</span><b>${sg(u.univ)} J/(mol·K)</b><small>${u.verdict === 'spontaneous' ? 'positive: spontaneous in this direction under these conditions (it may still be slow)' : u.verdict === 'equilibrium' ? 'zero: the reversible limit, equilibrium' : 'negative: not spontaneous in this direction; the reverse is'}${Math.abs(T - T_REF) > 1e-9 ? '; an estimate with ΔH° and ΔS° held constant' : ''}</small></p>${d.notes.map(n => `<p class="aside">${esc(n)}</p>`).join('')}</div>`;
    putTable($('m73d'), dataTable('The numbers as a table', ['Quantity', 'Value', 'How it is found'], [
      ['ΔH°', `${sg(u.H, 3)} kJ/mol`, 'register, products minus reactants'], ['ΔS system', `${sg(u.sys, 3)} J/(mol·K)`, 'register ΔS°'],
      ['ΔS surroundings', `${sg(u.surr)} J/(mol·K)`, `−ΔH × 1000 ÷ ${T.toFixed(2)} K`], ['ΔS universe', `${sg(u.univ)} J/(mol·K)`, 'system + surroundings']]));
  };
  $('m73rx').innerHTML = chips('m73x', U_REACTIONS.map(x => x.label), ri, 'Reaction');
  onChips(host, 'm73x', i => { ri = i; revealed = false; clampT(); draw(); predict(); });
  $('m73rev').addEventListener('click', () => { rev = !rev; revealed = false; draw(); predict(); });
  $('m73t').addEventListener('input', e => { T = Number(e.target.value); clampT(); revealed = false; draw(); predict(); });
  $('m73reset').addEventListener('click', () => { ri = 0; rev = false; T = T_REF; revealed = false; host.querySelectorAll('[data-m73x]').forEach((b, i) => b.setAttribute('aria-pressed', String(i === 0))); clampT(); draw(); predict(); });
  clampT(); draw(); predict();
}

export default { '7.1': mountMicrostates, '7.3': mountUniverse };
