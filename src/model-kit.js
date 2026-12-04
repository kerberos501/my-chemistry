// Shared pieces for the working models: number formatting, formulas, and the frame every model sits in.
import { esc } from './ui.js';
import { rich } from './math.js';
export { esc };

const SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const subn = n => String(n).replace(/\d/g, d => SUB[d]);
export const supn = n => String(n).replace(/-/g, '⁻').replace(/\+/g, '⁺').replace(/\d/g, d => SUP[d]);
/** Ion charge as a superscript: 1 → ⁺, −2 → ²⁻. */
export const chg = q => (Math.abs(q) > 1 ? supn(Math.abs(q)) : '') + (q > 0 ? '⁺' : '⁻');
/** A signed oxidation number: +2, −1, 0. */
export const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);

/** A number to `sf` significant figures; powers of ten written out for the very large and very small. */
/** A number written so that it shows exactly sf significant figures by the book's rule (lesson 1.2): scientific
 *  notation when trailing zeros would be ambiguous (5200 → 5.20 × 10³), a decimal point when every trailing zero
 *  counts (250 → 250.), otherwise plain digits (0.250). */
export function sfNum(x, sf) {
  if (!Number.isFinite(x)) return '–';
  const t = x.toPrecision(sf);
  if (/e/.test(t)) { const [m, e] = t.split('e'); return `${m.replace('-', '−')} × 10${supn(Number(e))}`; }
  if (!t.includes('.') && /0$/.test(t)) return `${t.replace('-', '−')}.`;
  return t.replace('-', '−');
}
/** A number to sf significant figures for display: plain digits from 0.001 up to the size where trailing zeros would
 *  be ambiguous, then scientific notation (by the book's rule, as sfNum). 5200 → 5.20 × 10³, 250 → 250., 0.0213 → 0.0213. */
export function sci(x, sf = 3) {
  if (!Number.isFinite(x)) return '–';
  if (x === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(Number(x.toPrecision(sf)))));
  if (e >= -3 && e < 5) return sfNum(x, sf);
  return `${(x / 10 ** e).toFixed(sf - 1).replace('-', '−')} × 10${supn(e)}`;
}

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** Formula of the ionic compound of cation c and anion a (each { f, ch, poly }), in the smallest whole-number ratio. */
export function ionic(c, a) {
  const g = gcd(c.ch, a.ch), nc = a.ch / g, na = c.ch / g;
  const part = (ion, n) => (n === 1 ? ion.f : ion.poly ? `(${ion.f})${subn(n)}` : ion.f + subn(n));
  return { f: part(c, nc) + part(a, na), nc, na };
}

/** The frame of a model. Returns a lookup for the elements inside it. */
export function shell(host, { label, title, sub, body }) {
  host.innerHTML = `<section class="model" aria-label="Working model: ${esc(label)}"><h2>${esc(title)}</h2><p class="sub">${esc(sub)}</p>${body}</section>`;
  if (typeof MutationObserver === 'function') { wireSliders(host); calmLive(host); keepFocusOnRedraw(host); }
  return id => host.querySelector('#' + id);
}

const FOCUSABLE = 'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])';
/** What identifies a control across a redraw: its id, else its data-* attributes, else its role, label and text. */
function focusKey(el) {
  if (el.id) return `#${CSS.escape(el.id)}`;
  const data = [...el.attributes].filter(a => a.name.startsWith('data-') && a.name !== 'data-kbid').map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join('');
  if (data) return el.tagName.toLowerCase() + data;
  return null;
}
/** Many models redraw their controls with innerHTML. When the control that had keyboard focus is removed by such a
 *  redraw (or hidden or disabled by it) and focus falls back to the page, this puts it on the same control in the new drawing (matched by id, data
 *  attributes, or label and position), or on the nearest remaining control in the same place, so a keyboard user does
 *  not have to start again from the top. A model that moves focus itself (ui.js keepFocus) is left alone. */
function keepFocusOnRedraw(host) {
  let last = null;
  host.addEventListener('focusin', e => {
    const el = e.target, all = [...host.querySelectorAll(FOCUSABLE)];
    last = { el, key: focusKey(el), label: (el.getAttribute('aria-label') ?? el.textContent ?? '').trim(), tag: el.tagName, index: all.indexOf(el), parent: el.parentElement };
  });
  // a reader who moves focus away on purpose (Tab out, a click elsewhere) is not pulled back by a later redraw
  host.addEventListener('focusout', e => {
    const el = e.target;
    setTimeout(() => { if (last && last.el === el && el.isConnected && el.getClientRects().length && !host.contains(document.activeElement)) last = null; }, 0);
  });
  new MutationObserver(() => {
    const usable = e => e.isConnected && !e.disabled && (e.offsetParent !== null || e.getClientRects().length > 0);
    if (!last || usable(last.el)) return;   // the focused control is still there and visible
    const a = document.activeElement;
    if (a && a !== document.body && a !== document.documentElement && a.isConnected && a !== last.el) return;
    const all = [...host.querySelectorAll(FOCUSABLE)].filter(usable);
    let next = last.key ? [...host.querySelectorAll(last.key)].find(usable) : null;
    next ??= all.find(e => e.tagName === last.tag && (e.getAttribute('aria-label') ?? e.textContent ?? '').trim() === last.label);
    next ??= all[Math.min(Math.max(0, last.index), all.length - 1)];
    if (next) { next.focus({ preventScroll: true }); last = { ...last, el: next }; }
  }).observe(host, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'disabled', 'style', 'class'] });
}

