import { redirect } from 'next/navigation';

/**
 * `/family` is the short name people type and share; the feature itself lives
 * at `/gamification` next to the XP/HP panel it controls. Keeping one page and
 * one API surface avoids the two copies drifting apart.
 */
export default function FamilyRedirectPage() {
  redirect('/gamification#family');
}
