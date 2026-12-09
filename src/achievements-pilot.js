// Local-first progress tracking, Part 2, Part 3, Part 4, Part 5 and Part 6 achievements and the Trophy Case (#/progress) for My Chemistry.
// Zero external dependencies, zero network calls, zero PII, zero raw student answers stored.
// Storage key 'em:pilot-v1' stays wire-compatible with schemaVersion 1 (additive optional 'parts' block),
// preserving progress across mixed-version tabs and staying independent of 'em:done' and 'em:rev4:*'.

export const STORAGE_KEY = 'em:pilot-v1';
export const SCHEMA_VERSION = 1;
export const LEVELS = Object.freeze(['unassessed', 'beginner', 'developing', 'proficient', 'mastery']);
export const ROLLING_METRIC_LABEL = 'Recent unassisted first-try rate';

export const LEVEL_LABELS = Object.freeze({
  unassessed: 'Unassessed',
  beginner: 'Beginner',
  developing: 'Developing',
  proficient: 'Proficient',
  mastery: 'Mastery',
});

export const SKILL_META = Object.freeze({
  pes: Object.freeze({
    id: 'pes',
    title: 'Photoelectron Spectroscopy (PES)',
    where: 'Lesson 2.12 & Part 2 Review (Q12, Q13, Q15)',
    lessonHash: '#/2.12',
    reviewHash: '#/review-2',
  }),
  gibbs: Object.freeze({
    id: 'gibbs',
    title: 'Gibbs Energy & Spontaneity',
    where: 'Lesson 7.4 & Part 7 Review (Q8, Q9, Q10, Q22)',
    lessonHash: '#/7.4',
    reviewHash: '#/review-7',
  }),
});

export const BADGE_META = Object.freeze({
  'spectrum-detective': Object.freeze({
    id: 'spectrum-detective',
    name: 'Spectrum Detective',
    skills: Object.freeze(['pes']),
    hint: 'Inspect 3 elements across 3 periods in the Lesson 2.12 PES model and open Mystery Spectrum.',
  }),
  'two-route-checker': Object.freeze({
    id: 'two-route-checker',
    name: 'Two-Route Checker',
    skills: Object.freeze(['gibbs']),
    hint: 'Solve both SO₂ oxidation routes in Lesson 7.4 Practice (questions 1 and 2).',
  }),
  'second-look-scientist': Object.freeze({
    id: 'second-look-scientist',
    name: 'Second-Look Scientist',
    skills: Object.freeze(['pes', 'gibbs']),
    hint: 'Use “Show the working” after a missed review question, then solve a different question in the same skill on your first try.',
  }),
});

export const PART2_RULES = Object.freeze({
  minTryUnassisted: 10,     // out of 14 Part 2 lesson Try questions
  totalTryItems: 14,
  minReviewUnassisted: 12,  // out of 18 Part 2 Review questions
  totalReviewItems: 18,
  hessTargetsRequired: 3,   // HESS[0], HESS[1], HESS[2] in Lesson 2.5
  energyBookkeeper: Object.freeze({ minTotal: 4, minNumeric: 2, minReview: 1 }),
});

export const PART2_ACHIEVEMENT_META = Object.freeze({
  'u2-hess-architect': Object.freeze({
    id: 'u2-hess-architect',
    name: 'Hess Architect',
    hash: '#/2.5',
    where: 'Lesson 2.5',
    hint: 'Build all three target reactions in Lesson 2.5’s Hess’s law model by reversing and scaling the steps.',
  }),
  'u2-energy-bookkeeper': Object.freeze({
    id: 'u2-energy-bookkeeper',
    name: 'Energy Bookkeeper',
    hash: '#/2.1',
    where: 'Lessons 2.1–2.6 & Part 2 Review',
    hint: 'Solve 4 thermochemistry questions unassisted across Lessons 2.1–2.6 and Part 2 Review, including at least 2 calculations and 1 review question.',
  }),
  'u2-periodic-navigator': Object.freeze({
    id: 'u2-periodic-navigator',
    name: 'Periodic Navigator',
    hash: '#/2.7',
    where: 'Lessons 2.7–2.14 & Part 2 Review',
    hint: 'Solve at least 1 unassisted question in each atomic-structure area: light & hydrogen (2.7–2.8), orbitals & nuclear pull (2.9–2.11), and size & ionization (2.13–2.14).',
  }),
});

export const PART2_HIDDEN_META = Object.freeze({
  'u2-exception-spotter': Object.freeze({
    id: 'u2-exception-spotter',
    part: 'u2',
    name: 'Exception Spotter',
    hash: '#/2.10',
    where: 'Lesson 2.10',
    revealedText: 'You inspected both chromium (Cr, Z = 24) and copper (Cu, Z = 29) in Lesson 2.10, where 4s and 3d sit close enough in energy that one 4s electron occupies 3d instead.',
  }),
});

export const PART3_RULES = Object.freeze({
  minTryUnassisted: 10,     // out of 14 Part 3 lesson Try questions (11 AP core 3.1–3.11; College ext 3.12, 3.13, 3.14)
  totalTryItems: 14,
  coreTryItems: 11,
  minReviewUnassisted: 15,  // out of 24 Part 3 Review questions (19 AP core Q1–Q19; 5 College ext Q20–Q24)
  totalReviewItems: 24,
  coreReviewItems: 19,
  shapeSymmetry: Object.freeze({ minLonePairDomains: 2, minItems: 2, minReview: 1 }),
  forceOfAttraction: Object.freeze({ minReview: 1 }),
  bondAccountant: Object.freeze({ minTotal: 4, minResonance: 1, minSigmaPi: 1, minBondEnergyNumeric: 1, minReview: 1 }),
});

export const PART3_ACHIEVEMENT_META = Object.freeze({
  'u3-shape-symmetry': Object.freeze({
    id: 'u3-shape-symmetry',
    name: 'Shape & Symmetry',
    hash: '#/3.5',
    where: 'Lessons 3.5–3.6 & Part 3 Review',
    hint: 'Explore lone-pair shapes across 2 domain counts in Lesson 3.5, compare cis- and trans-C₂H₂F₂ plus a separate canceling-dipole molecule (CO₂, CCl₄, or SO₃) in Lesson 3.6, and solve 2 shape or polarity questions unassisted (including 1 review question).',
  }),
  'u3-force-of-attraction': Object.freeze({
    id: 'u3-force-of-attraction',
    name: 'Force of Attraction',
    hash: '#/3.10',
    where: 'Lessons 3.10–3.11 & Part 3 Review',
    hint: 'Solve unassisted intermolecular-force questions spanning dispersion, dipole or ion–dipole, and hydrogen bonding across Lessons 3.10–3.11 and Part 3 Review (including at least 1 review question).',
  }),
  'u3-bond-accountant': Object.freeze({
    id: 'u3-bond-accountant',
    name: 'Bond Accountant',
    hash: '#/3.2',
    where: 'Lessons 3.2–3.4, 3.8–3.9 & Part 3 Review',
    hint: 'Solve 4 bonding questions unassisted spanning formal charge or resonance, σ and π bonds, a numeric bond-enthalpy calculation in Lesson 3.9, and at least 1 Part 3 Review question.',
  }),
});

export const PART3_HIDDEN_META = Object.freeze({
  'u3-scale-breaker': Object.freeze({
    id: 'u3-scale-breaker',
    part: 'u3',
    name: 'Scale Breaker',
    hash: '#/3.1',
    where: 'Lesson 3.1',
    revealedText: 'You caught the electronegativity cutoff failing in both directions in Lesson 3.1: a non-metal pair with ΔEN ≥ 1.8 that stays polar covalent (such as H–F), and a metal–nonmetal salt with ΔEN < 1.8 that is ionic (such as MgS or NaH).',
  }),
});

export const M31_DIRECTIONS = Object.freeze(['covalent-over-1.8', 'ionic-under-1.8']);
export const M36_CANCELING = Object.freeze(['CO₂', 'CCl₄', 'SO₃']);
export const M36_ISOMERS = Object.freeze(['cis-C₂H₂F₂', 'trans-C₂H₂F₂']);
export const M36_TRACKED = Object.freeze([...M36_CANCELING, ...M36_ISOMERS]);

export const PART4_RULES = Object.freeze({
  minTryUnassisted: 11,     // out of 16 Part 4 lesson Try questions (14 AP core 4.1–4.14; College ext 4.15, 4.16 in registry)
  totalTryItems: 16,
  coreTryItems: 14,
  minReviewUnassisted: 15,  // out of 24 Part 4 Review questions (20 AP core Q1–Q20; 4 College ext Q21–Q24)
  totalReviewItems: 24,
  coreReviewItems: 20,
  rateLawDetective: Object.freeze({ minSets: 1, minOrders: 3, minTotal: 3, minEarly: 1, minIntegrated: 1, minReview: 1 }),
  reactionPathfinder: Object.freeze({ minReview: 1 }),
  gasLawNavigator: Object.freeze({ minTotal: 4, minNumeric: 2, minReview: 1 }),
});

export const PART4_ACHIEVEMENT_META = Object.freeze({
  'u4-rate-law-detective': Object.freeze({
    id: 'u4-rate-law-detective',
    name: 'Rate Law Detective',
    hash: '#/4.4',
    where: 'Lessons 4.2–4.6 & Part 4 Review',
    hint: 'Find a complete rate law from initial-rate data in Lesson 4.4, predict and reveal the straight plot for a zero-, first- and second-order run in Lesson 4.6, and solve 3 rate-law questions unassisted — at least 1 on rates or rate laws (4.2–4.4), at least 1 on integrated rate laws (4.5–4.6), and at least 1 Part 4 Review question.',
  }),
  'u4-reaction-pathfinder': Object.freeze({
    id: 'u4-reaction-pathfinder',
    name: 'Reaction Pathfinder',
    hash: '#/4.1',
    where: 'Lessons 4.1, 4.7–4.10 & Part 4 Review',
    hint: 'Solve unassisted questions in all three parts of the reaction-pathway story — collisions and temperature (4.1, 4.7), energy profiles (4.8), and mechanisms and catalysts (4.9–4.10) — including at least 1 Part 4 Review question.',
  }),
  'u4-gas-law-navigator': Object.freeze({
    id: 'u4-gas-law-navigator',
    name: 'Gas Law Navigator',
    hash: '#/4.11',
    where: 'Lessons 4.11–4.16 & Part 4 Review',
    hint: 'Solve 4 gas questions unassisted spanning gas-law calculations (4.11–4.13), mixtures and partial pressures (4.14), and how molecules behave — kinetic molecular theory and real gases (4.15–4.16) — including at least 2 calculations and at least 1 Part 4 Review question.',
  }),
});

export const PART4_HIDDEN_META = Object.freeze({
  'u4-limit-finder': Object.freeze({
    id: 'u4-limit-finder',
    part: 'u4',
    name: 'Limit Finder',
    hash: '#/4.9',
    where: 'Lesson 4.9',
    revealedText: 'You found where the shortcut rate law stops working in Lesson 4.9: when the fast steps are only a few times faster than the slow one, the simulated orders drift away from the slow-step rate law; make them much faster and the two agree. The shortcut is a limit, not a law.',
  }),
});

export const M44_SET_INDICES = Object.freeze([0, 1, 2]);
export const M46_ORDERS = Object.freeze([0, 1, 2]);
export const M49_ELIGIBLE_MECHS = Object.freeze(['fast-eq', 'half']);
export const M49_CHECKS = Object.freeze(['fast-eq:agree', 'fast-eq:disagree', 'half:agree', 'half:disagree']);

export const PART5_RULES = Object.freeze({
  minTryUnassisted: 7,      // out of 9 Part 5 lesson Try questions (8 AP core 5.1–5.2, 5.4–5.9; 1 College ext 5.3:try)
  totalTryItems: 9,
  coreTryItems: 8,
  minReviewUnassisted: 15,  // out of 24 Part 5 Review questions (19 AP core Q1–Q4, Q6–Q20; 5 College ext Q5 registry-only + Q21–Q24)
  totalReviewItems: 24,
  coreReviewItems: 19,
  shiftDetective: Object.freeze({ minDirections: 2, minTotal: 3, minReview: 1 }),
  constantArchitect: Object.freeze({ minTotal: 4, minNumeric: 1, minReview: 1 }),
  equilibriumSolver: Object.freeze({ minTotal: 4, minNumeric: 2, minReview: 1 }),
});

export const PART5_ACHIEVEMENT_META = Object.freeze({
  'u5-shift-detective': Object.freeze({
    id: 'u5-shift-detective',
    name: 'Shift Detective',
    hash: '#/5.6',
    where: 'Lessons 5.6, 5.8–5.9 & Part 5 Review',
    hint: 'Predict and run both a net-forward and a net-reverse mixture in Lesson 5.6, trigger a Q-driven shift in Lesson 5.8 and a temperature-driven K shift in Lesson 5.9, and solve unassisted questions in all three areas — Q against K (5.6), amounts and volume (5.8), and temperature and catalysts (5.9) — including at least 1 Part 5 Review question.',
  }),
  'u5-constant-architect': Object.freeze({
    id: 'u5-constant-architect',
    name: 'Constant Architect',
    hash: '#/5.1',
    where: 'Lessons 5.1–5.4 & Part 5 Review',
    hint: 'Solve 4 equilibrium-foundation questions unassisted across dynamic equilibrium (5.1), K and Q expressions (5.2–5.3), and the size and combining of K (5.4), including at least 1 calculation and at least 1 Part 5 Review question.',
  }),
  'u5-equilibrium-solver': Object.freeze({
    id: 'u5-equilibrium-solver',
    name: 'Equilibrium Solver',
    hash: '#/5.5',
    where: 'Lessons 5.5, 5.7 & Part 5 Review',
    hint: 'Solve 4 quantitative equilibrium questions unassisted spanning finding K from data (5.5) and finding equilibrium amounts from K (5.7), including at least 2 numeric calculations in Lessons 5.5 or 5.7 and at least 1 Part 5 Review question.',
  }),
});

export const PART5_HIDDEN_META = Object.freeze({
  'u5-stopped-short': Object.freeze({
    id: 'u5-stopped-short',
    part: 'u5',
    name: 'Stopped Short',
    hash: '#/5.8',
    where: 'Lesson 5.8',
    revealedText: 'You ran a calcium carbonate disturbance in Lesson 5.8 until a pure solid ran out, stopping the mixture with Q ≠ K. Pure solids are left out of Q only while some solid remains.',
  }),
});

export const M56_DIRECTIONS = Object.freeze(['forward', 'reverse']);

export const PART6_RULES = Object.freeze({
  minTryUnassisted: 9,      // out of 12 Part 6 lesson Try questions (11 AP core 6.1–6.7, 6.9–6.12; 1 College ext 6.8:try)
  totalTryItems: 12,
  coreTryItems: 11,
  minReviewUnassisted: 15,  // out of 24 Part 6 Review questions (18 AP core Q1–Q12, Q14–Q18, Q20; 6 College ext Q13 & Q19 registry-only + Q21–Q24)
  totalReviewItems: 24,
  coreReviewItems: 18,
  titrationDetective: Object.freeze({ minRegimes: 3, minTotal: 3, minReview: 1 }),
  acidBaseAnalyst: Object.freeze({ minTotal: 4, minNumeric: 2, minReview: 1 }),
  solubilityStrategist: Object.freeze({ minTotal: 4, minNumeric: 2, minReview: 1 }),
});

export const PART6_ACHIEVEMENT_META = Object.freeze({
  'u6-titration-detective': Object.freeze({
    id: 'u6-titration-detective',
    name: 'Titration Detective',
    hash: '#/6.9',
    where: 'Lessons 6.7–6.9 & Part 6 Review',
    hint: 'Predict and observe a buffer resisting an addition in Lesson 6.7 or 6.8, correctly predict the equivalence-point pH for systems below 7, at 7, and above 7 in Lesson 6.9, and solve 3 buffer or titration questions unassisted spanning buffers (6.7), buffer response and capacity (6.8), and titrations (6.9), including at least 1 Part 6 Review question.',
  }),
  'u6-acid-base-analyst': Object.freeze({
    id: 'u6-acid-base-analyst',
    name: 'Acid–Base Analyst',
    hash: '#/6.1',
    where: 'Lessons 6.1–6.6 & Part 6 Review',
    hint: 'Solve 4 acid–base questions unassisted across pH and conjugate pairs (6.1–6.2), weak acids and bases (6.3–6.4), and salt solutions and structure (6.5–6.6), including at least 2 calculations and at least 1 Part 6 Review question.',
  }),
  'u6-solubility-strategist': Object.freeze({
    id: 'u6-solubility-strategist',
    name: 'Solubility Strategist',
    hash: '#/6.10',
    where: 'Lessons 6.10–6.12 & Part 6 Review',
    hint: 'Solve 4 solubility questions unassisted across Ksp and molar solubility (6.10), common-ion and pH effects (6.11), and precipitation from mixtures (6.12), including at least 2 calculations and at least 1 Part 6 Review question.',
  }),
});

export const PART6_HIDDEN_META = Object.freeze({
  'u6-breaking-point': Object.freeze({
    id: 'u6-breaking-point',
    part: 'u6',
    name: 'Breaking Point',
    hash: '#/6.8',
    where: 'Lesson 6.8',
    revealedText: 'You saw both sides of a buffer in Lesson 6.8: a small addition barely moved the pH while both partners remained, then pushing past capacity used up a partner and sent the pH plunging or jumping sharply.',
  }),
});

export const M69_REGIMES = Object.freeze(['at', 'above', 'below']);
export const M68_REGIMES = Object.freeze(['resisted', 'broken']);

export const UNASSISTED_CREDIT_NOTE = 'Unassisted credit: a correct retry counts if you haven’t opened “Show the answer” or “Show the working” on that question yet. Opening that reveal before solving disqualifies that question from unassisted credit, even after “Clear my answers and start again.”';

/** Period number for Z = 1..20 (Lesson 2.12 PES model range in src/model-u2b.js L200). */
export function periodOf(z) {
  if (!Number.isInteger(z) || z < 1 || z > 20) return null;
  if (z <= 2) return 1;
  if (z <= 10) return 2;
  if (z <= 18) return 3;
  return 4;
}

/** Returns the embedded panel scope for a page route id, or null for non-panel pages. */
export function pilotScopeFor(pageId) {
  if (pageId === 'cover') return 'all';
  if (pageId === '2.12' || pageId === 'review-2') return 'pes';
  if (pageId === '7.4' || pageId === 'review-7') return 'gibbs';
  return null;
}

/**
 * Verified v1.0 skill mastery item registry (e0769e9e1805d1f1d06bfb579e1b44db839a3841).
 * Pre-instruction Predict items ('2.12:predict', '7.4:predict') are intentionally excluded.
 * Gibbs items '7.4:p0' and '7.4:p1' share evidenceGroup '7.4:so2-two-route'.
 */
export const FIXED_ITEMS = Object.freeze({
  // Skill 1: PES (Lesson 2.12 + Part 2 Review)
  '2.12:try':      Object.freeze({ skill: 'pes',   context: 'lesson', itemType: 'mc',      evidenceGroup: '2.12:try' }),
  'review-2:q12':  Object.freeze({ skill: 'pes',   context: 'review', itemType: 'mc',      evidenceGroup: 'review-2:q12' }),
  'review-2:q13':  Object.freeze({ skill: 'pes',   context: 'review', itemType: 'mc',      evidenceGroup: 'review-2:q13' }),
  'review-2:q15':  Object.freeze({ skill: 'pes',   context: 'review', itemType: 'mc',      evidenceGroup: 'review-2:q15' }),

  // Skill 2: Gibbs energy & spontaneity (Lesson 7.4 + Part 7 Review 7.4 items)
  '7.4:try':       Object.freeze({ skill: 'gibbs', context: 'lesson', itemType: 'numeric', evidenceGroup: '7.4:try' }),
  '7.4:p0':        Object.freeze({ skill: 'gibbs', context: 'lesson', itemType: 'numeric', evidenceGroup: '7.4:so2-two-route' }),
  '7.4:p1':        Object.freeze({ skill: 'gibbs', context: 'lesson', itemType: 'numeric', evidenceGroup: '7.4:so2-two-route' }),
  '7.4:p2':        Object.freeze({ skill: 'gibbs', context: 'lesson', itemType: 'mc',      evidenceGroup: '7.4:p2' }),
  '7.4:p3':        Object.freeze({ skill: 'gibbs', context: 'lesson', itemType: 'numeric', evidenceGroup: '7.4:p3' }),
  '7.4:p4':        Object.freeze({ skill: 'gibbs', context: 'lesson', itemType: 'mc',      evidenceGroup: '7.4:p4' }),
  '7.4:p5':        Object.freeze({ skill: 'gibbs', context: 'lesson', itemType: 'mc',      evidenceGroup: '7.4:p5' }),
  '7.4:p6':        Object.freeze({ skill: 'gibbs', context: 'lesson', itemType: 'numeric', evidenceGroup: '7.4:p6' }),
  '7.4:p7':        Object.freeze({ skill: 'gibbs', context: 'lesson', itemType: 'mc',      evidenceGroup: '7.4:p7' }),
  '7.4:p8':        Object.freeze({ skill: 'gibbs', context: 'lesson', itemType: 'mc',      evidenceGroup: '7.4:p8' }),
  '7.4:p9':        Object.freeze({ skill: 'gibbs', context: 'lesson', itemType: 'mc',      evidenceGroup: '7.4:p9' }),
  '7.4:p10':       Object.freeze({ skill: 'gibbs', context: 'lesson', itemType: 'mc',      evidenceGroup: '7.4:p10' }),
  'review-7:q8':   Object.freeze({ skill: 'gibbs', context: 'review', itemType: 'mc',      evidenceGroup: 'review-7:q8' }),
  'review-7:q9':   Object.freeze({ skill: 'gibbs', context: 'review', itemType: 'mc',      evidenceGroup: 'review-7:q9' }),
  'review-7:q10':  Object.freeze({ skill: 'gibbs', context: 'review', itemType: 'mc',      evidenceGroup: 'review-7:q10' }),
  'review-7:q22':  Object.freeze({ skill: 'gibbs', context: 'review', itemType: 'mc',      evidenceGroup: 'review-7:q22' }),
});

/**
 * Verified v1.0 Part 2 item registry (src/data/u2.js & src/data/review.js at e0769e9).
 * Pre-instruction #predict items are excluded.
 */
