// For each lesson, the section of OpenStax Chemistry 2e (a free online textbook) that covers the same ground.
// These are links only: no text or figures are copied from the book.
const BASE = 'https://openstax.org/books/chemistry-2e/pages/';
const S = {
  '1.5': ['1.5 Measurement Uncertainty, Accuracy, and Precision', '1-5-measurement-uncertainty-accuracy-and-precision'],
  '2.1': ['2.1 Early Ideas in Atomic Theory', '2-1-early-ideas-in-atomic-theory'], '2.7': ['2.7 Chemical Nomenclature', '2-7-chemical-nomenclature'],
  '3.1': ['3.1 Formula Mass and the Mole Concept', '3-1-formula-mass-and-the-mole-concept'], '3.3': ['3.3 Molarity', '3-3-molarity'], '3.4': ['3.4 Other Units for Solution Concentrations', '3-4-other-units-for-solution-concentrations'],
  '4.1': ['4.1 Writing and Balancing Chemical Equations', '4-1-writing-and-balancing-chemical-equations'], '4.2': ['4.2 Classifying Chemical Reactions', '4-2-classifying-chemical-reactions'],
  '4.3': ['4.3 Reaction Stoichiometry', '4-3-reaction-stoichiometry'], '4.4': ['4.4 Reaction Yields', '4-4-reaction-yields'],
  '5.1': ['5.1 Energy Basics', '5-1-energy-basics'], '5.2': ['5.2 Calorimetry', '5-2-calorimetry'], '5.3': ['5.3 Enthalpy', '5-3-enthalpy'],
  '6.1': ['6.1 Electromagnetic Energy', '6-1-electromagnetic-energy'], '6.2': ['6.2 The Bohr Model', '6-2-the-bohr-model'], '6.3': ['6.3 Development of Quantum Theory', '6-3-development-of-quantum-theory'],
  '6.4': ['6.4 Electronic Structure of Atoms (Electron Configurations)', '6-4-electronic-structure-of-atoms-electron-configurations'], '6.5': ['6.5 Periodic Variations in Element Properties', '6-5-periodic-variations-in-element-properties'],
  '7.2': ['7.2 Covalent Bonding', '7-2-covalent-bonding'], '7.3': ['7.3 Lewis Symbols and Structures', '7-3-lewis-symbols-and-structures'], '7.4': ['7.4 Formal Charges and Resonance', '7-4-formal-charges-and-resonance'],
  '7.5': ['7.5 Strengths of Ionic and Covalent Bonds', '7-5-strengths-of-ionic-and-covalent-bonds'], '7.6': ['7.6 Molecular Structure and Polarity', '7-6-molecular-structure-and-polarity'],
  '8.2': ['8.2 Hybrid Atomic Orbitals', '8-2-hybrid-atomic-orbitals'], '8.3': ['8.3 Multiple Bonds', '8-3-multiple-bonds'], '8.4': ['8.4 Molecular Orbital Theory', '8-4-molecular-orbital-theory'],
  '11.1': ['11.1 The Dissolution Process', '11-1-the-dissolution-process'], '11.3': ['11.3 Solubility', '11-3-solubility'], '11.4': ['11.4 Colligative Properties', '11-4-colligative-properties'],
  '10.1': ['10.1 Intermolecular Forces', '10-1-intermolecular-forces'], '10.6': ['10.6 Lattice Structures in Crystalline Solids', '10-6-lattice-structures-in-crystalline-solids'],
  '12.1': ['12.1 Chemical Reaction Rates', '12-1-chemical-reaction-rates'], '12.2': ['12.2 Factors Affecting Reaction Rates', '12-2-factors-affecting-reaction-rates'], '12.3': ['12.3 Rate Laws', '12-3-rate-laws'],
  '12.4': ['12.4 Integrated Rate Laws', '12-4-integrated-rate-laws'], '12.5': ['12.5 Collision Theory', '12-5-collision-theory'], '12.6': ['12.6 Reaction Mechanisms', '12-6-reaction-mechanisms'], '12.7': ['12.7 Catalysis', '12-7-catalysis'],
  '9.2': ['9.2 Relating Pressure, Volume, Amount, and Temperature: The Ideal Gas Law', '9-2-relating-pressure-volume-amount-and-temperature-the-ideal-gas-law'],
  '9.3': ['9.3 Stoichiometry of Gaseous Substances, Mixtures, and Reactions', '9-3-stoichiometry-of-gaseous-substances-mixtures-and-reactions'],
  '9.4': ['9.4 Effusion and Diffusion of Gases', '9-4-effusion-and-diffusion-of-gases'],
  '9.5': ['9.5 The Kinetic-Molecular Theory', '9-5-the-kinetic-molecular-theory'],
  '9.6': ['9.6 Non-Ideal Gas Behavior', '9-6-non-ideal-gas-behavior'],
  '13.1': ['13.1 Chemical Equilibria', '13-1-chemical-equilibria'], '13.2': ['13.2 Equilibrium Constants', '13-2-equilibrium-constants'], '13.4': ['13.4 Equilibrium Calculations', '13-4-equilibrium-calculations'], '13.3': ['13.3 Shifting Equilibria: Le Châtelier’s Principle', '13-3-shifting-equilibria-le-chateliers-principle'],
  '14.2': ['14.2 pH and pOH', '14-2-ph-and-poh'], '14.4': ['14.4 Hydrolysis of Salts', '14-4-hydrolysis-of-salts'], '14.6': ['14.6 Buffers', '14-6-buffers'], '14.7': ['14.7 Acid-Base Titrations', '14-7-acid-base-titrations'], '15.1': ['15.1 Precipitation and Dissolution', '15-1-precipitation-and-dissolution'], '14.3': ['14.3 Relative Strengths of Acids and Bases', '14-3-relative-strengths-of-acids-and-bases'],
  '16.2': ['16.2 Entropy', '16-2-entropy'], '16.3': ['16.3 The Second and Third Laws of Thermodynamics', '16-3-the-second-and-third-laws-of-thermodynamics'], '16.4': ['16.4 Free Energy', '16-4-free-energy'],
  '17.1': ['17.1 Review of Redox Chemistry', '17-1-review-of-redox-chemistry'], '17.2': ['17.2 Galvanic Cells', '17-2-galvanic-cells'], '17.3': ['17.3 Electrode and Cell Potentials', '17-3-electrode-and-cell-potentials'], '17.4': ['17.4 Potential, Free Energy, and Equilibrium', '17-4-potential-free-energy-and-equilibrium'], '17.7': ['17.7 Electrolysis', '17-7-electrolysis'],
};
// lesson → OpenStax section
const MAP = {
  '1.1': '2.1', '1.2': '1.5', '1.3': '2.7', '1.4': '3.1', '1.5': '4.1', '1.6': '4.3', '1.7': '4.4', '1.8': '4.4', '1.9': '3.3', '1.10': '4.2', '1.11': '4.2', '1.12': '4.2', '1.13': '4.2',
  '2.1': '5.3', '2.2': '5.1', '2.3': '5.2', '2.4': '5.3', '2.5': '5.3', '2.6': '5.3', '2.7': '6.1', '2.8': '6.2', '2.9': '6.3', '2.10': '6.4', '2.11': '6.5', '2.12': '6.4', '2.13': '6.5', '2.14': '6.5',
  '3.1': '7.2', '3.2': '7.3', '3.3': '7.4', '3.4': '7.3', '3.5': '7.6', '3.6': '7.6', '3.7': '8.2', '3.8': '8.3', '3.9': '7.5', '3.10': '10.1', '3.11': '10.1', '3.12': '10.6', '3.13': '10.6', '3.14': '10.6',
  '4.1': '12.2', '4.2': '12.1', '4.3': '12.3', '4.4': '12.3', '4.5': '12.4', '4.6': '12.4', '4.7': '12.5', '4.8': '12.5', '4.9': '12.6', '4.10': '12.7', '4.11': '9.2', '4.12': '9.2', '4.13': '9.3', '4.14': '9.3', '4.15': '9.5', '4.16': '9.6',
  '5.1': '13.1', '5.2': '13.2', '5.3': '13.2', '5.4': '13.2', '5.5': '13.4', '5.6': '13.2', '5.7': '13.4', '5.8': '13.3', '5.9': '13.3',
  '6.1': '14.2', '6.2': '14.3', '6.3': '14.3', '6.4': '14.3', '6.5': '14.4', '6.6': '14.3', '6.7': '14.6', '6.8': '14.6', '6.9': '14.7', '6.10': '15.1', '6.11': '15.1', '6.12': '15.1',
  '7.1': '16.2', '7.2': '16.3', '7.3': '16.3', '7.4': '16.4', '7.5': '12.7', '7.6': '16.4', '7.7': '16.4',
  '8.1': '17.1', '8.2': '17.2', '8.3': '17.3', '8.4': '17.4', '8.5': '17.4', '8.6': '17.7',
  '9.1': '8.4', '9.2': '8.4', '9.3': '8.4',
  '10.1': '1.5', '10.2': '1.5', '10.3': '3.4',
  '11.1': '11.1', '11.2': '11.3', '11.3': '11.4', '11.4': '11.4', '11.5': '11.4', '11.6': '11.4', '11.7': '11.4', '11.8': '11.4', '11.9': '11.4',
};
/** The OpenStax section to read alongside a lesson: { title, url }, or undefined. */
export const readMore = id => (MAP[id] ? { title: S[MAP[id]][0], url: BASE + S[MAP[id]][1] } : undefined);
