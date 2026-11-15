// Course-level information: the four parts and their exams by title and topic, assumed mathematics, and topics outside the course.

export const PRIOR = {
  ratio: 'Working with ratios and proportions',
  algebra: 'Rearranging a one-line equation for any of its terms',
  sciNotation: 'Reading, writing and calculating with numbers in scientific notation',
  graph: 'Reading values and slopes from a graph, and recognising a straight line',
  sine: 'Using sine and inverse sine on a calculator set to degrees',
};

export const EXAMS = [
  { id: 'E1', title: 'Exam 1', topic: 'Stoichiometry and reactions in solution', unit: 'u1' },
  { id: 'E2', title: 'Exam 2', topic: 'Thermochemistry, atomic structure and periodicity', unit: 'u2' },
  { id: 'E3', title: 'Exam 3', topic: 'Bonding, molecular shape, intermolecular forces and solids', unit: 'u3' },
  { id: 'E4', title: 'Final', topic: 'Chemical kinetics', unit: 'u4' },
];

export const OUTSIDE = [
  { topic: 'Composition: empirical and molecular formulas, percent composition, mass spectra of elements', ap: 'Unit 1' },
  { topic: 'Gases: pressure, the ideal gas law, partial pressures, kinetic molecular theory', ap: 'Unit 3', note: 'Part 4 borrows two ideas from it (temperature as average kinetic energy, and the kelvin scale) and teaches them where they are needed.' },
  { topic: 'Solutions and mixtures: chromatography, Beer’s law, colligative ideas', ap: 'Unit 3' },
  { topic: 'Chemical equilibrium: K, Q, Le Châtelier’s principle', ap: 'Unit 7', note: 'Lesson 4.9 teaches the one piece this course uses: a fast reversible step with equal forward and reverse rates.' },
  { topic: 'Acids and bases: pH, weak-acid equilibria, buffers, titration curves', ap: 'Unit 8', note: 'Lesson 1.12 covers neutralization and simple titration only.' },
  { topic: 'Thermodynamics: entropy and Gibbs free energy', ap: 'Unit 9' },
  { topic: 'Electrochemistry: balancing redox by half-reactions, cells, cell potential', ap: 'Unit 9', note: 'Lesson 1.13 covers oxidation numbers and agents only.' },
];
