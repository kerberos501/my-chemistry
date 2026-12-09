// M6.4 — the buffer bench (Phase S2.5), mounted for lessons 6.7 (buffers) and 6.8 (buffer response and capacity).
// One engine: a buffer is built from a register pair, then strong acid or base is added in steps, or the solution is
// diluted. Every step is a complete neutralization in millimoles (before–change–after), and the pH is the full ideal
// charge balance of src/acidbase.js with every spectator ion counted; Henderson–Hasselbalch is shown beside it, with the
// measured difference, only while both partners remain and no strong acid or base is left over. The same additions made
// to the same volume of water are shown for comparison. β (College) is bufferCapacity from the engine.
import { esc, shell, slider, chips, onChips, sci } from './model-kit.js';
import { rich } from './math.js';
import { solve, bufferCapacity, hendersonHasselbalch } from './acidbase.js';
import { iceTable } from './ice-table.js';
import { WATER, acidById } from './data/constants.js';
import { getPilot } from './achievements-pilot.js';

const KW = WATER.intro.Kw;
export const V0 = 100;            // starting volume, mL
export const V_MAX = 10000;       // documented volume domain, mL (10 L): additions and dilution must stay within it
export const N_RANGE = [0.1, 50];  // starting amount of each form, mmol
export const REAGENT_C = [0.100, 1.00];   // mol/L
export const STEPS = [0.10, 1.0, 5.0];     // mmol per addition
export const RATIO_RANGE = [0.1, 10];

/** Register pairs. z: charge of the fully protonated form of the register acid; j: protons already removed in the acid
 *  form (so the base form has j + 1 removed); the counter-ions that come with each form as it is supplied:
 *  naA / clA per acid-form unit (NaH₂PO₄, NH₄Cl), naB per base-form unit (NaA, Na₂HPO₄; NH₃ brings none). */
export const PAIRS = [
  { id: 'acetate', reg: 'acetic', j: 0, acid: 'CH3COOH', base: 'CH3COO-', acidSalt: 'CH₃COOH', baseSalt: 'NaCH₃COO', naA: 0, clA: 0, naB: 1 },
  { id: 'ammonium', reg: 'ammonium', j: 0, acid: 'NH4+', base: 'NH3', acidSalt: 'NH₄Cl', baseSalt: 'NH₃', naA: 0, clA: 1, naB: 0 },
  { id: 'phosphate', reg: 'phosphoric', j: 1, acid: 'H2PO4-', base: 'HPO4^2-', acidSalt: 'NaH₂PO₄', baseSalt: 'Na₂HPO₄', naA: 1, clA: 0, naB: 2, college: true },
  { id: 'fluoride', reg: 'hydrofluoric', j: 0, acid: 'HF', base: 'F-', acidSalt: 'HF', baseSalt: 'NaF', naA: 0, clA: 0, naB: 1 },
  { id: 'formate', reg: 'formic', j: 0, acid: 'HCOOH', base: 'HCOO-', acidSalt: 'HCOOH', baseSalt: 'NaHCOO', naA: 0, clA: 0, naB: 1 },
];
export const pairPKa = p => acidById[p.reg].pKa[p.j];

/** A new buffer: amounts in mmol, volume in mL. Spectators are counted from the salts supplied. */
export function newBuffer(pair, nHA, nA, V = V0) {
  if (!(nHA >= 0 && nA >= 0 && nHA + nA > 0)) throw new RangeError('the buffer needs a positive amount of the pair');
  if (!(V > 0 && V <= V_MAX)) throw new RangeError('volume outside the model’s domain');
  return { pair: pair.id, nHA, nA, H: 0, OH: 0, Na: pair.naA * nHA + pair.naB * nA, Cl: pair.clA * nHA, V, addedH: 0, addedOH: 0 };
}
const pairOf = s => PAIRS.find(p => p.id === s.pair);
const clean = x => (Math.abs(x) < 1e-12 ? 0 : x);

/** One complete neutralization step. reagent 'HCl' or 'NaOH', molarity C (mol/L), amount n (mmol). Volumes add.
 *  Strong acid: any excess OH⁻ first, then A⁻ → HA, the rest stays as excess H₃O⁺. Strong base: the mirror image. */
