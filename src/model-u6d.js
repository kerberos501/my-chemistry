// M6.5 — the titration simulator (Phase S2.6), mounted for lesson 6.9. Every plotted pH comes from the full ideal
// equilibrium of src/acidbase.js (titrationCurve / titrationPoint: charge balance with dilution and every spectator);
// nothing is drawn by hand or interpolated beyond straight segments between solved points. Stoichiometry (equivalence
// and half-equivalence volumes) comes from titrationSegments. This file adds only presentation logic, as pure functions
// that the tests check: regions, whether a break is visible, indicator crossings, and species at the cursor.
import { esc, shell, slider, chips, onChips, sci, SVGT } from './model-kit.js';
import { rich } from './math.js';
import { solve, titrationSegments, titrationPoint, titrationCurve } from './acidbase.js';
import { acidById, INDICATORS, illustrative } from './data/constants.js';
import { getPilot } from './achievements-pilot.js';

export const LOG_C = [-3, Math.log10(0.5)];   // analyte concentration, mol/L (log₁₀)
export const V_RANGE = [10, 50];               // analyte volume, mL
export const TITRANT_C = [0.0500, 0.100, 0.200];
export const PKA_RANGE = [1, 13];              // the hypothetical acid only
export const DRIP = 0.10;                       // mL
export const ILLUSTRATIVE = illustrative(5.0, 'hypothetical pKa');

/** Titration systems. kind: 'reg' (a register acid system), 'strong' (HCl), 'ha' (hypothetical). naPer / clPer: the
 *  spectator ions supplied with the analyte, per unit of analyte (NH₄Cl brings Cl⁻; Na₂CO₃ brings 2 Na⁺). */
export const SYSTEMS = [
  { id: 'hcl', label: 'HCl with NaOH', kind: 'strong', titrant: 'NaOH', analyte: 'HCl' },
  { id: 'acetic', label: 'CH₃COOH with NaOH', kind: 'reg', reg: 'acetic', titrant: 'NaOH', analyte: 'CH₃COOH' },
  { id: 'hf', label: 'HF with NaOH', kind: 'reg', reg: 'hydrofluoric', titrant: 'NaOH', analyte: 'HF' },
  { id: 'hcooh', label: 'HCOOH with NaOH', kind: 'reg', reg: 'formic', titrant: 'NaOH', analyte: 'HCOOH' },
  { id: 'nh3', label: 'NH₃ with HCl', kind: 'reg', reg: 'ammonium', titrant: 'HCl', analyte: 'NH₃' },
  { id: 'nh4', label: 'NH₄Cl with NaOH', kind: 'reg', reg: 'ammonium', titrant: 'NaOH', analyte: 'NH₄Cl', clPer: 1 },
  { id: 'h3po4', label: 'H₃PO₄ with NaOH (College)', kind: 'reg', reg: 'phosphoric', titrant: 'NaOH', analyte: 'H₃PO₄', college: true },
  { id: 'na2co3', label: 'Na₂CO₃ with HCl (College)', kind: 'reg', reg: 'carbonic', titrant: 'HCl', analyte: 'Na₂CO₃', naPer: 2, college: true },
  { id: 'ha', label: 'Hypothetical acid HA with NaOH', kind: 'ha', titrant: 'NaOH', analyte: 'HA (hypothetical)' },
];
const sysById = Object.fromEntries(SYSTEMS.map(s => [s.id, s]));

/** The analyte { V, components } for acidbase.js. C in mol/L, V in mL. */
export function analyteOf(sys, C, V, pKa = ILLUSTRATIVE.value) {
  if (sys.kind === 'strong') return { V, components: [{ type: 'ion', name: 'Cl', C, charge: -1 }] };
  const a = sys.kind === 'ha' ? { pKa: [pKa], charge: 0 } : acidById[sys.reg];
  const comps = [{ type: 'acid', name: sys.kind === 'ha' ? 'HA' : sys.reg, C, pKa: a.pKa, charge: a.charge }];
  if (sys.naPer) comps.push({ type: 'ion', name: 'Na', C: sys.naPer * C, charge: 1 });
  if (sys.clPer) comps.push({ type: 'ion', name: 'Cl', C: sys.clPer * C, charge: -1 });
  return { V, components: comps };
}
export const titrantOf = (sys, Ct) => ({ components: [sys.titrant === 'NaOH' ? { type: 'ion', name: 'Na', C: Ct, charge: 1 } : { type: 'ion', name: 'Cl', C: Ct, charge: -1 }] });

