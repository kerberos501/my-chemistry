// Mathematical and chemical notation for the whole book: lessons, reviews, models and every later lesson.
//
// HOW TO WRITE MATHS IN THE DATA
//   Put a small subset of TeX between dollar signs inside any lesson or review string:
//     'Use $u(\\text{rms}) = \\sqrt{\\dfrac{3RT}{M}}$, with M in kg/mol.'
//   $…$   maths in a sentence (fractions are compact);
//   $$…$$ display-style maths, still in the line (full-size fractions), used for the key-equation box.
//   A literal dollar sign is written \$.  (In a JavaScript string every backslash is doubled: '\\frac'.)
//
//   Supported:  a^2  a^{n+1}  x_1  x_{\text{rms}}  \frac{a}{b} \dfrac \tfrac  \sqrt{x}  \sqrt[3]{x}
//               \left( … \right)  (also [ ] | . \{ \})   \text{words}  \mathrm{upright}
//               \ce{2 H2(g) + O2(g) -> 2 H2O(l)}  chemical species: upright, with subscripts, charges, states, arrows
//               Greek (\alpha … \omega, \Delta …), \times \cdot \div \pm \approx \propto \neq \le \ge \to \rightleftharpoons
//               \sum \ln \log \exp \sin \circ \degree \ldots \infty, spacing \, \; \quad \qquad
//   Unicode letters and operators can be typed directly (Δ, λ, →, ⇌, ×); Unicode sub/superscripts (₂, ⁻¹) inside
//   maths become real scripts. Outside the dollar signs nothing changes: text is escaped as before.
//
// HOW IT IS SHOWN
//   Native MathML (supported by every current browser), set in STIX Two Math (assets/fonts, SIL OFL 1.1). The
//   browser draws radicals, fraction bars and stretchy brackets at the size of their contents, screen readers read
//   the structure, and nothing has to run after the page is built. Every expression also has a plain linear form
//   (linear()), used for the alttext attribute, for browsers without MathML, and for the generated docs.
//   Results are cached by source string, so an equation is converted once per page load however often it is shown.

const NS = 'http://www.w3.org/1998/Math/MathML';
const escText = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);

const GREEK = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', iota: 'ι',
  kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', upsilon: 'υ', phi: 'φ', varphi: 'φ',
  chi: 'χ', psi: 'ψ', omega: 'ω', Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π', Sigma: 'Σ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω' };
const OPS = { times: '×', cdot: '·', div: '÷', pm: '±', mp: '∓', approx: '≈', propto: '∝', neq: '≠', ne: '≠', le: '≤', leq: '≤', ge: '≥',
  geq: '≥', ll: '≪', gg: '≫', to: '→', rightarrow: '→', leftarrow: '←', leftrightarrow: '↔', rightleftharpoons: '⇌', equiv: '≡',
  sim: '∼', infty: '∞', partial: '∂', ldots: '…', cdots: '⋯', circ: '°', degree: '°', prime: '′', sum: '∑', prod: '∏', int: '∫',
  langle: '⟨', rangle: '⟩', lvert: '|', rvert: '|', vert: '|', lbrack: '[', rbrack: ']', ast: '∗', star: '⋆', cdotp: '·', colon: ':' };
const FUNCS = ['ln', 'log', 'exp', 'sin', 'cos', 'tan', 'lim', 'max', 'min', 'erf', 'erfc'];
const SPACE = { ',': 0.1667, ';': 0.2778, ':': 0.2222, ' ': 0.25, quad: 1, qquad: 2, enspace: 0.5 };
const SUB = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', '₊': '+', '₋': '-',
  'ₐ': 'a', 'ₑ': 'e', 'ₒ': 'o', 'ₓ': 'x', 'ₕ': 'h', 'ₖ': 'k', 'ₗ': 'l', 'ₘ': 'm', 'ₙ': 'n', 'ₚ': 'p', 'ₛ': 's', 'ₜ': 't', '₍': '(', '₎': ')' };
const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '-',
  'ⁿ': 'n', 'ᵐ': 'm', 'ˣ': 'x', '⁽': '(', '⁾': ')' };
const TO_SUP = Object.fromEntries([...Object.entries(SUP).map(([k, v]) => [v, k]), ['−', '⁻'], ['½', '½'], ['°', '°']]);
const TO_SUB = Object.fromEntries([...Object.entries(SUB).map(([k, v]) => [v, k]), ['−', '₋']]);
const OPCHARS = '+−-=<>≈∝≠≤≥≪≫×·÷±∓→←↔⇌⇄≡∼/,;:!|()[]{}%′∑∏∫⟨⟩…⋯∞∂°';
const FENCE = new Set(['(', ')', '[', ']', '{', '}', '|', '⟨', '⟩']);

// ---- Parsing: TeX subset → a small tree --------------------------------------------------------------------------

