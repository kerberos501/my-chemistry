// Course-level scope: each part's exam by title and broad topic, the mathematics the book assumes, and topics outside the course.
// Nothing here describes individual exam items.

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
];

/** Topics a full AP® Chemistry course (or a typical general chemistry course) includes that this course does not teach.
 *  Listed so the omission is a decision, not an accident. `codes` are the AP topic codes concerned; test/scope.test.mjs checks that none of
 *  them is taught in full (src/data/ced.js). */
export const OUTSIDE = [
  { topic: 'Colligative properties', ap: 'Outside the AP® course description (recorded exclusion 3.8)', codes: [], note: 'Listed because general chemistry courses often include them.' },
];
