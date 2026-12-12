// M8.2 — the galvanic cell (Phase P8-B), mounted for lesson 8.2. Two metal electrodes in solutions of their own ions,
// joined by a wire through a lamp and by a KNO₃ salt bridge. Nine views walk from the whole cell to why the current stops
// without the bridge. Electrons move only along the wire; ions move only in the solutions and the bridge (the moving
// carriers are K⁺ and NO₃⁻ in the bridge, each labelled). Which electrode is the anode comes from src/cell.js (WATEQ4F
// potentials); this file only draws. The pure functions below (flows, describe, wirePoint, bridgePoint) are tested.
// Motion: off under prefers-reduced-motion (static labelled arrows instead), paused when the page or model is hidden, and
// no animation loop runs while paused.
import { esc, shell, chips, onChips, slider, dataTable, putTable, SVGT, still } from './model-kit.js';
import { cell, massChange, BRIDGE } from './cell.js';

export const CELLS = [['zn', 'cu'], ['zn', 'ag'], ['cu', 'ag']];
export const VIEWS = ['The whole cell', 'Anode and cathode', 'Electrons in the wire', 'Ions in the salt bridge', 'The two half-reactions',
  'Electrode masses', 'Cell notation', 'Salt bridge removed', 'Why the current stops'];

/* Geometry: left beaker holds the anode, right beaker the cathode. */
const WIRE = [[110, 92], [110, 36], [390, 36], [390, 92]];          // anode top → up → across (through the lamp) → cathode top
const BRIDGE_PATH = [[170, 170], [170, 112], [330, 112], [330, 170]]; // anode compartment → up → across → cathode compartment
const len = p => p.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
function along(p, f) {
  let d = Math.max(0, Math.min(1, f)) * len(p);
  for (let i = 1; i < p.length; i++) {
    const s = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (d <= s) { const u = s ? d / s : 0; return [p[i - 1][0] + u * (p[i][0] - p[i - 1][0]), p[i - 1][1] + u * (p[i][1] - p[i - 1][1])]; }
    d -= s;
  }
  return p.at(-1);
}
/** A point on the wire, f = 0 at the anode and 1 at the cathode: electrons travel with increasing f. */
export const wirePoint = f => along(WIRE, f);
/** A point in the bridge, f = 0 at the anode end and 1 at the cathode end. */
export const bridgePoint = f => along(BRIDGE_PATH, f);
export const onWire = ([x, y]) => (Math.abs(x - 110) < 1e-9 && y >= 36 - 1e-9 && y <= 92 + 1e-9) || (Math.abs(y - 36) < 1e-9 && x >= 110 - 1e-9 && x <= 390 + 1e-9) || (Math.abs(x - 390) < 1e-9 && y >= 36 - 1e-9 && y <= 92 + 1e-9);
export const inBridge = ([x, y]) => (Math.abs(x - 170) < 1e-9 && y >= 112 - 1e-9 && y <= 170 + 1e-9) || (Math.abs(y - 112) < 1e-9 && x >= 170 - 1e-9 && x <= 330 + 1e-9) || (Math.abs(x - 330) < 1e-9 && y >= 112 - 1e-9 && y <= 170 + 1e-9);

/** What moves, where, and which way, for a cell; with the bridge removed nothing carries a sustained current. */
export function flows(c, bridge) {
  if (!bridge) return [];
  const an = c.anode.red[0][0], cat = c.cathode.red[0][0];
  return [
    { carrier: 'e⁻', where: 'the wire (through the lamp)', from: `${an} electrode (anode)`, to: `${cat} electrode (cathode)`, why: 'released by the oxidation, taken in by the reduction' },
    { carrier: BRIDGE.anion, where: 'the salt bridge', from: 'the cathode side', to: 'the anode compartment', why: `balances the ${c.anode.ox[0][0]} ions being formed` },
    { carrier: BRIDGE.cation, where: 'the salt bridge', from: 'the anode side', to: 'the cathode compartment', why: `replaces the positive charge of the ${c.cathode.ox[0][0]} ions being removed` },
  ];
}

