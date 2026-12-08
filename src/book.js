import { SEMESTERS, UNITS, LESSONS, lessonById, GLOSSARY, CONCEPTS, EXAMS } from './data/index.js';
import { esc, rich, store, checkAnswer, formatNumber, formatAnswer, ambiguousNote, figuresHint, inWords, listAnd, keepFocus } from './ui.js';
import { BUILT, loadModel } from './models.js';
import { reviewById, reviewForUnit, practiceFor } from './data/review.js';
import { reviewPage } from './review.js';
import { readMore } from './data/openstax.js';
import { SKETCH } from './sketches.js';
import { deeper, wireDeeper } from './deeper.js';
import { iceTable, revealIce } from './ice-table.js';
import { revealRxn, stemText, stemTable, workTable, dataTable } from './rxn-table.js';
import { getPilot, mountPilotPanel, mountProgressPage, pilotScopeFor } from './achievements-pilot.js';

const book = document.getElementById('book');
const done = () => store.get('done') ?? {};
// The order of the pages: every lesson, with a part's review after its last lesson.
const PAGES = UNITS.flatMap(u => [...u.lessons.map(l => l.id), ...(reviewForUnit[u.id] ? [reviewForUnit[u.id].id] : [])]);
const pageName = id => (lessonById[id] ? `${id} ${lessonById[id].title}` : reviewById[id].title);
const turn = id => { const i = PAGES.indexOf(id), prev = PAGES[i - 1], next = PAGES[i + 1];
  return `<nav class="turn" aria-label="Turn the page">${prev ? `<a href="#/${prev}" rel="prev">‹ ${esc(pageName(prev))}</a>` : '<a href="#/">‹ Contents</a>'}<span></span>${next ? `<a href="#/${next}" rel="next">${esc(pageName(next))} ›</a>` : '<a href="#/glossary">Glossary ›</a>'}</nav>`; };
const markDone = id => { const d = done(); if (!d[id]) { d[id] = 1; store.set('done', d); } };

// The book describes itself from the course data, so adding a part or a semester needs no change here.
const STRAP = `a chemistry book in ${inWords(UNITS.length)} parts`;
const examName = e => (/^Exam\b/.test(e.title) ? e.title : `the ${e.title}`);
const LEGEND = `Each part ends with one of the course exams: ${listAnd(UNITS.map(u => { const e = EXAMS.find(x => x.unit === u.id); return e ? `Part ${u.n} with ${examName(e)}` : null; }).filter(Boolean))}.`;
document.querySelector('.bar .mark span')?.replaceChildren(STRAP);

function cover() {
  const d = done();
  document.title = `My Chemistry · ${STRAP}`;
  const parts = units => `<div class="parts">${units.map(u => `<section class="part" data-u="${u.id}">
      <h2><small>Part ${u.n}</small>${esc(u.title)}</h2><p>${esc(u.blurb)}</p>
      <ol>${u.lessons.map(l => `<li><a href="#/${l.id}"><span class="n">${l.id}</span><span>${esc(l.title)}${d[l.id] ? '<span class="done" title="Stamp earned">✓</span>' : ''}</span><span class="h">${esc(l.head)}</span></a></li>`).join('')}</ol>
      ${reviewForUnit[u.id] ? `<p class="revlink"><a href="#/${reviewForUnit[u.id].id}">${esc(reviewForUnit[u.id].title)}</a> · ${reviewForUnit[u.id].questions.length} practice questions with the working shown</p>` : ''}
    </section>`).join('')}</div>`;
  book.innerHTML = `<article class="spread single"><div class="page cover">
    <h1>My <em>Chemistry</em></h1>
    <p class="lede">${LESSONS.length} short lessons in ${inWords(UNITS.length)} parts, from weighing out atoms to finding how fast they react and how far they go. One idea to a page.</p>
    <p class="how">On every spread: tick a prediction, lift the flap to see why, follow a worked example, then try one yourself to earn the stamp.</p>
    ${SEMESTERS.length > 1 ? SEMESTERS.map(s => `<h2 class="semester">${esc(s.title)}</h2>${parts(s.units)}`).join('') : parts(UNITS)}
    <div id="pilotHost"></div>
    <p class="legend">${LEGEND} A part with a review page has practice questions for its exam. Stamps are remembered on this device only.</p>
  </div></article>`;
  mountPilotPanel(book.querySelector('#pilotHost'), { scope: 'all' });
}

