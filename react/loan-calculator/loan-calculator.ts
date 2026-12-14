/*!
 * Loan Calculator · Motionmart · Reckon pack
 * © 2026 Motionmart. MIT License: free to use, change and share, keeping this notice.
 * Full text: https://motionmart.store/license#free
 *
 * Amount, interest rate and term give the monthly payment from the amortisation formula, rounded to the cent the
 * way a lender rounds it, and every month of the schedule is worked out from there: interest on the balance, the
 * rest to principal. A chart shows principal and interest paid each year, and an extra monthly payment shows
 * the months and interest it saves, with the years it removes left as outlines. Currency and locale are options
 * (Intl.NumberFormat). Framework-free: the React, Vue and HTML exports all wrap this one file.
 */

export interface LoanCalculatorOptions {
  /** Amount borrowed. Default 350,000. */
  amount?: number;
  /** Yearly interest rate in percent (nominal, compounded monthly). Default 6.5. */
  rate?: number;
  /** Term in years. Default 30. */
  years?: number;
  /** Extra paid toward principal every month. Default 0. */
  extra?: number;
  /** ISO 4217 code. Default "USD". */
  currency?: string;
  /** Locale for numbers and dates. Default the browser's. */
  locale?: string;
  /** Month of the first payment. Default the first of next month. */
  start?: Date | string;
  /** Slider ranges. Typed values may go 4× past maxAmount. */
  maxAmount?: number;
  maxYears?: number;
  maxRate?: number;
  title?: string;
  /** Called after every change with the full result. */
  onChange?: (result: LoanResult) => void;
  dark?: boolean;
  width?: number;
  /** Showcase mode: the sliders move by themselves every N ms until the visitor touches it. */
  autoplay?: number | false;
}
export interface LoanRow {
  month: number;
  date: Date;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}
export interface LoanResult {
  /** The scheduled monthly payment (without the extra). */
  payment: number;
  months: number;
  totalInterest: number;
  totalPaid: number;
  payoff: Date;
  /** Compared with the same loan without the extra payment. */
  monthsSaved: number;
  interestSaved: number;
  schedule: LoanRow[];
}
export interface LoanCalculator {
  readonly result: LoanResult;
  set(values: Partial<Record<'amount' | 'rate' | 'years' | 'extra', number>>): void;
  destroy(): void;
}

