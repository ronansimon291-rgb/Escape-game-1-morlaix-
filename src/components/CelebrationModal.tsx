import React, { useMemo } from 'react';
import { ArrowRight, Download, Sparkles, Trophy } from 'lucide-react';
import type { FirewallId } from '../game/types';
import { CELEBRATION_GIF_META, getFirewallGifDataUrl } from '../utils/gifGenerator';

interface CelebrationModalProps {
  firewallId: FirewallId | null;
  viaDetour: boolean;
  onContinue: () => void;
}

export const CelebrationModal: React.FC<CelebrationModalProps> = ({
  firewallId,
  viaDetour,
  onContinue,
}) => {
  const gifDataUrl = useMemo(
    () => (firewallId ? getFirewallGifDataUrl(firewallId) : ''),
    [firewallId],
  );

  if (!firewallId) return null;

  const meta = CELEBRATION_GIF_META[firewallId];
  const caption = viaDetour ? meta.detourCaption : meta.fastCaption;
  const isFinal = firewallId === 4;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="celebration-gif-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040B14]/88"
    >
      <div className="w-full max-w-xl bg-[#11243E] border border-[#F4B400]/45 rounded-xl shadow-[0_24px_64px_rgba(0,0,0,0.75)] overflow-hidden">
        {/* Top bar */}
        <div className="px-5 py-3.5 bg-[#0B192C] border-b border-sky-200/15 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#F4B400] shrink-0" />
            <span className="font-[Montserrat] font-extrabold text-xs uppercase tracking-[0.12em] text-[#F4B400]">
              Énigme {firewallId} / 4 résolue · Chrono en pause
            </span>
          </div>
          <span
            className={`px-2.5 py-0.5 rounded text-[11px] font-[Montserrat] font-extrabold uppercase tracking-wider ${
              viaDetour
                ? 'bg-[#F57C00]/20 text-[#FDBA74] border border-[#F57C00]/50'
                : 'bg-[#1E8A5B]/25 text-[#6EE7B7] border border-[#34D399]/50'
            }`}
          >
            {viaDetour ? 'Sauvetage Quarantaine' : 'Voie Express'}
          </span>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 flex flex-col gap-4">
          {/* 4-step Santa Chimney progression strip */}
          <div
            aria-label="Progression du Père Noël vers la cheminée"
            className="grid grid-cols-4 gap-1.5"
          >
            {([1, 2, 3, 4] as const).map((stepId) => {
              const stepMeta = CELEBRATION_GIF_META[stepId];
              const isCurrent = stepId === firewallId;
              const isPast = stepId < firewallId;
              return (
                <div
                  key={stepId}
                  className={`px-2 py-1.5 rounded-md border text-center transition-colors ${
                    isCurrent
                      ? 'bg-[#F4B400]/20 border-[#F4B400] text-[#FEF08A]'
                      : isPast
                        ? 'bg-[#1E8A5B]/20 border-[#34D399]/50 text-[#6EE7B7]'
                        : 'bg-[#07111F]/70 border-sky-200/10 text-slate-500'
                  }`}
                >
                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider">
                    Étape {stepId}/4
                  </div>
                  <div className="text-[11px] font-[Montserrat] font-bold truncate">
                    {stepMeta.stageLabel}
                  </div>
                </div>
              );
            })}
          </div>

          <h2
            id="celebration-gif-title"
            className="font-[Montserrat] font-extrabold text-lg sm:text-xl text-white leading-snug"
          >
            {meta.title}
          </h2>

          {/* Real Animated GIF89a Frame */}
          <div className="rounded-lg overflow-hidden bg-[#07111F] border-2 border-[#38BDF8]/30 shadow-inner">
            <img
              src={gifDataUrl}
              alt={meta.alt}
              width={240}
              height={144}
              className="w-full h-auto block [image-rendering:pixelated]"
            />
          </div>

          <p className="text-sm sm:text-base text-slate-200 leading-relaxed bg-[#07111F]/75 border border-sky-200/12 rounded-lg p-3.5">
            {caption}
          </p>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <a
              href={gifDataUrl}
              download={meta.filename}
              className="min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#162E4D] hover:bg-[#1F3F68] border border-sky-200/20 text-slate-100 font-[Montserrat] font-bold text-xs sm:text-sm transition-colors"
            >
              <Download className="w-4 h-4 text-[#F4B400]" />
              <span>Télécharger le GIF</span>
            </a>

            <button
              type="button"
              onClick={onContinue}
              className="flex-1 sm:flex-initial min-h-[50px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#1E8A5B] hover:bg-[#19784E] text-white font-[Montserrat] font-extrabold text-sm sm:text-base shadow-[0_8px_22px_rgba(30,138,91,0.4)] transition-colors"
            >
              {isFinal ? (
                <>
                  <Trophy className="w-4 h-4 text-[#F4B400]" />
                  <span>Voir notre Podium &amp; Récompense</span>
                </>
              ) : (
                <>
                  <span>Continuer vers le Pare-feu {firewallId + 1}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
