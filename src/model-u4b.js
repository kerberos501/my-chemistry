// Working models for Part 4, kinetics. 4.8: energy profiles compared. 4.9: a mechanism tested by simulated
// initial-rate runs; the kinetics is in mechanism.js and is tested on its own (test/mechanism.test.mjs).
import { esc, shell, slider, chips, onChips, dataTable, putTable, SVGT } from './model-kit.js';
import { rich } from './math.js';
import { MECHS, SPEEDS, measure, overallOf } from './mechanism.js';
import { rxnTable } from './rxn-table.js';
import { getPilot, createSliderCommitTracker } from './achievements-pilot.js';

/* 4.8 Energy profiles: four one-step reactions on one set of axes, or a two-step profile, with each Eₐ measured from the
   valley before its peak. Energies are illustrative values in kJ/mol, chosen for the comparison; similar frequency
   factors are assumed. */
export const PROFILES = [
  { name: 'Four reactions on one set of axes', overlay: true, panels: [
    { label: 'R1', pts: [0, 48, 25] }, { label: 'R2', pts: [0, 90, -15] }, { label: 'R3', pts: [0, 65, -70] }, { label: 'R4', pts: [0, 55, -40] }] },
  { name: 'Two steps: which is slow? (I)', panels: [{ label: 'Two-step reaction', pts: [0, 70, 30, 50, -40] }] },
  { name: 'Two steps: which is slow? (II)', panels: [{ label: 'Two-step reaction', pts: [0, 35, 15, 85, -20] }] },
  { name: 'Two steps: a deep intermediate', panels: [{ label: 'Two-step reaction', pts: [0, 50, -40, 25, -60] }] },
  { name: 'Two steps: the smaller $E_\\text{a}$ is slow', panels: [{ label: 'Two-step reaction', pts: [0, 50, 20, 60, -30] }] },
];
/** Activation energies (each peak minus the valley before it), ΔH, and a SIMPLIFIED estimate of the rate-limiting step
 *  for a list of levels [R, TS, (I, TS,) P]. The estimate takes the largest climb from any valley to a later peak
 *  (the energetic span): from the reactants when an intermediate lies above them, from a deep intermediate that would
 *  build up. It assumes similar frequency factors and ignores concentrations; the page says so. Neither the largest
 *  single Eₐ nor the highest peak decides in every case (tested). */
const EA = rich('$E_\\text{a}$');   // the activation-energy symbol, typeset
const pm = v => (v < 0 ? '−' : v > 0 ? '+' : '') + Math.abs(v);
export function profileFacts(pts) {
  const ea = [], peaks = [];
  for (let i = 1; i < pts.length; i += 2) { ea.push(pts[i] - pts[i - 1]); peaks.push(pts[i] - pts[0]); }
  let span = -Infinity, slow = 0, from = 0;
  for (let j = 1; j < pts.length; j += 2) for (let i = 0; i < j; i += 2) if (pts[j] - pts[i] > span) { span = pts[j] - pts[i]; slow = (j - 1) / 2; from = i; }
  return { ea, peaks, dH: pts.at(-1) - pts[0], slow, span, from: from === 0 ? 'reactants' : 'intermediate' };
}

