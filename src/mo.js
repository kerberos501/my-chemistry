// Pure Molecular Orbital Theory engine for Part 9 (College Chemistry I: lessons 9.1–9.3).
// Zero DOM dependencies. Energy-level diagrams use qualitative ordering only (no invented orbital energies);
// valence electron counting, bond order, unpaired-electron count, magnetism, HOMO/LUMO identification, and
// Hund/Pauli equivalence checks are exact within the simplified second-period MO model.

/** Atomic valence electron counts for second-period elements used in the MO builder (2s + 2p). */
export const VALENCE_ATOM = Object.freeze({
  B: 3,
  C: 4,
  N: 5,
  O: 6,
  F: 7,
  Ne: 8,
});

/** Orbital-overlap cases for Lesson 9.1 (in-phase bonding vs. out-of-phase antibonding). */
export const OVERLAP_CASES = Object.freeze([
  Object.freeze({
    id: '2s-2s',
    label: '2s + 2s (head-on)',
    aoLabel: '2s',
    symmetry: 'σ',
    inPhase: Object.freeze({
      name: 'σ2s (bonding)',
      symbol: 'σ₂ₛ',
      kind: 'bonding',
      internuclearNodes: 0,
      totalNodalPlanes: 0,
      densityBetween: 'increases',
      summary: 'In-phase 2s lobes add constructively between the nuclei, raising electron density along the bond axis with no nodal plane between the nuclei.',
    }),
    outOfPhase: Object.freeze({
      name: 'σ*2s (antibonding)',
      symbol: 'σ*₂ₛ',
      kind: 'antibonding',
      internuclearNodes: 1,
      totalNodalPlanes: 1,
      densityBetween: 'drops to zero at a node',
      summary: 'Out-of-phase 2s lobes cancel along the perpendicular plane midway between the nuclei, creating one internuclear node and pushing electron density outside the bonding region.',
    }),
  }),
  Object.freeze({
    id: '2pz-2pz',
    label: '2pz + 2pz (head-on)',
    labelTex: '$2p_z$ + $2p_z$ (head-on)',
    aoLabel: '2p_z',
    symmetry: 'σ',
    inPhase: Object.freeze({
      name: 'σ2p (bonding)',
      symbol: 'σ₂ₚ',
      kind: 'bonding',
      internuclearNodes: 0,
      totalNodalPlanes: 2,
      densityBetween: 'increases',
      summary: 'Facing lobes share the same phase sign and overlap constructively between the nuclei. The two atomic nodal planes pass through the nuclei, leaving zero nodal planes between them.',
    }),
    outOfPhase: Object.freeze({
      name: 'σ*2p (antibonding)',
      symbol: 'σ*₂ₚ',
      kind: 'antibonding',
      internuclearNodes: 1,
      totalNodalPlanes: 3,
      densityBetween: 'drops to zero at a node',
      summary: 'Facing lobes have opposite phase signs and cancel midway between the nuclei, adding an internuclear nodal plane between the nuclei (three perpendicular nodal planes in all).',
    }),
  }),
  Object.freeze({
    id: '2px-2px',
    label: '2px + 2px (side-on)',
    labelTex: '$2p_x$ + $2p_x$ (side-on)',
    aoLabel: '2p_x',
    symmetry: 'π',
    inPhase: Object.freeze({
      name: 'π2p (bonding)',
      symbol: 'π₂ₚ',
      kind: 'bonding',
      internuclearNodes: 0,
      totalNodalPlanes: 1,
      densityBetween: 'increases above and below the bond axis',
      summary: 'Parallel lobes of matching phase overlap side-on above and below the internuclear axis. One nodal plane contains the bond axis itself, with no perpendicular node between the nuclei.',
    }),
    outOfPhase: Object.freeze({
      name: 'π*2p (antibonding)',
      symbol: 'π*₂ₚ',
      kind: 'antibonding',
      internuclearNodes: 1,
      totalNodalPlanes: 2,
      densityBetween: 'drops to zero at an internuclear node',
      summary: 'Parallel lobes of opposite phase cancel across a new perpendicular nodal plane between the nuclei, in addition to the nodal plane containing the bond axis (two perpendicular nodal planes).',
    }),
  }),
]);

