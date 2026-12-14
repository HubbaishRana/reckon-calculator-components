/*!
 * Pomodoro Timer · Motionmart · Reckon pack
 * © 2026 Motionmart. MIT License: free to use, change and share, keeping this notice.
 * Full text: https://motionmart.store/license#free
 *
 * Focus and break cycles with a long break after every fourth focus. The time left is worked out from the
 * moment the phase ends (a timestamp), never by counting ticks, so a tab that was asleep or throttled shows the
 * right time the moment it wakes, and a phase that ended meanwhile is logged at the minute it ended. A ring
 * drains with a bead at its edge, the digits roll, and today's sessions are drawn on a strip of the day.
 * Sound (a soft tick and an end chime, made with Web Audio) is off until switched on. Framework-free: the
 * React, Vue and HTML exports all wrap this one file.
 */

export type PomodoroPhase = 'focus' | 'short' | 'long';
export interface PomodoroSession {
  phase: PomodoroPhase;
  /** ms since epoch */
  start: number;
  end: number;
}
export interface PomodoroTimerOptions {
  /** Minutes. Defaults 25, 5 and 15. */
  focus?: number;
  short?: number;
  long?: number;
  /** A long break after this many focus sessions. Default 4. */
  longEvery?: number;
  /** Start the next phase by itself when one ends. Default false. */
  autoContinue?: boolean;
  /** Tick and chime. Default false. */
  sound?: boolean;
  /** localStorage key for today's log; false keeps it in memory only. Default "mmdt-pomodoro". */
  storageKey?: string | false;
  locale?: string;
  title?: string;
  onPhaseEnd?: (done: PomodoroSession, next: PomodoroPhase) => void;
  dark?: boolean;
  width?: number;
  /** Showcase mode: the clock runs 60× fast and starts by itself; any press returns it to normal time. */
  autoplay?: number | false;
}
export interface PomodoroTimer {
  readonly phase: PomodoroPhase;
  readonly running: boolean;
  /** ms left in the current phase */
  readonly remaining: number;
  readonly today: PomodoroSession[];
  start(): void;
  pause(): void;
  skip(): void;
  reset(): void;
  destroy(): void;
}

