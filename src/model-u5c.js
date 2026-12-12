// Working models for lessons 5.7–5.9.
// 5.7 (M5.2 solver panel): choose a method for an ICE problem and compare it with the exact equilibrium from the engine.
//     Logic: src/methods.js (tested in test/methods.test.mjs).
// 5.8 and 5.9 (M5.3 reactor): ONE engine, src/lechatelier.js (tested in test/lechatelier.test.mjs and, against
//     independent references, test/reactor.test.mjs), drawn by one interface mounted twice: 5.8 offers amounts, volume,
//     inert gas and solids; 5.9 offers temperature and a catalyst. Both show three stages: before, immediately after the
//     disturbance, and the new equilibrium (or, when a solid runs out, the final state the system actually reaches).
import { esc, shell, slider, chips, onChips, dataTable, putTable, sci, still, SVGT } from './model-kit.js';
import { rich } from './math.js';
import { iceTable } from './ice-table.js';
import { quadraticMethod, perfectSquare, smallXMethod, successive, completeAndBack, exact, amountsAt, relError, limits } from './methods.js';
import { reactor, settle, disturb, relax, validateReactor, stageView, kBarFromAtm, kAtmFromBar } from './lechatelier.js';
import { getPilot } from './achievements-pilot.js';

const m = tex => rich(`$${tex}$`);
const sub = t => t.replace(/(\d)/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);

/* ---------------------------------------------------------------- 5.7 the solver panel -------------------------- */
const g = (id, nu, phase = 'g') => ({ id, ce: id, nu, phase });
/** Problems for the solver: the lesson's worked example and examples, with editable numbers. K values are practice
 *  values (illustrative), stated as such on the page. */
export const CASES57 = [
  { id: 'pcl5', label: '$\\ce{PCl5 <=> PCl3 + Cl2}$', unit: 'M', species: [g('PCl5', -1), g('PCl3', 1), g('Cl2', 1)], init: [0.235, 0, 0], K: 4.1e-4 },
  { id: 'so2cl2', label: '$\\ce{SO2Cl2 <=> SO2 + Cl2}$', unit: 'M', species: [g('SO2Cl2', -1), g('SO2', 1), g('Cl2', 1)], init: [0.150, 0, 0], K: 0.0780 },
  { id: 'brcl', label: '$\\ce{Br2 + Cl2 <=> 2 BrCl}$', unit: 'M', species: [g('Br2', -1), g('Cl2', -1), g('BrCl', 2)], init: [0.0850, 0.0850, 0], K: 7.20 },
  { id: 'mix', label: '$\\ce{A + B <=> 2 C}$ (a mixture)', unit: 'M', species: [g('A', -1, 'aq'), g('B', -1, 'aq'), g('C', 2, 'aq')], init: [0.200, 0.200, 0.100], K: 8.40 },
  { id: 'cocl2', label: '$\\ce{COCl2 <=> CO + Cl2}$ (atm)', unit: 'atm', species: [g('COCl2', -1), g('CO', 1), g('Cl2', 1)], init: [1.85, 0, 0], K: 4.6e-6 },
  { id: 'nocl', label: '$\\ce{2 NOCl <=> 2 NO + Cl2}$ (a cubic)', unit: 'M', species: [g('NOCl', -2), g('NO', 2), g('Cl2', 1)], init: [0.0750, 0, 0], K: 2.32e-4 },
  { id: 'bigk', label: '$\\ce{A <=> B + C}$ (very large K)', unit: 'M', species: [g('A', -1, 'aq'), g('B', 1, 'aq'), g('C', 1, 'aq')], init: [0.0420, 0, 0], K: 2.5e9 },
];
const METHODS = ['Small x', 'Perfect square', 'Quadratic formula', 'Successive approximation', 'Complete, then back up'];
/** A percentage for display: ordinary below 1000 %, scientific notation above, and a floor for tiny errors. */
const pct = v => (v < 1e-4 ? 'less than 0.0001 %' : v < 1000 ? `${Number(v.toPrecision(3))} %` : `${sci(v, 3)} %`);
const term = (s, init) => { const v = init; const c = s.nu; const a = Math.abs(c) === 1 ? 'x' : `${Math.abs(c)}x`; return v ? `$${Number(v.toPrecision(3))} ${c < 0 ? '-' : '+'} ${a}$` : `$${c < 0 ? '-' : ''}${a}$`; };

/** The start-Q comparison for 5.7: ln Q at the starting amounts (±Infinity when an amount is zero) and the direction:
 *  'forward', 'reverse', or 'equilibrium' when Q equals K (to 1 part in 10⁹), where x = 0. */
export function startDirection(species, init, K) {
  const lnQ0 = species.reduce((a, s, i) => a + s.nu * Math.log(init[i]), 0), lnK = Math.log(K), dir = !Number.isFinite(lnQ0) ? (lnQ0 > 0 ? 'reverse' : 'forward') : Math.abs(lnQ0 - lnK) <= 1e-9 ? 'equilibrium' : lnQ0 < lnK ? 'forward' : 'reverse';
  return { lnQ0, dir };
}
/** The error shown for a method's amounts: the index of the smallest positive exact amount (−1 if none or no amounts)
 *  and the relative error of the method's amount there. */
