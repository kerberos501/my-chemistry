// Working models for Part 5, chemical equilibrium.
// 5.1 (M5.1): dynamic equilibrium in a box of particles. The reaction events come from src/eqsim.js, an exact
//     stochastic simulation of an elementary step A ⇌ B or 2 A ⇌ B (tested in test/eqsim.test.mjs); the particles'
//     wandering is only a picture of a well-mixed box, and which particle reacts is chosen at random.
// 5.2 (M5.2, expression panel): build K for a chosen reaction and get feedback; then change the amounts and watch Q.
// 5.3 (M5.2, Kp panel): one equilibrium mixture, described by K_c and by K_p in atm or bar.
// The expression and conversion logic is in src/kexpr.js (tested in test/kexpr.test.mjs).
import { esc, shell, slider, chips, onChips, dataTable, putTable, sci, still, SVGT } from './model-kit.js';
import { rich } from './math.js';
import { simulate, deterministic, equilibriumConc } from './eqsim.js';
import { REACTIONS, reactionById, equationTeX, fractionTeX, termTeX, correctTerms, checkBuilt, inExpression, quotientOf, deltaN, hasKp, rFor, compare, reason } from './kexpr.js';

const m = tex => rich(`$${tex}$`);
const fx = (x, d = 2) => x.toFixed(d);
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
/** A number as TeX, to three significant figures: 0.0360, 1.25 \times 10^{3}. */
export function texNum(x, sf = 3) {
  const e = Math.floor(Math.log10(Math.abs(Number(x.toPrecision(sf)))));
  if (e >= -3 && e < sf) { const t = x.toPrecision(sf); return !t.includes('.') && /0$/.test(t) ? `${t}.` : t; }
  return `${(x / 10 ** e).toFixed(sf - 1)} \\times 10^{${e}}`;
}
/** The expression of reaction r with each term replaced by its value: (0.0360)^{2}, … */
export function substTeX(r, values) {
  const part = place => correctTerms(r).filter(t => t.place === place).map(t => `(${texNum(values[r.species.indexOf(t.s)])})${t.power > 1 ? `^{${t.power}}` : ''}`).join('');
  const top = part('top'), bottom = part('bottom');
  return bottom ? `\\frac{${top || '1'}}{${bottom}}` : top;
}

/* ---------------------------------------------------------------- 5.1 Dynamic equilibrium ---------------------- */
export const SYSTEMS51 = [{ id: 'A=B', label: '$\\ce{A <=> B}$' }, { id: '2A=B', label: '$\\ce{2 A <=> B}$' }];
export const STARTS = ['All A', 'All B', 'A mixture'];
export const SIZES = [40, 100, 200];   // A units in the box
const T_END = 10, DT = 0.05, WINDOW = 20, HALF = 5;   // time units; sample spacing; samples per time unit; the rate graph averages ±HALF samples (half a time unit, centred)

/** The starting counts for a system, a start choice and a box size (in A units, so 2 A ⇌ B conserves N). */
export function startCounts(system, start, N) {
  const per = system === '2A=B' ? 2 : 1;
  if (start === 0) return { A: N, B: 0 };
  if (start === 1) return { A: N - per * Math.floor(N / per), B: Math.floor(N / per) };
  const B = Math.floor(N / (2 * per));
  return { A: N - per * B, B };
}
/** Everything the 5.1 model shows, computed once per setting: the stochastic run, the deterministic curves,
 *  smoothed event rates, the equilibrium values and K. Concentrations are counts ÷ Ω with Ω = N ÷ 2. */
export function run51({ system, kf, kr, N, start, seed = 7 }) {
  const omega = N / 2, c0 = startCounts(system, start, N);
  const samples = simulate({ system, kf, kr, omega, A: c0.A, B: c0.B, tEnd: T_END, dt: DT, seed });
  const det = deterministic({ system, kf, kr, omega, A: c0.A, B: c0.B }, samples.map(s => s.t));
  const eq = equilibriumConc({ system, kf, kr, omega, A: c0.A, B: c0.B });
  const rate = samples.map((s, i) => {
    const w = samples.slice(Math.max(1, i - HALF + 1), Math.min(samples.length, i + HALF + 1)), span = w.length * DT;
    return { t: s.t, fwd: w.length ? w.reduce((a, x) => a + x.fwd, 0) / span / omega : NaN, rev: w.length ? w.reduce((a, x) => a + x.rev, 0) / span / omega : NaN };
  });
  const detRate = det.map(d => ({ t: d.t, fwd: system === 'A=B' ? kf * d.A : kf * d.A ** 2, rev: kr * d.B }));
  // the time by which the deterministic approach is within 2 % of the equilibrium value
  const gap = d => Math.abs(d.B - eq.B) / Math.max(eq.B, 1e-9);
  const settle = (det.find((d, i) => det.slice(i).every(x => gap(x) < 0.02)) ?? det.at(-1)).t;
  return { omega, c0, samples, det, eq, rate, detRate, K: kf / kr, settle };
}