const CSS = `
.mmdtt{width:360px;container-type:inline-size}
.mmdtt .mmdtt__card{padding:18px}
.mmdtt .mmdtt__hd{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:14px}
.mmdtt .mmdtt__ring{position:relative;width:min(232px,72cqi);aspect-ratio:1;margin:18px auto 6px}
.mmdtt .mmdtt__ring svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.mmdtt .mmdtt__trk{fill:none;stroke:var(--mmdt-line);stroke-width:7}
.mmdtt .mmdtt__arc{fill:none;stroke:var(--mmdt-a);stroke-width:7;stroke-linecap:round}
.mmdtt .mmdtt__arc.is-brk{stroke:var(--mmdt-b)}
.mmdtt .mmdtt__bead{fill:var(--mmdt-card);stroke:var(--mmdt-a);stroke-width:3}
.mmdtt .mmdtt__arc.is-brk~g .mmdtt__bead{stroke:var(--mmdt-b)}
.mmdtt .mmdtt__mins{fill:none;stroke:var(--mmdt-line2);stroke-width:1.2;stroke-linecap:round}
.mmdtt .mmdtt__mid{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}
.mmdtt .mmdtt__time{font:200 54px/1 var(--mmdt-num);letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.mmdtt .mmdtt__ph{font-size:13px;color:var(--mmdt-soft)}
.mmdtt .mmdtt__pips{display:flex;gap:6px;margin-top:2px}
.mmdtt .mmdtt__pips>i{width:7px;height:7px;border-radius:50%;box-shadow:inset 0 0 0 1.5px var(--mmdt-line2);transition:background .3s,box-shadow .3s}
.mmdtt .mmdtt__pips>i.is-on{background:var(--mmdt-a);box-shadow:none}
.mmdtt .mmdtt__ctl{display:flex;align-items:center;justify-content:center;gap:14px;margin:12px 0 4px}
.mmdtt .mmdtt__ib{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;color:var(--mmdt-soft);box-shadow:inset 0 0 0 1px var(--mmdt-line);transition:background .15s,color .15s,transform .12s}
.mmdtt .mmdtt__ib:hover{background:var(--mmdt-hover);color:var(--mmdt-tx)}
.mmdtt .mmdtt__ib:active{transform:scale(.93)}
.mmdtt .mmdtt__ib[aria-pressed=true]{color:var(--mmdt-at)}
.mmdtt .mmdtt__go{min-width:118px;height:44px;border-radius:22px;font-size:15px}
.mmdtt .mmdtt__day{margin-top:16px;padding-top:14px;border-top:1px solid var(--mmdt-line)}
.mmdtt .mmdtt__dayhd{display:flex;justify-content:space-between;gap:10px;font-size:13px}
.mmdtt .mmdtt__dayhd>b{font-weight:500}
.mmdtt .mmdtt__dayhd>span{color:var(--mmdt-soft);font-variant-numeric:tabular-nums}
.mmdtt .mmdtt__strip{position:relative;height:22px;margin-top:10px;border-radius:5px;background:var(--mmdt-well);box-shadow:inset 0 0 0 1px var(--mmdt-line);overflow:hidden}
.mmdtt .mmdtt__strip>i{position:absolute;top:4px;bottom:4px;left:0;width:100%;border-radius:2px;background:var(--mmdt-a);transform-origin:0 0}
.mmdtt .mmdtt__strip>i.b{background:var(--mmdt-b);opacity:.6;top:8px;bottom:8px}
.mmdtt .mmdtt__strip>.mmdtt__now{top:0;bottom:0;width:1px;background:var(--mmdt-tx);opacity:.5;border-radius:0}
.mmdtt .mmdtt__hrs{display:flex;justify-content:space-between;margin-top:5px;font:400 11px/1 var(--mmdt-num);color:var(--mmdt-faint);font-variant-numeric:tabular-nums}
.mmdtt .mmdtt__note{margin:10px 0 0;font-size:12px;color:var(--mmdt-faint);text-align:center}
.mmdtt .mmdtt__new{animation:mmdtt-grow .6s cubic-bezier(.2,.8,.2,1) both}
@keyframes mmdtt-grow{from{opacity:0}}
@media (prefers-reduced-motion:reduce){.mmdtt .mmdtt__new{animation:none}}
`;
function injectCss() {
  if (typeof document === 'undefined' || document.getElementById('mmdtt-css')) return;
  const s = document.createElement('style');
  s.id = 'mmdtt-css';
  s.textContent = CSS;
  document.head.appendChild(s);
}
const NAME: Record<PomodoroPhase, string> = { focus: 'Focus', short: 'Short break', long: 'Long break' };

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
export function createPomodoroTimer(host: HTMLElement, opts: PomodoroTimerOptions = {}): PomodoroTimer {
  reckonInjectCss();
  injectCss();
  const reduced = dtReduced();
  const mins: Record<PomodoroPhase, number> = { focus: opts.focus ?? 25, short: opts.short ?? 5, long: opts.long ?? 15 };
  const every = Math.max(1, opts.longEvery ?? 4);
  const key = opts.storageKey === false ? null : (opts.storageKey ?? 'mmdt-pomodoro');
  const hm = new Intl.DateTimeFormat(opts.locale, { hour: 'numeric', minute: '2-digit' });

  // ---- clock: real time, or a 60× demo clock in the showcase ----
  let demo = !!opts.autoplay, demoBase = Date.now(), demoReal = Date.now();
  const SPEED = 60;
  const now = () => (demo ? demoBase + (Date.now() - demoReal) * SPEED : Date.now());

  let phase: PomodoroPhase = 'focus', running = false, endsAt = 0, left = mins.focus * 60_000, phaseStart = 0, done = 0;
  let log: PomodoroSession[] = [];
  const dayKey = (t: number) => new Date(t).toDateString();
  if (key && !demo) {
    try {
      const raw = JSON.parse(localStorage.getItem(key) ?? 'null') as { day: string; log: PomodoroSession[]; done: number } | null;
      if (raw && raw.day === dayKey(Date.now())) (log = raw.log ?? []), (done = raw.done ?? 0);
    } catch {}
  }
  const persist = () => {
    if (!key || demo) return;
    try {
      localStorage.setItem(key, JSON.stringify({ day: dayKey(Date.now()), log, done }));
    } catch {}
  };

  const root = dtRoot('mmdtt', opts.dark);
  if (opts.width) root.style.width = `${opts.width}px`;
  const card = dtEl('div', 'mmdt__card mmdtt__card');
  const hd = dtEl('div', 'mmdtt__hd');
  const soundB = dtEl('button', 'mmdtt__ib', { type: 'button', 'aria-pressed': String(!!opts.sound), 'aria-label': 'Sound' });
  let sound = !!opts.sound;
  const paintSound = () => ((soundB.innerHTML = dtIcon(sound ? 'sound' : 'mute', 18)), soundB.setAttribute('aria-pressed', String(sound)));
  paintSound();
  hd.append(dtEl('h3', 'mmdt__h', {}, opts.title ?? 'Pomodoro'), soundB);
  const seg = dtSeg('Phase', [{ value: 'focus', label: 'Focus' }, { value: 'short', label: 'Short break' }, { value: 'long', label: 'Long break' }], 'focus', (p) => {
    if (p !== phase) enter(p as PomodoroPhase, false);
  });
  const ring = dtEl('div', 'mmdtt__ring', { role: 'timer', 'aria-live': 'off' });
  const svg = dtSvg('svg', { viewBox: '0 0 200 200', 'aria-hidden': 'true' });
  const R = 88, C = 2 * Math.PI * R;
  const minsG = dtSvg('g');
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2, r1 = i % 5 ? 76 : 73;
    minsG.appendChild(dtSvg('line', { class: 'mmdtt__mins', x1: (100 + Math.sin(a) * r1).toFixed(2), y1: (100 - Math.cos(a) * r1).toFixed(2), x2: (100 + Math.sin(a) * 78).toFixed(2), y2: (100 - Math.cos(a) * 78).toFixed(2), opacity: i % 5 ? 0.5 : 1 }));
  }
  const trk = dtSvg('circle', { class: 'mmdtt__trk', cx: 100, cy: 100, r: R });
  const arc = dtSvg('circle', { class: 'mmdtt__arc', cx: 100, cy: 100, r: R, transform: 'rotate(-90 100 100)', 'stroke-dasharray': C.toFixed(2) });
  const beadG = dtSvg('g');
  beadG.appendChild(dtSvg('circle', { class: 'mmdtt__bead', cx: 100, cy: 100 - R, r: 6.5 }));
  svg.append(minsG, trk, arc, beadG);
  const mid = dtEl('div', 'mmdtt__mid');
  const time = dtEl('span', 'mmdtt__time');
  const ph = dtEl('span', 'mmdtt__ph');
  const pips = dtEl('div', 'mmdtt__pips', { 'aria-hidden': 'true' });
  const pipEls = Array.from({ length: every }, () => pips.appendChild(dtEl('i')));
  mid.append(time, ph, pips);
  ring.append(svg, mid);
  const ctl = dtEl('div', 'mmdtt__ctl');
  const resetB = dtEl('button', 'mmdtt__ib', { type: 'button', 'aria-label': 'Restart this phase' });
  resetB.innerHTML = dtIcon('reset', 18);
  const goB = dtEl('button', 'mmdt__btn mmdtt__go', { type: 'button' });
  const skipB = dtEl('button', 'mmdtt__ib', { type: 'button', 'aria-label': 'Skip to the next phase' });
  skipB.innerHTML = dtIcon('skip', 18);
  ctl.append(resetB, goB, skipB);
  const day = dtEl('div', 'mmdtt__day');
  const dayHd = dtEl('div', 'mmdtt__dayhd');
  const dayT = dtEl('span');
  dayHd.append(dtEl('b', '', {}, 'Today'), dayT);
  const strip = dtEl('div', 'mmdtt__strip', { role: 'img' });
  const nowL = dtEl('i', 'mmdtt__now');
  const hrs = dtEl('div', 'mmdtt__hrs', { 'aria-hidden': 'true' });
  day.append(dayHd, strip, hrs);
  const note = dtEl('p', 'mmdtt__note', {}, 'Showcase clock: 60× speed. Press anything to use normal time.');
  note.hidden = !demo;
  card.append(hd, seg.el, ring, ctl, day, note);
  root.appendChild(card);
  const say = dtAnnouncer(root, 60);
  host.appendChild(root);
  const roll = dtRoller(time);

  // ---- sound (made on the fly; nothing loads) ----
  let ac: AudioContext | null = null;
  function beep(f: number, dur: number, vol: number, at = 0) {
    if (!sound) return;
    try {
      ac ??= new AudioContext();
      const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(ac.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    } catch {}
  }
  const chime = () => [660, 880, 1320].forEach((f, i) => beep(f, 0.9, 0.12, i * 0.16));
  soundB.addEventListener('click', () => {
    sound = !sound;
    paintSound();
    if (sound) beep(880, 0.08, 0.06);
  });

  // ---- drawing ----
  const total = () => mins[phase] * 60_000;
  const fmt = (ms: number) => {
    const s = Math.max(0, Math.ceil(ms / 1000)), m = Math.floor(s / 60);
    return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  };
  let lastSec = -1;
  function paint() {
    const rem = running ? Math.max(0, endsAt - now()) : left;
    const p = dtClamp(rem / total(), 0, 1);
    arc.setAttribute('stroke-dashoffset', (C * (1 - p)).toFixed(2));
    beadG.setAttribute('transform', `rotate(${(-(1 - p) * 360).toFixed(2)} 100 100)`);
    roll.set(fmt(rem));
    const sec = Math.ceil(rem / 1000);
    if (running && sec !== lastSec && lastSec !== -1 && !demo) beep(1800, 0.03, 0.025);
    lastSec = sec;
    ring.setAttribute('aria-label', `${NAME[phase]}, ${Math.floor(sec / 60)} minutes ${sec % 60} seconds left${running ? '' : ', paused'}`);
    return rem;
  }
  function paintPhase() {
    arc.classList.toggle('is-brk', phase !== 'focus');
    const n = done % every;
    ph.textContent = phase === 'focus' ? `Focus ${n + 1} of ${every}` : NAME[phase];
    pipEls.forEach((p, i) => p.classList.toggle('is-on', i < (phase === 'long' && n === 0 && done ? every : n)));
    goB.textContent = running ? 'Pause' : left < total() ? 'Resume' : 'Start';
  }
  function paintDay() {
    const t = now(), d0 = new Date(t);
    d0.setHours(0, 0, 0, 0);
    const todays = log.filter((s) => s.end >= d0.getTime());
    // the strip spans from the first hour used (or 8:00) to the last (or 20:00), whole hours
    const hours = todays.flatMap((s) => [new Date(s.start).getHours() + (s.start < d0.getTime() ? -24 : 0), new Date(s.end).getHours() + 1]);
    const h0 = Math.max(0, Math.min(8, ...hours, new Date(t).getHours())), h1 = Math.min(24, Math.max(20, ...hours, new Date(t).getHours() + 1));
    const a = d0.getTime() + h0 * 3_600_000, span = (h1 - h0) * 3_600_000;
    const have = new Set([...strip.querySelectorAll<HTMLElement>('i[data-s]')].map((e) => e.dataset.s));
    strip.querySelectorAll('i[data-s]').forEach((e) => !todays.some((s) => String(s.start) === (e as HTMLElement).dataset.s) && e.remove());
    for (const s of todays) {
      let e = strip.querySelector<HTMLElement>(`i[data-s="${s.start}"]`);
      if (!e) {
        e = dtEl('i', s.phase === 'focus' ? '' : 'b', { 'data-s': String(s.start) });
        if (!have.has(String(s.start)) && !reduced) e.classList.add('mmdtt__new');
        strip.appendChild(e);
      }
      const x = Math.max(0, (s.start - a) / span), w = Math.max(0.004, (Math.min(s.end, a + span) - Math.max(s.start, a)) / span);
      e.style.transform = `translateX(${(x * 100).toFixed(3)}%) scaleX(${w.toFixed(4)})`;
    }
    nowL.style.transform = `translateX(${(dtClamp((t - a) / span, 0, 1) * strip.clientWidth).toFixed(1)}px)`;
    nowL.style.width = '1px';
    if (!nowL.isConnected) strip.appendChild(nowL);
    const focusMs = todays.filter((s) => s.phase === 'focus').reduce((n, s) => n + (s.end - s.start), 0);
    const fm = Math.round(focusMs / 60_000), nFocus = todays.filter((s) => s.phase === 'focus').length;
    dayT.textContent = nFocus ? `${nFocus} focus session${nFocus > 1 ? 's' : ''}, ${fm >= 60 ? `${Math.floor(fm / 60)} h ${fm % 60} min` : `${fm} min`}` : 'No sessions yet';
    strip.setAttribute('aria-label', todays.length ? `Today: ${todays.map((s) => `${NAME[s.phase]} ${hm.format(s.start)} to ${hm.format(s.end)}`).join('; ')}` : 'No sessions logged today');
    hrs.replaceChildren(...[h0, Math.round((h0 + h1) / 2), h1].map((h) => dtEl('span', '', {}, hm.format(new Date(d0.getTime() + h * 3_600_000)).replace(':00', ''))));
  }

  // ---- phases ----
  const loop = dtLoop(root, () => {
    if (!running) return false;
    const rem = paint();
    if (rem <= 0) finish(endsAt);
    return running;
  });
  function enter(p: PomodoroPhase, autoStart: boolean) {
    phase = p;
    running = false;
    left = total();
    if (seg.value !== p) seg.set(p);
    if (!reduced) arc.animate([{ strokeDashoffset: String(C) }, { strokeDashoffset: '0' }], { duration: 700, easing: 'cubic-bezier(.3,.7,.2,1)' });
    paintPhase();
    paint();
    if (autoStart) start();
  }
  function finish(at: number) {
    const s: PomodoroSession = { phase, start: phaseStart, end: at };
    log.push(s);
    if (phase === 'focus') done++;
    const next: PomodoroPhase = phase === 'focus' ? (done % every === 0 ? 'long' : 'short') : 'focus';
    running = false;
    persist();
    chime();
    say(`${NAME[phase]} done. Next: ${NAME[next].toLowerCase()}, ${mins[next]} minutes.`);
    opts.onPhaseEnd?.(s, next);
    enter(next, !!opts.autoContinue || demo);
    paintDay();
  }
  function start() {
    if (running) return;
    const t = now();
    if (left >= total()) phaseStart = t;
    else phaseStart = t - (total() - left);
    endsAt = t + left;
    running = true;
    lastSec = -1;
    paintPhase();
    loop.kick();
  }
  function pause() {
    if (!running) return;
    left = Math.max(0, endsAt - now());
    running = false;
    paintPhase();
    paint();
  }
  goB.addEventListener('click', () => {
    if (running) pause();
    else {
      start();
      say(`${NAME[phase]} started, ${Math.ceil(left / 60_000)} minutes.`);
    }
  });
  resetB.addEventListener('click', () => enter(phase, false));
  skipB.addEventListener('click', () => {
    const next: PomodoroPhase = phase === 'focus' ? ((done + 1) % every === 0 ? 'long' : 'short') : 'focus';
    if (phase === 'focus') done++;
    enter(next, false);
    say(`Skipped to ${NAME[next].toLowerCase()}.`);
  });
  // a tab that slept: catch up from the timestamp the moment it is visible again
  const vis = () => {
    if (document.visibilityState !== 'visible') return;
    if (running && endsAt <= now()) finish(endsAt);
    paint();
    paintDay();
    loop.kick();
  };
  document.addEventListener('visibilitychange', vis);
  const dayT0 = window.setInterval(() => (paintDay(), running && endsAt <= now() && finish(endsAt)), 15_000);
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(paintDay) : null;
  ro?.observe(strip);
  paintPhase();
  paint();
  paintDay();

  // ---- showcase: the demo clock runs by itself; the first press returns to normal time, ready at 25:00 ----
  const leaveDemo = () => {
    if (!demo) return;
    demo = false;
    note.hidden = true;
    log = [];
    done = 0;
    if (key) {
      try {
        const raw = JSON.parse(localStorage.getItem(key) ?? 'null') as { day: string; log: PomodoroSession[]; done: number } | null;
        if (raw && raw.day === dayKey(Date.now())) (log = raw.log ?? []), (done = raw.done ?? 0);
      } catch {}
    }
    stopAuto();
    enter('focus', false);
    paintDay();
  };
  root.addEventListener('pointerdown', leaveDemo, true);
  root.addEventListener('keydown', leaveDemo, true);
  const stopAuto = dtAutoplay(root, opts.autoplay, () => {
    if (demo && !running) start();
  });
  if (demo) {
    demoBase = Date.now();
    demoReal = Date.now();
    start();
  }

  return {
    get phase() {
      return phase;
    },
    get running() {
      return running;
    },
    get remaining() {
      return running ? Math.max(0, endsAt - now()) : left;
    },
    get today() {
      return [...log];
    },
    start,
    pause,
    skip: () => skipB.click(),
    reset: () => enter(phase, false),
    destroy() {
      stopAuto();
      loop.stop();
      ro?.disconnect();
      clearInterval(dayT0);
      document.removeEventListener('visibilitychange', vis);
      void ac?.close();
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
