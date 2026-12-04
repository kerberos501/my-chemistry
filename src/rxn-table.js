// Aligned multi-line chemistry and algebra as real, accessible HTML tables (Phase A8): Hess's-law and other
// thermochemical sequences with each ΔH (or ΔG°) on the same row as its equation, elementary-step mechanisms with the
// kinetic label beside its own step, and short algebraic derivations with the equals signs aligned. Opt-in: a lesson,
// example, Try or review question that has no `layout` object renders exactly as before. (The field is `layout` because
// review questions already use `rxn` for a reaction line.)
//
//   layout = { kind: 'thermo' | 'mech' | 'algebra', caption: text,
//           quantity?: 'ΔH' | 'ΔG°' (thermo), unit?: 'kJ' | 'kJ/mol' (thermo),
//           mech only: inline?, stand?, marksAt?, roles?, noteHead? (the note column's heading, 'Step speed' by default),
//           rows: [ thermo: { label, L, R, value, cancel?: [term…], sum?: true, step? }
//                   mech:   { label, L, arrow: '→' | '⇌', R, note?, cancel?: [term…], sum?: true }
//                   algebra: { label?, lhs, rhs, note?, step? } ] }
//
// L and R are written as in the lesson text ('2 CO(g) + O₂(g)'); terms are split on ' + '. A term listed in `cancel`
// is struck through and followed by visually hidden text saying it cancels, so the cancellation does not depend on the
// strike-through alone. A row with `sum` is the overall reaction, set off by a rule, with the total on its own row.
// A row with `step` appears when the working reaches that step (1 = with the first step), like the ICE tables; without
// `reveal`, every row is shown (for printing and for the docs).
//
// A mechanism (kind 'mech') is the given information of its question, so it is shown under the question (stemTable),
// and `inline`, the exact text of the steps inside the question, is replaced on screen by `stand` (stemText); the data
// and the docs keep the full sentence. What would answer the question, the struck-through cancellations, the overall
// row and `roles` (which species is the catalyst or the intermediate), stays hidden until the student has responded:
// in a worked example when the working reaches step `marksAt`, in a question once it is answered (revealRxn with
// Infinity). A mechanism's kinetic labels (slow, fast, fast pre-equilibrium) are given information and always shown.
//
// On a narrow screen the table keeps its rows whole and scrolls sideways inside its `.scroll` wrapper, which the page
// makes a labelled tab stop when it overflows: an equation is never separated from its ΔH.
import { esc, rich } from './ui.js';

const KINDS = ['thermo', 'mech', 'algebra'];

/** One side of an equation, with cancelled terms struck through and announced. Each listed term strikes one occurrence
 *  on this side, so in 'NO₂ + NO₂' a single listed 'NO₂' strikes only the first. */
function side(text, cancel = []) {
  const left = [...cancel];
  return String(text).split(' + ').map(t => {
    const term = t.trim(), k = left.indexOf(term);
    if (k < 0) return rich(term);
    left.splice(k, 1);
    return `<s class="rx-cancel">${rich(term)}</s><span class="sr"> (cancels)</span>`;
  }).join(' + ');
}