export function bcaStep(s, { reagent, C, n }) {
  if (!['HCl', 'NaOH'].includes(reagent)) throw new RangeError('reagent must be HCl or NaOH');
  if (!(C > 0) || !(n > 0)) throw new RangeError('the molarity and the amount must be positive');
  const dV = n / C, V = s.V + dV;
  if (V > V_MAX + 1e-9) throw new RangeError('this addition would take the volume beyond the model’s domain');
  const t = { ...s, V }, before = { HA: s.nHA, A: s.nA, H: s.H, OH: s.OH };
  if (reagent === 'HCl') {
    t.Cl += n; t.addedH += n;
    const d = Math.min(n, t.OH); t.OH = clean(t.OH - d); let r = n - d;
    const c = Math.min(r, t.nA); t.nA = clean(t.nA - c); t.nHA += c; r = clean(r - c); t.H += r;
  } else {
    t.Na += n; t.addedOH += n;
    const d = Math.min(n, t.H); t.H = clean(t.H - d); let r = n - d;
    const c = Math.min(r, t.nHA); t.nHA = clean(t.nHA - c); t.nA += c; r = clean(r - c); t.OH += r;
  }
  const after = { HA: t.nHA, A: t.nA, H: t.H, OH: t.OH };
  return { state: t, before, after, change: { HA: after.HA - before.HA, A: after.A - before.A, H: after.H - before.H, OH: after.OH - before.OH }, dV };
}

/** Tenfold dilution with water, within the volume domain. */
export const canDilute = s => s.V * 10 <= V_MAX + 1e-9;
export function dilute(s) { if (!canDilute(s)) throw new RangeError('a further tenfold dilution would exceed the model’s volume domain'); return { ...s, V: s.V * 10 }; }

/** The engine's components for a state: the whole acid system (all registered steps) plus the spectators. */
export function components(s) {
  const p = pairOf(s), a = acidById[p.reg];
  return [{ type: 'acid', name: p.reg, C: (s.nHA + s.nA) / s.V, pKa: a.pKa, charge: a.charge },
    { type: 'ion', name: 'Na', C: s.Na / s.V, charge: 1 }, { type: 'ion', name: 'Cl', C: s.Cl / s.V, charge: -1 }];
}
/** Proton-and-charge invariant of the ledger: Na − Cl + z·nT − j·nHA − (j + 1)·nA + H − OH = 0 at every step. */
export function invariant(s) { const p = pairOf(s), z = acidById[p.reg].charge; return s.Na - s.Cl + z * (s.nHA + s.nA) - p.j * s.nHA - (p.j + 1) * s.nA + s.H - s.OH; }

/** The same additions made to the same volume of pure water (the buffer's own volume at this step). */
export function waterPH(s) {
  const r = solve([{ type: 'ion', name: 'Na', C: s.addedOH / s.V, charge: 1 }, { type: 'ion', name: 'Cl', C: s.addedH / s.V, charge: -1 }]);
  return r.pH;
}

export const REGIMES = {
  buffer: 'a buffer, within the effective range (ratio 0.1–10)',
  outside: 'both forms present, but outside the effective range (ratio below 0.1 or above 10)',
  dilute: 'a buffer by ratio, but too dilute for the starting-amount approximation to be reliable',
  acidGone: 'acid form used up: a weak base alone, not a buffer',
  baseGone: 'base form used up: a weak acid alone, not a buffer',
  excessH: 'excess strong acid',
  excessOH: 'excess strong base',
};

/** Everything shown for a state. */
export function snapshot(s) {
  const p = pairOf(s), pKa = pairPKa(p), comps = components(s), full = solve(comps);
  const beta = bufferCapacity(comps, full), C = (s.nHA + s.nA) / s.V;
  let regime, hh = null;
  if (s.H > 0) regime = 'excessH';
  else if (s.OH > 0) regime = 'excessOH';
  else if (s.nHA <= 0) regime = 'acidGone';
  else if (s.nA <= 0) regime = 'baseGone';
  else {
    hh = hendersonHasselbalch(pKa, s.nHA / s.V, s.nA / s.V, full);
    regime = !hh.ratioOK ? 'outside' : !hh.amountsOK ? 'dilute' : 'buffer';
  }
  return { pair: p, pKa, full, pH: full.pH, hh, regime, label: REGIMES[regime], water: waterPH(s), beta, betaPairMax: Math.LN10 * C / 4, C, V: s.V };
}

