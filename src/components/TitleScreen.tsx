import React from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  ClipboardList,
  Compass,
  Play,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { SCENE_IMAGES } from '../game/data';
import { containsPersonalDataWarning } from '../game/engine';
import type { PodiumEntry, RewardTier, Track } from '../game/types';
import { BrandEmblem, MedalEmblem } from './BrandEmblem';
import { SceneBackdrop } from './SceneBackdrop';

interface TitleScreenProps {
  teamName: string;
  track: Track;
  totalMinutes: number;
  podiumCount: number;
  rewards: [RewardTier, RewardTier, RewardTier];
  topEntries: PodiumEntry[];
  onTeamNameChange: (value: string) => void;
  onTrackChange: (track: Track) => void;
  onStart: () => void;
  onOpenRules: () => void;
  onOpenToolbox: () => void;
  onOpenSkills: () => void;
  onOpenTeacherPodium: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  teamName,
  track,
  totalMinutes,
  rewards,
  topEntries,
  onTeamNameChange,
  onTrackChange,
  onStart,
  onOpenRules,
  onOpenToolbox,
  onOpenSkills,
  onOpenTeacherPodium,
}) => {
  const rgpdWarning = containsPersonalDataWarning(teamName);
  const canStart = teamName.trim().length >= 2 && !rgpdWarning;

  return (
    <main className="relative min-h-screen w-full flex flex-col justify-between px-5 sm:px-8 lg:px-14 py-6 sm:py-9">
      <SceneBackdrop
        imageUrl={SCENE_IMAGES.title}
        alt="Centre de contrôle polaire du Pôle Nord sous les aurores boréales"
        scrimVariant="title"
      />

      {/* Top alert strip */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 max-w-6xl w-full mx-auto">
        <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-[#D92638]/20 border border-[#D92638]/55 text-red-100 text-xs sm:text-sm font-semibold animate-alert-pulse">
          <AlertTriangle className="w-4 h-4 text-[#FF6B7A] shrink-0" />
          <span>ALERTE ROUGE AU PÔLE NORD · VIRUS D’HALLUCINATIONS SUR SANTA-GPT</span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenToolbox}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#11243E]/90 hover:bg-[#1A3354] border border-sky-200/20 text-slate-100 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4B400]"
          >
            <Wrench className="w-4 h-4 text-[#F4B400]" />
            <span>Boîte à outils IA</span>
          </button>

          <button
            type="button"
            onClick={onOpenSkills}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#11243E]/90 hover:bg-[#1A3354] border border-sky-200/20 text-slate-100 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4B400]"
          >
            <ClipboardList className="w-4 h-4 text-[#38BDF8]" />
            <span>Fiche Compétences</span>
          </button>

          <button
            type="button"
            onClick={onOpenTeacherPodium}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#11243E]/90 hover:bg-[#1A3354] border border-sky-200/20 text-slate-100 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4B400]"
          >
            <Award className="w-4 h-4 text-[#F4B400]" />
            <span>Podium Top 3 &amp; Export GitHub</span>
          </button>
        </div>
      </div>

      {/* Main asymmetric layout: Left calm negative-space command briefing, Right Top-3 rewards preview */}
      <section className="relative z-10 max-w-6xl w-full mx-auto my-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 flex flex-col gap-6">
          <BrandEmblem />

          <p className="text-slate-200 text-base sm:text-[17px] leading-relaxed max-w-[60ch]">
            Les lutins ont branché l’atelier sur une IA logistique : <strong className="text-white">SANTA-GPT</strong>.
            Les adresses fuient, le plan de vol est inventé et la chaîne est bloquée. En binôme sur iPad,
            franchissez les <strong className="text-white">4 pare-feu numériques en moins de {totalMinutes} minutes</strong>.
            Chaque échec vous déroute vers un <strong className="text-[#F4B400]">Sas de Quarantaine</strong> obligatoire !
          </p>

          {/* Compact setup card */}
          <div className="bg-[#0E1F36]/92 border border-sky-200/15 rounded-xl p-5 sm:p-6 shadow-[0_18px_40px_rgba(0,0,0,0.45)] flex flex-col gap-5">
            <div>
              <label
                htmlFor="team-name-input"
                className="block text-sm font-semibold text-slate-200 mb-2"
              >
                Pseudo du binôme <span className="text-slate-400 font-normal">(RGPD : zéro nom réel)</span>
              </label>
              <input
                id="team-name-input"
                type="text"
                maxLength={28}
                value={teamName}
                onChange={(e) => onTeamNameChange(e.target.value)}
                placeholder="Ex : Équipe Renne-07 ou Binôme Polaire"
                className="w-full px-4 py-3 rounded-lg bg-[#07111F] border border-sky-200/20 text-white placeholder-slate-500 text-base font-medium focus:outline-none focus:border-[#F4B400] transition-colors"
              />
              {rgpdWarning && (
                <div className="mt-2 flex items-center gap-2 text-xs sm:text-sm text-[#FF7B88] font-medium">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{rgpdWarning}</span>
                </div>
              )}
            </div>

            <div>
              <div className="text-sm font-semibold text-slate-200 mb-2">
                Choisissez votre filière de mission
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Filière de mission">
                <button
                  type="button"
                  role="radio"
                  aria-checked={track === 'general'}
                  onClick={() => onTrackChange('general')}
                  className={`flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-lg font-[Montserrat] font-bold text-sm transition-all min-h-[54px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E88E5] ${
                    track === 'general'
                      ? 'bg-[#1E88E5] text-white shadow-[0_6px_18px_rgba(30,136,229,0.38)] border border-sky-300/60'
                      : 'bg-[#07111F]/80 text-slate-300 border border-sky-200/15 hover:border-[#1E88E5]/60 hover:text-white'
                  }`}
                >
                  <Compass className="w-4 h-4 shrink-0" />
                  <span>Parcours Bac Général</span>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={track === 'pro'}
                  onClick={() => onTrackChange('pro')}
                  className={`flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-lg font-[Montserrat] font-bold text-sm transition-all min-h-[54px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F57C00] ${
                    track === 'pro'
                      ? 'bg-[#F57C00] text-white shadow-[0_6px_18px_rgba(245,124,0,0.38)] border border-amber-300/60'
                      : 'bg-[#07111F]/80 text-slate-300 border border-sky-200/15 hover:border-[#F57C00]/60 hover:text-white'
                  }`}
                >
                  <Wrench className="w-4 h-4 shrink-0" />
                  <span>Parcours Lycée Pro</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                data-start="true"
                disabled={!canStart}
                onClick={onStart}
                className="flex-1 min-w-[220px] min-h-[58px] inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#1E8A5B] hover:bg-[#19784E] disabled:opacity-45 disabled:cursor-not-allowed text-white font-[Montserrat] font-extrabold text-base tracking-wide shadow-[0_8px_22px_rgba(30,138,91,0.38)] transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4B400]"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Démarrer la mission</span>
              </button>

              <button
                type="button"
                onClick={onOpenRules}
                className="min-h-[58px] inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[#162E4D] hover:bg-[#1D3B61] border border-sky-200/20 text-slate-100 font-[Montserrat] font-bold text-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4B400]"
              >
                <BookOpen className="w-4 h-4 text-[#F4B400]" />
                <span>Règles &amp; RGPD</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Top 3 Rewards & Stakes */}
        <aside className="lg:col-span-5 bg-[#0E1F36]/88 border border-sky-200/15 rounded-xl p-5 sm:p-6 shadow-[0_18px_40px_rgba(0,0,0,0.45)] flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-sky-200/10">
            <div>
              <h2 className="font-[Montserrat] font-bold text-lg text-white">
                Récompenses · Top 3 Rapides
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Attribuées aux 3 binômes les plus rapides sans erreur
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-[#F4B400] whitespace-nowrap">
              {topEntries.length} chrono{topEntries.length > 1 ? 's' : ''}
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {rewards.map((reward) => {
              const holder = topEntries[reward.rank - 1];
              return (
                <div
                  key={reward.rank}
                  className="flex items-start gap-3 p-3 rounded-lg bg-[#07111F]/70 border border-sky-200/10"
                >
                  <MedalEmblem rank={reward.rank} size={34} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-[Montserrat] font-bold text-sm text-white leading-snug">
                        {reward.rank === 1 ? '1re place' : `${reward.rank}e place`} · {reward.title}
                      </span>
                      {holder && (
                        <span className="font-mono text-xs tabular-nums text-[#F4B400] shrink-0 pt-0.5">
                          {Math.floor(holder.netSeconds / 60)}m{String(holder.netSeconds % 60).padStart(2, '0')}s
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-snug">{reward.prize}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-sky-200/10 text-xs text-slate-400 leading-relaxed">
            <strong className="text-slate-200">Difficulté progressive :</strong> 3 essais directs au
            Pare-feu 1, 2 aux Pare-feu 2 et 3, puis 1 seul essai en Mode Expert au Pare-feu 4. Chaque
            blocage ouvre un <strong className="text-[#FF8A96]">Sas de Quarantaine</strong> obligatoire.
          </div>
        </aside>
      </section>

      {/* Subtle borderless bottom hint line */}
      <div className="relative z-10 max-w-6xl w-full mx-auto text-center sm:text-left text-xs text-slate-400">
        Split View iPad conseillé · Entrée pour démarrer · Son désactivé par défaut · Zéro donnée personnelle
      </div>
    </main>
  );
};
