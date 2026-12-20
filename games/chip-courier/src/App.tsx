/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { t } from './i18n';
import { useCallback, useEffect, useRef, useState } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { GameHud, MinimapSnapshot } from './components/GameHud';
import { GarageShopModal } from './components/GarageShopModal';
import { QuestsRulesModal } from './components/QuestsRulesModal';
import { StatusModal } from './components/StatusModal';
import { TitleOverlay } from './components/TitleOverlay';
import { chipAudio } from './game/audio';
import { sdkReady, sdkRoundAbandon, sdkRoundEnd, sdkRoundStart } from './sdk';
import { getLevelConfig } from './game/proceduralCity';
import {
  VEHICLE_SPECS,
  claimQuest,
  incrementQuestProgress,
  loadProgression,
  purchaseOrSelectTopper,
  purchaseOrSelectVehicle,
  saveProgression,
} from './game/progression';
import {
  GamePhase,
  HudState,
  OutcomeKind,
  ParcelKind,
  PlayerProgression,
  QuestKind,
  RunSnapshot,
  TopperId,
  VehicleId,
} from './game/types';

function readInitialPhase(): GamePhase {
  if (typeof window === 'undefined') return GamePhase.Title;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1' ? GamePhase.Playing : GamePhase.Title;
}

function readInitialLevel(): number {
  if (typeof window === 'undefined') return 1;
  const params = new URLSearchParams(window.location.search);
  const parsed = Number(params.get('level'));
  return Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : 1;
}

const BEST_KEY = 'g9k_chip_courier_best_v1';

/** Kỷ lục trên máy này theo màn; true khi điểm vượt kỷ lục cũ (lượt đầu của màn không tính). */
function recordBest(level: number, score: number): boolean {
  try {
    const raw = window.localStorage.getItem(BEST_KEY);
    const best: Record<string, number> = raw ? JSON.parse(raw) : {};
    const prev = typeof best[level] === 'number' ? best[level] : null;
    if (prev === null || score > prev) {
      best[level] = score;
      window.localStorage.setItem(BEST_KEY, JSON.stringify(best));
    }
    return prev !== null && score > prev && score > 0;
  } catch {
    return false;
  }
}

