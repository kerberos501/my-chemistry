// M6.6 — the solubility laboratory (Phase S2.7), mounted for 6.10 (dissolve), 6.11 (common ion; set pH) and 6.12 (mix;
// add reagent). It composes src/solubility.js without changing it: solubilityInWater, molarSolubility, mixSolutions,
// equilibrateSalt, sharedIonEquilibrium, precipitationOrder, hydroxidePrecipitationPH, solubilityAtPH. The one new
// piece of chemistry is a small pure helper, the solubility of M(OH)ₙ at a buffered pH. Real salts come only from the
// register (and Ca(OH)₂ from its single-source entry); two hypothetical salts, labelled, illustrate 27s⁴ and 108s⁵.
import { esc, shell, slider, chips, onChips, sci, SVGT } from './model-kit.js';
import { rich } from './math.js';
import { solubilityInWater, molarSolubility, mixSolutions, equilibrateSalt, sharedIonEquilibrium, precipitationOrder, hydroxidePrecipitationPH, solubilityAtPH } from './solubility.js';
import { SALTS, saltFor, BASE_SOLUBILITY, acidById, WATER, illustrative } from './data/constants.js';
import { mm } from './chem.js';

const KW = WATER.intro.Kw;
export const MODES = ['Dissolve', 'Common ion', 'Set pH', 'Mix', 'Add reagent'];
export const START = { '6.10': 0, '6.11': 1, '6.12': 3 };
export const C_LOG = [-6, 0];   // concentrations offered, mol/L (log₁₀)

const ion = (name, charge, nu) => ({ name, charge, nu });
/** Real salts: the register's seven (USGS WATEQ4F, A9.31), with plain formulas for molar masses. Ag₂CO₃ is for idealized
 *  stoichiometric comparison only: carbonate's reaction with water is not modelled (see the assumptions). */
const MM = { AgCl: 'AgCl', AgBr: 'AgBr', AgI: 'AgI', Ag2CO3: 'Ag2CO3', BaSO4: 'BaSO4', MgOH2: 'Mg(OH)2', PbI2: 'PbI2' };
export const REAL = SALTS.map(s => ({ id: s.id, label: s.formula, salt: saltFor(s.id), status: s.status, real: true, molarMass: MM[s.id] ? mm(MM[s.id]) : null, ce: s.id === 'MgOH2' ? 'Mg(OH)2' : s.id }));
const PORT = BASE_SOLUBILITY.find(b => b.id === 'portlandite');
/** Ca(OH)₂ from its separate single-source entry (D9): an adapter only; the register is not changed. */
export const PORTLANDITE = { id: 'CaOH2', label: 'Ca(OH)₂', salt: { name: 'Ca(OH)₂', Ksp: 10 ** -PORT.pKsp, cation: ion('Ca²⁺', 2, 1), anion: ion('OH⁻', -1, 2) }, status: PORT.status, real: true, molarMass: mm('Ca(OH)2'), ce: 'Ca(OH)2' };
/** Hypothetical salts (D4): illustrative Ksp values, never data, never in the register. */
const H1 = illustrative(2.7e-11, 'Ksp of a hypothetical salt'), H2 = illustrative(2.6e-26, 'Ksp of a hypothetical salt'), H3 = illustrative(1.0e-12, 'Ksp of a hypothetical salt');
export const HYPOTHETICAL = [
  { id: 'MX3', label: 'MX₃ (hypothetical)', salt: { name: 'MX₃', Ksp: H1.value, cation: ion('M³⁺', 3, 1), anion: ion('X⁻', -1, 3) }, status: H1.label, real: false, molarMass: null, ce: null },
  { id: 'M2X3', label: 'M₂X₃ (hypothetical)', salt: { name: 'M₂X₃', Ksp: H2.value, cation: ion('M³⁺', 3, 2), anion: ion('X²⁻', -2, 3) }, status: H2.label, real: false, molarMass: null, ce: null },
];
/** A hypothetical 2 : 1 silver salt for the order-of-precipitation mixture (lessons 6.11–6.12), in place of silver chromate,
 *  whose Ksp is not in the register (A9.31). X²⁻ is assumed not to react with water. */
export const AG2X = { id: 'Ag2X', label: 'Ag₂X (hypothetical)', salt: { name: 'Ag₂X', Ksp: H3.value, cation: ion('Ag⁺', 1, 2), anion: ion('X²⁻', -2, 1) }, status: H3.label, real: false, molarMass: null, ce: null };
const RELATION = { 2: 's²', 3: '4s³', 4: '27s⁴', 5: '108s⁵' };

/** Mode 1: one salt in pure water. */
export function dissolveState(entry) {
  const { salt } = entry, a = salt.cation.nu, b = salt.anion.nu, s = solubilityInWater(salt);
  return { s, cation: a * s, anion: b * s, relation: RELATION[a + b], coefficient: a ** a * b ** b, gPerL: entry.molarMass ? s * entry.molarMass : null };
}

/** Mode 2: a common ion (which = 'cation' | 'anion') at c mol/L. Exact (engine) against the shortcut that drops the salt's
 *  own contribution to the common ion; the check is that contribution as a fraction of c. */
