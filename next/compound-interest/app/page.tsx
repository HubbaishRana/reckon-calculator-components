/*! Compound Interest · Next.js page · Motionmart · Reckon pack · © 2026 Motionmart. MIT License. */
// Next.js App Router (13.4+). Put CompoundInterest.tsx and compound-interest.ts in components/reckon/.
// CompoundInterest starts with 'use client', so this page stays a Server Component and needs no changes.
// Pages Router: import it the same way in pages/index.tsx.
import CompoundInterest from '@/components/reckon/CompoundInterest';

export default function Page() {
  return (
    <main>
      <CompoundInterest />
    </main>
  );
}
