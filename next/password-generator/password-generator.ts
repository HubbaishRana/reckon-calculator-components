/*!
 * Password Generator · Motionmart · Reckon pack
 * © 2026 Motionmart. MIT License: free to use, change and share, keeping this notice.
 * Full text: https://motionmart.store/license#free
 *
 * Passwords from crypto.getRandomValues with unbiased picks (rejection sampling, no modulo bias). Every character
 * set you switch on is guaranteed to appear, and the strength shown is the exact entropy of that rule: log2 of the
 * number of strings that satisfy it, counted by inclusion–exclusion. The crack-time estimate states its
 * assumption (guesses per second, an option). New passwords scramble into place left to right; digits and
 * symbols are tinted so they are easy to read back. Framework-free: the React, Vue and HTML exports all wrap
 * this one file.
 */

export type CharSet = 'upper' | 'lower' | 'digits' | 'symbols';
export interface PasswordGeneratorOptions {
  /** Default 20. */
  length?: number;
  /** Default 8 to 64. */
  minLength?: number;
  maxLength?: number;
  /** Sets switched on. Default all four. */
  sets?: CharSet[];
  /** Leave out characters that are easy to confuse (I l 1 O 0 | ` ' "). Default true. */
  avoidSimilar?: boolean;
  /** Symbols to draw from. */
  symbols?: string;
  /** Attack speed for the crack-time estimate. Default 1e10 (an offline attack on a fast hash with GPUs). */
  guessesPerSecond?: number;
  /** How the attack speed is described under the meter. */
  attackLabel?: string;
  locale?: string;
  title?: string;
  onChange?: (password: string, bits: number) => void;
  dark?: boolean;
  width?: number;
  autoplay?: number | false;
}
export interface PasswordGenerator {
  readonly value: string;
  readonly bits: number;
  generate(): string;
  destroy(): void;
}

const CSS = `
.mmdtp{width:440px;container-type:inline-size}
.mmdtp .mmdtp__card{padding:18px}
.mmdtp .mmdtp__hd{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:14px}
.mmdtp .mmdtp__out{position:relative;display:flex;gap:10px;align-items:flex-start;padding:14px 12px 14px 16px;border-radius:12px;background:var(--mmdt-well);box-shadow:inset 0 0 0 1px var(--mmdt-line)}
.mmdtp .mmdtp__pw{flex:1;min-width:0;min-height:2.7em;margin:0;font:400 21px/1.35 ui-monospace,"SF Mono","Cascadia Mono",Menlo,Consolas,monospace;letter-spacing:.02em;word-break:break-all;color:var(--mmdt-tx)}
.mmdtp .mmdtp__pw>span{display:inline-block;min-width:1ch;transition:color .25s}
.mmdtp .mmdtp__pw>.d{color:var(--mmdt-at)}
.mmdtp .mmdtp__pw>.s{color:var(--mmdtp-sym)}
.mmdtp .mmdtp__pw>.is-x{color:var(--mmdt-faint)}
.mmdtp{--mmdtp-sym:#d59a86}
:where([data-theme=light]) .mmdtp:not(.mmdt--dark):not(:where([data-theme=dark]) .mmdtp),.mmdtp.mmdt--light{--mmdtp-sym:#a24d33}
.mmdtp .mmdtp__acts{display:flex;flex-direction:column;gap:6px}
.mmdtp .mmdtp__ib{display:grid;place-items:center;width:36px;height:36px;border-radius:9px;color:var(--mmdt-soft);transition:background .15s,color .15s,transform .12s}
.mmdtp .mmdtp__ib:hover{background:var(--mmdt-hover);color:var(--mmdt-tx)}
.mmdtp .mmdtp__ib:active{transform:scale(.93)}
.mmdtp .mmdtp__ib.is-done{color:var(--mmdt-good)}
.mmdtp .mmdtp__ib svg{transition:transform .5s cubic-bezier(.3,1.3,.4,1)}
.mmdtp .mmdtp__ib.is-spin svg{transform:rotate(360deg);transition-duration:.6s}
.mmdtp .mmdtp__meter{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:14px 0 8px}
.mmdtp .mmdtp__meter>i{height:4px;border-radius:2px;background:var(--mmdt-line2);overflow:hidden}
.mmdtp .mmdtp__meter>i>b{display:block;height:100%;background:var(--mmdtp-lv,var(--mmdt-a));transform-origin:0 0;transform:scaleX(var(--f,0));transition:transform .45s cubic-bezier(.2,.8,.2,1),background .3s}
.mmdtp .mmdtp__lv{display:flex;align-items:baseline;justify-content:space-between;gap:10px}
.mmdtp .mmdtp__lv>b{font-size:14px;font-weight:500}
.mmdtp .mmdtp__lv>span{font:400 13px/1 var(--mmdt-num);font-variant-numeric:tabular-nums;color:var(--mmdt-soft)}
.mmdtp .mmdtp__ct{margin:6px 0 0;font-size:12.5px;line-height:1.45;color:var(--mmdt-soft)}
.mmdtp .mmdtp__ct b{font-weight:500;color:var(--mmdt-tx)}
.mmdtp .mmdtp__opts{display:grid;gap:14px;margin-top:18px;padding-top:16px;border-top:1px solid var(--mmdt-line)}
.mmdtp .mmdtp__sets{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 16px}
.mmdtp .mmdtp__sw{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:36px;font-size:13.5px;cursor:pointer}
.mmdtp .mmdtp__sw>span>small{margin-left:6px;font:400 12px/1 ui-monospace,Menlo,Consolas,monospace;color:var(--mmdt-faint)}
.mmdtp .mmdtp__sw input{-webkit-appearance:none;appearance:none;position:relative;flex:none;width:34px;height:20px;margin:0;border-radius:10px;background:var(--mmdt-line2);cursor:pointer;transition:background .2s}
.mmdtp .mmdtp__sw input::after{content:"";position:absolute;left:2px;top:2px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgb(0 0 0/.3);transition:transform .25s cubic-bezier(.3,1.3,.4,1)}
.mmdtp .mmdtp__sw input:checked{background:var(--mmdt-a)}
.mmdtp .mmdtp__sw input:checked::after{transform:translateX(14px)}
.mmdtp .mmdtp__sw input:disabled{opacity:.55;cursor:not-allowed}
.mmdtp .mmdtp__sw--wide{grid-column:1/-1}
@container (max-width:380px){.mmdtp .mmdtp__ct{min-height:4.35em}.mmdtp .mmdtp__sets{grid-template-columns:minmax(0,1fr)}.mmdtp .mmdtp__pw{font-size:18px}}
@media (prefers-reduced-motion:reduce){.mmdtp .mmdtp__ib svg,.mmdtp .mmdtp__meter>i>b,.mmdtp .mmdtp__sw input::after{transition:none}}
`;
function injectCss() {
  if (typeof document === 'undefined' || document.getElementById('mmdtp-css')) return;
  const s = document.createElement('style');
  s.id = 'mmdtp-css';
  s.textContent = CSS;
  document.head.appendChild(s);
}
const SETS: Record<CharSet, string> = {
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  digits: '0123456789',
  symbols: '!#$%&()*+,-./:;<=>?@[]^_{}~',
};
const SIMILAR = new Set([...'Il1O0|`\'"']);
/** An unbiased whole number in [0, n): draws 32-bit values and rejects the uneven top slice. */
export function randomBelow(n: number) {
  const lim = Math.floor(0x100000000 / n) * n, buf = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(buf);
    if (buf[0]! < lim) return buf[0]! % n;
  }
}
/** Characters of each chosen set (look-alikes removed when asked). */
export function pools(sets: CharSet[], avoidSimilar: boolean, symbols = SETS.symbols) {
  return sets.map((k) => [...(k === 'symbols' ? symbols : SETS[k])].filter((c) => !avoidSimilar || !SIMILAR.has(c))).filter((p) => p.length);
}
/**
 * Exact entropy in bits of "a uniform string of length L over the pool that uses every set at least once":
 * log2 Σ over subsets S of the sets of (−1)^|S| (pool − |S|)^L, written so it never overflows.
 */
