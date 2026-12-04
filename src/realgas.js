// Real gases and the van der Waals equation (lesson 4.16). No page code here; tested in test/realgas.test.mjs.
//
// The van der Waals equation is a simple MODEL of a real gas, not an exact description of one:
//   (P + a/Vm²)(Vm − b) = RT,  so  P = RT/(Vm − b) − a/Vm²,  and  Z = PVm/(RT) = Vm/(Vm − b) − a/(RT·Vm).
// a corrects for attractions (they lower the pressure on the walls); b for the volume the molecules themselves take up.
// It reproduces the shape of real behavior (Z below 1 where attractions dominate, above 1 where molecular volume does,
// condensation below a critical temperature) but not its exact numbers; the measured critical points below show how far
// off it can be. Below the van der Waals critical temperature its loop is replaced by the equal-area (Maxwell)
// construction, which gives the model's own condensation pressure.
//
// Constants a and b: OpenStax, Chemistry 2e, section 9.6, Table 9.3 (a in L²·atm/mol², b in L/mol).
// Measured critical temperatures, for comparison, and triple-point temperatures: NIST Chemistry WebBook (SRD 69),
// phase-change data, rounded; water from IAPWS (647.096 K).

export const R = 6.02214076e23 * 1.380649e-23 / 101.325;   // L·atm/(mol·K), exact
export const BAR_ATM = 1 / 1.01325;                          // atm per bar, exact

export const GASES = [
  { id: 'He', f: 'He', a: 0.0342, b: 0.0237, Tc: 5.2 },   // no solid at low pressure (no triple point with a solid)
  { id: 'N2', f: 'N₂', a: 1.39, b: 0.0391, Tc: 126.2, Ttp: 63.14 },
  { id: 'O2', f: 'O₂', a: 1.36, b: 0.0318, Tc: 154.6, Ttp: 54.33 },
  { id: 'CO2', f: 'CO₂', a: 3.59, b: 0.0427, Tc: 304.2, Ttp: 216.58 },
  { id: 'H2O', f: 'H₂O', a: 5.46, b: 0.0305, Tc: 647.1, Ttp: 273.16 },
  { id: 'CCl4', f: 'CCl₄', a: 20.4, b: 0.1383, Tc: 556.4, Ttp: 249 },
];   // Tc in K and the triple-point temperature Ttp in K are MEASURED values (NIST WebBook phase-change data;
     // IAPWS for water), not van der Waals predictions. CCl₄'s triple point is NIST's average, 249 ± 3 K.
export const LIMITS = { T: [100, 1000], P: [0.01, 1000], a: [0, 50], b: [0.005, 0.2] };

export const idealP = (Vm, T) => R * T / Vm;
export const idealV = (P, T) => R * T / P;
/** van der Waals pressure (atm) at molar volume Vm (L/mol) and T (K). Requires Vm > b. */
export const vdwP = (g, Vm, T) => R * T / (Vm - g.b) - g.a / (Vm * Vm);
export const vdwZ = (g, Vm, T) => Vm / (Vm - g.b) - g.a / (R * T * Vm);
/** The two corrections, separately: the repulsion/volume term raises Z above 1, the attraction term lowers it. */
export const parts = (g, Vm, T) => ({ volume: Vm / (Vm - g.b) - 1, attraction: -g.a / (R * T * Vm) });
/** van der Waals critical point, Boyle temperature and second virial coefficient (low-pressure slope). */
export const critical = g => ({ Tc: 8 * g.a / (27 * R * g.b), Pc: g.a / (27 * g.b * g.b), Vc: 3 * g.b, Zc: 3 / 8 });
export const boyleT = g => g.a / (R * g.b);
export const B2 = (g, T) => g.b - g.a / (R * T);   // L/mol; Z ≈ 1 + B2·P/(RT) as P → 0