function tokenize(src) {
  const toks = []; let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === '\\') {
      const m = /^\\([A-Za-z]+|.)/.exec(src.slice(i));
      if (!m) throw new Error(`math: stray backslash in "${src}"`);
      toks.push({ k: 'cmd', v: m[1] }); i += m[0].length;
      // \text{…}, \mathrm{…}, \ce{…}: read the raw argument now, so spaces inside it survive
      if (['text', 'mathrm', 'ce', 'textrm', 'mbox'].includes(m[1])) {
        while (src[i] === ' ') i++;
        if (src[i] !== '{') throw new Error(`math: \\${m[1]} needs {…} in "${src}"`);
        let depth = 0, j = i;
        for (; j < src.length; j++) { if (src[j] === '{') depth++; else if (src[j] === '}' && --depth === 0) break; }
        if (depth) throw new Error(`math: unclosed brace in "${src}"`);
        toks.push({ k: 'raw', v: src.slice(i + 1, j) }); i = j + 1;
      }
      continue;
    }
    if (/\s/.test(ch)) { i++; continue; }
    const num = /^(\d+(?:\.\d*)?|\.\d+)/.exec(src.slice(i));
    if (num) { toks.push({ k: 'num', v: num[1] }); i += num[1].length; continue; }
    if (SUB[ch]) { let s = ''; while (SUB[src[i]]) s += SUB[src[i++]]; toks.push({ k: 'usub', v: s }); continue; }
    if (SUP[ch]) { let s = ''; while (SUP[src[i]]) s += SUP[src[i++]]; toks.push({ k: 'usup', v: s }); continue; }
    toks.push({ k: 'ch', v: ch }); i += ch.length;
  }
  return toks;
}

