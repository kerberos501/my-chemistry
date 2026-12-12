// Model M6.3, the ionization view (Phase S2.3), mounted for lesson 6.3 (acid mode) and lesson 6.4 (base mode).
// Three methods side by side, kept distinct:
//   1. the square-root shortcut, x ≈ √(KC), with the 5 % check (and marked impossible above 100 %);
//   2. the exact quadratic with water neglected, by the stable root of src/methods.js (quadraticRoots);
//   3. the full ideal, concentration-based equilibrium including water, from src/acidbase.js (charge and mass balance,
//      with the Na⁺ counter-ion for sodium salts and NaHSO₄). Only method 3 includes water; none is an activity treatment.
// Constants come from src/data/constants.js; the practice acid's Ka is illustrative and labelled. No new chemistry engine.
// Logic is exported and tested in test/part6b-models.test.mjs against references written in the test.
import { esc, shell, slider, chips, onChips, dataTable, putTable, sci, SVGT } from './model-kit.js';
import { rich } from './math.js';
import { solve } from './acidbase.js';
import { quadraticRoots } from './methods.js';
import { iceTable } from './ice-table.js';
import { WATER, acidById, acidComponent, illustrative } from './data/constants.js';

const KW = WATER.intro.Kw;
export const C_RANGE = [-6, 0];          // log₁₀ of the analytical concentration, mol/L
export const KA_RANGE = [-12, -1];       // log₁₀ of the practice acid's Ka
/** Solutes. `parent` is the register acid; `salt: true` adds Na⁺ as the spectator counter-ion. */
export const ACID_SPECIES = [
  { id: 'acetic', label: '$\\ce{CH3COOH}$', parent: 'acetic', acid: 'CH3COOH', base: 'CH3COO-' },
  { id: 'formic', label: '$\\ce{HCOOH}$', parent: 'formic', acid: 'HCOOH', base: 'HCOO-' },
  { id: 'hydrofluoric', label: '$\\ce{HF}$', parent: 'hydrofluoric', acid: 'HF', base: 'F-', note: 'HF₂⁻ formation is not included; above about 0.1 M it would matter.' },
  { id: 'practice', label: 'practice acid HA', parent: null, acid: 'HA', base: 'A-', practice: true },
  { id: 'nahso4', label: '$\\ce{NaHSO4}$ (College)', parent: 'hydrogensulfate', acid: 'HSO4-', base: 'SO4^2-', salt: true, college: true,
    note: 'HSO₄⁻ is an ion: the solution is NaHSO₄, and Na⁺ is counted in the charge balance.' },
];
export const BASE_SPECIES = [
  { id: 'ammonia', label: '$\\ce{NH3}$', parent: 'ammonium', acid: 'NH4+', base: 'NH3', molecular: true },
  { id: 'acetate', label: '$\\ce{CH3COONa}$', parent: 'acetic', acid: 'CH3COOH', base: 'CH3COO-', salt: true },
  { id: 'fluoride', label: '$\\ce{NaF}$', parent: 'hydrofluoric', acid: 'HF', base: 'F-', salt: true, note: 'HF₂⁻ formation is not included.' },
  { id: 'formate', label: '$\\ce{HCOONa}$', parent: 'formic', acid: 'HCOOH', base: 'HCOO-', salt: true },
];
export const PRACTICE = illustrative(1.0e-5, 'practice Ka');

/** Ka of the acid of a pair (practice: the value set by the slider). */
export const kaOf = (sp, practiceKa = PRACTICE.value) => (sp.practice ? practiceKa : 10 ** -acidById[sp.parent].pKa[0]);

/** The components the engine solves for a solute at analytical concentration C. */
export function components(sp, C, practiceKa) {
  if (sp.practice) return [{ type: 'acid', name: 'HA', C, pKa: [-Math.log10(practiceKa)], charge: 0 }];
  const comp = acidComponent(sp.parent, C), out = [comp];
  if (sp.salt) {
    // NaA (anion base) or NaHSO₄ (charged acid): Na⁺ balances the anion; the acid system carries its own charges
    out.push({ type: 'ion', name: 'Na⁺', C, charge: 1 });
  }
  return out;
}

/**
 * The state shown by the model, for an acid (mode 'acid') or a base (mode 'base'). K is Ka or Kb accordingly.
 * x is the amount ionized (acid: [A⁻]) or protonated (base: [BH⁺], or [HA] for an anion base).
 */