/** Real roots Vm > b of the van der Waals cubic at pressure P, ascending. Vm³ − (b + RT/P)Vm² + (a/P)Vm − ab/P = 0. */
export function roots(g, P, T) {
  const A = -(g.b + R * T / P), B = g.a / P, C = -g.a * g.b / P;
  // depressed cubic t³ + pt + q = 0 with Vm = t − A/3
  const p = B - A * A / 3, q = 2 * A ** 3 / 27 - A * B / 3 + C, disc = (q / 2) ** 2 + (p / 3) ** 3;
  let r;
  if (disc > 0) { const s = Math.sqrt(disc); r = [Math.cbrt(-q / 2 + s) + Math.cbrt(-q / 2 - s)]; }
  else { const m = 2 * Math.sqrt(-p / 3), th = Math.acos(Math.max(-1, Math.min(1, 3 * q / (p * m)))) / 3; r = [0, 1, 2].map(k => m * Math.cos(th - 2 * Math.PI * k / 3)); }
  // polish each root with Newton's method on P(V) − P, then keep the physical ones (V > b)
  return r.map(t => t - A / 3).map(V => { for (let i = 0; i < 30 && V > g.b; i++) { const f = vdwP(g, V, T) - P, d = -R * T / (V - g.b) ** 2 + 2 * g.a / V ** 3; if (!d) break; const n = V - f / d; if (!(n > g.b)) break; if (Math.abs(n - V) < 1e-14 * V) { V = n; break; } V = n; } return V; })
    .filter(V => V > g.b && Math.abs(vdwP(g, V, T) - P) < 1e-8 * Math.max(1, P)).sort((x, y) => x - y)
    .filter((V, i, s) => i === 0 || Math.abs(V - s[i - 1]) > 1e-9 * V);
}

// ---- Below the model's critical temperature: spinodals, the equal-area construction, and the stability of each state ----
// Along an isotherm below Tc the van der Waals equation gives one curve with three parts:
//   liquid branch (V < Vsl): dP/dV < 0; stable up to the condensation volume Vl, metastable (superheated, or stretched
//     under tension when P < 0) from Vl to the liquid spinodal Vsl;
//   unstable middle (Vsl < V < Vsg): dP/dV > 0, mechanically unstable, never observed;
//   gas branch (V > Vsg): dP/dV < 0; metastable (supersaturated vapor) from the gas spinodal Vsg to Vg, stable beyond Vg.
// At equilibrium, between Vl and Vg the sample is a mixture of liquid and gas at the condensation pressure (equal areas).
// Every root is found by bisection on a branch where P(V) is monotonic, so the method stays reliable far below Tc, where
// the condensation pressure is tiny and the gas volume huge (a cubic-formula solution loses those roots to rounding).

const bisect = (f, lo, hi, n = 200) => { const flo = f(lo) > 0; for (let i = 0; i < n; i++) { const m = (lo + hi) / 2; if ((f(m) > 0) === flo) lo = m; else hi = m; } return (lo + hi) / 2; };
/** The volume, on a branch where P falls as V rises, at which the model's pressure is P. Works in ln(V − b). */
function onBranch(g, T, P, Vlo, Vhi, n = 200) {
  const u = bisect(x => vdwP(g, g.b + Math.exp(x), T) - P, Math.log(Vlo - g.b), Math.log(Vhi - g.b), n);
  return g.b + Math.exp(u);
}
/** The spinodal points (dP/dV = 0), or null at or above the model's Tc: { Vsl, Psl, Vsg, Psg }; Psl may be negative. */
const memo = new Map();   // the spinodals and the equal-area result depend only on (a, b, T): computed once each
const remember = (key, f) => { if (!memo.has(key)) { if (memo.size > 500) memo.clear(); memo.set(key, f()); } return memo.get(key); };
export function spinodals(g, T) { return remember(`s|${g.a}|${g.b}|${T}`, () => spinodalsNow(g, T)); }
function spinodalsNow(g, T) {
  const c = critical(g);
  if (!(T < c.Tc)) return null;
  const f = V => 2 * g.a * (V - g.b) ** 2 - R * T * V ** 3;   // zero where dP/dV = 0; negative near b and at large V
  const Vsl = bisect(f, g.b * (1 + 1e-12), c.Vc), Vsg = bisect(f, c.Vc, Math.max(2 * c.Vc, 2 * g.a / (R * T)));
  return { Vsl, Psl: vdwP(g, Vsl, T), Vsg, Psg: vdwP(g, Vsg, T) };
}
/** The engine's lower limit: below 0.05 Tc the condensation pressure can fall below the smallest representable number. */
export const TR_MIN = 0.05;
export const tooCold = (g, T) => T < TR_MIN * critical(g).Tc;
/** Below the model's Tc: the equal-area (Maxwell) construction. Returns { P, Vl, Vg } (atm, L/mol), or null at or above
 *  Tc. Throws a RangeError below TR_MIN × Tc, where no reliable answer exists (callers check tooCold first). */