function m48(host) {
  let k = 0;
  const $ = shell(host, { label: 'energy profiles', title: 'Read the hill, not the drop',
    sub: 'Activation energy is measured from the valley before each peak. ΔH, the overall drop, says nothing about speed. The energies are illustrative, not measured data.',
    body: `${chips('k', PROFILES.map(p => p.name), 0, 'Profiles')}
      <div class="scroll fig-scroll"><svg viewBox="0 0 520 230" role="img" aria-labelledby="m48t"><title id="m48t">Energy profiles: potential energy against reaction progress</title><g id="m48g" ${SVGT}></g></svg></div>
      <p class="margin" id="m48e" aria-live="polite"></p><div id="m48d"></div>` });
  const draw = () => {
    const P = PROFILES[k], n = P.panels.length, W = 500 / n, Y = e => 112 - e * 0.95;
    let svg = `<path d="M14 12V214" stroke="currentColor" stroke-width="1.1"/><text x="10" y="10" font-size="11.5">energy</text>`;
    if (P.overlay) {
      // All reactions start from the same reactant level; each curve has its own dash pattern and is labelled at its peak and end.
      const dash = ['', '7 4', '2 4', '12 4 2 4'], y0 = Y(0);
      svg += `<path d="M20 ${y0}H500" stroke="currentColor" stroke-dasharray="2 3" stroke-width="0.8"/><text x="22" y="${y0 - 6}" font-size="11.5">reactants</text><text x="260" y="226" text-anchor="middle" font-size="12">reaction progress (each curve is a separate reaction)</text>`;
      P.panels.forEach((pn, j) => {
        const [r, top, prod] = pn.pts, px = 150 + j * 70, yt = Y(top), yp = Y(prod);
        svg += `<path d="M20 ${y0}H90C${(90 + px) / 2} ${y0} ${(90 + px) / 2} ${yt} ${px} ${yt}C${px + 40} ${yt} ${px + 40} ${yp} ${px + 80} ${yp}H452" fill="none" stroke="var(--part)" stroke-width="2.2" stroke-dasharray="${dash[j]}"/>
          <text x="${px}" y="${yt - 7}" text-anchor="middle" font-size="12">${esc(pn.label)}: <tspan font-style="italic">E</tspan><tspan baseline-shift="sub" font-size="75%">a</tspan> ${top - r}</text><text x="456" y="${yp + 4}" font-size="11.5">${esc(pn.label)} ${prod - r > 0 ? '+' : '−'}${Math.abs(prod - r)}</text>`;
      });
    } else P.panels.forEach((pn, j) => {
      const x0 = 18 + j * W, pts = pn.pts, dx = (W - 20) / (pts.length - 1 + 1), xs = pts.map((_, i) => x0 + dx * (i + 0.5));
      let d = `M${x0} ${Y(pts[0])}H${xs[0]}`;
      for (let i = 1; i < pts.length; i++) { const a = xs[i - 1], b = xs[i], m = (a + b) / 2; d += `C${m} ${Y(pts[i - 1])} ${m} ${Y(pts[i])} ${b} ${Y(pts[i])}`; }
      d += `H${x0 + W - 12}`;
      const f = profileFacts(pts);
      svg += `<path d="${d}" fill="none" stroke="var(--part)" stroke-width="2.4"/><text x="${x0 + (W - 12) / 2}" y="226" text-anchor="middle" font-size="12">${esc(pn.label)}</text>`;
      f.ea.forEach((ea, s) => {
        const xv = xs[2 * s + 1] , y1 = Y(pts[2 * s]), y2 = Y(pts[2 * s + 1]), slow = f.ea.length > 1 && s === f.slow;
        svg += `<path d="M${xs[2 * s]} ${y1}H${xv + 4}" stroke="currentColor" stroke-dasharray="2 3" stroke-width="0.8"/><path d="M${xv} ${y1}V${y2 + 3}m-4 7l4 -7l4 7" fill="none" stroke="${slow ? 'var(--bad)' : 'currentColor'}" stroke-width="1.6"/>
          <text x="${xv}" y="${y2 - 8}" text-anchor="middle" font-size="12"${slow ? ' fill="var(--bad)" font-weight="650"' : ''}><tspan font-style="italic">E</tspan><tspan baseline-shift="sub" font-size="75%">a</tspan> ${ea}</text>`;
      });
      svg += `<text x="${x0 + W - 14}" y="${Y(pts.at(-1)) + 15}" text-anchor="end" font-size="11.5">ΔH ${f.dH > 0 ? '+' : '−'}${Math.abs(f.dH)}</text>`;
    });
    $('m48g').innerHTML = svg;
    if (n > 1) {
      const all = P.panels.map(p => profileFacts(p.pts)), ea = all.map(f => f.ea[0]), slow = ea.indexOf(Math.max(...ea)), fast = ea.indexOf(Math.min(...ea)), dH = all.map(f => f.dH);
      const nm = i => P.panels[i].label;
      $('m48e').innerHTML = `Slowest: ${nm(slow)} (${EA} = ${ea[slow]} kJ/mol). Fastest: ${nm(fast)} (${EA} = ${ea[fast]} kJ/mol).<small>${nm(dH.indexOf(Math.min(...dH)))} releases the most energy, but ΔH does not set the rate: the height of the hill does. This assumes the reactions have similar frequency factors at the same temperature. Products are labelled with ΔH on the right.</small>`;
      putTable($('m48d'), dataTable('The numbers in the profiles (kJ/mol)', ['Reaction', '$E_\\text{a}$ (forward)', 'ΔH', '$E_\\text{a}$ (reverse)'], P.panels.map((p, i) => [p.label, String(ea[i]), (dH[i] < 0 ? '−' : '+') + Math.abs(dH[i]), String(ea[i] - dH[i])])));
    } else {
      const pts = P.panels[0].pts, f = profileFacts(pts);
      const why = f.slow === 0
        ? `Peak 1 (${pm(pts[1])}) is the top of the largest climb, from the reactants: forming the intermediate is the bottleneck, and the intermediate goes on over the lower peak 2 quickly.`
        : f.from === 'reactants'
          ? `The intermediate (${pm(pts[2])}) lies above the reactants, so little of it builds up, and it goes back over peak 1 more easily than it goes on: a fast equilibrium, then a slow step 2. The climb that matters runs from the reactants to peak 2: ${f.span} kJ/mol.`
          : `The intermediate (${pm(pts[2])}) lies below the reactants, so it builds up. The largest climb starts from the intermediate: ${f.span} kJ/mol to peak 2.${pts[1] > pts[3] ? ' Peak 1 is the highest point, and yet step 2 limits the rate: the highest peak alone does not decide.' : ''}`;
      $('m48e').innerHTML = `In this simplified picture, step ${f.slow + 1} limits the rate. ${EA}, each from the valley before it: step 1 ${f.ea[0]}, step 2 ${f.ea[1]} kJ/mol.<small>${why} Overall ΔH = ${f.dH < 0 ? '−' : '+'}${Math.abs(f.dH)} kJ/mol. The estimate assumes similar frequency factors and ignores concentrations. In a real mechanism, rates decide: a step is slow when its forward rate (rate constant times the concentrations it uses) is small compared with the competing rates around it, so energies alone are only a first guide.</small>`;
      putTable($('m48d'), dataTable('The levels in the profile (kJ/mol, reactants = 0)', ['Point', 'Energy'], [['Reactants', '0'], ['Peak 1', pm(pts[1])], ['Intermediate', pm(pts[2])], ['Peak 2', pm(pts[3])], ['Products', pm(pts[4])]]));
    }
  };
  onChips(host, 'k', i => { k = i; draw(); });
  draw();
}