export function commonIonState(entry, which, c) {
  const { salt } = entry, a = salt.cation.nu, b = salt.anion.nu, K = salt.Ksp;
  const exact = molarSolubility(salt, which === 'cation' ? { cation: c } : { anion: c });
  const approx = which === 'cation' ? (K / c ** a) ** (1 / b) / b : (K / c ** b) ** (1 / a) / a;
  const added = (which === 'cation' ? a : b) * approx;
  return { exact, approx, water: solubilityInWater(salt), error: approx / exact - 1, contribution: added / c, valid: added / c <= 0.05 };
}

/** The small helper (D3): solubility of M(OH)ₙ (one metal per formula) at a pH held fixed by a buffer, with no other source
 *  of the metal: s = [Mⁿ⁺] = Ksp ÷ [OH⁻]ⁿ. Valid only while the buffer holds the pH; not for unbuffered water. */
export function hydroxideSolubilityAtPH(salt, pH) {
  if (salt.anion.name !== 'OH⁻' || salt.cation.nu !== 1) throw new RangeError('only M(OH)ₙ with one metal ion per formula');
  if (!Number.isFinite(pH)) throw new RangeError('give a pH');
  const oh = KW / 10 ** -pH; return salt.Ksp / oh ** salt.anion.nu;
}

/** Mode 3: buffered pH. Hydroxides: threshold pH for a given metal concentration, and s at the pH. BaSO₄ (College): s with
 *  the α fraction of free SO₄²⁻ from the register's HSO₄⁻ pKa. Large s flags the ideal-model limit. */
export function pHState(entry, pH, cMetal = 0.010) {
  const { salt } = entry;
  if (salt.anion.name === 'OH⁻') {
    const s = hydroxideSolubilityAtPH(salt, pH), thr = hydroxidePrecipitationPH(salt, cMetal);
    return { kind: 'hydroxide', s, threshold: thr.pH, cMetal, precipitates: pH > thr.pH, highConc: s > 0.1 };
  }
  if (entry.id === 'BaSO4') {
    const pKa = acidById.hydrogensulfate.pKa, Ka = 10 ** -pKa[0], h = 10 ** -pH, alpha = Ka / (Ka + h), s = solubilityAtPH(salt, pH, pKa);
    return { kind: 'weak-acid anion', s, alpha, free: alpha * s, total: s, highConc: s > 0.1 };
  }
  return { kind: 'no acid–base anion', s: solubilityInWater(salt), note: 'the anion is the conjugate base of a strong acid: the solubility does not depend on pH' };
}

/** Mode 4: two solutions mixed (each supplies one ion of the salt), volumes add. */
export function mixState(entry, cM, VM, cX, VX) {
  const { salt } = entry, m = mixSolutions([{ V: VM, ions: { M: cM } }, { V: VX, ions: { X: cX } }]);
  const V = m.V / 1000, M0 = m.ions.M ?? 0, X0 = m.ions.X ?? 0, Q = M0 ** salt.cation.nu * X0 ** salt.anion.nu;
  const r = equilibrateSalt(salt, { V, solid: 0, cation: M0, anion: X0 });
  const solidMol = r.status === 'precipitated' ? -r.s * V : 0;
  return { V: m.V, M0, X0, Q, ratio: Q / salt.Ksp, status: r.status, solidMol, M: r.cation, X: r.anion, Qfinal: r.Q, limiting: Math.abs(M0 / salt.cation.nu - X0 / salt.anion.nu) <= 1e-12 * (M0 + X0) ? 'equal' : M0 / salt.cation.nu < X0 / salt.anion.nu ? 'cation' : 'anion' };
}

/** Gauge position for log₁₀(Q/Ksp), with Q = 0 handled as its own state (no logarithm of zero). */
export function gauge(Q, Ksp) {
  if (!(Q > 0)) return { zero: true, label: 'Q = 0: one of the ions is absent, so nothing can precipitate' };
  const L = Math.log10(Q / Ksp), rel = Math.abs(L) < 1e-9 ? 'equal' : L < 0 ? 'below' : 'above';
  return { zero: false, log: L, rel, label: rel === 'equal' ? 'Q = Ksp: saturated' : rel === 'below' ? 'Q < Ksp: unsaturated, no precipitate' : 'Q > Ksp: supersaturated, precipitation favored' };
}

/** Mode 5: shared-ion systems, starting volume 50.0 mL. Reagent added as a solution, so the volume changes. */
export const SYSTEMS = [
  { id: 'halides', label: 'Cl⁻, Br⁻, I⁻ with AgNO₃', shared: 'Ag⁺', reagent: 'AgNO₃', salts: ['AgCl', 'AgBr', 'AgI'], partners: { 'Cl⁻': 0.010, 'Br⁻': 0.010, 'I⁻': 0.010 } },
  { id: 'mohr', label: 'Cl⁻ and X²⁻ (hypothetical Ag₂X) with AgNO₃', shared: 'Ag⁺', reagent: 'AgNO₃', salts: ['AgCl', AG2X.salt], partners: { 'Cl⁻': 0.050, 'X²⁻': 0.0050 } },
];
export const V0 = 50.0;
export function reagentState(sys, cReagent, vAdded) {
  const salts = sys.salts.map(x => (typeof x === 'string' ? saltFor(x) : x)), Vt = V0 + vAdded, f = V0 / Vt;
  const totals = { [sys.shared]: cReagent * vAdded / Vt };
  for (const [p, c] of Object.entries(sys.partners)) totals[p] = c * f;
  const eq = sharedIonEquilibrium(salts, sys.shared, totals);
  const remaining = Object.fromEntries(Object.keys(sys.partners).map(p => [p, totals[p] > 0 ? eq.free[p] / totals[p] : 1]));
  const fixed = precipitationOrder(salts, sys.shared, sys.partners);   // reference: fixed volume, no dilution
  return { Vt, totals, free: eq.free, shared: eq.shared, solids: eq.solids, present: eq.present, Q: eq.Q, remaining, fixed };
}

