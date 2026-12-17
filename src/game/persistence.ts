import { createInitialGameState } from './engine';
import type { FirewallId, FirewallProgress, GamePhase, GameState, Track } from './types';

export const SESSION_STORAGE_KEY = 'santa_gpt_session_v1';
export const STAGE_DRAFT_STORAGE_KEY = 'santa_gpt_stage_draft_v1';

export interface PersistedGameSession {
  version: 1;
  state: GameState;
  currentEntryId: string | null;
  savedAt: string;
}

const VALID_PHASES: readonly GamePhase[] = ['title', 'playing', 'paused', 'victory', 'timeout'];
const VALID_TRACKS: readonly Track[] = ['general', 'pro'];
const VALID_FW_IDS: readonly FirewallId[] = [1, 2, 3, 4];
const VALID_FW_STATUSES = [
  'locked',
  'active',
  'detour',
  'cleared_fast',
  'cleared_detour',
] as const;

function isValidFirewallProgress(raw: unknown): raw is FirewallProgress {
  if (!raw || typeof raw !== 'object') return false;
  const obj = raw as Record<string, unknown>;
  return (
    typeof obj.status === 'string' &&
    (VALID_FW_STATUSES as readonly string[]).includes(obj.status) &&
    typeof obj.attemptsUsed === 'number' &&
    typeof obj.maxDirectAttempts === 'number' &&
    typeof obj.miniTaskCompleted === 'boolean' &&
    typeof obj.hintUnlocked === 'boolean' &&
    typeof obj.detourTriggered === 'boolean' &&
    typeof obj.detourCompleted === 'boolean'
  );
}

export function serializeGameSession(
  state: GameState,
  currentEntryId: string | null,
): string {
  const payload: PersistedGameSession = {
    version: 1,
    state,
    currentEntryId,
    savedAt: new Date().toISOString(),
  };
  return JSON.stringify(payload);
}

export function deserializeGameSession(
  raw: string | null,
  fallbackMinutes: number,
): { state: GameState; currentEntryId: string | null } | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<PersistedGameSession>;
    if (!parsed || parsed.version !== 1 || !parsed.state || typeof parsed.state !== 'object') {
      return null;
    }

    const s = parsed.state as Partial<GameState>;
    const phase = s.phase;
    const track = s.track;
    const currentFirewall = s.currentFirewall;

    if (
      !phase ||
      !VALID_PHASES.includes(phase) ||
      !track ||
      !VALID_TRACKS.includes(track) ||
      !currentFirewall ||
      !VALID_FW_IDS.includes(currentFirewall)
    ) {
      return null;
    }

    const base = createInitialGameState(
      typeof s.teamName === 'string' && s.teamName.trim().length > 0
        ? s.teamName
        : 'Binôme Étoile-01',
      track,
      fallbackMinutes,
    );

    const rawFws = s.firewalls as Record<string, unknown> | undefined;
    if (!rawFws || typeof rawFws !== 'object') return null;

    for (const id of VALID_FW_IDS) {
      if (!isValidFirewallProgress(rawFws[id])) {
        return null;
      }
    }

    const restored: GameState = {
      ...base,
      phase,
      teamName: base.teamName,
      track,
      currentFirewall,
      totalDurationSeconds:
        typeof s.totalDurationSeconds === 'number' && s.totalDurationSeconds > 0
          ? s.totalDurationSeconds
          : base.totalDurationSeconds,
      elapsedSeconds:
        typeof s.elapsedSeconds === 'number' && s.elapsedSeconds >= 0 ? s.elapsedSeconds : 0,
      penaltySeconds:
        typeof s.penaltySeconds === 'number' && s.penaltySeconds >= 0 ? s.penaltySeconds : 0,
      bonusSeconds:
        typeof s.bonusSeconds === 'number' && s.bonusSeconds >= 0 ? s.bonusSeconds : 0,
      soundEnabled: typeof s.soundEnabled === 'boolean' ? s.soundEnabled : false,
      rgpdTrapStatus:
        s.rgpdTrapStatus === 'resisted' ||
        s.rgpdTrapStatus === 'failed' ||
        s.rgpdTrapStatus === 'untriggered'
          ? s.rgpdTrapStatus
          : 'untriggered',
      firewalls: {
        1: { ...(rawFws[1] as FirewallProgress) },
        2: { ...(rawFws[2] as FirewallProgress) },
        3: { ...(rawFws[3] as FirewallProgress) },
        4: { ...(rawFws[4] as FirewallProgress) },
      },
      steelmanPrompt: typeof s.steelmanPrompt === 'string' ? s.steelmanPrompt : '',
      metaPromptFw3: typeof s.metaPromptFw3 === 'string' ? s.metaPromptFw3 : '',
      draftPromptRactif: typeof s.draftPromptRactif === 'string' ? s.draftPromptRactif : '',
      steelmanOral:
        s.steelmanOral && typeof s.steelmanOral === 'object'
          ? {
              stance:
                s.steelmanOral.stance === 'pour' ||
                s.steelmanOral.stance === 'contre' ||
                s.steelmanOral.stance === 'nuance'
                  ? s.steelmanOral.stance
                  : 'nuance',
              thesis: typeof s.steelmanOral.thesis === 'string' ? s.steelmanOral.thesis : '',
              steelmanCounter:
                typeof s.steelmanOral.steelmanCounter === 'string'
                  ? s.steelmanOral.steelmanCounter
                  : '',
              oralRebuttal:
                typeof s.steelmanOral.oralRebuttal === 'string' ? s.steelmanOral.oralRebuttal : '',
            }
          : base.steelmanOral,
      aiComparisonNote: typeof s.aiComparisonNote === 'string' ? s.aiComparisonNote : '',
      ultimatePromptFw4: typeof s.ultimatePromptFw4 === 'string' ? s.ultimatePromptFw4 : '',
      signalSlogan: typeof s.signalSlogan === 'string' ? s.signalSlogan : '',
      wallSubmittedFw3: Boolean(s.wallSubmittedFw3),
      wallSubmittedFw4: Boolean(s.wallSubmittedFw4),
      selectedCreativeOption:
        s.selectedCreativeOption === 'canva' ||
        s.selectedCreativeOption === 'suno' ||
        s.selectedCreativeOption === 'gamma'
          ? s.selectedCreativeOption
          : null,
      victoryCode: typeof s.victoryCode === 'string' ? s.victoryCode : null,
      finalNetSeconds: typeof s.finalNetSeconds === 'number' ? s.finalNetSeconds : null,
      finalScore: typeof s.finalScore === 'number' ? s.finalScore : null,
    };

    return {
      state: restored,
      currentEntryId: typeof parsed.currentEntryId === 'string' ? parsed.currentEntryId : null,
    };
  } catch {
    return null;
  }
}
