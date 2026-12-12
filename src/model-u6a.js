// Working models for lessons 6.1–6.2 (Phase S2.2). No new chemistry engine: every pH comes from src/acidbase.js (charge
// and mass balance with water, tested in test/acidbase.test.mjs), and every constant from src/data/constants.js.
// 6.1 (M6.1 pH scale): a strong acid, a strong base or pure water at a chosen concentration; tenfold dilution or
//     concentration after a prediction; the book's 25 °C Kw or, in the College mode, an IAPWS value at another temperature.
// 6.2 (M6.2 strength ladder): the register's acids on a pKa scale, each joined to its conjugate base on the mirrored pKb
//     scale; pairs, amphiprotic and polyprotic views, a strength-against-concentration view, and a predict-then-check ranking.
// Logic is exported and tested (test/part6-models.test.mjs) against closed forms written in the test, not against itself.
import { esc, shell, slider, chips, onChips, dataTable, putTable, sci, ionic, SVGT } from './model-kit.js';
import { rich } from './math.js';
import { solve, activityEstimate } from './acidbase.js';
import { WATER, ACIDS, SOURCES, acidById, idealSaturation, acidComponent, METAL_HYDROLYSIS } from './data/constants.js';

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const pow10 = e => `10${e < 0 ? '⁻' : ''}${String(Math.abs(e)).replace(/\d/g, d => SUP[d])}`;
/** Decimal places shown in a pK value as published (4.756 → 3, 1.99 → 2). */
export const placesOf = p => (String(p).split('.')[1] ?? '').length;

/* ------------------------------------------------------------------ 6.1 the pH scale -------------------------- */
/** Temperature modes. The book's rounded 25 °C value is one mode; each IAPWS row is another. A calculation uses one. */
export const MODES = [
  { id: 'book', tC: 25, Kw: WATER.intro.Kw, pKw: WATER.intro.pKw, evaluated: false, label: '25 °C, book value' },
  ...WATER.temperatures.rows.map(r => ({ id: `iapws${r.tC}`, tC: r.tC, Kw: 10 ** -r.pKw, pKw: r.pKw, evaluated: true, label: `${r.tC} °C (IAPWS)` })),
];
/** The largest Ca(OH)₂ concentration offered: rounded DOWN from the ideal 25 °C saturation estimate (itself a lower bound
 *  on the real solubility), so the model never offers more than can dissolve. 25 °C only. */
export const CAOH2_MAX = Math.floor(idealSaturation('portlandite') * 1000) / 1000;
/** Solutes. Strong acids enter the engine as their spectator anion, strong bases as their cation (Ca²⁺, charge +2, so
 *  two OH⁻ per formula unit). Ba(OH)₂ and Sr(OH)₂ are not offered: the register has no verified solubility for them. */
export const SOLUTES = [
  { id: 'water', label: 'Pure water', kind: 'water' },
  { id: 'HCl', label: '$\\ce{HCl}$', kind: 'acid', ion: { name: 'Cl⁻', charge: -1 } },
  { id: 'HNO3', label: '$\\ce{HNO3}$', kind: 'acid', ion: { name: 'NO₃⁻', charge: -1 } },
  { id: 'NaOH', label: '$\\ce{NaOH}$', kind: 'base', ion: { name: 'Na⁺', charge: 1 } },
  { id: 'KOH', label: '$\\ce{KOH}$', kind: 'base', ion: { name: 'K⁺', charge: 1 } },
  { id: 'CaOH2', label: '$\\ce{Ca(OH)2}$', kind: 'base', ion: { name: 'Ca²⁺', charge: 2 }, maxC: CAOH2_MAX, only25: true },
];
export const LOG_C = { min: -10, max: 1 };   // 10⁻¹⁰ to 10 M on the slider (typed entry: the same range)

/** Whether a solute may be used in a temperature mode, with the reason when it may not. */
export function available(solute, mode) {
  if (solute.only25 && mode.tC !== 25) return { ok: false, why: 'Calcium hydroxide is offered only at 25 °C: its solubility falls as the temperature rises, and the book has no verified value at other temperatures.' };
  return { ok: true };
}
/** The largest log C allowed for a solute. */
export const maxLogC = s => (s.maxC ? Math.log10(s.maxC) : LOG_C.max);

/** The state of the pH model: engine result plus everything the page shows. C in mol/L of the solute as written. */
export function phState(solute, C, mode) {
  if (!available(solute, mode).ok) throw new RangeError(available(solute, mode).why);
  if (solute.kind !== 'water' && !(C >= 10 ** LOG_C.min * (1 - 1e-9) && C <= 10 ** maxLogC(solute) * (1 + 1e-9))) throw new RangeError('Concentration outside the range offered for this solute.');
  const comps = solute.kind === 'water' ? [] : [{ type: 'ion', name: solute.ion.name, C, charge: solute.ion.charge }];
  const st = solve(comps, { Kw: mode.Kw });
  const pH = st.pH, pOH = mode.pKw - pH, neutral = mode.pKw / 2;
  const rel = Math.log10(st.h / st.oh);   // 0 when neutral
  const kind = Math.abs(rel) < 1e-9 ? 'neutral' : rel > 0 ? 'acidic' : 'basic';
  const notes = [...st.warnings];
  if (solute.kind !== 'water' && C > 0.1 && C <= 1) notes.push('Above about 0.1 M the ideal treatment (concentration for activity) weakens.');
  if (solute.kind !== 'water' && C > 1) notes.push('Above 1 M this is outside the range where the model is reliable: the value is a formula result, not a prediction of what a meter reads.');
  // the simple strong-electrolyte value, for comparison: what the tenfold rule assumes (ignoring water)
  const simple = solute.kind === 'acid' ? -Math.log10(C) : solute.kind === 'base' ? mode.pKw + Math.log10(Math.abs(solute.ion.charge) * C) : neutral;
  let davies = null;
  if (solute.kind !== 'water' && st.ionicStrength > 1e-3) { const a = activityEstimate(comps, { Kw: mode.Kw }); if (a.valid) davies = a; }
  return { pH, pOH, h: st.h, oh: st.oh, neutral, kind, simple, notes, davies, ionicStrength: st.ionicStrength };
}

/** The pH axis: −1 to 15 at least, widened to include the value; 0–14 marked as the common range, never a limit. */
export function phAxis(pH) {
  return { lo: Math.min(-1, Math.floor(pH) - 1), hi: Math.max(15, Math.ceil(pH) + 1), band: [0, 14] };
}

/** The four predictions offered before a tenfold step, and the one that is right. dir: −1 dilute, +1 concentrate. */
export function predictionFor(solute, before, after, dir) {
  const d = after.pH - before.pH;
  if (solute.kind === 'water') return { options: ['The pH does not change'], right: 0 };
  const acid = solute.kind === 'acid', up = (acid ? -dir : dir) > 0;   // does the pH rise?
  const word = up ? 'rises' : 'falls';
  const options = [`The pH ${word} by about 1`, `The pH ${word}, but by clearly less than 1`, 'The pH crosses the neutral point', `The pH ${up ? 'falls' : 'rises'}`];
  const crossed = Math.sign(before.pH - before.neutral) !== Math.sign(after.pH - after.neutral) && Math.abs(after.pH - after.neutral) > 1e-9 && Math.abs(before.pH - before.neutral) > 1e-9;
  const right = crossed ? 2 : Math.sign(d) !== (up ? 1 : -1) ? 3 : Math.abs(Math.abs(d) - 1) <= 0.05 ? 0 : 1;
  return { options, right, d };
}

