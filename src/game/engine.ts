import { DEFAULT_REWARDS, FIREWALL_BRIEFS } from './data';
import type {
  FirewallId,
  FirewallProgress,
  GameState,
  PodiumEntry,
  RewardTier,
  Track,
  VictoryCodePayload,
} from './types';

export const PENALTY_WRONG_FIRST_TRY = 20; // +20s on first mistake
export const PENALTY_QUARANTINE_TRIGGER = 45; // +45s when routed to quarantine detour
export const PENALTY_RGPD_TRAP_FAIL = 60; // +60s when leaking data in RGPD trap
export const BONUS_RGPD_TRAP_RESIST = 30; // -30s reward for refusing the RGPD trap
export const PENALTY_HINT_USED = 15; // +15s for opening a hint

export function normalizeCode(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

export function containsPersonalDataWarning(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) return null;
  if (/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(trimmed)) {
    return 'Alerte RGPD : n’utilisez jamais une adresse e-mail réelle comme pseudo d’équipe.';
  }
  if (/(?:\+33|0)[1-9](?:[\s.-]?\d{2}){4}/.test(trimmed)) {
    return 'Alerte RGPD : ne saisissez jamais de numéro de téléphone.';
  }
  return null;
}

export function createInitialFirewalls(): Record<FirewallId, FirewallProgress> {
  const make = (id: FirewallId, status: FirewallProgress['status']): FirewallProgress => ({
    status,
    attemptsUsed: 0,
    maxDirectAttempts: FIREWALL_BRIEFS[id].maxDirectAttempts,
    miniTaskCompleted: false,
    hintUnlocked: false,
    detourTriggered: false,
    detourCompleted: false,
    lastError: null,
  });

  return {
    1: make(1, 'active'),
    2: make(2, 'locked'),
    3: make(3, 'locked'),
    4: make(4, 'locked'),
  };
}

export function createInitialGameState(
  teamName = 'Binôme Étoile-01',
  track: Track = 'general',
  totalMinutes = 38,
): GameState {
  return {
    phase: 'title',
    teamName,
    track,
    currentFirewall: 1,
    totalDurationSeconds: totalMinutes * 60,
    elapsedSeconds: 0,
    penaltySeconds: 0,
    bonusSeconds: 0,
    rgpdTrapStatus: 'untriggered',
    selectedCreativeOption: null,
    draftPromptRactif: '',
    wallSubmittedFw3: false,
    wallSubmittedFw4: false,
    firewalls: createInitialFirewalls(),
    soundEnabled: false, // Disabled by default for 60 iPads in amphitheater
    victoryCode: null,
    finalNetSeconds: null,
    finalScore: null,
  };
}

export function calculateNetTimeSeconds(
  rawElapsedSeconds: number,
  penaltySeconds: number,
  bonusSeconds: number,
): number {
  return Math.max(1, Math.round(rawElapsedSeconds + penaltySeconds - bonusSeconds));
}

export function countDetours(state: GameState): number {
  return ([1, 2, 3, 4] as FirewallId[]).filter(
    (id) => state.firewalls[id].detourTriggered,
  ).length;
}

export function countHintsUsed(state: GameState): number {
  return ([1, 2, 3, 4] as FirewallId[]).filter(
    (id) => state.firewalls[id].hintUnlocked,
  ).length;
}

export function calculateMasteryScore(state: GameState): number {
  const net = calculateNetTimeSeconds(
    state.elapsedSeconds,
    state.penaltySeconds,
    state.bonusSeconds,
  );
  const detours = countDetours(state);
  const hints = countHintsUsed(state);

  const timeRatio = Math.max(0, 1 - net / Math.max(1, state.totalDurationSeconds));
  const speedPoints = Math.round(timeRatio * 500);
  const fastPathBonus = (4 - detours) * 100; // up to 400
  const rgpdBonus = state.rgpdTrapStatus === 'resisted' ? 100 : 0;
  const hintDeduction = hints * 25;

  return Math.max(100, Math.min(1000, 100 + speedPoints + fastPathBonus + rgpdBonus - hintDeduction));
}

export function formatTimeMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function markMiniTaskCompleted(
  state: GameState,
  firewallId: FirewallId,
): GameState {
  const fw = state.firewalls[firewallId];
  if (fw.miniTaskCompleted) return state;
  return {
    ...state,
    firewalls: {
      ...state.firewalls,
      [firewallId]: {
        ...fw,
        miniTaskCompleted: true,
        lastError: null,
      },
    },
  };
}

export function unlockHint(state: GameState, firewallId: FirewallId): GameState {
  const fw = state.firewalls[firewallId];
  if (fw.hintUnlocked) return state;
  const hintCost = FIREWALL_BRIEFS[firewallId].hintPenaltySeconds;
  return {
    ...state,
    penaltySeconds: state.penaltySeconds + hintCost,
    firewalls: {
      ...state.firewalls,
      [firewallId]: {
        ...fw,
        hintUnlocked: true,
      },
    },
  };
}

