/*! Loan Calculator · Next.js page · Motionmart · Reckon pack · © 2026 Motionmart. MIT License. */
// Next.js App Router (13.4+). Put LoanCalculator.tsx and loan-calculator.ts in components/reckon/.
// LoanCalculator starts with 'use client', so this page stays a Server Component and needs no changes.
// Pages Router: import it the same way in pages/index.tsx.
import LoanCalculator from '@/components/reckon/LoanCalculator';

export default function Page() {
  return (
    <main>
      <LoanCalculator />
    </main>
  );
}