/** The HTML for an aligned table. `reveal`: hide rows whose step has not been reached yet (the first step is shown). */
export function rxnTable(rx, { reveal = false, marks = true } = {}) {
  const q = rx.quantity ?? 'ΔH', notes = rx.kind === 'thermo' || rx.rows.some(r => r.note);
  const head = rx.kind === 'algebra'
    ? `<tr><td class="rx-corner"></td><th scope="col" class="rx-l">Quantity</th><td class="rx-op" aria-hidden="true"></td><th scope="col">Equals</th>${notes ? '<th scope="col" class="rx-note">Why</th>' : ''}</tr>`
    : `<tr><td class="rx-corner"></td><th scope="col">Reactants</th><td class="rx-op" aria-hidden="true"></td><th scope="col">Products</th>${notes ? `<th scope="col" class="${rx.kind === 'thermo' ? 'rx-val' : 'rx-note'}">${rx.kind === 'thermo' ? rich(q) : rich(rx.noteHead ?? 'Step speed')}</th>` : ''}</tr>`;
  let prev = '';   // a continuation row of a derivation repeats its quantity in visually hidden text
  const body = rx.rows.map(r => {
    const hide = reveal && r.step > 1, attrs = `${r.step ? ` data-step="${r.step}"` : ''}${hide ? ' hidden' : ''}${r.sum ? ' class="rx-sum"' : ''}`;
    if (rx.kind === 'algebra') return `<tr${attrs}${r.lhs ? '' : ' class="rx-cont"'}><th scope="row">${rich(r.label ?? '')}</th><td class="rx-l">${r.lhs ? rich(prev = r.lhs) : `<span class="sr">${rich(prev)}</span>`}</td><td class="rx-op">=</td><td class="rx-r">${rich(r.rhs)}</td>${notes ? `<td class="rx-note">${rich(r.note ?? '')}</td>` : ''}</tr>`;
    const arrow = rx.kind === 'mech' ? r.arrow : '→';
    const last = rx.kind === 'thermo' ? `<td class="rx-val"><span class="sr">${rich(q)} = </span>${rich(`${r.value} ${rx.unit ?? ''}`.trim())}</td>` : notes ? `<td class="rx-note">${rich(r.note ?? '')}</td>` : '';
    return `<tr${attrs}><th scope="row">${rich(r.label)}</th><td class="rx-l">${side(r.L, r.cancel)}</td><td class="rx-op">${arrow}</td><td class="rx-r">${side(r.R, r.cancel)}</td>${last}</tr>`;
  }).join('');
  const cols = notes ? 5 : 4, roles = rx.roles ? `<tfoot><tr class="rx-roles"><td colspan="${cols}">${rich(rx.roles)}</td></tr></tfoot>` : '';
  const unmarked = marks ? '' : ` rx-unmarked" data-marks="${rx.marksAt ?? 'answer'}`;
  return `<div class="scroll rx"><table class="rx-table rx-${esc(rx.kind)}${rx.given ? ' rx-given' : ''}${unmarked}"><caption>${rich(rx.caption)}</caption><thead>${head}</thead><tbody>${body}</tbody>${roles}</table></div>`;
}

/** The question as shown on screen: a mechanism's inline steps replaced by a pointer to the table under it, and the
 *  listing of given data (`data` with `in: 'q'`) replaced by a pointer to the data table. */
export function stemText(q, rx, data) {
  let s = rx?.kind === 'mech' && rx.inline && q.includes(rx.inline) ? q.replace(rx.inline, rx.stand ?? 'the steps in the table below') : q;
  if (data?.in === 'q' && data.inline && s.includes(data.inline)) s = s.replace(data.inline, data.stand ?? '');
  return s;
}
/** The aligned mechanism under a question (marks hidden until the response), or '' for any other layout. */
export function stemTable(rx) { return rx?.kind === 'mech' ? rxnTable(rx, { marks: false }) : ''; }

// Given data (Phase A9.4). Reference values supplied with a question (several ΔfG°, S° or bond-enthalpy values, a list of
// pKa values, the results of a series of experiments) are shown as a table instead of a run of prose. The question's own
// text is kept unchanged in the data and the docs; on screen, `inline` (the exact listing, in the stem `q` or in the
// `given` line) is replaced by `stand` (a pointer to the table, or nothing), so each value is shown once. The table only
// repeats what the question gives, never anything from the working: its numbers are the numbers of `inline`, in order
// (test/given-data-a94.test.mjs).
//   data = { kind: 'data', in: 'q' | 'given', inline, stand, caption, head: [column…], rows: [[row header, value…]…] }
//   data = { kind: 'thermo', given: true, in, inline, stand, caption, quantity, unit, rows: [{ label, L, R, value }…] }
//          given reactions: the columns of the working's Hess's-law table (label, reactants, arrow, products, ΔH),
//          without a sum row.

