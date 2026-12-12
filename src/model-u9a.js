// Reusable Molecular Orbital Theory working model for Part 9 (College Chemistry I: lessons 9.1, 9.2, 9.3).
// Provides two integrated views in one module:
//   1. Overlap & phase (9.1 default): in-phase bonding vs. out-of-phase antibonding combinations for 2s+2s,
//      2pz+2pz, and 2px+2px, using solid (+) and hatched (−) patterns plus explicit phase badges (distinct from charge)
//      and dashed internuclear nodal planes.
//   2. MO builder (9.2 & 9.3 default): interactive second-period MO diagram builder for B2–Ne2 (with ions for N2 and O2)
//      and heteronuclear CO, supporting both 2p orderings (s–p mixed vs. unmixed), keyboard-operable orbital slots,
//      equivalent degenerate-orbital checking, valence e− / bond order / unpaired count / magnetism / HOMO–LUMO readout,
//      an accessible data table, and labeled print-ready SVG diagrams.
import { esc, shell, chips, onChips, putTable, SVGT } from './model-kit.js';
import { rich } from './math.js';
import {
  OVERLAP_CASES, ORDERINGS, MOLECULES, moleculeById,
  SLOT_ARROWS, moHarpoon, nextSlotState, speciesLabel, valenceElectrons,
  levelsFor, emptyOccupancy, groundState, analyseOccupancy, checkDiagram,
} from './mo.js';

const CHARGE_LABEL = c => (c === 0 ? '0 (neutral)' : c > 0 ? `+${c}` : `−${Math.abs(c)}`);
const ORDER_CHOICES = ['mixed', 'unmixed'];
const fmtBO = x => (Number.isInteger(x) ? String(x) : x.toFixed(1));

/** Renders single-barbed mirrored SVG harpoon paths matching Lesson 2.10 (up = barb left, down = barb right). */
function harpoonPaths(st, cx, yMid, color, dx = 4) {
  const attr = `fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"`;
  if (st === 'up') return `<path class="harpoon up" d="${moHarpoon(cx, yMid, true)}" ${attr}/>`;
  if (st === 'down') return `<path class="harpoon down" d="${moHarpoon(cx, yMid, false)}" ${attr}/>`;
  if (st === 'pair') {
    return `<path class="harpoon up" d="${moHarpoon(cx - dx, yMid, true)}" ${attr}/>`
      + `<path class="harpoon down" d="${moHarpoon(cx + dx, yMid, false)}" ${attr}/>`;
  }
  return '';
}

function slotMarkHtml(st) {
  if (st === 'empty') return '·';
  return `<svg class="mo-harp-icon" viewBox="0 0 28 24" width="28" height="24" aria-hidden="true">${harpoonPaths(st, 14, 12, 'currentColor', 4.5)}</svg>`;
}

/** Draws one orbital lobe with fill pattern + explicit phase sign (+ or −) so phase never depends on color alone. */
function phaseCircle(cx, cy, r, phase, labelOffsetY = 0) {
  const pos = phase === '+';
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${pos ? 'var(--part)' : 'url(#m9hatch)'}" fill-opacity="${pos ? '0.24' : '1'}" stroke="${pos ? 'var(--part)' : 'currentColor'}" stroke-width="1.6"/>`
    + `<text x="${cx}" y="${cy + 4 + labelOffsetY}" text-anchor="middle" font-size="13" font-weight="700">${pos ? '+' : '−'}</text>`;
}

function phaseEllipse(cx, cy, rx, ry, phase) {
  const pos = phase === '+';
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${pos ? 'var(--part)' : 'url(#m9hatch)'}" fill-opacity="${pos ? '0.24' : '1'}" stroke="${pos ? 'var(--part)' : 'currentColor'}" stroke-width="1.6"/>`
    + `<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="12.5" font-weight="700">${pos ? '+' : '−'}</text>`;
}

function nucleus(cx, cy, tag = '') {
  return `<circle cx="${cx}" cy="${cy}" r="3.4" fill="currentColor"/>`
    + (tag ? `<text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="10.5">${tag}</text>` : '');
}