/** Parses TeX-subset source into a tree. Throws on anything it does not understand, so a typo fails the tests. */
export function parse(src) {
  const toks = tokenize(src); let p = 0;
  const peek = () => toks[p];
  const expect = v => { const t = toks[p++]; if (!t || t.v !== v || t.k !== 'ch') throw new Error(`math: expected "${v}" in "${src}"`); };
  const group = () => {   // {…} or a single atom
    const t = peek();
    if (t && t.k === 'ch' && t.v === '{') { p++; const r = row('}'); expect('}'); return r; }
    const a = atom(); if (!a) throw new Error(`math: missing argument in "${src}"`); return a;
  };
  const scriptArg = () => {
    const t = peek();
    if (t && t.k === 'ch' && t.v === '{') return group();
    if (t && t.k === 'num') {   // as in TeX, a^23 is a² followed by 3: only the first digit is raised
      if (t.v.length === 1) { p++; return { t: 'mn', v: t.v }; }
      toks[p] = { k: 'num', v: t.v.slice(1) }; return { t: 'mn', v: t.v[0] };
    }
    return group();
  };
  const plain = s => ({ t: 'row', c: [...s].map(ch => (/\d/.test(ch) ? { t: 'mn', v: ch } : /[A-Za-z]/.test(ch) ? { t: 'mi', v: ch } : { t: 'mo', v: ch === '-' ? '−' : ch, tight: true })) });
  function atom() {
    const t = toks[p];
    if (!t) return null;
    if (t.k === 'num') { p++; return { t: 'mn', v: t.v }; }
    if (t.k === 'usub' || t.k === 'usup') return null;
    if (t.k === 'ch') {
      if (t.v === '{') { p++; const r = row('}'); expect('}'); return r; }
      if (t.v === '}' || t.v === '^' || t.v === '_' || t.v === '&') return null;
      p++;
      if (/[A-Za-z]/.test(t.v)) return { t: 'mi', v: t.v };
      if (/[Α-Ωα-ω]/.test(t.v)) return { t: 'mi', v: t.v, up: /[Α-Ω]/.test(t.v) };
      if (t.v === '-') return { t: 'mo', v: '−' };
      if (t.v === '*') return { t: 'mo', v: '∗' };
      if (t.v === "'") return { t: 'mo', v: '′' };
      if (OPCHARS.includes(t.v) || /[←-⋿]/.test(t.v)) return { t: 'mo', v: t.v };
      return { t: 'mi', v: t.v, up: true };   // ½, ⅛ and other symbols stay upright
    }
    if (t.k === 'cmd') {
      p++; const c = t.v;
      if (c in GREEK) return { t: 'mi', v: GREEK[c], up: /^[A-Z]/.test(c) };
      if (c in OPS) return { t: 'mo', v: OPS[c] };
      if (FUNCS.includes(c)) return { t: 'fn', v: c };
      if (c in SPACE) return { t: 'sp', w: SPACE[c] };
      if (c === '!') return { t: 'sp', w: 0 };
      if (c === '{' || c === '}' || c === '%' || c === '$' || c === '|' || c === '#' || c === '&') return { t: 'mo', v: c === '|' ? '‖' : c };
      if (c === 'frac' || c === 'dfrac' || c === 'tfrac') { const n = group(), d = group(); return { t: 'frac', n, d, style: c[0] === 'f' ? null : c[0] }; }
      if (c === 'sqrt') {
        let idx = null;
        if (peek()?.k === 'ch' && peek().v === '[') { p++; idx = row(']'); expect(']'); }
        return { t: 'sqrt', b: group(), idx };
      }
      if (c === 'text' || c === 'textrm' || c === 'mbox') {   // MathML trims spaces at the ends of text, so keep them as spaces
        const v = toks[p++].v, lead = /^\s/.test(v), trail = /\s$/.test(v), t2 = { t: 'mtext', v: v.trim() };
        return lead || trail ? { t: 'row', c: [...(lead ? [{ t: 'sp', w: 0.25 }] : []), t2, ...(trail ? [{ t: 'sp', w: 0.25 }] : [])] } : t2;
      }
      if (c === 'mathrm') return { t: 'up', c: parse(toks[p++].v) };
      if (c === 'ce') return chem(toks[p++].v);
      if (c === 'left') {
        const open = delim(); const inner = row('\\right'); const close = toks[p]?.k === 'cmd' && toks[p].v === 'right' ? (p++, delim()) : null;
        if (close === null) throw new Error(`math: \\left without \\right in "${src}"`);
        return { t: 'fence', open, close, c: inner };
      }
      if (c === 'right') throw new Error(`math: \\right without \\left in "${src}"`);
      if (c === 'displaystyle') return { t: 'sp', w: 0 };
      throw new Error(`math: unknown command \\${c} in "${src}"`);
    }
    return null;
  }
  function delim() {
    const t = toks[p++];
    if (!t) throw new Error(`math: missing delimiter in "${src}"`);
    if (t.k === 'ch') return t.v === '.' ? '' : t.v;
    if (t.k === 'cmd') return { '{': '{', '}': '}', '|': '‖', langle: '⟨', rangle: '⟩', lvert: '|', rvert: '|', vert: '|' }[t.v] ?? (() => { throw new Error(`math: bad delimiter \\${t.v}`); })();
    throw new Error(`math: bad delimiter in "${src}"`);
  }
  function scripted() {
    let base = atom();
    if (!base) {
      const t = peek();
      if (t && (t.k === 'usub' || t.k === 'usup' || (t.k === 'ch' && (t.v === '^' || t.v === '_')))) base = { t: 'row', c: [] };
      else return null;
    }
    let sub = null, sup = null;
    for (;;) {
      const t = peek();
      if (!t) break;
      if (t.k === 'ch' && t.v === '_' && !sub) { p++; sub = scriptArg(); continue; }
      if (t.k === 'ch' && t.v === '^' && !sup) { p++; sup = scriptArg(); continue; }
      if (t.k === 'usub' && !sub) { p++; sub = plain(t.v); continue; }
      if (t.k === 'usup' && !sup) { p++; sup = plain(t.v); continue; }
      break;
    }
    return sub || sup ? { t: 'script', b: base, sub, sup } : base;
  }
  function row(end) {
    const c = [];
    while (p < toks.length) {
      const t = peek();
      if (end === '}' && t.k === 'ch' && t.v === '}') break;
      if (end === ']' && t.k === 'ch' && t.v === ']') break;
      if (end === '\\right' && t.k === 'cmd' && t.v === 'right') break;
      const a = scripted();
      if (!a) throw new Error(`math: unexpected "${t.v}" in "${src}"`);
      c.push(a);
    }
    return row1(c);
  }
  const tree = row(null);
  if (p < toks.length) throw new Error(`math: unexpected "${toks[p].v}" in "${src}"`);
  return tree;
}
const row1 = (c, numeric) => (c.length === 1 && !numeric ? c[0] : { t: 'row', c });

