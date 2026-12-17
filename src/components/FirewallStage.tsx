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
  Mic,
  Palette,
  Presentation,
  Radio,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Unlock,
  Music,
  Wrench,
  X,
} from 'lucide-react';
import {
  FIREWALL_BRIEFS,
  FW1_AI_CONCEPT_CHECK,
  FW1_PACKETS,
  FW1_TOOL_SOBRIETY_CHECK,
  FW2_RADAR_CLAIMS,
  FW2_SOURCE_PROOF,
  FW2_STEELMAN_ORAL,
  FW2_STEELMAN_PROMPT_EXERCISE,
  FW3_FORBIDDEN_VERBS,
  FW3_META_PROMPT_EXERCISE,
  FW3_RACTIF_MODULES,
  FW3_TECHNIQUE_CHOICES,
  FW4_CREATIVE_OPTIONS,
  FW4_SCENARIOS,
  FW4_ULTIMATE_PROMPT_EXERCISE,
} from '../game/data';
import {
  analyzeMetaPrompt,
  analyzeSteelmanPrompt,
  analyzeUltimatePrompt,
  validateFw1StageA,
  validateFw2StageA,
  validateFw3StageA,
  validateFw4StageA,
} from '../game/engine';
import { STAGE_DRAFT_STORAGE_KEY } from '../game/persistence';
import type {
  CreativeOptionId,
  FirewallId,
  GameState,
  SteelmanOralDraft,
  TeacherSettings,
} from '../game/types';

interface StageDraft {
  packetDecisions: Record<string, 'allow' | 'block'>;
  aiConceptDecisions: Record<string, 'narrow' | 'agi'>;
  toolChoiceId: string | null;
  radarDecisions: Record<string, 'verified' | 'hallucination'>;
  sourceProofId: string | null;
  steelmanChoiceId: string | null;
  ractifMatches: Record<string, string>;
  bannedVerbPicks: string[];
  fw3TechniqueId: string | null;
  freqPicks: Record<string, number>;
}

