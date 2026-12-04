// Phase A4: the collision model for lesson 4.1. Stepwise first: the student runs the simulation one model time unit at a
// time (or plays it, if they choose), and every run is reproducible from its seed. All physics is in src/collide.js.
import { esc, shell, chips, onChips, slider, dataTable, putTable, still } from './model-kit.js';
import * as C from './collide.js';

export const A_COUNTS = [10, 20, 40], B_COUNT = 20, P_VALUES = [1, 0.5, 0.25];
const P_TEXT = ['every energetic collision (p = 1)', 'half of them (p = ½)', 'a quarter (p = ¼)'];
/** A count with its statistical uncertainty (±√n), for honest comparison of a stochastic run with a prediction. */
export const pm = n => `${n} ± ${Math.round(Math.sqrt(n))}`;
/** The summary of one run: rates per model time unit and the observed energetic fraction against exp(−Eₐ/RT). */
export function summary(c, units, Ea, T) {
  const frac = c.all ? c.energetic / c.all : null, theory = C.energeticFraction(Ea, T);
  return { perUnitAll: c.all / units, perUnitSuccess: c.success / units, frac, theory, fracErr: c.all ? Math.sqrt(theory * (1 - theory) / c.all) : null };
}

/** The exponent Eₐ/RT shown in the Boltzmann factor, for Eₐ in kJ/mol. */
export const eaOverRT = (Ea, T) => Ea * 1000 / (C.R * T);

