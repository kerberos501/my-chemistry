// Phase A4: the energy-distribution model for lesson 4.7. The curve is the three-dimensional Maxwell–Boltzmann
// distribution of molecular translational kinetic energy, per mole (src/kmt.js gEnergy, the same distribution as
// lesson 4.15); the shaded share beyond Eₐ is its exact tail, Q(3/2, Eₐ/RT) = erfc(√x) + 2√(x/π)e^(−x) (kmt.js
// fractionAbove). The Arrhenius comparison is a separate, labelled College calculation.
import { esc, shell, chips, onChips, slider, dataTable, putTable, sci } from './model-kit.js';
import * as KMT from './kmt.js';
import { graph } from './model-u4c.js';

export const MAGNIFY = [1, 10, 100, 1000];
/** The distribution in kJ/mol units: g(E) per (kJ/mol), E in kJ/mol. */
export const gk = (E, T) => KMT.gEnergy(E * 1000, T) * 1000;
/** The share of molecules with translational energy at least Ea (kJ/mol) at temperature T. */
export const tail = (Ea, T) => KMT.fractionAbove(Ea * 1000, T);
/** The Arrhenius-model ratio k₂/k₁ (College): exp[−(Eₐ/R)(1/T₂ − 1/T₁)], assuming Eₐ and A do not change between T₁ and T₂. */
export const arrhenius = (Ea, T1, T2) => Math.exp(-(Ea * 1000 / KMT.R) * (1 / T2 - 1 / T1));
/** The energy axis: wide enough to show the whole curve at the higher temperature and the threshold. */
export const axisMax = (Ea, T1, T2) => { const e = Math.max(1.2 * Ea, 8 * KMT.R * Math.max(T1, T2) / 1000); const step = e > 40 ? 10 : e > 20 ? 5 : 2; return Math.ceil(e / step) * step; };
/** The 4.7 comparison: tails beyond Eₐ and mean energies (3/2)RT in kJ/mol at the lower and higher temperatures, and their ratios. */
export function compare47(Ea, lo, hi) {
  const f1 = tail(Ea, lo), f2 = tail(Ea, hi), e1 = 1.5 * KMT.R * lo / 1000, e2 = 1.5 * KMT.R * hi / 1000;
  return { f1, f2, e1, e2, fRatio: f2 / f1, eRatio: e2 / e1 };
}
const fmt = x => (x === 0 ? '0' : x >= 0.001 ? (100 * x).toPrecision(3) + ' %' : sci(x, 3));