/** Qualitative MO level definitions, ordered from lowest to highest energy. */
const LEVEL_DEFS = Object.freeze({
  sigma2s:      Object.freeze({ id: 'sigma2s',      label: 'σ2s',  tex: '\\sigma_{2s}',   kind: 'bonding',     slots: 1, slotIds: Object.freeze(['sigma2s']) }),
  sigmaStar2s:  Object.freeze({ id: 'sigmaStar2s',  label: 'σ*2s', tex: '\\sigma^*_{2s}', kind: 'antibonding', slots: 1, slotIds: Object.freeze(['sigmaStar2s']) }),
  pi2p:         Object.freeze({ id: 'pi2p',         label: 'π2p',  tex: '\\pi_{2p}',      kind: 'bonding',     slots: 2, slotIds: Object.freeze(['pi2p_x', 'pi2p_y']) }),
  sigma2p:      Object.freeze({ id: 'sigma2p',      label: 'σ2p',  tex: '\\sigma_{2p}',   kind: 'bonding',     slots: 1, slotIds: Object.freeze(['sigma2p']) }),
  piStar2p:     Object.freeze({ id: 'piStar2p',     label: 'π*2p', tex: '\\pi^*_{2p}',    kind: 'antibonding', slots: 2, slotIds: Object.freeze(['piStar2p_x', 'piStar2p_y']) }),
  sigmaStar2p:  Object.freeze({ id: 'sigmaStar2p',  label: 'σ*2p', tex: '\\sigma^*_{2p}', kind: 'antibonding', slots: 1, slotIds: Object.freeze(['sigmaStar2p']) }),
});

/** Qualitative CO level definitions (heteronuclear, C on left, more electronegative O lower on right). */
const CO_LEVEL_DEFS = Object.freeze({
  sigma2s:      Object.freeze({ id: 'sigma2s',      label: '1σ (σ2s)',    tex: '\\sigma_{2s}',   kind: 'bonding',     slots: 1, slotIds: Object.freeze(['sigma2s']),     bias: 'O' }),
  sigmaStar2s:  Object.freeze({ id: 'sigmaStar2s',  label: '2σ (σ*2s)',   tex: '\\sigma^*_{2s}', kind: 'antibonding', slots: 1, slotIds: Object.freeze(['sigmaStar2s']), bias: 'mixed' }),
  pi2p:         Object.freeze({ id: 'pi2p',         label: '1π (π2p)',    tex: '\\pi_{2p}',      kind: 'bonding',     slots: 2, slotIds: Object.freeze(['pi2p_x', 'pi2p_y']), bias: 'O' }),
  sigma2p:      Object.freeze({ id: 'sigma2p',      label: '3σ (σ2p, C-rich)', tex: '\\sigma_{2p}', kind: 'bonding',   slots: 1, slotIds: Object.freeze(['sigma2p']),     bias: 'C' }),
  piStar2p:     Object.freeze({ id: 'piStar2p',     label: '2π* (π*2p)',  tex: '\\pi^*_{2p}',    kind: 'antibonding', slots: 2, slotIds: Object.freeze(['piStar2p_x', 'piStar2p_y']), bias: 'C' }),
  sigmaStar2p:  Object.freeze({ id: 'sigmaStar2p',  label: '4σ* (σ*2p)',  tex: '\\sigma^*_{2p}', kind: 'antibonding', slots: 1, slotIds: Object.freeze(['sigmaStar2p']), bias: 'C' }),
});

export const ORDERINGS = Object.freeze({
  mixed: Object.freeze({
    id: 'mixed',
    name: 's–p mixed (B₂–N₂)',
    shortName: 'π2p below σ2p (B₂–N₂)',
    levels: Object.freeze([
      LEVEL_DEFS.sigma2s,
      LEVEL_DEFS.sigmaStar2s,
      LEVEL_DEFS.pi2p,
      LEVEL_DEFS.sigma2p,
      LEVEL_DEFS.piStar2p,
      LEVEL_DEFS.sigmaStar2p,
    ]),
  }),
  unmixed: Object.freeze({
    id: 'unmixed',
    name: 'unmixed (O₂–F₂)',
    shortName: 'σ2p below π2p (O₂–F₂)',
    levels: Object.freeze([
      LEVEL_DEFS.sigma2s,
      LEVEL_DEFS.sigmaStar2s,
      LEVEL_DEFS.sigma2p,
      LEVEL_DEFS.pi2p,
      LEVEL_DEFS.piStar2p,
      LEVEL_DEFS.sigmaStar2p,
    ]),
  }),
  'hetero-co': Object.freeze({
    id: 'hetero-co',
    name: 'heteronuclear (CO)',
    shortName: 'CO qualitative order (O AOs lower than C)',
    levels: Object.freeze([
      CO_LEVEL_DEFS.sigma2s,
      CO_LEVEL_DEFS.sigmaStar2s,
      CO_LEVEL_DEFS.pi2p,
      CO_LEVEL_DEFS.sigma2p,
      CO_LEVEL_DEFS.piStar2p,
      CO_LEVEL_DEFS.sigmaStar2p,
    ]),
  }),
});