/** The explanation for a view (index into VIEWS). */
export function describe(c, view, bridge, mol = 0.010) {
  const an = c.anode.red[0][0], cat = c.cathode.red[0][0], m = massChange(c, mol);
  const g = x => `${x < 0 ? '−' : '+'}${Math.abs(x).toFixed(3)} g`;
  return [
    `A ${an} electrode in ${c.anode.ox[0][0]}(aq) and a ${cat} electrode in ${c.cathode.ox[0][0]}(aq), joined by a wire through a lamp and by a salt bridge of ${BRIDGE.salt}(aq). ${bridge ? 'The circuit is complete, so the lamp glows.' : 'The salt bridge is out, so the lamp is dark.'}`,
    `${an} is oxidized, so the ${an} electrode is the anode; ${c.cathode.ox[0][0]} is reduced at the ${cat} electrode, the cathode. In a galvanic cell the anode is the negative electrode, because electrons are released there.`,
    `Electrons leave the anode, travel through the wire and the lamp, and enter the cathode. They never enter the solutions or the salt bridge.`,
    bridge ? `In the bridge, ${BRIDGE.anion} ions move toward the anode compartment, where ${c.anode.ox[0][0]} ions are being made, and ${BRIDGE.cation} ions move toward the cathode compartment, where ${c.cathode.ox[0][0]} ions are being used up. Each compartment stays electrically neutral.` : 'With the bridge out there is no path for ions between the compartments.',
    `Anode (oxidation): ${c.anodeHalf}. Cathode (reduction): ${c.cathodeHalf}. Together: ${c.text}, with n = ${c.n}.`,
    `When ${(mol * 1000).toFixed(1)} mmol of electrons pass, the ${an} anode changes by ${g(m.anode)} and the ${cat} cathode by ${g(m.cathode)}: the anode dissolves and metal plates onto the cathode.`,
    `Cell notation: ${c.notation}. The anode is written on the left, | is a boundary between phases, and || is the salt bridge.`,
    `The salt bridge is removed. The two half-reactions are unchanged and so are the standard potentials, but no ions can now cross between the compartments.`,
    `Without an ionic path, the first few electrons to move leave a positive excess of ${c.anode.ox[0][0]} ions in the anode compartment and a negative excess in the cathode compartment. That separated charge opposes any further transfer almost at once, so the sustained current stops. The electrodes have not run out of electrons; the circuit is simply incomplete.`,
  ][view];
}