function m47(host) {
  let T1 = 300, T2 = 350, Ea = 20, mi = 0;
  const $ = shell(host, { label: 'Energy distribution', title: 'The tail beyond Eₐ',
    sub: 'The spread of translational kinetic energies of gas molecules at two temperatures. Move the activation-energy line and compare the share of molecules beyond it.',
    body: `<p class="lab" aria-hidden="true">Predict first: when the temperature rises, the distribution of energies…</p>${chips('m47p', ['becomes taller and narrower', 'becomes lower and broader, with its peak at a higher energy', 'moves right without changing shape'], -1, 'Predict first: when the temperature rises, the distribution of energies…')}<p id="m47pf" class="m81-why" aria-live="polite"></p>
      <div class="ctrl">${slider('m47a', 'lower temperature, T₁', 200, 1000, 10, T1)}</div>
      <div class="ctrl">${slider('m47b', 'higher temperature, T₂', 200, 1000, 10, T2)}</div>
      <div class="ctrl">${slider('m47e', 'activation energy, Eₐ', 2, 60, 0.5, Ea)}</div>
      <div class="m52-row"><p class="lab" aria-hidden="true">Magnify the vertical axis to see the tail</p>${chips('m47m', MAGNIFY.map(m => `× ${m}`), mi, 'Magnify the vertical axis')}</div>
      <div class="scroll fig-scroll"><svg id="m47s" viewBox="0 0 520 280" role="img" aria-labelledby="m47st m47sd"><title id="m47st">Distribution of molecular translational energies at two temperatures, with the activation energy marked</title><desc id="m47sd"></desc><g id="m47g" font-family="Source Serif 4, Georgia, serif" font-size="13.5" fill="currentColor"></g></svg></div>
      <div id="m47r" aria-live="polite"></div>
      <div id="m47d"></div>
      <details class="gb-assume"><summary>Arrhenius comparison (College)</summary><div id="m47x"></div></details>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>The curve is the Maxwell–Boltzmann distribution of translational kinetic energy for an ideal gas, per mole: g(E) = (2/√π)(RT)<sup>−3/2</sup>√E e<sup>−E/RT</sup>. It is the same for every gas at one temperature, and its total area is 1 (all the molecules).</li>
        <li>The shaded share is the exact area of this curve beyond Eₐ. It is the share of molecules with at least that much energy, not the share of collisions that react: a reaction also needs a collision, enough energy along the line between the centres (lesson 4.1) and the right orientation, so a high-energy molecule is not guaranteed to react.</li>
        <li>Energies are per mole (kJ/mol). Per molecule, divide by the Avogadro constant: 10 kJ/mol is 1.66 × 10⁻²⁰ J per molecule.</li>
        <li>The tail and the Arrhenius equation are related but not the same calculation; the area here is not a rate constant.</li></ul></details>` });
  onChips(host, 'm47p', i => { $('m47pf').textContent = i === 1 ? 'Right: the area stays 1 (the same molecules), so as the curve spreads to higher energies its peak must fall. Move T₂ above T₁ and look.' : 'Not quite: the area under the curve stays 1, so as it spreads to higher energies it must become lower. Move T₂ and look.'; });
  const draw = () => {
    const lo = Math.min(T1, T2), hi = Math.max(T1, T2), mag = MAGNIFY[mi], emax = axisMax(Ea, lo, hi), n = 200;
    const xs = Array.from({ length: n + 1 }, (_, i) => emax * i / n);
    const peak = gk(KMT.R * lo / 2000, lo), ytop = peak * 1.1 / mag;
    const curve = T => xs.map(E => [E, Math.min(gk(E, T), ytop * 1.5)]);
    const shade = (T, color) => { const pts = xs.filter(E => E >= Ea).map(E => [E, Math.min(gk(E, T), ytop * 1.5)]); return pts.length > 1 ? { pts: [[Ea, 0], ...pts, [pts.at(-1)[0], 0]], color, fill: true } : null; };
    const step = emax > 40 ? 10 : emax > 20 ? 5 : 2;
    let g = graph({ id: 'm47s', x: [0, emax], y: [0, ytop], xTicks: Array.from({ length: emax / step + 1 }, (_, i) => i * step), yTicks: [0, ytop / 2, ytop], fmtY: v => (v === 0 ? '0' : v.toPrecision(2)), xLabel: 'translational kinetic energy, E (kJ/mol)', yLabel: 'share of molecules per kJ/mol',
      series: [{ pts: curve(lo) }, { pts: curve(hi), color: 'currentColor', dash: '6 4' }],
      lines: [{ pts: [[Ea, 0], [Ea, ytop]], color: 'var(--bad)', width: 2 }] });
    // shading beyond Eₐ for both temperatures, under the clip of the graph
    const L = 66, R = 500, T = 18, B = 228, X = v => L + v / emax * (R - L), Y = v => B - v / ytop * (B - T);
    const poly = s => s ? `<path d="M${s.pts.map(([x, y]) => `${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join('L')}Z" fill="${s.color}" opacity="0.28" clip-path="url(#m47sc)"/>` : '';
    g += poly(shade(hi, 'currentColor')) + poly(shade(lo, 'var(--part)'));
    g += `<text x="${Math.min(X(Ea) + 4, 400).toFixed(1)}" y="30" font-size="12" fill="var(--bad)">Eₐ = ${Ea.toFixed(1)} kJ/mol</text>`;
    g += `<g font-size="12"><path d="M392 50h22" stroke="var(--part)" stroke-width="2.2"/><text x="420" y="54">${lo} K</text><path d="M392 68h22" stroke="currentColor" stroke-width="2.2" stroke-dasharray="6 4"/><text x="420" y="72">${hi} K</text></g>`;
    $('m47g').innerHTML = g;
    $('m47ao').textContent = `${T1} K`; $('m47bo').textContent = `${T2} K`; $('m47eo').textContent = `${Ea.toFixed(1)} kJ/mol`;
    const { f1, f2, e1, e2 } = compare47(Ea, lo, hi);
    $('m47sd').textContent = `Two curves of the share of molecules against energy, at ${lo} K (solid) and ${hi} K (dashed); both start at zero, rise to a peak at RT/2 and fall away in a long tail. The ${hi} K curve is lower and broader. The line at ${Ea.toFixed(1)} kJ/mol marks Eₐ; the shaded areas beyond it are ${fmt(f1)} at ${lo} K and ${fmt(f2)} at ${hi} K.${mag > 1 ? ` The vertical axis is magnified ${mag} times, so the peaks run off the top.` : ''}`;
    $('m47r').innerHTML = lo === hi ? '<p class="m81-why">Set two different temperatures to compare them.</p>' : `<div class="m81-line"><span>Average energy, (3/2)RT:</span> ${e1.toFixed(2)} kJ/mol at ${lo} K, ${e2.toFixed(2)} kJ/mol at ${hi} K: up by a factor of ${(e2 / e1).toFixed(2)}</div>
      <div class="m81-line"><span>Share with E ≥ Eₐ:</span> ${fmt(f1)} at ${lo} K, ${fmt(f2)} at ${hi} K: up by a factor of <b>${f1 > 0 ? sci(f2 / f1, 3) : '–'}</b></div>
      <p class="m81-why">${f2 / f1 > 1.5 * e2 / e1 ? 'The share beyond Eₐ grows by far more than the average energy: the threshold sits in the tail, where a small spread of the curve to higher energies adds a large fraction to what was there.' : 'With Eₐ this low (not far out in the tail), the share beyond it changes only modestly; move Eₐ higher and the tail becomes far more sensitive to temperature.'} A larger share of energetic molecules means more collisions can meet the energy criterion of lesson 4.1, so the reaction speeds up.</p>`;
    $('m47x').innerHTML = lo === hi ? '' : `<p>Arrhenius model: k₂/k₁ = exp[−(Eₐ/R)(1/T₂ − 1/T₁)] = exp[−(${(Ea * 1000).toFixed(0)}/${KMT.R.toFixed(3)})(1/${hi} − 1/${lo})] = <b>${sci(arrhenius(Ea, lo, hi), 3)}</b>.</p><p>This assumes Eₐ and the frequency factor A stay the same between the two temperatures. It is a comparison of rate constants from the Arrhenius equation, not the area under the curve above (${sci(f2 / f1, 3)} here); the two are related but not equal.</p>`;
    const rows = Array.from({ length: 11 }, (_, i) => emax * i / 10).map(E => [E.toFixed(1), sci(gk(E, lo), 3), sci(gk(E, hi), 3)]);
    putTable($('m47d'), dataTable('Numbers on the graph', ['E (kJ/mol)', `share per kJ/mol at ${lo} K`, `share per kJ/mol at ${hi} K`], [...rows, ['beyond Eₐ', fmt(f1), fmt(f2)]]));
  };
  $('m47a').addEventListener('input', e => { T1 = Number(e.target.value); draw(); });
  $('m47b').addEventListener('input', e => { T2 = Number(e.target.value); draw(); });
  $('m47e').addEventListener('input', e => { Ea = Number(e.target.value); draw(); });
  onChips(host, 'm47m', i => { mi = i; draw(); });
  draw();
}

export default { '4.7': m47 };
