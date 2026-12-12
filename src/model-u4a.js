// Working models for Part 4, gases. 4.11: the gas box. The physics is in gasbox.js and is tested on its own.
import { esc, sci, shell, slider, chips, onChips, dataTable, putTable, SVGT, still } from './model-kit.js';
import { createGas, step, pressureOf, averager, idealP, moles, setTemperature, setVolume, setDots, HEIGHT, DEPTH, MOL_PER_DOT, R_LATM, LIMITS } from './gasbox.js';
import { solveGas, FIND, NEEDS, P_UNITS, V_UNITS } from './gaslaw.js';
import { readNumber, rich } from './ui.js';
import { REACTIONS, species, equation, bridge, volumeRatio, kindsFor, KINDS } from './stoich.js';
import { mix, collect } from './mixtures.js';
import * as KMT from './kmt.js';
import * as RGAS from './realgas.js';

const DT = 2e-5;                 // s of simulated time per step at normal speed
const START = { dots: 100, T: 300, V: 5.00 };
const MODES = [['P–V', 'Boyle: P against V'], ['P–T', 'Gay-Lussac: P against T'], ['V–T', 'Charles: V against T'], ['V–n', 'Avogadro: V against n']];
const f3 = x => sci(x, 3);
/** An average and its uncertainty to the same decimal place: the uncertainty to one significant figure. */
export const pm = (m, se) => { const d = Math.min(5, Math.max(0, -Math.floor(Math.log10(se)))); return `${m.toFixed(d)} ± ${se.toFixed(d)}`; };
const nice = x => { const e = 10 ** Math.floor(Math.log10(x)); return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map(k => k * e).find(v => v >= x); };

/* 4.11 The gas box: atoms in a box with a piston. Pressure is measured from wall hits and compared with nRT/V. */
/** The 4.11 comparison of the measured average m (± se) with nRT/V = P: agreement, and the % difference shown. */
export function compare411(m, P, se) {
  return { agree: Math.abs(m - P) <= se, pct: Math.abs(m - P) / P * 100 };
}
/** The ideal-gas line drawn on the 4.11 graph for each mode (P–V, P–T, V–T, V–n) at the values held constant. */
export function idealLine(mode, n, T, V, heldP) {
  return [v => n * R_LATM * T / v, t => n * R_LATM * t / V, t => n * R_LATM * t / heldP, nn => nn * R_LATM * T / heldP][mode];
}

function m411(host) {
  let g = createGas({ ...START, seed: 1 }), avg = averager(), hold = 'v', heldP = idealP(g), mode = 0, points = [[], [], [], []];
  let playing = !still(), speed = 1, inst = NaN, frame = 0, dirty = true, visible = true, hits = [];
  const $ = shell(host, { label: 'gas pressure, volume, temperature and amount', title: 'The gas box',
    sub: 'Argon atoms bounce around a box closed by a piston. Their hits on the walls make the pressure. Change T, V or the amount of gas, and compare the measured pressure with P = nRT/V.',
    body: `<div class="gb-run"><button class="btn2" type="button" id="gbPlay" aria-pressed="true">Pause</button><button class="btn2 ghost" type="button" id="gbReset">Reset</button>
        <label>Speed <select id="gbSpeed"><option value="0.25">¼ ×</option><option value="0.5">½ ×</option><option value="1" selected>1 ×</option><option value="2">2 ×</option></select></label></div>
      <div class="gb-grid">
        <figure class="gb-box"><canvas id="gbC" width="300" height="236" role="img" aria-label="Side view of the gas box"></canvas>
          <figcaption>Side view. Each dot stands for ${MOL_PER_DOT.toFixed(4)} mol of argon, about 1.2 × 10²¹ atoms, so 100 dots stand for 0.200 mol. The atoms move in three dimensions; the ${(DEPTH * 100).toFixed(1)} cm depth is flattened in this picture.</figcaption></figure>
        <div class="gb-read">
          <div class="gb-p inst"><span class="lab">Instantaneous pressure</span><b id="gbPi">–</b><div class="gb-bar" aria-hidden="true"><i id="gbPiBar"></i><s id="gbPtMark"></s></div><small id="gbPiN"></small></div>
          <div class="gb-p"><span class="lab">Time-averaged pressure</span><b id="gbPa">–</b><small id="gbPaN"></small></div>
          <div class="gb-p"><span class="lab">Ideal-gas prediction, P = nRT/V</span><b id="gbPt">–</b><small id="gbPtEq"></small></div>
          <p class="gb-cmp" id="gbCmp"></p>
        </div>
      </div>
      <div class="ctrl">${slider('gbT', 'Temperature', LIMITS.T[0], LIMITS.T[1], 10, START.T)}${slider('gbV', 'Volume', LIMITS.V[0], LIMITS.V[1], 0.25, START.V)}${slider('gbN', 'Amount of gas', LIMITS.dots[0], LIMITS.dots[1], 10, START.dots)}</div>
      <p class="gs-warn" id="gbWarn" hidden></p>
      <div class="pick"><label>Piston <select id="gbHold"><option value="v">fixed: you set the volume</option><option value="p">free: the pressure stays the same</option></select></label></div>
      <div class="gb-graph"><p class="lab">Graph</p>${chips('gm', MODES.map(m => m[1]), 0, 'Which gas law to graph')}
        <svg viewBox="0 0 420 250" role="img" aria-labelledby="gbGt"><title id="gbGt">Graph</title><g id="gbG" ${SVGT}></g></svg>
        <p class="gb-key"><span class="ln"></span> ideal-gas relation at the values held constant <span class="pt"></span> recorded <span class="now"></span> now</p>
        <p class="gb-acts"><button class="btn2" type="button" id="gbRec">Record this point</button> <button class="btn2 ghost" type="button" id="gbClr">Clear points</button></p>
        <p class="gb-note" id="gbNote"></p><div id="gbTab"></div></div>
      <p class="sr" aria-live="polite" id="gbStatus"></p>
      <details class="gb-assume"><summary>What this model assumes, and where it stops being true</summary><ul>
        <li><b>The model does not simulate collisions between atoms.</b> Atoms are points that never attract each other; they bounce off the walls without losing energy and pass straight through each other. Real atoms have size, attract weakly and collide constantly; lesson 4.16 shows when that matters.</li>
        <li><b>The motion is three-dimensional; the picture is not.</b> Every atom moves in x, y and z inside a box ${(HEIGHT * 100).toFixed(1)} cm tall and ${(DEPTH * 100).toFixed(1)} cm deep. You see a side view, so hits on the front and back walls count toward the pressure but are not drawn.</li>
        <li><b>Each dot stands for an enormous number of atoms.</b> A dot carries the mass of ${MOL_PER_DOT.toFixed(4)} mol of argon (about 1.2 × 10²¹ atoms) and moves at a real speed for argon in a box of real size, so the momentum it delivers to the walls is what all those atoms would deliver. This scaling is chosen so the model reproduces ideal-gas behavior: its expected pressure is exactly nRT/V. With only 20 to 200 dots the pressure jumps from moment to moment; a real sample of about 10²³ atoms makes about 10²¹ times as many hits, so its pressure looks perfectly steady.</li>
        <li><b>Temperature is imposed, which is a simplification.</b> Changing T rescales every speed at once so the kinetic energy is exactly ${rich('$\\tfrac{3}{2}nRT$')}, shared equally among x, y and z. In a real gas, heat flow and collisions do this over time; the model skips that process, so it is not a full physical description of heating. Moving the piston changes V without changing T.</li>
        <li><b>A free piston jumps to its new place.</b> With a free piston, the model moves it straight to the volume where nRT/V equals the held pressure. The measured pressure then checks that the gas really is at that pressure.</li>
        <li><b>Slow motion.</b> At 1 × speed each frame is 20 μs of simulated time, so time runs about 800 times slower than real. Real argon atoms at room temperature move at about 400 m/s.</li>
        <li><b>The ± is a cautious bound, not a standard error.</b> It comes from comparing ten equal stretches of the run (batch means). In 1600 independent test runs, covering 20 to 200 dots, 150 to 1000 K, 2 to 9 L and runs of 1 to 40 ms of simulated time, the true value nRT/V lay inside it about 99% of the time, and the typical error was about a third of it. That is an empirical result for those conditions, not a statistical guarantee: outside them, or for very short runs, it may hold less often. The error bars on the graph show the same bound.</li>
      </ul></details>` });
  const canvas = $('gbC'), ctx = canvas.getContext('2d');

  // ---- readouts ----
  const status = text => { clearTimeout(status.t); status.t = setTimeout(() => { $('gbStatus').textContent = text; }, 600); };
  const describe = () => `${g.x.length} dots, ${moles(g).toFixed(3)} mol, at ${g.T} K in ${g.V.toFixed(2)} L. The ideal-gas prediction is ${f3(idealP(g))} atm.${hold === 'p' ? ' The piston is free, holding the pressure.' : ''}`;
  function readouts() {
    const P = idealP(g);
    $('gbPt').textContent = `${P.toFixed(4)} atm`;
    $('gbPtEq').textContent = `= (${moles(g).toFixed(3)} mol)(${R_LATM.toFixed(5)} L·atm/(mol·K))(${g.T} K) ÷ (${g.V.toFixed(2)} L)`;
    const m = avg.mean, ready = avg.time >= 1e-3, se = ready ? avg.se : NaN;   // the ± was validated for runs of 1 ms or more
    $('gbPa').textContent = Number.isFinite(m) ? (Number.isFinite(se) && se > 0 ? `${pm(m, se)} atm` : `${f3(m)} atm`) : '–';
    $('gbPaN').textContent = !avg.n && playing ? 'measuring… the average starts with the next hits' : avg.n ? `averaged over ${(avg.time * 1000).toFixed(1)} ms of simulated time since your last change. The ± is a cautious bound: in tests of this model it held about 99% of the time (an empirical figure, not a guarantee).` : 'press Play to start measuring';
    $('gbCmp').textContent = !Number.isFinite(se) ? 'Averaging… the uncertainty and the comparison appear after 1 ms of simulated time, the shortest run they were tested on.'
      : compare411(m, P, se).agree ? `Measured and predicted agree to within the uncertainty (difference ${sci(compare411(m, P, se).pct, 1)}%). What is left is statistical fluctuation, and it shrinks the longer the run goes.`
      : `Still settling: the average differs from nRT/V by more than its uncertainty (${sci(compare411(m, P, se).pct, 2)}%). Keep it running.`;
    $('gbRec').disabled = !(avg.time >= 1e-3);
    $('gbTo').textContent = `${g.T} K (${Math.round(g.T - 273.15)} °C)`;
    $('gbVo').textContent = `${g.V.toFixed(2)} L`;
    $('gbNo').textContent = `${g.x.length} dots = ${moles(g).toFixed(3)} mol`;
    canvas.setAttribute('aria-label', `Side view of the gas box: ${g.x.length} dots moving in a box ${(g.Lx * 100).toFixed(1)} cm wide.`);
    graph();
  }
  function instant() {
    const P = idealP(g), top = 2.5 * P;
    $('gbPi').textContent = Number.isFinite(inst) ? `${f3(inst)} atm` : '–';
    $('gbPiN').textContent = `over the last ${(DT * speed * 1e6).toFixed(0)} μs: it jumps with every hit`;
    $('gbPiBar').style.width = `${Math.min(100, (inst || 0) / top * 100)}%`;
    $('gbPtMark').style.left = `${P / top * 100}%`;
  }

  // ---- the box ----
  const css = n => getComputedStyle(host).getPropertyValue(n).trim();
  function draw() {
    const dpr = window.devicePixelRatio || 1, W = 300, H = 236, x0 = 18, y0 = 14, S = 1000;   // 1000 px per meter
    if (canvas.width !== W * dpr) { canvas.width = W * dpr; canvas.height = H * dpr; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const ink = css('--ink'), part = css('--part'), bad = css('--bad'), line = css('--line'), L = g.Lx * S, B = y0 + HEIGHT * S;
    ctx.fillStyle = `color-mix(in srgb, ${part} 6%, transparent)`; ctx.fillRect(x0, y0, L, HEIGHT * S);
    ctx.strokeStyle = ink; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x0 + L, y0); ctx.lineTo(x0, y0); ctx.lineTo(x0, B); ctx.lineTo(x0 + L, B); ctx.stroke();
    ctx.fillStyle = ink; ctx.fillRect(x0 + L, y0 - 4, 7, HEIGHT * S + 8); ctx.fillRect(x0 + L + 7, y0 + HEIGHT * S / 2 - 3, W - x0 - L - 7, 6);   // piston and rod
    ctx.fillStyle = part;
    for (let i = 0; i < g.x.length; i++) { ctx.beginPath(); ctx.arc(x0 + g.x[i] * S, B - g.y[i] * S, 2.6, 0, 7); ctx.fill(); }
    ctx.strokeStyle = bad; ctx.lineWidth = 2;
    hits = hits.filter(h => ++h.age < 9);
    for (const h of hits) {
      ctx.globalAlpha = 1 - h.age / 9; ctx.beginPath();
      if (h.w === 'x') { const X = x0 + (h.s ? L : 0), Y = B - h.p * S; ctx.moveTo(X - 5, Y); ctx.lineTo(X + 5, Y); }
      else { const X = x0 + h.p * S, Y = h.s ? y0 : B; ctx.moveTo(X, Y - 5); ctx.lineTo(X, Y + 5); }
      ctx.stroke();
    }
    ctx.globalAlpha = 1; ctx.fillStyle = css('--ink-2'); ctx.font = '12px Source Serif 4, Georgia, serif';
    ctx.fillText(`${(g.Lx * 100).toFixed(1)} cm wide × ${(HEIGHT * 100).toFixed(1)} cm tall × ${(DEPTH * 100).toFixed(1)} cm deep`, x0, H - 4);
    if (!playing) { ctx.fillStyle = line; ctx.fillText('paused', x0 + 4, y0 + 14); }
  }

  // ---- the graph ----
  function graph() {
    const P = idealP(g), n = moles(g), X0 = 62, X1 = 404, Y0 = 200, Y1 = 12;
    const [xmax, ymax, xlab, ylab] = [
      [10, nice(1.15 * Math.max(P * g.V / LIMITS.V[0], ...points[0].map(p => p.y + p.e))), 'volume, V (L)', 'pressure, P (atm)'],
      [1000, nice(1.15 * Math.max(P / g.T * 1000, ...points[1].map(p => p.y + p.e))), 'temperature, T (K)', 'pressure, P (atm)'],
      [1000, 10, 'temperature, T (K)', 'volume, V (L)'],
      [0.4, 10, 'amount of gas, n (mol)', 'volume, V (L)']][mode];
    const X = v => X0 + v / xmax * (X1 - X0), Yraw = v => Y0 - v / ymax * (Y0 - Y1), Y = v => Yraw(Math.min(v, ymax * 1.05));
    let s = `<clipPath id="gbClip"><rect x="${X0}" y="${Y1 - 4}" width="${X1 - X0 + 4}" height="${Y0 - Y1 + 4}"/></clipPath><path d="M${X0} ${Y1}V${Y0}H${X1}" fill="none" stroke="currentColor" stroke-width="1.3"/>`;
    for (let k = 0; k <= 5; k++) { const vx = xmax * k / 5, vy = ymax * k / 5;
      s += `<path d="M${X(vx)} ${Y0}v5M${X0} ${Y(vy)}h-5" stroke="currentColor"/><text x="${X(vx)}" y="${Y0 + 19}" text-anchor="middle" font-size="14">${+vx.toPrecision(3)}</text><text x="${X0 - 8}" y="${Y(vy) + 5}" text-anchor="end" font-size="14">${+vy.toPrecision(3)}</text>`; }
    s += `<text x="${(X0 + X1) / 2}" y="${Y0 + 42}" text-anchor="middle" font-size="15">${xlab}</text><text transform="translate(17 ${(Y0 + Y1) / 2}) rotate(-90)" text-anchor="middle" font-size="15">${ylab}</text>`;
    // the ideal relation at the current values of the variables held constant
    const curve = (fn, a, b, dash) => { let d = ''; for (let k = 0; k <= 60; k++) { const v = a + (b - a) * k / 60; d += `${k ? 'L' : 'M'}${X(v).toFixed(1)} ${Yraw(Math.min(fn(v), ymax * 3)).toFixed(1)}`; } return `<path clip-path="url(#gbClip)" d="${d}" fill="none" stroke="var(--part)" stroke-width="2"${dash ? ' stroke-dasharray="5 4" opacity="0.7"' : ''}/>`; };
    const ideal = idealLine(mode, n, g.T, g.V, heldP);
    const [a, b] = [[LIMITS.V[0], LIMITS.V[1]], [LIMITS.T[0], LIMITS.T[1]], [LIMITS.T[0], LIMITS.T[1]], [LIMITS.dots[0] * MOL_PER_DOT, LIMITS.dots[1] * MOL_PER_DOT]][mode];
    s += curve(ideal, a, b);
    if (mode === 1 || mode === 2 || mode === 3) s += curve(ideal, 0, a, true);   // extend back to zero
    if (mode === 1 || mode === 2) s += `<text x="${X0 + 6}" y="${Y0 - 8}" font-size="13.5" font-style="italic">0 K = −273.15 °C</text>`;
    for (const p of points[mode]) s += `<path d="M${X(p.x)} ${Y(p.y + p.e)}V${Y(Math.max(0, p.y - p.e))}" stroke="currentColor"/><circle cx="${X(p.x)}" cy="${Y(p.y)}" r="4.5" fill="currentColor"/>`;
    const here = [[g.V, avg.mean], [g.T, avg.mean], [g.T, g.V], [n, g.V]][mode];
    if (Number.isFinite(here[1])) s += `<circle cx="${X(here[0])}" cy="${Y(here[1])}" r="6" fill="none" stroke="var(--bad)" stroke-width="2"/>`;
    $('gbG').innerHTML = s;
    $('gbGt').textContent = `${MODES[mode][1]}: the line is the ideal-gas relation; ${points[mode].length} recorded point${points[mode].length === 1 ? '' : 's'}.`;
    const [hx, hy] = [['V (L)', 'Measured P (atm)'], ['T (K)', 'Measured P (atm)'], ['T (K)', 'V (L)'], ['n (mol)', 'V (L)']][mode];
    putTable($('gbTab'), points[mode].length ? dataTable(`Your recorded points (${points[mode].length}) and the ideal-gas line`, ['Point', hx, hy, ...(mode < 2 ? ['±'] : []), `Ideal line at this ${hx.split(' ')[0]}`],
      points[mode].map((p, i) => [String(i + 1), mode === 3 ? p.x.toFixed(3) : mode === 0 ? p.x.toFixed(2) : String(p.x), mode < 2 ? f3(p.y) : p.y.toFixed(2), ...(mode < 2 ? [f3(p.e)] : []), mode < 2 ? f3(ideal(p.x)) : ideal(p.x).toFixed(2)])) : '');
    const wantFree = mode >= 2;
    $('gbNote').textContent = wantFree && hold === 'v' ? 'Charles’s and Avogadro’s laws hold the pressure constant: choose a free piston, then change T or the amount of gas.'
      : !wantFree && hold === 'p' ? 'Boyle’s and Gay-Lussac’s laws need a fixed piston: choose a fixed piston.'
      : ['Change the volume, let the average settle, and record. Halve V and P doubles: PV stays the same.', 'Change the temperature, let the average settle, and record. Doubling T in kelvin doubles P.',
        'Change the temperature: the free piston moves to keep P the same. V is proportional to T in kelvin, so the line points to 0 K.', 'Change the amount of gas: the free piston moves. At the same T and P, V is proportional to n.'][mode];
  }

  // ---- controls ----
  let warn = '';
  const changed = () => { avg.reset(); inst = NaN; dirty = true; readouts(); instant(); $('gbWarn').textContent = warn; $('gbWarn').hidden = !warn; status(`${describe()}${warn ? ' ' + warn : ''}`); };
  const freeVolume = () => {   // with a free piston, the volume where nRT/V equals the held pressure
    const V = moles(g) * R_LATM * g.T / heldP, c = Math.min(LIMITS.V[1], Math.max(LIMITS.V[0], V));
    setVolume(g, c); $('gbV').value = c;
    warn = c !== V ? `The piston reached the end of the cylinder at ${c.toFixed(2)} L, so the pressure can no longer stay at ${f3(heldP)} atm.` : '';
  };
  $('gbT').addEventListener('input', e => { setTemperature(g, Number(e.target.value)); if (hold === 'p') freeVolume(); changed(); });
  $('gbV').addEventListener('input', e => { setVolume(g, Number(e.target.value)); warn = ''; changed(); });
  $('gbN').addEventListener('input', e => { setDots(g, Number(e.target.value)); if (hold === 'p') freeVolume(); changed(); });
  $('gbHold').addEventListener('change', e => { hold = e.target.value; heldP = idealP(g); $('gbV').disabled = hold === 'p'; warn = ''; changed(); });
  $('gbSpeed').addEventListener('change', e => { speed = Number(e.target.value); changed(); });
  const setPlaying = on => { playing = on; $('gbPlay').textContent = on ? 'Pause' : 'Play'; $('gbPlay').setAttribute('aria-pressed', String(on)); dirty = true; };
  $('gbPlay').addEventListener('click', () => setPlaying(!playing));
  $('gbReset').addEventListener('click', () => {
    g = createGas({ ...START, seed: 1 }); hold = 'v'; heldP = idealP(g); points = [[], [], [], []]; hits = [];
    $('gbT').value = START.T; $('gbV').value = START.V; $('gbN').value = START.dots; $('gbHold').value = 'v'; $('gbV').disabled = false;
    setPlaying(!still()); changed();
  });
  onChips(host, 'gm', i => { mode = i; graph(); });
  $('gbRec').addEventListener('click', () => {
    const m = avg.mean, e = avg.se;   // error bar = the cautious bound shown in the readout
    points[mode].push([{ x: g.V, y: m, e }, { x: g.T, y: m, e }, { x: g.T, y: g.V, e: 0 }, { x: moles(g), y: g.V, e: 0 }][mode]);
    graph(); status(`Recorded: ${[`V = ${g.V.toFixed(2)} L, P = ${f3(m)} atm`, `T = ${g.T} K, P = ${f3(m)} atm`, `T = ${g.T} K, V = ${g.V.toFixed(2)} L, with the measured P = ${f3(m)} atm`, `n = ${moles(g).toFixed(3)} mol, V = ${g.V.toFixed(2)} L, with the measured P = ${f3(m)} atm`][mode]}.`);
  });
  $('gbClr').addEventListener('click', () => { points[mode] = []; graph(); });

  // ---- the loop: runs only while the model is on the page and on screen ----
  // Runs only while some part of the model is on screen. Checked directly every few frames (an IntersectionObserver can stay silent in a background page).
  // The whole model counts, not just the box: a student may be looking at the graph or the controls.
  const onScreen = () => { const r = host.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; };
  let checks = 0;
  // Off screen, or paused with nothing to redraw, the loop wakes only a few times a second instead of every frame.
  const next = () => (visible && (playing || dirty) ? requestAnimationFrame(tick) : setTimeout(tick, visible ? 120 : 300));
  function tick() {
    if (!host.isConnected) return;
    if (!visible || checks++ % 10 === 0) { const was = visible; visible = onScreen(); if (visible && !was) dirty = true; }
    if (playing && visible) {
      const dt = DT * speed, h = [];
      inst = pressureOf(g, step(g, dt, h), dt); avg.add(inst, dt);
      for (const [w, sd, i] of h) if (w !== 'z') hits.push({ w, s: sd, p: w === 'x' ? g.y[i] : g.x[i], age: 0 });
      frame++; dirty = true;
      if (frame % 4 === 0) instant();
      if (frame % 15 === 0) readouts();
    }
    if (dirty && visible) { draw(); dirty = false; }
    next();
  }
  setPlaying(playing); readouts(); instant(); requestAnimationFrame(tick);
  if (!playing) $('gbStatus').textContent = 'The motion is paused because your device asks for reduced motion. Press Play to run it.';
}