export const PART2_ITEMS = Object.freeze({
  // Lesson Try questions (14 total: 10 numeric, 4 MC)
  '2.1:try':  Object.freeze({ part: 'u2', kind: 'try', context: 'lesson', itemType: 'numeric', group: 'thermo' }),
  '2.2:try':  Object.freeze({ part: 'u2', kind: 'try', context: 'lesson', itemType: 'numeric', group: 'thermo' }),
  '2.3:try':  Object.freeze({ part: 'u2', kind: 'try', context: 'lesson', itemType: 'numeric', group: 'thermo' }),
  '2.4:try':  Object.freeze({ part: 'u2', kind: 'try', context: 'lesson', itemType: 'numeric', group: 'thermo' }),
  '2.5:try':  Object.freeze({ part: 'u2', kind: 'try', context: 'lesson', itemType: 'numeric', group: 'thermo' }),
  '2.6:try':  Object.freeze({ part: 'u2', kind: 'try', context: 'lesson', itemType: 'numeric', group: 'thermo' }),
  '2.7:try':  Object.freeze({ part: 'u2', kind: 'try', context: 'lesson', itemType: 'numeric', group: 'light' }),
  '2.8:try':  Object.freeze({ part: 'u2', kind: 'try', context: 'lesson', itemType: 'numeric', group: 'light' }),
  '2.9:try':  Object.freeze({ part: 'u2', kind: 'try', context: 'lesson', itemType: 'mc',      group: 'config' }),
  '2.10:try': Object.freeze({ part: 'u2', kind: 'try', context: 'lesson', itemType: 'numeric', group: 'config' }),
  '2.11:try': Object.freeze({ part: 'u2', kind: 'try', context: 'lesson', itemType: 'numeric', group: 'config' }),
  '2.12:try': Object.freeze({ part: 'u2', kind: 'try', context: 'lesson', itemType: 'mc',      group: 'pes' }),
  '2.13:try': Object.freeze({ part: 'u2', kind: 'try', context: 'lesson', itemType: 'mc',      group: 'trends' }),
  '2.14:try': Object.freeze({ part: 'u2', kind: 'try', context: 'lesson', itemType: 'mc',      group: 'trends' }),

  // Lesson deeper.js practice items (34 total: verified itemTypes from u2.js)
  '2.2:p0':   Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'mc',      group: 'thermo' }),
  '2.2:p1':   Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'numeric', group: 'thermo' }),
  '2.2:p2':   Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'mc',      group: 'thermo' }),
  '2.4:p0':   Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'numeric', group: 'thermo' }),
  '2.4:p1':   Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'numeric', group: 'thermo' }),
  '2.4:p2':   Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'numeric', group: 'thermo' }),
  '2.4:p3':   Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'mc',      group: 'thermo' }),
  '2.4:p4':   Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'mc',      group: 'thermo' }),
  '2.4:p5':   Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'mc',      group: 'thermo' }),
  '2.4:p6':   Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'numeric', group: 'thermo' }),
  '2.4:p7':   Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'mc',      group: 'thermo' }),
  '2.4:p8':   Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'mc',      group: 'thermo' }),
  '2.4:p9':   Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'mc',      group: 'thermo' }),
  '2.7:p0':   Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'mc',      group: 'light' }),
  '2.7:p1':   Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'numeric', group: 'light' }),
  '2.7:p2':   Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'mc',      group: 'light' }),
  '2.7:p3':   Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'mc',      group: 'light' }),
  '2.10:p0':  Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'mc',      group: 'config' }),
  '2.10:p1':  Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'mc',      group: 'config' }),
  '2.10:p2':  Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'numeric', group: 'config' }),
  '2.10:p3':  Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'numeric', group: 'config' }),
  '2.13:p0':  Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'mc',      group: 'trends' }),
  '2.13:p1':  Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'mc',      group: 'trends' }),
  '2.13:p2':  Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'mc',      group: 'trends' }),
  '2.13:p3':  Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'numeric', group: 'trends' }),
  '2.13:p4':  Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'mc',      group: 'trends' }),
  '2.14:p0':  Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'mc',      group: 'trends' }),
  '2.14:p1':  Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'mc',      group: 'trends' }),
  '2.14:p2':  Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'mc',      group: 'trends' }),
  '2.14:p3':  Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'numeric', group: 'trends' }),
  '2.14:p4':  Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'mc',      group: 'trends' }),
  '2.14:p5':  Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'mc',      group: 'trends' }),
  '2.14:p6':  Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'mc',      group: 'trends' }),
  '2.14:p7':  Object.freeze({ part: 'u2', kind: 'practice', context: 'lesson', itemType: 'mc',      group: 'trends' }),

  // Part 2 Review questions (18 total, all MC)
  'review-2:q1':  Object.freeze({ part: 'u2', kind: 'review', context: 'review', itemType: 'mc', group: 'thermo' }),
  'review-2:q2':  Object.freeze({ part: 'u2', kind: 'review', context: 'review', itemType: 'mc', group: 'thermo' }),
  'review-2:q3':  Object.freeze({ part: 'u2', kind: 'review', context: 'review', itemType: 'mc', group: 'thermo' }),
  'review-2:q4':  Object.freeze({ part: 'u2', kind: 'review', context: 'review', itemType: 'mc', group: 'thermo' }),
  'review-2:q5':  Object.freeze({ part: 'u2', kind: 'review', context: 'review', itemType: 'mc', group: 'thermo' }),
  'review-2:q6':  Object.freeze({ part: 'u2', kind: 'review', context: 'review', itemType: 'mc', group: 'config' }),
  'review-2:q7':  Object.freeze({ part: 'u2', kind: 'review', context: 'review', itemType: 'mc', group: 'config' }),
  'review-2:q8':  Object.freeze({ part: 'u2', kind: 'review', context: 'review', itemType: 'mc', group: 'trends' }),
  'review-2:q9':  Object.freeze({ part: 'u2', kind: 'review', context: 'review', itemType: 'mc', group: 'config' }),
  'review-2:q10': Object.freeze({ part: 'u2', kind: 'review', context: 'review', itemType: 'mc', group: 'thermo' }),
  'review-2:q11': Object.freeze({ part: 'u2', kind: 'review', context: 'review', itemType: 'mc', group: 'thermo' }),
  'review-2:q12': Object.freeze({ part: 'u2', kind: 'review', context: 'review', itemType: 'mc', group: 'pes' }),
  'review-2:q13': Object.freeze({ part: 'u2', kind: 'review', context: 'review', itemType: 'mc', group: 'pes' }),
  'review-2:q14': Object.freeze({ part: 'u2', kind: 'review', context: 'review', itemType: 'mc', group: 'trends' }),
  'review-2:q15': Object.freeze({ part: 'u2', kind: 'review', context: 'review', itemType: 'mc', group: 'pes' }),
  'review-2:q16': Object.freeze({ part: 'u2', kind: 'review', context: 'review', itemType: 'mc', group: 'light' }),
  'review-2:q17': Object.freeze({ part: 'u2', kind: 'review', context: 'review', itemType: 'mc', group: 'light' }),
  'review-2:q18': Object.freeze({ part: 'u2', kind: 'review', context: 'review', itemType: 'mc', group: 'config' }),
});

export const SKILL_RULES = Object.freeze({
  pes: Object.freeze({
    windowProficient: 4,
    windowMastery: 5,
    minNumericProficient: 0, // v1.0 has 0 numeric PES items
    minNumericMastery: 0,
    minLessonMastery: 1,
    minReviewMastery: 2,     // at least 2 distinct fresh items from {q12, q13, q15}
    maxMysteryVariants: 2,   // only first 2 distinct mystery Z variants enter mastery & rolling window
  }),
  gibbs: Object.freeze({
    windowProficient: 4,
    windowMastery: 5,
    minNumericProficient: 1,
    minNumericMastery: 2,    // requires 2 independent numeric evidence groups (p0+p1 count as 1)
    minLessonMastery: 1,
    minReviewMastery: 1,
    maxMysteryVariants: 0,
  }),
});

/** Resolves a canonical itemId to its verified skill-mastery metadata, or null if excluded/unknown. */
export function resolveItem(itemId) {
  if (typeof itemId !== 'string') return null;
  if (Object.hasOwn(FIXED_ITEMS, itemId)) return { itemId, ...FIXED_ITEMS[itemId] };
  const m = /^2\.12:mystery:(\d+)$/.exec(itemId);
  if (m) {
    const z = Number(m[1]);
    if (z >= 3 && z <= 20) {
      return { itemId, skill: 'pes', context: 'lesson', itemType: 'mystery', evidenceGroup: itemId, z };
    }
  }
  return null;
}

/**
 * Verified v1.0 Part 3 item registry (src/data/u3.js & src/data/review.js at e0769e9).
 * 100 items: 14 Try (11 AP core 3.1–3.11 + 3 College ext 3.12–3.14; the 3.12 Try is a College-extension block), 62 Practice (all AP core),
 * 24 Review (19 AP core Q1–Q19 + 5 College ext Q20–Q24). Pre-instruction #predict items are excluded.
 */
export const PART3_ITEMS = Object.freeze({
  // Lesson Try questions (14 total: 7 MC, 7 numeric; 3.12, 3.13 & 3.14 Try are College extensions)
  '3.1:try':  Object.freeze({ part: 'u3', kind: 'try', context: 'lesson', itemType: 'mc',      ext: false, group: 'bond-type' }),
  '3.2:try':  Object.freeze({ part: 'u3', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'lewis' }),
  '3.3:try':  Object.freeze({ part: 'u3', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'resonance' }),
  '3.4:try':  Object.freeze({ part: 'u3', kind: 'try', context: 'lesson', itemType: 'mc',      ext: false, group: 'lewis' }),
  '3.5:try':  Object.freeze({ part: 'u3', kind: 'try', context: 'lesson', itemType: 'mc',      ext: false, group: 'shape' }),
  '3.6:try':  Object.freeze({ part: 'u3', kind: 'try', context: 'lesson', itemType: 'mc',      ext: false, group: 'polarity' }),
  '3.7:try':  Object.freeze({ part: 'u3', kind: 'try', context: 'lesson', itemType: 'mc',      ext: false, group: 'hybrid' }),
  '3.8:try':  Object.freeze({ part: 'u3', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'sigmapi' }),
  '3.9:try':  Object.freeze({ part: 'u3', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'bond-energy' }),
  '3.10:try': Object.freeze({ part: 'u3', kind: 'try', context: 'lesson', itemType: 'mc',      ext: false, group: 'imf-hbond' }),
  '3.11:try': Object.freeze({ part: 'u3', kind: 'try', context: 'lesson', itemType: 'mc',      ext: false, group: 'imf-hbond' }),
  '3.12:try': Object.freeze({ part: 'u3', kind: 'try', context: 'lesson', itemType: 'numeric', ext: true,  group: 'solids' }),
  '3.13:try': Object.freeze({ part: 'u3', kind: 'try', context: 'lesson', itemType: 'numeric', ext: true,  group: 'solids' }),
  '3.14:try': Object.freeze({ part: 'u3', kind: 'try', context: 'lesson', itemType: 'numeric', ext: true,  group: 'solids' }),

  // Lesson deeper.js practice items (62 total: verified itemTypes from src/data/u3.js)
  '3.1:p0':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'bond-type' }),
  '3.1:p1':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'bond-type' }),
  '3.1:p2':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'bond-type' }),
  '3.1:p3':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'bond-type' }),
  '3.1:p4':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'bond-type' }),
  '3.1:p5':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'bond-type' }),
  '3.1:p6':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'bond-type' }),
  '3.1:p7':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'bond-type' }),
  '3.1:p8':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'bond-type' }),
  '3.3:p0':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'resonance' }),
  '3.3:p1':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'resonance' }),
  '3.3:p2':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'resonance' }),
  '3.3:p3':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'resonance' }),
  '3.4:p0':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'lewis' }),
  '3.5:p0':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'shape' }),
  '3.5:p1':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'shape' }),
  '3.5:p2':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'shape' }),
  '3.5:p3':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'shape' }),
  '3.5:p4':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'shape' }),
  '3.6:p0':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'polarity' }),
  '3.6:p1':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'polarity' }),
  '3.6:p2':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'polarity' }),
  '3.6:p3':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'polarity' }),
  '3.6:p4':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'polarity' }),
  '3.7:p0':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'hybrid' }),
  '3.7:p1':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'hybrid' }),
  '3.7:p2':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'hybrid' }),
  '3.7:p3':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'hybrid' }),
  '3.8:p0':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'sigmapi' }),
  '3.8:p1':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'sigmapi' }),
  '3.8:p2':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'sigmapi' }),
  '3.8:p3':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'sigmapi' }),
  '3.8:p4':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'sigmapi' }),
  '3.9:p0':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'bond-energy' }),
  '3.9:p1':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'bond-energy' }),
  '3.9:p2':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'bond-energy' }),
  '3.9:p3':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'bond-energy' }),
  '3.9:p4':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'bond-energy' }),
  '3.9:p5':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'bond-energy' }),
  '3.9:p6':   Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'bond-energy' }),
  '3.10:p0':  Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'imf-dipole' }),
  '3.10:p1':  Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'imf-dispersion' }),
  '3.10:p2':  Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'imf-dipole' }),
  '3.10:p3':  Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'imf-hbond' }),
  '3.11:p0':  Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'imf-other' }),
  '3.11:p1':  Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'imf-other' }),
  '3.11:p2':  Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'imf-hbond' }),
  '3.11:p3':  Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'imf-dispersion' }),
  '3.11:p4':  Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'imf-other' }),
  '3.11:p5':  Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'imf-dispersion' }),
  '3.12:p0':  Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'solids' }),
  '3.12:p1':  Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'solids' }),
  '3.12:p2':  Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'solids' }),
  '3.12:p3':  Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'solids' }),
  '3.12:p4':  Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'solids' }),
  '3.12:p5':  Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'solids' }),
  '3.12:p6':  Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'solids' }),
  '3.12:p7':  Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'solids' }),
  '3.12:p8':  Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'solids' }),
  '3.12:p9':  Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'solids' }),
  '3.12:p10': Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'solids' }),
  '3.12:p11': Object.freeze({ part: 'u3', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'solids' }),

  // Part 3 Review questions (24 total, all MC: Q1–Q19 AP core, Q20–Q24 College ext)
  'review-3:q1':  Object.freeze({ part: 'u3', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'bond-type' }),
  'review-3:q2':  Object.freeze({ part: 'u3', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'bond-type' }),
  'review-3:q3':  Object.freeze({ part: 'u3', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'lewis' }),
  'review-3:q4':  Object.freeze({ part: 'u3', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'lewis' }),
  'review-3:q5':  Object.freeze({ part: 'u3', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'resonance' }),
  'review-3:q6':  Object.freeze({ part: 'u3', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'resonance' }),
  'review-3:q7':  Object.freeze({ part: 'u3', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'lewis' }),
  'review-3:q8':  Object.freeze({ part: 'u3', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'shape' }),
  'review-3:q9':  Object.freeze({ part: 'u3', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'shape' }),
  'review-3:q10': Object.freeze({ part: 'u3', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'polarity' }),
  'review-3:q11': Object.freeze({ part: 'u3', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'polarity' }),
  'review-3:q12': Object.freeze({ part: 'u3', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'hybrid' }),
  'review-3:q13': Object.freeze({ part: 'u3', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'sigmapi' }),
  'review-3:q14': Object.freeze({ part: 'u3', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'bond-energy' }),
  'review-3:q15': Object.freeze({ part: 'u3', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'imf-dipole' }),
  'review-3:q16': Object.freeze({ part: 'u3', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'imf-dipole' }),
  'review-3:q17': Object.freeze({ part: 'u3', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'imf-hbond' }),
  'review-3:q18': Object.freeze({ part: 'u3', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'imf-dispersion' }),
  'review-3:q19': Object.freeze({ part: 'u3', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'solids' }),
  'review-3:q20': Object.freeze({ part: 'u3', kind: 'review', context: 'review', itemType: 'mc', ext: true,  group: 'solids' }),
  'review-3:q21': Object.freeze({ part: 'u3', kind: 'review', context: 'review', itemType: 'mc', ext: true,  group: 'solids' }),
  'review-3:q22': Object.freeze({ part: 'u3', kind: 'review', context: 'review', itemType: 'mc', ext: true,  group: 'solids' }),
  'review-3:q23': Object.freeze({ part: 'u3', kind: 'review', context: 'review', itemType: 'mc', ext: true,  group: 'solids' }),
  'review-3:q24': Object.freeze({ part: 'u3', kind: 'review', context: 'review', itemType: 'mc', ext: true,  group: 'solids' }),
});

/**
 * Verified Part 4 item registry (src/data/u4.js & src/data/review.js).
 * 144 items: 16 Try (14 AP core 4.1–4.14 + 2 College ext 4.15–4.16 in registry), 104 Practice (85 AP core + 19 College ext,
 * including 4.7:p1 in registry), 24 Review (20 AP core Q1–Q20 + 4 College ext Q21–Q24). Pre-instruction #predict items are excluded.
 */
export const PART4_ITEMS = Object.freeze({
  // Lesson Try questions (16 total: 7 MC, 9 numeric; 4.15 & 4.16 Try classified College in registry)
  '4.1:try':  Object.freeze({ part: 'u4', kind: 'try', context: 'lesson', itemType: 'mc',      ext: false, group: 'collision-temp' }),
  '4.2:try':  Object.freeze({ part: 'u4', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'rate' }),
  '4.3:try':  Object.freeze({ part: 'u4', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'rate-law' }),
  '4.4:try':  Object.freeze({ part: 'u4', kind: 'try', context: 'lesson', itemType: 'mc',      ext: false, group: 'rate-law' }),
  '4.5:try':  Object.freeze({ part: 'u4', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'integrated' }),
  '4.6:try':  Object.freeze({ part: 'u4', kind: 'try', context: 'lesson', itemType: 'mc',      ext: false, group: 'integrated' }),
  '4.7:try':  Object.freeze({ part: 'u4', kind: 'try', context: 'lesson', itemType: 'mc',      ext: false, group: 'collision-temp' }),
  '4.8:try':  Object.freeze({ part: 'u4', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'profile' }),
  '4.9:try':  Object.freeze({ part: 'u4', kind: 'try', context: 'lesson', itemType: 'mc',      ext: false, group: 'mechanism' }),
  '4.10:try': Object.freeze({ part: 'u4', kind: 'try', context: 'lesson', itemType: 'mc',      ext: false, group: 'mechanism' }),
  '4.11:try': Object.freeze({ part: 'u4', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'gas-law' }),
  '4.12:try': Object.freeze({ part: 'u4', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'gas-law' }),
  '4.13:try': Object.freeze({ part: 'u4', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'gas-law' }),
  '4.14:try': Object.freeze({ part: 'u4', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'mixture' }),
  '4.15:try': Object.freeze({ part: 'u4', kind: 'try', context: 'lesson', itemType: 'numeric', ext: true,  group: 'gas-behavior' }),
  '4.16:try': Object.freeze({ part: 'u4', kind: 'try', context: 'lesson', itemType: 'numeric', ext: true,  group: 'gas-behavior' }),

  // Lesson deeper.js practice items (104 total: verified itemTypes from src/data/u4.js)
  '4.3:p0':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'rate-law' }),
  '4.3:p1':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'rate-law' }),
  '4.3:p2':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'rate-law' }),
  '4.3:p3':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'rate-law' }),
  '4.3:p4':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'rate-law' }),
  '4.3:p5':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'rate-law' }),
  '4.4:p0':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'rate-law' }),
  '4.4:p1':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'rate-law' }),
  '4.4:p2':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'rate-law' }),
  '4.4:p3':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'rate-law' }),
  '4.4:p4':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'rate-law' }),
  '4.4:p5':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'rate-law' }),
  '4.4:p6':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'rate-law' }),
  '4.5:p0':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'integrated' }),
  '4.5:p1':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'integrated' }),
  '4.5:p2':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'integrated' }),
  '4.5:p3':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'integrated' }),
  '4.5:p4':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'integrated' }),
  '4.5:p5':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'integrated' }),
  '4.5:p6':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'integrated' }),
  '4.6:p0':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'integrated' }),
  '4.6:p1':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'integrated' }),
  '4.6:p2':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'integrated' }),
  '4.6:p3':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'integrated' }),
  '4.6:p4':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'integrated' }),
  '4.6:p5':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'integrated' }),
  '4.6:p6':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'integrated' }),
  '4.7:p0':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: true,  group: 'arrhenius' }),
  '4.7:p1':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'arrhenius' }),
  '4.7:p2':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'collision-temp' }),
  '4.7:p3':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: true,  group: 'arrhenius' }),
  '4.7:p4':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: true,  group: 'arrhenius' }),
  '4.8:p0':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'profile' }),
  '4.8:p1':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'profile' }),
  '4.8:p2':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'profile' }),
  '4.8:p3':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'profile' }),
  '4.9:p0':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'mechanism' }),
  '4.9:p1':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'mechanism' }),
  '4.9:p2':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'mechanism' }),
  '4.9:p3':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'mechanism' }),
  '4.9:p4':   Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'mechanism' }),
  '4.10:p0':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'mechanism' }),
  '4.10:p1':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'mechanism' }),
  '4.10:p2':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'mechanism' }),
  '4.10:p3':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'profile' }),
  '4.10:p4':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: true,  group: 'arrhenius' }),
  '4.10:p5':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'mechanism' }),
  '4.10:p6':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'mechanism' }),
  '4.10:p7':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'mechanism' }),
  '4.10:p8':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'mechanism' }),
  '4.10:p9':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'mechanism' }),
  '4.11:p0':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'gas-law' }),
  '4.11:p1':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'gas-law' }),
  '4.11:p2':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'gas-law' }),
  '4.11:p3':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'gas-law' }),
  '4.11:p4':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'gas-law' }),
  '4.11:p5':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'gas-law' }),
  '4.11:p6':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'gas-law' }),
  '4.11:p7':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'gas-law' }),
  '4.12:p0':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'gas-law' }),
  '4.12:p1':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'gas-law' }),
  '4.12:p2':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'gas-law' }),
  '4.12:p3':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'gas-law' }),
  '4.12:p4':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'gas-law' }),
  '4.12:p5':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'gas-behavior' }),
  '4.12:p6':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'gas-law' }),
  '4.12:p7':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'gas-law' }),
  '4.13:p0':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'gas-law' }),
  '4.13:p1':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'gas-law' }),
  '4.13:p2':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'gas-law' }),
  '4.13:p3':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'gas-law' }),
  '4.13:p4':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'gas-law' }),
  '4.13:p5':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'gas-law' }),
  '4.13:p6':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'gas-law' }),
  '4.13:p7':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'gas-law' }),
  '4.14:p0':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'mixture' }),
  '4.14:p1':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'mixture' }),
  '4.14:p2':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'mixture' }),
  '4.14:p3':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: true,  group: 'mixture' }),
  '4.14:p4':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'mixture' }),
  '4.14:p5':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'mixture' }),
  '4.14:p6':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'mixture' }),
  '4.14:p7':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'mixture' }),
  '4.14:p8':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'mixture' }),
  '4.15:p0':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'gas-behavior' }),
  '4.15:p1':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'gas-behavior' }),
  '4.15:p2':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: true,  group: 'gas-behavior' }),
  '4.15:p3':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'gas-behavior' }),
  '4.15:p4':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: true,  group: 'gas-behavior' }),
  '4.15:p5':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'gas-behavior' }),
  '4.15:p6':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: true,  group: 'gas-behavior' }),
  '4.15:p7':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'gas-behavior' }),
  '4.15:p8':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'gas-behavior' }),
  '4.15:p9':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'gas-behavior' }),
  '4.16:p0':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'gas-behavior' }),
  '4.16:p1':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'gas-behavior' }),
  '4.16:p2':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: true,  group: 'gas-behavior' }),
  '4.16:p3':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'gas-behavior' }),
  '4.16:p4':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'gas-behavior' }),
  '4.16:p5':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: true,  group: 'gas-behavior' }),
  '4.16:p6':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'gas-behavior' }),
  '4.16:p7':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'gas-behavior' }),
  '4.16:p8':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'gas-behavior' }),
  '4.16:p9':  Object.freeze({ part: 'u4', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: true,  group: 'gas-behavior' }),

  // Part 4 Review questions (24 total, all MC: Q1–Q20 AP core, Q21–Q24 College ext)
  'review-4:q1':  Object.freeze({ part: 'u4', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'collision-temp' }),
  'review-4:q2':  Object.freeze({ part: 'u4', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'rate' }),
  'review-4:q3':  Object.freeze({ part: 'u4', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'rate-law' }),
  'review-4:q4':  Object.freeze({ part: 'u4', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'rate-law' }),
  'review-4:q5':  Object.freeze({ part: 'u4', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'rate-law' }),
  'review-4:q6':  Object.freeze({ part: 'u4', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'integrated' }),
  'review-4:q7':  Object.freeze({ part: 'u4', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'integrated' }),
  'review-4:q8':  Object.freeze({ part: 'u4', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'integrated' }),
  'review-4:q9':  Object.freeze({ part: 'u4', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'collision-temp' }),
  'review-4:q10': Object.freeze({ part: 'u4', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'profile' }),
  'review-4:q11': Object.freeze({ part: 'u4', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'mechanism' }),
  'review-4:q12': Object.freeze({ part: 'u4', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'mechanism' }),
  'review-4:q13': Object.freeze({ part: 'u4', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'mechanism' }),
  'review-4:q14': Object.freeze({ part: 'u4', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'mechanism' }),
  'review-4:q15': Object.freeze({ part: 'u4', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'gas-law' }),
  'review-4:q16': Object.freeze({ part: 'u4', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'gas-law' }),
  'review-4:q17': Object.freeze({ part: 'u4', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'gas-law' }),
  'review-4:q18': Object.freeze({ part: 'u4', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'mixture' }),
  'review-4:q19': Object.freeze({ part: 'u4', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'gas-behavior' }),
  'review-4:q20': Object.freeze({ part: 'u4', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'gas-behavior' }),
  'review-4:q21': Object.freeze({ part: 'u4', kind: 'review', context: 'review', itemType: 'mc', ext: true,  group: 'arrhenius' }),
  'review-4:q22': Object.freeze({ part: 'u4', kind: 'review', context: 'review', itemType: 'mc', ext: true,  group: 'mixture' }),
  'review-4:q23': Object.freeze({ part: 'u4', kind: 'review', context: 'review', itemType: 'mc', ext: true,  group: 'gas-behavior' }),
  'review-4:q24': Object.freeze({ part: 'u4', kind: 'review', context: 'review', itemType: 'mc', ext: true,  group: 'gas-behavior' }),
});

/**
 * Verified Part 5 item registry (src/data/u5.js & src/data/review.js at e1ff7b4).
 * Pre-instruction #predict items are excluded.
 * Registry-only College classification: review-5:q5 (Kc -> Kp conversion, CED exclusion 7.3.A.1);
 * 5.3:p5 stays AP core; 5.3:try and 16 practice items follow u5.js classify.blocks; review-5:q21–q24 follow review.js ext.
 * All College items remain eligible for optional Part 5 credit when solved.
 */
