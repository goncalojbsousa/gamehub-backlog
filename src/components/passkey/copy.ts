/** Wording of passkeys: sign-in page, settings and the one-time card (docs/nghiep-vu/116-dang-nhap-passkey.md). Vietnamese and English are here; the other ten languages are in copy-locales/, loaded when chosen. */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';

const vi = {
    signIn: 'Đăng nhập bằng passkey',
    signInHint: 'Dành cho người lớn đã thêm passkey trong Cài đặt.',
    title: 'Passkey',
    intro: 'Đăng nhập bằng cách mở khoá máy: vân tay, khuôn mặt hoặc mã PIN. Vân tay và khuôn mặt không bao giờ rời khỏi máy của bạn; Game9K không nhận và không lưu.',
    add: 'Thêm passkey cho máy này',
    adding: 'Đang chờ máy của bạn…',
    added: 'Đã thêm passkey. Lần sau bạn chọn “Đăng nhập bằng passkey”.',
    empty: 'Bạn chưa có passkey nào.',
    lost: 'Mất máy? Đăng nhập bằng cách bạn dùng lúc đầu (ví dụ Google), rồi gỡ passkey của máy đó ở đây.',
    remove: 'Gỡ',
    removeAsk: 'Gỡ passkey này? Máy đó sẽ không đăng nhập bằng passkey được nữa.',
    removeYes: 'Gỡ passkey',
    cancel: 'Thôi',
    removed: 'Đã gỡ passkey. Bạn có thể xoá nốt nó trong trình quản lý mật khẩu của máy.',
    addedOn: 'Thêm ngày {date}',
    usedOn: 'Dùng lần cuối {date}',
    synced: 'Có đồng bộ giữa các máy của bạn',
    otherDevice: 'Thiết bị khác',
    recentText: 'Để thêm passkey, hãy xác nhận đây là bạn: đăng nhập lại trong vòng 10 phút trước khi thêm.',
    recentPasskey: 'Xác nhận bằng passkey',
    recentAgain: 'Đăng xuất và đăng nhập lại',
    needsBirthYear: 'Khai năm sinh trước, rồi bạn thêm được passkey.',
    tooMany: 'Tài khoản đã có 10 passkey. Gỡ bớt một cái rồi thêm.',
    exists: 'Máy này đã có passkey cho tài khoản của bạn.',
    unsupported: 'Trình duyệt này chưa dùng được passkey. Hãy mở game9k.com bằng Safari hoặc Chrome.',
    cancelled: 'Chưa xong: bạn đã đóng bảng hỏi, hoặc máy này chưa có passkey.',
    signInFailed: 'Không đăng nhập được bằng passkey này. Hãy thử lại hoặc chọn cách khác.',
    failed: 'Chưa làm được. Hãy thử lại.',
    inviteTitle: 'Lần sau vào nhanh hơn?',
    inviteText: 'Thêm passkey để đăng nhập bằng cách mở khoá máy, không cần mật khẩu.',
    inviteYes: 'Thêm passkey',
    inviteNo: 'Để sau',
};

const en: typeof vi = {
    signIn: 'Sign in with a passkey',
    signInHint: 'For adults who have added a passkey in Settings.',
    title: 'Passkeys',
    intro: 'Sign in by unlocking your device: fingerprint, face or PIN. Your fingerprint and face never leave your device; Game9K does not receive or store them.',
    add: 'Add a passkey for this device',
    adding: 'Waiting for your device…',
    added: 'Passkey added. Next time, choose “Sign in with a passkey”.',
    empty: 'You have no passkeys yet.',
    lost: 'Lost a device? Sign in the way you did at first (Google, for example), then remove that device’s passkey here.',
    remove: 'Remove',
    removeAsk: 'Remove this passkey? That device will no longer be able to sign in with it.',
    removeYes: 'Remove passkey',
    cancel: 'Cancel',
    removed: 'Passkey removed. You can also delete it from your device’s password manager.',
    addedOn: 'Added {date}',
    usedOn: 'Last used {date}',
    synced: 'Synced across your devices',
    otherDevice: 'Other device',
    recentText: 'To add a passkey, confirm it is you: sign in again no more than 10 minutes before adding it.',
    recentPasskey: 'Confirm with a passkey',
    recentAgain: 'Sign out and sign in again',
    needsBirthYear: 'Give your birth year first, then you can add a passkey.',
    tooMany: 'This account already has 10 passkeys. Remove one to add another.',
    exists: 'This device already has a passkey for your account.',
    unsupported: 'This browser cannot use passkeys yet. Open game9k.com in Safari or Chrome.',
    cancelled: 'Not finished: the prompt was closed, or this device has no passkey yet.',
    signInFailed: 'Could not sign in with this passkey. Try again or choose another way.',
    failed: 'That did not work. Please try again.',
    inviteTitle: 'Sign in faster next time?',
    inviteText: 'Add a passkey to sign in by unlocking your device, with no password.',
    inviteYes: 'Add a passkey',
    inviteNo: 'Later',
};

export type PasskeyCopy = typeof vi;

const loaders: CopyLoaders<PasskeyCopy> = {
    zh: () => import('./copy-locales/zh'),
    es: () => import('./copy-locales/es'),
    hi: () => import('./copy-locales/hi'),
    ar: () => import('./copy-locales/ar'),
    fr: () => import('./copy-locales/fr'),
    pt: () => import('./copy-locales/pt'),
    ru: () => import('./copy-locales/ru'),
    ja: () => import('./copy-locales/ja'),
    ko: () => import('./copy-locales/ko'),
    it: () => import('./copy-locales/it'),
};

export function usePasskeyCopy() {
    const { locale } = useLanguage();
    return usePageCopy(locale, vi, en, loaders);
}
