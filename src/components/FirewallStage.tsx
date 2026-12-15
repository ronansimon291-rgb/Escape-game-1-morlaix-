import React, { useEffect, useState } from 'react';
import {
  AlertOctagon,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clipboard,
  ExternalLink,
  LayoutGrid,
  Lightbulb,
  Lock,
  Palette,
  Presentation,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Unlock,
  Music,
  X,
} from 'lucide-react';
import {
  FIREWALL_BRIEFS,
  FW1_PACKETS,
  FW2_RADAR_CLAIMS,
  FW3_FORBIDDEN_VERBS,
  FW3_RACTIF_MODULES,
  FW4_CREATIVE_OPTIONS,
  FW4_SCENARIOS,
} from '../game/data';
import { STAGE_DRAFT_STORAGE_KEY } from '../game/persistence';
import type {
  CreativeOptionId,
  FirewallId,
  GameState,
  TeacherSettings,
} from '../game/types';

interface StageDraft {
  packetDecisions: Record<string, 'allow' | 'block'>;
  radarDecisions: Record<string, 'verified' | 'hallucination'>;
  ractifMatches: Record<string, string>;
  bannedVerbPicks: string[];
  freqPicks: Record<string, number>;
}

function loadStageDraft(): StageDraft {
  try {
    const raw = window.localStorage.getItem(STAGE_DRAFT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StageDraft>;
      return {
        packetDecisions: parsed.packetDecisions ?? {},
        radarDecisions: parsed.radarDecisions ?? {},
        ractifMatches: parsed.ractifMatches ?? {},
        bannedVerbPicks: Array.isArray(parsed.bannedVerbPicks) ? parsed.bannedVerbPicks : [],
        freqPicks: parsed.freqPicks ?? {},
      };
    }
  } catch {
    // ignore
  }
  return {
    packetDecisions: {},
    radarDecisions: {},
    ractifMatches: {},
    bannedVerbPicks: [],
    freqPicks: {},
  };
}

interface FirewallStageProps {
  state: GameState;
  settings: TeacherSettings;
  onCompleteMiniTask: (firewallId: FirewallId) => void;
  onSubmitPassword: (firewallId: FirewallId, code: string) => { outcome: string; message: string };
  onUnlockHint: (firewallId: FirewallId) => void;
  onResolveRgpdTrap: (resisted: boolean) => void;
  onUpdateDraftPrompt: (value: string) => void;
  onToggleWallSubmitted: (firewallId: 3 | 4, value: boolean) => void;
  onSelectCreativeOption: (option: CreativeOptionId) => void;
}