/** Everything about one setup: segments, equivalence and half-equivalence volumes, the adaptive curve, vMax. */
export function setup(sys, C, V, Ct, pKa) {
  const an = analyteOf(sys, C, V, pKa), ti = titrantOf(sys, Ct), segs = titrationSegments(an, ti);
  const eq = segs.map(g => g.end), vMax = Math.round(1.6 * eq.at(-1) * 10) / 10;
  const curve = titrationCurve(an, ti, { vMax, n: 160, maxStep: 0.15 });
  const half = segs.filter(g => g.kind === 'weak' && g.complete).map(g => ({ v: (g.start + g.end) / 2, pKa: g.pKa }));
  return { sys, an, ti, segs, eq, half, vMax, curve, pH: v => titrationPoint(an, ti, v).pH };
}

/** Whether the curve shows a usable break at an equivalence volume: the pH change between 0.98 and 1.02 of it. */
export function breakAt(S, vEq) {
  const d = Math.abs(S.pH(Math.min(S.vMax, vEq * 1.02)) - S.pH(vEq * 0.98));
  return { d, kind: d >= 2 ? 'clear break' : d >= 0.8 ? 'small break' : 'no usable break' };
}

/** The region at volume v, from the stoichiometric segments (tolerance 0.05 % of the last equivalence volume). */
export function regionAt(S, v) {
  const tol = 5e-4 * S.eq.at(-1);
  if (v <= tol) return { key: 'initial', text: `initial: ${S.sys.analyte} alone` };
  for (const [i, e] of S.eq.entries()) if (Math.abs(v - e) <= tol) return { key: 'equivalence', n: i + 1, text: S.eq.length > 1 ? `equivalence point ${i + 1}` : 'equivalence point' };
  if (v > S.eq.at(-1)) return { key: 'excess', text: `beyond equivalence: excess ${S.sys.titrant === 'NaOH' ? 'OH⁻' : 'H₃O⁺'} sets the pH` };
  const g = S.segs.find(s => v > s.start && v < s.end);
  if (g.kind === 'strong') return { key: 'strong', text: `before equivalence: excess ${S.sys.titrant === 'NaOH' ? 'H₃O⁺' : 'OH⁻'} from the strong analyte` };
  const f = (v - g.start) / (g.end - g.start), h = S.half.find(x => Math.abs(x.v - v) <= tol);
  return { key: h ? 'half' : 'buffer', f, seg: g, text: h ? 'half-equivalence point' : 'buffer region: both partners present' };
}

/** The Henderson–Hasselbalch estimate in a buffer region (fraction f of the step done), or null outside one. */
export function hhAt(S, v) {
  const r = regionAt(S, v);
  if (!(r.key === 'buffer' || r.key === 'half') || !r.seg.complete) return null;
  const ratio = S.sys.titrant === 'NaOH' ? r.f / (1 - r.f) : (1 - r.f) / r.f;
  return r.seg.pKa + Math.log10(ratio);
}

/** Where the curve crosses an indicator's range (independent bisection on the solver). Returns the volumes at which the
 *  pH reaches the near and far edges, in the direction the curve runs, or says why there is no such crossing. */
