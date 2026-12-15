import GamificationView from './gamification-view';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { buildMePayload } from '@/src/lib/gamification/mePayload';

export const metadata = {
  title: 'Cấp độ, XP & huy hiệu — Game9K',
  description:
    'Cấp độ, XP, chuỗi ngày và huy hiệu của bạn trên Game9K. Chỉ so với chính mình; khách cũng xem được.',
};

export default async function GamificationPage() {
  // The XP/HP snapshot is a plain DB read: run it here, during SSR, so the
  // signed-in visitor's FIRST paint already carries the data. What disappears
  // is the post-hydration wait on the API lambda (cold start) before anything
  // but a spinner appears; the client keeps re-validating on its 60 s poll.
  // Signed-out visitors get the gate, as before.
  const userId = await getUserId();
  const initialMe = userId ? await buildMePayload(userId) : null;

  return <GamificationView initialMe={initialMe} />;
}