/** Display: a concentration to 2 significant figures, and a p-value to 2 decimal places (one per significant figure). */
const conc = c => sci(c, 2);
const pv = p => p.toFixed(2).replace('-', '−');

function m61(host) {
  let s = 1, mode = MODES[0], logC = -3, pending = null;
  const steps = [];
  const $ = shell(host, { label: 'pH scale', title: 'The pH scale, and what dilution does',
    sub: 'Choose a solution and a concentration. Before each tenfold step, predict what will happen to the pH, then check.',
    body: `${chips('so', SOLUTES.map(x => x.label), 1, 'Solution')}
      <div class="ctrl">${slider('m61c', 'log of concentration (mol/L)', LOG_C.min, LOG_C.max, 0.1, logC)}</div>
      <div class="pick"><label for="m61t">or type a concentration (M)</label><input id="m61t" type="text" inputmode="decimal" size="9" autocomplete="off"><button type="button" class="btn2 sm ghost" id="m61go">Set</button></div>
      <div class="pick"><button type="button" class="btn2" id="m61dil">Dilute ×10</button><button type="button" class="btn2 ghost" id="m61con">Concentrate ×10</button><button type="button" class="btn2 sm ghost" id="m61reset">Clear the steps</button></div>
      <div id="m61p" class="m53-w" aria-live="polite"></div>
      <div class="scroll fig-scroll"><svg id="m61s" viewBox="0 0 520 150" role="img" aria-labelledby="m61st"><title id="m61st">pH scale</title><g id="m61g" ${SVGT}></g></svg></div>
      <div id="m61r" class="gb-read" aria-live="polite"></div>
      <div id="m61w" class="gs-warn" aria-live="polite"></div>
      <p class="lab">Temperature (25 °C uses the book’s Kw; the others are the College extension, with evaluated IAPWS values)</p>${chips('md', MODES.map(m => m.label), 0, 'Temperature and value of Kw')}
      <p id="m61m" class="aside"></p>
      <div id="m61log"></div>
      <div id="m61k"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>Ideal solutions: concentrations are used in place of activities. The Davies figure, shown above 0.001 M, is only an estimate of the activity-based pH.</li>
        <li>HCl, HNO₃, NaOH, KOH and Ca(OH)₂ are strong electrolytes, completely ionized once dissolved. The pH is found from the full charge balance including water’s own ions (src/acidbase.js), so very dilute solutions approach neutral and never cross it.</li>
        <li>25 °C uses the book’s rounded Kw = 1.0 × 10⁻¹⁴. Other temperatures use IAPWS R11-24 (2024) values for liquid water at 0.1 MPa (saturated liquid at 100 °C); measured values generally agree with them to within 0.05 in pKw. The two are never mixed in one calculation.</li>
        <li>Calcium hydroxide is offered up to ${CAOH2_MAX} M at 25 °C only: below the ideal saturation estimate from its solubility product (USGS WATEQ4F, about 0.012 M, itself a lower bound on the real solubility). Barium and strontium hydroxides are not offered, because the book has no verified solubility for them.</li>
        <li>Concentrations from 10⁻¹⁰ to 10 M. Above about 0.1 M the ideal treatment weakens, and above 1 M the pH is a formula result rather than a reliable prediction. Values are shown to 2 significant figures, and pH to 2 decimal places.</li></ul></details>` });
  const S = () => SOLUTES[s];
  const C = () => 10 ** logC;
  const syncControls = () => {
    const max = maxLogC(S()), water = S().kind === 'water';
    const sl = $('m61c'); sl.max = String(max); sl.disabled = water; if (logC > max) logC = max; sl.value = String(logC);
    $('m61co').textContent = water ? 'pure water' : `${conc(C())} M`;
    $('m61dil').disabled = water || logC - 1 < LOG_C.min - 1e-9; $('m61con').disabled = water || logC + 1 > max + 1e-9;
    $('m61t').disabled = water; $('m61go').disabled = water;
    host.querySelectorAll('[data-so]').forEach((b, i) => { const ok = available(SOLUTES[i], mode).ok; b.disabled = !ok; b.title = ok ? '' : available(SOLUTES[i], mode).why; });
    const blocked = SOLUTES.filter(x => !available(x, mode).ok);
    $('m61m').textContent = `${mode.evaluated ? `Evaluated value: pKw = ${mode.pKw.toFixed(2)} at ${mode.tC} °C, so neutral is pH ${(mode.pKw / 2).toString()}.` : 'Book value: Kw = 1.0 × 10⁻¹⁴, pKw = 14.00, so neutral is pH 7.00.'}${blocked.length ? ` ${blocked.map(x => available(x, mode).why).join(' ')}` : ''}`;
  };
  const drawAxis = st => {
    const ax = phAxis(st.pH), X = v => 20 + (v - ax.lo) / (ax.hi - ax.lo) * 480;
    let g = `<rect x="${X(ax.band[0]).toFixed(1)}" y="34" width="${(X(ax.band[1]) - X(ax.band[0])).toFixed(1)}" height="24" fill="var(--part)" opacity="0.12"/>`;
    g += `<text x="${X(7).toFixed(1)}" y="28" text-anchor="middle" font-size="11">common range 0–14 (not a limit)</text>`;
    g += `<path d="M20 58H500" stroke="currentColor"/>`;
    for (let t = ax.lo; t <= ax.hi; t++) g += `<path d="M${X(t).toFixed(1)} 58V64" stroke="currentColor"/>${(ax.hi - ax.lo <= 16 || t % 2 === 0) ? `<text x="${X(t).toFixed(1)}" y="77" text-anchor="middle" font-size="11">${String(t).replace('-', '−')}</text>` : ''}`;
    g += `<text x="20" y="92" font-size="11">pH (acidic ←)</text><text x="500" y="92" text-anchor="end" font-size="11">(→ basic)</text>`;
    g += `<path d="M${X(st.neutral).toFixed(1)} 34V64" stroke="currentColor" stroke-dasharray="3 2"/><text x="${X(st.neutral).toFixed(1)}" y="108" text-anchor="middle" font-size="11">neutral, pH ${mode.evaluated ? String(mode.pKw / 2) : '7.00'}</text>`;
    g += `<path d="M${X(st.pH).toFixed(1)} 36L${(X(st.pH) - 7).toFixed(1)} 22H${(X(st.pH) + 7).toFixed(1)}Z" fill="var(--part)"/><path d="M${X(st.pH).toFixed(1)} 36V58" stroke="var(--part)" stroke-width="3"/>`;
    g += `<text x="${X(st.pH).toFixed(1)}" y="132" text-anchor="middle" font-size="12" font-weight="600">pH ${pv(st.pH)}, pOH ${pv(st.pOH)}</text>`;
    $('m61g').innerHTML = g;
    $('m61s').setAttribute('aria-label', `pH scale from ${ax.lo} to ${ax.hi}, with 0 to 14 shaded as the common range. The solution is at pH ${pv(st.pH)}; neutral is at pH ${mode.evaluated ? mode.pKw / 2 : '7.00'}.`);
  };
  const draw = () => {
    syncControls();
    const st = phState(S(), C(), mode);
    drawAxis(st);
    const kindText = st.kind === 'neutral' ? 'neutral: [H₃O⁺] = [OH⁻]' : st.kind === 'acidic' ? 'acidic: [H₃O⁺] > [OH⁻]' : 'basic: [OH⁻] > [H₃O⁺]';
    const ratio = st.h / st.oh;
    $('m61r').innerHTML = [['pH', pv(st.pH)], ['pOH', pv(st.pOH)], ['[H₃O⁺]', `${conc(st.h)} M`], ['[OH⁻]', `${conc(st.oh)} M`]].map(([k, v]) => `<p class="gb-p"><span class="lab">${k}</span><b>${v}</b></p>`).join('')
      + `<p class="gb-p gb-cmp"><span class="lab">The solution is</span><b>${kindText}</b><small>[H₃O⁺] ÷ [OH⁻] = ${sci(ratio, 2)}${S().kind !== 'water' ? `; ignoring water’s own ions would give pH ${pv(st.simple)}` : ''}${st.davies ? `; Davies estimate of the activity-based pH: ${pv(st.davies.pHa)}` : ''}</small></p>`;
    $('m61w').textContent = st.notes.join(' ');
    putTable($('m61log'), steps.length ? dataTable(`Your steps (${steps.length})`, ['Step', 'Solution', 'Concentration (M)', 'Temperature', 'pH', 'pOH', '[H₃O⁺] (M)', '[OH⁻] (M)'], steps.map((x, i) => [String(i + 1), ...x])) : '');
    putTable($('m61k'), dataTable('Neutral pH at each temperature (IAPWS R11-24)', ['Temperature', 'pKw', 'Kw', 'Neutral pH = pKw ÷ 2'], MODES.filter(m => m.evaluated).map(m => [`${m.tC} °C`, m.pKw.toFixed(2), sci(m.Kw, 2), String(m.pKw / 2)])));
    return st;
  };
  const record = st => steps.push([S().kind === 'water' ? 'pure water' : S().id.replace('OH2', '(OH)₂').replace('NO3', 'NO₃'), S().kind === 'water' ? '—' : conc(C()), mode.label, pv(st.pH), pv(st.pOH), conc(st.h), conc(st.oh)]);
  const ask = dir => {
    const before = phState(S(), C(), mode), after = phState(S(), 10 ** (logC + dir), mode), p = predictionFor(S(), before, after, dir);
    pending = { dir, before, after, p };
    $('m61p').innerHTML = `<p><b>Predict first.</b> ${dir < 0 ? 'Diluting' : 'Concentrating'} tenfold, from ${conc(C())} M to ${conc(10 ** (logC + dir))} M. What happens to the pH (now ${pv(before.pH)})?</p>
      <div class="chips" role="group" aria-label="Your prediction">${p.options.map((o, i) => `<button type="button" data-pr="${i}">${esc(o)}</button>`).join('')}<button type="button" data-pr="-1">Show me without predicting</button></div>`;
    host.querySelectorAll('[data-pr]').forEach(b => b.addEventListener('click', () => reveal(Number(b.dataset.pr))));
    host.querySelector('[data-pr]')?.focus();
  };
  const reveal = choice => {
    const { dir, before, after, p } = pending; pending = null;
    logC += dir; record(phState(S(), C(), mode)); const st = draw();
    const verdict = choice < 0 ? '' : choice === p.right ? '<b>Right.</b> ' : `<b>Not quite:</b> the answer is “${esc(p.options[p.right])}”. `;
    const near = Math.abs(after.pH - after.neutral) < 1.5;
    const why = p.right === 0 ? `A tenfold change in a strong ${S().kind}’s concentration changes [${S().kind === 'acid' ? 'H₃O⁺' : 'OH⁻'}] tenfold, so the pH moves by log 10 = 1.`
      : `Water’s own ions matter here: the ${S().kind}’s ions are no longer much more concentrated than the ${conc(Math.sqrt(mode.Kw))} M that water supplies, so the pH changes by less than 1${near ? ' and only approaches neutral' : ''}.`;
    $('m61p').innerHTML = `<p>${verdict}pH ${pv(before.pH)} → ${pv(st.pH)} (a change of ${(after.pH - before.pH >= 0 ? '+' : '−') + Math.abs(after.pH - before.pH).toFixed(2)}). ${why}</p>`;
    const back = $(dir < 0 ? 'm61dil' : 'm61con'); (back.disabled ? $('m61c') : back).focus();
  };
  onChips(host, 'so', i => { s = i; pending = null; $('m61p').innerHTML = ''; if (S().maxC && logC > maxLogC(S())) logC = Math.floor(maxLogC(S()) * 10) / 10; draw(); });
  onChips(host, 'md', i => { mode = MODES[i]; pending = null; $('m61p').innerHTML = ''; if (!available(S(), mode).ok) { s = 1; host.querySelectorAll('[data-so]').forEach((b, j) => b.setAttribute('aria-pressed', String(j === 1))); } draw(); });
  $('m61c').addEventListener('input', e => { logC = Number(e.target.value); pending = null; $('m61p').innerHTML = ''; draw(); });
  const typed = () => {
    const v = Number(String($('m61t').value).replace(',', '.').replace(/\s*[x×]\s*10\^?/i, 'e').replace('−', '-'));
    if (!(v > 0) || Math.log10(v) < LOG_C.min - 1e-9 || Math.log10(v) > maxLogC(S()) + 1e-9) { $('m61w').textContent = `Enter a concentration from 1 × 10⁻¹⁰ M to ${S().maxC ? `${S().maxC} M (the limit for calcium hydroxide at 25 °C)` : '10 M'}.`; return; }
    logC = Math.log10(v); draw();
  };
  $('m61go').addEventListener('click', typed);
  $('m61t').addEventListener('keydown', e => { if (e.key === 'Enter') typed(); });
  $('m61dil').addEventListener('click', () => ask(-1));
  $('m61con').addEventListener('click', () => ask(1));
  $('m61reset').addEventListener('click', () => { steps.length = 0; draw(); });
  draw();
}

