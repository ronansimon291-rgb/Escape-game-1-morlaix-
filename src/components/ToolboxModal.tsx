import React, { useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Layers,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import {
  PROMPT_TECHNIQUES,
  USABLE_TOOL_CATEGORIES,
  filterTechniquesByFirewall,
} from '../game/toolbox';
import type { FirewallId } from '../game/types';

interface ToolboxModalProps {
  isOpen: boolean;
  currentFirewall?: FirewallId;
  onClose: () => void;
}

type ViewTab = 'all' | 'techniques' | 'tools';

export const ToolboxModal: React.FC<ToolboxModalProps> = ({
  isOpen,
  currentFirewall,
  onClose,
}) => {
  const [viewTab, setViewTab] = useState<ViewTab>('all');
  const [fwFilter, setFwFilter] = useState<FirewallId | 'all'>('all');

  if (!isOpen) return null;

  const visibleTechniques = filterTechniquesByFirewall(fwFilter);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="toolbox-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#040B14]/86"
    >
      <div className="w-full max-w-5xl max-h-[90vh] bg-[#0E1F36] border border-sky-200/20 rounded-xl shadow-[0_24px_64px_rgba(0,0,0,0.75)] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-4 px-5 sm:px-6 py-4 bg-[#07111F] border-b border-sky-200/15">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-[#F4B400]/15 border border-[#F4B400]/45 flex items-center justify-center shrink-0">
              <Wrench className="w-5 h-5 text-[#F4B400]" />
            </div>
            <div className="min-w-0">
              <h2
                id="toolbox-modal-title"
                className="font-[Montserrat] font-extrabold text-base sm:text-lg text-white truncate"
              >
                Boîte à outils &amp; Techniques IA (Séances précédentes)
              </h2>
              <p className="text-xs text-slate-400">
                Méta-prompt, Steelman, Mots-graines, RACTIF &amp; outils numériques — à mobiliser en autonomie
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la boîte à outils"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-[#162E4D] hover:bg-[#1E3A5F] text-slate-200 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter bar */}
        <div className="shrink-0 px-5 sm:px-6 py-3 bg-[#0B192C] border-b border-sky-200/12 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: 'Tout voir' },
                { id: 'techniques', label: `Techniques (${PROMPT_TECHNIQUES.length})` },
                { id: 'tools', label: `Outils utilisables (${USABLE_TOOL_CATEGORIES.length})` },
              ] as { id: ViewTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewTab(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${
                  viewTab === tab.id
                    ? 'bg-[#1E88E5] text-white'
                    : 'bg-[#162E4D] text-slate-300 hover:bg-[#1F3F68]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {viewTab !== 'tools' && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-400 font-semibold mr-1">
                Filtrer par étape :
              </span>
              {(['all', 1, 2, 3, 4] as (FirewallId | 'all')[]).map((fw) => (
                <button
                  key={String(fw)}
                  type="button"
                  onClick={() => setFwFilter(fw)}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold transition-colors ${
                    fwFilter === fw
                      ? 'bg-[#F4B400] text-[#07111F]'
                      : currentFirewall === fw
                        ? 'bg-[#1E8A5B]/30 border border-[#34D399]/50 text-[#6EE7B7] hover:bg-[#1E8A5B]/45'
                        : 'bg-[#11243E] text-slate-300 hover:bg-[#1A3354]'
                  }`}
                >
                  {fw === 'all' ? 'Tous' : `PF${fw}`}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Scrollable body (flex-1 min-h-0 space-y-6 to avoid flex-shrink clipping) */}
        <div className="p-5 sm:p-6 flex-1 min-h-0 overflow-y-auto space-y-6">
          {/* SECTION 1: Prompting & Critical Thinking Techniques */}
          {viewTab !== 'tools' && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#F4B400]" />
                <h3 className="font-[Montserrat] font-extrabold text-sm sm:text-base uppercase tracking-wider text-white">
                  Techniques vues en séances précédentes (Promptage &amp; Esprit critique)
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {visibleTechniques.map((tech) => (
                  <article
                    key={tech.id}
                    className="bg-[#07111F]/90 border border-sky-200/15 rounded-xl p-4 flex flex-col gap-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-[Montserrat] font-bold text-sm sm:text-[15px] text-white">
                          {tech.name}
                        </h4>
                        <p className="text-xs text-[#F4B400] font-semibold mt-0.5">
                          {tech.subtitle}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {tech.recommendedFirewalls.map((fw) => (
                          <span
                            key={fw}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                              currentFirewall === fw
                                ? 'bg-[#1E8A5B] text-white'
                                : 'bg-[#162E4D] text-sky-200'
                            }`}
                          >
                            PF{fw}
                          </span>
                        ))}
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      <strong className="text-sky-300">Quand l’utiliser :</strong> {tech.whenToUse}
                    </p>

                    <p className="text-xs text-slate-200 leading-relaxed bg-[#0E1F36] border border-sky-200/10 rounded-lg p-3">
                      <strong className="text-white">Principe :</strong> {tech.principle}
                    </p>

                    <div className="flex items-start gap-2 text-[11px] text-amber-200/90 pt-0.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-[#F4B400] shrink-0 mt-0.5" />
                      <span>{tech.watchOut}</span>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* SECTION 2: Usable Digital Tools */}
          {viewTab !== 'techniques' && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#38BDF8]" />
                <h3 className="font-[Montserrat] font-extrabold text-sm sm:text-base uppercase tracking-wider text-white">
                  Outils numériques utilisables selon le besoin
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {USABLE_TOOL_CATEGORIES.map((cat) => (
                  <article
                    key={cat.id}
                    className="bg-[#07111F]/90 border border-sky-200/15 rounded-xl p-4 flex flex-col gap-3"
                  >
                    <div>
                      <span
                        className="inline-block text-[10px] font-[Montserrat] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded border mb-1.5"
                        style={{
                          color: cat.accentHex,
                          borderColor: `${cat.accentHex}66`,
                          backgroundColor: `${cat.accentHex}1A`,
                        }}
                      >
                        {cat.badge}
                      </span>
                      <h4 className="font-[Montserrat] font-bold text-sm sm:text-[15px] text-white">
                        {cat.category}
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed mt-1">
                        {cat.whenToUse}
                      </p>
                    </div>

                    <ul className="space-y-1.5">
                      {cat.tools.map((tool) => (
                        <li
                          key={tool.name}
                          className="px-3 py-2 rounded-lg bg-[#0E1F36] border border-sky-200/10 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white">{tool.name}</div>
                            <div className="text-[11px] text-slate-400">{tool.role}</div>
                          </div>
                          {tool.url && (
                            <a
                              href={tool.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#162E4D] hover:bg-[#1F3F68] text-[11px] font-semibold text-sky-200 shrink-0 transition-colors"
                            >
                              <span>Ouvrir</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Footer */}
        <div className="shrink-0 px-5 sm:px-6 py-3.5 bg-[#07111F] border-t border-sky-200/15 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-400">
            Rappel : aucun prompt prêt à coller — combinez ces méthodes avec vos propres mots et zéro donnée personnelle.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-[#1E8A5B] hover:bg-[#19784E] text-white font-[Montserrat] font-bold text-xs sm:text-sm transition-colors"
          >
            Retour à la mission
          </button>
        </div>
      </div>
    </div>
  );
};