/** The 5.1 reading over the last time unit (up to WINDOW samples ending at i, skipping sample 0): forward and reverse
 *  event counts, and [B] ÷ [A] (or [B] ÷ [A]² for 2 A ⇌ B) from the averaged counts; NaN until a full window exists. */
export function windowRatio(samples, i, omega, pair) {
  const back = samples.slice(Math.max(1, i - WINDOW + 1), i + 1), f = back.reduce((a, x) => a + x.fwd, 0), r = back.reduce((a, x) => a + x.rev, 0);
  const mean = k => back.reduce((a, x) => a + x[k], 0) / Math.max(back.length, 1) / omega;
  const ratio = back.length < WINDOW ? NaN : pair ? mean('B') / mean('A') ** 2 : mean('B') / mean('A');
  return { f, r, ratio };
}

function m51(host) {
  let sys = 0, start = 0, size = 1, kf = 1.0, kr = 0.5, seed = 7, R, i = 0, playing = false, last = 0, follow = false, raf = 0;
  const $ = shell(host, { label: 'dynamic equilibrium', title: 'Watch two reactions reach a balance',
    sub: 'Each forward event turns A into B; each reverse event turns B back into A. Run it from all A, all B or a mixture, and compare the two rates as the counts level off.',
    body: `<p class="lab" aria-hidden="true">Reaction (an elementary step)</p>${chips('sy', SYSTEMS51.map(s => s.label), 0, 'Reaction')}
      <p class="lab" aria-hidden="true">Start with</p>${chips('st', STARTS, 0, 'Starting mixture')}
      <p class="lab" aria-hidden="true">Box size</p>${chips('sz', SIZES.map(n => `${n} A units`), 1, 'Box size')}
      <div class="ctrl">${slider('m51f', 'Forward rate constant', 0.1, 2, 0.1, kf)}${slider('m51r', 'Reverse rate constant', 0.1, 2, 0.1, kr)}</div>
      <div class="gb-run"><button class="btn2" type="button" id="m51go" aria-pressed="false">Run</button><button class="btn2 ghost" type="button" id="m51step">Step 1 time unit</button><button class="btn2 ghost" type="button" id="m51end">Jump to the end</button><button class="btn2 ghost" type="button" id="m51new">New run</button>
        <label class="gb-chk"><input type="checkbox" id="m51follow"> Follow one particle</label></div>
      <div class="scroll fig-scroll"><svg viewBox="0 0 520 190" role="img" aria-labelledby="m51bt" id="m51box"><title id="m51bt">The box of particles: A as filled circles, B as hollow squares (or joined pairs for 2 A ⇌ B)</title><g id="m51p" ${SVGT}></g></svg></div>
      <p class="m51-read" id="m51read" aria-live="polite"></p>
      <div class="scroll fig-scroll"><svg viewBox="0 0 520 212" role="img" aria-labelledby="m51ct"><title id="m51ct">Concentration against time: the simulation as solid and dashed lines, the rate equations as dotted lines</title><g id="m51c" ${SVGT}></g></svg></div>
      <div class="scroll fig-scroll"><svg viewBox="0 0 520 212" role="img" aria-labelledby="m51rt"><title id="m51rt">Rate against time: forward and reverse event rates, each averaged over half a time unit</title><g id="m51g" ${SVGT}></g></svg></div>
      <p class="margin" id="m51e" aria-live="polite"></p><div id="m51d"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>One elementary step in a closed, well-mixed box at constant temperature: forward rate $k_\\text{f}[\\ce{A}]$ (or $k_\\text{f}[\\ce{A}]^2$ for 2 A ⇌ B) and reverse rate $k_\\text{r}[\\ce{B}]$.</li>
        <li>Reaction events are drawn by an exact stochastic method (Gillespie’s algorithm): each event happens at a random moment with the probability the rate law gives. Which particle reacts is chosen at random; the particles’ wandering is only a picture of a mixed box, not a collision simulation.</li>
        <li>Time and concentration are in arbitrary units (concentration = number of particles ÷ Ω, with Ω = half the A units), so the rate constants have no real values. The dotted curves solve the rate equations exactly (A ⇌ B) or numerically (2 A ⇌ B).</li>
        <li>Because the box is small, the counts flicker around their equilibrium values. The flicker shrinks as the box grows, in proportion to $1/\\sqrt{N}$; a real sample has about 10²⁰ molecules or more, and looks perfectly still.</li></ul></details>`.replace(/\$[^$]+\$/g, t => rich(t)) });

  // particles: positions are only a picture; types follow the simulated counts exactly
  let parts = [], tracked = null, flips = 0;
  const rnd = (() => { let s = 12345; return () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648); })();
  const place = () => ({ x: 14 + rnd() * 492, y: 14 + rnd() * 162, vx: (rnd() - 0.5) * 1.6, vy: (rnd() - 0.5) * 1.6 });
  const build = () => {
    const c = R.c0; parts = [];
    for (let k = 0; k < c.A; k++) parts.push({ ...place(), kind: 'A' });
    for (let k = 0; k < c.B; k++) parts.push({ ...place(), kind: 'B' });
    tracked = follow ? parts[Math.floor(rnd() * parts.length)] : null; flips = 0;
  };
  const pick = kind => { const list = parts.filter(p => p.kind === kind); return list[Math.floor(rnd() * list.length)]; };
  const forward = () => {
    if (SYSTEMS51[sys].id === 'A=B') { const p = pick('A'); if (!p) return false; p.kind = 'B'; if (p === tracked) flips++; return true; }
    const a = pick('A'); if (!a) return false; a.kind = 'X'; const b = pick('A'); a.kind = 'A'; if (!b) return false;
    const was = a === tracked || b === tracked;
    parts = parts.filter(p => p !== a && p !== b);
    const nb = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, vx: (a.vx + b.vx) / 2, vy: (a.vy + b.vy) / 2, kind: 'B' };
    parts.push(nb); if (was) { tracked = nb; flips++; } return true;
  };
  const reverse = () => {
    const p = pick('B'); if (!p) return false;
    if (SYSTEMS51[sys].id === 'A=B') { p.kind = 'A'; if (p === tracked) flips++; return true; }
    parts = parts.filter(q => q !== p);
    const a = { x: p.x - 4, y: p.y, vx: -Math.abs(p.vx) - 0.3, vy: p.vy, kind: 'A' }, b = { x: p.x + 4, y: p.y, vx: Math.abs(p.vx) + 0.3, vy: -p.vy, kind: 'A' };
    parts.push(a, b); if (p === tracked) { tracked = a; flips++; } return true;
  };
  // apply one interval's events in an order that never needs a particle that is not there
  const applyTo = j => {
    let f = R.samples[j].fwd, r = R.samples[j].rev;
    while (f + r > 0) {
      const tryF = f > 0 && (r === 0 || rnd() < f / (f + r));
      if (tryF ? forward() : reverse()) { if (tryF) f--; else r--; } else if (tryF ? reverse() : forward()) { if (tryF) r--; else f--; } else break;
    }
  };
  const advance = to => { to = Math.min(to, R.samples.length - 1); while (i < to) { i++; applyTo(i); } };

  const drawBox = () => {
    const pair = SYSTEMS51[sys].id === '2A=B';
    $('m51p').innerHTML = `<rect x="4" y="4" width="512" height="182" fill="none" stroke="currentColor" stroke-width="1.2" rx="6"/>` + parts.map(p => {
      const ring = p === tracked ? `<circle cx="${fx(p.x, 1)}" cy="${fx(p.y, 1)}" r="${pair && p.kind === 'B' ? 12 : 9}" fill="none" stroke="var(--bad)" stroke-width="2"/>` : '';
      if (p.kind === 'A') return `<circle cx="${fx(p.x, 1)}" cy="${fx(p.y, 1)}" r="4.6" fill="var(--part)"/>${ring}`;
      if (!pair) return `<rect x="${fx(p.x - 4.4, 1)}" y="${fx(p.y - 4.4, 1)}" width="8.8" height="8.8" fill="var(--paper)" stroke="currentColor" stroke-width="1.6"/>${ring}`;
      return `<g fill="var(--paper)" stroke="currentColor" stroke-width="1.6"><circle cx="${fx(p.x - 4, 1)}" cy="${fx(p.y, 1)}" r="4.4"/><circle cx="${fx(p.x + 4, 1)}" cy="${fx(p.y, 1)}" r="4.4"/></g>${ring}`;
    }).join('');
  };
  const X = t => 46 + t / T_END * 460;
  const axes = (yMax, label, ticks) => `<path d="M46 12V170H508" fill="none" stroke="currentColor" stroke-width="1.1"/>
    ${ticks.map(v => `<path d="M46 ${fx(170 - v / yMax * 150, 1)}H508" stroke="currentColor" opacity="0.15"/><text x="40" y="${fx(174 - v / yMax * 150, 1)}" text-anchor="end" font-size="11">${v}</text>`).join('')}
    ${[0, 2, 4, 6, 8, 10].map(t => `<text x="${X(t)}" y="186" text-anchor="middle" font-size="11">${t}</text>`).join('')}
    <text x="277" y="205" text-anchor="middle" font-size="11.5">time (arbitrary units)</text><text x="50" y="10" font-size="11.5">${label}</text>`;
  const line = (pts, key, yMax, style) => `<path d="M${pts.map(p => `${fx(X(p.t), 1)} ${fx(170 - Math.min(p[key], yMax * 1.02) / yMax * 150, 1)}`).join('L')}" fill="none" ${style}/>`;
  const niceMax = v => { const s = [0.5, 1, 2, 2.5, 3, 4, 5, 8, 10, 20]; return s.find(x => x >= v * 1.08) ?? Math.ceil(v); };
  const drawGraphs = () => {
    const S = R.samples.slice(0, i + 1).map(s => ({ t: s.t, A: s.A / R.omega, B: s.B / R.omega }));
    const yC = niceMax(Math.max(...R.det.map(d => Math.max(d.A, d.B)), ...R.samples.map(s => Math.max(s.A, s.B) / R.omega)));
    const tick = v => [0, v / 2, v];
    const end = R.det.at(-1);
    $('m51c').innerHTML = axes(yC, 'concentration', tick(yC))
      + line(R.det, 'A', yC, 'stroke="currentColor" stroke-width="1" stroke-dasharray="1.5 3"') + line(R.det, 'B', yC, 'stroke="currentColor" stroke-width="1" stroke-dasharray="1.5 3"')
      + (S.length > 1 ? line(S, 'A', yC, 'stroke="var(--part)" stroke-width="2.2"') + line(S, 'B', yC, 'stroke="currentColor" stroke-width="2" stroke-dasharray="7 4"') : '')
      + `<text x="510" y="${fx(166 - end.A / yC * 150, 1)}" text-anchor="end" font-size="12" fill="var(--part)">[A]</text><text x="510" y="${fx(166 - end.B / yC * 150, 1)}" text-anchor="end" font-size="12">[B]</text>`
      + `<path d="M${X(R.settle)} 14V170" stroke="currentColor" stroke-dasharray="3 3" opacity="0.5"/><text x="${X(R.settle) + 4}" y="24" font-size="11">equilibrium (within 2 %)</text>`;
    const Rt = R.rate.slice(HALF, i + 1), yR = niceMax(Math.max(...R.detRate.map(d => Math.max(d.fwd, d.rev)), ...R.rate.slice(HALF).map(d => Math.max(d.fwd, d.rev))));
    $('m51g').innerHTML = axes(yR, 'rate (concentration per time unit)', tick(yR))
      + line(R.detRate, 'fwd', yR, 'stroke="currentColor" stroke-width="1" stroke-dasharray="1.5 3"') + line(R.detRate, 'rev', yR, 'stroke="currentColor" stroke-width="1" stroke-dasharray="1.5 3"')
      + (Rt.length > 1 ? line(Rt, 'fwd', yR, 'stroke="var(--part)" stroke-width="2.2"') + line(Rt, 'rev', yR, 'stroke="currentColor" stroke-width="2" stroke-dasharray="7 4"') : '')
      + `<text x="510" y="${fx(Math.max(20, 160 - R.detRate[1].fwd / yR * 150), 1)}" text-anchor="end" font-size="12" fill="var(--part)">forward</text><text x="510" y="${fx(Math.min(165, 182 - R.detRate.at(-1).rev / yR * 150), 1)}" text-anchor="end" font-size="12">reverse</text>`;
  };
  const words = () => {
    const s = R.samples[i], t = s.t, c = { A: s.A, B: s.B }, pair = SYSTEMS51[sys].id === '2A=B';
    // the ratio from the counts averaged over the last time unit, so that a small box's flicker does not swamp it
    const { f, r, ratio } = windowRatio(R.samples, i, R.omega, pair);
    const Ktxt = pair ? '[B] ÷ [A]²' : '[B] ÷ [A]';
    $('m51read').innerHTML = `t = ${fx(t, 1)}: ${c.A} A and ${c.B} B. In the last time unit: ${f} forward and ${r} reverse events.${tracked ? ` The ringed particle has changed ${flips} time${flips === 1 ? '' : 's'}.` : ''}`;
    const at = t >= R.settle;
    $('m51e').innerHTML = (t === 0 ? `Press Run, or step through it. K = ${m('k_\\text{f}')} ÷ ${m('k_\\text{r}')} = ${fx(R.K, 2)} for this step.`
      : at ? `At equilibrium: forward and reverse events now match on average (${f} and ${r} in the last time unit), so the counts only flicker. ${Ktxt}, averaged over the last time unit, ≈ ${Number.isFinite(ratio) ? fx(ratio, 2) : '–'}; K = ${fx(R.K, 2)}.${pair && SIZES[size] < 100 ? ' (In a box this small, chance makes the average differ from K a little: try a bigger box.)' : ''}`
        : `Still approaching: ${f > r ? 'forward events outnumber reverse events, so B is still building up' : f < r ? 'reverse events outnumber forward events, so A is building back up' : 'the two rates are close'}. ${Ktxt} (last time unit) = ${Number.isFinite(ratio) ? fx(ratio, 2) : '–'} is heading for K = ${fx(R.K, 2)}.`)
      + `<small>Equilibrium (from the rate equations): [A] = ${fx(R.eq.A, 3)}, [B] = ${fx(R.eq.B, 3)}${pair ? ` in concentration units; ${Ktxt} = ${fx(R.eq.B / R.eq.A ** 2, 2)}` : `; ${Ktxt} = ${fx(R.eq.B / R.eq.A, 2)}`}. The concentrations are constant at equilibrium, not equal.${tracked && at ? ' The ringed particle keeps changing even now: the equilibrium is dynamic.' : ''}</small>`;
  };
  const table = () => {
    const rows = [];
    for (let t = 0; t <= T_END + 1e-9; t += 1) {
      const j = Math.round(t / DT); if (j > i) break;
      const s = R.samples[j], prev = R.samples.slice(Math.max(1, j - WINDOW + 1), j + 1);
      rows.push([fx(t, 0), String(s.A), String(s.B), fx(s.A / R.omega, 3), fx(s.B / R.omega, 3), String(prev.reduce((a, x) => a + x.fwd, 0)), String(prev.reduce((a, x) => a + x.rev, 0))]);
    }
    putTable($('m51d'), dataTable('The numbers so far, once per time unit', ['t', 'A particles', 'B particles', '[A]', '[B]', 'Forward events (last unit)', 'Reverse events (last unit)'], rows));
  };
  const show = () => { drawBox(); drawGraphs(); words(); table(); };
  const setPlaying = p => { playing = p && i < R.samples.length - 1; $('m51go').textContent = playing ? 'Pause' : 'Run'; $('m51go').setAttribute('aria-pressed', String(playing)); if (playing) { last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); } };
  const reset = () => {
    $('m51fo').textContent = fx(kf, 1); $('m51ro').textContent = fx(kr, 1);
    R = run51({ system: SYSTEMS51[sys].id, kf, kr, N: SIZES[size], start, seed }); i = 0; build(); setPlaying(false); show();
  };
  let acc = 0, shown = 0;
  function tick(now) {
    if (!host.isConnected || !playing) return;
    const dtw = last ? Math.min(now - last, 100) : 16; last = now;
    acc += dtw / 1000 * 0.7;                                   // 0.7 time units per second
    advance(Math.floor(acc / DT));
    if (!still()) for (const p of parts) { p.x += p.vx; p.y += p.vy; if (p.x < 10 || p.x > 510) p.vx *= -1; if (p.y < 10 || p.y > 180) p.vy *= -1; p.x = Math.min(510, Math.max(10, p.x)); p.y = Math.min(180, Math.max(10, p.y)); }
    drawBox();
    if (i !== shown) { shown = i; drawGraphs(); words(); if (i % WINDOW === 0) table(); }
    if (i >= R.samples.length - 1) { setPlaying(false); show(); return; }
    raf = requestAnimationFrame(tick);
  }
  $('m51go').addEventListener('click', () => { if (i >= R.samples.length - 1) { acc = 0; reset(); } acc = i * DT; setPlaying(!playing); });
  $('m51step').addEventListener('click', () => { setPlaying(false); advance(i + Math.round(1 / DT)); acc = i * DT; show(); });
  $('m51end').addEventListener('click', () => { setPlaying(false); advance(R.samples.length - 1); acc = i * DT; show(); });
  $('m51new').addEventListener('click', () => { seed++; acc = 0; reset(); });
  $('m51follow').addEventListener('change', e => { follow = e.target.checked; tracked = follow ? parts[Math.floor(rnd() * parts.length)] : null; flips = 0; drawBox(); words(); });
  $('m51f').addEventListener('input', e => { kf = Number(e.target.value); acc = 0; reset(); });
  $('m51r').addEventListener('input', e => { kr = Number(e.target.value); acc = 0; reset(); });
  onChips(host, 'sy', k => { sys = k; acc = 0; reset(); });
  onChips(host, 'st', k => { start = k; acc = 0; reset(); });
  onChips(host, 'sz', k => { size = k; acc = 0; reset(); });
  reset();
}