/** Supported diatomic molecules and their supported charges. */
export const MOLECULES = Object.freeze([
  Object.freeze({ id: 'B2',  atoms: Object.freeze(['B', 'B']),   formula: 'B₂',  name: 'diboron',         defaultOrdering: 'mixed',     charges: Object.freeze([0]),               heteronuclear: false }),
  Object.freeze({ id: 'C2',  atoms: Object.freeze(['C', 'C']),   formula: 'C₂',  name: 'dicarbon',        defaultOrdering: 'mixed',     charges: Object.freeze([0]),               heteronuclear: false }),
  Object.freeze({ id: 'N2',  atoms: Object.freeze(['N', 'N']),   formula: 'N₂',  name: 'dinitrogen',      defaultOrdering: 'mixed',     charges: Object.freeze([1, 0, -1]),        heteronuclear: false }),
  Object.freeze({ id: 'O2',  atoms: Object.freeze(['O', 'O']),   formula: 'O₂',  name: 'dioxygen',        defaultOrdering: 'unmixed',   charges: Object.freeze([1, 0, -1, -2]),    heteronuclear: false }),
  Object.freeze({ id: 'F2',  atoms: Object.freeze(['F', 'F']),   formula: 'F₂',  name: 'difluorine',      defaultOrdering: 'unmixed',   charges: Object.freeze([0]),               heteronuclear: false }),
  Object.freeze({ id: 'Ne2', atoms: Object.freeze(['Ne', 'Ne']), formula: 'Ne₂', name: 'dineon',          defaultOrdering: 'unmixed',   charges: Object.freeze([0]),               heteronuclear: false }),
  Object.freeze({ id: 'CO',  atoms: Object.freeze(['C', 'O']),   formula: 'CO',  name: 'carbon monoxide', defaultOrdering: 'hetero-co', charges: Object.freeze([0]),               heteronuclear: true }),
]);

export const moleculeById = Object.freeze(Object.fromEntries(MOLECULES.map(m => [m.id, m])));

/** Allowed occupancy values for a single orbital slot (Pauli-compliant: at most 2 opposite-spin electrons). */
export const SLOT_STATES = Object.freeze(['empty', 'up', 'down', 'pair']);

/** Single-barbed electron-spin harpoons matching Lesson 2.10: up = barb left (↿, U+21BF), down = barb right (⇂, U+21C2). */
export const SLOT_ARROWS = Object.freeze({
  empty: '',
  up: '↿',
  down: '⇂',
  pair: '↿⇂',
});

/** Mirrored single-barbed SVG harpoon geometry matching Lesson 2.10 (src/model-u2b.js HARPOON):
 *  up has shaft pointing up with single barb to the LEFT; down is rotated 180° with barb to the RIGHT. */
export const MO_HARPOON = Object.freeze({ shaft: 18, barbX: 4.5, barbY: 6.5 });
export function moHarpoon(x, yMid, up) {
  const { shaft, barbX, barbY } = MO_HARPOON;
  const s = up ? -1 : 1;
  const tip = yMid + s * shaft / 2;
  const tail = yMid - s * shaft / 2;
  return `M${x} ${tail}V${tip}L${x + s * barbX} ${tip - s * barbY}`;
}

export function nextSlotState(cur) {
  const i = SLOT_STATES.indexOf(cur);
  return SLOT_STATES[(i + 1) % SLOT_STATES.length];
}

export function formatCharge(charge) {
  if (!charge) return '';
  if (charge === 1) return '⁺';
  if (charge === -1) return '⁻';
  const sup = String(Math.abs(charge)).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]);
  return sup + (charge > 0 ? '⁺' : '⁻');
}

export function speciesLabel(moleculeId, charge = 0) {
  const m = moleculeById[moleculeId];
  if (!m) throw new RangeError(`Unknown molecule: ${moleculeId}`);
  return m.formula + formatCharge(charge);
}