export function saturation(g, T) {
  if (!spinodals(g, T)) return null;
  if (tooCold(g, T)) throw new RangeError(`T = ${T} K is below ${TR_MIN} × the model's critical temperature`);
  return remember(`m|${g.a}|${g.b}|${T}`, () => saturationNow(g, T));
}
function saturationNow(g, T) {
  const sp = spinodals(g, T);
  const big = P => Math.max(2 * sp.Vsg, g.b + 10 * R * T / P);   // P(V) < P there, since P(V) < RT/(V − b)
  const vols = (P, n) => [onBranch(g, T, P, g.b * (1 + 1e-15), sp.Vsl, n), onBranch(g, T, P, sp.Vsg, big(P), n)];
  const area = lnP => {   // ∫ P dV from Vl to Vg, minus P(Vg − Vl): positive below the condensation pressure, negative above
    const P = Math.exp(lnP), [Vl, Vg] = vols(P, 120);
    return (R * T * Math.log((Vg - g.b) / (Vl - g.b)) + g.a * (1 / Vg - 1 / Vl)) / (P * (Vg - Vl)) - 1;
  };
  const lo = Math.log(sp.Psl > 0 ? sp.Psl * (1 + 1e-12) : sp.Psg * 1e-250), hi = Math.log(sp.Psg * (1 - 1e-12));
  if (!(area(lo) > 0 && area(hi) < 0)) throw new RangeError('the condensation pressure is outside the representable range');
  const P = Math.exp(bisect(area, lo, hi, 200)), [Vl, Vg] = vols(P, 300);
  return { P, Vl, Vg };
}
/** How the model sees a molar volume on an isotherm: branch and stability. 'Stable', 'metastable' and 'unstable' compare
 *  FLUID states only (gas and liquid, the only phases the van der Waals equation has); below a substance's triple point
 *  its real stable phase may be a solid, which solidNote() reports. */
export function stability(g, Vm, T) {
  const sp = spinodals(g, T);
  if (!sp) return { branch: 'single', stability: 'stable' };
  if (tooCold(g, T)) return { branch: 'unknown', stability: 'unknown' };
  const sat = saturation(g, T);
  if (Vm <= sat.Vl) return { branch: 'liquid', stability: 'stable' };
  if (Vm >= sat.Vg) return { branch: 'gas', stability: 'stable' };
  if (Vm < sp.Vsl) return { branch: 'liquid', stability: 'metastable' };
  if (Vm > sp.Vsg) return { branch: 'gas', stability: 'metastable' };
  return { branch: 'middle', stability: 'unstable' };
}

/** The model's equilibrium state at a given pressure (always a stable state), with the metastable alternative if one exists. */
export function atPressure(g, P, T) {
  if (!(P > 0) || tooCold(g, T)) return null;
  const sp = spinodals(g, T);
  if (!sp) { const Vm = onBranch(g, T, P, g.b * (1 + 1e-15), g.b + 10 * R * T / P + 10 * g.b); return { Vm, Z: P * Vm / (R * T), phase: 'gas (above the model’s critical temperature)' }; }
  const sat = saturation(g, T), big = g.b + 10 * R * T / P + 2 * sp.Vsg;
  const gasV = () => onBranch(g, T, P, sp.Vsg, big), liqV = () => onBranch(g, T, P, g.b * (1 + 1e-15), sp.Vsl);
  if (P < sat.P) {
    const Vm = gasV(), alt = P > sp.Psl ? { Vm: liqV(), stability: 'metastable', branch: 'liquid' } : null;
    return { Vm, Z: P * Vm / (R * T), phase: 'gas', sat, alt };
  }
  const Vm = liqV(), alt = P < sp.Psg ? { Vm: gasV(), stability: 'metastable', branch: 'gas' } : null;
  return { Vm, Z: P * Vm / (R * T), phase: 'liquid', sat, alt };
}
/** The model's equilibrium state at a given molar volume. Between Vl and Vg it is liquid + gas at the condensation
 *  pressure; `vdw` then gives the single-phase van der Waals value there and whether it is metastable or unstable. */