/** What the add-reagent readout shows for a reagentState: each solid present in mmol (mol/L of formula units × mL), and
 *  the percent of each partner ion still dissolved. */
export function reagentReadout(st) {
  return { solidsMmol: Object.fromEntries(st.present.map(p => [p, st.solids[p] * st.Vt])), pctDissolved: Object.fromEntries(Object.entries(st.remaining).map(([p, f]) => [p, 100 * f])) };
}

const fmt = (x, n = 2) => (x === 0 ? '0' : sci(x, n));
const ce = f => `$\\ce{${f}}$`;

function mountLab(host, lesson) {
  let mode = START[lesson], pick = 0, which = 1, cl = -2, pH = 10, cMetal = -1.5, mixP = { cM: -3, VM: 25, cX: -3, VX: 25 }, sys = 0, rc = 1, vAdd = 0, revealed = {}, timer;
  const ENTRIES = () => (mode === 0 ? [...REAL, ...HYPOTHETICAL] : mode === 1 ? [...REAL, PORTLANDITE] : mode === 2 ? [REAL.find(r => r.id === 'MgOH2'), PORTLANDITE, REAL.find(r => r.id === 'BaSO4'), REAL.find(r => r.id === 'AgCl')] : REAL);
  const E = () => ENTRIES()[Math.min(pick, ENTRIES().length - 1)];
  const $ = shell(host, { label: 'solubility laboratory', title: 'A solubility laboratory',
    sub: 'Dissolve a salt, add a common ion, hold the pH with a buffer, mix two solutions, or add a reagent step by step. Predict first; every number is an ideal equilibrium.',
    body: `<div id="m66m"></div><div id="m66s"></div><div id="m66c"></div>
      <div id="m66p" class="m53-w" aria-live="polite"></div>
      <div id="m66r"></div>
      <div class="scroll fig-scroll"><svg id="m66g" viewBox="0 0 520 170" role="img" aria-labelledby="m66gt"><title id="m66gt">Solubility display</title><defs><pattern id="m66h" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V6" stroke="currentColor" stroke-width="1.1" opacity="0.5"/></pattern></defs><g id="m66gg" ${SVGT}></g></svg></div>
      <p id="m66live" class="aside" aria-live="polite"></p>
      <details class="gb-assume"><summary>The numbers as a table</summary><div class="scroll" id="m66d"></div></details>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>Ideal solutions at 25 °C: concentrations stand in for activities, although the register’s Ksp values are thermodynamic (activity-based) constants. Real solubilities are usually somewhat larger, especially when other salts are present.</li>
        <li>No complexes or ion pairs (for example AgCl₂⁻ in excess chloride, iodo-complexes of lead, MgOH⁺), and no reaction of carbonate with water: Ag₂CO₃ is shown as an idealized stoichiometric example, and its real solubility is several times larger. Common-ion concentrations are kept moderate.</li>
        <li>Set pH means a pH held fixed by an external buffer. Dissolving a hydroxide in unbuffered water would raise the pH itself; that coupled case is not calculated here.</li>
        <li>Q above Ksp means precipitation is favored; it does not say how fast a solid forms, or that it would be visible at once. An unsaturated mixture is never forced to equilibrium.</li>
        <li>Add reagent recalculates the equilibrium with the true volume at each step; the threshold table also shows the fixed-volume values for comparison.</li>
        <li>Constants: the register’s seven salts, all from the USGS WATEQ4F data (AgCl cross-checked against CODATA; the others single source), Ca(OH)₂ from its single-source entry, and the HSO₄⁻ pKa. MX₃, M₂X₃ and Ag₂X are hypothetical salts with illustrative Ksp values, not real compounds; Ag₂X stands in for silver chromate, whose Ksp is not in the register. Mercury(I) chloride is not offered: no Ksp for it comes from the book’s Part 6 sources. The beaker is a schematic, not to scale and not a simulation of moving ions.</li>
        <li>These are calculations, not laboratory instructions: silver, barium and lead compounds are hazardous.</li></ul></details>` });

  const predictBox = (key, q, opts, right, why) => {
    if (revealed[key]) return false;
    $('m66p').innerHTML = `<p><b>Predict first.</b> ${esc(q)}</p><div class="chips" role="group" aria-label="Your prediction">${opts.map((o, i) => `<button type="button" data-pq="${i}">${rich(o)}</button>`).join('')}<button type="button" data-pq="-1">Show me without predicting</button></div>`;
    host.querySelectorAll('[data-pq]').forEach(b => b.addEventListener('click', () => {
      const c = Number(b.dataset.pq); revealed[key] = true; draw();
      $('m66p').innerHTML = `<p>${c < 0 ? '' : c === right ? '<b>Right.</b> ' : `<b>Not quite:</b> ${rich(opts[right])}. `}${rich(why)}</p>`;
      (host.querySelector('#m66c input, #m66s button') ?? $('m66r')).focus?.();
    }));
    return true;
  };
  const tableHTML = (cap, head, rows) => `<table class="mx-tab"><caption>${esc(cap)}</caption><thead><tr>${head.map(h => `<th scope="col">${rich(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, j) => (j ? `<td>${rich(String(c))}</td>` : `<th scope="row">${rich(String(c))}</th>`)).join('')}</tr>`).join('')}</tbody></table>`;
  const read = rows => `<div class="gb-read">${rows.map(r => `<p class="gb-p"><span class="lab">${rich(r[0])}</span><b>${rich(r[1])}</b><small>${rich(r[2] ?? '')}</small></p>`).join('')}</div>`;
  const ksp = s => `$K_\\text{sp}$ = ${fmt(s.Ksp)}`;
  const dissolution = en => { const s = en.salt, c = s.cation, a = s.anion, sup = q => (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '-');
    const base = n => n.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]/g, '').replace(/[₀-₉]/g, d => '0123456789'['₀₁₂₃₄₅₆₇₈₉'.indexOf(d)]);
    return `$\\ce{${en.ce ?? base(s.name)}(s) <=> ${c.nu > 1 ? c.nu + ' ' : ''}${base(c.name)}^{${sup(c.charge)}}(aq) + ${a.nu > 1 ? a.nu + ' ' : ''}${base(a.name)}^{${sup(a.charge)}}(aq)}$`; };
  const kspExpr = en => { const s = en.salt, base = n => n.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]/g, '').replace(/[₀-₉]/g, d => '0123456789'['₀₁₂₃₄₅₆₇₈₉'.indexOf(d)]), sup = q => (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '-');
    return `$$K_\\text{sp} = [\\ce{${base(s.cation.name)}^{${sup(s.cation.charge)}}}]${s.cation.nu > 1 ? '^' + s.cation.nu : ''}[\\ce{${base(s.anion.name)}^{${sup(s.anion.charge)}}}]${s.anion.nu > 1 ? '^' + s.anion.nu : ''}$$`; };

  const beaker = (en, st) => {   // schematic: three formula units dissolved, drawn as whole ion sets (atoms and charge conserved)
    const a = en.salt.cation.nu, b = en.salt.anion.nu; let g = `<path d="M150 20V150H370V20" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="152" y="132" width="216" height="16" fill="url(#m66h)"/><text x="260" y="164" text-anchor="middle" font-size="10.5">solid at the bottom; dissolved ions above (3 formula units shown, not to scale)</text>`;
    let k = 0; for (let u = 0; u < 3; u++) { for (let i = 0; i < a; i++, k++) g += `<circle cx="${175 + (k % 9) * 22}" cy="${45 + Math.floor(k / 9) * 28}" r="8" fill="var(--part)"/><text x="${175 + (k % 9) * 22}" y="${49 + Math.floor(k / 9) * 28}" text-anchor="middle" font-size="9" fill="var(--paper)">+</text>`; for (let i = 0; i < b; i++, k++) g += `<circle cx="${175 + (k % 9) * 22}" cy="${45 + Math.floor(k / 9) * 28}" r="8" fill="none" stroke="currentColor"/><text x="${175 + (k % 9) * 22}" y="${49 + Math.floor(k / 9) * 28}" text-anchor="middle" font-size="9">−</text>`; }
    g += `<text x="20" y="40" font-size="11">filled: ${esc(en.salt.cation.name)} × ${a} per unit</text><text x="20" y="58" font-size="11">open: ${esc(en.salt.anion.name)} × ${b} per unit</text><text x="20" y="80" font-size="11">charge per unit: ${a} × (${en.salt.cation.charge > 0 ? '+' : ''}${en.salt.cation.charge}) + ${b} × (${String(en.salt.anion.charge).replace('-', '−')}) = 0</text>`;
    $('m66gg').innerHTML = g;
    $('m66g').setAttribute('aria-label', `Schematic beaker, not to scale: solid ${en.label} at the bottom; each dissolved formula unit gives ${a} ${en.salt.cation.name} and ${b} ${en.salt.anion.name}. Molar solubility ${fmt(st.s)} mol/L.`);
  };
  const gaugeSVG = (Q, K) => {
    const gq = gauge(Q, K), X = L => 260 + Math.max(-8, Math.min(8, L)) * 28; let g = `<path d="M36 90H484" stroke="currentColor"/>`;
    for (let L = -8; L <= 8; L += 2) g += `<path d="M${X(L)} 86v8" stroke="currentColor"/><text x="${X(L)}" y="110" text-anchor="middle" font-size="10">${L === 0 ? '1' : `10${L < 0 ? '⁻' : ''}${String(Math.abs(L)).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`}</text>`;
    g += `<rect x="${X(0)}" y="70" width="${X(8) - X(0)}" height="16" fill="url(#m66h)"/><text x="${X(-4)}" y="62" text-anchor="middle" font-size="11">Q/Ksp below 1: unsaturated</text><text x="${X(4)}" y="62" text-anchor="middle" font-size="11">above 1 (hatched): supersaturated</text><path d="M${X(0)} 66V96" stroke="currentColor" stroke-width="2"/>`;
    g += `<text x="260" y="134" text-anchor="middle" font-size="11">Q ÷ Ksp on a logarithmic scale (values beyond 10⁸ or 10⁻⁸ sit at the ends)</text>`;
    if (gq.zero) g += `<text x="260" y="40" text-anchor="middle" font-size="12">${esc(gq.label)}</text>`;
    else g += `<path d="M${X(gq.log)} 76l-6 -12h12z" fill="var(--part)"/><text x="${X(gq.log)}" y="30" text-anchor="middle" font-size="11.5">${esc(gq.label)}</text>`;
    $('m66gg').innerHTML = g;
    $('m66g').setAttribute('aria-label', gq.zero ? gq.label : `Gauge: Q ÷ Ksp = ${fmt(Q / K)}; ${gq.label}.`);
    return gq;
  };
  const axisSVG = st => {   // thresholds of the shared ion on a log axis, true-volume state marked
    const rows = st.fixed, lo = -16, hi = -1, X = c => 40 + (Math.log10(c) - lo) / (hi - lo) * 440; let g = `<path d="M40 100H480" stroke="currentColor"/>`;
    for (let e = lo; e <= hi; e += 3) g += `<path d="M${X(10 ** e)} 96v8" stroke="currentColor"/><text x="${X(10 ** e)}" y="120" text-anchor="middle" font-size="10">10⁻${String(-e).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}</text>`;
    rows.forEach((r, i) => { if (Number.isFinite(r.threshold)) g += `<path d="M${X(r.threshold)} 60V100" stroke="currentColor" stroke-dasharray="3 3"/><text x="${X(r.threshold)}" y="${52 - 14 * (i % 2)}" text-anchor="middle" font-size="10.5">${esc(r.salt)} begins</text>`; });
    if (st.shared > 0) g += `<path d="M${X(Math.max(st.shared, 1e-16))} 92l-6 -12h12z" fill="var(--part)"/>`;
    g += `<text x="260" y="140" text-anchor="middle" font-size="11">free [${esc(SYSTEMS[sys].shared)}] (mol/L, log scale): dashed lines are fixed-volume thresholds; the marker is the current free value</text>`;
    $('m66gg').innerHTML = g;
    $('m66g').setAttribute('aria-label', `Threshold axis for ${SYSTEMS[sys].label}: ${rows.map(r => `${r.salt} begins at ${fmt(r.threshold)} M`).join('; ')}. Current free ${SYSTEMS[sys].shared}: ${fmt(st.shared)} M.`);
  };

  const controls = () => {
    $('m66m').innerHTML = chips('md', MODES, mode, 'Mode');
    onChips(host, 'md', i => { mode = i; pick = 0; controls(); draw(); });
    let c = '';
    if (mode <= 3) { $('m66s').innerHTML = chips('sl', ENTRIES().map(e => e.label), Math.min(pick, ENTRIES().length - 1), 'Salt'); onChips(host, 'sl', i => { pick = i; controls(); draw(); }); }
    else { $('m66s').innerHTML = chips('sy', SYSTEMS.map(s => s.label), sys, 'Mixture'); onChips(host, 'sy', i => { sys = i; vAdd = 0; controls(); draw(); }); }
    if (mode === 1) c = `${chips('wh', ['common cation', 'common anion'], which, 'Which ion is common')}<div class="ctrl">${slider('m66cl', 'log of the common-ion concentration (mol/L)', -4, 0, 0.05, cl)}</div>`;
    if (mode === 2) c = `<div class="ctrl">${slider('m66ph', 'pH held by a buffer', 0, 14, 0.05, pH)}</div><div class="ctrl">${slider('m66cm', 'log of the metal-ion concentration, for the threshold (mol/L)', -4, 0, 0.05, cMetal)}</div>`;
    if (mode === 3) c = `<div class="ctrl">${slider('m66a', 'log of the cation solution’s concentration (mol/L)', C_LOG[0], C_LOG[1], 0.05, mixP.cM)}</div><div class="ctrl">${slider('m66b', 'volume of the cation solution (mL)', 1, 100, 1, mixP.VM)}</div><div class="ctrl">${slider('m66x', 'log of the anion solution’s concentration (mol/L)', C_LOG[0], C_LOG[1], 0.05, mixP.cX)}</div><div class="ctrl">${slider('m66y', 'volume of the anion solution (mL)', 1, 100, 1, mixP.VX)}</div>`;
    if (mode === 4) c = `${chips('rc', ['0.0010 M', '0.010 M', '0.10 M'], rc, 'Reagent concentration')}<div class="ctrl">${slider('m66v', 'reagent solution added (mL)', 0, 50, 0.1, vAdd)}</div><div class="pick"><button type="button" class="btn2" id="m66drip">Add 0.10 mL</button><button type="button" class="btn2 ghost" id="m66reset">Reset</button></div>`;
    else c += `<div class="pick"><button type="button" class="btn2 ghost" id="m66reset">Reset</button></div>`;
    $('m66c').innerHTML = c;
    const on = (id, fn) => host.querySelector('#' + id)?.addEventListener('input', e => { fn(Number(e.target.value)); draw(); announce(); });
    on('m66cl', v => { cl = v; }); on('m66ph', v => { pH = v; }); on('m66cm', v => { cMetal = v; });
    on('m66a', v => { mixP.cM = v; }); on('m66b', v => { mixP.VM = v; }); on('m66x', v => { mixP.cX = v; }); on('m66y', v => { mixP.VX = v; }); on('m66v', v => { vAdd = v; });
    if (mode === 1) onChips(host, 'wh', i => { which = i; controls(); draw(); });
    if (mode === 4) { onChips(host, 'rc', i => { rc = i; controls(); draw(); }); $('m66drip').addEventListener('click', () => { vAdd = Math.min(50, Math.round((vAdd + 0.1) * 10) / 10); controls(); draw(); announce(); }); }
    $('m66reset').addEventListener('click', () => { cl = -2; pH = 10; cMetal = -1.5; mixP = { cM: -3, VM: 25, cX: -3, VX: 25 }; vAdd = 0; revealed = {}; controls(); draw(); $('m66live').textContent = 'Reset to the starting values.'; });
  };
  const announce = () => { clearTimeout(timer); timer = setTimeout(() => { $('m66live').textContent = summary(); }, 400); };
  let summary = () => '';

  const draw = () => {
    const en = E();
    if (mode === 0) {
      const st = dissolveState(en), n = en.salt.cation.nu + en.salt.anion.nu;
      const hidden = predictBox(`d${en.id}`, `When one formula unit of ${en.label} dissolves, how many ions does it release in all?`, ['2', '3', '4', '5'], n - 2, `${en.salt.cation.nu} ${en.salt.cation.name} and ${en.salt.anion.nu} ${en.salt.anion.name}: ${n} ions, each concentration a multiple of s, so Ksp = ${st.relation}.`);
      $('m66r').innerHTML = rich(`${dissolution(en)} ${kspExpr(en)}`) + (hidden ? '' : read([[`${en.label}: ${en.real ? `register (${en.status})` : 'hypothetical, illustrative value'}`, `s = ${fmt(st.s)} mol/L`, `${ksp(en.salt)} = ${st.relation}`], [`[${en.salt.cation.name}] and [${en.salt.anion.name}]`, `${fmt(st.cation)} and ${fmt(st.anion)} M`, `each ion: its coefficient × s`], ['Mass per liter', st.gPerL ? `${fmt(st.gPerL)} g/L` : '—', st.gPerL ? `molar mass ${en.molarMass.toFixed(2)} g/mol` : en.real ? 'mercury is not in the book’s table of atomic masses' : 'a hypothetical salt has no molar mass']]));
      beaker(en, st);
      const cmp = REAL.map(r => [r.label, fmt(r.salt.Ksp), RELATION[r.salt.cation.nu + r.salt.anion.nu], fmt(dissolveState(r).s)]);
      $('m66d').innerHTML = tableHTML('The register’s salts: Ksp order and solubility order differ', ['Salt', 'Ksp', 'Relation', 's (mol/L)'], cmp);
      summary = () => `${en.label}: s = ${fmt(st.s)} mol per liter.`;
    }
    if (mode === 1) {
      const w = which === 0 ? 'cation' : 'anion', ionName = en.salt[w].name, st = commonIonState(en, w, 10 ** cl);
      const hidden = predictBox(`c${en.id}${w}`, `Add ${fmt(10 ** cl)} M ${ionName} to ${en.label}. What happens to its molar solubility?`, ['It falls', 'It rises', 'It stays the same'], 0, 'The common ion pushes the dissolution back (Le Châtelier); Ksp is unchanged, the solubility falls.');
      $('m66r').innerHTML = rich(kspExpr(en)) + (hidden ? '' : read([['Exact (ideal equilibrium)', `s = ${fmt(st.exact)} mol/L`, `in pure water ${fmt(st.water)} mol/L: ${fmt(st.water / st.exact)} times more`], ['Shortcut (salt’s own contribution dropped)', `s ≈ ${fmt(st.approx)} mol/L`, `error ${(100 * st.error).toFixed(1)} %; the salt would add ${(100 * st.contribution).toPrecision(2)} % of the common ion: ${st.valid ? 'shortcut justified' : 'shortcut NOT justified'}`]]) + (en.id === 'CaOH2' ? '<p class="aside">Ca(OH)₂: single-source constant (pKsp 5.2), about one significant figure.</p>' : '') + ((en.id === 'AgCl' || en.id === 'PbI2') && cl > -1.3 ? '<p class="gs-warn">At high common-ion concentrations complexes (AgCl₂⁻, lead iodo-complexes) raise the real solubility; they are not modelled.</p>' : ''));
      if (!hidden) { const X = s => 40 + (Math.log10(s) + 14) / 14 * 440; $('m66gg').innerHTML = `<path d="M40 120H480" stroke="currentColor"/>${[-14, -10, -6, -2].map(e => `<text x="${X(10 ** e)}" y="138" text-anchor="middle" font-size="10">10⁻${String(-e).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}</text>`).join('')}<rect x="40" y="40" width="${(X(st.water) - 40).toFixed(1)}" height="22" fill="none" stroke="currentColor"/><text x="46" y="56" font-size="11">pure water: ${fmt(st.water)} M</text><rect x="40" y="78" width="${(X(st.exact) - 40).toFixed(1)}" height="22" fill="url(#m66h)" stroke="currentColor"/><text x="46" y="94" font-size="11">with the common ion: ${fmt(st.exact)} M</text><text x="260" y="158" text-anchor="middle" font-size="10.5">molar solubility, logarithmic scale (mol/L)</text>`; $('m66g').setAttribute('aria-label', `Molar solubility on a log scale: ${fmt(st.water)} M in pure water against ${fmt(st.exact)} M with the common ion.`); } else { $('m66gg').innerHTML = ''; $('m66g').setAttribute('aria-label', 'Display hidden until you predict.'); }
      const rows = [-4, -3, -2, -1, 0].map(L => { const r = commonIonState(en, w, 10 ** L); return [fmt(10 ** L), fmt(r.exact), fmt(r.approx), `${(100 * r.error).toFixed(1)} %`]; });
      $('m66d').innerHTML = tableHTML(`${en.label} with common ${ionName}`, [`[${ionName}] added (M)`, 'Exact s (M)', 'Shortcut s (M)', 'Shortcut error'], rows);
      summary = () => `With ${fmt(10 ** cl)} M ${ionName}: s = ${fmt(st.exact)} mol per liter.`;
    }
    if (mode === 2) {
      const st = pHState(en, pH, 10 ** cMetal);
      const hidden = predictBox(`p${en.id}`, `Lower the buffered pH by one unit. What happens to the solubility of ${en.label}?`, ['It rises', 'It falls', 'No change'], st.kind === 'no acid–base anion' ? 2 : 0, st.kind === 'hydroxide' ? 'Less OH⁻ allows more metal ion: for M(OH)₂, each unit lower multiplies s by 100.' : st.kind === 'weak-acid anion' ? 'Protonation lowers free SO₄²⁻, so more BaSO₄ dissolves (noticeably only near pH 2 and below).' : 'Cl⁻ is the conjugate base of a strong acid; acid does not remove it.');
      const rows = [];
      if (st.kind === 'hydroxide') rows.push([`Threshold for ${fmt(st.cMetal)} M ${en.salt.cation.name}`, `pH ${st.threshold.toFixed(3)}`, `(about ±0.01 from Ksp’s two significant figures) ` + (st.precipitates ? 'the buffered pH is above it: precipitation favored' : 'the buffered pH is below it: no precipitate')], [`s at pH ${pH.toFixed(2)} (buffered)`, `${fmt(st.s)} mol/L`, 's = Ksp ÷ [OH⁻]ⁿ, no other source of the metal']);
      if (st.kind === 'weak-acid anion') rows.push([`s at pH ${pH.toFixed(2)} (College)`, `${fmt(st.s)} mol/L`, `α = ${st.alpha.toPrecision(3)}: free SO₄²⁻ ${fmt(st.free)} M; total sulfate ${fmt(st.total)} M`]);
      if (st.kind === 'no acid–base anion') rows.push(['s at any pH', `${fmt(st.s)} mol/L`, st.note]);
      $('m66r').innerHTML = hidden ? '' : read(rows) + '<p class="aside">Buffered only: the pH is held fixed from outside. Unbuffered dissolution is not calculated.</p>' + (st.highConc ? '<p class="gs-warn">The calculated solubility is above 0.1 M: the ideal, concentration-based model is unreliable here, and a real buffer would struggle to hold the pH.</p>' : '') + (en.id === 'CaOH2' ? '<p class="aside">Ca(OH)₂: single-source constant.</p>' : '');
      const pts = []; for (let p = 0; p <= 14; p += 0.5) { const r = pHState(en, p, 10 ** cMetal); pts.push([p.toFixed(1), fmt(Math.min(r.s, 1e9))]); }
      const X = p => 40 + p / 14 * 440, Y = s => 150 - Math.max(0, Math.min(14, Math.log10(Math.max(s, 1e-14)) + 14)) / 14 * 130; let g = `<path d="M40 20V150H480" fill="none" stroke="currentColor"/>`;
      for (let p = 0; p <= 14; p += 2) g += `<text x="${X(p)}" y="165" text-anchor="middle" font-size="10">${p}</text>`;
      g += `<path d="M${pts.map(([p, _], i) => { const s = pHState(en, Number(p), 10 ** cMetal).s; return `${X(Number(p)).toFixed(1)} ${Y(s).toFixed(1)}`; }).join('L')}" fill="none" stroke="var(--part)" stroke-width="2"/><path d="M${X(pH)} 20V150" stroke="currentColor"/><text x="300" y="16" font-size="10.5">log of s (1 M at top, 10⁻¹⁴ M at bottom) against buffered pH</text>`;
      if (!hidden) { $('m66gg').innerHTML = g; $('m66g').setAttribute('aria-label', `Solubility of ${en.label} against buffered pH on a logarithmic scale; at pH ${pH.toFixed(2)} it is ${fmt(st.s)} mol/L.`); } else { $('m66gg').innerHTML = ''; $('m66g').setAttribute('aria-label', 'Graph hidden until you predict.'); }
      $('m66d').innerHTML = tableHTML(`${en.label}: solubility at a buffered pH`, ['pH', 's (mol/L)'], pts);
      summary = () => `pH ${pH.toFixed(2)}: s = ${fmt(st.s)} mol per liter.`;
    }
    if (mode === 3) {
      const st = mixState(en, 10 ** mixP.cM, mixP.VM, 10 ** mixP.cX, mixP.VX);
      const hidden = predictBox(`x${en.id}`, `Mix ${mixP.VM} mL of ${fmt(10 ** mixP.cM)} M ${en.salt.cation.name} with ${mixP.VX} mL of ${fmt(10 ** mixP.cX)} M ${en.salt.anion.name}. Is ${en.label} favored to precipitate?`, ['Yes', 'No'], st.ratio > 1 ? 0 : 1, `After mixing, Q ÷ Ksp = ${fmt(st.ratio)}.`);
      const rows = [['After mixing', `V = ${st.V} mL`, `[${en.salt.cation.name}] = ${fmt(st.M0)} M, [${en.salt.anion.name}] = ${fmt(st.X0)} M`], ['Q against Ksp', `Q = ${fmt(st.Q)}`, `${ksp(en.salt)}; Q ÷ Ksp = ${fmt(st.ratio)}`]];
      if (st.status === 'precipitated') rows.push(['Solid formed', `${fmt(st.solidMol, 3)} mol`, `${st.limiting === 'equal' ? 'the ions were mixed in the formula ratio' : `limiting ion: ${st.limiting === 'cation' ? en.salt.cation.name : en.salt.anion.name}`}; left: [${en.salt.cation.name}] = ${fmt(st.M)} M, [${en.salt.anion.name}] = ${fmt(st.X)} M; final Q = Ksp`]);
      else rows.push(['Outcome', st.status === 'saturated' ? 'exactly saturated' : 'no precipitate', 'the mixture stays as mixed']);
      $('m66r').innerHTML = hidden ? '' : read(rows);
      if (!hidden) gaugeSVG(st.Q, en.salt.Ksp); else { $('m66gg').innerHTML = ''; $('m66g').setAttribute('aria-label', 'Gauge hidden until you predict.'); }
      $('m66d').innerHTML = tableHTML('Moles before and after (mmol)', ['Ion', 'Mixed', 'In the solid', 'Left dissolved'], [[en.salt.cation.name, fmt(st.M0 * st.V, 3), fmt(st.solidMol * 1000 * en.salt.cation.nu, 3), fmt(st.M * st.V, 3)], [en.salt.anion.name, fmt(st.X0 * st.V, 3), fmt(st.solidMol * 1000 * en.salt.anion.nu, 3), fmt(st.X * st.V, 3)]]);
      summary = () => `Q ÷ Ksp = ${fmt(st.ratio)}: ${gauge(st.Q, en.salt.Ksp).label}.`;
    }
    if (mode === 4) {
      const S = SYSTEMS[sys], st = reagentState(S, [0.0010, 0.010, 0.10][rc], vAdd), ro = reagentReadout(st);
      const first = st.fixed[0].salt;
      const hidden = predictBox(`r${S.id}`, `${S.reagent} is added to ${S.label.split(' with')[0]}. Which solid forms first?`, st.fixed.map(r => r.salt), 0, `${first} needs the smallest ${S.shared} concentration (${fmt(st.fixed[0].threshold)} M).`);
      $('m66r').innerHTML = hidden ? '' : read([[`After ${vAdd.toFixed(1)} mL of ${S.reagent}`, `V = ${st.Vt.toFixed(1)} mL`, `free [${S.shared}] = ${fmt(st.shared)} M`], ['Solids present', st.present.length ? st.present.join(', ') : 'none yet', st.present.map(p => `${p}: ${fmt(ro.solidsMmol[p], 3)} mmol`).join('; ')], ['Fraction still dissolved', Object.entries(ro.pctDissolved).map(([p, x]) => `${p} ${x.toPrecision(3)} %`).join(', '), 'true volume included']]) + (S.id === 'chloride' ? '<p class="aside">Enrichment: a limited part of a chloride-group scheme; separating Ag⁺ from Hg₂²⁺ needs reagents not in this book’s register.</p>' : '');
      if (!hidden) axisSVG(st); else { $('m66gg').innerHTML = ''; $('m66g').setAttribute('aria-label', 'Axis hidden until you predict.'); }
      $('m66d').innerHTML = tableHTML('Thresholds at the starting volume (fixed-volume reference)', ['Salt', `${S.shared} needed (M)`, 'Partner', 'First partner left then'], st.fixed.map(r => [r.salt, fmt(r.threshold), r.partner, r.firstRemaining === undefined ? '—' : `${(100 * r.firstRemaining).toPrecision(2)} %`]));
      summary = () => `${vAdd.toFixed(1)} millilitres added: ${st.present.length ? st.present.join(' and ') + ' present' : 'no solid yet'}.`;
    }
  };
  controls(); draw();
}

export default { '6.10': host => mountLab(host, '6.10'), '6.11': host => mountLab(host, '6.11'), '6.12': host => mountLab(host, '6.12') };
