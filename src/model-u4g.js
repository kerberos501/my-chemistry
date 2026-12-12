// Phase A4: the catalysis model for lesson 4.10, mechanism-free. Two conceptual energy profiles join the SAME reactant and
// product levels: the uncatalysed path over one barrier, and a catalysed path over a lower barrier (one step, or two steps
// through a conceptual intermediate). No catalyst, intermediate or mechanism is named. Barriers are measured with
// profileFacts from src/model-u4b.js (the 4.8 model), which separates each step's barrier from the effective one.
import { esc, shell, chips, onChips, slider, dataTable, putTable, sci } from './model-kit.js';
import { profileFacts } from './model-u4b.js';
import * as KMT from './kmt.js';
import { graph } from './model-u4c.js';

/** The two profiles as energy levels [R, TS, (I, TS,) P] in kJ/mol, relative to the reactants (0). */
export function paths({ dH, ea, eaCat, twoStep }) {
  const top = Math.max(0, dH);
  if (!(ea > top) || !(eaCat > top) || !(eaCat < ea)) throw new RangeError('the catalysed barrier must lie below the uncatalysed one and above both the reactants and the products');
  const uncat = [0, ea, dH];
  if (!twoStep) return { uncat, cat: [0, eaCat, dH] };
  // a conceptual intermediate above both end states and below both of its peaks, with the second peak lower than the
  // first: every climb is then at most eaCat, so the effective barrier is exactly the catalysed barrier (forward eaCat,
  // reverse eaCat − ΔH), and a deep intermediate cannot make the catalysed path effectively harder (tested)
  const I = top + 0.3 * (eaCat - top), peak2 = I + 0.6 * (eaCat - I);
  return { uncat, cat: [0, eaCat, I, peak2, dH] };
}
/** Forward and reverse barriers, ΔH and the effective barrier (largest climb from a valley to a later peak) of a profile. */
export function barriers(pts) {
  const f = profileFacts(pts), b = profileFacts([...pts].reverse());
  return { steps: f.ea, effective: f.span, reverseEffective: b.span, dH: f.dH, highest: Math.max(...pts) };
}
/** Smooth curve through the levels: flat ends, cosine easing between each level and the next (extremes stay exactly at the levels). */
export function curve(pts, n = 240) {
  const k = pts.length, xs = pts.map((_, i) => 0.08 + 0.84 * i / (k - 1)), out = [[0, pts[0]]];
  for (let i = 0; i <= n; i++) {
    const x = i / n;
    if (x <= xs[0]) { out.push([x, pts[0]]); continue; }
    if (x >= xs[k - 1]) { out.push([x, pts[k - 1]]); continue; }
    const j = xs.findIndex((v, q) => x >= v && x <= xs[q + 1]), u = (x - xs[j]) / (xs[j + 1] - xs[j]);
    out.push([x, pts[j] + (pts[j + 1] - pts[j]) * (1 - Math.cos(Math.PI * u)) / 2]);
  }
  return out;
}
/** A signed whole number with a typographic minus. */
const sg = v => (v < 0 ? '−' : '') + Math.abs(v);
/** Arrhenius-model rate factor for a lower barrier at temperature T (College): exp(ΔEₐ/RT), assuming the same A. */
export const speedUp = (ea, eaCat, T = 298.15) => Math.exp((ea - eaCat) * 1000 / (KMT.R * T));

/** Keeps the 4.10 sliders consistent: the uncatalysed barrier at least 10 above the higher end state (+5), and the
 *  catalysed barrier between that level and 5 below the uncatalysed one. Returns the corrected { ea, eaCat }. */
export function fixRange(dH, ea, eaCat) {
  const lowest = Math.max(0, dH) + 5;
  if (ea <= lowest + 5) ea = Math.min(150, lowest + 10);
  eaCat = Math.min(Math.max(eaCat, lowest), ea - 5);
  return { ea, eaCat };
}
/** How many times as many molecules (4.7 distribution, 298.15 K) have at least the catalysed barrier's energy as the uncatalysed one's. */
export const tailRatio = (eaCat, ea) => KMT.fractionAbove(eaCat * 1000, 298.15) / KMT.fractionAbove(ea * 1000, 298.15);

