import React from 'react';
import { ShieldCheck, SplitSquareHorizontal, Users, X } from 'lucide-react';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040B14]/82"
    >
      <div className="w-full max-w-2xl bg-[#11243E] border border-sky-200/20 rounded-xl shadow-[0_24px_60px_rgba(0,0,0,0.65)] overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-6 py-4 bg-[#0B192C] border-b border-sky-200/15">
          <h2 id="rules-modal-title" className="font-[Montserrat] font-extrabold text-lg text-white">
            3 Règles d’Or de la Mission &amp; Parcours Ramifié
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer les règles"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-[#162E4D] hover:bg-[#1E3A5F] text-slate-200 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-4 text-sm text-slate-200 leading-relaxed max-h-[75vh] overflow-y-auto">
          <div className="flex items-start gap-3.5 p-4 rounded-lg bg-[#0B192C]/80 border border-sky-200/10">
            <SplitSquareHorizontal className="w-5 h-5 text-[#1E88E5] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-[Montserrat] font-bold text-white mb-1">
                1. Mode Split View sur iPad
              </h3>
              <p className="text-slate-300">
                Gardez cet Escape Game à gauche de votre iPad et ouvrez votre IA (Gemini, ChatGPT,
                Mistral, Copilot ou Perplexity) à droite pour mener vos recherches.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-4 rounded-lg bg-[#0B192C]/80 border border-sky-200/10">
            <Users className="w-5 h-5 text-[#F57C00] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-[Montserrat] font-bold text-white mb-1">
                2. Travail en binôme &amp; Difficulté progressive
              </h3>
              <p className="text-slate-300">
                La difficulté augmente à chaque pare-feu :{' '}
                <strong className="text-[#F4B400]">3 essais directs</strong> au Pare-feu 1 (Facile),{' '}
                <strong className="text-[#F4B400]">2 essais</strong> aux Pare-feu 2 et 3, puis{' '}
                <strong className="text-[#FF8A96]">1 seul essai en Mode Expert</strong> au Pare-feu 4.
                En cas de blocage (ou piège RGPD), votre équipe bascule dans un{' '}
                <strong className="text-[#FF8A96]">Sas de Quarantaine</strong> avec énigme supplémentaire.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-4 rounded-lg bg-[#0B192C]/80 border border-sky-200/10">
            <ShieldCheck className="w-5 h-5 text-[#1E8A5B] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-[Montserrat] font-bold text-white mb-1">
                3. Règle absolue RGPD
              </h3>
              <p className="text-slate-300">
                Zéro donnée personnelle ! Ne saisissez jamais votre nom, prénom, adresse, numéro de
                téléphone ou photo de visage dans une IA publique — ni dans les pièges de SANTA-GPT.
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-[#F4B400]/10 border border-[#F4B400]/30 text-amber-100 text-xs sm:text-sm">
            <strong>Astuce cadenas :</strong> tous les mots de passe s’écrivent en{' '}
            <span className="font-mono font-bold">MAJUSCULES</span>, sans espace ni accent. Les 3 binômes les
            plus rapides remportent les trophées Or, Argent et Bronze du podium !
          </div>
        </div>

        <div className="px-6 py-4 bg-[#0B192C] border-t border-sky-200/15 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-lg bg-[#1E8A5B] hover:bg-[#19784E] text-white font-[Montserrat] font-bold text-sm transition-colors"
          >
            Compris, retour à la mission
          </button>
        </div>
      </div>
    </div>
  );
};
