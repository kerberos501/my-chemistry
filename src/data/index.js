import { COURSE } from './course.js';
import { EXAMS, PRIOR, OUTSIDE } from './scope.js';

/** The semesters of the course, in order. */
export const SEMESTERS = COURSE.semesters;
/** Every part (unit) in reading order, across all semesters. */
export const UNITS = SEMESTERS.flatMap(s => s.units);
/** The semester each part belongs to, by part id. */
export const semesterOf = Object.fromEntries(SEMESTERS.flatMap(s => s.units.map(u => [u.id, s])));
export { COURSE };
export const LESSONS = UNITS.flatMap(u => u.lessons.map((l, i) => ({ ...l, unit: u.id, unitN: u.n, unitTitle: u.title, k: i + 1 })));
LESSONS.forEach((l, i) => { l.index = i; });
export const lessonById = Object.fromEntries(LESSONS.map(l => [l.id, l]));

/** Every concept, defined by the lesson that first teaches it. */
export const CONCEPTS = {};
for (const l of LESSONS) for (const [id, [term, def]] of Object.entries(l.teach)) {
  if (!CONCEPTS[id]) CONCEPTS[id] = { id, term, def, lesson: l.id, index: l.index, usedBy: [] };
}
for (const l of LESSONS) for (const id of l.needs) if (CONCEPTS[id]) CONCEPTS[id].usedBy.push(l.id);
export const GLOSSARY = Object.values(CONCEPTS).sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }));

export { EXAMS, PRIOR, OUTSIDE };