function m410(host) {
  let dH = -30, ea = 100, eaCat = 65, two = 0, shown = false, guess = null;
  const $ = shell(host, { label: 'Catalysed pathway', title: 'A lower hill, the same valleys',
    sub: 'A conceptual energy profile. Predict what a catalyst changes, then show the catalysed pathway and compare the barriers, ΔH and K.',
    body: `<p class="lab" aria-hidden="true">Predict first: a catalyst…</p>${chips('m410p', ['lowers the forward barrier only', 'lowers the forward and reverse barriers equally, leaving ΔH and K unchanged', 'makes ΔH more negative', 'shifts the equilibrium toward the products'], -1, 'Predict first: a catalyst…')}<p id="m410pf" class="m81-why" aria-live="polite"></p>
      <p><button type="button" class="btn2 sm" id="m410go">Show the catalysed pathway</button></p>
      <div class="ctrl">${slider('m410h', 'ΔH (products − reactants)', -80, 40, 5, dH)}</div>
      <div class="ctrl">${slider('m410e', 'uncatalysed barrier, Eₐ', 50, 150, 5, ea)}</div>
      <div class="ctrl">${slider('m410c', 'catalysed barrier', 10, 145, 5, eaCat)}</div>
      <div class="m52-row"><p class="lab" aria-hidden="true">Catalysed path drawn as</p>${chips('m410k', ['one step', 'two steps (conceptual)'], two, 'Catalysed path drawn as')}</div>
      <div class="scroll fig-scroll"><svg id="m410s" viewBox="0 0 520 280" role="img" aria-labelledby="m410st m410sd"><title id="m410st">Energy profiles of the uncatalysed and catalysed pathways</title><desc id="m410sd"></desc><g id="m410g" font-family="Source Serif 4, Georgia, serif" font-size="13.5" fill="currentColor"></g></svg></div>
      <div id="m410r" aria-live="polite"></div>
      <div id="m410d"></div>
      <details class="gb-assume"><summary>How much faster? (College)</summary><div id="m410x"></div></details>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>The profiles are conceptual energy diagrams with chosen values, not measured transition states or a particular reaction; no catalyst, intermediate or mechanism is shown or implied.</li>
        <li>Both pathways start at the same reactants and end at the same products, so ΔH (and ΔG°, and therefore K at a fixed temperature) are the same for both. A catalyst changes the path, not the starting and ending states.</li>
        <li>Forward barriers are measured from the reactants, reverse barriers from the products. On a two-step path each step has its own barrier; the effective barrier is the largest climb from a valley to a later peak, as in lesson 4.8.</li>
        <li>In this model, with one effective barrier and the same A on both paths, the catalyst speeds the forward and reverse reactions by the same factor, so equilibrium is reached sooner, at the same composition. For a single elementary step this is exact: the ratio of its forward and reverse rate constants is fixed by K. A real catalytic mechanism has several steps and its own rate law, so its measured rates need not change by one simple factor; what cannot change is the equilibrium it reaches. How much a catalyst helps differs from reaction to reaction; it does not speed every reaction equally.</li></ul></details>` });
  onChips(host, 'm410p', i => { guess = i; $('m410pf').textContent = `Prediction noted. Now show the catalysed pathway.`; if (shown) feedback(); });
  const feedback = () => { if (guess !== null) $('m410pf').textContent = guess === 1 ? 'Right: the catalysed hill is lower by the same amount whichever way it is crossed, and the valleys do not move.' : 'Not quite: compare the two hills from both valleys, and look at ΔH and K below.'; };
  const fix = () => {
    const r = fixRange(dH, ea, eaCat);
    if (r.ea !== ea) { ea = r.ea; $('m410e').value = ea; }
    eaCat = r.eaCat; $('m410c').value = eaCat;
  };
  const draw = () => {
    fix();
    const p = paths({ dH, ea, eaCat, twoStep: two === 1 }), bu = barriers(p.uncat), bc = barriers(p.cat);
    const all = [...p.uncat, ...p.cat], ylo = Math.floor((Math.min(...all) - 20) / 20) * 20, yhi = Math.ceil((Math.max(...all) + 20) / 20) * 20;
    $('m410g').innerHTML = graph({ id: 'm410s', x: [0, 1], y: [ylo, yhi], xTicks: [], yTicks: Array.from({ length: (yhi - ylo) / 20 + 1 }, (_, i) => ylo + 20 * i), xLabel: 'reaction progress', yLabel: 'energy (kJ/mol, reactants = 0)',
      series: [{ pts: curve(p.uncat), color: 'currentColor' }, ...(shown ? [{ pts: curve(p.cat), dash: '7 4' }] : [])],
      lines: [{ pts: [[0, 0], [0.12, 0]], width: 3 }, { pts: [[0.88, dH], [1, dH]], width: 3 }],
      marks: [{ x: 0.0, y: 0, label: 'reactants', r: 0.1, dx: 2, dy: 16 }, { x: 0.86, y: dH, label: 'products', r: 0.1, dx: 2, dy: 16 }] })
      + `<g font-size="12"><path d="M380 30h22" stroke="currentColor" stroke-width="2.2"/><text x="408" y="34">uncatalysed</text>${shown ? '<path d="M380 48h22" stroke="var(--part)" stroke-width="2.2" stroke-dasharray="7 4"/><text x="408" y="52">catalysed</text>' : ''}</g>`;
    $('m410ho').textContent = `${sg(dH)} kJ/mol`; $('m410eo').textContent = `${ea} kJ/mol`; $('m410co').textContent = `${eaCat} kJ/mol`;
    $('m410sd').textContent = `Reactants at 0 kJ/mol and products at ${sg(dH)} kJ/mol. The uncatalysed path rises to ${ea} kJ/mol.${shown ? ` The catalysed path (dashed) joins the same reactants and products ${two ? `over two humps, ${p.cat[1]} and ${sg(Math.round(p.cat[3]))} kJ/mol, with a dip to ${sg(Math.round(p.cat[2]))} kJ/mol between them` : `over a lower hump, ${eaCat} kJ/mol`}.` : ' The catalysed path is hidden until you show it.'}`;
    if (!shown) { $('m410r').innerHTML = '<p class="m81-why">Make a prediction, then show the catalysed pathway.</p>'; $('m410x').innerHTML = ''; putTable($('m410d'), dataTable('Energy levels', ['Point', 'Uncatalysed (kJ/mol)'], [['reactants', '0'], ['peak', String(ea)], ['products', sg(dH)]])); return; }
    const rev = e => e - dH;
    $('m410r').innerHTML = `<div class="m81-line"><span>Forward barrier (from the reactants):</span> uncatalysed ${bu.effective} kJ/mol; catalysed <b>${bc.effective.toFixed(0)} kJ/mol</b>${two ? ` (effective; the steps are ${bc.steps.map(v => v.toFixed(0)).join(' and ')} kJ/mol)` : ''}</div>
      <div class="m81-line"><span>Reverse barrier (from the products):</span> uncatalysed ${rev(ea)} kJ/mol; catalysed <b>${bc.reverseEffective.toFixed(0)} kJ/mol</b>: lowered by ${(rev(ea) - bc.reverseEffective).toFixed(0)} kJ/mol, the same as the forward barrier (${(bu.effective - bc.effective).toFixed(0)} kJ/mol)</div>
      <div class="m81-line"><span>ΔH:</span> ${sg(bu.dH)} kJ/mol on both paths: the reactants and products are the same states</div>
      <div class="m81-line"><span>K at a fixed temperature:</span> unchanged, because ΔG° depends only on the reactants and products</div>
      <p class="m81-why">The catalyst gives the reaction a different route with a lower highest point. In this model both directions get faster by the same factor, so the system reaches the same equilibrium sooner. In the distribution of lesson 4.7, a lower threshold leaves a far larger share of molecules beyond it: at 298 K, ${sci(tailRatio(bc.effective, ea), 2)} times as many molecules have the catalysed barrier’s energy as have the uncatalysed one’s.</p>`;
    $('m410x').innerHTML = `<p>Arrhenius estimate at 298 K, assuming the same frequency factor A on both paths: k(catalysed)/k(uncatalysed) = exp(ΔEₐ/RT) = exp(${(ea - bc.effective).toFixed(0)} 000/(8.314 × 298.15)) = <b>${sci(speedUp(ea, bc.effective), 2)}</b>, for the forward and the reverse reactions alike. Real catalysts change A as well, so the size of the speed-up varies from reaction to reaction. For a single elementary step the forward and reverse rate constants still change by the same factor, because their ratio is fixed by K; in a multistep mechanism the measured rates follow that mechanism’s own rate law, but the equilibrium they lead to is unchanged.</p>`;
    putTable($('m410d'), dataTable('Energy levels of both paths', ['Point', 'Uncatalysed (kJ/mol)', 'Catalysed (kJ/mol)'],
      two ? [['reactants', '0', '0'], ['first peak', String(ea), p.cat[1].toFixed(0)], ['intermediate', '–', sg(Math.round(p.cat[2]))], ['second peak', '–', sg(Math.round(p.cat[3]))], ['products', sg(dH), sg(dH)]]
        : [['reactants', '0', '0'], ['peak', String(ea), String(eaCat)], ['products', sg(dH), sg(dH)]]));
  };
  $('m410go').addEventListener('click', () => { shown = true; $('m410go').hidden = true; draw(); feedback(); });
  $('m410h').addEventListener('input', e => { dH = Number(e.target.value); draw(); });
  $('m410e').addEventListener('input', e => { ea = Number(e.target.value); draw(); });
  $('m410c').addEventListener('input', e => { eaCat = Number(e.target.value); draw(); });
  onChips(host, 'm410k', i => { two = i; draw(); });
  draw();
}

export default { '4.10': m410 };