/* 4.9 Mechanisms: choose a mechanism, set the starting concentrations and how much faster the fast steps are; the
   mechanism is simulated, each reactant is doubled in turn, and the measured orders are set beside the textbook ones. */
/** An order as shown in 4.9: a half-integer when within 0.01 of one, else two decimals. */
export const showOrder = x => (Math.abs(x - Math.round(x * 2) / 2) < 0.01 ? String(Math.round(x * 2) / 2) : x.toFixed(2));

/** Lesson 4.9: a mechanism from mechanism.js as an aligned table (src/rxn-table.js): one row per step with its speed
 *  beside it, the species that cancel struck through, the overall reaction set apart, and the intermediates named. */
export function mechLayout(m) {
  const net = overallOf(m), species = t => t.replace(/^\d+ /, ''), mids = new Set();
  const rows = m.steps.map((s, i) => {
    const arrow = s.label.includes('⇌') ? '⇌' : '→', [L, R] = s.label.split(` ${arrow} `);
    const cancel = [...L.split(' + '), ...R.split(' + ')].filter(t => !net[species(t)]);
    cancel.forEach(t => mids.add(species(t)));
    return { label: `Step ${i + 1}`, L, arrow, R, note: s.speed, cancel };
  });
  const [oL, oR] = m.overall.split(' → '), list = [...mids];
  rows.push({ label: 'Overall (sum of the steps)', L: oL, arrow: '→', R: oR, sum: true });
  return { kind: 'mech', caption: 'The mechanism, aligned: each step with its speed', rows,
    roles: `Intermediate${list.length > 1 ? 's' : ''}: ${list.length > 1 ? `${list.slice(0, -1).join(', ')} and ${list.at(-1)}` : list[0]} (formed in one step and used up in a later one).` };
}