export function indicatorCrossing(S, range) {
  const up = S.sys.titrant === 'NaOH', [near, far] = up ? range : [range[1], range[0]], p0 = S.pH(0), pEnd = S.pH(S.vMax);
  const at = target => { let lo = 0, hi = S.vMax; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; const p = S.pH(m); if (up ? p < target : p > target) lo = m; else hi = m; } return (lo + hi) / 2; };
  const passed = t => (up ? pEnd >= t : pEnd <= t), before = t => (up ? p0 >= t : p0 <= t);
  if (before(far)) return { status: 'already past', text: 'the starting pH is already beyond this range: no colour change during the titration' };
  if (!passed(near)) return { status: 'never reached', text: 'the curve never reaches this range in the volume shown' };
  const enter = before(near) ? 0 : at(near);
  if (!passed(far)) return { status: 'not fully crossed', enter, text: `the range is entered at ${enter.toFixed(2)} mL but never fully crossed` };
  return { status: before(near) ? 'started inside' : 'crossed', enter, exit: at(far) };
}

/** Species at volume v: the acid system's forms (concentrations and fractions), H₃O⁺, OH⁻ and the spectators, with the
 *  charge-balance residual. */
export function speciesAt(S, v) {
  const comps = S.an.components.concat(S.ti.components.map(c => ({ ...c, C: 0 })));
  const Vt = S.an.V + v, tot = (name, sign) => [...S.an.components.map(c => [c, S.an.V]), ...S.ti.components.map(c => [c, v])].filter(([c]) => c.type === 'ion' && c.name === name).reduce((s, [c, vol]) => s + c.C * vol, 0) / Vt;
  const acid = S.an.components.find(c => c.type === 'acid'), na = tot('Na'), cl = tot('Cl');
  const sol = solve([...(acid ? [{ ...acid, C: acid.C * S.an.V / Vt }] : []), { type: 'ion', name: 'Na', C: na, charge: 1 }, { type: 'ion', name: 'Cl', C: cl, charge: -1 }]);
  const forms = acid ? sol.species[acid.name] : [], total = forms.reduce((a, b) => a + b, 0);
  const charge = sol.h - sol.oh + na - cl + (acid ? forms.reduce((s, c, i) => s + c * (acid.charge - i), 0) : 0);
  return { pH: sol.pH, h: sol.h, oh: sol.oh, forms, fractions: forms.map(c => c / total), total, na, cl, Vt, charge, comps };
}

/** The "excess titrant alone" estimate beyond the last equivalence point: the excess strong titrant (mmol) over the total
 *  volume, ignoring the weak conjugate base or acid left behind; pH = 14 + log[OH⁻] or −log[H₃O⁺]. Ct in mol/L, v in mL. */
export function excessTitrantEstimate(S, v, Ct) {
  const nT = Ct * v, Vt = S.an.V + v, ex = Math.abs(nT - S.eq.at(-1) * Ct) / Vt;
  return { ex, pH: S.sys.titrant === 'NaOH' ? 14 + Math.log10(ex) : -Math.log10(ex) };
}

/** The verdict revealed after the equivalence-point prediction: the full-equilibrium pH at the first equivalence volume,
 *  and 'at' (within 0.05 of 7), 'below' or 'above'. */
export function equivalenceVerdict(S) {
  const p = S.pH(S.eq[0]);
  return { p, right: Math.abs(p - 7) < 0.05 ? 'at' : p < 7 ? 'below' : 'above' };
}

const FORMS = { acetic: ['CH₃COOH', 'CH₃COO⁻'], hydrofluoric: ['HF', 'F⁻'], formic: ['HCOOH', 'HCOO⁻'], ammonium: ['NH₄⁺', 'NH₃'], phosphoric: ['H₃PO₄', 'H₂PO₄⁻', 'HPO₄²⁻', 'PO₄³⁻'], carbonic: ['H₂CO₃', 'HCO₃⁻', 'CO₃²⁻'], HA: ['HA', 'A⁻'] };
const pv = x => x.toFixed(2).replace('-', '−');

