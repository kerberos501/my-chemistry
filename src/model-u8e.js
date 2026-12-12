// M8.5 — the electrolysis lab (Phase P8-D), mounted for lesson 8.6. Three systems, each drawn as it is: molten NaCl in a
// heated cell with the products kept apart; concentrated brine in a cell with a separator (and a dilute-solution
// condition that changes the anode product); copper plating with a copper anode and the object as the cathode, where
// current, time and Faradaic efficiency set the masses. An external supply drives every cell: electrons move in the
// wires (into the supply from the anode, out of it to the cathode); ions carry the charge in the electrolyte. The
// drawing is static (no motion), so reduced-motion settings need no alternative. All numbers come from src/electrolysis.js.
import { esc, shell, chips, onChips, slider, dataTable, putTable, SVGT } from './model-kit.js';
import { SYSTEMS, POLARITY, halfText, plating, MOLAR } from './electrolysis.js';
import { F } from './electrochem.js';

export const RANGES = { I: [0, 5, 0.05], tMin: [0, 120, 1], etaPct: [0, 100, 1] };
export const DEFAULTS = { I: 1.5, tMin: 45, etaPct: 100 };

/** The labels the drawing and its description use for a system (and, for brine, the condition). Pure, tested. */
export function scene(id, dilute = false) {
  const s = SYSTEMS.find(x => x.id === id);
  const anodeProduct = id === 'brine' && dilute ? s.dilute.anode : s.products.anode;
  const SHORT = { molten: ['Na(l)', 'Cl₂(g)'], brine: ['H₂(g), OH⁻(aq)', dilute ? 'O₂(g) + Cl₂(g)' : 'Cl₂(g)'], plating: ['Cu(s) deposits', 'Cu dissolves'] }[id];
  return { system: s, cathodeShort: SHORT[0], anodeShort: SHORT[1], cathodeLabel: `cathode (−): ${s.cathode.name}`, anodeLabel: `anode (+): ${s.anode.name}`, cathodeProduct: s.products.cathode, anodeProduct,
    cathodeHalf: halfText(s.cathode, 'cathode'), anodeHalf: id === 'brine' && dilute ? `${halfText(s.anode, 'anode')}, competing with 2 H₂O(l) → O₂(g) + 4 H⁺(aq) + 4 e⁻` : halfText(s.anode, 'anode'),
    separated: id !== 'plating', conditions: id === 'brine' && dilute ? 'Dilute NaCl solution: water oxidation takes a larger share of the anode current.' : s.conditions };
}
/** A non-negative number for the panel: fixed decimals, or scientific notation with superscripts below 10⁻³. */
export function numText(x, d = 4) {
  if (x === 0) return '0';
  if (x >= 1e-3) return x.toFixed(d);
  const e = Math.floor(Math.log10(x)), m = x / 10 ** e;
  return `${m.toFixed(3)} × 10⁻${String(-e).replace(/\d/g, k => '⁰¹²³⁴⁵⁶⁷⁸⁹'[k])}`;
}
/** Rows of the plating calculation, each with its units, for current I (A), t (min) and eta (fraction). */
export function platingRows(I, tMin, eta) {
  const p = plating({ I, t: tMin * 60, eta });
  const n = numText;
  return { p, rows: [
    ['Charge q = I × t', `${I.toFixed(2)} A × ${(tMin * 60).toFixed(0)} s = ${p.q.toFixed(0)} C`],
    ['Electrons n(e⁻) = q ÷ F', `${p.q.toFixed(0)} C ÷ ${F.toFixed(2)} C/mol = ${n(p.ne, 5)} mol e⁻`],
    ['Copper plated = η × n(e⁻) ÷ 2', `${eta.toFixed(2)} × ${n(p.ne, 5)} ÷ 2 = ${n(p.nProduct, 5)} mol Cu`],
    ['Mass plated = moles × 63.55 g/mol', `${p.cathodeMassChange.toFixed(3)} g (cathode gains this)`],
    ['Anode change (dissolves at 100 %)', `${(-p.anodeMassChange).toFixed(3) === '0.000' ? '0.000' : '−' + (-p.anodeMassChange).toFixed(3)} g`],
    ['Charge to the competing reaction', `${n(p.neOther, 5)} mol e⁻ → ${n(p.h2, 5)} mol H₂ at the cathode`],
    ['Change in dissolved Cu²⁺', `${p.dissolvedCuChange === 0 ? '0' : '+' + n(p.dissolvedCuChange, 5)} mol`]] };
}