function loadStageDraft(): StageDraft {
  try {
    const raw = window.localStorage.getItem(STAGE_DRAFT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StageDraft>;
      return {
        packetDecisions: parsed.packetDecisions ?? {},
        aiConceptDecisions: parsed.aiConceptDecisions ?? {},
        toolChoiceId: typeof parsed.toolChoiceId === 'string' ? parsed.toolChoiceId : null,
        radarDecisions: parsed.radarDecisions ?? {},
        sourceProofId: typeof parsed.sourceProofId === 'string' ? parsed.sourceProofId : null,
        steelmanChoiceId:
          typeof parsed.steelmanChoiceId === 'string' ? parsed.steelmanChoiceId : null,
        ractifMatches: parsed.ractifMatches ?? {},
        bannedVerbPicks: Array.isArray(parsed.bannedVerbPicks) ? parsed.bannedVerbPicks : [],
        fw3TechniqueId: typeof parsed.fw3TechniqueId === 'string' ? parsed.fw3TechniqueId : null,
        freqPicks: parsed.freqPicks ?? {},
      };
    }
  } catch {
    // ignore
  }
  return {
    packetDecisions: {},
    aiConceptDecisions: {},
    toolChoiceId: null,
    radarDecisions: {},
    sourceProofId: null,
    steelmanChoiceId: null,
    ractifMatches: {},
    bannedVerbPicks: [],
    fw3TechniqueId: null,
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
  onUpdateSteelmanPrompt: (value: string) => void;
  onUpdateMetaPrompt: (value: string) => void;
  onUpdateDraftPrompt: (value: string) => void;
  onUpdateSteelmanOral: (patch: Partial<SteelmanOralDraft>) => void;
  onUpdateAiComparisonNote: (value: string) => void;
  onUpdateUltimatePrompt: (value: string) => void;
  onUpdateSignalSlogan: (value: string) => void;
  onToggleWallSubmitted: (firewallId: 3 | 4, value: boolean) => void;
  onSelectCreativeOption: (option: CreativeOptionId) => void;
  onOpenToolbox: () => void;
}

export const FirewallStage: React.FC<FirewallStageProps> = ({
  state,
  settings,
  onCompleteMiniTask,
  onSubmitPassword,
  onUnlockHint,
  onResolveRgpdTrap,
  onUpdateSteelmanPrompt,
  onUpdateMetaPrompt,
  onUpdateDraftPrompt,
  onUpdateSteelmanOral,
  onUpdateAiComparisonNote,
  onUpdateUltimatePrompt,
  onUpdateSignalSlogan,
  onToggleWallSubmitted,
  onSelectCreativeOption,
  onOpenToolbox,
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
  const [oralSecondsLeft, setOralSecondsLeft] = useState<number>(60);
  const [oralTimerRunning, setOralTimerRunning] = useState<boolean>(false);

  const [initialDraft] = useState<StageDraft>(() => loadStageDraft());
  // FW1 Packet Triage, Narrow vs AGI proof, and Digital Sobriety local state
  const [packetDecisions, setPacketDecisions] = useState<Record<string, 'allow' | 'block'>>(
    initialDraft.packetDecisions,
  );
  const [aiConceptDecisions, setAiConceptDecisions] = useState<Record<string, 'narrow' | 'agi'>>(
    initialDraft.aiConceptDecisions,
  );
  const [toolChoiceId, setToolChoiceId] = useState<string | null>(initialDraft.toolChoiceId);
  // FW2 Radar Fact-Check, Primary-Source Proof & Steelman Oral local state
  const [radarDecisions, setRadarDecisions] = useState<Record<string, 'verified' | 'hallucination'>>(
    initialDraft.radarDecisions,
  );
  const [sourceProofId, setSourceProofId] = useState<string | null>(initialDraft.sourceProofId);
  const [steelmanChoiceId, setSteelmanChoiceId] = useState<string | null>(
    initialDraft.steelmanChoiceId,
  );
  // FW3 RACTIF Conveyor & Technique local state
  const [ractifMatches, setRactifMatches] = useState<Record<string, string>>(
    initialDraft.ractifMatches,
  );
  const [bannedVerbPicks, setBannedVerbPicks] = useState<string[]>(
    initialDraft.bannedVerbPicks,
  );
  const [fw3TechniqueId, setFw3TechniqueId] = useState<string | null>(initialDraft.fw3TechniqueId);
  // FW4 Boss Final Audit local state
  const [freqPicks, setFreqPicks] = useState<Record<string, number>>(initialDraft.freqPicks);

  useEffect(() => {
    try {
      const draft: StageDraft = {
        packetDecisions,
        aiConceptDecisions,
        toolChoiceId,
        radarDecisions,
        sourceProofId,
        steelmanChoiceId,
        ractifMatches,
        bannedVerbPicks,
        fw3TechniqueId,
        freqPicks,
      };
      window.localStorage.setItem(STAGE_DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // ignore
    }
  }, [
    packetDecisions,
    aiConceptDecisions,
    toolChoiceId,
    radarDecisions,
    sourceProofId,
    steelmanChoiceId,
    ractifMatches,
    bannedVerbPicks,
    fw3TechniqueId,
    freqPicks,
  ]);

  useEffect(() => {
    setCodeInput('');
    setMiniError(null);
    setShowRgpdModal(false);
    setShowDigipadEmbed(true);
    setOralTimerRunning(false);
    setOralSecondsLeft(60);
  }, [fwId]);

  useEffect(() => {
    if (!oralTimerRunning) return;
    const handle = window.setInterval(() => {
      setOralSecondsLeft((prev) => {
        if (prev <= 1) {
          setOralTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(handle);
  }, [oralTimerRunning]);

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
    const result = validateFw1StageA(packetDecisions, aiConceptDecisions, toolChoiceId);
    if (!result.ok) {
      setMiniError(result.error);
      return;
    }
    setMiniError(null);
    onCompleteMiniTask(1);
  };

  const steelmanPromptAnalysis = analyzeSteelmanPrompt(state.steelmanPrompt);
  const metaPromptAnalysis = analyzeMetaPrompt(state.metaPromptFw3);
  const ultimatePromptAnalysis = analyzeUltimatePrompt(state.ultimatePromptFw4);

  const validateFw2Radar = () => {
    const result = validateFw2StageA(
      state.track,
      radarDecisions,
      sourceProofId,
      steelmanChoiceId,
      state.steelmanPrompt,
      state.steelmanOral,
    );
    if (!result.ok) {
      setMiniError(result.error);
      return;
    }
    setMiniError(null);
    onCompleteMiniTask(2);
  };

  const validateFw3Conveyor = () => {
    const result = validateFw3StageA(
      ractifMatches,
      bannedVerbPicks,
      state.metaPromptFw3,
      state.draftPromptRactif,
      fw3TechniqueId,
      state.aiComparisonNote,
    );
    if (!result.ok) {
      setMiniError(result.error);
      return;
    }
    setMiniError(null);
    onCompleteMiniTask(3);
  };

  const validateFw4Frequencies = () => {
    const result = validateFw4StageA(
      freqPicks,
      state.ultimatePromptFw4,
      state.selectedCreativeOption,
      state.signalSlogan,
      state.wallSubmittedFw4,
    );
    if (!result.ok) {
      setMiniError(result.error);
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

          {/* Suspect Claim (FW2) or Trapped Takeoff Note (FW4) + Student-Authored Prompt Guidance */}
          {mission.suspectClaim && (
            <div className="bg-[#D92638]/12 border border-[#D92638]/40 rounded-lg p-4 flex flex-col gap-1.5">
              <span className="text-[11px] font-[Montserrat] font-extrabold uppercase tracking-wider text-[#FF8A96]">
                {fwId === 4
                  ? 'Brouillon piégé de SANTA-GPT à auditer (4 failles)'
                  : 'Affirmation suspecte de SANTA-GPT à vérifier'}
              </span>
              <p className="text-xs sm:text-sm text-red-100 italic leading-relaxed">
                {mission.suspectClaim}
              </p>
            </div>
          )}

          <div className="bg-[#07111F] border border-sky-200/15 rounded-lg p-4 flex flex-col gap-2.5">
            <span className="text-xs font-[Montserrat] font-bold uppercase tracking-wider text-[#F4B400]">
              {mission.promptGuidanceTitle}
            </span>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {mission.promptGuidance}
            </p>
            <button
              type="button"
              onClick={onOpenToolbox}
              className="self-start inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#11243E] hover:bg-[#1A3354] border border-[#F4B400]/35 text-xs font-semibold text-amber-200 transition-colors"
            >
              <Wrench className="w-3.5 h-3.5 text-[#F4B400] shrink-0" />
              <span>Mémo séances précédentes : Méta-prompt, Steelman, Mots-graines, Outils…</span>
            </button>
          </div>

          {/* FW2 Steelman Anti-Flattery Prompt Exercise + Oral Argumentation Workshop */}
          {fwId === 2 && (() => {
            const steelBrief = FW2_STEELMAN_ORAL[state.track];
            const oralSummaryText = [
              `Prompt Steelman anti-flatterie : ${state.steelmanPrompt}`,
              `Débat (${state.track === 'general' ? 'Bac Général' : 'Lycée Pro'}) : ${steelBrief.debateTopic}`,
              `Position : ${state.steelmanOral.stance === 'pour' ? 'Pour' : state.steelmanOral.stance === 'contre' ? 'Contre' : 'Position nuancée'}`,
              `1. Notre thèse : ${state.steelmanOral.thesis}`,
              `2. Contre-argument Steelman le plus fort : ${state.steelmanOral.steelmanCounter}`,
              `3. Notre réfutation / nuance pour l’oral : ${state.steelmanOral.oralRebuttal}`,
            ].join('\n');
            return (
              <div className="flex flex-col gap-3.5 pt-3 border-t border-sky-200/15">
                {/* Exercise 2: Steelman anti-flattery prompt */}
                <div className="p-4 rounded-lg bg-[#07111F] border border-[#F4B400]/40 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-[Montserrat] font-extrabold uppercase tracking-wider text-[#F4B400]">
                      {FW2_STEELMAN_PROMPT_EXERCISE.title}
                    </span>
                    <span
                      className={`text-[11px] font-mono font-bold shrink-0 whitespace-nowrap ${
                        steelmanPromptAnalysis.ok ? 'text-[#34D399]' : 'text-[#F4B400]'
                      }`}
                    >
                      {steelmanPromptAnalysis.ok
                        ? 'Critères validés'
                        : `${state.steelmanPrompt.trim().length}/50 car.`}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-white leading-snug">
                    {FW2_STEELMAN_PROMPT_EXERCISE.instruction}
                  </p>
                  <label htmlFor="steelman-prompt-input" className="sr-only">
                    Votre prompt Steelman anti-flatterie
                  </label>
                  <textarea
                    id="steelman-prompt-input"
                    rows={3}
                    disabled={progress.miniTaskCompleted}
                    value={state.steelmanPrompt}
                    onChange={(e) => onUpdateSteelmanPrompt(e.target.value)}
                    placeholder={FW2_STEELMAN_PROMPT_EXERCISE.placeholder}
                    className="w-full rounded-lg bg-[#0B192C] border border-sky-200/20 p-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#F4B400]"
                  />
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                    {[
                      { label: '50+ car.', ok: steelmanPromptAnalysis.hasMinLength },
                      { label: 'Thèse devoirs', ok: steelmanPromptAnalysis.hasTopic },
                      { label: 'Argument adverse / Steelman', ok: steelmanPromptAnalysis.hasOpposingStance },
                      { label: 'Anti-flatterie', ok: steelmanPromptAnalysis.hasAntiFlattery },
                    ].map((c) => (
                      <span
                        key={c.label}
                        className={`px-2 py-0.5 rounded border ${
                          c.ok
                            ? 'bg-[#1E8A5B]/20 border-[#34D399]/50 text-[#6EE7B7]'
                            : 'bg-[#11243E] border-sky-200/15 text-slate-400'
                        }`}
                      >
                        {c.ok ? '✓ ' : '• '}
                        {c.label}
                      </span>
                    ))}
                    {state.steelmanPrompt.trim().length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleCopy('steelman-prompt', state.steelmanPrompt)}
                        className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#162E4D] hover:bg-[#1E3B61] text-[11px] font-semibold text-slate-100"
                      >
                        {copiedId === 'steelman-prompt' ? (
                          <Check className="w-3 h-3 text-[#34D399]" />
                        ) : (
                          <Clipboard className="w-3 h-3" />
                        )}
                        <span>{copiedId === 'steelman-prompt' ? 'Copié' : 'Copier pour tester en IA'}</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-2">
                    <Mic className="w-4 h-4 text-[#F4B400] shrink-0" />
                    <span className="text-xs font-[Montserrat] font-extrabold uppercase tracking-wider text-[#F4B400]">
                      Atelier Oral · Effet Steelman (Pitch 1 min)
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (oralSecondsLeft === 0) setOralSecondsLeft(60);
                        setOralTimerRunning((prev) => !prev);
                      }}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-mono font-bold transition-colors border ${
                        oralTimerRunning
                          ? 'bg-[#D92638] border-red-300/60 text-white'
                          : 'bg-[#162E4D] hover:bg-[#1E3B61] border-sky-200/20 text-sky-100'
                      }`}
                    >
                      <Mic className="w-3.5 h-3.5" />
                      <span>
                        {oralTimerRunning
                          ? `Chrono oral · 00:${String(oralSecondsLeft).padStart(2, '0')}`
                          : oralSecondsLeft < 60
                            ? `Reprendre · 00:${String(oralSecondsLeft).padStart(2, '0')}`
                            : 'Chrono oral 60s'}
                      </span>
                    </button>
                    {oralSecondsLeft < 60 && (
                      <button
                        type="button"
                        aria-label="Réinitialiser le chrono oral"
                        onClick={() => {
                          setOralTimerRunning(false);
                          setOralSecondsLeft(60);
                        }}
                        className="p-1.5 rounded-md bg-[#11243E] hover:bg-[#1A3354] border border-sky-200/15 text-slate-300"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-[#162E4D]/75 border border-[#38BDF8]/30 flex flex-col gap-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                    Question de débat à défendre à l’oral
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-white leading-snug">
                    {steelBrief.debateTopic}
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {steelBrief.oralObjective}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-slate-300 mr-1">
                    Position du binôme :
                  </span>
                  {(
                    [
                      { id: 'pour', label: 'Pour' },
                      { id: 'contre', label: 'Contre' },
                      { id: 'nuance', label: 'Nuancé / Encadré' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={progress.miniTaskCompleted}
                      onClick={() => onUpdateSteelmanOral({ stance: opt.id })}
                      aria-pressed={state.steelmanOral.stance === opt.id}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors border ${
                        state.steelmanOral.stance === opt.id
                          ? 'bg-[#1E88E5] border-sky-300/60 text-white'
                          : 'bg-[#07111F] border-sky-200/15 text-slate-300 hover:border-sky-200/35'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="steelman-thesis" className="text-xs font-bold text-slate-200">
                      1. Votre thèse initiale (ce que vous défendez à l’oral)
                    </label>
                    <span
                      className={`text-[11px] font-mono font-bold ${
                        state.steelmanOral.thesis.trim().length >= 25
                          ? 'text-[#34D399]'
                          : 'text-[#F4B400]'
                      }`}
                    >
                      {state.steelmanOral.thesis.trim().length}/25 car.
                    </span>
                  </div>
                  <textarea
                    id="steelman-thesis"
                    rows={2}
                    disabled={progress.miniTaskCompleted}
                    value={state.steelmanOral.thesis}
                    onChange={(e) => onUpdateSteelmanOral({ thesis: e.target.value })}
                    placeholder={steelBrief.thesisPlaceholder}
                    className="w-full rounded-lg bg-[#07111F] border border-sky-200/20 p-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#F4B400]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="steelman-counter" className="text-xs font-bold text-amber-200">
                      2. Contre-argument Steelman le plus solide (travaillé avec votre IA)
                    </label>
                    <span
                      className={`text-[11px] font-mono font-bold ${
                        state.steelmanOral.steelmanCounter.trim().length >= 45
                          ? 'text-[#34D399]'
                          : 'text-[#F4B400]'
                      }`}
                    >
                      {state.steelmanOral.steelmanCounter.trim().length}/45 car.
                    </span>
                  </div>
                  <textarea
                    id="steelman-counter"
                    rows={3}
                    disabled={progress.miniTaskCompleted}
                    value={state.steelmanOral.steelmanCounter}
                    onChange={(e) => onUpdateSteelmanOral({ steelmanCounter: e.target.value })}
                    placeholder={steelBrief.counterPlaceholder}
                    className="w-full rounded-lg bg-[#07111F] border border-[#F4B400]/30 p-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#F4B400]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="steelman-rebuttal" className="text-xs font-bold text-emerald-300">
                      3. Votre réfutation / réponse nuancée pour convaincre à l’oral
                    </label>
                    <span
                      className={`text-[11px] font-mono font-bold ${
                        state.steelmanOral.oralRebuttal.trim().length >= 45
                          ? 'text-[#34D399]'
                          : 'text-[#F4B400]'
                      }`}
                    >
                      {state.steelmanOral.oralRebuttal.trim().length}/45 car.
                    </span>
                  </div>
                  <textarea
                    id="steelman-rebuttal"
                    rows={3}
                    disabled={progress.miniTaskCompleted}
                    value={state.steelmanOral.oralRebuttal}
                    onChange={(e) => onUpdateSteelmanOral({ oralRebuttal: e.target.value })}
                    placeholder={steelBrief.rebuttalPlaceholder}
                    className="w-full rounded-lg bg-[#07111F] border border-emerald-400/30 p-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#34D399]"
                  />
                </div>

                {state.steelmanOral.thesis.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleCopy('steelman-oral', oralSummaryText)}
                    className="self-start inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#162E4D] hover:bg-[#1E3B61] text-xs font-semibold text-slate-100 transition-colors"
                  >
                    {copiedId === 'steelman-oral' ? (
                      <Check className="w-3.5 h-3.5 text-[#34D399]" />
                    ) : (
                      <Clipboard className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {copiedId === 'steelman-oral'
                        ? 'Fiche orale copiée'
                        : 'Copier notre fiche d’argumentaire oral'}
                    </span>
                  </button>
                )}
              </div>
            );
          })()}

          {/* FW3 Méta-prompt Exercise + Collaborative Prompt Draft, 2-AI Comparison & Digipad Deposit */}
          {fwId === 3 && (
            <div className="flex flex-col gap-3.5 pt-2 border-t border-sky-200/10">
              {/* Exercise 1: Méta-prompt */}
              <div className="p-4 rounded-lg bg-[#07111F] border border-[#F4B400]/40 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-[Montserrat] font-extrabold uppercase tracking-wider text-[#F4B400]">
                    {FW3_META_PROMPT_EXERCISE.title}
                  </span>
                  <span
                    className={`text-[11px] font-mono font-bold shrink-0 whitespace-nowrap ${
                      metaPromptAnalysis.ok ? 'text-[#34D399]' : 'text-[#F4B400]'
                    }`}
                  >
                    {metaPromptAnalysis.ok
                      ? 'Critères validés'
                      : `${state.metaPromptFw3.trim().length}/50 car.`}
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-semibold text-white leading-snug">
                  {FW3_META_PROMPT_EXERCISE.instruction}
                </p>
                <label htmlFor="meta-prompt-input" className="sr-only">
                  Votre méta-prompt pour obtenir un prompt RACTIF sur bien réviser avec l’IA
                </label>
                <textarea
                  id="meta-prompt-input"
                  rows={3}
                  disabled={progress.miniTaskCompleted}
                  value={state.metaPromptFw3}
                  onChange={(e) => onUpdateMetaPrompt(e.target.value)}
                  placeholder={FW3_META_PROMPT_EXERCISE.placeholder}
                  className="w-full rounded-lg bg-[#0B192C] border border-sky-200/20 p-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#F4B400]"
                />
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                  {[
                    { label: '50+ car.', ok: metaPromptAnalysis.hasMinLength },
                    { label: 'Demande d’aide méta-prompt', ok: metaPromptAnalysis.hasMetaIntent },
                    { label: 'Méthode RACTIF', ok: metaPromptAnalysis.hasRactifReference },
                    { label: '« Bien réviser avec l’IA »', ok: metaPromptAnalysis.hasRevisionTopic },
                  ].map((c) => (
                    <span
                      key={c.label}
                      className={`px-2 py-0.5 rounded border ${
                        c.ok
                          ? 'bg-[#1E8A5B]/20 border-[#34D399]/50 text-[#6EE7B7]'
                          : 'bg-[#11243E] border-sky-200/15 text-slate-400'
                      }`}
                    >
                      {c.ok ? '✓ ' : '• '}
                      {c.label}
                    </span>
                  ))}
                  {state.metaPromptFw3.trim().length > 0 && (
                    <button
                      type="button"
                      onClick={() => handleCopy('meta-prompt-fw3', state.metaPromptFw3)}
                      className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#162E4D] hover:bg-[#1E3B61] text-[11px] font-semibold text-slate-100"
                    >
                      {copiedId === 'meta-prompt-fw3' ? (
                        <Check className="w-3 h-3 text-[#34D399]" />
                      ) : (
                        <Clipboard className="w-3 h-3" />
                      )}
                      <span>{copiedId === 'meta-prompt-fw3' ? 'Copié' : 'Copier pour tester en IA'}</span>
                    </button>
                  )}
                </div>
              </div>

              <label htmlFor="ractif-draft" className="text-sm font-semibold text-white">
                Prompt RACTIF final obtenu &amp; amélioré (pour dépôt sur le mur collaboratif)
              </label>
              <textarea
                id="ractif-draft"
                rows={3}
                value={state.draftPromptRactif}
                onChange={(e) => onUpdateDraftPrompt(e.target.value)}
                placeholder="Rédigez ou collez ici votre prompt RACTIF final (sur « bien réviser avec l’IA ») testé sur 2 IA..."
                className="w-full rounded-lg bg-[#07111F] border border-sky-200/20 p-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#F4B400]"
              />
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="ai-comparison-note" className="text-xs font-bold text-sky-200">
                    Comparatif réel de 2 IA (différence observée entre les 2 modèles testés)
                  </label>
                  <span
                    className={`text-[11px] font-mono font-bold ${
                      state.aiComparisonNote.trim().length >= 30
                        ? 'text-[#34D399]'
                        : 'text-[#F4B400]'
                    }`}
                  >
                    {state.aiComparisonNote.trim().length}/30 car.
                  </span>
                </div>
                <textarea
                  id="ai-comparison-note"
                  rows={2}
                  disabled={progress.miniTaskCompleted}
                  value={state.aiComparisonNote}
                  onChange={(e) => onUpdateAiComparisonNote(e.target.value)}
                  placeholder="Ex. Gemini a respecté le tableau en 3 colonnes mais Mistral a mieux signalé les limites chiffrées..."
                  className="w-full rounded-lg bg-[#07111F] border border-sky-200/20 p-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#F4B400]"
                />
              </div>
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
                    {copiedId === 'draft-fw3' ? (
                      <Check className="w-3.5 h-3.5 text-[#34D399]" />
                    ) : (
                      <Clipboard className="w-3.5 h-3.5" />
                    )}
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

          {/* FW4 Ultimate Prompt Challenge + Creative Options Selector (Canva / Suno / Gamma) */}
          {fwId === 4 && (
            <div className="flex flex-col gap-3.5 pt-2 border-t border-sky-200/10">
              {/* Exercise 3: Dernier test avant le décollage — Le Prompt Ultime */}
              <div className="p-4 rounded-lg bg-[#07111F] border border-[#F4B400]/50 flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-[Montserrat] font-extrabold uppercase tracking-wider text-[#F4B400]">
                    {FW4_ULTIMATE_PROMPT_EXERCISE.title}
                  </span>
                  <span
                    className={`text-[11px] font-mono font-bold ${
                      ultimatePromptAnalysis.ok ? 'text-[#34D399]' : 'text-[#F4B400]'
                    }`}
                  >
                    {ultimatePromptAnalysis.ok
                      ? 'Prêt au décollage !'
                      : `${state.ultimatePromptFw4.trim().length}/100 car.`}
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-semibold text-white leading-snug">
                  {FW4_ULTIMATE_PROMPT_EXERCISE.instruction}
                </p>
                <label htmlFor="ultimate-prompt-input" className="sr-only">
                  Votre Prompt Ultime tout-en-un avant décollage
                </label>
                <textarea
                  id="ultimate-prompt-input"
                  rows={4}
                  disabled={progress.miniTaskCompleted}
                  value={state.ultimatePromptFw4}
                  onChange={(e) => onUpdateUltimatePrompt(e.target.value)}
                  placeholder={FW4_ULTIMATE_PROMPT_EXERCISE.placeholder}
                  className="w-full rounded-lg bg-[#0B192C] border border-sky-200/20 p-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#F4B400]"
                />
                {/* Live 6-pillar RACTIF row */}
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="font-bold text-slate-300 mr-1">
                    RACTIF ({ultimatePromptAnalysis.ractifCount}/6 · min. 5) :
                  </span>
                  {(['R', 'A', 'C', 'T', 'I', 'F'] as const).map((letter) => {
                    const hit = ultimatePromptAnalysis.ractifPillars[letter];
                    return (
                      <span
                        key={letter}
                        className={`px-2 py-0.5 rounded font-mono font-bold border ${
                          hit
                            ? 'bg-[#1E8A5B]/25 border-[#34D399]/60 text-[#6EE7B7]'
                            : 'bg-[#11243E] border-sky-200/15 text-slate-400'
                        }`}
                      >
                        {letter}
                      </span>
                    );
                  })}
                </div>
                {/* Live required criteria badges */}
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                  {[
                    { label: 'Thème réviser', ok: ultimatePromptAnalysis.hasTopic },
                    {
                      label: ultimatePromptAnalysis.hasWeakVerb
                        ? 'Verbe faible détecté !'
                        : 'Mot-graine précis',
                      ok: ultimatePromptAnalysis.hasSeedVerb && !ultimatePromptAnalysis.hasWeakVerb,
                      warn: ultimatePromptAnalysis.hasWeakVerb,
                    },
                    { label: 'Steelman', ok: ultimatePromptAnalysis.hasSteelman },
                    { label: 'Consigne sobre', ok: ultimatePromptAnalysis.hasSobriety },
                    { label: 'Demande de sources', ok: ultimatePromptAnalysis.hasSources },
                  ].map((c) => (
                    <span
                      key={c.label}
                      className={`px-2 py-0.5 rounded border ${
                        c.warn
                          ? 'bg-[#D92638]/25 border-[#FF7B88]/60 text-red-200'
                          : c.ok
                            ? 'bg-[#1E8A5B]/20 border-[#34D399]/50 text-[#6EE7B7]'
                            : 'bg-[#11243E] border-sky-200/15 text-slate-400'
                      }`}
                    >
                      {c.warn ? '✕ ' : c.ok ? '✓ ' : '• '}
                      {c.label}
                    </span>
                  ))}
                  {state.ultimatePromptFw4.trim().length > 0 && (
                    <button
                      type="button"
                      onClick={() => handleCopy('ultimate-prompt-fw4', state.ultimatePromptFw4)}
                      className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#162E4D] hover:bg-[#1E3B61] text-[11px] font-semibold text-slate-100"
                    >
                      {copiedId === 'ultimate-prompt-fw4' ? (
                        <Check className="w-3 h-3 text-[#34D399]" />
                      ) : (
                        <Clipboard className="w-3 h-3" />
                      )}
                      <span>{copiedId === 'ultimate-prompt-fw4' ? 'Copié' : 'Copier pour tester en IA'}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="text-sm font-semibold text-white">
                Choisissez 1 outil créatif pour diffuser votre accroche / Signal (8 min chrono)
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
                const criteria = chosen.successCriteria[state.track];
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
                    <p className="text-xs text-slate-300 bg-[#0E1F36] p-3 rounded border border-sky-200/12 leading-relaxed">
                      {criteria}
                    </p>
                  </div>
                );
              })()}

              <div className="flex flex-col gap-1.5 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="signal-slogan" className="text-xs font-bold text-amber-200">
                    Message-clé / Slogan original de votre Signal de Noël (contrôlé dans l’Étape A)
                  </label>
                  <span
                    className={`text-[11px] font-mono font-bold ${
                      state.signalSlogan.trim().length >= 20 ? 'text-[#34D399]' : 'text-[#F4B400]'
                    }`}
                  >
                    {state.signalSlogan.trim().length}/20 car.
                  </span>
                </div>
                <input
                  id="signal-slogan"
                  type="text"
                  disabled={progress.miniTaskCompleted}
                  value={state.signalSlogan}
                  onChange={(e) => onUpdateSignalSlogan(e.target.value)}
                  placeholder="Ex. Anonymise tes données, vérifie chaque source : tu gardes les commandes !"
                  className="w-full rounded-lg bg-[#07111F] border border-sky-200/20 px-3 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#F4B400]"
                />
              </div>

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
                  {fwId === 1 && 'Contrôle RGPD, preuve IA étroite/AGI & sobriété'}
                  {fwId === 2 && 'Audit Radar (4 rapports) + preuve de source primaire'}
                  {fwId === 3 && 'Tapis RACTIF + contrôle de votre prompt & technique'}
                  {fwId === 4 && 'Audit Expert du brouillon SANTA-GPT + dépôt Signal'}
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

            {/* FW1 Mini-Task: RGPD Packets + Narrow/AGI Proof + Digital Sobriety Tool Check */}
            {fwId === 1 && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <div className="text-xs font-[Montserrat] font-bold uppercase tracking-wider text-sky-300">
                    1 · Filtrage RGPD des 4 flux sortants
                  </div>
                  <p className="text-xs text-slate-300">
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
                </div>

                {/* Part 2: Mandatory Narrow AI vs AGI comprehension proof */}
                <div className="flex flex-col gap-2 pt-3 border-t border-sky-200/12">
                  <div className="text-xs font-[Montserrat] font-bold uppercase tracking-wider text-[#F4B400]">
                    2 · Preuve de compréhension : IA étroite vs. IA générale (AGI)
                  </div>
                  <p className="text-xs text-slate-300">
                    Prouvez que vous avez compris la différence issue de votre recherche en classant ces 4 situations.
                  </p>
                  {FW1_AI_CONCEPT_CHECK.map((item) => {
                    const pick = aiConceptDecisions[item.id];
                    return (
                      <div
                        key={item.id}
                        className="px-3.5 py-2.5 rounded-lg bg-[#07111F]/90 border border-sky-200/12 flex flex-col gap-2"
                      >
                        <p className="text-xs text-slate-200 leading-snug">{item.statement}</p>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={progress.miniTaskCompleted}
                            onClick={() =>
                              setAiConceptDecisions((prev) => ({ ...prev, [item.id]: 'narrow' }))
                            }
                            aria-pressed={pick === 'narrow'}
                            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors min-h-[36px] ${
                              pick === 'narrow'
                                ? 'bg-[#1E88E5] text-white'
                                : 'bg-[#162E4D] text-slate-300 hover:bg-[#1F3F68]'
                            }`}
                          >
                            IA étroite (Narrow AI)
                          </button>
                          <button
                            type="button"
                            disabled={progress.miniTaskCompleted}
                            onClick={() =>
                              setAiConceptDecisions((prev) => ({ ...prev, [item.id]: 'agi' }))
                            }
                            aria-pressed={pick === 'agi'}
                            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors min-h-[36px] ${
                              pick === 'agi'
                                ? 'bg-[#F57C00] text-white'
                                : 'bg-[#162E4D] text-slate-300 hover:bg-[#1F3F68]'
                            }`}
                          >
                            IA générale (AGI)
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Part 3: Digital Sobriety Tool Reflex (Question 3) */}
                <div className="flex flex-col gap-2 pt-3 border-t border-sky-200/12">
                  <div className="text-xs font-[Montserrat] font-bold uppercase tracking-wider text-[#34D399]">
                    3 · Réflexe sobriété : l’IA n’est pas systématique
                  </div>
                  <p className="text-xs text-slate-200 leading-snug">
                    {FW1_TOOL_SOBRIETY_CHECK.question}
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {FW1_TOOL_SOBRIETY_CHECK.choices.map((ch) => {
                      const selected = toolChoiceId === ch.id;
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          disabled={progress.miniTaskCompleted}
                          onClick={() => setToolChoiceId(ch.id)}
                          aria-pressed={selected}
                          className={`text-left px-3 py-2 rounded-md text-xs font-semibold transition-colors border ${
                            selected
                              ? 'bg-[#1E8A5B]/25 border-[#34D399] text-white'
                              : 'bg-[#07111F]/90 border-sky-200/12 text-slate-300 hover:border-sky-200/30'
                          }`}
                        >
                          {ch.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {!progress.miniTaskCompleted && (
                  <button
                    type="button"
                    onClick={validateFw1Packets}
                    className="mt-1 self-start px-5 py-2.5 rounded-lg bg-[#1E88E5] hover:bg-[#1976D2] text-white font-[Montserrat] font-bold text-sm transition-colors min-h-[44px]"
                  >
                    Valider les 3 contrôles du Pare-feu 1
                  </button>
                )}
              </div>
            )}

            {/* FW2 Mini-Task: Radar Fact-Check + Mandatory Primary-Source Proof */}
            {fwId === 2 && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2.5">
                  <div className="text-xs font-[Montserrat] font-bold uppercase tracking-wider text-sky-300">
                    1 · Audit Radar (4 rapports subtils de SANTA-GPT)
                  </div>
                  <p className="text-xs text-slate-300">
                    Vérifiez chaque rapport sur le web ou sur un site officiel, puis classez-le.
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
                </div>

                {/* Part 2: Unspoiled primary-source investigation proof */}
                <div className="flex flex-col gap-2 pt-3 border-t border-sky-200/12">
                  <div className="text-xs font-[Montserrat] font-bold uppercase tracking-wider text-[#F4B400]">
                    2 · Preuve d’enquête sur source primaire
                  </div>
                  <p className="text-xs text-slate-200 leading-snug">
                    {FW2_SOURCE_PROOF[state.track].question}
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {FW2_SOURCE_PROOF[state.track].options.map((opt) => {
                      const selected = sourceProofId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={progress.miniTaskCompleted}
                          onClick={() => setSourceProofId(opt.id)}
                          aria-pressed={selected}
                          className={`text-left px-3 py-2 rounded-md text-xs font-semibold transition-colors border ${
                            selected
                              ? 'bg-[#1E88E5]/25 border-[#1E88E5] text-white'
                              : 'bg-[#07111F]/90 border-sky-200/12 text-slate-300 hover:border-sky-200/30'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Part 3: Steelman vs Strawman recognition */}
                <div className="flex flex-col gap-2 pt-3 border-t border-sky-200/12">
                  <div className="text-xs font-[Montserrat] font-bold uppercase tracking-wider text-amber-300">
                    3 · Reconnaître le vrai effet Steelman (vs. homme de paille)
                  </div>
                  <p className="text-xs text-slate-200 leading-snug">
                    {FW2_STEELMAN_ORAL[state.track].recognitionQuestion}
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {FW2_STEELMAN_ORAL[state.track].recognitionOptions.map((opt) => {
                      const selected = steelmanChoiceId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={progress.miniTaskCompleted}
                          onClick={() => setSteelmanChoiceId(opt.id)}
                          aria-pressed={selected}
                          className={`text-left px-3 py-2 rounded-md text-xs font-semibold transition-colors border ${
                            selected
                              ? 'bg-[#1E88E5]/25 border-[#1E88E5] text-white'
                              : 'bg-[#07111F]/90 border-sky-200/12 text-slate-300 hover:border-sky-200/30'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Part 4: Live completeness check of Steelman Prompt & Oral Pitch on left */}
                <div className="flex flex-col gap-2 pt-3 border-t border-sky-200/12">
                  <div className="text-xs font-[Montserrat] font-bold uppercase tracking-wider text-[#34D399]">
                    4 · Contrôle du prompt Steelman &amp; de la fiche orale (colonne gauche)
                  </div>
                  <div className="px-3 py-2 rounded-lg bg-[#07111F]/90 border border-sky-200/12 flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-300">
                      Prompt Steelman anti-flatterie (« devoirs inutiles »)
                    </span>
                    <span
                      className={`font-mono font-bold shrink-0 ${
                        steelmanPromptAnalysis.ok ? 'text-[#34D399]' : 'text-[#F4B400]'
                      }`}
                    >
                      {steelmanPromptAnalysis.ok ? 'Validé' : 'À compléter'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <div className="px-3 py-2 rounded-lg bg-[#07111F]/90 border border-sky-200/12 flex items-center justify-between gap-2">
                      <span className="text-slate-300">Thèse</span>
                      <span
                        className={`font-mono font-bold ${
                          state.steelmanOral.thesis.trim().length >= 25
                            ? 'text-[#34D399]'
                            : 'text-[#F4B400]'
                        }`}
                      >
                        {state.steelmanOral.thesis.trim().length}/25
                      </span>
                    </div>
                    <div className="px-3 py-2 rounded-lg bg-[#07111F]/90 border border-sky-200/12 flex items-center justify-between gap-2">
                      <span className="text-slate-300">Steelman</span>
                      <span
                        className={`font-mono font-bold ${
                          state.steelmanOral.steelmanCounter.trim().length >= 45
                            ? 'text-[#34D399]'
                            : 'text-[#F4B400]'
                        }`}
                      >
                        {state.steelmanOral.steelmanCounter.trim().length}/45
                      </span>
                    </div>
                    <div className="px-3 py-2 rounded-lg bg-[#07111F]/90 border border-sky-200/12 flex items-center justify-between gap-2">
                      <span className="text-slate-300">Réponse orale</span>
                      <span
                        className={`font-mono font-bold ${
                          state.steelmanOral.oralRebuttal.trim().length >= 45
                            ? 'text-[#34D399]'
                            : 'text-[#F4B400]'
                        }`}
                      >
                        {state.steelmanOral.oralRebuttal.trim().length}/45
                      </span>
                    </div>
                  </div>
                </div>

                {!progress.miniTaskCompleted && (
                  <button
                    type="button"
                    onClick={validateFw2Radar}
                    className="mt-1 self-start px-5 py-2.5 rounded-lg bg-[#1E88E5] hover:bg-[#1976D2] text-white font-[Montserrat] font-bold text-sm transition-colors min-h-[44px]"
                  >
                    Valider l’audit, le prompt Steelman &amp; la fiche orale
                  </button>
                )}
              </div>
            )}

            {/* FW3 Mini-Task: RACTIF Conveyor + 3 Traps + Student Prompt & Technique Check */}
            {fwId === 3 && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <div className="text-xs font-[Montserrat] font-bold uppercase tracking-wider text-sky-300">
                    1 · Associez les 6 fragments aux piliers R-A-C-T-I-F
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {[2, 0, 5, 1, 4, 3].map((idx) => {
                      const mod = FW3_RACTIF_MODULES[idx];
                      return (
                        <div
                          key={mod.letter}
                          className="px-3 py-2.5 rounded-lg bg-[#07111F]/90 border border-sky-200/12 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                        >
                          <span className="text-xs text-slate-200">{mod.fragment}</span>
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
                </div>

                <div className="pt-3 border-t border-sky-200/12">
                  <div className="text-xs font-[Montserrat] font-bold uppercase tracking-wider text-[#FF8A96] mb-2">
                    2 · Éliminez les 3 consignes vagues ou dangereuses interdites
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

                {/* Part 3 & 4: Automated check of student's Méta-prompt, RACTIF prompt, 2-AI comparison & technique */}
                <div className="pt-3 border-t border-sky-200/12 flex flex-col gap-2.5">
                  <div className="text-xs font-[Montserrat] font-bold uppercase tracking-wider text-[#F4B400]">
                    3 · Contrôle de votre méta-prompt, prompt RACTIF &amp; technique
                  </div>
                  <div className="px-3.5 py-2.5 rounded-lg bg-[#07111F]/90 border border-sky-200/12 flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-300">
                      Méta-prompt rédigé à gauche (« bien réviser avec l’IA » · RACTIF)
                    </span>
                    <span
                      className={`font-mono font-bold shrink-0 ${
                        metaPromptAnalysis.ok ? 'text-[#34D399]' : 'text-[#F4B400]'
                      }`}
                    >
                      {metaPromptAnalysis.ok ? 'Validé' : 'À compléter'}
                    </span>
                  </div>
                  <div className="px-3.5 py-2.5 rounded-lg bg-[#07111F]/90 border border-sky-200/12 flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-300">
                      Brouillon RACTIF rédigé à gauche (min. 60 caractères, zéro donnée perso)
                    </span>
                    <span
                      className={`font-mono font-bold shrink-0 ${
                        state.draftPromptRactif.trim().length >= 60
                          ? 'text-[#34D399]'
                          : 'text-[#F4B400]'
                      }`}
                    >
                      {state.draftPromptRactif.trim().length}/60 car.
                    </span>
                  </div>
                  <div className="px-3.5 py-2.5 rounded-lg bg-[#07111F]/90 border border-sky-200/12 flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-300">
                      Comparatif de 2 IA rédigé à gauche (min. 30 caractères)
                    </span>
                    <span
                      className={`font-mono font-bold shrink-0 ${
                        state.aiComparisonNote.trim().length >= 30
                          ? 'text-[#34D399]'
                          : 'text-[#F4B400]'
                      }`}
                    >
                      {state.aiComparisonNote.trim().length}/30 car.
                    </span>
                  </div>
                  <div className="text-xs text-slate-300">
                    Quelle technique des séances précédentes avez-vous appliquée pour améliorer votre prompt ?
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {FW3_TECHNIQUE_CHOICES.map((tech) => {
                      const selected = fw3TechniqueId === tech.id;
                      return (
                        <button
                          key={tech.id}
                          type="button"
                          disabled={progress.miniTaskCompleted}
                          onClick={() => setFw3TechniqueId(tech.id)}
                          aria-pressed={selected}
                          className={`text-left px-3 py-2 rounded-md text-xs font-semibold transition-colors border ${
                            selected
                              ? 'bg-[#1E88E5]/25 border-[#1E88E5] text-white'
                              : 'bg-[#07111F]/90 border-sky-200/12 text-slate-300 hover:border-sky-200/30'
                          }`}
                        >
                          {tech.label}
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
                    Valider l’atelier RACTIF &amp; notre prompt
                  </button>
                )}
              </div>
            )}

            {/* FW4 Mini-Task: Boss Final Audit of SANTA-GPT's Trapped Note + Signal Confirmation */}
            {fwId === 4 && (
              <div className="flex flex-col gap-3.5">
                <div className="text-xs font-[Montserrat] font-bold uppercase tracking-wider text-[#F4B400]">
                  1 · Corrigez les 4 failles du brouillon rouge de SANTA-GPT
                </div>
                {FW4_SCENARIOS.map((sc) => (
                  <div
                    key={sc.id}
                    className="p-3.5 rounded-lg bg-[#07111F]/90 border border-sky-200/12 flex flex-col gap-2"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-[#F4B400]">
                      <Radio className="w-3.5 h-3.5 shrink-0" />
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

                {/* Step 2 & 3 Confirmation: Ultimate Prompt + Creative Tool + Digipad Signal Deposit */}
                <div className="pt-3 border-t border-sky-200/12 flex flex-col gap-2.5">
                  <div className="text-xs font-[Montserrat] font-bold uppercase tracking-wider text-[#34D399]">
                    2 · Contrôle du Prompt Ultime &amp; de votre Signal (à gauche &amp; Digipad)
                  </div>
                  <div className="px-3.5 py-2.5 rounded-lg bg-[#07111F]/90 border border-sky-200/12 flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-300">
                      Prompt Ultime tout-en-un (RACTIF {ultimatePromptAnalysis.ractifCount}/6, mot-graine, Steelman, sobre, sources)
                    </span>
                    <span
                      className={`font-mono font-bold shrink-0 ${
                        ultimatePromptAnalysis.ok ? 'text-[#34D399]' : 'text-[#F4B400]'
                      }`}
                    >
                      {ultimatePromptAnalysis.ok ? 'Validé' : 'À compléter'}
                    </span>
                  </div>
                  <div className="px-3.5 py-2.5 rounded-lg bg-[#07111F]/90 border border-sky-200/12 flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-300">Outil créatif choisi (Canva / Suno / Gamma)</span>
                    <span
                      className={`font-bold ${
                        state.selectedCreativeOption ? 'text-[#34D399]' : 'text-[#F4B400]'
                      }`}
                    >
                      {state.selectedCreativeOption
                        ? FW4_CREATIVE_OPTIONS.find((o) => o.id === state.selectedCreativeOption)?.name
                        : 'À choisir à gauche'}
                    </span>
                  </div>
                  <div className="px-3.5 py-2.5 rounded-lg bg-[#07111F]/90 border border-sky-200/12 flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-300">
                      Message-clé / Slogan original rédigé à gauche (min. 20 car.)
                    </span>
                    <span
                      className={`font-mono font-bold shrink-0 ${
                        state.signalSlogan.trim().length >= 20 ? 'text-[#34D399]' : 'text-[#F4B400]'
                      }`}
                    >
                      {state.signalSlogan.trim().length}/20 car.
                    </span>
                  </div>
                  <label className="flex items-start gap-2.5 p-3 rounded-lg bg-[#07111F]/90 border border-sky-200/15 cursor-pointer text-xs text-slate-200">
                    <input
                      type="checkbox"
                      disabled={progress.miniTaskCompleted}
                      checked={state.wallSubmittedFw4}
                      onChange={(e) => onToggleWallSubmitted(4, e.target.checked)}
                      className="mt-0.5 accent-[#1E8A5B] w-4 h-4 shrink-0"
                    />
                    <span>
                      Nous confirmons avoir créé notre propre Signal de Noël (vérifié et anonymisé) et l’avoir déposé sur le mur Digipad ci-dessous.
                    </span>
                  </label>
                </div>

                {!progress.miniTaskCompleted && (
                  <button
                    type="button"
                    onClick={validateFw4Frequencies}
                    className="mt-1 self-start px-5 py-2.5 rounded-lg bg-[#1E88E5] hover:bg-[#1976D2] text-white font-[Montserrat] font-bold text-sm transition-colors min-h-[44px]"
                  >
                    Valider l’Audit Expert &amp; débloquer le verrou final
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
