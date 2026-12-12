// M8.1 — the guided half-reaction balancer (Phase P8-A), mounted for lesson 8.1. A curated set of redox reactions only
// (src/redox.js REACTIONS); there is no typed input and no general equation solver. Ten steps, from the skeleton to the
// final check; before each new step is shown the student predicts it (or chooses to see it without predicting). Every
// equation on screen comes from solve() in src/redox.js, which the tests check for atom and charge balance; this file
// only draws. The step track marks progress with numbers, ticks and words as well as fill, never colour alone.
import { esc, shell, chips, onChips, dataTable, putTable, SVGT } from './model-kit.js';
import { REACTIONS, STEP_NAMES, steps, ledger, solve } from './redox.js';

/** Labels for the reaction chips: basic-solution reactions are College material and say so. */
export const reactionLabel = rx => `${rx.name}${rx.medium === 'basic' ? ' (College: basic solution)' : ''}`;

/** The step track as SVG markup for `done` completed steps out of 10 (pure: tested without a DOM). */
export function trackSvg(done) {
  const x = i => 30 + i * 51;
  let g = `<path d="M${x(0)} 40H${x(9)}" stroke="currentColor" stroke-width="1.2"/>`;
  STEP_NAMES.forEach((name, i) => {
    const state = i < done ? 'done' : i === done ? 'next' : 'todo';
    g += `<circle cx="${x(i)}" cy="40" r="14" fill="${state === 'done' ? 'var(--part)' : 'var(--paper, #fff)'}" stroke="currentColor" stroke-width="${state === 'next' ? 3 : 1.2}"${state === 'next' ? ' stroke-dasharray="4 3"' : ''}/>`;
    g += `<text x="${x(i)}" y="45" text-anchor="middle" font-size="13"${state === 'done' ? ' fill="var(--paper, #fff)"' : ''}>${state === 'done' ? '✓' : i + 1}</text>`;
    g += `<text x="${x(i)}" y="${i % 2 ? 84 : 70}" text-anchor="middle" font-size="10.5">${esc(name)}</text>`;
  });
  return g;
}
export const trackLabel = done => (done >= 10 ? 'All 10 steps done.' : `${done === 1 ? 'Step 1' : `Steps 1 to ${done}`} done; next is step ${done + 1}, ${STEP_NAMES[done]}.`);

function mount(host) {
  let r = 0, shown = 1, pending = null;
  const $ = shell(host, { label: 'half-reaction balancer', title: 'Balance it half by half',
    sub: 'Choose a reaction. Before each step appears, predict it; then check the atom and charge tally.',
    body: `<div id="m81rx">${chips('m81r', REACTIONS.map(reactionLabel), r, 'Reaction')}</div>
      <div class="scroll fig-scroll"><svg id="m81g" viewBox="0 0 520 96" role="img" aria-labelledby="m81gt m81gd"><title id="m81gt">Progress through the ten steps</title><desc id="m81gd"></desc><g id="m81gg" ${SVGT}></g></svg></div>
      <ol id="m81s" class="m81-steps"></ol>
      <div id="m81p" class="m53-w" aria-live="polite"></div>
      <div class="chips" role="group" aria-label="Step controls"><button type="button" id="m81reset">Start this reaction again</button></div>
      <div id="m81d"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>Only the listed reactions are offered. For each, the species in the two half-reactions are given; the model then applies the half-reaction method and checks every step for atoms and charge.</li>
        <li>Acidic solution: oxygen is balanced with H₂O, hydrogen with H⁺, charge with electrons. Basic solution (College): the same, then one OH⁻ is added to both sides for each H⁺, H⁺ + OH⁻ is written as H₂O, and water is cancelled again.</li>
        <li>States are those of the species in water at room temperature; the method balances the equation and says nothing about whether the reaction is fast or how far it goes.</li></ul></details>` });

  const draw = () => {
    const rx = REACTIONS[r], all = steps(rx);
    $('m81gg').innerHTML = trackSvg(shown);
    $('m81gd').textContent = trackLabel(shown);
    $('m81s').innerHTML = all.slice(0, shown).map((s, i) => `<li><b>Step ${i + 1}. ${esc(s.name)}.</b>${s.lines.map(([k, v]) => `<div class="m81-line"><span>${esc(k)}:</span> ${esc(v)}</div>`).join('')}<p class="m81-why">${esc(s.why)}</p></li>`).join('');
    // the tally for the most recent equations shown
    const s = solve(rx), skel = ['skeleton', { left: rx.skeleton.left.map(f => [f, 1]), right: rx.skeleton.right.map(f => [f, 1]) }];
    const stage = [skel, skel, ['oxidation half', s.atoms.ox], ['oxidation half', s.o.ox.x], ['oxidation half', s.h.ox.x], ['oxidation half', s.c.ox.x], ['oxidation half, scaled', s.eq.ox], ['electrons cancelled', s.afterElectrons], ['net equation', s.final], ['net equation', s.final]][shown - 1];
    const red = [null, null, s.atoms.red, s.o.red.x, s.h.red.x, s.c.red.x, s.eq.red][shown - 1];
    const rows = [];
    if (stage) for (const [lab, x] of [stage, ...(red ? [[shown === 7 ? 'reduction half, scaled' : 'reduction half', red]] : [])]) for (const [k, L, R, ok] of ledger(x)) rows.push([lab, k, String(L).replace('-', '−'), String(R).replace('-', '−'), ok ? 'balanced' : 'not yet']);
    putTable($('m81d'), rows.length ? dataTable('Atom and charge tally for the equations just shown', ['Equation', 'Atoms or charge', 'Left', 'Right', 'Status'], rows) : '');
    predict();
  };
  const predict = () => {
    const rx = REACTIONS[r], all = steps(rx);
    if (shown >= all.length) { $('m81p').innerHTML = `<p><b>Done.</b> ${esc(all.at(-1).lines[0][1])}</p>`; pending = null; return; }
    const next = all[shown]; pending = next;
    $('m81p').innerHTML = `<p><b>Predict step ${shown + 1}.</b> ${esc(next.q)}</p>
      <div class="chips" role="group" aria-label="Your prediction">${next.opts.map((o, i) => `<button type="button" data-p81="${i}">${esc(o)}</button>`).join('')}<button type="button" data-p81="skip">Show me without predicting</button></div>`;
    host.querySelectorAll('[data-p81]').forEach(b => b.addEventListener('click', () => {
      const c = b.dataset.p81, step = pending; if (!step) return;
      const verdict = c === 'skip' ? '' : Number(c) === step.a ? '<b>Right.</b> ' : `<b>Not quite:</b> the answer is “${esc(step.opts[step.a])}”. `;
      shown += 1; draw();
      $('m81p').insertAdjacentHTML('afterbegin', `<p>${verdict}${esc(step.why)}</p>`);
    }));
  };
  onChips(host, 'm81r', i => { r = i; shown = 1; draw(); });
  $('m81reset').addEventListener('click', () => { shown = 1; draw(); });
  draw();
}

export default { '8.1': mount };