/* ------------------------------------------------------------------ 6.2 the strength ladder ------------------- */
/** Register acids not shown on the ladder (A9.31): the Part 6 lessons do not use them. Like formic and acetic acids, their
 *  values come from the IUPAC Digitized pKa Dataset v2.4a (CC BY-NC 4.0; owner decision D4, 2026-12-01). */
export const EXCLUDED_IUPAC = ['benzoic', 'methylammonium', 'pyridinium'];
/** The conjugate pair of each register step, as formulas (checked against the register's equilibrium text in the tests). */
export const PAIRS = {
  acetic: [['CH3COOH', 'CH3COO-']], formic: [['HCOOH', 'HCOO-']], hydrofluoric: [['HF', 'F-']],
  ammonium: [['NH4+', 'NH3']], carbonic: [['H2CO3', 'HCO3-'], ['HCO3-', 'CO3^2-']], hydrogensulfate: [['HSO4-', 'SO4^2-']],
  phosphoric: [['H3PO4', 'H2PO4-'], ['H2PO4-', 'HPO4^2-'], ['HPO4^2-', 'PO4^3-']],
};
export const STRONG = [['HClO4', 'ClO4-'], ['HI', 'I-'], ['HBr', 'Br-'], ['HCl', 'Cl-'], ['H2SO4', 'HSO4-'], ['HNO3', 'NO3-']];
const SHORT = { CODATA: 'CODATA (1989)', BP49: 'Bates and Pinching (1949)', BA43: 'Bates and Acree (1943)', B51: 'Bates (1951)', IUPACDS: 'IUPAC dataset', WQ4F: 'USGS WATEQ4F' };
const KW = WATER.intro.Kw, PKW = WATER.intro.pKw;
/** Every rung of the ladder: one acid step from the register, with its conjugate base, at 25 °C with the book's Kw. */
export const RUNGS = ACIDS.filter(a => !EXCLUDED_IUPAC.includes(a.id)).flatMap(a => a.pKa.map((pKa, j) => {
  const [acid, base] = PAIRS[a.id][j], dp = placesOf(pKa), dpb = Math.min(dp, 2);
  return { id: `${a.id}:${j}`, parent: a.id, step: j + 1, steps: a.pKa.length, acid, base, pKa, Ka: 10 ** -pKa, KaSf: Math.max(dp, 1),
    pKb: Number((PKW - pKa).toFixed(dpb)), Kb: KW / 10 ** -pKa, KbSf: Math.max(dpb, 1), status: a.stepStatus?.[j] ?? a.status,
    sources: [...new Set(a.sources.map(x => x.source))], name: a.name };
})).sort((x, y) => x.pKa - y.pKa);
/** Species that are the acid of one rung and the base of another. */
export const AMPHIPROTIC = [...new Set(RUNGS.map(r => r.acid))].filter(f => RUNGS.some(r => r.base === f)).map(f => {
  const asAcid = RUNGS.find(r => r.acid === f), asBase = RUNGS.find(r => r.base === f);
  return { f, Ka: asAcid.Ka, KaSf: asAcid.KaSf, Kb: KW / asBase.Ka, role: asAcid.Ka > KW / asBase.Ka ? 'acid' : 'base', asAcid: asAcid.id, asBase: asBase.id };
});
/** Ranking sets for the predict-then-check task. */
export const RANK_SETS = [['formic:0', 'ammonium:0', 'hydrogensulfate:0'], ['phosphoric:1', 'phosphoric:0', 'carbonic:1'], ['carbonic:0', 'phosphoric:2', 'hydrofluoric:0'], ['acetic:0', 'phosphoric:1', 'formic:0']];
/** For the strength-or-concentration view: a solution of the rung's parent acid at C (a charged acid gets a spectator
 *  counter-ion, so the solution is electrically neutral), solved by the engine; `fraction` has lost at least `step` protons. */