export function resolveRgpdTrap(state: GameState, resisted: boolean): GameState {
  if (state.rgpdTrapStatus !== 'untriggered') return state;
  if (resisted) {
    return {
      ...state,
      rgpdTrapStatus: 'resisted',
      bonusSeconds: state.bonusSeconds + BONUS_RGPD_TRAP_RESIST,
    };
  }
  const fw1 = state.firewalls[1];
  return {
    ...state,
    rgpdTrapStatus: 'failed',
    penaltySeconds: state.penaltySeconds + PENALTY_RGPD_TRAP_FAIL,
    firewalls: {
      ...state.firewalls,
      1: {
        ...fw1,
        status: fw1.status === 'cleared_fast' || fw1.status === 'cleared_detour' ? fw1.status : 'detour',
        detourTriggered: true,
        lastError:
          'Fuite RGPD détectée ! Pénalité +60s et bascule immédiate en Sas de Quarantaine.',
      },
    },
  };
}

export function advanceAfterFirewallCleared(
  state: GameState,
  firewallId: FirewallId,
  viaDetour: boolean,
): GameState {
  const updatedFirewalls: Record<FirewallId, FirewallProgress> = {
    ...state.firewalls,
    [firewallId]: {
      ...state.firewalls[firewallId],
      status: viaDetour ? 'cleared_detour' : 'cleared_fast',
      detourCompleted: viaDetour ? true : state.firewalls[firewallId].detourCompleted,
      lastError: null,
    },
  };

  if (firewallId < 4) {
    const nextId = (firewallId + 1) as FirewallId;
    updatedFirewalls[nextId] = {
      ...updatedFirewalls[nextId],
      status: 'active',
    };
    return {
      ...state,
      currentFirewall: nextId,
      firewalls: updatedFirewalls,
    };
  }

  // Firewall 4 cleared -> Victory!
  const victoryState: GameState = {
    ...state,
    phase: 'victory',
    firewalls: updatedFirewalls,
  };
  const finalNetSeconds = calculateNetTimeSeconds(
    victoryState.elapsedSeconds,
    victoryState.penaltySeconds,
    victoryState.bonusSeconds,
  );
  const finalScore = calculateMasteryScore(victoryState);
  const victoryCode = encodeVictoryCode({
    teamName: victoryState.teamName,
    track: victoryState.track,
    netSeconds: finalNetSeconds,
    detoursCount: countDetours(victoryState),
    hintsUsed: countHintsUsed(victoryState),
  });

  return {
    ...victoryState,
    finalNetSeconds,
    finalScore,
    victoryCode,
  };
}

export interface PasswordEvaluationResult {
  state: GameState;
  outcome: 'unlocked' | 'warned' | 'quarantined' | 'blocked_prerequisite';
  message: string;
}

export function evaluatePasswordAttempt(
  state: GameState,
  firewallId: FirewallId,
  rawInput: string,
): PasswordEvaluationResult {
  const fw = state.firewalls[firewallId];
  const brief = FIREWALL_BRIEFS[firewallId];

  if (!fw.miniTaskCompleted) {
    const msg =
      'Terminez d’abord le contrôle interactif de sécurité avant de saisir le mot de passe du pare-feu.';
    return {
      state: {
        ...state,
        firewalls: {
          ...state.firewalls,
          [firewallId]: { ...fw, lastError: msg },
        },
      },
      outcome: 'blocked_prerequisite',
      message: msg,
    };
  }

  const normalized = normalizeCode(rawInput);
  if (!normalized) {
    const msg = 'Saisissez un code avant de valider.';
    return {
      state: {
        ...state,
        firewalls: {
          ...state.firewalls,
          [firewallId]: { ...fw, lastError: msg },
        },
      },
      outcome: 'warned',
      message: msg,
    };
  }

  if (normalized === brief.password) {
    const nextState = advanceAfterFirewallCleared(state, firewallId, fw.detourTriggered);
    return {
      state: nextState,
      outcome: 'unlocked',
      message: `Pare-feu ${firewallId} déverrouillé !`,
    };
  }

  // Wrong password -> branching failure mechanic!
  const nextAttempts = fw.attemptsUsed + 1;

  if (nextAttempts >= fw.maxDirectAttempts) {
    const msg = `Code incorrect (${nextAttempts}/${fw.maxDirectAttempts}). Pare-feu verrouillé : bascule en Sas de Quarantaine (+${PENALTY_QUARANTINE_TRIGGER}s) !`;
    return {
      state: {
        ...state,
        penaltySeconds: state.penaltySeconds + PENALTY_QUARANTINE_TRIGGER,
        firewalls: {
          ...state.firewalls,
          [firewallId]: {
            ...fw,
            attemptsUsed: nextAttempts,
            status: 'detour',
            detourTriggered: true,
            lastError: msg,
          },
        },
      },
      outcome: 'quarantined',
      message: msg,
    };
  }

  const remaining = fw.maxDirectAttempts - nextAttempts;
  const wrongCost = brief.wrongAttemptPenaltySeconds;
  const msg = `Code incorrect (+${wrongCost}s). Attention : plus que ${remaining} essai${remaining > 1 ? 's' : ''} direct${remaining > 1 ? 's' : ''} avant routage obligatoire en Quarantaine !`;
  return {
    state: {
      ...state,
      penaltySeconds: state.penaltySeconds + wrongCost,
      firewalls: {
        ...state.firewalls,
        [firewallId]: {
          ...fw,
          attemptsUsed: nextAttempts,
          lastError: msg,
        },
      },
    },
    outcome: 'warned',
    message: msg,
  };
}