function glossary() {
  document.title = 'Glossary · My Chemistry';
  book.innerHTML = `<article class="spread single"><div class="page cover">
    <p class="lesson-no">${GLOSSARY.length} key words</p><h1 class="title">Glossary</h1>
    <p>Each word is defined on the page where it is first needed. The number after a definition is that page.</p>
    <dl class="gloss">${GLOSSARY.map(c => `<div data-u="${lessonById[c.lesson].unit}" id="g-${c.id}"><dt>${esc(c.term)}</dt> <dd>${rich(c.def)}</dd> <a href="#/${c.lesson}">${c.lesson}</a></div>`).join('')}</dl>
  </div></article>`;
}

function progressPage() {
  document.title = 'My progress · My Chemistry';
  book.innerHTML = `<article class="spread single trophy-spread"><div class="page cover trophy-page"><div id="progressHost"></div></div></article>`;
  mountProgressPage(book.querySelector('#progressHost'));
}

function lesson(l) {
  document.title = `${l.id} ${l.title} · My Chemistry`;
  const practice = practiceFor(l.id), more = readMore(l.id), pilotScope = pilotScopeFor(l.id), pilot = getPilot();
  const keys = Object.entries(l.teach);
  book.innerHTML = `<article class="spread" data-u="${l.unit}">
    <section class="page left">
      <div class="runhead"><span><b>Part ${l.unitN}</b> ${esc(l.unitTitle)}</span><span>${esc(l.head)}</span></div>
      <p class="lesson-no">Lesson ${l.id}</p>
      <h1 class="title">${esc(l.title)}</h1>
      ${l.why ? `<p class="why"><b>Why it matters.</b> ${rich(l.why)}</p>` : ''}
      <div class="idea">${l.idea.map(p => `<p>${rich(p)}</p>`).join('')}</div>
      <div class="eq"><div class="sym">${rich(l.eq.sym)}</div><div class="words">${rich(l.eq.words)}</div></div>
      ${l.info ? `<h2 class="k">Rules and facts for this page</h2><ul class="info">${l.info.map(i => `<li>${rich(i)}</li>`).join('')}</ul>` : ''}
      <h2 class="k">Key words</h2>
      <dl class="keys">${keys.map(([, [t, d]]) => `<div><dt>${esc(t)}</dt> <dd>${rich(d)}</dd></div>`).join('')}</dl>
      ${l.needs.some(n => CONCEPTS[n]) ? `<h2 class="k">You will need</h2><p style="font-size:15px">${[...new Map(l.needs.filter(n => CONCEPTS[n]).map(n => [CONCEPTS[n].lesson, n])).keys()].sort((a, b) => lessonById[a].index - lessonById[b].index).map(id => `<a href="#/${id}">${id} ${esc(lessonById[id].title)}</a>`).join(' · ')}</p>` : ''}
      ${practice.length ? `<h2 class="k">More practice</h2><p class="practice">${esc(practice[0].review.title)}: ${practice.map(({ review, q }) => `<a href="#/${review.id}/q${q.n}">question ${q.n}</a>`).join(' · ')}</p>` : ''}
      ${more ? `<h2 class="k">Read more</h2><p class="practice"><a href="${more.url}" target="_blank" rel="noopener">OpenStax Chemistry 2e: ${esc(more.title)}</a> <span class="aside">(a free online textbook; opens in a new tab)</span></p>` : ''}
    </section>
    <section class="page right">
      <div class="runhead"><span>${rich(l.figure)}</span><span>${l.index + 1} of ${LESSONS.length}</span></div>
      <div id="model"></div>
      <div class="step" id="predict"><h2><i>Predict</i> Before you read on</h2><p class="q">${rich(l.predict.q)}</p>
        <div class="opts">${l.predict.opts.map((o, i) => `<button type="button" data-i="${i}">${rich(o)}</button>`).join('')}</div><div class="out" aria-live="polite"></div></div>
      <div class="step" id="worked"><h2><i>Watch</i> A worked example</h2><p class="q">${rich(stemText(l.worked.q, l.worked.layout, l.worked.data))}</p>${stemTable(l.worked.layout)}${dataTable(l.worked.data)}
        <ol class="steps">${l.worked.steps.map((s, i) => `<li${i ? ' hidden' : ''}>${rich(s)}</li>`).join('')}</ol>${l.worked.ice ? iceTable(l.worked.ice, { reveal: true }) : ''}${workTable(l.worked.layout, { reveal: true })}
        <p class="ans" hidden>${rich(l.worked.ans)}</p>${SKETCH[l.id] ? `<figure class="sketch" hidden>${SKETCH[l.id]()}</figure>` : ''}
        <p style="margin-top:8px"><button class="btn2 ghost" type="button" id="nextStep">Next step</button></p></div>
      <div class="step" id="try"><h2><i>Try</i> Your turn</h2><p class="q">${rich(stemText(l.try.q, l.try.layout, l.try.data))}</p>${stemTable(l.try.layout)}${dataTable(l.try.data)}
        ${l.try.opts ? `<div class="opts">${l.try.opts.map((o, i) => `<button type="button" data-i="${i}">${rich(o)}</button>`).join('')}</div>`
          : `<form class="tryrow"><label class="sr" for="ans">Your answer</label><input id="ans" inputmode="decimal" autocomplete="off" placeholder="your answer"><span class="unit">${esc(l.try.unit ?? '')}</span><button class="btn2" type="submit">Check</button></form>`}
        <div class="out" aria-live="polite"></div></div>
    </section></article>
    ${pilotScope ? `<div id="pilotHost" class="pilot-shell" data-u="${l.unit}"></div>` : ''}
    ${deeper(l)}
    ${turn(l.id)}`;
  if (pilotScope) mountPilotPanel(book.querySelector('#pilotHost'), { scope: pilotScope, pilot });
  wireDeeper(book.querySelector('.deep'), l);

  const stamp = () => { markDone(l.id); const t = book.querySelector('#try'); if (!t.querySelector('.stamp')) t.insertAdjacentHTML('beforeend', '<span class="stamp">DONE</span>'); };
  if (done()[l.id]) stamp();

  // the working model, or the description of the one that is planned
  const model = book.querySelector('#model');
  const planned = note => { model.innerHTML = `<div class="figure"><p class="cap">${rich(l.figure)}</p><p class="todo">${note}</p></div>`; };
  if (BUILT[l.id]) loadModel(l.id).then(
    mount => { if (model.isConnected && mount) mount(model, stamp); },   // skip if the reader has already turned the page
    () => { if (model.isConnected) planned('The working model for this page could not be loaded. Check the connection and reload the page.'); });
  // a lesson the specification gives no model (noModel: true) shows its figure description without a "planned" note
  else if (l.noModel) model.innerHTML = `<div class="figure"><p class="cap">${rich(l.figure)}</p></div>`;
  else planned('The working model for this page is planned but not built yet. The lessons in Parts 1 and 2 show what one looks like.');

  // predict, then lift the flap
  const pr = book.querySelector('#predict');
  pr.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    const i = Number(b.dataset.i), ok = i === l.predict.a;
    pr.querySelectorAll('button').forEach((x, j) => { x.disabled = true; if (j === l.predict.a) x.classList.add('right-ans'); else if (j === i) x.classList.add('wrong-ans'); });
    pr.querySelector('.out').innerHTML = `<div class="flap"><b class="verdict ${ok ? 'ok' : 'no'}">${ok ? 'Yes.' : 'Not quite.'}</b>${rich(l.explain)}</div>`;
    keepFocus(null, pr.querySelector('.out .flap'));
  }));

  // worked example, one step at a time
  const wk = book.querySelector('#worked'), nextBtn = wk.querySelector('#nextStep');
  nextBtn.addEventListener('click', () => {
    const hidden = wk.querySelector('li[hidden]');
    if (hidden) hidden.hidden = false;
    revealIce(wk, wk.querySelectorAll('ol.steps li:not([hidden])').length);
    revealRxn(wk, wk.querySelectorAll('ol.steps li:not([hidden])').length);
    if (!wk.querySelector('li[hidden]')) { wk.querySelector('.ans').hidden = false; const sk = wk.querySelector('.sketch'); if (sk) sk.hidden = false; nextBtn.parentElement.remove(); keepFocus(null, wk.querySelector('.ans')); }
  });

  // try it
  const tr = book.querySelector('#try'), out = tr.querySelector('.out');
  let misses = 0;
  const wrong = () => { misses++; out.innerHTML = `<p class="hint"><b style="color:var(--bad);font-style:normal">Not yet.</b> ${rich(l.try.hint ?? 'Look back at the worked example.')}${misses > 1 && !l.try.opts ? ` <button class="btn2 ghost" type="button" id="show" style="margin-left:6px;font-style:normal">Show the answer</button>` : ''}</p>`; out.querySelector('#show')?.addEventListener('click', () => { pilot.recordWorkingOrAnswerReveal(`${l.id}:try`, { isShowWorkingButton: false }); out.innerHTML = `<p class="ans">${esc(formatAnswer(l.try.val, l.try.sf, l.try.log))} ${esc(l.try.unit ?? '')}</p>${workTable(l.try.layout)}`; revealRxn(tr, Infinity); }); };
  if (l.try.opts) tr.querySelectorAll('.opts button').forEach(b => b.addEventListener('click', () => {
    const i = Number(b.dataset.i);
    if (i === l.try.a) { tr.querySelectorAll('.opts button').forEach(x => { x.disabled = true; }); b.classList.add('right-ans'); out.innerHTML = '<div class="flap"><b class="verdict ok">Right.</b></div>'; revealRxn(tr, Infinity); stamp(); pilot.recordAnswer(`${l.id}:try`, 'right'); keepFocus(null, out.querySelector('.flap')); }
    else { b.classList.add('wrong-ans'); b.disabled = true; wrong(); pilot.recordAnswer(`${l.id}:try`, 'wrong'); keepFocus(tr.querySelectorAll('.opts button'), out); }
  }));
  else tr.querySelector('form').addEventListener('submit', e => {
    e.preventDefault();
    const mark = checkAnswer(tr.querySelector('#ans').value, l.try);
    if (mark === 'right' || mark === 'ambiguous') { out.innerHTML = `<div class="flap"><b class="verdict ok">Right: ${esc(formatAnswer(l.try.val, l.try.sf, l.try.log))} ${esc(l.try.unit ?? '')}</b>${mark === 'ambiguous' ? `<span class="explain">${esc(ambiguousNote(tr.querySelector('#ans').value, l.try.sf))}</span>` : ''}</div>${workTable(l.try.layout)}`; revealRxn(tr, Infinity); stamp(); pilot.recordAnswer(`${l.id}:try`, mark); }
    else if (mark === 'figures') out.innerHTML = `<p class="hint"><b style="color:var(--bad);font-style:normal">Right value.</b> ${esc(figuresHint(l.try))}</p>`;
    else if (mark === 'unread') out.innerHTML = '<p class="hint"><b style="color:var(--bad);font-style:normal">Type a number.</b> For example 0.375, 1,250, 1/2 or 6.02 × 10^23, with or without its unit.</p>';
    else { wrong(); pilot.recordAnswer(`${l.id}:try`, 'wrong'); }
  });
}

