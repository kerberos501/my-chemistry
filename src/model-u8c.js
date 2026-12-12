// M8.3 — the potential ladder (Phase P8-B), mounted for lesson 8.3. The available reduction couples are drawn as rungs in
// order of E° (strongest oxidizing agent at the top). Choose two couples: the higher one is the cathode, E°cell = E°cathode −
// E°anode, and the overall reaction is shown. Reverse the cell, or double a half-reaction, to see what changes and what does
// not. Every potential comes from src/cell.js (USGS WATEQ4F log K, A9.30); couples without a value are listed as
// unavailable, with no number. Lesson 8.4 mounts the same ladder data in triangle mode (E°, n, ΔG°, K), at the end of
// this file; the numbers come from triangle() in src/cell.js.
import { esc, shell, chips, onChips, dataTable, putTable, SVGT } from './model-kit.js';
import { COUPLES, UNAVAILABLE, ladder, cell, eStd, halfText, volts, cautions, triangle, pow10 } from './cell.js';

/** Rows for the data table: half-reaction and E° (3 decimal places), top of the ladder first. */
export const ladderRows = () => ladder().map(c => [halfText(c), volts(eStd(c))]);

/** Everything the panel shows for two chosen couples. reversed: the cell written the other way round; doubled: the
 *  cathode half-reaction written with every coefficient doubled. */
export function compute(idA, idB, { reversed = false, doubled = false } = {}) {
  const x = cell(idA, idB), ec = eStd(x.cathode), ea = eStd(x.anode);
  const lines = [
    ['Cathode (reduction)', `${x.cathodeHalf}    E° = ${volts(ec)}`],
    ['Anode (oxidation)', `${x.anodeHalf}    (its reduction has E° = ${volts(ea)})`],
    ['E°cell', `E°cathode − E°anode = ${volts(ec)} − (${volts(ea)}) = ${volts(x.Ecell)}`],
    ['Overall', `${x.text}    n = ${x.n}`],
  ];
  if (reversed) lines.push(['Written the other way round', `${x.reverseText}    E°cell = ${volts(x.reverseE)}: negative, so this direction is not spontaneous; the reaction above runs instead`]);
  if (doubled) lines.push(['Cathode half doubled', `${halfText(x.cathode, 2)}    E° = ${volts(eStd(x.cathode, 2))}: unchanged, because a potential is energy per unit charge`]);
  return { cell: x, ec, ea, lines, cautions: cautions(x), unchangedByDoubling: Math.abs(eStd(x.cathode, 2) - ec) < 1e-12 };
}

