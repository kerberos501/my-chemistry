// Electrolysis (Phase P8-D): pure functions and data, no DOM. Used by lesson 8.6 and model M8.5 (src/model-u8e.js).
// Faraday's law with the exact SI Faraday constant (src/electrochem.js) and the book's molar masses (src/chem.js).
// Symbols: q charge (C), I current (A), t time (s), F (C per mol e⁻), n(e⁻) moles of electrons, z electrons per formula
// unit of product, M molar mass (g/mol), η Faradaic efficiency (fraction of the charge that makes the named product).
// Product selection here is qualitative and conditional; no electrode or overpotential numbers are used.
import { F } from './electrochem.js';
import { A } from './chem.js';

/** Molar masses (g/mol) from the book's atomic masses. */
export const MOLAR = { Cu: A.Cu, Ag: A.Ag, Na: A.Na, Cl2: 2 * A.Cl, H2: 2 * A.H };

/* ---- the three systems --------------------------------------------------------------------------------------------- */
/** Each half-reaction is { ox: [[formula, coef]], red: [[formula, coef]], e } with electrons e on the left (reduction) or
 *  right (oxidation); states are given in `st`. Carriers say what moves in the electrolyte. Conditions say when the
 *  products hold. */
export const SYSTEMS = [
  { id: 'molten', label: 'Molten sodium chloride',
    conditions: 'Pure NaCl melted: no water present. Industrial cells (the Downs process) use an iron cathode and a carbon anode and keep the sodium and chlorine apart.',
    cathode: { name: 'iron', left: [['Na⁺', 1]], right: [['Na', 1]], e: 1, st: { 'Na⁺': 'l', 'Na': 'l' } },
    anode: { name: 'carbon', left: [['Cl⁻', 2]], right: [['Cl₂', 1]], e: 2, st: { 'Cl⁻': 'l', 'Cl₂': 'g' } },
    net: '2 NaCl(l) → 2 Na(l) + Cl₂(g)', ionic: '2 Na⁺(l) + 2 Cl⁻(l) → 2 Na(l) + Cl₂(g)',
    carriers: [['Na⁺', 'through the melt toward the cathode'], ['Cl⁻', 'through the melt toward the anode']],
    products: { cathode: 'Na(l), molten sodium metal', anode: 'Cl₂(g), chlorine gas' },
    why: 'With no water present, the only species that can be reduced is Na⁺ and the only one that can be oxidized is Cl⁻.' },
  { id: 'brine', label: 'Concentrated aqueous NaCl (brine)',
    conditions: 'Concentrated NaCl solution in a chlor-alkali cell, with a separator between the compartments; the anode material and operating conditions favor chloride oxidation.',
    cathode: { name: 'cathode compartment', left: [['H₂O', 2]], right: [['H₂', 1], ['OH⁻', 2]], e: 2, st: { 'H₂O': 'l', 'H₂': 'g', 'OH⁻': 'aq' } },
    anode: { name: 'anode compartment', left: [['Cl⁻', 2]], right: [['Cl₂', 1]], e: 2, st: { 'Cl⁻': 'aq', 'Cl₂': 'g' } },
    net: '2 Cl⁻(aq) + 2 H₂O(l) → Cl₂(g) + H₂(g) + 2 OH⁻(aq)', ionic: '2 NaCl(aq) + 2 H₂O(l) → Cl₂(g) + H₂(g) + 2 NaOH(aq)',
    carriers: [['Na⁺', 'through the separator into the cathode compartment, where it stays in solution with the OH⁻ formed (NaOH)'], ['Cl⁻', 'toward the anode, within the anode compartment']],
    products: { cathode: 'H₂(g), with OH⁻(aq): sodium hydroxide solution', anode: 'Cl₂(g) under these conditions' },
    why: 'Water is reduced in preference to Na⁺, so no sodium metal forms. At the anode, oxidation of water to O₂ competes with chloride; a high chloride concentration and a suitable anode make Cl₂ the main product.',
    dilute: { anode: 'a mixture of O₂ and Cl₂, with more O₂ as the solution becomes more dilute', note: 'In dilute NaCl solution, water oxidation, 2 H₂O(l) → O₂(g) + 4 H⁺(aq) + 4 e⁻, takes a larger share of the anode current, so the anode gives a mixture of O₂ and Cl₂.' } },
  { id: 'plating', label: 'Copper electroplating',
    conditions: 'Aqueous copper(II) sulfate with a copper anode; the object to be plated, which must conduct, is the cathode.',
    cathode: { name: 'object to be plated', left: [['Cu²⁺', 1]], right: [['Cu', 1]], e: 2, st: { 'Cu²⁺': 'aq', 'Cu': 's' } },
    anode: { name: 'copper', left: [['Cu', 1]], right: [['Cu²⁺', 1]], e: 2, st: { 'Cu': 's', 'Cu²⁺': 'aq' } },
    net: 'Cu(s, anode) → Cu(s, cathode)', ionic: 'Cu(s) + Cu²⁺(aq) → Cu²⁺(aq) + Cu(s)',
    carriers: [['Cu²⁺', 'toward the cathode'], ['SO₄²⁻', 'toward the anode']],
    products: { cathode: 'Cu(s) plated onto the object', anode: 'Cu²⁺(aq): the copper anode dissolves' },
    why: 'Copper is oxidized at the anode and the same ions are reduced at the cathode: copper moves from the anode to the object.' },
];
export const systemById = Object.fromEntries(SYSTEMS.map(s => [s.id, s]));

