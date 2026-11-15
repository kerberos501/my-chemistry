import { UNITS, LESSONS, lessonById, CONCEPTS, EXAMS, PRIOR, OUTSIDE } from './data/index.js';
import { MODELS } from './models.js';
import { esc, store } from './ui.js';

const main = document.getElementById('main');
const link = id => `<a href="index.html#/${id}">${id}</a>`;

const progression = UNITS.map(u => `<h3 data-u="${u.id}" id="prog-${u.id}">Part ${u.n}. ${esc(u.title)} <span class="tag">${esc(EXAMS.find(e => e.unit === u.id).title)}</span></h3>
  <div class="scroll" data-u="${u.id}"><table><thead><tr><th>Lesson</th><th>Idea</th><th>New key concepts</th><th>Builds on</th></tr></thead><tbody>
  ${u.lessons.map(l0 => { const l = lessonById[l0.id];
    const from = [...new Set(l.needs.filter(n => CONCEPTS[n]).map(n => CONCEPTS[n].lesson))].sort((a, b) => lessonById[a].index - lessonById[b].index);
    const prior = l.needs.filter(n => PRIOR[n]);
    return `<tr><td class="n">${link(l.id)}</td><td><b>${esc(l.title)}</b><br>${esc(l.head)}</td><td>${Object.values(l.teach).map(t => esc(t[0])).join('; ')}</td>
      <td>${from.map(link).join(', ') || '—'}${prior.length ? `<br><i>prior: ${prior.map(esc).join(', ')}</i>` : ''}</td></tr>`; }).join('')}
  </tbody></table></div>`).join('');

const notes = UNITS.map(u => `<h2 data-u="${u.id}" id="notes-${u.id}" style="color:var(--part)">Part ${u.n}. ${esc(u.title)}</h2>
  ${u.lessons.map(l0 => { const l = lessonById[l0.id]; return `<section class="note" data-u="${u.id}" id="n-${l.id}">
    <div class="head"><h3>${l.id} ${esc(l.title)}</h3><span>${esc(l.head)}</span><a href="index.html#/${l.id}">open the page</a></div>
    <h4>Objectives</h4><ul>${l.obj.map(o => `<li>${esc(o)}</li>`).join('')}</ul>
    <h4>Common errors</h4><ul>${l.traps.map(o => `<li>${esc(o)}</li>`).join('')}</ul>
    <h4>Questions to ask</h4><ul>${l.ask.map(o => `<li>${esc(o)}</li>`).join('')}</ul>
    <h4>The model</h4><p>${esc(l.figure)}.${MODELS[l.id] ? ' Built.' : ' Planned.'}</p>
  </section>`; }).join('')}`).join('');

main.innerHTML = `
  <h1>Teachers’ notes</h1>
  <p>My Chemistry is a book of ${LESSONS.length} lessons in four parts. Each lesson is one spread. The left page carries the idea, the key equation, any rules to keep, and the key words. The right page runs predict, explain, a worked example revealed a step at a time, and a question to try that earns a stamp.</p>
  <p>The order of the lessons was worked out from the concepts each topic depends on: every concept is taught in the lesson where it is first needed, and every lesson lists what it builds on.</p>
  <div class="stats"><div><b>${LESSONS.length}</b>lessons</div><div><b>${Object.keys(CONCEPTS).length}</b>key concepts</div></div>
  <nav class="toc" aria-label="On this page"><a href="#progression">Progression</a><a href="#prior">Assumed knowledge</a><a href="#outside">Not in this course</a>${UNITS.map(u => `<a href="#notes-${u.id}">Part ${u.n} notes</a>`).join('')}</nav>

  <h2 id="progression">Progression</h2>
  <p>Read each row as: this lesson introduces these concepts and depends on those earlier lessons.</p>
  ${progression}

  <h2 id="prior">Assumed knowledge</h2>
  <p>The book teaches its own chemistry from the first page. It assumes this mathematics:</p>
  <ul>${Object.values(PRIOR).map(p => `<li>${esc(p)}</li>`).join('')}</ul>
  <p>Natural logarithms are not assumed: lesson 4.5 introduces them where they are first used.</p>

  <h2 id="outside">Not in this course</h2>
  <p>This course does not cover the topics below, so the book does not teach them. They are part of a full AP® Chemistry course, and a class taking the AP® Chemistry Exam will need them from elsewhere.</p>
  <div class="scroll"><table><thead><tr><th>Topic</th><th>AP® Chemistry unit</th><th>Note</th></tr></thead><tbody>${OUTSIDE.map(o => `<tr><td>${esc(o.topic)}</td><td class="n">${esc(o.ap)}</td><td>${esc(o.note ?? '')}</td></tr>`).join('')}</tbody></table></div>

  ${notes}`;

document.getElementById('printBtn').addEventListener('click', () => print());
const pb = document.getElementById('projBtn');
const setProj = on => { document.documentElement.classList.toggle('projector', on); pb.setAttribute('aria-pressed', String(on)); };
setProj(store.get('projector') === 1);
pb.addEventListener('click', () => { const on = !document.documentElement.classList.contains('projector'); setProj(on); store.set('projector', on ? 1 : 0); });
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