/** A question's given line as shown on screen ('' when the data table replaces all of it). */
export function givenText(given, data) {
  if (typeof given !== 'string') return '';
  return (data?.in === 'given' && data.inline && given.includes(data.inline) ? given.replace(data.inline, data.stand ?? '') : given).trim();
}

/** The table of given data, or ''. A column whose every cell starts with a number is right-aligned. */
export function dataTable(d) {
  if (!d) return '';
  if (d.kind === 'thermo') return rxnTable(d);
  const num = d.head.map((_, j) => j > 0 && d.rows.every(r => /^[−+]?\d/.test(String(r[j]).trim())));
  const cls = j => (num[j] ? ' class="rx-val"' : '');
  const head = `<tr>${d.head.map((h, j) => `<th scope="col"${cls(j)}>${rich(h)}</th>`).join('')}</tr>`;
  const body = d.rows.map(r => `<tr><th scope="row">${rich(r[0])}</th>${r.slice(1).map((v, j) => `<td${cls(j + 1)}>${rich(v)}</td>`).join('')}</tr>`).join('');
  return `<div class="scroll rx"><table class="rx-table rx-data"><caption>${rich(d.caption)}</caption><thead>${head}</thead><tbody>${body}</tbody></table></div>`;
}

/** Problems with a question's given-data object, as messages (empty if it is well formed). */
export function dataProblems(d, where, q, given) {
  const p = [], text = s => typeof s === 'string' && s.trim() !== '';
  if (!d || typeof d !== 'object') return [`${where}: data must be an object`];
  const host = d.in === 'q' ? q : d.in === 'given' ? given : undefined;
  if (typeof host !== 'string') p.push(`${where}: data.in must be 'q' or 'given' (and that field must exist)`);
  else if (!text(d.inline) || host.split(d.inline).length !== 2) p.push(`${where}: data.inline must be text found exactly once in the question's ${d.in}`);
  if (typeof d.stand !== 'string' || (d.in === 'q' && !text(d.stand))) p.push(`${where}: data.stand replaces inline and must be text (it may be empty only for a given line)`);
  if (!text(d.caption)) p.push(`${where}: the data table needs a caption`);
  if (d.kind === 'thermo') {
    if (d.given !== true) p.push(`${where}: a thermochemical data table is given reactions (given: true)`);
    p.push(...rxnProblems(d, 1, where));
  } else if (d.kind === 'data') {
    if (!Array.isArray(d.head) || d.head.length < 2 || !d.head.every(text)) p.push(`${where}: data.head needs at least two column headings`);
    if (!Array.isArray(d.rows) || d.rows.length < 2) p.push(`${where}: data.rows needs at least two rows (one or two numbers stay in the prose)`);
    else d.rows.forEach((r, i) => { if (!Array.isArray(r) || r.length !== d.head?.length || !r.every(c => text(String(c)))) p.push(`${where} data row ${i + 1}: needs one non-empty cell per column`); });
  } else p.push(`${where}: data.kind must be 'data' or 'thermo'`);
  return p;
}
/** A thermochemical or algebraic layout, shown with the working (a mechanism is shown under the question instead). */
export function workTable(rx, opts) { return rx && rx.kind !== 'mech' ? rxnTable(rx, opts) : ''; }

/** Shows every row whose step is at most `shown` (the number of steps now visible) inside `root`. */
export function revealRxn(root, shown) {
  root?.querySelectorAll('.rx-table tr[data-step]').forEach(r => { if (Number(r.dataset.step) <= shown) r.hidden = false; });
  root?.querySelectorAll('.rx-table.rx-unmarked').forEach(t => { if (shown === Infinity || Number(t.dataset.marks) <= shown) { t.classList.remove('rx-unmarked'); delete t.dataset.marks; } });
}

/** The table as plain lines, one row per line (for the docs and for tests). */
export function rxnText(rx) {
  const q = rx.quantity ?? 'ΔH';
  return [...rx.rows.map(r => (rx.kind === 'algebra' ? `${r.label ? r.label + ': ' : ''}${r.lhs ? `${r.lhs} ` : '  '}= ${r.rhs}${r.note ? ` (${r.note})` : ''}`
    : `${r.label}: ${r.L} ${rx.kind === 'mech' ? r.arrow : '→'} ${r.R}${rx.kind === 'thermo' ? `   ${q} = ${r.value} ${rx.unit ?? ''}`.trimEnd() : r.note ? `   (${r.note})` : ''}`)), ...(rx.roles ? [rx.roles] : [])].join('\n');
}

