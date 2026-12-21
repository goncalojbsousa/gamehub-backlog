/**
 * Báo lượt chơi cho trang Game9K qua public/g/g9k.js (nạp trong index.html, cùng site).
 * Mỗi lượt là một lần chạy một màn: round_start khi bắt đầu, round_end đúng một lần khi
 * xong màn (kèm điểm, số nguyên, càng cao càng tốt). Bỏ dở giữa chừng (chơi lại, về màn
 * chờ) thì kết thúc lượt không kèm điểm. Bản xem thử ?demo=1 không báo gì.
 */
type G9KApi = {
  roundStart: () => void;
  roundEnd: (score?: number) => void;
  ready: () => void;
  loading: (pct: number) => void;
};

declare global {
  interface Window {
    G9K?: G9KApi;
  }
}

const DEMO =
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('demo') === '1';
let playing = false;

function api(): G9KApi | undefined {
  return DEMO || typeof window === 'undefined' ? undefined : window.G9K;
}

export function sdkReady(): void {
  api()?.ready();
}

/** Bắt đầu lượt mới; lượt cũ còn mở (bấm chơi lại giữa chừng) được đóng không kèm điểm. */
export function sdkRoundStart(): void {
  if (playing) sdkRoundAbandon();
  playing = true;
  api()?.roundStart();
}

/** Xong màn (thắng, hết giờ hoặc hỏng xe): gửi điểm của màn. */
export function sdkRoundEnd(score: number): void {
  if (!playing) return;
  playing = false;
  api()?.roundEnd(Math.max(0, Math.round(score)));
}

/** Bỏ dở lượt: không có điểm, để không thành kỷ lục. */
export function sdkRoundAbandon(): void {
  if (!playing) return;
  playing = false;
  api()?.roundEnd();
}

export function sdkPlaying(): boolean {
  return playing;
}