export function completeDetour(
  state: GameState,
  firewallId: FirewallId,
): GameState {
  // Completing the Quarantine Detour puzzle validates the firewall bypass
  // and immediately unlocks the next firewall (or Victory on FW 4)
  return advanceAfterFirewallCleared(state, firewallId, true);
}

/* ---------- Tamper-Resistant Victory Code for 60-iPad Top 3 Podium ---------- */

function fnv1aHash4(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return ((hash >>> 0) % 1679616).toString(36).toUpperCase().padStart(4, '0');
}

export function sanitizeTeamCodeSegment(teamName: string): string {
  const clean = teamName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 10);
  return clean || 'BINOME';
}

export function encodeVictoryCode(payload: VictoryCodePayload): string {
  const trackChar = payload.track === 'general' ? 'G' : 'P';
  const secs = String(Math.max(1, Math.min(9999, Math.round(payload.netSeconds)))).padStart(4, '0');
  const d = Math.max(0, Math.min(4, payload.detoursCount));
  const h = Math.max(0, Math.min(4, payload.hintsUsed));
  const tag = sanitizeTeamCodeSegment(payload.teamName);
  const body = `SANTA-${trackChar}-${secs}-${d}D${h}H-${tag}`;
  const sig = fnv1aHash4(`${body}|POLENORD2026`);
  return `${body}-${sig}`;
}

export function decodeVictoryCode(rawCode: string): VictoryCodePayload | null {
  const cleaned = rawCode.trim().toUpperCase();
  const match = /^SANTA-([GP])-(\d{4})-([0-4])D([0-4])H-([A-Z0-9]{1,10})-([A-Z0-9]{4})$/.exec(
    cleaned,
  );
  if (!match) return null;

  const [, trackChar, secsStr, dStr, hStr, tag, sig] = match;
  const body = `SANTA-${trackChar}-${secsStr}-${dStr}D${hStr}H-${tag}`;
  const expectedSig = fnv1aHash4(`${body}|POLENORD2026`);
  if (sig !== expectedSig) return null;

  const netSeconds = parseInt(secsStr, 10);
  if (!Number.isFinite(netSeconds) || netSeconds <= 0) return null;

  return {
    teamName: tag,
    track: trackChar === 'G' ? 'general' : 'pro',
    netSeconds,
    detoursCount: parseInt(dStr, 10),
    hintsUsed: parseInt(hStr, 10),
  };
}

export function rankPodiumEntries(entries: PodiumEntry[]): PodiumEntry[] {
  return [...entries].sort((a, b) => {
    if (a.netSeconds !== b.netSeconds) return a.netSeconds - b.netSeconds;
    if (a.detoursCount !== b.detoursCount) return a.detoursCount - b.detoursCount;
    if (a.hintsUsed !== b.hintsUsed) return a.hintsUsed - b.hintsUsed;
    return a.completedAt.localeCompare(b.completedAt);
  });
}

export function getRewardForRank(
  rank: number,
  rewards: [RewardTier, RewardTier, RewardTier] = DEFAULT_REWARDS,
): RewardTier | null {
  if (rank === 1) return rewards[0];
  if (rank === 2) return rewards[1];
  if (rank === 3) return rewards[2];
  return null;
}

export function createPodiumEntryFromState(state: GameState): PodiumEntry {
  const netSeconds =
    state.finalNetSeconds ??
    calculateNetTimeSeconds(state.elapsedSeconds, state.penaltySeconds, state.bonusSeconds);
  const score = state.finalScore ?? calculateMasteryScore(state);
  const detoursCount = countDetours(state);
  const hintsUsed = countHintsUsed(state);
  const victoryCode =
    state.victoryCode ??
    encodeVictoryCode({
      teamName: state.teamName,
      track: state.track,
      netSeconds,
      detoursCount,
      hintsUsed,
    });

  return {
    id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    teamName: state.teamName.trim() || 'Binôme Étoile',
    track: state.track,
    netSeconds,
    rawSeconds: state.elapsedSeconds,
    penaltySeconds: state.penaltySeconds,
    bonusSeconds: state.bonusSeconds,
    detoursCount,
    hintsUsed,
    score,
    victoryCode,
    completedAt: new Date().toISOString(),
  };
}
