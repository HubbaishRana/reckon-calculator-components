/*! ROI Calculator · Next.js page · Motionmart · Reckon pack · © 2026 Motionmart. MIT License. */
// Next.js App Router (13.4+). Put RoiCalculator.tsx and roi-calculator.ts in components/reckon/.
// RoiCalculator starts with 'use client', so this page stays a Server Component and needs no changes.
// Pages Router: import it the same way in pages/index.tsx.
import RoiCalculator from '@/components/reckon/RoiCalculator';

export default function Page() {
  return (
    <main>
      <RoiCalculator />
    </main>
  );
}
