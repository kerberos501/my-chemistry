// The expanded part of a lesson, shown below the spread: longer explanation, more worked examples, "Watch out",
// practice, reference tables, "Going further" and key points. Every part is optional (tools/rules.mjs, expanded()),
// and a lesson with none of them shows nothing here, so older lessons look exactly as before.
//
// Progressive disclosure: core explanation, practice and key points are always open. Extra worked examples open one
// at a time. "Going further" (college extensions and enrichment) starts closed. Everything opens for printing.
import { esc, rich, checkAnswer, formatAnswer, ambiguousNote, figuresHint, keepFocus } from './ui.js';
import { iceTable, revealIce } from './ice-table.js';
import { revealRxn, stemText, stemTable, workTable, dataTable } from './rxn-table.js';
import { givenItems } from './given-data.js';
import { SKETCH } from './sketches.js';
import { getPilot } from './achievements-pilot.js';

// Content categories (docs/classification.md): a block's own entry in classify.blocks, else the lesson's default.
// AP Chemistry core is the unmarked default; the other two categories carry a short label. "Going further" is layout only.
const levelOf = (l, at) => (l.classify?.blocks ?? []).find(b => b.at === at) ?? { level: l.classify?.content ?? 'ap-core' };
const label = (l, at) => {
  const b = levelOf(l, at);
  if (b.level === 'college-extension') return '<p class="lvl"><b>College General Chemistry Extension.</b> Part of this course, not optional; it goes beyond the core of the lesson.</p>';
  if (b.level === 'enrichment') return '<p class="lvl"><b>Enrichment.</b> Optional, for advanced exploration: not needed for this course’s lessons or assessments.</p>';
  return '';
};
const para = (l, at, list) => list.map((p, k) => `${label(l, `${at}.body[${k}]`)}<p>${rich(p)}</p>`).join('');
// A section may have a static drawing (src/sketches.js, key "<lesson> sections[i]"), always shown below its text.
const section = (l, s, i) => `<section class="sec"><h3>${rich(s.title)}</h3>${label(l, `sections[${i}]`)}${para(l, `sections[${i}]`, s.body)}${SKETCH[`${l.id} sections[${i}]`] ? `<figure class="sketch">${SKETCH[`${l.id} sections[${i}]`]()}</figure>` : ''}</section>`;

