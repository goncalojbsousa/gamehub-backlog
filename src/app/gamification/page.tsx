import GamificationView from './gamification-view';

export const metadata = {
  title: 'Cấp độ, XP & huy hiệu — Game9K',
  description:
    'Cấp độ, XP, chuỗi ngày và huy hiệu của bạn trên Game9K. Chỉ so với chính mình; khách cũng xem được.',
};

/** Prebuilt; level, badges and the XP ledger load in the browser, side by side. */
export default function GamificationPage() {
  return <GamificationView />;
}