function m49(host) {
  let k = 0, sp = 3, timer = 0, sliderTimer = 0, lastCheck = null;
  const conc = [0.6, 0.4];
  const $ = shell(host, { label: 'reaction mechanisms', title: 'Test a mechanism by running it',
    sub: 'A proposed mechanism is simulated step by step, with no shortcuts. Doubling each reactant in turn gives the order the mechanism predicts, as an initial-rate experiment would for the real reaction.',
    body: `${chips('k', MECHS.map(m => m.name), 0, 'Mechanism')}
      <div id="m49s"></div>
      <div class="ctrl">${slider('m49a', '[A]', 0.1, 1, 0.05, conc[0])}${slider('m49b', '[B]', 0.1, 1, 0.05, conc[1])}</div>
      <p class="lab" aria-hidden="true">How much faster the fast steps are</p>
      ${chips('s', SPEEDS.map(s => `${s}×`), sp, 'How much faster the fast steps are')}
      <div class="scroll fig-scroll"><svg viewBox="0 0 520 170" role="img" aria-labelledby="m49t"><title id="m49t">Bars comparing the simulated rate when each reactant is doubled</title><g id="m49g" ${SVGT}></g></svg></div>
      <p class="margin" id="m49e" aria-live="polite"></p><div id="m49d"></div>
      <details class="gb-assume"><summary>What the simulation assumes</summary><ul>
        <li>Hypothetical species, constant temperature and volume, and arbitrary but consistent units (M and s).</li>
        <li>Each step is elementary, so its rate law follows its coefficients. The slow step has k = 1; “speed-up” multiplies every fast rate constant and keeps each equilibrium constant fixed.</li>
        <li>As in the first moments of an initial-rate run, the reactants stay at their starting values while the intermediates build up and settle (fourth-order Runge–Kutta integration). The rate is then read as the rate at which product appears.</li>
        <li>The shortcut rate law (slow step, with any fast equilibrium used to replace the intermediate) is a limit: it holds when the fast steps are much faster than the slow one. The simulation instead finds the steady state, in which each intermediate is used as fast as it forms; at 1× the two differ, and the orders found by doubling are apparent orders that depend on the concentrations chosen.</li>
        <li>A simulation shows only what a proposed mechanism predicts. The real rate law is found by experiment, and a mechanism is supported (never proved) when its prediction matches it.</li></ul></details>` });
  const run = () => {
    const m = MECHS[k], [r1, r2] = m.reactants, start = { [r1]: conc[0], [r2]: conc[1] }, res = measure(m, start, SPEEDS[sp]);
    $('m49s').innerHTML = rxnTable(mechLayout(m));
    host.querySelector('label[for="m49a"]').textContent = `[${r1}]`;
    host.querySelector('label[for="m49b"]').textContent = `[${r2}]`;
    $('m49ao').textContent = `${conc[0].toFixed(2)} M`;
    $('m49bo').textContent = `${conc[1].toFixed(2)} M`;
    const f = [1, res.runs[r1].rate / res.base.rate, res.runs[r2].rate / res.base.rate], Y = v => 140 - v * 28;
    const names = ['starting values', `[${r1}] doubled`, `[${r2}] doubled`];
    $('m49g').innerHTML = `<path d="M40 140H500" stroke="currentColor"/>${[1, 2, 4].map(v => `<path d="M40 ${Y(v)}H500" stroke="currentColor" opacity="0.18"/><text x="34" y="${Y(v) + 4}" text-anchor="end" font-size="11">×${v}</text>`).join('')}
      ${f.map((v, i) => `<rect x="${80 + i * 150}" y="${Y(v)}" width="90" height="${140 - Y(v)}" fill="var(--part)" opacity="${i ? 0.85 : 0.45}"/><text x="${125 + i * 150}" y="${Y(v) - 6}" text-anchor="middle" font-size="12.5" font-weight="650">×${v.toFixed(2)}</text><text x="${125 + i * 150}" y="158" text-anchor="middle" font-size="12">${esc(names[i])}</text>`).join('')}`;
    const o = res.orders, show = showOrder;
    const agree = m.reactants.every(x => Math.abs(o[x] - m.orders[x]) < 0.02);
    lastCheck = { mechId: m.id, agree };
    const sup = t => esc(t).replace(/\^([\d.½−-]+)/g, '<sup>$1</sup>');
    $('m49e').innerHTML = `Simulated from the mechanism: rate ∝ [${r1}]<sup>${show(o[r1])}</sup>[${r2}]<sup>${show(o[r2])}</sup>${agree ? '' : ' (apparent orders at these concentrations)'}. Shortcut rate law: ${sup(m.law)}. ${agree ? 'They agree.' : 'They do not agree: the fast steps are not fast enough for the shortcut.'}<small>${sup(agree ? m.why : m.ss)}</small>`;
    putTable($('m49d'), dataTable('The simulated runs', ['Run', `[${r1}] (M)`, `[${r2}] (M)`, 'Rate (M/s)', 'Factor', 'Order (from doubling)'],
      [['Starting values', conc[0].toFixed(2), conc[1].toFixed(2), res.base.rate.toExponential(3), '1', ''],
       [`[${r1}] doubled`, (2 * conc[0]).toFixed(2), conc[1].toFixed(2), res.runs[r1].rate.toExponential(3), f[1].toFixed(3), o[r1].toFixed(3)],
       [`[${r2}] doubled`, conc[0].toFixed(2), (2 * conc[1]).toFixed(2), res.runs[r2].rate.toExponential(3), f[2].toFixed(3), o[r2].toFixed(3)]]));
  };
  const recordCurrent = () => {
    if (lastCheck) getPilot().recordM49ShortcutCheck(lastCheck.mechId, lastCheck.agree);
  };
  const sliderTracker = createSliderCommitTracker({ dwellMs: 500, onCommit: v => { if (v) recordCurrent(); } });
  const scheduleSliderCommit = () => {
    clearTimeout(sliderTimer);
    sliderTracker.onChange(true, Date.now());
    sliderTimer = setTimeout(() => {
      if (timer) { clearTimeout(timer); timer = 0; run(); }
      sliderTracker.tick(Date.now());
    }, 520);
  };
  const flushSlider = () => {
    clearTimeout(sliderTimer);
    sliderTimer = 0;
    if (timer) { clearTimeout(timer); timer = 0; run(); }
    sliderTracker.flush();
  };
  const later = () => { clearTimeout(timer); timer = setTimeout(() => { timer = 0; run(); }, 60); };
  $('m49a').addEventListener('input', e => { conc[0] = Number(e.target.value); later(); scheduleSliderCommit(); });
  $('m49b').addEventListener('input', e => { conc[1] = Number(e.target.value); later(); scheduleSliderCommit(); });
  $('m49a').addEventListener('blur', flushSlider);
  $('m49b').addEventListener('blur', flushSlider);
  onChips(host, 'k', i => { clearTimeout(sliderTimer); sliderTimer = 0; clearTimeout(timer); timer = 0; sliderTracker.onChange(null, Date.now()); k = i; run(); recordCurrent(); });
  onChips(host, 's', i => { clearTimeout(sliderTimer); sliderTimer = 0; clearTimeout(timer); timer = 0; sliderTracker.onChange(null, Date.now()); sp = i; run(); recordCurrent(); });
  run();
}

export default { '4.8': m48, '4.9': m49 };