/** Problems with a layout object, as messages (empty if it is well formed). `steps` is the number of steps it goes with;
 *  `q`, the question it belongs to (a mechanism's `inline` must be in it exactly once). */
export function rxnProblems(rx, steps, where, q) {
  const p = [], text = s => typeof s === 'string' && s.trim() !== '';
  if (!rx || typeof rx !== 'object') return [`${where}: layout must be an object`];
  if (!KINDS.includes(rx.kind)) p.push(`${where}: layout.kind must be one of ${KINDS.join(', ')}`);
  if (!text(rx.caption)) p.push(`${where}: the table needs a caption`);
  if (!Array.isArray(rx.rows) || !rx.rows.length) return [...p, `${where}: layout.rows must be a non-empty list`];
  rx.rows.forEach((r, i) => {
    const at = `${where} row ${i + 1}`;
    if (rx.kind === 'algebra') { if (!text(r.rhs) || (r.lhs !== '' && !text(r.lhs)) || (i === 0 && !text(r.lhs))) p.push(`${at}: needs rhs, and lhs (left empty only to continue the row above)`); }
    else {
      if (!text(r.label) || !text(r.L) || !text(r.R)) p.push(`${at}: needs label, L and R`);
      if (rx.kind === 'thermo' && !text(String(r.value ?? ''))) p.push(`${at}: needs its ${rx.quantity ?? 'ΔH'} value on the same row`);
      if (rx.kind === 'mech' && !['→', '⇌'].includes(r.arrow)) p.push(`${at}: arrow must be → or ⇌`);
      for (const t of r.cancel ?? []) if (![...String(r.L).split(' + '), ...String(r.R).split(' + ')].map(x => x.trim()).includes(t)) p.push(`${at}: cancels “${t}”, which is not a term of the row`);
    }
    if (r.step !== undefined && (!Number.isInteger(r.step) || r.step < 1 || r.step > steps)) p.push(`${at}: step must be a whole number from 1 to ${steps}`);
  });
  if (rx.given) {   // given reactions (Phase A9.4): data under the question, nothing from the working
    if (rx.kind !== 'thermo') p.push(`${where}: only a thermochemical table can be given reactions`);
    if (rx.rows.some(r => r.sum || r.cancel || r.step !== undefined)) p.push(`${where}: given reactions have no sum row, cancellations or steps`);
  } else if (rx.kind === 'thermo' && rx.rows.filter(r => r.sum).length !== 1) p.push(`${where}: a thermochemical table needs exactly one overall (sum) row`);
  if (rx.kind === 'mech') {
    if (rx.rows.filter(r => r.sum).length > 1) p.push(`${where}: a mechanism has at most one overall row`);
    if (rx.rows.some(r => r.step !== undefined)) p.push(`${where}: a mechanism is given information: its rows are shown with the question (use marksAt for the marks)`);
    if (rx.marksAt !== undefined && (!Number.isInteger(rx.marksAt) || rx.marksAt < 1 || rx.marksAt > steps)) p.push(`${where}: marksAt must be a whole number from 1 to ${steps}`);
    if (rx.roles !== undefined && !text(rx.roles)) p.push(`${where}: roles must be text`);
  }
  if (!rx.given) {   // given reactions replace text through dataProblems
    if (rx.inline !== undefined && rx.kind !== 'mech') p.push(`${where}: only a mechanism replaces text in its question`);
    if (rx.inline !== undefined && (typeof q !== 'string' || q.split(rx.inline).length !== 2)) p.push(`${where}: inline must be text found exactly once in the question`);
    if (rx.stand !== undefined && (rx.inline === undefined || !text(rx.stand))) p.push(`${where}: stand replaces inline and must be text`);
  }
  return p;
}
