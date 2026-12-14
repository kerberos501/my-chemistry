// Course-level scope: each part's exam by title and broad topic, the mathematics the book assumes, and topics outside the course.
// Nothing here describes individual exam items.
import { listAnd } from '../ui.js';

export const PRIOR = {
  ratio: 'Working with ratios and proportions',
  algebra: 'Rearranging a one-line equation for any of its terms',
  sciNotation: 'Reading, writing and calculating with numbers in scientific notation',
  graph: 'Reading values and slopes from a graph, and recognizing a straight line',
  sine: 'Using sine and inverse sine on a calculator set to degrees',
  // Semester 2 (Phase S2.1, decision D12): assumed mathematics, reviewed where first used (6.1 and 5.7)
  log10: 'Base-10 logarithms and antilogarithms on a calculator: the logarithm of 1000 is 3, and 10 raised to the power −2.5 is about 0.0032',
  quadratic: 'Solving a quadratic equation with the quadratic formula, and keeping only the root that makes physical sense',
};

export const EXAMS = [
  { id: 'E1', title: 'Exam 1', topic: 'Stoichiometry and reactions in solution', unit: 'u1' },
  { id: 'E2', title: 'Exam 2', topic: 'Thermochemistry, atomic structure and periodicity', unit: 'u2' },
  { id: 'E3', title: 'Exam 3', topic: 'Bonding, molecular shape, intermolecular forces and solids', unit: 'u3' },
  { id: 'E4', title: 'Final', topic: 'Chemical kinetics and gases', unit: 'u4' },
  { id: 'E5', title: 'Exam 5', topic: 'Chemical equilibrium', unit: 'u5' },
  { id: 'E6', title: 'Exam 6', topic: 'Acid–base and solubility equilibria', unit: 'u6' },
  { id: 'E7', title: 'Exam 7', topic: 'Thermodynamics: entropy and Gibbs energy', unit: 'u7' },
  { id: 'E8', title: 'Exam 8', topic: 'Electrochemistry', unit: 'u8' },
  { id: 'E9', title: 'Part 9 Check', topic: 'Molecular orbital theory', unit: 'u9' },
  { id: 'E10', title: 'Part 10 Check', topic: 'Quantitative work and solution concentrations', unit: 'u10' },
  { id: 'E11', title: 'Part 11 Check', topic: 'Solutions and colligative properties', unit: 'u11' },
];

/** The contents line on the course exams. A part is paired with its exam once its review page is open; a part still
 *  being written says only what students can open now, so the line never advertises a page that is not there. */
export function examLegend(units, exams, reviewForUnit) {
  const examName = e => (/^Exam\b/.test(e.title) ? e.title : `the ${e.title}`);
  const paired = units.map(u => { const e = exams.find(x => x.unit === u.id); return e && reviewForUnit[u.id] ? `Part ${u.n} with ${examName(e)}` : null; }).filter(Boolean);
  const open = units.filter(u => !reviewForUnit[u.id]).map(u => {
    const e = exams.find(x => x.unit === u.id), ls = u.lessons;
    const now = ls.length === 1 ? `lesson ${ls[0].id} is` : `lessons ${ls[0].id}–${ls.at(-1).id} are`;
    return `Part ${u.n} is still being written: ${now} open now, and ${e ? `its review page and ${examName(e)} come` : 'its review page comes'} later.`;
  });
  return [`Each part ends with one of the course exams: ${listAnd(paired)}.`, ...open].join(' ');
}

/** Topics a full AP® Chemistry course (or a typical general chemistry course) includes that this course does not teach.
 *  Listed so the omission is a decision, not an accident. `codes` are the AP topic codes concerned; test/scope.test.mjs checks that none of
 *  them is taught in full (src/data/ced.js). */
// Colligative properties left this list when Part 11 Batch 11B taught them (lessons 11.5–11.9); the list is now empty, and
// teachers.html omits its "Not yet in this book" section while it stays empty.
export const OUTSIDE = [];