/** Builds the labeled overlap/phase/nodes SVG for Lesson 9.1. */
function overlapSvg(caseIdx, inPhase) {
  const c = OVERLAP_CASES[caseIdx];
  const info = inPhase ? c.inPhase : c.outOfPhase;
  let g = '';
  // Top legend explicitly distinguishing wave-function phase from electric charge
  g += `<rect x="10" y="6" width="500" height="24" rx="4" fill="var(--paper-2)" stroke="var(--line)" stroke-width="0.8"/>`;
  g += `<rect x="20" y="12" width="12" height="12" fill="var(--part)" fill-opacity="0.28" stroke="var(--part)" stroke-width="1.2"/>`;
  g += `<text x="37" y="22" font-size="10.5">+ phase</text>`;
  g += `<rect x="92" y="12" width="12" height="12" fill="url(#m9hatch)" stroke="currentColor" stroke-width="1.2"/>`;
  g += `<text x="109" y="22" font-size="10.5">− phase (wave-function sign, NOT electric charge)</text>`;
  g += `<line x1="392" y1="18" x2="412" y2="18" stroke="var(--bad)" stroke-width="1.6" stroke-dasharray="4 3"/>`;
  g += `<text x="417" y="22" font-size="10.5">nodal plane</text>`;

  // Section labels
  g += `<text x="16" y="49" font-size="11" font-weight="600">1. Separated atomic orbitals (${aoPairSvg(c)})</text>`;
  g += `<text x="260" y="90" text-anchor="middle" font-size="15" font-weight="700">${inPhase ? '+' : '−'}</text>`;
  g += `<text x="16" y="148" font-size="11" font-weight="600">2. Combined molecular orbital: ${esc(info.name)}</text>`;

  const leftSign = '+';
  const rightSign = inPhase ? '+' : '−';

  if (c.id === '2s-2s') {
    // Separated 2s orbitals
    g += phaseCircle(155, 86, 26, '+', -8) + nucleus(155, 86, 'A');
    g += phaseCircle(365, 86, 26, rightSign, -8) + nucleus(365, 86, 'B');
    // Combined σ2s or σ*2s
    if (inPhase) {
      g += `<rect x="172" y="170" width="176" height="54" rx="27" fill="var(--part)" fill-opacity="0.24" stroke="var(--part)" stroke-width="1.8"/>`;
      g += `<text x="260" y="191" text-anchor="middle" font-size="13" font-weight="700">+</text>`;
      g += `<text x="260" y="213" text-anchor="middle" font-size="10.5">higher density between nuclei</text>`;
      g += nucleus(214, 197, 'A') + nucleus(306, 197, 'B');
    } else {
      g += phaseEllipse(196, 197, 36, 25, '+');
      g += phaseEllipse(324, 197, 36, 25, '−');
      g += nucleus(212, 197, 'A') + nucleus(308, 197, 'B');
      g += `<line x1="260" y1="158" x2="260" y2="238" stroke="var(--bad)" stroke-width="1.8" stroke-dasharray="5 3"/>`;
      g += `<text x="260" y="250" text-anchor="middle" font-size="10.5" fill="var(--bad)">internuclear node (ψ = 0)</text>`;
    }
  } else if (c.id === '2pz-2pz') {
    // Separated 2pz orbitals along the bond axis (left atom: − on left, + facing right; right atom: + facing left if in-phase)
    g += phaseEllipse(125, 86, 26, 17, '−') + phaseEllipse(181, 86, 26, 17, '+') + nucleus(153, 86, 'A');
    g += phaseEllipse(339, 86, 26, 17, inPhase ? '+' : '−') + phaseEllipse(395, 86, 26, 17, inPhase ? '−' : '+') + nucleus(367, 86, 'B');
    if (inPhase) {
      g += phaseEllipse(154, 197, 24, 16, '−');
      g += `<ellipse cx="260" cy="197" rx="68" ry="22" fill="var(--part)" fill-opacity="0.26" stroke="var(--part)" stroke-width="1.8"/>`;
      g += `<text x="260" y="201" text-anchor="middle" font-size="13" font-weight="700">+</text>`;
      g += phaseEllipse(366, 197, 24, 16, '−');
      g += nucleus(184, 197, 'A') + nucleus(336, 197, 'B');
      g += `<text x="260" y="246" text-anchor="middle" font-size="10.5">0 internuclear nodes (atomic nodes sit at nuclei A and B)</text>`;
    } else {
      g += phaseEllipse(142, 197, 30, 19, '−') + phaseEllipse(226, 197, 22, 14, '+');
      g += phaseEllipse(294, 197, 22, 14, '−') + phaseEllipse(378, 197, 30, 19, '+');
      g += nucleus(184, 197, 'A') + nucleus(336, 197, 'B');
      g += `<line x1="260" y1="160" x2="260" y2="236" stroke="var(--bad)" stroke-width="1.8" stroke-dasharray="5 3"/>`;
      g += `<text x="260" y="250" text-anchor="middle" font-size="10.5" fill="var(--bad)">internuclear node between A and B</text>`;
    }
  } else {
    // Side-on 2px + 2px
    g += phaseEllipse(155, 67, 17, 21, '+') + phaseEllipse(155, 111, 17, 21, '−') + nucleus(155, 89, 'A');
    g += phaseEllipse(365, 67, 17, 21, inPhase ? '+' : '−') + phaseEllipse(365, 111, 17, 21, inPhase ? '−' : '+') + nucleus(365, 89, 'B');
    // Nodal plane along bond axis (present in both π and π*)
    g += `<line x1="125" y1="197" x2="395" y2="197" stroke="var(--bad)" stroke-width="1.4" stroke-dasharray="4 3"/>`;
    if (inPhase) {
      g += `<ellipse cx="260" cy="175" rx="74" ry="16" fill="var(--part)" fill-opacity="0.26" stroke="var(--part)" stroke-width="1.8"/>`;
      g += `<text x="260" y="179" text-anchor="middle" font-size="13" font-weight="700">+</text>`;
      g += `<ellipse cx="260" cy="219" rx="74" ry="16" fill="url(#m9hatch)" stroke="currentColor" stroke-width="1.6"/>`;
      g += `<text x="260" y="223" text-anchor="middle" font-size="13" font-weight="700">−</text>`;
      g += nucleus(206, 197, 'A') + nucleus(314, 197, 'B');
      g += `<text x="260" y="250" text-anchor="middle" font-size="10.5">1 nodal plane along bond axis · 0 internuclear nodes</text>`;
    } else {
      g += phaseEllipse(202, 174, 24, 16, '+') + phaseEllipse(202, 220, 24, 16, '−');
      g += phaseEllipse(318, 174, 24, 16, '−') + phaseEllipse(318, 220, 24, 16, '+');
      g += nucleus(206, 197, 'A') + nucleus(314, 197, 'B');
      g += `<line x1="260" y1="154" x2="260" y2="239" stroke="var(--bad)" stroke-width="1.8" stroke-dasharray="5 3"/>`;
      g += `<text x="260" y="252" text-anchor="middle" font-size="10.5" fill="var(--bad)">2 nodal planes: bond axis + internuclear node</text>`;
    }
  }
  return g;
}