function mount(host) {
  let a = COUPLES.findIndex(c => c.id === 'zn'), b = COUPLES.findIndex(c => c.id === 'cu'), reversed = false, doubled = false, revealed = false;
  const $ = shell(host, { label: 'potential ladder', title: 'The potential ladder',
    sub: 'Pick two couples, predict which is the cathode, then read E°cell. Reverse the cell or double a half-reaction to see what changes.',
    body: `<div>${chips('m83a', COUPLES.map(c => c.label), a, 'First couple')}</div><div>${chips('m83b', COUPLES.map(c => c.label), b, 'Second couple')}</div>
      <div class="chips" role="group" aria-label="Options"><button type="button" id="m83rev" aria-pressed="false">Write the cell the other way round</button><button type="button" id="m83dbl" aria-pressed="false">Double the cathode half-reaction</button></div>
      <div id="m83p" aria-live="polite"></div>
      <div class="scroll fig-scroll"><svg id="m83g" viewBox="0 0 520 330" role="img" aria-labelledby="m83gt m83gd"><title id="m83gt">Standard reduction potentials in order</title><desc id="m83gd"></desc><g id="m83gg" ${SVGT}></g></svg></div>
      <div id="m83r" aria-live="polite"></div>
      <div id="m83d"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>Each E° is calculated from equilibrium constants in the U.S. Geological Survey’s WATEQ4F data, at 298.15 K, with dissolved ions at 1 mol/kg and the standard hydrogen electrode defined as 0 V, and rounded to 0.1 mV; every E°cell is the difference of the rounded values. Published tables of electrode potentials can differ from these values by a few millivolts.</li>
        <li>Rungs are evenly spaced in order of E°; the ladder is not to scale.</li>
        <li>O₂/H₂O is the reduction of oxygen in acid on an inert platinum electrode. Very active metals such as sodium and calcium would lie far below zinc; they react with water, and they are not offered here.</li>
        <li>E°cell says which direction is spontaneous under standard conditions; it says nothing about how fast the reaction goes.</li>
        <li>Potentials of two half-reactions are never added to make a third half-reaction; lesson 8.4 shows how that is done.</li>
        <li>Not offered, because they are not in the data used here, or because their published values disagree or have not been checked against a second source: ${UNAVAILABLE.map(u => esc(u.label)).join(', ')}.</li></ul></details>` });

  const draw = () => {
    const L = ladder(), r = compute(COUPLES[a].id, COUPLES[b].id, { reversed, doubled }), y = i => 30 + i * 44;
    let g = `<path d="M125 18V${y(L.length - 1) + 12}" stroke="currentColor" stroke-width="1"/><text x="125" y="12" text-anchor="start" font-size="10">stronger oxidizing agents (left side) ↑</text><text x="125" y="${y(L.length - 1) + 26}" text-anchor="start" font-size="10">stronger reducing agents (right side) ↓</text>`;
    L.forEach((c, i) => {
      const role = c === r.cell.cathode ? 'cathode' : c === r.cell.anode ? 'anode' : '';
      g += `<path d="M125 ${y(i)}H${role ? 280 : 265}" stroke="currentColor" stroke-width="${role ? 3 : 1}"${role === 'anode' ? ' stroke-dasharray="6 3"' : ''}/>`;
      g += `<text x="118" y="${y(i) + 4}" text-anchor="end" font-size="12">${esc(c.label)}${c.referenceOnly ? ' (ref.)' : ''}</text><text x="286" y="${y(i) + 4}" font-size="12">${revealed || !role ? volts(eStd(c)) : '?'}</text>`;
      if (role) g += `<text x="358" y="${y(i) + 4}" font-size="11">${role === 'cathode' ? 'cathode: reduction' : 'anode: oxidation'}</text>`;
    });
    const ic = L.indexOf(r.cell.cathode), ia = L.indexOf(r.cell.anode);
    if (revealed) g += `<path d="M348 ${y(ia) - 4}V${y(ic) + 6}" stroke="currentColor" stroke-width="1.6" marker-end="url(#m83m)"/><text x="358" y="${(y(ia) + y(ic)) / 2 + 4}" font-size="11">E°cell = ${volts(r.cell.Ecell)}</text>`;
    $('m83gg').innerHTML = `<defs><marker id="m83m" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>${g}`;
    $('m83gd').textContent = `Rungs from top to bottom: ${L.map(c => `${c.label} ${volts(eStd(c))}`).join('; ')}. Chosen: ${r.cell.cathode.label} is the cathode (solid line) and ${r.cell.anode.label} the anode (dashed line)${revealed ? `; E°cell = ${volts(r.cell.Ecell)}` : ''}.`;
    $('m83r').innerHTML = revealed ? r.lines.map(([k, v]) => `<div class="m81-line"><span>${esc(k)}:</span> ${esc(v)}</div>`).join('') + `<p class="m81-why">Positive E°cell: the reaction runs spontaneously as written under standard conditions. The couple higher on the ladder is reduced; the metal or species lower down is the reducing agent.</p>` + (r.cautions.length ? `<p class="m81-why"><b>Caution.</b> ${r.cautions.map(esc).join(' ')}</p>` : '') : '';
    putTable($('m83d'), dataTable('All couples, strongest oxidizing agent first', ['Reduction half-reaction', 'E° (V)'], ladderRows()) + `<p class="m81-why">Not available: ${UNAVAILABLE.map(u => `${esc(u.label)} (${esc(u.why)})`).join('; ')}.</p>`);
  };
  const predict = () => {
    if (a === b) { revealed = false; $('m83p').innerHTML = '<p>Choose two different couples.</p>'; $('m83r').innerHTML = ''; return; }
    revealed = false; draw();
    const [p, q] = [COUPLES[a], COUPLES[b]];
    $('m83p').innerHTML = `<p><b>Predict first.</b> Which couple is reduced at the cathode?</p><div class="chips" role="group" aria-label="Your prediction"><button type="button" data-p83="${p.id}">${esc(p.label)}</button><button type="button" data-p83="${q.id}">${esc(q.label)}</button><button type="button" data-p83="skip">Show me without predicting</button></div>`;
    host.querySelectorAll('[data-p83]').forEach(btn => btn.addEventListener('click', () => {
      const r = compute(p.id, q.id), k = btn.dataset.p83; revealed = true; draw();
      $('m83p').innerHTML = `<p>${k === 'skip' ? '' : k === r.cell.cathode.id ? '<b>Right.</b> ' : '<b>Not quite.</b> '}${esc(r.cell.cathode.label)} has the higher (more positive) E°, so it is reduced.</p>`;
    }));
  };
  onChips(host, 'm83a', i => { a = i; predict(); });
  onChips(host, 'm83b', i => { b = i; predict(); });
  for (const [id, set] of [['m83rev', v => { reversed = v; }], ['m83dbl', v => { doubled = v; }]]) $(id).addEventListener('click', e => { const v = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', String(v)); set(v); if (a !== b) draw(); });
  predict();
}

/* ---- triangle mode (lesson 8.4) ---------------------------------------------------------------------------------------- */
const signed = (v, d) => `${v < 0 ? '−' : v > 0 ? '+' : ''}${Math.abs(v).toFixed(d)}`;
/** The values shown at the corners, and in the table, for a triangle() result. */
export function triangleRows(t) {
  return [['E°cell', `${signed(t.E, 4)} V`], ['n', String(t.n)], ['ΔG° = −nFE°', `${signed(t.dG, 2)} kJ/mol`], ['ln K = nFE°/(RT)', signed(t.lnK, 2)], ['log₁₀K', signed(t.log10K, 2)],
    ['K', pow10(t.log10K, 2)], ['Under standard conditions', t.signs]];
}

function mountTriangle(host) {
  let a = COUPLES.findIndex(c => c.id === 'zn'), b = COUPLES.findIndex(c => c.id === 'cu'), doubled = false, reversed = false;
  const $ = shell(host, { label: 'potential ladder, triangle mode', title: 'E°, ΔG° and K',
    sub: 'Pick two couples. The triangle links E°cell, ΔG° and K; double or reverse the reaction and watch which numbers change.',
    body: `<div>${chips('m84a', COUPLES.map(c => c.label), a, 'First couple')}</div><div>${chips('m84b', COUPLES.map(c => c.label), b, 'Second couple')}</div>
      <div class="chips" role="group" aria-label="Options"><button type="button" id="m84dbl" aria-pressed="false">Double the reaction</button><button type="button" id="m84rev" aria-pressed="false">Write it the other way round</button></div>
      <p id="m84eq" class="m81-line"></p>
      <div class="scroll fig-scroll"><svg id="m84g" viewBox="0 0 520 300" role="img" aria-labelledby="m84gt m84gd"><title id="m84gt">The E°, ΔG° and K triangle</title><desc id="m84gd"></desc><g id="m84gg" ${SVGT}></g></svg></div>
      <div id="m84r" aria-live="polite"></div>
      <div id="m84d"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>Standard conditions at 298.15 K and 1 bar, dissolved ions at 1 mol/kg; E° from the U.S. Geological Survey’s WATEQ4F data, rounded to 0.1 mV; F = 96 485.33 C/mol and R = 8.314 J/(mol·K), exact.</li>
        <li>ΔG° is per mole of the reaction as written, so it follows the coefficients; E° does not.</li>
        <li>K is shown as a power of ten, because it is often far too large or small to write out. None of these numbers says how fast the reaction goes.</li>
        <li>Na⁺/Na and Ca²⁺/Ca are reference values: those metals react with water.</li></ul></details>` });
  const draw = () => {
    if (a === b) { $('m84r').innerHTML = '<p>Choose two different couples.</p>'; return; }
    const t = triangle(COUPLES[a].id, COUPLES[b].id, { doubled, reversed }), c = cautions(t.cell);
    $('m84eq').innerHTML = `<span>Reaction as written:</span> ${esc(t.text)}`;
    const v = triangleRows(t);
    let g = `<path d="M260 40L80 250H440Z" fill="none" stroke="currentColor" stroke-width="1.4"/>`;
    g += `<text x="260" y="26" text-anchor="middle" font-size="13">E°cell = ${esc(v[0][1])}</text><text x="70" y="275" text-anchor="middle" font-size="13">ΔG° = ${esc(v[2][1])}</text><text x="450" y="275" text-anchor="middle" font-size="13">K = 10</text><text x="476" y="266" font-size="10">${esc(signed(t.log10K, 2))}</text>`;
    g += `<text x="150" y="140" text-anchor="end" font-size="11">ΔG° = −nFE°</text><text x="370" y="140" font-size="11">ln K = nFE°/(RT)</text><text x="260" y="268" text-anchor="middle" font-size="11">ΔG° = −RT ln K</text><text x="260" y="175" text-anchor="middle" font-size="12">n = ${t.n}</text>`;
    $('m84gg').innerHTML = g;
    $('m84gd').textContent = `Triangle with corners E°cell ${v[0][1]}, ΔG° ${v[2][1]} and K = 10 to the power ${signed(t.log10K, 2)}, for n = ${t.n}. Sides: ΔG° = −nFE°; ln K = nFE°/(RT); ΔG° = −RT ln K. ${t.signs}.`;
    $('m84r').innerHTML = `<p class="m81-why">${esc(t.signs)}.${doubled ? ' Doubled: n, ΔG° and ln K are twice as large; E° is unchanged.' : ''}${reversed ? ' Reversed: E°, ΔG° and ln K change sign, so K becomes 1/K.' : ''}</p>` + (c.length ? `<p class="m81-why"><b>Caution.</b> ${c.map(esc).join(' ')}</p>` : '');
    putTable($('m84d'), dataTable('The values, with their equations', ['Quantity', 'Value'], v));
  };
  onChips(host, 'm84a', i => { a = i; draw(); });
  onChips(host, 'm84b', i => { b = i; draw(); });
  for (const [id, set] of [['m84dbl', x => { doubled = x; }], ['m84rev', x => { reversed = x; }]]) $(id).addEventListener('click', e => { const x = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', String(x)); set(x); draw(); });
  draw();
}

export default { '8.3': mount, '8.4': mountTriangle };
