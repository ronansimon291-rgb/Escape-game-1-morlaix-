import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, LockOpen, ShieldAlert } from 'lucide-react';
import {
  DETOUR1_AI_CLASSIFY,
  DETOUR1_PROMPT_TOKENS,
  DETOUR2_SOURCE_PAIRS,
  DETOUR3_BUG_CASES,
  DETOUR4_CIRCUIT_NODES,
  FIREWALL_BRIEFS,
} from '../game/data';
import type { FirewallId } from '../game/types';

interface QuarantineDetourProps {
  firewallId: FirewallId;
  reason: string | null;
  onCompleteDetour: (firewallId: FirewallId) => void;
}

const DETOUR_TITLES: Record<FirewallId, { heading: string; subtitle: string }> = {
  1: {
    heading: 'Sas de Quarantaine 1 · Purge RGPD & Typologie IA',
    subtitle:
      'Votre accès direct est verrouillé ! Anonymisez le prompt qui fuitait et classez 3 systèmes d’IA pour forcer le déverrouillage.',
  },
  2: {
    heading: 'Sas de Quarantaine 2 · Laboratoire Anti-Hallucinations',
    subtitle:
      'SANTA-GPT a brouillé le radar ! Isolez les 3 sources fiables parmi ses faux liens, puis confirmez le mot clé de déblocage.',
  },
  3: {
    heading: 'Sas de Quarantaine 3 · Débogage de Prompts Défectueux',
    subtitle:
      'La chaîne est en arrêt d’urgence ! Diagnostiquez les 3 prompts défaillants des lutins pour réactiver le tapis RACTIF.',
  },
  4: {
    heading: 'Sas de Quarantaine 4 · Circuit de Synthèse du Décollage',
    subtitle:
      'Les propulseurs du traîneau sont bloqués ! Reconnectez chacun des 4 pare-feu à son réflexe clé pour libérer le lancement.',
  },
};