/** A half-reaction as text, electrons on the correct side. */
export function halfText(h, kind) {
  const side = l => l.map(([f, k]) => `${k === 1 ? '' : k + ' '}${f}(${h.st[f]})`).join(' + ');
  const e = `${h.e === 1 ? '' : h.e + ' '}e⁻`;
  return kind === 'cathode' ? `${side(h.left)} + ${e} → ${side(h.right)}` : `${side(h.left)} → ${side(h.right)} + ${e}`;
}
/** Polarity in an electrolytic cell: the supply makes the cathode negative and the anode positive. */
export const POLARITY = { cathode: 'negative (−): joined to the supply’s negative terminal; reduction', anode: 'positive (+): joined to the supply’s positive terminal; oxidation' };

/* ---- Faraday's law -------------------------------------------------------------------------------------------------- */
const ok = (x, what, lo = 0, hi = Infinity) => { if (typeof x !== 'number' || !Number.isFinite(x) || x < lo || x > hi) throw new Error(`${what} must be a number from ${lo} to ${hi}`); return x; };
/** Charge, moles of electrons, moles and mass of product for current I (A) for t seconds, z electrons per unit, molar mass
 *  M, efficiency eta (0–1). Every output is finite and non-negative. */
export function faraday({ I, t, z, M, eta = 1 }) {
  ok(I, 'current'); ok(t, 'time'); ok(z, 'electrons per unit', 1e-12); ok(M, 'molar mass', 1e-12); ok(eta, 'efficiency', 0, 1);
  const q = I * t, ne = q / F, nProduct = eta * ne / z, mass = nProduct * M;
  return { q, ne, nProduct, mass, neToProduct: eta * ne, neOther: (1 - eta) * ne };
}
/** Time (s) to make a target mass at current I and efficiency eta. */
export function timeFor({ mass, I, z, M, eta = 1 }) {
  ok(mass, 'mass'); ok(I, 'current', 1e-12); ok(z, 'electrons per unit', 1e-12); ok(M, 'molar mass', 1e-12); ok(eta, 'efficiency', 1e-12, 1);
  return mass / M * z * F / (eta * I);
}
/** Current (A) to make a target mass in time t at efficiency eta. */
export function currentFor({ mass, t, z, M, eta = 1 }) {
  ok(mass, 'mass'); ok(t, 'time', 1e-12); ok(z, 'electrons per unit', 1e-12); ok(M, 'molar mass', 1e-12); ok(eta, 'efficiency', 1e-12, 1);
  return mass / M * z * F / (eta * t);
}

/** Copper plating with a copper anode: the anode is assumed to dissolve with 100 % efficiency, while at the cathode a
 *  fraction eta of the charge plates copper and the rest reduces water to H₂ (the competing process). Returns the
 *  electrode mass changes, the change in dissolved Cu²⁺ and the H₂ formed; charge and copper atoms are conserved. */
export function plating({ I, t, eta = 1 }) {
  const f = faraday({ I, t, z: 2, M: MOLAR.Cu, eta });
  const anodeCu = f.ne / 2, cathodeCu = f.nProduct, h2 = f.neOther / 2;
  return { ...f, anodeMassChange: -anodeCu * MOLAR.Cu, cathodeMassChange: cathodeCu * MOLAR.Cu, dissolvedCuChange: anodeCu - cathodeCu, h2, h2Mass: h2 * MOLAR.H2 };
}