const table = t => `<figure class="reftable"><figcaption>${rich(t.title)}</figcaption>
  <div class="scroll"><table><thead><tr>${t.head.map(h => `<th scope="col">${rich(h)}</th>`).join('')}</tr></thead>
  <tbody>${t.rows.map(r => `<tr>${r.map((c, i) => (i ? `<td>${rich(c)}</td>` : `<th scope="row">${rich(c)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>
  <p class="source">Source: ${rich(t.source)}</p>${t.notes ? `<ul class="notes">${t.notes.map(n => `<li>${rich(n)}</li>`).join('')}</ul>` : ''}</figure>`;

const example = (l, x, i) => `<details class="ex" data-ex="${i}"><summary><b>Example ${i + 1}.</b> ${rich(stemText(x.q, x.layout, x.data))}</summary>
  ${label(l, `examples[${i}]`)}${stemTable(x.layout)}${dataTable(x.data)}${givenItems(x.given, x.data)?.length || x.find || x.equation ? `<dl class="plan">${givenItems(x.given, x.data)?.length ? `<div><dt>Given</dt><dd>${givenItems(x.given, x.data).map(g => rich(g)).join('; ')}</dd></div>` : ''}${x.find ? `<div><dt>Find</dt><dd>${rich(x.find)}</dd></div>` : ''}${x.equation ? `<div><dt>Equation</dt><dd>${rich(x.equation)}</dd></div>` : ''}</dl>` : ''}
  <ol class="steps">${x.steps.map((s, k) => `<li${k ? ' hidden' : ''}>${rich(s)}</li>`).join('')}</ol>${x.ice ? iceTable(x.ice, { reveal: true }) : ''}${workTable(x.layout, { reveal: true })}
  <p class="ans" hidden>${rich(x.ans)}</p>${x.meaning ? `<p class="meaning" hidden><b>What it means.</b> ${rich(x.meaning)}</p>` : ''}${x.source ? `<p class="source" hidden>Source: ${rich(x.source)}</p>` : ''}${SKETCH[`${l.id} examples[${i}]`] ? `<figure class="sketch" hidden>${SKETCH[`${l.id} examples[${i}]`]()}</figure>` : ''}
  <p class="acts"><button class="btn2 ghost" type="button" data-next>Next step</button></p></details>`;

/** The order in which a practice question's options are shown: a fixed shuffle seeded by the lesson and question, so the
 *  right answer is not always in the same place (the data list it first in most questions) and the order never changes
 *  between visits. Buttons keep their original index in data-i, so marking and the per-option explanations are unaffected. */
export function optionOrder(lessonId, i, n) {
  let h = 2166136261;
  for (const ch of `${lessonId}:${i}`) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  const rand = () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
  const order = Array.from({ length: n }, (_, k) => k);
  for (let k = n - 1; k > 0; k--) { const j = Math.floor(rand() * (k + 1)); [order[k], order[j]] = [order[j], order[k]]; }
  return order;
}
const question = (l, x, i) => `<li class="step pq" data-p="${i}">${label(l, `practice[${i}]`)}<p class="q">${rich(stemText(x.q, x.layout, x.data))}</p>${stemTable(x.layout)}${dataTable(x.data)}
  ${x.opts ? `<div class="opts">${optionOrder(l.id, i, x.opts.length).map((k, pos) => `<button type="button" data-i="${k}"><b>${'ABCDEF'[pos]}.</b> ${rich(x.opts[k])}</button>`).join('')}</div>`
    : `<form class="tryrow"><label class="sr" for="p${i}">Your answer to question ${i + 1}</label><input id="p${i}" inputmode="decimal" autocomplete="off" placeholder="your answer"><span class="unit">${esc(x.unit ?? '')}</span><button class="btn2" type="submit">Check</button></form>`}
  <div class="out" aria-live="polite"></div></li>`;

/** The HTML for a lesson's expanded part, or '' if it has none. */
export function deeper(l) {
  const all = (l.sections ?? []).map((s, i) => [s, i]), core = all.filter(([s]) => !s.further), further = all.filter(([s]) => s.further);
  if (!core.length && !further.length && !l.examples && !l.misconceptions && !l.practice && !l.tables && !l.summary) return '';
  return `<article class="spread single deep" data-u="${l.unit}" aria-label="Lesson ${l.id} in depth"><div class="page">
    <div class="runhead"><span><b>Lesson ${l.id}</b> in depth</span><span>${esc(l.title)}</span></div>
    ${core.map(([s, i]) => section(l, s, i)).join('')}
    ${(l.tables ?? []).map(table).join('')}
    ${l.examples ? `<h2 class="dh">More worked examples</h2><p class="dnote">Open an example, try it yourself, then reveal the working a step at a time.</p>${l.examples.map((x, i) => example(l, x, i)).join('')}` : ''}
    ${l.misconceptions ? `<h2 class="dh">Watch out</h2><ul class="watch">${l.misconceptions.map(m => `<li><p class="wrong"><span aria-hidden="true">✗</span> <span class="sr">Mistake: </span>${rich(m.wrong)}</p><p class="right">${rich(m.right)}</p></li>`).join('')}</ul>` : ''}
    ${l.practice ? `<h2 class="dh">Practice</h2><ol class="pset">${l.practice.map((x, i) => question(l, x, i)).join('')}</ol>` : ''}
    ${further.length ? `<details class="further"><summary>Going further</summary><p class="dnote">More depth. Each section is labelled: a College General Chemistry Extension is part of this course and goes beyond the core; Enrichment is optional.</p>${further.map(([s, i]) => section(l, s, i)).join('')}</details>` : ''}
    ${l.summary ? `<div class="keypoints"><h2 class="dh">Key points</h2><ul>${l.summary.map(s => `<li>${rich(s)}</li>`).join('')}</ul></div>` : ''}
  </div></article>`;
}

const verdict = (ok, text) => `<div class="flap"><b class="verdict ${ok ? 'ok' : 'no'}">${ok ? 'Right.' : 'Not this one.'}</b>${text}</div>`;

/** Makes the examples and practice questions work. `root` is the element holding deeper(l). */
export function wireDeeper(root, l) {
  if (!root) return;
  root.querySelectorAll('details.ex').forEach(d => {
    const next = d.querySelector('[data-next]');
    next.addEventListener('click', () => {
      d.querySelector('li[hidden]')?.removeAttribute('hidden');
      revealIce(d, d.querySelectorAll('ol.steps li:not([hidden])').length);
      revealRxn(d, d.querySelectorAll('ol.steps li:not([hidden])').length);
      if (!d.querySelector('li[hidden]')) { d.querySelectorAll('.ans, .meaning, .source, .sketch').forEach(e => { e.hidden = false; }); next.parentElement.remove(); keepFocus(null, d.querySelector('.ans')); }
    });
  });
  const pilot = getPilot();
  (l.practice ?? []).forEach((x, i) => {
    const card = root.querySelector(`[data-p="${i}"]`), out = card.querySelector('.out');
    if (x.opts) card.querySelectorAll('.opts button').forEach(b => b.addEventListener('click', () => {
      const k = Number(b.dataset.i), ok = k === x.a;
      b.classList.add(ok ? 'right-ans' : 'wrong-ans'); b.disabled = true;
      if (ok) { card.querySelectorAll('.opts button').forEach(o => { o.disabled = true; }); revealRxn(card, Infinity); }
      out.innerHTML = verdict(ok, `${rich(x.why[k])}${ok ? `<span class="explain">${rich(x.explain)}</span>` : ''}`);
      pilot.recordAnswer(`${l.id}:p${i}`, ok ? 'right' : 'wrong');
      keepFocus(ok ? null : card.querySelectorAll('.opts button'), out.querySelector('.flap') ?? out);
    }));
    else {
      let misses = 0;
      const answer = () => `${esc(formatAnswer(x.val, x.sf, x.log))} ${esc(x.unit ?? '')}`;
      card.querySelector('form').addEventListener('submit', e => {
        e.preventDefault();
        const mark = checkAnswer(card.querySelector('input').value, x);
        if (mark === 'right' || mark === 'ambiguous') { out.innerHTML = `<div class="flap"><b class="verdict ok">Right: ${answer()}</b>${mark === 'ambiguous' ? `<span class="explain">${esc(ambiguousNote(card.querySelector('input').value, x.sf))}</span>` : ''}<span class="explain">${rich(x.explain)}</span></div>`; revealRxn(card, Infinity); pilot.recordAnswer(`${l.id}:p${i}`, mark); }
        else if (mark === 'figures') out.innerHTML = `<p class="hint"><b style="color:var(--bad);font-style:normal">Right value.</b> ${esc(figuresHint(x))}</p>`;
        else if (mark === 'unread') out.innerHTML = '<p class="hint"><b style="color:var(--bad);font-style:normal">Type a number.</b> For example 0.375, 1,250, 1/2 or 6.02 × 10^23, with or without its unit.</p>';
        else {
          misses++;
          out.innerHTML = `<p class="hint"><b style="color:var(--bad);font-style:normal">Not yet.</b> ${rich(x.hint ?? 'Look back at the worked examples.')}${misses > 1 ? ' <button class="btn2 ghost" type="button" data-show style="margin-left:6px;font-style:normal">Show the answer</button>' : ''}</p>`;
          pilot.recordAnswer(`${l.id}:p${i}`, 'wrong');
          out.querySelector('[data-show]')?.addEventListener('click', () => { pilot.recordWorkingOrAnswerReveal(`${l.id}:p${i}`, { isShowWorkingButton: false }); out.innerHTML = `<div class="flap"><b class="verdict ok">${answer()}</b><span class="explain">${rich(x.explain)}</span></div>`; revealRxn(card, Infinity); });
        }
      });
    }
  });
}

// Print everything: open every closed part before printing, and close it again afterwards. (Skipped outside a browser.)
if (typeof window !== 'undefined') {
addEventListener('beforeprint', () => document.querySelectorAll('.deep details:not([open])').forEach(d => { d.open = true; d.dataset.printOpened = '1'; }));
addEventListener('afterprint', () => document.querySelectorAll('.deep details[data-print-opened]').forEach(d => { d.open = false; delete d.dataset.printOpened; }));
}
