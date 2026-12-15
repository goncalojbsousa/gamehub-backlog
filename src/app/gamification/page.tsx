import GamificationView from './gamification-view';
import { inviteFromSearch } from '@/src/lib/gamification/inviteLink';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { buildMePayload } from '@/src/lib/gamification/mePayload';
import { buildLinksPayload } from '@/src/lib/gamification/linksPayload';

export const metadata = {
  title: 'Cấp độ, XP & huy hiệu — Game9K',
  description:
    'Cấp độ, XP, chuỗi ngày và huy hiệu của bạn trên Game9K. Chỉ so với chính mình; khách cũng xem được.',
};

interface GamificationPageProps {
  searchParams: Promise<{ invite?: string }>;
}

export default async function GamificationPage({ searchParams }: GamificationPageProps) {
  // A QR invite link is `/gamification?invite=XXXX-XXXX`. Resolve it on the
  // server so the code is already in the input on first paint and the client
  // never reads `window.location` during render.
  const params = await searchParams;
  const rawInvite = typeof params?.invite === 'string' ? `?invite=${encodeURIComponent(params.invite)}` : '';
  const initialInvite = inviteFromSearch(rawInvite);

  // The XP/HP snapshot and the family corner are plain DB reads: run them
  // here, during SSR, so the signed-in visitor's FIRST paint already carries
  // the data. What disappears is the post-hydration wait on two API lambdas
  // (cold starts) before anything but a spinner appears; the client keeps
  // re-validating on its 60 s poll. Signed-out visitors get the gate, as before.
  const userId = await getUserId();
  const [initialMe, initialLinks] = userId
    ? await Promise.all([buildMePayload(userId), buildLinksPayload(userId)])
    : [null, null];

  return (
    <GamificationView
      initialInvite={initialInvite ?? undefined}
      initialMe={initialMe}
      initialLinks={initialLinks}
    />
  );
}