export function ionState(sp, C, mode, practiceKa) {
  if (!(C >= 10 ** C_RANGE[0] * (1 - 1e-9) && C <= 10 ** C_RANGE[1] * (1 + 1e-9))) throw new RangeError('Concentration outside 1 × 10⁻⁶ to 1 M.');
  if (sp.practice && !(practiceKa >= 10 ** KA_RANGE[0] * (1 - 1e-9) && practiceKa <= 10 ** KA_RANGE[1] * (1 + 1e-9))) throw new RangeError('Practice Ka outside 10⁻¹² to 10⁻¹.');
  const Ka = kaOf(sp, practiceKa), K = mode === 'acid' ? Ka : KW / Ka;
  // 1. the shortcut
  const xs = Math.sqrt(K * C), pctS = 100 * xs / C;
  const shortcut = { x: xs, pct: pctS, passes5: pctS <= 5, impossible: pctS > 100, waterNegligible: xs >= 10 * Math.sqrt(KW) };
  shortcut.valid = shortcut.passes5 && shortcut.waterNegligible;
  shortcut.p = shortcut.impossible ? null : -Math.log10(xs);   // pH (acid) or pOH (base); none when impossible
  // 2. the exact quadratic, water neglected: x² + Kx − KC = 0, stable positive root
  const xq = quadraticRoots(1, K, -K * C).stable[1];
  const quad = { x: xq, pct: 100 * xq / C, p: -Math.log10(xq) };
  // 3. the full ideal equilibrium with water, from the engine
  const comps = components(sp, C, practiceKa), st = solve(comps), forms = st.species[comps[0].name];
  // acid: ionized = the deprotonated form (last); base: protonated = the protonated form of the pair (first)
  const xFull = mode === 'acid' ? forms[forms.length - 1] : forms[0];
  const full = { x: xFull, pct: 100 * xFull / C, pH: st.pH, h: st.h, oh: st.oh, forms, residual: st.residual };
  full.p = mode === 'acid' ? st.pH : -Math.log10(st.oh);
  const pH = p => (mode === 'acid' ? p : 14.00 - p);
  // balances: mass C = sum of forms; charge closes (engine residual), and for a neutral acid [H₃O⁺] = [A⁻] + [OH⁻]
  const mass = forms.reduce((s, v) => s + v, 0);
  const limit = 100 * K / (K + Math.sqrt(KW));   // percent ionized (or protonated) as C → 0, water included
  return { sp, mode, C, K, Ka, shortcut, quad, full, pHof: pH, mass, limit,
    errors: { relX: shortcut.impossible ? null : (xs - xFull) / xFull, dP: shortcut.impossible ? null : (pH(shortcut.p) - st.pH) },
    waterShare: mode === 'acid' ? 1 - xFull / st.h : 1 - xFull / st.oh };
}

/** Schematic tally: how many of 100 (or 1000) particles to draw as ionized. Never a misleading zero. */
export function tally(pct) {
  if (pct >= 0.5) return { per: 100, n: Math.min(100, Math.round(pct)), text: `about ${Math.min(100, Math.round(pct))} in 100` };
  if (pct >= 0.05) return { per: 1000, n: Math.round(pct * 10), text: `about ${Math.round(pct * 10)} in 1000` };
  return { per: 1000, n: 0, text: 'fewer than 1 in 1000 (too few to draw)' };
}

/** Prediction options for a tenfold change, and the right one. what: 'dilute' or 'stronger'. */
export function predictionFor(before, after, what) {
  const word = before.mode === 'acid' ? 'ionized' : 'protonated';
  const dpH = after.full.pH - before.full.pH, dpct = after.full.pct - before.full.pct;
  const ph = dpH > 1e-9 ? 'rises' : dpH < -1e-9 ? 'falls' : 'stays the same';
  const pc = dpct > 1e-12 ? 'rises' : dpct < -1e-12 ? 'falls' : 'stays the same';
  const options = [];
  for (const a of ['rises', 'falls']) for (const b of ['rises', 'falls']) options.push(`The pH ${a}; the percent ${word} ${b}`);
  const right = options.indexOf(`The pH ${ph}; the percent ${word} ${pc}`);
  return { options, right, what, dpH, dpct };
}

/** Points of the percent-ionized curve against log C (shortcut drawn only where it is ≤ 100 %). */
export function curve(sp, mode, practiceKa, n = 61) {
  return Array.from({ length: n }, (_, i) => {
    const lc = C_RANGE[0] + (C_RANGE[1] - C_RANGE[0]) * i / (n - 1), s = ionState(sp, 10 ** lc, mode, practiceKa);
    return { lc, full: s.full.pct, shortcut: s.shortcut.impossible ? null : s.shortcut.pct, valid: s.shortcut.passes5 };
  });
}