/* 4.12 The ideal gas law: solve PV = nRT for any variable, then test the answer in the same gas box as 4.11. */
const FIELDS = {
  P: ['Pressure, P', Object.keys(P_UNITS)], V: ['Volume, V', Object.keys(V_UNITS)], n: ['Amount, n', ['mol']],
  T: ['Temperature, T', ['°C', 'K']], m: ['Mass, m', ['g']], M: ['Molar mass, M', ['g/mol']],
};
const START412 = { P: ['1.00', 'atm'], V: ['5.00', 'L'], n: ['0.200', 'mol'], T: ['25.0', '°C'], m: ['1.25', 'g'], M: ['44.01', 'g/mol'] };
const OUT = { P: Object.keys(P_UNITS), V: ['L', 'mL'], T: ['K', '°C'] };
/** The full gas state in atm, L, mol and K, from the solved quantity f (result r) and the given { text, unit } fields. */
export function gasState(f, given, r) {
  const pu = f === 'P' ? r.unit : given.P?.unit, atm = x => x * P_UNITS[pu];
  const num = k => readNumber(given[k]?.text ?? '');
  const st = { P: f === 'P' ? atm(r.value) : given.P && atm(num('P')), T: null, V: null, n: null };
  st.T = f === 'T' ? (r.unit === 'K' ? r.value : r.value + 273.15) : given.T && (given.T.unit === '°C' ? num('T') + 273.15 : num('T'));
  st.V = f === 'V' ? r.value * V_UNITS[r.unit] : given.V && num('V') * V_UNITS[given.V.unit];
  st.n = f === 'n' ? r.value : given.n ? num('n') : null;
  return st;
}
/** Whether a gas state lies inside the 4.11 box's slider ranges. */
export const boxFits = st => st.V >= LIMITS.V[0] && st.V <= LIMITS.V[1] && st.T >= LIMITS.T[0] && st.T <= LIMITS.T[1] && st.n >= LIMITS.dots[0] * MOL_PER_DOT && st.n <= LIMITS.dots[1] * MOL_PER_DOT;
/** The box's amount and temperature slider settings for a gas state (the sliders move in steps of 10). */
export const boxSettings = st => ({ dots: Math.round(st.n / MOL_PER_DOT / 10) * 10, T: Math.round(st.T / 10) * 10 });

