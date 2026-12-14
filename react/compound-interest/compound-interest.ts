/*!
 * Compound Interest Calculator · Motionmart · Reckon pack
 * © 2026 Motionmart. MIT License: free to use, change and share, keeping this notice.
 * Full text: https://motionmart.store/license#free
 *
 * A starting deposit, a monthly top-up, a yearly rate and a number of years, compounded monthly, quarterly or
 * yearly. The balance is worked out month by month (deposits at the end of each month, interest added at the end
 * of each compounding period on the balance at its start), so the result is exact for that convention and the
 * convention is printed under the chart. The growth curve splits into what you paid in and what the interest
 * earned, and marks the year the interest overtakes your own money. Framework-free: the React, Vue and HTML
 * exports all wrap this one file.
 */

export type Compounding = 'monthly' | 'quarterly' | 'yearly';
export interface CompoundInterestOptions {
  /** Starting amount. Default 10,000. */
  principal?: number;
  /** Added at the end of every month. Default 400. */
  monthly?: number;
  /** Yearly interest rate in percent. Default 7. */
  rate?: number;
  /** Default 25. */
  years?: number;
  /** Default "monthly". */
  compounding?: Compounding;
  currency?: string;
  locale?: string;
  /** Slider tops. Default 50 years. */
  maxYears?: number;
  title?: string;
  onChange?: (r: CompoundResult) => void;
  dark?: boolean;
  width?: number;
  autoplay?: number | false;
}
export interface CompoundYear {
  year: number;
  balance: number;
  paidIn: number;
  interest: number;
}
export interface CompoundResult {
  balance: number;
  paidIn: number;
  interest: number;
  /** Effective yearly rate for the chosen compounding, (1 + r/n)^n − 1. */
  effectiveRate: number;
  /** First year in which earned interest is larger than the money paid in; null if it never is. */
  overtakeYear: number | null;
  byYear: CompoundYear[];
}
export interface CompoundInterest {
  readonly result: CompoundResult;
  set(values: Partial<{ principal: number; monthly: number; rate: number; years: number; compounding: Compounding }>): void;
  destroy(): void;
}