export const QuarantineDetour: React.FC<QuarantineDetourProps> = ({
  firewallId,
  reason,
  onCompleteDetour,
}) => {
  const [error, setError] = useState<string | null>(null);

  // Detour 1 state
  const [redactedIds, setRedactedIds] = useState<Record<string, boolean>>({});
  const [aiClassPicks, setAiClassPicks] = useState<Record<string, 'narrow' | 'agi'>>({});

  // Detour 2 state
  const [sourcePicks, setSourcePicks] = useState<Record<string, number>>({});
  const [cipherAnswer, setCipherAnswer] = useState('');

  // Detour 3 state
  const [bugPicks, setBugPicks] = useState<Record<string, number>>({});

  // Detour 4 state
  const [circuitPicks, setCircuitPicks] = useState<Record<string, string>>({});

  const shuffledReflexes = useMemo(() => {
    const items = DETOUR4_CIRCUIT_NODES.map((n) => n.correctReflex);
    // Deterministic non-identity order so students actually match them
    return [items[2], items[0], items[3], items[1]];
  }, []);

  const meta = DETOUR_TITLES[firewallId];

  const handleValidate = () => {
    if (firewallId === 1) {
      const redactOk = DETOUR1_PROMPT_TOKENS.every((t) =>
        t.isSensitive ? Boolean(redactedIds[t.id]) : !redactedIds[t.id],
      );
      const classOk = DETOUR1_AI_CLASSIFY.every((item) => aiClassPicks[item.id] === item.correct);
      if (!redactOk || !classOk) {
        setError(
          'Vérifiez votre purge : cliquez uniquement sur les 3 données personnelles (nom, adresse, téléphone) et classez correctement les 3 IA.',
        );
        return;
      }
      setError(null);
      onCompleteDetour(1);
      return;
    }

    if (firewallId === 2) {
      const sourcesOk = DETOUR2_SOURCE_PAIRS.every((pair) => {
        const idx = sourcePicks[pair.id];
        return idx !== undefined && pair.options[idx]?.isReliable;
      });
      const wordOk =
        cipherAnswer
          .trim()
          .toUpperCase()
          .replace(/[^A-Z]/g, '') === 'STATISTIQUE';
      if (!sourcesOk || !wordOk) {
        setError(
          'Vérifiez vos 3 sources institutionnelles fiables ainsi que le mot de 11 lettres reconstitué.',
        );
        return;
      }
      setError(null);
      onCompleteDetour(2);
      return;
    }

    if (firewallId === 3) {
      const bugsOk = DETOUR3_BUG_CASES.every((c) => {
        const idx = bugPicks[c.id];
        return idx !== undefined && c.options[idx]?.isCorrect;
      });
      if (!bugsOk) {
        setError('Au moins un diagnostic est incorrect : analysez les piliers RACTIF manquants.');
        return;
      }
      setError(null);
      onCompleteDetour(3);
      return;
    }

    if (firewallId === 4) {
      const circuitOk = DETOUR4_CIRCUIT_NODES.every(
        (node) => circuitPicks[node.id] === node.correctReflex,
      );
      if (!circuitOk) {
        setError('Certains câbles du circuit ne correspondent pas au bon pare-feu.');
        return;
      }
      setError(null);
      onCompleteDetour(4);
    }
  };

  return (
    <main className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-5">
      {/* Quarantine Banner */}
      <div className="p-5 rounded-xl bg-[#3A0C16]/92 border border-[#D92638] shadow-[0_14px_36px_rgba(217,38,56,0.28)] flex flex-col gap-2">
        <div className="flex items-center gap-2.5 text-[#FF8A96] text-xs font-bold uppercase tracking-wider">
          <ShieldAlert className="w-5 h-5 shrink-0" />
          <span>Parcours Ramifié · Détour de Quarantaine Obligatoire</span>
        </div>
        <h1 className="font-[Montserrat] font-extrabold text-2xl sm:text-3xl text-white">
          {meta.heading}
        </h1>
        <p className="text-sm text-red-100/90 leading-relaxed">{meta.subtitle}</p>
        {reason && (
          <div className="mt-1 flex items-center gap-2 text-xs text-amber-200 font-medium">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Cause du déroutement : {reason}</span>
          </div>
        )}
      </div>

      {/* Puzzle Workspace */}
      <section className="bg-[#0E1F36]/95 border border-sky-200/20 rounded-xl p-5 sm:p-6 flex flex-col gap-6">
        {/* DETOUR 1 */}
        {firewallId === 1 && (
          <>
            <div className="flex flex-col gap-3">
              <h2 className="font-[Montserrat] font-bold text-base sm:text-lg text-white">
                1. Cliquez sur les 3 données personnelles à masquer dans ce prompt
              </h2>
              <div className="p-4 rounded-lg bg-[#07111F] border border-sky-200/15 leading-loose text-sm sm:text-base text-slate-200 flex flex-wrap items-center gap-x-1.5 gap-y-2">
                {DETOUR1_PROMPT_TOKENS.map((tok) => {
                  const isRedacted = Boolean(redactedIds[tok.id]);
                  return (
                    <button
                      key={tok.id}
                      type="button"
                      onClick={() =>
                        setRedactedIds((prev) => ({ ...prev, [tok.id]: !prev[tok.id] }))
                      }
                      aria-pressed={isRedacted}
                      className={`inline px-2 py-0.5 rounded transition-colors text-left ${
                        isRedacted
                          ? 'bg-[#D92638] text-white line-through font-mono text-sm'
                          : 'bg-sky-400/8 border-b border-dashed border-sky-300/40 hover:bg-sky-400/20 text-slate-100'
                      }`}
                    >
                      {isRedacted ? '[ANONYMISÉ]' : tok.text}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-slate-400">
                Astuce : cliquez à nouveau sur un bloc masqué si vous souhaitez le restaurer.
              </p>
            </div>

            <div className="flex flex-col gap-3 pt-3 border-t border-sky-200/10">
              <h2 className="font-[Montserrat] font-bold text-base sm:text-lg text-white">
                2. Classez chaque système : IA Étroite (existe) ou AGI (science-fiction)
              </h2>
              {DETOUR1_AI_CLASSIFY.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-lg bg-[#07111F] border border-sky-200/12 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <span className="text-sm text-slate-200">{item.system}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setAiClassPicks((p) => ({ ...p, [item.id]: 'narrow' }))}
                      aria-pressed={aiClassPicks[item.id] === 'narrow'}
                      className={`px-3.5 py-2 rounded-md text-xs font-bold min-h-[40px] ${
                        aiClassPicks[item.id] === 'narrow'
                          ? 'bg-[#1E88E5] text-white'
                          : 'bg-[#162E4D] text-slate-300 hover:bg-[#1F3F68]'
                      }`}
                    >
                      IA Étroite
                    </button>
                    <button
                      type="button"
                      onClick={() => setAiClassPicks((p) => ({ ...p, [item.id]: 'agi' }))}
                      aria-pressed={aiClassPicks[item.id] === 'agi'}
                      className={`px-3.5 py-2 rounded-md text-xs font-bold min-h-[40px] ${
                        aiClassPicks[item.id] === 'agi'
                          ? 'bg-[#F57C00] text-white'
                          : 'bg-[#162E4D] text-slate-300 hover:bg-[#1F3F68]'
                      }`}
                    >
                      AGI (Science-Fiction)
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* DETOUR 2 */}
        {firewallId === 2 && (
          <>
            <div className="flex flex-col gap-4">
              <h2 className="font-[Montserrat] font-bold text-base sm:text-lg text-white">
                1. Sélectionnez la source fiable pour chaque sujet
              </h2>
              {DETOUR2_SOURCE_PAIRS.map((pair) => (
                <div key={pair.id} className="flex flex-col gap-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#F4B400]">
                    {pair.topic}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {pair.options.map((opt, idx) => {
                      const picked = sourcePicks[pair.id] === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSourcePicks((p) => ({ ...p, [pair.id]: idx }))}
                          aria-pressed={picked}
                          className={`p-3.5 rounded-lg border text-left transition-colors ${
                            picked
                              ? 'bg-[#1E88E5]/25 border-[#1E88E5] text-white'
                              : 'bg-[#07111F] border-sky-200/15 text-slate-300 hover:border-sky-200/35'
                          }`}
                        >
                          <div className="text-sm font-semibold">{opt.label}</div>
                          <div className="text-xs font-mono text-slate-400 mt-1">{opt.url}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-sky-200/10 flex flex-col gap-2">
              <label htmlFor="detour2-cipher" className="font-[Montserrat] font-bold text-base text-white">
                2. Reconstituez le mot de 11 lettres décrivant le calcul d’un LLM
              </label>
              <p className="text-xs text-slate-400">
                Lettres mélangées : <span className="font-mono text-[#F4B400] tracking-widest">T - S - I - A - T - Q - U - S - E - T - I</span>
              </p>
              <input
                id="detour2-cipher"
                type="text"
                value={cipherAnswer}
                onChange={(e) => setCipherAnswer(e.target.value.toUpperCase())}
                className="max-w-md px-4 py-3 rounded-lg bg-[#07111F] border border-sky-200/20 font-mono font-bold text-white tracking-widest uppercase focus:outline-none focus:border-[#F4B400]"
              />
            </div>
          </>
        )}

        {/* DETOUR 3 */}
        {firewallId === 3 && (
          <div className="flex flex-col gap-4">
            {DETOUR3_BUG_CASES.map((bug, bIdx) => (
              <div
                key={bug.id}
                className="p-4 rounded-lg bg-[#07111F] border border-sky-200/15 flex flex-col gap-3"
              >
                <div className="text-xs font-bold text-[#F4B400] uppercase">
                  Prompt défectueux #{bIdx + 1}
                </div>
                <p className="font-mono text-sm text-red-200">{bug.brokenPrompt}</p>
                <p className="text-sm font-semibold text-white">{bug.question}</p>
                <div className="flex flex-col gap-2">
                  {bug.options.map((opt, idx) => {
                    const picked = bugPicks[bug.id] === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setBugPicks((p) => ({ ...p, [bug.id]: idx }))}
                        aria-pressed={picked}
                        className={`text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm transition-colors ${
                          picked
                            ? 'bg-[#1E88E5]/25 border-[#1E88E5] text-white font-semibold'
                            : 'bg-[#11243E]/70 border-sky-200/10 text-slate-300 hover:border-sky-200/35'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* DETOUR 4 */}
        {firewallId === 4 && (
          <div className="flex flex-col gap-3">
            <h2 className="font-[Montserrat] font-bold text-base sm:text-lg text-white">
              Reliez chacun des 4 pare-feu à son réflexe citoyen &amp; professionnel
            </h2>
            {DETOUR4_CIRCUIT_NODES.map((node) => (
              <div
                key={node.id}
                className="p-4 rounded-lg bg-[#07111F] border border-sky-200/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <span className="font-[Montserrat] font-bold text-sm text-[#F4B400] shrink-0">
                  {node.pillar}
                </span>
                <select
                  aria-label={`Réflexe associé à ${node.pillar}`}
                  value={circuitPicks[node.id] || ''}
                  onChange={(e) =>
                    setCircuitPicks((p) => ({ ...p, [node.id]: e.target.value }))
                  }
                  className="flex-1 max-w-xl px-3.5 py-2.5 rounded-lg bg-[#11243E] border border-sky-200/20 text-xs sm:text-sm text-white font-medium min-h-[42px]"
                >
                  <option value="">Sélectionnez le bon réflexe…</option>
                  {shuffledReflexes.map((refText, idx) => (
                    <option key={idx} value={refText}>
                      {refText}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-lg bg-[#D92638]/20 border border-[#D92638]/55 text-xs sm:text-sm text-red-100 font-medium"
          >
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-sky-200/10">
          <div className="text-xs text-slate-400">
            Réussir cette énigme de secours débloque le{' '}
            <strong className="text-slate-200">{FIREWALL_BRIEFS[firewallId].shortTitle}</strong>{' '}
            (marqué « Détour » sur votre feuille de route).
          </div>
          <button
            type="button"
            onClick={handleValidate}
            className="min-h-[54px] inline-flex items-center gap-2.5 px-6 py-3 rounded-lg bg-[#1E8A5B] hover:bg-[#19784E] text-white font-[Montserrat] font-extrabold text-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4B400]"
          >
            {firewallId === 4 ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : (
              <LockOpen className="w-5 h-5" />
            )}
            <span>Valider le Sas de Quarantaine &amp; Continuer</span>
          </button>
        </div>
      </section>
    </main>
  );
};