function m412(host) {
  host.innerHTML = `<section class="model gs" aria-label="Working model: solve the ideal gas law"><h2>Solve PV = nRT for any variable</h2>
      <p class="sub">Choose what to find, enter the other quantities with their units, and press Solve. The working shows the rearranged equation, the R that matches your units, the substitution and a check of the units.</p>
      <div class="pick"><label>Find <select id="gsFind">${Object.entries(FIND).map(([k, v]) => `<option value="${k}"${k === 'V' ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
        <label id="gsOutL">answer in <select id="gsOut"></select></label></div>
      <div class="gs-fields">${Object.entries(FIELDS).map(([k, [lab, units]]) => `<div class="gs-f" data-f="${k}"><label for="gs${k}">${lab}</label><input id="gs${k}" inputmode="decimal" autocomplete="off" value="${START412[k][0]}"><select id="gs${k}u" aria-label="${lab} unit">${units.map(u => `<option${u === START412[k][1] ? ' selected' : ''}>${u}</option>`).join('')}</select></div>`).join('')}</div>
      <p><button class="btn2" type="button" id="gsGo">Solve</button></p>
      <div id="gsOutBox" aria-live="polite"></div>
    </section><div id="gsBox"></div>`;
  const $ = id => host.querySelector('#' + id);
  m411($('gsBox'));   // the same gas box as lesson 4.11
  const box = id => host.querySelector('#gsBox #' + id);
  const fields = () => { const f = $('gsFind').value; host.querySelectorAll('[data-f]').forEach(d => { d.hidden = !NEEDS[f].includes(d.dataset.f); });
    $('gsOutL').hidden = !OUT[f]; $('gsOut').innerHTML = (OUT[f] ?? []).map(u => `<option>${u}</option>`).join(''); };
  const val = k => ({ text: $('gs' + k).value, unit: $('gs' + k + 'u').value });
  function solve() {
    const f = $('gsFind').value, given = Object.fromEntries(NEEDS[f].map(k => [k, val(k)])), r = solveGas(f, given, OUT[f] ? $('gsOut').value : undefined);
    if (!r.ok) { $('gsOutBox').innerHTML = `<div class="gs-err" role="alert"><b>Cannot solve yet.</b><ul>${r.errors.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>`; return; }
    // the full state, in L, K and mol, for loading into the box and for "change one variable"
    const st = gasState(f, given, r);
    const core = ['P', 'V', 'n', 'T'].includes(f) && [st.P, st.V, st.n, st.T].every(Number.isFinite);
    const what = core ? `<h3 class="gs-h">Change one variable: the conditions matter</h3><div class="scroll"><table class="gs-what"><thead><tr><th>Change</th><th>Rigid container (fixed V)</th><th>Movable piston (fixed P)</th></tr></thead><tbody>
        <tr><th scope="row">Double T in kelvin (${Math.round(st.T)} → ${Math.round(2 * st.T)} K)</th><td>P doubles: ${sci(st.P, 3)} → ${sci(2 * st.P, 3)} atm</td><td>V doubles: ${sci(st.V, 3)} → ${sci(2 * st.V, 3)} L</td></tr>
        <tr><th scope="row">Double n (add as much gas again)</th><td>P doubles: ${sci(2 * st.P, 3)} atm</td><td>V doubles: ${sci(2 * st.V, 3)} L</td></tr>
        <tr><th scope="row">Halve the volume</th><td>Not possible: V is fixed</td><td>Only if the outside pressure doubles: P becomes ${sci(2 * st.P, 3)} atm (Boyle)</td></tr></tbody></table></div>
        <p class="gs-note">Whatever is not held constant must respond. In a rigid container a temperature change shows up as a pressure change; with a movable piston it shows up as a volume change.</p>` : '';
    const fits = core && boxFits(st);
    $('gsOutBox').innerHTML = `<div class="gs-res"><ol class="steps">${r.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
        <p class="ans">${esc(r.text)}</p><p class="gs-mean"><b>What it means.</b> ${esc(r.meaning)}</p>
        ${r.warnings.length ? `<p class="gs-warn"><b>Check:</b> ${r.warnings.map(esc).join(' ')}</p>` : ''}${what}
        ${core ? `<p class="gs-load"><button class="btn2 ghost" type="button" id="gsLoad"${fits ? '' : ' disabled'}>Load into the gas box</button> <span class="gs-note">${fits ? 'The box will use a fixed piston at this volume, so you can measure the pressure and compare it with the calculation.' : `The box covers ${LIMITS.V[0]}–${LIMITS.V[1]} L, ${LIMITS.T[0]}–${LIMITS.T[1]} K and ${(LIMITS.dots[0] * MOL_PER_DOT).toFixed(2)}–${(LIMITS.dots[1] * MOL_PER_DOT).toFixed(2)} mol; these values are outside it. The calculation still stands.`}</span></p>` : ''}</div>`;
    $('gsLoad')?.addEventListener('click', () => {
      const { dots, T: boxT } = boxSettings(st), set = (id, v, ev = 'input') => { const e = box(id); e.value = v; e.dispatchEvent(new Event(ev)); };
      set('gbHold', 'v', 'change'); set('gbN', dots); set('gbT', boxT); set('gbV', st.V);
      // the sliders move in steps: report every value the box had to round
      const used = { V: Number(box('gbV').value), T: Number(box('gbT').value), n: Number(box('gbN').value) * MOL_PER_DOT };
      const rounded = [Math.abs(used.V - st.V) > 1e-6 && `V = ${used.V.toFixed(2)} L (not ${st.V.toFixed(3)})`, Math.abs(used.T - st.T) > 1e-6 && `T = ${used.T} K (not ${sci(st.T, 4)})`, Math.abs(used.n - st.n) > 1e-9 && `n = ${used.n.toFixed(3)} mol (not ${sci(st.n, 3)})`].filter(Boolean);
      host.querySelector('.gs-load .gs-note').textContent = `Loaded with a fixed piston.${rounded.length ? ` The box's sliders move in steps, so it uses ${rounded.join(', ')}; compare its measurement with its own nRT/V.` : ' It uses exactly these values.'} Press Play in the box if it is paused.`;
      box('gbC').scrollIntoView({ block: 'nearest' });
    });
  }
  $('gsFind').addEventListener('change', () => { fields(); $('gsOutBox').innerHTML = ''; });
  $('gsGo').addEventListener('click', solve);
  host.querySelectorAll('.gs-f input').forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') solve(); }));
  fields(); solve();
}

/* 4.13 Gas stoichiometry: lesson 1.6's mole bridge, with piers for gases and solutions as well as masses. */
const KIND_SHORT = { mass: 'mass', gas: 'gas volume', solution: 'solution', moles: 'moles' };
function m413(host) {
  let rx = 0;
  const $ = shell(host, { label: 'the mole bridge with gases and solutions', title: 'The mole bridge, now with gases and solutions',
    sub: 'Pick a reaction, what you start with and what you want. Every route crosses the same bridge: into moles, across the mole ratio, and out again.',
    body: `${chips('rx', REACTIONS.map(r => r.name), 0, 'Reaction')}
      <p class="sb-eq" id="sbEq"></p>
      <div class="sb-ends">
        <fieldset class="sb-end"><legend>Start with</legend><label>Substance <select id="sbAs"></select></label><label>Measured as <select id="sbAk"></select></label>
          <div class="sb-in" id="sbAin"></div></fieldset>
        <fieldset class="sb-end"><legend>Find</legend><label>Substance <select id="sbBs"></select></label><label>As <select id="sbBk"></select></label>
          <div class="sb-in" id="sbBin"></div></fieldset>
      </div>
      <div class="scroll fig-scroll"><svg viewBox="0 0 520 200" role="img" aria-labelledby="sbT"><title id="sbT">A bridge of four piers: the given quantity, moles given, moles wanted, the wanted quantity</title><g id="sbG" ${SVGT}></g></svg></div>
      <div aria-live="polite" id="sbOut"></div>
      <p class="sb-note" id="sbShort"></p>` });
  const inputs = (id, kind, end) => {   // the measurements each kind of pier needs
    const v = end === 'A';
    const f = (key, lab, val, unit) => `<label>${lab} <input id="${id}${key}" inputmode="decimal" autocomplete="off" value="${val}" size="6">${unit ? ` <span>${unit}</span>` : ''}</label>`;
    const sel = (key, opts, cur) => `<select id="${id}${key}" aria-label="unit">${opts.map(o => `<option${o === cur ? ' selected' : ''}>${o}</option>`).join('')}</select>`;
    if (kind === 'mass') return v ? f('v', 'Mass', '5.00', 'g') : '';
    if (kind === 'moles') return v ? f('v', 'Amount', '0.100', 'mol') : '';
    if (kind === 'solution') return (v ? f('v', 'Volume', '50.0', 'mL') : '') + f('M', 'Molarity', '1.20', 'mol/L');
    return (v ? f('v', 'Volume', '1.00', 'L') : '') + `<label>Pressure <input id="${id}P" inputmode="decimal" value="1.00" size="6"> ${sel('Pu', ['atm', 'mmHg', 'kPa'], 'atm')}</label><label>Temperature <input id="${id}T" inputmode="decimal" value="25.0" size="6"> ${sel('Tu', ['°C', 'K'], '°C')}</label>`;
  };
  const read = (id, kind) => { const v = k => host.querySelector('#' + id + k)?.value; return { kind, value: v('v'), M: v('M'), P: v('P'), Punit: v('Pu'), T: v('T'), Tunit: v('Tu') }; };
  function setReaction(i) {
    rx = i; const r = REACTIONS[rx], all = species(r);
    $('sbEq').textContent = equation(r);
    const opts = all.map((x, k) => `<option value="${k}">${x.f}(${x.phase})</option>`).join('');
    $('sbAs').innerHTML = opts; $('sbBs').innerHTML = opts;
    $('sbAs').value = 0; $('sbBs').value = all.findIndex(x => x.phase === 'g') >= 0 && all.findIndex(x => x.phase === 'g') !== 0 ? all.findIndex(x => x.phase === 'g') : all.length - 1;
    kinds('A'); kinds('B');
  }
  function kinds(end) {
    const r = REACTIONS[rx], s = species(r)[Number($(`sb${end}s`).value)], ks = kindsFor(s), sel = $(`sb${end}k`), was = sel.value;
    sel.innerHTML = ks.map(k => `<option value="${k}">${KIND_SHORT[k]}</option>`).join('');
    sel.value = ks.includes(was) ? was : (end === 'B' && ks.includes('gas') ? 'gas' : ks.includes('solution') ? 'solution' : ks.includes('gas') ? 'gas' : 'mass');
    $(`sb${end}in`).innerHTML = inputs(`sb${end}`, sel.value, end);
    $(`sb${end}in`).querySelectorAll('input, select').forEach(e => e.addEventListener('input', draw));
    draw();
  }
  function draw() {
    const r = REACTIONS[rx], all = species(r), a = Number($('sbAs').value), b = Number($('sbBs').value), A = all[a], B = all[b];
    const from = { s: a, ...read('sbA', $('sbAk').value) }, to = { s: b, ...read('sbB', $('sbBk').value) };
    if (a === b) { $('sbOut').innerHTML = '<p class="gs-err">Choose two different substances.</p>'; $('sbG').innerHTML = ''; return; }
    const res = bridge(r, from, to);
    if (!res.ok) { $('sbOut').innerHTML = `<div class="gs-err" role="alert"><b>Not yet.</b><ul>${res.errors.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>`; $('sbG').innerHTML = ''; return; }
    const pier = (x, top, mid, f, hot) => `<g transform="translate(${x} 0)"><rect y="96" width="112" height="64" rx="5" fill="${hot ? 'color-mix(in srgb, var(--part) 16%, var(--paper))' : 'var(--paper-2)'}" stroke="currentColor" stroke-width="1.5"/><text x="56" y="117" text-anchor="middle" font-size="14.5">${esc(top)}</text><text x="56" y="139" text-anchor="middle" font-weight="650" font-size="16.5">${esc(mid)}</text><text x="56" y="156" text-anchor="middle" font-size="14.5">${esc(f)}</text></g>`;
    const span = (x, l1, l2, hot) => `<path d="M${x} 94q40 -50 80 0" fill="none" stroke="${hot ? 'var(--part)' : 'currentColor'}" stroke-width="${hot ? 2.6 : 1.6}"/><path d="M${x + 72} 82l8 12 5-14" fill="none" stroke="${hot ? 'var(--part)' : 'currentColor'}" stroke-width="1.6"/><text x="${x + 40}" y="${l2 ? 36 : 52}" text-anchor="middle" font-size="14.5">${esc(l1)}</text>${l2 ? `<text x="${x + 40}" y="56" text-anchor="middle" font-size="14.5">${esc(l2)}</text>` : ''}`;
    const into = { mass: [`÷ ${A.M.toFixed(2)} g/mol`], moles: ['(already moles)'], solution: [`× ${from.M} mol/L`, '× L of solution'], gas: ['n = PV ÷ RT'] }[from.kind];
    const out = { mass: [`× ${B.M.toFixed(2)} g/mol`], moles: ['(moles wanted)'], solution: [`÷ ${to.M} mol/L`, '× 1000 mL/L'], gas: ['V = nRT ÷ P'] }[to.kind];
    const sig = v => sci(v, res.sf + 1);
    $('sbG').innerHTML = pier(2, KIND_SHORT[from.kind], `${from.value} ${from.kind === 'mass' ? 'g' : from.kind === 'moles' ? 'mol' : from.kind === 'gas' ? 'L' : 'mL'}`, A.f)
      + pier(136, 'moles given', `${sig(res.molA)} mol`, A.f) + pier(270, 'moles wanted', `${sig(res.molB)} mol`, B.f, 1) + pier(404, KIND_SHORT[to.kind], res.text.split(' ').slice(0, to.kind === 'solution' ? 1 : 2).join(' ') + (to.kind === 'solution' ? ' mL' : ''), B.f, 1)
      + span(74, ...into) + span(208, `× ${B.n} mol ${B.f}`, `÷ ${A.n} mol ${A.f}`, 1) + span(342, ...out)
      + `<text x="260" y="188" text-anchor="middle" font-size="14" font-style="italic">the colored span is the mole ratio: the only step from ${esc(A.f)} to ${esc(B.f)}</text>`;
    $('sbOut').innerHTML = `<ol class="steps">${res.piers.map(p => `<li><b>${esc(p.label)}:</b> ${esc(p.text)}</li>`).join('')}</ol><p class="ans">${esc(res.text)}</p>
      <p class="gs-note">Rounded once, at the end, to ${res.sf} significant figure${res.sf === 1 ? '' : 's'} (the fewest in the data). Intermediate values are kept unrounded; extra digits are shown in the steps.</p>`;
    // the shortcut, when it applies and when it does not
    let note = '';
    if (from.kind === 'gas' && to.kind === 'gas') {
      const v = volumeRatio(r, a, b, from, to);
      note = v.applies ? `Both are gases at the same temperature and pressure, so the shortcut works too: ${from.value} L × (${B.n} ÷ ${A.n}) gives the same volume without R or T (the law of combining volumes).`
        : `No shortcut here: ${v.why.charAt(0).toLowerCase() + v.why.slice(1)} Going through moles with PV = nRT handles it.`;
    } else if (A.phase === 'g' && B.phase !== 'g') note = `${B.f} is ${B.phase === 'aq' ? 'in solution' : B.phase === 'l' ? 'a liquid' : 'a solid'}, so the volume-ratio shortcut cannot be used: only the route through moles works.`;
    $('sbShort').textContent = note;
  }
  onChips(host, 'rx', setReaction);
  ['A', 'B'].forEach(e => { $(`sb${e}s`).addEventListener('change', () => kinds(e)); $(`sb${e}k`).addEventListener('change', () => kinds(e)); });
  setReaction(0);
}

/* 4.14 Gas mixtures: two containers combined into one (Dalton's law), and a gas collected over water. */
const GASES = ['He', 'Ne', 'Ar', 'N₂', 'O₂', 'CO₂'];
const MIX0 = { A: { g: 0, n: '0.100', V: '1.00', T: '25.0' }, B: { g: 2, n: '0.200', V: '2.00', T: '50.0' }, F: { V: '5.00', T: '25.0' } };
/** A seeded pseudo-random generator in [0, 1): mulberry32, in 32-bit integer arithmetic. (The previous linear
 *  congruential generator multiplied past 2^53, lost precision and began repeating after about 11 000 draws.) */
export const rand = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// a particle diagram: a box with side proportional to √V (so its area is proportional to V), dots placed by a fixed seed
function pbox(x, y, side, label, sub, dots) {
  const r = rand(7 + Math.round(side * 13)), pts = dots.map(d => `<circle cx="${(x + 6 + r() * (side - 12)).toFixed(1)}" cy="${(y + 6 + r() * (side - 12)).toFixed(1)}" r="4.2" ${d.shape === 'o' ? 'fill="var(--paper)" stroke="currentColor" stroke-width="1.6"' : 'fill="var(--part)"'}/>`).join('');
  return `<rect x="${x}" y="${y}" width="${side}" height="${side}" rx="3" fill="var(--paper-2)" stroke="currentColor" stroke-width="1.5"/>${pts}<text x="${x + side / 2}" y="${y + side + 18}" text-anchor="middle" font-size="17" font-weight="620">${esc(label)}</text><text x="${x + side / 2}" y="${y + side + 37}" text-anchor="middle" font-size="16">${esc(sub)}</text>`;
}
/** 4.14 combining: the (wrong) sum of the starting pressures, and whether it matches the true total by coincidence. */
export function naiveSum(own, Ptot) {
  const before = own.reduce((s, o) => s + o.Ptot, 0);
  return { before, coincidence: Math.abs(before - Ptot) / Ptot < 5e-4 };
}
/** 4.14 over water: the share of molecules that are water vapor (%), and the % error from ignoring the water column. */
export function wetShares(r) {
  return { vaporPct: 100 * r.pw / r.Pin, columnPct: 100 * Math.abs(r.col) / r.Pdry };
}

function m414(host) {
  let scene = 0;
  const end = (k, title) => `<fieldset class="sb-end"><legend>${title}</legend>
      ${k === 'F' ? '' : `<label>Gas <select id="mx${k}g">${GASES.map((g, i) => `<option value="${i}"${i === MIX0[k].g ? ' selected' : ''}>${g}</option>`).join('')}</select></label>
      <label>Amount <input id="mx${k}n" inputmode="decimal" autocomplete="off" size="6" value="${MIX0[k].n}"> mol</label>`}
      <label>Volume <input id="mx${k}V" inputmode="decimal" autocomplete="off" size="6" value="${MIX0[k].V}"> L</label>
      <label>Temperature <input id="mx${k}T" inputmode="decimal" autocomplete="off" size="6" value="${MIX0[k].T}"> °C</label>
      <p class="gs-note" id="mx${k}P"></p></fieldset>`;
  const $ = shell(host, { label: 'gas mixtures and collecting a gas over water', title: 'Gas mixtures',
    sub: 'Combine two containers and watch each gas keep its own partial pressure, or collect a gas over water and correct for water vapor and for the water levels.',
    body: `${chips('mx', ['Combine two containers', 'Collect a gas over water'], 0, 'Scenario')}
      <div id="mxMix" class="mx-scene">
        <div class="sb-ends">${end('A', 'Container 1')}${end('B', 'Container 2')}${end('F', 'Combined in')}</div>
        <div class="pick"><label>Pressure unit <select id="mxOut"><option>atm</option><option>mmHg</option><option>kPa</option></select></label></div>
        <svg viewBox="0 0 480 230" role="img" aria-labelledby="mxT mxD"><title id="mxT">Particle diagrams of the two containers and the combined container</title><desc id="mxD"></desc><g id="mxG" ${SVGT}></g></svg>
        <div id="mxBar" class="mx-bar"></div>
        <div aria-live="polite" id="mxOutBox"></div>
      </div>
      <div id="mxWet" class="mx-scene" hidden>
        <div class="ctrl">${slider('mwT', 'Water temperature (°C)', 1, 100, 0.5, 24)}${slider('mwP', 'Atmospheric pressure (mmHg)', 600, 800, 1, 752)}${slider('mwH', 'Water inside above outside (mm)', -200, 200, 2, 0)}</div>
        <div class="pick"><button class="btn2 ghost" type="button" id="mwLevel">Level the water</button>
          <label>Gas volume <input id="mwV" inputmode="decimal" autocomplete="off" size="6" value="250."> mL</label></div>
        <svg viewBox="0 0 480 250" role="img" aria-labelledby="mwTt mwD"><title id="mwTt">A tube collecting gas over water in a trough</title><desc id="mwD"></desc><g id="mwG" ${SVGT}></g></svg>
        <p class="gb-key"><span class="mx-key f"></span>collected gas <span class="mx-key o" style="border-radius:0;margin-left:8px"></span>water vapor</p>
        <div id="mwBar" class="mx-bar"></div>
        <div aria-live="polite" id="mwOut"></div>
      </div>
      <details class="gb-assume"><summary>What this model assumes</summary><ul>
        <li><b>Ideal gases.</b> Each gas obeys PV = nRT and its particles do not attract the others, so each gas’s pressure is the pressure it would have alone (Dalton’s law). Real gases deviate at high pressure; lesson 4.16 shows when.</li>
        <li><b>No reaction.</b> The gases are assumed not to react with each other or with the water. Choosing gases that do react (none in this list do at these conditions) would change the moles.</li>
        <li><b>Thermal equilibrium.</b> After mixing, every gas is at the final temperature you set. Over water, the gas is at the water’s temperature and is saturated with water vapor.</li>
        <li><b>Water’s vapor pressure</b> comes from the IAPWS SR1-86(1992) equation (valid 0.01 °C to 373.946 °C) at T = t + 273.15 K. The lesson’s table rounds the same values to four significant figures.</li>
        <li><b>The water column</b> presses ρgh, with liquid water’s density at the water’s temperature (IAPWS SR1-86(1992), equation 2) and standard gravity, 9.80665 m/s², converted with 1 mmHg = 101 325 ÷ 760 Pa. That is about 13.6 mm of water per mmHg, the figure the lesson uses.</li>
        <li><b>The gas is assumed not to dissolve in the water.</b> Hydrogen, oxygen and nitrogen dissolve only slightly; very soluble gases cannot be collected this way.</li>
        <li><b>The dots are a picture, not a count.</b> In the containers, each dot stands for a fixed number of moles, given under the diagram, placed at random, and each container’s area is drawn in proportion to its volume. In the tube, the share of open squares (water vapor) follows P(water) ÷ P(inside).</li>
      </ul></details>` });

  // ---- combining two containers ----
  const v = id => $(id).value;
  function drawMix() {
    const out = v('mxOut'), gas = k => GASES[Number(v(`mx${k}g`))];
    const g = ['A', 'B'].map(k => ({ name: gas(k), n: v(`mx${k}n`) }));
    const errs = [];
    if (g[0].name === g[1].name) errs.push(`Both containers hold ${g[0].name}. Choose two different gases: the same gas in both would simply add its moles, with nothing to split between partial pressures.`);
    // each container's own pressure before mixing, P = nRT ÷ V
    const own = ['A', 'B'].map(k => mix([{ name: gas(k), n: v(`mx${k}n`) }], { V: v(`mx${k}V`), Vunit: 'L', T: v(`mx${k}T`), Tunit: '°C' }, out));
    ['A', 'B'].forEach((k, i) => { $(`mx${k}P`).textContent = own[i].ok ? `Alone in its container: P = nRT ÷ V = ${own[i].text}` : ''; own[i].ok || errs.push(...own[i].errors.map(e => `Container ${i + 1}: ${e.replace(/^[^:]+: /, '').replace('The final temperature', 'Its temperature').replace('The final container needs', 'It needs')}`)); });
    const r = errs.length ? null : mix(g, { V: v('mxFV'), Vunit: 'L', T: v('mxFT'), Tunit: '°C' }, out);
    if (r && !r.ok) errs.push(...r.errors.map(e => `Combined container: ${e}`));
    $('mxFP').textContent = r?.ok ? `Total: ${r.text}` : '';
    if (errs.length) { $('mxOutBox').innerHTML = `<div class="gs-err" role="alert"><b>Not possible yet.</b><ul>${[...new Set(errs)].map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>`; $('mxG').innerHTML = ''; $('mxBar').innerHTML = ''; $('mxD').textContent = ''; return; }
    // particle diagrams: one scale of moles per dot for all three boxes
    const nA = r.parts[0].n, nB = r.parts[1].n, per = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10].find(s => (nA + nB) / s <= 40) ?? 10;
    const cA = Math.max(1, Math.round(nA / per)), cB = Math.max(1, Math.round(nB / per));
    const Vs = [readNumber(v('mxAV')), readNumber(v('mxBV')), readNumber(v('mxFV'))], Vmax = Math.max(...Vs), side = V => 46 + 104 * Math.sqrt(V / Vmax);
    const sA = side(Vs[0]), sB = side(Vs[1]), sF = side(Vs[2]), top = y => 16 + (150 - y);
    const dots = (c, shape) => Array.from({ length: c }, () => ({ shape }));
    $('mxG').innerHTML = pbox(80 - sA / 2, top(sA), sA, `1: ${r.parts[0].name}`, `${v('mxAV')} L, ${v('mxAT')} °C`, dots(cA, 'f'))
      + pbox(225 - sB / 2, top(sB), sB, `2: ${r.parts[1].name}`, `${v('mxBV')} L, ${v('mxBT')} °C`, dots(cB, 'o'))
      + `<path d="M300 90h22m-8 -7l8 7-8 7" fill="none" stroke="currentColor" stroke-width="2"/>`
      + pbox(400 - sF / 2, top(sF), sF, 'Combined', `${v('mxFV')} L, ${v('mxFT')} °C`, [...dots(cA, 'f'), ...dots(cB, 'o')]);
    $('mxD').textContent = `Container 1 has ${cA} filled dots of ${r.parts[0].name}; container 2 has ${cB} open dots of ${r.parts[1].name}; the combined container has all ${cA + cB}. Each dot stands for ${per} mol.`;
    // stacked bar of partial pressures
    const [p1, p2] = r.parts, w1 = (100 * p1.P / r.Ptot).toFixed(2);
    $('mxBar').innerHTML = `<p class="lab">Partial pressures add up to the total (Dalton’s law). Each dot stands for ${per} mol.</p>
      <div class="mx-stack" aria-hidden="true"><i style="width:${w1}%">${esc(p1.name)}</i><s style="width:${(100 - w1).toFixed(2)}%">${esc(p2.name)}</s></div>
      <div class="scroll"><table class="mx-tab"><thead><tr><th scope="col">Gas</th><th scope="col">Moles (kept)</th><th scope="col">Mole fraction X</th><th scope="col">Partial pressure</th></tr></thead><tbody>
      ${r.parts.map((p, i) => `<tr><th scope="row"><span class="mx-key ${i ? 'o' : 'f'}"></span>${esc(p.name)}</th><td>${sci(p.n, 4)} mol</td><td>${sci(p.X, r.sf)}</td><td>${sci(p.P, r.sf)} ${out}</td></tr>`).join('')}
      <tr><th scope="row">Total</th><td>${sci(r.ntot, 4)} mol</td><td>1 (exactly)</td><td><b>${esc(r.text)}</b></td></tr></tbody></table></div>`;
    const { before, coincidence } = naiveSum(own, r.Ptot);
    $('mxOutBox').innerHTML = `<ol class="steps">${r.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol><p class="ans">${esc(r.text)}</p>
      <p class="gs-note">Adding the two starting pressures would give ${sci(before, r.sf)} ${out}, ${coincidence ? 'which matches here only by coincidence' : 'which is wrong'}: the gases spread into a new volume at a new temperature, and only their moles are conserved. Rounded once, at the end, to ${r.sf} significant figures.</p>`;
  }
  host.querySelectorAll('#mxMix input, #mxMix select').forEach(e => e.addEventListener('input', drawMix));

  // ---- collecting a gas over water ----
  function drawWet() {
    const T = Number(v('mwT')), P = Number(v('mwP')), h = Number(v('mwH'));
    $('mwTo').textContent = `${T.toFixed(1)} °C`; $('mwPo').textContent = `${P} mmHg`; $('mwHo').textContent = h === 0 ? 'level' : `${h > 0 ? '+' : '−'}${Math.abs(h)} mm`;
    const r = collect({ Patm: String(P), T: T.toFixed(1), level: String(h), V: v('mwV'), Vunit: 'mL' });
    // the trough and tube: the tube's water surface sits h mm (drawn at 0.3 px per mm) above the trough's surface
    const surf = 170, inside = Math.min(220, surf - h * 0.3), tubeTop = 30, gasFrac = r.ok ? r.pw / r.Pin : 0.03;
    const rr = rand(3), gasDots = Array.from({ length: 22 }, (_, i) => { const x = 116 + rr() * 88, y = tubeTop + 8 + rr() * Math.max(6, inside - tubeTop - 16); return i < Math.max(1, Math.round(22 * gasFrac)) ? `<rect x="${(x - 3).toFixed(1)}" y="${(y - 3).toFixed(1)}" width="6" height="6" fill="var(--paper)" stroke="currentColor" stroke-width="1.4"/>` : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="var(--part)"/>`; }).join('');
    const W = 'color-mix(in srgb, var(--part) 30%, var(--paper))';
    $('mwG').innerHTML = `<rect x="20" y="${surf}" width="280" height="62" fill="${W}"/>
      <path d="M20 140v92h280v-92" fill="none" stroke="currentColor" stroke-width="2"/>
      <rect x="110" y="${tubeTop}" width="100" height="${inside - tubeTop}" fill="var(--paper)"/>
      <rect x="110" y="${inside}" width="100" height="${228 - inside}" fill="${W}"/>
      ${gasDots}
      <path d="M110 228V${tubeTop}h100V228" fill="none" stroke="currentColor" stroke-width="2.2"/>
      <path d="M20 ${surf}h90M210 ${surf}h90" stroke="currentColor" stroke-width="1.2" stroke-dasharray="5 4"/>
      <path d="M110 ${inside}h100" stroke="var(--part)" stroke-width="2.4"/>
      ${h ? `<path d="M228 ${surf}V${inside}" stroke="var(--bad)" stroke-width="3"/><path d="M222 ${surf}h12M222 ${inside}h12" stroke="var(--bad)" stroke-width="2"/>` : ''}
      <g font-size="20"><text x="312" y="52">Inside the tube:</text><text x="312" y="76" font-weight="650">${r.ok ? `${sci(r.Pin, 4)} mmHg` : 'no dry gas'}</text>
      <text x="312" y="118">Air outside:</text><text x="312" y="142" font-weight="650">${P} mmHg</text>
      <text x="312" y="184" fill="${h ? 'var(--bad)' : 'currentColor'}">${h === 0 ? 'Levels equal' : `Water ${Math.abs(h)} mm`}</text>${h ? `<text x="312" y="208" fill="var(--bad)">${h > 0 ? 'higher' : 'lower'} inside</text>` : ''}</g>`;
    $('mwD').textContent = r.ok ? `The tube holds the collected gas (filled dots) mixed with water vapor (open squares), about ${Math.round(100 * gasFrac)}% of the molecules. The water inside is ${h === 0 ? 'level with' : `${Math.abs(h)} mm ${h > 0 ? 'above' : 'below'}`} the water outside.` : '';
    if (!r.ok) { $('mwOut').innerHTML = `<div class="gs-err" role="alert"><b>Cannot calculate.</b><ul>${r.errors.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>`; $('mwBar').innerHTML = ''; return; }
    const w = x => (100 * x / Math.max(P, r.Pin)).toFixed(2), level = h === 0 ? null : collect({ Patm: String(P), T: T.toFixed(1), level: '0' });
    $('mwBar').innerHTML = `<p class="lab">Inside the tube: P(inside) = P(gas) + P(water vapor)</p>
      <div class="mx-stack" aria-hidden="true"><i style="width:${w(r.Pdry)}%">gas ${sci(r.Pdry, 4)}</i><s style="width:${w(r.pw)}%">H₂O</s></div>
      <div class="mx-stack atm" aria-hidden="true"><b style="width:${w(P)}%">P(atm) ${P} mmHg</b></div>
      <table class="mx-tab"><tbody>
        <tr><th scope="row">Atmospheric pressure</th><td>${P} mmHg</td></tr>
        <tr><th scope="row">Water column correction</th><td>${h === 0 ? 'none (levels equal)' : `${h > 0 ? '−' : '+'}${sci(Math.abs(r.col), 3)} mmHg`}</td></tr>
        <tr><th scope="row">Pressure inside the tube</th><td>${sci(r.Pin, 4)} mmHg</td></tr>
        <tr><th scope="row">Water’s vapor pressure at ${T.toFixed(1)} °C</th><td>${sci(r.pw, 4)} mmHg</td></tr>
        <tr><th scope="row">Pressure of the dry gas</th><td><b>${sci(r.Pdry, 4)} mmHg</b></td></tr></tbody></table>`;
    $('mwOut').innerHTML = `<ol class="steps">${r.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
      ${r.n !== null ? `<p class="ans">${sci(r.n, r.sf)} mol of dry gas</p>` : ''}
      ${level ? `<p class="gs-note">With the levels equal the dry gas would be at ${sci(level.Pdry, 4)} mmHg. Ignoring this ${Math.abs(h)} mm difference would make the gas pressure ${h > 0 ? 'too high' : 'too low'} by ${sci(Math.abs(r.col), 3)} mmHg (${sci(wetShares(r).columnPct, 2)}%).</p>` : ''}
      <p class="gs-note">Forgetting the water vapor would count ${sci(wetShares(r).vaporPct, 2)}% of the molecules in the tube as gas.</p>`;
  }
  ['mwT', 'mwP', 'mwH', 'mwV'].forEach(id => $(id).addEventListener('input', drawWet));
  $('mwLevel').addEventListener('click', () => { $('mwH').value = 0; drawWet(); });

  onChips(host, 'mx', i => { scene = i; $('mxMix').hidden = scene !== 0; $('mxWet').hidden = scene !== 1; });
  drawMix(); drawWet();
}

/* 4.15 Kinetic molecular theory: linked Maxwell-Boltzmann speed and energy graphs, moving particles, and Graham's law. */
const KG = KMT.GASES;
const niceUp = x => { const e = 10 ** Math.floor(Math.log10(x)); return [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map(k => k * e).find(v => v >= x - 1e-9); };
const fmt = (x, d = 0) => x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
/** ½Mu² in kJ/mol for molar mass M (g/mol) and speed u (m/s). */
export const halfMu2 = (M, u) => 0.5 * M / 1000 * u * u / 1000;
/** The wall-hit count ratio shown (gas 1 ÷ gas 2), guarded against no hits on gas 2. */
export const hitRatio = hits => hits[0] / Math.max(1, hits[1]);
/** Average momentum delivered per wall hit, ∝ m⟨u²⟩/⟨u⟩, gas 1 ÷ gas 2. */
export const momentumPerHit = gs => (gs[0].M * KMT.vRms(gs[0].M, gs[0].T) ** 2 / KMT.vMean(gs[0].M, gs[0].T)) / (gs[1].M * KMT.vRms(gs[1].M, gs[1].T) ** 2 / KMT.vMean(gs[1].M, gs[1].T));

function m415(host) {
  let playing = !still(), visible = true;
  const gasSel = (id, cur) => `<select id="${id}">${KG.map((g, i) => `<option value="${i}"${i === cur ? ' selected' : ''}>${g.f} (${g.M} g/mol)</option>`).join('')}<option value="c">Other: enter M</option></select>`;
  const end = (k, cur, T, title) => `<fieldset class="sb-end" id="kt${k}F"><legend>${title}</legend>
      <label>Gas ${gasSel(`kt${k}g`, cur)}</label>
      <label id="kt${k}cL" hidden>Molar mass <input id="kt${k}c" inputmode="decimal" autocomplete="off" size="6" value="50.0"> g/mol</label>
      <div class="ctrl">${slider(`kt${k}T`, 'Temperature (K)', 100, 2000, 10, T)}</div></fieldset>`;
  const $ = shell(host, { label: 'Maxwell–Boltzmann distributions of molecular speed and kinetic energy', title: 'Speeds and energies of gas molecules',
    sub: 'Choose a gas and a temperature, and compare a second gas. The speed curves differ with molar mass; the energy curves depend only on temperature.',
    body: `<div class="sb-ends">${end('A', 4, 300, 'Gas 1 (solid curve, filled dots)')}${end('B', 1, 300, 'Gas 2 (dashed curve, open dots)')}</div>
      <div class="pick"><label><input type="checkbox" id="ktCmp" checked> Compare a second gas</label> <button class="btn2 ghost" type="button" id="ktSame">Give gas 2 the same temperature</button></div>
      <div id="ktErr" aria-live="polite"></div>
      <h3 class="gs-h">Distribution of molecular speeds</h3>
      <svg viewBox="0 0 420 312" role="img" aria-labelledby="ktSt ktSd"><title id="ktSt">Maxwell–Boltzmann speed distributions</title><desc id="ktSd"></desc><g id="ktS" ${SVGT}></g></svg>
      <p class="gb-key"><span class="ln"></span> gas 1 <span class="ln dash"></span> gas 2 · vertical marks: <b>mp</b> most probable, <b>mean</b>, <b>rms</b> root-mean-square</p>
      <div class="ctrl">${slider('ktU', 'Pick a speed (m/s)', 0, 3000, 10, 600)}</div>
      <p class="gs-note" id="ktUo2"></p>
      <h3 class="gs-h">Distribution of translational kinetic energies</h3>
      <svg viewBox="0 0 420 256" role="img" aria-labelledby="ktEt ktEd"><title id="ktEt">Maxwell–Boltzmann energy distributions</title><desc id="ktEd"></desc><g id="ktE" ${SVGT}></g></svg>
      <p class="gs-note" id="ktEn"></p>
      <div class="scroll"><table class="mx-tab" id="ktTab"></table></div>
      <h3 class="gs-h">The molecules themselves</h3>
      <div class="gb-run"><button class="btn2" type="button" id="ktPlay" aria-pressed="true">Pause</button></div>
      <figure class="gb-box"><canvas id="ktC" width="300" height="200" role="img" aria-label="Gas molecules moving in a box"></canvas>
        <figcaption id="ktCap"></figcaption></figure>
      <p class="gs-note" id="ktHits" aria-live="off"></p>
      <h3 class="gs-h">Graham’s law of effusion</h3><div id="ktGr"></div>
      <p class="sr" aria-live="polite" id="ktStatus"></p>
      <details class="gb-assume"><summary>What this model assumes, and where it stops being true</summary><ul>
        <li><b>Ideal gases in equilibrium.</b> The curves are the Maxwell–Boltzmann distributions for an ideal gas whose molecules have had time to share energy by collisions. Real gases follow them closely at ordinary pressures; strong attractions matter only near condensation (lesson 4.16).</li>
        <li><b>Translational energy only.</b> The energy graph is the kinetic energy of motion from place to place, averaging ${rich('$\\tfrac{3}{2}RT$')}. Molecules also rotate and vibrate; that energy is real but is not part of this distribution or of the pressure.</li>
        <li><b>Classical physics.</b> The formulas treat molecules as tiny classical particles. That is excellent for gases above a few kelvin; quantum effects matter only for very light gases at extremely low temperatures, outside this model’s 100–2000 K range.</li>
        <li><b>The curves are probability densities.</b> Each has total area exactly 1 (the model computes the area numerically below the graph), so a curve that spreads out must get lower. They describe the fraction of molecules, not how many there are.</li>
        <li><b>The moving dots are a sample, slowed down.</b> 30 molecules of each gas are drawn, each given a speed picked at random from its distribution, and the motion is slowed enormously so it can be seen; the same slowing is used for both gases, so their speeds compare fairly. The dots move in a flat box and pass through each other; real molecules move in three dimensions and collide with each other billions of times a second, which keeps the distribution steady.</li>
        <li><b>Wall hits are not pressure.</b> The counter compares how often each kind of dot hits the walls. Pressure is the momentum delivered to the walls per second: how often the molecules hit times the average momentum each hit transfers (2mu for a head-on hit). At the same temperature a light molecule hits more often but transfers less momentum per hit, in exact compensation, so equal numbers of molecules give equal pressures.</li>
      </ul></details>` });

  const gas = k => { const v = $(`kt${k}g`).value, c = v === 'c'; $(`kt${k}cL`).hidden = !c;
    return c ? { f: `M = ${$(`kt${k}c`).value} g/mol`, M: readNumber($(`kt${k}c`).value), short: `M ${$(`kt${k}c`).value}` } : { ...KG[Number(v)], short: KG[Number(v)].f }; };
  let state = null;
  function read() {
    const A = { ...gas('A'), T: Number($('ktAT').value) }, cmp = $('ktCmp').checked, B = cmp ? { ...gas('B'), T: Number($('ktBT').value) } : null;
    $('ktATo').textContent = `${A.T} K (${fmt(A.T - 273.15)} °C)`; $('ktBTo').textContent = `${$('ktBT').value} K (${fmt(Number($('ktBT').value) - 273.15)} °C)`;
    $('ktBF').classList.toggle('off', !cmp); $('ktBF').disabled = !cmp; $('ktSame').disabled = !cmp;
    const errs = [...KMT.check(A.M, A.T).map(e => `Gas 1: ${e}`), ...(B ? KMT.check(B.M, B.T).map(e => `Gas 2: ${e}`) : [])];
    $('ktErr').innerHTML = errs.length ? `<div class="gs-err" role="alert"><b>Cannot draw this.</b><ul>${errs.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>` : '';
    return errs.length ? null : [A, B].filter(Boolean);
  }
  // axes and a curve path
  const PL = 54, PR = 404;
  let PT = 14;
  const axis = (W, H, xmax, xlab, ylab, xt) => {
    const B = PT + H; let s = `<path d="M${PL} ${PT}V${B}H${PR}" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
    for (let i = 0; i <= 4; i++) { const x = PL + (PR - PL) * i / 4; s += `<path d="M${x} ${B}v5" stroke="currentColor"/><text x="${x}" y="${B + 22}" text-anchor="${i === 4 ? 'end' : 'middle'}" font-size="17">${xt(xmax * i / 4)}</text>`; }
    return s + `<text x="${(PL + PR) / 2}" y="${B + 46}" text-anchor="middle" font-size="17">${xlab}</text><text transform="translate(22 ${PT + H / 2}) rotate(-90)" text-anchor="middle" font-size="17">${ylab}</text>`;
  };
  const path = (fn, xmax, ymax, H) => { let d = ''; for (let i = 0; i <= 240; i++) { const x = xmax * i / 240, y = fn(x); d += `${i ? 'L' : 'M'}${(PL + (PR - PL) * x / xmax).toFixed(1)} ${(PT + H - H * Math.min(1.05, y / ymax)).toFixed(1)}`; } return d; };
  const STY = [{ stroke: 'var(--part)', dash: '' }, { stroke: 'currentColor', dash: ' stroke-dasharray="7 5"' }];
  function draw() {
    const gs = read(); state = gs; if (!gs) { $('ktS').innerHTML = $('ktE').innerHTML = $('ktTab').innerHTML = $('ktGr').innerHTML = ''; return; }
    // ---- speed graph ----
    PT = 54; const H = 196, vmax = 4 * niceUp(Math.max(...gs.map(g => 2.6 * KMT.vRms(g.M, g.T))) / 4), fpeak = Math.max(...gs.map(g => KMT.fSpeed(KMT.vMostProbable(g.M, g.T), g.M, g.T))), ymax = fpeak * 1.12;
    $('ktU').max = vmax; if (Number($('ktU').value) > vmax) $('ktU').value = Math.round(vmax / 2 / 10) * 10;
    const u = Number($('ktU').value), X = v => PL + (PR - PL) * v / vmax;
    let s = axis(420, H, vmax, 'speed, u (m/s)', 'fraction per m/s', v => String(Math.round(v)));
    gs.forEach((g, i) => {
      const f = v => KMT.fSpeed(v, g.M, g.T);
      if (i === 0) s += `<path d="${path(f, vmax, ymax, H)}L${PR} ${PT + H}L${PL} ${PT + H}Z" fill="color-mix(in srgb, var(--part) 10%, transparent)"/>`;
      s += `<path d="${path(f, vmax, ymax, H)}" fill="none" stroke="${STY[i].stroke}" stroke-width="2.6"${STY[i].dash}/>`;
      [['mp', KMT.vMostProbable(g.M, g.T)], ['mean', KMT.vMean(g.M, g.T)], ['rms', KMT.vRms(g.M, g.T)]].forEach(([lab, v], k) => {
        const y = PT + H - H * f(v) / ymax;
        s += `<path d="M${X(v).toFixed(1)} ${PT + H}V${y.toFixed(1)}" stroke="${STY[i].stroke}" stroke-width="1.3" stroke-dasharray="${['2 3', '6 3', ''][k]}"/>`;
        s += `<path d="M${X(v).toFixed(1)} ${(y - 2).toFixed(1)}V${18 + k * 17}" stroke="${STY[i].stroke}" stroke-width="0.8" stroke-opacity="0.5"/><text x="${X(v).toFixed(1)}" y="${14 + k * 17}" text-anchor="middle" font-size="15" font-weight="${i ? 400 : 650}" fill="${STY[i].stroke}">${lab}</text>`;
      });
    });
    // the picked speed: the faster tail of gas 1 shaded
    const A0 = gs[0], fA = v => KMT.fSpeed(v, A0.M, A0.T);
    if (u > 0 && u < vmax) { let d = `M${X(u).toFixed(1)} ${PT + H}`; for (let k = 0; k <= 120; k++) { const v = u + (vmax - u) * k / 120; d += `L${X(v).toFixed(1)} ${(PT + H - H * Math.min(1.05, fA(v) / ymax)).toFixed(1)}`; }
      s += `<path d="${d}L${PR} ${PT + H}Z" fill="color-mix(in srgb, var(--part) 32%, transparent)"/><path d="M${X(u).toFixed(1)} ${PT}V${PT + H}" stroke="var(--bad)" stroke-width="1.8"/>`; }
    $('ktS').innerHTML = s;
    const fast = gs.map(g => KMT.fractionFaster(u, g.M, g.T));
    $('ktUo').textContent = `${u} m/s`;
    $('ktUo2').textContent = `Faster than ${u} m/s: ${gs.map((g, i) => `${(100 * fast[i]).toFixed(1)}% of ${g.short} molecules`).join('; ')}. The same speed is a different energy for each gas: ${gs.map(g => `${g.short} ${halfMu2(g.M, u).toFixed(2)} kJ/mol`).join(', ')} (½Mu²), marked on the energy graph.`;
    $('ktSd').textContent = gs.map(g => `${g.short} at ${g.T} K: most probable ${Math.round(KMT.vMostProbable(g.M, g.T))} m/s, mean ${Math.round(KMT.vMean(g.M, g.T))} m/s, rms ${Math.round(KMT.vRms(g.M, g.T))} m/s.`).join(' ');
    // ---- energy graph (kJ/mol) ----
    PT = 14; const HE = 180, Emax = 4 * niceUp(Math.max(...gs.map(g => 5 * KMT.R * g.T / 1000)) / 4), gpk = Math.max(...gs.map(g => 1000 * KMT.gEnergy(KMT.eMostProbable(g.T), g.T))), eymax = gpk * 1.15, XE = E => PL + (PR - PL) * E / Emax;
    let e = axis(420, HE, Emax, 'KE per mole of molecules, E (kJ/mol)', 'fraction per kJ/mol', E => String(Number(E.toFixed(2))));
    gs.forEach((g, i) => {
      e += `<path d="${path(E => 1000 * KMT.gEnergy(E * 1000, g.T), Emax, eymax, HE)}" fill="none" stroke="${STY[i].stroke}" stroke-width="${i ? 2.2 : 3.4}"${STY[i].dash}/>`;
      const Em = KMT.keMolar(g.T) / 1000;
      const dup = i === 1 && gs[0].T === g.T;
      if (Em < Emax && !dup) e += `<path d="M${XE(Em).toFixed(1)} ${PT + HE}V${PT + 20 + i * 18}" stroke="${STY[i].stroke}" stroke-width="1.3" stroke-dasharray="6 3"/><text x="${(XE(Em) + 5).toFixed(1)}" y="${PT + 16 + i * 18}" font-size="15" fill="${STY[i].stroke}">average, (3/2)RT per mole</text>`;
      const Eu = halfMu2(g.M, u);
      if (Eu > 0 && Eu < Emax) e += `<circle cx="${XE(Eu).toFixed(1)}" cy="${(PT + HE - HE * 1000 * KMT.gEnergy(Eu * 1000, g.T) / eymax).toFixed(1)}" r="5" fill="${i ? 'var(--paper)' : 'var(--bad)'}" stroke="var(--bad)" stroke-width="2"/>`;
    });
    $('ktE').innerHTML = e;
    const sameT = gs.length === 2 && gs[0].T === gs[1].T;
    const perMol = 'The horizontal axis is translational kinetic energy per mole of molecules. For one molecule, divide by Avogadro’s number: 1 kJ/mol is 1.661 × 10⁻²¹ J per molecule, and the averages are $\\tfrac{3}{2}RT$ per mole and $\\tfrac{3}{2}k_\\text{B}T$ per molecule. ';
    $('ktEn').innerHTML = rich(perMol + (gs.length < 2 ? `The average translational kinetic energy is $\\tfrac{3}{2}RT$ = ${(KMT.keMolar(gs[0].T) / 1000).toFixed(2)} kJ/mol, or $\\tfrac{3}{2}k_\\text{B}T$ = ${sci(KMT.keMolecule(gs[0].T), 3)} J per molecule, whatever the gas.`
      : sameT ? `Both gases are at ${gs[0].T} K, so their energy curves lie exactly on top of each other: the energy distribution has no molar mass in it. Only the speed curves differ.`
        : `The gases are at different temperatures, so their energy curves differ: the hotter one is lower, broader and further right. The molar masses play no part in these curves.`));
    $('ktEd').textContent = gs.map(g => `${g.short} at ${g.T} K: average ${(KMT.keMolar(g.T) / 1000).toFixed(2)} kJ/mol.`).join(' ') + (sameT ? ' The two curves coincide.' : '');
    // ---- numbers ----
    const area = g => KMT.integrate(v => KMT.fSpeed(v, g.M, g.T), 0, 12 * KMT.vRms(g.M, g.T), 2000);
    $('ktTab').innerHTML = `<thead><tr><th scope="col"></th>${gs.map((g, i) => `<th scope="col"><span class="mx-key ${i ? 'o' : 'f'}"></span>${esc(g.short)}, ${g.T} K</th>`).join('')}</tr></thead><tbody>
      <tr><th scope="row">${rich('Most probable speed $\\sqrt{2RT/M}$')}</th>${gs.map(g => `<td>${fmt(KMT.vMostProbable(g.M, g.T))} m/s</td>`).join('')}</tr>
      <tr><th scope="row">${rich('Mean speed $\\sqrt{8RT/\\pi M}$')}</th>${gs.map(g => `<td>${fmt(KMT.vMean(g.M, g.T))} m/s</td>`).join('')}</tr>
      <tr><th scope="row">${rich('rms speed $\\sqrt{3RT/M}$')}</th>${gs.map(g => `<td>${fmt(KMT.vRms(g.M, g.T))} m/s</td>`).join('')}</tr>
      <tr><th scope="row">${rich('Average KE per mole, $\\tfrac{3}{2}RT$')}</th>${gs.map(g => `<td>${(KMT.keMolar(g.T) / 1000).toFixed(2)} kJ/mol</td>`).join('')}</tr>
      <tr><th scope="row">${rich('Average KE per molecule, $\\tfrac{3}{2}k_\\text{B}T$')}</th>${gs.map(g => `<td>${sci(KMT.keMolecule(g.T), 3)} J</td>`).join('')}</tr>
      <tr><th scope="row">Area under speed curve</th>${gs.map(g => `<td>${area(g).toFixed(4)}</td>`).join('')}</tr></tbody>`;
    // ---- Graham ----
    if (gs.length < 2) $('ktGr').innerHTML = '<p class="gs-note">Turn on the second gas to compare effusion rates.</p>';
    else {
      const [a, b] = gs, ratio = KMT.vMean(a.M, a.T) / KMT.vMean(b.M, b.T), gr = KMT.grahamRatio(a.M, b.M), w = 100 / Math.max(ratio, 1);
      $('ktGr').innerHTML = `<p>Effusion is the escape of molecules through a pinhole. The rate is proportional to the mean speed, so at the same temperature and pressure Graham’s law gives ${rich('$\\text{rate}_1 \\div \\text{rate}_2 = \\sqrt{M_2/M_1}$')}.</p>
        <div class="mx-stack" aria-hidden="true"><i style="width:${(w * ratio).toFixed(1)}%">${esc(a.short)}</i></div><div class="mx-stack" aria-hidden="true"><s style="width:${w.toFixed(1)}%">${esc(b.short)}</s></div>
        <p>${sameT ? `Same temperature: rate(${esc(a.short)}) ÷ rate(${esc(b.short)}) = ${rich(`$\\sqrt{${b.M}/${a.M}}$`)} = <b>${gr.toFixed(3)}</b>. The ratio of the mean speeds, ${fmt(KMT.vMean(a.M, a.T))} ÷ ${fmt(KMT.vMean(b.M, b.T))}, is the same number. The time for the same amount to escape goes the other way: ${esc(a.short)} takes ${(1 / gr).toFixed(3)} times as long as ${esc(b.short)}.`
          : `The temperatures differ, so Graham’s law in its usual form does not apply. The mean speeds still compare: ${fmt(KMT.vMean(a.M, a.T))} ÷ ${fmt(KMT.vMean(b.M, b.T))} = ${ratio.toFixed(3)} = ${rich('$\\sqrt{(T_1/M_1)/(T_2/M_2)}$')}. Give gas 2 the same temperature to see Graham’s ratio, ${gr.toFixed(3)}.`}</p>
        <p class="gs-note">Limits: exact only for effusion through a hole much smaller than the distance molecules travel between collisions, into a vacuum or much lower pressure, at equal pressures for the two gases if they effuse separately. Diffusion through another gas only roughly follows the ${rich('$\\sqrt{M}$')} ratio.</p>`;
    }
  }

  // ---- moving molecules: speeds sampled from each distribution, slowed by one shared factor ----
  const canvas = $('ktC'), ctx = canvas.getContext('2d'), W = 300, Hc = 200, rnd = rand(11);
  const normal = () => { const a = Math.max(1e-12, rnd()), b = rnd(); return Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * b); };
  let dots = [], scale = 1, hits = [0, 0], clock = 0;
  function resample() {
    if (!state) { dots = []; return; }
    const vfast = Math.max(...state.map(g => KMT.vRms(g.M, g.T)));
    scale = 90 / vfast;   // px per second of screen time for each m/s: the fastest gas's rms speed crosses the box in about 3 s
    dots = [];
    state.forEach((g, gi) => { const s = Math.sqrt(KMT.R * g.T / (g.M / 1000));
      for (let i = 0; i < 30; i++) { const vx = s * normal(), vy = s * normal(), vz = s * normal(), sp = Math.hypot(vx, vy, vz), th = 2 * Math.PI * rnd();
        dots.push({ gi, x: 8 + rnd() * (W - 16), y: 8 + rnd() * (Hc - 16), vx: sp * Math.cos(th), vy: sp * Math.sin(th) }); } });
    hits = [0, 0]; clock = 0; dirtyKt = true;
    $('ktCap').textContent = `30 molecules of each gas${state.length < 2 ? '' : ' (filled: gas 1; open: gas 2)'}, each with a speed drawn at random from its Maxwell–Boltzmann distribution. The motion is slowed enormously so it can be seen, by the same factor for both gases, so their speeds compare fairly.`;
  }
  const css = n => getComputedStyle(host).getPropertyValue(n).trim();
  function paint() {
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== W * dpr) { canvas.width = W * dpr; canvas.height = Hc * dpr; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, Hc);
    const ink = css('--ink'), part = css('--part'), paper = css('--paper');
    ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.strokeRect(1, 1, W - 2, Hc - 2);
    for (const d of dots) { ctx.beginPath(); ctx.arc(d.x, d.y, 4.5, 0, 2 * Math.PI); if (d.gi) { ctx.fillStyle = paper; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 1.6; ctx.stroke(); } else { ctx.fillStyle = part; ctx.fill(); } }
  }
  // average momentum delivered per wall hit ∝ m⟨u²⟩/⟨u⟩, gas 1 ÷ gas 2
  const mom = momentumPerHit;
  let last = 0, checks = 0;
  const onScreen = () => { const r = host.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; };
  let dirtyKt = true;   // repaint needed even while paused (new sample, theme change on resample)
  function tick(t = performance.now()) {
    if (!host.isConnected) return;
    if (!visible || checks++ % 10 === 0) { const was = visible; visible = onScreen(); if (visible && !was) dirtyKt = true; }
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 0); last = t;
    if (playing && visible && dots.length) {
      for (const d of dots) {
        d.x += d.vx * scale * dt; d.y += d.vy * scale * dt;
        if (d.x < 5) { d.x = 10 - d.x; d.vx = -d.vx; hits[d.gi]++; } else if (d.x > W - 5) { d.x = 2 * (W - 5) - d.x; d.vx = -d.vx; hits[d.gi]++; }
        if (d.y < 5) { d.y = 10 - d.y; d.vy = -d.vy; hits[d.gi]++; } else if (d.y > Hc - 5) { d.y = 2 * (Hc - 5) - d.y; d.vy = -d.vy; hits[d.gi]++; }
      }
      clock += dt;
      if (checks % 30 === 0 && state) $('ktHits').textContent = state.length < 2 ? `Wall hits so far: ${hits[0]}.`
        : `Wall hits so far: ${state[0].short} ${hits[0]}, ${state[1].short} ${hits[1]} (ratio ${hitRatio(hits).toFixed(2)}; the mean-speed ratio is ${(KMT.vMean(state[0].M, state[0].T) / KMT.vMean(state[1].M, state[1].T)).toFixed(2)}). The counts are a small random sample, so the ratio wanders before it settles near the mean-speed ratio. Hits are not pressure: the average momentum per hit is in the ratio ${mom(state).toFixed(2)}, so for equal numbers of molecules the pressures are in the ratio ${(state[0].T / state[1].T).toFixed(2)} (hit rate × momentum per hit${state[0].T === state[1].T ? ': equal, at one temperature' : ', which is the ratio of the kelvin temperatures'}).`;
    }
    if (visible && (playing || dirtyKt)) { paint(); dirtyKt = false; }
    // paused or off screen: wake a few times a second instead of every frame
    if (visible && playing) requestAnimationFrame(tick); else { last = 0; setTimeout(tick, visible ? 150 : 300); }
  }
  const setPlaying = p => { playing = p; $('ktPlay').textContent = p ? 'Pause' : 'Play'; $('ktPlay').setAttribute('aria-pressed', String(p)); };
  $('ktPlay').addEventListener('click', () => setPlaying(!playing));
  const redraw = () => { draw(); resample(); };
  ['A', 'B'].forEach(k => { [`kt${k}g`, `kt${k}T`, `kt${k}c`].forEach(id => $(id).addEventListener('input', redraw)); });
  $('ktCmp').addEventListener('change', redraw);
  $('ktU').addEventListener('input', draw);
  $('ktSame').addEventListener('click', () => { $('ktBT').value = $('ktAT').value; redraw(); });
  setPlaying(playing); redraw(); requestAnimationFrame(tick);
  if (!playing) $('ktStatus').textContent = 'The molecules are paused because your device asks for reduced motion. Press Play to run them.';
}

/* 4.16 Real gases: Z against P from the van der Waals model, ideal versus model, particle pictures, and the corrections. */
/** The % by which a gas with compressibility factor Z takes up less or more volume (or exerts less or more pressure) than ideal. */
export const zPercent = Z => 100 * Math.abs(Z - 1);
/** The 4.16 bars: widths (%, capped at 48) of the volume and attraction effects, and their sum with 1. */
export const zBars = pr => ({ wVol: Math.min(48, Math.abs(pr.volume) * 100), wAtt: Math.min(48, Math.abs(pr.attraction) * 100), sum: 1 + pr.volume + pr.attraction });

function m416(host) {
  let mode = 0, custom = null;
  const RG = RGAS.GASES;
  const $ = shell(host, { label: 'real gases and the compressibility factor', title: 'Real gases: when is a gas ideal?',
    sub: 'Choose a gas and a temperature, then set the pressure or the molar volume. Compare the ideal gas law with a real-gas model, and see where attractions or the molecules’ own volume win.',
    body: `<div class="pick"><label>Gas <select id="rgG">${RG.map((g, i) => `<option value="${i}"${g.id === 'CO2' ? ' selected' : ''}>${g.f}</option>`).join('')}</select></label>
        <label>Graph up to <select id="rgPm"><option>100</option><option>300</option><option selected>500</option><option>1000</option></select> atm</label>
        <label><input type="checkbox" id="rgAll"> Show the other gases too</label></div>
      <div class="ctrl">${slider('rgT', 'Temperature (K)', 100, 1000, 5, 400)}</div>
      ${chips('rgm', ['Set the pressure', 'Set the molar volume'], 0, 'What to set')}
      <div class="ctrl" id="rgPw">${slider('rgP', 'Pressure (atm)', 1, 1000, 1, 100)}</div>
      <div class="ctrl" id="rgVw" hidden>${slider('rgV', 'Molar volume', 0, 1000, 1, 600)}</div>
      <div id="rgErr" aria-live="polite"></div>
      <svg viewBox="0 0 420 300" role="img" aria-labelledby="rgSt rgSd"><title id="rgSt">Compressibility factor Z against pressure</title><desc id="rgSd"></desc><g id="rgS" ${SVGT}></g></svg>
      <p class="gb-key"><span class="ln"></span> model (van der Waals) <span class="ln dash"></span> ideal gas, Z = 1 <span class="now"></span> current state<span id="rgKey2"></span></p>
      <div class="rg-grid">
        <div><div class="scroll"><table class="mx-tab" id="rgTab"></table></div><div id="rgBars"></div></div>
        <figure class="rg-pic"><svg viewBox="0 0 200 200" role="img" aria-labelledby="rgPt"><title id="rgPt">Particle picture</title><g id="rgP2"></g></svg><figcaption id="rgCap"></figcaption></figure>
      </div>
      <p class="sb-note" id="rgWhy" aria-live="polite"></p>
      <details class="further" id="rgFur"><summary>Going further: the van der Waals corrections</summary>
        <p>The model is P = RT ÷ (Vm − b) − a ÷ Vm². Change a (attractions) and b (molecular volume) to see what each does. The gas’s own values come from OpenStax Chemistry 2e, Table 9.3.</p>
        <div class="ctrl">${slider('rgA', 'a, attractions (L²·atm/mol²)', 0, 25, 0.01, 3.59)}${slider('rgB', 'b, molecular volume (L/mol)', 0.005, 0.2, 0.0005, 0.0427)}</div>
        <p><button class="btn2 ghost" type="button" id="rgReset">Use the gas’s own a and b</button></p>
        <div id="rgVdw"></div></details>
      <details class="gb-assume"><summary>What this model assumes, and where it stops being true</summary><ul>
        <li><b>The real-gas curve is the van der Waals model, not measured data.</b> It shows the right trends (Z = 1 at low pressure, a dip where attractions win, a rise where molecular volume wins, condensation below a critical temperature) but not exact values. For example, with these constants it predicts that water at 100 °C condenses at about 15 atm; real water condenses at 1 atm. The table under Going further compares its critical temperatures with measured ones.</li>
        <li><b>Condensation, and three kinds of state.</b> Below the model’s critical temperature each isotherm of the van der Waals equation has a loop. Its middle part, where the pressure would rise as the volume grows, is mechanically unstable and never observed (dotted). The parts next to it are metastable (dashed): supersaturated vapor and superheated liquid, which can exist for a while but are not equilibrium. The model shows equilibrium using the equal-area (Maxwell) construction: the gas condenses at one pressure, and between the liquid and gas volumes the sample is a mixture of the two at that pressure. The liquid part of the curve is the model’s, and is rough.</li>
        <li><b>Solids are not included.</b> The van der Waals equation has no solid phase, so “stable”, “metastable” and “unstable” on this page compare fluid (gas and liquid) states only. Below a substance’s triple point (for example 216.58 K for CO₂ and 273.16 K for water) the real condensed phase is a solid, and even a gas state the model calls stable may really be metastable with respect to the solid; the page says so. For made-up a and b the model refuses temperatures below 0.35 of its critical temperature.</li>
        <li><b>Corresponding states.</b> Within the van der Waals model, every gas follows the same curves once T, P and V are divided by its critical values: this is exact for the model. Real gases follow it only approximately (their critical compressibility factors are about 0.23–0.31, not the model’s 0.375).</li>
        <li><b>One pure gas, in equilibrium, at one temperature.</b> No mixtures, no reactions, no chemical change at high temperature.</li>
        <li><b>The particle picture is a sketch.</b> The spacing of the dots follows the molar volume and their size follows b, but there are too few to be a real sample, and attractions are only suggested.</li>
        <li><b>Range.</b> 100–1000 K and up to 1000 atm. Outside this range the model’s simple corrections are even less reliable, and some of these substances would decompose or freeze.</li>
      </ul></details>` });

  const vOf = s => { const g = gas(), lo = Math.log(g.b * 1.02), hi = Math.log(50); return Math.exp(lo + (hi - lo) * Number(s) / 1000); };
  const gas = () => custom ?? RG[Number($('rgG').value)];
  const T = () => Number($('rgT').value);
  function syncAB() { const g = RG[Number($('rgG').value)]; $('rgA').value = g.a; $('rgB').value = g.b; custom = null; outAB(); }
  function outAB() { const g = custom ?? RG[Number($('rgG').value)]; $('rgAo').textContent = String(g.a); $('rgBo').textContent = String(g.b); }

  function draw() {
    const g = gas(), t = T(), Pmax = Number($('rgPm').value);
    $('rgTo').textContent = `${t} K (${(t - 273.15).toFixed(0)} °C)`;
    let state, P, Vm;
    if (mode === 0) { P = Number($('rgP').value); $('rgPo').textContent = `${P} atm`; }
    else { Vm = vOf($('rgV').value); $('rgVo').textContent = `${Vm < 1 ? Vm.toFixed(3) : Vm.toFixed(2)} L/mol`; }
    const errs = RGAS.check(g, t, mode === 0 ? { P } : { Vm });
    $('rgErr').innerHTML = errs.length ? `<div class="gs-err" role="alert"><b>Cannot show this.</b><ul>${errs.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>` : '';
    if (errs.length) { $('rgS').innerHTML = $('rgTab').innerHTML = $('rgBars').innerHTML = $('rgP2').innerHTML = ''; return; }
    if (mode === 0) { state = RGAS.atPressure(g, P, t); Vm = state.Vm; }
    else { state = RGAS.atVolume(g, Vm, t); P = state?.P; }
    if (!state) { $('rgErr').innerHTML = '<div class="gs-err" role="alert"><b>Cannot show this.</b> The model has no reliable equilibrium state here.</div>'; $('rgS').innerHTML = $('rgTab').innerHTML = $('rgBars').innerHTML = $('rgP2').innerHTML = ''; return; }
    const sat = RGAS.saturation(g, t), crit = RGAS.critical(g), bc = RGAS.branchCurves(g, t, Pmax), solid = RGAS.solidNote(g, t, state.phase === 'liquid' || state.phase === 'two-phase' ? 'liquid' : 'gas');

    // ---- Z against P ----
    const PL = 54, PR = 404, PT = 14, H = 220, B = PT + H;
    const curve = RGAS.zCurve(g, t, Pmax, 200);
    const others = $('rgAll').checked && !custom ? RG.filter(x => x !== g).map(x => ({ x, c: RGAS.zCurve(x, t, Pmax, 120) })) : [];
    const allZ = [...curve, ...others.flatMap(o => o.c), ...(bc ? [...bc.metaGas, ...bc.metaLiquid] : [])].map(p => p.Z).concat([state.Z, 1]);
    const zmin = Math.max(0, Math.floor(Math.min(...allZ) * 10) / 10), zmax = Math.min(4, Math.ceil(Math.max(...allZ) * 10) / 10 + 0.1);
    const X = p => PL + (PR - PL) * p / Pmax, Y = z => B - H * (Math.min(zmax, Math.max(zmin, z)) - zmin) / (zmax - zmin);
    let s = `<rect x="${PL}" y="${PT}" width="${PR - PL}" height="${Y(1) - PT}" fill="color-mix(in srgb, var(--bad) 6%, transparent)"/><rect x="${PL}" y="${Y(1)}" width="${PR - PL}" height="${B - Y(1)}" fill="color-mix(in srgb, var(--part) 7%, transparent)"/>`;
    s += `<text x="${PR - 6}" y="${PT + 18}" text-anchor="end" font-size="15">Z &gt; 1: molecular volume wins</text><text x="${PR - 6}" y="${B - 8}" text-anchor="end" font-size="15">Z &lt; 1: attractions win</text>`;
    s += `<path d="M${PL} ${PT}V${B}H${PR}" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M${PL} ${Y(1)}H${PR}" stroke="currentColor" stroke-width="1.6" stroke-dasharray="7 5"/>`;
    for (let i = 0; i <= 4; i++) { const p = Pmax * i / 4; s += `<path d="M${X(p)} ${B}v5" stroke="currentColor"/><text x="${X(p)}" y="${B + 22}" text-anchor="${i === 4 ? 'end' : 'middle'}" font-size="17">${p}</text>`; }
    const zt = []; for (let z = Math.ceil(zmin * 5) / 5; z <= zmax + 1e-9; z += 0.2) zt.push(Number(z.toFixed(1)));
    for (const z of zt.filter((_, i) => zt.length < 8 || i % 2 === 0)) s += `<path d="M${PL - 5} ${Y(z)}h5" stroke="currentColor"/><text x="${PL - 8}" y="${Y(z) + 5}" text-anchor="end" font-size="16">${z.toFixed(1)}</text>`;
    s += `<text x="${(PL + PR) / 2}" y="${B + 46}" text-anchor="middle" font-size="17">pressure, P (atm)</text><text transform="translate(19 ${PT + H / 2}) rotate(-90)" text-anchor="middle" font-size="17">Z = PV ÷ (nRT)</text>`;
    const line = (pts, attrs) => { let d = '', prev = null; for (const p of pts) { d += `${prev && prev.phase !== p.phase ? 'M' : (d ? 'L' : 'M')}${X(p.P).toFixed(1)} ${Y(p.Z).toFixed(1)}`; prev = p; } return `<path d="${d}" fill="none" ${attrs}/>`; };
    for (const o of others) s += line(o.c, 'stroke="currentColor" stroke-width="1.2" stroke-opacity="0.45"') + (() => { const l = o.c.at(-1); return `<text x="${X(l.P) - 4}" y="${Y(l.Z) - 4}" text-anchor="end" font-size="13" fill-opacity="0.7">${o.x.f}</text>`; })();
    // metastable branches dashed, the mechanically unstable middle dotted: parts of the isotherm, never equilibrium states
    const path = pts => pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.P).toFixed(1)} ${Y(p.Z).toFixed(1)}`).join('');
    if (bc) s += [bc.metaGas, bc.metaLiquid].filter(b => b.length > 1).map(b => `<path d="${path(b)}" fill="none" stroke="var(--part)" stroke-width="2" stroke-dasharray="7 4"/>`).join('')
      + (bc.unstable.length > 1 ? `<path d="${path(bc.unstable)}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="1.5 4" stroke-opacity="0.75"/>` : '');
    s += line(curve, 'stroke="var(--part)" stroke-width="3"');
    if (sat && sat.P < Pmax) s += `<path d="M${X(sat.P)} ${PT}V${B}" stroke="var(--bad)" stroke-width="1.6" stroke-dasharray="4 3"/><text x="${X(sat.P) + 4}" y="${PT + 38}" font-size="14.5" fill="var(--bad)">model condenses</text>`;
    if (P <= Pmax) s += `<circle cx="${X(P)}" cy="${Y(state.Z)}" r="6.5" fill="var(--paper)" stroke="var(--bad)" stroke-width="3"/>`;
    $('rgS').innerHTML = s;
    $('rgKey2').textContent = bc && (bc.metaGas.length > 1 || bc.metaLiquid.length > 1 || bc.unstable.length > 1) ? ' · dashed: metastable (supersaturated vapor or superheated liquid; can last for a while, not equilibrium) · dotted: mechanically unstable (never observed). These labels compare fluid states only.' : '';
    const zMin = curve.reduce((m, p) => (p.phase === curve[0].phase && p.Z < m.Z ? p : m), curve[0]);
    $('rgSd').textContent = `${g.f} at ${t} K: Z starts at 1, ${zMin.Z < 0.999 ? `falls to ${zMin.Z.toFixed(3)} near ${Math.round(zMin.P)} atm` : 'rises from the start'}${sat && sat.P < Pmax ? `, and the model condenses at ${sat.P.toFixed(1)} atm` : ''}. Current state: Z = ${state.Z.toFixed(3)} at ${P.toFixed(1)} atm.`;

    // ---- numbers: ideal versus model ----
    const Pid = RGAS.idealP(Vm, t), Vid = RGAS.idealV(P, t), pr = RGAS.parts(g, Vm, t);
    const phase = { gas: 'gas', liquid: solid ? `condensed: the model’s liquid (real ${g.f} is a solid here)` : 'liquid (in the model)', 'two-phase': `gas and liquid together: ${(100 * state.fracLiquid).toFixed(0)}% of the molecules in the liquid`, 'gas (above the model’s critical temperature)': 'gas, above the model’s critical temperature' }[state.phase] ?? state.phase;
    $('rgTab').innerHTML = `<thead><tr><th scope="col"></th><th scope="col">Ideal gas</th><th scope="col">Model</th></tr></thead><tbody>
      ${mode === 0 ? `<tr><th scope="row">Molar volume at ${P} atm</th><td>${sci(Vid, 3)} L/mol</td><td>${sci(Vm, 3)} L/mol</td></tr>` : `<tr><th scope="row">Pressure at ${sci(Vm, 3)} L/mol</th><td>${sci(Pid, 3)} atm</td><td>${sci(P, 3)} atm</td></tr>`}
      <tr><th scope="row">Z = PV ÷ (nRT)</th><td>1 (exactly)</td><td><b>${state.Z.toFixed(3)}</b></td></tr>
      <tr><th scope="row">State (fluid model)</th><td>gas</td><td>${esc(phase)}</td></tr>
      <tr><th scope="row">Model’s critical temperature</th><td>none</td><td>${crit.Tc.toFixed(1)} K${custom ? '' : ` (measured: ${g.Tc} K)`}</td></tr></tbody>`;
    // the two effects as bars (only meaningful as a single fluid)
    const single = state.phase !== 'two-phase', zb = zBars(pr);
    $('rgBars').innerHTML = single ? `<p class="lab">The two effects on Z at this state (Z = 1 + volume effect + attraction effect)</p>
      <div class="rg-bars" aria-hidden="true"><div><span>volume</span><i style="width:${zb.wVol}%"></i><b>+${pr.volume.toFixed(3)}</b></div><div><span>attraction</span><s style="width:${zb.wAtt}%"></s><b>−${Math.abs(pr.attraction).toFixed(3)}</b></div></div>
      <p class="gs-note">1 + ${pr.volume.toFixed(3)} − ${Math.abs(pr.attraction).toFixed(3)} = ${zb.sum.toFixed(3)}</p>` : '<p class="gs-note">In the two-phase region the sample is part gas, part liquid, at the condensation pressure; one Z for a single fluid does not describe it.</p>';

    // ---- particle picture ----
    const box = 200, frac = Math.min(0.55, g.b / Vm * 0.3), N = 28, rr = rand(5);
    const pic = (n, y0, h, dens) => { const area = box * h * dens / n, r = Math.max(2.2, Math.min(11, Math.sqrt(area / Math.PI))); let out = ''; const cols = Math.ceil(Math.sqrt(n * box / h)), rows = Math.ceil(n / cols);
      for (let i = 0; i < n; i++) { const cx = (i % cols + 0.5 + (rr() - 0.5) * 0.6) * box / cols, cy = y0 + (Math.floor(i / cols) + 0.5 + (rr() - 0.5) * 0.6) * h / rows; out += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="var(--part)" fill-opacity="0.85"/>`; } return out; };
    let ps = `<rect x="1" y="1" width="198" height="198" fill="var(--paper-2)" stroke="currentColor" stroke-width="2"/>`;
    if (state.phase === 'two-phase') { const hl = Math.max(30, 170 * state.fracLiquid * state.sat.Vl / Vm + 30); ps += `<rect x="2" y="${198 - hl}" width="196" height="${hl}" fill="color-mix(in srgb, var(--part) 18%, transparent)"/>` + pic(18, 198 - hl, hl, 0.5) + pic(6, 2, 198 - hl - 4, 0.02); }
    else ps += pic(N, 2, 196, frac);
    $('rgP2').innerHTML = ps;
    $('rgCap').textContent = state.phase === 'two-phase' ? 'Liquid below, gas above: the attractions have won completely for the molecules in the liquid.'
      : frac > 0.2 ? 'Crowded: the molecules fill a large part of the space.' : frac > 0.03 ? 'Molecules close enough to feel each other’s attractions.' : 'Molecules far apart: nearly ideal.';
    // ---- the particle-level reason ----
    const dz = state.Z - 1;
    const why = state.phase === 'two-phase' ? `At ${t} K, below the model’s critical temperature of ${crit.Tc.toFixed(0)} K, the gas condenses at ${state.sat.P.toFixed(1)} atm: the molecules are slow enough, and close enough, for attractions to hold them together as a liquid. Squeezing further only turns more gas into liquid, at constant pressure.`
      : state.phase === 'liquid' ? 'The sample is a liquid in the model: the molecules are almost touching, so it hardly compresses, and Z rises steeply with pressure. The model’s liquid is only rough.'
        : Math.abs(dz) < 0.01 ? `Z is within 1% of 1: the molecules are far apart (their own volume is a tiny fraction of the container) and attractions barely affect their collisions with the walls. The ideal gas law works well here.`
          : dz < 0 ? `Z = ${state.Z.toFixed(3)} < 1: attractions win. Molecules about to hit the wall are pulled back by their neighbors, so they push less hard: the gas ${mode === 0 ? `takes up ${zPercent(state.Z).toFixed(0)}% less volume` : `exerts ${zPercent(state.Z).toFixed(0)}% less pressure`} than the ideal gas law predicts. ${t < RGAS.boyleT(g) ? 'Raise the temperature or lower the pressure to move towards Z = 1.' : ''}`
            : `Z = ${state.Z.toFixed(3)} > 1: the molecules’ own volume wins. They fill ${state.Z > 1.3 ? 'a large' : 'a noticeable'} part of the container, leaving less free space, and they repel at close range, so the gas ${mode === 0 ? `takes up ${zPercent(state.Z).toFixed(0)}% more volume` : `exerts ${zPercent(state.Z).toFixed(0)}% more pressure`} than the ideal gas law predicts.${t > RGAS.boyleT(g) ? ` At ${t} K this gas is above the model’s Boyle temperature (${RGAS.boyleT(g).toFixed(0)} K), so attractions never win at any pressure.` : ''}`;
    const vdwNote = state.phase === 'two-phase' && state.vdw ? ` At this molar volume the van der Waals equation by itself would give ${state.vdw.P.toFixed(1)} atm${state.vdw.P < 0 ? ' (a negative pressure: a liquid stretched under tension)' : ''}, a ${state.vdw.stability === 'unstable' ? 'mechanically unstable state (pressure rising as the volume grows), which is never observed' : state.vdw.branch === 'gas' ? 'metastable supersaturated vapor, which can exist briefly but would condense' : 'metastable superheated liquid, which can exist briefly but would boil'}. At equilibrium the sample is liquid and gas together at ${state.sat.P.toFixed(1)} atm.` : '';
    const altNote = mode === 0 && state.alt ? ` The equation also allows a metastable ${state.alt.branch === 'gas' ? 'supersaturated vapor' : 'superheated liquid'} at this pressure (the dashed curve), which can exist briefly but is not the equilibrium state.` : '';
    $('rgWhy').textContent = why + vdwNote + altNote + (solid ? ' ' + solid : '');
    // ---- van der Waals corrections ----
    const rt = RGAS.R * t;
    $('rgVdw').innerHTML = state.phase === 'two-phase' ? '<p class="gs-note">Choose a state outside the two-phase region to see the two terms.</p>'
      : `<ol class="steps"><li>Ideal: P = RT ÷ Vm = (0.08206)(${t}) ÷ ${sci(Vm, 4)} = ${sci(rt / Vm, 4)} atm.</li>
        <li>Volume correction: RT ÷ (Vm − b) = ${sci(rt, 4)} ÷ (${sci(Vm, 4)} − ${g.b}) = ${sci(rt / (Vm - g.b), 4)} atm, higher than ideal because the free volume is smaller.</li>
        <li>Attraction correction: a ÷ Vm² = ${g.a} ÷ ${sci(Vm, 4)}² = ${sci(g.a / Vm ** 2, 4)} atm, subtracted.</li>
        <li>Model: P = ${sci(rt / (Vm - g.b), 4)} − ${sci(g.a / Vm ** 2, 4)} = ${sci(P, 4)} atm; Z = ${state.Z.toFixed(3)}.</li></ol>
        <p class="gs-note">Boyle temperature a ÷ (Rb) = ${RGAS.boyleT(g).toFixed(0)} K: below it, the curve dips below Z = 1 at low pressure. Critical temperature 8a ÷ (27Rb) = ${crit.Tc.toFixed(1)} K.</p>`;
  }
  onChips(host, 'rgm', i => { mode = i; $('rgPw').hidden = mode !== 0; $('rgVw').hidden = mode !== 1; draw(); });
  $('rgG').addEventListener('input', () => { syncAB(); draw(); });
  ['rgT', 'rgP', 'rgV', 'rgPm'].forEach(id => $(id).addEventListener('input', draw));
  $('rgAll').addEventListener('change', draw);
  // moving one slider changes only that constant: the other keeps the gas's exact table value (the sliders' steps
  // cannot represent every table value, e.g. b = 0.0427 or a = 0.0342)
  ['rgA', 'rgB'].forEach(id => $(id).addEventListener('input', () => { const base = RG[Number($('rgG').value)], prev = custom ?? base;
    custom = { id: 'custom', f: `custom (from ${base.f})`, a: id === 'rgA' ? Number($('rgA').value) : prev.a, b: id === 'rgB' ? Number($('rgB').value) : prev.b }; outAB(); draw(); }));
  $('rgReset').addEventListener('click', () => { syncAB(); draw(); });
  syncAB(); draw();
}

export default { '4.11': m411, '4.12': m412, '4.13': m413, '4.14': m414, '4.15': m415, '4.16': m416 };
