/*! Password Generator · Next.js page · Motionmart · Reckon pack · © 2026 Motionmart. MIT License. */
// Next.js App Router (13.4+). Put PasswordGenerator.tsx and password-generator.ts in components/reckon/.
// PasswordGenerator starts with 'use client', so this page stays a Server Component and needs no changes.
// Pages Router: import it the same way in pages/index.tsx.
import PasswordGenerator from '@/components/reckon/PasswordGenerator';

export default function Page() {
  return (
    <main>
      <PasswordGenerator />
    </main>
  );
}
