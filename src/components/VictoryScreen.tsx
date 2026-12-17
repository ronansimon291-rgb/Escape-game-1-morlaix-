import React, { useState } from 'react';
import {
  Award,
  Check,
  Clipboard,
  ClipboardList,
  Download,
  RotateCcw,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import { FIREWALL_BRIEFS, SCENE_IMAGES } from '../game/data';
import {
  countDetours,
  countHintsUsed,
  formatTimeMMSS,
  getRewardForRank,
  rankPodiumEntries,
} from '../game/engine';
import type { FirewallId, GameState, PodiumEntry, RewardTier } from '../game/types';
import { MedalEmblem } from './BrandEmblem';
import { SceneBackdrop } from './SceneBackdrop';

interface VictoryScreenProps {
  state: GameState;
  podiumEntries: PodiumEntry[];
  rewards: [RewardTier, RewardTier, RewardTier];
  currentEntryId: string | null;
  onReplay: () => void;
  onOpenSkills: () => void;
  onOpenTeacherPodium: () => void;
}

export const VictoryScreen: React.FC<VictoryScreenProps> = ({
  state,
  podiumEntries,
  rewards,
  currentEntryId,
  onReplay,
  onOpenSkills,
  onOpenTeacherPodium,
}) => {
  const [copied, setCopied] = useState(false);

  const isTimeout = state.phase === 'timeout';
  const ranked = rankPodiumEntries(podiumEntries);
  const myIndex = currentEntryId ? ranked.findIndex((e) => e.id === currentEntryId) : -1;
  const myRank = myIndex >= 0 ? myIndex + 1 : null;
  const myReward = myRank ? getRewardForRank(myRank, rewards) : null;

  const netSeconds = state.finalNetSeconds ?? state.elapsedSeconds;
  const detoursCount = countDetours(state);
  const hintsUsed = countHintsUsed(state);

  const handleCopyCode = () => {
    if (!state.victoryCode) return;
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(state.victoryCode);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadDiploma = () => {
    const medalText = myReward
      ? `PODIUM TOP 3 — ${myReward.rank === 1 ? '1re PLACE (OR)' : `${myReward.rank}e PLACE (${myReward.medal})`} : ${myReward.title}`
      : 'MISSION ACCOMPLIE — ARCHITECTE IA DE NOËL';
    const prizeLine = myReward ? myReward.prize : 'Séances 1 à 4 validées · Réflexes RGPD, Sources et RACTIF';
    const safeName = (state.teamName || 'Binôme').replace(/[<>&"']/g, '');
    const safeCode = (state.victoryCode || '').replace(/[<>&"']/g, '');
    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="760" viewBox="0 0 1200 760">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#07111F"/>
      <stop offset="55%" stop-color="#0B192C"/>
      <stop offset="100%" stop-color="#132B4A"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="760" fill="url(#bg)"/>
  <rect x="34" y="34" width="1132" height="692" rx="18" fill="none" stroke="#F4B400" stroke-width="3"/>
  <rect x="48" y="48" width="1104" height="664" rx="12" fill="none" stroke="#1E88E5" stroke-opacity="0.45" stroke-width="1.5"/>
  <text x="600" y="135" text-anchor="middle" fill="#F4B400" font-family="Montserrat, Arial, sans-serif" font-size="22" font-weight="700" letter-spacing="4">OPÉRATION SANTA-GPT · ESCAPE GAME CYBER-NOËL</text>
  <text x="600" y="215" text-anchor="middle" fill="#FFFFFF" font-family="Montserrat, Arial, sans-serif" font-size="46" font-weight="800">DIPLÔME D’ARCHITECTE IA</text>
  <text x="600" y="275" text-anchor="middle" fill="#93C5FD" font-family="Open Sans, Arial, sans-serif" font-size="24">Décerné au binôme</text>
  <text x="600" y="350" text-anchor="middle" fill="#FFFFFF" font-family="Montserrat, Arial, sans-serif" font-size="54" font-weight="800">${safeName}</text>
  <text x="600" y="410" text-anchor="middle" fill="#F4B400" font-family="Montserrat, Arial, sans-serif" font-size="23" font-weight="700">${medalText}</text>
  <text x="600" y="452" text-anchor="middle" fill="#CBD5E1" font-family="Open Sans, Arial, sans-serif" font-size="19">${prizeLine}</text>
  <rect x="190" y="495" width="820" height="106" rx="12" fill="#07111F" stroke="#38BDF8" stroke-opacity="0.3"/>
  <text x="330" y="538" text-anchor="middle" fill="#94A3B8" font-family="Open Sans, Arial, sans-serif" font-size="16">CHRONO NET</text>
  <text x="330" y="578" text-anchor="middle" fill="#FFFFFF" font-family="monospace" font-size="30" font-weight="700">${formatTimeMMSS(netSeconds)}</text>
  <text x="600" y="538" text-anchor="middle" fill="#94A3B8" font-family="Open Sans, Arial, sans-serif" font-size="16">PARCOURS</text>
  <text x="600" y="578" text-anchor="middle" fill="#34D399" font-family="Montserrat, Arial, sans-serif" font-size="22" font-weight="700">${detoursCount === 0 ? 'VOIE EXPRESS' : `${detoursCount} DÉTOUR(S)`}</text>
  <text x="870" y="538" text-anchor="middle" fill="#94A3B8" font-family="Open Sans, Arial, sans-serif" font-size="16">SCORE MAÎTRISE</text>
  <text x="870" y="578" text-anchor="middle" fill="#F4B400" font-family="monospace" font-size="30" font-weight="700">${state.finalScore ?? 0}/1000</text>
  <text x="600" y="660" text-anchor="middle" fill="#94A3B8" font-family="monospace" font-size="17">CODE CHRONO CERTIFIÉ : ${safeCode}</text>
</svg>`;

    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `diplome-santa-gpt-${safeName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'binome'}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="relative min-h-screen w-full px-4 sm:px-8 py-8 flex items-center justify-center">
      <SceneBackdrop
        imageUrl={SCENE_IMAGES.victory}
        alt="Traîneau du Père Noël décollant sous les aurores boréales"
        scrimVariant="victory"
        celebrate={!isTimeout}
      />

      <div className="relative z-10 w-full max-w-5xl bg-[#0E1F36]/94 border border-sky-200/20 rounded-2xl p-6 sm:p-8 shadow-[0_24px_64px_rgba(0,0,0,0.65)] flex flex-col gap-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-sky-200/15">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#F4B400]">
              {isTimeout ? 'Temps écoulé · Minuit au Pôle Nord' : 'Mission Accomplie · Tournée de Noël Sauvée'}
            </div>
            <h1 className="font-[Montserrat] font-extrabold text-2xl sm:text-4xl text-white mt-1">
              {isTimeout
                ? 'Le compte à rebours est terminé !'
                : `Bravo ${state.teamName} !`}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 mt-2 max-w-[68ch]">
              {isTimeout
                ? `Le traîneau n’a pas encore décollé dans les ${Math.max(1, Math.round(state.totalDurationSeconds / 60))} minutes imparties. Analysez vos pare-feu franchis et tentez un nouveau chrono !`
                : 'Grâce à vos réflexes de pilotes (RGPD, vérification des sources, débat Steelman à l’oral, méthode RACTIF et création responsable), SANTA-GPT est réparé et le traîneau vient de décoller.'}
            </p>
          </div>

          {!isTimeout && (
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#F4B400]/12 border border-[#F4B400]/45">
              <Trophy className="w-7 h-7 text-[#F4B400] shrink-0" />
              <div>
                <div className="text-[11px] uppercase tracking-wider font-bold text-[#F4B400]">
                  Badge débloqué
                </div>
                <div className="font-[Montserrat] font-extrabold text-xs sm:text-sm text-white">
                  Architecte IA de Noël · Séances 1 à 4
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Reward highlight if in Top 3 */}
        {!isTimeout && myReward && (
          <div className="p-5 rounded-xl bg-[#07111F]/90 border border-[#F4B400]/60 flex flex-col sm:flex-row sm:items-center gap-4">
            <MedalEmblem rank={myReward.rank} size={52} />
            <div className="flex-1">
              <div className="text-xs font-bold uppercase tracking-wider text-[#F4B400]">
                Récompense Top 3 débloquée · {myReward.rank === 1 ? '1re place' : `${myReward.rank}e place`} ({myReward.medal})
              </div>
              <div className="font-[Montserrat] font-extrabold text-lg sm:text-xl text-white mt-0.5">
                {myReward.title}
              </div>
              <p className="text-sm text-amber-100 mt-1">{myReward.prize}</p>
            </div>
          </div>
        )}

        {/* Key Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="p-4 rounded-xl bg-[#07111F]/85 border border-sky-200/12">
            <div className="text-xs text-slate-400">Chrono net officiel</div>
            <div className="font-mono font-bold text-2xl text-white tabular-nums mt-1">
              {formatTimeMMSS(netSeconds)}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              Brut {formatTimeMMSS(state.elapsedSeconds)} · +{state.penaltySeconds}s / −{state.bonusSeconds}s
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#07111F]/85 border border-sky-200/12">
            <div className="text-xs text-slate-400">Parcours emprunté</div>
            <div className="font-[Montserrat] font-extrabold text-xl text-white mt-1">
              {detoursCount === 0 ? 'Voie Express' : `${detoursCount} Quarantaine${detoursCount > 1 ? 's' : ''}`}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              {detoursCount === 0 ? 'Aucun détour subi' : 'Énigmes de secours résolues'}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#07111F]/85 border border-sky-200/12">
            <div className="text-xs text-slate-400">Score de maîtrise</div>
            <div className="font-mono font-bold text-2xl text-[#F4B400] tabular-nums mt-1">
              {state.finalScore ?? 0}
              <span className="text-sm text-slate-400">/1000</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              {hintsUsed} indice{hintsUsed > 1 ? 's' : ''} utilisé{hintsUsed > 1 ? 's' : ''}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#07111F]/85 border border-sky-200/12">
            <div className="text-xs text-slate-400">Réflexe RGPD</div>
            <div className="font-[Montserrat] font-bold text-lg text-white mt-1">
              {state.rgpdTrapStatus === 'resisted'
                ? 'Piège déjoué'
                : state.rgpdTrapStatus === 'failed'
                  ? 'Corrigé en Sas'
                  : 'Sécurisé'}
            </div>
            <div className="text-[11px] text-[#34D399] mt-1">
              Filière {state.track === 'general' ? 'Bac Général' : 'Lycée Pro'}
            </div>
          </div>
        </div>

        {/* Ready-to-Present Steelman Oral Argument Sheet (if completed in FW2) */}
        {(state.steelmanOral.thesis.trim().length > 0 ||
          state.steelmanOral.steelmanCounter.trim().length > 0) && (
          <div className="p-5 rounded-xl bg-[#07111F]/88 border border-[#38BDF8]/35 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                  Synthèse prête pour votre passage à l’oral · Effet Steelman
                </div>
                <h2 className="font-[Montserrat] font-bold text-base text-white">
                  Votre argumentaire oral en 3 temps (Pare-feu 2)
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded bg-[#162E4D] border border-sky-200/20 text-xs font-bold text-amber-200">
                Position :{' '}
                {state.steelmanOral.stance === 'pour'
                  ? 'Pour'
                  : state.steelmanOral.stance === 'contre'
                    ? 'Contre'
                    : 'Nuancé / Encadré'}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-[#11243E]/75 border border-sky-200/12">
                <div className="font-bold text-sky-300 mb-1">1 · Notre thèse</div>
                <p className="text-slate-200 leading-relaxed">{state.steelmanOral.thesis}</p>
              </div>
              <div className="p-3 rounded-lg bg-[#11243E]/75 border border-[#F4B400]/25">
                <div className="font-bold text-[#F4B400] mb-1">2 · Contre-argument Steelman</div>
                <p className="text-slate-200 leading-relaxed">
                  {state.steelmanOral.steelmanCounter}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#11243E]/75 border border-emerald-400/25">
                <div className="font-bold text-[#34D399] mb-1">3 · Réfutation / Nuance orale</div>
                <p className="text-slate-200 leading-relaxed">
                  {state.steelmanOral.oralRebuttal}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Validated Ultimate Prompt Synthesis (FW4) */}
        {state.ultimatePromptFw4.trim().length > 0 && (
          <div className="p-5 rounded-xl bg-[#07111F]/88 border border-[#F4B400]/40 flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#F4B400]">
                  Dernier test avant décollage · Prompt Ultime validé (Pare-feu 4)
                </div>
                <h2 className="font-[Montserrat] font-bold text-base text-white">
                  Votre prompt complet « bien réviser avec l’IA »
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded bg-[#1E8A5B]/20 border border-[#34D399]/50 text-xs font-bold text-[#6EE7B7]">
                RACTIF · Mot-graine · Steelman · Sobre · Sources
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed bg-[#11243E]/70 p-3.5 rounded-lg border border-sky-200/12">
              {state.ultimatePromptFw4}
            </p>
          </div>
        )}

        {/* Route Map & Tamper-Resistant Victory Code */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Route Breakdown */}
          <div className="lg:col-span-6 p-4 rounded-xl bg-[#07111F]/80 border border-sky-200/12 flex flex-col gap-3">
            <h2 className="font-[Montserrat] font-bold text-sm uppercase tracking-wider text-slate-300">
              Feuille de route de votre binôme
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              {([1, 2, 3, 4] as FirewallId[]).map((id) => {
                const fw = state.firewalls[id];
                const label =
                  fw.status === 'cleared_fast'
                    ? 'Voie rapide'
                    : fw.status === 'cleared_detour'
                      ? 'Via Quarantaine'
                      : 'Non franchi';
                const color =
                  fw.status === 'cleared_fast'
                    ? 'text-[#34D399]'
                    : fw.status === 'cleared_detour'
                      ? 'text-[#FFA94D]'
                      : 'text-slate-400';
                return (
                  <div
                    key={id}
                    className="p-3 rounded-lg bg-[#11243E]/70 border border-sky-200/10"
                  >
                    <div className="text-xs font-bold text-white">
                      {FIREWALL_BRIEFS[id].shortTitle}
                    </div>
                    <div className={`text-xs font-semibold mt-0.5 ${color}`}>{label}</div>
                  </div>
                );
              })}
            </div>

            {!isTimeout && state.victoryCode && (
              <div className="mt-1 p-3.5 rounded-lg bg-[#11243E] border border-[#F4B400]/35 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#F4B400] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Code Chrono Certifié (à communiquer à l’enseignant)</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#07111F] hover:bg-[#1A3354] text-xs font-semibold text-white"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-[#34D399]" /> : <Clipboard className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copié' : 'Copier'}</span>
                  </button>
                </div>
                <div
                  data-testid="victory-code"
                  className="font-mono font-bold text-sm sm:text-base text-white tracking-wider break-all"
                >
                  {state.victoryCode}
                </div>
              </div>
            )}
          </div>

          {/* Live Top 3 Podium */}
          <div className="lg:col-span-6 p-4 rounded-xl bg-[#07111F]/80 border border-sky-200/12 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-[Montserrat] font-bold text-sm uppercase tracking-wider text-slate-300">
                Podium des 3 Binômes les Plus Rapides
              </h2>
              <button
                type="button"
                onClick={onOpenTeacherPodium}
                className="text-xs font-semibold text-sky-300 hover:text-white underline whitespace-nowrap shrink-0"
              >
                Ouvrir le tableau complet
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              {([0, 1, 2] as const).map((idx) => {
                const entry = ranked[idx];
                const reward = rewards[idx];
                const isMine = entry && entry.id === currentEntryId;
                return (
                  <div
                    key={idx}
                    className={`p-3 rounded-lg border flex items-center gap-3 ${
                      isMine
                        ? 'bg-[#1E8A5B]/20 border-[#34D399]/60'
                        : 'bg-[#11243E]/70 border-sky-200/10'
                    }`}
                  >
                    <MedalEmblem rank={reward.rank} size={34} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-[Montserrat] font-bold text-sm text-white truncate">
                          {entry ? entry.teamName : 'Place disponible'}
                        </span>
                        <span className="font-mono font-bold text-sm text-[#F4B400] tabular-nums shrink-0">
                          {entry ? formatTimeMMSS(entry.netSeconds) : '—'}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 truncate mt-0.5">
                        {entry
                          ? `${entry.track === 'general' ? 'Bac Général' : 'Lycée Pro'} · ${entry.detoursCount} détour(s) · ${reward.title}`
                          : reward.prize}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-sky-200/15">
          <div className="flex flex-wrap items-center gap-3">
            {!isTimeout && (
              <button
                type="button"
                onClick={handleDownloadDiploma}
                className="min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F4B400] hover:bg-[#DFA500] text-[#07111F] font-[Montserrat] font-extrabold text-sm transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>Télécharger notre diplôme</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenSkills}
              className="min-h-[48px] inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1E88E5] hover:bg-[#1976D2] text-white font-[Montserrat] font-bold text-sm transition-colors whitespace-nowrap"
            >
              <ClipboardList className="w-4 h-4" />
              <span>Fiche Bilan Compétences</span>
            </button>
            <button
              type="button"
              onClick={onOpenTeacherPodium}
              className="min-h-[48px] inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#162E4D] hover:bg-[#1F3F68] border border-sky-200/20 text-white font-[Montserrat] font-bold text-sm transition-colors whitespace-nowrap"
            >
              <Award className="w-4 h-4 text-[#F4B400]" />
              <span>Espace Enseignant &amp; Export HTML</span>
            </button>
          </div>

          <button
            type="button"
            data-start="true"
            onClick={onReplay}
            className="min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1E8A5B] hover:bg-[#19784E] text-white font-[Montserrat] font-extrabold text-sm transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Nouvelle partie</span>
          </button>
        </div>
      </div>
    </main>
  );
};