/* ------------------------------------------------------------------ the page ------------------------------------ */
const pv = p => (p === null ? '—' : p.toFixed(2).replace('-', '−'));
/** Significant figures for a displayed K: as many as the register pKa has decimals (Ka), at most two for Kb (book Kw). */
export const kSf = (sp, mode) => { const d = (String(acidById[sp.parent].pKa[0]).split('.')[1] ?? '').length; return Math.max(1, mode === 'acid' ? d : Math.min(d, 2)); };
const pct = v => (v >= 10 ? v.toFixed(0) : v >= 1 ? v.toFixed(1) : sci(v, 2)) + ' %';

function mountIonization(host, startMode) {
  let mode = startMode, k = 0, lc = -1, lka = -5, pending = null;
  const list = () => (mode === 'acid' ? ACID_SPECIES : BASE_SPECIES);
  const SP = () => list()[k];
  const $ = shell(host, { label: 'ionization view', title: mode === 'acid' ? 'How far does a weak acid ionize?' : 'How far does a weak base react with water?',
    sub: 'Choose a solute and its concentration. Compare the shortcut, the exact quadratic and the full equilibrium with water. Predict before each tenfold change.',
    body: `${chips('md', ['Weak acid', 'Weak base'], mode === 'acid' ? 0 : 1, 'Acid or base')}
      <div id="m63sp"></div>
      <div class="ctrl">${slider('m63c', 'log of concentration (mol/L)', C_RANGE[0], C_RANGE[1], 0.05, lc)}</div>
      <div class="ctrl" id="m63kw">${slider('m63k', 'log of Ka of the practice acid (illustrative)', KA_RANGE[0], KA_RANGE[1], 0.1, lka)}</div>
      <p id="m63what" class="aside"></p>
      <div class="pick"><button type="button" class="btn2" id="m63dil">Dilute ×10</button><button type="button" class="btn2 ghost" id="m63str">Make the acid 10× stronger</button></div>
      <div id="m63p" class="m53-w" aria-live="polite"></div>
      <div id="m63r"></div>
      <p id="m63v" class="gs-warn" aria-live="polite"></p>
      <div id="m63ice"></div>
      <p class="lab">Schematic tally (not a count of real molecules)</p>
      <div class="scroll fig-scroll"><svg id="m63t" viewBox="0 0 520 120" role="img" aria-labelledby="m63tt"><title id="m63tt">Particle tally</title><g id="m63tg" ${SVGT}></g></svg></div>
      <p class="lab">Percent ${mode === 'acid' ? 'ionized' : 'protonated'} against concentration</p>
      <div class="scroll fig-scroll"><svg id="m63g" viewBox="0 0 520 260" role="img" aria-labelledby="m63gt"><title id="m63gt">Graph of percent ionized against concentration</title><g id="m63gg" ${SVGT}></g></svg></div>
      <div id="m63d"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>Ideal solutions at 25 °C: concentrations in place of activities, with the book’s Kw = 1.0 × 10⁻¹⁴. “Full equilibrium” means the complete ideal charge and mass balance including water’s own ions (src/acidbase.js), not an activity-based thermodynamic treatment.</li>
        <li>Constants from the book’s register: acetic acid (approximate, ±0.04) and formic acid from the IUPAC dataset, NH₄⁺ from Bates and Pinching (all evaluated), HF from the USGS WATEQ4F data (single source). Kb = Kw ÷ Ka of the conjugate acid, as in lesson 6.2: for NH₃ that gives pKb 4.76 (a direct measurement gives 4.751).</li>
        <li>The practice acid’s Ka is an illustrative number you set, not a measured constant.</li>
        <li>HF₂⁻ formation is not included for HF or NaF. NaHSO₄ (College) is treated with its Na⁺ counter-ion and the second dissociation of sulfuric acid only.</li>
        <li>The shortcut is shown with its 5 % check; a shortcut above 5 % is marked not justified, and one above 100 % impossible. The quadratic ignores water; only the full equilibrium includes it. At extreme dilution the percent ionized approaches Ka ÷ (Ka + 10⁻⁷), not 100 %.</li>
        <li>Concentrations from 1 × 10⁻⁶ to 1 M; practice Ka from 10⁻¹² to 10⁻¹. Values to two significant figures, and pH to two decimal places.</li></ul></details>` });
  const C = () => 10 ** lc, PKa = () => 10 ** lka;
  const spChips = () => {
    $('m63sp').innerHTML = chips('sp', list().map(s => s.label), k, mode === 'acid' ? 'Acid' : 'Base');
    onChips(host, 'sp', i => { k = i; pending = null; $('m63p').innerHTML = ''; draw(); });
  };
  const methodTable = s => {
    const word = mode === 'acid' ? 'ionized' : 'protonated', xs = mode === 'acid' ? '[H₃O⁺]' : '[OH⁻]';
    const sc = s.shortcut, rows = [
      ['1. Shortcut, √(KC)', sc.impossible ? 'impossible' : `${sci(sc.x, 2)} M`, sc.impossible ? '—' : pv(s.pHof(sc.p)), sc.impossible ? `${pct(sc.pct)} (impossible)` : pct(sc.pct), sc.impossible ? 'impossible: method failed' : sc.passes5 ? (sc.waterNegligible ? 'justified (≤ 5 %)' : 'passes 5 %, but water’s ions are not negligible') : 'not justified (> 5 %)'],
      ['2. Exact quadratic, water neglected', `${sci(s.quad.x, 2)} M`, pv(s.pHof(s.quad.p)), pct(s.quad.pct), 'exact if water is negligible'],
      ['3. Full equilibrium with water', `${sci(mode === 'acid' ? s.full.h : s.full.oh, 2)} M`, pv(s.full.pH), pct(s.full.pct), 'ideal, includes water'],
    ];
    return `<p class="lab">Three methods at ${sci(s.C, 2)} M</p><div class="gb-read">${rows.map(r => `<p class="gb-p"><span class="lab">${esc(r[0])}</span><b>pH ${esc(r[2])}</b><small>${xs} = ${esc(r[1])}; ${esc(r[3])} ${word}; ${esc(r[4])}</small></p>`).join('')}</div>`;
  };
  const ice = s => {
    const sp = s.sp, acidM = mode === 'acid';
    const tex = f => `$\\ce{${f}}$`, head = acidM ? [tex(sp.acid), tex('H3O+'), tex(sp.base)] : [tex(sp.base), tex(sp.acid), tex('OH-')];
    const x = s.full.x, other = acidM ? s.full.h : s.full.oh;
    return iceTable({ caption: `ICE table from the full equilibrium (M); here x = ${sci(x, 2)} M`, head, rows: [
      { label: 'Initial', cells: [sci(s.C, 2), '≈ 0', '≈ 0'] }, { label: 'Change', cells: ['−x', '+x', '+x'] },
      { label: 'Equilibrium', cells: [sci(s.C - x, 3), sci(other, 2), sci(x, 2)] }] });
  };
  const drawTally = s => {
    const t = tally(s.full.pct), cols = 20, rows = 5, w = 22, H = 18;
    let g = '';
    const shown = t.per === 100 ? t.n : Math.min(100, t.n);   // per 1000: each square is one in ten groups of 100 drawn
    for (let i = 0; i < cols * rows; i++) {
      const on = i < shown, x = 30 + (i % cols) * w, y = 8 + Math.floor(i / cols) * H;
      g += `<rect x="${x}" y="${y}" width="${w - 4}" height="${H - 4}" rx="3" fill="${on ? 'var(--part)' : 'none'}" stroke="currentColor" stroke-width="0.8"/>${on ? `<text x="${x + 9}" y="${y + 11}" text-anchor="middle" font-size="9" fill="var(--paper)">${mode === 'acid' ? '−' : '+'}</text>` : ''}`;
    }
    g += `<text x="30" y="114" font-size="11">${esc(t.per === 100 ? `Each square is 1 of 100 ${mode === 'acid' ? 'acid' : 'base'} particles; filled (${mode === 'acid' ? '−' : '+'}) = ${mode === 'acid' ? 'ionized' : 'protonated'}: ${t.text}` : `Each square is 1 of 1000 (only 100 drawn): ${t.text}`)}</text>`;
    $('m63tg').innerHTML = g;
    $('m63t').setAttribute('aria-label', `Schematic tally: ${t.text} ${mode === 'acid' ? 'acid particles ionized' : 'base particles protonated'}.`);
  };
  const drawGraph = s => {
    const pts = curve(s.sp, mode, PKa()), X = v => 50 + (v - C_RANGE[0]) / (C_RANGE[1] - C_RANGE[0]) * 450;
    const ylo = Math.min(-2, Math.floor(Math.log10(Math.min(...pts.map(p => p.full))))), yhi = 2, Y = p => 220 - (Math.log10(p) - ylo) / (yhi - ylo) * 200;
    let g = `<path d="M50 20V220H500" fill="none" stroke="currentColor"/>`;
    for (let e = C_RANGE[0]; e <= C_RANGE[1]; e++) g += `<path d="M${X(e)} 220v5" stroke="currentColor"/><text x="${X(e)}" y="238" text-anchor="middle" font-size="10">10${e < 0 ? '⁻' : ''}${String(Math.abs(e)).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}</text>`;
    for (let e = ylo; e <= yhi; e++) g += `<path d="M45 ${Y(10 ** e)}h5" stroke="currentColor"/>${(yhi - ylo <= 6 || e % 2 === 0) ? `<text x="42" y="${Y(10 ** e) + 4}" text-anchor="end" font-size="10">${e >= 0 ? 10 ** e : `10${'⁻'}${String(-e).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`} %</text>` : ''}`;
    g += `<text x="275" y="254" text-anchor="middle" font-size="11">concentration (mol/L), log scale</text>`;
    g += `<path d="M50 ${Y(5)}H500" stroke="currentColor" stroke-dasharray="2 3"/><text x="498" y="${Y(5) - 4}" text-anchor="end" font-size="10">5 % check</text>`;
    g += `<path d="M50 ${Y(100)}H500" stroke="currentColor" stroke-width="0.6"/><text x="498" y="${Y(100) - 4}" text-anchor="end" font-size="10">100 %</text>`;
    if (s.limit < 99) g += `<path d="M50 ${Y(s.limit)}H500" stroke="var(--part)" stroke-dasharray="6 3" stroke-width="0.9"/><text x="54" y="${Y(s.limit) - 4}" font-size="10">limit with water: ${pct(s.limit)}</text>`;
    const path = (sel, dash) => { const seg = pts.filter(sel); return seg.length > 1 ? `<path d="M${seg.map(p => `${X(p.lc).toFixed(1)} ${Y(dash ? p.shortcut : p.full).toFixed(1)}`).join('L')}" fill="none" stroke="${dash ? 'currentColor' : 'var(--part)'}" stroke-width="${dash ? 1.4 : 2.4}"${dash ? ' stroke-dasharray="5 4"' : ''}/>` : ''; };
    g += path(() => true, false) + path(p => p.shortcut !== null, true);
    g += `<circle cx="${X(lc).toFixed(1)}" cy="${Y(s.full.pct).toFixed(1)}" r="5" fill="var(--part)"/>`;
    g += `<text x="60" y="34" font-size="10.5">solid: full equilibrium with water · dashed: shortcut (drawn only up to 100 %)</text>`;
    $('m63gg').innerHTML = g;
    $('m63g').setAttribute('aria-label', `Percent ${mode === 'acid' ? 'ionized' : 'protonated'} against concentration on logarithmic scales; at ${sci(s.C, 2)} M it is ${pct(s.full.pct)}. It rises as the solution is diluted and levels off at ${pct(s.limit)} with water included.`);
    putTable($('m63d'), dataTable('The graph as a table', ['Concentration (M)', 'Full equilibrium', 'Shortcut', 'Shortcut justified?'], pts.filter((_, i) => i % 6 === 0).map(p => [sci(10 ** p.lc, 2), pct(p.full), p.shortcut === null ? 'over 100 % (impossible)' : pct(p.shortcut), p.valid ? 'yes' : 'no'])));
  };
  const draw = () => {
    const sp = SP();
    $('m63kw').hidden = !sp.practice; $('m63str').hidden = !sp.practice;
    $('m63co').textContent = `${sci(C(), 2)} M`; $('m63c').value = String(lc);
    $('m63ko').textContent = `Ka = ${sci(PKa(), 2)} (illustrative)`;
    $('m63dil').disabled = lc - 1 < C_RANGE[0] - 1e-9; $('m63str').disabled = lka + 1 > KA_RANGE[1] + 1e-9;
    const s = ionState(sp, C(), mode, PKa());
    $('m63what').innerHTML = sp.practice
      ? `Two separate controls: concentration changes how much acid there is; Ka changes how strong it is. Now Ka = ${sci(s.Ka, 2)} (illustrative), C = ${sci(s.C, 2)} M.`
      : `${mode === 'acid' ? 'Ka' : 'Kb'} = ${sci(s.K, kSf(sp, mode))} for ${rich(sp.label)} is fixed by the register (${esc(acidById[sp.parent].stepStatus?.[0] ?? acidById[sp.parent].status)}); only the concentration can change.`;
    $('m63r').innerHTML = methodTable(s);
    const warn = [];
    if (s.shortcut.impossible) warn.push('The shortcut gives more than 100 %: impossible, so it has failed outright.');
    else if (!s.shortcut.passes5) warn.push('The shortcut fails the 5 % check: use the quadratic (or the full equilibrium).');
    if (s.waterShare > 0.05) warn.push(`Water supplies ${pct(100 * s.waterShare)} of the ${mode === 'acid' ? 'H₃O⁺' : 'OH⁻'} here: [${mode === 'acid' ? 'H₃O⁺' : 'OH⁻'}] is no longer equal to the amount ${mode === 'acid' ? 'ionized' : 'protonated'}, and only the full equilibrium is reliable.`);
    if (sp.note) warn.push(sp.note);
    $('m63v').textContent = warn.join(' ');
    $('m63ice').innerHTML = ice(s);
    drawTally(s); drawGraph(s);
    return s;
  };
  const ask = what => {
    const before = ionState(SP(), C(), mode, PKa()), after = what === 'dilute' ? ionState(SP(), C() / 10, mode, PKa()) : ionState(SP(), C(), mode, PKa() * 10), p = predictionFor(before, after, what);
    pending = { what, p };
    $('m63p').innerHTML = `<p><b>Predict first.</b> ${what === 'dilute' ? `Dilute tenfold, to ${sci(C() / 10, 2)} M.` : `Make the practice acid ten times stronger (Ka ${sci(PKa(), 2)} → ${sci(PKa() * 10, 2)}), at the same concentration.`} What happens?</p>
      <div class="chips" role="group" aria-label="Your prediction">${p.options.map((o, i) => `<button type="button" data-pr="${i}">${esc(o)}</button>`).join('')}<button type="button" data-pr="-1">Show me without predicting</button></div>`;
    host.querySelectorAll('[data-pr]').forEach(b => b.addEventListener('click', () => reveal(Number(b.dataset.pr))));
    host.querySelector('[data-pr]')?.focus();
  };
  const reveal = choice => {
    const { what, p } = pending; pending = null;
    if (what === 'dilute') lc -= 1; else lka += 1;
    const s = draw(), word = mode === 'acid' ? 'ionized' : 'protonated';
    const verdict = choice < 0 ? '' : choice === p.right ? '<b>Right.</b> ' : `<b>Not quite:</b> ${esc(p.options[p.right])}. `;
    const why = what === 'dilute'
      ? `Less ${mode} per liter, so fewer ions per liter; but dilution favors the side with more dissolved particles, so a larger fraction is ${word}.`
      : 'A stronger acid at the same concentration gives up more of its protons: more H₃O⁺ (lower pH) and a larger percent ionized. Concentration did not change; strength did.';
    $('m63p').innerHTML = `<p>${verdict}pH ${p.dpH >= 0 ? 'rose' : 'fell'} by ${Math.abs(p.dpH).toFixed(2)} to ${pv(s.full.pH)}; percent ${word} ${p.dpct >= 0 ? 'rose' : 'fell'} to ${pct(s.full.pct)}. ${why}</p>`;
    const back = $(what === 'dilute' ? 'm63dil' : 'm63str'); (back.disabled ? $('m63c') : back).focus();
  };
  onChips(host, 'md', i => { mode = i === 0 ? 'acid' : 'base'; k = 0; pending = null; $('m63p').innerHTML = ''; spChips(); host.querySelector('section.model h2').textContent = mode === 'acid' ? 'How far does a weak acid ionize?' : 'How far does a weak base react with water?'; draw(); });
  $('m63c').addEventListener('input', e => { lc = Number(e.target.value); pending = null; $('m63p').innerHTML = ''; draw(); });
  $('m63k').addEventListener('input', e => { lka = Number(e.target.value); pending = null; $('m63p').innerHTML = ''; draw(); });
  $('m63dil').addEventListener('click', () => ask('dilute'));
  $('m63str').addEventListener('click', () => ask('stronger'));
  spChips(); draw();
}

export default { '6.3': host => mountIonization(host, 'acid'), '6.4': host => mountIonization(host, 'base') };