/** Sliders announce their visible readout (the <output> beside them, e.g. "24.0 °C") instead of a bare number.
 *  A slider made with vt = 'turn' (0–628, hundredths of a radian) shows and announces degrees. */
function wireSliders(host) {
  for (const input of host.querySelectorAll('input[type="range"]')) {
    const out = host.querySelector(`#${input.id}o`);
    if (!out) continue;
    if (input.dataset.vt === 'turn') {
      const show = () => { out.textContent = `${Math.round(Number(input.value) / 100 * 180 / Math.PI)}°`; };
      input.addEventListener('input', show); show();
    }
    const sync = () => { const t = out.textContent.trim(); if (t) input.setAttribute('aria-valuetext', t); else input.removeAttribute('aria-valuetext'); };
    new MutationObserver(sync).observe(out, { childList: true, characterData: true, subtree: true });
    sync();
  }
}

/** Live explanations are announced once, about 0.7 s after the student stops changing something, instead of on every
 *  slider step or animation frame. Each polite live region is muted and its new text is passed, after a pause, to one
 *  hidden polite region; only changes that follow the student's own input are announced. (.sr regions and alerts,
 *  which manage their own timing, are left alone.) */
function calmLive(host) {
  const live = [...host.querySelectorAll('[aria-live="polite"]')].filter(e => !e.classList.contains('sr'));
  if (!live.length) return;
  const sr = document.createElement('p');
  sr.className = 'sr'; sr.setAttribute('aria-live', 'polite');
  (host.querySelector('section.model') ?? host).append(sr);
  let armedUntil = 0, timer = 0;
  const pending = new Set();
  for (const ev of ['input', 'change', 'click', 'keydown']) host.addEventListener(ev, () => { armedUntil = performance.now() + 2000; }, true);
  for (const el of live) {
    el.setAttribute('aria-live', 'off');
    new MutationObserver(() => {
      if (performance.now() > armedUntil) return;
      pending.add(el); clearTimeout(timer);
      timer = setTimeout(() => { sr.textContent = [...pending].map(e => e.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' ').slice(0, 700); pending.clear(); }, 700);
    }).observe(el, { childList: true, characterData: true, subtree: true });
  }
}
export const chips = (attr, items, cur, label) => `<div class="chips" role="group" aria-label="${esc(label)}">${items.map((t, i) => `<button type="button" data-${attr}="${i}" aria-pressed="${i === cur}">${rich(t)}</button>`).join('')}</div>`;
/** Wires a row of chips: fn(index) is called when one is pressed. */
export function onChips(host, attr, fn) {
  const all = host.querySelectorAll(`[data-${attr}]`);
  all.forEach(b => b.addEventListener('click', () => { all.forEach(x => x.setAttribute('aria-pressed', String(x === b))); fn(Number(b.dataset[attr])); }));
}
export const slider = (id, label, min, max, step, val, vt) => `<label for="${id}">${esc(label)}</label><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${val}"${vt ? ` data-vt="${vt}"` : ''}><output id="${id}o" for="${id}"></output>`;
/** The numbers behind a drawing as a real table, in a closed details element: the accessible equivalent of a chart,
 *  readable with a keyboard and a screen reader (and useful to everyone). Cells are escaped. */
export const dataTable = (summary, head, rows) => `<details class="gb-assume"><summary>${esc(summary)}</summary><div class="scroll"><table class="mx-tab"><thead><tr>${head.map(h => `<th scope="col">${rich(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => (i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div></details>`;
/** Puts a dataTable into its container on every redraw, keeping the reader's choice: a table they opened stays open
 *  and one they closed stays closed when a control redraws it (every disclosure directly inside the container, by
 *  position). The first draw uses the html as given (closed, or open where a model asks for that). */
export const putTable = (el, html) => {
  const was = [...el.querySelectorAll(':scope > details')].map(d => d.open);
  const a = typeof document !== 'undefined' ? document.activeElement : null, focusables = () => [...el.querySelectorAll('summary, [tabindex], a[href], button')];
  const at = a && el.contains(a) ? focusables().indexOf(a) : -1;
  el.innerHTML = html;
  [...el.querySelectorAll(':scope > details')].forEach((d, i) => { if (i < was.length) d.open = was[i]; });
  if (at >= 0) focusables()[at]?.focus({ preventScroll: true });   // a reader on the table's summary stays there
};
export const SVGT = 'font-family="Source Serif 4, Georgia, serif" font-size="13.5" fill="currentColor"';
export const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