const pv = x => x.toFixed(2).replace('-', '−');
const mm = x => (x === 0 ? '0' : x >= 10 ? x.toFixed(1) : x >= 1 ? x.toFixed(2) : x.toFixed(3));
const ce = f => `$\\ce{${f}}$`;
const dif = d => `${d >= 0.0005 ? '+' : d <= -0.0005 ? '−' : ''}${Math.abs(d).toFixed(3)}`;
const cap1 = t => t.charAt(0).toUpperCase() + t.slice(1);

function mountBuffer(host, lesson) {
  let pi = 0, n0 = { HA: 10, A: 10 }, reagent = 0, rc = 1, step = 1, water = true, pending = null;
  let state, history, log;
  const P = () => PAIRS[pi];
  const $ = shell(host, { label: 'buffer bench', title: lesson === '6.7' ? 'What makes a buffer work?' : 'How far can a buffer be pushed?',
    sub: 'Build a buffer from a register pair, then add strong acid or base, dilute it, and compare with water. Predict before each addition.',
    body: `<div id="m64pr"></div>
      <div class="ctrl">${slider('m64a', 'acid form at the start (mmol)', N_RANGE[0], N_RANGE[1], 0.1, n0.HA)}</div>
      <div class="ctrl">${slider('m64b', 'base form at the start (mmol)', N_RANGE[0], N_RANGE[1], 0.1, n0.A)}</div>
      <p id="m64what" class="aside"></p>
      <${lesson === '6.7' ? 'details class="gb-assume"' : 'div'} id="m64addbox">${lesson === '6.7' ? '<summary>Try adding acid or base</summary>' : ''}
        <div id="m64rg"></div><div id="m64rcc"></div><div id="m64st"></div>
        <div class="pick"><button type="button" class="btn2" id="m64add">Add</button><button type="button" class="btn2 ghost" id="m64undo">Undo last</button><button type="button" class="btn2 ghost" id="m64reset">Reset</button><button type="button" class="btn2 ghost" id="m64dil">Dilute ×10</button></div>
        <p id="m64dilwhy" class="aside"></p>
      </${lesson === '6.7' ? 'details' : 'div'}>
      <label class="aside"><input type="checkbox" id="m64w" checked> Compare with water (the same additions to the same volume of pure water)</label>
      <div id="m64p" class="m53-w" aria-live="polite"></div>
      <p id="m64live" class="aside" aria-live="polite"></p>
      <div id="m64r"></div>
      <p id="m64v" class="gs-warn"></p>
      <div id="m64bca"></div>
      <details class="gb-assume" id="m64beta"${lesson === '6.8' ? ' open' : ''}><summary>Going further: buffer capacity β (College)</summary><div id="m64bt"></div></details>
      <div class="scroll" id="m64logw"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>Ideal solutions at 25 °C, Kw = 1.0 × 10⁻¹⁴: concentrations stand in for activities. “Full equilibrium” is the complete ideal charge and mass balance including water and every spectator ion (src/acidbase.js), not a real-solution thermodynamic treatment.</li>
        <li>Strong acid or base reacts completely with the buffer first (before–change–after, in millimoles); volumes add. HCl and NaOH are supplied at 0.100 M or 1.00 M, so each addition also adds volume.</li>
        <li>Henderson–Hasselbalch uses the amounts after the reaction in place of equilibrium amounts. It is shown only while both forms remain and no strong acid or base is left over; the difference from the full equilibrium is always shown. “Too dilute” uses the engine’s conservative test (each form at least 100 times [H₃O⁺] and [OH⁻]).</li>
        <li>Constants from the register: acetic acid (approximate, ±0.04) and formic acid from the IUPAC dataset, NH₄⁺ (Bates and Pinching) and phosphoric acid evaluated; HF from the USGS WATEQ4F data, single source. Phosphate (College) is solved with all three registered steps, each from its own source (Bates 1951; Bates and Acree 1943; WATEQ4F for the third, single source), and near pH 7.2 only pKa₂ matters; Henderson–Hasselbalch uses pKa₂. HF₂⁻ formation is not included.</li>
        <li>Starting volume 100. mL; the volume may not exceed ${V_MAX / 1000} L, so Dilute ×10 is turned off when the next dilution would pass that. β is bufferCapacity at constant volume; its pair maximum (ln 10)C ÷ 4 holds for a single step and does not include water’s terms.</li></ul></details>` });

  const reset = () => { state = newBuffer(P(), n0.HA, n0.A); history = []; log = [{ step: 0, action: 'start', s: state, snap: snapshot(state) }]; pending = null; $('m64p').innerHTML = ''; };
  const controls = () => {
    const p = P();
    $('m64pr').innerHTML = chips('pair', PAIRS.map(x => `${ce(x.acid)} / ${ce(x.base)}${x.college ? ' (College)' : ''}`), pi, 'Buffer pair');
    onChips(host, 'pair', i => { pi = i; reset(); controls(); draw(); });
    $('m64rg').innerHTML = chips('rg', ['Add HCl', 'Add NaOH'], reagent, 'Reagent');
    onChips(host, 'rg', i => { reagent = i; pending = null; $('m64p').innerHTML = ''; controls(); draw(); });
    $('m64rcc').innerHTML = chips('rc', REAGENT_C.map(c => `${c.toFixed(c < 1 ? 3 : 2)} M`), rc, 'Reagent concentration');
    onChips(host, 'rc', i => { rc = i; controls(); draw(); });
    $('m64st').innerHTML = chips('st', STEPS.map(n => `${n.toFixed(n < 1 ? 2 : 1)} mmol`), step, 'Amount per addition');
    onChips(host, 'st', i => { step = i; controls(); draw(); });
    $('m64what').innerHTML = rich(`${ce(p.acid)} is the acid form (supplied as ${esc(p.acidSalt)}) and ${ce(p.base)} the base form (supplied as ${esc(p.baseSalt)}); $\\text{p}K_\\text{a}$ = ${pairPKa(p)} (register, ${esc(acidById[p.reg].stepStatus?.[p.j] ?? acidById[p.reg].status)}).`);
  };
  const addSpec = () => ({ reagent: reagent === 0 ? 'HCl' : 'NaOH', C: REAGENT_C[rc], n: STEPS[step] });
  const canAdd = () => { try { bcaStep(state, addSpec()); return true; } catch { return false; } };

  const results = sn => {
    const rows = [['Full ideal equilibrium pH (with water)', pv(sn.pH), 'charge balance with every ion']];
    if (sn.hh) rows.push(['Henderson–Hasselbalch pH (post-reaction amounts)', pv(sn.hh.pH), `difference ${dif(sn.hh.pH - sn.pH)}; ratio ${sci(sn.hh.ratio, 2)}`]);
    else rows.push(['Henderson–Hasselbalch pH', '—', 'not used: a form is used up or strong acid or base is left over']);
    if (water) rows.push(['Water, same additions, same volume', pv(sn.water), `${(sn.V).toFixed(sn.V < 1000 ? 1 : 0)} mL`]);
    return `<p class="lab">State: ${esc(sn.label)} · volume ${sn.V.toFixed(sn.V < 1000 ? 1 : 0)} mL</p><div class="gb-read">${rows.map(r => `<p class="gb-p"><span class="lab">${esc(r[0])}</span><b>pH ${esc(r[1])}</b><small>${esc(r[2])}</small></p>`).join('')}</div>`;
  };
  const species = () => `<p class="aside">Now present: ${rich(ce(P().acid))} ${mm(state.nHA)} mmol, ${rich(ce(P().base))} ${mm(state.nA)} mmol${state.H > 0 ? `, excess H₃O⁺ ${mm(state.H)} mmol` : ''}${state.OH > 0 ? `, excess OH⁻ ${mm(state.OH)} mmol` : ''}; spectators Na⁺ ${mm(state.Na)} mmol, Cl⁻ ${mm(state.Cl)} mmol.</p>`;
  const bca = last => {
    if (!last || !last.bca) return '';
    const { before: b, change: c, after: a } = last.bca, sg = x => (x > 0 ? '+' : x < 0 ? '−' : '') + mm(Math.abs(x));
    const xs = last.reagent === 'HCl' ? 'H' : 'OH', xh = last.reagent === 'HCl' ? `excess ${ce('H3O+')}` : `excess ${ce('OH-')}`;
    return iceTable({ caption: `Before–change–after for the last addition (${mm(last.n)} mmol ${last.reagent}, ${(last.bca.dV).toFixed(2)} mL added)`, unit: 'mmol', head: [ce(P().acid), ce(P().base), xh],
      rows: [{ label: 'Before', cells: [mm(b.HA), mm(b.A), mm(b[xs])] }, { label: 'Change', cells: [sg(c.HA), sg(c.A), sg(c[xs])] }, { label: 'After', cells: [mm(a.HA), mm(a.A), mm(a[xs])] }] });
  };
  const betaText = sn => `β = ${sci(sn.beta, 3)} mol L⁻¹ per pH unit (constant volume, ideal). The pair alone could give at most (ln 10)C ÷ 4 = ${sci(sn.betaPairMax, 3)} at pH = $\\text{p}K_\\text{a}$; β ÷ that = ${(sn.beta / sn.betaPairMax).toFixed(2)}${sn.beta > sn.betaPairMax ? ' (above 1: water’s own terms dominate here)' : ''}.${P().college ? ' For phosphate the single-step maximum is only approximate.' : ''} β is the strong base needed per unit rise in pH for a small addition; for a finite one, the table re-solves the equilibrium.`;
  const logTable = () => {
    const head = ['Step', 'Action', 'Acid form (mmol)', 'Base form (mmol)', 'Excess (mmol)', 'V (mL)', 'State', 'pH full', 'pH HH', 'ΔpH', ...(water ? ['pH water'] : []), 'β (College)'];
    const rows = log.map((r, i) => { const s = r.s, sn = r.snap, prev = i ? log[i - 1].snap.pH : null;
      return [String(r.step), r.action, mm(s.nHA), mm(s.nA), s.H > 0 ? `H₃O⁺ ${mm(s.H)}` : s.OH > 0 ? `OH⁻ ${mm(s.OH)}` : '0', s.V.toFixed(s.V < 1000 ? 1 : 0), r.snap.regime === 'buffer' ? 'buffer' : r.snap.label.split(':')[0].split(',')[0], pv(sn.pH), sn.hh ? pv(sn.hh.pH) : '—', prev === null ? '—' : (sn.pH - prev >= 0 ? '+' : '−') + Math.abs(sn.pH - prev).toFixed(2), ...(water ? [pv(sn.water)] : []), sci(sn.beta, 2)]; });
    return `<table class="mx-tab"><caption>Every action so far, newest last</caption><thead><tr>${head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, j) => (j === 0 ? `<th scope="row">${esc(c)}</th>` : `<td>${esc(c)}</td>`)).join('')}</tr>`).join('')}</tbody></table>`;
  };
  const draw = () => {
    const sn = snapshot(state), last = log[log.length - 1];
    $('m64a').value = String(n0.HA); $('m64b').value = String(n0.A);
    $('m64ao').textContent = `${n0.HA.toFixed(1)} mmol`; $('m64bo').textContent = `${n0.A.toFixed(1)} mmol`;
    $('m64r').innerHTML = results(sn) + species();
    const warn = [];
    if (sn.regime === 'outside') warn.push('Outside the effective range: one form is less than a tenth of the other, so the buffer has little capacity in one direction. Henderson–Hasselbalch is still shown, with its measured difference.');
    if (sn.regime === 'dilute') warn.push(`The forms are not at least 100 times [H₃O⁺] and [OH⁻] (the engine’s conservative test), so the post-reaction amounts may not stand for equilibrium amounts. Measured difference: ${Math.abs(sn.hh.pH - sn.pH).toFixed(3)}.`);
    if (sn.regime === 'acidGone' || sn.regime === 'baseGone') warn.push('A form is used up: Henderson–Hasselbalch does not apply. The pH is that of the weak system left, from the full equilibrium.');
    if (sn.regime === 'excessH' || sn.regime === 'excessOH') warn.push(`Strong ${sn.regime === 'excessH' ? 'acid' : 'base'} is left over. The full equilibrium includes it together with the weak system that remains.`);
    $('m64v').textContent = warn.join(' ');
    $('m64bca').innerHTML = bca(last);
    $('m64bt').innerHTML = `<p>${rich(betaText(sn))}</p>`;
    $('m64logw').innerHTML = logTable();
    $('m64undo').disabled = !history.length; $('m64add').disabled = !canAdd();
    $('m64dil').disabled = !canDilute(state);
    $('m64dilwhy').textContent = canDilute(state) ? '' : `Dilute ×10 is off: the volume would exceed ${V_MAX / 1000} L, the model’s limit.`;
    if (!canAdd()) $('m64dilwhy').textContent += ' Add is off: this addition would take the volume beyond the limit.';
    return sn;
  };
  const commit = (next, action, extra = {}) => { history.push({ state, log: log.slice() }); state = next; log.push({ step: log.length, action, s: next, snap: snapshot(next), ...extra }); };
  const ask = () => {
    const spec = addSpec(), before = snapshot(state), after = snapshot(bcaStep(state, spec).state), d = after.pH - before.pH;
    pending = { spec, right: Math.abs(d) < 0.1 ? 0 : 1 };
    $('m64p').innerHTML = `<p><b>Predict first.</b> Add ${mm(spec.n)} mmol of ${spec.reagent} (${(spec.n / spec.C).toFixed(2)} mL of ${spec.C.toFixed(spec.C < 1 ? 3 : 2)} M). Will the full-equilibrium pH change by less than 0.1, or by more?</p>
      <div class="chips" role="group" aria-label="Your prediction"><button type="button" data-pr="0">Less than 0.1</button><button type="button" data-pr="1">0.1 or more</button><button type="button" data-pr="-1">Show me without predicting</button></div>`;
    host.querySelectorAll('[data-pr]').forEach(b => b.addEventListener('click', () => reveal(Number(b.dataset.pr))));
    host.querySelector('[data-pr]')?.focus();
  };
  const pilot = getPilot();
  const reveal = choice => {
    const { spec, right } = pending; pending = null;
    const before = snapshot(state), r = bcaStep(state, spec);
    commit(r.state, `+${mm(spec.n)} mmol ${spec.reagent}`, { bca: { before: r.before, change: r.change, after: r.after, dV: r.dV }, reagent: spec.reagent, n: spec.n });
    const sn = draw(), d = sn.pH - before.pH;
    // Progress pilot (opt-in): only a revealed addition counts; loading, sliders, Dilute ×10, Undo and Reset never do.
    if (before.regime === 'buffer' && sn.regime === 'buffer' && Math.abs(d) < 0.1) {
      if (choice >= 0 && choice === right) pilot.recordM678BufferResist();
      if (lesson === '6.8') pilot.recordM68BufferRegime('resisted');
    } else if (
      lesson === '6.8' &&
      (before.regime === 'buffer' || before.regime === 'outside' || before.regime === 'dilute') &&
      (sn.regime === 'acidGone' || sn.regime === 'baseGone' || sn.regime === 'excessH' || sn.regime === 'excessOH') &&
      Math.abs(d) >= 0.1
    ) {
      pilot.recordM68BufferRegime('broken');
    }
    const verdict = choice < 0 ? '' : choice === right ? '<b>Right.</b> ' : '<b>Not quite.</b> ';
    $('m64p').innerHTML = `<p>${verdict}pH ${d >= 0 ? 'rose' : 'fell'} by ${Math.abs(d).toFixed(2)} to ${pv(sn.pH)}${water ? `; water with the same additions is at ${pv(sn.water)}` : ''}. Now: ${esc(sn.label)}.</p>`;
    $('m64live').textContent = '';
    ($('m64add').disabled ? $('m64undo') : $('m64add')).focus();
  };
  $('m64a').addEventListener('input', e => { n0.HA = Number(e.target.value); reset(); draw(); });
  $('m64b').addEventListener('input', e => { n0.A = Number(e.target.value); reset(); draw(); });
  $('m64add').addEventListener('click', () => { if (canAdd()) ask(); });
  $('m64undo').addEventListener('click', () => { const h = history.pop(); if (!h) return; state = h.state; log = h.log; pending = null; $('m64p').innerHTML = ''; const sn = draw(); $('m64live').textContent = `Undone. pH ${pv(sn.pH)}. ${cap1(sn.label)}.`; });
  $('m64reset').addEventListener('click', () => { reset(); const sn = draw(); $('m64live').textContent = `Reset. pH ${pv(sn.pH)}.`; });
  $('m64dil').addEventListener('click', () => { if (!canDilute(state)) return; commit(dilute(state), 'dilute ×10'); pending = null; $('m64p').innerHTML = ''; const sn = draw(); $('m64live').textContent = `Diluted to ${sn.V} mL. pH ${pv(sn.pH)}.`; });
  $('m64w').addEventListener('change', e => { water = e.target.checked; draw(); });
  reset(); controls(); draw();
}

export default { '6.7': host => mountBuffer(host, '6.7'), '6.8': host => mountBuffer(host, '6.8') };