function mountTitration(host) {
  let si = 1, lc = Math.log10(0.0750), V = 40, ti = 1, pKa = ILLUSTRATIVE.value, v = 0, ind = -1, revealed = false, S, timer;
  const SYS = () => SYSTEMS[si];
  const $ = shell(host, { label: 'titration simulator', title: 'Follow a titration point by point',
    sub: 'Choose an analyte and titrant, predict the equivalence-point pH, then move the burette. Every pH is the full ideal equilibrium.',
    body: `<div id="m65sys"></div>
      <div class="ctrl">${slider('m65c', 'log of analyte concentration (mol/L)', LOG_C[0], LOG_C[1].toFixed(2), 0.01, lc)}</div>
      <div class="ctrl">${slider('m65V', 'analyte volume (mL)', V_RANGE[0], V_RANGE[1], 1, V)}</div>
      <div class="ctrl" id="m65kw">${slider('m65k', 'pKa of the hypothetical acid (illustrative, not a real substance)', PKA_RANGE[0], PKA_RANGE[1], 0.1, pKa)}</div>
      <div id="m65tc"></div>
      <div id="m65ind"></div>
      <div id="m65p" class="m53-w" aria-live="polite"></div>
      <div class="ctrl">${slider('m65v', 'titrant added (mL)', 0, 40, DRIP, v)}</div>
      <div class="pick"><button type="button" class="btn2" id="m65drip">Drip 0.10 mL</button><button type="button" class="btn2 ghost" id="m65reset">Reset</button></div>
      <div class="scroll fig-scroll"><svg id="m65g" viewBox="0 0 520 300" role="img" aria-labelledby="m65gt"><title id="m65gt">Titration curve</title><defs><pattern id="m65hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V6" stroke="currentColor" stroke-width="1.2" opacity="0.45"/></pattern></defs><g id="m65gg" ${SVGT}></g></svg></div>
      <p id="m65live" class="aside" aria-live="polite"></p>
      <div id="m65r"></div>
      <div id="m65sp"></div>
      <div id="m65e"></div>
      <details class="gb-assume"><summary>The curve as a table</summary><div class="scroll" id="m65d"></div></details>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>Ideal solutions at 25 °C with Kw = 1.0 × 10⁻¹⁴: concentrations stand in for activities. Every pH is the complete ideal charge balance with water, dilution and every spectator ion (src/acidbase.js), not a measured curve.</li>
        <li>Volumes add. The titrant reacts completely before the equilibrium is solved. The curve is drawn through solved points only, refined where the pH changes quickly.</li>
        <li>Constants from the book’s register: acetic acid (approximate, ±0.04) and formic acid from the IUPAC dataset, and NH₄⁺, all evaluated; HF from the USGS WATEQ4F data, single source; for the College systems, carbonic acid (both steps WATEQ4F; first step single source) and phosphoric acid (three steps from three sources: Bates 1951, Bates and Acree 1943, and WATEQ4F for the single-source third step). HF₂⁻ formation is ignored. The hypothetical acid’s pKa is a number you set, not data.</li>
        <li>Indicator ranges are conventional and approximate; tables differ by a few tenths. The volumes shown are where the computed curve crosses the edges of the range; an observed end point lies somewhere in that interval, depending on how the colour change is judged.</li>
        <li>A break is called clear when the pH changes by 2 or more between 98 % and 102 % of the equivalence volume, small for 0.8 to 2, and not usable below that.</li></ul></details>` });

  const build = () => { S = setup(SYS(), 10 ** lc, V, TITRANT_C[ti], pKa); v = Math.min(v, S.vMax); $('m65v').max = String(S.vMax); };
  const chipsAll = () => {
    $('m65sys').innerHTML = chips('ts', SYSTEMS.map(s => s.label), si, 'Titration system');
    onChips(host, 'ts', i => { si = i; v = 0; revealed = false; chipsAll(); build(); draw(true); });
    $('m65tc').innerHTML = chips('tc', TITRANT_C.map(c => `${SYS().titrant} ${c.toFixed(c < 0.1 ? 4 : 3)} M`), ti, 'Titrant concentration');
    onChips(host, 'tc', i => { ti = i; chipsAll(); build(); draw(true); });
    $('m65ind').innerHTML = chips('in', ['No indicator', ...INDICATORS.map(x => `${x.name} (${x.range[0]}–${x.range[1]})`)], ind + 1, 'Indicator');
    onChips(host, 'in', i => { ind = i - 1; chipsAll(); draw(true); });
  };
  const predict = () => {
    if (revealed) { $('m65p').innerHTML = ''; return; }
    $('m65p').innerHTML = `<p><b>Predict first.</b> For ${esc(SYS().label)}, will the pH at the ${S.eq.length > 1 ? 'first ' : ''}equivalence point be below 7, at 7, or above 7?</p>
      <div class="chips" role="group" aria-label="Your prediction"><button type="button" data-pq="below">Below 7</button><button type="button" data-pq="at">At 7</button><button type="button" data-pq="above">Above 7</button><button type="button" data-pq="skip">Show me without predicting</button></div>`;
    host.querySelectorAll('[data-pq]').forEach(b => b.addEventListener('click', () => {
      const { p, right } = equivalenceVerdict(S), c = b.dataset.pq;
      revealed = true; draw(false);
      // Progress pilot (opt-in): only a correct prediction counts; "Show me without predicting" never does.
      if (c !== 'skip' && c === right && (right === 'below' || right === 'at' || right === 'above')) {
        getPilot().recordM69EquivalencePrediction(right);
      }
      $('m65p').innerHTML = `<p>${c === 'skip' ? '' : c === right ? '<b>Right.</b> ' : '<b>Not quite.</b> '}At ${S.eq[0].toFixed(2)} mL the pH is ${pv(p)}: ${right === 'at' ? 'only water and spectator ions remain' : right === 'above' ? 'the conjugate base left behind is a weak base' : 'the conjugate acid left behind is a weak acid'}.</p>`;
      $('m65v').focus();
    }));
  };
  const X = x => 50 + x / S.vMax * 450, Y = p => 260 - p / 14 * 240;
  const drawGraph = () => {
    const sys = SYS(); let g = `<path d="M50 20V260H500" fill="none" stroke="currentColor"/>`;
    for (let p = 0; p <= 14; p += 2) g += `<path d="M45 ${Y(p)}h5" stroke="currentColor"/><text x="42" y="${Y(p) + 4}" text-anchor="end" font-size="10">${p}</text>`;
    const step = S.vMax > 80 ? 20 : S.vMax > 40 ? 10 : 5;
    for (let x = 0; x <= S.vMax + 1e-9; x += step) g += `<path d="M${X(x)} 260v5" stroke="currentColor"/><text x="${X(x)}" y="276" text-anchor="middle" font-size="10">${x}</text>`;
    g += `<text x="275" y="294" text-anchor="middle" font-size="11">${sys.titrant} added (mL)</text><text x="14" y="140" font-size="11" transform="rotate(-90 14 140)" text-anchor="middle">pH</text>`;
    if (ind >= 0) { const r = INDICATORS[ind].range; g += `<rect x="50" y="${Y(r[1])}" width="450" height="${Y(r[0]) - Y(r[1])}" fill="url(#m65hatch)"/><text x="496" y="${Y(r[1]) - 3}" text-anchor="end" font-size="10">${esc(INDICATORS[ind].name)} range (approximate)</text>`; }
    if (revealed) {
      for (const [i, e] of S.eq.entries()) { const b = breakAt(S, e); g += `<path d="M${X(e)} 20V260" stroke="currentColor" stroke-dasharray="4 3" stroke-width="0.8"/><text x="${X(e) + 3}" y="${32 + 12 * i}" font-size="10">eq${S.eq.length > 1 ? ' ' + (i + 1) : ''}: ${e.toFixed(2)} mL, ${b.kind}</text>`; }
      for (const h of S.half) g += `<circle cx="${X(h.v)}" cy="${Y(S.pH(h.v))}" r="3.5" fill="none" stroke="currentColor" stroke-width="1.4"/>`;
      g += `<path d="M${S.curve.points.map(p => `${X(p.v).toFixed(1)} ${Y(Math.max(0, Math.min(14, p.pH))).toFixed(1)}`).join('L')}" fill="none" stroke="var(--part)" stroke-width="2.2"/>`;
    }
    const pNow = S.pH(v);
    g += `<path d="M${X(v)} 20V260" stroke="currentColor" stroke-width="1"/><circle cx="${X(v)}" cy="${Y(pNow)}" r="5" fill="var(--part)"/>`;
    $('m65gg').innerHTML = g;
    $('m65g').setAttribute('aria-label', revealed ? `Titration curve of ${sys.label}: pH ${pv(S.pH(0))} at the start, ${S.eq.map((e, i) => `equivalence${S.eq.length > 1 ? ' ' + (i + 1) : ''} at ${e.toFixed(2)} mL, pH ${pv(S.pH(e))} (${breakAt(S, e).kind})`).join('; ')}; pH ${pv(S.pH(S.vMax))} at ${S.vMax} mL. Cursor at ${v.toFixed(2)} mL, pH ${pv(pNow)}.` : `Titration curve hidden until you predict. Cursor at ${v.toFixed(2)} mL, pH ${pv(pNow)}.`);
  };
  const readout = () => {
    const sys = SYS(), r = regionAt(S, v), sp = speciesAt(S, v), hh = hhAt(S, v), nA = 10 ** lc * V, nT = TITRANT_C[ti] * v;
    const rows = [`<p class="gb-p"><span class="lab">At ${v.toFixed(2)} mL (total ${sp.Vt.toFixed(2)} mL)</span><b>pH ${pv(sp.pH)}</b><small>${esc(r.text)}; full ideal equilibrium</small></p>`];
    rows.push(`<p class="gb-p"><span class="lab">Stoichiometry</span><b>${sci(nT, 3)} mmol ${esc(sys.titrant)} added</b><small>analyte ${sci(nA, 3)} mmol ${esc(sys.analyte)}; equivalence at ${S.eq.map(e => e.toFixed(2)).join(', ')} mL</small></p>`);
    if (hh !== null) rows.push(`<p class="gb-p"><span class="lab">Henderson–Hasselbalch (amounts after reaction)</span><b>pH ${pv(hh)}</b><small>difference from the full equilibrium ${(hh - sp.pH).toFixed(3).replace('-', '−')}</small></p>`);
    if (r.key === 'excess') { const est = excessTitrantEstimate(S, v, TITRANT_C[ti]).pH; rows.push(`<p class="gb-p"><span class="lab">Excess titrant alone</span><b>pH ${pv(est)}</b><small>difference ${(est - sp.pH).toFixed(3).replace('-', '−')}</small></p>`); }
    $('m65r').innerHTML = `<div class="gb-read">${rows.join('')}</div>`;
    const names = sys.kind === 'strong' ? [] : FORMS[sys.kind === 'ha' ? 'HA' : sys.reg];
    const bar = (label, frac, val) => `<div class="m65bar"><span class="lab">${esc(label)}</span><svg viewBox="0 0 200 12" width="200" height="12" aria-hidden="true"><rect x="0" y="1" width="${(200 * Math.max(0, Math.min(1, frac))).toFixed(1)}" height="10" fill="var(--part)"/><rect x="0" y="1" width="200" height="10" fill="none" stroke="currentColor" stroke-width="0.6"/></svg> <small>${esc(val)}</small></div>`;
    const logbar = (label, c) => bar(label, (Math.log10(c) + 14) / 14, `${sci(c, 2)} M`);
    $('m65sp').innerHTML = `<p class="lab">Species at the cursor</p>${names.map((n, i) => bar(n, sp.fractions[i], `${(100 * sp.fractions[i]).toFixed(sp.fractions[i] < 0.01 ? 2 : 1)} % of the ${esc(sys.analyte.replace(' (hypothetical)', ''))} system (${sci(sp.forms[i], 2)} M)`)).join('')}
      <p class="aside">H₃O⁺ and OH⁻ are on a logarithmic scale (10⁻¹⁴ to 1 M), because they can differ from the main species by many powers of ten:</p>${logbar('H₃O⁺', sp.h)}${logbar('OH⁻', sp.oh)}
      <p class="aside">Spectators (no acid–base role): Na⁺ ${sci(sp.na, 2)} M, Cl⁻ ${sci(sp.cl, 2)} M.</p>`;
    let e = '';
    if (ind >= 0) {
      const x = indicatorCrossing(S, INDICATORS[ind].range), last = S.eq[0];
      e = x.exit !== undefined ? `<p>${esc(INDICATORS[ind].name)}: the computed curve crosses its range between ${x.enter.toFixed(2)} and ${x.exit.toFixed(2)} mL${x.status === 'started inside' ? ' (it starts inside the range)' : ''}. Nearest equivalence point: ${S.eq.reduce((a, b) => (Math.abs(b - x.exit) < Math.abs(a - x.exit) ? b : a), last).toFixed(2)} mL. Any end point judged by eye lies in that interval; ${x.exit - x.enter < 0.2 ? 'a sharp change: a suitable indicator here.' : 'the colour changes over a wide volume: a poor end point here.'}</p>` : `<p>${esc(INDICATORS[ind].name)}: ${esc(x.text)}.</p>`;
    }
    if (SYS().kind === 'ha') e += `<p class="aside">HA is hypothetical: its pKa (${pKa.toFixed(1)}) is a number you set to explore curve shape, not a measured constant.</p>`;
    $('m65e').innerHTML = e;
  };
  const table = () => {
    const n = 50, rows = Array.from({ length: n + 1 }, (_, k) => { const x = S.vMax * k / n; return [x.toFixed(2), pv(S.pH(x)), regionAt(S, x).text.split(':')[0]]; });
    $('m65d').innerHTML = `<table class="mx-tab"><caption>pH from the full equilibrium at ${n + 1} volumes</caption><thead><tr><th scope="col">${esc(SYS().titrant)} (mL)</th><th scope="col">pH</th><th scope="col">Region</th></tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${r[0]}</th><td>${revealed ? r[1] : '(predict first)'}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table>`;
  };
  const draw = full => {
    $('m65kw').hidden = SYS().kind !== 'ha';
    $('m65co').textContent = `${sci(10 ** lc, 2)} M`; $('m65Vo').textContent = `${V} mL`; $('m65ko').textContent = `pKa ${pKa.toFixed(1)} (hypothetical)`;
    $('m65v').value = String(v); $('m65vo').textContent = `${v.toFixed(2)} mL`; $('m65v').setAttribute('aria-valuetext', `${v.toFixed(2)} millilitres`);
    $('m65drip').disabled = v + DRIP > S.vMax + 1e-9;
    if (full) { predict(); table(); }
    drawGraph(); readout();
  };
  const announce = () => { clearTimeout(timer); timer = setTimeout(() => { $('m65live').textContent = `${v.toFixed(2)} mL: pH ${pv(S.pH(v))}, ${regionAt(S, v).text}.`; }, 400); };
  $('m65c').addEventListener('input', e => { lc = Number(e.target.value); build(); draw(true); });
  $('m65V').addEventListener('input', e => { V = Number(e.target.value); build(); draw(true); });
  $('m65k').addEventListener('input', e => { pKa = Number(e.target.value); revealed = false; build(); draw(true); });
  $('m65v').addEventListener('input', e => { v = Number(e.target.value); draw(false); announce(); });
  $('m65drip').addEventListener('click', () => { v = Math.min(S.vMax, Math.round((v + DRIP) * 100) / 100); draw(false); announce(); });
  $('m65reset').addEventListener('click', () => { v = 0; draw(false); $('m65live').textContent = `Reset to 0 mL: pH ${pv(S.pH(0))}.`; });
  chipsAll(); build(); draw(true);
}

export default { '6.9': mountTitration };
