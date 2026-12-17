export type SnowPlowCharacterId =
  | 'red_plow'
  | 'mint_dozer'
  | 'amber_cat'
  | 'cobalt_scout'
  | 'berry_bunny';

export type PlowEmoteType = 'wave' | 'sparkle' | 'honk';
export type CargoType = 'snow' | 'grass';
export type BossPhase = 'patrol' | 'enraged' | 'stunned' | 'defeated';

export interface SnowPlowCharacterDef {
  id: SnowPlowCharacterId;
  name: string;
  subtitle: string;
  bodyColor: string;
  cabinColor: string;
  bladeColor: string;
  beanieColor: string;
  scarfColor: string;
  accentColor: string;
}

export const SNOW_PLOW_CHARACTERS: SnowPlowCharacterDef[] = [
  {
    id: 'red_plow',
    name: 'Xe Ủi Đỏ Ấm Áp',
    subtitle: 'Bác Tài Tuyết · Đèn pha ấm',
    bodyColor: '#d94b43',
    cabinColor: '#fff5ea',
    bladeColor: '#f2b84b',
    beanieColor: '#365842',
    scarfColor: '#f2b84b',
    accentColor: '#ffcf6b',
  },
  {
    id: 'mint_dozer',
    name: 'Máy Ủi Bạc Hà',
    subtitle: 'Gấu Bắc Cực · Bánh xích đôi',
    bodyColor: '#67b89c',
    cabinColor: '#f5fbf8',
    bladeColor: '#e9c87b',
    beanieColor: '#e06d53',
    scarfColor: '#e06d53',
    accentColor: '#9ce6cb',
  },
  {
    id: 'amber_cat',
    name: 'Xe Cào Mèo Cam',
    subtitle: 'Mèo Mướp · Chổi tuyết xoay',
    bodyColor: '#e8923f',
    cabinColor: '#fff8ec',
    bladeColor: '#6d7a8a',
    beanieColor: '#d95b43',
    scarfColor: '#548c78',
    accentColor: '#ffd280',
  },
  {
    id: 'cobalt_scout',
    name: 'Xe Tuyết Chim Cánh Cụt',
    subtitle: 'Cánh Cụt · Càng trượt tuyết',
    bodyColor: '#487ec2',
    cabinColor: '#eef5ff',
    bladeColor: '#f0b849',
    beanieColor: '#e85d5d',
    scarfColor: '#e85d5d',
    accentColor: '#8cc4ff',
  },
  {
    id: 'berry_bunny',
    name: 'Xe Ủi Thỏ Dâu',
    subtitle: 'Thỏ Hồng · Ống khói ca cao',
    bodyColor: '#c95d7e',
    cabinColor: '#fff3f7',
    bladeColor: '#e6be7a',
    beanieColor: '#5c8c69',
    scarfColor: '#ffd980',
    accentColor: '#ffa8c5',
  },
];

export interface MultiplayerPlayerState {
  id: string;
  name: string;
  characterId: SnowPlowCharacterId;
  dir: [number, number, number];
  yaw: number;
  speed: number;
  plowActive: boolean;
  boostActive: boolean;
  snowCleared: number;
  cargoMass: number; // 0..100 growing snowball / grass-ball behind the back
  cargoType: CargoType;
  bossKills: number;
  emote: PlowEmoteType | null;
  emoteUntil: number;
  updatedAt: number;
}

export interface SnowNodeState {
  id: string;
  dir: [number, number, number];
  amount: number;
  active: boolean;
  respawnAt: number;
}

export interface BossState {
  id: string;
  name: string;
  active: boolean;
  hp: number;
  maxHp: number;
  dir: [number, number, number];
  yaw: number;
  phase: BossPhase;
  respawnAt: number;
  lastHitBy: string | null;
  lastHitAt: number;
}

export interface RoomChatMessage {
  id: string;
  playerId: string;
  playerName: string;
  characterId: SnowPlowCharacterId;
  text: string;
  timestamp: number;
}

export interface MultiplayerRoomSnapshot {
  roomId: string;
  selfId: string;
  players: MultiplayerPlayerState[];
  snowNodes: SnowNodeState[];
  boss: BossState;
  chat: RoomChatMessage[];
  serverTime: number;
}

export type MultiplayerConnectionStatus =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'reconnecting';

export interface MultiplayerClientState {
  status: MultiplayerConnectionStatus;
  roomId: string;
  selfId: string | null;
  players: MultiplayerPlayerState[];
  snowNodes: SnowNodeState[];
  boss: BossState | null;
  chat: RoomChatMessage[];
  drivingEnabled: boolean;
  followSelf: boolean;
  localPlowActive: boolean;
  localCargoMass: number;
  localCargoType: CargoType;
  localCharacterId: SnowPlowCharacterId;
  localPlayerName: string;
  bossBanner: string | null;
  error: string | null;
}

export type ClientToServerMessage =
  | {
      type: 'join';
      roomId: string;
      name: string;
      characterId: SnowPlowCharacterId;
      dir?: [number, number, number];
      yaw?: number;
    }
  | {
      type: 'update_profile';
      name: string;
      characterId: SnowPlowCharacterId;
    }
  | {
      type: 'move';
      dir: [number, number, number];
      yaw: number;
      speed: number;
      plowActive: boolean;
      boostActive: boolean;
      cargoMass: number;
      cargoType: CargoType;
    }
  | {
      type: 'attack_boss';
      mode: 'throw' | 'ram';
      cargoMass: number;
      cargoType: CargoType;
      originDir: [number, number, number];
    }
  | {
      type: 'spawn_boss';
    }
  | {
      type: 'emote';
      emote: PlowEmoteType;
    }
  | {
      type: 'reset_snow';
    }
  | {
      type: 'chat';
      text: string;
    };

export type ServerToClientMessage =
  | ({
      type: 'init';
    } & MultiplayerRoomSnapshot)
  | {
      type: 'player:joined';
      player: MultiplayerPlayerState;
    }
  | {
      type: 'player:updated';
      player: MultiplayerPlayerState;
    }
  | {
      type: 'player:left';
      playerId: string;
    }
  | {
      type: 'player:emote';
      playerId: string;
      emote: PlowEmoteType;
      emoteUntil: number;
    }
  | {
      type: 'snow:collected';
      nodeId: string;
      playerId: string;
      snowCleared: number;
      respawnAt: number;
    }
  | {
      type: 'snow:respawned';
      nodes: SnowNodeState[];
    }
  | {
      type: 'boss:updated';
      boss: BossState;
    }
  | {
      type: 'boss:hit';
      boss: BossState;
      attackerId: string;
      attackerName: string;
      mode: 'throw' | 'ram';
      damage: number;
      cargoType: CargoType;
      originDir: [number, number, number];
      attackerSnowCleared: number;
      attackerCargoMass: number;
    }
  | {
      type: 'boss:defeated';
      boss: BossState;
      killerId: string;
      killerName: string;
      killerBossKills: number;
      killerSnowCleared: number;
    }
  | {
      type: 'chat:message';
      message: RoomChatMessage;
    }
  | {
      type: 'error';
      message: string;
    };