// Chemical notation inside \ce{…}: species upright, digits after an element or bracket are subscripts, a charge
// follows ^ or is written with Unicode superscripts, states (g) (l) (s) (aq) stay on the line, -> → and <=> ⇌.
function chem(src) {
  const c = []; let i = 0;
  const s = src.replace(/<=>/g, '⇌').replace(/<->/g, '↔').replace(/->/g, '→');
  let start = true;   // at the start of a term: a leading number is a coefficient
  while (i < s.length) {
    const ch = s[i];
    if (ch === ' ') { i++; start = true; continue; }
    if (start && /\d/.test(ch)) {
      const m = /^\d+(?:\.\d+)?|^\d*\/\d+/.exec(s.slice(i)); c.push({ t: 'mn', v: m[0] }); i += m[0].length;
      if (s[i] === ' ') { c.push({ t: 'sp', w: 0.1667 }); i++; }
      start = false; continue;
    }
    start = false;
    if ((ch === '+' || ch === '-') && c.length && s[i - 1] !== ' ' && (s[i + 1] === undefined || s[i + 1] === ' ' || s[i + 1] === '(')) {
      const prev = c.pop(), sign = { t: 'mo', v: ch === '-' ? '−' : '+', tight: true };   // Na+ and Cl-: a charge on the species before it
      c.push(prev.t === 'script' && !prev.sup ? { ...prev, sup: { t: 'row', c: [sign] } } : prev.t === 'script' ? prev : { t: 'script', b: prev, sub: null, sup: { t: 'row', c: [sign] } });
      i++; continue;
    }
    const st = /^\((g|l|s|aq|sol)\)/.exec(s.slice(i));
    if (st) { c.push({ t: 'mtext', v: st[0] }); i += st[0].length; continue; }
    if ('+→⇌↔='.includes(ch) && (s[i - 1] === ' ' || i === 0)) { c.push({ t: 'mo', v: ch }); i++; continue; }
    let base;
    if (/[A-Z]/.test(ch)) { const m = /^[A-Z][a-z]?/.exec(s.slice(i)); base = { t: 'mi', v: m[0], up: true }; i += m[0].length; }
    else if (ch === 'e' && /^e(?:-|⁻|\^-)/.test(s.slice(i))) { base = { t: 'mi', v: 'e', up: true }; i++; }
    else if ('([{'.includes(ch) || ')]}'.includes(ch)) { base = { t: 'mo', v: ch, fence: true }; i++; }
    else if (ch === '·' || ch === '.') { c.push({ t: 'mo', v: '·' }); i++; start = true; continue; }
    else if (/[a-z]/.test(ch)) { base = { t: 'mi', v: ch }; i++; }
    else if (/[⁰-⁹⁺⁻₀-₉]/.test(ch) && c.length) { base = null; }
    else { base = { t: 'mo', v: ch === '-' ? '−' : ch }; i++; }
    let sub = '', sup = '';
    for (;;) {
      if (/\d/.test(s[i] ?? '') && base && (base.t === 'mi' || ')]}'.includes(base.v))) { while (/\d/.test(s[i] ?? '')) sub += s[i++]; continue; }
      if (SUB[s[i]]) { while (SUB[s[i]]) sub += SUB[s[i++]]; continue; }
      if (SUP[s[i]]) { while (SUP[s[i]]) sup += SUP[s[i++]]; continue; }
      if (s[i] === '^') { i++; if (s[i] === '{') { const j = s.indexOf('}', i); sup += s.slice(i + 1, j); i = j + 1; } else { const m = /^\d*[+-]/.exec(s.slice(i)) ?? /^./.exec(s.slice(i)); sup += m[0]; i += m[0].length; } continue; }
      if (base && base.v === 'e' && s[i] === '-') { sup += '-'; i++; continue; }
      break;
    }
    const plainRow = str => ({ t: 'row', c: [...str].map(x => (/\d/.test(x) ? { t: 'mn', v: x } : { t: 'mo', v: x === '-' ? '−' : x, tight: true })) });
    if (!base) base = c.pop();
    c.push(sub || sup ? { t: 'script', b: base, sub: sub ? plainRow(sub) : null, sup: sup ? plainRow(sup) : null } : base);
  }
  return { t: 'up', c: { t: 'row', c } };
}

// ---- Output ------------------------------------------------------------------------------------------------------

