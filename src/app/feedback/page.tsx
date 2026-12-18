import { FeedbackView } from './feedback-view';

export const metadata = {
    title: 'Góp ý | Game9K',
    description: 'Bạn thích điều gì, chỗ nào chưa ổn, muốn có thêm gì? Gửi góp ý cho đội Game9K, không cần tài khoản.',
    alternates: { canonical: '/feedback' },
};

/** `/feedback`: one-way Góp ý to the Game9K team. Static; the form is the only client part. */
export default function Page() {
    return <FeedbackView />;
}