const CSS = `
.mmdtc{width:680px;container-type:inline-size}
.mmdtc .mmdtc__card{padding:20px}
.mmdtc .mmdtc__hd{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:16px}
.mmdtc .mmdtc__top{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:22px 28px}
.mmdtc .mmdtc__ins{display:grid;gap:16px;align-content:start}
.mmdtc .mmdtc__ins>.mmdtc__how{display:grid;gap:8px}
.mmdtc .mmdtc__res{display:flex;flex-direction:column;gap:14px;padding:18px;border-radius:12px;background:var(--mmdt-well)}
.mmdtc .mmdtc__main{display:flex;flex-direction:column;gap:4px}
.mmdtc .mmdtc__main>.mmdt__big{font-size:42px}
.mmdtc .mmdtc__split{display:flex;height:8px;border-radius:4px;overflow:hidden;background:var(--mmdt-line)}
.mmdtc .mmdtc__split>i{display:block;height:100%;width:100%;transform-origin:0 0;transition:transform .5s cubic-bezier(.2,.8,.2,1)}
.mmdtc .mmdtc__split>i:first-child{background:var(--mmdt-b);opacity:.7}
.mmdtc .mmdtc__split>i:last-child{position:relative;background:var(--mmdt-a);margin-left:-100%}
.mmdtc .mmdtc__stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 10px}
.mmdtc .mmdtc__stat{display:flex;flex-direction:column;gap:3px;min-width:0}
.mmdtc .mmdtc__stat>span:first-child{display:flex;align-items:center;gap:6px}
.mmdtc .mmdtc__stat>span:first-child>i{width:8px;height:8px;border-radius:2px;background:var(--k)}
.mmdtc .mmdtc__stat:nth-child(n+3)>span:first-child>i{display:none}
.mmdtc .mmdtc__stat>b{font:400 18px/1.2 var(--mmdt-num);font-variant-numeric:tabular-nums;white-space:nowrap}
.mmdtc .mmdtc__line{margin:0;padding-top:12px;border-top:1px solid var(--mmdt-line);font-size:13px;line-height:1.45;color:var(--mmdt-soft)}
.mmdtc .mmdtc__line b{font-weight:500;color:var(--mmdt-tx);font-variant-numeric:tabular-nums}
.mmdtc .mmdtc__plot{position:relative;height:190px;margin-top:22px;cursor:crosshair;touch-action:pan-y}
.mmdtc .mmdtc__plot svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;display:block}
.mmdtc .mmdtc__ap{fill:var(--mmdt-b);opacity:.34}
.mmdtc .mmdtc__ai{fill:var(--mmdt-a);opacity:.5}
.mmdtc .mmdtc__lt{fill:none;stroke:var(--mmdt-a);stroke-width:2;stroke-linejoin:round}
.mmdtc .mmdtc__lp{fill:none;stroke:var(--mmdt-b);stroke-width:1.25;stroke-linejoin:round;opacity:.9}
.mmdtc .mmdtc__ox{stroke:var(--mmdt-tx);stroke-width:1;stroke-dasharray:2 3;opacity:.45}
.mmdtc .mmdtc__od{fill:var(--mmdt-card);stroke:var(--mmdt-tx);stroke-width:2}
.mmdtc .mmdtc__guide{stroke:var(--mmdt-line2)}
.mmdtc .mmdtc__pin{fill:var(--mmdt-card);stroke:var(--mmdt-a);stroke-width:2}
.mmdtc .mmdtc__foot{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:10px 0 0;font-size:12px;color:var(--mmdt-faint)}
@container (max-width:600px){
.mmdtc .mmdtc__top{grid-template-columns:minmax(0,1fr)}
.mmdtc .mmdtc__line{min-height:calc(13px + 4.35em)}
.mmdtc .mmdtc__card{padding:16px}
.mmdtc .mmdtc__main>.mmdt__big{font-size:36px}
.mmdtc .mmdtc__plot{height:170px}
}
`;
function injectCss() {
  if (typeof document === 'undefined' || document.getElementById('mmdtc-css')) return;
  const s = document.createElement('style');
  s.id = 'mmdtc-css';
  s.textContent = CSS;
  document.head.appendChild(s);
}
const PER: Record<Compounding, number> = { monthly: 12, quarterly: 4, yearly: 1 };
/**
 * Month-by-month growth: deposits land at the end of each month; at the end of each compounding period the
 * balance held at its start earns rate / n. Returns one row per year (year 0 = the start).
 */