export default function App() {
  const [phase, setPhase] = useState<GamePhase>(readInitialPhase);
  const [activeLevel, setActiveLevel] = useState<number>(readInitialLevel);
  const [progression, setProgression] =
    useState<PlayerProgression>(loadProgression);
  const [highestUnlockedLevel, setHighestUnlockedLevel] = useState<number>(() => {
    const savedProg = loadProgression();
    const maxStarLvl = Object.keys(savedProg.districtStars).reduce(
      (acc, k) => Math.max(acc, Number(k) + 1),
      1,
    );
    return Math.max(1, readInitialLevel(), maxStarLvl);
  });
  const [runNonce, setRunNonce] = useState<number>(0);
  const [bestScore, setBestScore] = useState<number>(0);
  const [muted, setMuted] = useState<boolean>(false);
  const [snapshot, setSnapshot] = useState<RunSnapshot | null>(null);
  const [shopOpen, setShopOpen] = useState<boolean>(false);
  const [questsOpen, setQuestsOpen] = useState<boolean>(false);

  const minimapRef = useRef<MinimapSnapshot>({
    city: null,
    truckX: 0,
    truckZ: 0,
    truckYaw: Math.PI / 2,
    activeStopIndex: 1,
  });

  // Persist progression whenever wallet stamps, quests, stars, or cosmetics update
  useEffect(() => {
    saveProgression(progression);
  }, [progression]);

  const initialCfg = getLevelConfig(activeLevel);
  const initialVehSpec =
    VEHICLE_SPECS[progression.selectedVehicle] ??
    VEHICLE_SPECS[VehicleId.ClassicVan];

  const [hud, setHud] = useState<HudState>({
    level: initialCfg.level,
    districtName: initialCfg.districtName,
    atmosphere: initialCfg.atmosphere,
    deliveredCount: 0,
    totalStops: initialCfg.stopCount,
    timeRemainingSec: initialCfg.timeLimitSec,
    score: 0,
    stamps: progression.stamps,
    bestScore: 0,
    combo: 0,
    comboTimer: 0,
    isFever: false,
    health: initialVehSpec.maxHealth,
    maxHealth: initialVehSpec.maxHealth,
    hasBumperShield: progression.nextFreeShield,
    greenWaveTimer: 0,
    nextStopIndex: 1,
    nextCustomerName: 'Maya',
    nextParcelLabel: t('Hộp trà xanh', 'Matcha Pocket Tin'),
    nextParcelKind: ParcelKind.Small,
    nextVipRole: 'none',
    thermalPct: 0,
    fragileIntact: true,
    nextStopAppearance: null,
    distanceToStopMeters: 24,
    bearingToStopRad: 0,
    canExpressToss: false,
    canBullseyeToss: false,
    needsBrakeForLarge: false,
    isWrongWay: false,
    wrongWayProgress: 0,
    ticketsCount: 0,
    boostReady: true,
    boostCharge: 1,
    isBoosting: false,
    isDrifting: false,
    speedKmh: 0,
    bannerEvent: null,
    countdownStage: null,
    rocketStartStatus: 'idle',
    demoActive: false,
    demoRemainingSec: 0,
  });

  // Pause simulation cleanly while Garage Shop or Quests modal is open
  const effectiveCanvasPhase =
    (shopOpen || questsOpen) && phase === GamePhase.Playing
      ? GamePhase.Paused
      : phase;

  // Game9K: màn chờ đã dùng được sau khung hình đầu tiên.
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(sdkReady));
    return () => cancelAnimationFrame(id);
  }, []);

  // Chuyển tab hay khoá máy giữa lượt: tự tạm dừng, quay lại thấy màn tạm dừng.
  useEffect(() => {
    const onHide = () => {
      if (document.hidden && phase === GamePhase.Playing) {
        chipAudio.setMusicPlaying(false);
        setPhase(GamePhase.Paused);
      }
    };
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, [phase]);

  // Mirror state machine to document.body.dataset.state & sync background music loop
  useEffect(() => {
    document.body.dataset.state = effectiveCanvasPhase;
    chipAudio.setMusicPlaying(effectiveCanvasPhase === GamePhase.Playing);
  }, [effectiveCanvasPhase]);

  const startPlaying = useCallback((targetLevel?: number) => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setShopOpen(false);
    setQuestsOpen(false);
    document.body.dataset.state = GamePhase.Playing;
    if (targetLevel !== undefined) {
      setActiveLevel(targetLevel);
    }
    setSnapshot(null);
    setRunNonce((n) => n + 1);
    setPhase(GamePhase.Playing);
    sdkRoundStart();
    chipAudio.playStartChime();
    chipAudio.setMusicPlaying(true);
    const canvas = document.querySelector('canvas');
    if (canvas instanceof HTMLElement) {
      canvas.focus();
    }
  }, []);

  const handleRestart = useCallback(() => {
    startPlaying(activeLevel);
  }, [activeLevel, startPlaying]);

  const handleNextLevel = useCallback(() => {
    const nextLvl = (snapshot?.level ?? activeLevel) + 1;
    setHighestUnlockedLevel((prev) => Math.max(prev, nextLvl));
    startPlaying(nextLvl);
  }, [activeLevel, snapshot, startPlaying]);

  const handleToggleMute = useCallback(() => {
    const nextMuted = chipAudio.toggleMute();
    setMuted(nextMuted);
  }, []);

  const handleAwardLiveStamps = useCallback((delta: number) => {
    if (delta <= 0) return;
    setProgression((prev) => ({
      ...prev,
      stamps: prev.stamps + delta,
    }));
  }, []);

  const handleQuestEvent = useCallback(
    (kind: QuestKind, amount: number = 1) => {
      setProgression((prev) => incrementQuestProgress(prev, kind, amount));
    },
    [],
  );

  const handleConsumeStartShield = useCallback(() => {
    setProgression((prev) =>
      prev.nextFreeShield ? { ...prev, nextFreeShield: false } : prev,
    );
  }, []);

  const handleSelectOrBuyVehicle = useCallback((id: VehicleId) => {
    setProgression((prev) => purchaseOrSelectVehicle(prev, id).next);
  }, []);

  const handleSelectOrBuyTopper = useCallback((id: TopperId) => {
    setProgression((prev) => purchaseOrSelectTopper(prev, id).next);
  }, []);

  const handleClaimQuest = useCallback((questId: string) => {
    setProgression((prev) => claimQuest(prev, questId));
  }, []);

  const handleRunFinished = useCallback((snap: RunSnapshot) => {
    sdkRoundEnd(snap.score);
    const isRecord = recordBest(snap.level, snap.score);
    snap = { ...snap, isRecord };
    setSnapshot(snap);
    setBestScore((prev) => Math.max(prev, snap.score));
    setProgression((prev) => {
      const prevStars = prev.districtStars[snap.level] ?? 0;
      const nextStars = Math.max(prevStars, snap.starsEarned);
      return {
        ...prev,
        stamps: prev.stamps + snap.stampsEarned,
        districtStars:
          nextStars > prevStars
            ? { ...prev.districtStars, [snap.level]: nextStars }
            : prev.districtStars,
      };
    });
    if (snap.outcome === OutcomeKind.Victory) {
      setHighestUnlockedLevel((prev) => Math.max(prev, snap.level + 1));
    }
    setShopOpen(false);
    setQuestsOpen(false);
    chipAudio.setMusicPlaying(false);
    document.body.dataset.state = GamePhase.GameOver;
    setPhase(GamePhase.GameOver);
  }, []);

  // Global keyboard shortcuts for Title Start, Mute [M], Restart [R], Garage [G], Quests [J], and Modal Escape
  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if (e.repeat) return;

      if (e.code === 'Escape' && (shopOpen || questsOpen)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        chipAudio.playUiClick();
        setShopOpen(false);
        setQuestsOpen(false);
        return;
      }

      if (
        phase === GamePhase.Title &&
        !shopOpen &&
        !questsOpen &&
        (e.code === 'Enter' || e.code === 'Space')
      ) {
        e.preventDefault();
        e.stopImmediatePropagation();
        startPlaying(activeLevel);
        return;
      }
      if (
        phase === GamePhase.GameOver &&
        !shopOpen &&
        !questsOpen &&
        (e.code === 'Enter' || e.code === 'Space')
      ) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (snapshot?.outcome === OutcomeKind.Victory) {
          handleNextLevel();
        } else {
          handleRestart();
        }
        return;
      }
      if (e.code === 'KeyM') {
        handleToggleMute();
      } else if (
        e.code === 'KeyG' &&
        (phase === GamePhase.Playing ||
          phase === GamePhase.Paused ||
          phase === GamePhase.GameOver)
      ) {
        chipAudio.playUiClick();
        setQuestsOpen(false);
        setShopOpen((v) => !v);
      } else if (
        e.code === 'KeyJ' &&
        (phase === GamePhase.Playing || phase === GamePhase.Paused)
      ) {
        chipAudio.playUiClick();
        setShopOpen(false);
        setQuestsOpen((v) => !v);
      } else if (
        e.code === 'KeyR' &&
        phase === GamePhase.Playing &&
        !shopOpen &&
        !questsOpen
      ) {
        handleRestart();
      }
    };
    window.addEventListener('keydown', onGlobalKey, true);
    return () => window.removeEventListener('keydown', onGlobalKey, true);
  }, [
    phase,
    activeLevel,
    snapshot,
    shopOpen,
    questsOpen,
    startPlaying,
    handleNextLevel,
    handleRestart,
    handleToggleMute,
  ]);

  const hasClaimableQuest = progression.quests.some(
    (q) => q.progress >= q.target && !q.claimed,
  );
  const syncedHud: HudState = {
    ...hud,
    stamps: hud.demoActive ? hud.stamps : progression.stamps,
  };

  return (
    <main className="relative w-full h-full overflow-hidden select-none">
      <GameCanvas
        phase={effectiveCanvasPhase}
        activeLevel={activeLevel}
        runNonce={runNonce}
        bestScore={bestScore}
        selectedVehicle={progression.selectedVehicle}
        selectedTopper={progression.selectedTopper}
        walletStamps={progression.stamps}
        startWithShield={progression.nextFreeShield}
        minimapRef={minimapRef}
        onHudUpdate={setHud}
        onPhaseChange={setPhase}
        onRunFinished={handleRunFinished}
        onAwardLiveStamps={handleAwardLiveStamps}
        onQuestEvent={handleQuestEvent}
        onConsumeStartShield={handleConsumeStartShield}
      />

      {phase === GamePhase.Title && (
        <TitleOverlay
          selectedLevel={activeLevel}
          highestUnlockedLevel={highestUnlockedLevel}
          muted={muted}
          onSelectLevel={(lvl) => setActiveLevel(lvl)}
          onStart={() => startPlaying(activeLevel)}
          onToggleMute={handleToggleMute}
        />
      )}

      {phase === GamePhase.Playing && (
        <GameHud
          hud={syncedHud}
          minimapRef={minimapRef}
          muted={muted}
          hasClaimableQuest={hasClaimableQuest}
          onToggleMute={handleToggleMute}
          onPause={() => {
            chipAudio.playUiClick();
            setShopOpen(false);
            setQuestsOpen(false);
            setPhase(GamePhase.Paused);
          }}
          onOpenQuests={() => {
            chipAudio.playUiClick();
            setShopOpen(false);
            setQuestsOpen(true);
          }}
          onOpenShop={() => {
            chipAudio.playUiClick();
            setQuestsOpen(false);
            setShopOpen(true);
          }}
          onRestart={handleRestart}
        />
      )}

      {!shopOpen && !questsOpen && (
        <StatusModal
          phase={phase}
          snapshot={snapshot}
          currentLevel={activeLevel}
          onResume={() => {
            document.body.dataset.state = GamePhase.Playing;
            setPhase(GamePhase.Playing);
          }}
          onRestart={handleRestart}
          onNextLevel={handleNextLevel}
          onOpenShop={() => {
            chipAudio.playUiClick();
            setShopOpen(true);
          }}
          onBackToTitle={() => {
            sdkRoundAbandon();
            document.body.dataset.state = GamePhase.Title;
            setPhase(GamePhase.Title);
          }}
        />
      )}

      <GarageShopModal
        open={shopOpen}
        progression={progression}
        onSelectOrBuyVehicle={handleSelectOrBuyVehicle}
        onSelectOrBuyTopper={handleSelectOrBuyTopper}
        onClose={() => setShopOpen(false)}
      />

      <QuestsRulesModal
        open={questsOpen}
        progression={progression}
        onClaimQuest={handleClaimQuest}
        onClose={() => setQuestsOpen(false)}
      />
    </main>
  );
}
