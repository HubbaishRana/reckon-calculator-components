/*!
 * ROI Calculator · Motionmart · Reckon pack
 * © 2026 Motionmart. MIT License: free to use, change and share, keeping this notice.
 * Full text: https://motionmart.store/license#free
 *
 * For a pricing page: the visitor sets their team size, the hours your product saves each person and what an hour
 * of their time costs, and sees what it is worth in the first year, the return on the plan and the month it pays
 * for itself. A break-even chart draws cumulative value against cumulative cost month by month (with a setup cost
 * and an adoption ramp), and marks where the lines cross. The sliders and the formula are options, so the same
 * card fits any product. Framework-free: the React, Vue and HTML exports all wrap this one file.
 */

export interface RoiField {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  /** Shown after the number, e.g. "people", "h / week". "money" puts the currency symbol on it. */
  unit?: string;
}
export interface RoiMonth {
  /** Value created in a month at full adoption. */
  value: number;
  /** What the plan costs a month. */
  cost: number;
  /** One-time cost in month 0 (setup, onboarding). */
  upfront?: number;
  /** Hours saved a year at full adoption (shown as a stat when given). */
  hoursPerYear?: number;
}
export interface RoiCalculatorOptions {
  /** The sliders. Default: team size, hours saved per person a week, hourly cost. */
  fields?: RoiField[];
  /** Turns slider values into monthly value and cost. Default: team × hours × 52 / 12 × hourly cost against seats × price. */
  formula?: (v: Record<string, number>) => RoiMonth;
  /** Price per seat per month used by the default formula. Default 49. */
  seatPrice?: number;
  /** One-time setup cost used by the default formula. Default 12,000. */
  setup?: number;
  /** Months until every seat gets the full saving (value ramps up evenly). Default 3. */
  ramp?: number;
  /** Months on the chart. Default 12. */
  months?: number;
  currency?: string;
  locale?: string;
  title?: string;
  onChange?: (r: RoiResult) => void;
  dark?: boolean;
  width?: number;
  autoplay?: number | false;
}
export interface RoiResult {
  values: Record<string, number>;
  /** Value minus cost over the first 12 months (setup and ramp included). */
  firstYear: number;
  /** (value − cost) / cost over the first 12 months. */
  roi: number;
  /** Fractional month where cumulative value reaches cumulative cost; null when not within the chart. */
  payback: number | null;
  cumulative: { value: number; cost: number }[];
}
export interface RoiCalculator {
  readonly result: RoiResult;
  set(values: Record<string, number>): void;
  destroy(): void;
}

