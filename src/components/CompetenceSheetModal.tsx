import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Download,
  GraduationCap,
  Printer,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import {
  buildPrintableCompetenceHtml,
  evaluateCompetenceSheet,
} from '../game/skills';
import type { GameState, Track } from '../game/types';

interface CompetenceSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: GameState;
}

export const CompetenceSheetModal: React.FC<CompetenceSheetModalProps> = ({
  isOpen,
  onClose,
  state,
}) => {
  const [trackFilter, setTrackFilter] = useState<'all' | Track>('all');

  const summary = useMemo(() => evaluateCompetenceSheet(state), [state]);

  if (!isOpen) return null;

  const handleDownloadHtmlSheet = () => {
    const html = buildPrintableCompetenceHtml(state, trackFilter);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const suffix = trackFilter === 'all' ? 'complet' : trackFilter;
    a.download = `fiche-bilan-competences-santa-gpt-${suffix}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handlePrintSheet = () => {
    const html = buildPrintableCompetenceHtml(state, trackFilter);
    const iframe = document.createElement('iframe');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.className = 'fixed -left-[9999px] top-0 w-0 h-0 border-0';
    document.body.appendChild(iframe);
    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(html);
      doc.close();
      window.setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        window.setTimeout(() => iframe.remove(), 1500);
      }, 150);
    } else {
      iframe.remove();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="competence-sheet-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040B14]/88"
    >
      <div className="w-full max-w-5xl max-h-[92vh] flex flex-col bg-[#11243E] border border-sky-200/20 rounded-xl shadow-[0_24px_64px_rgba(0,0,0,0.75)] overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-[#0B192C] border-b border-sky-200/15">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-[#F4B400]/15 border border-[#F4B400]/45 flex items-center justify-center shrink-0">
              <ClipboardList className="w-5 h-5 text-[#F4B400]" />
            </div>
            <div className="min-w-0">
              <h2
                id="competence-sheet-title"
                className="font-[Montserrat] font-extrabold text-lg sm:text-xl text-white"
              >
                Fiche Bilan des Compétences · Opération SANTA-GPT
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Toutes les compétences IA, RGPD, esprit critique et numériques mobilisées (référentiel CRCN / Pix)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fiche bilan des compétences"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-[#162E4D] hover:bg-[#1F3F68] text-slate-200 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Summary & Filter Toolbar */}
        <div className="px-6 py-3.5 bg-[#0E1F36] border-b border-sky-200/12 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrer par filière">
            {(
              [
                { id: 'all', label: 'Toutes les filières' },
                { id: 'general', label: 'Bac Général' },
                { id: 'pro', label: 'Lycée Pro' },
              ] as const
            ).map((opt) => {
              const active = trackFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTrackFilter(opt.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-[Montserrat] font-bold transition-colors whitespace-nowrap ${
                    active
                      ? opt.id === 'pro'
                        ? 'bg-[#F57C00] text-white'
                        : opt.id === 'general'
                          ? 'bg-[#1E88E5] text-white'
                          : 'bg-[#F4B400] text-[#07111F]'
                      : 'bg-[#07111F] text-slate-300 border border-sky-200/15 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-mono tabular-nums text-slate-300 px-3 py-1.5 rounded-lg bg-[#07111F] border border-sky-200/12">
              Progression : <strong className="text-[#F4B400]">{summary.clearedFirewalls}/4</strong> pare-feu ·{' '}
              <strong className="text-[#34D399]">{summary.totalSkillsCount}</strong> compétences
            </span>
            <button
              type="button"
              onClick={handlePrintSheet}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#162E4D] hover:bg-[#1F3F68] border border-sky-200/20 text-xs font-[Montserrat] font-bold text-white transition-colors whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5 text-[#F4B400]" />
              <span>Imprimer / PDF</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadHtmlSheet}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1E8A5B] hover:bg-[#19784E] text-xs font-[Montserrat] font-bold text-white transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Télécharger la fiche (.html)</span>
            </button>
          </div>
        </div>

        {/* Scrollable Competence Matrix */}
        <div className="p-6 flex-1 min-h-0 overflow-y-auto space-y-5">
          {/* Quick Mastery KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-lg bg-[#07111F]/85 border border-sky-200/12">
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                Binôme suivi
              </div>
              <div className="font-[Montserrat] font-bold text-sm text-white truncate mt-1">
                {state.teamName || 'Binôme'}
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                Filière {state.track === 'general' ? 'Bac Général' : 'Lycée Pro'}
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-[#07111F]/85 border border-sky-200/12">
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                Voie Express
              </div>
              <div className="font-mono font-bold text-xl text-[#34D399] tabular-nums mt-0.5">
                {summary.fastFirewalls}/4
              </div>
              <div className="text-[11px] text-slate-400">Pare-feu directs</div>
            </div>
            <div className="p-3.5 rounded-lg bg-[#07111F]/85 border border-sky-200/12">
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                Consolidés en Sas
              </div>
              <div className="font-mono font-bold text-xl text-[#FDBA74] tabular-nums mt-0.5">
                {summary.detourFirewalls}
              </div>
              <div className="text-[11px] text-slate-400">Via remédiation</div>
            </div>
            <div className="p-3.5 rounded-lg bg-[#07111F]/85 border border-sky-200/12">
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                Réflexe piège RGPD
              </div>
              <div className="font-[Montserrat] font-bold text-sm text-white mt-1">
                {state.rgpdTrapStatus === 'resisted'
                  ? 'Piège déjoué'
                  : state.rgpdTrapStatus === 'failed'
                    ? 'Remédié en Sas'
                    : 'Non déclenché'}
              </div>
              <div className="text-[11px] text-slate-400">Pare-feu 1</div>
            </div>
          </div>

          {/* Domain Cards */}
          {summary.domains.map(({ domain, status, statusLabel }) => {
            const visibleSkills = domain.skills.filter(
              (skill) =>
                trackFilter === 'all' ||
                skill.scope === 'all' ||
                skill.scope === 'detour' ||
                skill.scope === trackFilter,
            );

            const statusClasses =
              status === 'validated_fast'
                ? 'bg-[#1E8A5B]/20 border-[#34D399]/50 text-[#6EE7B7]'
                : status === 'consolidated_detour'
                  ? 'bg-[#F57C00]/20 border-[#FDBA74]/50 text-[#FED7AA]'
                  : status === 'in_progress'
                    ? 'bg-[#1E88E5]/20 border-[#38BDF8]/50 text-[#BAE6FD]'
                    : 'bg-[#162E4D] border-sky-200/15 text-slate-300';

            return (
              <section
                key={domain.id}
                className="rounded-xl bg-[#0B192C]/90 border border-sky-200/15 overflow-hidden"
              >
                <div className="px-5 py-3.5 bg-[#07111F] border-b border-sky-200/12 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#F4B400]">
                      {domain.code} · {domain.crcnDomain}
                    </div>
                    <h3 className="font-[Montserrat] font-extrabold text-base sm:text-lg text-white mt-0.5">
                      {domain.title}
                    </h3>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md border text-xs font-[Montserrat] font-bold whitespace-nowrap ${statusClasses}`}
                  >
                    {status === 'validated_fast' && <CheckCircle2 className="w-3.5 h-3.5" />}
                    {status === 'consolidated_detour' && <ShieldAlert className="w-3.5 h-3.5" />}
                    {status === 'in_progress' && <Sparkles className="w-3.5 h-3.5" />}
                    <span>{statusLabel}</span>
                  </span>
                </div>

                <div className="divide-y divide-sky-200/10">
                  {visibleSkills.map((skill) => {
                    const scopeBadge =
                      skill.scope === 'general'
                        ? { label: 'Bac Général', cls: 'bg-[#1E88E5]/20 text-[#93C5FD] border-[#1E88E5]/40' }
                        : skill.scope === 'pro'
                          ? { label: 'Lycée Pro', cls: 'bg-[#F57C00]/20 text-[#FDBA74] border-[#F57C00]/40' }
                          : skill.scope === 'detour'
                            ? { label: 'Quarantaine', cls: 'bg-[#D92638]/20 text-[#FCA5A5] border-[#D92638]/40' }
                            : { label: 'Tronc commun', cls: 'bg-[#162E4D] text-slate-200 border-sky-200/20' };

                    return (
                      <div
                        key={skill.id}
                        className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-sm text-white">{skill.label}</div>
                          <p className="text-xs sm:text-[13px] text-slate-300 mt-0.5 leading-relaxed">
                            {skill.detail}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 pt-0.5">
                          <span
                            className={`px-2 py-0.5 rounded border text-[11px] font-bold whitespace-nowrap ${scopeBadge.cls}`}
                          >
                            {scopeBadge.label}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-[#07111F] border border-sky-200/15 font-mono text-[11px] font-bold text-[#F4B400] whitespace-nowrap">
                            {skill.crcnCode}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="px-5 py-3 bg-[#F4B400]/10 border-t border-[#F4B400]/25 text-xs sm:text-[13px] text-amber-100 flex items-start gap-2">
                  <GraduationCap className="w-4 h-4 text-[#F4B400] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[#F4B400]">À retenir :</strong> {domain.keyTakeaway}
                  </span>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
};