const attr = (k, v) => (v === undefined || v === null || v === false ? '' : ` ${k}="${escText(v)}"`);
function ml(n, up) {
  switch (n.t) {
    case 'mi': return `<mi${n.up || up || n.v.length > 1 ? attr('mathvariant', 'normal') : ''}>${escText(n.v)}</mi>`;
    case 'mn': return `<mn>${escText(n.v)}</mn>`;
    case 'mo': if (n.tight) return `<mo lspace="0" rspace="0">${escText(n.v)}</mo>`;
      if (n.lead) return `<mo form="infix">${escText(n.v)}</mo>`;
      return `<mo${FENCE.has(n.v) ? attr('stretchy', 'false') : ''}${n.v === '/' ? ' stretchy="false" lspace="0" rspace="0"' : ''}>${escText(n.v)}</mo>`;
    case 'mtext': return `<mtext>${escText(n.v)}</mtext>`;
    case 'fn': return `<mi>${n.v}</mi>`;
    case 'sp': return n.w ? `<mspace width="${n.w}em"></mspace>` : '';
    case 'up': return ml(n.c, true);
    case 'row': return `<mrow>${n.c.map((x, k) => {
      const prev = n.c[k - 1], next = n.c[k + 1];
      // a sign with nothing before it, or after another operator, is a sign (−kt), not subtraction: no extra space
      if (x.t === 'mo' && !x.tight && !x.lead && (x.v === '−' || x.v === '+' || x.v === '±') && (!prev || (prev.t === 'mo' && !')]}|'.includes(prev.v)))) return `<mo form="prefix">${x.v}</mo>`;
      // ln, log, exp …: a thin space before (after a symbol) and after (unless a bracket follows), as in print
      const isFn = x.t === 'fn' || (x.t === 'script' && x.b.t === 'fn');
      if (!isFn) return ml(x, up);
      const before = prev && prev.t !== 'mo' && prev.t !== 'sp' ? '<mspace width="0.1667em"></mspace>' : '';
      const after = next && !(next.t === 'mo' && '([|'.includes(next.v)) && next.t !== 'fence' && next.t !== 'sp' ? '<mspace width="0.1667em"></mspace>' : '';
      return `${before}${ml(x, up)}<mo>\u2061</mo>${after}`;
    }).join('')}</mrow>`;
    case 'frac': {
      const f = `<mfrac>${ml(n.n, up)}${ml(n.d, up)}</mfrac>`;
      return n.style === 'd' ? `<mstyle displaystyle="true">${f}</mstyle>` : n.style === 't' ? `<mstyle displaystyle="false">${f}</mstyle>` : f;
    }
    case 'sqrt': return n.idx ? `<mroot>${ml(n.b, up)}${ml(n.idx, up)}</mroot>` : `<msqrt>${ml(n.b, up)}</msqrt>`;
    case 'fence': return `<mrow>${n.open ? `<mo fence="true" form="prefix" stretchy="true">${escText(n.open)}</mo>` : ''}${ml(n.c, up)}${n.close ? `<mo fence="true" form="postfix" stretchy="true">${escText(n.close)}</mo>` : ''}</mrow>`;
    case 'script': {
      const b = ml(n.b, up);
      if (n.sub && n.sup) return `<msubsup>${b}${ml(n.sub, up)}${ml(n.sup, up)}</msubsup>`;
      return n.sub ? `<msub>${b}${ml(n.sub, up)}</msub>` : `<msup>${b}${ml(n.sup, up)}</msup>`;
    }
    default: throw new Error(`math: cannot draw ${n.t}`);
  }
}

// The linear form: what the expression says in one line of plain text, close to how the book wrote it before.
const atomic = n => n.t === 'mi' || n.t === 'mn' || n.t === 'fence' || (n.t === 'up' && atomic(n.c)) || (n.t === 'row' && n.c.length === 1 && atomic(n.c[0]))
  || (n.t === 'row' && n.c.every(x => x.t === 'mn')) || (n.t === 'script' && atomic(n.b)) || n.t === 'sqrt';
const scriptText = (s, map, mark) => {
  const t = lin(s).replace(/ /g, '');
  if ([...t].every(ch => map[ch])) return [...t].map(ch => map[ch]).join('');
  if (mark === '_' && t === '1/2') return '½';
  return /^[A-Za-z]+$/.test(t) ? `${mark}${t}` : `${mark}(${t})`;
};
function lin(n) {
  switch (n.t) {
    case 'mi': case 'mn': case 'mo': case 'mtext': return n.v;
    case 'fn': return n.v;
    case 'sp': return n.w >= 0.16 ? ' ' : '';
    case 'up': return lin(n.c);
    case 'row': return n.c.map((x, k) => {
      const prev = n.c[k - 1], next = n.c[k + 1];
      if (x.t === 'mo' && /^[=+−×÷≈∝<>≤≥→⇌±]$/.test(x.v)) {
        const sign = !x.lead && (x.v === '−' || x.v === '+' || x.v === '±') && (!prev || (prev.t === 'mo' && !')]}|'.includes(prev.v)));
        return sign ? (prev ? ' ' : '') + x.v : ` ${x.v} `;
      }
      const isFn = x.t === 'fn' || (x.t === 'script' && x.b.t === 'fn');
      if (!isFn) return lin(x);
      return (prev && prev.t !== 'mo' && prev.t !== 'sp' ? ' ' : '') + lin(x) + (next && !(next.t === 'mo' && '([|'.includes(next.v)) && next.t !== 'fence' ? ' ' : '');
    }).join('').replace(/ {2,}/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')');
    case 'frac': { const a = lin(n.n), b = lin(n.d); return `${atomic(n.n) ? a : `(${a})`}/${atomic(n.d) ? b : `(${b})`}`; }
    case 'sqrt': { const r = lin(n.b), pre = n.idx ? ({ 3: '∛', 4: '∜' }[lin(n.idx)] ?? `${scriptText(n.idx, TO_SUP, '')}√`) : '√'; return atomic(n.b) && n.b.t !== 'sqrt' ? pre + r : `${pre}(${r})`; }
    case 'fence': return `${n.open}${lin(n.c)}${n.close}`;
    case 'script': {   // a degree sign goes before a subscript, as the book writes ΔH°_f
      const sub = n.sub ? scriptText(n.sub, TO_SUB, '_') : '', sup = n.sup ? scriptText(n.sup, TO_SUP, '^') : '';
      return lin(n.b) + (sup === '°' ? sup + sub : sub + sup);
    }
    default: return '';
  }
}

