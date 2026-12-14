// A review page: practice questions for one exam. Answer first, then show the working a step at a time.
import { lessonById } from './data/index.js';
import { esc, rich, store, keepFocus } from './ui.js';
import { lewis } from './model-u3a.js';
import { revealRxn, stemText, stemTable, workTable, dataTable, givenText } from './rxn-table.js';   // already loaded with the book (through src/sketches.js)
import { getPilot, mountPilotPanel, pilotScopeFor } from './achievements-pilot.js';

const readSigned = text => { const s = String(text).trim().replace(/[−–]/g, '-').replace(/^\+/, ''); return /^-?\d+$/.test(s) ? Number(s) : NaN; };

/** A photoelectron spectrum, drawn from its peaks: [binding energy in MJ/mol, number of electrons]. Energy runs high to low on a logarithmic axis.
 *  schematic: true (A9.29) draws the peaks in order, evenly spaced, on an axis with no graduations; their energies are null. */
function spectrum({ peaks, numbered, unit, schematic }, n) {
  const es = peaks.map(p => p[0]), hi = schematic ? 0 : Math.ceil(Math.log10(Math.max(...es)) + 0.15), lo = schematic ? 0 : Math.floor(Math.log10(Math.min(...es)) - 0.15), top = Math.max(...peaks.map(p => p[1])) + unit;
  const X = schematic ? i => 70 + (i + 0.5) / peaks.length * 400 : e => 70 + (hi - Math.log10(e)) / (hi - lo) * 400, Y = h => 150 - h / top * 124;
  let g = '';
  for (let h = unit; h <= top; h += unit) g += `<path d="M70 ${Y(h)}h400" stroke="currentColor" stroke-width="0.7" stroke-dasharray="4 4" opacity="0.5"/>`;
  if (!schematic) for (let d = hi; d >= lo; d--) g += `<path d="M${X(10 ** d)} 150v5" stroke="currentColor"/><text x="${X(10 ** d)}" y="168" text-anchor="middle" font-size="11.5">${d >= 0 ? (10 ** d).toLocaleString('en') : 10 ** d}</text>`;
  peaks.forEach(([e, h], i) => { const x = schematic ? X(i) : X(e), y = Y(h); g += `<path d="M${x - 9} 150C${x - 3} 150 ${x - 2.5} ${y} ${x} ${y}C${x + 2.5} ${y} ${x + 3} 150 ${x + 9} 150" fill="color-mix(in srgb, var(--part) 30%, transparent)" stroke="var(--part)" stroke-width="1.6"/>${numbered ? `<text x="${x}" y="${y - 6}" text-anchor="middle" font-size="12" font-weight="650">Peak ${i + 1}</text>` : ''}`; });
  return `<figure class="pes"><svg viewBox="0 0 520 196" role="img" aria-labelledby="pes${n}"><title id="pes${n}">A photoelectron spectrum with ${peaks.length} peaks. From high binding energy to low, their relative heights are ${peaks.map(p => p[1] / unit).join(', ')}.</title><g fill="currentColor" font-family="inherit" font-size="13">
    <path d="M70 20V150H474" fill="none" stroke="currentColor" stroke-width="1.4"/>${g}<text x="270" y="190" text-anchor="middle" font-size="12">${schematic ? 'binding energy, highest on the left (schematic, not to scale)' : 'binding energy (MJ/mol), highest on the left'}</text><text transform="translate(26 86) rotate(-90)" text-anchor="middle" font-size="12">relative number</text><text transform="translate(42 86) rotate(-90)" text-anchor="middle" font-size="12">of electrons</text></g></svg></figure>`;
}

/** A line graph for a review question, with the same numbers in a data table, so that the question can be answered
 *  without seeing the picture.
 *    plot = { caption: text, x: axis label, y: axis label, t: [x values, ascending],
 *             series: [{ name: plain text (e.g. 'N₂O₄'), values: [one y per t] }], marks?: [{ at: an x value, label }],
 *             sf?: significant figures for the values in the table (default 3, so 0.3 is shown as 0.300) }
 *  Lines are told apart by dash pattern and an end label, not by colour alone. Tested in test/review-figure.test.mjs. */