export function compound(principal: number, monthly: number, ratePct: number, years: number, how: Compounding): CompoundYear[] {
  const n = PER[how], every = 12 / n, r = ratePct / 100 / n;
  let bal = principal, paid = principal, periodStart = principal;
  const out: CompoundYear[] = [{ year: 0, balance: bal, paidIn: paid, interest: 0 }];
  for (let m = 1; m <= Math.round(years * 12); m++) {
    let earned = 0;
    if (m % every === 0) earned = periodStart * r;
    bal += earned + monthly;
    paid += monthly;
    if (m % every === 0) periodStart = bal;
    if (m % 12 === 0) out.push({ year: m / 12, balance: bal, paidIn: paid, interest: bal - paid });
  }
  return out;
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
export function createCompoundInterest(host: HTMLElement, opts: CompoundInterestOptions = {}): CompoundInterest {
  reckonInjectCss();
  injectCss();
  const money = dtMoney(opts.locale, opts.currency ?? 'USD', 0);
  const plain = new Intl.NumberFormat(opts.locale, { maximumFractionDigits: 0 });
  const pct = new Intl.NumberFormat(opts.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const pctS = new Intl.NumberFormat(opts.locale, { style: 'percent', maximumFractionDigits: 0 });
  const apyF = new Intl.NumberFormat(opts.locale, { style: 'percent', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const maxYears = opts.maxYears ?? 50;
  const v = { principal: opts.principal ?? 10_000, monthly: opts.monthly ?? 400, rate: opts.rate ?? 7, years: opts.years ?? 25, compounding: opts.compounding ?? ('monthly' as Compounding) };

  const root = dtRoot('mmdtc', opts.dark);
  if (opts.width) root.style.width = `${opts.width}px`;
  const card = dtEl('div', 'mmdt__card mmdtc__card');
  const hd = dtEl('div', 'mmdtc__hd');
  hd.append(dtEl('h3', 'mmdt__h', {}, opts.title ?? 'Compound interest'), dtEl('span', 'mmdt__lbl', {}, 'Before tax and fees'));
  const top = dtEl('div', 'mmdtc__top');
  const ins = dtEl('div', 'mmdtc__ins');
  const pre = money.symFirst ? money.sym : undefined, post = money.symFirst ? undefined : money.sym;
  const f = {
    principal: dtField({ label: 'Starting amount', min: 0, max: 200_000, step: 1_000, hardMax: 10_000_000, value: v.principal, pre, post, chars: 9, show: (x) => plain.format(x), speak: (x) => money.format(x), onInput: (x) => upd('principal', x) }),
    monthly: dtField({ label: 'Added each month', min: 0, max: 5_000, step: 25, hardMax: 1_000_000, value: v.monthly, pre, post, chars: 7, show: (x) => plain.format(x), speak: (x) => `${money.format(x)} a month`, onInput: (x) => upd('monthly', x) }),
    rate: dtField({ label: 'Yearly interest rate', min: 0, max: 15, step: 0.1, hardMax: 50, value: v.rate, post: '%', chars: 5, show: (x) => pct.format(x), speak: (x) => `${pct.format(x)} percent`, onInput: (x) => upd('rate', x) }),
    years: dtField({ label: 'Years', min: 1, max: maxYears, step: 1, value: v.years, post: 'years', chars: 3, show: (x) => plain.format(x), speak: (x) => `${x} years`, onInput: (x) => upd('years', Math.round(x)) }),
  };
  const how = dtEl('div', 'mmdtc__how');
  const seg = dtSeg('Compounding', [{ value: 'monthly', label: 'Monthly' }, { value: 'quarterly', label: 'Quarterly' }, { value: 'yearly', label: 'Yearly' }], v.compounding, (x) => upd('compounding', x as Compounding));
  how.append(dtEl('span', 'mmdt__lbl', {}, 'Compounded'), seg.el);
  ins.append(f.principal.el, f.monthly.el, f.rate.el, f.years.el, how);

  const res = dtEl('div', 'mmdtc__res');
  const main = dtEl('div', 'mmdtc__main');
  const big = dtEl('span', 'mmdt__big');
  const mainL = dtEl('span', 'mmdt__lbl');
  main.append(mainL, big);
  const split = dtEl('div', 'mmdtc__split', { 'aria-hidden': 'true' });
  const sp = dtEl('i'), si = dtEl('i');
  split.append(sp, si);
  const stats = dtEl('div', 'mmdtc__stats');
  const stat = (label: string, k: string) => {
    const s = dtEl('div', 'mmdtc__stat'), l = dtEl('span', 'mmdt__lbl'), b = dtEl('b');
    const i = dtEl('i', '', { 'aria-hidden': 'true' });
    i.style.setProperty('--k', k);
    l.append(i, label);
    s.append(l, b);
    stats.appendChild(s);
    return dtRoller(b);
  };
  const sPaid = stat('You paid in', 'color-mix(in srgb,var(--mmdt-b) 70%,transparent)'), sInt = stat('Interest earned', 'var(--mmdt-a)');
  const sApy = stat('Effective yearly rate', 'transparent'), sLast = stat('Earned in the last year', 'transparent');
  const line = dtEl('p', 'mmdtc__line');
  res.append(main, split, stats, line);
  top.append(ins, res);

  const plot = dtEl('div', 'mmdtc__plot', { tabindex: '0', role: 'img' });
  const svg = dtSvg('svg', { 'aria-hidden': 'true' });
  const gAxis = dtSvg('g'), ap = dtSvg('path', { class: 'mmdtc__ap' }), ai = dtSvg('path', { class: 'mmdtc__ai' });
  const lt = dtSvg('path', { class: 'mmdtc__lt' }), lp = dtSvg('path', { class: 'mmdtc__lp' });
  const ox = dtSvg('line', { class: 'mmdtc__ox' }), od = dtSvg('circle', { class: 'mmdtc__od', r: 4.5 });
  const guide = dtSvg('line', { class: 'mmdtc__guide' }), pin = dtSvg('circle', { class: 'mmdtc__pin', r: 4 });
  svg.append(gAxis, ap, ai, lp, lt, ox, od, guide, pin);
  const tip = dtEl('div', 'mmdt__tip', { 'aria-hidden': 'true' });
  plot.append(svg, tip);
  const foot = dtEl('p', 'mmdtc__foot');
  const footA = dtEl('span', '', {}, 'Deposits at the end of each month; interest added at the end of each period on the balance at its start.');
  foot.append(footA);
  card.append(hd, top, plot, foot);
  root.appendChild(card);
  const say = dtAnnouncer(root, 700);
  host.appendChild(root);
  const bigRoll = dtRoller(big);

  let result!: CompoundResult, full: CompoundYear[] = [];
  function compute() {
    full = compound(v.principal, v.monthly, v.rate, maxYears, v.compounding);
    const rows = full.slice(0, v.years + 1), end = rows[rows.length - 1]!;
    const n = PER[v.compounding];
    const ov = rows.find((r) => r.year > 0 && r.interest > r.paidIn);
    result = { balance: end.balance, paidIn: end.paidIn, interest: end.interest, effectiveRate: Math.pow(1 + v.rate / 100 / n, n) - 1, overtakeYear: ov ? ov.year : null, byYear: rows };
  }
  function text() {
    mainL.textContent = `After ${v.years} year${v.years > 1 ? 's' : ''}`;
    bigRoll.set(money.format(result.balance));
    sPaid.set(money.format(result.paidIn));
    sInt.set(money.format(result.interest));
    const share = result.balance > 0 ? result.interest / result.balance : 0;
    sp.style.transform = 'none';
    si.style.transform = `scaleX(${share.toFixed(4)})`;
    si.style.marginLeft = '-100%';
    si.style.transformOrigin = '100% 0';
    line.innerHTML = '';
    if (result.overtakeYear !== null) line.append('Interest overtakes what you paid in during ', dtEl('b', '', {}, `year ${result.overtakeYear}`), '. By the end it is ', dtEl('b', '', {}, pctS.format(share)), ' of the total.');
    else line.append('Interest is ', dtEl('b', '', {}, pctS.format(share)), ` of the total after ${v.years} years. ${result.interest > 0 ? 'Give it longer, or a higher rate, and it overtakes your deposits.' : ''}`);
    sApy.set(apyF.format(result.effectiveRate));
    const prev = result.byYear[result.byYear.length - 2];
    sLast.set(money.format(prev ? result.interest - prev.interest : result.interest));
    plot.setAttribute('aria-label', `Balance over ${v.years} years, split into money paid in and interest. Use the arrow keys to read each year.`);
  }

  // ---- chart: the x span and the y top morph too, so a longer horizon zooms out instead of jumping ----
  let W = 0, H = 0, hov = -1, sh: number[] = [];
  const padL = 52, padB = 20, padT = 8, padR = 8;
  const N = maxYears + 1;
  const morph = dtMorph(root, (s) => ((sh = s), draw()));
  const target = () => {
    const top = Math.max(...result.byYear.map((r) => r.balance), 1);
    const t = dtTicks(top, 3);
    return [...full.map((r) => r.paidIn), ...full.map((r) => r.balance), v.years, t[t.length - 1]!];
  };
  function at(arr: number, yr: number) {
    const i = Math.floor(yr), fr = yr - i;
    const a = sh[arr * N + i] ?? 0, b = sh[arr * N + Math.min(i + 1, N - 1)] ?? a;
    return a + (b - a) * fr;
  }
  function draw() {
    if (!W || !sh.length) return;
    const sy = Math.max(1, sh[2 * N] ?? 1), yMax = sh[2 * N + 1] ?? 1, ph = H - padB - padT;
    const x = (yr: number) => padL + (yr / sy) * (W - padL - padR), y = (val: number) => padT + ph - (val / yMax) * ph;
    const yrs: number[] = [];
    for (let k = 0; k < sy; k++) yrs.push(k);
    yrs.push(sy);
    const P = yrs.map((k) => [x(k), y(at(0, k))] as const), T = yrs.map((k) => [x(k), y(at(1, k))] as const);
    const d = (pts: readonly (readonly [number, number])[]) => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${a.toFixed(1)},${b.toFixed(1)}`).join('');
    const base = `L${x(sy).toFixed(1)},${y(0).toFixed(1)}L${x(0).toFixed(1)},${y(0).toFixed(1)}Z`;
    ap.setAttribute('d', d(P) + base);
    ai.setAttribute('d', d(T) + [...P].reverse().map(([a, b]) => `L${a.toFixed(1)},${b.toFixed(1)}`).join('') + 'Z');
    lt.setAttribute('d', d(T));
    lp.setAttribute('d', d(P));
    gAxis.replaceChildren();
    for (const t of dtTicks(yMax * 0.999, 3)) {
      if (t > yMax * 1.001) continue;
      gAxis.append(dtSvg('line', { class: 'mmdt__grid', x1: padL, x2: W - padR, y1: y(t).toFixed(1), y2: y(t).toFixed(1) }));
      const tx = dtSvg('text', { class: 'mmdt__axis', x: padL - 8, y: (y(t) + 4).toFixed(1), 'text-anchor': 'end' });
      tx.textContent = money.compact(t);
      gAxis.append(tx);
    }
    const step = [1, 2, 5, 10].find((s) => (sy / s) * 34 < W - padL) ?? 10;
    for (let k = 0; k <= sy + 0.01; k += step) {
      const tx = dtSvg('text', { class: 'mmdt__axis', x: x(k).toFixed(1), y: H - 4, 'text-anchor': 'middle' });
      tx.textContent = k ? `${k}` : '';
      gAxis.append(tx);
    }
    // the overtaking year, from the drawn values
    let o = -1;
    for (let k = 1; k <= Math.floor(sy); k++) if (at(1, k) - at(0, k) > at(0, k)) ((o = k), (k = 1e9));
    ox.style.opacity = od.style.opacity = o > 0 ? '1' : '0';
    if (o > 0) {
      ox.setAttribute('x1', x(o).toFixed(1));
      ox.setAttribute('x2', x(o).toFixed(1));
      ox.setAttribute('y1', String(padT));
      ox.setAttribute('y2', String(H - padB));
      od.setAttribute('cx', x(o).toFixed(1));
      od.setAttribute('cy', y(at(1, o)).toFixed(1));
    }
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    if (hov >= 0) read(hov, false);
  }
  function read(k: number, announce: boolean) {
    k = dtClamp(Math.round(k), 0, v.years);
    hov = k;
    const r = full[k]!;
    const sy = Math.max(1, sh[2 * N] ?? v.years), yMax = sh[2 * N + 1] ?? 1, ph = H - padB - padT;
    const xx = padL + (k / sy) * (W - padL - padR), yy = padT + ph - (at(1, k) / yMax) * ph;
    guide.setAttribute('x1', xx.toFixed(1));
    guide.setAttribute('x2', xx.toFixed(1));
    guide.setAttribute('y1', String(padT));
    guide.setAttribute('y2', String(H - padB));
    pin.setAttribute('cx', xx.toFixed(1));
    pin.setAttribute('cy', yy.toFixed(1));
    guide.style.opacity = pin.style.opacity = '1';
    tip.innerHTML = '';
    tip.append(dtEl('b', '', {}, k ? `Year ${k}: ${money.format(r.balance)}` : `Start: ${money.format(r.balance)}`), dtEl('br'), `Paid in ${money.format(r.paidIn)}`, dtEl('br'), `Interest ${money.format(r.interest)}`);
    tip.classList.add('is-on');
    const tw = tip.offsetWidth;
    tip.style.transform = `translate(${(xx + 14 + tw > W ? xx - 14 - tw : xx + 14).toFixed(0)}px,0px)`;
    if (announce) say(`${k ? `Year ${k}` : 'Start'}: balance ${money.format(r.balance)}, paid in ${money.format(r.paidIn)}, interest ${money.format(r.interest)}`);
  }
  function unread() {
    hov = -1;
    tip.classList.remove('is-on');
    guide.style.opacity = pin.style.opacity = '0';
  }
  unread();
  const yearAt = (e: PointerEvent) => {
    const r = plot.getBoundingClientRect(), k = r.width / (plot.offsetWidth || r.width || 1) || 1;
    return (((e.clientX - r.left) / k - padL) / Math.max(1, W - padL - padR)) * v.years;
  };
  plot.addEventListener('pointermove', (e) => read(yearAt(e), false));
  plot.addEventListener('pointerdown', (e) => read(yearAt(e), false));
  plot.addEventListener('pointerleave', () => document.activeElement !== plot && unread());
  plot.addEventListener('blur', unread);
  plot.addEventListener('focus', () => read(v.years, true));
  plot.addEventListener('keydown', (e) => {
    const m: Record<string, number> = { ArrowRight: hov + 1, ArrowLeft: hov - 1, Home: 0, End: v.years, PageUp: hov + 5, PageDown: hov - 5 };
    if (e.key === 'Escape') return unread();
    if (!(e.key in m)) return;
    e.preventDefault();
    read(m[e.key]!, true);
  });

  function render(instant = false) {
    compute();
    text();
    morph.set(target(), instant);
    opts.onChange?.(result);
  }
  function upd<K extends keyof typeof v>(k: K, x: (typeof v)[K]) {
    if (v[k] === x) return;
    v[k] = x;
    render();
    say(`After ${v.years} years ${money.format(result.balance)}: ${money.format(result.paidIn)} paid in, ${money.format(result.interest)} interest.`);
  }
  function fit() {
    W = plot.offsetWidth;
    H = plot.offsetHeight;
    draw();
  }
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
  ro?.observe(plot);
  render(true);
  fit();

  const plan: (() => void)[] = [
    () => f.years.glide(40, 1000),
    () => f.rate.glide(9, 900),
    () => seg.set('yearly'),
    () => f.monthly.glide(900, 900),
    () => seg.set('monthly'),
    () => f.years.glide(15, 1000),
    () => f.monthly.glide(400, 900),
    () => f.rate.glide(7, 900),
    () => f.years.glide(25, 1000),
  ];
  const stopAuto = dtAutoplay(root, opts.autoplay, (n) => plan[n % plan.length]!());

  return {
    get result() {
      return result;
    },
    set(next) {
      for (const k of ['principal', 'monthly', 'rate', 'years'] as const) if (typeof next[k] === 'number') (f[k].set(next[k]!, false), (v[k] = f[k].value));
      if (next.compounding) (v.compounding = next.compounding), seg.set(next.compounding);
      render();
    },
    destroy() {
      stopAuto();
      morph.stop();
      ro?.disconnect();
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