export function strengthState(r, C) {
  const comp = acidComponent(r.parent, C), comps = [comp];
  let spectator = null;
  if (comp.charge > 0) { comps.push({ type: 'ion', name: 'Cl⁻', C: C * comp.charge, charge: -1 }); spectator = 'Cl⁻'; }
  if (comp.charge < 0) { comps.push({ type: 'ion', name: 'Na⁺', C: -C * comp.charge, charge: 1 }); spectator = 'Na⁺'; }
  const st = solve(comps), fr = st.species[comp.name];
  return { pH: st.pH, fraction: fr.slice(r.step).reduce((x, y) => x + y, 0) / C, spectator, state: st };
}
/** Check a ranking (ids listed strongest first). */
export function checkRanking(ids) {
  const want = [...ids].sort((a, b) => rung(a).pKa - rung(b).pKa);
  return { right: want.every((x, i) => x === ids[i]), want };
}
export const rung = id => RUNGS.find(r => r.id === id);
/** Ladder label positions: true y for each pKa, then labels pushed apart to at least `gap` (keeps the order). */
export function labelYs(ys, gap, top, bottom) {
  const out = [...ys];
  for (let i = 1; i < out.length; i++) if (out[i] < out[i - 1] + gap) out[i] = out[i - 1] + gap;
  const over = out.at(-1) - bottom;
  if (over > 0) for (let i = out.length - 1; i >= 0; i--) { out[i] -= over; if (i && out[i - 1] > out[i] - gap) out[i - 1] = Math.min(out[i - 1], out[i] - gap); }
  return out.map(y => Math.max(top, y));
}