export function smallestError(amts, exAmounts) {
  const small = amts ? exAmounts.reduce((j, v, i) => (v !== null && v > 0 && (j < 0 || v < exAmounts[j]) ? i : j), -1) : -1;
  const eSmall = small < 0 ? 0 : relError(amts[small], exAmounts[small]);
  return { small, eSmall };
}

function m57(host) {
  let k = 0, method = 0, c = structuredClone(CASES57[0]);
  const $ = shell(host, { label: 'solving for equilibrium amounts', title: 'Which method, and is it good enough?',
    sub: 'Set the starting amounts and K, choose a method, and compare its answer with the exact equilibrium found by the book’s solver.',
    body: `${chips('cs', CASES57.map(x => x.label), 0, 'Problem')}
      <div class="ctrl">${slider('m57k', 'log K', -12, 12, 0.05, Math.log10(c.K).toFixed(2))}</div>
      <div id="m57t"></div>
      <p class="lab" aria-hidden="true">Method</p>${chips('me', METHODS, 0, 'Method')}
      <div id="m57r" class="m53-w" aria-live="polite"></div>
      <div id="m57d"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>K values are illustrative practice values (not measured constants), on the scale shown (mol/L, or atm for the pressure problem), with ideal behavior.</li>
        <li>The exact answer is found by bisection on the extent of reaction (src/equilibrium.js), which cannot fail and resolves any K from 10⁻³⁰ to 10³⁰; each method is compared with it.</li>
        <li>The 5 % check is the usual convention, not a law. The quadratic is solved in a numerically stable form (the equation and the formula are exact; only their evaluation with a fixed number of digits can lose precision); where the textbook formula would lose digits, the model says so.</li>
        <li>The exact amounts are computed directly by the engine, including a species that is almost used up (not by subtracting two nearly equal numbers), so they stay accurate at very large or very small K.</li></ul></details>` });
  const setup = () => ({ species: c.species, init: c.init, K: c.K });
  const table = () => {
    const ice = { caption: `ICE table for ${c.label} (${c.unit}); edit the starting amounts`, unit: c.unit, head: c.species.map(s => `$\\ce{${s.ce}}$`), rows: [
      { label: 'Initial', cells: c.species.map((s, i) => ({ input: 'text', id: `m57i${i}`, label: `Starting ${c.unit === 'M' ? 'concentration' : 'pressure'} of ${s.ce}`, value: String(c.init[i]) })) },
      { label: 'Change', cells: c.species.map(s => `$${s.nu < 0 ? '-' : '+'}${Math.abs(s.nu) === 1 ? '' : Math.abs(s.nu)}x$`) },
      { label: 'Equilibrium', cells: c.species.map((s, i) => term(s, c.init[i])) }] };
    $('m57t').innerHTML = iceTable(ice, { className: 'm55-entry' });
    c.species.forEach((s, i) => host.querySelector(`#m57i${i}`).addEventListener('change', e => { const v = Number(e.target.value); c.init[i] = v; table(); solve(); }));
  };
  const amountsTable = (amts, label, ex) => dataTable(`Equilibrium amounts (${c.unit}): ${label} and exact`, ['Species', 'Start', label, 'Exact (engine)'], c.species.map((s, i) => [s.ce, sci(c.init[i], 3), amts ? sci(amts[i], 3) : '—', sci(ex.amounts[i], 3)]));
  const solve = () => {
    $('m57ko').textContent = `K = ${sci(c.K, 3)}`;
    let ex;
    try { ex = exact(setup()); } catch (e) { $('m57r').innerHTML = `<p class="m52-no"><b>Not possible.</b> ${esc(e.message)}</p>`; $('m57d').innerHTML = ''; return; }
    const { lnQ0, dir } = startDirection(c.species, c.init, c.K);
    const head = `<p>Q at the start ${Number.isFinite(lnQ0) ? `= ${sci(Math.exp(lnQ0), 3)}` : lnQ0 > 0 ? 'is infinitely large' : '= 0'}; K = ${sci(c.K, 3)}: ${dir === 'equilibrium' ? 'Q = K, so the mixture is already at equilibrium (x = 0).' : `the reaction runs ${dir === 'forward' ? 'forward (x > 0)' : 'in reverse (x < 0)'}.`}</p>`;
    const exactLine = `<p>Exact (engine): x = ${sci(ex.x, 4)} ${c.unit}.</p>`;
    let body = '', x = null, amts = null;
    if (method === 0) {
      const r = smallXMethod(setup());
      if (!r.applicable) body = `<p class="m52-no"><b>Not applicable.</b> ${esc(r.reason)}</p>`;
      else { x = r.x; body = `<p>Small x: x = ${sci(x, 4)} ${c.unit}. Check: x is ${pct(r.percent)} of the starting amount, so the approximation ${r.passes ? 'passes the 5 % convention' : '<b>fails</b> the 5 % convention: solve exactly'}.</p>`; }
    } else if (method === 1) {
      const r = perfectSquare(setup());
      if (!r.applicable) body = `<p class="m52-no"><b>Not applicable.</b> ${esc(r.reason)}</p>`;
      else { x = r.x; body = `<p>Perfect square: take the square root of both sides, ${m('\\sqrt{K}')} = ${sci(Math.sqrt(c.K), 4)}, then solve the linear equation: x = ${sci(x, 4)} ${c.unit}. Exact, for any K.</p>`; }
    } else if (method === 2) {
      const r = quadraticMethod(setup());
      if (!r.applicable) body = `<p class="m52-no"><b>Not applicable.</b> ${esc(r.reason)}</p>`;
      else {
        x = r.physical;
        body = `<p>The equation, rearranged: a x² + b x + c = 0 with a = ${sci(r.a, 4)}, b = ${sci(r.b, 4)}, c = ${sci(r.c, 4)}; then ${m('x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}')}.</p>
          <p>Roots: ${r.roots.map(v => sci(v, 4)).join(' and ')}. Physical root: x = ${sci(x, 4)} ${c.unit} (x must lie between ${sci(r.lo, 3)} and ${sci(r.hi, 3)}).${r.rejected.map(q => ` Rejected ${sci(q.x, 3)}: ${esc(q.why)}.`).join('')}</p>${r.precisionLoss ? `<p class="m52-no"><b>Caution.</b> The equation and the formula are exact; the difficulty is evaluating them with about 16 digits. The textbook formula, written as −b ± √(b² − 4ac), subtracts two nearly equal numbers here: it would get the smallest equilibrium amount wrong ${r.naiveError >= 1 ? `by a factor of about ${sci(1 + r.naiveError, 2)}` : `by ${(100 * r.naiveError).toPrecision(2)} %`}. The model uses a stable form; on paper, choose the small quantity as the unknown (Complete, then back up).</p>` : ''}`;
      }
    } else if (method === 3) {
      const r = successive(setup());
      if (!r.applicable) body = `<p class="m52-no"><b>Not applicable.</b> ${esc(r.reason)}</p>`;
      else { x = r.settled ? r.iterates.at(-1) : null; body = `<p>Successive approximation: ${r.iterates.slice(0, 8).map(v => sci(v, 4)).join(' → ')}${r.iterates.length > 8 ? ' → …' : ''}. ${r.settled ? `Settled at x = ${sci(x, 4)} ${c.unit} after ${r.iterates.length - 1} rounds.` : esc(r.reason)}</p>`; }
    } else {
      const r = completeAndBack(setup());
      if (!r.applicable) body = `<p class="m52-no"><b>Not applicable.</b> ${esc(r.reason)}</p>`;
      else { x = r.x; amts = r.amounts; body = `<p>Complete, then back up: let the reaction go to completion, then let a small amount y react back. Small y = ${sci(r.y, 4)} ${c.unit}; check: y is ${pct(r.percent)} of what completion left, ${r.passes ? 'so the approximation passes the 5 % convention. The almost used-up reactant is found directly from y, so no digits are lost.' : 'so the approximation <b>fails</b> the 5 % convention: K is not large enough for the reaction to go nearly to completion. Use another method.'}</p>`; }
    }
    // a method whose x lies outside the possible range gives an impossible mixture: say so rather than quote an error
    const lim = limits(setup()), outside = x !== null && (x < lim.lo - 1e-12 * Math.abs(lim.lo || 1) || x > lim.hi + 1e-12 * Math.abs(lim.hi || 1));
    if (x !== null && !amts) amts = amountsAt(setup(), x);
    // judge a method by its x AND by the smallest equilibrium amount, where lost digits show first
    const { small, eSmall } = smallestError(amts, ex.amounts);
    const pc = e => pct(100 * e);
    const err = x === null ? '' : outside ? `<p class="m52-no">This x lies outside the possible range (${sci(lim.lo, 3)} to ${sci(lim.hi, 3)} ${c.unit}): it would make an amount negative, so the method's answer is impossible here.</p>` : `<p>${relError(x, ex.x) < 1e-6 && eSmall < 1e-6 ? 'This method gives the exact answer.' : `Error against the exact answer: ${pc(relError(x, ex.x))} in x${small < 0 ? '' : `, ${pc(eSmall)} in the smallest amount, [${esc(c.species[small].ce)}]`}.`}</p>`;
    $('m57r').innerHTML = head + body + exactLine + err;
    putTable($('m57d'), amountsTable(outside ? null : amts, METHODS[method], ex));
  };
  $('m57k').addEventListener('input', e => { c.K = 10 ** Number(e.target.value); solve(); });
  onChips(host, 'cs', i => { k = i; c = structuredClone(CASES57[k]); host.querySelector('#m57k').value = Math.log10(c.K).toFixed(2); table(); solve(); });
  onChips(host, 'me', i => { method = i; solve(); });
  table(); solve();
}

