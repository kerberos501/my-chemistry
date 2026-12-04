// Le Châtelier reactor: calculation prototype for model M5.3 (no page code yet; tested in test/lechatelier.test.mjs).
//
// A reaction mixture is disturbed (a species added or removed, the volume changed, an inert gas added at constant
// volume or at constant pressure, the temperature changed, a catalyst added, a pure solid added). The engine reports
// what the disturbance did to Q and to K, the direction the system must go (Q against K), and the new equilibrium.
// Only a temperature change alters K; every other disturbance alters Q. That is the whole of Le Châtelier's principle
// as a calculation, and the engine never uses the "heat as a reactant" shortcut.
//
// Assumptions (to be shown in the model's "What this model assumes" panel): ideal gases and ideal solutions; K(T)
// from van 't Hoff with a constant ΔH° (an approximation that worsens far from T₀); the approach to the new equilibrium,
// relax(), is an illustrative exponential, not kinetic data; a catalyst changes only that illustrative time scale.
import { equilibrate, kAtT, direction, reactionQuotient, totalPressure, deltaNgas, R_LBAR } from './equilibrium.js';

/** A reactor: { rx, K0, T0 (K), dH (kJ/mol), T (K), n (mol), V (L) or P (bar), inert (mol), basis ('p' or 'c') }. */
export function reactor(spec) {
  const st = { inert: 0, basis: 'p', catalyst: false, ...spec, n: { ...spec.n } };
  st.mode = st.P !== undefined ? 'P' : 'V';
  return st;
}
export const kOf = st => kAtT(st.K0, st.T0, st.dH, st.T);
const cond = st => (st.mode === 'P' ? { P: st.P, T: st.T, basis: st.basis, inert: st.inert } : { V: st.V, T: st.T, basis: st.basis, inert: st.inert });
export const qOf = st => reactionQuotient(st.rx, st.n, cond(st));

/** The equilibrium reached from the reactor's present amounts: { state, status, species? }. */
export function settle(st) {
  const r = equilibrate(st.rx, st.n, kOf(st), cond(st));
  return { state: { ...st, n: r.n }, status: r.status, species: r.species };
}

const clone = st => ({ ...st, n: { ...st.n } });

/** Applies one disturbance to a state (normally an equilibrium state) and returns what happens. */
export function disturb(st, action) {
  const before = clone(st), K1 = kOf(st), Q1 = qOf(st);
  const s = clone(st), notes = [];
  switch (action.type) {
    case 'add': {
      const sp = s.rx.species.find(x => x.id === action.id);
      if (!sp) throw new RangeError(`no species ${action.id}`);
      const n = s.n[action.id] + action.mol;
      if (n < 0) throw new RangeError(`cannot remove more ${action.id} than is present`);
      s.n[action.id] = n;
      if (sp.phase === 's' || sp.phase === 'l') notes.push('A pure solid or liquid has activity 1: changing its amount does not change Q.');
      break;
    }
    case 'volume':
      if (!(action.V > 0)) throw new RangeError('volume must be positive');
      if (s.mode === 'P') { s.mode = 'V'; delete s.P; }
      s.V = action.V; break;
    case 'inert':
      if (action.hold === 'P') {
        // the pressure stays what it was before the inert gas was added; the volume grows to make room
        const P = s.mode === 'P' ? s.P : totalPressure(s.rx, s.n, { V: s.V, T: s.T, inert: s.inert });
        s.inert += action.mol; s.mode = 'P'; s.P = P; delete s.V;
        notes.push('At constant pressure the added gas makes the volume larger, which lowers every partial pressure.');
      } else {
        if (s.mode === 'P') throw new RangeError('hold "V" needs a fixed-volume reactor');
        s.inert += action.mol;
        notes.push('At constant volume an inert gas changes no partial pressure (and no concentration), so Q is unchanged.');
      }
      break;
    case 'temperature':
      if (!(action.T > 0)) throw new RangeError('temperature must be positive (K)');
      s.T = action.T; break;
    case 'catalyst':
      s.catalyst = action.on !== false;
      notes.push('A catalyst lowers the activation energy of both directions equally: it changes how fast equilibrium is reached, not where it lies.');
      break;
    default: throw new RangeError(`unknown disturbance ${action.type}`);
  }
  const hn = heatingNote(st, s); if (hn) notes.push(hn);
  const K2 = kOf(s), Q2 = qOf(s), dir = direction(Q2, K2);
  // Q = K after the disturbance: nothing reacts, so the state is kept exactly (no solver residue, for example no
  // vanishingly small amount of a solid that was removed)
  const settled = dir === 'none' ? { state: clone(s), status: 'ok' } : settle(s);
  if (settled.status === 'exhausted') notes.push(`${settled.species.join(', ')} is used up before Q reaches K, so equilibrium cannot be re-established under these conditions.`);
  return { before, disturbed: s, after: settled.state, status: settled.status, Q: [Q1, Q2], K: [K1, K2], direction: dir, kChanged: Math.abs(Math.log(K2 / K1)) > 1e-12, deltaN: deltaNgas(s.rx), notes };
}