const cache = new Map();
/** MathML for one expression. `display` uses full-size fractions (the $$…$$ form). Cached by source. */
export function mathml(src, display = false) {
  const key = (display ? 'D' : 'T') + src;
  let out = cache.get(key);
  if (out === undefined) {
    const tree = parse(src), text = linear(src);
    out = `<math${display ? ' displaystyle="true" class="dm"' : ''}${attr('alttext', text)}>${ml(tree)}</math>`;
    cache.set(key, out);
  }
  return out;
}
// A long expression is set as several <math> pieces that the line can break between, as a printed book breaks a long
// equation: before a relation (= → ⇌ ≈ …) at the top level, and, inside a piece that is still long, before a binary
// +, − or × at the top level. Nothing inside brackets, fractions, radicals or scripts is ever split. Each piece starts
// with its operator, which keeps its normal spacing, so on a wide screen the pieces look exactly like one expression.
const REL = new Set(['=', '→', '⇌', '↔', '≈', '∝', '<', '>', '≤', '≥', '≠', '≡']), BIN = new Set(['+', '−', '×']);
function pieces(tree) {
  const up = tree.t === 'up', row = up ? tree.c : tree;
  if (row.t !== 'row') return [tree];
  const lead = x => ({ ...x, lead: true });
  const byRel = [[]];
  row.c.forEach((x, k) => { if (k && x.t === 'mo' && REL.has(x.v) && byRel.at(-1).length) byRel.push([lead(x)]); else byRel.at(-1).push(x); });
  const out = [];
  for (const seg of byRel) {
    if (lin({ t: 'row', c: seg }).length <= 18) { out.push(seg); continue; }
    let part = [];
    seg.forEach((x, k) => {
      const prev = seg[k - 1], next = seg[k + 1];
      const sci = x.v === '×' && next?.t === 'script' && next.b.t === 'mn' && next.b.v === '10';   // never split 6.02 × 10²³
      const binary = x.t === 'mo' && BIN.has(x.v) && !x.tight && !sci && prev && !(prev.t === 'mo' && !')]}|'.includes(prev.v));
      if (binary && part.length > 1) { out.push(part); part = [lead(x)]; } else part.push(x);
    });
    out.push(part);
  }
  return out.map(c => (up ? { t: 'up', c: { t: 'row', c } } : { t: 'row', c }));
}
const typesetCache = new Map();
/** The HTML for one expression as the book shows it: one <math>, or breakable pieces if it is long. Every piece sits
 *  in a box (.mx) that scrolls by itself if it is ever wider than its space, however narrow the screen or large the
 *  zoom, so maths never makes the page scroll sideways. Cached by source. */
export function typeset(src, display = false) {
  const key = (display ? 'D' : 'T') + src;
  let out = typesetCache.get(key);
  if (out === undefined) {
    const tree = parse(src), whole = lin(tree).replace(/\s+/g, ' ').trim();
    const parts = whole.length > 24 ? pieces(tree) : [tree];
    out = parts.map(p => {
      const text = lin(p).replace(/\s+/g, ' ').trim();
      const m = `<math${display ? ' displaystyle="true" class="dm"' : ''}${attr('alttext', text)}>${ml(p)}</math>`;
      return `<span class="mx${text.length > 24 ? '' : ' short'}">${m}</span>`;
    }).join('<wbr>');
    typesetCache.set(key, out);
  }
  return out;
}
/** The expression as one line of plain text (for alttext, the generated docs and browsers without MathML). */
export const linear = src => lin(parse(src)).replace(/\s+/g, ' ').trim();

// Browsers without MathML (older than Chrome 109, Safari 10 or Firefox 4) are shown the linear form instead.
let native = true;
if (typeof document !== 'undefined' && document.body) {
  try {
    const m = document.createElementNS(NS, 'math'), s = document.createElementNS(NS, 'mspace');
    s.setAttribute('height', '23px'); s.setAttribute('width', '77px'); m.append(s);
    m.style.position = 'absolute'; m.style.visibility = 'hidden';
    document.body.append(m); const r = s.getBoundingClientRect(); m.remove();
    native = Math.abs(r.height - 23) <= 1 && Math.abs(r.width - 77) <= 1;
  } catch { native = false; }
  if (!native) document.documentElement.classList.add('no-mathml');
}