/* ---------------------------------------------------------------- 5.8 and 5.9 the reactor ----------------------- */
const sp = (id, nu, phase = 'g') => ({ id, nu, phase });
/** Reactions for the reactor. Every K and ΔH° is an ILLUSTRATIVE PRACTICE VALUE with a scientifically appropriate sign;
 *  none is presented as a measured constant. Gas K values are stated in atm and converted for the engine (bar). */
export const REACTORS = [
  { id: 'n2o4', label: '$\\ce{N2O4(g) <=> 2 NO2(g)}$', rx: { species: [sp('N2O4', -1), sp('NO2', 2)] }, K: 0.150, T0: 298, dH: 57, n: { N2O4: 0.100, NO2: 0.020 }, V: 5.00, basis: 'p' },
  { id: 'nh3', label: '$\\ce{N2(g) + 3 H2(g) <=> 2 NH3(g)}$', rx: { species: [sp('N2', -1), sp('H2', -3), sp('NH3', 2)] }, K: 4.5e-5, T0: 700, dH: -92, n: { N2: 1.00, H2: 3.00, NH3: 0 }, V: 10.0, basis: 'p' },
  { id: 'wgs', label: '$\\ce{CO(g) + H2O(g) <=> CO2(g) + H2(g)}$', rx: { species: [sp('CO', -1), sp('H2O', -1), sp('CO2', 1), sp('H2', 1)] }, K: 1.6, T0: 1000, dH: -41, n: { CO: 1.00, H2O: 1.00, CO2: 0, H2: 0 }, V: 10.0, basis: 'p' },
  { id: 'caco3', label: '$\\ce{CaCO3(s) <=> CaO(s) + CO2(g)}$', rx: { species: [sp('CaCO3', -1, 's'), sp('CaO', 1, 's'), sp('CO2', 1)] }, K: 0.120, T0: 1000, dH: 178, n: { CaCO3: 0.100, CaO: 0.050, CO2: 0 }, V: 5.00, basis: 'p' },
  { id: 'fescn', label: '$\\ce{Fe^3+(aq) + SCN-(aq) <=> FeSCN^2+(aq)}$', rx: { species: [sp('Fe3+', -1, 'aq'), sp('SCN-', -1, 'aq'), sp('FeSCN2+', 1, 'aq')] }, K: 150, T0: 298, dH: -15, n: { 'Fe3+': 2.0e-4, 'SCN-': 2.0e-4, 'FeSCN2+': 0 }, V: 0.100, basis: 'c' },
];
const pretty = id => ({ 'Fe3+': 'Fe³⁺', 'SCN-': 'SCN⁻', 'FeSCN2+': 'FeSCN²⁺' })[id] ?? sub(id);
export const dnOf = r => r.rx.species.filter(s => s.phase === 'g').reduce((a, s) => a + s.nu, 0);
/** The reactor spec for a reaction: K converted from atm to the engine's bar scale for gases. */
export const specFor = (r, mode = 'V') => {
  const spec = { rx: r.rx, K0: r.basis === 'p' ? kBarFromAtm(r.K, dnOf(r)) : r.K, T0: r.T0, dH: r.dH, T: r.T0, n: { ...r.n }, V: r.V, basis: r.basis };
  return spec;
};

