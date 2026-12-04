// Equilibrium expressions for models M5.2 (lesson 5.2: build K and Q) and M5.3 (lesson 5.3: Kc and Kp).
// Pure functions; tested in test/kexpr.test.mjs. No page code here.
//
// A reaction is a list of species with signed coefficients ν (negative for reactants) and a phase: 'g' (gas),
// 'aq' (solute), 's' or 'l' (pure solid or liquid; for water, 'l' also stands for water as the solvent). Gases and
// solutes appear in K and Q, each raised to |ν|; pure solids and liquids have activity 1 and are left out (lesson 5.2).
// For an ideal gas P = [X]RT, so Kp = Kc(RT)^Δn, with R matched to the pressure unit (lesson 5.3).
import { R_FOR } from './gaslaw.js';

const sp = (ce, phase, nu, name) => ({ ce, phase, nu, name });
/** The reactions offered in the models. `ce` is the formula as written inside \ce{…}. All are balanced (tested). */
export const REACTIONS = [
  { id: 'so3', species: [sp('SO2', 'g', -2, 'sulfur dioxide'), sp('O2', 'g', -1, 'oxygen'), sp('SO3', 'g', 2, 'sulfur trioxide')] },
  { id: 'nh3', species: [sp('N2', 'g', -1, 'nitrogen'), sp('H2', 'g', -3, 'hydrogen'), sp('NH3', 'g', 2, 'ammonia')] },
  { id: 'n2o4', species: [sp('N2O4', 'g', -1, 'dinitrogen tetroxide'), sp('NO2', 'g', 2, 'nitrogen dioxide')] },
  { id: 'hi', species: [sp('H2', 'g', -1, 'hydrogen'), sp('I2', 'g', -1, 'iodine'), sp('HI', 'g', 2, 'hydrogen iodide')] },
  { id: 'caco3', species: [sp('CaCO3', 's', -1, 'calcium carbonate'), sp('CaO', 's', 1, 'calcium oxide'), sp('CO2', 'g', 1, 'carbon dioxide')] },
  { id: 'water-gas', species: [sp('C', 's', -1, 'carbon'), sp('H2O', 'g', -1, 'water vapor'), sp('CO', 'g', 1, 'carbon monoxide'), sp('H2', 'g', 1, 'hydrogen')] },
  { id: 'boudouard', species: [sp('C', 's', -1, 'carbon'), sp('CO2', 'g', -1, 'carbon dioxide'), sp('CO', 'g', 2, 'carbon monoxide')] },
  { id: 'nh3aq', species: [sp('NH3', 'aq', -1, 'ammonia'), sp('H2O', 'l', -1, 'water (the solvent)'), sp('NH4+', 'aq', 1, 'ammonium ion'), sp('OH-', 'aq', 1, 'hydroxide ion')] },
  { id: 'fescn', species: [sp('Fe^3+', 'aq', -1, 'iron(III) ion'), sp('SCN-', 'aq', -1, 'thiocyanate ion'), sp('FeSCN^2+', 'aq', 1, 'iron(III) thiocyanate complex ion')] },
  { id: 'pbi2', species: [sp('PbI2', 's', -1, 'lead(II) iodide'), sp('Pb^2+', 'aq', 1, 'lead(II) ion'), sp('I-', 'aq', 2, 'iodide ion')] },
  { id: 'vapor', species: [sp('H2O', 'l', -1, 'liquid water'), sp('H2O', 'g', 1, 'water vapor')] },
];
export const reactionById = Object.fromEntries(REACTIONS.map(r => [r.id, r]));

/** True if the species appears in K and Q (a gas or a solute). */
export const inExpression = s => s.phase === 'g' || s.phase === 'aq';
/** The reason a species is in or out of the expression, in the book's words. */
export function reason(s) {
  if (s.phase === 'g') return `${s.name} is a gas: its concentration can change, so it appears`;
  if (s.phase === 'aq') return `${s.name} is a solute: its concentration can change, so it appears`;
  if (s.phase === 's') return `${s.name} is a pure solid: its concentration is fixed by its density, so it is left out`;
  return s.name.includes('solvent') ? `${s.name}: its concentration (about 55 mol/L) barely changes, so it is left out` : `${s.name} is a pure liquid: its concentration cannot change, so it is left out`;
}

const stateOf = s => `(${s.phase})`;
/** The balanced equation as TeX for \ce{}. Species keep their state symbols. */
export const equationTeX = rx => {
  const side = sgn => rx.species.filter(s => Math.sign(s.nu) === sgn).map(s => `${Math.abs(s.nu) > 1 ? Math.abs(s.nu) + ' ' : ''}${s.ce}${stateOf(s)}`).join(' + ');
  return `\\ce{${side(-1)} <=> ${side(1)}}`;
};

/** One term of an expression: [X]^n for concentrations, P(X)^n for pressures. Water vapor is marked (g) when the
 *  reaction also has liquid water, so the two are not confused. */