/** Builds the labeled qualitative MO energy-level diagram SVG for Lessons 9.2 and 9.3. */
function diagramSvg(molId, charge, orderingId, occ, analysis) {
  const mol = moleculeById[molId];
  const levels = analysis.perLevel;
  const hetero = mol.heteronuclear;
  const label = speciesLabel(molId, charge);

  // Qualitative Y positions from bottom (lowest energy) to top (highest energy)
  const ys = [268, 230, 176, 140, 96, 54];
  // Atomic orbital Y positions (for CO, O on right sits lower than C on left)
  const aoLeft2s = hetero ? 242 : 249;
  const aoRight2s = hetero ? 260 : 249;
  const aoLeft2p = hetero ? 112 : 124;
  const aoRight2p = hetero ? 142 : 124;

  let g = '';
  // Energy axis
  g += `<line x1="26" y1="286" x2="26" y2="32" stroke="currentColor" stroke-width="1.4"/>`;
  g += `<path d="M21 40L26 30L31 40" fill="none" stroke="currentColor" stroke-width="1.4"/>`;
  g += `<text x="15" y="162" font-size="10.5" transform="rotate(-90 15 162)" text-anchor="middle">Qualitative energy (not to scale)</text>`;

  // Column headers
  g += `<text x="86" y="24" text-anchor="middle" font-size="11.5" font-weight="600">${esc(mol.atoms[0])} AOs</text>`;
  g += `<text x="264" y="24" text-anchor="middle" font-size="11.5" font-weight="700">${esc(label)} MOs</text>`;
  g += `<text x="446" y="24" text-anchor="middle" font-size="11.5" font-weight="600">${esc(mol.atoms[1])} AOs</text>`;
  if (hetero) {
    g += `<text x="446" y="38" text-anchor="middle" font-size="9.5" fill="var(--ink-2)">lower energy (stronger nuclear pull)</text>`;
  }

  // Left and right atomic orbital reference lines
  const drawAO = (cx, y, count, txt) => {
    let s = '';
    if (count === 1) {
      s += `<line x1="${cx - 18}" y1="${y}" x2="${cx + 18}" y2="${y}" stroke="currentColor" stroke-width="1.6"/>`;
    } else {
      for (const dx of [-24, 0, 24]) s += `<line x1="${cx + dx - 8}" y1="${y}" x2="${cx + dx + 8}" y2="${y}" stroke="currentColor" stroke-width="1.6"/>`;
    }
    s += `<text x="${cx}" y="${y + 15}" text-anchor="middle" font-size="10.5">${txt}</text>`;
    return s;
  };
  g += drawAO(86, aoLeft2s, 1, '2s');
  g += drawAO(446, aoRight2s, 1, '2s');
  g += drawAO(86, aoLeft2p, 3, '2p');
  g += drawAO(446, aoRight2p, 3, '2p');

  // Correlation lines and MO slots
  levels.forEach((lv, idx) => {
    const y = ys[idx];
    const is2s = lv.id === 'sigma2s' || lv.id === 'sigmaStar2s';
    const yL = is2s ? aoLeft2s : aoLeft2p;
    const yR = is2s ? aoRight2s : aoRight2p;
    const leftEdge = lv.slots === 2 ? 212 : 236;
    const rightEdge = lv.slots === 2 ? 316 : 292;
    g += `<line x1="110" y1="${yL}" x2="${leftEdge - 6}" y2="${y}" stroke="currentColor" stroke-opacity="0.28" stroke-dasharray="3 3"/>`;
    g += `<line x1="418" y1="${yR}" x2="${rightEdge + 6}" y2="${y}" stroke="currentColor" stroke-opacity="0.28" stroke-dasharray="3 3"/>`;

    const isHomo = analysis.homo?.id === lv.id;
    const isLumo = analysis.lumo?.id === lv.id;
    const barColor = lv.kind === 'bonding' ? 'var(--part)' : 'currentColor';
    const slotXs = lv.slots === 2 ? [238, 290] : [264];

    slotXs.forEach((sx, k) => {
      const st = lv.states[k];
      g += `<line x1="${sx - 20}" y1="${y}" x2="${sx + 20}" y2="${y}" stroke="${barColor}" stroke-width="${isHomo || isLumo ? 2.6 : 1.9}"/>`;
      if (st !== 'empty') {
        g += harpoonPaths(st, sx, y - 13, barColor, 4);
      }
    });

    // Level label on left of bar
    g += `<text x="${leftEdge - 10}" y="${y + 4}" text-anchor="end" font-size="11" font-weight="${isHomo || isLumo ? '700' : '500'}">${esc(lv.label)}</text>`;

    // HOMO / LUMO tag on right of bar
    if (isHomo || isLumo) {
      const tag = isHomo && isLumo ? 'HOMO/LUMO' : isHomo ? 'HOMO' : 'LUMO';
      g += `<rect x="${rightEdge + 8}" y="${y - 10}" width="${tag.length * 6.4 + 10}" height="17" rx="3" fill="${isHomo ? 'var(--part)' : 'var(--paper-2)'}" fill-opacity="${isHomo ? '0.16' : '1'}" stroke="${isHomo ? 'var(--part)' : 'currentColor'}" stroke-width="0.9"/>`;
      g += `<text x="${rightEdge + 13}" y="${y + 2.5}" font-size="9.5" font-weight="700" fill="${isHomo ? 'var(--part)' : 'currentColor'}">${tag}</text>`;
    }
  });

  // Self-contained print caption strip at bottom of SVG
  const ordLabel = ORDERINGS[orderingId].shortName;
  const foot = `${label}: ${analysis.electrons}/${valenceElectrons(molId, charge)} val. e⁻ · BO = ${fmtBO(analysis.bondOrder)} · ${analysis.unpaired} unpaired (${analysis.magnetic}) · ${ordLabel}`;
  g += `<rect x="10" y="298" width="500" height="32" rx="4" fill="var(--paper-2)" stroke="var(--line)" stroke-width="0.8"/>`;
  g += `<text x="260" y="318" text-anchor="middle" font-size="10.5" font-weight="600">${esc(foot)}</text>`;
  return g;
}