/** What the reactor says when a pure solid is missing from the final state, specific to the chemical state:
 *  - Q = K with a solid absent: no net change, but a final state rather than an equilibrium of every substance;
 *  - the favored direction consumes a solid that is absent from the start: that direction is blocked, and the other
 *    would move Q away from K, so there is no net change;
 *  - a solid used up part-way: the system stops short of Q = K under these conditions, in a real, stable state.
 *  `absent`: [{ name, side: 'reactant' | 'product' }] for the solids missing at the end; `changed`: whether any amount
 *  changed. Returns { dir, end, curve } (curve is null when the ordinary approach curve applies), or null when no solid
 *  is missing and the ordinary messages apply. Tested in test/reactor.test.mjs. */
export function solidNote({ direction, status, absent, changed }) {
  if (!absent.length) return null;
  const names = absent.map(a => a.name).join(', ');
  const onSide = side => absent.filter(a => a.side === side).map(a => a.name).join(', ');
  const fav = { forward: 'Q < K: the forward reaction is favored', reverse: 'Q > K: the reverse reaction is favored' }[direction];
  if (direction === 'none') {
    const r = onSide('reactant'), p = onSide('product');
    const none = absent.length === 2 ? `Neither ${absent[0].name} nor ${absent[1].name} is present` : `No ${names} is present`;
    const frame = ` ${none}, so the last column is a final state rather than an equilibrium of every substance in the equation.`;
    if (r && p) return { dir: 'Q = K: no net change', curve: null, end: `${frame} Each reaction consumes a solid that is missing, so neither can proceed until one of them is added.` };
    // the reaction that would consume the absent solid, and the change in Q that would call for it
    const consumes = r ? 'forward' : 'reverse', x = r || p, call = r ? 'lowers Q below K' : 'raises Q above K', other = r ? 'raises Q above K' : 'lowers Q below K';
    return { dir: 'Q = K: no net change', curve: null,
      end: `${frame} A later change that ${call} would call for the ${consumes} reaction, which consumes ${x}, so it could not proceed until ${x} is added; a change that ${other} would drive the other reaction, which forms ${x}.` };
  }
  const blocked = direction === 'forward' ? onSide('reactant') : onSide('product');
  if (status === 'exhausted' && !changed) {
    const other = direction === 'forward' ? 'reverse' : 'forward';
    return { dir: fav, curve: `No net change: the favored ${direction} reaction needs ${blocked || names}, and none is present.`,
      end: ` But the ${direction} reaction consumes ${blocked || names}, and none is present, so it cannot occur. The ${other} reaction would move Q further from K, so there is no net reaction in that direction either: there is no net change, and the mixture stays as it is, with Q ≠ K. Adding ${blocked || names} would let the ${direction} reaction proceed.` };
  }
  if (status === 'exhausted') {
    const back = direction === 'forward' ? 'raises Q above K' : 'lowers Q below K';
    return { dir: direction === 'forward' ? 'Q < K: net forward (toward products)' : 'Q > K: net reverse (toward reactants)', curve: null,
      end: ` ${blocked || names} is used up before Q reaches K, so equilibrium cannot be re-established under these conditions. The system stops in the state shown in the last column, with Q ≠ K: a real, stable state, but not an equilibrium involving every substance. Adding ${blocked || names}, or a change that ${back}, would restore equilibrium.` };
  }
  return null;
}

