export { rich, plain, hasMath } from './math.js';
export const esc = s => String(s ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);

/** A small count in words, as the book writes it: 4 → "four". Larger numbers stay as digits. */
export const inWords = n => ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] ?? String(n);
/** Joins a list the way the book does: "a", "a and b", "a, b and c" (no comma before "and"). */
export const listAnd = items => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);

/** Remembered progress. Works on the published site; fails silently where storage is blocked. */
export const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('em:' + k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem('em:' + k, JSON.stringify(v)); } catch { /* not remembered */ } },
};

// ---- Reading and marking a typed answer ----
//
// A typed answer is read as one number, optionally followed by its unit ("25 g", "92.5 %").
//   "1,000" and "1,250.5" use commas between groups of three digits;
//   "0,375" and "12,5" use a decimal comma;
//   "1/2" and "−3/4" are fractions;
//   "6.02e23", "6.02 × 10^23", "6.02 x 10^(23)" and "6.02 × 10²³" are scientific notation.
// Anything that cannot be read one way only ("1.2.3", "1 1/2", "1/0", "1,0000,0") is not a number.

const SUPERSCRIPT = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '+' };
const NUMBER = /^([+-]?)(\d[\d,]*(?:\.\d*)?|\.\d+)(?:\s*\/\s*(\d+(?:\.\d+)?))?(?:e([+-]?\d+)|\s*[×x*·]\s*10\s*\^?\s*\(?\s*([+-]?\d+)\s*\)?)?/i;