/** Exact count of valence (n = 2) electrons for a supported molecule and charge. */
export function valenceElectrons(moleculeId, charge = 0) {
  const m = moleculeById[moleculeId];
  if (!m) throw new RangeError(`Unknown molecule: ${moleculeId}`);
  if (!Number.isInteger(charge)) throw new RangeError(`Charge must be an integer: ${charge}`);
  const total = VALENCE_ATOM[m.atoms[0]] + VALENCE_ATOM[m.atoms[1]] - charge;
  if (total < 0 || total > 16) throw new RangeError(`Valence electron count ${total} outside 0–16 for ${moleculeId} (${charge})`);
  return total;
}

export function levelsFor(orderingId) {
  const ord = ORDERINGS[orderingId];
  if (!ord) throw new RangeError(`Unknown ordering: ${orderingId}`);
  return ord.levels;
}

/** Empty occupancy map for all 8 valence MO slots in an ordering. */
export function emptyOccupancy(orderingId) {
  const occ = {};
  for (const lv of levelsFor(orderingId)) {
    for (const sid of lv.slotIds) occ[sid] = 'empty';
  }
  return occ;
}

/** Canonical ground-state occupancy obeying Aufbau, Pauli exclusion, and Hund's rule. */
export function groundState(moleculeId, charge = 0, orderingOverride = null) {
  const m = moleculeById[moleculeId];
  if (!m) throw new RangeError(`Unknown molecule: ${moleculeId}`);
  const orderingId = orderingOverride ?? m.defaultOrdering;
  const levels = levelsFor(orderingId);
  const occ = emptyOccupancy(orderingId);
  let left = valenceElectrons(moleculeId, charge);
  for (const lv of levels) {
    if (left <= 0) break;
    // First pass: one spin-up electron per degenerate orbital (Hund's rule)
    for (const sid of lv.slotIds) {
      if (left <= 0) break;
      occ[sid] = 'up';
      left -= 1;
    }
    // Second pass: pair each orbital with a spin-down electron (Pauli exclusion)
    for (const sid of lv.slotIds) {
      if (left <= 0) break;
      occ[sid] = 'pair';
      left -= 1;
    }
  }
  return occ;
}

function slotElectronCount(state) {
  if (state === 'empty') return 0;
  if (state === 'up' || state === 'down') return 1;
  if (state === 'pair') return 2;
  throw new RangeError(`Invalid slot state: ${state}`);
}

/** Computes electron count, bond order, unpaired count, magnetism, HOMO/LUMO, and configuration from any occupancy map. */
export function analyseOccupancy(occ, orderingId) {
  const levels = levelsFor(orderingId);
  let electrons = 0;
  let bonding = 0;
  let antibonding = 0;
  let unpaired = 0;
  let homo = null;
  let lumo = null;
  const perLevel = [];
  const configParts = [];

  for (const lv of levels) {
    let n = 0;
    let levelUnpaired = 0;
    const states = lv.slotIds.map(sid => occ[sid] ?? 'empty');
    for (const st of states) {
      const c = slotElectronCount(st);
      n += c;
      if (c === 1) levelUnpaired += 1;
    }
    electrons += n;
    if (lv.kind === 'bonding') bonding += n;
    else antibonding += n;
    unpaired += levelUnpaired;

    const capacity = lv.slots * 2;
    if (n > 0) homo = { id: lv.id, label: lv.label, electrons: n, capacity, partial: n < capacity };
    if (lumo === null && n < capacity) lumo = { id: lv.id, label: lv.label, electrons: n, capacity, partial: n > 0 };

    perLevel.push({ ...lv, states, electrons: n, capacity, unpaired: levelUnpaired });
    if (n > 0) {
      const sup = String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]);
      configParts.push(`(${lv.label})${sup}`);
    }
  }

  const bondOrder = (bonding - antibonding) / 2;
  const magnetic = electrons === 0 ? 'no electrons placed' : unpaired > 0 ? 'paramagnetic' : 'diamagnetic';
  return {
    orderingId,
    electrons,
    bonding,
    antibonding,
    bondOrder,
    unpaired,
    magnetic,
    homo,
    lumo,
    perLevel,
    config: configParts.join(' ') || '(empty)',
  };
}