/** The fixed-pressure (piston) version of a settled state: the same amounts, held at the state's own total pressure,
 *  converted from atm (shown) to the engine's bar. */
export function toConstantPressure(st) {
  const v = stageView(st), out = { ...st, mode: 'P', P: v.Patm * 1.01325 };
  delete out.V;
  return out;
}
/** Q or K on the scale the page shows: atm for gas reactions (from the engine's bar), mol/L otherwise. */
export const qScale = (Q, basis, dn) => (basis === 'p' ? kAtmFromBar(Q, dn) : Q);
/** K as the page writes it: three figures, with "(atm)" for gas reactions. */
export const fmtK = (K, basis, dn) => (basis === 'p' ? `${sci(kAtmFromBar(K, dn), 3)} (atm)` : `${sci(K, 3)}`);

function mountReactor(host, lesson) {
  let k = lesson === '5.9' ? 0 : 0, mode = 0, st = null, last = null, cat = false, history = [];
  const LABEL = lesson === '5.8' ? 'Disturb it: amounts, volume, inert gas, solids' : 'Disturb it: temperature and a catalyst';
  const $ = shell(host, { label: 'Le Châtelier reactor', title: LABEL,
    sub: 'The mixture starts at equilibrium. Make one change at a time and see three stages: before, immediately after (nothing has reacted yet), and the new equilibrium, with Q and K at each.',
    body: `${chips('rx', REACTORS.map(r => r.label), 0, 'Reaction')}
      <p class="m54-state" id="rcs"></p>
      <p class="lab" aria-hidden="true">Vessel</p>${chips('vm', ['Fixed volume', 'Fixed pressure (piston)'], 0, 'Vessel')}
      <div id="rcc" class="rc-ctrl"></div>
      <div class="scroll fig-scroll"><svg viewBox="0 0 520 96" role="img" aria-labelledby="rcnt"><title id="rcnt">Q and K before, immediately after and at the new equilibrium, on a logarithmic number line</title><g id="rcn" ${SVGT}></g></svg></div>
      <p class="margin" id="rce" aria-live="polite"></p>
      <div id="rct"></div>
      <div class="scroll fig-scroll"><svg viewBox="0 0 520 140" role="img" aria-labelledby="rcrt"><title id="rcrt">An illustrative approach to the new equilibrium (a visualization, not measured kinetics)</title><g id="rcr" ${SVGT}></g></svg></div>
      <div class="gb-run"><button class="btn2 ghost" type="button" id="rcreset">Start again</button></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>Every K and ΔH° is an illustrative practice value with the correct sign, not a measured constant. Gas K values are given in atm; the engine works with a standard pressure of 1 bar and converts (K(bar) = K(atm) × 1.01325^Δn).</li>
        <li>Ideal gases and ideal solutions. Pure solids have activity 1 and are not in Q; equilibrium needs some of every solid in the equation.</li>
        <li>Each new equilibrium is found exactly by bisection on the extent of reaction. If a solid would be used up first, the model shows the state the system actually reaches (the solid gone, Q ≠ K) instead of an equilibrium it cannot attain.</li>
        <li>K at a new temperature uses the van ’t Hoff equation with ΔH° taken as constant, an approximation that is good near the starting temperature.</li>
        <li>The curve of the approach is an exponential drawn only to visualize “sooner” and “later”: it is not measured kinetics. A catalyst shortens it; it never changes the final mixture.</li></ul></details>` });
  const R = () => REACTORS[k], hasGas = () => R().rx.species.some(s => s.phase === 'g');
  const start = () => {
    let spec = specFor(R());
    const bad = validateReactor(spec);
    if (bad.length) { $('rce').innerHTML = `<b>Not a valid starting state.</b><small>${bad.map(esc).join(' ')}</small>`; return; }
    st = settle(reactor(spec)).state;
    if (mode === 1 && hasGas()) st = toConstantPressure(st);
    last = null; history = []; cat = false; controls(); draw();
  };
  const fmtKs = (K, s) => fmtK(K, s.basis, dnOf(R()));
  const qScaleS = (Q, s) => qScale(Q, s.basis, dnOf(R()));
  const controls = () => {
    const r = R(), sps = r.rx.species, gas = hasGas(), fixedV = !st || st.mode !== 'P';
    let html = '';
    if (lesson === '5.8') {
      html += `<p class="rc-row"><span class="rc-lab">Amounts</span>${sps.map(s => s.phase === 's' ? `<button class="btn2 ghost" type="button" data-act="add:${s.id}:solid">Add ${pretty(s.id)}(s)</button><button class="btn2 ghost" type="button" data-act="removeall:${s.id}">Remove all ${pretty(s.id)}</button>` : `<button class="btn2 ghost" type="button" data-act="add:${s.id}:0.5">Add ${pretty(s.id)}</button><button class="btn2 ghost" type="button" data-act="add:${s.id}:-0.5">Remove half the ${pretty(s.id)}</button>`).join('')}</p>`;
      if (gas) html += `<p class="rc-row"><span class="rc-lab">Volume${fixedV ? '' : ' (fixed-volume vessel only)'}</span><button class="btn2 ghost" type="button" data-act="vol:0.5"${fixedV ? '' : ' disabled'}>Halve the volume</button><button class="btn2 ghost" type="button" data-act="vol:2"${fixedV ? '' : ' disabled'}>Double the volume</button></p>
        <p class="rc-row"><span class="rc-lab">Inert gas (argon)</span><button class="btn2 ghost" type="button" data-act="inert:V"${fixedV ? '' : ' disabled'}>Add, volume held</button><button class="btn2 ghost" type="button" data-act="inert:P">Add, pressure held</button></p>`;
      else if (r.basis === 'c') html += `<p class="rc-row"><span class="rc-lab">Water</span><button class="btn2 ghost" type="button" data-act="vol:2">Dilute: double the volume</button></p>`;
    } else {
      // a solution stays liquid water: about 275 K to 370 K
      const aq = sps.some(s => s.phase === 'aq'), tLo = aq ? 275 : Math.round(r.T0 - 150), tHi = aq ? 370 : Math.round(r.T0 + 250);
      html += `<div class="ctrl">${slider('rcT', 'New temperature', tLo, tHi, 5, Math.min(tHi, Math.max(tLo, Math.round(st ? st.T : r.T0))))}</div>
        <p class="rc-row"><button class="btn2" type="button" data-act="temp">Change to this temperature</button><button class="btn2 ghost" type="button" data-act="cat" aria-pressed="${cat}">${cat ? 'Catalyst added' : 'Add a catalyst'}</button></p>
        <p class="rc-row m53-u">ΔH° = ${r.dH > 0 ? '+' : '−'}${Math.abs(r.dH)} kJ/mol (illustrative): ${r.dH > 0 ? 'endothermic, so K rises with temperature' : 'exothermic, so K falls as the temperature rises'}.</p>`;
    }
    $('rcc').innerHTML = html;
    host.querySelector('#rcT')?.addEventListener('input', e => { $('rcTo').textContent = `${e.target.value} K`; });
    if (host.querySelector('#rcT')) $('rcTo').textContent = `${host.querySelector('#rcT').value} K`;
    $('rcc').querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
  };
  const pilot = getPilot();
  const act = a => {
    const [kind, id, amt] = a.split(':');
    let action;
    if (kind === 'add') action = amt === 'solid' ? { type: 'add', id, mol: 0.05 } : { type: 'add', id, mol: Number(amt) > 0 ? Math.max(0.5 * st.n[id], 0.25 * Object.values(st.n).reduce((p, v) => p + v, 0) / st.rx.species.length) : -0.5 * st.n[id] };
    else if (kind === 'removeall') action = { type: 'add', id, mol: -st.n[id] };
    else if (kind === 'vol') action = { type: 'volume', V: st.V * Number(id) };
    else if (kind === 'inert') action = { type: 'inert', mol: Object.values(st.n).reduce((p, v) => p + v, 0), hold: id };
    else if (kind === 'temp') action = { type: 'temperature', T: Number(host.querySelector('#rcT').value) };
    else if (kind === 'cat') { cat = !cat; action = { type: 'catalyst', on: cat }; }
    try { last = disturb(st, action); last.action = action; history.push(last); st = last.after; }
    catch (e) { $('rce').innerHTML = `<b>Not possible.</b><small>${esc(e.message)}</small>`; return; }
    if (lesson === '5.8') {
      if (!last.kChanged && last.direction !== 'none') pilot.recordM58QShift();
      const afterView = stageView(last.after);
      if (
        R().id === 'caco3' &&
        last.status === 'exhausted' &&
        afterView.phases.length > 0 &&
        Number.isFinite(afterView.Q) &&
        Number.isFinite(afterView.K) &&
        afterView.Q > 0 &&
        afterView.K > 0 &&
        Math.abs(Math.log(afterView.Q / afterView.K)) > 1e-9
      ) {
        pilot.recordM58SolidExhausted();
      }
    } else if (lesson === '5.9') {
      if (last.kChanged && last.direction !== 'none') pilot.recordM59KShift();
    }
    controls(); draw();
  };
  const numberLine = () => {
    const pts = [];
    if (last) { pts.push(['K before', Math.log10(qScaleS(last.K[0], last.before))], ['K after', Math.log10(qScaleS(last.K[1], last.disturbed))], ['Q just after', Math.log10(qScaleS(last.Q[1], last.disturbed))], ['Q at the end', Math.log10(qScaleS(stageView(last.after).Q, last.after))]); }
    else { const v = stageView(st); pts.push(['K', Math.log10(qScaleS(v.K, st))], ['Q', Math.log10(qScaleS(v.Q, st))]); }
    const fin = pts.filter(p => Number.isFinite(p[1])), lo = Math.floor(Math.min(...fin.map(p => p[1])) - 1), hi = Math.ceil(Math.max(...fin.map(p => p[1])) + 1), X = v => 30 + (v - lo) / Math.max(hi - lo, 1) * 460;
    let s = `<path d="M30 52H490" stroke="currentColor" stroke-width="1.2"/>`;
    for (let t = lo; t <= hi; t++) s += `<path d="M${X(t).toFixed(1)} 47V57" stroke="currentColor"/>${hi - lo <= 12 || t % 2 === 0 ? `<text x="${X(t).toFixed(1)}" y="72" text-anchor="middle" font-size="11">10${t < 0 ? '⁻' : ''}${String(Math.abs(t)).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}</text>` : ''}`;
    fin.forEach(([lab, v], i) => { const isK = lab.startsWith('K'); s += isK ? `<path d="M${X(v).toFixed(1)} 34V60" stroke="var(--part)" stroke-width="${i === 1 ? 3 : 1.6}"${i === 1 || !last ? '' : ' stroke-dasharray="3 2"'}/><text x="${X(v).toFixed(1)}" y="${i % 2 ? 18 : 28}" text-anchor="middle" font-size="11.5" fill="var(--part)">${lab}</text>` : `<circle cx="${X(v).toFixed(1)}" cy="52" r="5" fill="${lab.includes('end') ? 'currentColor' : 'var(--paper)'}" stroke="currentColor" stroke-width="2"/><text x="${X(v).toFixed(1)}" y="${i % 2 ? 90 : 84}" text-anchor="middle" font-size="11.5">${lab}</text>`; });
    $('rcn').innerHTML = s;
  };
  const row = (v, s) => v.species.map(x => `${pretty(x.id)}: ${sci(x.n, 3)} mol${x.Patm !== undefined ? `, ${sci(x.Patm, 3)} atm` : x.c !== undefined ? `, ${sci(x.c, 3)} M` : ''}`);
  const table = () => {
    if (!last) { const v = stageView(st); putTable($('rct'), dataTable('The equilibrium mixture', ['Species', 'Amount (mol)', R().basis === 'p' ? 'Partial pressure (atm)' : 'Concentration (M)'], v.species.map(x => [pretty(x.id), sci(x.n, 3), x.Patm !== undefined ? sci(x.Patm, 3) : x.c !== undefined ? sci(x.c, 3) : 'solid'])).replace('<details class="gb-assume">', '<details class="gb-assume" open>')); return; }
    const vs = [stageView(last.before), stageView(last.disturbed), stageView(last.after)], p = R().basis === 'p';
    const cell = (v, i) => { const x = v.species[i]; return x.Patm !== undefined ? `${sci(x.n, 3)} mol; ${sci(x.Patm, 3)} atm` : x.c !== undefined ? `${sci(x.n, 3)} mol; ${sci(x.c, 3)} M` : `${sci(x.n, 3)} mol (solid)`; };
    const rows = R().rx.species.map((s, i) => [pretty(s.id), ...vs.map(v => cell(v, i))]);
    rows.push(['Q', ...vs.map((v, j) => sci(qScaleS(v.Q, [last.before, last.disturbed, last.after][j]), 3))], ['K', ...vs.map((v, j) => sci(qScaleS(v.K, [last.before, last.disturbed, last.after][j]), 3))], ['T (K) / V (L)', ...vs.map(v => `${Math.round(v.T)} / ${sci(v.V, 3)}`)]);
    putTable($('rct'), dataTable(`Three stages (${p ? 'Q and K in atm' : 'Q and K in mol/L'})`, ['', 'Before', 'Immediately after', finalHead()], rows).replace('<details class="gb-assume">', '<details class="gb-assume" open>'));
  };
  // solids missing from the final state, and whether anything reacted at all
  const gone = () => (last ? stageView(last.after).phases : []);
  const reacted = () => R().rx.species.some(s => Math.abs(last.after.n[s.id] - last.disturbed.n[s.id]) > 1e-12 * Math.max(1e-30, Math.abs(last.disturbed.n[s.id])));
  const note = () => solidNote({ direction: last.direction, status: last.status, changed: reacted(),
    absent: gone().map(id => ({ name: pretty(id), side: R().rx.species.find(s => s.id === id).nu < 0 ? 'reactant' : 'product' })) });
  const finalHead = () => (gone().length ? `Final state (${gone().map(pretty).join(', ')} absent)` : last.direction === 'none' ? 'Equilibrium (unchanged)' : 'New equilibrium');
  const say = t => { $('rcr').innerHTML = `<text x="260" y="70" text-anchor="middle" font-size="12">${t}</text>`; };
  const curve = () => {
    if (!last) return say('Make a change to see the approach to the new equilibrium.');
    if (last.direction === 'none') return say(last.action.type === 'catalyst' ? 'Already at equilibrium: a catalyst has nothing to speed up, so nothing changes.' : 'No net reaction: nothing to approach.');
    const sn = note();
    if (!reacted()) return say(sn?.curve ?? 'No net change.');
    const id = R().rx.species.find(s => s.phase !== 's')?.id, times = Array.from({ length: 41 }, (_, i) => i * 0.15);
    const lines = [{ catalyst: false }, { catalyst: true }].map(o => relax(last.disturbed, { ...last.after, catalyst: o.catalyst }, times).map(p => p.n[id]));
    const all = lines.flat(), lo = Math.min(...all), hi = Math.max(...all), Y = v => 110 - (hi > lo ? (v - lo) / (hi - lo) : 0.5) * 85, X = t => 40 + t / 6 * 460;
    const path = (arr, dash) => `<path d="M${arr.map((v, i) => `${X(times[i]).toFixed(1)} ${Y(v).toFixed(1)}`).join('L')}" fill="none" stroke="${dash ? 'currentColor' : 'var(--part)'}" stroke-width="2"${dash ? ' stroke-dasharray="6 4"' : ''}/>`;
    $('rcr').innerHTML = `<path d="M40 14V112H500" fill="none" stroke="currentColor"/>${path(lines[0], false)}${path(lines[1], true)}
      <text x="44" y="12" font-size="11">amount of ${esc(pretty(id))}</text><text x="270" y="130" text-anchor="middle" font-size="11">illustrative time (a visualization, not measured kinetics)</text>
      <text x="498" y="${Y(lines[0].at(-1)) - 6}" text-anchor="end" font-size="11">${last.status === 'exhausted' ? 'final state' : 'new equilibrium'} (same with or without a catalyst)</text>
      <text x="${X(0.6)}" y="${Y(lines[1][4]) + 14}" font-size="11">with a catalyst: sooner</text>`;
  };
  const draw = () => {
    const r = R();
    $('rcs').innerHTML = `${m(r.label.slice(1, -1))} at ${Math.round(st.T)} K: K = ${fmtKs(stageView(st).K, st)} at this temperature (illustrative), ${st.mode === 'P' ? `pressure held at ${sci(stageView(st).Patm, 3)} atm` : `volume ${sci(st.V, 3)} L`}.`;
    numberLine(); table(); curve();
    if (!last) { $('rce').innerHTML = 'At equilibrium: Q = K. Choose a disturbance.<small>The comparison of Q with K, not the slogan, decides what happens next.</small>'; return; }
    const a = last.action, kc = last.kChanged;
    const qMoved = Math.abs(Math.log(last.Q[1] / last.Q[0])) > 1e-9;
    const what = a.type === 'catalyst' ? 'A catalyst changes neither Q nor K' : kc ? `The temperature changed K: from ${fmtKs(last.K[0], last.before)} to ${fmtKs(last.K[1], last.disturbed)}${qMoved ? ' (and Q, on the pressure scale)' : ''}` : qMoved ? 'K is unchanged; the disturbance changed Q' : 'Neither K nor Q changed';
    const sn = note();
    let dir = last.direction === 'forward' ? 'Q < K: net forward (toward products)' : last.direction === 'reverse' ? 'Q > K: net reverse (toward reactants)' : 'Q = K: no shift';
    let end = '';
    if (sn) { dir = sn.dir; end = esc(sn.end); }
    $('rce').innerHTML = `${what}. ${dir}.${end}<small>${last.notes.filter(n => !/used up/.test(n)).map(esc).join(' ')}${a.type === 'catalyst' ? (last.direction === 'none' ? ' Here the mixture is already at equilibrium; the catalyst would shorten the approach after a later disturbance.' : ' It shortens only the illustrative approach below.') : ''}</small>`;
  };
  onChips(host, 'rx', i => { k = i; start(); });
  onChips(host, 'vm', i => { mode = i; start(); });
  $('rcreset').addEventListener('click', start);
  start();
}

export default { '5.7': m57, '5.8': host => mountReactor(host, '5.8'), '5.9': host => mountReactor(host, '5.9') };