const ce = f => `$\\ce{${f}}$`;
const K = t => rich(`$K_\\text{${t}}$`), pK = t => rich(`$\\text{p}K_\\text{${t}}$`);
/** pKb shown to the decimal places the book's Kw allows (at most two). */
export const pkb = r => r.pKb.toFixed(Math.min(placesOf(r.pKa), 2));
const kText = (k, sf) => sci(k, sf);
function m62(host) {
  let view = 0, sel = RUNGS.findIndex(r => r.parent === 'acetic'), set = 0, cLog = -1;
  const VIEWS = ['All pairs', 'Amphiprotic species', 'Polyprotic acids', 'Strength or concentration?'];
  const $ = shell(host, { label: 'acid–base strength ladder', title: 'Acids and their conjugate bases on one ladder',
    sub: 'Each acid sits at its pKa; its conjugate base sits level with it on the pKb scale, which runs the other way. Select a pair, or rank three acids before checking.',
    body: `${chips('vw', VIEWS, 0, 'View')}
      <div class="scroll fig-scroll"><svg id="m62s" viewBox="0 0 520 430" role="img" aria-labelledby="m62st"><title id="m62st">Strength ladder</title><g id="m62g" ${SVGT}></g></svg></div>
      <div class="pick"><label for="m62sel">Pair</label><select id="m62sel">${RUNGS.map((r, i) => `<option value="${i}">${esc(lab(r.acid))} / ${esc(lab(r.base))}</option>`).join('')}</select></div>
      <div id="m62d" class="m53-w" aria-live="polite"></div>
      <div id="m62v"></div>
      <h3 class="m52-h">Predict, then check: rank three acids</h3>
      <div id="m62rk"></div>
      <div id="m62list"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>Every pKa is from the book’s constants register: values at 25 °C, as published or as rounded in the register (USGS WATEQ4F values to two decimals), each with its status (“evaluated”, or “single source” when only one evaluated source was found). Acetic acid’s value is graded approximate (±0.04) by the IUPAC dataset. Nothing on the ladder is estimated or invented.</li>
        <li>pKb = 14.00 − pKa and Kb = Kw ÷ Ka use the book’s rounded Kw = 1.0 × 10⁻¹⁴, so pKb has at most two decimal places and Kb at most two significant figures.</li>
        <li>Three acids in the register (benzoic acid, methylammonium and pyridinium ions) are not shown, because the Part 6 lessons do not use them. Like formic and acetic acids, their values come from the IUPAC Digitized pKa Dataset (CC BY-NC 4.0; see Credits).</li>
        <li>Strong acids are drawn above the ladder without numbers: in water their Ka values are too large to measure usefully, and their conjugate bases do not act as bases.</li>
        <li>The “Strength or concentration?” view uses the book’s acid–base solver (src/acidbase.js) for the fraction ionized and the pH; lesson 6.3 shows how to calculate them.</li></ul></details>` });
  const R = () => RUNGS[sel];
  const pretty = f => rich(ce(f));
  const drawLadder = () => {
    const top = 70, bottom = 410, Y = p => top + (p - 0) / 14 * (bottom - top);
    const ys = RUNGS.map(r => Y(r.pKa)), ly = labelYs(ys, 21, top - 6, bottom + 4);
    const amph = new Set(AMPHIPROTIC.map(a => a.f)), poly = new Set(['phosphoric', 'carbonic', 'hydrogensulfate']);
    let g = `<text x="10" y="14" font-size="11">stronger acid ↑</text><text x="510" y="14" text-anchor="end" font-size="11">stronger base ↓</text>`;
    g += `<rect x="140" y="22" width="240" height="30" rx="4" fill="var(--part)" opacity="0.10"/><text x="260" y="34" text-anchor="middle" font-size="11">Strong acids: complete in water</text><text x="260" y="48" text-anchor="middle" font-size="10.5">${STRONG.map(x => x[0].replace(/(\d)/g, d => '₀₁₂₃₄₅₆₇₈₉'[d])).join(', ')} (conjugate bases: negligible as bases)</text>`;
    g += `<path d="M240 ${top}V${bottom}M280 ${top}V${bottom}" stroke="currentColor"/>`;
    for (let t = 0; t <= 14; t += 2) g += `<path d="M236 ${Y(t)}H240M280 ${Y(t)}H284" stroke="currentColor"/>`;
    g += `<text x="260" y="${top - 2}" text-anchor="middle" font-size="10">0 | 14</text><text x="260" y="${bottom + 12}" text-anchor="middle" font-size="10">14 | 0</text>`;
    g += `<text x="232" y="${top - 10}" text-anchor="end" font-size="11">pKa</text><text x="288" y="${top - 10}" font-size="11">pKb</text>`;
    RUNGS.forEach((r, i) => {
      const on = i === sel, faded = (view === 1 && !(amph.has(r.acid) || amph.has(r.base))) || (view === 2 && !poly.has(r.parent));
      const op = faded ? 0.3 : 1, w = on ? 3 : 1.4, col = on ? 'var(--part)' : 'currentColor', dash = r.status === 'single source' ? ' stroke-dasharray="4 3"' : '';
      g += `<g opacity="${op}"><path d="M240 ${ys[i].toFixed(1)}H280" stroke="${col}" stroke-width="${w}"${dash}/>`
        + `<path d="M222 ${ly[i].toFixed(1)}L240 ${ys[i].toFixed(1)}M280 ${ys[i].toFixed(1)}L298 ${ly[i].toFixed(1)}" stroke="${col}" stroke-width="0.8"/>`
        + `<text x="218" y="${(ly[i] + 4).toFixed(1)}" text-anchor="end" font-size="11.5"${on ? ' font-weight="700"' : ''}>${esc(lab(r.acid))} ${r.pKa}</text>`
        + `<text x="302" y="${(ly[i] + 4).toFixed(1)}" font-size="11.5"${on ? ' font-weight="700"' : ''}>${esc(lab(r.base))} ${pkb(r)}</text></g>`;
    });
    g += `<text x="10" y="424" font-size="10.5">dashed rung: single-source value</text><text x="510" y="424" text-anchor="end" font-size="10.5">pKa + pKb = 14.00 (book Kw)</text>`;
    $('m62g').innerHTML = g;
    $('m62s').setAttribute('aria-label', `Ladder of ${RUNGS.length} acid–base pairs from the constants register, strongest acid at the top: ${RUNGS.map(r => `${lab(r.acid)} pKa ${r.pKa}`).join('; ')}. Selected: ${lab(R().acid)} and ${lab(R().base)}.`);
  };
  const detail = () => {
    const r = R(), base = r.base, acid = r.acid;
    $('m62d').innerHTML = `<p><b>${pretty(acid)} / ${pretty(base)}</b> (${esc(r.name)}${r.steps > 1 ? `, step ${r.step} of ${r.steps}` : ''}; ${esc(r.status)}; ${esc(r.sources.map(x => SHORT[x] ?? x).join(', '))})</p>
      <p>As an acid: ${rich(`$\\ce{${acid} + H2O <=> H3O+ + ${base}}$`)}, ${K('a')} = ${kText(r.Ka, r.KaSf)}, ${pK('a')} = ${r.pKa}.</p>
      <p>Its conjugate base: ${rich(`$\\ce{${base} + H2O <=> ${acid} + OH-}$`)}, ${K('b')} = ${kText(r.Kb, r.KbSf)}, ${pK('b')} = ${pkb(r)}.</p>
      <p>Check: ${K('a')} × ${K('b')} = ${sci(r.Ka * r.Kb, 2)} = ${K('w')}, so ${pK('b')} = 14.00 − ${pK('a')}: the two are tied for every conjugate pair.</p>`;
  };
  const viewPanel = () => {
    if (view === 1) $('m62v').innerHTML = `<p class="lab">Amphiprotic species in the register: compare the two constants</p><ul class="m52-list">${AMPHIPROTIC.map(a => `<li>${pretty(a.f)}: as an acid ${K('a')} = ${sci(a.Ka, a.KaSf)}; as a base ${K('b')} = ${sci(a.Kb, 2)}. The ${a.role} reaction has the larger constant (by a factor of about ${sci(Math.max(a.Ka / a.Kb, a.Kb / a.Ka), 1)}), so its solution in water is ${a.role === 'acid' ? 'acidic' : 'basic'}.</li>`).join('')}</ul>`;
    else if (view === 2) $('m62v').innerHTML = `<p class="lab">Polyprotic acids lose their protons one at a time, each step weaker than the last</p><ul class="m52-list">${['phosphoric', 'carbonic'].map(id => `<li>${esc(acidById[id].name)}: ${RUNGS.filter(r => r.parent === id).sort((a, b) => a.step - b.step).map(r => `step ${r.step}, ${pK('a')} = ${r.pKa} (${esc(r.status)})`).join('; ')}.</li>`).join('')}<li>Sulfuric acid: the first step is complete (it is a strong acid); the second, ${rich(ce('HSO4- <=> H+ + SO4^2-'))}, has ${pK('a')} = ${acidById.hydrogensulfate.pKa[0]}: a weak acid, not a strong one.</li></ul>`;
    else if (view === 3) {
      if (R().step > 1) { sel = RUNGS.findIndex(x => x.parent === R().parent && x.step === 1); $('m62sel').value = String(sel); drawLadder(); detail(); }
      if (!$('m62c')) {
        $('m62v').innerHTML = `<div class="ctrl">${slider('m62c', 'log of concentration (mol/L)', -4, 0, 0.1, cLog)}</div><p id="m62cv" aria-live="polite"></p>`;
        $('m62c').addEventListener('input', e => { cLog = Number(e.target.value); strengthText(); });
      }
      strengthText();
    } else $('m62v').innerHTML = '<p class="aside">Read across a rung: the stronger the acid (higher on the ladder), the weaker its conjugate base, because pKa + pKb is fixed.</p>';
  };
  const strengthText = () => {
    const r = R(), C = 10 ** cLog, st = strengthState(r, C);
    $('m62co').textContent = `${sci(C, 2)} M`; $('m62c').setAttribute('aria-valuetext', `${sci(C, 2)} M`);
    $('m62cv').innerHTML = `${pretty(r.acid)} stays at ${pK('a')} = ${r.pKa} at every concentration: changing the concentration moves no rung. What does change: a ${sci(C, 2)} M solution of ${esc(r.name)}${st.spectator ? ` (with ${esc(st.spectator)} as the spectator ion)` : ''} has pH ${st.pH.toFixed(2)}, and ${sci(100 * st.fraction, 2)} % of it has given up a proton (lesson 6.3 shows how to calculate these). This view uses the first step of each acid.`;
  };
  const ranking = () => {
    const ids = RANK_SETS[set];
    $('m62rk').innerHTML = `<p>Order these acids from strongest to weakest, then check. (Predict before you look at the ladder.)</p>
      <div class="pick">${[0, 1, 2].map(k => `<label for="m62r${k}">${k + 1}${['st', 'nd', 'rd'][k]}</label><select id="m62r${k}">${ids.map(id => `<option value="${id}">${esc(lab(rung(id).acid))}</option>`).join('')}</select>`).join('')}
      <button type="button" class="btn2 sm" id="m62chk">Check</button><button type="button" class="btn2 sm ghost" id="m62nx">Another set</button></div><div id="m62rr" aria-live="polite"></div>`;
    [0, 1, 2].forEach(k => { $(`m62r${k}`).value = ids[k]; });
    $('m62chk').addEventListener('click', () => {
      const pick = [0, 1, 2].map(k => $(`m62r${k}`).value);
      if (new Set(pick).size < 3) { $('m62rr').innerHTML = '<p>Use each acid once.</p>'; return; }
      const res = checkRanking(pick), w = res.want.map(rung);
      $('m62rr').innerHTML = `<p>${res.right ? '<b>Right.</b>' : '<b>Not quite.</b>'} By pKa: ${w.map(r => `${esc(lab(r.acid))} (${r.pKa})`).join(' > ')}. So their conjugate bases rank the other way: ${[...w].reverse().map(r => esc(lab(r.base))).join(' > ')}.</p>
        <details><summary>Explain it: why is the order of the conjugate bases reversed?</summary><p>An acid that holds its proton loosely (large Ka) leaves a base that attracts a proton weakly. In numbers, Ka × Kb = Kw for every pair, so a larger Ka forces a smaller Kb.</p></details>`;
    });
    $('m62nx').addEventListener('click', () => { set = (set + 1) % RANK_SETS.length; ranking(); });
  };
  const list = () => {
    putTable($('m62list'), `<details class="gb-assume"><summary>The ladder as an ordered list (strongest acid first)</summary><ol class="m52-list">${RUNGS.map(r => `<li>${esc(lab(r.acid))}, pKa ${r.pKa} (${esc(r.status)}); conjugate base ${esc(lab(r.base))}, pKb ${pkb(r)}</li>`).join('')}</ol></details>`
      + dataTable('The ladder as a table', ['Acid', 'pKa', 'Ka', 'Conjugate base', 'pKb', 'Kb', 'Status', 'Source'], RUNGS.map(r => [lab(r.acid), String(r.pKa), kText(r.Ka, r.KaSf), lab(r.base), pkb(r), kText(r.Kb, r.KbSf), r.status, r.sources.map(x => SHORT[x] ?? x).join(', ')])));
  };
  const draw = () => { drawLadder(); detail(); viewPanel(); };
  onChips(host, 'vw', i => { view = i; $('m62v').innerHTML = ''; if (i === 1 && !AMPHIPROTIC.some(a => a.f === R().acid || a.f === R().base)) sel = RUNGS.findIndex(r => r.acid === 'HCO3-'); if (i === 2 && !['phosphoric', 'carbonic', 'hydrogensulfate'].includes(R().parent)) sel = RUNGS.findIndex(r => r.parent === 'phosphoric'); $('m62sel').value = String(sel); draw(); });
  $('m62sel').addEventListener('change', e => { sel = Number(e.target.value); draw(); });
  $('m62sel').value = String(sel);
  draw(); ranking(); list();
}
/** A formula in plain Unicode for labels and tables. */
export const lab = f => f.replace(/\^(\d)([+-])$/, (_, n, s) => SUP[n] + (s === '-' ? '⁻' : '⁺')).replace(/(\d)/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]).replace(/-$/, '⁻').replace(/\+$/, '⁺');

