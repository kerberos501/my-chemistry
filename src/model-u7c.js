// Lesson 7.5 interactive model (Phase P7-D): lesson 4.8's illustrative energy profiles, reused by import from the protected
// src/model-u4b.js (unchanged), with a catalyzed-pathway illustration and a separate favorability panel. The axis keeps 4.8's
// meaning: energy in kJ/mol, illustrative; the overall drop is ΔH. No Gibbs energy is inferred from any profile.
//
// The catalyst illustration is a deliberately simplified one-step picture: the reactant and product levels stay fixed, the
// peak falls by d, so forward and reverse barriers both fall by d; with the frequency factor A assumed unchanged, both rate
// constants rise by e^(d/RT). It is offered only for the one-step profiles, and only for reductions smaller than both
// barriers, so no barrier becomes zero or negative. Multistep profiles get a qualitative note instead.
import { esc, shell, chips, onChips, dataTable, putTable, SVGT } from './model-kit.js';
import { PROFILES, profileFacts } from './model-u4b.js';
import { R_SI } from './gaslaw.js';

export const T_MODEL = 298.15;
export const REDUCTIONS = [10, 20, 30];              // kJ/mol, illustrative
/** The one-step profiles (levels [reactants, peak, products]) that support the quantitative illustration. */
export const ONE_STEP = PROFILES.flatMap(p => p.panels).filter(p => p.pts.length === 3);
export const MULTI_STEP = PROFILES.flatMap(p => p.panels.map(q => ({ ...q, set: p.name }))).filter(p => p.pts.length > 3);
/** Reductions allowed for a profile: smaller than both the forward and the reverse barrier. */
export const allowedReductions = pts => { const f = profileFacts(pts), rev = pts[1] - pts[2]; return REDUCTIONS.filter(d => d < f.ea[0] && d < rev); };
/** The catalyzed one-step profile: same endpoints, peak lowered by d. */
export function catalyzed(pts, d) {
  if (pts.length !== 3) throw new Error('the quantitative illustration is for one-step profiles only');
  if (!allowedReductions(pts).includes(d)) throw new Error('reduction not allowed for this profile');
  return [pts[0], pts[1] - d, pts[2]];
}
/** The rate-constant multiplier for a barrier lowered by d kJ/mol at T, with the frequency factor unchanged. */
export const multiplier = (d, T = T_MODEL) => Math.exp(d * 1000 / (R_SI * T));
/** Forward and reverse barriers and ΔH for a one-step profile. */
export const barriers = pts => ({ fwd: pts[1] - pts[0], rev: pts[1] - pts[2], dH: pts[2] - pts[0] });

const sg = v => (v < 0 ? '−' : v > 0 ? '+' : '') + Math.abs(v);