function mount(host) {
  let mode = 0, dilute = false, revealed = false, I = DEFAULTS.I, tMin = DEFAULTS.tMin, etaPct = DEFAULTS.etaPct;
  const $ = shell(host, { label: 'electrolysis lab', title: 'Driving a reaction with a power supply',
    sub: 'Choose a system, predict the products, then reveal the half-reactions. For plating, set the current, time and efficiency.',
    body: `<div>${chips('m86m', SYSTEMS.map(s => s.label), mode, 'System')}</div>
      <div id="m86cond" class="chips" role="group" aria-label="Condition" hidden><button type="button" id="m86dil" aria-pressed="false">Use a dilute NaCl solution instead</button></div>
      <div class="scroll fig-scroll"><svg id="m86g" viewBox="0 0 520 300" role="img" aria-labelledby="m86gt m86gd"><title id="m86gt">Electrolytic cell</title><desc id="m86gd"></desc><g id="m86gg" ${SVGT}></g></svg></div>
      <p id="m86c" class="m81-why"></p>
      <div id="m86p" aria-live="polite"></div>
      <div id="m86q" hidden>
        <div class="ctrl">${slider('m86i', 'current (A)', ...RANGES.I, DEFAULTS.I)}</div>
        <div class="ctrl">${slider('m86t', 'time (min)', ...RANGES.tMin, DEFAULTS.tMin)}</div>
        <div class="ctrl">${slider('m86e', 'Faradaic efficiency at the cathode (%)', ...RANGES.etaPct, DEFAULTS.etaPct)}</div>
        <div class="chips" role="group" aria-label="Plating controls"><button type="button" id="m86reset">Reset the plating values</button></div>
      </div>
      <div id="m86r" aria-live="polite"></div>
      <div id="m86d"></div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li>Each system runs only under its stated conditions. Product selection is qualitative: no electrode potentials or overpotentials are used, because real values depend on electrode material, concentration, temperature and current.</li>
        <li>Plating: the copper anode dissolves with 100 % efficiency; at the cathode a fraction η of the charge plates copper and the rest reduces water to H₂. Charge is never lost: it goes to one reaction or the other. Faradaic efficiency is about charge, not about energy.</li>
        <li>F = 96 485.33 C/mol (exact); Cu = 63.55 g/mol. Currents and times are held steady.</li>
        <li>The drawing shows the circuit, not the scale of an industrial cell, and is not a procedure.</li></ul></details>` });
  const sys = () => SYSTEMS[mode];
  const draw = () => {
    const sc = scene(sys().id, dilute), id = sys().id;
    let g = `<rect x="215" y="12" width="90" height="34" fill="none" stroke="currentColor" stroke-width="1.4"/><text x="260" y="27" text-anchor="middle" font-size="12">power supply</text>`;
    g += `<text x="232" y="42" text-anchor="middle" font-size="13">−</text><text x="288" y="42" text-anchor="middle" font-size="13">+</text>`;
    g += `<path d="M225 46V70H120V110" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M295 46V70H400V110" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
    g += `<path d="M190 62H150" stroke="currentColor" stroke-width="1.4" marker-end="url(#m86a)"/><text x="170" y="56" text-anchor="middle" font-size="11">e⁻</text><path d="M330 62H370" stroke="currentColor" stroke-width="1.4" marker-start="url(#m86a)"/><text x="350" y="56" text-anchor="middle" font-size="11">e⁻</text>`;
    // vessel: shape differs by system
    if (id === 'molten') g += `<path d="M60 110V280H460V110" fill="none" stroke="currentColor" stroke-width="2"/><rect x="62" y="130" width="396" height="148" fill="var(--hi)" opacity="0.18"/><text x="260" y="296" text-anchor="middle" font-size="11">molten NaCl(l): no water; the cell is heated</text>`;
    else if (id === 'brine') g += `<rect x="60" y="110" width="400" height="170" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="62" y="130" width="396" height="148" fill="var(--part)" opacity="0.12"/><path d="M260 110V280" stroke="currentColor" stroke-dasharray="5 4" stroke-width="1.6"/><text x="260" y="296" text-anchor="middle" font-size="11">${dilute ? 'dilute' : 'concentrated'} NaCl(aq); dashed line: separator</text>`;
    else g += `<path d="M60 110V280H460V110" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="62" y="130" width="396" height="148" fill="var(--part)" opacity="0.12"/><text x="260" y="296" text-anchor="middle" font-size="11">CuSO₄(aq): Cu²⁺ and SO₄²⁻</text>`;
    // electrodes: cathode on the left (joined to −), anode on the right (joined to +)
    g += id === 'plating' ? `<circle cx="120" cy="190" r="22" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M120 110V168" stroke="currentColor" stroke-width="1.8"/><text x="120" y="194" text-anchor="middle" font-size="10">object</text>` : `<rect x="110" y="110" width="20" height="130" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
    g += `<rect x="390" y="110" width="20" height="130" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
    const [cl1, cl2] = sc.cathodeLabel.split(': '), [al1, al2] = sc.anodeLabel.split(': ');
    g += `<text x="136" y="92" font-size="11">${esc(cl1)}</text><text x="136" y="104" font-size="11">${esc(cl2)}</text><text x="384" y="92" text-anchor="end" font-size="11">${esc(al1)}</text><text x="384" y="104" text-anchor="end" font-size="11">${esc(al2)}</text>`;
    if (revealed || id === 'plating') g += `<text x="140" y="258" font-size="11">${esc(sc.cathodeShort)}</text><text x="380" y="258" text-anchor="end" font-size="11">${esc(sc.anodeShort)}</text>`;
    // ion carriers in the electrolyte (labelled arrows)
    const [c1, c2] = sys().carriers;
    // in the brine cell only Na⁺ crosses the separator; Cl⁻ stays in the anode compartment
    const [ax1, ax2] = id === 'brine' ? [292, 372] : [220, 300];
    g += `<path d="M300 160H220" stroke="currentColor" stroke-width="1.3" marker-end="url(#m86a)"/><text x="310" y="164" font-size="11">${esc(c1[0])}</text><path d="M${ax1} 200H${ax2}" stroke="currentColor" stroke-width="1.3" marker-end="url(#m86a)"/><text x="${ax1 - 8}" y="204" text-anchor="end" font-size="11">${esc(c2[0])}</text>`;
    $('m86gg').innerHTML = `<defs><marker id="m86a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>${g}`;
    $('m86gd').textContent = `${sys().label}. A power supply drives the cell. Electrons flow from the anode into the supply’s positive terminal and from its negative terminal to the cathode, only in the wires. In the electrolyte, ${c1[0]} moves ${c1[1]} and ${c2[0]} moves ${c2[1]}. Cathode (negative, reduction): ${sc.cathodeLabel.split(': ')[1]}${revealed || id === 'plating' ? `, product ${sc.cathodeProduct}` : ''}. Anode (positive, oxidation): ${sc.anodeLabel.split(': ')[1]}${revealed || id === 'plating' ? `, product ${sc.anodeProduct}` : ''}.${sc.separated ? ' The products are kept apart.' : ''}`;
    $('m86c').textContent = `Conditions: ${sc.conditions}`;
  };
  const predictProducts = () => {
    const s = sys(), id = s.id; revealed = false; draw();
    const opts = id === 'molten' ? ['Sodium metal', 'Hydrogen gas', 'Chlorine gas'] : ['Sodium metal', 'Hydrogen gas and hydroxide ions', 'Oxygen gas'];
    const right = id === 'molten' ? 0 : 1;
    $('m86p').innerHTML = `<p><b>Predict first.</b> What forms at the cathode (negative electrode)?</p><div class="chips" role="group" aria-label="Your prediction">${opts.map((o, i) => `<button type="button" data-p86="${i}">${esc(o)}</button>`).join('')}<button type="button" data-p86="skip">Show me without predicting</button></div>`;
    host.querySelectorAll('[data-p86]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.p86; revealed = true; showReveal(k === 'skip' ? '' : Number(k) === right ? '<b>Right.</b> ' : '<b>Not quite.</b> ');
    }));
    $('m86r').innerHTML = ''; $('m86d').innerHTML = '';
  };
  const showReveal = (verdict = '') => {
    const sc = scene(sys().id, dilute); draw();
    $('m86p').innerHTML = `<p>${verdict}${esc(sys().why)}${sys().id === 'brine' && dilute ? ' ' + esc(sys().dilute.note) : ''}</p>`;
    $('m86r').innerHTML = `<div class="m81-line"><span>Cathode, ${esc(POLARITY.cathode)}:</span> ${esc(sc.cathodeHalf)}</div><div class="m81-line"><span>Anode, ${esc(POLARITY.anode)}:</span> ${esc(sc.anodeHalf)}</div>${sys().id === 'brine' && dilute ? '' : `<div class="m81-line"><span>Overall:</span> ${esc(sys().net)}</div>`}`;
    putTable($('m86d'), dataTable('Electrodes, products and carriers', ['Item', 'Description'], [['Cathode product', sc.cathodeProduct], ['Anode product', sc.anodeProduct], ...sys().carriers.map(([ion, w]) => [`${ion} in the electrolyte`, w])]));
  };
  const plate = () => {
    revealed = true; draw();
    const { p, rows } = platingRows(I, tMin, etaPct / 100);
    $('m86i' + 'o').textContent = `${I.toFixed(2)} A`; $('m86to').textContent = `${tMin} min`; $('m86eo').textContent = `${etaPct} %`;
    $('m86r').innerHTML = rows.map(([k, v]) => `<div class="m81-line"><span>${esc(k)}:</span> ${esc(v)}</div>`).join('') + `<p class="m81-why">${p.q === 0 ? 'No current or no time: no charge passes, so nothing is plated. Without a complete circuit there is no current.' : etaPct < 100 ? 'Below 100 % efficiency the rest of the charge reduces water to H₂ at the cathode; it is not lost. The anode still dissolves, so the dissolved Cu²⁺ slowly increases.' : 'At 100 % efficiency, the copper plated equals the copper dissolved: the solution’s copper content stays the same.'}</p>`;
    putTable($('m86d'), dataTable('The plating calculation, with units', ['Step', 'Value'], rows));
  };
  const setMode = () => {
    const id = sys().id;
    $('m86cond').hidden = id !== 'brine'; $('m86q').hidden = id !== 'plating';
    if (id === 'plating') {
      $('m86p').innerHTML = `<p><b>Predict first.</b> If the current is doubled and the time kept the same, the mass of copper plated…</p><div class="chips" role="group" aria-label="Your prediction"><button type="button" data-p86q="2">doubles</button><button type="button" data-p86q="1">stays the same</button><button type="button" data-p86q="4">quadruples</button><button type="button" data-p86q="skip">Show me without predicting</button></div>`;
      host.querySelectorAll('[data-p86q]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.p86q; $('m86p').innerHTML = `<p>${k === 'skip' ? '' : k === '2' ? '<b>Right.</b> ' : '<b>Not quite.</b> '}Mass is proportional to charge, q = It: double I at the same t and twice the charge passes, so twice the copper is plated.</p>`; }));
      plate();
    } else predictProducts();
  };
  onChips(host, 'm86m', i => { mode = i; dilute = false; $('m86dil').setAttribute('aria-pressed', 'false'); setMode(); });
  $('m86dil').addEventListener('click', e => { dilute = !dilute; e.currentTarget.setAttribute('aria-pressed', String(dilute)); if (revealed) showReveal(); else draw(); });
  $('m86i').addEventListener('input', e => { I = Number(e.target.value); plate(); });
  $('m86t').addEventListener('input', e => { tMin = Number(e.target.value); plate(); });
  $('m86e').addEventListener('input', e => { etaPct = Number(e.target.value); plate(); });
  $('m86reset').addEventListener('click', () => { I = DEFAULTS.I; tMin = DEFAULTS.tMin; etaPct = DEFAULTS.etaPct; $('m86i').value = I; $('m86t').value = tMin; $('m86e').value = etaPct; plate(); });
  setMode();
}

export default { '8.6': mount };