export function atVolume(g, Vm, T) {
  if (!(Vm > g.b) || tooCold(g, T)) return null;
  const sat = saturation(g, T), st = stability(g, Vm, T), Pv = vdwP(g, Vm, T);
  let out;
  if (sat && Vm > sat.Vl && Vm < sat.Vg) out = { P: sat.P, Z: sat.P * Vm / (R * T), phase: 'two-phase', sat, fracLiquid: (sat.Vg - Vm) / (sat.Vg - sat.Vl), vdw: { P: Pv, ...st } };
  else out = { P: Pv, Z: Pv * Vm / (R * T), phase: sat ? (Vm <= sat.Vl ? 'liquid' : 'gas') : 'gas', sat };
  return out.P > 0 && Number.isFinite(out.P) ? out : null;   // an equilibrium state never has zero or negative pressure
}
/** Z against P up to Pmax for a graph: stable points { P, Z, phase }, with the condensation jump if there is one. */
export function zCurve(g, T, Pmax, n = 160) {
  const pts = [];
  for (let i = 0; i <= n; i++) { const P = Math.max(LIMITS.P[0], Pmax * i / n), s = atPressure(g, P, T); if (s) pts.push({ P, Z: s.Z, phase: s.phase }); }
  return pts;
}
/** The metastable and unstable parts of the isotherm, as { P, Z } points with 0 < P ≤ Pmax, for drawing dashed and dotted. */
export function branchCurves(g, T, Pmax, n = 60) {
  const sp = spinodals(g, T);
  if (!sp || tooCold(g, T)) return null;
  const sat = saturation(g, T), pts = (V0, V1) => Array.from({ length: n + 1 }, (_, i) => V0 * (V1 / V0) ** (i / n)).map(V => ({ P: vdwP(g, V, T), Z: vdwZ(g, V, T) })).filter(p => p.P > 0 && p.P <= Pmax);
  return { metaGas: pts(sat.Vg, sp.Vsg), metaLiquid: pts(sat.Vl, sp.Vsl), unstable: pts(sp.Vsl, sp.Vsg), sp, sat };
}
/** Below a substance's triple point its condensed phase is a solid, which the van der Waals equation does not describe.
 *  For a condensed state the model's 'liquid' is not the real phase; for a gas state, 'stable' holds only among fluids. */
export function solidNote(g, T, phase = 'liquid') {
  if (!(g.Ttp && T < g.Ttp)) return null;
  if (phase === 'gas') return `Below its triple-point temperature (${g.Ttp} K), real ${g.f} has no stable liquid. At low enough pressure it is a gas, but above its sublimation pressure (not modeled here) its stable form is a solid. “Stable” on this page compares fluid states only, so even this gas state may really be metastable with respect to the solid.`;
  return `Below its triple-point temperature (${g.Ttp} K), real ${g.f} condenses to a solid, not a liquid. The van der Waals equation has no solid phase, so its “liquid” here does not describe the real substance.`;
}

/** Inputs the model can show; anything else is refused with a reason. */
export function check(g, T, { P, Vm } = {}) {
  const e = [];
  if (!(g.a >= 0) || !(g.b > 0)) e.push('Physically impossible: a cannot be negative, and b must be positive (molecules take up some room).');
  else if (g.a > LIMITS.a[1] || g.b < LIMITS.b[0] || g.b > LIMITS.b[1]) e.push(`Outside this model’s range: choose a from 0 to ${LIMITS.a[1]} L²·atm/mol² and b from ${LIMITS.b[0]} to ${LIMITS.b[1]} L/mol.`);
  if (!(T > 0)) e.push('Physically impossible: the temperature must be above absolute zero.');
  else if (T < LIMITS.T[0] || T > LIMITS.T[1]) e.push(`Outside this model’s range: it shows ${LIMITS.T[0]} K to ${LIMITS.T[1]} K.`);
  if (P !== undefined) { if (!(P > 0)) e.push('Physically impossible: a gas pressure must be positive.'); else if (P > LIMITS.P[1]) e.push(`Outside this model’s range: it shows pressures up to ${LIMITS.P[1]} atm.`); }
  if (Vm !== undefined && !(Vm > g.b)) e.push(`Not possible in this model: the molar volume must be larger than b = ${g.b} L/mol, the volume the molecules themselves occupy.`);
  if (!e.length && Vm !== undefined && vdwP(g, Vm, T) > LIMITS.P[1]) e.push(`Outside this model’s range: at this molar volume the model’s pressure would be ${Math.round(vdwP(g, Vm, T)).toLocaleString('en-US')} atm, above the ${LIMITS.P[1]} atm it shows. Choose a larger molar volume.`);
  // made-up a and b have no measured triple point: refuse temperatures where real substances are normally solid
  if (!e.length && !g.Ttp && !g.Tc && T < 0.35 * critical(g).Tc) e.push(`Outside this model’s range for these a and b: ${T} K is below 0.35 × the model’s critical temperature (${critical(g).Tc.toFixed(0)} K). Real substances are normally solid this far below their critical point, and the van der Waals equation has no solid phase, so it would describe a liquid that does not exist. Raise the temperature or lower a.`);
  return e;
}