export function plotFigure(plot, n) {
  const { t, series } = plot, xs = [Math.min(...t), Math.max(...t)], top = niceTop(Math.max(...series.flatMap(s => s.values)));
  const X = v => 70 + (v - xs[0]) / (xs[1] - xs[0]) * 380, Y = v => 160 - v / top * 136;
  const dashes = ['', '7 4', '2 3', '10 3 2 3'];
  let g = '';
  for (let k = 0; k <= 4; k++) { const v = top * k / 4; g += `<path d="M70 ${Y(v).toFixed(1)}h380" stroke="currentColor" stroke-width="0.6" opacity="0.35"/><text x="64" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end" font-size="11.5">${fmt(v)}</text>`; }
  for (const v of t) g += `<path d="M${X(v).toFixed(1)} 160v5" stroke="currentColor"/><text x="${X(v).toFixed(1)}" y="178" text-anchor="middle" font-size="11.5">${fmt(v)}</text>`;
  for (const mk of plot.marks ?? []) g += `<path d="M${X(mk.at).toFixed(1)} 18V160" stroke="currentColor" stroke-dasharray="3 3"/><text x="${(X(mk.at) + 4).toFixed(1)}" y="16" font-size="11.5">${esc(mk.label)}</text>`;
  series.forEach((s, i) => {
    g += `<path d="M${s.values.map((v, j) => `${X(t[j]).toFixed(1)} ${Y(v).toFixed(1)}`).join('L')}" fill="none" stroke="${i ? 'currentColor' : 'var(--part)'}" stroke-width="2"${dashes[i % 4] ? ` stroke-dasharray="${dashes[i % 4]}"` : ''}/>`;
    g += `<text x="456" y="${(Y(s.values.at(-1)) + 4).toFixed(1)}" font-size="12" font-weight="650">${esc(s.name)}</text>`;
  });
  const desc = `A line graph of ${plot.y} against ${plot.x}, showing ${series.map(s => s.name).join(', ')}${(plot.marks ?? []).length ? `, with ${plot.marks.map(mk => `“${mk.label}” marked at ${fmt(mk.at)} on the ${plot.x} axis`).join(' and ')}` : ''}. The same values are in the table below.`;
  const val = v => (v === 0 ? '0' : v.toPrecision(plot.sf ?? 3));
  const table = `<div class="scroll"><table class="mx-tab rplot-data"><caption>Data for the graph (${esc(plot.y)})</caption><thead><tr><th scope="col">${esc(plot.x)}</th>${series.map(s => `<th scope="col">${esc(s.name)}</th>`).join('')}</tr></thead><tbody>${t.map((v, j) => `<tr><th scope="row">${fmt(v)}</th>${series.map(s => `<td>${val(s.values[j])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  return `<figure class="rplot"><svg viewBox="0 0 520 196" role="img" aria-labelledby="plot${n}"><title id="plot${n}">${esc(desc)}</title><g fill="currentColor" font-family="inherit" font-size="13">
    <path d="M70 18V160H452" fill="none" stroke="currentColor" stroke-width="1.4"/>${g}<text x="260" y="194" text-anchor="middle" font-size="12">${esc(plot.x)}</text><text transform="translate(16 90) rotate(-90)" text-anchor="middle" font-size="12">${esc(plot.y)}</text></g></svg>
    ${table}<figcaption>${esc(plot.caption)}</figcaption></figure>`;
}
/** Lewis structures for a review question, side by side, drawn with the lesson 3.x renderer (src/model-u3a.js).
 *    lewis = { caption: text, desc: a full text description of every structure (read instead of the picture),
 *              h: height of the drawing, cy: height of the atoms' centre line, itemW?: width given to each structure,
 *              items: [{ label, atoms: [{ el, x, y }], bonds: [[i, j, order]], lp: [lone pairs per atom], fc?: [labels], charge }] }
 *  The structures are data, so test files can check every electron count, octet and formal charge. */
export function lewisFigure(fig, n) {
  // itemW: the drawing width each structure needs, so a small figure is not shrunk to fit a 520-unit box on a phone
  const w = fig.itemW ?? 520 / fig.items.length, W = w * fig.items.length;
  const body = fig.items.map((s, i) => lewis(s, w * (i + 0.5), fig.cy, s.fc) + `<text x="${(w * (i + 0.5)).toFixed(1)}" y="${fig.h - 8}" text-anchor="middle" font-size="12.5" font-weight="650">${esc(s.label)}</text>`).join('');
  return `<figure class="rlewis"><svg viewBox="0 0 ${W} ${fig.h}" style="max-width:${W * 1.25}px" role="img" aria-labelledby="lw${n}"><title id="lw${n}">${esc(fig.desc)}</title><g fill="currentColor" font-family="inherit" font-size="13">${body}</g></svg><figcaption>${esc(fig.caption)}</figcaption></figure>`;
}
/** The top of a graph's value axis: a round number at or just above the largest value. */
function niceTop(v) { const p = 10 ** Math.floor(Math.log10(v)), m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; }
/** Numbers on a graph and in its table: as given, without floating-point noise. */
const fmt = v => String(Number(v.toPrecision(6)));

export function reviewPage(book, r, focus, nav) {
  document.title = `${r.title} · My Chemistry`;
  // Scores are stored under a versioned key. The version goes up whenever review questions are replaced, so scores
  // saved for earlier questions are dropped rather than shown against new questions with the same number.
  const key = 'rev4:' + r.id;   // rev4: Review 2 Q5 replaced (A9.8.2)
  try { for (const old of ['rev:', 'rev2:', 'rev3:']) localStorage.removeItem('em:' + old + r.id); } catch { /* storage blocked */ }
  let first = store.get(key) ?? {};   // question number → 1 if right at the first attempt, 0 if not
  const tag = n => (first[n] === 1 ? '<span class="tag fill">right first time</span>' : first[n] === 0 ? '<span class="tag">tried before</span>' : '');
  // A scored question (id q1, q2, …) or, for an optional unscored problem from r.extra, id c1, c2, …: shown and answered the
  // same way, but never recorded, so it changes neither the score nor its denominator.
  const link = id => `<a href="#/${id}">Lesson ${id}: ${esc(lessonById[id].title)}</a>`;
  const card = (q, opt = false) => `<section class="step rq${opt ? ' rq-opt' : ''}" id="${opt ? 'c' : 'q'}${q.n}" data-n="${q.n}">
      <div class="meta"><b>${opt ? `Optional problem C${q.n}` : `Question ${q.n}`}</b><span>about ${q.min} min${opt ? ', not scored' : ''}</span>${q.ext ? '<span class="tag ext">College extension</span>' : ''}${[q.lesson, ...(q.also ?? [])].map(link).join('')}${opt ? '' : `<span class="was">${tag(q.n)}</span>`}</div>
      <p class="q">${rich(stemText(q.q, q.layout, q.data))}</p>${stemTable(q.layout)}${q.data?.in === 'q' ? dataTable(q.data) : ''}${q.rxn ? `<p class="rxn">${rich(q.rxn)}</p>` : ''}${givenText(q.given, q.data) ? `<p class="given">${rich(givenText(q.given, q.data))}</p>` : ''}${q.data?.in === 'given' ? dataTable(q.data) : ''}${q.pes ? spectrum(q.pes, q.n) : ''}${q.plot ? plotFigure(q.plot, (opt ? 'c' : '') + q.n) : ''}${q.lewis ? lewisFigure(q.lewis, (opt ? 'c' : '') + q.n) : ''}
      ${q.opts ? `<div class="opts">${q.opts.map((o, i) => `<button type="button" data-i="${i}"><b>${'ABCDE'[i]}.</b> ${rich(o)}</button>`).join('')}</div>`
        : `<form class="parts">${q.parts.map(([label], i) => `<label><input data-p="${i}" inputmode="text" autocomplete="off" aria-label="Oxidation number of ${esc(label)}" placeholder="e.g. +2"><span>${'abcde'[i]}. ${esc(label)}</span></label>`).join('')}<div><button class="btn2" type="submit">Check</button></div></form>`}
      <div class="out" aria-live="polite"></div>
      <ol class="steps" hidden>${q.steps.map(s => `<li hidden>${rich(s)}</li>`).join('')}</ol>${q.layout && q.layout.kind !== 'mech' ? `<div class="rx-wrap" hidden>${workTable(q.layout, { reveal: true })}</div>` : ''}<p class="key" hidden>Key idea: ${rich(q.key)}</p>
      <div class="acts"><button class="btn2 ghost" type="button" data-show>Show the working</button></div>
    </section>`;
  const pilot = getPilot(), pilotScope = pilotScopeFor(r.id);
  book.innerHTML = `<article class="spread single" data-u="${r.unit}"><div class="page cover">
      <p class="lesson-no">Review · ${r.questions.length} questions</p>
      <div class="rev-head"><h1 class="title" style="margin-bottom:0">${esc(r.title)}</h1><span class="score" id="score" aria-live="polite"></span></div>
      <p style="max-width:44em">${esc(r.sub.replace(/\.$/, ''))}. Answer each question first, then show the working one step at a time. Every question links back to the lesson that teaches it. Your score is remembered on this device only.</p>
      <p style="margin-top:10px"><button class="btn2 ghost sm" type="button" id="again">Clear my answers and start again</button></p>
      ${pilotScope ? '<div id="pilotHost"></div>' : ''}
      <div class="rev-list">${r.questions.map(q => card(q)).join('')}</div>
      ${r.extra ? `<section class="rev-extra" aria-labelledby="extra-h"><h2 class="k" id="extra-h">${esc(r.extra.title)}</h2><p style="max-width:44em">${esc(r.extra.note)}</p>
      <div class="rev-list">${r.extra.questions.map(q => card(q, true)).join('')}</div></section>` : ''}
    </div></article>${nav}`;
  if (pilotScope) mountPilotPanel(book.querySelector('#pilotHost'), { scope: pilotScope, pilot });

  const score = () => { const v = Object.values(first); book.querySelector('#score').textContent = v.length ? `${v.filter(Boolean).length} right first time, ${v.length} of ${r.questions.length} tried` : ''; };
  const recordScored = (n, ok) => { if (first[n] === undefined) { first[n] = ok ? 1 : 0; store.set(key, first); score(); } };
  book.querySelector('#again').addEventListener('click', () => { store.set(key, {}); reviewPage(book, r, null, nav); window.scrollTo(0, 0); });

  for (const [q, opt] of [...r.questions.map(q => [q, false]), ...(r.extra?.questions ?? []).map(q => [q, true])]) {
    const el = book.querySelector((opt ? '#c' : '#q') + q.n), out = el.querySelector('.out'), show = el.querySelector('[data-show]');
    const record = opt ? () => {} : recordScored;   // optional problems are never scored
    const finish = () => {   // the working is fully shown: mark the answer and close the question
      el.querySelectorAll('.opts button').forEach((b, i) => { b.disabled = true; if (i === q.a) b.classList.add('right-ans'); });
      el.querySelectorAll('.parts input').forEach((inp, i) => { if (inp.value.trim() === '') inp.value = (q.parts[i][1] > 0 ? '+' : '') + String(q.parts[i][1]).replace('-', '−'); inp.disabled = true; });
      el.querySelector('.key').hidden = false; revealRxn(el, Infinity); show.parentElement.remove(); keepFocus(null, el.querySelector('.key'));
    };
    show.addEventListener('click', () => {
      if (!opt) pilot.recordWorkingOrAnswerReveal(`${r.id}:q${q.n}`, { isShowWorkingButton: true });
      record(q.n, false);
      el.querySelector('.steps').hidden = false;
      const next = el.querySelector('.steps li[hidden]');
      if (next) next.hidden = false;
      revealRxn(el, el.querySelectorAll('.steps li:not([hidden])').length);
      const wrap = el.querySelector('.rx-wrap'); if (wrap) wrap.hidden = !wrap.querySelector('tbody tr:not([hidden])');   // the table appears with its first row
      if (el.querySelector('.steps li[hidden]')) show.textContent = 'Next step'; else finish();
    });
    el.querySelectorAll('.opts button').forEach(b => b.addEventListener('click', () => {
      const ok = Number(b.dataset.i) === q.a;
      if (!opt) pilot.recordAnswer(`${r.id}:q${q.n}`, ok ? 'right' : 'wrong');
      record(q.n, ok);
      if (ok) { el.querySelectorAll('.opts button').forEach(x => { x.disabled = true; }); b.classList.add('right-ans'); revealRxn(el, Infinity); out.innerHTML = '<div class="flap"><b class="verdict ok">Right.</b>Show the working to check your method.</div>'; }
      else { b.classList.add('wrong-ans'); b.disabled = true; out.innerHTML = '<p class="hint"><b style="color:var(--bad);font-style:normal">Not yet.</b> Try another, or show the working.</p>'; }
      keepFocus(ok ? null : el.querySelectorAll('.opts button'), out.firstElementChild ?? out);
    }));
    el.querySelector('.parts')?.addEventListener('submit', e => {
      e.preventDefault();
      let right = 0;
      el.querySelectorAll('.parts input').forEach((inp, i) => { const ok = readSigned(inp.value) === q.parts[i][1]; right += ok; inp.classList.toggle('right-ans', ok); inp.classList.toggle('wrong-ans', !ok); });
      record(q.n, right === q.parts.length);
      out.innerHTML = right === q.parts.length ? '<div class="flap"><b class="verdict ok">All five right.</b>Show the working to check your method.</div>' : `<p class="hint"><b style="color:var(--bad);font-style:normal">${right} of ${q.parts.length} right.</b> Fix the ones outlined in red, or show the working.</p>`;
    });
  }
  score();
  if (focus) book.querySelector('#' + CSS.escape(focus))?.scrollIntoView();
}
