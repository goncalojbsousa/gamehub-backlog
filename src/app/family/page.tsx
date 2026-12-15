import { redirect } from 'next/navigation';

/**
 * `/family` is the short name people typed and shared for the old family
 * corner. That feature moved into friend groups (spec C3), so the old link
 * now lands on `/friends`.
 */
export default function FamilyRedirectPage() {
  redirect('/friends');
}
