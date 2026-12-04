// Given data in lessons (Phase A9.5): the lesson side of the A9.4 given-data table (src/rxn-table.js dataTable).
// A lesson item uses the same `data` object as a review question. A worked example, Try or practice question names the
// listing in its stem (`in: 'q'`). An example's `given` is a list of plan items: with `in: 'given'`, `inline` is one whole
// item, which the table replaces; `hideGiven: [index…]` hides further items that only repeat values the table shows
// (every number of a hidden item must be in the table). Kept apart from src/rxn-table.js, which the models import, so
// that lesson-only rules do not change the models' dependency sets.
import { dataProblems } from './rxn-table.js';

/** An example's plan items ("Given") as shown on screen: items the data table replaces or repeats are left out. */
export function givenItems(given, data) {
  if (!Array.isArray(given)) return given;
  return given.filter((g, i) => !(data && ((data.in === 'given' && g === data.inline) || (data.hideGiven ?? []).includes(i))));
}

const NUMS = /[−+]?\d+(?:\.\d+)?(?: × 10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)?/g;   // ¹ ² ³ lie outside U+2070–2079, so they are listed
/** The numbers in a text as written (a leading + dropped), for comparing a table with the text it replaces. */
export const numbersIn = t => (String(t).match(NUMS) ?? []).map(x => x.replace(/^\+/, ''));

/** Problems with a lesson item's data object (empty if it is well formed). `given`: the item's plan list, if any. */
export function lessonDataProblems(d, where, q, given) {
  const p = [];
  if (d && d.in === 'given') {
    if (!Array.isArray(given)) return [`${where}: data.in is 'given' but the item has no given list`];
    if (given.filter(g => g === d.inline).length !== 1) p.push(`${where}: data.inline must be exactly one whole item of the given list`);
    p.push(...dataProblems(d, where, q, given.join('\n')));
  } else p.push(...dataProblems(d, where, q));
  if (d?.hideGiven !== undefined) {
    const cells = new Set(numbersIn((d.rows ?? []).map(r => (Array.isArray(r) ? r.join('  ') : r.value)).join('  ')));
    if (!Array.isArray(given) || !Array.isArray(d.hideGiven) || !d.hideGiven.every(i => Number.isInteger(i) && i >= 0 && i < given.length)) p.push(`${where}: hideGiven must list indices of the given list`);
    else for (const i of d.hideGiven) if (!numbersIn(given[i]).every(n => cells.has(n))) p.push(`${where}: given item ${i + 1} is hidden but has a number the table does not show`);
  }
  return p;
}
