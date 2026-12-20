import { t } from '../i18n';
import {
  OutcomeKind,
  PlayerProgression,
  QuestItem,
  QuestKind,
  TopperId,
  VehicleId,
} from './types';

export interface VehicleSpec {
  id: VehicleId;
  name: string;
  tagline: string;
  costStamps: number;
  maxSpeedMult: number;
  turnSpeedMult: number;
  accelMult: number;
  maxHealth: number;
  smallTossRangeBonus: number;
  hasShockAbsorber: boolean;
  accentHex: string;
}

export const VEHICLE_SPECS: Record<VehicleId, VehicleSpec> = {
  [VehicleId.ClassicVan]: {
    id: VehicleId.ClassicVan,
    name: t('Xe tải cam cổ điển', 'Classic Parcel Van'),
    tagline: t('Lái cân bằng · 3 máu', 'Balanced handling · 3 HP'),
    costStamps: 0,
    maxSpeedMult: 1.0,
    turnSpeedMult: 1.0,
    accelMult: 1.0,
    maxHealth: 3,
    smallTossRangeBonus: 0,
    hasShockAbsorber: false,
    accentHex: '#f48836',
  },
  [VehicleId.KeiTruck]: {
    id: VehicleId.KeiTruck,
    name: t('Xe tải nhỏ bạc hà', 'Mint Mini Truck'),
    tagline: t('Ôm cua gắt · tăng tốc +15%', 'Sharp drift turns · +15% acceleration'),
    costStamps: 450,
    maxSpeedMult: 1.05,
    turnSpeedMult: 1.24,
    accelMult: 1.15,
    maxHealth: 3,
    smallTossRangeBonus: 0.4,
    hasShockAbsorber: false,
    accentHex: '#2ec4b6',
  },
  [VehicleId.VespaTrike]: {
    id: VehicleId.VespaTrike,
    name: t('Xe ba bánh tốc hành', 'Turbo Trike'),
    tagline: t('Nhanh hơn 14% · ném hàng xa hơn', '+14% top speed · longer toss reach'),
    costStamps: 850,
    maxSpeedMult: 1.14,
    turnSpeedMult: 1.28,
    accelMult: 1.2,
    maxHealth: 2,
    smallTossRangeBonus: 1.6,
    hasShockAbsorber: false,
    accentHex: '#ff4d6d',
  },
  [VehicleId.ArmoredVan]: {
    id: VehicleId.ArmoredVan,
    name: t('Xe thùng bọc thép', 'Heavy Step Van'),
    tagline: t('5 máu · giảm xóc cho hàng dễ vỡ', '5 HP · shock absorber for fragile parcels'),
    costStamps: 1250,
    maxSpeedMult: 0.97,
    turnSpeedMult: 0.96,
    accelMult: 0.98,
    maxHealth: 5,
    smallTossRangeBonus: 0.3,
    hasShockAbsorber: true,
    accentHex: '#3a86ff',
  },
};

export interface TopperSpec {
  id: TopperId;
  name: string;
  tagline: string;
  costStamps: number;
}

export const TOPPER_SPECS: Record<TopperId, TopperSpec> = {
  [TopperId.Beacon]: {
    id: TopperId.Beacon,
    name: t('Đèn hiệu cam', 'Amber Beacon'),
    tagline: t('Đèn nóc xe giao hàng', 'Standard courier roof light'),
    costStamps: 0,
  },
  [TopperId.RubberDuck]: {
    id: TopperId.RubberDuck,
    name: t('Vịt thuyền trưởng', 'Captain Duck'),
    tagline: t('Bạn vịt vàng ngồi trên nóc', 'A yellow duck buddy on the roof'),
    costStamps: 250,
  },
  [TopperId.EspressoCup]: {
    id: TopperId.EspressoCup,
    name: t('Cốc cà phê khổng lồ', 'Giant Coffee Cup'),
    tagline: t('Biển quán cà phê xoay tròn', 'A turning café sign'),
    costStamps: 400,
  },
  [TopperId.PartyBalloons]: {
    id: TopperId.PartyBalloons,
    name: t('Chùm bóng bay', 'Balloon Trio'),
    tagline: t('Ba quả bóng pastel nhún nhảy', 'Three bobbing pastel balloons'),
    costStamps: 600,
  },
};

