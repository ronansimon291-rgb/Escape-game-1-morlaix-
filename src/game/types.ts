export type Track = 'general' | 'pro';

export type GamePhase = 'title' | 'playing' | 'paused' | 'victory' | 'timeout';

export type FirewallId = 1 | 2 | 3 | 4;

export type FirewallRouteStatus =
  | 'locked'
  | 'active'
  | 'detour'
  | 'cleared_fast'
  | 'cleared_detour';

export type CreativeOptionId = 'canva' | 'suno' | 'gamma';

export interface RewardTier {
  rank: 1 | 2 | 3;
  medal: 'OR' | 'ARGENT' | 'BRONZE';
  title: string;
  prize: string;
  accentHex: string;
}

export interface PodiumEntry {
  id: string;
  teamName: string;
  track: Track;
  netSeconds: number;
  rawSeconds: number;
  penaltySeconds: number;
  bonusSeconds: number;
  detoursCount: number;
  hintsUsed: number;
  score: number;
  victoryCode: string;
  completedAt: string;
  isDemo?: boolean;
}

export interface TeacherSettings {
  padletEnigme3Url: string;
  padletEnigme4Url: string;
  totalMinutes: number;
  rewards: [RewardTier, RewardTier, RewardTier];
}

export interface FirewallProgress {
  status: FirewallRouteStatus;
  attemptsUsed: number;
  maxDirectAttempts: number;
  miniTaskCompleted: boolean;
  hintUnlocked: boolean;
  detourTriggered: boolean;
  detourCompleted: boolean;
  lastError: string | null;
}

export interface SteelmanOralDraft {
  stance: 'pour' | 'contre' | 'nuance';
  thesis: string;
  steelmanCounter: string;
  oralRebuttal: string;
}

export interface GameState {
  phase: GamePhase;
  teamName: string;
  track: Track;
  currentFirewall: FirewallId;
  totalDurationSeconds: number;
  elapsedSeconds: number;
  penaltySeconds: number;
  bonusSeconds: number;
  rgpdTrapStatus: 'untriggered' | 'resisted' | 'failed';
  selectedCreativeOption: CreativeOptionId | null;
  steelmanPrompt: string;
  metaPromptFw3: string;
  draftPromptRactif: string;
  steelmanOral: SteelmanOralDraft;
  aiComparisonNote: string;
  ultimatePromptFw4: string;
  signalSlogan: string;
  wallSubmittedFw3: boolean;
  wallSubmittedFw4: boolean;
  firewalls: Record<FirewallId, FirewallProgress>;
  soundEnabled: boolean;
  victoryCode: string | null;
  finalNetSeconds: number | null;
  finalScore: number | null;
}

export interface VictoryCodePayload {
  teamName: string;
  track: Track;
  netSeconds: number;
  detoursCount: number;
  hintsUsed: number;
}