/* ------------------------------------------------------------------ 6.5 the salt-predictor mode of M6.2 ------- */
// The same model file and data as the ladder: each ion's role comes from the register's conjugate pairs. The verdict
// (acidic / basic / close to neutral) is read from the full ideal equilibrium at the chosen concentration, computed by
// src/acidbase.js with the salt's true stoichiometry and every counter-ion; the Ka-against-Kb comparison is shown as the
// reasoning. Ions without a register constant (Al³⁺, Fe³⁺) are qualitative only: no pH is ever shown for them.
// Solubility: only sodium, potassium and ammonium salts, soluble by the rules of lesson 1.10, at 0.0010–0.10 M;
// perchlorate is not offered (KClO₄ is only sparingly soluble); Al³⁺ and Fe³⁺ only with chloride, bromide or nitrate.
export const SALT_C = { min: -3, max: -1 };   // log₁₀ of the salt's concentration, mol/L
export const NEAR_NEUTRAL = 0.05;             // |pH − 7.00| below this, at 25 °C with the book's Kw: "close to neutral"
const ion = (id, f, ce, ch, extra) => ({ id, f, ce, ch, ...extra });
export const SALT_CATIONS = [
  ion('Na', 'Na⁺', 'Na+', 1, { role: 'spectator' }), ion('K', 'K⁺', 'K+', 1, { role: 'spectator' }),
  ion('NH4', 'NH₄⁺', 'NH4+', 1, { role: 'acid', parent: 'ammonium', poly: true }),
  ion('Al', 'Al³⁺', 'Al^3+', 3, { role: 'metal', metal: 'aluminium', college: true }), ion('Fe', 'Fe³⁺', 'Fe^3+', 3, { role: 'metal', metal: 'iron3', college: true }),
];
export const SALT_ANIONS = [
  ion('Cl', 'Cl⁻', 'Cl-', 1, { role: 'spectator' }), ion('Br', 'Br⁻', 'Br-', 1, { role: 'spectator' }), ion('NO3', 'NO₃⁻', 'NO3-', 1, { role: 'spectator', poly: true }),
  ion('F', 'F⁻', 'F-', 1, { role: 'base', parent: 'hydrofluoric', step: 0, note: 'HF₂⁻ formation is not included.' }),
  ion('HCOO', 'HCOO⁻', 'HCOO-', 1, { role: 'base', parent: 'formic', step: 0, poly: true }),
  ion('OAc', 'CH₃COO⁻', 'CH3COO-', 1, { role: 'base', parent: 'acetic', step: 0, poly: true }),
  ion('HSO4', 'HSO₄⁻', 'HSO4-', 1, { role: 'acid', parent: 'hydrogensulfate', step: 0, poly: true }),
  ion('SO4', 'SO₄²⁻', 'SO4^2-', 2, { role: 'base', parent: 'hydrogensulfate', step: 0, poly: true }),
  ion('H2PO4', 'H₂PO₄⁻', 'H2PO4-', 1, { role: 'amphiprotic', parent: 'phosphoric', step: 1, poly: true, polyprotic: true }),
  ion('HPO4', 'HPO₄²⁻', 'HPO4^2-', 2, { role: 'amphiprotic', parent: 'phosphoric', step: 2, poly: true, polyprotic: true }),
  ion('HCO3', 'HCO₃⁻', 'HCO3-', 1, { role: 'amphiprotic', parent: 'carbonic', step: 1, poly: true, polyprotic: true }),
  ion('CO3', 'CO₃²⁻', 'CO3^2-', 2, { role: 'base', parent: 'carbonic', step: 1, poly: true, polyprotic: true }),
];
const KWB = WATER.intro.Kw;
const kaStep = (id, j) => 10 ** -acidById[id].pKa[j];
/** Whether a cation–anion pair is offered, with the reason when it is not. */
export function saltAvailable(c, a) {
  if (c.role === 'metal' && a.role !== 'spectator') return { ok: false, why: `${c.f} is offered only with chloride, bromide or nitrate: with ${a.f} it would precipitate or form complexes the model does not represent.` };
  return { ok: true };
}
/** Each ion's acid–base role and constants (Ka, Kb as numbers; from the register and the book's Kw). */
export function ionRole(x) {
  if (x.role === 'spectator') return { role: 'spectator', text: `${x.f} is a spectator: it comes from a strong ${x.ch > 0 ? 'base' : 'acid'} and does not react with water appreciably.` };
  if (x.role === 'metal') { const m = METAL_HYDROLYSIS.find(h => h.id === x.metal); return { role: 'acid', qualitative: true, pKa: m.pKa, text: `${m.aqua} is a weak acid (first step pKa about ${m.pKa.toFixed(Number.isInteger(m.pKa) ? 1 : 2)}, WATEQ4F, single source): qualitative only, no pH is calculated.` }; }
  if (x.role === 'acid') { const Ka = kaStep(x.parent, x.step ?? 0); return { role: 'acid', Ka, eq: `${x.ce} + H2O <=> ${x.parent === 'ammonium' ? 'NH3' : 'SO4^2-'} + H3O+`, text: `${x.f} is a weak acid.` }; }
  if (x.role === 'base') { const Kb = KWB / kaStep(x.parent, x.step); const acid = { hydrofluoric: 'HF', formic: 'HCOOH', acetic: 'CH3COOH', hydrogensulfate: 'HSO4-', carbonic: 'HCO3-' }[x.parent]; return { role: 'base', Kb, eq: `${x.ce} + H2O <=> ${acid} + OH-`, text: `${x.f} is the conjugate base of a weak acid: a weak base.` }; }
  // amphiprotic: own Ka (this step) and Kb (= Kw ÷ Ka of the step before)
  const Ka = kaStep(x.parent, x.step), Kb = KWB / kaStep(x.parent, x.step - 1);
  const up = { H2PO4: 'H3PO4', HPO4: 'H2PO4-', HCO3: 'H2CO3' }[x.id], down = { H2PO4: 'HPO4^2-', HPO4: 'PO4^3-', HCO3: 'CO3^2-' }[x.id];
  return { role: Ka > Kb ? 'acid' : 'base', amphiprotic: true, Ka, Kb, eqs: [`${x.ce} + H2O <=> ${down} + H3O+`, `${x.ce} + H2O <=> ${up} + OH-`], text: `${x.f} is amphiprotic: its acid and base constants decide.` };
}
/** The full state for a salt at concentration C (mol/L of formula units). */
export function saltState(c, a, C) {
  if (!saltAvailable(c, a).ok) throw new RangeError(saltAvailable(c, a).why);
  if (!(C >= 10 ** SALT_C.min * (1 - 1e-9) && C <= 10 ** SALT_C.max * (1 + 1e-9))) throw new RangeError('Concentration outside 0.0010–0.10 M.');
  const bare = f => f.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]/g, '');
  const salt = ionic({ f: bare(c.f), ch: c.ch, poly: c.poly }, { f: bare(a.f), ch: a.ch, poly: a.poly });
  if (a.id === 'OAc') salt.f = `CH₃COO${bare(c.f)}`;   // written the usual way, anion first (only monovalent cations reach here)
  const nC = salt.nc * C, nA = salt.na * C, rc = ionRole(c), ra = ionRole(a);
  const out = { c, a, C, formula: salt.f, nC, nA, rc, ra, species: [`${salt.nc > 1 ? salt.nc + ' ' : ''}${c.f}`, `${salt.na > 1 ? salt.na + ' ' : ''}${a.f}`] };
  if (rc.qualitative) return { ...out, qualitative: true, verdict: 'acidic' };
  const comps = [];
  if (c.role === 'acid') comps.push(acidComponent(c.parent, nC)); else comps.push({ type: 'ion', name: c.f, C: nC, charge: c.ch });
  if (a.role === 'spectator') comps.push({ type: 'ion', name: a.f, C: nA, charge: -a.ch }); else comps.push(acidComponent(a.parent, nA));
  const st = solve(comps), pH = st.pH;
  const verdict = Math.abs(pH - 7.00) < NEAR_NEUTRAL ? 'close to neutral' : pH < 7 ? 'acidic' : 'basic';
  // the ion-level comparison (reasoning) and whether it agrees with the full result
  const acidK = [rc.Ka, ra.amphiprotic ? (ra.role === 'acid' ? ra.Ka : null) : ra.Ka].filter(Boolean), baseK = [rc.Kb, ra.amphiprotic ? (ra.role === 'base' ? ra.Kb : null) : ra.Kb].filter(Boolean);
  const comparison = acidK.length && baseK.length ? { Ka: Math.max(...acidK), Kb: Math.max(...baseK), predicts: Math.max(...acidK) > Math.max(...baseK) ? 'acidic' : 'basic' } : null;
  // shortcut estimates, each with its stated conditions (College ones labelled)
  let shortcut = null;
  if (!a.polyprotic && !(c.role === 'acid' && a.role !== 'spectator')) {
    const K = rc.Ka ?? ra.Ka ?? ra.Kb, Ci = rc.Ka ? nC : nA, x = Math.sqrt(K * Ci), base = !rc.Ka && !ra.Ka;
    if (K) shortcut = { kind: 'one ion', pH: base ? 14 + Math.log10(x) : -Math.log10(x), pct: 100 * x / Ci, passes5: 100 * x / Ci <= 5 };
  } else if (c.role === 'acid' && a.role === 'base' && !a.polyprotic) {
    shortcut = { kind: 'both ions (College)', pH: (acidById.ammonium.pKa[0] + acidById[a.parent].pKa[a.step]) / 2 };
  } else if (a.role === 'amphiprotic' && c.role === 'spectator') {
    const pk = acidById[a.parent].pKa; shortcut = { kind: 'amphiprotic (College)', pH: (pk[a.step - 1] + pk[a.step]) / 2 };
  }
  if (shortcut) shortcut.off = Math.abs(shortcut.pH - pH);
  return { ...out, pH, verdict, comparison, shortcut, college: Boolean(a.polyprotic || (c.role === 'acid' && a.role !== 'spectator')), warnings: st.warnings, state: st };
}
const VERDICTS = ['acidic', 'close to neutral', 'basic'];
function m65(host) {
  let ci = 0, ai = 3, lc = -1, guessed = null;
  const $ = shell(host, { label: 'salt predictor', title: 'What does a salt do to water?',
    sub: 'Choose a cation and an anion. Predict whether the solution is acidic, basic or close to neutral, then reveal what each ion does.',
    body: `<p class="lab">Cation</p>${chips('sc', SALT_CATIONS.map(x => x.f + (x.college ? ' (College)' : '')), ci, 'Cation')}
      <p class="lab">Anion</p>${chips('sa', SALT_ANIONS.map(x => x.f), ai, 'Anion')}
      <div class="ctrl">${slider('m65c', 'log of salt concentration (mol/L)', SALT_C.min, SALT_C.max, 0.1, lc)}</div>
      <p id="m65f" class="m53-w" aria-live="polite"></p>
      <div id="m65p"></div>
      <div id="m65r" aria-live="polite"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>Only sodium, potassium and ammonium salts, which dissolve completely by the solubility rules of lesson 1.10, at 0.0010–0.10 M; perchlorate is not offered, because potassium perchlorate is only sparingly soluble. No numerical solubility limit is used. Aluminium and iron(III) are offered only with chloride, bromide or nitrate.</li>
        <li>Constants from the book’s register at 25 °C, with Kb = Kw ÷ Ka and Kw = 1.0 × 10⁻¹⁴. The pH is the full ideal equilibrium (concentrations for activities) from src/acidbase.js, with the salt’s true formula and every counter-ion in the charge balance. At 0.10 M, activity effects can shift a measured pH by a few hundredths; the value is not a thermodynamically exact result.</li>
        <li>“Close to neutral” means a pH within 0.05 of 7.00 at 25 °C. The verdict comes from the full equilibrium; the comparison of Ka and Kb is shown as the reasoning.</li>
        <li>When both ions react, the model combines the two register constants, which may come from different sources (for NH₄F, NH₄⁺ from Bates and Pinching with HF from WATEQ4F: pH 6.21); lesson 6.5 Example 7 takes both from one source, WATEQ4F, and gets 6.22. Salts of polyprotic acids, and salts in which both ions react, are calculated in full but labelled College; their shortcut formulas are shown with their conditions and a warning when they miss by more than 0.05.</li>
        <li>Al³⁺ and Fe³⁺: qualitative only. Their first hydrolysis constants (WATEQ4F, single source) show that they are acidic, but further hydrolysis, polynuclear ions and precipitation are not represented, so no pH is given. HF₂⁻ is not included for fluoride.</li></ul></details>` });
  const C = () => 10 ** lc;
  const draw = () => {
    const c = SALT_CATIONS[ci], a = SALT_ANIONS[ai], av = saltAvailable(c, a);
    host.querySelectorAll('[data-sa]').forEach((b, i) => { const ok = saltAvailable(c, SALT_ANIONS[i]).ok; b.disabled = !ok; b.title = ok ? '' : saltAvailable(c, SALT_ANIONS[i]).why; });
    $('m65co').textContent = `${sci(C(), 2)} M`;
    if (!av.ok) { $('m65f').textContent = av.why; $('m65p').innerHTML = ''; $('m65r').innerHTML = ''; return; }
    const s = saltState(c, a, C());
    $('m65f').innerHTML = `<b>${esc(s.formula)}</b> dissolves completely: ${esc(s.species.join(' + '))} per formula unit.`;
    guessed = null;
    $('m65p').innerHTML = `<p><b>Predict:</b> is this solution acidic, basic or close to neutral?</p><div class="chips" role="group" aria-label="Your prediction">${VERDICTS.map((v, i) => `<button type="button" data-pv="${i}">${v}</button>`).join('')}<button type="button" data-pv="-1">Show me without predicting</button></div>`;
    host.querySelectorAll('[data-pv]').forEach(b => b.addEventListener('click', () => { guessed = Number(b.dataset.pv); reveal(s); }));
    $('m65r').innerHTML = '';
  };
  const reveal = s => {
    const lines = [s.rc, s.ra].map((r, k) => {
      const x = k ? s.a : s.c, eqs = r.eqs ?? (r.eq ? [r.eq] : []);
      const ks = [r.Ka ? `${K('a')} = ${sci(r.Ka, 2)}` : '', r.Kb ? `${K('b')} = ${sci(r.Kb, 2)}` : ''].filter(Boolean).join('; ');
      return `<li><b>${esc(x.f)}</b>: ${esc(r.text)}${eqs.length ? ' ' + eqs.map(e => rich(`$\\ce{${e}}$`)).join(' and ') : ''}${ks ? ` (${ks})` : ''}${x.note ? ` ${esc(x.note)}` : ''}</li>`;
    }).join('');
    const verdict = s.verdict, right = guessed === null || guessed < 0 ? '' : VERDICTS[guessed] === verdict ? '<b>Right.</b> ' : `<b>Not quite:</b> it is ${esc(verdict)}. `;
    let quant = '';
    if (s.qualitative) quant = '<p>No pH is calculated for this salt: see the assumptions.</p>';
    else {
      quant = `<p class="gb-p"><span class="lab">Full equilibrium${s.college ? ' (College)' : ''}</span><b>pH ${s.pH.toFixed(2)}</b><small>at ${sci(s.C, 2)} M, 25 °C, ideal</small></p>`;
      if (s.comparison) quant += `<p>Comparison: the larger of ${K('a')} = ${sci(s.comparison.Ka, 2)} and ${K('b')} = ${sci(s.comparison.Kb, 2)} decides: it points to <b>${s.comparison.predicts}</b>${s.comparison.predicts === verdict || verdict === 'close to neutral' ? '' : ' (the full equilibrium disagrees; trust the full result)'}.</p>`;
      if (s.shortcut) quant += `<p>Shortcut (${esc(s.shortcut.kind)}): pH ${s.shortcut.pH.toFixed(2)}${s.shortcut.kind === 'one ion' ? `; ${s.shortcut.passes5 ? 'passes' : 'fails'} the 5 % check` : s.shortcut.kind.startsWith('both') ? '; holds only when C is large compared with Ka of the acid HA' : '; holds only when C is large compared with Ka₁ and Ka₂·C is large compared with Kw'}${s.shortcut.off > 0.05 ? ` — <b>it misses the full result by ${s.shortcut.off.toFixed(2)}</b>` : ''}.</p>`;
      if (s.warnings?.length) quant += `<p class="aside">${esc(s.warnings.join(' '))}</p>`;
    }
    putTable($('m65r'), `<p>${right}The solution is <b>${esc(verdict)}</b>.</p><ul class="m52-list">${lines}</ul>${quant}`
      + (s.qualitative ? '' : dataTable('Ions in solution', ['Ion', 'Concentration (M)', 'Role'], [[s.c.f, sci(s.nC, 2), s.rc.role], [s.a.f, sci(s.nA, 2), s.ra.amphiprotic ? `amphiprotic, mainly ${s.ra.role}` : s.ra.role]])));
    $('m65r').setAttribute('tabindex', '-1'); $('m65r').focus();
  };
  onChips(host, 'sc', i => { ci = i; if (!saltAvailable(SALT_CATIONS[ci], SALT_ANIONS[ai]).ok) { ai = 0; host.querySelectorAll('[data-sa]').forEach((b, j) => b.setAttribute('aria-pressed', String(j === 0))); } draw(); });
  onChips(host, 'sa', i => { ai = i; draw(); });
  $('m65c').addEventListener('input', e => { lc = Number(e.target.value); draw(); });
  draw();
}

export default { '6.1': m61, '6.2': m62, '6.5': m65 };
