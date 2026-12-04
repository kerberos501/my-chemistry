// ICE (initial, change, equilibrium) tables for worked examples, as real, accessible HTML tables. Reusable for any
// equilibrium that is solved in rows: gas and solution equilibria in Part 5, acid–base and solubility equilibria later.
//
//   ice = { caption: text, unit: text (e.g. 'M' or 'atm'), head: [column heading per species, may hold $…$],
//           rows: [{ label: 'Initial' | 'Change' | 'Equilibrium' | any text, cells: [one per column], step?: n }] }
//
// A row with `step` appears when the worked example reaches that step (1 = with the first step), so the table is built
// in the same order as the working. Without `reveal`, every row is shown (for printing and for the docs).
//
// Editable tables (for the models): a cell may instead be an object
//   { input: 'text', id, label, value? }   or   { input: 'select', id, label, options: [[value, text], …] }
// drawn as a labelled control (the label is visually hidden and names the species and row, so a screen reader announces
// it). Lesson data uses text cells only; the book's rules check those.
import { esc, rich } from './ui.js';

/** The HTML for an ICE table. `reveal`: hide rows whose step has not been reached yet (the first step is shown). */
export function iceTable(ice, { reveal = false, className = '' } = {}) {
  const unit = ice.unit ? ` (${esc(ice.unit)})` : '';
  const head = `<tr><td class="ice-corner"></td>${ice.head.map(h => `<th scope="col">${rich(h)}</th>`).join('')}</tr>`;
  const body = ice.rows.map(r => {
    const hide = reveal && r.step > 1;
    return `<tr${r.step ? ` data-step="${r.step}"` : ''}${hide ? ' hidden' : ''}><th scope="row">${esc(r.label)}${unit}</th>${r.cells.map(c => `<td>${cell(c)}</td>`).join('')}</tr>`;
  }).join('');
  return `<div class="scroll ice"><table class="ice-table${className ? ` ${esc(className)}` : ''}"><caption>${rich(ice.caption)}</caption><thead>${head}</thead><tbody>${body}</tbody></table></div>`;
}

/** One cell: typeset text, or a labelled input or select. */
function cell(c) {
  if (typeof c === 'string') return rich(c);
  const label = `<label class="sr" for="${esc(c.id)}">${esc(c.label)}</label>`;
  if (c.input === 'select') return `${label}<select id="${esc(c.id)}">${c.options.map(([v, t]) => `<option value="${esc(v)}"${c.value !== undefined && String(v) === String(c.value) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
  return `${label}<input id="${esc(c.id)}" type="text" inputmode="decimal" autocomplete="off" size="7"${c.value !== undefined ? ` value="${esc(c.value)}"` : ''}>`;
}

/** Shows every row whose step is at most `shown` (the number of steps now visible) inside `root`. */
export function revealIce(root, shown) {
  root?.querySelectorAll('.ice-table tr[data-step]').forEach(r => { if (Number(r.dataset.step) <= shown) r.hidden = false; });
}

/** Problems with an ice object, as messages (empty if it is well formed). `steps` is the number of steps it goes with. */
export function iceProblems(ice, steps, where) {
  const p = [], text = s => typeof s === 'string' && s.trim() !== '';
  if (!ice || typeof ice !== 'object') return [`${where}: ice must be an object`];
  if (!text(ice.caption)) p.push(`${where}: the ICE table needs a caption`);
  if (ice.unit !== undefined && !text(ice.unit)) p.push(`${where}: the ICE table's unit must be text`);
  if (!Array.isArray(ice.head) || !ice.head.length || !ice.head.every(text)) p.push(`${where}: the ICE table needs a heading for each column`);
  if (!Array.isArray(ice.rows) || !ice.rows.length) return [...p, `${where}: the ICE table needs rows`];
  ice.rows.forEach((r, i) => {
    if (!text(r?.label)) p.push(`${where}: ICE row ${i + 1} needs a label`);
    if (!Array.isArray(r?.cells) || r.cells.length !== ice.head?.length || !r.cells.every(text)) p.push(`${where}: ICE row ${i + 1} needs one cell per column`);
    if (r?.step !== undefined && !(Number.isInteger(r.step) && r.step >= 1 && r.step <= steps)) p.push(`${where}: ICE row ${i + 1} has a step that is not one of the ${steps} steps`);
  });
  return p;
}
/** Every piece of text in an ICE table (for the glossary-order and typesetting checks). */
export const iceText = ice => (ice ? [ice.caption, ...(ice.head ?? []), ...(ice.rows ?? []).flatMap(r => [r.label, ...(r.cells ?? []).filter(c => typeof c === 'string')])] : []);