function m41(host) {
  let ai = 1, T = 300, Ea = 5, pi = 0, seed = 1, s = null, playing = false, frame = 0, history = [];
  const $ = shell(host, { label: 'Collision box', title: 'Collisions, and the few that succeed',
    sub: 'An idealized box of A and B particles. Run it a step at a time and count the A–B collisions, the ones with enough energy, and the ones that succeed.',
    body: `${predictionRow('m41pc', ['× 1', '× 2', '× 4'], 'Predict first: if the number of A particles doubles at the same temperature, the number of A–B collisions per time unit changes by…')}
      ${predictionRow('m41pt', ['Hardly at all', 'By about × 1.4, like the collisions', 'By far more than the collisions'], 'Predict: if the temperature rises from 300 K to 600 K, the number of successful collisions changes…')}
      <div class="m52-row"><p class="lab" aria-hidden="true">Number of A particles (B: ${B_COUNT})</p>${chips('m41n', A_COUNTS.map(String), ai, 'Number of A particles')}</div>
      <div class="ctrl">${slider('m41t', 'temperature, T', 200, 1000, 50, T)}</div>
      <div class="ctrl">${slider('m41e', 'energy threshold, Eₐ', 2, 12, 0.5, Ea)}</div>
      <div class="m52-row"><p class="lab" aria-hidden="true">Orientation factor: of the energetic A–B collisions, the share facing the right way</p>${chips('m41p', P_TEXT, pi, 'Orientation factor')}</div>
      <p><button type="button" class="btn2 sm" id="m41go">Run 1 time unit</button> <button type="button" class="btn2 sm" id="m41go5">Run 5 time units</button> <button type="button" class="btn2 ghost sm" id="m41play">Play</button> <button type="button" class="btn2 ghost sm" id="m41reset">Start again</button> <button type="button" class="btn2 ghost sm" id="m41new">New random start</button></p>
      <p id="m41still" class="m81-why" hidden>Your system asks for reduced motion, so nothing moves on its own: use the Run buttons, or press Play.</p>
      <svg id="m41s" viewBox="0 0 300 300" role="img" aria-labelledby="m41st m41sd" style="max-width:300px"><title id="m41st">The collision box</title><desc id="m41sd"></desc><g id="m41g"></g></svg>
      <div id="m41r" aria-live="polite"></div>
      <div id="m41h"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>An idealized simulation, not a measurement: hard disks of equal mass in two dimensions, bouncing elastically off the walls and each other. Total kinetic energy is conserved, so the temperature stays as set.</li>
        <li>A collision is counted when two disks touch while moving toward each other. Only A–B collisions can react. One “meets the energy criterion” when the kinetic energy of their relative motion along the line joining their centres is at least Eₐ; it “succeeds” when it also passes the orientation factor.</li>
        <li>The thresholds (2 to 12 kJ/mol) are scaled down so that successes are common enough to count; real activation energies are usually 50 to 200 kJ/mol, and each reaction has its own Eₐ, orientation factor and measured rate law.</li>
        <li>Time is in model time units, not seconds: “per time unit” is a relative rate index. Particles are counted, not used up, so [A] and [B] stay as set, as for an initial rate.</li>
        <li>Each run is random but reproducible: the same seed and settings always give the same counts. Counts fluctuate from run to run by about the square root of the count (shown as ±).</li></ul></details>` });
  const fresh = () => { s = C.create({ nA: A_COUNTS[ai], nB: B_COUNT, T, seed }); draw(); };
  const draw = () => {
    const k = 300 / C.L, r = C.RADIUS * k;
    $('m41g').innerHTML = `<rect x="0.5" y="0.5" width="299" height="299" fill="none" stroke="currentColor"/>` + s.x.map((x, i) => s.type[i] === 'A'
      ? `<circle cx="${(x * k).toFixed(1)}" cy="${(s.y[i] * k).toFixed(1)}" r="${r.toFixed(1)}" fill="var(--part)"/>`
      : `<circle cx="${(x * k).toFixed(1)}" cy="${(s.y[i] * k).toFixed(1)}" r="${(r - 0.8).toFixed(1)}" fill="none" stroke="currentColor" stroke-width="1.6"/>`).join('');
    $('m41sd').textContent = `${A_COUNTS[ai]} A particles (filled) and ${B_COUNT} B particles (open circles) at ${T} K, after ${s.t.toFixed(1)} model time units.`;
    const units = s.t, sm = summary(s.counts, units || 1, Ea, T);
    $('m41r').innerHTML = units === 0 ? `<p class="m81-why">Ready: ${A_COUNTS[ai]} A and ${B_COUNT} B at ${T} K, Eₐ = ${Ea.toFixed(1)} kJ/mol. Run the box to count collisions.</p>` : `<div class="m81-line"><span>After ${units.toFixed(1)} time units:</span> A–B collisions ${pm(s.counts.all)}; with energy ≥ Eₐ ${pm(s.counts.energetic)}; successful ${pm(s.counts.success)}</div>
      <div class="m81-line"><span>Rates:</span> ${sm.perUnitAll.toFixed(1)} A–B collisions and <b>${sm.perUnitSuccess.toFixed(1)} successful collisions</b> per model time unit (a relative index)</div>
      <div class="m81-line"><span>Share with enough energy:</span> ${sm.frac === null ? '–' : `${(100 * sm.frac).toFixed(1)} % observed`}; kinetic theory predicts e<sup>−Eₐ/RT</sup> = e<sup>−${eaOverRT(Ea, T).toFixed(2)}</sup> = ${(100 * sm.theory).toFixed(1)} %${sm.fracErr ? ` (expected scatter for this many collisions: about ± ${(100 * sm.fracErr).toFixed(1)} %)` : ''}</div>
      <p class="m81-why">Most collisions fail: only those with at least Eₐ along the line between the centres can break bonds${P_VALUES[pi] < 1 ? ', and of those only the ones facing the right way succeed' : ''}. More A means more A–B collisions, in proportion; a higher temperature makes collisions a little more frequent but makes the energetic share grow much faster.</p>`;
  };
  const record = (units) => {
    const before = { ...s.counts }, t0 = s.t;
    C.advance(s, Math.round(units * C.STEPS_PER_UNIT), { Ea, p: P_VALUES[pi] });
    const d = { all: s.counts.all - before.all, energetic: s.counts.energetic - before.energetic, success: s.counts.success - before.success }, u = s.t - t0;
    history.unshift([`${A_COUNTS[ai]} A, ${B_COUNT} B`, `${T} K`, `${Ea.toFixed(1)}`, ['1', '½', '¼'][pi], u.toFixed(1), (d.all / u).toFixed(1), (d.energetic / u).toFixed(1), (d.success / u).toFixed(1), String(seed)]);
    history = history.slice(0, 12);
    putTable($('m41h'), dataTable('Your runs (newest first)', ['Particles', 'T', 'Eₐ (kJ/mol)', 'p', 'Time units', 'A–B collisions per unit', 'Energetic per unit', 'Successful per unit', 'Seed'], history));
    draw();
  };
  const stop = () => { playing = false; cancelAnimationFrame(frame); $('m41play').textContent = 'Play'; };
  const tick = () => {
    if (!playing || !host.isConnected || document.hidden) { stop(); return; }
    C.advance(s, 25, { Ea, p: P_VALUES[pi] }); draw();
    frame = requestAnimationFrame(tick);
  };
  $('m41play').addEventListener('click', () => { if (playing) stop(); else { playing = true; $('m41play').textContent = 'Pause'; frame = requestAnimationFrame(tick); } });
  $('m41go').addEventListener('click', () => { stop(); record(1); });
  $('m41go5').addEventListener('click', () => { stop(); record(5); });
  $('m41reset').addEventListener('click', () => { stop(); fresh(); });
  $('m41new').addEventListener('click', () => { stop(); seed += 1; fresh(); });
  onChips(host, 'm41n', i => { stop(); ai = i; fresh(); });
  onChips(host, 'm41p', i => { pi = i; draw(); });
  $('m41t').addEventListener('input', e => { T = Number(e.target.value); $('m41to').textContent = `${T} K`; C.setTemperature(s, T); draw(); });
  $('m41e').addEventListener('input', e => { Ea = Number(e.target.value); $('m41eo').textContent = `${Ea.toFixed(1)} kJ/mol`; draw(); });
  onChips(host, 'm41pc', i => { $('m41pcf').textContent = i === 1 ? 'Right: each A has the same chance of meeting a B, so twice as many A give twice as many A–B collisions (rate ∝ [A][B]). Try it: run at 20 A, then at 40 A.' : 'Not quite: twice as many A particles give twice as many chances to meet a B. Run at 20 A and at 40 A and compare the collisions per unit.'; });
  onChips(host, 'm41pt', i => { $('m41ptf').textContent = i === 2 ? 'Right: collisions rise only by √2 ≈ 1.4, but the share with enough energy (e raised to the power −Eₐ/RT) grows much more. Run at 300 K, then at 600 K.' : 'Not quite: the collisions rise only by about √2, but the share with enough energy grows much faster. Run at 300 K and at 600 K and compare.'; });
  $('m41to').textContent = `${T} K`; $('m41eo').textContent = `${Ea.toFixed(1)} kJ/mol`;
  if (still()) $('m41still').hidden = false;
  fresh();
}
function predictionRow(attr, opts, label) {
  return `<p class="lab" aria-hidden="true">${esc(label)}</p>${chips(attr, opts, -1, label)}<p id="${attr}f" class="m81-why" aria-live="polite"></p>`;
}

export default { '4.1': m41 };