export function entropyBits(sizes: number[], length: number) {
  const pool = sizes.reduce((a, b) => a + b, 0);
  if (!pool || length < sizes.length) return 0;
  let sum = 0;
  for (let mask = 0; mask < 1 << sizes.length; mask++) {
    let out = 0, bits = 0;
    sizes.forEach((s, i) => mask & (1 << i) && ((out += s), bits++));
    sum += (bits % 2 ? -1 : 1) * Math.pow(1 - out / pool, length);
  }
  return length * Math.log2(pool) + Math.log2(Math.max(sum, 1e-300));
}
/** A password that uses every pool at least once, uniform over all such passwords (rejection sampling). */
export function makePassword(p: string[][], length: number) {
  const all = p.flat();
  for (let tries = 0; tries < 10_000; tries++) {
    let s = '';
    for (let i = 0; i < length; i++) s += all[randomBelow(all.length)];
    if (p.every((set) => set.some((c) => s.includes(c)))) return s;
  }
  return '';
}

// ---- Reckon kit (calculators and timers: theme, rolling numbers, slider fields, segmented control, charts, autoplay) ----
const RECKON_CSS = `
.mmdt,.mmdt *,.mmdt *::before,.mmdt *::after{box-sizing:border-box}
.mmdt{--mmdt-a:var(--reckon-accent,#72b4bb);--mmdt-ink:var(--reckon-ink,#0b2629);--mmdt-tx:#ececef;--mmdt-soft:rgb(236 236 239/.62);--mmdt-faint:rgb(236 236 239/.4);
--mmdt-line:rgb(255 255 255/.1);--mmdt-line2:rgb(255 255 255/.18);--mmdt-card:#1f2023;--mmdt-well:#17181b;--mmdt-hover:rgb(255 255 255/.05);
--mmdt-at:color-mix(in srgb,var(--mmdt-a) 80%,#fff);--mmdt-aw:color-mix(in srgb,var(--mmdt-a) 16%,transparent);--mmdt-b:#8d8f98;--mmdt-bw:rgb(141 143 152/.28);
--mmdt-lift:0 1px 2px rgb(0 0 0/.4),0 12px 28px -10px rgb(0 0 0/.6);--mmdt-good:#5fbf86;--mmdt-bad:#e07a66;
--mmdt-num:"SF Pro Display","Segoe UI Variable Display","Segoe UI",Roboto,system-ui,sans-serif;
position:relative;display:block;max-width:100%;-webkit-tap-highlight-color:transparent;font:400 14px/1.4 var(--mm-font-body,system-ui,sans-serif);color:var(--mmdt-tx);text-wrap:pretty}
:where([data-theme=light]) .mmdt:not(.mmdt--dark):not(:where([data-theme=dark]) .mmdt),.mmdt.mmdt--light{--mmdt-tx:#1a1b1f;--mmdt-soft:rgb(26 27 31/.64);--mmdt-faint:rgb(26 27 31/.44);--mmdt-line:rgb(20 20 30/.1);--mmdt-line2:rgb(20 20 30/.2);
--mmdt-card:#ffffff;--mmdt-well:#f3f3f5;--mmdt-hover:rgb(20 20 30/.045);--mmdt-at:color-mix(in srgb,var(--mmdt-a) 58%,#000);--mmdt-aw:color-mix(in srgb,var(--mmdt-a) 16%,transparent);
--mmdt-b:#9a9ca5;--mmdt-bw:rgb(120 122 132/.2);--mmdt-good:#23864d;--mmdt-bad:#c2452e;--mmdt-lift:0 1px 2px rgb(20 20 40/.1),0 14px 30px -12px rgb(20 20 40/.28)}
:where(.mmdt) button{font:inherit;color:inherit;border:0;background:none;padding:0;margin:0;cursor:pointer}
.mmdt [hidden]{display:none!important}
.mmdt :focus-visible{outline:2px solid var(--mmdt-a);outline-offset:2px}
.mmdt-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.mmdt .mmdt__card{position:relative;border-radius:14px;background:var(--mmdt-card);box-shadow:0 0 0 1px var(--mmdt-line)}
.mmdt .mmdt__h{margin:0;font-size:15px;font-weight:500;letter-spacing:-.005em}
.mmdt .mmdt__lbl{font-size:12.5px;color:var(--mmdt-soft)}
.mmdt .mmdt__big{font:300 38px/1.05 var(--mmdt-num);font-variant-numeric:tabular-nums;letter-spacing:-.015em}
.mmdt .mmdt__mid{font:300 22px/1.1 var(--mmdt-num);font-variant-numeric:tabular-nums}
.mmdt .mmdt__roll{display:inline-block;white-space:nowrap;font-variant-numeric:tabular-nums}
.mmdt .mmdt__rv{display:inline-flex;align-items:flex-end}
.mmdt .mmdt__dg{position:relative;display:inline-block;height:1.15em;line-height:1.15em;overflow:hidden;
-webkit-mask-image:linear-gradient(transparent,#000 14%,#000 86%,transparent);mask-image:linear-gradient(transparent,#000 14%,#000 86%,transparent)}
.mmdt .mmdt__dg>i{visibility:hidden;font-style:normal}
.mmdt .mmdt__col{position:absolute;left:0;top:0;display:flex;flex-direction:column;width:100%;text-align:center;transition:transform .6s cubic-bezier(.2,.8,.2,1)}
.mmdt .mmdt__col>span{display:block;height:1.15em}
.mmdt .mmdt__ch{display:inline-block;height:1.15em;line-height:1.15em;white-space:pre}
.mmdt .mmdt__in{animation:mmdt-in .4s ease both}
@keyframes mmdt-in{from{opacity:0}}
.mmdt .mmdt__fld{display:grid;grid-template-columns:1fr auto;align-items:center;gap:6px 10px}
.mmdt .mmdt__fld>label{font-size:13px;color:var(--mmdt-soft)}
.mmdt .mmdt__box{display:flex;align-items:center;height:32px;padding:0 9px;border-radius:8px;background:var(--mmdt-well);box-shadow:inset 0 0 0 1px var(--mmdt-line);font:400 14px/1 var(--mmdt-num);font-variant-numeric:tabular-nums;color:var(--mmdt-soft)}
.mmdt .mmdt__box:focus-within{box-shadow:inset 0 0 0 1.5px var(--mmdt-a)}
.mmdt .mmdt__num{width:var(--mmdt-w,9ch);border:0;background:none;padding:0;margin:0;font:inherit;color:var(--mmdt-tx);text-align:right;outline:none}
.mmdt .mmdt__num:focus-visible{outline:none}
.mmdt .mmdt__aff{padding:0 0 0 3px}
.mmdt .mmdt__aff--pre{padding:0 3px 0 0}
.mmdt .mmdt__rng{grid-column:1/-1;-webkit-appearance:none;appearance:none;width:100%;height:22px;margin:0;background:none;cursor:pointer;touch-action:pan-y}
.mmdt .mmdt__rng::-webkit-slider-runnable-track{height:4px;border-radius:4px;background:linear-gradient(90deg,var(--mmdt-a) var(--p,0%),var(--mmdt-line2) var(--p,0%))}
.mmdt .mmdt__rng::-moz-range-track{height:4px;border-radius:4px;background:var(--mmdt-line2)}
.mmdt .mmdt__rng::-moz-range-progress{height:4px;border-radius:4px;background:var(--mmdt-a)}
.mmdt .mmdt__rng::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;margin-top:-7px;border-radius:50%;background:#fff;box-shadow:0 0 0 1px rgb(0 0 0/.12),0 2px 6px rgb(0 0 0/.35);transition:transform .15s}
.mmdt .mmdt__rng::-moz-range-thumb{width:18px;height:18px;border:0;border-radius:50%;background:#fff;box-shadow:0 0 0 1px rgb(0 0 0/.12),0 2px 6px rgb(0 0 0/.35)}
.mmdt .mmdt__rng:active::-webkit-slider-thumb{transform:scale(1.12)}
.mmdt .mmdt__rng:focus-visible{outline:none}
.mmdt .mmdt__rng:focus-visible::-webkit-slider-thumb{box-shadow:0 0 0 3px var(--mmdt-card),0 0 0 5px var(--mmdt-a)}
.mmdt .mmdt__rng:focus-visible::-moz-range-thumb{box-shadow:0 0 0 3px var(--mmdt-card),0 0 0 5px var(--mmdt-a)}
.mmdt .mmdt__seg{position:relative;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;padding:3px;border-radius:9px;background:var(--mmdt-well);box-shadow:inset 0 0 0 1px var(--mmdt-line)}
.mmdt .mmdt__seg>button{position:relative;z-index:1;height:28px;padding:0 10px;border-radius:7px;font-size:13px;color:var(--mmdt-soft);white-space:nowrap;transition:color .2s}
.mmdt .mmdt__seg>button[aria-checked=true]{color:var(--mmdt-tx)}
.mmdt .mmdt__thumb{position:absolute;left:3px;top:3px;bottom:3px;border-radius:7px;background:var(--mmdt-card);box-shadow:0 0 0 1px var(--mmdt-line2),0 1px 3px rgb(0 0 0/.25);transition:transform .32s cubic-bezier(.3,1.2,.4,1)}
.mmdt .mmdt__btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:36px;padding:0 14px;border-radius:9px;font-size:14px;font-weight:500;background:var(--mmdt-a);color:var(--mmdt-ink);transition:transform .12s}
.mmdt .mmdt__btn:active{transform:scale(.97)}
.mmdt .mmdt__btn--q{background:var(--mmdt-well);color:var(--mmdt-tx);box-shadow:inset 0 0 0 1px var(--mmdt-line)}
.mmdt .mmdt__tip{position:absolute;left:0;top:0;z-index:5;padding:7px 9px;border-radius:8px;background:var(--mmdt-tx);color:var(--mmdt-card);font:400 12px/1.35 var(--mmdt-num);font-variant-numeric:tabular-nums;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .12s}
.mmdt .mmdt__tip.is-on{opacity:1}
.mmdt .mmdt__tip b{font-weight:500}
.mmdt .mmdt__key{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--mmdt-soft)}
.mmdt .mmdt__key>i{width:9px;height:9px;border-radius:2px;background:var(--k)}
.mmdt .mmdt__axis{font:400 11px/1 var(--mmdt-num);fill:var(--mmdt-faint);font-variant-numeric:tabular-nums}
.mmdt .mmdt__grid{stroke:var(--mmdt-line);stroke-width:1;shape-rendering:crispEdges}
@media (prefers-reduced-motion:reduce){.mmdt .mmdt__col,.mmdt .mmdt__thumb{transition:none}.mmdt .mmdt__in{animation:none}}
`;
export function reckonInjectCss() {
  if (typeof document === 'undefined' || document.getElementById('mmdt-css')) return;
  const s = document.createElement('style');
  s.id = 'mmdt-css';
  s.textContent = RECKON_CSS;
  document.head.appendChild(s);
}
export const dtReduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const dtClamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
let dtN = 0;
/** A page-unique id for ARIA wiring. */
export const dtId = (p: string) => `${p}-${(++dtN).toString(36)}${Math.random().toString(36).slice(2, 6)}`;
export function dtRoot(cls: string, dark?: boolean) {
  const r = document.createElement('div');
  r.className = `mmdt ${cls}${dark === true ? ' mmdt--dark' : dark === false ? ' mmdt--light' : ''}`;
  return r;
}
/** Builds an element: dtEl('button', 'cls', { type: 'button' }, 'text'). */
export function dtEl<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', attrs: Record<string, string> = {}, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text !== undefined) e.textContent = text;
  return e;
}
const DT_NS = 'http://www.w3.org/2000/svg';
/** Builds an SVG element with attributes. */
export function dtSvg(tag: string, attrs: Record<string, string | number> = {}) {
  const e = document.createElementNS(DT_NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  return e as SVGElement;
}
/** A polite live region: say() announces a sentence to screen readers (debounced, so dragging a slider speaks once). */
export function dtAnnouncer(root: HTMLElement, wait = 40) {
  const r = dtEl('div', 'mmdt-sr', { 'aria-live': 'polite', 'aria-atomic': 'true' });
  root.appendChild(r);
  let t = 0;
  return (msg: string) => {
    clearTimeout(t);
    t = window.setTimeout(() => {
      r.textContent = '';
      window.setTimeout(() => (r.textContent = msg), 30);
    }, wait);
  };
}
/** Number formats from Intl: currency and locale are always options, never hard-coded. */
export function dtMoney(locale: string | undefined, currency: string, digits = 0) {
  const f = new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: digits, minimumFractionDigits: digits });
  const compact = new Intl.NumberFormat(locale, { style: 'currency', currency, notation: 'compact', maximumFractionDigits: 1 });
  const sym = f.formatToParts(0).find((p) => p.type === 'currency')?.value ?? currency;
  const symFirst = f.formatToParts(0).findIndex((p) => p.type === 'currency') < f.formatToParts(0).findIndex((p) => p.type === 'integer');
  return { format: (v: number) => f.format(v), compact: (v: number) => compact.format(v), sym, symFirst };
}
/** Rolling numerals: digits roll to their new value in place, separators stay, new leading digits fade in. */
export function dtRoller(el: HTMLElement) {
  el.classList.add('mmdt__roll');
  const sr = dtEl('span', 'mmdt-sr');
  const vis = dtEl('span', 'mmdt__rv', { 'aria-hidden': 'true' });
  el.append(sr, vis);
  type Cell = { ch: string; el: HTMLElement; col?: HTMLElement };
  let cells: Cell[] = [];
  let text = '';
  function digit(d: string, fresh: boolean): Cell {
    const w = dtEl('span', `mmdt__dg${fresh ? ' mmdt__in' : ''}`);
    w.appendChild(dtEl('i', '', {}, '0'));
    const col = dtEl('span', 'mmdt__col');
    for (let i = 0; i < 10; i++) col.appendChild(dtEl('span', '', {}, String(i)));
    col.style.transform = `translateY(${-Number(d) * 10}%)`;
    w.appendChild(col);
    return { ch: d, el: w, col };
  }
  function set(next: string) {
    if (next === text) return;
    const first = !text;
    text = next;
    sr.textContent = next;
    // prefix ("$", "−"), number and suffix ("%", " mo") are matched separately, each from its right end, so a
    // currency sign or unit keeps its cell when the number gains or loses a digit (it never fades out mid-roll)
    const isDig = (ch: string) => ch >= '0' && ch <= '9';
    const parts = <T,>(xs: T[], d: (x: T) => boolean): [T[], T[], T[]] => {
      const a = xs.findIndex(d);
      if (a < 0) return [xs, [], []];
      let z = xs.length - 1;
      while (!d(xs[z]!)) z--;
      return [xs.slice(0, a), xs.slice(a, z + 1), xs.slice(z + 1)];
    };
    const nP = parts([...next], isDig), oP = parts(cells, (c) => !!c.col);
    const out: Cell[] = [];
    nP.forEach((chars, k) => {
      const old = oP[k]!, off = old.length - chars.length;
      chars.forEach((ch, i) => {
        const prev = old[i + off];
        const isD = isDig(ch);
        if (isD && prev?.col) {
          prev.ch = ch;
          prev.col.style.transform = `translateY(${-Number(ch) * 10}%)`;
          out.push(prev);
        } else if (!isD && prev && !prev.col && prev.ch === ch) out.push(prev);
        else out.push(isD ? digit(ch, !first) : { ch, el: dtEl('span', `mmdt__ch${first ? '' : ' mmdt__in'}`, {}, ch) });
      });
    });
    cells = out;
    vis.replaceChildren(...out.map((c) => c.el));
  }
  return { set, get text() { return text; } };
}
/** Damped spring step (x toward `to`), 240 Hz substeps; returns true while still moving. */
export interface DtSpring {
  x: number;
  v: number;
}
export function dtSpring(s: DtSpring, to: number, dt: number, k = 260, c = 26) {
  for (let t = 0; t < dt; t += 1 / 240) {
    const h = Math.min(1 / 240, dt - t);
    s.v += (-(s.x - to) * k - s.v * c) * h;
    s.x += s.v * h;
  }
  return Math.abs(s.x - to) > 1e-3 || Math.abs(s.v) > 1e-2;
}
/** rAF loop that sleeps off screen; frame() returns false to stop until kick(). */
export function dtLoop(el: Element, frame: (dt: number) => boolean) {
  let raf = 0, last = 0, seen = true;
  const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(([e]) => ((seen = !!e?.isIntersecting), seen && kick())) : null;
  io?.observe(el);
  function tick(now: number) {
    const dt = dtClamp((now - last) / 1000, 0, 1 / 30);
    last = now;
    raf = seen && frame(dt) ? requestAnimationFrame(tick) : 0;
  }
  function kick() {
    if (raf || !seen) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
  return { kick, stop: () => (cancelAnimationFrame(raf), (raf = 0), io?.disconnect()) };
}
/**
 * Morphs a list of numbers toward a target (ease-out, 450 ms) and calls draw(values) every frame.
 * Reduced motion jumps straight to the end state and still draws it once.
 */
export function dtMorph(el: Element, draw: (vals: number[]) => void, ms = 450) {
  let from: number[] = [], to: number[] = [], shown: number[] = [], t = 1;
  const loop = dtLoop(el, (dt) => {
    t = Math.min(1, t + dt / (ms / 1000));
    const k = 1 - Math.pow(1 - t, 3);
    shown = to.map((v, i) => (from[i] ?? v) + (v - (from[i] ?? v)) * k);
    draw(shown);
    return t < 1;
  });
  return {
    set(next: number[], instant = false) {
      from = next.map((v, i) => shown[i] ?? (shown.length ? 0 : v));
      to = [...next];
      if (instant || dtReduced() || !shown.length) {
        shown = [...next];
        t = 1;
        draw(shown);
        return;
      }
      t = 0;
      loop.kick();
    },
    redraw: () => draw(shown),
    stop: () => loop.stop(),
  };
}
/** Round axis ticks from 0 to at least max: steps of 1, 2, 2.5 or 5 × 10^n. */
export function dtTicks(max: number, count = 4) {
  if (!(max > 0)) return [0, 1];
  const raw = max / count, p = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw) ?? 10 * p;
  const out: number[] = [];
  for (let v = 0; v < max + step * 0.999; v += step) out.push(+v.toFixed(10));
  return out;
}
/** Showcase mode: runs fn(n) every `ms` while visible; it pauses under a hovering mouse, and a press or key stops it for good. */
export function dtAutoplay(el: HTMLElement, ms: number | false | undefined, fn: (n: number) => void) {
  if (!ms) return () => {};
  let seen = true, over = false, n = 0;
  const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(([e]) => (seen = !!e?.isIntersecting)) : null;
  io?.observe(el);
  const t = window.setInterval(() => seen && !over && fn(n++), ms);
  const enter = (e: PointerEvent) => e.pointerType === 'mouse' && (over = true);
  const leave = () => (over = false);
  const stop = () => {
    clearInterval(t);
    io?.disconnect();
    el.removeEventListener('pointerdown', stop, true);
    el.removeEventListener('keydown', stop, true);
    el.removeEventListener('pointerenter', enter);
    el.removeEventListener('pointerleave', leave);
  };
  el.addEventListener('pointerdown', stop, true);
  el.addEventListener('keydown', stop, true);
  el.addEventListener('pointerenter', enter);
  el.addEventListener('pointerleave', leave);
  return stop;
}
/** Grow-only height: call after each change in a showcase, so a demo never shifts the page below it. */
export function dtHold(el: HTMLElement) {
  let h = 0;
  return () => {
    const c = el.offsetHeight;
    if (c > h) (h = c), (el.style.minHeight = `${h}px`);
  };
}
export interface DtFieldOptions {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  /** Text shown in the box (no currency symbol: that is `pre` / `post`). */
  show: (v: number) => string;
  /** Spoken value for the slider. */
  speak: (v: number) => string;
  pre?: string;
  post?: string;
  /** Typed values may go past the slider's range up to here. */
  hardMax?: number;
  /** Width of the box text in ch. */
  chars?: number;
  onInput: (v: number) => void;
}
/** A labelled number box paired with a slider; typing and dragging stay in step. */
export function dtField(o: DtFieldOptions) {
  const id = dtId('mmdt-f');
  const el = dtEl('div', 'mmdt__fld');
  const label = dtEl('label', '', { for: id }, o.label);
  const box = dtEl('div', 'mmdt__box');
  const num = dtEl('input', 'mmdt__num', { id, type: 'text', inputmode: 'decimal', autocomplete: 'off', spellcheck: 'false' });
  num.style.setProperty('--mmdt-w', `${o.chars ?? 8}ch`);
  if (o.pre) box.appendChild(dtEl('span', 'mmdt__aff mmdt__aff--pre', { 'aria-hidden': 'true' }, o.pre));
  box.appendChild(num);
  if (o.post) box.appendChild(dtEl('span', 'mmdt__aff', { 'aria-hidden': 'true' }, o.post));
  const rng = dtEl('input', 'mmdt__rng', { type: 'range', min: String(o.min), max: String(o.max), step: String(o.step), 'aria-label': o.label });
  el.append(label, box, rng);
  let value = o.value, tw = 0;
  const hard = o.hardMax ?? o.max;
  function paint(fromBox = false) {
    const p = ((dtClamp(value, o.min, o.max) - o.min) / (o.max - o.min || 1)) * 100;
    rng.value = String(dtClamp(value, o.min, o.max));
    rng.style.setProperty('--p', `${p}%`);
    rng.setAttribute('aria-valuetext', o.speak(value));
    if (!fromBox) num.value = o.show(value);
  }
  function set(v: number, emit = true) {
    value = dtClamp(v, o.min, hard);
    paint();
    if (emit) o.onInput(value);
  }
  rng.addEventListener('input', () => {
    cancelAnimationFrame(tw);
    value = Number(rng.value);
    paint();
    o.onInput(value);
  });
  const parse = () => {
    const n = Number(num.value.replace(/[^\d.,-]/g, '').replace(/,(?=\d{3}(\D|$))/g, '').replace(',', '.'));
    return Number.isFinite(n) ? n : value;
  };
  num.addEventListener('input', () => {
    const n = parse();
    if (n >= o.min && n <= hard) {
      value = n;
      paint(true);
      o.onInput(value);
    }
  });
  num.addEventListener('focus', () => num.select());
  num.addEventListener('blur', () => set(parse()));
  num.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') set(parse());
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      set(value + (e.key === 'ArrowUp' ? 1 : -1) * o.step * (e.shiftKey ? 10 : 1));
    }
  });
  paint();
  return {
    el,
    get value() {
      return value;
    },
    set,
    /** Slides the thumb to v over `ms` (showcase), emitting as it goes. */
    glide(v: number, ms = 900) {
      cancelAnimationFrame(tw);
      const a = value, t0 = performance.now();
      if (dtReduced()) return set(v);
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / ms), k = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const raw = a + (v - a) * k;
        set(t < 1 ? Math.round(raw / o.step) * o.step : v);
        if (t < 1) tw = requestAnimationFrame(step);
      };
      tw = requestAnimationFrame(step);
    },
  };
}
/** Segmented control (a radio group): arrows move and select, the thumb slides on transform. */
export function dtSeg(label: string, options: { value: string; label: string }[], value: string, onChange: (v: string) => void) {
  const el = dtEl('div', 'mmdt__seg', { role: 'radiogroup', 'aria-label': label });
  const thumb = dtEl('span', 'mmdt__thumb', { 'aria-hidden': 'true' });
  el.appendChild(thumb);
  thumb.style.width = `calc((100% - 6px) / ${options.length})`;
  const btns = options.map((o) => {
    const b = dtEl('button', '', { type: 'button', role: 'radio' }, o.label);
    b.addEventListener('click', () => pick(o.value, true));
    el.appendChild(b);
    return b;
  });
  let cur = value;
  function pick(v: string, emit: boolean, focus = false) {
    cur = v;
    const i = Math.max(0, options.findIndex((o) => o.value === v));
    btns.forEach((b, j) => {
      b.setAttribute('aria-checked', String(j === i));
      b.tabIndex = j === i ? 0 : -1;
    });
    thumb.style.transform = `translateX(${i * 100}%)`;
    if (focus) btns[i]!.focus();
    if (emit) onChange(v);
  }
  el.addEventListener('keydown', (e) => {
    const i = options.findIndex((o) => o.value === cur);
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    pick(options[(i + d + options.length) % options.length]!.value, true, true);
  });
  pick(value, false);
  return { el, get value() { return cur; }, set: (v: string) => pick(v, true) };
}
/** Small line icons drawn for this kit (24 grid, 1.6 stroke). */
export const DT_ICON: Record<string, string> = {
  copy: '<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M5 15V6a1 1 0 0 1 1-1h9"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  again: '<path d="M19 12a7 7 0 1 1-2.05-4.95"/><path d="M19 5v4h-4"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>',
  pause: '<path d="M8.5 5.5v13M15.5 5.5v13"/>',
  skip: '<path d="M6 5.5l9 6.5-9 6.5zM18 5.5v13"/>',
  reset: '<path d="M5 12a7 7 0 1 0 2.05-4.95"/><path d="M5 5v4h4"/>',
  sound: '<path d="M5 9.5h3l4-3.5v12l-4-3.5H5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  mute: '<path d="M5 9.5h3l4-3.5v12l-4-3.5H5z"/><path d="M16 10l4 4M20 10l-4 4"/>',
  table: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16M10 10v9"/>',
};
export const dtIcon = (name: string, size = 16) =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${DT_ICON[name] ?? ''}</svg>`;
// ---- end Reckon kit ----
export function createPasswordGenerator(host: HTMLElement, opts: PasswordGeneratorOptions = {}): PasswordGenerator {
  reckonInjectCss();
  injectCss();
  const reduced = dtReduced();
  const minL = opts.minLength ?? 8, maxL = opts.maxLength ?? 64;
  let length = dtClamp(opts.length ?? 20, minL, maxL);
  const on = new Set<CharSet>(opts.sets ?? ['upper', 'lower', 'digits', 'symbols']);
  let avoid = opts.avoidSimilar ?? true;
  const gps = opts.guessesPerSecond ?? 1e10;
  const attack = opts.attackLabel ?? 'an offline attack on a fast hash';
  const nf = new Intl.NumberFormat(opts.locale, { maximumFractionDigits: 0 });
  const big = new Intl.NumberFormat(opts.locale, { notation: 'compact', compactDisplay: 'long', maximumFractionDigits: 1 });
  const speed = new Intl.NumberFormat(opts.locale, { notation: 'compact', compactDisplay: 'long', maximumFractionDigits: 0 }).format(gps);

  const root = dtRoot('mmdtp', opts.dark);
  if (opts.width) root.style.width = `${opts.width}px`;
  const card = dtEl('div', 'mmdt__card mmdtp__card');
  const hd = dtEl('div', 'mmdtp__hd');
  hd.append(dtEl('h3', 'mmdt__h', {}, opts.title ?? 'Password generator'), dtEl('span', 'mmdt__lbl', {}, 'Made on this device'));
  const out = dtEl('div', 'mmdtp__out');
  const pw = dtEl('p', 'mmdtp__pw', { 'aria-hidden': 'true' });
  const srPw = dtEl('span', 'mmdt-sr');
  const acts = dtEl('div', 'mmdtp__acts');
  const copyB = dtEl('button', 'mmdtp__ib', { type: 'button', 'aria-label': 'Copy password' });
  copyB.innerHTML = dtIcon('copy', 18);
  const againB = dtEl('button', 'mmdtp__ib', { type: 'button', 'aria-label': 'New password' });
  againB.innerHTML = dtIcon('again', 18);
  acts.append(copyB, againB);
  out.append(pw, srPw, acts);
  const meter = dtEl('div', 'mmdtp__meter', { 'aria-hidden': 'true' });
  const segs = [0, 1, 2, 3].map(() => {
    const i = dtEl('i'), b = dtEl('b');
    i.appendChild(b);
    meter.appendChild(i);
    return b;
  });
  const lv = dtEl('div', 'mmdtp__lv');
  const lvName = dtEl('b'), lvBits = dtEl('span');
  lv.append(lvName, lvBits);
  const ct = dtEl('p', 'mmdtp__ct');
  const optsEl = dtEl('div', 'mmdtp__opts');
  const len = dtField({ label: 'Length', min: minL, max: maxL, step: 1, value: length, post: 'characters', chars: 3, show: (x) => String(x), speak: (x) => `${x} characters`, onInput: (x) => ((length = Math.round(x)), generate(false)) });
  const sets = dtEl('div', 'mmdtp__sets', { role: 'group', 'aria-label': 'Characters to use' });
  const sw = (label: string, sample: string, checked: boolean, cb: (c: boolean) => void, wide = false) => {
    const l = dtEl('label', `mmdtp__sw${wide ? ' mmdtp__sw--wide' : ''}`);
    const t = dtEl('span', '', {}, label);
    if (sample) t.appendChild(dtEl('small', '', { 'aria-hidden': 'true' }, sample));
    const i = dtEl('input', '', { type: 'checkbox', role: 'switch' });
    i.checked = checked;
    i.addEventListener('change', () => cb(i.checked));
    l.append(t, i);
    return { l, i };
  };
  const setSw = (['upper', 'lower', 'digits', 'symbols'] as CharSet[]).map((k) => {
    const s = sw({ upper: 'Uppercase', lower: 'Lowercase', digits: 'Digits', symbols: 'Symbols' }[k], { upper: 'A–Z', lower: 'a–z', digits: '0–9', symbols: '!#%' }[k], on.has(k), (c) => {
      c ? on.add(k) : on.delete(k);
      lockLast();
      generate(false);
    });
    sets.appendChild(s.l);
    return [k, s.i] as const;
  });
  const sim = sw('Avoid look-alikes', 'I l 1 O 0', avoid, (c) => ((avoid = c), generate(false)), true);
  sets.appendChild(sim.l);
  optsEl.append(len.el, sets);
  card.append(hd, out, meter, lv, ct, optsEl);
  root.appendChild(card);
  const say = dtAnnouncer(root, 500);
  host.appendChild(root);

  function lockLast() {
    for (const [k, i] of setSw) i.disabled = on.size === 1 && on.has(k);
  }
  lockLast();

  let value = '', bits = 0;
  const kind = (c: string) => (SETS.digits.includes(c) ? 'd' : SETS.upper.includes(c) || SETS.lower.includes(c) ? '' : 's');
  // ---- scramble: each character cycles through random picks, then settles, left to right ----
  let raf = 0;
  function show(next: string, animate: boolean) {
    cancelAnimationFrame(raf);
    const all = pools([...on], avoid, opts.symbols).flat();
    const still = !animate || reduced;
    // filled at once (scrambled or final), so a delayed frame never shows an empty box
    const spans = [...next].map((c) => dtEl('span', still ? kind(c) : 'is-x', {}, still ? c : (all[(Math.random() * all.length) | 0] ?? c)));
    pw.replaceChildren(...spans);
    if (still) return;
    const t0 = performance.now(), per = Math.min(22, 520 / next.length);
    let lastSwap = t0;
    const step = () => {
      const now = performance.now(), t = now - t0, swap = now - lastSwap > 45;
      if (swap) lastSwap = now;
      let done = true;
      spans.forEach((s, i) => {
        const settle = 160 + i * per;
        if (t >= settle) {
          if (s.textContent !== next[i]) (s.textContent = next[i]!), (s.className = kind(next[i]!));
        } else {
          done = false;
          if (swap || !s.textContent) {
            s.textContent = all[(Math.random() * all.length) | 0] ?? '';
            s.className = 'is-x';
          }
        }
      });
      if (!done) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  function years(sec: number) {
    const y = sec / 31_557_600;
    if (sec < 1) return 'less than a second';
    if (sec < 60) return `${nf.format(sec)} second${sec >= 1.5 ? 's' : ''}`;
    if (sec < 3600) return `${nf.format(sec / 60)} minutes`;
    if (sec < 86_400) return `${nf.format(sec / 3600)} hours`;
    if (y < 1) return `${nf.format(sec / 86_400)} days`;
    if (y < 1e15) return `${big.format(y)} years`;
    const e = Math.floor(Math.log10(y));
    const sup = String(e).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!);
    return `about 10${sup} years`;
  }
  function meterFor(b: number) {
    const lvls = [
      { at: 0, name: 'Weak', n: 1, c: 'var(--mmdt-bad)' },
      { at: 45, name: 'Fair', n: 2, c: 'var(--mmdt-a)' },
      { at: 64, name: 'Strong', n: 3, c: 'var(--mmdt-a)' },
      { at: 80, name: 'Very strong', n: 4, c: 'var(--mmdt-a)' },
    ];
    const l = [...lvls].reverse().find((q) => b >= q.at)!;
    meter.style.setProperty('--mmdtp-lv', l.c);
    // each segment fills by how far the bits reach into its band, so the meter moves with every character
    const edges = [0, 45, 64, 80, 128];
    segs.forEach((s, i) => s.style.setProperty('--f', String(dtClamp((b - edges[i]!) / (edges[i + 1]! - edges[i]!), 0, 1))));
    return l.name;
  }
  function generate(announce = true) {
    const p = pools([...on], avoid, opts.symbols);
    value = makePassword(p, length);
    bits = entropyBits(p.map((x) => x.length), length);
    show(value, true);
    srPw.textContent = value;
    const name = meterFor(bits);
    lvName.textContent = name;
    lvBits.textContent = `${nf.format(bits)} bits of entropy`;
    const sec = Math.pow(2, bits - 1) / gps;
    ct.innerHTML = '';
    ct.append('On average ', dtEl('b', '', {}, years(sec)), ` to guess at ${speed} tries a second (${attack}).`);
    copyB.classList.remove('is-done');
    copyB.innerHTML = dtIcon('copy', 18);
    if (announce) say(`New password, ${length} characters, ${name.toLowerCase()}.`);
    opts.onChange?.(value, bits);
    return value;
  }
  let doneT = 0;
  copyB.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const ta = dtEl('textarea');
      ta.value = value;
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    copyB.classList.add('is-done');
    copyB.innerHTML = dtIcon('check', 18);
    copyB.setAttribute('aria-label', 'Copied');
    say('Password copied');
    clearTimeout(doneT);
    doneT = window.setTimeout(() => {
      copyB.classList.remove('is-done');
      copyB.innerHTML = dtIcon('copy', 18);
      copyB.setAttribute('aria-label', 'Copy password');
    }, 1600);
  });
  let spun = false;
  const again = (announce: boolean) => {
    spun = !spun;
    againB.classList.toggle('is-spin', spun);
    generate(announce);
  };
  againB.addEventListener('click', () => again(true));
  generate(false);

  const toggle = (i: number) => {
    const [k, el] = setSw[i]!;
    el.checked = !el.checked;
    el.checked ? on.add(k) : on.delete(k);
    lockLast();
    generate(false);
  };
  const plan: (() => void)[] = [
    () => again(false),
    () => len.glide(28, 800),
    () => again(false),
    () => toggle(3),
    () => len.glide(12, 800),
    () => toggle(3),
    () => len.glide(20, 800),
  ];
  const stopAuto = dtAutoplay(root, opts.autoplay, (n) => plan[n % plan.length]!());

  return {
    get value() {
      return value;
    },
    get bits() {
      return bits;
    },
    generate: () => generate(),
    destroy() {
      stopAuto();
      cancelAnimationFrame(raf);
      clearTimeout(doneT);
      root.remove();
    },
  };
}


/** Recolor: Reckon components read --reckon-accent / --reckon-ink from any parent. */
export function accentStyle(accent: string): Record<string, string> {
  return { '--reckon-accent': accent, '--reckon-ink': inkFor(accent) };
}
function inkFor(c: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(c.trim());
  if (!m) return '#0b2629';
  const n = parseInt(m[1]!, 16);
  const lin = (v: number) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const L = 0.2126 * lin(((n >> 16) & 255) / 255) + 0.7152 * lin(((n >> 8) & 255) / 255) + 0.0722 * lin((n & 255) / 255);
  return L > 0.3 ? '#0b2629' : '#ffffff';
}
