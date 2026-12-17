import React from 'react';
import {
  Award,
  BookOpen,
  Check,
  ClipboardList,
  Clock,
  Lock,
  Pause,
  ShieldAlert,
  Volume2,
  VolumeX,
  Wrench,
} from 'lucide-react';
import { FIREWALL_BRIEFS } from '../game/data';
import { formatTimeMMSS } from '../game/engine';
import type { FirewallId, GameState } from '../game/types';
import { BrandEmblem, ShieldSocketPip } from './BrandEmblem';

interface GameHudProps {
  state: GameState;
  onToggleSound: () => void;
  onOpenRules: () => void;
  onOpenToolbox: () => void;
  onOpenSkills: () => void;
  onOpenPodium: () => void;
  onPause: () => void;
}

const FIREWALL_IDS: FirewallId[] = [1, 2, 3, 4];

export const GameHud: React.FC<GameHudProps> = ({
  state,
  onToggleSound,
  onOpenRules,
  onOpenToolbox,
  onOpenSkills,
  onOpenPodium,
  onPause,
}) => {
  const remainingSeconds = Math.max(
    0,
    state.totalDurationSeconds - state.elapsedSeconds - state.penaltySeconds + state.bonusSeconds,
  );
  const isCriticalTime = remainingSeconds <= 300;
  const currentFw = state.firewalls[state.currentFirewall];
  const attemptsLeft = Math.max(0, currentFw.maxDirectAttempts - currentFw.attemptsUsed);
  const netAdjustment = state.penaltySeconds - state.bonusSeconds;

  return (
    <div className="relative z-20 w-full bg-[#07111F]/94 border-b border-sky-200/15 px-4 sm:px-6 py-3">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Emblem + Team/Track unboxed metadata */}
        <div className="flex items-center gap-4 min-w-0">
          <BrandEmblem compact />
          <div className="hidden md:flex items-center gap-2 text-xs text-slate-300 truncate">
            <span className="font-semibold text-white truncate max-w-[140px]">
              {state.teamName}
            </span>
            <span aria-hidden="true" className="text-slate-500">·</span>
            <span
              className={
                state.track === 'general' ? 'text-[#60B4FF] font-semibold' : 'text-[#FFA94D] font-semibold'
              }
            >
              {state.track === 'general' ? 'Bac Général' : 'Lycée Pro'}
            </span>
          </div>
        </div>

        {/* Center: Branching 4-Firewall Route Progress Map */}
        <nav aria-label="Progression des 4 pare-feu" className="flex items-center gap-1.5 sm:gap-2">
          {FIREWALL_IDS.map((id, index) => {
            const fw = state.firewalls[id];
            const isCurrent = state.currentFirewall === id && state.phase === 'playing';
            const statusLabel =
              fw.status === 'cleared_fast'
                ? 'Voie rapide validée'
                : fw.status === 'cleared_detour'
                  ? 'Validé via quarantaine'
                  : fw.status === 'detour'
                    ? 'En quarantaine'
                    : fw.status === 'active'
                      ? 'Actif'
                      : 'Verrouillé';

            const nodeClasses =
              fw.status === 'cleared_fast'
                ? 'bg-[#1E8A5B] border-[#34D399]/60 text-white'
                : fw.status === 'cleared_detour'
                  ? 'bg-[#F57C00]/85 border-amber-300/60 text-white'
                  : fw.status === 'detour'
                    ? 'bg-[#D92638] border-red-300/80 text-white animate-alert-pulse'
                    : isCurrent
                      ? 'bg-[#1E88E5] border-sky-200/70 text-white'
                      : 'bg-[#11243E] border-sky-200/15 text-slate-400';

            return (
              <React.Fragment key={id}>
                <div
                  title={`${FIREWALL_BRIEFS[id].shortTitle} — ${statusLabel}`}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-bold tabular-nums transition-colors ${nodeClasses}`}
                >
                  {fw.status === 'cleared_fast' || fw.status === 'cleared_detour' ? (
                    <Check className="w-3.5 h-3.5 shrink-0" />
                  ) : fw.status === 'detour' ? (
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                  ) : fw.status === 'locked' ? (
                    <Lock className="w-3 h-3 shrink-0 opacity-75" />
                  ) : null}
                  <span className="whitespace-nowrap">PF{id}</span>
                  {fw.detourTriggered && (
                    <span className="hidden lg:inline text-[10px] font-semibold opacity-90">
                      Détour
                    </span>
                  )}
                </div>
                {index < FIREWALL_IDS.length - 1 && (
                  <div
                    aria-hidden="true"
                    className={`w-3 sm:w-5 h-0.5 ${
                      fw.status === 'cleared_fast'
                        ? 'bg-[#1E8A5B]'
                        : fw.status === 'cleared_detour'
                          ? 'bg-[#F57C00]'
                          : 'bg-slate-700'
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </nav>

        {/* Right: Shields, Countdown Timer, Compact Utility Icons */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          {/* Shield sockets (direct attempts before quarantine) */}
          <div
            className="hidden sm:flex items-center gap-1.5"
            title="Essais directs restants sur ce pare-feu avant Sas de Quarantaine"
          >
            <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mr-0.5">
              Essais
            </span>
            {Array.from({ length: currentFw.maxDirectAttempts }, (_, slot) => {
              const pipState =
                currentFw.status === 'detour'
                  ? 'empty'
                  : slot < attemptsLeft
                    ? 'full'
                    : 'cracked';
              return <ShieldSocketPip key={slot} state={pipState} />;
            })}
          </div>

          {/* Countdown Timer */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#11243E] border border-sky-200/15">
            <Clock
              className={`w-4 h-4 shrink-0 ${
                isCriticalTime ? 'text-[#FF6B7A]' : 'text-[#F4B400]'
              }`}
            />
            <span
              data-testid="hud-timer"
              className={`font-mono font-bold text-base sm:text-lg tabular-nums ${
                isCriticalTime ? 'text-[#FF6B7A]' : 'text-white'
              }`}
            >
              {formatTimeMMSS(remainingSeconds)}
            </span>
            {netAdjustment !== 0 && (
              <span
                className={`text-xs font-mono tabular-nums font-semibold ${
                  netAdjustment > 0 ? 'text-[#FF7B88]' : 'text-[#34D399]'
                }`}
              >
                {netAdjustment > 0 ? `+${netAdjustment}s` : `${netAdjustment}s`}
              </span>
            )}
          </div>

          {/* Compact utility controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenRules();
              }}
              aria-label="Règles et RGPD"
              title="Règles & RGPD"
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg bg-[#11243E] hover:bg-[#1A3354] border border-sky-200/15 text-slate-200 transition-colors focus-visible:outline-2 focus-visible:outline-[#F4B400]"
            >
              <BookOpen className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenToolbox();
              }}
              aria-label="Boîte à outils et techniques IA"
              title="Boîte à outils IA (Méta-prompt, Steelman, Mots-graines…)"
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg bg-[#11243E] hover:bg-[#1A3354] border border-sky-200/15 text-[#F4B400] transition-colors focus-visible:outline-2 focus-visible:outline-[#F4B400]"
            >
              <Wrench className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenSkills();
              }}
              aria-label="Fiche bilan des compétences"
              title="Fiche Bilan des Compétences"
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg bg-[#11243E] hover:bg-[#1A3354] border border-sky-200/15 text-[#38BDF8] transition-colors focus-visible:outline-2 focus-visible:outline-[#F4B400]"
            >
              <ClipboardList className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenPodium();
              }}
              aria-label="Podium Top 3 et Espace Enseignant"
              title="Podium Top 3"
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg bg-[#11243E] hover:bg-[#1A3354] border border-sky-200/15 text-[#F4B400] transition-colors focus-visible:outline-2 focus-visible:outline-[#F4B400]"
            >
              <Award className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleSound();
              }}
              aria-label={state.soundEnabled ? 'Couper le son' : 'Activer les effets sonores'}
              title={state.soundEnabled ? 'Son actif [M]' : 'Muet [M]'}
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg bg-[#11243E] hover:bg-[#1A3354] border border-sky-200/15 text-slate-200 transition-colors focus-visible:outline-2 focus-visible:outline-[#F4B400]"
            >
              {state.soundEnabled ? <Volume2 className="w-4 h-4 text-[#34D399]" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onPause();
              }}
              aria-label="Mettre la mission en pause"
              title="Pause [Échap]"
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg bg-[#11243E] hover:bg-[#1A3354] border border-sky-200/15 text-slate-200 transition-colors focus-visible:outline-2 focus-visible:outline-[#F4B400]"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