/** Splits a typed answer into its parts, or returns null if it is not one readable number. */
function parse(text) {
  const s = String(text ?? '').trim().replace(/[−–]/g, '-')
    .replace(/10([⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+)/g, (_, sup) => '10^' + [...sup].map(ch => SUPERSCRIPT[ch]).join(''));
  const m = s.match(NUMBER);
  if (!m) return null;
  const [whole, sign, mant, den, e1, e2] = m;
  const exp = e1 ?? e2;
  const rest = s.slice(whole.length).trim();
  if (/^[\d.,/^]/.test(rest) || /^e[+-]?\d/i.test(rest) || /^[×x*·]\s*10/i.test(rest)) return null;   // "1.2.3", "1 1/2", "1/2/3", "5 × 10"
  if (den !== undefined && (exp !== undefined || mant.includes(','))) return null;
  let digits;
  if (!mant.includes(',')) digits = mant;
  else if (/^[1-9]\d{0,2}(,\d{3})+(\.\d*)?$/.test(mant)) digits = mant.replace(/,/g, '');   // 1,000 and 1,250.5
  else if (/^\d+,\d+$/.test(mant)) digits = mant.replace(',', '.');                         // 0,375 and 12,5
  else return null;
  return { sign, digits, den, exp };
}

/** Reads a typed number. Returns NaN if it is not one readable number. */
export function readNumber(text) {
  const p = parse(text);
  if (!p) return NaN;
  let v = Number(p.digits) * 10 ** Number(p.exp ?? 0);
  if (p.den !== undefined) { const d = Number(p.den); if (d === 0) return NaN; v /= d; }
  return p.sign === '-' ? -v : v;
}

/**
 * The significant figures in a typed number, as [fewest, most]. They differ only when a whole number ends in
 * zeros: "250" could have 2 or 3. Returns null for a fraction, or for text that is not a number.
 */
export function sigFigs(text) {
  const p = parse(text);
  if (!p || p.den !== undefined) return null;
  const d = p.digits.replace(/^0+(?=\d)/, '');
  if (d.includes('.')) {
    const all = d.replace('.', '').replace(/^0+/, '');
    return all ? [all.length, all.length] : [1, 1];   // "0.00" is taken as one figure
  }
  const core = d.replace(/^0+/, '');
  if (!core) return [1, 1];
  const fewest = core.replace(/0+$/, '').length;
  return [fewest, core.length];
}

/** Decimal places shown by a typed number: "2.870" → 3, "12" → 0, "12." → 0, "−0.30" → 2. In scientific notation the
 *  exponent moves the point: "2.87 × 10⁰" → 2, "28.7 × 10⁻¹" → 2. Returns null for a fraction or for text that is not a
 *  number. Used for logarithmic answers (pH, pOH, pKa, log K), whose precision is counted in decimal places. */
export function decimalPlaces(text) {
  const p = parse(text);
  if (!p || p.den !== undefined) return null;
  const frac = p.digits.includes('.') ? p.digits.split('.')[1].length : 0;
  return frac - Number(p.exp ?? 0);
}

/** The decimal places a logarithm should show: as many as the FEWEST significant figures among the measured
 *  quantities it comes from (lesson 6.1). Exact counts and defined conversions (the 2 in 2 OH⁻ per formula unit, a mole
 *  ratio, 1 L = 1000 mL) are not passed in, because they do not limit precision. The book's rounded Kw = 1.0 × 10⁻¹⁴ is a
 *  measured value with 2 significant figures, so a pH found through it (or through pKw = 14.00) has at most 2 decimal
 *  places. */
export const logPlaces = (...measuredSigFigs) => {
  if (!measuredSigFigs.length || !measuredSigFigs.every(n => Number.isInteger(n) && n > 0)) throw new RangeError('give the significant figures of each measured quantity');
  return Math.min(...measuredSigFigs);
};

/** Units that count things. An answer in one of these must be exactly right. */
const COUNTS = new Set(['', 'electrons', 'atoms', 'σ bonds']);

/** Significant digits shown by a number as stored: 13.9 → 3, 0.06 → 1, 2.92e15 → 3. */
const shown = v => (v === 0 ? 1 : Math.abs(v).toExponential().split('e')[0].replace('.', '').length);

/**
 * Marks a typed answer against a question { val, unit, sf }.
 *   'unread'   the text is not a number
 *   'right'    the value is right (and has the significant figures asked for, if any)
 *   'figures'  the value is right but it is not given to the `sf` significant figures the question asks for
 *   'ambiguous' the value is right and one reading of its trailing zeros has the figures asked for, but by the book's
 *              rule (lesson 1.2) a whole number's trailing zeros are not significant: "370" shows 2 figures; write
 *              "370." or "3.70 × 10²" for 3. Counted as right (nothing previously accepted is rejected), with a note.
 *   'wrong'    anything else
 * A count must be exact. Any other answer is right within one unit in the last place of the book's answer,
 * taken to at least 3 significant figures: 13.9 g accepts 13.8 to 14.0.
 *
 * Logarithms (opt in with `log`; questions without it are marked exactly as before):
 *   log: 'p'        the answer is a logarithm (pH, pOH, pKa, log K). `sf` is the number of significant figures of the
 *                   measured quantity it comes from, and the answer must show that many DECIMAL PLACES: [H₃O⁺] =
 *                   2.5 × 10⁻³ M (2 figures) gives pH 2.60, not 2.6 or 2.602. Right within one unit in that last place.
 *   log: 'antilog'  the answer comes from a logarithm ([H₃O⁺] from a pH). `sf` is the number of decimal places of the
 *                   given logarithm, and the answer must show that many SIGNIFICANT FIGURES: pH 3.45 (2 places) gives
 *                   3.5 × 10⁻⁴ M. Right within one unit in the `sf`-th figure of the exact value, so `val` may be stored
 *                   unrounded; trailing zeros are judged exactly as for any other answer ('ambiguous').
 */
export function checkAnswer(text, { val, unit = '', sf, log } = {}) {
  // a logarithm such as pH 2,602 written with a decimal comma (a pH or pK never needs a thousands separator)
  if (log === 'p' && /^\s*[+−–-]?\d{1,2},\d+\s*$/.test(String(text ?? ''))) text = String(text).replace(',', '.');
  const given = readNumber(text);
  if (!Number.isFinite(given)) return 'unread';
  if (log === 'p') {
    if (!sf) return Math.abs(given - val) <= 0.01 * (1 + 1e-9) ? 'right' : 'wrong';   // no precision asked: value only
    if (Math.abs(given - val) > 10 ** -sf * (1 + 1e-9)) return 'wrong';
    return decimalPlaces(text) === sf ? 'right' : 'figures';
  }
  let ok;
  if (log === 'antilog') ok = val !== 0 && Math.abs(given - val) <= 10 ** (Math.floor(Math.log10(Math.abs(val))) - sf + 1) * (1 + 1e-9);
  else if (Number.isInteger(val) && COUNTS.has(unit)) ok = given === val;
  else if (val === 0) ok = given === 0;
  else {
    const place = 10 ** (Math.floor(Math.log10(Math.abs(val))) - Math.max(3, shown(val)) + 1);
    ok = Math.abs(given - val) <= place * (1 + 1e-9);
  }
  if (!ok) return 'wrong';
  if (sf) {
    const f = sigFigs(text);
    if (!f || sf < f[0] || sf > f[1]) return 'figures';
    if (f[0] !== f[1] && sf !== f[0]) return 'ambiguous';
  }
  return 'right';
}

const SUPER = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };

/**
 * Writes a stored answer for a student to read. Very large or very small numbers use scientific notation
 * (2.92 × 10¹⁵); everything else is written as stored. With `sf`, the number shows exactly that many figures (3.00).
 */
export function formatNumber(val, sf) {
  const a = Math.abs(val);
  if (val !== 0 && (a >= 1e5 || a < 1e-3)) {
    const [m, e] = val.toExponential(sf ? sf - 1 : undefined).split('e');
    return `${m} × 10${String(Number(e)).replace(/./g, ch => SUPER[ch])}`;
  }
  if (!sf) return String(val);
  const t = val.toPrecision(sf);   // e.g. 7480 to 3 figures comes back as "7.48e+3": write it as 7.48 × 10³
  if (!/e/.test(t)) return t;
  const [m, e] = t.split('e');
  return `${m} × 10${String(Number(e)).replace(/./g, ch => SUPER[ch])}`;
}

/** A lesson's answer as shown to the student: formatNumber, except that a whole number whose trailing zeros are
 *  significant is written in scientific notation, so it shows exactly `sf` figures by the book's rule (lesson 1.2):
 *  370 to 3 figures is "3.70 × 10²", 60 to 2 figures is "6.0 × 10¹". Used only for lesson answers (book.js,
 *  deeper.js); the models keep formatNumber. */
export function formatAnswer(val, sf, log) {
  if (log === 'p') return val.toFixed(sf);   // a logarithm shows `sf` decimal places
  const t = formatNumber(val, sf);
  if (!sf || !/^-?\d+$/.test(t) || !/0$/.test(t) || (sigFigs(t)?.[0] ?? sf) === sf) return t;
  const [m, e] = val.toExponential(sf - 1).split('e');
  return `${m} × 10${String(Number(e)).replace(/./g, ch => SUPER[ch])}`;
}
/** What a student is asked to fix when the value is right but its precision is not: significant figures, or, for a
 *  logarithm (log: 'p'), decimal places. */
export const figuresHint = ({ sf, log }) => (log === 'p'
  ? `Give it to ${sf} decimal places: a logarithm shows as many decimal places as its measured quantity has significant figures.`
  : `Give it to ${sf} significant figures.`);
/** The note shown with a right but ambiguous answer. */
export const ambiguousNote = (text, sf) => `Right value. By the book’s rule a whole number’s trailing zeros are not significant, so ${text.trim()} shows fewer than ${sf} figures. Write it with a decimal point or in scientific notation to show all ${sf}.`;

/** After the focused control is disabled or removed (an answer chosen, the last step shown), keyboard focus would fall
 *  back to the page itself. Move it to the first still-enabled control in `group`, or else to `fallback` (made focusable),
 *  so a keyboard or screen-reader user stays in place. Does nothing if focus is already on a usable element. */
export function keepFocus(group, fallback) {
  if (typeof document === 'undefined') return;
  const a = document.activeElement;
  if (a && a !== document.body && a.isConnected && !a.disabled) return;
  const next = [...(group ?? [])].find(b => !b.disabled && b.isConnected);
  const t = next ?? fallback;
  if (!t) return;
  if (!next && !t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
  t.focus({ preventScroll: true });
}