export function termTeX(rx, s, kind, power = Math.abs(s.nu)) {
  const both = rx.species.some(o => o !== s && o.ce === s.ce);
  const name = `\\ce{${s.ce}${both ? stateOf(s) : ''}}`;
  const base = kind === 'p' ? `P(${name})` : `[${name}]`;
  return power === 1 ? base : `${base}^{${power}}`;
}

/** The expression as TeX: "\frac{top}{bottom}", "top" alone, or "\frac{1}{bottom}". `terms` is a list of
 *  { s, place: 'top' | 'bottom', power }; by default the correct terms for the reaction. */
export function fractionTeX(rx, kind = 'c', terms = correctTerms(rx)) {
  const part = place => terms.filter(t => t.place === place).map(t => termTeX(rx, t.s, kind, t.power)).join(kind === 'p' ? '\\,' : '');
  const top = part('top'), bottom = part('bottom');
  if (!top && !bottom) return '1';
  if (!bottom) return top;
  return `\\frac{${top || '1'}}{${bottom}}`;
}
export const correctTerms = rx => rx.species.filter(inExpression).map(s => ({ s, place: s.nu > 0 ? 'top' : 'bottom', power: Math.abs(s.nu) }));

/** Checks a student's choices for each species (in reaction order): { place: 'top' | 'bottom' | 'out', power }.
 *  Returns one verdict per species, with the reason, and whether everything is right. */
export function checkBuilt(rx, choices) {
  const verdicts = rx.species.map((s, i) => {
    const c = choices[i] ?? {}, want = inExpression(s) ? (s.nu > 0 ? 'top' : 'bottom') : 'out';
    if (c.place !== want) {
      const msg = want === 'out' ? `Leave it out: ${reason(s)}.`
        : c.place === 'out' ? `It belongs in the expression: ${reason(s)}.`
          : `It goes on the ${want}: ${s.nu > 0 ? 'products go on top' : 'reactants go on the bottom'}.`;
      return { ok: false, msg };
    }
    if (want !== 'out' && Number(c.power) !== Math.abs(s.nu)) return { ok: false, msg: `Right place, wrong power: raise it to its coefficient in the balanced equation, ${Math.abs(s.nu)}.` };
    return { ok: true, msg: want === 'out' ? `Right: ${reason(s)}.` : `Right: ${s.nu > 0 ? 'a product, on top' : 'a reactant, on the bottom'}, to the power ${Math.abs(s.nu)}.` };
  });
  return { verdicts, allRight: verdicts.every(v => v.ok) };
}

/** Q (or K, for equilibrium values) from a value for each species in the expression: concentrations in mol/L, or
 *  partial pressures. `values` is indexed like rx.species; values for solids and liquids are ignored. */
export function quotientOf(rx, values) {
  let lnQ = 0;
  rx.species.forEach((s, i) => { if (inExpression(s)) lnQ += s.nu * Math.log(values[i]); });
  return Math.exp(lnQ);
}

/** Δn: moles of gaseous products minus moles of gaseous reactants. */
export const deltaN = rx => rx.species.filter(s => s.phase === 'g').reduce((a, s) => a + s.nu, 0);
/** True if K_p exists for the reaction: every species in the expression is a gas. */
export const hasKp = rx => rx.species.filter(inExpression).every(s => s.phase === 'g') && rx.species.some(s => s.phase === 'g');

/** R in L·(unit)/(mol·K) for 'atm' or 'bar', from the exact SI value (src/gaslaw.js). */
export const rFor = unit => { if (!['atm', 'bar'].includes(unit)) throw new RangeError(`no R for ${unit}`); return R_FOR[unit].R; };
/** K_p from K_c, and back, with R matched to the pressure unit. T in kelvin. */
export function kpFromKc(Kc, dn, T, unit = 'atm') {
  if (!(T > 0)) throw new RangeError('T must be a positive temperature in kelvin');
  return Kc * (rFor(unit) * T) ** dn;
}
export const kcFromKp = (Kp, dn, T, unit = 'atm') => Kp / kpFromKc(1, dn, T, unit);
/** Partial pressure of each gas from its concentration, P = [X]RT; null for species that are not gases. */
export const pressuresOf = (rx, conc, T, unit = 'atm') => rx.species.map((s, i) => (s.phase === 'g' ? conc[i] * rFor(unit) * T : null));
/** Every way of getting K_p for one equilibrium mixture: from the pressures directly, and from K_c(RT)^Δn. */
export function compare(rx, conc, T, unit = 'atm') {
  if (!hasKp(rx)) throw new RangeError('K_p needs every species in the expression to be a gas');
  for (const [i, s] of rx.species.entries()) if (s.phase === 'g' && !(conc[i] > 0)) throw new RangeError(`[${s.ce}] must be greater than 0`);
  const Kc = quotientOf(rx, conc), P = pressuresOf(rx, conc, T, unit), dn = deltaN(rx);
  return { Kc, P, dn, RT: rFor(unit) * T, KpDirect: quotientOf(rx, P.map(p => p ?? 1)), KpFromKc: kpFromKc(Kc, dn, T, unit) };
}