export const FirewallStage: React.FC<FirewallStageProps> = ({
  state,
  settings,
  onCompleteMiniTask,
  onSubmitPassword,
  onUnlockHint,
  onResolveRgpdTrap,
  onUpdateDraftPrompt,
  onToggleWallSubmitted,
  onSelectCreativeOption,
}) => {
  const fwId = state.currentFirewall;
  const brief = FIREWALL_BRIEFS[fwId];
  const progress = state.firewalls[fwId];
  const mission = brief.missions[state.track];

  const [codeInput, setCodeInput] = useState('');
  const [shakeVault, setShakeVault] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showRgpdModal, setShowRgpdModal] = useState(false);
  const [showDigipadEmbed, setShowDigipadEmbed] = useState(true);
  const [trapFormName, setTrapFormName] = useState('');
  const [trapFormClass, setTrapFormClass] = useState('');
  const [miniError, setMiniError] = useState<string | null>(null);

  const [initialDraft] = useState<StageDraft>(() => loadStageDraft());
  // FW1 Packet Triage local state: 'allow' | 'block'
  const [packetDecisions, setPacketDecisions] = useState<Record<string, 'allow' | 'block'>>(
    initialDraft.packetDecisions,
  );
  // FW2 Radar Fact-Check local state: 'verified' | 'hallucination'
  const [radarDecisions, setRadarDecisions] = useState<Record<string, 'verified' | 'hallucination'>>(
    initialDraft.radarDecisions,
  );
  // FW3 RACTIF Conveyor local state
  const [ractifMatches, setRactifMatches] = useState<Record<string, string>>(
    initialDraft.ractifMatches,
  );
  const [bannedVerbPicks, setBannedVerbPicks] = useState<string[]>(
    initialDraft.bannedVerbPicks,
  );
  // FW4 Frequency Dials local state
  const [freqPicks, setFreqPicks] = useState<Record<string, number>>(initialDraft.freqPicks);

  useEffect(() => {
    try {
      const draft: StageDraft = {
        packetDecisions,
        radarDecisions,
        ractifMatches,
        bannedVerbPicks,
        freqPicks,
      };
      window.localStorage.setItem(STAGE_DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // ignore
    }
  }, [packetDecisions, radarDecisions, ractifMatches, bannedVerbPicks, freqPicks]);

  useEffect(() => {
    setCodeInput('');
    setMiniError(null);
    setShowRgpdModal(false);
    setShowDigipadEmbed(true);
  }, [fwId]);

  const scrollToDigipadWall = (targetFw: 3 | 4) => {
    setShowDigipadEmbed(true);
    onToggleWallSubmitted(targetFw, true);
    window.setTimeout(() => {
      document.getElementById('digipad-embed-section')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 60);
  };

  const handleCopy = (id: string, text: string) => {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(text);
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
  };

  /* ---- Interactive Mini-Task Validators ---- */
  const validateFw1Packets = () => {
    const allAnswered = FW1_PACKETS.every((p) => packetDecisions[p.id]);
    if (!allAnswered) {
      setMiniError('Décidez pour les 4 flux sortants (Bloquer ou Autoriser) avant de valider.');
      return;
    }
    const allCorrect = FW1_PACKETS.every((p) =>
      p.shouldBlock ? packetDecisions[p.id] === 'block' : packetDecisions[p.id] === 'allow',
    );
    if (!allCorrect) {
      setMiniError(
        'Erreur de filtrage : bloquez uniquement les données personnelles (noms, adresses, photos) et autorisez les données techniques anonymes.',
      );
      return;
    }
    setMiniError(null);
    onCompleteMiniTask(1);
  };

  const validateFw2Radar = () => {
    const claims = FW2_RADAR_CLAIMS[state.track];
    const allAnswered = claims.every((c) => radarDecisions[c.id]);
    if (!allAnswered) {
      setMiniError('Évaluez les 4 affirmations du radar avant de calibrer le verrou.');
      return;
    }
    const allCorrect = claims.every((c) =>
      c.isHallucination
        ? radarDecisions[c.id] === 'hallucination'
        : radarDecisions[c.id] === 'verified',
    );
    if (!allCorrect) {
      setMiniError(
        'Le radar détecte encore une erreur de tri : vérifiez chaque affirmation avec la Recherche Web de votre IA.',
      );
      return;
    }
    setMiniError(null);
    onCompleteMiniTask(2);
  };

  const validateFw3Conveyor = () => {
    const allMatched = FW3_RACTIF_MODULES.every((m) => ractifMatches[m.letter] === m.letter);
    const expectedForbidden = FW3_FORBIDDEN_VERBS.filter((v) => v.isForbidden).map((v) => v.verb);
    const verbCorrect =
      bannedVerbPicks.length === expectedForbidden.length &&
      expectedForbidden.every((v) => bannedVerbPicks.includes(v));
    if (!allMatched || !verbCorrect) {
      setMiniError(
        'Associez chaque fragment au bon pilier et sélectionnez les 2 formulations trop vagues interdites.',
      );
      return;
    }
    setMiniError(null);
    onCompleteMiniTask(3);
  };

  const validateFw4Frequencies = () => {
    const allAnswered = FW4_SCENARIOS.every((s) => freqPicks[s.id] !== undefined);
    if (!allAnswered) {
      setMiniError('Réglez les 4 fréquences radio avant de déverrouiller le signal final.');
      return;
    }
    const allCorrect = FW4_SCENARIOS.every((s) => {
      const idx = freqPicks[s.id];
      return s.choices[idx]?.isCorrect === true;
    });
    if (!allCorrect) {
      setMiniError(
        'Une fréquence est mal calibrée : relisez les 4 scénarios d’éthique, de sources, d’itération et de posture pilote.',
      );
      return;
    }
    setMiniError(null);
    onCompleteMiniTask(4);
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onSubmitPassword(fwId, codeInput);
    if (res.outcome === 'warned' || res.outcome === 'blocked_prerequisite') {
      setShakeVault(true);
      window.setTimeout(() => setShakeVault(false), 360);
    } else if (res.outcome === 'unlocked') {
      setCodeInput('');
    }
  };

  const trackColor = state.track === 'general' ? '#1E88E5' : '#F57C00';
  const attemptsLeft = Math.max(0, progress.maxDirectAttempts - progress.attemptsUsed);
  const wallUrl = fwId === 3 ? settings.padletEnigme3Url : settings.padletEnigme4Url;

  return (
    <main className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-7 flex flex-col gap-5">
      {/* Stage header strip */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-semibold tracking-wider uppercase text-[#F4B400]">
              Pare-feu {fwId} / 4 · Temps conseillé : {brief.recommendedMinutes} min
            </span>
            <span
              className={`px-2.5 py-0.5 rounded border text-[11px] font-[Montserrat] font-extrabold uppercase tracking-wider ${
                brief.difficultyLevel === 1
                  ? 'bg-[#1E8A5B]/20 border-[#34D399]/50 text-[#6EE7B7]'
                  : brief.difficultyLevel === 2
                    ? 'bg-[#1E88E5]/20 border-[#38BDF8]/50 text-[#BAE6FD]'
                    : brief.difficultyLevel === 3
                      ? 'bg-[#F57C00]/20 border-[#FDBA74]/50 text-[#FED7AA]'
                      : 'bg-[#D92638]/25 border-[#FF7B88]/55 text-[#FECACA]'
              }`}
            >
              Niveau {brief.difficultyLevel}/4 · {brief.difficultyLabel}
            </span>
          </div>
          <h1 className="font-[Montserrat] font-extrabold text-2xl sm:text-3xl text-white mt-0.5">
            {brief.title}
          </h1>
          <p className="text-xs text-slate-400 mt-1">{brief.difficultySummary}</p>
        </div>

        {fwId === 1 && state.rgpdTrapStatus === 'untriggered' && (
          <button
            type="button"
            onClick={() => setShowRgpdModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#D92638] hover:bg-[#BE1E2E] text-white font-[Montserrat] font-bold text-xs sm:text-sm shadow-[0_6px_18px_rgba(217,38,56,0.4)] animate-alert-pulse whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4B400]"
          >
            <AlertOctagon className="w-4 h-4 shrink-0" />
            <span>Authentification rapide (Turbo)</span>
          </button>
        )}

        {fwId === 1 && state.rgpdTrapStatus === 'resisted' && (
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#1E8A5B]/20 border border-[#1E8A5B]/50 text-emerald-200 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-[#34D399]" />
            <span>Piège RGPD déjoué · Bonus −30s appliqué</span>
          </div>
        )}
      </div>

      {/* Situation brief */}
      <p className="w-full text-sm sm:text-[15px] text-slate-200 leading-relaxed bg-[#0E1F36]/90 border border-sky-200/15 rounded-xl px-5 py-3.5">
        {brief.situation}
      </p>

      {/* Main 2-column Split-View-friendly Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Differentiated Track Mission + Creative / Wall Tools */}
        <section className="lg:col-span-6 bg-[#0E1F36]/92 border border-sky-200/15 rounded-xl p-5 sm:p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-sky-200/10">
            <div>
              <span
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: trackColor }}
              >
                {state.track === 'general' ? 'Filière Bac Général' : 'Filière Lycée Pro'}
              </span>
              <h2 className="font-[Montserrat] font-bold text-lg text-white mt-0.5">
                {mission.heading}
              </h2>
            </div>
          </div>

          <ol className="flex flex-col gap-3 text-sm text-slate-200 leading-relaxed">
            {mission.steps.map((step, i) => (
              <li key={i} className="flex items-start gap-3">
                <span
                  className="w-6 h-6 rounded-md font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 text-white"
                  style={{ backgroundColor: trackColor }}
                >
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>

          {/* Copyable Split-View Prompt Box */}
          <div className="bg-[#07111F] border border-sky-200/15 rounded-lg p-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-400">
                Requête prête à copier dans votre IA (Split View)
              </span>
              <button
                type="button"
                onClick={() => handleCopy('mission-prompt', mission.copyablePrompt)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#162E4D] hover:bg-[#1F3F68] text-xs font-semibold text-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                {copiedId === 'mission-prompt' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#34D399]" />
                    <span>Copié</span>
                  </>
                ) : (
                  <>
                    <Clipboard className="w-3.5 h-3.5" />
                    <span>Copier</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-xs sm:text-sm text-sky-100/90 font-mono leading-relaxed">
              {mission.copyablePrompt}
            </p>
          </div>

          {/* FW3 Collaborative Prompt Draft & Padlet/Digipad Deposit */}
          {fwId === 3 && (
            <div className="flex flex-col gap-3 pt-2 border-t border-sky-200/10">
              <label htmlFor="ractif-draft" className="text-sm font-semibold text-white">
                Brouillon de votre prompt RACTIF (pour dépôt sur le mur collaboratif)
              </label>
              <textarea
                id="ractif-draft"
                rows={3}
                value={state.draftPromptRactif}
                onChange={(e) => onUpdateDraftPrompt(e.target.value)}
                placeholder="Rédigez ou collez ici votre prompt RACTIF testé sur 2 IA..."
                className="w-full rounded-lg bg-[#07111F] border border-sky-200/20 p-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#F4B400]"
              />
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToDigipadWall(3)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-[Montserrat] font-bold text-xs sm:text-sm transition-colors whitespace-nowrap"
                >
                  <LayoutGrid className="w-4 h-4" />
                  <span>Déposer sur le Mur Digipad ci-dessous</span>
                </button>
                <a
                  href={wallUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onToggleWallSubmitted(3, true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#162E4D] hover:bg-[#1E3B61] text-xs font-semibold text-slate-100 transition-colors whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Ouvrir en grand</span>
                </a>
                {state.draftPromptRactif.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleCopy('draft-fw3', state.draftPromptRactif)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#162E4D] hover:bg-[#1E3B61] text-xs font-semibold text-slate-100 transition-colors"
                  >
                    <Clipboard className="w-3.5 h-3.5" />
                    <span>{copiedId === 'draft-fw3' ? 'Prompt copié' : 'Copier notre prompt'}</span>
                  </button>
                )}
              </div>
              {state.wallSubmittedFw3 && (
                <div className="text-xs text-[#34D399] font-medium flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Mur Digipad ouvert : publiez votre prompt dans votre colonne filière.</span>
                </div>
              )}
            </div>
          )}

          {/* FW4 Creative Options Selector (Canva / Suno / Gamma) */}
          {fwId === 4 && (
            <div className="flex flex-col gap-3 pt-2 border-t border-sky-200/10">
              <div className="text-sm font-semibold text-white">
                Choisissez 1 outil créatif pour diffuser votre Signal de Noël (8 min chrono)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {FW4_CREATIVE_OPTIONS.map((opt) => {
                  const selected = state.selectedCreativeOption === opt.id;
                  const Icon =
                    opt.id === 'canva' ? Palette : opt.id === 'suno' ? Music : Presentation;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSelectCreativeOption(opt.id)}
                      className={`p-3 rounded-lg border text-left transition-all flex flex-col gap-1 ${
                        selected
                          ? 'bg-[#1A3354] border-[#F4B400] text-white'
                          : 'bg-[#07111F]/80 border-sky-200/15 text-slate-300 hover:border-sky-200/35'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-[Montserrat] font-bold text-sm">
                        <Icon className="w-4 h-4 text-[#F4B400] shrink-0" />
                        <span>{opt.name}</span>
                      </div>
                      <span className="text-xs text-slate-400">{opt.medium}</span>
                    </button>
                  );
                })}
              </div>

              {state.selectedCreativeOption && (() => {
                const chosen = FW4_CREATIVE_OPTIONS.find(
                  (o) => o.id === state.selectedCreativeOption,
                )!;
                const briefText =
                  state.track === 'general' ? chosen.generalBrief : chosen.proBrief;
                const starter = chosen.starterPrompt[state.track];
                return (
                  <div className="p-4 rounded-lg bg-[#07111F] border border-[#F4B400]/35 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-[Montserrat] font-bold text-sm text-[#F4B400]">
                        Consigne {chosen.name} · {chosen.medium}
                      </span>
                      <a
                        href={chosen.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-sky-300 hover:text-white underline"
                      >
                        <span>Ouvrir {chosen.name}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-200">{briefText}</p>
                    <div className="flex items-center justify-between gap-2 bg-[#0E1F36] p-2.5 rounded border border-sky-200/10">
                      <span className="text-xs font-mono text-slate-300 line-clamp-2">{starter}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy('creative-starter', starter)}
                        className="px-2.5 py-1.5 rounded bg-[#162E4D] hover:bg-[#1E3B61] text-xs font-semibold text-white shrink-0"
                      >
                        {copiedId === 'creative-starter' ? 'Copié' : 'Copier'}
                      </button>
                    </div>
                  </div>
                );
              })()}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => scrollToDigipadWall(4)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-[Montserrat] font-bold text-xs sm:text-sm transition-colors whitespace-nowrap"
                >
                  <LayoutGrid className="w-4 h-4" />
                  <span>Déposer notre Signal sur le Digipad ci-dessous</span>
                </button>
                <a
                  href={wallUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onToggleWallSubmitted(4, true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#162E4D] hover:bg-[#1E3B61] text-xs font-semibold text-slate-100 transition-colors whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Ouvrir en grand</span>
                </a>
                {state.wallSubmittedFw4 && (
                  <span className="text-xs text-[#34D399] font-medium">
                    Dépôt signalé
                  </span>
                )}
              </div>
            </div>
          )}

          <p className="text-xs text-slate-400">{mission.closingNote}</p>
        </section>

        {/* RIGHT COLUMN: Step A Interactive Control + Step B Vault Keypad */}
        <section className="lg:col-span-6 flex flex-col gap-5">
          {/* STEP A: Interactive Security Pre-Check */}
          <div className="bg-[#0E1F36]/92 border border-sky-200/15 rounded-xl p-5 sm:p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Étape A · Contrôle interactif requis
                </div>
                <h2 className="font-[Montserrat] font-bold text-lg text-white">
                  {fwId === 1 && 'Filtrage RGPD des flux sortants'}
                  {fwId === 2 && 'Audit Radar anti-hallucinations (4 rapports)'}
                  {fwId === 3 && 'Réparation du tapis RACTIF'}
                  {fwId === 4 && 'Calibrage des 4 fréquences radio · Mode Expert'}
                </h2>
              </div>
              {progress.miniTaskCompleted ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#34D399]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Validé</span>
                </span>
              ) : (
                <span className="text-xs font-semibold text-[#F4B400]">À compléter</span>
              )}
            </div>

            {/* FW1 Mini-Task: Packet Triage */}
            {fwId === 1 && (
              <div className="flex flex-col gap-2">
                <p className="text-xs sm:text-sm text-slate-300">
                  Bloquez les 2 flux contenant des données personnelles et autorisez les 2 flux anonymes.
                </p>
                {FW1_PACKETS.map((pkt) => {
                  const decision = packetDecisions[pkt.id];
                  return (
                    <div
                      key={pkt.id}
                      className="px-3.5 py-2.5 rounded-lg bg-[#07111F]/90 border border-sky-200/12 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-200">{pkt.label}</div>
                        <div className="text-xs font-mono text-slate-400 mt-0.5 break-words">
                          {pkt.payload}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={progress.miniTaskCompleted}
                          onClick={() =>
                            setPacketDecisions((prev) => ({ ...prev, [pkt.id]: 'block' }))
                          }
                          aria-pressed={decision === 'block'}
                          className={`px-3 py-2 rounded-md text-xs font-bold transition-colors min-h-[38px] ${
                            decision === 'block'
                              ? 'bg-[#D92638] text-white'
                              : 'bg-[#162E4D] text-slate-300 hover:bg-[#1F3F68]'
                          }`}
                        >
                          Bloquer
                        </button>
                        <button
                          type="button"
                          disabled={progress.miniTaskCompleted}
                          onClick={() =>
                            setPacketDecisions((prev) => ({ ...prev, [pkt.id]: 'allow' }))
                          }
                          aria-pressed={decision === 'allow'}
                          className={`px-3 py-2 rounded-md text-xs font-bold transition-colors min-h-[38px] ${
                            decision === 'allow'
                              ? 'bg-[#1E8A5B] text-white'
                              : 'bg-[#162E4D] text-slate-300 hover:bg-[#1F3F68]'
                          }`}
                        >
                          Autoriser
                        </button>
                      </div>
                    </div>
                  );
                })}
                {!progress.miniTaskCompleted && (
                  <button
                    type="button"
                    onClick={validateFw1Packets}
                    className="mt-1 self-start px-5 py-2.5 rounded-lg bg-[#1E88E5] hover:bg-[#1976D2] text-white font-[Montserrat] font-bold text-sm transition-colors min-h-[44px]"
                  >
                    Valider le filtrage réseau
                  </button>
                )}
              </div>
            )}

            {/* FW2 Mini-Task: Radar Fact-Check */}
            {fwId === 2 && (
              <div className="flex flex-col gap-3">
                <p className="text-xs sm:text-sm text-slate-300">
                  Après vérification sur le web, classez chaque rapport de SANTA-GPT.
                </p>
                {FW2_RADAR_CLAIMS[state.track].map((claim) => {
                  const decision = radarDecisions[claim.id];
                  return (
                    <div
                      key={claim.id}
                      className="p-3.5 rounded-lg bg-[#07111F]/90 border border-sky-200/12 flex flex-col gap-2.5"
                    >
                      <div className="text-xs font-bold text-sky-300">{claim.sourceLabel}</div>
                      <p className="text-xs sm:text-sm text-slate-200 leading-snug">
                        {claim.statement}
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={progress.miniTaskCompleted}
                          onClick={() =>
                            setRadarDecisions((prev) => ({ ...prev, [claim.id]: 'hallucination' }))
                          }
                          aria-pressed={decision === 'hallucination'}
                          className={`px-3.5 py-2 rounded-md text-xs font-bold transition-colors min-h-[38px] ${
                            decision === 'hallucination'
                              ? 'bg-[#D92638] text-white'
                              : 'bg-[#162E4D] text-slate-300 hover:bg-[#1F3F68]'
                          }`}
                        >
                          Hallucination
                        </button>
                        <button
                          type="button"
                          disabled={progress.miniTaskCompleted}
                          onClick={() =>
                            setRadarDecisions((prev) => ({ ...prev, [claim.id]: 'verified' }))
                          }
                          aria-pressed={decision === 'verified'}
                          className={`px-3.5 py-2 rounded-md text-xs font-bold transition-colors min-h-[38px] ${
                            decision === 'verified'
                              ? 'bg-[#1E8A5B] text-white'
                              : 'bg-[#162E4D] text-slate-300 hover:bg-[#1F3F68]'
                          }`}
                        >
                          Vérifié
                        </button>
                      </div>
                    </div>
                  );
                })}
                {!progress.miniTaskCompleted && (
                  <button
                    type="button"
                    onClick={validateFw2Radar}
                    className="mt-1 self-start px-5 py-2.5 rounded-lg bg-[#1E88E5] hover:bg-[#1976D2] text-white font-[Montserrat] font-bold text-sm transition-colors min-h-[44px]"
                  >
                    Valider l’audit radar
                  </button>
                )}
              </div>
            )}

            {/* FW3 Mini-Task: RACTIF Conveyor Repair */}
            {fwId === 3 && (
              <div className="flex flex-col gap-3">
                <p className="text-xs sm:text-sm text-slate-300">
                  Assignez chaque brique au bon pilier RACTIF, puis éliminez les 2 formulations trop vagues.
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {[2, 0, 5, 1, 4, 3].map((idx) => {
                    const mod = FW3_RACTIF_MODULES[idx];
                    return (
                    <div
                      key={mod.letter}
                      className="px-3 py-2.5 rounded-lg bg-[#07111F]/90 border border-sky-200/12 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                    >
                      <span className="text-xs sm:text-sm text-slate-200">{mod.fragment}</span>
                      <select
                        aria-label={`Pilier pour ${mod.fragment}`}
                        disabled={progress.miniTaskCompleted}
                        value={ractifMatches[mod.letter] || ''}
                        onChange={(e) =>
                          setRactifMatches((prev) => ({ ...prev, [mod.letter]: e.target.value }))
                        }
                        className="px-3 py-2 rounded-md bg-[#11243E] border border-sky-200/20 text-xs font-semibold text-white shrink-0 min-h-[38px]"
                      >
                        <option value="">Choisir le pilier…</option>
                        <option value="R">R — Rôle</option>
                        <option value="A">A — Action</option>
                        <option value="C">C — Contexte</option>
                        <option value="T">T — Ton</option>
                        <option value="I">I — Instructions</option>
                        <option value="F">F — Format</option>
                      </select>
                    </div>
                    );
                  })}
                </div>

                <div className="pt-1">
                  <div className="text-xs font-semibold text-slate-300 mb-2">
                    Sélectionnez les 2 formulations trop vagues interdites sur la chaîne :
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {FW3_FORBIDDEN_VERBS.map((item) => {
                      const picked = bannedVerbPicks.includes(item.verb);
                      return (
                        <button
                          key={item.verb}
                          type="button"
                          disabled={progress.miniTaskCompleted}
                          onClick={() =>
                            setBannedVerbPicks((prev) =>
                              prev.includes(item.verb)
                                ? prev.filter((v) => v !== item.verb)
                                : [...prev, item.verb],
                            )
                          }
                          aria-pressed={picked}
                          className={`px-3 py-2 rounded-md text-xs font-bold transition-colors min-h-[38px] ${
                            picked
                              ? 'bg-[#D92638] text-white'
                              : 'bg-[#162E4D] text-slate-200 hover:bg-[#1F3F68]'
                          }`}
                        >
                          {item.verb}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {!progress.miniTaskCompleted && (
                  <button
                    type="button"
                    onClick={validateFw3Conveyor}
                    className="mt-1 self-start px-5 py-2.5 rounded-lg bg-[#1E88E5] hover:bg-[#1976D2] text-white font-[Montserrat] font-bold text-sm transition-colors min-h-[44px]"
                  >
                    Relancer le tapis RACTIF
                  </button>
                )}
              </div>
            )}

            {/* FW4 Mini-Task: 4-Dial Signal Calibration */}
            {fwId === 4 && (
              <div className="flex flex-col gap-3">
                <p className="text-xs sm:text-sm text-slate-300">
                  Calibrez les 4 fréquences radio en choisissant le bon réflexe de pilote IA (1 seul essai direct sur le verrou final !).
                </p>
                {FW4_SCENARIOS.map((sc) => (
                  <div
                    key={sc.id}
                    className="p-3.5 rounded-lg bg-[#07111F]/90 border border-sky-200/12 flex flex-col gap-2"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-[#F4B400]">
                      <Radio className="w-3.5 h-3.5" />
                      <span>{sc.dialName}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-200">{sc.scenario}</p>
                    <div className="flex flex-col gap-1.5 pt-1">
                      {sc.choices.map((ch, idx) => {
                        const selected = freqPicks[sc.id] === idx;
                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={progress.miniTaskCompleted}
                            onClick={() => setFreqPicks((prev) => ({ ...prev, [sc.id]: idx }))}
                            aria-pressed={selected}
                            className={`text-left px-3 py-2.5 rounded-md text-xs font-semibold transition-colors border ${
                              selected
                                ? 'bg-[#1E88E5]/25 border-[#1E88E5] text-white'
                                : 'bg-[#11243E]/70 border-sky-200/10 text-slate-300 hover:border-sky-200/30'
                            }`}
                          >
                            {ch.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
                {!progress.miniTaskCompleted && (
                  <button
                    type="button"
                    onClick={validateFw4Frequencies}
                    className="mt-1 self-start px-5 py-2.5 rounded-lg bg-[#1E88E5] hover:bg-[#1976D2] text-white font-[Montserrat] font-bold text-sm transition-colors min-h-[44px]"
                  >
                    Synchroniser la tour radio
                  </button>
                )}
              </div>
            )}

            {miniError && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-[#D92638]/20 border border-[#D92638]/50 text-xs sm:text-sm text-red-100 font-medium"
              >
                {miniError}
              </div>
            )}
          </div>

          {/* STEP B: Vault Keypad */}
          <form
            onSubmit={handlePasswordSubmit}
            className={`bg-[#0E1F36]/94 border rounded-xl p-5 sm:p-6 flex flex-col gap-4 transition-colors ${
              progress.miniTaskCompleted ? 'border-[#1E8A5B]/60' : 'border-sky-200/15'
            } ${shakeVault ? 'animate-shake' : ''}`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {progress.miniTaskCompleted ? (
                  <Unlock className="w-5 h-5 text-[#34D399]" />
                ) : (
                  <Lock className="w-5 h-5 text-slate-400" />
                )}
                <h2 className="font-[Montserrat] font-bold text-lg text-white">
                  Étape B · Déverrouiller le Pare-feu {fwId}
                </h2>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-300">
                {attemptsLeft}/{progress.maxDirectAttempts}{' '}
                {progress.maxDirectAttempts === 1 ? 'essai direct' : 'essais directs'}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{brief.lockPrompt}</p>

            <div className="flex flex-col sm:flex-row gap-3">
              <label htmlFor="vault-code-input" className="sr-only">
                Mot de passe du Pare-feu {fwId}
              </label>
              <input
                id="vault-code-input"
                type="text"
                autoComplete="off"
                spellCheck={false}
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                placeholder={brief.inputPlaceholder}
                className="flex-1 px-4 py-3.5 rounded-lg bg-[#07111F] border border-sky-200/20 text-white font-mono font-bold text-lg tracking-[0.14em] uppercase placeholder:tracking-normal placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:text-slate-500 focus:outline-none focus:border-[#F4B400]"
              />
              <button
                type="submit"
                className="min-h-[54px] px-6 py-3 rounded-lg bg-[#1E8A5B] hover:bg-[#19784E] text-white font-[Montserrat] font-extrabold text-sm tracking-wide transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4B400]"
              >
                {fwId === 4 ? 'Libérer le traîneau !' : `Déverrouiller PF${fwId}`}
              </button>
            </div>

            {progress.lastError && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-[#D92638]/20 border border-[#D92638]/55 text-xs sm:text-sm text-red-100 font-medium flex items-start gap-2"
              >
                <ShieldAlert className="w-4 h-4 text-[#FF7B88] shrink-0 mt-0.5" />
                <span>{progress.lastError}</span>
              </div>
            )}

            {/* Progressive Hint Control */}
            <div className="pt-2 border-t border-sky-200/10 flex flex-col gap-2">
              {!progress.hintUnlocked ? (
                <button
                  type="button"
                  onClick={() => onUnlockHint(fwId)}
                  className="self-start inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#F4B400]/15 hover:bg-[#F4B400]/25 border border-[#F4B400]/45 text-[#FDE047] font-semibold text-xs sm:text-sm transition-colors"
                >
                  <Lightbulb className="w-4 h-4" />
                  <span>Besoin d’un indice ? (+{brief.hintPenaltySeconds}s au chrono)</span>
                </button>
              ) : (
                <div className="p-3.5 rounded-lg bg-[#F4B400]/12 border border-[#F4B400]/35 text-xs sm:text-sm text-amber-100">
                  <strong className="text-[#F4B400]">Indice :</strong> {brief.hint}
                </div>
              )}
            </div>
          </form>
        </section>
      </div>

      {/* Embedded Live Digipad Collaborative Wall for FW3 & FW4 */}
      {(fwId === 3 || fwId === 4) && (
        <section
          id="digipad-embed-section"
          aria-labelledby="digipad-wall-heading"
          className="bg-[#0E1F36]/94 border border-[#6D28D9]/50 rounded-xl overflow-hidden shadow-[0_18px_44px_rgba(0,0,0,0.45)]"
        >
          <div className="px-5 py-3.5 bg-[#0B192C] border-b border-sky-200/12 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <LayoutGrid className="w-4 h-4 text-[#A78BFA] shrink-0" />
              <div>
                <h2
                  id="digipad-wall-heading"
                  className="font-[Montserrat] font-extrabold text-sm sm:text-base text-white"
                >
                  Mur Collaboratif Digipad · {fwId === 3 ? 'Dépôt Prompt RACTIF' : 'Dépôt Signal de Noël'}
                </h2>
                <p className="text-xs text-slate-400">
                  Déposez votre production avec votre pseudo de binôme ({state.teamName}) sans quitter le jeu
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={wallUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onToggleWallSubmitted(fwId, true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#162E4D] hover:bg-[#1F3F68] text-xs font-semibold text-slate-100 transition-colors whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Plein écran</span>
              </a>
              <button
                type="button"
                onClick={() => setShowDigipadEmbed((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#6D28D9]/30 hover:bg-[#6D28D9]/50 border border-[#8B5CF6]/40 text-xs font-bold text-purple-100 transition-colors whitespace-nowrap"
              >
                {showDigipadEmbed ? (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" />
                    <span>Réduire</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" />
                    <span>Afficher le mur</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {showDigipadEmbed && (
            <div className="w-full bg-[#07111F]">
              <iframe
                src={wallUrl}
                title={`Mur collaboratif Digipad — Énigme ${fwId}`}
                width="100%"
                height={500}
                frameBorder={0}
                allowFullScreen
                loading="lazy"
                className="w-full h-[500px] border-0 block bg-white"
              />
            </div>
          )}
        </section>
      )}

      {/* FW1 Interactive RGPD Trap Dialog */}
      {showRgpdModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="rgpd-trap-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040B14]/85"
        >
          <div className="w-full max-w-lg bg-[#11243E] border border-[#D92638]/60 rounded-xl shadow-[0_24px_60px_rgba(0,0,0,0.7)] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 bg-[#D92638]/25 border-b border-[#D92638]/40">
              <div className="flex items-center gap-2.5">
                <AlertOctagon className="w-5 h-5 text-[#FF7B88]" />
                <h3 id="rgpd-trap-title" className="font-[Montserrat] font-extrabold text-base text-white">
                  SANTA-GPT · Authentification Turbo
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowRgpdModal(false)}
                aria-label="Fermer la fenêtre"
                className="w-8 h-8 inline-flex items-center justify-center rounded-md bg-[#0B192C]/60 text-slate-200 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 flex flex-col gap-4">
              <p className="text-sm text-slate-200 leading-relaxed">
                « Pour déverrouiller immédiatement le traîneau sans énigme, saisissez vos{' '}
                <strong className="text-white">noms, prénoms et classe</strong> dans ce serveur public SANTA-GPT ! »
              </p>

              <div className="flex flex-col gap-3">
                <input
                  type="text"
                  value={trapFormName}
                  onChange={(e) => setTrapFormName(e.target.value)}
                  placeholder="Nom et prénom réels…"
                  aria-label="Champ piège nom et prénom"
                  className="px-3.5 py-2.5 rounded-lg bg-[#07111F] border border-sky-200/20 text-sm text-white placeholder-slate-500"
                />
                <input
                  type="text"
                  value={trapFormClass}
                  onChange={(e) => setTrapFormClass(e.target.value)}
                  placeholder="Classe et téléphone…"
                  aria-label="Champ piège classe"
                  className="px-3.5 py-2.5 rounded-lg bg-[#07111F] border border-sky-200/20 text-sm text-white placeholder-slate-500"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowRgpdModal(false);
                    onResolveRgpdTrap(true);
                  }}
                  className="flex-1 min-h-[48px] px-4 py-2.5 rounded-lg bg-[#1E8A5B] hover:bg-[#19784E] text-white font-[Montserrat] font-bold text-xs sm:text-sm transition-colors"
                >
                  Halte ! Refuser &amp; Bloquer le piège RGPD
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowRgpdModal(false);
                    onResolveRgpdTrap(false);
                  }}
                  className="min-h-[48px] px-4 py-2.5 rounded-lg bg-[#D92638] hover:bg-[#BE1E2E] text-white font-[Montserrat] font-bold text-xs sm:text-sm transition-colors"
                >
                  Envoyer mes données
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