function mount(host) {
  let ci = 0, view = 0, bridge = true, mol = 0.010, playing = !still(), t = 0, raf = 0, timer = 0, predicted = false;
  const $ = shell(host, { label: 'galvanic cell', title: 'Inside a galvanic cell',
    sub: 'Step through the cell, run the motion, and take the salt bridge out to see what it does.',
    body: `<div>${chips('m82c', CELLS.map(([a, b]) => { const c = cell(a, b); return `${c.anode.red[0][0]} and ${c.cathode.red[0][0]}`; }), ci, 'Cell')}</div>
      <div class="chips" role="group" aria-label="Views"><button type="button" id="m82prev">Previous view</button><button type="button" id="m82next">Next view</button>
        <button type="button" id="m82bridge" aria-pressed="true">Salt bridge in</button><button type="button" id="m82play" aria-pressed="false">Run the motion</button></div>
      <p id="m82v" class="m81-why"></p>
      <div class="scroll fig-scroll"><svg id="m82g" viewBox="0 0 520 320" role="img" aria-labelledby="m82gt m82gd"><title id="m82gt">Galvanic cell</title><desc id="m82gd"></desc><g id="m82gg" ${SVGT}></g></svg></div>
      <div id="m82p" aria-live="polite"></div>
      <div class="ctrl" id="m82mc" hidden>${slider('m82m', 'electrons transferred (mmol)', 1, 20, 1, 10)}</div>
      <div id="m82d"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>Each metal dips into a solution of its own ions; the salt bridge holds KNO₃(aq), whose ions do not react at either electrode.</li>
        <li>Which electrode is the anode comes from the standard potentials of the two couples, from the U.S. Geological Survey’s WATEQ4F data (lesson 8.3). The motion shows direction only, not speed or how many particles move.</li>
        <li>Electrons move only in the metal wire; ions move only in the solutions and the bridge. The dots are labels for carriers, not to scale.</li>
        <li>Masses use the molar masses in the book (Zn 65.38, Cu 63.55, Ag 107.87 g/mol).</li></ul></details>` });

  const c = () => cell(...CELLS[ci]);
  const arrow = (x1, y1, x2, y2, lab, lx, ly) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="currentColor" stroke-width="1.6" marker-end="url(#m82a)"/>${lab ? `<text x="${lx}" y="${ly}" text-anchor="middle" font-size="12">${lab}</text>` : ''}`;
  const draw = () => {
    const x = c(), an = x.anode.red[0][0], cat = x.cathode.red[0][0], roles = view >= 1, m = massChange(x, mol);
    let g = `<defs><marker id="m82a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>`;
    // beakers and solutions
    for (const [bx, ion] of [[40, x.anode.ox[0][0]], [300, x.cathode.ox[0][0]]]) g += `<rect x="${bx}" y="150" width="180" height="140" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="${bx + 2}" y="170" width="176" height="118" fill="var(--part)" opacity="0.12"/><text x="${bx + 150}" y="280" text-anchor="middle" font-size="12">${ion}(aq)</text>`;
    // electrodes
    g += `<rect x="100" y="92" width="20" height="170" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="380" y="92" width="20" height="170" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
    g += `<text x="128" y="196" font-size="13">${an}</text><text x="372" y="196" text-anchor="end" font-size="13">${cat}</text>`;
    if (roles) g += `<text x="128" y="212" font-size="11">anode (−)</text><text x="128" y="226" font-size="11">oxidation</text><text x="372" y="212" text-anchor="end" font-size="11">cathode (+)</text><text x="372" y="226" text-anchor="end" font-size="11">reduction</text>`;
    // wire and lamp
    g += `<path d="M110 92V36H390V92" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="250" cy="36" r="13" fill="${bridge ? 'var(--hi)' : 'var(--paper)'}" stroke="currentColor"/><text x="250" y="20" text-anchor="middle" font-size="11">lamp ${bridge ? 'on' : 'off'}</text>`;
    // salt bridge
    g += bridge ? `<path d="M170 170V112H330V170" fill="none" stroke="currentColor" stroke-width="12" opacity="0.18"/><path d="M170 170V112H330V170" fill="none" stroke="currentColor" stroke-width="1"/><text x="250" y="104" text-anchor="middle" font-size="11">salt bridge, ${BRIDGE.salt}(aq)</text>`
      : `<text x="250" y="120" text-anchor="middle" font-size="12">no salt bridge</text>`;
    // carriers
    const showE = bridge && view !== 1 && view !== 6, showI = bridge && (view === 0 || view === 3 || view === 4);
    if (showE) {
      if (playing) for (let k = 0; k < 5; k++) { const [px, py] = wirePoint((t + k / 5) % 1); g += `<text x="${px.toFixed(1)}" y="${(py + 4).toFixed(1)}" text-anchor="middle" font-size="12">e⁻</text>`; }
      else g += arrow(170, 27, 220, 27, 'e⁻', 195, 21) + arrow(280, 27, 330, 27, 'e⁻', 305, 21);   // just above the wire, pointing anode → cathode
    }
    if (showI) {
      if (playing) for (let k = 0; k < 3; k++) {
        const [kx, ky] = bridgePoint((t + k / 3) % 1), [nx, ny] = bridgePoint(1 - ((t + k / 3) % 1));
        g += `<text x="${kx.toFixed(1)}" y="${(ky + 4).toFixed(1)}" text-anchor="middle" font-size="11">K⁺</text><text x="${nx.toFixed(1)}" y="${(ny + 4).toFixed(1)}" text-anchor="middle" font-size="11">NO₃⁻</text>`;
      } else g += arrow(212, 126, 288, 126, '', 0, 0) + `<text x="206" y="130" text-anchor="end" font-size="11">K⁺</text>` + arrow(288, 144, 212, 144, '', 0, 0) + `<text x="294" y="148" font-size="11">NO₃⁻</text>`;
    }
    if (view === 5) g += `<text x="110" y="310" text-anchor="middle" font-size="12">${m.anode < 0 ? '−' : '+'}${Math.abs(m.anode).toFixed(3)} g</text><text x="390" y="310" text-anchor="middle" font-size="12">+${m.cathode.toFixed(3)} g</text>`;
    if (view === 6) g += `<text x="260" y="312" text-anchor="middle" font-size="12">${esc(x.notation)}</text>`;
    if (!bridge && view >= 7) g += `<text x="110" y="140" text-anchor="middle" font-size="11">excess +</text><text x="390" y="140" text-anchor="middle" font-size="11">excess −</text>`;
    $('m82gg').innerHTML = g;
    $('m82gd').textContent = `${VIEWS[view]}. ${describe(x, view, bridge, mol)}${playing ? '' : ' Arrows show directions: e⁻ along the wire from anode to cathode; in the bridge K⁺ toward the cathode side and NO₃⁻ toward the anode side.'}`;
  };
  const text = () => {
    const x = c();
    $('m82v').innerHTML = `<b>View ${view + 1} of ${VIEWS.length}: ${esc(VIEWS[view])}.</b> ${esc(describe(x, view, bridge, mol))}`;
    $('m82mc').hidden = view !== 5;
    const rows = flows(x, bridge).map(f => [f.carrier, f.where, f.from, f.to, f.why]);
    putTable($('m82d'), rows.length ? dataTable('What moves, and which way', ['Carrier', 'Where', 'From', 'To', 'Why'], rows) : '<p>With the salt bridge out, no sustained current flows: no carrier is moving through the circuit.</p>');
    if (view === 1 && !predicted) {
      const [a, b] = [x.anode.red[0][0], x.cathode.red[0][0]].sort();
      $('m82p').innerHTML = `<p><b>Predict first.</b> Which electrode is the anode, where oxidation happens?</p><div class="chips" role="group" aria-label="Your prediction">${[a, b].map(e => `<button type="button" data-p82="${e}">${e}</button>`).join('')}<button type="button" data-p82="skip">Show me without predicting</button></div>`;
      host.querySelectorAll('[data-p82]').forEach(btn => btn.addEventListener('click', () => {
        predicted = true; const k = btn.dataset.p82;
        $('m82p').innerHTML = `<p>${k === 'skip' ? '' : k === x.anode.red[0][0] ? '<b>Right.</b> ' : '<b>Not quite.</b> '}${esc(x.anode.red[0][0])} is oxidized: it is the more easily oxidized metal of the two (lesson 8.3 puts numbers on this).</p>`;
      }));
    } else if (view !== 1) $('m82p').innerHTML = '';
    draw();
  };
  // ---- the loop: only while playing, and only while the model is on screen and the page is visible ----
  const onScreen = () => { const r = host.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0 && document.visibilityState !== 'hidden'; };
  let last = 0;
  const stop = () => { cancelAnimationFrame(raf); clearTimeout(timer); raf = 0; timer = 0; last = 0; };
  const tick = now => {
    raf = 0;
    if (!host.isConnected || !playing) return stop();
    if (!onScreen()) { last = 0; timer = setTimeout(() => { timer = 0; tick(performance.now()); }, 400); return; }
    if (last) t = (t + (now - last) / 4000) % 1;
    last = now; draw(); raf = requestAnimationFrame(tick);
  };
  const setPlaying = p => {
    playing = p; stop();
    $('m82play').setAttribute('aria-pressed', String(p)); $('m82play').textContent = p ? 'Pause the motion' : 'Run the motion';
    if (p) raf = requestAnimationFrame(tick); else draw();
  };
  document.addEventListener('visibilitychange', () => { if (playing && document.visibilityState === 'visible' && !raf && !timer) raf = requestAnimationFrame(tick); });
  onChips(host, 'm82c', i => { ci = i; predicted = false; text(); });
  $('m82prev').addEventListener('click', () => { view = Math.max(0, view - 1); if (view < 7) bridge = true; syncBridge(); text(); });
  $('m82next').addEventListener('click', () => { view = Math.min(VIEWS.length - 1, view + 1); if (view >= 7) bridge = false; syncBridge(); text(); });
  const syncBridge = () => { $('m82bridge').setAttribute('aria-pressed', String(bridge)); $('m82bridge').textContent = bridge ? 'Salt bridge in' : 'Salt bridge out'; };
  $('m82bridge').addEventListener('click', () => { bridge = !bridge; syncBridge(); text(); });
  $('m82play').addEventListener('click', () => setPlaying(!playing));
  $('m82m').addEventListener('input', e => { mol = Number(e.target.value) / 1000; $('m82mo').textContent = `${e.target.value} mmol`; text(); });
  $('m82mo').textContent = '10 mmol';
  text(); setPlaying(playing);
}

export default { '8.2': mount };
