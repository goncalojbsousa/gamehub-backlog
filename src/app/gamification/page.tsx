import GamificationView from './gamification-view';
import { inviteFromSearch } from '@/src/lib/gamification/inviteLink';

export const metadata = {
  title: 'XP/HP & Gia đình — Game9K',
  description:
    'XP và HP được tính trên máy chủ từ các sự kiện đã kiểm chứng: bắt đầu, hoàn thành, đánh giá và chơi game tư duy. Góc gia đình tuỳ chọn cho phụ huynh và người chơi từ 13 tuổi.',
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
  return <GamificationView initialInvite={initialInvite ?? undefined} />;
}