function mountMO(host, lesson) {
  let tab = lesson === '9.1' ? 0 : 1; // 0 = Overlap & phase, 1 = MO builder
  let ovCase = 0;
  let ovInPhase = true;
  let ovPredicted = null;

  let molId = lesson === '9.2' ? 'B2' : 'O2';
  let charge = 0;
  let orderingId = moleculeById[molId].defaultOrdering;
  let occ = groundState(molId, charge, orderingId);
  let feedbackHtml = '';

  const $ = shell(host, {
    label: 'molecular orbital builder',
    title: lesson === '9.1'
      ? 'Orbital overlap, phase, and internuclear nodes'
      : lesson === '9.2'
        ? 'Fill the molecular orbital diagram'
        : 'MO diagrams, magnetism, ions, and HOMO–LUMO',
    sub: lesson === '9.1'
      ? 'Compare in-phase (bonding) and out-of-phase (antibonding) combinations, or open the MO Builder tab to fill diagrams.'
      : 'Select a molecule and charge, place valence electrons into the MO slots, and check your bond order, unpaired count, and magnetism.',
    body: `${chips('mv', ['Overlap & phase', 'MO builder'], tab, 'Model view')}
      <div id="m9ov">
        <div id="m9ovc"></div>
        <div id="m9ovp"></div>
        <div id="m9ovpr" class="m53-w" aria-live="polite"></div>
        <div class="scroll fig-scroll"><svg id="m9ovsvg" viewBox="0 0 520 264" role="img" aria-labelledby="m9ovt">
          <title id="m9ovt">Orbital phase and overlap diagram</title>
          <defs><pattern id="m9hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" stroke-width="1.4" opacity="0.55"/></pattern></defs>
          <g id="m9ovg" ${SVGT}></g>
        </svg></div>
        <div id="m9ovr" class="gb-read" aria-live="polite"></div>
        <div id="m9ovtab"></div>
      </div>
      <div id="m9bd">
        <div id="m9mol"></div>
        <div id="m9chg"></div>
        <div id="m9ord"></div>
        <div class="scroll fig-scroll"><svg id="m9svg" viewBox="0 0 520 338" role="img" aria-labelledby="m9t">
          <title id="m9t">Qualitative molecular orbital energy-level diagram</title>
          <g id="m9g" ${SVGT}></g>
        </svg></div>
        <div id="m9read" class="gb-read" aria-live="polite"></div>
        <p class="lab">${rich('Place electrons (activate any orbital slot to cycle: empty → ↿ → ⇂ → ↿⇂ → empty)')}</p>
        <div id="m9slots" class="mo-slots" role="group" aria-label="Molecular orbital electron slots"></div>
        <div class="pick">
          <button type="button" class="btn2" id="m9chk">Check my diagram</button>
          <button type="button" class="btn2 ghost" id="m9fill">Fill ground state</button>
          <button type="button" class="btn2 ghost" id="m9clr">Clear diagram</button>
        </div>
        <div id="m9fb" class="m53-w" aria-live="polite"></div>
        <div id="m9tab"></div>
      </div>
      <details class="gb-assume"><summary>What the model assumes</summary><ul>
        <li><b>Qualitative energy scale:</b> vertical spacing shows orbital order, not measured orbital energies. Only the ordering difference between B₂–N₂ (s–p mixed, π2p below σ2p) and O₂–F₂ (unmixed, σ2p below π2p) and the asymmetric AO energies of CO (O lower than C) are depicted.</li>
        <li><b>Valence (n = 2) shell only:</b> the filled 1s core levels (σ1s² σ*1s²) contribute equal bonding and antibonding electrons (net bond order 0) and are omitted from the valence count.</li>
        <li><b>Simplified independent-electron picture:</b> bond order = ½(bonding − antibonding) and unpaired electrons predict ground-state magnetism for B₂, N₂, O₂, O₂⁺, O₂⁻, O₂²⁻, F₂, and CO. Real molecules include electron correlation and excited-state proximity (for example, C₂ has a low-lying triplet state close above its diamagnetic singlet ground state, and O₂²⁻ is stabilized in ionic solids rather than as a free gas-phase dianion).</li>
        <li><b>Phase vs. charge:</b> the + and − signs in the Overlap &amp; phase view denote the mathematical sign of the orbital wave function, never positive or negative electric charge.</li>
      </ul></details>`,
  });

  /* ---- Overlap & phase view (9.1) ---- */
  const renderOverlapControls = () => {
    $('m9ovc').innerHTML = chips('oc', OVERLAP_CASES.map(aoPairTex), ovCase, 'Atomic orbital pair');
    onChips(host, 'oc', i => { ovCase = i; ovPredicted = null; renderOverlap(); });
    $('m9ovp').innerHTML = chips('op', ['In-phase (bonding)', 'Out-of-phase (antibonding)'], ovInPhase ? 0 : 1, 'Phase combination');
    onChips(host, 'op', i => { ovInPhase = i === 0; ovPredicted = null; renderOverlap(); });
  };

  const renderOverlap = () => {
    const c = OVERLAP_CASES[ovCase];
    const info = ovInPhase ? c.inPhase : c.outOfPhase;
    $('m9ovg').innerHTML = overlapSvg(ovCase, ovInPhase);
    $('m9ovsvg').setAttribute('aria-label', `${c.label}, ${ovInPhase ? 'in-phase' : 'out-of-phase'}: forms ${info.name}, ${info.internuclearNodes} internuclear node, ${info.totalNodalPlanes} total nodal planes.`);
    $('m9ovr').innerHTML = [
      ['Resulting MO', info.name],
      ['Type', info.kind],
      ['Internuclear nodes', String(info.internuclearNodes)],
      ['Total nodal planes', String(info.totalNodalPlanes)],
    ].map(([k, v]) => `<p class="gb-p"><span class="lab">${esc(k)}</span><b>${esc(v)}</b></p>`).join('')
      + `<p class="gb-p gb-cmp"><span class="lab">Electron density between nuclei</span><b>${esc(info.densityBetween)}</b><small>${esc(info.summary)}</small></p>`;

    // Quick predict-check prompt for node count
    if (ovPredicted === null) {
      $('m9ovpr').innerHTML = `<p><b>Quick check:</b> For ${rich(aoPairTex(c))} (${ovInPhase ? 'in-phase' : 'out-of-phase'}), does an internuclear nodal plane form between the two nuclei?</p>
        <div class="chips" role="group" aria-label="Node prediction"><button type="button" data-on="0">No (0 internuclear nodes)</button><button type="button" data-on="1">Yes (1 internuclear node)</button></div>`;
      host.querySelectorAll('[data-on]').forEach(b => b.addEventListener('click', () => {
        ovPredicted = Number(b.dataset.on);
        renderOverlap();
      }));
    } else {
      const ok = ovPredicted === info.internuclearNodes;
      $('m9ovpr').innerHTML = `<p><b>${ok ? 'Right.' : 'Not quite.'}</b> ${esc(info.name)} has <b>${info.internuclearNodes}</b> internuclear nodal plane${info.internuclearNodes === 1 ? '' : 's'} (${esc(info.summary)})</p>`;
    }

    // The AO pair column is rendered as maths so its orbital subscripts (2p_z, 2p_x) match the lesson text;
    // every other cell is plain text, escaped as in the shared model-kit dataTable.
    const ovRows = OVERLAP_CASES.flatMap(x => [
      [aoPairTex(x), 'In-phase (+/+)', x.inPhase.name, x.inPhase.kind, String(x.inPhase.internuclearNodes), String(x.inPhase.totalNodalPlanes)],
      [aoPairTex(x), 'Out-of-phase (+/−)', x.outOfPhase.name, x.outOfPhase.kind, String(x.outOfPhase.internuclearNodes), String(x.outOfPhase.totalNodalPlanes)],
    ]);
    putTable($('m9ovtab'), `<details class="gb-assume"><summary>${esc('All six overlap combinations as a table')}</summary><div class="scroll"><table class="mx-tab mo-ov-tab"><thead><tr>${['AO pair', 'Phase', 'Resulting MO', 'Type', 'Internuclear nodes', 'Total nodal planes'].map(h => `<th scope="col">${rich(h)}</th>`).join('')}</tr></thead><tbody>${ovRows.map(r => `<tr>${r.map((c, i) => (i ? `<td>${esc(c)}</td>` : `<th scope="row">${rich(c)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div></details>`);
  };

  /* ---- MO Builder view (9.2 & 9.3) ---- */
  const rebuildSlots = () => {
    const levels = levelsFor(orderingId);
    // Display high energy at top to low energy at bottom (matching the diagram!)
    const ordered = [...levels].reverse();
    $('m9slots').innerHTML = ordered.flatMap(lv => lv.slotIds.map((sid, idx) => {
      const subLabel = lv.slots === 2 ? `${lv.label} (${idx === 0 ? 'a' : 'b'})` : lv.label;
      return `<button type="button" class="mo-slot" id="m9s-${sid}" data-slot="${sid}"><span class="mo-sl-name">${esc(subLabel)}</span><span class="mo-sl-arr" aria-hidden="true"></span></button>`;
    })).join('');
    host.querySelectorAll('[data-slot]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sid = btn.dataset.slot;
        occ = { ...occ, [sid]: nextSlotState(occ[sid] ?? 'empty') };
        feedbackHtml = '';
        renderBuilder();
      });
    });
  };

  const renderBuilderControls = () => {
    const mol = moleculeById[molId];
    $('m9mol').innerHTML = chips('mm', MOLECULES.map(m => m.formula), MOLECULES.findIndex(m => m.id === molId), 'Molecule');
    onChips(host, 'mm', i => {
      molId = MOLECULES[i].id;
      const m = moleculeById[molId];
      charge = m.charges.includes(0) ? 0 : m.charges[0];
      orderingId = m.defaultOrdering;
      occ = groundState(molId, charge, orderingId);
      feedbackHtml = '';
      renderBuilderControls();
      rebuildSlots();
      renderBuilder();
    });

    $('m9chg').innerHTML = chips('mc', mol.charges.map(CHARGE_LABEL), mol.charges.indexOf(charge), 'Charge');
    onChips(host, 'mc', i => {
      charge = mol.charges[i];
      occ = groundState(molId, charge, orderingId);
      feedbackHtml = '';
      renderBuilder();
    });

    if (mol.heteronuclear) {
      $('m9ord').innerHTML = `<p class="aside"><b>2p energy order:</b> ${esc(ORDERINGS['hetero-co'].shortName)} (O 2s and 2p lie lower than C 2s and 2p; HOMO is carbon-rich 3σ, LUMO is 2π*).</p>`;
    } else {
      $('m9ord').innerHTML = chips('mo', ORDER_CHOICES.map(id => ORDERINGS[id].shortName), ORDER_CHOICES.indexOf(orderingId), '2p orbital ordering');
      onChips(host, 'mo', i => {
        const nextOrd = ORDER_CHOICES[i];
        if (nextOrd === orderingId) return;
        // Preserve each slot's occupancy across the ordering switch so students see what happens when σ2p and π2p swap
        const nextOcc = emptyOccupancy(nextOrd);
        for (const k of Object.keys(nextOcc)) if (occ[k]) nextOcc[k] = occ[k];
        orderingId = nextOrd;
        occ = nextOcc;
        feedbackHtml = '';
        rebuildSlots();
        renderBuilder();
      });
    }
  };

  const renderBuilder = () => {
    const targetE = valenceElectrons(molId, charge);
    const label = speciesLabel(molId, charge);
    const analysis = analyseOccupancy(occ, orderingId);
    const expected = analyseOccupancy(groundState(molId, charge, moleculeById[molId].defaultOrdering), moleculeById[molId].defaultOrdering);

    // Update SVG
    $('m9g').innerHTML = diagramSvg(molId, charge, orderingId, occ, analysis);
    $('m9svg').setAttribute('aria-label', `${label} qualitative MO diagram (${ORDERINGS[orderingId].shortName}): ${analysis.electrons} of ${targetE} valence electrons placed, bond order ${fmtBO(analysis.bondOrder)}, ${analysis.unpaired} unpaired electrons (${analysis.magnetic}).`);

    // Update slot buttons in place (never recreating DOM nodes, preserving keyboard focus!)
    for (const lv of analysis.perLevel) {
      lv.slotIds.forEach((sid, idx) => {
        const btn = $(`m9s-${sid}`);
        if (!btn) return;
        const st = occ[sid] ?? 'empty';
        const subLabel = lv.slots === 2 ? `${lv.label} (${idx === 0 ? 'a' : 'b'})` : lv.label;
        const stateWords = st === 'empty' ? 'empty' : st === 'up' ? '1 electron (spin up)' : st === 'down' ? '1 electron (spin down)' : '2 paired electrons';
        btn.dataset.state = st;
        btn.setAttribute('aria-label', `${subLabel}, ${lv.kind}: ${stateWords}. Activate to cycle.`);
        btn.querySelector('.mo-sl-arr').innerHTML = slotMarkHtml(st);
      });
    }

    // Live readout cards
    const homoText = analysis.homo ? `${analysis.homo.label}${analysis.homo.partial ? ' (half-filled)' : ''}` : '—';
    const lumoText = analysis.lumo ? `${analysis.lumo.label}${analysis.lumo.partial ? ' (partially empty)' : ''}` : 'none (all n = 2 MOs full)';
    $('m9read').innerHTML = [
      ['Valence e⁻', `${analysis.electrons} / ${targetE}`],
      ['Bond order', fmtBO(analysis.bondOrder)],
      ['Unpaired e⁻', `${analysis.unpaired} (${analysis.magnetic})`],
      ['HOMO / LUMO', `${homoText} / ${lumoText}`],
    ].map(([k, v]) => `<p class="gb-p"><span class="lab">${esc(k)}</span><b>${esc(v)}</b></p>`).join('')
      + `<p class="gb-p gb-cmp"><span class="lab">Occupancy</span><b>${esc(analysis.config)}</b><small>Bonding e⁻: ${analysis.bonding} · Antibonding e⁻: ${analysis.antibonding} · BO = (${analysis.bonding} − ${analysis.antibonding}) ÷ 2 = ${fmtBO(analysis.bondOrder)}</small></p>`;

    $('m9fb').innerHTML = feedbackHtml;

    // Accessible data table (always present for keyboard, screen readers, and print; each orbital slot is rendered
    // as its own subtle visual group instead of a vertical bar separator so degenerate pairs never look like an extra shaft)
    const head = ['Orbital', 'Type', 'Slots placed', 'Placed e⁻', 'Ground state e⁻', 'Frontier role'];
    const rows = [...analysis.perLevel].reverse().map(lv => {
      const expLv = expected.perLevel.find(e => e.id === lv.id);
      const role = [analysis.homo?.id === lv.id ? 'HOMO' : '', analysis.lumo?.id === lv.id ? 'LUMO' : ''].filter(Boolean).join(', ') || '—';
      return [
        lv.label,
        lv.kind,
        renderOccupancySlots(lv.states),
        `${lv.electrons} / ${lv.capacity}`,
        expLv ? `${expLv.electrons} / ${expLv.capacity}` : '—',
        role,
      ];
    });
    const moTableHtml = `<details class="gb-assume"><summary>${esc(`MO occupancy table for ${label} (high energy to low)`)}</summary><div class="scroll"><table class="mx-tab"><thead><tr>${head.map(h => `<th scope="col">${rich(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => (i ? `<td>${i === 2 ? c : esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div></details>`;
    putTable($('m9tab'), moTableHtml);
  };

  $('m9chk').addEventListener('click', () => {
    const res = checkDiagram(molId, charge, occ, orderingId);
    feedbackHtml = `<p><b>${res.ok ? 'Check passed.' : 'Not yet.'}</b> ${esc(res.summary)} ${rich(res.details)}</p>`;
    renderBuilder();
  });
  $('m9fill').addEventListener('click', () => {
    orderingId = moleculeById[molId].defaultOrdering;
    occ = groundState(molId, charge, orderingId);
    feedbackHtml = `<p>Filled the ground-state MO diagram for <b>${esc(speciesLabel(molId, charge))}</b> (${esc(ORDERINGS[orderingId].shortName)}).</p>`;
    renderBuilderControls();
    rebuildSlots();
    renderBuilder();
  });
  $('m9clr').addEventListener('click', () => {
    occ = emptyOccupancy(orderingId);
    feedbackHtml = `<p>Cleared all valence electrons for <b>${esc(speciesLabel(molId, charge))}</b>. Place ${valenceElectrons(molId, charge)} valence electrons into the MO slots, then choose Check my diagram.</p>`;
    renderBuilder();
  });

  const syncTabs = () => {
    $('m9ov').hidden = tab !== 0;
    $('m9bd').hidden = tab !== 1;
  };
  onChips(host, 'mv', i => {
    tab = i;
    syncTabs();
    if (tab === 0) renderOverlap();
    else renderBuilder();
  });

  renderOverlapControls();
  renderOverlap();
  renderBuilderControls();
  rebuildSlots();
  renderBuilder();
  syncTabs();
}

/** The atomic-orbital pair of an overlap case in the book's maths notation ($2p_z + 2p_z$ …); 2s needs none. */
export const aoPairTex = c => c.labelTex ?? c.label;
/** The same pair for an SVG text line: each AO subscript (z, x) as a lowered, smaller italic tspan. */
export function aoPairSvg(c) {
  const tex = aoPairTex(c);
  return tex.replace(/\$([^$]*)\$/g, (_, m) => m.replace(/(\d)([a-z])_([a-z])/g, (_, n, l, sub) => `${n}<tspan font-style="italic">${l}</tspan><tspan font-style="italic" font-size="8" dy="2.5">${sub}</tspan><tspan dy="-2.5">\u200B</tspan>`))
    .replace(/&(?!amp;|lt;|gt;)/g, '&amp;');
}

/** Renders orbital slot occupancies for the MO data table as visually distinct orbital groups (no vertical bar separator). */
export function renderOccupancySlots(states) {
  const slots = states.map(s => {
    const st = s in SLOT_ARROWS ? s : 'empty';
    const text = SLOT_ARROWS[st] || 'empty';
    return `<span class="mo-occ-slot" data-state="${st}">${rich(text)}</span>`;
  });
  // The comma is real, in-flow text drawn transparent and the space after it is an ordinary space, so a copied or
  // selected group reads "↿, ↿" on one line while the boxes alone carry the visual grouping.
  return `<span class="mo-occ-group">${slots.join('<span class="mo-occ-sep">,</span> ')}</span>`;
}

export default {
  '9.1': host => mountMO(host, '9.1'),
  '9.2': host => mountMO(host, '9.2'),
  '9.3': host => mountMO(host, '9.3'),
};