/** Illustrative amounts on the way from a disturbed state to its equilibrium (not kinetic data): n(t) moves toward the
 *  new equilibrium exponentially with time scale tau, ten times shorter with a catalyst. */
export function relax(from, to, times, tau = 1) {
  const t0 = to.catalyst ? tau / 10 : tau;
  return times.map(t => {
    const f = 1 - Math.exp(-t / t0), n = {};
    for (const id of Object.keys(to.n)) n[id] = from.n[id] + (to.n[id] - from.n[id]) * f;
    return { t, n };
  });
}

// ---- Extensions for the M5.3 page (lessons 5.8 and 5.9) ----

/** Pressures: the engine works on the bar scale (standard pressure 1 bar). A K_p stated in atm converts as
 *  K(bar) = K(atm) × 1.01325^Δn; a partial pressure in bar converts to atm by ÷ 1.01325. */
export const ATM = 1.01325;
export const kBarFromAtm = (kAtm, dn) => kAtm * ATM ** dn;
export const kAtmFromBar = (kBar, dn) => kBar / ATM ** dn;

/** Problems with a reactor before anything is calculated, as reasons a student can act on (empty if valid). */
export function validateReactor(spec) {
  const p = [], sp = spec?.rx?.species ?? [];
  if (!sp.length) return ['Choose a reaction.'];
  if (!(spec.T > 0)) p.push('The temperature must be above 0 K.');
  if (!(spec.T0 > 0)) p.push('The reference temperature must be above 0 K.');
  if (!(spec.K0 > 0) || !Number.isFinite(spec.K0)) p.push('K must be a positive, finite number.');
  if (!Number.isFinite(spec.dH)) p.push('ΔH° must be a number (kJ/mol).');
  if (spec.P !== undefined ? !(spec.P > 0) : !(spec.V > 0)) p.push(spec.P !== undefined ? 'The pressure must be greater than zero.' : 'The volume must be greater than zero.');
  if (spec.P !== undefined && !sp.some(s => s.phase === 'g')) p.push('A constant-pressure vessel needs at least one gas.');
  for (const s of sp) if (!((spec.n?.[s.id] ?? 0) >= 0)) p.push(`The amount of ${s.id} cannot be negative.`);
  if (!((spec.inert ?? 0) >= 0)) p.push('The amount of inert gas cannot be negative.');
  const can = sgn => sp.filter(s => Math.sign(s.nu) === sgn).every(s => (spec.n?.[s.id] ?? 0) > 0);
  if (!p.length && !can(-1) && !can(1)) p.push('Nothing can react: give some of every reactant, or of every product.');
  return p;
}

/** What a state looks like on the page: volume (L), pressure (atm), and for each species its amount (mol),
 *  concentration (mol/L, solutes and gases) and partial pressure (atm, gases); Q and K on the state's own scale. */
export function stageView(st) {
  const gasN = st.rx.species.filter(s => s.phase === 'g').reduce((a, s) => a + st.n[s.id], 0) + (st.inert ?? 0);
  const V = st.mode === 'P' ? gasN * R_LBAR * st.T / st.P : st.V;
  const species = st.rx.species.map(s => {
    const n = st.n[s.id], out = { id: s.id, phase: s.phase, n };
    if (s.phase === 'g' || s.phase === 'aq') out.c = n / V;
    if (s.phase === 'g') out.Patm = n * R_LBAR * st.T / V / ATM;
    return out;
  });
  return { V, T: st.T, Patm: gasN * R_LBAR * st.T / V / ATM, species, Q: qOf(st), K: kOf(st), phases: phaseCheck(st) };
}

/** Pure solids and liquids that are absent (amount 0): equilibrium needs some of every pure phase in the equation. */
export const phaseCheck = st => st.rx.species.filter(s => (s.phase === 's' || s.phase === 'l') && !(st.n[s.id] > 0)).map(s => s.id);

/** The extra explanation for heating or cooling a gas mixture at fixed volume on the pressure scale: Q changes too,
 *  because every partial pressure is proportional to T; the comparison must use Q and K at the new temperature. */
export function heatingNote(before, after) {
  const dn = deltaNgas(before.rx);
  if (after.T === before.T || before.basis !== 'p' || after.mode !== 'V' || dn === 0) return null;
  const f = (after.T / before.T) ** dn;
  return `At constant volume every partial pressure changes in proportion to the kelvin temperature, so Q (in pressures) changes by (T₂/T₁)^Δn = ${f.toPrecision(3)} even before anything reacts; K changes too. Both are compared at the new temperature.`;
}