export const PART5_ITEMS = Object.freeze({
  // Lesson Try questions (9 total: 8 AP core 5.1–5.2, 5.4–5.9; 1 College ext 5.3:try)
  '5.1:try': Object.freeze({ part: 'u5', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'dynamic' }),
  '5.2:try': Object.freeze({ part: 'u5', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'expressions' }),
  '5.3:try': Object.freeze({ part: 'u5', kind: 'try', context: 'lesson', itemType: 'numeric', ext: true,  group: 'expressions' }),
  '5.4:try': Object.freeze({ part: 'u5', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'combining' }),
  '5.5:try': Object.freeze({ part: 'u5', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'k-from-data' }),
  '5.6:try': Object.freeze({ part: 'u5', kind: 'try', context: 'lesson', itemType: 'mc',      ext: false, group: 'q-direction' }),
  '5.7:try': Object.freeze({ part: 'u5', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'eq-amounts' }),
  '5.8:try': Object.freeze({ part: 'u5', kind: 'try', context: 'lesson', itemType: 'mc',      ext: false, group: 'lechat-qv' }),
  '5.9:try': Object.freeze({ part: 'u5', kind: 'try', context: 'lesson', itemType: 'mc',      ext: false, group: 'lechat-tk' }),

  // Lesson deeper.js practice items (98 total: 82 AP core, 16 College ext)
  '5.1:p0':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'dynamic' }),
  '5.1:p1':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'dynamic' }),
  '5.1:p2':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'dynamic' }),
  '5.1:p3':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'dynamic' }),
  '5.1:p4':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'dynamic' }),
  '5.1:p5':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'dynamic' }),
  '5.1:p6':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'dynamic' }),
  '5.1:p7':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'dynamic' }),
  '5.1:p8':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'dynamic' }),
  '5.1:p9':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'dynamic' }),
  '5.2:p0':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'expressions' }),
  '5.2:p1':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'expressions' }),
  '5.2:p2':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'expressions' }),
  '5.2:p3':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'expressions' }),
  '5.2:p4':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'expressions' }),
  '5.2:p5':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'expressions' }),
  '5.2:p6':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'expressions' }),
  '5.2:p7':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'expressions' }),
  '5.2:p8':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'expressions' }),
  '5.2:p9':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'expressions' }),
  '5.2:p10': Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'expressions' }),
  '5.3:p0':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'expressions' }),
  '5.3:p1':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'expressions' }),
  '5.3:p2':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: true,  group: 'expressions' }),
  '5.3:p3':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: true,  group: 'expressions' }),
  '5.3:p4':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'expressions' }),
  '5.3:p5':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'expressions' }),
  '5.3:p6':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'expressions' }),
  '5.3:p7':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'expressions' }),
  '5.3:p8':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'expressions' }),
  '5.3:p9':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'expressions' }),
  '5.3:p10': Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'expressions' }),
  '5.4:p0':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'combining' }),
  '5.4:p1':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'combining' }),
  '5.4:p2':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'combining' }),
  '5.4:p3':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'combining' }),
  '5.4:p4':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'combining' }),
  '5.4:p5':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'combining' }),
  '5.4:p6':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'combining' }),
  '5.4:p7':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'combining' }),
  '5.4:p8':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'combining' }),
  '5.4:p9':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'combining' }),
  '5.4:p10': Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: true,  group: 'combining' }),
  '5.5:p0':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'k-from-data' }),
  '5.5:p1':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'k-from-data' }),
  '5.5:p2':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'k-from-data' }),
  '5.5:p3':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'k-from-data' }),
  '5.5:p4':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'k-from-data' }),
  '5.5:p5':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'k-from-data' }),
  '5.5:p6':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'k-from-data' }),
  '5.5:p7':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'k-from-data' }),
  '5.5:p8':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'k-from-data' }),
  '5.5:p9':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'k-from-data' }),
  '5.5:p10': Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'k-from-data' }),
  '5.6:p0':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'q-direction' }),
  '5.6:p1':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'q-direction' }),
  '5.6:p2':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'q-direction' }),
  '5.6:p3':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'q-direction' }),
  '5.6:p4':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'q-direction' }),
  '5.6:p5':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'q-direction' }),
  '5.6:p6':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'q-direction' }),
  '5.6:p7':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'q-direction' }),
  '5.6:p8':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'q-direction' }),
  '5.6:p9':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'q-direction' }),
  '5.6:p10': Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'q-direction' }),
  '5.7:p0':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'eq-amounts' }),
  '5.7:p1':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'eq-amounts' }),
  '5.7:p2':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'eq-amounts' }),
  '5.7:p3':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'eq-amounts' }),
  '5.7:p4':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'eq-amounts' }),
  '5.7:p5':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'eq-amounts' }),
  '5.7:p6':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'eq-amounts' }),
  '5.7:p7':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'eq-amounts' }),
  '5.7:p8':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'eq-amounts' }),
  '5.7:p9':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'eq-amounts' }),
  '5.7:p10': Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'eq-amounts' }),
  '5.8:p0':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'lechat-qv' }),
  '5.8:p1':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'lechat-qv' }),
  '5.8:p2':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'lechat-qv' }),
  '5.8:p3':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'lechat-qv' }),
  '5.8:p4':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'lechat-qv' }),
  '5.8:p5':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'lechat-qv' }),
  '5.8:p6':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'lechat-qv' }),
  '5.8:p7':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'lechat-qv' }),
  '5.8:p8':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'lechat-qv' }),
  '5.8:p9':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'lechat-qv' }),
  '5.8:p10': Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'lechat-qv' }),
  '5.9:p0':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'lechat-tk' }),
  '5.9:p1':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'lechat-tk' }),
  '5.9:p2':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'lechat-tk' }),
  '5.9:p3':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'lechat-tk' }),
  '5.9:p4':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'lechat-tk' }),
  '5.9:p5':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'lechat-tk' }),
  '5.9:p6':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'lechat-tk' }),
  '5.9:p7':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'lechat-tk' }),
  '5.9:p8':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'lechat-tk' }),
  '5.9:p9':  Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'lechat-tk' }),
  '5.9:p10': Object.freeze({ part: 'u5', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: true,  group: 'lechat-tk' }),

  // Part 5 Review questions (24 total, all MC: 19 AP core Q1–Q4, Q6–Q20; 5 College ext Q5 registry-only + Q21–Q24)
  'review-5:q1':  Object.freeze({ part: 'u5', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'dynamic' }),
  'review-5:q2':  Object.freeze({ part: 'u5', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'dynamic' }),
  'review-5:q3':  Object.freeze({ part: 'u5', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'expressions' }),
  'review-5:q4':  Object.freeze({ part: 'u5', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'expressions' }),
  'review-5:q5':  Object.freeze({ part: 'u5', kind: 'review', context: 'review', itemType: 'mc', ext: true,  group: 'expressions' }),
  'review-5:q6':  Object.freeze({ part: 'u5', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'combining' }),
  'review-5:q7':  Object.freeze({ part: 'u5', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'combining' }),
  'review-5:q8':  Object.freeze({ part: 'u5', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'k-from-data' }),
  'review-5:q9':  Object.freeze({ part: 'u5', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'k-from-data' }),
  'review-5:q10': Object.freeze({ part: 'u5', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'k-from-data' }),
  'review-5:q11': Object.freeze({ part: 'u5', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'q-direction' }),
  'review-5:q12': Object.freeze({ part: 'u5', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'eq-amounts' }),
  'review-5:q13': Object.freeze({ part: 'u5', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'eq-amounts' }),
  'review-5:q14': Object.freeze({ part: 'u5', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'eq-amounts' }),
  'review-5:q15': Object.freeze({ part: 'u5', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'lechat-qv' }),
  'review-5:q16': Object.freeze({ part: 'u5', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'lechat-qv' }),
  'review-5:q17': Object.freeze({ part: 'u5', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'lechat-qv' }),
  'review-5:q18': Object.freeze({ part: 'u5', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'lechat-qv' }),
  'review-5:q19': Object.freeze({ part: 'u5', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'lechat-tk' }),
  'review-5:q20': Object.freeze({ part: 'u5', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'lechat-tk' }),
  'review-5:q21': Object.freeze({ part: 'u5', kind: 'review', context: 'review', itemType: 'mc', ext: true,  group: 'lechat-qv' }),
  'review-5:q22': Object.freeze({ part: 'u5', kind: 'review', context: 'review', itemType: 'mc', ext: true,  group: 'lechat-tk' }),
  'review-5:q23': Object.freeze({ part: 'u5', kind: 'review', context: 'review', itemType: 'mc', ext: true,  group: 'expressions' }),
  'review-5:q24': Object.freeze({ part: 'u5', kind: 'review', context: 'review', itemType: 'mc', ext: true,  group: 'eq-amounts' }),
});

/**
 * Verified Part 6 item registry (src/data/u6.js & src/data/review.js at 68f0472).
 * Pre-instruction #predict items are excluded.
 * Registry-only College classification: review-6:q13 (pH change after adding strong acid to a buffer, CED exclusion 8.9.A.1)
 * and review-6:q19 (solubility as a function of pH, CED exclusion 8.11.A.1); review-6:q5 stays AP core.
 * 6.8:try and 20 practice items follow u6.js classify.blocks; review-6:q21–q24 follow review.js ext.
 * All College items remain eligible for optional Part 6 credit when solved.
 */
export const PART6_ITEMS = Object.freeze({
  // Lesson Try questions (12 total: 11 AP core 6.1–6.7, 6.9–6.12; 1 College ext 6.8:try)
  '6.1:try':  Object.freeze({ part: 'u6', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'kw-pairs' }),
  '6.2:try':  Object.freeze({ part: 'u6', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'kw-pairs' }),
  '6.3:try':  Object.freeze({ part: 'u6', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'weak-eq' }),
  '6.4:try':  Object.freeze({ part: 'u6', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'weak-eq' }),
  '6.5:try':  Object.freeze({ part: 'u6', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'salts-struct' }),
  '6.6:try':  Object.freeze({ part: 'u6', kind: 'try', context: 'lesson', itemType: 'mc',      ext: false, group: 'salts-struct' }),
  '6.7:try':  Object.freeze({ part: 'u6', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'buffers' }),
  '6.8:try':  Object.freeze({ part: 'u6', kind: 'try', context: 'lesson', itemType: 'numeric', ext: true,  group: 'buffer-response' }),
  '6.9:try':  Object.freeze({ part: 'u6', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'titration' }),
  '6.10:try': Object.freeze({ part: 'u6', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'ksp' }),
  '6.11:try': Object.freeze({ part: 'u6', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'common-ion-ph' }),
  '6.12:try': Object.freeze({ part: 'u6', kind: 'try', context: 'lesson', itemType: 'numeric', ext: false, group: 'precipitation' }),

  // Lesson deeper.js practice items (134 total: 114 AP core, 20 College ext)
  '6.1:p0':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'kw-pairs' }),
  '6.1:p1':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'kw-pairs' }),
  '6.1:p2':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'kw-pairs' }),
  '6.1:p3':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'kw-pairs' }),
  '6.1:p4':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'kw-pairs' }),
  '6.1:p5':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'kw-pairs' }),
  '6.1:p6':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'kw-pairs' }),
  '6.1:p7':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'kw-pairs' }),
  '6.1:p8':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'kw-pairs' }),
  '6.1:p9':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'kw-pairs' }),
  '6.1:p10':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: true,  group: 'kw-pairs' }),
  '6.2:p0':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'kw-pairs' }),
  '6.2:p1':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'kw-pairs' }),
  '6.2:p2':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'kw-pairs' }),
  '6.2:p3':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'kw-pairs' }),
  '6.2:p4':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'kw-pairs' }),
  '6.2:p5':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'kw-pairs' }),
  '6.2:p6':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'kw-pairs' }),
  '6.2:p7':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'kw-pairs' }),
  '6.2:p8':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'kw-pairs' }),
  '6.2:p9':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'kw-pairs' }),
  '6.2:p10':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'kw-pairs' }),
  '6.2:p11':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'kw-pairs' }),
  '6.3:p0':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'weak-eq' }),
  '6.3:p1':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'weak-eq' }),
  '6.3:p2':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'weak-eq' }),
  '6.3:p3':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'weak-eq' }),
  '6.3:p4':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'weak-eq' }),
  '6.3:p5':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'weak-eq' }),
  '6.3:p6':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'weak-eq' }),
  '6.3:p7':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'weak-eq' }),
  '6.3:p8':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'weak-eq' }),
  '6.3:p9':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: true,  group: 'weak-eq' }),
  '6.3:p10':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'weak-eq' }),
  '6.4:p0':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'weak-eq' }),
  '6.4:p1':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'weak-eq' }),
  '6.4:p2':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'weak-eq' }),
  '6.4:p3':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'weak-eq' }),
  '6.4:p4':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'weak-eq' }),
  '6.4:p5':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'weak-eq' }),
  '6.4:p6':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'weak-eq' }),
  '6.4:p7':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'weak-eq' }),
  '6.4:p8':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'weak-eq' }),
  '6.4:p9':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'weak-eq' }),
  '6.4:p10':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'weak-eq' }),
  '6.5:p0':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'salts-struct' }),
  '6.5:p1':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'salts-struct' }),
  '6.5:p2':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'salts-struct' }),
  '6.5:p3':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'salts-struct' }),
  '6.5:p4':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'salts-struct' }),
  '6.5:p5':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'salts-struct' }),
  '6.5:p6':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'salts-struct' }),
  '6.5:p7':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'salts-struct' }),
  '6.5:p8':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'salts-struct' }),
  '6.5:p9':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: true,  group: 'salts-struct' }),
  '6.5:p10':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'salts-struct' }),
  '6.6:p0':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'salts-struct' }),
  '6.6:p1':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'salts-struct' }),
  '6.6:p2':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'salts-struct' }),
  '6.6:p3':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'salts-struct' }),
  '6.6:p4':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'salts-struct' }),
  '6.6:p5':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'salts-struct' }),
  '6.6:p6':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'salts-struct' }),
  '6.6:p7':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'salts-struct' }),
  '6.6:p8':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'salts-struct' }),
  '6.6:p9':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'salts-struct' }),
  '6.6:p10':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'salts-struct' }),
  '6.7:p0':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'buffers' }),
  '6.7:p1':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'buffers' }),
  '6.7:p2':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'buffers' }),
  '6.7:p3':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'buffers' }),
  '6.7:p4':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'buffers' }),
  '6.7:p5':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'buffers' }),
  '6.7:p6':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'buffers' }),
  '6.7:p7':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'buffers' }),
  '6.7:p8':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'buffers' }),
  '6.7:p9':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'buffers' }),
  '6.7:p10':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'buffers' }),
  '6.8:p0':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: true,  group: 'buffer-response' }),
  '6.8:p1':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: true,  group: 'buffer-response' }),
  '6.8:p2':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'buffer-response' }),
  '6.8:p3':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: true,  group: 'buffer-response' }),
  '6.8:p4':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: true,  group: 'buffer-response' }),
  '6.8:p5':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'buffer-response' }),
  '6.8:p6':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'buffer-response' }),
  '6.8:p7':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'buffer-response' }),
  '6.8:p8':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'buffer-response' }),
  '6.8:p9':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: true,  group: 'buffer-response' }),
  '6.8:p10':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'buffer-response' }),
  '6.9:p0':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'titration' }),
  '6.9:p1':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'titration' }),
  '6.9:p2':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'titration' }),
  '6.9:p3':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'titration' }),
  '6.9:p4':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'titration' }),
  '6.9:p5':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'titration' }),
  '6.9:p6':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'titration' }),
  '6.9:p7':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'titration' }),
  '6.9:p8':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'titration' }),
  '6.9:p9':   Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'titration' }),
  '6.9:p10':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'titration' }),
  '6.10:p0':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'ksp' }),
  '6.10:p1':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'ksp' }),
  '6.10:p2':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'ksp' }),
  '6.10:p3':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'ksp' }),
  '6.10:p4':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'ksp' }),
  '6.10:p5':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'ksp' }),
  '6.10:p6':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'ksp' }),
  '6.10:p7':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'ksp' }),
  '6.10:p8':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'ksp' }),
  '6.10:p9':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'ksp' }),
  '6.10:p10': Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'ksp' }),
  '6.10:p11': Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'ksp' }),
  '6.11:p0':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'common-ion-ph' }),
  '6.11:p1':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'common-ion-ph' }),
  '6.11:p2':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'common-ion-ph' }),
  '6.11:p3':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'common-ion-ph' }),
  '6.11:p4':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: true,  group: 'common-ion-ph' }),
  '6.11:p5':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: true,  group: 'common-ion-ph' }),
  '6.11:p6':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'common-ion-ph' }),
  '6.11:p7':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'common-ion-ph' }),
  '6.11:p8':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'common-ion-ph' }),
  '6.11:p9':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: true,  group: 'common-ion-ph' }),
  '6.11:p10': Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: true,  group: 'common-ion-ph' }),
  '6.12:p0':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'precipitation' }),
  '6.12:p1':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'precipitation' }),
  '6.12:p2':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'precipitation' }),
  '6.12:p3':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'precipitation' }),
  '6.12:p4':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'precipitation' }),
  '6.12:p5':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'precipitation' }),
  '6.12:p6':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'precipitation' }),
  '6.12:p7':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'precipitation' }),
  '6.12:p8':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'numeric', ext: false, group: 'precipitation' }),
  '6.12:p9':  Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'precipitation' }),
  '6.12:p10': Object.freeze({ part: 'u6', kind: 'practice', context: 'lesson', itemType: 'mc',      ext: false, group: 'precipitation' }),

  // Part 6 Review questions (24 total, all MC: 18 AP core Q1–Q12, Q14–Q18, Q20; 6 College ext Q13 & Q19 registry-only + Q21–Q24)
  'review-6:q1':  Object.freeze({ part: 'u6', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'kw-pairs' }),
  'review-6:q2':  Object.freeze({ part: 'u6', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'kw-pairs' }),
  'review-6:q3':  Object.freeze({ part: 'u6', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'kw-pairs' }),
  'review-6:q4':  Object.freeze({ part: 'u6', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'kw-pairs' }),
  'review-6:q5':  Object.freeze({ part: 'u6', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'weak-eq' }),
  'review-6:q6':  Object.freeze({ part: 'u6', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'weak-eq' }),
  'review-6:q7':  Object.freeze({ part: 'u6', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'weak-eq' }),
  'review-6:q8':  Object.freeze({ part: 'u6', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'salts-struct' }),
  'review-6:q9':  Object.freeze({ part: 'u6', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'salts-struct' }),
  'review-6:q10': Object.freeze({ part: 'u6', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'salts-struct' }),
  'review-6:q11': Object.freeze({ part: 'u6', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'buffers' }),
  'review-6:q12': Object.freeze({ part: 'u6', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'buffers' }),
  'review-6:q13': Object.freeze({ part: 'u6', kind: 'review', context: 'review', itemType: 'mc', ext: true,  group: 'buffer-response' }),
  'review-6:q14': Object.freeze({ part: 'u6', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'buffer-response' }),
  'review-6:q15': Object.freeze({ part: 'u6', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'buffer-response' }),
  'review-6:q16': Object.freeze({ part: 'u6', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'titration' }),
  'review-6:q17': Object.freeze({ part: 'u6', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'titration' }),
  'review-6:q18': Object.freeze({ part: 'u6', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'ksp' }),
  'review-6:q19': Object.freeze({ part: 'u6', kind: 'review', context: 'review', itemType: 'mc', ext: true,  group: 'common-ion-ph' }),
  'review-6:q20': Object.freeze({ part: 'u6', kind: 'review', context: 'review', itemType: 'mc', ext: false, group: 'precipitation' }),
  'review-6:q21': Object.freeze({ part: 'u6', kind: 'review', context: 'review', itemType: 'mc', ext: true,  group: 'buffers' }),
  'review-6:q22': Object.freeze({ part: 'u6', kind: 'review', context: 'review', itemType: 'mc', ext: true,  group: 'buffer-response' }),
  'review-6:q23': Object.freeze({ part: 'u6', kind: 'review', context: 'review', itemType: 'mc', ext: true,  group: 'titration' }),
  'review-6:q24': Object.freeze({ part: 'u6', kind: 'review', context: 'review', itemType: 'mc', ext: true,  group: 'common-ion-ph' }),
});

/** Resolves a canonical itemId to its verified Part 2, Part 3, Part 4, Part 5 or Part 6 metadata, or null if not tracked. */
export function resolvePartItem(itemId) {
  if (typeof itemId !== 'string') return null;
  if (Object.hasOwn(PART2_ITEMS, itemId)) return { itemId, ...PART2_ITEMS[itemId] };
  if (Object.hasOwn(PART3_ITEMS, itemId)) return { itemId, ...PART3_ITEMS[itemId] };
  if (Object.hasOwn(PART4_ITEMS, itemId)) return { itemId, ...PART4_ITEMS[itemId] };
  if (Object.hasOwn(PART5_ITEMS, itemId)) return { itemId, ...PART5_ITEMS[itemId] };
  if (Object.hasOwn(PART6_ITEMS, itemId)) return { itemId, ...PART6_ITEMS[itemId] };
  return null;
}

function emptySkill() {
  return {
    items: {},               // itemId -> per-item record
    groups: {},              // evidenceGroup -> group mastery/rolling record
    firstAttemptOrder: [],   // ordered evidenceGroup ids eligible for rolling window
    mysteryCounted: [],      // up to maxMysteryVariants distinct mystery itemIds that entered mastery/window
    earnedMastery: 'unassessed',
  };
}

function emptyPart2() {
  return {
    items: {},               // itemId -> { attempts, assistedEver, everSolved, everUnassistedSolve }
    hessSolved: [],          // distinct target indices in [0, 1, 2]
    m210Exceptions: [],      // distinct Z in [24, 29]
    achievements: [],        // visible achievements: 'u2-hess-architect' | 'u2-energy-bookkeeper' | 'u2-periodic-navigator'
    hidden: [],              // hidden achievements: 'u2-exception-spotter' (excluded from completion totals)
    complete: false,
  };
}

function emptyPart3() {
  return {
    items: {},               // itemId -> { attempts, assistedEver, everSolved, everUnassistedSolve }
    m31Exceptions: [],       // distinct directions in ['covalent-over-1.8', 'ionic-under-1.8']
    m35LonePairDomains: [],  // distinct domain counts in [3, 4, 5, 6] visited with lp >= 1
    m36Inspected: [],        // distinct molecules from M36_TRACKED
    achievements: [],        // visible achievements: 'u3-shape-symmetry' | 'u3-force-of-attraction' | 'u3-bond-accountant'
    hidden: [],              // hidden achievements: 'u3-scale-breaker' (excluded from completion totals)
    complete: false,
  };
}

function emptyPart4() {
  return {
    items: {},               // itemId -> { attempts, assistedEver, everSolved, everUnassistedSolve }
    m44SetsCompleted: [],    // distinct set indices in [0, 1, 2] with every species order found
    m46OrdersRevealed: [],   // distinct orders in [0, 1, 2] revealed after prediction
    m49Checks: [],           // distinct 'mechId:agree|disagree' pairs from M49_CHECKS
    achievements: [],        // visible achievements: 'u4-rate-law-detective' | 'u4-reaction-pathfinder' | 'u4-gas-law-navigator'
    hidden: [],              // hidden achievements: 'u4-limit-finder' (excluded from completion totals)
    complete: false,
  };
}

function emptyPart5() {
  return {
    items: {},               // itemId -> { attempts, assistedEver, everSolved, everUnassistedSolve }
    m56Directions: [],       // distinct directions in ['forward', 'reverse'] predicted right and run
    m58QShift: false,        // deliberate 5.8 disturbance changing Q (kChanged=false, direction!=='none')
    m59KShift: false,        // deliberate 5.9 temperature disturbance changing K (kChanged=true, direction!=='none')
    m58SolidExhausted: false,// deliberate 5.8 CaCO3 disturbance exhausting a solid with Q != K (tol 1e-9)
    achievements: [],        // visible achievements: 'u5-shift-detective' | 'u5-constant-architect' | 'u5-equilibrium-solver'
    hidden: [],              // hidden achievements: 'u5-stopped-short' (excluded from completion totals)
    complete: false,
  };
}

function emptyPart6() {
  return {
    items: {},               // itemId -> { attempts, assistedEver, everSolved, everUnassistedSolve }
    m678BufferResist: false, // 6.7/6.8 correct "Less than 0.1" prediction on a revealed addition the buffer resists
    m69Regimes: [],          // distinct equivalence-point regimes in ['at', 'above', 'below'] predicted right in 6.9
    m68Regimes: [],          // revealed 6.8 additions seen: 'resisted' and/or 'broken' (hidden Breaking Point)
    achievements: [],        // visible achievements: 'u6-titration-detective' | 'u6-acid-base-analyst' | 'u6-solubility-strategist'
    hidden: [],              // hidden achievements: 'u6-breaking-point' (excluded from completion totals)
    complete: false,
  };
}