const CSS = `
.mmdtr{width:680px;container-type:inline-size}
.mmdtr .mmdtr__card{padding:20px}
.mmdtr .mmdtr__hd{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:16px}
.mmdtr .mmdtr__top{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:22px 28px}
.mmdtr .mmdtr__ins{display:grid;gap:16px;align-content:start}
.mmdtr .mmdtr__res{display:flex;flex-direction:column;gap:14px;padding:18px;border-radius:12px;background:var(--mmdt-well)}
.mmdtr .mmdtr__main{display:flex;flex-direction:column;gap:4px}
.mmdtr .mmdtr__main>.mmdt__big{font-size:42px}
.mmdtr .mmdtr__main>.mmdt__big.is-neg{color:var(--mmdt-bad)}
.mmdtr .mmdtr__stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;padding-top:12px;border-top:1px solid var(--mmdt-line)}
.mmdtr .mmdtr__stat{display:flex;flex-direction:column;gap:3px;min-width:0}
.mmdtr .mmdtr__stat>b{font:400 17px/1.2 var(--mmdt-num);font-variant-numeric:tabular-nums;white-space:nowrap}
.mmdtr .mmdtr__note{margin:0;font-size:12px;line-height:1.45;color:var(--mmdt-faint)}
.mmdtr .mmdtr__chd{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:22px 0 8px;flex-wrap:wrap}
.mmdtr .mmdtr__keys{display:flex;gap:14px}
.mmdtr .mmdtr__plot{position:relative;height:180px;cursor:crosshair;touch-action:pan-y}
.mmdtr .mmdtr__plot svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;display:block}
.mmdtr .mmdtr__val{fill:none;stroke:var(--mmdt-a);stroke-width:2.25;stroke-linejoin:round;stroke-linecap:round}
.mmdtr .mmdtr__cost{fill:none;stroke:var(--mmdt-b);stroke-width:1.75;stroke-dasharray:5 4;stroke-linecap:round}
.mmdtr .mmdtr__gain{fill:var(--mmdt-a);opacity:.16}
.mmdtr .mmdtr__loss{fill:var(--mmdt-bad);opacity:.1}
.mmdtr .mmdtr__be{stroke:var(--mmdt-tx);stroke-width:1;opacity:.45;stroke-dasharray:2 3}
.mmdtr .mmdtr__dot{fill:var(--mmdt-card);stroke:var(--mmdt-tx);stroke-width:2}
.mmdtr .mmdtr__flag{position:absolute;left:0;top:0;padding:4px 8px;border-radius:6px;background:var(--mmdt-tx);color:var(--mmdt-card);font:400 12px/1.2 var(--mmdt-num);font-variant-numeric:tabular-nums;white-space:nowrap;pointer-events:none;transition:opacity .2s}
.mmdtr .mmdtr__guide{stroke:var(--mmdt-line2);stroke-width:1}
.mmdtr .mmdtr__pin{fill:var(--mmdt-card);stroke:var(--mmdt-a);stroke-width:2}
@container (max-width:600px){
.mmdtr .mmdtr__top{grid-template-columns:minmax(0,1fr)}
.mmdtr .mmdtr__card{padding:16px}
.mmdtr .mmdtr__main>.mmdt__big{font-size:36px}
.mmdtr .mmdtr__plot{height:160px}
}
`;
function injectCss() {
  if (typeof document === 'undefined' || document.getElementById('mmdtr-css')) return;
  const s = document.createElement('style');
  s.id = 'mmdtr-css';
  s.textContent = CSS;
  document.head.appendChild(s);
}
const DEFAULT_FIELDS: RoiField[] = [
  { key: 'team', label: 'Team size', min: 1, max: 250, step: 1, value: 25, unit: 'people' },
  { key: 'hours', label: 'Hours saved per person a week', min: 0.5, max: 8, step: 0.5, value: 1, unit: 'h' },
  { key: 'rate', label: 'Cost of an hour', min: 10, max: 200, step: 5, value: 45, unit: 'money' },
];
/** Cumulative value and cost by month, with the payback month interpolated between the two months it falls in. */
export function roiSeries(m: RoiMonth, months: number, ramp: number) {
  const cum: { value: number; cost: number }[] = [{ value: 0, cost: m.upfront ?? 0 }];
  let payback: number | null = (m.upfront ?? 0) <= 0 && m.value > m.cost ? 0 : null;
  for (let k = 1; k <= Math.max(months, 12); k++) {
    const share = ramp > 0 ? Math.min(1, k / ramp) : 1;
    const prev = cum[k - 1]!, next = { value: prev.value + m.value * share, cost: prev.cost + m.cost };
    if (payback === null && next.value >= next.cost) {
      const a = prev.value - prev.cost, b = next.value - next.cost;
      payback = k - 1 + (b === a ? 0 : -a / (b - a));
    }
    cum.push(next);
  }
  return { cum, payback };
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
export function createRoiCalculator(host: HTMLElement, opts: RoiCalculatorOptions = {}): RoiCalculator {
  reckonInjectCss();
  injectCss();
  const cur = opts.currency ?? 'USD';
  const money = dtMoney(opts.locale, cur, 0);
  const plain = new Intl.NumberFormat(opts.locale, { maximumFractionDigits: 1 });
  const pctF = new Intl.NumberFormat(opts.locale, { style: 'percent', maximumFractionDigits: 0 });
  const monthF = new Intl.NumberFormat(opts.locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  const seat = opts.seatPrice ?? 49, setup = opts.setup ?? 12_000, ramp = opts.ramp ?? 3, months = Math.max(6, opts.months ?? 12);
  const formula =
    opts.formula ??
    ((v: Record<string, number>): RoiMonth => ({
      value: ((v.team ?? 0) * (v.hours ?? 0) * 52 * (v.rate ?? 0)) / 12,
      cost: (v.team ?? 0) * seat,
      upfront: setup,
      hoursPerYear: (v.team ?? 0) * (v.hours ?? 0) * 52,
    }));
  const fields = opts.fields ?? DEFAULT_FIELDS;
  const values: Record<string, number> = Object.fromEntries(fields.map((x) => [x.key, x.value]));

  const root = dtRoot('mmdtr', opts.dark);
  if (opts.width) root.style.width = `${opts.width}px`;
  const card = dtEl('div', 'mmdt__card mmdtr__card');
  const hd = dtEl('div', 'mmdtr__hd');
  hd.append(dtEl('h3', 'mmdt__h', {}, opts.title ?? 'What it saves your team'), dtEl('span', 'mmdt__lbl', {}, `${money.format(seat)} per seat a month`));
  const top = dtEl('div', 'mmdtr__top');
  const ins = dtEl('div', 'mmdtr__ins');
  const ctl: Record<string, ReturnType<typeof dtField>> = {};
  for (const x of fields) {
    const isMoney = x.unit === 'money';
    ctl[x.key] = dtField({
      label: x.label,
      min: x.min,
      max: x.max,
      step: x.step,
      value: x.value,
      hardMax: x.max * 10,
      pre: isMoney && money.symFirst ? money.sym : undefined,
      post: isMoney ? (money.symFirst ? undefined : money.sym) : x.unit,
      chars: 5,
      show: (n) => plain.format(n),
      speak: (n) => (isMoney ? money.format(n) : `${plain.format(n)} ${x.unit ?? ''}`.trim()),
      onInput: (n) => {
        if (values[x.key] === n) return;
        values[x.key] = n;
        render();
        say(`First year ${money.format(result.firstYear)}, return ${pctF.format(result.roi)}, ${result.payback === null ? `does not pay back within ${months} months` : `pays for itself in month ${Math.ceil(result.payback) || 1}`}.`);
      },
    });
    ins.appendChild(ctl[x.key]!.el);
  }
  const res = dtEl('div', 'mmdtr__res');
  const main = dtEl('div', 'mmdtr__main');
  const big = dtEl('span', 'mmdt__big');
  main.append(dtEl('span', 'mmdt__lbl', {}, 'Saved in the first year'), big);
  const stats = dtEl('div', 'mmdtr__stats');
  const stat = (label: string) => {
    const s = dtEl('div', 'mmdtr__stat'), b = dtEl('b');
    s.append(dtEl('span', 'mmdt__lbl', {}, label), b);
    stats.appendChild(s);
    return { s, b, roll: dtRoller(b) };
  };
  const sRoi = stat('Return'), sPay = stat('Pays for itself'), sHrs = stat('Hours a year');
  const note = dtEl('p', 'mmdtr__note');
  res.append(main, stats, note);
  top.append(ins, res);

  const chd = dtEl('div', 'mmdtr__chd');
  const keys = dtEl('div', 'mmdtr__keys', { 'aria-hidden': 'true' });
  for (const [k, t] of [['var(--mmdt-a)', 'Value of time saved'], ['var(--mmdt-b)', 'Plan and setup cost']] as const) {
    const s = dtEl('span', 'mmdt__key');
    s.style.setProperty('--k', k);
    s.append(dtEl('i'), document.createTextNode(t));
    keys.appendChild(s);
  }
  chd.append(dtEl('span', 'mmdt__lbl', {}, `Running total, first ${months} months`), keys);
  const plot = dtEl('div', 'mmdtr__plot', { tabindex: '0', role: 'img' });
  const svg = dtSvg('svg', { 'aria-hidden': 'true' });
  const gAxis = dtSvg('g'), loss = dtSvg('path', { class: 'mmdtr__loss' }), gain = dtSvg('path', { class: 'mmdtr__gain' });
  const costL = dtSvg('path', { class: 'mmdtr__cost' }), valL = dtSvg('path', { class: 'mmdtr__val' });
  const beL = dtSvg('line', { class: 'mmdtr__be' }), beDot = dtSvg('circle', { class: 'mmdtr__dot', r: 4.5 });
  const guide = dtSvg('line', { class: 'mmdtr__guide' }), pin = dtSvg('circle', { class: 'mmdtr__pin', r: 4 });
  svg.append(gAxis, loss, gain, costL, valL, beL, beDot, guide, pin);
  const flag = dtEl('div', 'mmdtr__flag', { 'aria-hidden': 'true' });
  const tip = dtEl('div', 'mmdt__tip', { 'aria-hidden': 'true' });
  plot.append(svg, flag, tip);
  card.append(hd, top, chd, plot);
  root.appendChild(card);
  const say = dtAnnouncer(root, 700);
  host.appendChild(root);
  const bigRoll = dtRoller(big);

  let result!: RoiResult, month!: RoiMonth;
  function compute() {
    month = formula({ ...values });
    const { cum, payback } = roiSeries(month, months, ramp);
    const y1 = cum[12]!;
    result = {
      values: { ...values },
      firstYear: y1.value - y1.cost,
      roi: y1.cost > 0 ? (y1.value - y1.cost) / y1.cost : 0,
      payback: payback !== null && payback <= months ? payback : null,
      cumulative: cum.slice(0, months + 1),
    };
  }
  function text() {
    bigRoll.set(money.format(Math.round(result.firstYear)));
    big.classList.toggle('is-neg', result.firstYear < 0);
    sRoi.roll.set(pctF.format(result.roi));
    sPay.roll.set(result.payback === null ? `After ${months} mo` : result.payback < 0.05 ? 'Month 1' : `Month ${Math.ceil(result.payback)}`);
    if (month.hoursPerYear !== undefined) sHrs.roll.set(new Intl.NumberFormat(opts.locale, { maximumFractionDigits: 0 }).format(month.hoursPerYear));
    sHrs.s.hidden = month.hoursPerYear === undefined;
    note.textContent = `Counts ${money.format(month.upfront ?? 0)} setup and ${ramp ? `a ${ramp}-month ramp to full use` : 'full use from day one'}. At full use it creates ${money.format(month.value)} of time a month for ${money.format(month.cost)}.`;
    plot.setAttribute(
      'aria-label',
      `Cumulative value against cumulative cost over ${months} months. ${result.payback === null ? `Value does not catch up with cost within ${months} months.` : `They cross at month ${monthF.format(result.payback)}.`} Use the arrow keys to read each month.`,
    );
  }

  // ---- chart ----
  let W = 0, H = 0, hov = -1, yMax = 1, ticks = [0, 1];
  const padL = 50, padB = 20, padT = 10;
  const vals = () => result.cumulative.flatMap((c) => [c.value, c.cost]);
  function draw(sh: number[]) {
    if (!W) return;
    const ph = H - padB - padT;
    const x = (m: number) => padL + (m / months) * (W - padL - 6), y = (v: number) => padT + ph - (Math.max(0, v) / yMax) * ph;
    const vp: [number, number][] = [], cp: [number, number][] = [];
    for (let m = 0; m <= months; m++) {
      vp.push([x(m), y(sh[m * 2] ?? 0)]);
      cp.push([x(m), y(sh[m * 2 + 1] ?? 0)]);
    }
    const path = (pts: [number, number][]) => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${a.toFixed(1)},${b.toFixed(1)}`).join('');
    valL.setAttribute('d', path(vp));
    costL.setAttribute('d', path(cp));
    // fills between the lines: gain where value is above cost, loss where below (crossing points solved per segment)
    let g = '', l = '';
    for (let m = 0; m < months; m++) {
      const [ax, av] = vp[m]!, [bx, bv] = vp[m + 1]!, ac = cp[m]![1], bc = cp[m + 1]![1];
      const da = ac - av, db = bc - bv; // > 0: value above cost (svg y grows downward)
      const quad = (x1: number, v1: number, c1: number, x2: number, v2: number, c2: number) => `M${x1.toFixed(1)},${v1.toFixed(1)}L${x2.toFixed(1)},${v2.toFixed(1)}L${x2.toFixed(1)},${c2.toFixed(1)}L${x1.toFixed(1)},${c1.toFixed(1)}Z`;
      if (da >= 0 && db >= 0) g += quad(ax, av, ac, bx, bv, bc);
      else if (da <= 0 && db <= 0) l += quad(ax, av, ac, bx, bv, bc);
      else {
        const t = da / (da - db), cx = ax + (bx - ax) * t, cy = av + (bv - av) * t;
        if (da < 0) (l += quad(ax, av, ac, cx, cy, cy)), (g += quad(cx, cy, cy, bx, bv, bc));
        else (g += quad(ax, av, ac, cx, cy, cy)), (l += quad(cx, cy, cy, bx, bv, bc));
      }
    }
    gain.setAttribute('d', g);
    loss.setAttribute('d', l);
    gAxis.replaceChildren();
    for (const t of ticks) {
      gAxis.append(dtSvg('line', { class: 'mmdt__grid', x1: padL, x2: W, y1: y(t).toFixed(1), y2: y(t).toFixed(1) }));
      const tx = dtSvg('text', { class: 'mmdt__axis', x: padL - 8, y: (y(t) + 4).toFixed(1), 'text-anchor': 'end' });
      tx.textContent = money.compact(t);
      gAxis.append(tx);
    }
    const every = months > 12 ? 3 : W < 420 ? 2 : 1;
    for (let m = 0; m <= months; m += every) {
      const tx = dtSvg('text', { class: 'mmdt__axis', x: x(m).toFixed(1), y: H - 4, 'text-anchor': 'middle' });
      tx.textContent = m ? String(m) : '';
      gAxis.append(tx);
    }
    // break-even from the drawn (morphing) lines, so the marker slides with them
    let be: number | null = null;
    for (let m = 0; m < months && be === null; m++) {
      const a = (sh[m * 2] ?? 0) - (sh[m * 2 + 1] ?? 0), b = (sh[m * 2 + 2] ?? 0) - (sh[m * 2 + 3] ?? 0);
      if (a < 0 && b >= 0) be = m + -a / (b - a);
      else if (m === 0 && a >= 0 && (sh[1] ?? 0) <= 0 && b > 0) be = 0;
    }
    const on = be !== null;
    for (const e of [beL, beDot]) e.style.opacity = on ? '1' : '0';
    flag.style.opacity = on ? '1' : '0';
    if (on) {
      const bx = padL + (be! / months) * (W - padL - 6);
      const vi = Math.floor(be!), fr = be! - vi;
      const bvv = (sh[vi * 2] ?? 0) + ((sh[vi * 2 + 2] ?? sh[vi * 2] ?? 0) - (sh[vi * 2] ?? 0)) * fr;
      const by = y(bvv);
      beL.setAttribute('x1', bx.toFixed(1));
      beL.setAttribute('x2', bx.toFixed(1));
      beL.setAttribute('y1', String(padT));
      beL.setAttribute('y2', String(H - padB));
      beDot.setAttribute('cx', bx.toFixed(1));
      beDot.setAttribute('cy', by.toFixed(1));
      flag.textContent = `Break-even, month ${monthF.format(be!)}`;
      const fw = flag.offsetWidth;
      flag.style.transform = `translate(${dtClamp(bx + 10, 0, W - fw).toFixed(0)}px,${dtClamp(by - 34, -6, H - 50).toFixed(0)}px)`;
    }
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    if (hov >= 0) readMonth(hov, false, sh);
  }
  let lastSh: number[] = [];
  const drawKeep = (sh: number[]) => ((lastSh = sh), draw(sh));
  function readMonth(m: number, announce: boolean, sh = lastSh) {
    m = dtClamp(m, 0, months);
    hov = m;
    const ph = H - padB - padT, xx = padL + (m / months) * (W - padL - 6);
    const c = result.cumulative[m]!;
    const yy = padT + ph - (Math.max(0, sh[m * 2] ?? c.value) / yMax) * ph;
    guide.setAttribute('x1', xx.toFixed(1));
    guide.setAttribute('x2', xx.toFixed(1));
    guide.setAttribute('y1', String(padT));
    guide.setAttribute('y2', String(H - padB));
    pin.setAttribute('cx', xx.toFixed(1));
    pin.setAttribute('cy', yy.toFixed(1));
    guide.style.opacity = pin.style.opacity = '1';
    tip.innerHTML = '';
    tip.append(dtEl('b', '', {}, m ? `After month ${m}` : 'At the start'), dtEl('br'), `Value ${money.format(c.value)}`, dtEl('br'), `Cost ${money.format(c.cost)}`, dtEl('br'), `${c.value >= c.cost ? 'Ahead' : 'Behind'} by ${money.format(Math.abs(c.value - c.cost))}`);
    tip.classList.add('is-on');
    const tw = tip.offsetWidth;
    tip.style.transform = `translate(${(xx + 14 + tw > W ? xx - 14 - tw : xx + 14).toFixed(0)}px,0px)`;
    if (announce) say(`${m ? `After month ${m}` : 'At the start'}: value ${money.format(c.value)}, cost ${money.format(c.cost)}.`);
  }
  function unread() {
    hov = -1;
    tip.classList.remove('is-on');
    guide.style.opacity = pin.style.opacity = '0';
  }
  unread();
  const monthAt = (e: PointerEvent) => {
    const r = plot.getBoundingClientRect(), k = r.width / (plot.offsetWidth || r.width || 1) || 1;
    return Math.round((((e.clientX - r.left) / k - padL) / Math.max(1, W - padL - 6)) * months);
  };
  plot.addEventListener('pointermove', (e) => readMonth(monthAt(e), false));
  plot.addEventListener('pointerdown', (e) => readMonth(monthAt(e), false));
  plot.addEventListener('pointerleave', () => document.activeElement !== plot && unread());
  plot.addEventListener('blur', unread);
  plot.addEventListener('focus', () => readMonth(result.payback === null ? months : Math.ceil(result.payback), true));
  plot.addEventListener('keydown', (e) => {
    const m: Record<string, number> = { ArrowRight: hov + 1, ArrowLeft: hov - 1, Home: 0, End: months };
    if (e.key === 'Escape') return unread();
    if (!(e.key in m)) return;
    e.preventDefault();
    readMonth(m[e.key]!, true);
  });
  const morph2 = dtMorph(root, drawKeep);

  function render(instant = false) {
    compute();
    // the axis only grows while the visitor drags, so the lines move instead of the scale jumping under them
    const top = Math.max(...result.cumulative.map((c) => Math.max(c.value, c.cost)), 1);
    if (top > yMax || top < yMax * 0.35 || instant) {
      ticks = dtTicks(top, 3);
      yMax = ticks[ticks.length - 1]!;
    }
    text();
    morph2.set(vals(), instant);
    opts.onChange?.(result);
  }
  function fit() {
    W = plot.offsetWidth;
    H = plot.offsetHeight;
    morph2.redraw();
  }
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
  ro?.observe(plot);
  render(true);
  fit();

  const keysOrder = fields.map((x) => x.key);
  const plan: [string, number][] = [
    [keysOrder[0]!, Math.round(fields[0]!.value * 2.2)],
    [keysOrder[1] ?? keysOrder[0]!, (fields[1]?.value ?? fields[0]!.value) * 1.5],
    [keysOrder[0]!, Math.max(fields[0]!.min, Math.round(fields[0]!.value * 0.3))],
    [keysOrder[2] ?? keysOrder[0]!, (fields[2]?.value ?? fields[0]!.value) * 1.3],
    [keysOrder[0]!, fields[0]!.value],
    [keysOrder[1] ?? keysOrder[0]!, fields[1]?.value ?? fields[0]!.value],
    [keysOrder[2] ?? keysOrder[0]!, fields[2]?.value ?? fields[0]!.value],
  ];
  const stopAuto = dtAutoplay(root, opts.autoplay, (n) => {
    const [k, x] = plan[n % plan.length]!;
    const fd = fields.find((q) => q.key === k)!;
    ctl[k]?.glide(dtClamp(Math.round(x / fd.step) * fd.step, fd.min, fd.max), 900);
  });

  return {
    get result() {
      return result;
    },
    set(next) {
      for (const [k, x] of Object.entries(next)) if (ctl[k]) (ctl[k]!.set(x, false), (values[k] = ctl[k]!.value));
      render();
    },
    destroy() {
      stopAuto();
      morph2.stop();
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