// Anything wider than its space scrolls in its own box, never the page: a maths box (.mx), the shared wrapper of a
// table or ICE table (.scroll; a drawing's own wrapper is .scroll.fig-scroll), or, on a narrow screen, a model's frame (section.model). mark() makes such a box
// reachable by keyboard (a tab stop, so the arrow keys scroll it natively) only while it actually overflows, and names
// it briefly; a model frame already has its name, so it only gains or loses the tab stop. Nothing else is changed.
export const SCROLLERS = '.mx, .scroll, section.model';
const NAMES = { mx: 'Wide equation, scrolls sideways', scroll: 'Wide table, scrolls sideways', fig: 'Wide diagram, scrolls sideways' };
// A box inside a closed section (other than in its always-visible summary) cannot be reached, so it is never a tab stop,
// even where the engine still lays it out while the section is closed (Chrome hides it with content-visibility).
const shut = box => { const d = box.closest('details:not([open])'); return !!d && box.closest('summary')?.parentElement !== d; };
function mark(box) {
  const ox = getComputedStyle(box).overflowX, over = !shut(box) && (ox === 'auto' || ox === 'scroll') && box.scrollWidth > box.clientWidth + 1, kind = box.classList.contains('mx') ? 'mx' : box.classList.contains('fig-scroll') ? 'fig' : box.classList.contains('scroll') ? 'scroll' : 'model';
  if (over && !box.hasAttribute('tabindex')) {
    box.tabIndex = 0; box.dataset.scrollable = kind;
    if (NAMES[kind]) { box.setAttribute('role', 'group'); box.setAttribute('aria-label', NAMES[kind]); }
  } else if (!over && box.dataset.scrollable) {
    box.removeAttribute('tabindex'); delete box.dataset.scrollable;
    if (NAMES[kind]) { box.removeAttribute('role'); box.removeAttribute('aria-label'); }
  }
}
// Chromium sizes a radical as if its sign were the smallest √, so after a short radicand it leaves a blank of up to
// about 0.45 em, less as the sign grows. trim() sets the radical's width to end 0.05 em after its radicand. Only the
// box is changed: the sign and the bar over the radicand are drawn exactly as before. Browsers that leave no blank are
// never changed (a width is only ever set to shrink the box).
function trim(radicand) {
  const el = radicand.parentElement, box = el.getBoundingClientRect(), r = radicand.getBoundingClientRect();
  if (!box.width || !r.width) return;
  // inside a scaled drawing (an SVG foreignObject) screen pixels differ from CSS pixels by the drawing's scale
  const fo = el.closest('foreignObject'), scale = fo ? fo.getBoundingClientRect().width / fo.width.baseVal.value || 1 : 1;
  const keep = 0.05 * parseFloat(getComputedStyle(el).fontSize), want = (r.right - box.left) / scale + keep, now = box.width / scale;
  if (el.style.width ? Math.abs(want - now) > 0.5 : want < now - 0.5) el.style.width = `${want.toFixed(2)}px`;
}
// Watches every maths box and radical as it is added (lessons, reviews, models) and whenever its size changes (a step
// revealed, a font loaded, the window resized, the text zoomed): a wide box gets a tab stop only while it overflows,
// and each radical is trimmed to its radicand.
// Scroll boxes are watched in every browser with ResizeObserver; radicals only where MathML is native. A box is checked
// when it appears, when it is resized, and (batched once per frame) when content inside it changes, since a model can
// redraw wider content inside a frame whose own size stays the same.
if (typeof ResizeObserver !== 'undefined' && typeof document !== 'undefined' && document.body) {
  const sizes = new ResizeObserver(entries => entries.forEach(e => (e.target.matches?.(SCROLLERS) ? mark(e.target) : trim(e.target))));
  // A table can widen after its wrapper was measured (a font arriving, a cell settling) while the wrapper keeps its
  // size, so the wrapper is never resized and would keep a stale answer; the contents of each .scroll wrapper are
  // watched as well, and any change in their size re-checks the wrapper.
  const contents = new ResizeObserver(entries => entries.forEach(e => { const box = e.target.parentElement; if (box?.matches('.scroll')) mark(box); }));
  const due = new Set(); let queued = false;
  const flush = () => { queued = false; due.forEach(b => b.isConnected && mark(b)); due.clear(); };
  const recheck = boxes => { boxes.forEach(b => due.add(b)); if (due.size && !queued) { queued = true; requestAnimationFrame(flush); } };
  const watch = n => {
    const boxes = (n.matches(SCROLLERS) ? [n] : []).concat([...n.querySelectorAll(SCROLLERS)]);
    boxes.forEach(b => { sizes.observe(b); if (b.matches('.scroll')) for (const c of b.children) contents.observe(c); });
    if (n.parentElement?.matches('.scroll')) contents.observe(n);
    if (native) n.querySelectorAll('msqrt, mroot').forEach(q => q.firstElementChild && sizes.observe(q.firstElementChild));
    recheck(boxes);   // checked once as it appears, even if no size change is ever reported for it
  };
  // A box inside a closed section ("What the model assumes", a worked example) has no size until the section opens, and
  // not every engine reports that change to a ResizeObserver, so the boxes in a section are re-checked when it opens or
  // closes, and every box when the window changes size (a phone turned, a window narrowed, the text zoomed).
  document.addEventListener('toggle', e => { if (e.target instanceof Element && e.target.matches('details')) recheck([...e.target.querySelectorAll(SCROLLERS)]); }, true);
  addEventListener('resize', () => recheck([...document.querySelectorAll(SCROLLERS)]));
  new MutationObserver(records => {
    for (const r of records) {
      for (const n of r.addedNodes) if (n.nodeType === 1) watch(n);
      for (let el = r.target.nodeType === 1 ? r.target : r.target.parentElement; el; el = el.parentElement?.closest(SCROLLERS)) { el = el.closest(SCROLLERS); if (!el) break; due.add(el); }
    }
    if (due.size && !queued) { queued = true; requestAnimationFrame(flush); }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
  watch(document.body);
}
// Three or more spaces between equations in a key-equation line become a gap the line can wrap at.
const SEG = /\\\$|\$\$([^$]+)\$\$|\$([^$]+)\$/g;
// Inline single-barbed electron-spin harpoons matching Lesson 2.10 / MO Builder geometry (shaft 18, barb 4.5 × 6.5).
// Keeps original Unicode in source data, plain(), and copyable .sr text while avoiding STIX Two Math's descender drop
// (yMin = −160) and 3.2× asymmetric sidebearings (lsb 70 vs 227) in running body text.
const HARP_STROKE = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
const HARP_SVG = {
  '↿': `<span class="mo-harp-inline" data-spin="up"><svg class="mo-harp-svg" viewBox="0 0 11 22" aria-hidden="true" focusable="false"><path class="harpoon up" d="M7.75 20V2L3.25 8.5" ${HARP_STROKE}/></svg><span class="sr">↿</span></span>`,
  '⇂': `<span class="mo-harp-inline" data-spin="down"><svg class="mo-harp-svg" viewBox="0 0 11 22" aria-hidden="true" focusable="false"><path class="harpoon down" d="M3.25 2V20L7.75 13.5" ${HARP_STROKE}/></svg><span class="sr">⇂</span></span>`,
  '↿⇂': `<span class="mo-harp-inline" data-spin="pair"><svg class="mo-harp-svg" viewBox="0 0 20 22" aria-hidden="true" focusable="false"><path class="harpoon up" d="M7.25 20V2L2.75 8.5" ${HARP_STROKE}/><path class="harpoon down" d="M12.75 2V20L17.25 13.5" ${HARP_STROKE}/></svg><span class="sr">↿⇂</span></span>`,
};
const escRich = s => {
  const e = escText(s);
  return e.includes('↿') || e.includes('⇂') ? e.replace(/↿⇂|↿|⇂/g, m => HARP_SVG[m]) : e;
};
/** True if a string contains maths. */
export const hasMath = s => /(^|[^\\])\$/.test(String(s ?? ''));
/** HTML for a string of the book's text: text escaped exactly as before, maths between $ signs typeset. */
export function rich(s) {
  const str = String(s ?? '');
  if (!str.includes('$')) return escRich(str);
  // A key-equation line lists several equations separated by wide spaces: each (with its label, such as "BCC:") is
  // kept together as one group, and the line wraps between groups.
  if (/ {3,}/.test(str)) return str.split(/ {3,}/).map(g => `<span class="eqg">${rich(g)}</span>`).join('<span class="gap"> </span>');
  let out = '', last = 0;
  for (const m of str.matchAll(SEG)) {
    out += escRich(str.slice(last, m.index)); last = m.index + m[0].length;
    if (m[0] === '\\$') { out += '$'; continue; }
    const src = m[1] ?? m[2], display = m[1] !== undefined;
    out += native ? typeset(src, display) : `<span class="mfb">${escText(linear(src))}</span>`;
  }
  return out + escRich(str.slice(last));
}
/** Plain text for a string of the book's text: maths replaced by its linear form (for docs, titles and search). */
export function plain(s) {
  const str = String(s ?? '');
  if (!str.includes('$')) return str;
  return str.replace(SEG, (m0, d, t) => (m0 === '\\$' ? '$' : linear(d ?? t)));
}

/** Typeset text (with $…$ maths) placed in an SVG drawing at baseline (x, y), for labels that need a real radical or
 *  fraction. SVG text cannot hold MathML, so the label sits in a foreignObject; anchor is 'start', 'middle' or 'end'. */
export function svgRich(str, x, y, { anchor = 'start', size = 13, weight, color, width = 260 } = {}) {
  const h = Math.round(size * 2.2), left = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
  const style = `font-size:${size}px;line-height:${h}px;text-align:${{ start: 'left', middle: 'center', end: 'right' }[anchor]}${weight ? `;font-weight:${weight}` : ''}${color ? `;color:${color}` : ''}`;
  return `<foreignObject x="${left}" y="${(y - size * 1.45).toFixed(1)}" width="${width}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml" class="svgm" style="${style}">${rich(str)}</div></foreignObject>`;
}