function mount(host) {
  let pi = 3, d = 20, on = false, revealed = false;
  const $ = shell(host, { label: 'energy profiles and a catalyst', title: 'Barriers, a catalyst, and what stays the same',
    sub: 'Choose one of lesson 4.8’s illustrative one-step profiles, predict what a catalyst changes, then compare the two pathways.',
    body: `<div id="m75rx"></div><div id="m75d"></div>
      <div class="pick"><button type="button" class="btn2" id="m75cat" aria-pressed="false">Show the catalyzed pathway</button><button type="button" class="btn2 ghost" id="m75reset">Reset</button></div>
      <div id="m75p" class="m53-w" aria-live="polite"></div>
      <div class="scroll fig-scroll"><svg id="m75g" viewBox="0 0 520 260" role="img" aria-labelledby="m75gt"><title id="m75gt">Energy profile with and without the catalyst</title><g id="m75gg" ${SVGT}></g></svg></div>
      <div id="m75r" aria-live="polite"></div>
      <div id="m75t"></div>
      <div class="gb-read"><p class="gb-p"><span class="lab">Favorability is a separate question</span><b>ΔG decides whether the reaction is favorable</b><small>ΔG = ΔH − TΔS needs entropy, which an energy profile does not show, so no ΔG can be read from this picture. A catalyst changes neither ΔG° nor K (lessons 7.4 and 7.6).</small></p></div>
      <details class="gb-assume"><summary>Multistep profiles from lesson 4.8</summary><p>${MULTI_STEP.map(p => esc(p.set.replace(/\$[^$]*\$/g, 'Eₐ'))).join('; ')}. For a reaction with several steps, a catalyst may change some barriers and not others, change which step limits the rate, or open a different mechanism, so no single multiplier applies. These profiles are discussed qualitatively only.</p></details>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>The profiles are lesson 4.8’s illustrative values in kJ/mol, not measurements of real reactions. The vertical axis is energy; the overall drop is ΔH. It is not a Gibbs-energy axis.</li>
        <li>The catalyzed pathway is a simplified one-step picture: the reactant and product levels are unchanged and the peak is lowered by the amount chosen, so the forward and reverse barriers fall by the same amount. Only reductions smaller than both barriers are offered.</li>
        <li>The rate multiplier e^(ΔEa/RT) at 298.15 K assumes the frequency factor A is unchanged. Real catalysts can change the mechanism, the frequency factors and the rate-determining step; the equal multiplier is an assumption of this picture, not a general law.</li>
        <li>What holds in general: the reactants and products are the same, so ΔG°, K and the equilibrium composition at a given temperature are unchanged by a catalyst.</li></ul></details>` });
  const pts = () => ONE_STEP[pi].pts;
  const wire = () => {
    $('m75rx').innerHTML = chips('m75x', ONE_STEP.map(p => `${p.label} (illustrative)`), pi, 'Profile');
    onChips(host, 'm75x', i => { pi = i; const a = allowedReductions(pts()); if (!a.includes(d)) d = a.at(-1) ?? a[0]; revealed = false; on = false; wire(); draw(); predict(); });
    const a = allowedReductions(pts());
    $('m75d').innerHTML = a.length ? chips('m75r', a.map(x => `Lower the barrier by ${x} kJ/mol`), a.indexOf(d), 'Barrier reduction (illustrative)') : '<p class="aside">No reduction is offered for this profile.</p>';
    onChips(host, 'm75r', i => { d = allowedReductions(pts())[i]; draw(); });
  };
  const predict = () => {
    if (revealed) { $('m75p').innerHTML = ''; return; }
    $('m75p').innerHTML = `<p><b>Predict first.</b> A catalyst opens a lower-barrier pathway. Which of these changes?</p>
      <div class="chips" role="group" aria-label="Your prediction"><button type="button" data-p75="ea">Only the barriers (Eₐ forward and reverse)</button><button type="button" data-p75="dh">ΔH as well</button><button type="button" data-p75="k">K as well</button><button type="button" data-p75="skip">Show me without predicting</button></div>`;
    host.querySelectorAll('[data-p75]').forEach(b => b.addEventListener('click', () => {
      const c = b.dataset.p75; revealed = true; on = true; draw();
      $('m75p').innerHTML = `<p>${c === 'skip' ? '' : c === 'ea' ? '<b>Right.</b> ' : '<b>Not quite.</b> '}The reactant and product levels are the same, so ΔH is unchanged; both barriers fall by ${d} kJ/mol, so both directions speed up by the same factor in this picture and K is unchanged.</p>`;
    }));
  };
  const path = (p, X, Y) => `M${X(0)} ${Y(p[0])}H${X(0.8)}C${X(1.6)} ${Y(p[0])} ${X(1.6)} ${Y(p[1])} ${X(2)} ${Y(p[1])}C${X(2.4)} ${Y(p[1])} ${X(2.4)} ${Y(p[2])} ${X(3.2)} ${Y(p[2])}H${X(4)}`;
  const draw = () => {
    const p = pts(), b = barriers(p), cat = on && allowedReductions(p).includes(d) ? catalyzed(p, d) : null;
    const lo = Math.min(...p, 0) - 15, hi = Math.max(...p) + 15, X = i => 60 + i * 110, Y = v => (230 - (v - lo) / (hi - lo) * 200).toFixed(1);
    let g = `<path d="M50 20V235H500" fill="none" stroke="currentColor"/><text x="14" y="125" font-size="11" transform="rotate(-90 14 125)" text-anchor="middle">energy (kJ/mol, illustrative)</text><text x="280" y="252" text-anchor="middle" font-size="11">progress of reaction</text>`;
    g += `<path d="${path(p, X, Y)}" fill="none" stroke="currentColor" stroke-width="2"/><text x="${X(2)}" y="${Number(Y(p[1])) - 6}" text-anchor="middle" font-size="10">uncatalyzed peak ${sg(p[1])}</text>`;
    if (cat) g += `<path d="${path(cat, X, Y)}" fill="none" stroke="var(--part)" stroke-width="2.4" stroke-dasharray="7 4"/><text x="${X(2) + 48}" y="${Number(Y(cat[1])) + 4}" text-anchor="start" font-size="10">← catalyzed peak ${sg(cat[1])}</text>`;
    g += `<text x="${X(0.4)}" y="${Number(Y(p[0])) - 6}" text-anchor="middle" font-size="10">reactants 0</text><text x="${X(3.6)}" y="${Number(Y(p[2])) - 6}" text-anchor="middle" font-size="10">products ${sg(p[2])}</text>`;
    $('m75gg').innerHTML = g;
    $('m75g').setAttribute('aria-label', `Energy profile: reactants 0, peak ${sg(p[1])}, products ${sg(p[2])} kJ/mol (illustrative).${cat ? ` Catalyzed peak ${sg(cat[1])} kJ/mol, dashed; same reactant and product levels.` : ''}`);
    $('m75cat').setAttribute('aria-pressed', String(on)); $('m75cat').disabled = !allowedReductions(p).length;
    if (!revealed) { $('m75r').innerHTML = ''; $('m75t').innerHTML = ''; return; }
    const m = multiplier(d), rows = [['Forward Eₐ', `${b.fwd}`, cat ? `${barriers(cat).fwd}` : '—'], ['Reverse Eₐ', `${b.rev}`, cat ? `${barriers(cat).rev}` : '—'], ['ΔH', sg(b.dH), cat ? sg(barriers(cat).dH) : '—']];
    $('m75r').innerHTML = cat ? `<div class="gb-read"><p class="gb-p"><span class="lab">Rate constants (simplified picture, 298.15 K)</span><b>both × ${m >= 1000 ? m.toExponential(2).replace('e+', ' × 10^') : m.toFixed(1)}</b><small>e^(${d} 000 ÷ (8.314 × 298.15)), forward and reverse alike, with A unchanged</small></p>
      <p class="gb-p"><span class="lab">Ratio k(forward) ÷ k(reverse)</span><b>unchanged, so K is unchanged</b><small>the endpoints, ΔH and ΔG° are the same</small></p></div>`.replace(/10\^(\d+)/, (_, e) => '10' + [...e].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')) : '';
    putTable($('m75t'), dataTable('The profile as a table (kJ/mol, illustrative)', ['Quantity', 'Uncatalyzed', 'Catalyzed'], rows));
  };
  $('m75cat').addEventListener('click', () => { on = !on; revealed = true; draw(); predict(); });
  $('m75reset').addEventListener('click', () => { pi = 3; d = 20; on = false; revealed = false; wire(); draw(); predict(); });
  wire(); draw(); predict();
}

export default { '7.5': mount };