/* ---------------------------------------------------------------- 5.2 Build K, then watch Q -------------------- */
export const R52 = ['so3', 'nh3', 'caco3', 'water-gas', 'nh3aq', 'fescn', 'pbi2', 'vapor'].map(id => reactionById[id]);
const PLACES = [['top', 'On top'], ['bottom', 'On the bottom'], ['out', 'Leave out']];
/** Starting concentrations (mol/L) for the Q panel: arbitrary, chosen so that every term is visible. */
const startValue = s => (s.phase === 'g' ? 0.100 : s.phase === 'aq' ? 0.0100 : 1);

function m52(host) {
  let k = 0, conc = [], solid = 1.0;
  const $ = shell(host, { label: 'equilibrium expressions', title: 'Build the expression, then test it',
    sub: 'For each species, choose where it goes and its power; check your expression. Then change the amounts and see how Q responds.',
    body: `${chips('rx', R52.map(r => `$${equationTeX(r)}$`), 0, 'Reaction')}
      <div id="m52rows" class="m52-rows"></div>
      <p class="m52-prev" id="m52prev" aria-live="polite"></p>
      <div class="gb-run"><button class="btn2" type="button" id="m52chk">Check my expression</button><button class="btn2 ghost" type="button" id="m52ans">Show the answer</button></div>
      <div id="m52fb" aria-live="polite"></div>
      <h3 class="m52-h">Q at any moment</h3>
      <div id="m52q"></div>
      <p class="margin" id="m52e" aria-live="polite"></p>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>Ideal behavior: concentrations stand in for activities (lesson 5.2, Going further), so Q is written without units.</li>
        <li>The amounts in the Q panel are any mixture at one moment, not necessarily an equilibrium; no equilibrium constant is claimed for these reactions.</li>
        <li>A pure solid or liquid has activity 1 (exactly at 1 bar, and so nearly at ordinary pressures that the difference is negligible), so its amount never changes Q, as long as some is present. Water as the solvent is treated the same way, a very good approximation in dilute solutions.</li></ul></details>` });
  const rx = () => R52[k];
  const choices = () => rx().species.map((_, i) => ({ place: host.querySelector(`#m52p${i}`).value, power: Number(host.querySelector(`#m52n${i}`).value) }));
  const preview = () => {
    const terms = choices().map((c, i) => ({ s: rx().species[i], place: c.place, power: Math.max(1, Math.min(6, Math.round(c.power) || 1)) })).filter(t => t.place !== 'out');
    $('m52prev').innerHTML = `Your expression: ${m(`K_\\text{c} = ${fractionTeX(rx(), 'c', terms)}`)}`;
  };
  const rows = () => {
    $('m52rows').innerHTML = rx().species.map((s, i) => `<div class="m52-row"><span class="m52-sp">${m(`\\ce{${Math.abs(s.nu) > 1 ? Math.abs(s.nu) + ' ' : ''}${s.ce}(${s.phase})}`)}</span>
      <label class="sr" for="m52p${i}">Place of ${esc(s.name)}</label><select id="m52p${i}">${PLACES.map(([v, t]) => `<option value="${v}"${v === 'out' ? ' selected' : ''}>${t}</option>`).join('')}</select>
      <label for="m52n${i}">power</label><input id="m52n${i}" type="number" min="1" max="6" step="1" value="1" inputmode="numeric"></div>`).join('');
    rx().species.forEach((_, i) => { host.querySelector(`#m52p${i}`).addEventListener('change', preview); host.querySelector(`#m52n${i}`).addEventListener('input', preview); });
    $('m52fb').innerHTML = ''; preview();
  };
  const qpanel = () => {
    const r = rx();
    if (conc.length !== r.species.length) conc = r.species.map(startValue);
    const unit = s => (s.phase === 'g' || s.phase === 'aq' ? 'mol/L' : '');
    const inQ = r.species.map((s, i) => [s, i]).filter(([s]) => inExpression(s)), solids = r.species.filter(s => !inExpression(s));
    $('m52q').innerHTML = `<div class="m52-qrows">${inQ.map(([s, i]) => `<div class="m52-qrow"><span>${m(termTeX(r, s, 'c', 1))} = <output id="m52v${i}">${sci(conc[i], 3)}</output> ${unit(s)}</span>
        <button class="btn2 ghost" type="button" data-x="${i}" data-f="0.5">Halve</button><button class="btn2 ghost" type="button" data-x="${i}" data-f="2">Double</button></div>`).join('')}
      ${solids.length ? `<div class="m52-qrow"><span>Amount of ${solids.map(s => esc(s.name)).join(' and ')}: <output id="m52s">${solid.toFixed(2)}</output> mol</span><button class="btn2 ghost" type="button" data-solid="0.5">Halve</button><button class="btn2 ghost" type="button" data-solid="2">Double</button></div>` : ''}</div>
      <p id="m52qv" class="m52-qv"></p>`;
    const update = note => {
      const Q = quotientOf(r, conc);
      $('m52qv').innerHTML = `${m(`Q_\\text{c} = ${fractionTeX(r, 'c')} = ${substTeX(r, conc)} = ${texNum(Q)}`)}`;
      $('m52e').innerHTML = note ?? 'Halve or double one amount at a time and watch the factor by which Q changes.';
    };
    host.querySelectorAll('[data-x]').forEach(b => b.addEventListener('click', () => {
      const i = Number(b.dataset.x), f = Number(b.dataset.f), s = r.species[i], before = quotientOf(r, conc);
      const next = conc[i] * f; if (next < 1e-6 || next > 100) { $('m52e').innerHTML = 'That would take the concentration outside the range this panel allows (10⁻⁶ to 100 mol/L).'; return; }
      conc[i] = next; host.querySelector(`#m52v${i}`).textContent = sci(conc[i], 3);
      const ratio = quotientOf(r, conc) / before, p = Math.abs(s.nu);
      update(`Q changed by a factor of ${sci(ratio, 3)}.<small>${esc(cap(s.name))} is ${s.nu > 0 ? 'on top' : 'on the bottom'} with power ${p}, so ${f > 1 ? 'doubling' : 'halving'} it ${s.nu > 0 === f > 1 ? 'multiplies' : 'divides'} Q by ${2 ** p}.</small>`);
    }));
    host.querySelectorAll('[data-solid]').forEach(b => b.addEventListener('click', () => {
      const next = solid * Number(b.dataset.solid); if (next < 0.01 || next > 100) { $('m52e').innerHTML = 'Keep some solid present: this panel allows 0.01 to 100 mol.'; return; }
      solid = next; $('m52s').textContent = solid.toFixed(2);
      update(`Q did not change.<small>${solids.map(s => esc(cap(reason(s)))).join('. ')}. Changing how much solid there is changes neither Q nor K, as long as some is present.</small>`);
    }));
    update();
  };
  $('m52chk').addEventListener('click', () => {
    const { verdicts, allRight } = checkBuilt(rx(), choices());
    $('m52fb').innerHTML = `<p class="${allRight ? 'm52-ok' : 'm52-no'}"><b>${allRight ? 'Right.' : 'Not yet.'}</b> ${allRight ? `${m(`K_\\text{c} = ${fractionTeX(rx())}`)}` : 'Look at the species marked below.'}</p><ul class="m52-list">${verdicts.map((v, i) => `<li>${v.ok ? '✓' : '✗'} <span class="sr">${v.ok ? 'correct' : 'needs changing'}:</span> ${m(`\\ce{${rx().species[i].ce}(${rx().species[i].phase})}`)}: ${esc(v.msg)}</li>`).join('')}</ul>`;
  });
  $('m52ans').addEventListener('click', () => {
    rx().species.forEach((s, i) => { host.querySelector(`#m52p${i}`).value = inExpression(s) ? (s.nu > 0 ? 'top' : 'bottom') : 'out'; host.querySelector(`#m52n${i}`).value = String(Math.abs(s.nu)); });
    preview();
    $('m52fb').innerHTML = `<p class="m52-ok"><b>The answer.</b> ${m(`K_\\text{c} = ${fractionTeX(rx())}`)}</p><ul class="m52-list">${rx().species.map(s => `<li>${m(`\\ce{${s.ce}(${s.phase})}`)}: ${esc(cap(reason(s)))}.</li>`).join('')}</ul>`;
  });
  onChips(host, 'rx', i => { k = i; conc = []; solid = 1; rows(); qpanel(); });
  rows(); qpanel();
}