/** Checks whether a degenerate 2-slot level obeys Hund's rule for `n` electrons (accepting all equivalent spin/slot arrangements). */
export function isHundValid(states, n) {
  if (states.length === 1) return slotElectronCount(states[0]) === n;
  const [a, b] = states;
  const total = slotElectronCount(a) + slotElectronCount(b);
  if (total !== n) return false;
  if (n === 0) return a === 'empty' && b === 'empty';
  if (n === 1) return (a === 'empty' && (b === 'up' || b === 'down')) || (b === 'empty' && (a === 'up' || a === 'down'));
  if (n === 2) return (a === 'up' && b === 'up') || (a === 'down' && b === 'down');
  if (n === 3) return (a === 'pair' && (b === 'up' || b === 'down')) || (b === 'pair' && (a === 'up' || a === 'down'));
  if (n === 4) return a === 'pair' && b === 'pair';
  return false;
}

/**
 * Checks a student's MO occupancy against the ground state of (moleculeId, charge),
 * recognizing all equivalent occupancies in degenerate orbitals and diagnosing specific errors.
 */
export function checkDiagram(moleculeId, charge, occ, orderingId) {
  const m = moleculeById[moleculeId];
  if (!m) throw new RangeError(`Unknown molecule: ${moleculeId}`);
  const expectedOrdering = m.defaultOrdering;
  const expectedOcc = groundState(moleculeId, charge, expectedOrdering);
  const expected = analyseOccupancy(expectedOcc, expectedOrdering);
  const actual = analyseOccupancy(occ, orderingId);
  const name = speciesLabel(moleculeId, charge);

  if (orderingId !== expectedOrdering) {
    const why = expectedOrdering === 'mixed'
      ? `${name} is in the B₂–N₂ group, where strong 2s–2p mixing pushes σ2p above π2p.`
      : expectedOrdering === 'unmixed'
        ? `${name} is in the O₂–F₂ group, where the larger 2s–2p energy gap keeps σ2p below π2p.`
        : `${name} is heteronuclear and uses the asymmetric CO ordering.`;
    return {
      ok: false,
      code: 'wrong-ordering',
      summary: `Switch to the ${ORDERINGS[expectedOrdering].shortName} ordering for ${name}.`,
      details: why,
      actual,
      expected,
    };
  }

  if (actual.electrons !== expected.electrons) {
    const diff = expected.electrons - actual.electrons;
    return {
      ok: false,
      code: 'wrong-count',
      summary: `${name} has ${expected.electrons} valence electrons, but your diagram has ${actual.electrons}.`,
      details: diff > 0
        ? `Add ${diff} more valence electron${diff === 1 ? '' : 's'} (count n = 2 electrons from each atom and adjust for the charge).`
        : `Remove ${-diff} valence electron${diff === -1 ? '' : 's'} (count n = 2 electrons from each atom and adjust for the charge).`,
      actual,
      expected,
    };
  }

  // Check Aufbau level totals against expected ground-state level totals
  for (let i = 0; i < expected.perLevel.length; i++) {
    const want = expected.perLevel[i];
    const got = actual.perLevel[i];
    if (got.electrons !== want.electrons) {
      return {
        ok: false,
        code: 'aufbau',
        summary: `Fill lower-energy MOs completely before occupying higher levels.`,
        details: `For ${name} in ground state, ${want.label} should hold ${want.electrons} electron${want.electrons === 1 ? '' : 's'} (currently ${got.electrons}).`,
        actual,
        expected,
      };
    }
  }

  // Check Hund's rule in degenerate levels (accepting every equivalent spin/slot placement)
  for (const lv of actual.perLevel) {
    if (lv.slots > 1 && !isHundValid(lv.states, lv.electrons)) {
      const pairedEarly = lv.states.includes('pair') && lv.states.includes('empty');
      return {
        ok: false,
        code: 'hund',
        summary: `Check Hund’s rule in the degenerate ${lv.label} level.`,
        details: pairedEarly
          ? `Place one electron in each degenerate ${lv.label} orbital before pairing them.`
          : `Give the two electrons in separate degenerate ${lv.label} orbitals parallel spins (both ↿ or both ⇂).`,
        actual,
        expected,
      };
    }
  }

  return {
    ok: true,
    code: 'correct',
    summary: `Correct ground-state MO diagram for ${name}: bond order ${actual.bondOrder}, ${actual.unpaired} unpaired electron${actual.unpaired === 1 ? '' : 's'} (${actual.magnetic}).`,
    details: `Configuration: ${actual.config}.`,
    actual,
    expected,
  };
}
