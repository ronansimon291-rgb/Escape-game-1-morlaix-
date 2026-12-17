import { useCallback, useEffect, useState } from 'react';
import { CelebrationModal } from './components/CelebrationModal';
import { CompetenceSheetModal } from './components/CompetenceSheetModal';
import { FirewallStage } from './components/FirewallStage';
import { GameHud } from './components/GameHud';
import { PauseModal } from './components/PauseModal';
import { QuarantineDetour } from './components/QuarantineDetour';
import { RulesModal } from './components/RulesModal';
import { SceneBackdrop } from './components/SceneBackdrop';
import { TeacherPodiumModal } from './components/TeacherPodiumModal';
import { TitleScreen } from './components/TitleScreen';
import { ToolboxModal } from './components/ToolboxModal';
import { VictoryScreen } from './components/VictoryScreen';
import {
  DEFAULT_DIGIPAD_URL,
  DEFAULT_TEACHER_SETTINGS,
  DEMO_PODIUM_SEED,
  FIREWALL_BRIEFS,
} from './game/data';
import {
  completeDetour,
  containsPersonalDataWarning,
  createInitialGameState,
  createPodiumEntryFromState,
  evaluatePasswordAttempt,
  markMiniTaskCompleted,
  rankPodiumEntries,
  resolveRgpdTrap,
  unlockHint,
} from './game/engine';
import {
  deserializeGameSession,
  serializeGameSession,
  SESSION_STORAGE_KEY,
  STAGE_DRAFT_STORAGE_KEY,
} from './game/persistence';
import type {
  CreativeOptionId,
  FirewallId,
  GameState,
  PodiumEntry,
  TeacherSettings,
  Track,
} from './game/types';
import { playGameSound } from './utils/sound';

const PODIUM_STORAGE_KEY = 'santa_gpt_podium_v1';
const SETTINGS_STORAGE_KEY = 'santa_gpt_settings_v1';