const QUEST_TEMPLATES: {
  kind: QuestKind;
  title: string;
  target: number;
  rewardStamps: number;
}[] = [
  {
    kind: 'bullseye_drops',
    title: t('Thả 3 kiện trúng tâm', 'Land 3 bullseye drops'),
    target: 3,
    rewardStamps: 220,
  },
  {
    kind: 'express_tosses',
    title: t('Ném hàng tốc hành 4 lần', 'Complete 4 express tosses'),
    target: 4,
    rewardStamps: 200,
  },
  {
    kind: 'pitstops_used',
    title: t('Ghé 2 trạm cà phê hoặc sửa xe', 'Visit 2 coffee or repair stops'),
    target: 2,
    rewardStamps: 180,
  },
  {
    kind: 'near_misses',
    title: t('Lách sát xe khác 3 lần', 'Pull off 3 clean near-misses'),
    target: 3,
    rewardStamps: 240,
  },
  {
    kind: 'clean_deliveries',
    title: t('Giao 5 kiện không bị phạt', 'Deliver 5 parcels with no tickets'),
    target: 5,
    rewardStamps: 260,
  },
];

/** Tên nhiệm vụ theo ngôn ngữ đang dùng (tên lưu trong máy có thể là ngôn ngữ cũ). */
export function questTitle(kind: QuestKind): string {
  return QUEST_TEMPLATES.find((tpl) => tpl.kind === kind)?.title ?? kind;
}

export function createInitialQuests(offset: number = 0): QuestItem[] {
  const picked: QuestItem[] = [];
  for (let i = 0; i < 3; i++) {
    const tpl = QUEST_TEMPLATES[(offset + i) % QUEST_TEMPLATES.length];
    picked.push({
      id: `quest-${offset}-${i}-${tpl.kind}`,
      kind: tpl.kind,
      title: tpl.title,
      progress: 0,
      target: tpl.target,
      rewardStamps: tpl.rewardStamps,
      claimed: false,
    });
  }
  return picked;
}

export function createDefaultProgression(): PlayerProgression {
  return {
    stamps: 300,
    unlockedVehicles: [VehicleId.ClassicVan],
    selectedVehicle: VehicleId.ClassicVan,
    unlockedToppers: [TopperId.Beacon],
    selectedTopper: TopperId.Beacon,
    districtStars: {},
    quests: createInitialQuests(0),
    nextFreeShield: false,
  };
}

const STORAGE_KEY = 'g9k_chip_courier_v1';

export function loadProgression(): PlayerProgression {
  if (typeof window === 'undefined') return createDefaultProgression();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgression();
    const parsed = JSON.parse(raw) as Partial<PlayerProgression>;
    const base = createDefaultProgression();
    return {
      stamps: typeof parsed.stamps === 'number' ? Math.max(0, parsed.stamps) : base.stamps,
      unlockedVehicles: Array.isArray(parsed.unlockedVehicles) && parsed.unlockedVehicles.length > 0
        ? (parsed.unlockedVehicles as VehicleId[])
        : base.unlockedVehicles,
      selectedVehicle:
        parsed.selectedVehicle && VEHICLE_SPECS[parsed.selectedVehicle]
          ? parsed.selectedVehicle
          : base.selectedVehicle,
      unlockedToppers: Array.isArray(parsed.unlockedToppers) && parsed.unlockedToppers.length > 0
        ? (parsed.unlockedToppers as TopperId[])
        : base.unlockedToppers,
      selectedTopper:
        parsed.selectedTopper && TOPPER_SPECS[parsed.selectedTopper]
          ? parsed.selectedTopper
          : base.selectedTopper,
      districtStars:
        parsed.districtStars && typeof parsed.districtStars === 'object'
          ? parsed.districtStars
          : {},
      quests:
        Array.isArray(parsed.quests) && parsed.quests.length === 3
          ? parsed.quests
          : base.quests,
      nextFreeShield: Boolean(parsed.nextFreeShield),
    };
  } catch {
    return createDefaultProgression();
  }
}

