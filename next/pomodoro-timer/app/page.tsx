/*! Pomodoro Timer · Next.js page · Motionmart · Reckon pack · © 2026 Motionmart. MIT License. */
// Next.js App Router (13.4+). Put PomodoroTimer.tsx and pomodoro-timer.ts in components/reckon/.
// PomodoroTimer starts with 'use client', so this page stays a Server Component and needs no changes.
// Pages Router: import it the same way in pages/index.tsx.
import PomodoroTimer from '@/components/reckon/PomodoroTimer';

export default function Page() {
  return (
    <main>
      <PomodoroTimer />
    </main>
  );
}
