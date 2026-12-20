import { num, t } from '../i18n';
import { ChipFox } from './ChipFox';
import React from 'react';
import { chipAudio } from '../game/audio';
import { GamePhase, OutcomeKind, RunSnapshot } from '../game/types';

interface StatusModalProps {
  phase: GamePhase;
  snapshot: RunSnapshot | null;
  currentLevel: number;
  onResume: () => void;
  onRestart: () => void;
  onNextLevel: () => void;
  onOpenShop: () => void;
  onBackToTitle: () => void;
}

export const StatusModal: React.FC<StatusModalProps> = ({
  phase,
  snapshot,
  currentLevel,
  onResume,
  onRestart,
  onNextLevel,
  onOpenShop,
  onBackToTitle,
}) => {
  if (phase !== GamePhase.Paused && phase !== GamePhase.GameOver) {
    return null;
  }

  const isPaused = phase === GamePhase.Paused;
  const isVictory = snapshot?.outcome === OutcomeKind.Victory;
  const isBreakdown = snapshot?.outcome === OutcomeKind.Breakdown;
  const starsEarned = snapshot?.starsEarned ?? 0;
  // Một câu của Chip ở thẻ kết quả (luật P15): không giục, không doạ, không khoe thưởng.
  const chipLine = snapshot
    ? snapshot.isRecord
      ? t(`Kỷ lục mới của bạn ở màn này: ${num(snapshot.score)} điểm!`, `New personal best on this stage: ${num(snapshot.score)}!`)
      : isVictory
        ? t('Giao hết rồi! Cảm ơn bạn đã chạy cùng Chip.', 'All delivered! Thanks for riding with Chip.')
        : isBreakdown
          ? t('Xe hơi mệt rồi. Đi chậm ở khúc đông xe sẽ đỡ va hơn.', 'The van needs a rest. Slowing down in traffic helps.')
          : t('Chưa kịp lần này cũng không sao, đường quen rồi sẽ nhanh hơn.', 'Not this time, and that is fine. Routes get faster once you know them.')
    : '';

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-heading"
    >
      <div className="pointer-events-auto arcade-panel rounded-3xl p-5 sm:p-6 w-full max-w-md flex flex-col gap-4">
        {isPaused ? (
          <>
            <div className="arcade-pill-brown rounded-2xl px-4 py-3 text-center">
              <div className="text-xs font-extrabold text-[#ffee1f] tracking-wide">
                {t(`Màn ${currentLevel} đang tạm dừng`, `Stage ${currentLevel} paused`)}
              </div>
              <h2
                id="modal-heading"
                className="arcade-stroke text-white text-2xl sm:text-3xl mt-0.5 leading-tight"
              >
                {t('Nghỉ chút, xem luật', 'Break time & rules')}
              </h2>
            </div>

            <div className="bg-[#fffdf5] border-[2.5px] border-[#1d1205] rounded-2xl p-3.5 text-xs font-semibold text-slate-800 flex flex-col gap-2">
              <div>
                <strong className="font-display text-sm text-[#2b1b08]">
                  {t('1. Lái xe và còi:', '1. Driving & horn:')}
                </strong>{' '}
                <strong>W / ↑</strong> {t('chạy', 'drive')} · <strong>S / ↓</strong> {t('phanh (không lùi)', 'brake (no reverse)')} ·{' '}
                <strong>A / ← D / →</strong> {t('rẽ', 'turn')} · <strong>Q</strong> {t('còi làm xe máy chậm lại', 'horn calms scooters')}
              </div>
              <div>
                <strong className="font-display text-sm text-[#784812]">
                  {t('2. Làn phải, dốc nhảy, trạm dừng:', '2. Right lane, ramps & stops:')}
                </strong>{' '}
                {t('Đi bên phải, dùng dốc nhảy qua cầu đang nâng, ghé trạm cà phê hoặc sửa xe.', 'Keep right, use jump ramps over raised bridges, and visit coffee or repair stops.')}
              </div>
              <div>
                <strong className="font-display text-sm text-[#146c1c]">
                  {t('3. Giao hàng [Cách]:', '3. Parcels [Space]:')}
                </strong>{' '}
                {t('Thả trúng vòng vàng ở giữa để nhân đôi điểm, giao đồ nóng thật nhanh, phanh hẳn khi giao thùng lớn.', 'Hit the gold bullseye for a 2× combo, deliver hot food fast, and brake fully for large crates.')}
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  chipAudio.playUiClick();
                  onResume();
                }}
                className="arcade-btn-gold w-full py-3 px-5 rounded-2xl cursor-pointer whitespace-nowrap"
              >
                <span className="arcade-stroke text-white text-lg sm:text-xl">
                  {t('CHẠY TIẾP', 'RESUME')}
                </span>
              </button>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    chipAudio.playUiClick();
                    onOpenShop();
                  }}
                  className="arcade-btn-green py-2.5 px-4 rounded-2xl cursor-pointer whitespace-nowrap"
                >
                  <span className="arcade-stroke-sm text-white text-sm sm:text-base">
                    {t('GARA', 'GARAGE')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    chipAudio.playUiClick();
                    onRestart();
                  }}
                  className="arcade-btn-cream py-2.5 px-4 rounded-2xl cursor-pointer whitespace-nowrap"
                >
                  <span className="arcade-stroke-sm text-white text-sm sm:text-base">
                    {t('CHƠI LẠI MÀN', 'RESTART')}
                  </span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  chipAudio.playUiClick();
                  onBackToTitle();
                }}
                className="arcade-btn-cream w-full py-2.5 px-5 rounded-2xl cursor-pointer whitespace-nowrap"
              >
                <span className="arcade-stroke-sm text-white text-base sm:text-lg">
                  {t('MÀN CHỜ', 'TITLE SCREEN')}
                </span>
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="arcade-pill-brown rounded-2xl px-4 py-3 text-center">
              <div className="text-xs font-extrabold text-[#ffee1f] tracking-wide">
                {t('Màn', 'Stage')} {snapshot?.level ?? currentLevel} ·{' '}
                {snapshot?.districtName ?? t('Khu đảo', 'Island Quarter')}
              </div>
              <h2
                id="modal-heading"
                className="arcade-stroke text-white text-2xl sm:text-3xl mt-0.5 leading-tight"
              >
                {isVictory
                  ? t('GIAO HẾT HÀNG RỒI!', 'ALL PARCELS DELIVERED!')
                  : isBreakdown
                    ? t('XE CẦN SỬA!', 'VAN NEEDS REPAIRS!')
                    : t('HẾT GIỜ GIAO HÀNG!', 'SHIFT TIME UP!')}
              </h2>
              {chipLine && (
                <div className="mt-2 flex items-center gap-2 text-left bg-[#2b1b08]/70 rounded-xl px-2 py-1.5">
                  <ChipFox pose={isVictory || snapshot?.isRecord ? 'cheer' : 'think'} className="w-11 h-11 shrink-0" />
                  <p className="text-sm font-bold text-[#fff6de] leading-snug">{chipLine}</p>
                </div>
              )}
              {/* 3 Golden Mastery Stars */}
              <div
                className="flex items-center justify-center gap-2 mt-2"
                aria-label={t(`Được ${starsEarned}/3 sao`, `${starsEarned} of 3 mastery stars earned`)}
              >
                {[1, 2, 3].map((st) => (
                  <svg
                    key={st}
                    viewBox="0 0 36 36"
                    className="w-8 h-8 drop-shadow-sm"
                    aria-hidden="true"
                  >
                    <path
                      d="M18 3l4.6 8.9 9.8 1.6-7 7.1 1.6 9.8L18 25.9 9 30.4l1.6-9.8-7-7.1 9.8-1.6L18 3z"
                      fill={st <= starsEarned ? '#ffe524' : '#2b1b08'}
                      stroke="#140c04"
                      strokeWidth="2.6"
                      strokeLinejoin="round"
                    />
                  </svg>
                ))}
              </div>
            </div>

            {/* 3 Reference-1 Espresso Mastery / Progress Stat Tiles */}
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="arcade-pill-brown rounded-2xl p-2.5">
                <div className="text-[11px] font-extrabold text-[#ffee1f]">
                  {isVictory ? t('Còn lại', 'Time Left') : t('Đã giao', 'Deliveries')}
                </div>
                <div className="arcade-stroke-sm text-white text-xl mt-0.5">
                  {isVictory
                    ? `${snapshot?.timeRemainingSec ?? 0}s`
                    : `${snapshot?.deliveredCount ?? 0}/${snapshot?.totalStops ?? 0}`}
                </div>
              </div>

              <div className="arcade-pill-brown rounded-2xl p-2.5">
                <div className="text-[11px] font-extrabold text-[#ffee1f]">
                  {t('Điểm', 'Score')}
                </div>
                <div className="arcade-stroke-sm text-[#ffe524] text-xl mt-0.5">
                  {num(snapshot?.score ?? 0)}
                </div>
              </div>

              <div className="arcade-pill-brown rounded-2xl p-2.5">
                <div className="text-[11px] font-extrabold text-[#6bf25c]">
                  {t('Tem nhận', 'Stamps')}
                </div>
                <div className="arcade-stroke-sm text-[#ffe524] text-xl mt-0.5">
                  +{snapshot?.stampsEarned ?? 0}
                </div>
              </div>
            </div>

            <div className="text-center text-xs font-extrabold text-[#382307] -mt-1">
              {t('Luật giao thông:', 'Traffic record:')}{' '}
              {(snapshot?.ticketsCount ?? 0) === 0 ? (
                <span className="text-[#146c1c]">{t('Lái chuẩn, không vé phạt', 'Clean driving, no tickets')}</span>
              ) : (
                <span className="text-[#d90429]">
                  {t(`${snapshot?.ticketsCount} vé phạt`, `${snapshot?.ticketsCount} ${snapshot?.ticketsCount === 1 ? 'ticket' : 'tickets'}`)}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-2.5">
              {isVictory ? (
                <>
                  <button
                    type="button"
                    data-start="true"
                    onClick={() => {
                      chipAudio.playUiClick();
                      onNextLevel();
                    }}
                    className="arcade-btn-gold w-full py-3.5 px-5 rounded-2xl cursor-pointer whitespace-nowrap"
                  >
                    <span className="arcade-stroke text-white text-lg sm:text-xl">
                      {t(`MÀN TIẾP (MÀN ${(snapshot?.level ?? currentLevel) + 1})`, `NEXT STAGE (${(snapshot?.level ?? currentLevel) + 1})`)}
                    </span>
                  </button>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        chipAudio.playUiClick();
                        onOpenShop();
                      }}
                      className="arcade-btn-green py-2.5 px-4 rounded-2xl cursor-pointer whitespace-nowrap"
                    >
                      <span className="arcade-stroke-sm text-white text-sm sm:text-base">
                        {t('GARA', 'GARAGE')}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        chipAudio.playUiClick();
                        onBackToTitle();
                      }}
                      className="arcade-btn-cream py-2.5 px-4 rounded-2xl cursor-pointer whitespace-nowrap"
                    >
                      <span className="arcade-stroke-sm text-white text-sm sm:text-base">
                        {t('MÀN CHỜ', 'TITLE SCREEN')}
                      </span>
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    data-start="true"
                    onClick={() => {
                      chipAudio.playUiClick();
                      onRestart();
                    }}
                    className="arcade-btn-gold w-full py-3.5 px-5 rounded-2xl cursor-pointer whitespace-nowrap"
                  >
                    <span className="arcade-stroke text-white text-lg sm:text-xl">
                      {t('CHƠI LẠI', 'TRY AGAIN')}
                    </span>
                  </button>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        chipAudio.playUiClick();
                        onOpenShop();
                      }}
                      className="arcade-btn-green py-2.5 px-4 rounded-2xl cursor-pointer whitespace-nowrap"
                    >
                      <span className="arcade-stroke-sm text-white text-sm sm:text-base">
                        {t('GARA', 'GARAGE')}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        chipAudio.playUiClick();
                        onBackToTitle();
                      }}
                      className="arcade-btn-cream py-2.5 px-4 rounded-2xl cursor-pointer whitespace-nowrap"
                    >
                      <span className="arcade-stroke-sm text-white text-sm sm:text-base">
                        {t('MÀN CHỜ', 'TITLE SCREEN')}
                      </span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