function loadPodium(): PodiumEntry[] {
  try {
    const raw = window.localStorage.getItem(PODIUM_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return DEMO_PODIUM_SEED;
}

function loadSettings(): TeacherSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<TeacherSettings>;
      const upgradeUrl = (url?: string) =>
        !url ||
        url === 'https://digipad.app/' ||
        /^https?:\/\/digipad\.app\/p\/20488\/?$/i.test(url.trim())
          ? DEFAULT_DIGIPAD_URL
          : url;
      return {
        ...DEFAULT_TEACHER_SETTINGS,
        ...parsed,
        totalMinutes:
          typeof parsed.totalMinutes === 'number' && parsed.totalMinutes >= 40
            ? parsed.totalMinutes
            : DEFAULT_TEACHER_SETTINGS.totalMinutes,
        padletEnigme3Url: upgradeUrl(parsed.padletEnigme3Url),
        padletEnigme4Url: upgradeUrl(parsed.padletEnigme4Url),
        rewards:
          Array.isArray(parsed.rewards) && parsed.rewards.length === 3
            ? (parsed.rewards as TeacherSettings['rewards'])
            : DEFAULT_TEACHER_SETTINGS.rewards,
      };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_TEACHER_SETTINGS;
}

function clearStageDraft(): void {
  try {
    window.localStorage.removeItem(STAGE_DRAFT_STORAGE_KEY);
  } catch {
    // ignore
  }
}

function loadInitialSession(totalMinutes: number): {
  state: GameState;
  currentEntryId: string | null;
} {
  const params = new URLSearchParams(window.location.search);
  if (params.get('reset') === '1') {
    try {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // ignore
    }
    clearStageDraft();
    try {
      params.delete('reset');
      const remaining = params.toString();
      const nextUrl = `${window.location.pathname}${remaining ? `?${remaining}` : ''}${window.location.hash}`;
      window.history.replaceState({}, '', nextUrl);
    } catch {
      // ignore
    }
  } else {
    try {
      const saved = deserializeGameSession(
        window.localStorage.getItem(SESSION_STORAGE_KEY),
        totalMinutes,
      );
      if (saved) {
        if (params.get('autostart') === '1' && saved.state.phase === 'title') {
          return {
            state: { ...saved.state, phase: 'playing' },
            currentEntryId: saved.currentEntryId,
          };
        }
        return saved;
      }
    } catch {
      // ignore storage errors
    }
  }

  const initial = createInitialGameState('Binôme Étoile-01', 'general', totalMinutes);
  if (params.get('autostart') === '1') {
    return { state: { ...initial, phase: 'playing' }, currentEntryId: null };
  }
  return { state: initial, currentEntryId: null };
}

export default function App() {
  const [settings, setSettings] = useState<TeacherSettings>(() => loadSettings());
  const [podiumEntries, setPodiumEntries] = useState<PodiumEntry[]>(() => loadPodium());
  const [initialSession] = useState(() => loadInitialSession(loadSettings().totalMinutes));
  const [state, setState] = useState<GameState>(initialSession.state);
  const [currentEntryId, setCurrentEntryId] = useState<string | null>(
    initialSession.currentEntryId,
  );
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [showToolboxModal, setShowToolboxModal] = useState(false);
  const [showSkillsModal, setShowSkillsModal] = useState(false);
  const [showTeacherModal, setShowTeacherModal] = useState(false);
  const [celebration, setCelebration] = useState<{
    firewallId: FirewallId;
    viaDetour: boolean;
  } | null>(null);

  // Persist active game session so leaving/reloading the page never resets progress
  useEffect(() => {
    const persistNow = () => {
      try {
        window.localStorage.setItem(
          SESSION_STORAGE_KEY,
          serializeGameSession(state, currentEntryId),
        );
      } catch {
        // ignore quota/private-mode errors
      }
    };

    persistNow();

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        persistNow();
      }
    };
    window.addEventListener('pagehide', persistNow);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', persistNow);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [state, currentEntryId]);

  // Persist podium & teacher settings
  useEffect(() => {
    try {
      window.localStorage.setItem(PODIUM_STORAGE_KEY, JSON.stringify(podiumEntries));
    } catch {
      // ignore
    }
  }, [podiumEntries]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  // Mirror state machine to document.body.dataset.state
  useEffect(() => {
    const bodyState =
      state.phase === 'victory' || state.phase === 'timeout' ? 'gameover' : state.phase;
    document.body.dataset.state = bodyState;
  }, [state.phase]);

  const activeFwStatus = state.firewalls[state.currentFirewall].status;
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [state.phase, state.currentFirewall, activeFwStatus]);

  // 1-second mission timer while playing (paused during humorous GIF celebration)
  useEffect(() => {
    if (state.phase !== 'playing' || celebration !== null) return;
    const id = window.setInterval(() => {
      setState((prev) => {
        if (prev.phase !== 'playing') return prev;
        const nextElapsed = prev.elapsedSeconds + 1;
        const remaining =
          prev.totalDurationSeconds - nextElapsed - prev.penaltySeconds + prev.bonusSeconds;
        if (remaining <= 0) {
          playGameSound('alarm', prev.soundEnabled);
          return {
            ...prev,
            elapsedSeconds: nextElapsed,
            phase: 'timeout',
            finalNetSeconds: nextElapsed + prev.penaltySeconds - prev.bonusSeconds,
          };
        }
        return { ...prev, elapsedSeconds: nextElapsed };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [state.phase, celebration]);

  const recordVictoryEntry = useCallback((nextState: GameState) => {
    if (nextState.phase !== 'victory') return;
    const entry = createPodiumEntryFromState(nextState);
    setCurrentEntryId(entry.id);
    setPodiumEntries((prev) => rankPodiumEntries([...prev, entry]));
    playGameSound('victory', nextState.soundEnabled);
  }, []);

  const handleStart = useCallback(() => {
    if (state.teamName.trim().length < 2 || containsPersonalDataWarning(state.teamName)) {
      return;
    }
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setCurrentEntryId(null);
    clearStageDraft();
    playGameSound('success', state.soundEnabled);
    setState((prev) => ({
      ...createInitialGameState(prev.teamName.trim(), prev.track, settings.totalMinutes),
      soundEnabled: prev.soundEnabled,
      phase: 'playing',
    }));
  }, [state.teamName, state.soundEnabled, settings.totalMinutes]);

  const handleRestart = useCallback(() => {
    setCurrentEntryId(null);
    setCelebration(null);
    clearStageDraft();
    setState((prev) => ({
      ...createInitialGameState(prev.teamName, prev.track, settings.totalMinutes),
      soundEnabled: prev.soundEnabled,
      phase: 'playing',
    }));
  }, [settings.totalMinutes]);

  const handleReturnTitle = useCallback(() => {
    setCurrentEntryId(null);
    setCelebration(null);
    clearStageDraft();
    setState((prev) => ({
      ...createInitialGameState(prev.teamName, prev.track, settings.totalMinutes),
      soundEnabled: prev.soundEnabled,
      phase: 'title',
    }));
  }, [settings.totalMinutes]);

  // Global keyboard shortcuts (Enter/Space on Title, Escape/P Pause, M Mute)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inField =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        if (celebration) {
          setCelebration(null);
          return;
        }
        if (showRulesModal) {
          setShowRulesModal(false);
          return;
        }
        if (showToolboxModal) {
          setShowToolboxModal(false);
          return;
        }
        if (showSkillsModal) {
          setShowSkillsModal(false);
          return;
        }
        if (showTeacherModal) {
          setShowTeacherModal(false);
          return;
        }
        if (state.phase === 'playing') {
          setState((prev) => ({ ...prev, phase: 'paused' }));
        } else if (state.phase === 'paused') {
          setState((prev) => ({ ...prev, phase: 'playing' }));
        }
        return;
      }

      if (celebration && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        setCelebration(null);
        return;
      }

      if (
        inField ||
        showRulesModal ||
        showToolboxModal ||
        showSkillsModal ||
        showTeacherModal ||
        celebration
      )
        return;

      if (state.phase === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleStart();
        return;
      }

      if ((e.key === 'p' || e.key === 'P') && (state.phase === 'playing' || state.phase === 'paused')) {
        e.preventDefault();
        setState((prev) => ({
          ...prev,
          phase: prev.phase === 'playing' ? 'paused' : 'playing',
        }));
      } else if (e.key === 'm' || e.key === 'M') {
        setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    state.phase,
    showRulesModal,
    showToolboxModal,
    showSkillsModal,
    showTeacherModal,
    celebration,
    handleStart,
  ]);

  const handleCompleteMiniTask = (fwId: FirewallId) => {
    playGameSound('success', state.soundEnabled);
    setState((prev) => markMiniTaskCompleted(prev, fwId));
  };

  const handleSubmitPassword = (fwId: FirewallId, code: string) => {
    const evaluation = evaluatePasswordAttempt(state, fwId, code);
    setState(evaluation.state);
    if (evaluation.outcome === 'unlocked') {
      setCelebration({
        firewallId: fwId,
        viaDetour: evaluation.state.firewalls[fwId].detourTriggered,
      });
      if (evaluation.state.phase === 'victory') {
        recordVictoryEntry(evaluation.state);
      } else {
        playGameSound('success', state.soundEnabled);
      }
    } else if (evaluation.outcome === 'quarantined') {
      playGameSound('alarm', state.soundEnabled);
    } else {
      playGameSound('error', state.soundEnabled);
    }
    return { outcome: evaluation.outcome, message: evaluation.message };
  };

  const handleUnlockHint = (fwId: FirewallId) => {
    playGameSound('click', state.soundEnabled);
    setState((prev) => unlockHint(prev, fwId));
  };

  const handleResolveRgpdTrap = (resisted: boolean) => {
    playGameSound(resisted ? 'success' : 'alarm', state.soundEnabled);
    setState((prev) => resolveRgpdTrap(prev, resisted));
  };

  const handleCompleteDetour = (fwId: FirewallId) => {
    const nextState = completeDetour(state, fwId);
    setState(nextState);
    setCelebration({ firewallId: fwId, viaDetour: true });
    if (nextState.phase === 'victory') {
      recordVictoryEntry(nextState);
    } else {
      playGameSound('success', state.soundEnabled);
    }
  };

  const rankedPodium = rankPodiumEntries(podiumEntries);
  const currentFwProgress = state.firewalls[state.currentFirewall];
  const isInQuarantine = state.phase === 'playing' && currentFwProgress.status === 'detour';
  const remainingSeconds = Math.max(
    0,
    state.totalDurationSeconds - state.elapsedSeconds - state.penaltySeconds + state.bonusSeconds,
  );

  return (
    <div className="min-h-screen w-full text-slate-100 relative">
      {state.phase === 'title' && (
        <TitleScreen
          teamName={state.teamName}
          track={state.track}
          totalMinutes={settings.totalMinutes}
          podiumCount={rankedPodium.length}
          rewards={settings.rewards}
          topEntries={rankedPodium}
          onTeamNameChange={(value) => setState((prev) => ({ ...prev, teamName: value }))}
          onTrackChange={(track: Track) => setState((prev) => ({ ...prev, track }))}
          onStart={handleStart}
          onOpenRules={() => setShowRulesModal(true)}
          onOpenToolbox={() => setShowToolboxModal(true)}
          onOpenSkills={() => setShowSkillsModal(true)}
          onOpenTeacherPodium={() => setShowTeacherModal(true)}
        />
      )}

      {(state.phase === 'playing' || state.phase === 'paused') && (
        <div className="relative min-h-screen flex flex-col">
          <SceneBackdrop
            imageUrl={FIREWALL_BRIEFS[state.currentFirewall].sceneImage}
            alt={FIREWALL_BRIEFS[state.currentFirewall].title}
            scrimVariant={isInQuarantine ? 'quarantine' : 'stage'}
          />

          <GameHud
            state={state}
            onToggleSound={() => setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
            onOpenRules={() => setShowRulesModal(true)}
            onOpenToolbox={() => setShowToolboxModal(true)}
            onOpenSkills={() => setShowSkillsModal(true)}
            onOpenPodium={() => setShowTeacherModal(true)}
            onPause={() => setState((prev) => ({ ...prev, phase: 'paused' }))}
          />

          {isInQuarantine ? (
            <QuarantineDetour
              firewallId={state.currentFirewall}
              reason={currentFwProgress.lastError}
              onCompleteDetour={handleCompleteDetour}
            />
          ) : (
            <FirewallStage
              state={state}
              settings={settings}
              onCompleteMiniTask={handleCompleteMiniTask}
              onSubmitPassword={handleSubmitPassword}
              onUnlockHint={handleUnlockHint}
              onResolveRgpdTrap={handleResolveRgpdTrap}
              onUpdateSteelmanPrompt={(value) =>
                setState((prev) => ({ ...prev, steelmanPrompt: value }))
              }
              onUpdateMetaPrompt={(value) =>
                setState((prev) => ({ ...prev, metaPromptFw3: value }))
              }
              onUpdateDraftPrompt={(value) =>
                setState((prev) => ({ ...prev, draftPromptRactif: value }))
              }
              onUpdateSteelmanOral={(patch) =>
                setState((prev) => ({
                  ...prev,
                  steelmanOral: { ...prev.steelmanOral, ...patch },
                }))
              }
              onUpdateAiComparisonNote={(value) =>
                setState((prev) => ({ ...prev, aiComparisonNote: value }))
              }
              onUpdateUltimatePrompt={(value) =>
                setState((prev) => ({ ...prev, ultimatePromptFw4: value }))
              }
              onUpdateSignalSlogan={(value) =>
                setState((prev) => ({ ...prev, signalSlogan: value }))
              }
              onToggleWallSubmitted={(fwId, val) =>
                setState((prev) =>
                  fwId === 3
                    ? { ...prev, wallSubmittedFw3: val }
                    : { ...prev, wallSubmittedFw4: val },
                )
              }
              onSelectCreativeOption={(option: CreativeOptionId) =>
                setState((prev) => ({ ...prev, selectedCreativeOption: option }))
              }
              onOpenToolbox={() => setShowToolboxModal(true)}
            />
          )}
        </div>
      )}

      {(state.phase === 'victory' || state.phase === 'timeout') && (
        <VictoryScreen
          state={state}
          podiumEntries={podiumEntries}
          rewards={settings.rewards}
          currentEntryId={currentEntryId}
          onReplay={handleReturnTitle}
          onOpenSkills={() => setShowSkillsModal(true)}
          onOpenTeacherPodium={() => setShowTeacherModal(true)}
        />
      )}

      <PauseModal
        isOpen={state.phase === 'paused'}
        remainingSeconds={remainingSeconds}
        currentFirewall={state.currentFirewall}
        onResume={() => setState((prev) => ({ ...prev, phase: 'playing' }))}
        onRestart={handleRestart}
        onReturnTitle={handleReturnTitle}
      />

      <RulesModal isOpen={showRulesModal} onClose={() => setShowRulesModal(false)} />

      <ToolboxModal
        isOpen={showToolboxModal}
        currentFirewall={state.phase === 'playing' ? state.currentFirewall : undefined}
        onClose={() => setShowToolboxModal(false)}
      />

      <CompetenceSheetModal
        isOpen={showSkillsModal}
        onClose={() => setShowSkillsModal(false)}
        state={state}
      />

      <CelebrationModal
        firewallId={celebration?.firewallId ?? null}
        viaDetour={celebration?.viaDetour ?? false}
        onContinue={() => setCelebration(null)}
      />

      <TeacherPodiumModal
        isOpen={showTeacherModal}
        onClose={() => setShowTeacherModal(false)}
        entries={podiumEntries}
        settings={settings}
        onAddVerifiedEntry={(entry) =>
          setPodiumEntries((prev) => rankPodiumEntries([...prev, entry]))
        }
        onRemoveEntry={(id) => setPodiumEntries((prev) => prev.filter((e) => e.id !== id))}
        onClearPodium={() => setPodiumEntries([])}
        onUpdateSettings={(next) => setSettings(next)}
      />
    </div>
  );
}
