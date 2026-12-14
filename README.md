# Reckon: Calculators and timers that do the maths properly: loan, ROI and compound interest calculators, a password generator and a pomodoro timer

[![Reckon demo: Loan Calculator](media/reckon.jpg)](https://motionmart.store/p/reckon/loan-calculator)

Five tools people search for, each computing its numbers exactly and showing them as they change. Loan Calculator works out the monthly payment from the amortisation formula, builds every month of the schedule to the cent, charts principal against interest year by year and shows the months and interest an extra payment saves. ROI Calculator is made for a pricing page: team size, hours saved and the cost of an hour give the first-year saving, the return and the month it pays for itself, on a break-even chart with setup cost and an adoption ramp; the sliders and the formula are options. Compound Interest grows a deposit and a monthly top-up month by month, compounded monthly, quarterly or yearly, splits the curve into what you put in and what interest earned, and marks the year interest overtakes your own money. Password Generator draws characters with crypto.getRandomValues and unbiased picks, shows the exact entropy of its rule and a crack-time estimate that states its assumption, and scrambles each new password into place. Pomodoro Timer runs from timestamps, so a sleeping tab stays right, drains a ring with a bead at its edge and draws today’s sessions on a strip of the day. Currency and locale are options everywhere. Light and dark, keyboard and screen reader ready, reduced motion.

Live demos of every component, with a colour picker: **[motionmart.store/p/reckon](https://motionmart.store/p/reckon)**

Comes in React, Next.js, TypeScript, Vue 3, HTML/CSS/JS, Tailwind CSS, Motion. Zero dependencies. MIT licensed.

## Components

| Component | What it does |
|---|---|
| [Loan Calculator](https://motionmart.store/p/reckon/loan-calculator) | Drag the extra monthly payment and the last years of the loan empty out to outlines while the interest in every remaining year shrinks; the payment rolls to its new value and the months and interest saved are counted from the full schedule. |
| [ROI Calculator](https://motionmart.store/p/reckon/roi-calculator) | Move a slider and the break-even point slides along the cost line, the gain between the two running totals opens or closes, and the first-year saving, return and payback month roll to their new values. |
| [Compound Interest](https://motionmart.store/p/reckon/compound-interest) | Stretch the years and the chart zooms out along the curve instead of redrawing, splitting what you put in from what interest earned and marking the year interest overtakes your own money. |
| [Password Generator](https://motionmart.store/p/reckon/password-generator) | Each new password scrambles into place left to right, digits and symbols tinted to read back easily; the meter fills by the exact entropy of the rule and the crack time says what speed it assumes. |
| [Pomodoro Timer](https://motionmart.store/p/reckon/pomodoro-timer) | A ring drains with a bead riding its edge while the seconds roll; when a phase ends the ring sweeps full again, a cycle dot fills and the session lands on a strip of your day. It runs from timestamps, so a sleeping tab stays right. |

Each one has its own live demo on the store; click its name.

## Use it

Every component is one framework-free core file plus a thin wrapper, so all versions look and move the same.
Pick your framework folder, then the component folder, and copy its files into your project.

| Folder | Setup |
|---|---|
| `react/` React (TypeScript) | Copy both files into your components folder. No packages to install. |
| `next/` Next.js (App Router) | Put both component files in components/. The page imports it from a Server Component. |
| `vue/` Vue 3 | Copy both files into your components folder. No packages to install. |
| `html/` HTML/CSS/JS | Save both files side by side and open index.html. No build step. |
| `tailwind/` Tailwind CSS v4 | Copy the files, and import the .css file once after tailwindcss in your global CSS. |
| `motion/` Motion | Copy the files into one folder, then npm i motion. |

With the shadcn CLI:

```bash
npx shadcn@latest add https://motionmart.store/r/loan-calculator.json
```

## Colour

The default accent is `#72b4bb`. Set `--reckon-accent` (and `--reckon-ink` for text on the accent) on any parent element to recolour it:

```css
.my-app {
  --reckon-accent: #e0614a;
}
```

## License

MIT. Use, change and share it in personal and commercial projects, including client work. Keep the copyright notice.

## More

Reckon is one of the packs on **[Motionmart](https://motionmart.store)**: animated component packs, 3D landing pages, website templates and app UI kits in React, Next.js, Vue, HTML, Tailwind and Motion.