function emptyState(optedIn = false, hideBadges = false, rev = 0) {
  return {
    schemaVersion: SCHEMA_VERSION,
    rev: Number.isInteger(rev) && rev >= 0 ? rev : 0,
    optedIn: Boolean(optedIn),
    hideBadges: Boolean(hideBadges),
    skills: {
      pes: emptySkill(),
      gibbs: emptySkill(),
    },
    discovery: {
      pesElements: [],          // distinct deliberately selected Z (1..20)
      pesPeriods: [],           // distinct periods (1..4)
      pesMysteryOpened: false,
      postMissWorkingShown: [], // [{ skill, itemId, evidenceGroup }] from explicit 'Show the working' after miss
      badges: [],
    },
    parts: {
      u2: emptyPart2(),
      u3: emptyPart3(),
      u4: emptyPart4(),
      u5: emptyPart5(),
      u6: emptyPart6(),
    },
  };
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function isValidItemRecord(rec) {
  if (!isPlainObject(rec)) return false;
  if (rec.context !== 'lesson' && rec.context !== 'review') return false;
  if (rec.itemType !== 'mc' && rec.itemType !== 'numeric' && rec.itemType !== 'mystery') return false;
  if (typeof rec.evidenceGroup !== 'string' || !rec.evidenceGroup) return false;
  if (!Number.isInteger(rec.attempts) || rec.attempts < 0) return false;
  if (typeof rec.assistedBeforeFirst !== 'boolean' || typeof rec.assistedEver !== 'boolean') return false;
  if (rec.firstAttemptCorrect !== null && typeof rec.firstAttemptCorrect !== 'boolean') return false;
  if (typeof rec.everSolved !== 'boolean' || typeof rec.everUnassistedSolve !== 'boolean' || typeof rec.freshFirstTry !== 'boolean') return false;
  return true;
}

function isValidGroupRecord(grp) {
  if (!isPlainObject(grp)) return false;
  if (grp.context !== 'lesson' && grp.context !== 'review') return false;
  if (grp.itemType !== 'mc' && grp.itemType !== 'numeric' && grp.itemType !== 'mystery') return false;
  if (typeof grp.countedForMastery !== 'boolean') return false;
  if (grp.firstRecordedItemId !== null && typeof grp.firstRecordedItemId !== 'string') return false;
  if (grp.outcome !== null && grp.outcome !== 'fresh' && grp.outcome !== 'assisted' && grp.outcome !== 'missed') return false;
  if (typeof grp.everSolved !== 'boolean' || typeof grp.everUnassistedSolve !== 'boolean' || typeof grp.groupFreshFirstTry !== 'boolean') return false;
  return true;
}

function isValidPartItemRecord(rec) {
  if (!isPlainObject(rec)) return false;
  if (!Number.isInteger(rec.attempts) || rec.attempts < 0) return false;
  if (typeof rec.assistedEver !== 'boolean' || typeof rec.everSolved !== 'boolean' || typeof rec.everUnassistedSolve !== 'boolean') return false;
  return true;
}

function isValidPart2State(u2) {
  if (!isPlainObject(u2)) return false;
  if (!isPlainObject(u2.items)) return false;
  for (const [id, rec] of Object.entries(u2.items)) {
    if (!Object.hasOwn(PART2_ITEMS, id) || !isValidPartItemRecord(rec)) return false;
  }
  if (!Array.isArray(u2.hessSolved) || !u2.hessSolved.every(i => Number.isInteger(i) && i >= 0 && i <= 2)) return false;
  if (!Array.isArray(u2.m210Exceptions) || !u2.m210Exceptions.every(z => z === 24 || z === 29)) return false;
  if (!Array.isArray(u2.achievements) || !u2.achievements.every(a => typeof a === 'string')) return false;
  if (!Array.isArray(u2.hidden) || !u2.hidden.every(a => typeof a === 'string')) return false;
  if (typeof u2.complete !== 'boolean') return false;
  return true;
}

function isValidPart3State(u3) {
  if (!isPlainObject(u3)) return false;
  if (!isPlainObject(u3.items)) return false;
  for (const [id, rec] of Object.entries(u3.items)) {
    if (!Object.hasOwn(PART3_ITEMS, id) || !isValidPartItemRecord(rec)) return false;
  }
  if (!Array.isArray(u3.m31Exceptions) || !u3.m31Exceptions.every(d => M31_DIRECTIONS.includes(d))) return false;
  if (!Array.isArray(u3.m35LonePairDomains) || !u3.m35LonePairDomains.every(d => Number.isInteger(d) && d >= 3 && d <= 6)) return false;
  if (!Array.isArray(u3.m36Inspected) || !u3.m36Inspected.every(m => M36_TRACKED.includes(m))) return false;
  if (!Array.isArray(u3.achievements) || !u3.achievements.every(a => typeof a === 'string')) return false;
  if (!Array.isArray(u3.hidden) || !u3.hidden.every(a => typeof a === 'string')) return false;
  if (typeof u3.complete !== 'boolean') return false;
  return true;
}

function isValidPart4State(u4) {
  if (!isPlainObject(u4)) return false;
  if (!isPlainObject(u4.items)) return false;
  for (const [id, rec] of Object.entries(u4.items)) {
    if (!Object.hasOwn(PART4_ITEMS, id) || !isValidPartItemRecord(rec)) return false;
  }
  if (!Array.isArray(u4.m44SetsCompleted) || !u4.m44SetsCompleted.every(i => M44_SET_INDICES.includes(i))) return false;
  if (!Array.isArray(u4.m46OrdersRevealed) || !u4.m46OrdersRevealed.every(o => M46_ORDERS.includes(o))) return false;
  if (!Array.isArray(u4.m49Checks) || !u4.m49Checks.every(c => M49_CHECKS.includes(c))) return false;
  if (!Array.isArray(u4.achievements) || !u4.achievements.every(a => typeof a === 'string')) return false;
  if (!Array.isArray(u4.hidden) || !u4.hidden.every(a => typeof a === 'string')) return false;
  if (typeof u4.complete !== 'boolean') return false;
  return true;
}

function isValidPart5State(u5) {
  if (!isPlainObject(u5)) return false;
  if (!isPlainObject(u5.items)) return false;
  for (const [id, rec] of Object.entries(u5.items)) {
    if (!Object.hasOwn(PART5_ITEMS, id) || !isValidPartItemRecord(rec)) return false;
  }
  if (!Array.isArray(u5.m56Directions) || !u5.m56Directions.every(d => M56_DIRECTIONS.includes(d))) return false;
  if (typeof u5.m58QShift !== 'boolean') return false;
  if (typeof u5.m59KShift !== 'boolean') return false;
  if (typeof u5.m58SolidExhausted !== 'boolean') return false;
  if (!Array.isArray(u5.achievements) || !u5.achievements.every(a => typeof a === 'string')) return false;
  if (!Array.isArray(u5.hidden) || !u5.hidden.every(a => typeof a === 'string')) return false;
  if (typeof u5.complete !== 'boolean') return false;
  return true;
}

function isValidPart6State(u6) {
  if (!isPlainObject(u6)) return false;
  if (!isPlainObject(u6.items)) return false;
  for (const [id, rec] of Object.entries(u6.items)) {
    if (!Object.hasOwn(PART6_ITEMS, id) || !isValidPartItemRecord(rec)) return false;
  }
  if (typeof u6.m678BufferResist !== 'boolean') return false;
  if (!Array.isArray(u6.m69Regimes) || !u6.m69Regimes.every(r => M69_REGIMES.includes(r))) return false;
  if (!Array.isArray(u6.m68Regimes) || !u6.m68Regimes.every(r => M68_REGIMES.includes(r))) return false;
  if (!Array.isArray(u6.achievements) || !u6.achievements.every(a => typeof a === 'string')) return false;
  if (!Array.isArray(u6.hidden) || !u6.hidden.every(a => typeof a === 'string')) return false;
  if (typeof u6.complete !== 'boolean') return false;
  return true;
}

function isValidBaseState(obj) {
  if (!isPlainObject(obj)) return false;
  if (obj.rev !== undefined && (!Number.isInteger(obj.rev) || obj.rev < 0)) return false;
  if (typeof obj.optedIn !== 'boolean' || typeof obj.hideBadges !== 'boolean') return false;
  if (!isPlainObject(obj.skills)) return false;
  for (const sk of ['pes', 'gibbs']) {
    const s = obj.skills[sk];
    if (!isPlainObject(s)) return false;
    if (!isPlainObject(s.items) || !isPlainObject(s.groups)) return false;
    for (const rec of Object.values(s.items)) {
      if (!isValidItemRecord(rec)) return false;
    }
    for (const grp of Object.values(s.groups)) {
      if (!isValidGroupRecord(grp)) return false;
    }
    if (!Array.isArray(s.firstAttemptOrder) || !s.firstAttemptOrder.every(id => typeof id === 'string' && Object.hasOwn(s.groups, id))) return false;
    if (!Array.isArray(s.mysteryCounted) || !s.mysteryCounted.every(id => typeof id === 'string')) return false;
    if (!LEVELS.includes(s.earnedMastery)) return false;
  }
  const d = obj.discovery;
  if (!isPlainObject(d)) return false;
  if (!Array.isArray(d.pesElements) || !d.pesElements.every(z => periodOf(z) !== null)) return false;
  if (!Array.isArray(d.pesPeriods) || !d.pesPeriods.every(p => Number.isInteger(p) && p >= 1 && p <= 4)) return false;
  if (typeof d.pesMysteryOpened !== 'boolean') return false;
  if (!Array.isArray(d.postMissWorkingShown) || !d.postMissWorkingShown.every(e =>
    isPlainObject(e) && (e.skill === 'pes' || e.skill === 'gibbs') && typeof e.itemId === 'string' && typeof e.evidenceGroup === 'string'
  )) return false;
  if (!Array.isArray(d.badges) || !d.badges.every(b => typeof b === 'string')) return false;
  return true;
}

function isValidState(obj) {
  if (!isValidBaseState(obj)) return false;
  if (obj.schemaVersion !== SCHEMA_VERSION) return false;
  if (obj.parts === undefined) return true;
  if (!isPlainObject(obj.parts)) return false;
  if (obj.parts.u2 !== undefined && !isValidPart2State(obj.parts.u2)) return false;
  if (obj.parts.u3 !== undefined && !isValidPart3State(obj.parts.u3)) return false;
  if (obj.parts.u4 !== undefined && !isValidPart4State(obj.parts.u4)) return false;
  if (obj.parts.u5 !== undefined && !isValidPart5State(obj.parts.u5)) return false;
  if (obj.parts.u6 !== undefined && !isValidPart6State(obj.parts.u6)) return false;
  return true;
}

/**
 * Reconciles shared PES items (2.12:try, review-2:q12/q13/q15) from skills.pes into parts.u2.
 * Handles both initial load of core v1 state and PES answers saved by an older open v1 tab.
 */
function syncPesIntoPart2(state) {
  const u2 = state.parts.u2;
  const pesItems = state.skills.pes.items;
  for (const id of ['2.12:try', 'review-2:q12', 'review-2:q13', 'review-2:q15']) {
    const rec = pesItems[id];
    if (!rec) continue;
    const prev = u2.items[id];
    if (!prev) {
      u2.items[id] = {
        attempts: rec.attempts,
        assistedEver: rec.assistedEver,
        everSolved: rec.everSolved,
        everUnassistedSolve: rec.everUnassistedSolve,
      };
    } else {
      prev.attempts = Math.max(prev.attempts, rec.attempts);
      prev.assistedEver = prev.assistedEver || rec.assistedEver;
      prev.everSolved = prev.everSolved || rec.everSolved;
      prev.everUnassistedSolve = prev.everUnassistedSolve || rec.everUnassistedSolve;
    }
  }
}

/**
 * Losslessly hydrates a valid schemaVersion 1 payload in memory with parts.u2, parts.u3, parts.u4, parts.u5 and parts.u6 (zero writes on load).
 * Preserves existing parts data, reconciles PES items, and re-evaluates Part 2, Part 3, Part 4, Part 5 and Part 6 status.
 */
function hydrateState(parsed) {
  const hadPart2 = Boolean(isPlainObject(parsed.parts) && isValidPart2State(parsed.parts.u2));
  const hadPart3 = Boolean(isPlainObject(parsed.parts) && isValidPart3State(parsed.parts.u3));
  const hadPart4 = Boolean(isPlainObject(parsed.parts) && isValidPart4State(parsed.parts.u4));
  const hadPart5 = Boolean(isPlainObject(parsed.parts) && isValidPart5State(parsed.parts.u5));
  const hadPart6 = Boolean(isPlainObject(parsed.parts) && isValidPart6State(parsed.parts.u6));
  const parts = isPlainObject(parsed.parts)
    ? {
      ...parsed.parts,
      u2: hadPart2 ? parsed.parts.u2 : emptyPart2(),
      u3: hadPart3 ? parsed.parts.u3 : emptyPart3(),
      u4: hadPart4 ? parsed.parts.u4 : emptyPart4(),
      u5: hadPart5 ? parsed.parts.u5 : emptyPart5(),
      u6: hadPart6 ? parsed.parts.u6 : emptyPart6(),
    }
    : { u2: emptyPart2(), u3: emptyPart3(), u4: emptyPart4(), u5: emptyPart5(), u6: emptyPart6() };
  const hydrated = {
    ...parsed,
    schemaVersion: SCHEMA_VERSION,
    rev: Number.isInteger(parsed.rev) ? parsed.rev : 0,
    parts,
  };
  syncPesIntoPart2(hydrated);
  evaluatePart2(hydrated);
  evaluatePart3(hydrated);
  evaluatePart4(hydrated);
  evaluatePart5(hydrated);
  evaluatePart6(hydrated);
  return { state: hydrated, upgradedInMemory: !hadPart2 || !hadPart3 || !hadPart4 || !hadPart5 || !hadPart6 };
}

function computePart2Summary(state) {
  const u2 = state.parts.u2;
  let tryUnassisted = 0;
  let reviewUnassisted = 0;
  let thermoTotal = 0;
  let thermoNumeric = 0;
  let thermoReview = 0;
  let lightUnassisted = 0;
  let configUnassisted = 0;
  let trendsUnassisted = 0;

  for (const [id, rec] of Object.entries(u2.items)) {
    const meta = PART2_ITEMS[id];
    if (!meta || !rec?.everUnassistedSolve) continue;
    if (meta.kind === 'try') tryUnassisted++;
    if (meta.kind === 'review') reviewUnassisted++;
    if (meta.group === 'thermo') {
      thermoTotal++;
      if (meta.itemType === 'numeric') thermoNumeric++;
      if (meta.kind === 'review') thermoReview++;
    } else if (meta.group === 'light') {
      lightUnassisted++;
    } else if (meta.group === 'config') {
      configUnassisted++;
    } else if (meta.group === 'trends') {
      trendsUnassisted++;
    }
  }

  const hasHess = u2.hessSolved.includes(0) && u2.hessSolved.includes(1) && u2.hessSolved.includes(2);
  const hasSpectrum = state.discovery.badges.includes('spectrum-detective');
  const modelMilestoneMet = hasHess || hasSpectrum;

  return {
    tryUnassisted,
    tryRequired: PART2_RULES.minTryUnassisted,
    tryTotal: PART2_RULES.totalTryItems,
    reviewUnassisted,
    reviewRequired: PART2_RULES.minReviewUnassisted,
    reviewTotal: PART2_RULES.totalReviewItems,
    hessSolvedCount: u2.hessSolved.length,
    hessTargetsRequired: PART2_RULES.hessTargetsRequired,
    modelMilestoneMet,
    modelMilestoneSource: hasHess && hasSpectrum
      ? 'Hess Architect and Spectrum Detective'
      : hasHess
        ? 'Hess Architect'
        : hasSpectrum
          ? 'Spectrum Detective'
          : null,
    thermoTotal,
    thermoNumeric,
    thermoReview,
    clusters: {
      light: lightUnassisted > 0,
      config: configUnassisted > 0,
      trends: trendsUnassisted > 0,
    },
    hasHess,
  };
}

function evaluatePart2(state) {
  const u2 = state.parts.u2;
  const s = computePart2Summary(state);
  const addedAchievements = [];
  const addedHidden = [];
  let completedNow = false;

  if (s.hasHess && !u2.achievements.includes('u2-hess-architect')) {
    u2.achievements.push('u2-hess-architect');
    addedAchievements.push('u2-hess-architect');
  }
  if (
    s.thermoTotal >= PART2_RULES.energyBookkeeper.minTotal &&
    s.thermoNumeric >= PART2_RULES.energyBookkeeper.minNumeric &&
    s.thermoReview >= PART2_RULES.energyBookkeeper.minReview &&
    !u2.achievements.includes('u2-energy-bookkeeper')
  ) {
    u2.achievements.push('u2-energy-bookkeeper');
    addedAchievements.push('u2-energy-bookkeeper');
  }
  if (
    s.clusters.light &&
    s.clusters.config &&
    s.clusters.trends &&
    !u2.achievements.includes('u2-periodic-navigator')
  ) {
    u2.achievements.push('u2-periodic-navigator');
    addedAchievements.push('u2-periodic-navigator');
  }
  if (
    u2.m210Exceptions.includes(24) &&
    u2.m210Exceptions.includes(29) &&
    !u2.hidden.includes('u2-exception-spotter')
  ) {
    u2.hidden.push('u2-exception-spotter');
    addedHidden.push('u2-exception-spotter');
  }

  // Part 2 completion draws on 3 activity types and NEVER counts hidden achievements.
  const canComplete = (
    s.tryUnassisted >= PART2_RULES.minTryUnassisted &&
    s.reviewUnassisted >= PART2_RULES.minReviewUnassisted &&
    (u2.achievements.includes('u2-hess-architect') || state.discovery.badges.includes('spectrum-detective'))
  );
  if (canComplete && !u2.complete) {
    u2.complete = true;
    completedNow = true;
  }

  return { addedAchievements, addedHidden, completedNow };
}

function computePart3Summary(state) {
  const u3 = state.parts.u3;
  let tryUnassisted = 0;
  let reviewUnassisted = 0;
  let shapePolarityTotal = 0;
  let shapePolarityReview = 0;
  let imfDispersion = 0;
  let imfDipole = 0;
  let imfHbond = 0;
  let imfReview = 0;
  let bondTotal = 0;
  let bondResonance = 0;
  let bondSigmaPi = 0;
  let bondEnergyNumeric = 0;
  let bondReview = 0;

  for (const [id, rec] of Object.entries(u3.items)) {
    const meta = PART3_ITEMS[id];
    if (!meta || !rec?.everUnassistedSolve) continue;
    if (meta.kind === 'try') tryUnassisted++;
    if (meta.kind === 'review') reviewUnassisted++;

    if (meta.group === 'shape' || meta.group === 'polarity') {
      shapePolarityTotal++;
      if (meta.kind === 'review') shapePolarityReview++;
    } else if (meta.group === 'imf-dispersion') {
      imfDispersion++;
      if (meta.kind === 'review') imfReview++;
    } else if (meta.group === 'imf-dipole') {
      imfDipole++;
      if (meta.kind === 'review') imfReview++;
    } else if (meta.group === 'imf-hbond') {
      imfHbond++;
      if (meta.kind === 'review') imfReview++;
    } else if (
      meta.group === 'lewis' ||
      meta.group === 'resonance' ||
      meta.group === 'sigmapi' ||
      meta.group === 'bond-energy'
    ) {
      bondTotal++;
      if (meta.group === 'resonance') bondResonance++;
      if (meta.group === 'sigmapi') bondSigmaPi++;
      // Bond Accountant requires an ACTUAL numeric bond-enthalpy submission (3.9:try, 3.9:p0, or 3.9:p1),
      // never MC review-3:q14 (which counts toward bondTotal & bondReview only).
      if (meta.group === 'bond-energy' && meta.itemType === 'numeric') bondEnergyNumeric++;
      if (meta.kind === 'review') bondReview++;
    }
  }

  const m35DomainsCount = u3.m35LonePairDomains.length;
  const hasCis = u3.m36Inspected.includes('cis-C₂H₂F₂');
  const hasTrans = u3.m36Inspected.includes('trans-C₂H₂F₂');
  const hasSeparateCanceling = M36_CANCELING.some(f => u3.m36Inspected.includes(f));
  const m36Ready = hasCis && hasTrans && hasSeparateCanceling;

  const shapeSymmetryMet = (
    m35DomainsCount >= PART3_RULES.shapeSymmetry.minLonePairDomains &&
    m36Ready &&
    shapePolarityTotal >= PART3_RULES.shapeSymmetry.minItems &&
    shapePolarityReview >= PART3_RULES.shapeSymmetry.minReview
  );

  return {
    tryUnassisted,
    tryRequired: PART3_RULES.minTryUnassisted,
    tryTotal: PART3_RULES.totalTryItems,
    tryCoreTotal: PART3_RULES.coreTryItems,
    reviewUnassisted,
    reviewRequired: PART3_RULES.minReviewUnassisted,
    reviewTotal: PART3_RULES.totalReviewItems,
    reviewCoreTotal: PART3_RULES.coreReviewItems,
    m35DomainsCount,
    hasCis,
    hasTrans,
    hasSeparateCanceling,
    m36Ready,
    shapePolarityTotal,
    shapePolarityReview,
    shapeSymmetryMet,
    modelMilestoneMet: shapeSymmetryMet || u3.achievements.includes('u3-shape-symmetry'),
    imfClusters: {
      dispersion: imfDispersion > 0,
      dipole: imfDipole > 0,
      hbond: imfHbond > 0,
    },
    imfReview,
    bondTotal,
    bondResonance,
    bondSigmaPi,
    bondEnergyNumeric,
    bondReview,
  };
}

function evaluatePart3(state) {
  const u3 = state.parts.u3;
  const s = computePart3Summary(state);
  const addedAchievements = [];
  const addedHidden = [];
  let completedNow = false;

  if (s.shapeSymmetryMet && !u3.achievements.includes('u3-shape-symmetry')) {
    u3.achievements.push('u3-shape-symmetry');
    addedAchievements.push('u3-shape-symmetry');
  }
  if (
    s.imfClusters.dispersion &&
    s.imfClusters.dipole &&
    s.imfClusters.hbond &&
    s.imfReview >= PART3_RULES.forceOfAttraction.minReview &&
    !u3.achievements.includes('u3-force-of-attraction')
  ) {
    u3.achievements.push('u3-force-of-attraction');
    addedAchievements.push('u3-force-of-attraction');
  }
  if (
    s.bondTotal >= PART3_RULES.bondAccountant.minTotal &&
    s.bondResonance >= PART3_RULES.bondAccountant.minResonance &&
    s.bondSigmaPi >= PART3_RULES.bondAccountant.minSigmaPi &&
    s.bondEnergyNumeric >= PART3_RULES.bondAccountant.minBondEnergyNumeric &&
    s.bondReview >= PART3_RULES.bondAccountant.minReview &&
    !u3.achievements.includes('u3-bond-accountant')
  ) {
    u3.achievements.push('u3-bond-accountant');
    addedAchievements.push('u3-bond-accountant');
  }
  if (
    u3.m31Exceptions.includes('covalent-over-1.8') &&
    u3.m31Exceptions.includes('ionic-under-1.8') &&
    !u3.hidden.includes('u3-scale-breaker')
  ) {
    u3.hidden.push('u3-scale-breaker');
    addedHidden.push('u3-scale-breaker');
  }

  // Part 3 completion draws on 3 activity types and NEVER counts hidden discoveries.
  const canComplete = (
    s.tryUnassisted >= PART3_RULES.minTryUnassisted &&
    s.reviewUnassisted >= PART3_RULES.minReviewUnassisted &&
    u3.achievements.includes('u3-shape-symmetry')
  );
  if (canComplete && !u3.complete) {
    u3.complete = true;
    completedNow = true;
  }

  return { addedAchievements, addedHidden, completedNow };
}

function computePart4Summary(state) {
  const u4 = state.parts.u4;
  let tryUnassisted = 0;
  let reviewUnassisted = 0;
  let rateEarly = 0;
  let rateIntegrated = 0;
  let rateReview = 0;
  let collisionTemp = 0;
  let profile = 0;
  let mechanism = 0;
  let pathwayReview = 0;
  let gasLaw = 0;
  let mixture = 0;
  let gasBehavior = 0;
  let gasNumeric = 0;
  let gasReview = 0;

  for (const [id, rec] of Object.entries(u4.items)) {
    const meta = PART4_ITEMS[id];
    if (!meta || !rec?.everUnassistedSolve) continue;
    if (meta.kind === 'try') tryUnassisted++;
    if (meta.kind === 'review') reviewUnassisted++;

    if (meta.group === 'rate' || meta.group === 'rate-law') {
      rateEarly++;
      if (meta.kind === 'review') rateReview++;
    } else if (meta.group === 'integrated') {
      rateIntegrated++;
      if (meta.kind === 'review') rateReview++;
    } else if (meta.group === 'collision-temp') {
      collisionTemp++;
      if (meta.kind === 'review') pathwayReview++;
    } else if (meta.group === 'profile') {
      profile++;
      if (meta.kind === 'review') pathwayReview++;
    } else if (meta.group === 'mechanism') {
      mechanism++;
      if (meta.kind === 'review') pathwayReview++;
    } else if (meta.group === 'gas-law' || meta.group === 'mixture' || meta.group === 'gas-behavior') {
      if (meta.group === 'gas-law') gasLaw++;
      else if (meta.group === 'mixture') mixture++;
      else gasBehavior++;
      if (meta.itemType === 'numeric') gasNumeric++;
      if (meta.kind === 'review') gasReview++;
    }
    // College-only 'arrhenius' group (4.7:p0/p1/p3/p4, 4.10:p4, review-4:q21) does not feed Reaction Pathfinder.
  }

  const rateTotal = rateEarly + rateIntegrated;
  const gasTotal = gasLaw + mixture + gasBehavior;
  const m44CompleteCount = u4.m44SetsCompleted.length;
  const m46OrdersCount = u4.m46OrdersRevealed.length;
  const m46AllThree = (
    u4.m46OrdersRevealed.includes(0) &&
    u4.m46OrdersRevealed.includes(1) &&
    u4.m46OrdersRevealed.includes(2)
  );
  const rateLawDetectiveMet = (
    m44CompleteCount >= PART4_RULES.rateLawDetective.minSets &&
    m46AllThree &&
    rateTotal >= PART4_RULES.rateLawDetective.minTotal &&
    rateEarly >= PART4_RULES.rateLawDetective.minEarly &&
    rateIntegrated >= PART4_RULES.rateLawDetective.minIntegrated &&
    rateReview >= PART4_RULES.rateLawDetective.minReview
  );
  const hasFastEqBoth = u4.m49Checks.includes('fast-eq:agree') && u4.m49Checks.includes('fast-eq:disagree');
  const hasHalfBoth = u4.m49Checks.includes('half:agree') && u4.m49Checks.includes('half:disagree');

  return {
    tryUnassisted,
    tryRequired: PART4_RULES.minTryUnassisted,
    tryTotal: PART4_RULES.totalTryItems,
    tryCoreTotal: PART4_RULES.coreTryItems,
    reviewUnassisted,
    reviewRequired: PART4_RULES.minReviewUnassisted,
    reviewTotal: PART4_RULES.totalReviewItems,
    reviewCoreTotal: PART4_RULES.coreReviewItems,
    m44CompleteCount,
    m46OrdersCount,
    m46AllThree,
    rateTotal,
    rateEarly,
    rateIntegrated,
    rateReview,
    rateLawDetectiveMet,
    modelMilestoneMet: rateLawDetectiveMet || u4.achievements.includes('u4-rate-law-detective'),
    pathwayClusters: {
      collisionTemp: collisionTemp > 0,
      profile: profile > 0,
      mechanism: mechanism > 0,
    },
    pathwayReview,
    gasTotal,
    gasClusters: {
      gasLaw: gasLaw > 0,
      mixture: mixture > 0,
      gasBehavior: gasBehavior > 0,
    },
    gasNumeric,
    gasReview,
    limitFinderMet: hasFastEqBoth || hasHalfBoth,
  };
}

function evaluatePart4(state) {
  const u4 = state.parts.u4;
  const s = computePart4Summary(state);
  const addedAchievements = [];
  const addedHidden = [];
  let completedNow = false;

  if (s.rateLawDetectiveMet && !u4.achievements.includes('u4-rate-law-detective')) {
    u4.achievements.push('u4-rate-law-detective');
    addedAchievements.push('u4-rate-law-detective');
  }
  if (
    s.pathwayClusters.collisionTemp &&
    s.pathwayClusters.profile &&
    s.pathwayClusters.mechanism &&
    s.pathwayReview >= PART4_RULES.reactionPathfinder.minReview &&
    !u4.achievements.includes('u4-reaction-pathfinder')
  ) {
    u4.achievements.push('u4-reaction-pathfinder');
    addedAchievements.push('u4-reaction-pathfinder');
  }
  if (
    s.gasTotal >= PART4_RULES.gasLawNavigator.minTotal &&
    s.gasClusters.gasLaw &&
    s.gasClusters.mixture &&
    s.gasClusters.gasBehavior &&
    s.gasNumeric >= PART4_RULES.gasLawNavigator.minNumeric &&
    s.gasReview >= PART4_RULES.gasLawNavigator.minReview &&
    !u4.achievements.includes('u4-gas-law-navigator')
  ) {
    u4.achievements.push('u4-gas-law-navigator');
    addedAchievements.push('u4-gas-law-navigator');
  }
  if (s.limitFinderMet && !u4.hidden.includes('u4-limit-finder')) {
    u4.hidden.push('u4-limit-finder');
    addedHidden.push('u4-limit-finder');
  }

  // Part 4 completion draws on 3 activity types and NEVER counts hidden discoveries.
  const canComplete = (
    s.tryUnassisted >= PART4_RULES.minTryUnassisted &&
    s.reviewUnassisted >= PART4_RULES.minReviewUnassisted &&
    u4.achievements.includes('u4-rate-law-detective')
  );
  if (canComplete && !u4.complete) {
    u4.complete = true;
    completedNow = true;
  }

  return { addedAchievements, addedHidden, completedNow };
}

function computePart5Summary(state) {
  const u5 = state.parts.u5;
  let tryUnassisted = 0;
  let reviewUnassisted = 0;
  let qDirection = 0;
  let lechatQv = 0;
  let lechatTk = 0;
  let shiftReview = 0;
  let dynamicCount = 0;
  let expressionsCount = 0;
  let combiningCount = 0;
  let constNumeric = 0;
  let constReview = 0;
  let kFromData = 0;
  let eqAmounts = 0;
  let solverNumeric = 0;
  let solverReview = 0;

  for (const [id, rec] of Object.entries(u5.items)) {
    const meta = PART5_ITEMS[id];
    if (!meta || !rec?.everUnassistedSolve) continue;
    if (meta.kind === 'try') tryUnassisted++;
    if (meta.kind === 'review') reviewUnassisted++;

    if (meta.group === 'q-direction' || meta.group === 'lechat-qv' || meta.group === 'lechat-tk') {
      if (meta.group === 'q-direction') qDirection++;
      else if (meta.group === 'lechat-qv') lechatQv++;
      else lechatTk++;
      if (meta.kind === 'review') shiftReview++;
    } else if (meta.group === 'dynamic' || meta.group === 'expressions' || meta.group === 'combining') {
      if (meta.group === 'dynamic') dynamicCount++;
      else if (meta.group === 'expressions') expressionsCount++;
      else combiningCount++;
      if (meta.itemType === 'numeric') constNumeric++;
      if (meta.kind === 'review') constReview++;
    } else if (meta.group === 'k-from-data' || meta.group === 'eq-amounts') {
      if (meta.group === 'k-from-data') kFromData++;
      else eqAmounts++;
      // Equilibrium Solver requires actual numeric submissions in 5.5 or 5.7 (never MC review items).
      if (meta.itemType === 'numeric') solverNumeric++;
      if (meta.kind === 'review') solverReview++;
    }
  }

  const shiftTotal = qDirection + lechatQv + lechatTk;
  const constTotal = dynamicCount + expressionsCount + combiningCount;
  const solverTotal = kFromData + eqAmounts;
  const m56DirsCount = u5.m56Directions.length;
  const m56BothDirs = u5.m56Directions.includes('forward') && u5.m56Directions.includes('reverse');
  const shiftDetectiveMet = (
    m56BothDirs &&
    u5.m58QShift &&
    u5.m59KShift &&
    shiftTotal >= PART5_RULES.shiftDetective.minTotal &&
    qDirection > 0 &&
    lechatQv > 0 &&
    lechatTk > 0 &&
    shiftReview >= PART5_RULES.shiftDetective.minReview
  );

  return {
    tryUnassisted,
    tryRequired: PART5_RULES.minTryUnassisted,
    tryTotal: PART5_RULES.totalTryItems,
    tryCoreTotal: PART5_RULES.coreTryItems,
    reviewUnassisted,
    reviewRequired: PART5_RULES.minReviewUnassisted,
    reviewTotal: PART5_RULES.totalReviewItems,
    reviewCoreTotal: PART5_RULES.coreReviewItems,
    m56DirsCount,
    m56BothDirs,
    m58QShift: u5.m58QShift,
    m59KShift: u5.m59KShift,
    shiftTotal,
    shiftClusters: {
      qDirection: qDirection > 0,
      lechatQv: lechatQv > 0,
      lechatTk: lechatTk > 0,
    },
    shiftReview,
    shiftDetectiveMet,
    modelMilestoneMet: shiftDetectiveMet || u5.achievements.includes('u5-shift-detective'),
    constTotal,
    constClusters: {
      dynamic: dynamicCount > 0,
      expressions: expressionsCount > 0,
      combining: combiningCount > 0,
    },
    constNumeric,
    constReview,
    solverTotal,
    solverClusters: {
      kFromData: kFromData > 0,
      eqAmounts: eqAmounts > 0,
    },
    solverNumeric,
    solverReview,
    stoppedShortMet: u5.m58SolidExhausted,
  };
}

function evaluatePart5(state) {
  const u5 = state.parts.u5;
  const s = computePart5Summary(state);
  const addedAchievements = [];
  const addedHidden = [];
  let completedNow = false;

  if (s.shiftDetectiveMet && !u5.achievements.includes('u5-shift-detective')) {
    u5.achievements.push('u5-shift-detective');
    addedAchievements.push('u5-shift-detective');
  }
  if (
    s.constTotal >= PART5_RULES.constantArchitect.minTotal &&
    s.constClusters.dynamic &&
    s.constClusters.expressions &&
    s.constClusters.combining &&
    s.constNumeric >= PART5_RULES.constantArchitect.minNumeric &&
    s.constReview >= PART5_RULES.constantArchitect.minReview &&
    !u5.achievements.includes('u5-constant-architect')
  ) {
    u5.achievements.push('u5-constant-architect');
    addedAchievements.push('u5-constant-architect');
  }
  if (
    s.solverTotal >= PART5_RULES.equilibriumSolver.minTotal &&
    s.solverClusters.kFromData &&
    s.solverClusters.eqAmounts &&
    s.solverNumeric >= PART5_RULES.equilibriumSolver.minNumeric &&
    s.solverReview >= PART5_RULES.equilibriumSolver.minReview &&
    !u5.achievements.includes('u5-equilibrium-solver')
  ) {
    u5.achievements.push('u5-equilibrium-solver');
    addedAchievements.push('u5-equilibrium-solver');
  }
  if (s.stoppedShortMet && !u5.hidden.includes('u5-stopped-short')) {
    u5.hidden.push('u5-stopped-short');
    addedHidden.push('u5-stopped-short');
  }

  // Part 5 completion draws on 3 activity types and NEVER counts hidden discoveries.
  const canComplete = (
    s.tryUnassisted >= PART5_RULES.minTryUnassisted &&
    s.reviewUnassisted >= PART5_RULES.minReviewUnassisted &&
    u5.achievements.includes('u5-shift-detective')
  );
  if (canComplete && !u5.complete) {
    u5.complete = true;
    completedNow = true;
  }

  return { addedAchievements, addedHidden, completedNow };
}

function computePart6Summary(state) {
  const u6 = state.parts.u6;
  let tryUnassisted = 0;
  let reviewUnassisted = 0;
  let buffers = 0;
  let bufferResponse = 0;
  let titration = 0;
  let titrReview = 0;
  let kwPairs = 0;
  let weakEq = 0;
  let saltsStruct = 0;
  let abNumeric = 0;
  let abReview = 0;
  let ksp = 0;
  let commonIonPh = 0;
  let precipitation = 0;
  let solNumeric = 0;
  let solReview = 0;

  for (const [id, rec] of Object.entries(u6.items)) {
    const meta = PART6_ITEMS[id];
    if (!meta || !rec?.everUnassistedSolve) continue;
    if (meta.kind === 'try') tryUnassisted++;
    if (meta.kind === 'review') reviewUnassisted++;

    if (meta.group === 'buffers' || meta.group === 'buffer-response' || meta.group === 'titration') {
      if (meta.group === 'buffers') buffers++;
      else if (meta.group === 'buffer-response') bufferResponse++;
      else titration++;
      if (meta.kind === 'review') titrReview++;
    } else if (meta.group === 'kw-pairs' || meta.group === 'weak-eq' || meta.group === 'salts-struct') {
      if (meta.group === 'kw-pairs') kwPairs++;
      else if (meta.group === 'weak-eq') weakEq++;
      else saltsStruct++;
      if (meta.itemType === 'numeric') abNumeric++;
      if (meta.kind === 'review') abReview++;
    } else if (meta.group === 'ksp' || meta.group === 'common-ion-ph' || meta.group === 'precipitation') {
      if (meta.group === 'ksp') ksp++;
      else if (meta.group === 'common-ion-ph') commonIonPh++;
      else precipitation++;
      if (meta.itemType === 'numeric') solNumeric++;
      if (meta.kind === 'review') solReview++;
    }
  }

  const titrTotal = buffers + bufferResponse + titration;
  const abTotal = kwPairs + weakEq + saltsStruct;
  const solTotal = ksp + commonIonPh + precipitation;
  const m69RegimesCount = u6.m69Regimes.length;
  const m69AllRegimes = M69_REGIMES.every(r => u6.m69Regimes.includes(r));
  const titrationDetectiveMet = (
    u6.m678BufferResist &&
    m69AllRegimes &&
    titrTotal >= PART6_RULES.titrationDetective.minTotal &&
    buffers > 0 &&
    bufferResponse > 0 &&
    titration > 0 &&
    titrReview >= PART6_RULES.titrationDetective.minReview
  );

  return {
    tryUnassisted,
    tryRequired: PART6_RULES.minTryUnassisted,
    tryTotal: PART6_RULES.totalTryItems,
    tryCoreTotal: PART6_RULES.coreTryItems,
    reviewUnassisted,
    reviewRequired: PART6_RULES.minReviewUnassisted,
    reviewTotal: PART6_RULES.totalReviewItems,
    reviewCoreTotal: PART6_RULES.coreReviewItems,
    m678BufferResist: u6.m678BufferResist,
    m69RegimesCount,
    m69AllRegimes,
    titrTotal,
    titrClusters: {
      buffers: buffers > 0,
      bufferResponse: bufferResponse > 0,
      titration: titration > 0,
    },
    titrReview,
    titrationDetectiveMet,
    modelMilestoneMet: titrationDetectiveMet || u6.achievements.includes('u6-titration-detective'),
    abTotal,
    abClusters: {
      kwPairs: kwPairs > 0,
      weakEq: weakEq > 0,
      saltsStruct: saltsStruct > 0,
    },
    abNumeric,
    abReview,
    solTotal,
    solClusters: {
      ksp: ksp > 0,
      commonIonPh: commonIonPh > 0,
      precipitation: precipitation > 0,
    },
    solNumeric,
    solReview,
    breakingPointMet: M68_REGIMES.every(r => u6.m68Regimes.includes(r)),
  };
}

function evaluatePart6(state) {
  const u6 = state.parts.u6;
  const s = computePart6Summary(state);
  const addedAchievements = [];
  const addedHidden = [];
  let completedNow = false;

  if (s.titrationDetectiveMet && !u6.achievements.includes('u6-titration-detective')) {
    u6.achievements.push('u6-titration-detective');
    addedAchievements.push('u6-titration-detective');
  }
  if (
    s.abTotal >= PART6_RULES.acidBaseAnalyst.minTotal &&
    s.abClusters.kwPairs &&
    s.abClusters.weakEq &&
    s.abClusters.saltsStruct &&
    s.abNumeric >= PART6_RULES.acidBaseAnalyst.minNumeric &&
    s.abReview >= PART6_RULES.acidBaseAnalyst.minReview &&
    !u6.achievements.includes('u6-acid-base-analyst')
  ) {
    u6.achievements.push('u6-acid-base-analyst');
    addedAchievements.push('u6-acid-base-analyst');
  }
  if (
    s.solTotal >= PART6_RULES.solubilityStrategist.minTotal &&
    s.solClusters.ksp &&
    s.solClusters.commonIonPh &&
    s.solClusters.precipitation &&
    s.solNumeric >= PART6_RULES.solubilityStrategist.minNumeric &&
    s.solReview >= PART6_RULES.solubilityStrategist.minReview &&
    !u6.achievements.includes('u6-solubility-strategist')
  ) {
    u6.achievements.push('u6-solubility-strategist');
    addedAchievements.push('u6-solubility-strategist');
  }
  if (s.breakingPointMet && !u6.hidden.includes('u6-breaking-point')) {
    u6.hidden.push('u6-breaking-point');
    addedHidden.push('u6-breaking-point');
  }

  // Part 6 completion draws on 3 activity types and NEVER counts hidden discoveries.
  const canComplete = (
    s.tryUnassisted >= PART6_RULES.minTryUnassisted &&
    s.reviewUnassisted >= PART6_RULES.minReviewUnassisted &&
    u6.achievements.includes('u6-titration-detective')
  );
  if (canComplete && !u6.complete) {
    u6.complete = true;
    completedNow = true;
  }

  return { addedAchievements, addedHidden, completedNow };
}

function safeStorage(getRaw) {
  function resolve() {
    try {
      const raw = getRaw();
      if (!raw) return { ok: false, raw: null, status: 'unavailable' };
      return { ok: true, raw, status: 'ok' };
    } catch {
      return { ok: false, raw: null, status: 'error' };
    }
  }
  return {
    get() {
      const r = resolve();
      if (!r.ok || typeof r.raw.getItem !== 'function') {
        return { ok: false, value: null, raw: null, upgradedInMemory: false, status: r.status === 'error' ? 'error' : 'unavailable' };
      }
      try {
        const text = r.raw.getItem(STORAGE_KEY);
        if (text === null || text === undefined) return { ok: true, value: null, raw: null, upgradedInMemory: false, status: 'empty' };
        const parsed = JSON.parse(text);
        if (!isValidState(parsed)) return { ok: false, value: null, raw: null, upgradedInMemory: false, status: 'malformed' };
        const { state, upgradedInMemory } = hydrateState(parsed);
        return { ok: true, value: state, raw: text, upgradedInMemory, status: 'loaded' };
      } catch {
        return { ok: false, value: null, raw: null, upgradedInMemory: false, status: 'error' };
      }
    },
    set(val) {
      const r = resolve();
      if (!r.ok || typeof r.raw.setItem !== 'function') {
        return { ok: false, raw: null, status: r.status === 'error' ? 'error' : 'unavailable' };
      }
      try {
        const text = JSON.stringify(val);
        r.raw.setItem(STORAGE_KEY, text);
        return { ok: true, raw: text, status: 'ok' };
      } catch {
        return { ok: false, raw: null, status: 'error' };
      }
    },
    remove() {
      const r = resolve();
      if (!r.ok || typeof r.raw.removeItem !== 'function') {
        return { ok: false, status: r.status === 'error' ? 'error' : 'unavailable' };
      }
      try {
        r.raw.removeItem(STORAGE_KEY);
        return { ok: true, status: 'ok' };
      } catch {
        return { ok: false, status: 'error' };
      }
    },
  };
}

/**
 * Pure helper to distinguish a deliberately selected slider value (#m212z, #m210z) from
 * intermediate values passed while dragging or holding an arrow key.
 */
export function createSliderCommitTracker({ dwellMs = 500, onCommit }) {
  let pendingZ = null;
  let lastEventAt = null;
  return {
    onChange(z, nowMs) {
      pendingZ = z;
      lastEventAt = nowMs;
    },
    tick(nowMs) {
      if (pendingZ !== null && lastEventAt !== null && nowMs - lastEventAt >= dwellMs) {
        const z = pendingZ;
        pendingZ = null;
        lastEventAt = null;
        onCommit(z);
        return z;
      }
      return null;
    },
    flush() {
      if (pendingZ !== null) {
        const z = pendingZ;
        pendingZ = null;
        lastEventAt = null;
        onCommit(z);
        return z;
      }
      return null;
    },
  };
}

const WARN_UNAVAILABLE_OFF = 'Browser storage is unavailable here. Turning on progress tracking will track this tab only and cannot save progress after reload.';
const WARN_UNSAVED_ON = 'Browser storage is unavailable — progress is tracked in this tab only and will not be saved after reload.';
const WARN_RESET_UNSAVED = 'Progress cleared in this tab, but browser storage could not be updated. Reloading may restore previously saved progress.';
const WARN_REMOVE_FAILED = 'Progress tracking turned off in this tab, but saved progress on this device could not be removed from browser storage. Reloading may restore previously saved progress.';

/** Creates a self-contained local-first progress tracking controller. */
export function createPilot(opts = {}) {
  const hasExplicitStorage = Boolean(opts && Object.hasOwn(opts, 'storage'));
  const io = safeStorage(hasExplicitStorage ? () => opts.storage : () => globalThis.localStorage);
  const loaded = io.get();
  let state = loaded.ok && loaded.value ? loaded.value : emptyState(false, false);
  const loadStatus = loaded.status;
  let upgradedInMemory = Boolean(loaded.upgradedInMemory);
  let persistedOnce = loaded.status === 'loaded';
  let lastSyncedJson = loaded.status === 'loaded' ? loaded.raw : null;
  let turnedOffLocally = false;
  let storageStatus = (loadStatus === 'unavailable' || loadStatus === 'error')
    ? 'unavailable'
    : loadStatus === 'malformed'
      ? 'malformed'
      : 'ok';
  let storageWarning = storageStatus === 'unavailable' ? WARN_UNAVAILABLE_OFF : '';
  const listeners = new Set();

  function notify(event = { type: 'update' }) {
    const snap = getSnapshot();
    for (const fn of [...listeners]) {
      try { fn(snap, event); } catch { /* listener errors must never break lesson interactions */ }
    }
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => { listeners.delete(fn); };
  }

  /**
   * Synchronizes in-memory state with browser storage so stale tabs cannot recreate
   * progress after another tab confirms turn-off or undo a confirmed reset,
   * while preserving unsaved local accumulation when storage has not changed externally
   * and never re-enabling a tab where local turn-off failed to delete storage.
   */
  function syncFromStorage({ notifyOnChange = false } = {}) {
    const latest = io.get();
    if (latest.status === 'loaded' && latest.value) {
      if (turnedOffLocally) {
        return false;
      }
      if (latest.raw === lastSyncedJson) {
        return state.optedIn;
      }
      const prevJson = JSON.stringify(state);
      state = latest.value;
      upgradedInMemory = Boolean(latest.upgradedInMemory);
      lastSyncedJson = latest.raw;
      persistedOnce = true;
      storageStatus = 'ok';
      storageWarning = '';
      if (notifyOnChange && prevJson !== JSON.stringify(state)) {
        notify({ type: 'sync' });
      }
      return state.optedIn;
    }
    if (latest.status === 'empty') {
      if (state.optedIn && persistedOnce) {
        state = emptyState(false, false);
        upgradedInMemory = false;
        persistedOnce = false;
        lastSyncedJson = null;
        storageStatus = 'ok';
        storageWarning = '';
        if (notifyOnChange) notify({ type: 'sync-opt-out' });
        return false;
      }
      if (turnedOffLocally) {
        lastSyncedJson = null;
        persistedOnce = false;
        if (storageStatus === 'remove-failed') {
          storageStatus = 'ok';
          storageWarning = '';
          if (notifyOnChange) notify({ type: 'sync' });
        }
        return false;
      }
      if (storageStatus === 'unavailable' || storageStatus === 'remove-failed') {
        storageStatus = 'ok';
        storageWarning = '';
      }
      return state.optedIn;
    }
    if (latest.status === 'malformed') {
      if (state.optedIn && persistedOnce) {
        state = emptyState(false, false);
        upgradedInMemory = false;
        persistedOnce = false;
        lastSyncedJson = null;
        storageStatus = 'malformed';
        storageWarning = '';
        if (notifyOnChange) notify({ type: 'sync' });
        return false;
      }
      return state.optedIn;
    }
    if (storageStatus !== 'remove-failed') {
      storageStatus = state.optedIn ? 'unsaved' : 'unavailable';
      storageWarning = state.optedIn ? WARN_UNSAVED_ON : WARN_UNAVAILABLE_OFF;
    }
    return state.optedIn;
  }

  if (!hasExplicitStorage && opts?.listenStorage !== false && typeof globalThis.addEventListener === 'function') {
    try {
      globalThis.addEventListener('storage', e => {
        if (e && (e.key === STORAGE_KEY || e.key === null)) {
          syncFromStorage({ notifyOnChange: true });
        }
      });
    } catch { /* ignore non-browser global */ }
  }

  function persist(failWarning = WARN_UNSAVED_ON) {
    if (!state.optedIn) return false;
    state.schemaVersion = SCHEMA_VERSION;
    state.rev = (Number.isInteger(state.rev) ? state.rev : 0) + 1;
    const res = io.set(state);
    if (res.ok) {
      persistedOnce = true;
      upgradedInMemory = false;
      lastSyncedJson = res.raw;
      storageStatus = 'ok';
      storageWarning = '';
      return true;
    }
    storageStatus = 'unsaved';
    storageWarning = failWarning;
    return false;
  }

  function ensureItem(sk, meta) {
    if (!sk.items[meta.itemId]) {
      sk.items[meta.itemId] = {
        context: meta.context,
        itemType: meta.itemType,
        evidenceGroup: meta.evidenceGroup,
        attempts: 0,
        assistedBeforeFirst: false,
        assistedEver: false,
        firstAttemptCorrect: null,
        everSolved: false,
        everUnassistedSolve: false,
        freshFirstTry: false,
      };
    }
    return sk.items[meta.itemId];
  }

  function ensurePartItem(part, itemId) {
    const items = state.parts[part].items;
    if (!items[itemId]) {
      items[itemId] = {
        attempts: 0,
        assistedEver: false,
        everSolved: false,
        everUnassistedSolve: false,
      };
    }
    return items[itemId];
  }

  function mysteryEligible(sk, meta) {
    if (meta.itemType !== 'mystery') return true;
    if (sk.mysteryCounted.includes(meta.itemId)) return true;
    return sk.mysteryCounted.length < SKILL_RULES[meta.skill].maxMysteryVariants;
  }

  function ensureGroup(sk, meta) {
    const gid = meta.evidenceGroup;
    if (!sk.groups[gid]) {
      const eligible = mysteryEligible(sk, meta);
      if (meta.itemType === 'mystery' && eligible && !sk.mysteryCounted.includes(meta.itemId)) {
        sk.mysteryCounted.push(meta.itemId);
      }
      sk.groups[gid] = {
        context: meta.context,
        itemType: meta.itemType,
        countedForMastery: eligible,
        firstRecordedItemId: null,
        outcome: null,             // 'fresh' | 'assisted' | 'missed'
        everSolved: false,
        everUnassistedSolve: false,
        groupFreshFirstTry: false,
      };
    }
    return sk.groups[gid];
  }

  function recentPerformance(skill, windowSize = 5) {
    const sk = state.skills[skill];
    if (!sk) return null;
    const recentIds = sk.firstAttemptOrder.slice(-windowSize);
    let freshCorrect = 0;
    let assistedCount = 0;
    let missedCount = 0;
    for (const gid of recentIds) {
      const g = sk.groups[gid];
      if (!g) continue;
      if (g.outcome === 'fresh') freshCorrect++;
      else if (g.outcome === 'assisted') assistedCount++;
      else missedCount++;
    }
    const total = recentIds.length;
    return {
      label: ROLLING_METRIC_LABEL,
      windowSize,
      freshCorrect,
      assistedCount,
      missedCount,
      total,
      rate: total > 0 ? freshCorrect / total : null,
    };
  }

  function updateMastery(skill) {
    const sk = state.skills[skill];
    const rules = SKILL_RULES[skill];
    const countedGroups = Object.values(sk.groups).filter(g => g.countedForMastery);

    let candidate = 'unassessed';
    if (sk.firstAttemptOrder.length > 0) {
      candidate = 'beginner';
      const solved = countedGroups.filter(g => g.everSolved);
      const unassistedSolved = countedGroups.filter(g => g.everUnassistedSolve);
      const fresh = countedGroups.filter(g => g.groupFreshFirstTry);
      const freshNumeric = fresh.filter(g => g.itemType === 'numeric');
      const freshLesson = fresh.filter(g => g.context === 'lesson');
      const freshReview = fresh.filter(g => g.context === 'review');

      const rpProf = recentPerformance(skill, rules.windowProficient);
      const rpMast = recentPerformance(skill, rules.windowMastery);

      if (solved.length >= 2 && unassistedSolved.length >= 1) {
        candidate = 'developing';
      }
      if (
        fresh.length >= 3 &&
        freshNumeric.length >= rules.minNumericProficient &&
        rpProf.rate !== null &&
        rpProf.rate >= 0.75
      ) {
        candidate = 'proficient';
      }
      if (
        fresh.length >= 4 &&
        freshLesson.length >= rules.minLessonMastery &&
        freshReview.length >= rules.minReviewMastery &&
        freshNumeric.length >= rules.minNumericMastery &&
        rpMast.rate !== null &&
        rpMast.rate >= 0.80
      ) {
        candidate = 'mastery';
      }
    }

    if (LEVELS.indexOf(candidate) > LEVELS.indexOf(sk.earnedMastery)) {
      sk.earnedMastery = candidate;
      return candidate;
    }
    return null;
  }

  function updateBadges() {
    const d = state.discovery;
    const added = [];
    if (
      d.pesElements.length >= 3 &&
      d.pesPeriods.length >= 3 &&
      d.pesMysteryOpened &&
      !d.badges.includes('spectrum-detective')
    ) {
      d.badges.push('spectrum-detective');
      added.push('spectrum-detective');
    }

    const gItems = state.skills.gibbs.items;
    if (
      gItems['7.4:p0']?.everSolved &&
      gItems['7.4:p1']?.everSolved &&
      !d.badges.includes('two-route-checker')
    ) {
      d.badges.push('two-route-checker');
      added.push('two-route-checker');
    }
    return added;
  }

  function setOptIn(enabled) {
    const next = Boolean(enabled);
    if (!next) {
      const rem = io.remove();
      state = emptyState(false, false);
      upgradedInMemory = false;
      if (rem.ok) {
        turnedOffLocally = false;
        persistedOnce = false;
        lastSyncedJson = null;
        storageStatus = 'ok';
        storageWarning = '';
        notify({ type: 'opt-out', removed: true });
        return true;
      }
      if (rem.status === 'unavailable') {
        turnedOffLocally = true;
        persistedOnce = false;
        lastSyncedJson = null;
        storageStatus = 'unavailable';
        storageWarning = WARN_UNAVAILABLE_OFF;
        notify({ type: 'opt-out', removed: false, unavailable: true });
        return false;
      }
      turnedOffLocally = true;
      storageStatus = 'remove-failed';
      storageWarning = WARN_REMOVE_FAILED;
      notify({ type: 'opt-out', removed: false, removeFailed: true });
      return false;
    }

    turnedOffLocally = false;
    const latest = io.get();
    if (latest.status === 'loaded' && latest.value && latest.value.optedIn) {
      state = latest.value;
      lastSyncedJson = latest.raw;
      persistedOnce = true;
      const saved = persist(WARN_UNSAVED_ON);
      notify({ type: 'opt-in', saved });
      return saved;
    }
    state = emptyState(true, state.hideBadges, state.rev);
    const saved = persist(WARN_UNSAVED_ON);
    notify({ type: 'opt-in', saved });
    return saved;
  }

  function setHideBadges(hidden) {
    if (!state.optedIn || turnedOffLocally) return false;
    if (!syncFromStorage({ notifyOnChange: true })) return false;
    state.hideBadges = Boolean(hidden);
    const saved = persist(WARN_UNSAVED_ON);
    notify({ type: 'badges-toggle', saved });
    return true;
  }

  function reset() {
    if (!turnedOffLocally) syncFromStorage({ notifyOnChange: false });
    const opted = state.optedIn;
    const hide = state.hideBadges;
    const nextRev = (Number.isInteger(state.rev) ? state.rev : 0) + 1;
    state = emptyState(opted, hide, nextRev);
    upgradedInMemory = false;
    let saved = false;
    if (opted) {
      saved = persist(WARN_RESET_UNSAVED);
    } else {
      const rem = io.remove();
      saved = rem.ok;
      if (rem.ok) {
        turnedOffLocally = false;
        persistedOnce = false;
        lastSyncedJson = null;
        storageStatus = 'ok';
        storageWarning = '';
      } else if (rem.status === 'error') {
        turnedOffLocally = true;
        storageStatus = 'remove-failed';
        storageWarning = WARN_REMOVE_FAILED;
      }
    }
    notify({ type: 'reset', saved });
    return saved;
  }

  function recordWorkingOrAnswerReveal(itemId, { isShowWorkingButton = false } = {}) {
    if (!state.optedIn || turnedOffLocally) return false;
    if (!syncFromStorage({ notifyOnChange: true })) return false;
    const meta = resolveItem(itemId);
    const partMeta = resolvePartItem(itemId);
    if (!meta && !partMeta) return false;

    let promoted = null;
    if (meta) {
      const sk = state.skills[meta.skill];
      const rec = ensureItem(sk, meta);
      const grp = ensureGroup(sk, meta);

      if (rec.attempts === 0) {
        rec.assistedBeforeFirst = true;
        rec.assistedEver = true;
        if (grp.firstRecordedItemId === null) {
          grp.firstRecordedItemId = meta.itemId;
          grp.outcome = 'assisted';
          if (grp.countedForMastery) sk.firstAttemptOrder.push(meta.evidenceGroup);
          promoted = updateMastery(meta.skill);
        }
      } else {
        rec.assistedEver = true;
        if (
          isShowWorkingButton &&
          rec.firstAttemptCorrect === false &&
          !rec.assistedBeforeFirst &&
          !state.discovery.postMissWorkingShown.some(
            e => e.skill === meta.skill && e.itemId === meta.itemId
          )
        ) {
          state.discovery.postMissWorkingShown.push({
            skill: meta.skill,
            itemId: meta.itemId,
            evidenceGroup: meta.evidenceGroup,
          });
        }
      }
    }

    if (partMeta) {
      const prec = ensurePartItem(partMeta.part, partMeta.itemId);
      prec.assistedEver = true;
    }

    persist(WARN_UNSAVED_ON);
    notify({ type: 'reveal', skill: meta?.skill ?? null, itemId, promoted });
    return true;
  }

  function recordAnswer(itemId, mark) {
    if (!state.optedIn || turnedOffLocally) return false;
    if (!syncFromStorage({ notifyOnChange: true })) return false;
    if (mark === 'unread' || mark === 'figures') return false;
    const ok = mark === 'right' || mark === 'ambiguous';
    if (!ok && mark !== 'wrong') return false;

    const meta = resolveItem(itemId);
    const partMeta = resolvePartItem(itemId);
    if (!meta && !partMeta) return false;

    let promoted = null;
    const addedBadges = [];

    if (meta) {
      const sk = state.skills[meta.skill];
      const rec = ensureItem(sk, meta);
      const grp = ensureGroup(sk, meta);

      const isFreshFirstAttemptOnNewGroup = (
        rec.firstAttemptCorrect === null &&
        grp.firstRecordedItemId === null &&
        ok &&
        !rec.assistedBeforeFirst
      );

      rec.attempts += 1;
      if (rec.firstAttemptCorrect === null) {
        rec.firstAttemptCorrect = ok;
        if (ok && !rec.assistedBeforeFirst) {
          rec.freshFirstTry = true;
        }
      }

      if (grp.firstRecordedItemId === null) {
        grp.firstRecordedItemId = meta.itemId;
        grp.outcome = rec.freshFirstTry ? 'fresh' : rec.assistedBeforeFirst ? 'assisted' : 'missed';
        grp.groupFreshFirstTry = rec.freshFirstTry;
        if (grp.countedForMastery) sk.firstAttemptOrder.push(meta.evidenceGroup);
      }

      if (ok) {
        rec.everSolved = true;
        grp.everSolved = true;
        if (!rec.assistedEver) {
          rec.everUnassistedSolve = true;
          grp.everUnassistedSolve = true;
        }
      }

      if (isFreshFirstAttemptOnNewGroup) {
        const recovered = state.discovery.postMissWorkingShown.some(
          e => e.skill === meta.skill && e.itemId !== meta.itemId && e.evidenceGroup !== meta.evidenceGroup
        );
        if (recovered && !state.discovery.badges.includes('second-look-scientist')) {
          state.discovery.badges.push('second-look-scientist');
          addedBadges.push('second-look-scientist');
        }
      }

      promoted = updateMastery(meta.skill);
      addedBadges.push(...updateBadges());
    }

    let p2Delta = { addedAchievements: [], addedHidden: [], completedNow: false };
    let p3Delta = { addedAchievements: [], addedHidden: [], completedNow: false };
    let p4Delta = { addedAchievements: [], addedHidden: [], completedNow: false };
    let p5Delta = { addedAchievements: [], addedHidden: [], completedNow: false };
    let p6Delta = { addedAchievements: [], addedHidden: [], completedNow: false };
    if (partMeta) {
      const prec = ensurePartItem(partMeta.part, partMeta.itemId);
      prec.attempts += 1;
      if (ok) {
        prec.everSolved = true;
        if (!prec.assistedEver) {
          prec.everUnassistedSolve = true;
        }
      }
      if (partMeta.part === 'u2') p2Delta = evaluatePart2(state);
      else if (partMeta.part === 'u3') p3Delta = evaluatePart3(state);
      else if (partMeta.part === 'u4') p4Delta = evaluatePart4(state);
      else if (partMeta.part === 'u5') p5Delta = evaluatePart5(state);
      else if (partMeta.part === 'u6') p6Delta = evaluatePart6(state);
    }

    persist(WARN_UNSAVED_ON);
    notify({
      type: 'answer',
      skill: meta?.skill ?? null,
      itemId,
      promoted,
      addedBadges,
      addedAchievements: [
        ...p2Delta.addedAchievements,
        ...p3Delta.addedAchievements,
        ...p4Delta.addedAchievements,
        ...p5Delta.addedAchievements,
        ...p6Delta.addedAchievements,
      ],
      addedHidden: [
        ...p2Delta.addedHidden,
        ...p3Delta.addedHidden,
        ...p4Delta.addedHidden,
        ...p5Delta.addedHidden,
        ...p6Delta.addedHidden,
      ],
      part2Completed: p2Delta.completedNow,
      part3Completed: p3Delta.completedNow,
      part4Completed: p4Delta.completedNow,
      part5Completed: p5Delta.completedNow,
      part6Completed: p6Delta.completedNow,
    });
    return true;
  }

  function recordPesElementSelected(z) {
    if (!state.optedIn || turnedOffLocally) return false;
    if (!syncFromStorage({ notifyOnChange: true })) return false;
    const p = periodOf(z);
    if (p === null) return false;
    const d = state.discovery;
    if (!d.pesElements.includes(z)) d.pesElements.push(z);
    if (!d.pesPeriods.includes(p)) d.pesPeriods.push(p);
    const addedBadges = updateBadges();
    const p2Delta = evaluatePart2(state);
    persist(WARN_UNSAVED_ON);
    notify({ type: 'pes-element', z, addedBadges, part2Completed: p2Delta.completedNow });
    return true;
  }

  function recordPesMysteryOpened() {
    if (!state.optedIn || turnedOffLocally) return false;
    if (!syncFromStorage({ notifyOnChange: true })) return false;
    state.discovery.pesMysteryOpened = true;
    const addedBadges = updateBadges();
    const p2Delta = evaluatePart2(state);
    persist(WARN_UNSAVED_ON);
    notify({ type: 'pes-mystery', addedBadges, part2Completed: p2Delta.completedNow });
    return true;
  }

  /** Lesson 2.5 Hess's law model: record solved target index p in {0, 1, 2}. */
  function recordHessTargetSolved(targetIndex) {
    if (!state.optedIn || turnedOffLocally) return false;
    if (!syncFromStorage({ notifyOnChange: true })) return false;
    if (!Number.isInteger(targetIndex) || targetIndex < 0 || targetIndex > 2) return false;
    const u2 = state.parts.u2;
    if (u2.hessSolved.includes(targetIndex)) return false;
    u2.hessSolved.push(targetIndex);
    const p2Delta = evaluatePart2(state);
    persist(WARN_UNSAVED_ON);
    notify({
      type: 'hess-target',
      targetIndex,
      addedAchievements: p2Delta.addedAchievements,
      part2Completed: p2Delta.completedNow,
    });
    return true;
  }

  /** Lesson 2.10 electron configurations slider: record deliberate selection of Cr (24) or Cu (29). */
  function recordM210ElementSelected(z) {
    if (!state.optedIn || turnedOffLocally) return false;
    if (!syncFromStorage({ notifyOnChange: true })) return false;
    if (z !== 24 && z !== 29) return false;
    const u2 = state.parts.u2;
    if (u2.m210Exceptions.includes(z)) return false;
    u2.m210Exceptions.push(z);
    const p2Delta = evaluatePart2(state);
    persist(WARN_UNSAVED_ON);
    notify({
      type: 'm210-exception',
      z,
      addedHidden: p2Delta.addedHidden,
    });
    return true;
  }

  /** Lesson 3.1 electronegativity model: record deliberate cutoff-disagreement direction. */
  function recordM31ScaleException(direction) {
    if (!state.optedIn || turnedOffLocally) return false;
    if (!syncFromStorage({ notifyOnChange: true })) return false;
    if (!M31_DIRECTIONS.includes(direction)) return false;
    const u3 = state.parts.u3;
    if (u3.m31Exceptions.includes(direction)) return false;
    u3.m31Exceptions.push(direction);
    const p3Delta = evaluatePart3(state);
    persist(WARN_UNSAVED_ON);
    notify({
      type: 'm31-scale-exception',
      direction,
      addedHidden: p3Delta.addedHidden,
    });
    return true;
  }

  /** Lesson 3.5 molecular shape model: record deliberate lone-pair shape inspection (lp >= 1, dom in 3..6). */
  function recordM35LonePairShape(dom, lp) {
    if (!state.optedIn || turnedOffLocally) return false;
    if (!syncFromStorage({ notifyOnChange: true })) return false;
    if (!Number.isInteger(dom) || dom < 3 || dom > 6 || !Number.isInteger(lp) || lp < 1) return false;
    const u3 = state.parts.u3;
    if (u3.m35LonePairDomains.includes(dom)) return false;
    u3.m35LonePairDomains.push(dom);
    const p3Delta = evaluatePart3(state);
    persist(WARN_UNSAVED_ON);
    notify({
      type: 'm35-lone-pair',
      dom,
      lp,
      addedAchievements: p3Delta.addedAchievements,
      part3Completed: p3Delta.completedNow,
    });
    return true;
  }

  /** Lesson 3.6 polar molecules model: record deliberate inspection of tracked isomers / canceling molecules. */
  function recordM36MoleculeSelected(formula) {
    if (!state.optedIn || turnedOffLocally) return false;
    if (!syncFromStorage({ notifyOnChange: true })) return false;
    if (typeof formula !== 'string' || !M36_TRACKED.includes(formula)) return false;
    const u3 = state.parts.u3;
    if (u3.m36Inspected.includes(formula)) return false;
    u3.m36Inspected.push(formula);
    const p3Delta = evaluatePart3(state);
    persist(WARN_UNSAVED_ON);
    notify({
      type: 'm36-molecule',
      formula,
      addedAchievements: p3Delta.addedAchievements,
      part3Completed: p3Delta.completedNow,
    });
    return true;
  }

  /** Lesson 4.4 method of initial rates: record completion of every species' order for data set index in {0, 1, 2}. */
  function recordM44RateLawComplete(setIndex) {
    if (!state.optedIn || turnedOffLocally) return false;
    if (!syncFromStorage({ notifyOnChange: true })) return false;
    if (!M44_SET_INDICES.includes(setIndex)) return false;
    const u4 = state.parts.u4;
    if (u4.m44SetsCompleted.includes(setIndex)) return false;
    u4.m44SetsCompleted.push(setIndex);
    const p4Delta = evaluatePart4(state);
    persist(WARN_UNSAVED_ON);
    notify({
      type: 'm44-rate-law',
      setIndex,
      addedAchievements: p4Delta.addedAchievements,
      part4Completed: p4Delta.completedNow,
    });
    return true;
  }

  /** Lesson 4.6 integrated rate-law plots: record plot reveal for an order in {0, 1, 2}. */
  function recordM46RunRevealed(order) {
    if (!state.optedIn || turnedOffLocally) return false;
    if (!syncFromStorage({ notifyOnChange: true })) return false;
    if (!M46_ORDERS.includes(order)) return false;
    const u4 = state.parts.u4;
    if (u4.m46OrdersRevealed.includes(order)) return false;
    u4.m46OrdersRevealed.push(order);
    const p4Delta = evaluatePart4(state);
    persist(WARN_UNSAVED_ON);
    notify({
      type: 'm46-run-revealed',
      order,
      addedAchievements: p4Delta.addedAchievements,
      part4Completed: p4Delta.completedNow,
    });
    return true;
  }

  /** Lesson 4.9 mechanism simulation: record deliberate observation of shortcut agreement/disagreement for an eligible mechanism. */
  function recordM49ShortcutCheck(mechId, agree) {
    if (!state.optedIn || turnedOffLocally) return false;
    if (!syncFromStorage({ notifyOnChange: true })) return false;
    if (!M49_ELIGIBLE_MECHS.includes(mechId) || typeof agree !== 'boolean') return false;
    const key = `${mechId}:${agree ? 'agree' : 'disagree'}`;
    const u4 = state.parts.u4;
    if (u4.m49Checks.includes(key)) return false;
    u4.m49Checks.push(key);
    const p4Delta = evaluatePart4(state);
    persist(WARN_UNSAVED_ON);
    notify({
      type: 'm49-shortcut-check',
      mechId,
      agree,
      addedHidden: p4Delta.addedHidden,
    });
    return true;
  }

  /** Lesson 5.6 direction from Q panel: record a correctly predicted and run direction ('forward' or 'reverse'). */
  function recordM56DirectionRun(dir) {
    if (!state.optedIn || turnedOffLocally) return false;
    if (!syncFromStorage({ notifyOnChange: true })) return false;
    if (!M56_DIRECTIONS.includes(dir)) return false;
    const u5 = state.parts.u5;
    if (u5.m56Directions.includes(dir)) return false;
    u5.m56Directions.push(dir);
    const p5Delta = evaluatePart5(state);
    persist(WARN_UNSAVED_ON);
    notify({
      type: 'm56-direction-run',
      dir,
      addedAchievements: p5Delta.addedAchievements,
      part5Completed: p5Delta.completedNow,
    });
    return true;
  }

  /** Lesson 5.8 Le Châtelier reactor: record a deliberate Q-driven shift (K unchanged, direction !== 'none'). */
  function recordM58QShift() {
    if (!state.optedIn || turnedOffLocally) return false;
    if (!syncFromStorage({ notifyOnChange: true })) return false;
    const u5 = state.parts.u5;
    if (u5.m58QShift) return false;
    u5.m58QShift = true;
    const p5Delta = evaluatePart5(state);
    persist(WARN_UNSAVED_ON);
    notify({
      type: 'm58-q-shift',
      addedAchievements: p5Delta.addedAchievements,
      part5Completed: p5Delta.completedNow,
    });
    return true;
  }

  /** Lesson 5.9 Le Châtelier reactor: record a deliberate temperature change that changes K and shifts equilibrium. */
  function recordM59KShift() {
    if (!state.optedIn || turnedOffLocally) return false;
    if (!syncFromStorage({ notifyOnChange: true })) return false;
    const u5 = state.parts.u5;
    if (u5.m59KShift) return false;
    u5.m59KShift = true;
    const p5Delta = evaluatePart5(state);
    persist(WARN_UNSAVED_ON);
    notify({
      type: 'm59-k-shift',
      addedAchievements: p5Delta.addedAchievements,
      part5Completed: p5Delta.completedNow,
    });
    return true;
  }

  /** Lesson 5.8 CaCO3 reactor: record deliberate solid exhaustion leaving Q != K (model tolerance 1e-9). */
  function recordM58SolidExhausted() {
    if (!state.optedIn || turnedOffLocally) return false;
    if (!syncFromStorage({ notifyOnChange: true })) return false;
    const u5 = state.parts.u5;
    if (u5.m58SolidExhausted) return false;
    u5.m58SolidExhausted = true;
    const p5Delta = evaluatePart5(state);
    persist(WARN_UNSAVED_ON);
    notify({
      type: 'm58-solid-exhausted',
      addedHidden: p5Delta.addedHidden,
    });
    return true;
  }

  /** Lessons 6.7/6.8 Buffer Bench: record a correct "Less than 0.1" prediction on a revealed addition the buffer resists. */
  function recordM678BufferResist() {
    if (!state.optedIn || turnedOffLocally) return false;
    if (!syncFromStorage({ notifyOnChange: true })) return false;
    const u6 = state.parts.u6;
    if (u6.m678BufferResist) return false;
    u6.m678BufferResist = true;
    const p6Delta = evaluatePart6(state);
    persist(WARN_UNSAVED_ON);
    notify({
      type: 'm678-buffer-resist',
      addedAchievements: p6Delta.addedAchievements,
      part6Completed: p6Delta.completedNow,
    });
    return true;
  }

  /** Lesson 6.9 titration simulator: record a correct equivalence-point prediction ('at', 'above' or 'below'). */
  function recordM69EquivalencePrediction(regime) {
    if (!state.optedIn || turnedOffLocally) return false;
    if (!syncFromStorage({ notifyOnChange: true })) return false;
    if (!M69_REGIMES.includes(regime)) return false;
    const u6 = state.parts.u6;
    if (u6.m69Regimes.includes(regime)) return false;
    u6.m69Regimes.push(regime);
    const p6Delta = evaluatePart6(state);
    persist(WARN_UNSAVED_ON);
    notify({
      type: 'm69-equivalence-prediction',
      regime,
      addedAchievements: p6Delta.addedAchievements,
      part6Completed: p6Delta.completedNow,
    });
    return true;
  }

  /** Lesson 6.8 Buffer Bench: record a revealed addition the buffer resisted ('resisted') or one that broke it ('broken'). */
  function recordM68BufferRegime(tag) {
    if (!state.optedIn || turnedOffLocally) return false;
    if (!syncFromStorage({ notifyOnChange: true })) return false;
    if (!M68_REGIMES.includes(tag)) return false;
    const u6 = state.parts.u6;
    if (u6.m68Regimes.includes(tag)) return false;
    u6.m68Regimes.push(tag);
    const p6Delta = evaluatePart6(state);
    persist(WARN_UNSAVED_ON);
    notify({
      type: 'm68-buffer-regime',
      tag,
      addedHidden: p6Delta.addedHidden,
    });
    return true;
  }

  function getSnapshot() {
    const u2 = state.parts.u2;
    const p2 = computePart2Summary(state);
    const u3 = state.parts.u3;
    const p3 = computePart3Summary(state);
    const u4 = state.parts.u4;
    const p4 = computePart4Summary(state);
    const u5 = state.parts.u5;
    const p5 = computePart5Summary(state);
    const u6 = state.parts.u6;
    const p6 = computePart6Summary(state);
    return {
      schemaVersion: state.schemaVersion,
      upgradedInMemory,
      loadStatus,
      storageStatus,
      storageWarning,
      optedIn: state.optedIn,
      hideBadges: state.hideBadges,
      skills: {
        pes: {
          earnedMastery: state.skills.pes.earnedMastery,
          recentPerformance: recentPerformance('pes', 5),
          countedGroups: state.skills.pes.firstAttemptOrder.length,
          mysteryCounted: [...state.skills.pes.mysteryCounted],
        },
        gibbs: {
          earnedMastery: state.skills.gibbs.earnedMastery,
          recentPerformance: recentPerformance('gibbs', 5),
          countedGroups: state.skills.gibbs.firstAttemptOrder.length,
        },
      },
      discovery: {
        pesElements: [...state.discovery.pesElements],
        pesPeriods: [...state.discovery.pesPeriods],
        pesMysteryOpened: state.discovery.pesMysteryOpened,
        badges: [...state.discovery.badges],
        visibleBadges: state.hideBadges ? [] : [...state.discovery.badges],
      },
      parts: {
        u2: {
          ...p2,
          hessSolved: [...u2.hessSolved],
          m210Exceptions: [...u2.m210Exceptions],
          achievements: [...u2.achievements],
          hidden: [...u2.hidden],
          visibleHidden: state.hideBadges ? [] : [...u2.hidden],
          complete: u2.complete,
        },
        u3: {
          ...p3,
          m31Exceptions: [...u3.m31Exceptions],
          m35LonePairDomains: [...u3.m35LonePairDomains],
          m36Inspected: [...u3.m36Inspected],
          achievements: [...u3.achievements],
          hidden: [...u3.hidden],
          visibleHidden: state.hideBadges ? [] : [...u3.hidden],
          complete: u3.complete,
        },
        u4: {
          ...p4,
          m44SetsCompleted: [...u4.m44SetsCompleted],
          m46OrdersRevealed: [...u4.m46OrdersRevealed],
          m49Checks: [...u4.m49Checks],
          achievements: [...u4.achievements],
          hidden: [...u4.hidden],
          visibleHidden: state.hideBadges ? [] : [...u4.hidden],
          complete: u4.complete,
        },
        u5: {
          ...p5,
          m56Directions: [...u5.m56Directions],
          m58QShift: u5.m58QShift,
          m59KShift: u5.m59KShift,
          m58SolidExhausted: u5.m58SolidExhausted,
          achievements: [...u5.achievements],
          hidden: [...u5.hidden],
          visibleHidden: state.hideBadges ? [] : [...u5.hidden],
          complete: u5.complete,
        },
        u6: {
          ...p6,
          m69Regimes: [...u6.m69Regimes],
          m68Regimes: [...u6.m68Regimes],
          achievements: [...u6.achievements],
          hidden: [...u6.hidden],
          visibleHidden: state.hideBadges ? [] : [...u6.hidden],
          complete: u6.complete,
        },
      },
    };
  }

  return {
    setOptIn,
    setHideBadges,
    reset,
    syncFromStorage,
    subscribe,
    recordWorkingOrAnswerReveal,
    recordAnswer,
    recordPesElementSelected,
    recordPesMysteryOpened,
    recordHessTargetSolved,
    recordM210ElementSelected,
    recordM31ScaleException,
    recordM35LonePairShape,
    recordM36MoleculeSelected,
    recordM44RateLawComplete,
    recordM46RunRevealed,
    recordM49ShortcutCheck,
    recordM56DirectionRun,
    recordM58QShift,
    recordM59KShift,
    recordM58SolidExhausted,
    recordM678BufferResist,
    recordM69EquivalencePrediction,
    recordM68BufferRegime,
    recentPerformance,
    getSnapshot,
  };
}

let sharedPilot = null;
/** Shared browser singleton backed by localStorage (never throws; never writes until opted in). */
export function getPilot() {
  if (!sharedPilot) {
    sharedPilot = createPilot();
  }
  return sharedPilot;
}

/* ---- Progress UI & #/progress Trophy Case (browser only) ---- */

function escHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function formatRecent(rp) {
  if (!rp || rp.total === 0) return 'No scored items yet';
  const pct = Math.round(rp.rate * 100);
  const parts = [];
  if (rp.freshCorrect > 0) parts.push(`${rp.freshCorrect} unassisted`);
  if (rp.assistedCount > 0) parts.push(`${rp.assistedCount} shown working first`);
  if (rp.missedCount > 0) parts.push(`${rp.missedCount} missed`);
  const detail = parts.length ? ` (${parts.join(', ')})` : '';
  return `${pct}% — ${rp.freshCorrect} of ${rp.total} recent first ${rp.total === 1 ? 'try' : 'tries'}${detail}`;
}

function liveAnnouncement(event, snap) {
  if (!event) return '';
  if (event.type === 'opt-in') {
    return event.saved
      ? 'Progress tracking turned on. Progress is saved on this device only.'
      : 'Progress tracking turned on in this tab only. Browser storage is unavailable, so progress cannot be saved after reload.';
  }
  if (event.type === 'opt-out') {
    if (event.removed) return 'Progress tracking turned off and saved progress removed from this device.';
    if (event.unavailable) return 'Progress tracking turned off in this tab. Browser storage is unavailable here.';
    return 'Progress tracking turned off in this tab, but saved progress on this device could not be removed from browser storage.';
  }
  if (event.type === 'sync-opt-out') {
    return 'Progress tracking was turned off in another tab.';
  }
  if (event.type === 'reset') {
    return event.saved
      ? 'Progress reset. Lesson stamps and review scores were not changed.'
      : 'Progress cleared in this tab, but browser storage could not be updated.';
  }
  if (event.type === 'badges-toggle') return snap.hideBadges ? 'Discovery badges hidden.' : 'Discovery badges shown.';
  const notes = [];
  if (event.promoted) {
    const title = SKILL_META[event.skill]?.title ?? event.skill;
    notes.push(`${title} earned mastery reached ${LEVEL_LABELS[event.promoted]}.`);
  }
  if (event.addedAchievements?.length) {
    for (const aid of event.addedAchievements) {
      if (Object.hasOwn(PART2_ACHIEVEMENT_META, aid)) {
        notes.push(`Part 2 achievement earned: ${PART2_ACHIEVEMENT_META[aid].name}.`);
      } else if (Object.hasOwn(PART3_ACHIEVEMENT_META, aid)) {
        notes.push(`Part 3 achievement earned: ${PART3_ACHIEVEMENT_META[aid].name}.`);
      } else if (Object.hasOwn(PART4_ACHIEVEMENT_META, aid)) {
        notes.push(`Part 4 achievement earned: ${PART4_ACHIEVEMENT_META[aid].name}.`);
      } else if (Object.hasOwn(PART5_ACHIEVEMENT_META, aid)) {
        notes.push(`Part 5 achievement earned: ${PART5_ACHIEVEMENT_META[aid].name}.`);
      } else if (Object.hasOwn(PART6_ACHIEVEMENT_META, aid)) {
        notes.push(`Part 6 achievement earned: ${PART6_ACHIEVEMENT_META[aid].name}.`);
      } else {
        notes.push(`Achievement earned: ${aid}.`);
      }
    }
  }
  if (event.part2Completed) {
    notes.push('Part 2 completion requirements met.');
  }
  if (event.part3Completed) {
    notes.push('Part 3 completion requirements met.');
  }
  if (event.part4Completed) {
    notes.push('Part 4 completion requirements met.');
  }
  if (event.part5Completed) {
    notes.push('Part 5 completion requirements met.');
  }
  if (event.part6Completed) {
    notes.push('Part 6 completion requirements met.');
  }
  if (event.addedBadges?.length && !snap.hideBadges) {
    for (const bid of event.addedBadges) {
      const name = BADGE_META[bid]?.name ?? bid;
      notes.push(`Discovery badge earned: ${name}.`);
    }
  }
  if (event.addedHidden?.length && !snap.hideBadges) {
    for (const hid of event.addedHidden) {
      const name = PART2_HIDDEN_META[hid]?.name ?? PART3_HIDDEN_META[hid]?.name ?? PART4_HIDDEN_META[hid]?.name ?? PART5_HIDDEN_META[hid]?.name ?? PART6_HIDDEN_META[hid]?.name ?? hid;
      notes.push(`Hidden discovery earned: ${name}.`);
    }
  }
  return notes.join(' ');
}

function renderControlBar(snap, confirmingAction, { showProgressLink = false, showContentsLink = false } = {}) {
  const resetControls = confirmingAction === 'reset'
    ? `<span class="pilot-confirm"><span>Reset progress? This clears your mastery levels, achievements, and discovery badges on this device. Lesson stamps and review scores are kept.</span>
        <button type="button" class="btn2 sm" data-pilot-action="reset-confirm">Confirm reset</button>
        <button type="button" class="btn2 ghost sm" data-pilot-action="reset-cancel">Cancel</button></span>`
    : `<button type="button" class="btn2 ghost sm" data-pilot-action="reset-ask">Reset progress</button>`;

  const optOutControls = confirmingAction === 'opt-out'
    ? `<span class="pilot-confirm"><span>Turn off progress tracking? This deletes your saved mastery levels, achievements, and discovery badges from this device. Lesson stamps and review scores are kept.</span>
        <button type="button" class="btn2 sm" data-pilot-action="opt-out-confirm">Confirm turn off</button>
        <button type="button" class="btn2 ghost sm" data-pilot-action="opt-out-cancel">Cancel</button></span>`
    : `<button type="button" class="btn2 ghost sm" data-pilot-action="opt-out-ask">Turn off progress tracking</button>`;

  return `<div class="pilot-acts">
    ${showProgressLink ? '<a class="btn2 ghost sm" href="#/progress">Open Trophy Case</a>' : ''}
    ${showContentsLink ? '<a class="btn2 ghost sm trophy-screen-only" href="#/">Contents</a>' : ''}
    <button type="button" class="btn2 ghost sm" data-pilot-action="toggle-badges" aria-pressed="${snap.hideBadges ? 'true' : 'false'}">${snap.hideBadges ? 'Show badges' : 'Hide badges'}</button>
    ${resetControls}
    ${optOutControls}
  </div>`;
}

function renderSkillCards(snap, skillKeys, { showLinks = true } = {}) {
  return skillKeys.map(k => {
    const meta = SKILL_META[k];
    const sk = snap.skills[k];
    const level = LEVEL_LABELS[sk.earnedMastery] ?? sk.earnedMastery;
    const recent = formatRecent(sk.recentPerformance);
    return `<div class="pilot-skill" data-pilot-skill="${k}">
      <div class="pilot-skill-head">
        <h3>${escHtml(meta.title)}</h3>
        <span class="pilot-level" data-level="${escHtml(sk.earnedMastery)}">${escHtml(level)}</span>
      </div>
      ${showLinks ? `<p class="pilot-where"><a href="${meta.lessonHash}">Lesson ${k === 'pes' ? '2.12' : '7.4'}</a> · <a href="${meta.reviewHash}">Part ${k === 'pes' ? '2' : '7'} Review</a></p>` : ''}
      <dl class="pilot-metrics">
        <div><dt>Earned mastery</dt><dd><b>${escHtml(level)}</b> <span class="pilot-note">(stays earned until you reset progress)</span></dd></div>
        <div><dt>${escHtml(ROLLING_METRIC_LABEL)}</dt><dd>${escHtml(recent)}</dd></div>
      </dl>
    </div>`;
  }).join('');
}

function wireActionClicks(root, pilot, getConfirming, setConfirming, rerender) {
  root.addEventListener('click', e => {
    const btn = e.target.closest('button[data-pilot-action]');
    if (!btn) return;
    const action = btn.dataset.pilotAction;
    if (action === 'opt-in') {
      setConfirming(null);
      pilot.setOptIn(true);
      root.querySelector('[data-pilot-action="toggle-badges"]')?.focus();
    } else if (action === 'opt-out-ask') {
      setConfirming('opt-out');
      rerender(pilot.getSnapshot(), null, '[data-pilot-action="opt-out-confirm"]');
    } else if (action === 'opt-out-cancel') {
      setConfirming(null);
      rerender(pilot.getSnapshot(), null, '[data-pilot-action="opt-out-ask"]');
    } else if (action === 'opt-out-confirm') {
      setConfirming(null);
      pilot.setOptIn(false);
      root.querySelector('[data-pilot-action="opt-in"]')?.focus();
    } else if (action === 'toggle-badges') {
      pilot.setHideBadges(!pilot.getSnapshot().hideBadges);
      root.querySelector('[data-pilot-action="toggle-badges"]')?.focus();
    } else if (action === 'reset-ask') {
      setConfirming('reset');
      rerender(pilot.getSnapshot(), null, '[data-pilot-action="reset-confirm"]');
    } else if (action === 'reset-cancel') {
      setConfirming(null);
      rerender(pilot.getSnapshot(), null, '[data-pilot-action="reset-ask"]');
    } else if (action === 'reset-confirm') {
      setConfirming(null);
      pilot.reset();
      root.querySelector('[data-pilot-action="reset-ask"]')?.focus();
    }
  });
}

/**
 * Mounts the embedded progress panel into `host` on Cover (scope='all'),
 * Lesson 2.12 / review-2 (scope='pes'), and Lesson 7.4 / review-7 (scope='gibbs').
 * Always hidden in @media print.
 */
export function mountPilotPanel(host, { scope = 'all', pilot = getPilot() } = {}) {
  if (!host || !scope) return null;
  let confirmingAction = null;

  host.innerHTML = `<section class="pilot-ui" aria-label="Progress tracking" data-pilot-scope="${escHtml(scope)}">
    <div class="pilot-body"></div>
    <p class="sr" data-pilot-live aria-live="polite"></p>
  </section>`;

  const root = host.querySelector('.pilot-ui');
  const body = root.querySelector('.pilot-body');
  const live = root.querySelector('[data-pilot-live]');

  const skillKeys = scope === 'all' ? ['pes', 'gibbs'] : [scope];
  const badgeKeys = scope === 'all'
    ? ['spectrum-detective', 'two-route-checker', 'second-look-scientist']
    : scope === 'pes'
      ? ['spectrum-detective', 'second-look-scientist']
      : ['two-route-checker', 'second-look-scientist'];

  function render(snap, event = null, focusSelector = null) {
    if (!host.isConnected) {
      unsub();
      return;
    }

    const warningHtml = snap.storageWarning
      ? `<p class="pilot-warn" data-pilot-warning role="status">${escHtml(snap.storageWarning)}</p>`
      : '';

    if (!snap.optedIn) {
      confirmingAction = null;
      body.innerHTML = `<div class="pilot-off">
        <p class="pilot-lead"><b>Progress tracking is off.</b> Turn it on to track mastery for PES (2.12) and Gibbs energy (7.4), plus Part 2, Part 3, Part 4, Part 5, and Part 6 achievements, on this device only. Leaving it off keeps every lesson and review unchanged.</p>
        <div class="pilot-acts">
          <button type="button" class="btn2 ghost sm" data-pilot-action="opt-in">Track my progress (optional)</button>
          <a class="pilot-link" href="#/progress">About My progress</a>
        </div>
      </div>${warningHtml}`;
    } else {
      const skillCards = renderSkillCards(snap, skillKeys, { showLinks: scope === 'all' });
      const u2 = snap.parts.u2;
      const u3 = snap.parts.u3;
      const u4 = snap.parts.u4;
      const u5 = snap.parts.u5;
      const u6 = snap.parts.u6;
      const partSummary = scope === 'all'
        ? `<div class="pilot-parts-summary">
            <p class="pilot-part-line" data-part2-summary><b>Part 2:</b> ${u2.complete ? '✓ Complete' : 'In progress'} · ${u2.tryUnassisted}/${u2.tryRequired} Try · ${u2.reviewUnassisted}/${u2.reviewRequired} Review · ${u2.achievements.length}/3 achievements</p>
            <p class="pilot-part-line" data-part3-summary><b>Part 3:</b> ${u3.complete ? '✓ Complete' : 'In progress'} · ${u3.tryUnassisted}/${u3.tryRequired} Try · ${u3.reviewUnassisted}/${u3.reviewRequired} Review · ${u3.achievements.length}/3 achievements</p>
            <p class="pilot-part-line" data-part4-summary><b>Part 4:</b> ${u4.complete ? '✓ Complete' : 'In progress'} · ${u4.tryUnassisted}/${u4.tryRequired} Try · ${u4.reviewUnassisted}/${u4.reviewRequired} Review · ${u4.achievements.length}/3 achievements</p>
            <p class="pilot-part-line" data-part5-summary><b>Part 5:</b> ${u5.complete ? '✓ Complete' : 'In progress'} · ${u5.tryUnassisted}/${u5.tryRequired} Try · ${u5.reviewUnassisted}/${u5.reviewRequired} Review · ${u5.achievements.length}/3 achievements</p>
            <p class="pilot-part-line" data-part6-summary><b>Part 6:</b> ${u6.complete ? '✓ Complete' : 'In progress'} · ${u6.tryUnassisted}/${u6.tryRequired} Try · ${u6.reviewUnassisted}/${u6.reviewRequired} Review · ${u6.achievements.length}/3 achievements · <a href="#/progress">View Trophy Case</a></p>
          </div>`
        : scope === 'pes'
          ? `<p class="pilot-part-line" data-part2-summary><b>Part 2:</b> ${u2.complete ? '✓ Complete' : 'In progress'} · ${u2.tryUnassisted}/${u2.tryRequired} Try · ${u2.reviewUnassisted}/${u2.reviewRequired} Review · ${u2.achievements.length}/3 achievements · <a href="#/progress">View Trophy Case</a></p>`
          : `<p class="pilot-part-line"><a href="#/progress">View Trophy Case &amp; full progress</a></p>`;

      const badgesHtml = snap.hideBadges ? '' : `<div class="pilot-badges" aria-label="Optional discovery badges">
        <h4>Discovery badges <span class="pilot-note">(optional — separate from mastery)</span></h4>
        <ul>${badgeKeys.map(bid => {
          const b = BADGE_META[bid];
          const earned = snap.discovery.badges.includes(bid);
          return `<li class="${earned ? 'is-earned' : ''}" data-pilot-badge="${bid}">
            <span class="pilot-bname">${earned ? '✓ ' : ''}${escHtml(b.name)}</span>
            <span class="pilot-bstate">${earned ? 'Earned' : 'Not yet'}</span>
            <small>${escHtml(b.hint)}</small>
          </li>`;
        }).join('')}</ul>
      </div>`;

      const kickerNote = (snap.storageStatus === 'unsaved' || snap.storageStatus === 'unavailable')
        ? 'this tab only · browser storage unavailable'
        : 'saved on this device only';

      body.innerHTML = `<div class="pilot-on">
        <div class="pilot-top">
          <div class="pilot-kicker"><h2>My progress</h2> <span class="pilot-note">· ${escHtml(kickerNote)}</span></div>
          ${renderControlBar(snap, confirmingAction, { showProgressLink: true })}
        </div>
        ${warningHtml}
        <div class="pilot-grid">${skillCards}</div>
        ${partSummary}
        ${badgesHtml}
      </div>`;
    }

    const msg = liveAnnouncement(event, snap);
    if (msg) live.textContent = msg;

    if (focusSelector) {
      root.querySelector(focusSelector)?.focus();
    }
  }

  wireActionClicks(root, pilot, () => confirmingAction, v => { confirmingAction = v; }, render);

  const unsub = pilot.subscribe((snap, event) => {
    render(snap, event);
  });

  pilot.syncFromStorage({ notifyOnChange: false });
  render(pilot.getSnapshot());
  return unsub;
}

/**
 * Mounts the full Trophy Case page at #/progress.
 * Printable as a clean personal progress summary (hiding action controls in @media print).
 */
export function mountProgressPage(host, { pilot = getPilot() } = {}) {
  if (!host) return null;
  let confirmingAction = null;

  host.innerHTML = `<div class="trophy-root" data-trophy-page>
    <div class="trophy-body"></div>
    <p class="sr" data-pilot-live aria-live="polite"></p>
  </div>`;

  const root = host.querySelector('.trophy-root');
  const body = root.querySelector('.trophy-body');
  const live = root.querySelector('[data-pilot-live]');

  function render(snap, event = null, focusSelector = null) {
    if (!host.isConnected) {
      unsub();
      return;
    }

    const warningHtml = snap.storageWarning
      ? `<p class="pilot-warn" data-pilot-warning role="status">${escHtml(snap.storageWarning)}</p>`
      : '';

    if (!snap.optedIn) {
      confirmingAction = null;
      body.innerHTML = `
        <p class="lesson-no">Optional progress tracking</p>
        <h1 class="title">My progress</h1>
        <p class="trophy-intro">Progress tracking is optional and stored only in this browser on this device. No account is required. Leaving it off keeps every lesson and review unchanged.</p>
        <section class="trophy-card trophy-off" aria-label="Progress tracking">
          <p class="pilot-lead"><b>Progress tracking is off.</b> Turn it on to track skill mastery, Part 2, Part 3, Part 4, Part 5, and Part 6 completion and achievements, and optional discovery badges on this device only.</p>
          <div class="pilot-acts">
            <button type="button" class="btn2" data-pilot-action="opt-in">Track my progress (optional)</button>
            <a class="btn2 ghost sm trophy-screen-only" href="#/">Back to Contents</a>
          </div>
          ${warningHtml}
        </section>
        <section class="trophy-preview" aria-labelledby="tp-preview-h">
          <h2 class="k" id="tp-preview-h">What tracking includes once turned on</h2>
          <ul>
            <li><b>Skill mastery:</b> Photoelectron Spectroscopy (Lesson 2.12 &amp; Part 2 Review) and Gibbs Energy &amp; Spontaneity (Lesson 7.4 &amp; Part 7 Review), tied strictly to independent chemistry performance.</li>
            <li><b>Part 2, Part 3, Part 4, Part 5 &amp; Part 6 completion and achievements:</b> Unassisted Lesson <i>Try</i> questions, Part Review questions, and hands-on model milestones (every Part 3, Part 4, Part 5, and Part 6 goal can be met on the AP core path; College extension items also count).</li>
            <li><b>Optional discovery badges:</b> Exploratory milestones separate from skill mastery (Spectrum Detective can also satisfy the Part 2 model milestone). You can hide badges anytime without losing mastery or completion progress.</li>
          </ul>
        </section>`;
    } else {
      const u2 = snap.parts.u2;
      const u3 = snap.parts.u3;
      const u4 = snap.parts.u4;
      const u5 = snap.parts.u5;
      const u6 = snap.parts.u6;
      const kickerNote = (snap.storageStatus === 'unsaved' || snap.storageStatus === 'unavailable')
        ? 'This tab only · browser storage unavailable'
        : 'Saved on this device only · no account required';

      const try2Pct = Math.min(100, Math.round((u2.tryUnassisted / u2.tryRequired) * 100));
      const rev2Pct = Math.min(100, Math.round((u2.reviewUnassisted / u2.reviewRequired) * 100));
      const model2Pct = u2.modelMilestoneMet ? 100 : 0;

      const try3Pct = Math.min(100, Math.round((u3.tryUnassisted / u3.tryRequired) * 100));
      const rev3Pct = Math.min(100, Math.round((u3.reviewUnassisted / u3.reviewRequired) * 100));
      const model3Pct = u3.modelMilestoneMet ? 100 : 0;

      const try4Pct = Math.min(100, Math.round((u4.tryUnassisted / u4.tryRequired) * 100));
      const rev4Pct = Math.min(100, Math.round((u4.reviewUnassisted / u4.reviewRequired) * 100));
      const model4Pct = u4.modelMilestoneMet ? 100 : 0;

      const try5Pct = Math.min(100, Math.round((u5.tryUnassisted / u5.tryRequired) * 100));
      const rev5Pct = Math.min(100, Math.round((u5.reviewUnassisted / u5.reviewRequired) * 100));
      const model5Pct = u5.modelMilestoneMet ? 100 : 0;

      const try6Pct = Math.min(100, Math.round((u6.tryUnassisted / u6.tryRequired) * 100));
      const rev6Pct = Math.min(100, Math.round((u6.reviewUnassisted / u6.reviewRequired) * 100));
      const model6Pct = u6.modelMilestoneMet ? 100 : 0;

      const visibleU2Keys = ['u2-hess-architect', 'u2-energy-bookkeeper', 'u2-periodic-navigator'];
      const visibleU2Cards = visibleU2Keys.map(aid => {
        const meta = PART2_ACHIEVEMENT_META[aid];
        const earned = u2.achievements.includes(aid);
        let detail = meta.hint;
        if (!earned && aid === 'u2-hess-architect') {
          detail = `${meta.hint} (${u2.hessSolvedCount} of ${u2.hessTargetsRequired} targets solved)`;
        } else if (!earned && aid === 'u2-energy-bookkeeper') {
          detail = `${meta.hint} (${u2.thermoTotal}/4 total · ${u2.thermoNumeric}/2 calculations · ${u2.thermoReview}/1 review)`;
        } else if (!earned && aid === 'u2-periodic-navigator') {
          const doneC = [u2.clusters.light, u2.clusters.config, u2.clusters.trends].filter(Boolean).length;
          detail = `${meta.hint} (${doneC} of 3 areas completed)`;
        }
        return `<li class="${earned ? 'is-earned' : ''}" data-part2-achievement="${aid}">
          <span class="pilot-bname">${earned ? '✓ ' : ''}${escHtml(meta.name)}</span>
          <span class="pilot-bstate">${earned ? 'Earned' : 'Not yet'} · <a href="${meta.hash}">${escHtml(meta.where)}</a></span>
          <small>${escHtml(detail)}</small>
        </li>`;
      }).join('');

      const visibleU3Keys = ['u3-shape-symmetry', 'u3-force-of-attraction', 'u3-bond-accountant'];
      const visibleU3Cards = visibleU3Keys.map(aid => {
        const meta = PART3_ACHIEVEMENT_META[aid];
        const earned = u3.achievements.includes(aid);
        let detail = meta.hint;
        if (!earned && aid === 'u3-shape-symmetry') {
          const isoDone = [u3.hasCis, u3.hasTrans].filter(Boolean).length;
          const cancDone = u3.hasSeparateCanceling ? 1 : 0;
          detail = `${meta.hint} (${u3.m35DomainsCount}/2 lone-pair domains · ${isoDone}/2 isomers · ${cancDone}/1 canceling dipole · ${u3.shapePolarityTotal}/2 questions · ${u3.shapePolarityReview}/1 review)`;
        } else if (!earned && aid === 'u3-force-of-attraction') {
          const doneImf = [u3.imfClusters.dispersion, u3.imfClusters.dipole, u3.imfClusters.hbond].filter(Boolean).length;
          detail = `${meta.hint} (${doneImf}/3 force types · ${u3.imfReview}/1 review)`;
        } else if (!earned && aid === 'u3-bond-accountant') {
          detail = `${meta.hint} (${u3.bondTotal}/4 total · ${u3.bondResonance}/1 formal charge/resonance · ${u3.bondSigmaPi}/1 σ/π · ${u3.bondEnergyNumeric}/1 numeric ΔH · ${u3.bondReview}/1 review)`;
        }
        return `<li class="${earned ? 'is-earned' : ''}" data-part3-achievement="${aid}">
          <span class="pilot-bname">${earned ? '✓ ' : ''}${escHtml(meta.name)}</span>
          <span class="pilot-bstate">${earned ? 'Earned' : 'Not yet'} · <a href="${meta.hash}">${escHtml(meta.where)}</a></span>
          <small>${escHtml(detail)}</small>
        </li>`;
      }).join('');

      const visibleU4Keys = ['u4-rate-law-detective', 'u4-reaction-pathfinder', 'u4-gas-law-navigator'];
      const visibleU4Cards = visibleU4Keys.map(aid => {
        const meta = PART4_ACHIEVEMENT_META[aid];
        const earned = u4.achievements.includes(aid);
        let detail = meta.hint;
        if (!earned && aid === 'u4-rate-law-detective') {
          const m44Done = u4.m44CompleteCount > 0 ? 1 : 0;
          const earlyDone = u4.rateEarly > 0 ? 1 : 0;
          const intDone = u4.rateIntegrated > 0 ? 1 : 0;
          detail = `${meta.hint} (${m44Done}/1 complete 4.4 rate law · ${u4.m46OrdersCount}/3 4.6 runs revealed · ${u4.rateTotal}/3 questions · ${earlyDone}/1 rate/rate-law · ${intDone}/1 integrated · ${u4.rateReview}/1 review)`;
        } else if (!earned && aid === 'u4-reaction-pathfinder') {
          const donePath = [u4.pathwayClusters.collisionTemp, u4.pathwayClusters.profile, u4.pathwayClusters.mechanism].filter(Boolean).length;
          detail = `${meta.hint} (${donePath}/3 areas · ${u4.pathwayReview}/1 review)`;
        } else if (!earned && aid === 'u4-gas-law-navigator') {
          const doneGas = [u4.gasClusters.gasLaw, u4.gasClusters.mixture, u4.gasClusters.gasBehavior].filter(Boolean).length;
          detail = `${meta.hint} (${u4.gasTotal}/4 total · ${doneGas}/3 areas · ${u4.gasNumeric}/2 calculations · ${u4.gasReview}/1 review)`;
        }
        return `<li class="${earned ? 'is-earned' : ''}" data-part4-achievement="${aid}">
          <span class="pilot-bname">${earned ? '✓ ' : ''}${escHtml(meta.name)}</span>
          <span class="pilot-bstate">${earned ? 'Earned' : 'Not yet'} · <a href="${meta.hash}">${escHtml(meta.where)}</a></span>
          <small>${escHtml(detail)}</small>
        </li>`;
      }).join('');

      const visibleU5Keys = ['u5-shift-detective', 'u5-constant-architect', 'u5-equilibrium-solver'];
      const visibleU5Cards = visibleU5Keys.map(aid => {
        const meta = PART5_ACHIEVEMENT_META[aid];
        const earned = u5.achievements.includes(aid);
        let detail = meta.hint;
        if (!earned && aid === 'u5-shift-detective') {
          const m58Done = u5.m58QShift ? 1 : 0;
          const m59Done = u5.m59KShift ? 1 : 0;
          const doneAreas = [u5.shiftClusters.qDirection, u5.shiftClusters.lechatQv, u5.shiftClusters.lechatTk].filter(Boolean).length;
          detail = `${meta.hint} (${u5.m56DirsCount}/2 5.6 directions · ${m58Done}/1 5.8 Q shift · ${m59Done}/1 5.9 K shift · ${doneAreas}/3 areas · ${u5.shiftReview}/1 review)`;
        } else if (!earned && aid === 'u5-constant-architect') {
          const doneConst = [u5.constClusters.dynamic, u5.constClusters.expressions, u5.constClusters.combining].filter(Boolean).length;
          detail = `${meta.hint} (${u5.constTotal}/4 total · ${doneConst}/3 areas · ${u5.constNumeric}/1 calculation · ${u5.constReview}/1 review)`;
        } else if (!earned && aid === 'u5-equilibrium-solver') {
          const doneSolve = [u5.solverClusters.kFromData, u5.solverClusters.eqAmounts].filter(Boolean).length;
          detail = `${meta.hint} (${u5.solverTotal}/4 total · ${doneSolve}/2 areas · ${u5.solverNumeric}/2 calculations · ${u5.solverReview}/1 review)`;
        }
        return `<li class="${earned ? 'is-earned' : ''}" data-part5-achievement="${aid}">
          <span class="pilot-bname">${earned ? '✓ ' : ''}${escHtml(meta.name)}</span>
          <span class="pilot-bstate">${earned ? 'Earned' : 'Not yet'} · <a href="${meta.hash}">${escHtml(meta.where)}</a></span>
          <small>${escHtml(detail)}</small>
        </li>`;
      }).join('');

      const visibleU6Keys = ['u6-titration-detective', 'u6-acid-base-analyst', 'u6-solubility-strategist'];
      const visibleU6Cards = visibleU6Keys.map(aid => {
        const meta = PART6_ACHIEVEMENT_META[aid];
        const earned = u6.achievements.includes(aid);
        let detail = meta.hint;
        if (!earned && aid === 'u6-titration-detective') {
          const resistDone = u6.m678BufferResist ? 1 : 0;
          const doneTitr = [u6.titrClusters.buffers, u6.titrClusters.bufferResponse, u6.titrClusters.titration].filter(Boolean).length;
          detail = `${meta.hint} (${resistDone}/1 buffer prediction · ${u6.m69RegimesCount}/3 6.9 equivalence predictions · ${u6.titrTotal}/3 total · ${doneTitr}/3 areas · ${u6.titrReview}/1 review)`;
        } else if (!earned && aid === 'u6-acid-base-analyst') {
          const doneAb = [u6.abClusters.kwPairs, u6.abClusters.weakEq, u6.abClusters.saltsStruct].filter(Boolean).length;
          detail = `${meta.hint} (${u6.abTotal}/4 total · ${doneAb}/3 areas · ${u6.abNumeric}/2 calculations · ${u6.abReview}/1 review)`;
        } else if (!earned && aid === 'u6-solubility-strategist') {
          const doneSol = [u6.solClusters.ksp, u6.solClusters.commonIonPh, u6.solClusters.precipitation].filter(Boolean).length;
          detail = `${meta.hint} (${u6.solTotal}/4 total · ${doneSol}/3 areas · ${u6.solNumeric}/2 calculations · ${u6.solReview}/1 review)`;
        }
        return `<li class="${earned ? 'is-earned' : ''}" data-part6-achievement="${aid}">
          <span class="pilot-bname">${earned ? '✓ ' : ''}${escHtml(meta.name)}</span>
          <span class="pilot-bstate">${earned ? 'Earned' : 'Not yet'} · <a href="${meta.hash}">${escHtml(meta.where)}</a></span>
          <small>${escHtml(detail)}</small>
        </li>`;
      }).join('');

      // Hidden discoveries stay completely invisible until earned, and outside completion totals.
      const allEarnedHidden = [
        ...u2.hidden.map(hid => PART2_HIDDEN_META[hid]).filter(Boolean),
        ...u3.hidden.map(hid => PART3_HIDDEN_META[hid]).filter(Boolean),
        ...u4.hidden.map(hid => PART4_HIDDEN_META[hid]).filter(Boolean),
        ...u5.hidden.map(hid => PART5_HIDDEN_META[hid]).filter(Boolean),
        ...u6.hidden.map(hid => PART6_HIDDEN_META[hid]).filter(Boolean),
      ];
      const earnedHiddenHtml = (!snap.hideBadges && allEarnedHidden.length > 0)
        ? `<div class="trophy-hidden-wrap" data-hidden-section>
            <h4>Bonus discoveries <span class="pilot-note">(hidden until earned · outside completion totals)</span></h4>
            <ul>${allEarnedHidden.map(hm => `<li class="is-earned" data-hidden-achievement="${hm.id}">
                <span class="pilot-bname">✓ ${escHtml(hm.name)}</span>
                <span class="pilot-bstate">Hidden discovery · <a href="${hm.hash}">${escHtml(hm.where)}</a></span>
                <small>${escHtml(hm.revealedText)}</small>
              </li>`).join('')}</ul>
          </div>`
        : '';

      const badgesSection = snap.hideBadges ? '' : `
        <section class="trophy-section pilot-badges" aria-labelledby="tp-badges-h">
          <h2 class="k" id="tp-badges-h">Optional discovery badges <span class="pilot-note">(separate from mastery · Spectrum Detective can satisfy the Part 2 model milestone)</span></h2>
          <ul>${['spectrum-detective', 'two-route-checker', 'second-look-scientist'].map(bid => {
            const b = BADGE_META[bid];
            const earned = snap.discovery.badges.includes(bid);
            return `<li class="${earned ? 'is-earned' : ''}" data-pilot-badge="${bid}">
              <span class="pilot-bname">${earned ? '✓ ' : ''}${escHtml(b.name)}</span>
              <span class="pilot-bstate">${earned ? 'Earned' : 'Not yet'}</span>
              <small>${escHtml(b.hint)}</small>
            </li>`;
          }).join('')}</ul>
          ${earnedHiddenHtml}
        </section>`;

      body.innerHTML = `
        <div class="trophy-head">
          <div>
            <p class="lesson-no">Trophy Case</p>
            <h1 class="title" style="margin-bottom:4px">My progress</h1>
            <p class="pilot-note">${escHtml(kickerNote)}</p>
          </div>
          ${renderControlBar(snap, confirmingAction, { showContentsLink: true })}
        </div>
        ${warningHtml}

        <section class="trophy-section" aria-labelledby="tp-skills-h">
          <h2 class="k" id="tp-skills-h">Skill mastery <span class="pilot-note">(tied strictly to independent chemistry performance)</span></h2>
          <div class="pilot-grid">${renderSkillCards(snap, ['pes', 'gibbs'], { showLinks: true })}</div>
        </section>

        <p class="trophy-rule" data-unassisted-rule>${escHtml(UNASSISTED_CREDIT_NOTE)}</p>

        <section class="trophy-section trophy-part" data-u="u2" data-part2-section aria-labelledby="tp-u2-h">
          <div class="pilot-skill-head">
            <h2 class="k" id="tp-u2-h" style="margin:0">Part 2: Energy and the atom</h2>
            <span class="pilot-level" data-part2-complete="${u2.complete ? 'true' : 'false'}" data-level="${u2.complete ? 'mastery' : 'unassessed'}">${u2.complete ? '✓ Part 2 Complete' : 'In progress'}</span>
          </div>

          <div class="trophy-pillars" aria-label="Part 2 completion requirements">
            <div class="trophy-pillar ${u2.tryUnassisted >= u2.tryRequired ? 'is-met' : ''}" data-pillar="try">
              <div class="trophy-pillar-row"><span>${u2.tryUnassisted >= u2.tryRequired ? '✓ ' : ''}Lesson <i>Try</i> questions (unassisted)</span><b>${u2.tryUnassisted} of ${u2.tryTotal} (goal: ${u2.tryRequired})</b></div>
              <div class="trophy-bar" aria-hidden="true"><div style="width:${try2Pct}%"></div></div>
              <small>Across the ${u2.tryTotal} lessons in Part 2 (<a href="#/2.1">Start at 2.1</a>).</small>
            </div>
            <div class="trophy-pillar ${u2.reviewUnassisted >= u2.reviewRequired ? 'is-met' : ''}" data-pillar="review">
              <div class="trophy-pillar-row"><span>${u2.reviewUnassisted >= u2.reviewRequired ? '✓ ' : ''}Part 2 Review questions (unassisted)</span><b>${u2.reviewUnassisted} of ${u2.reviewTotal} (goal: ${u2.reviewRequired})</b></div>
              <div class="trophy-bar" aria-hidden="true"><div style="width:${rev2Pct}%"></div></div>
              <small>Across the ${u2.reviewTotal} questions on <a href="#/review-2">Part 2 Review</a>.</small>
            </div>
            <div class="trophy-pillar ${u2.modelMilestoneMet ? 'is-met' : ''}" data-pillar="model">
              <div class="trophy-pillar-row"><span>${u2.modelMilestoneMet ? '✓ ' : ''}Hands-on Part 2 model milestone</span><b>${u2.modelMilestoneMet ? '1 of 1' : '0 of 1'}</b></div>
              <div class="trophy-bar" aria-hidden="true"><div style="width:${model2Pct}%"></div></div>
              <small>${u2.modelMilestoneMet ? `Met via ${escHtml(u2.modelMilestoneSource)}.` : 'Earn either Hess Architect (<a href="#/2.5">2.5</a>) or Spectrum Detective (<a href="#/2.12">2.12</a>).'}</small>
            </div>
          </div>

          <div class="trophy-ach-list">
            <h3>Part 2 achievements <span class="pilot-note">(${u2.achievements.length} of 3 earned)</span></h3>
            <ul>${visibleU2Cards}</ul>
          </div>
        </section>

        <section class="trophy-section trophy-part" data-u="u3" data-part3-section aria-labelledby="tp-u3-h">
          <div class="pilot-skill-head">
            <h2 class="k" id="tp-u3-h" style="margin:0">Part 3: Bonds, shapes and solids</h2>
            <span class="pilot-level" data-part3-complete="${u3.complete ? 'true' : 'false'}" data-level="${u3.complete ? 'mastery' : 'unassessed'}">${u3.complete ? '✓ Part 3 Complete' : 'In progress'}</span>
          </div>

          <div class="trophy-pillars" aria-label="Part 3 completion requirements">
            <div class="trophy-pillar ${u3.tryUnassisted >= u3.tryRequired ? 'is-met' : ''}" data-pillar="u3-try">
              <div class="trophy-pillar-row"><span>${u3.tryUnassisted >= u3.tryRequired ? '✓ ' : ''}Lesson <i>Try</i> questions (unassisted)</span><b>${u3.tryUnassisted} of ${u3.tryTotal} (goal: ${u3.tryRequired})</b></div>
              <div class="trophy-bar" aria-hidden="true"><div style="width:${try3Pct}%"></div></div>
              <small>11 AP core questions (<a href="#/3.1">Lessons 3.1–3.11</a>); 3 College extensions (Lessons 3.12–3.14) also count.</small>
            </div>
            <div class="trophy-pillar ${u3.reviewUnassisted >= u3.reviewRequired ? 'is-met' : ''}" data-pillar="u3-review">
              <div class="trophy-pillar-row"><span>${u3.reviewUnassisted >= u3.reviewRequired ? '✓ ' : ''}Part 3 Review questions (unassisted)</span><b>${u3.reviewUnassisted} of ${u3.reviewTotal} (goal: ${u3.reviewRequired})</b></div>
              <div class="trophy-bar" aria-hidden="true"><div style="width:${rev3Pct}%"></div></div>
              <small>19 AP core questions on <a href="#/review-3">Part 3 Review</a>; 5 College extensions (Q20–Q24) also count.</small>
            </div>
            <div class="trophy-pillar ${u3.modelMilestoneMet ? 'is-met' : ''}" data-pillar="u3-model">
              <div class="trophy-pillar-row"><span>${u3.modelMilestoneMet ? '✓ ' : ''}Hands-on Part 3 model milestone</span><b>${u3.modelMilestoneMet ? '1 of 1' : '0 of 1'}</b></div>
              <div class="trophy-bar" aria-hidden="true"><div style="width:${model3Pct}%"></div></div>
              <small>${u3.modelMilestoneMet ? 'Met via Shape &amp; Symmetry.' : 'Earn Shape &amp; Symmetry (<a href="#/3.5">3.5</a>, <a href="#/3.6">3.6</a>, and <a href="#/review-3">Part 3 Review</a>).'}</small>
            </div>
          </div>

          <p class="trophy-ap-note" data-part3-ap-note>AP path: Every Part 3 completion goal and achievement can be met using AP core <i>Try</i> questions (Lessons 3.1–3.11) and core review questions (Q1–Q19) alone. College extension items (the 3.12–3.14 <i>Try</i> questions and Q20–Q24) also count when solved.</p>

          <div class="trophy-ach-list">
            <h3>Part 3 achievements <span class="pilot-note">(${u3.achievements.length} of 3 earned)</span></h3>
            <ul>${visibleU3Cards}</ul>
          </div>
        </section>

        <section class="trophy-section trophy-part" data-u="u4" data-part4-section aria-labelledby="tp-u4-h">
          <div class="pilot-skill-head">
            <h2 class="k" id="tp-u4-h" style="margin:0">Part 4: Chemical Kinetics and Gases</h2>
            <span class="pilot-level" data-part4-complete="${u4.complete ? 'true' : 'false'}" data-level="${u4.complete ? 'mastery' : 'unassessed'}">${u4.complete ? '✓ Part 4 Complete' : 'In progress'}</span>
          </div>

          <div class="trophy-pillars" aria-label="Part 4 completion requirements">
            <div class="trophy-pillar ${u4.tryUnassisted >= u4.tryRequired ? 'is-met' : ''}" data-pillar="u4-try">
              <div class="trophy-pillar-row"><span>${u4.tryUnassisted >= u4.tryRequired ? '✓ ' : ''}Lesson <i>Try</i> questions (unassisted)</span><b>${u4.tryUnassisted} of ${u4.tryTotal} (goal: ${u4.tryRequired})</b></div>
              <div class="trophy-bar" aria-hidden="true"><div style="width:${try4Pct}%"></div></div>
              <small>14 AP core questions (<a href="#/4.1">Lessons 4.1–4.14</a>); 2 College extensions (Lessons 4.15–4.16) also count.</small>
            </div>
            <div class="trophy-pillar ${u4.reviewUnassisted >= u4.reviewRequired ? 'is-met' : ''}" data-pillar="u4-review">
              <div class="trophy-pillar-row"><span>${u4.reviewUnassisted >= u4.reviewRequired ? '✓ ' : ''}Part 4 Review questions (unassisted)</span><b>${u4.reviewUnassisted} of ${u4.reviewTotal} (goal: ${u4.reviewRequired})</b></div>
              <div class="trophy-bar" aria-hidden="true"><div style="width:${rev4Pct}%"></div></div>
              <small>20 AP core questions on <a href="#/review-4">Part 4 Review</a>; 4 College extensions (Q21–Q24) also count.</small>
            </div>
            <div class="trophy-pillar ${u4.modelMilestoneMet ? 'is-met' : ''}" data-pillar="u4-model">
              <div class="trophy-pillar-row"><span>${u4.modelMilestoneMet ? '✓ ' : ''}Hands-on Part 4 model milestone</span><b>${u4.modelMilestoneMet ? '1 of 1' : '0 of 1'}</b></div>
              <div class="trophy-bar" aria-hidden="true"><div style="width:${model4Pct}%"></div></div>
              <small>${u4.modelMilestoneMet ? 'Met via Rate Law Detective.' : 'Earn Rate Law Detective (<a href="#/4.4">4.4</a>, <a href="#/4.6">4.6</a>, and <a href="#/review-4">Part 4 Review</a>).'}</small>
            </div>
          </div>

          <p class="trophy-ap-note" data-part4-ap-note>AP path: Every Part 4 completion goal and achievement can be met using AP core <i>Try</i> questions (Lessons 4.1–4.14) and core review questions (Q1–Q20) alone. College extension items (the 4.15–4.16 <i>Try</i> questions and Q21–Q24) also count when solved.</p>

          <div class="trophy-ach-list">
            <h3>Part 4 achievements <span class="pilot-note">(${u4.achievements.length} of 3 earned)</span></h3>
            <ul>${visibleU4Cards}</ul>
          </div>
        </section>

        <section class="trophy-section trophy-part" data-u="u5" data-part5-section aria-labelledby="tp-u5-h">
          <div class="pilot-skill-head">
            <h2 class="k" id="tp-u5-h" style="margin:0">Part 5: Chemical Equilibrium</h2>
            <span class="pilot-level" data-part5-complete="${u5.complete ? 'true' : 'false'}" data-level="${u5.complete ? 'mastery' : 'unassessed'}">${u5.complete ? '✓ Part 5 Complete' : 'In progress'}</span>
          </div>

          <div class="trophy-pillars" aria-label="Part 5 completion requirements">
            <div class="trophy-pillar ${u5.tryUnassisted >= u5.tryRequired ? 'is-met' : ''}" data-pillar="u5-try">
              <div class="trophy-pillar-row"><span>${u5.tryUnassisted >= u5.tryRequired ? '✓ ' : ''}Lesson <i>Try</i> questions (unassisted)</span><b>${u5.tryUnassisted} of ${u5.tryTotal} (goal: ${u5.tryRequired})</b></div>
              <div class="trophy-bar" aria-hidden="true"><div style="width:${try5Pct}%"></div></div>
              <small>8 AP core questions (<a href="#/5.1">Lessons 5.1–5.2</a>, <a href="#/5.4">5.4–5.9</a>); 1 College extension (Lesson 5.3) also counts.</small>
            </div>
            <div class="trophy-pillar ${u5.reviewUnassisted >= u5.reviewRequired ? 'is-met' : ''}" data-pillar="u5-review">
              <div class="trophy-pillar-row"><span>${u5.reviewUnassisted >= u5.reviewRequired ? '✓ ' : ''}Part 5 Review questions (unassisted)</span><b>${u5.reviewUnassisted} of ${u5.reviewTotal} (goal: ${u5.reviewRequired})</b></div>
              <div class="trophy-bar" aria-hidden="true"><div style="width:${rev5Pct}%"></div></div>
              <small>19 AP core questions on <a href="#/review-5">Part 5 Review</a>; 5 College extensions (Q5 and Q21–Q24) also count.</small>
            </div>
            <div class="trophy-pillar ${u5.modelMilestoneMet ? 'is-met' : ''}" data-pillar="u5-model">
              <div class="trophy-pillar-row"><span>${u5.modelMilestoneMet ? '✓ ' : ''}Hands-on Part 5 model milestone</span><b>${u5.modelMilestoneMet ? '1 of 1' : '0 of 1'}</b></div>
              <div class="trophy-bar" aria-hidden="true"><div style="width:${model5Pct}%"></div></div>
              <small>${u5.modelMilestoneMet ? 'Met via Shift Detective.' : 'Earn Shift Detective (<a href="#/5.6">5.6</a>, <a href="#/5.8">5.8</a>, <a href="#/5.9">5.9</a>, and <a href="#/review-5">Part 5 Review</a>).'}</small>
            </div>
          </div>

          <p class="trophy-ap-note" data-part5-ap-note>AP path: Every Part 5 completion goal and achievement can be met using AP core <i>Try</i> questions (Lessons 5.1–5.2 and 5.4–5.9) and core review questions (Q1–Q4 and Q6–Q20) alone. College extension items (Lesson 5.3 <i>Try</i>, Q5, and Q21–Q24) also count when solved.</p>

          <div class="trophy-ach-list">
            <h3>Part 5 achievements <span class="pilot-note">(${u5.achievements.length} of 3 earned)</span></h3>
            <ul>${visibleU5Cards}</ul>
          </div>
        </section>

        <section class="trophy-section trophy-part" data-u="u6" data-part6-section aria-labelledby="tp-u6-h">
          <div class="pilot-skill-head">
            <h2 class="k" id="tp-u6-h" style="margin:0">Part 6: Acids, Bases and Solubility</h2>
            <span class="pilot-level" data-part6-complete="${u6.complete ? 'true' : 'false'}" data-level="${u6.complete ? 'mastery' : 'unassessed'}">${u6.complete ? '✓ Part 6 Complete' : 'In progress'}</span>
          </div>

          <div class="trophy-pillars" aria-label="Part 6 completion requirements">
            <div class="trophy-pillar ${u6.tryUnassisted >= u6.tryRequired ? 'is-met' : ''}" data-pillar="u6-try">
              <div class="trophy-pillar-row"><span>${u6.tryUnassisted >= u6.tryRequired ? '✓ ' : ''}Lesson <i>Try</i> questions (unassisted)</span><b>${u6.tryUnassisted} of ${u6.tryTotal} (goal: ${u6.tryRequired})</b></div>
              <div class="trophy-bar" aria-hidden="true"><div style="width:${try6Pct}%"></div></div>
              <small>11 AP core questions (<a href="#/6.1">Lessons 6.1–6.7</a>, <a href="#/6.9">6.9–6.12</a>); 1 College extension (Lesson 6.8) also counts.</small>
            </div>
            <div class="trophy-pillar ${u6.reviewUnassisted >= u6.reviewRequired ? 'is-met' : ''}" data-pillar="u6-review">
              <div class="trophy-pillar-row"><span>${u6.reviewUnassisted >= u6.reviewRequired ? '✓ ' : ''}Part 6 Review questions (unassisted)</span><b>${u6.reviewUnassisted} of ${u6.reviewTotal} (goal: ${u6.reviewRequired})</b></div>
              <div class="trophy-bar" aria-hidden="true"><div style="width:${rev6Pct}%"></div></div>
              <small>18 AP core questions on <a href="#/review-6">Part 6 Review</a>; 6 College extensions (Q13, Q19, and Q21–Q24) also count.</small>
            </div>
            <div class="trophy-pillar ${u6.modelMilestoneMet ? 'is-met' : ''}" data-pillar="u6-model">
              <div class="trophy-pillar-row"><span>${u6.modelMilestoneMet ? '✓ ' : ''}Hands-on Part 6 model milestone</span><b>${u6.modelMilestoneMet ? '1 of 1' : '0 of 1'}</b></div>
              <div class="trophy-bar" aria-hidden="true"><div style="width:${model6Pct}%"></div></div>
              <small>${u6.modelMilestoneMet ? 'Met via Titration Detective.' : 'Earn Titration Detective (<a href="#/6.7">6.7</a> or <a href="#/6.8">6.8</a>, <a href="#/6.9">6.9</a>, and <a href="#/review-6">Part 6 Review</a>).'}</small>
            </div>
          </div>

          <p class="trophy-ap-note" data-part6-ap-note>AP path: Every Part 6 completion goal and achievement can be met using AP core <i>Try</i> questions (Lessons 6.1–6.7 and 6.9–6.12) and core review questions (Q1–Q12, Q14–Q18, and Q20) alone. College extension items (Lesson 6.8 <i>Try</i>, Q13, Q19, and Q21–Q24) also count when solved.</p>

          <div class="trophy-ach-list">
            <h3>Part 6 achievements <span class="pilot-note">(${u6.achievements.length} of 3 earned)</span></h3>
            <ul>${visibleU6Cards}</ul>
          </div>
        </section>

        ${badgesSection}`;
    }

    const msg = liveAnnouncement(event, snap);
    if (msg) live.textContent = msg;

    if (focusSelector) {
      root.querySelector(focusSelector)?.focus();
    }
  }

  wireActionClicks(root, pilot, () => confirmingAction, v => { confirmingAction = v; }, render);

  const unsub = pilot.subscribe((snap, event) => {
    render(snap, event);
  });

  pilot.syncFromStorage({ notifyOnChange: false });
  render(pilot.getSnapshot());
  return unsub;
}
