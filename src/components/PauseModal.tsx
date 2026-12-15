import React from 'react';
import { Home, Play, RotateCcw } from 'lucide-react';
import { formatTimeMMSS } from '../game/engine';

interface PauseModalProps {
  isOpen: boolean;
  remainingSeconds: number;
  currentFirewall: number;
  onResume: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  isOpen,
  remainingSeconds,
  currentFirewall,
  onResume,
  onRestart,
  onReturnTitle,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040B14]/84"
    >
      <div className="w-full max-w-md bg-[#11243E] border border-sky-200/20 rounded-xl p-6 shadow-[0_24px_60px_rgba(0,0,0,0.65)] flex flex-col gap-5">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#F4B400]">
            Mission en pause
          </div>
          <h2 id="pause-modal-title" className="font-[Montserrat] font-extrabold text-2xl text-white mt-1">
            Chronomètre suspendu
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-lg bg-[#07111F] border border-sky-200/12">
            <div className="text-xs text-slate-400">Temps restant</div>
            <div className="font-mono font-bold text-xl text-white tabular-nums mt-0.5">
              {formatTimeMMSS(remainingSeconds)}
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-[#07111F] border border-sky-200/12">
            <div className="text-xs text-slate-400">Position</div>
            <div className="font-[Montserrat] font-bold text-xl text-white mt-0.5">
              Pare-feu {currentFirewall} / 4
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="min-h-[50px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#1E8A5B] hover:bg-[#19784E] text-white font-[Montserrat] font-extrabold text-sm transition-colors"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Reprendre la mission</span>
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#162E4D] hover:bg-[#1F3F68] border border-sky-200/15 text-white font-[Montserrat] font-bold text-sm transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Recommencer à zéro</span>
          </button>
          <button
            type="button"
            onClick={onReturnTitle}
            className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-transparent hover:bg-[#0B192C] border border-sky-200/15 text-slate-300 font-[Montserrat] font-bold text-sm transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Retour à l’accueil</span>
          </button>
        </div>
      </div>
    </div>
  );
};