/* ---------------------------------------------------------------- 5.3 K_c and K_p ------------------------------ */
export const R53 = ['n2o4', 'nh3', 'hi', 'so3', 'caco3', 'boudouard'].map(id => reactionById[id]);
/** A starting equilibrium mixture for each reaction, in mol/L (arbitrary values for the panel; no real K claimed). */
const START53 = { n2o4: [0.0150, 0.0100], nh3: [0.250, 0.150, 0.0360], hi: [0.0200, 0.0200, 0.140], so3: [0.0360, 0.0150, 0.184], caco3: [1, 1, 0.00500], boudouard: [1, 0.0400, 0.0200] };
const UNITS = ['atm', 'bar'];

/** The 5.3 factor texts: Kp ÷ Kc = (RT)^Δn, and the atm → bar factor for Kp, 1.01325^Δn. */
export const kpFactors = (RT, dn) => ({ rt: RT ** dn, bar: 1.01325 ** dn });

function m53(host) {
  let k = 0, u = 0, T = 500, conc = START53[R53[0].id].slice();
  const Kc = m('K_\\text{c}'), Kp = m('K_\\text{p}');
  const $ = shell(host, { label: 'Kc and Kp', title: 'One equilibrium, two constants',
    sub: 'Set an equilibrium mixture and a temperature. The model finds every partial pressure from P = [X]RT, then Kp two ways: straight from the pressures, and from Kc × (RT) raised to Δn.',
    body: `${chips('rx', R53.map(r => `$${equationTeX(r)}$`), 0, 'Reaction')}
      <p class="lab" aria-hidden="true">Pressure unit</p>${chips('un', UNITS, 0, 'Pressure unit')}
      <div class="ctrl" id="m53c"></div>
      <div id="m53t"></div>
      <div id="m53w" class="m53-w"></div>
      <p class="margin" id="m53e" aria-live="polite"></p>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>Ideal gases, so P = [X]RT exactly; at high pressures real gases deviate (lesson 4.16), and the model warns when a partial pressure passes 50 atm.</li>
        <li>The concentrations are taken to be an equilibrium mixture at the temperature shown. The model converts between two descriptions of that one mixture; it does not predict how K changes with temperature (lesson 5.9).</li>
        <li>Solids appear in the equation but not in ${Kc}, ${Kp} or Δn. R = 0.08206 L·atm/(mol·K) or 0.08314 L·bar/(mol·K), from the exact SI values.</li></ul></details>` });
  const rx = () => R53[k];
  const gasIdx = () => rx().species.map((s, i) => [s, i]).filter(([s]) => s.phase === 'g');
  const controls = () => {
    $('m53c').innerHTML = slider('m53T', 'Temperature', 250, 1500, 5, T) + gasIdx().map(([s, i]) => slider(`m53x${i}`, `[${s.ce.replace(/(\d)/g, d => '₀₁₂₃₄₅₆₇₈₉'[d])}] (log scale)`, -4, 0.5, 0.01, Math.log10(conc[i]).toFixed(2))).join('');
    $('m53T').addEventListener('input', e => { T = Number(e.target.value); draw(); });
    gasIdx().forEach(([, i]) => host.querySelector(`#m53x${i}`).addEventListener('input', e => { conc[i] = 10 ** Number(e.target.value); draw(); }));
  };
  const draw = () => {
    const r = rx(), unit = UNITS[u], c = compare(r, conc, T, unit), R = rFor(unit);
    $('m53To').textContent = `${T} K`;
    gasIdx().forEach(([, i]) => { host.querySelector(`#m53x${i}o`).textContent = `${sci(conc[i], 3)} M`; });
    putTable($('m53t'), dataTable(`Each gas: concentration and partial pressure (P = [X]RT, ${unit})`, ['Species', '[X] (mol/L)', `P (${unit})`], gasIdx().map(([s, i]) => [s.ce, sci(conc[i], 3), sci(c.P[i], 3)])).replace('<details class="gb-assume">', '<details class="gb-assume" open>'));
    const dnW = `${c.dn > 0 ? '+' : c.dn < 0 ? '−' : ''}${Math.abs(c.dn)}`;
    const gasSum = sgn => r.species.filter(s => s.phase === 'g' && Math.sign(s.nu) === sgn).reduce((a, s) => a + Math.abs(s.nu), 0);
    const solids = r.species.filter(s => s.phase !== 'g');
    $('m53w').innerHTML = `<p>${m(`K_\\text{c} = ${fractionTeX(r, 'c')} = `)} ${sci(c.Kc, 3)}</p>
      <p>${m(`K_\\text{p} = ${fractionTeX(r, 'p')} = `)} ${sci(c.KpDirect, 3)} <span class="m53-u">(from the pressures, in ${unit})</span></p>
      <p>${m(`\\Delta n = ${gasSum(1)} - ${gasSum(-1)} = `)}${dnW}${solids.length ? ` <span class="m53-u">(${solids.map(s => esc(s.name)).join(' and ')} not counted)</span>` : ''};  ${m(`RT = (${R.toFixed(5)})(${T}) = `)} ${sci(c.RT, 4)}</p>
      <p>${m(`K_\\text{c}(RT)^{\\Delta n} = `)} ${sci(c.Kc, 3)} × (${sci(c.RT, 4)})${c.dn === 1 ? '' : `<sup>${dnW}</sup>`} = ${sci(c.KpFromKc, 3)} <span class="m53-u">(the same, as the derivation promises)</span></p>`;
    const highP = c.P.some(p => p !== null && p * (unit === 'bar' ? 1 / 1.01325 : 1) > 50);
    $('m53e').innerHTML = (c.dn === 0 ? `Δn = 0: ${Kp} equals ${Kc} for this mixture, in atm or in bar, whatever the temperature it is at.`
      : `${Kp} ${c.dn > 0 ? 'is larger than' : 'is smaller than'} ${Kc} by the factor ${m('(RT)^{\\Delta n}')} = ${sci(kpFactors(c.RT, c.dn).rt, 3)}. Moving the temperature asks: if this same mixture were the equilibrium mixture at that temperature, what would ${Kp} be? (The real equilibrium mixture, and K itself, change with temperature: lesson 5.9.)`)
      + `<small>${highP ? 'A partial pressure is above 50 atm: real gases deviate noticeably from P = [X]RT there (lesson 4.16), so treat these values as the ideal-gas estimate. ' : ''}Switching between atm and bar changes ${Kp} by ${m('1.01325^{\\Delta n}')}${c.dn ? ` = ${sci(kpFactors(c.RT, c.dn).bar, 4)}` : ' = 1'}; ${Kc} does not change.</small>`;
  };
  onChips(host, 'rx', i => { k = i; conc = START53[R53[k].id].slice(); controls(); draw(); });
  onChips(host, 'un', i => { u = i; draw(); });
  controls(); draw();
}

export default { '5.1': m51, '5.2': m52, '5.3': m53 };
