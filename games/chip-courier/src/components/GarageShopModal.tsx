import React, { useState } from 'react';
import { chipAudio } from '../game/audio';
import { TOPPER_SPECS, VEHICLE_SPECS } from '../game/progression';
import { PlayerProgression, TopperId, VehicleId } from '../game/types';
import { num, t } from '../i18n';
import { StampIcon } from './StampIcon';

interface GarageShopModalProps {
  open: boolean;
  progression: PlayerProgression;
  onSelectOrBuyVehicle: (id: VehicleId) => void;
  onSelectOrBuyTopper: (id: TopperId) => void;
  onClose: () => void;
}

type ShopTab = 'fleet' | 'toppers';

/**
 * Gara của Chip: đổi tem giao hàng (kiếm được khi giao hàng, làm nhiệm vụ) lấy xe và đồ
 * trang trí. Giá cố định, biết trước; không có vòng quay hay phần thưởng may rủi.
 */
export const GarageShopModal: React.FC<GarageShopModalProps> = ({
  open,
  progression,
  onSelectOrBuyVehicle,
  onSelectOrBuyTopper,
  onClose,
}) => {
  const [tab, setTab] = useState<ShopTab>('fleet');

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-3 sm:p-4 bg-black/45 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="garage-shop-heading"
    >
      <div className="pointer-events-auto arcade-panel rounded-3xl p-4 sm:p-6 w-full max-w-[560px] my-auto flex flex-col gap-3.5">
        {/* Tiêu đề và số tem đang có */}
        <div className="arcade-pill-brown rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-extrabold text-[#ffee1f] tracking-wide">
              {t('Đổi tem lấy xe và đồ trang trí', 'Trade stamps for vans and toppers')}
            </div>
            <h2
              id="garage-shop-heading"
              className="arcade-stroke text-white text-2xl sm:text-3xl leading-tight"
            >
              {t('GARA CỦA CHIP', "CHIP'S GARAGE")}
            </h2>
          </div>

          <div className="bg-[#2b1b08] border-2 border-[#140c04] rounded-full px-3 py-1 flex items-center gap-1.5">
            <StampIcon className="w-4 h-5" />
            <span
              className="arcade-stroke-sm text-[#ffe524] text-base leading-none"
              aria-label={t(`${num(progression.stamps)} tem giao hàng`, `${num(progression.stamps)} delivery stamps`)}
            >
              {num(progression.stamps)}
            </span>
          </div>
        </div>

        <div
          className="grid grid-cols-2 gap-2"
          role="tablist"
          aria-label={t('Mục trong gara', 'Garage sections')}
        >
          {(
            [
              { id: 'fleet', label: t('XE GIAO HÀNG', 'VANS') },
              { id: 'toppers', label: t('ĐỒ TRÊN NÓC', 'ROOF TOPPERS') },
            ] as { id: ShopTab; label: string }[]
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  chipAudio.playUiClick();
                  setTab(item.id);
                }}
                className={`${
                  active ? 'arcade-btn-gold' : 'arcade-pill-brown'
                } min-h-11 py-2 px-2 rounded-xl cursor-pointer text-center relative`}
              >
                <span className="arcade-stroke-sm text-white text-sm">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Unlockable Fleet Vehicles */}
        {tab === 'fleet' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(Object.values(VEHICLE_SPECS) as (typeof VEHICLE_SPECS)[VehicleId][]).map(
              (v) => {
                const owned = progression.unlockedVehicles.includes(v.id);
                const equipped = progression.selectedVehicle === v.id;
                const canAfford = progression.stamps >= v.costStamps;

                return (
                  <div
                    key={v.id}
                    className="arcade-pill-brown rounded-2xl p-3 flex flex-col justify-between gap-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="arcade-stroke-sm text-white text-base leading-snug">
                          {v.name}
                        </div>
                        <div className="text-sm font-bold text-[#ffe8a3] mt-0.5">
                          {v.tagline}
                        </div>
                      </div>
                      <span
                        className="w-5 h-5 rounded-lg border-2 border-[#140c04] shrink-0 mt-0.5"
                        style={{ backgroundColor: v.accentHex }}
                        aria-hidden="true"
                      />
                    </div>

                    <button
                      type="button"
                      disabled={!owned && !canAfford}
                      onClick={() => {
                        chipAudio.playUiClick();
                        onSelectOrBuyVehicle(v.id);
                      }}
                      className={`${
                        equipped
                          ? 'arcade-btn-green'
                          : owned
                            ? 'arcade-btn-cream'
                            : canAfford
                              ? 'arcade-btn-gold'
                              : 'bg-stone-700 border-2 border-[#140c04] opacity-60 cursor-not-allowed'
                      } w-full min-h-11 py-2 px-3 rounded-xl cursor-pointer text-center`}
                    >
                      <span className="arcade-stroke-sm text-white text-sm">
                        {equipped
                          ? t('ĐANG DÙNG', 'EQUIPPED')
                          : owned
                            ? t('DÙNG XE NÀY', 'USE THIS VAN')
                            : t(`ĐỔI · ${num(v.costStamps)} TEM`, `UNLOCK · ${num(v.costStamps)} STAMPS`)}
                      </span>
                    </button>
                  </div>
                );
              },
            )}
          </div>
        )}

        {/* Tab 2: 3D Roof Toppers */}
        {tab === 'toppers' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(Object.values(TOPPER_SPECS) as (typeof TOPPER_SPECS)[TopperId][]).map(
              (tp) => {
                const owned = progression.unlockedToppers.includes(tp.id);
                const equipped = progression.selectedTopper === tp.id;
                const canAfford = progression.stamps >= tp.costStamps;

                return (
                  <div
                    key={tp.id}
                    className="arcade-pill-brown rounded-2xl p-3 flex flex-col justify-between gap-2.5"
                  >
                    <div>
                      <div className="arcade-stroke-sm text-white text-base leading-snug">
                        {tp.name}
                      </div>
                      <div className="text-sm font-bold text-[#ffe8a3] mt-0.5">
                        {tp.tagline}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!owned && !canAfford}
                      onClick={() => {
                        chipAudio.playUiClick();
                        onSelectOrBuyTopper(tp.id);
                      }}
                      className={`${
                        equipped
                          ? 'arcade-btn-green'
                          : owned
                            ? 'arcade-btn-cream'
                            : canAfford
                              ? 'arcade-btn-gold'
                              : 'bg-stone-700 border-2 border-[#140c04] opacity-60 cursor-not-allowed'
                      } w-full min-h-11 py-2 px-3 rounded-xl cursor-pointer text-center`}
                    >
                      <span className="arcade-stroke-sm text-white text-sm">
                        {equipped
                          ? t('ĐANG DÙNG', 'EQUIPPED')
                          : owned
                            ? t('GẮN LÊN NÓC', 'USE TOPPER')
                            : t(`ĐỔI · ${num(tp.costStamps)} TEM`, `UNLOCK · ${num(tp.costStamps)} STAMPS`)}
                      </span>
                    </button>
                  </div>
                );
              },
            )}
          </div>
        )}

        {/* Resume Route CTA */}
        <button
          type="button"
          onClick={() => {
            chipAudio.playUiClick();
            onClose();
          }}
          className="arcade-btn-cream w-full py-3 px-5 rounded-2xl cursor-pointer"
        >
          <span className="arcade-stroke text-white text-lg">
            {t('QUAY LẠI GIAO HÀNG', 'BACK TO DELIVERIES')}
          </span>
        </button>
      </div>
    </div>
  );
};