const CSS = `
.mmdtl{width:720px;container-type:inline-size}
.mmdtl .mmdtl__card{padding:20px}
.mmdtl .mmdtl__top{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:22px 28px}
.mmdtl .mmdtl__ins{display:grid;gap:16px;align-content:start}
.mmdtl .mmdtl__hd{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:16px}
.mmdtl .mmdtl__res{display:flex;flex-direction:column;gap:14px;padding:18px;border-radius:12px;background:var(--mmdt-well)}
.mmdtl .mmdtl__pay{display:flex;flex-direction:column;gap:4px}
.mmdtl .mmdtl__pay>.mmdt__big{font-size:42px}
.mmdtl .mmdtl__stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.mmdtl .mmdtl__stat{display:flex;flex-direction:column;gap:3px;min-width:0}
.mmdtl .mmdtl__stat>b{font:400 15px/1.2 var(--mmdt-num);font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mmdtl .mmdtl__save{display:flex;gap:10px;align-items:flex-start;min-height:40px;padding-top:12px;border-top:1px solid var(--mmdt-line);font-size:13px;line-height:1.45;color:var(--mmdt-soft)}
.mmdtl .mmdtl__save b{font-weight:500;color:var(--mmdt-tx);font-variant-numeric:tabular-nums}
.mmdtl .mmdtl__save>i{flex:none;width:8px;height:8px;margin-top:5px;border-radius:2px;background:var(--mmdt-a);transition:opacity .2s}
.mmdtl .mmdtl__save.is-off>i{opacity:.25}
.mmdtl .mmdtl__chd{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:22px 0 8px}
.mmdtl .mmdtl__keys{display:flex;gap:14px;flex-wrap:wrap}
.mmdtl .mmdtl__plot{position:relative;height:170px;border-radius:6px;cursor:crosshair;touch-action:pan-y}
.mmdtl .mmdtl__plot svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;display:block}
.mmdtl .mmdtl__p{fill:var(--mmdt-a)}
.mmdtl .mmdtl__i{fill:var(--mmdt-b);opacity:.55}
.mmdtl .mmdtl__g{fill:none;stroke:var(--mmdt-line2);stroke-width:1;stroke-dasharray:3 3}
.mmdtl .mmdtl__hov{fill:var(--mmdt-hover)}
.mmdtl .mmdtl__tgl{height:30px;padding:0 10px;font-size:13px}
.mmdtl .mmdtl__tbl{margin-top:14px}
.mmdtl .mmdtl__scroll{max-height:248px;overflow:auto;border-radius:10px;box-shadow:0 0 0 1px var(--mmdt-line);overscroll-behavior:contain}
.mmdtl table{width:100%;border-collapse:collapse;font:400 13px/1.3 var(--mmdt-num);font-variant-numeric:tabular-nums}
.mmdtl th{position:sticky;top:0;z-index:1;padding:9px 12px;background:var(--mmdt-card);box-shadow:0 1px 0 var(--mmdt-line);font:500 12px/1.2 var(--mm-font-body,system-ui,sans-serif);color:var(--mmdt-soft);text-align:right}
.mmdtl td{padding:7px 12px;text-align:right;border-top:1px solid var(--mmdt-line);white-space:nowrap}
.mmdtl th:first-child,.mmdtl td:first-child{text-align:left}
.mmdtl .mmdtl__tbh{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}
.mmdtl .mmdtl__tbh .mmdt__seg{width:200px}
@container (max-width:600px){
.mmdtl .mmdtl__top{grid-template-columns:minmax(0,1fr)}
.mmdtl .mmdtl__card{padding:16px}
.mmdtl .mmdtl__pay>.mmdt__big{font-size:36px}
.mmdtl .mmdtl__plot{height:150px}
}
@container (max-width:380px){.mmdtl .mmdtl__stats{grid-template-columns:repeat(2,minmax(0,1fr))}.mmdtl .mmdtl__stat:last-child{grid-column:1/-1}}
`;
function injectCss() {
  if (typeof document === 'undefined' || document.getElementById('mmdtl-css')) return;
  const s = document.createElement('style');
  s.id = 'mmdtl-css';
  s.textContent = CSS;
  document.head.appendChild(s);
}
const r2 = (v: number) => Math.round(v * 100) / 100;
/** The scheduled payment: P·r / (1 − (1 + r)^−n), rounded to the cent; a 0% loan is P / n. */
export function loanPayment(amount: number, ratePct: number, years: number) {
  const n = Math.max(1, Math.round(years * 12)), r = ratePct / 1200;
  return r ? r2((amount * r) / (1 - Math.pow(1 + r, -n))) : r2(amount / n);
}
/** Month-by-month schedule: interest on the balance (to the cent), the rest of payment + extra to principal. */
export function amortize(amount: number, ratePct: number, years: number, extra = 0, start = new Date()) {
  const payment = loanPayment(amount, ratePct, years), r = ratePct / 1200, rows: LoanRow[] = [];
  let bal = r2(amount);
  const cap = Math.max(1, Math.round(years * 12));
  for (let m = 1; bal > 0.004 && m <= cap; m++) {
    const interest = r2(bal * r);
    let principal = r2(payment + extra - interest);
    if (principal >= bal || m === cap) principal = bal;
    bal = r2(bal - principal);
    rows.push({ month: m, date: new Date(start.getFullYear(), start.getMonth() + m - 1, 1), payment: r2(principal + interest), principal, interest, balance: bal });
  }
  return { payment, rows };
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
export function createLoanCalculator(host: HTMLElement, opts: LoanCalculatorOptions = {}): LoanCalculator {
  reckonInjectCss();
  injectCss();
  const money = dtMoney(opts.locale, opts.currency ?? 'USD', 0);
  const cents = dtMoney(opts.locale, opts.currency ?? 'USD', 2);
  const plain = new Intl.NumberFormat(opts.locale, { maximumFractionDigits: 0 });
  const pct = new Intl.NumberFormat(opts.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const monthYear = new Intl.DateTimeFormat(opts.locale, { month: 'short', year: 'numeric' });
  const now = new Date();
  const start = opts.start ? new Date(opts.start) : new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const maxAmount = opts.maxAmount ?? 1_000_000, maxYears = opts.maxYears ?? 40, maxRate = opts.maxRate ?? 15;
  const v = { amount: opts.amount ?? 350_000, rate: opts.rate ?? 6.5, years: opts.years ?? 30, extra: opts.extra ?? 0 };

  const root = dtRoot('mmdtl', opts.dark);
  if (opts.width) root.style.width = `${opts.width}px`;
  const card = dtEl('div', 'mmdt__card mmdtl__card');
  const hd = dtEl('div', 'mmdtl__hd');
  hd.append(dtEl('h3', 'mmdt__h', {}, opts.title ?? 'Loan calculator'), dtEl('span', 'mmdt__lbl', {}, 'Fixed rate, monthly payments'));
  const top = dtEl('div', 'mmdtl__top');
  const ins = dtEl('div', 'mmdtl__ins');
  const pre = money.symFirst ? money.sym : undefined, post = money.symFirst ? undefined : money.sym;
  const f = {
    amount: dtField({ label: 'Loan amount', min: 5_000, max: maxAmount, step: 5_000, hardMax: maxAmount * 4, value: v.amount, pre, post, chars: 9, show: (x) => plain.format(x), speak: (x) => money.format(x), onInput: (x) => upd('amount', x) }),
    rate: dtField({ label: 'Interest rate', min: 0, max: maxRate, step: 0.05, hardMax: 40, value: v.rate, post: '%', chars: 5, show: (x) => pct.format(x), speak: (x) => `${pct.format(x)} percent a year`, onInput: (x) => upd('rate', x) }),
    years: dtField({ label: 'Term', min: 1, max: maxYears, step: 1, hardMax: 50, value: v.years, post: 'years', chars: 3, show: (x) => plain.format(x), speak: (x) => `${x} years`, onInput: (x) => upd('years', Math.round(x)) }),
    extra: dtField({ label: 'Extra each month', min: 0, max: 3_000, step: 25, hardMax: maxAmount, value: v.extra, pre, post, chars: 7, show: (x) => plain.format(x), speak: (x) => `${money.format(x)} extra a month`, onInput: (x) => upd('extra', x) }),
  };
  ins.append(f.amount.el, f.rate.el, f.years.el, f.extra.el);

  const res = dtEl('div', 'mmdtl__res');
  const pay = dtEl('div', 'mmdtl__pay');
  const payV = dtEl('span', 'mmdt__big');
  pay.append(dtEl('span', 'mmdt__lbl', {}, 'Monthly payment'), payV);
  const stats = dtEl('div', 'mmdtl__stats');
  const stat = (label: string) => {
    const s = dtEl('div', 'mmdtl__stat'), b = dtEl('b');
    s.append(dtEl('span', 'mmdt__lbl', {}, label), b);
    stats.appendChild(s);
    return b;
  };
  const sInt = stat('Total interest'), sPaid = stat('Total paid'), sOff = stat('Paid off');
  const save = dtEl('p', 'mmdtl__save');
  const saveT = dtEl('span');
  save.append(dtEl('i', '', { 'aria-hidden': 'true' }), saveT);
  res.append(pay, stats, save);
  top.append(ins, res);

  const chd = dtEl('div', 'mmdtl__chd');
  const keys = dtEl('div', 'mmdtl__keys', { 'aria-hidden': 'true' });
  const key = (k: string, t: string) => {
    const s = dtEl('span', 'mmdt__key');
    s.style.setProperty('--k', k);
    s.append(dtEl('i'), document.createTextNode(t));
    keys.appendChild(s);
    return s;
  };
  key('var(--mmdt-a)', 'Principal');
  key('color-mix(in srgb,var(--mmdt-b) 60%,transparent)', 'Interest');
  const ghostKey = key('transparent', 'Without extra');
  (ghostKey.firstChild as HTMLElement).style.boxShadow = 'inset 0 0 0 1px var(--mmdt-line2)';
  const tgl = dtEl('button', 'mmdt__btn mmdt__btn--q mmdtl__tgl', { type: 'button', 'aria-expanded': 'false' });
  tgl.innerHTML = `${dtIcon('table', 15)}<span>Schedule</span>`;
  chd.append(keys, tgl);
  const plot = dtEl('div', 'mmdtl__plot', { tabindex: '0', role: 'img' });
  const svg = dtSvg('svg', { 'aria-hidden': 'true' });
  const gAxis = dtSvg('g'), gHov = dtSvg('rect', { class: 'mmdtl__hov', rx: 3 }), gGhost = dtSvg('g'), gBars = dtSvg('g');
  svg.append(gAxis, gHov, gGhost, gBars);
  const tip = dtEl('div', 'mmdt__tip', { 'aria-hidden': 'true' });
  plot.append(svg, tip);

  const tbl = dtEl('div', 'mmdtl__tbl', { hidden: '' });
  const tbh = dtEl('div', 'mmdtl__tbh');
  let tblMode = 'year';
  const tblSeg = dtSeg('Schedule by', [{ value: 'year', label: 'By year' }, { value: 'month', label: 'By month' }], 'year', (m) => ((tblMode = m), drawTable()));
  tbh.append(dtEl('span', 'mmdt__lbl', {}, 'Amortisation schedule'), tblSeg.el);
  const scroll = dtEl('div', 'mmdtl__scroll', { tabindex: '0', role: 'region', 'aria-label': 'Amortisation schedule' });
  tbl.append(tbh, scroll);
  card.append(hd, top, chd, plot, tbl);
  root.appendChild(card);
  const say = dtAnnouncer(root, 700);
  host.appendChild(root);
  const payRoll = dtRoller(payV);
  const hold = dtHold(root);

  // ---- maths ----
  let result!: LoanResult, years: { p: number; i: number; bal: number }[] = [], base: { t: number }[] = [];
  function compute() {
    const a = amortize(v.amount, v.rate, v.years, v.extra, start);
    const b = v.extra > 0 ? amortize(v.amount, v.rate, v.years, 0, start) : a;
    const tot = (rows: LoanRow[]) => r2(rows.reduce((s, r) => s + r.interest, 0));
    const ti = tot(a.rows), bi = tot(b.rows);
    result = {
      payment: a.payment,
      months: a.rows.length,
      totalInterest: ti,
      totalPaid: r2(v.amount + ti),
      payoff: a.rows[a.rows.length - 1]?.date ?? start,
      monthsSaved: b.rows.length - a.rows.length,
      interestSaved: r2(bi - ti),
      schedule: a.rows,
    };
    const byYear = (rows: LoanRow[]) => {
      const out: { p: number; i: number; bal: number }[] = [];
      rows.forEach((r, k) => {
        const y = Math.floor(k / 12);
        out[y] ??= { p: 0, i: 0, bal: 0 };
        out[y]!.p += r.principal;
        out[y]!.i += r.interest;
        out[y]!.bal = r.balance;
      });
      return out;
    };
    years = byYear(a.rows);
    base = byYear(b.rows).map((y) => ({ t: y.p + y.i }));
  }
  const span = (m: number) => {
    const y = Math.floor(m / 12), mo = m % 12;
    return [y ? `${y} year${y > 1 ? 's' : ''}` : '', mo ? `${mo} month${mo > 1 ? 's' : ''}` : ''].filter(Boolean).join(' ');
  };
  function text() {
    payRoll.set(cents.format(result.payment + v.extra));
    sInt.textContent = money.format(result.totalInterest);
    sPaid.textContent = money.format(result.totalPaid);
    sOff.textContent = monthYear.format(result.payoff);
    sInt.title = sInt.textContent;
    sPaid.title = sPaid.textContent;
    const on = v.extra > 0 && result.monthsSaved > 0;
    save.classList.toggle('is-off', !on);
    saveT.innerHTML = '';
    if (on) {
      saveT.append('Paying ', dtEl('b', '', {}, money.format(v.extra)), ' extra a month clears it ', dtEl('b', '', {}, span(result.monthsSaved)), ' sooner and saves ', dtEl('b', '', {}, money.format(result.interestSaved)), ' in interest.');
    } else saveT.textContent = `${cents.format(result.payment)} a month for ${span(result.months)}. Add an extra monthly payment to see how much sooner it is paid off.`;
    ghostKey.hidden = !on;
    plot.setAttribute('aria-label', `Principal and interest paid each year over ${years.length} years. Use the arrow keys to read each year.`);
  }

  // ---- chart ----
  let W = 0, H = 0, hov = -1;
  const padL = 46, padB = 20, padT = 6;
  const nBars = () => Math.max(base.length, years.length);
  const morph = dtMorph(root, draw);
  function vals() {
    const n = Math.round(maxYears), out: number[] = [];
    for (let k = 0; k < n; k++) out.push(years[k]?.p ?? 0, years[k]?.i ?? 0, base[k]?.t ?? 0);
    return out;
  }
  let ticks: number[] = [0, 1], yMax = 1;
  function draw(sh: number[]) {
    if (!W) return;
    const n = nBars(), band = (W - padL) / Math.max(n, 1), bw = Math.max(2, Math.min(band * 0.64, 26)), ph = H - padB - padT;
    const y = (val: number) => padT + ph - (val / yMax) * ph;
    gAxis.replaceChildren();
    for (const t of ticks) {
      gAxis.append(dtSvg('line', { class: 'mmdt__grid', x1: padL, x2: W, y1: y(t).toFixed(1), y2: y(t).toFixed(1) }));
      const tx = dtSvg('text', { class: 'mmdt__axis', x: padL - 8, y: (y(t) + 4).toFixed(1), 'text-anchor': 'end' });
      tx.textContent = money.compact(t);
      gAxis.append(tx);
    }
    const every = n > 24 ? 5 : n > 12 ? 2 : 1;
    for (let k = 0; k < n; k++) {
      if ((k + 1) % every && k) continue;
      const tx = dtSvg('text', { class: 'mmdt__axis', x: (padL + band * (k + 0.5)).toFixed(1), y: H - 4, 'text-anchor': 'middle' });
      tx.textContent = String(k + 1);
      gAxis.append(tx);
    }
    gGhost.replaceChildren();
    gBars.replaceChildren();
    for (let k = 0; k < n; k++) {
      const p = sh[k * 3] ?? 0, i = sh[k * 3 + 1] ?? 0, g = sh[k * 3 + 2] ?? 0, x = padL + band * (k + 0.5) - bw / 2;
      if (g > 0.5) gGhost.append(dtSvg('rect', { class: 'mmdtl__g', x: (x + 0.5).toFixed(1), y: y(g).toFixed(1), width: (bw - 1).toFixed(1), height: Math.max(0, y(0) - y(g) - 0.5).toFixed(1), rx: 2 }));
      if (p + i < 0.5) continue;
      gBars.append(
        dtSvg('rect', { class: 'mmdtl__p', x: x.toFixed(1), y: y(p).toFixed(1), width: bw.toFixed(1), height: Math.max(0, y(0) - y(p)).toFixed(1) }),
        dtSvg('rect', { class: 'mmdtl__i', x: x.toFixed(1), y: y(p + i).toFixed(1), width: bw.toFixed(1), height: Math.max(0, y(p) - y(p + i) - 1).toFixed(1) }),
      );
    }
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    if (hov >= 0) readYear(hov, false);
  }
  function fit() {
    W = plot.offsetWidth;
    H = plot.offsetHeight;
    morph.redraw();
  }
  function readYear(k: number, announce: boolean) {
    const n = years.length;
    if (!n) return;
    k = dtClamp(k, 0, Math.max(nBars(), 1) - 1);
    hov = k;
    const band = (W - padL) / Math.max(nBars(), 1);
    gHov.setAttribute('x', (padL + band * k).toFixed(1));
    gHov.setAttribute('y', '0');
    gHov.setAttribute('width', band.toFixed(1));
    gHov.setAttribute('height', String(H - padB + 2));
    gHov.style.opacity = '1';
    const yr = years[k];
    tip.innerHTML = '';
    const yrDate = new Date(start.getFullYear(), start.getMonth() + k * 12, 1);
    if (yr) {
      tip.append(dtEl('b', '', {}, `Year ${k + 1}, from ${monthYear.format(yrDate)}`), dtEl('br'), `Principal ${money.format(yr.p)}`, dtEl('br'), `Interest ${money.format(yr.i)}`, dtEl('br'), `Balance after ${money.format(yr.bal)}`);
    } else tip.append(dtEl('b', '', {}, `Year ${k + 1}`), dtEl('br'), 'Already paid off');
    tip.classList.add('is-on');
    const tw = tip.offsetWidth, th = tip.offsetHeight, cx = padL + band * (k + 0.5);
    tip.style.transform = `translate(${dtClamp(cx + 14, 0, W - tw).toFixed(0)}px,${Math.max(-th + 30, 4)}px)`;
    if (cx + 14 + tw > W) tip.style.transform = `translate(${dtClamp(cx - 14 - tw, 0, W - tw).toFixed(0)}px,${Math.max(-th + 30, 4)}px)`;
    if (announce) say(yr ? `Year ${k + 1}: principal ${money.format(yr.p)}, interest ${money.format(yr.i)}, balance ${money.format(yr.bal)}` : `Year ${k + 1}: already paid off`);
  }
  function unread() {
    hov = -1;
    tip.classList.remove('is-on');
    gHov.style.opacity = '0';
  }
  const yearAt = (e: PointerEvent) => {
    const r = plot.getBoundingClientRect(), k = r.width / (plot.offsetWidth || r.width || 1) || 1;
    return Math.floor((((e.clientX - r.left) / k - padL) / Math.max(1, W - padL)) * nBars());
  };
  plot.addEventListener('pointermove', (e) => readYear(yearAt(e), false));
  plot.addEventListener('pointerdown', (e) => readYear(yearAt(e), false));
  plot.addEventListener('pointerleave', () => document.activeElement !== plot && unread());
  plot.addEventListener('blur', unread);
  plot.addEventListener('focus', () => readYear(0, true));
  plot.addEventListener('keydown', (e) => {
    const m: Record<string, number> = { ArrowRight: hov + 1, ArrowLeft: hov - 1, Home: 0, End: nBars() - 1 };
    if (e.key === 'Escape') return unread();
    if (!(e.key in m)) return;
    e.preventDefault();
    readYear(m[e.key]!, true);
  });

  // ---- table ----
  function drawTable() {
    if (tbl.hidden) return;
    const t = dtEl('table');
    const cap = dtEl('caption', 'mmdt-sr', {}, tblMode === 'year' ? 'Paid each year' : 'Paid each month');
    const head = dtEl('thead'), tr = dtEl('tr');
    const cols = tblMode === 'year' ? ['Year', 'Principal', 'Interest', 'Balance'] : ['Month', 'Payment', 'Principal', 'Interest', 'Balance'];
    for (const c of cols) tr.appendChild(dtEl('th', '', { scope: 'col' }, c));
    head.appendChild(tr);
    const body = dtEl('tbody');
    const row = (cells: string[]) => {
      const r = dtEl('tr');
      cells.forEach((c, i) => r.appendChild(i ? dtEl('td', '', {}, c) : dtEl('th', '', { scope: 'row' }, c)));
      body.appendChild(r);
    };
    if (tblMode === 'year') years.forEach((y, k) => row([String(k + 1), money.format(y.p), money.format(y.i), money.format(y.bal)]));
    else result.schedule.forEach((r) => row([monthYear.format(r.date), cents.format(r.payment), cents.format(r.principal), cents.format(r.interest), cents.format(r.balance)]));
    t.append(cap, head, body);
    scroll.replaceChildren(t);
    for (const th of body.querySelectorAll('th')) (th as HTMLElement).style.cssText = 'position:static;background:none;box-shadow:none;font:inherit;color:inherit;text-align:left;padding:7px 12px;border-top:1px solid var(--mmdt-line)';
  }
  tgl.addEventListener('click', () => {
    const open = tbl.hidden;
    tbl.hidden = !open;
    tgl.setAttribute('aria-expanded', String(open));
    if (open) drawTable();
  });

  // ---- update ----
  function render(instant = false) {
    compute();
    const maxBase = Math.max(...base.map((b) => b.t), ...years.map((y) => y.p + y.i), 1);
    ticks = dtTicks(maxBase, 3);
    yMax = ticks[ticks.length - 1]!;
    text();
    morph.set(vals(), instant);
    drawTable();
    opts.onChange?.(result);
  }
  function upd(k: keyof typeof v, x: number) {
    if (v[k] === x) return;
    v[k] = x;
    render();
    say(`Monthly payment ${cents.format(result.payment + v.extra)}. Total interest ${money.format(result.totalInterest)}. Paid off ${monthYear.format(result.payoff)}.`);
  }
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
  ro?.observe(plot);
  render(true);
  fit();

  // ---- showcase ----
  const steps: [keyof typeof f, number][] = [['extra', 400], ['rate', 5.25], ['extra', 900], ['years', 20], ['extra', 0], ['amount', 480_000], ['years', 30], ['rate', 6.5], ['amount', 350_000]];
  const stopAuto = dtAutoplay(root, opts.autoplay, (n) => {
    const [k, x] = steps[n % steps.length]!;
    f[k].glide(x, 900);
    window.setTimeout(hold, 950);
  });

  return {
    get result() {
      return result;
    },
    set(next) {
      for (const [k, x] of Object.entries(next) as [keyof typeof f, number][]) if (typeof x === 'number') (f[k].set(x, false), (v[k] = f[k].value));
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