const here = () => decodeURIComponent(location.hash.replace(/^#\/?/, ''));
function route(e) {
  const [id, sub] = here().split('/');
  if (lessonById[id]) lesson(lessonById[id]); else if (reviewById[id]) reviewPage(book, reviewById[id], sub, turn(id)); else if (id === 'glossary') glossary(); else if (id === 'progress') progressPage(); else cover();
  if (!reviewById[id] || !sub) window.scrollTo(0, 0);
  // after following a link inside the book, move focus to the new page's heading, so keyboard and screen-reader users
  // start at the top of the new page (and hear its name) instead of being left on the page body
  if (e && !(reviewById[id] && sub)) { const h = book.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
}
addEventListener('hashchange', route);
addEventListener('keydown', e => {
  // arrow keys turn the page, except in a control or in a region that scrolls sideways (src/math.js, mark()), where
  // they keep their native meaning
  if (e.target.closest('input, button, a, select, textarea, [data-scrollable]') || e.metaKey || e.ctrlKey || e.altKey) return;
  const i = PAGES.indexOf(here().split('/')[0]);
  if (e.key === 'ArrowRight') location.hash = i < 0 ? '#/' + PAGES[0] : PAGES[i + 1] ? '#/' + PAGES[i + 1] : '#/glossary';
  if (e.key === 'ArrowLeft' && i >= 0) location.hash = i ? '#/' + PAGES[i - 1] : '#/';
});
route();