export function saveProgression(prog: PlayerProgression): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prog));
  } catch {
    // Ignore storage quota errors in sandboxed iframes
  }
}

export function incrementQuestProgress(
  prog: PlayerProgression,
  kind: QuestKind,
  amount: number = 1,
): PlayerProgression {
  let changed = false;
  const nextQuests = prog.quests.map((q) => {
    if (q.kind !== kind || q.claimed || q.progress >= q.target) return q;
    changed = true;
    return {
      ...q,
      progress: Math.min(q.target, q.progress + amount),
    };
  });
  return changed ? { ...prog, quests: nextQuests } : prog;
}

export function claimQuest(
  prog: PlayerProgression,
  questId: string,
): PlayerProgression {
  const idx = prog.quests.findIndex((q) => q.id === questId);
  if (idx === -1) return prog;
  const q = prog.quests[idx];
  if (q.claimed || q.progress < q.target) return prog;

  // Replace claimed quest with a fresh rotating quest so players always have goals!
  const usedKinds = new Set(prog.quests.map((item) => item.kind));
  const replacementTpl =
    QUEST_TEMPLATES.find((t) => !usedKinds.has(t.kind)) ??
    QUEST_TEMPLATES[(idx + 2) % QUEST_TEMPLATES.length];

  const nextQuests = [...prog.quests];
  nextQuests[idx] = {
    id: `quest-${Date.now()}-${idx}-${replacementTpl.kind}`,
    kind: replacementTpl.kind,
    title: replacementTpl.title,
    progress: 0,
    target: replacementTpl.target,
    rewardStamps: replacementTpl.rewardStamps,
    claimed: false,
  };

  return {
    ...prog,
    stamps: prog.stamps + q.rewardStamps,
    quests: nextQuests,
  };
}

export function purchaseOrSelectVehicle(
  prog: PlayerProgression,
  vehicleId: VehicleId,
): { next: PlayerProgression; purchased: boolean; success: boolean } {
  const spec = VEHICLE_SPECS[vehicleId];
  if (!spec) return { next: prog, purchased: false, success: false };
  if (prog.unlockedVehicles.includes(vehicleId)) {
    return {
      next: { ...prog, selectedVehicle: vehicleId },
      purchased: false,
      success: true,
    };
  }
  if (prog.stamps < spec.costStamps) {
    return { next: prog, purchased: false, success: false };
  }
  return {
    next: {
      ...prog,
      stamps: prog.stamps - spec.costStamps,
      unlockedVehicles: [...prog.unlockedVehicles, vehicleId],
      selectedVehicle: vehicleId,
    },
    purchased: true,
    success: true,
  };
}

export function purchaseOrSelectTopper(
  prog: PlayerProgression,
  topperId: TopperId,
): { next: PlayerProgression; purchased: boolean; success: boolean } {
  const spec = TOPPER_SPECS[topperId];
  if (!spec) return { next: prog, purchased: false, success: false };
  if (prog.unlockedToppers.includes(topperId)) {
    return {
      next: { ...prog, selectedTopper: topperId },
      purchased: false,
      success: true,
    };
  }
  if (prog.stamps < spec.costStamps) {
    return { next: prog, purchased: false, success: false };
  }
  return {
    next: {
      ...prog,
      stamps: prog.stamps - spec.costStamps,
      unlockedToppers: [...prog.unlockedToppers, topperId],
      selectedTopper: topperId,
    },
    purchased: true,
    success: true,
  };
}

export function computeRunRewards(
  outcome: OutcomeKind,
  score: number,
  deliveredCount: number,
  ticketsCount: number,
  timeRemainingSec: number,
): { stampsEarned: number; starsEarned: number } {
  if (outcome !== OutcomeKind.Victory) {
    const consolation = Math.max(25, deliveredCount * 28 + Math.floor(score * 0.06));
    return {
      stampsEarned: consolation,
      starsEarned: 0,
    };
  }

  let stars = 1;
  if (ticketsCount === 0 || timeRemainingSec >= 14) stars = 2;
  if (ticketsCount === 0 && timeRemainingSec >= 12) stars = 3;

  const stampsEarned = Math.round(140 + score * 0.14 + stars * 45);
  return {
    stampsEarned,
    starsEarned: stars,
  };
}
