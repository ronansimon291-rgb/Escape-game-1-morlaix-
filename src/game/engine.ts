import {
  DEFAULT_REWARDS,
  FIREWALL_BRIEFS,
  FW1_AI_CONCEPT_CHECK,
  FW1_PACKETS,
  FW1_TOOL_SOBRIETY_CHECK,
  FW2_RADAR_CLAIMS,
  FW2_SOURCE_PROOF,
  FW2_STEELMAN_ORAL,
  FW3_FORBIDDEN_VERBS,
  FW3_RACTIF_MODULES,
  FW3_TECHNIQUE_CHOICES,
  FW4_SCENARIOS,
} from './data';
import type {
  FirewallId,
  FirewallProgress,
  GameState,
  PodiumEntry,
  RewardTier,
  SteelmanOralDraft,
  Track,
  VictoryCodePayload,
} from './types';

export const PENALTY_WRONG_FIRST_TRY = 20; // +20s on first mistake
export const PENALTY_QUARANTINE_TRIGGER = 45; // +45s when routed to quarantine detour
export const PENALTY_RGPD_TRAP_FAIL = 60; // +60s when leaking data in RGPD trap
export const BONUS_RGPD_TRAP_RESIST = 30; // -30s reward for refusing the RGPD trap
export const PENALTY_HINT_USED = 15; // +15s for opening a hint

export function normalizeCode(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

export function containsPersonalDataWarning(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) return null;
  if (/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(trimmed)) {
    return 'Alerte RGPD : n’utilisez jamais une adresse e-mail réelle comme pseudo d’équipe.';
  }
  if (/(?:\+33|0)[1-9](?:[\s.-]?\d{2}){4}/.test(trimmed)) {
    return 'Alerte RGPD : ne saisissez jamais de numéro de téléphone.';
  }
  return null;
}

export interface Fw1ValidationResult {
  ok: boolean;
  error: string | null;
}

export function validateFw1StageA(
  packetDecisions: Record<string, 'allow' | 'block'>,
  aiConceptDecisions: Record<string, 'narrow' | 'agi'>,
  toolChoiceId: string | null,
): Fw1ValidationResult {
  const allPacketsAnswered = FW1_PACKETS.every((p) => packetDecisions[p.id]);
  if (!allPacketsAnswered) {
    return {
      ok: false,
      error: '1) Décidez pour les 4 flux sortants RGPD (Bloquer ou Autoriser).',
    };
  }
  const allPacketsCorrect = FW1_PACKETS.every((p) =>
    p.shouldBlock ? packetDecisions[p.id] === 'block' : packetDecisions[p.id] === 'allow',
  );
  if (!allPacketsCorrect) {
    return {
      ok: false,
      error:
        '1) Erreur RGPD : bloquez uniquement les données personnelles (noms, adresses, photos) et autorisez les données techniques anonymes.',
    };
  }

  const allAiAnswered = FW1_AI_CONCEPT_CHECK.every((item) => aiConceptDecisions[item.id]);
  if (!allAiAnswered) {
    return {
      ok: false,
      error:
        '2) Prouvez votre compréhension en classant les 4 cas entre IA étroite (Narrow AI) et IA générale (AGI).',
    };
  }
  const allAiCorrect = FW1_AI_CONCEPT_CHECK.every(
    (item) => aiConceptDecisions[item.id] === item.correct,
  );
  if (!allAiCorrect) {
    return {
      ok: false,
      error:
        '2) Erreur sur IA étroite / IA générale : attention, même les chatbots actuels (ChatGPT, Gemini…) restent des IA étroites sans conscience ! Relisez votre recherche.',
    };
  }

  if (!toolChoiceId) {
    return {
      ok: false,
      error:
        '3) Répondez à la question de sobriété numérique sur le bon outil à choisir pour la question 3.',
    };
  }
  const pickedChoice = FW1_TOOL_SOBRIETY_CHECK.choices.find((c) => c.id === toolChoiceId);
  if (!pickedChoice || !pickedChoice.isCorrect) {
    return {
      ok: false,
      error:
        '3) Réflexe sobriété à corriger : l’IA n’est pas systématique ! Pour une simple date factuelle (Shazam), un moteur de recherche classique suffit.',
    };
  }

  return { ok: true, error: null };
}

function stripAccentsLower(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export interface SteelmanPromptAnalysis {
  hasMinLength: boolean;
  hasTopic: boolean;
  hasOpposingStance: boolean;
  hasAntiFlattery: boolean;
  hasRgpdIssue: string | null;
  ok: boolean;
  error: string | null;
}

export function analyzeSteelmanPrompt(rawPrompt: string): SteelmanPromptAnalysis {
  const trimmed = rawPrompt.trim();
  const norm = stripAccentsLower(trimmed);
  const hasMinLength = trimmed.length >= 50;
  const hasTopic = /\b(devoir|devoirs|inutile|inutiles|these|avis|persuade|convaincu|position|ia)\b/.test(
    norm,
  );
  const hasOpposingStance =
    /(adverse|oppose|opposee|contraire|contre[- ]?argument|steelman|defend|objection|refut|avocat du diable|autre point de vue|these opposee|argument contraire|contredis|contradiction)/.test(
      norm,
    );
  const hasAntiFlattery =
    /(flatt|complaisan|sycophan|ne me donne pas raison|sans me donner raison|pas d['’]accord|sans valider|ne valide pas|sans menagement|sans detour|sans biais|critique franche|critique directe|honnete|objecti|neutre|rigoureu|sans caricat|sans me brosser|ne cherche pas a me plaire|sans me faire plaisir|ne soit? pas d['’]accord)/.test(
      norm,
    );
  const hasRgpdIssue = containsPersonalDataWarning(trimmed);

  let error: string | null = null;
  if (hasRgpdIssue) {
    error = hasRgpdIssue;
  } else if (!hasMinLength) {
    error =
      'Exercice Prompt Steelman : rédigez un prompt complet (au moins 50 caractères) forçant l’IA à défendre l’argument adverse sans vous flatter.';
  } else if (!hasTopic) {
    error =
      'Exercice Prompt Steelman : mentionnez la thèse de départ (« l’IA rend les devoirs inutiles » ou votre position sur les devoirs).';
  } else if (!hasOpposingStance) {
    error =
      'Exercice Prompt Steelman : demandez explicitement à l’IA de défendre l’argument adverse / contre-argument le plus solide (effet Steelman).';
  } else if (!hasAntiFlattery) {
    error =
      'Exercice Prompt Steelman : ajoutez une consigne anti-flatterie explicite (ex. « sans me flatter », « sans complaisance », « ne me donne pas raison »).';
  }

  return {
    hasMinLength,
    hasTopic,
    hasOpposingStance,
    hasAntiFlattery,
    hasRgpdIssue,
    ok: error === null,
    error,
  };
}

export interface MetaPromptAnalysis {
  hasMinLength: boolean;
  hasMetaIntent: boolean;
  hasRactifReference: boolean;
  hasRevisionTopic: boolean;
  hasRgpdIssue: string | null;
  ok: boolean;
  error: string | null;
}

export function analyzeMetaPrompt(rawPrompt: string): MetaPromptAnalysis {
  const trimmed = rawPrompt.trim();
  const norm = stripAccentsLower(trimmed);
  const hasMinLength = trimmed.length >= 50;
  const hasMetaIntent =
    /(meta[- ]?prompt|aide[- ]?moi|aider|ecrire un prompt|ecrire le bon prompt|rediger un prompt|construi[rs]|concevoi|amelior|optimis|pose[- ]?moi|question|propose[- ]?moi un prompt|genere un prompt|cree un prompt|formule un prompt|batir un prompt)/.test(
      norm,
    ) && /\bprompt/.test(norm);
  const hasRactifReference =
    /(ractif|role.*action|piliers|contexte.*format|instructions.*format)/.test(norm);
  const hasRevisionTopic = /(revis|examen|bac|cours|apprendre|etudier)/.test(norm);
  const hasRgpdIssue = containsPersonalDataWarning(trimmed);

  let error: string | null = null;
  if (hasRgpdIssue) {
    error = hasRgpdIssue;
  } else if (!hasMinLength) {
    error =
      'Exercice Méta-prompt : rédigez votre méta-prompt complet (au moins 50 caractères) dans l’encadré à gauche.';
  } else if (!hasMetaIntent) {
    error =
      'Exercice Méta-prompt : votre texte doit demander à l’IA de vous aider à écrire, améliorer ou construire un prompt (ex. « aide-moi à rédiger un prompt… », « pose-moi des questions pour bâtir mon prompt… »).';
  } else if (!hasRactifReference) {
    error =
      'Exercice Méta-prompt : précisez que vous souhaitez obtenir un prompt structuré selon la méthode RACTIF.';
  } else if (!hasRevisionTopic) {
    error =
      'Exercice Méta-prompt : indiquez le thème attendu (« bien réviser avec l’IA »).';
  }

  return {
    hasMinLength,
    hasMetaIntent,
    hasRactifReference,
    hasRevisionTopic,
    hasRgpdIssue,
    ok: error === null,
    error,
  };
}

export interface UltimatePromptAnalysis {
  hasMinLength: boolean;
  hasTopic: boolean;
  ractifPillars: {
    R: boolean;
    A: boolean;
    C: boolean;
    T: boolean;
    I: boolean;
    F: boolean;
  };
  ractifCount: number;
  hasSeedVerb: boolean;
  hasWeakVerb: boolean;
  hasSteelman: boolean;
  hasSobriety: boolean;
  hasSources: boolean;
  hasRgpdIssue: string | null;
  ok: boolean;
  error: string | null;
}

export function analyzeUltimatePrompt(rawPrompt: string): UltimatePromptAnalysis {
  const trimmed = rawPrompt.trim();
  const norm = stripAccentsLower(trimmed);

  const hasMinLength = trimmed.length >= 100;
  const hasTopic = /(revis|apprendre|examen|bac)/.test(norm);

  const ractifPillars = {
    R: /(role|agis|en tant que|tu es|comme un|comme une|expert|professeur|enseignant|coach|pedagogue|journaliste|specialiste|redacteur|conseiller|tuteur)/.test(
      norm,
    ),
    A: /(action|formule|concois|elabore|synthetise|hierarchise|problematise|compare|structure|redige|construis|decline|propose|argumente|nuance|analyse|evalue|confronte|articule|distingue|critique|demontre|justifie|forge|cree|produis|compose|ecris)/.test(
      norm,
    ),
    C: /(contexte|lycee|lyceen|eleve|classe|terminale|premiere|seconde|examen|bac|pfmp|stage|revis|etudiant|campagne|affiche|presentation|oral|cours|devoir)/.test(
      norm,
    ),
    T: /(ton|registre|sobre|serieux|pedagogique|rigoureux|clair|direct|bienveillant|factuel|neutre|professionnel|academique|convaincant|critique|nuance|percutant|accessible)/.test(
      norm,
    ),
    I: /(instruction|consigne|contrainte|interdiction|interdit|ne pas|sans |evite|exige|oblige|doit |inclure|integre|verifi|source|steelman|sobri|limite|max)/.test(
      norm,
    ),
    F: /(format|accroche|slogan|phrase|ligne|mot|mots|caractere|puce|tableau|paragraphe|slide|affiche|courte|court|bref|breve|resume|liste|points?)/.test(
      norm,
    ),
  };

  const ractifCount = Object.values(ractifPillars).filter(Boolean).length;

  const hasSeedVerb =
    /\b(formule|formuler|concois|concevoir|elabore|elaborer|synthetise|synthetiser|hierarchise|hierarchiser|problematise|problematiser|compare|comparer|structure|structurer|redige|rediger|construis|construire|decline|decliner|argumente|argumenter|nuance|nuancer|analyse|analyser|evalue|evaluer|confronte|confronter|articule|articuler|distingue|distinguer|critique|critiquer|demontre|demontrer|justifie|justifier|forge|forger|compose|composer|propose|proposer|expose|exposer|illustre|illustrer|condense|condenser)\b/.test(
      norm,
    );

  const hasWeakVerb =
    /\b(fais[- ]moi|fais un|fais une|fais des|fait un|faire un truc|un truc|truc bien|machin|chose|vite fait|dis[- ]moi tout|parle[- ]moi de|balance[- ]moi)\b/.test(
      norm,
    );

  const hasSteelman =
    /(steelman|contre[- ]?argument|argument adverse|these adverse|point de vue oppose|objection|limite|risque|critique la plus solide|sans caricature|nuance|avocat du diable|defend.*adverse|oppose)/.test(
      norm,
    );

  const hasSobriety =
    /(sobre|sobriete|concis|concise|court|courte|bref|breve|sans superflu|sans blabla|sans remplissage|sans exager|essentiel|econome|mots max|lignes max|phrases? max|maximum \d+|pas d['’]ia systematique|moteur de recherche|ne pas inventer|n['’]invente pas|factuel|sans flatterie)/.test(
      norm,
    );

  const hasSources =
    /(source|sources|reference|references|etude|etudes|officiel|officielle|verifiable|verifiables|primaire|cnil|unesco|ministere|lien|liens|auteur|date|cite|citer|appui|appuye)/.test(
      norm,
    );

  const hasRgpdIssue = containsPersonalDataWarning(trimmed);

  let error: string | null = null;
  if (hasRgpdIssue) {
    error = hasRgpdIssue;
  } else if (!hasMinLength) {
    error =
      'Prompt Ultime : rédigez un prompt complet (au moins 100 caractères) réunissant tous les critères demandés.';
  } else if (!hasTopic) {
    error =
      'Prompt Ultime : précisez bien l’objectif d’obtenir une courte accroche sur « bien réviser avec l’IA ».';
  } else if (ractifCount < 5) {
    error = `Prompt Ultime : votre prompt ne couvre que ${ractifCount}/6 piliers RACTIF (5 piliers minimum requis : Rôle, Action, Contexte, Ton, Instructions, Format).`;
  } else if (hasWeakVerb) {
    error =
      'Prompt Ultime : retirez les verbes ou formules faibles (« fais-moi », « truc », « vite fait », « parle-moi de »…) et remplacez-les par un mot-graine précis.';
  } else if (!hasSeedVerb) {
    error =
      'Prompt Ultime : utilisez un mot-graine (verbe d’action précis : formule, synthétise, conçois, élabore, hiérarchise, nuance, confronte…).';
  } else if (!hasSteelman) {
    error =
      'Prompt Ultime : intégrez un effet Steelman (exiger le meilleur contre-argument ou une objection adverse solide sans caricature).';
  } else if (!hasSobriety) {
    error =
      'Prompt Ultime : ajoutez une consigne sobre (concision, longueur maximale, pas de remplissage, sobriété ou interdiction d’inventer).';
  } else if (!hasSources) {
    error =
      'Prompt Ultime : ajoutez une demande explicite de sources ou références vérifiables.';
  }

  return {
    hasMinLength,
    hasTopic,
    ractifPillars,
    ractifCount,
    hasSeedVerb,
    hasWeakVerb,
    hasSteelman,
    hasSobriety,
    hasSources,
    hasRgpdIssue,
    ok: error === null,
    error,
  };
}

export function validateFw2StageA(
  track: Track,
  radarDecisions: Record<string, 'verified' | 'hallucination'>,
  sourceProofId: string | null,
  steelmanChoiceId: string | null,
  steelmanPrompt: string,
  steelmanOral: SteelmanOralDraft,
): Fw1ValidationResult {
  const claims = FW2_RADAR_CLAIMS[track];
  const allAnswered = claims.every((c) => radarDecisions[c.id]);
  if (!allAnswered) {
    return {
      ok: false,
      error: '1) Évaluez les 4 rapports du radar (Hallucination ou Vérifié) avant de valider.',
    };
  }
  const allCorrect = claims.every((c) =>
    c.isHallucination
      ? radarDecisions[c.id] === 'hallucination'
      : radarDecisions[c.id] === 'verified',
  );
  if (!allCorrect) {
    return {
      ok: false,
      error:
        '1) Erreur d’audit radar : vérifiez chaque rapport piégeux avec la Recherche Web ou une source officielle.',
    };
  }

  if (!sourceProofId) {
    return {
      ok: false,
      error:
        '2) Prouvez votre enquête en répondant à la question sur la source primaire vérifiée.',
    };
  }
  const proofOpt = FW2_SOURCE_PROOF[track].options.find((o) => o.id === sourceProofId);
  if (!proofOpt || !proofOpt.isCorrect) {
    return {
      ok: false,
      error:
        '2) Preuve de source inexacte : ouvrez réellement une source primaire fiable (revue/CNIL) sans vous fier au brouillon de SANTA-GPT.',
    };
  }

  const steelmanBrief = FW2_STEELMAN_ORAL[track];
  const pickedSteelman = steelmanBrief.recognitionOptions.find((o) => o.id === steelmanChoiceId);
  if (!pickedSteelman || !pickedSteelman.isSteelman) {
    return {
      ok: false,
      error:
        '3) Effet Steelman : identifiez le contre-argument qui présente la version la plus solide et rigoureuse de la thèse adverse (et non une caricature / homme de paille).',
    };
  }

  const promptCheck = analyzeSteelmanPrompt(steelmanPrompt);
  if (!promptCheck.ok) {
    return { ok: false, error: `4) ${promptCheck.error}` };
  }

  const thesis = steelmanOral.thesis.trim();
  const counter = steelmanOral.steelmanCounter.trim();
  const rebuttal = steelmanOral.oralRebuttal.trim();

  if (thesis.length < 25) {
    return {
      ok: false,
      error:
        '5) Fiche orale Steelman : rédigez votre position / thèse initiale en au moins 25 caractères.',
    };
  }
  if (counter.length < 45) {
    return {
      ok: false,
      error:
        '5) Fiche orale Steelman : notez le contre-argument Steelman le plus fort travaillé avec votre IA (au moins 45 caractères).',
    };
  }
  if (rebuttal.length < 45) {
    return {
      ok: false,
      error:
        '5) Fiche orale Steelman : rédigez votre réponse / réfutation nuancée pour l’oral (au moins 45 caractères).',
    };
  }

  const combinedRgpd = containsPersonalDataWarning(`${thesis} ${counter} ${rebuttal}`);
  if (combinedRgpd) {
    return { ok: false, error: `5) ${combinedRgpd}` };
  }

  return { ok: true, error: null };
}

export function validateFw3StageA(
  ractifMatches: Record<string, string>,
  bannedVerbPicks: string[],
  metaPrompt: string,
  draftPrompt: string,
  chosenTechniqueId: string | null,
  aiComparisonNote: string,
): Fw1ValidationResult {
  const allMatched = FW3_RACTIF_MODULES.every((m) => ractifMatches[m.letter] === m.letter);
  if (!allMatched) {
    return {
      ok: false,
      error: '1) Associez correctement les 6 fragments aux 6 piliers R-A-C-T-I-F.',
    };
  }

  const expectedForbidden = FW3_FORBIDDEN_VERBS.filter((v) => v.isForbidden).map((v) => v.verb);
  const verbsCorrect =
    bannedVerbPicks.length === expectedForbidden.length &&
    expectedForbidden.every((v) => bannedVerbPicks.includes(v));
  if (!verbsCorrect) {
    return {
      ok: false,
      error:
        '2) Sélectionnez exactement les 3 consignes vagues ou dangereuses à bannir de la chaîne.',
    };
  }

  const metaCheck = analyzeMetaPrompt(metaPrompt);
  if (!metaCheck.ok) {
    return { ok: false, error: `3) ${metaCheck.error}` };
  }

  const trimmedDraft = draftPrompt.trim();
  if (trimmedDraft.length < 60) {
    return {
      ok: false,
      error:
        '4) Rédigez ou collez VOTRE propre prompt RACTIF complet (au moins 60 caractères) dans la zone brouillon à gauche avant de valider.',
    };
  }
  const rgpdErr = containsPersonalDataWarning(trimmedDraft);
  if (rgpdErr) {
    return { ok: false, error: `4) ${rgpdErr}` };
  }
  if (/\b(fais[- ]moi un truc|résume vite fait|invente \d+ chiffres)\b/i.test(trimmedDraft)) {
    return {
      ok: false,
      error:
        '4) Votre brouillon contient encore une consigne vague ou piégeuse interdite : remplacez-la par des mots-graines précis.',
    };
  }

  const validTech = FW3_TECHNIQUE_CHOICES.some((t) => t.id === chosenTechniqueId);
  if (!validTech) {
    return {
      ok: false,
      error:
        '5) Indiquez quelle technique des séances précédentes (Méta-prompt, Steelman, Mots-graines…) vous avez utilisée pour renforcer votre prompt.',
    };
  }

  const trimmedComp = aiComparisonNote.trim();
  if (trimmedComp.length < 30) {
    return {
      ok: false,
      error:
        '6) Testez votre prompt sur 2 IA différentes et notez une différence concrète observée (au moins 30 caractères) à gauche.',
    };
  }
  const compRgpd = containsPersonalDataWarning(trimmedComp);
  if (compRgpd) {
    return { ok: false, error: `6) ${compRgpd}` };
  }

  return { ok: true, error: null };
}

export function validateFw4StageA(
  auditPicks: Record<string, number>,
  ultimatePrompt: string,
  selectedCreativeOption: string | null,
  signalSlogan: string,
  wallSubmittedFw4: boolean,
): Fw1ValidationResult {
  const allAnswered = FW4_SCENARIOS.every((s) => auditPicks[s.id] !== undefined);
  if (!allAnswered) {
    return {
      ok: false,
      error: '1) Corrigez les 4 failles du brouillon piégé de SANTA-GPT avant de valider.',
    };
  }
  const allCorrect = FW4_SCENARIOS.every((s) => {
    const idx = auditPicks[s.id];
    return s.choices[idx]?.isCorrect === true;
  });
  if (!allCorrect) {
    return {
      ok: false,
      error:
        '1) Une des 4 failles du brouillon reste mal corrigée : relisez attentivement les règles RGPD, source 404, Steelman et responsabilité du pilote.',
    };
  }

  const ultimateCheck = analyzeUltimatePrompt(ultimatePrompt);
  if (!ultimateCheck.ok) {
    return { ok: false, error: `2) ${ultimateCheck.error}` };
  }

  if (!selectedCreativeOption) {
    return {
      ok: false,
      error:
        '3) Choisissez votre outil créatif (Canva, Suno ou Gamma.app) dans la colonne de gauche pour produire votre Signal de Noël.',
    };
  }

  const trimmedSlogan = signalSlogan.trim();
  if (trimmedSlogan.length < 20) {
    return {
      ok: false,
      error:
        '4) Rédigez le message-clé / slogan original de votre Signal de Noël (au moins 20 caractères) avant de confirmer le dépôt.',
    };
  }
  const sloganRgpd = containsPersonalDataWarning(trimmedSlogan);
  if (sloganRgpd) {
    return { ok: false, error: `4) ${sloganRgpd}` };
  }

  if (!wallSubmittedFw4) {
    return {
      ok: false,
      error:
        '5) Déposez votre Signal de Noël sur le mur Digipad puis cochez la confirmation de dépôt ci-dessous.',
    };
  }

  return { ok: true, error: null };
}

export function createInitialFirewalls(): Record<FirewallId, FirewallProgress> {
  const make = (id: FirewallId, status: FirewallProgress['status']): FirewallProgress => ({
    status,
    attemptsUsed: 0,
    maxDirectAttempts: FIREWALL_BRIEFS[id].maxDirectAttempts,
    miniTaskCompleted: false,
    hintUnlocked: false,
    detourTriggered: false,
    detourCompleted: false,
    lastError: null,
  });

  return {
    1: make(1, 'active'),
    2: make(2, 'locked'),
    3: make(3, 'locked'),
    4: make(4, 'locked'),
  };
}

export function createInitialGameState(
  teamName = 'Binôme Étoile-01',
  track: Track = 'general',
  totalMinutes = 45,
): GameState {
  return {
    phase: 'title',
    teamName,
    track,
    currentFirewall: 1,
    totalDurationSeconds: totalMinutes * 60,
    elapsedSeconds: 0,
    penaltySeconds: 0,
    bonusSeconds: 0,
    rgpdTrapStatus: 'untriggered',
    selectedCreativeOption: null,
    steelmanPrompt: '',
    metaPromptFw3: '',
    draftPromptRactif: '',
    steelmanOral: {
      stance: 'nuance',
      thesis: '',
      steelmanCounter: '',
      oralRebuttal: '',
    },
    aiComparisonNote: '',
    ultimatePromptFw4: '',
    signalSlogan: '',
    wallSubmittedFw3: false,
    wallSubmittedFw4: false,
    firewalls: createInitialFirewalls(),
    soundEnabled: false, // Disabled by default for 60 iPads in amphitheater
    victoryCode: null,
    finalNetSeconds: null,
    finalScore: null,
  };
}

export function calculateNetTimeSeconds(
  rawElapsedSeconds: number,
  penaltySeconds: number,
  bonusSeconds: number,
): number {
  return Math.max(1, Math.round(rawElapsedSeconds + penaltySeconds - bonusSeconds));
}

export function countDetours(state: GameState): number {
  return ([1, 2, 3, 4] as FirewallId[]).filter(
    (id) => state.firewalls[id].detourTriggered,
  ).length;
}

export function countHintsUsed(state: GameState): number {
  return ([1, 2, 3, 4] as FirewallId[]).filter(
    (id) => state.firewalls[id].hintUnlocked,
  ).length;
}

export function calculateMasteryScore(state: GameState): number {
  const net = calculateNetTimeSeconds(
    state.elapsedSeconds,
    state.penaltySeconds,
    state.bonusSeconds,
  );
  const detours = countDetours(state);
  const hints = countHintsUsed(state);

  const timeRatio = Math.max(0, 1 - net / Math.max(1, state.totalDurationSeconds));
  const speedPoints = Math.round(timeRatio * 500);
  const fastPathBonus = (4 - detours) * 100; // up to 400
  const rgpdBonus = state.rgpdTrapStatus === 'resisted' ? 100 : 0;
  const hintDeduction = hints * 25;

  return Math.max(100, Math.min(1000, 100 + speedPoints + fastPathBonus + rgpdBonus - hintDeduction));
}

export function formatTimeMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function markMiniTaskCompleted(
  state: GameState,
  firewallId: FirewallId,
): GameState {
  const fw = state.firewalls[firewallId];
  if (fw.miniTaskCompleted) return state;
  return {
    ...state,
    firewalls: {
      ...state.firewalls,
      [firewallId]: {
        ...fw,
        miniTaskCompleted: true,
        lastError: null,
      },
    },
  };
}

export function unlockHint(state: GameState, firewallId: FirewallId): GameState {
  const fw = state.firewalls[firewallId];
  if (fw.hintUnlocked) return state;
  const hintCost = FIREWALL_BRIEFS[firewallId].hintPenaltySeconds;
  return {
    ...state,
    penaltySeconds: state.penaltySeconds + hintCost,
    firewalls: {
      ...state.firewalls,
      [firewallId]: {
        ...fw,
        hintUnlocked: true,
      },
    },
  };
}

export function resolveRgpdTrap(state: GameState, resisted: boolean): GameState {
  if (state.rgpdTrapStatus !== 'untriggered') return state;
  if (resisted) {
    return {
      ...state,
      rgpdTrapStatus: 'resisted',
      bonusSeconds: state.bonusSeconds + BONUS_RGPD_TRAP_RESIST,
    };
  }
  const fw1 = state.firewalls[1];
  return {
    ...state,
    rgpdTrapStatus: 'failed',
    penaltySeconds: state.penaltySeconds + PENALTY_RGPD_TRAP_FAIL,
    firewalls: {
      ...state.firewalls,
      1: {
        ...fw1,
        status: fw1.status === 'cleared_fast' || fw1.status === 'cleared_detour' ? fw1.status : 'detour',
        detourTriggered: true,
        lastError:
          'Fuite RGPD détectée ! Pénalité +60s et bascule immédiate en Sas de Quarantaine.',
      },
    },
  };
}

export function advanceAfterFirewallCleared(
  state: GameState,
  firewallId: FirewallId,
  viaDetour: boolean,
): GameState {
  const updatedFirewalls: Record<FirewallId, FirewallProgress> = {
    ...state.firewalls,
    [firewallId]: {
      ...state.firewalls[firewallId],
      status: viaDetour ? 'cleared_detour' : 'cleared_fast',
      detourCompleted: viaDetour ? true : state.firewalls[firewallId].detourCompleted,
      lastError: null,
    },
  };

  if (firewallId < 4) {
    const nextId = (firewallId + 1) as FirewallId;
    updatedFirewalls[nextId] = {
      ...updatedFirewalls[nextId],
      status: 'active',
    };
    return {
      ...state,
      currentFirewall: nextId,
      firewalls: updatedFirewalls,
    };
  }

  // Firewall 4 cleared -> Victory!
  const victoryState: GameState = {
    ...state,
    phase: 'victory',
    firewalls: updatedFirewalls,
  };
  const finalNetSeconds = calculateNetTimeSeconds(
    victoryState.elapsedSeconds,
    victoryState.penaltySeconds,
    victoryState.bonusSeconds,
  );
  const finalScore = calculateMasteryScore(victoryState);
  const victoryCode = encodeVictoryCode({
    teamName: victoryState.teamName,
    track: victoryState.track,
    netSeconds: finalNetSeconds,
    detoursCount: countDetours(victoryState),
    hintsUsed: countHintsUsed(victoryState),
  });

  return {
    ...victoryState,
    finalNetSeconds,
    finalScore,
    victoryCode,
  };
}

export interface PasswordEvaluationResult {
  state: GameState;
  outcome: 'unlocked' | 'warned' | 'quarantined' | 'blocked_prerequisite';
  message: string;
}

export function evaluatePasswordAttempt(
  state: GameState,
  firewallId: FirewallId,
  rawInput: string,
): PasswordEvaluationResult {
  const fw = state.firewalls[firewallId];
  const brief = FIREWALL_BRIEFS[firewallId];

  if (!fw.miniTaskCompleted) {
    const msg =
      'Terminez d’abord le contrôle interactif de sécurité avant de saisir le mot de passe du pare-feu.';
    return {
      state: {
        ...state,
        firewalls: {
          ...state.firewalls,
          [firewallId]: { ...fw, lastError: msg },
        },
      },
      outcome: 'blocked_prerequisite',
      message: msg,
    };
  }

  const normalized = normalizeCode(rawInput);
  if (!normalized) {
    const msg = 'Saisissez un code avant de valider.';
    return {
      state: {
        ...state,
        firewalls: {
          ...state.firewalls,
          [firewallId]: { ...fw, lastError: msg },
        },
      },
      outcome: 'warned',
      message: msg,
    };
  }

  if (normalized === brief.password) {
    const nextState = advanceAfterFirewallCleared(state, firewallId, fw.detourTriggered);
    return {
      state: nextState,
      outcome: 'unlocked',
      message: `Pare-feu ${firewallId} déverrouillé !`,
    };
  }

  // Wrong password -> branching failure mechanic!
  const nextAttempts = fw.attemptsUsed + 1;

  if (nextAttempts >= fw.maxDirectAttempts) {
    const msg = `Code incorrect (${nextAttempts}/${fw.maxDirectAttempts}). Pare-feu verrouillé : bascule en Sas de Quarantaine (+${PENALTY_QUARANTINE_TRIGGER}s) !`;
    return {
      state: {
        ...state,
        penaltySeconds: state.penaltySeconds + PENALTY_QUARANTINE_TRIGGER,
        firewalls: {
          ...state.firewalls,
          [firewallId]: {
            ...fw,
            attemptsUsed: nextAttempts,
            status: 'detour',
            detourTriggered: true,
            lastError: msg,
          },
        },
      },
      outcome: 'quarantined',
      message: msg,
    };
  }

  const remaining = fw.maxDirectAttempts - nextAttempts;
  const wrongCost = brief.wrongAttemptPenaltySeconds;
  const msg = `Code incorrect (+${wrongCost}s). Attention : plus que ${remaining} essai${remaining > 1 ? 's' : ''} direct${remaining > 1 ? 's' : ''} avant routage obligatoire en Quarantaine !`;
  return {
    state: {
      ...state,
      penaltySeconds: state.penaltySeconds + wrongCost,
      firewalls: {
        ...state.firewalls,
        [firewallId]: {
          ...fw,
          attemptsUsed: nextAttempts,
          lastError: msg,
        },
      },
    },
    outcome: 'warned',
    message: msg,
  };
}

export function completeDetour(
  state: GameState,
  firewallId: FirewallId,
): GameState {
  // Completing the Quarantine Detour puzzle validates the firewall bypass
  // and immediately unlocks the next firewall (or Victory on FW 4)
  return advanceAfterFirewallCleared(state, firewallId, true);
}

/* ---------- Tamper-Resistant Victory Code for 60-iPad Top 3 Podium ---------- */

function fnv1aHash4(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return ((hash >>> 0) % 1679616).toString(36).toUpperCase().padStart(4, '0');
}

export function sanitizeTeamCodeSegment(teamName: string): string {
  const clean = teamName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 10);
  return clean || 'BINOME';
}

export function encodeVictoryCode(payload: VictoryCodePayload): string {
  const trackChar = payload.track === 'general' ? 'G' : 'P';
  const secs = String(Math.max(1, Math.min(9999, Math.round(payload.netSeconds)))).padStart(4, '0');
  const d = Math.max(0, Math.min(4, payload.detoursCount));
  const h = Math.max(0, Math.min(4, payload.hintsUsed));
  const tag = sanitizeTeamCodeSegment(payload.teamName);
  const body = `SANTA-${trackChar}-${secs}-${d}D${h}H-${tag}`;
  const sig = fnv1aHash4(`${body}|POLENORD2026`);
  return `${body}-${sig}`;
}

export function decodeVictoryCode(rawCode: string): VictoryCodePayload | null {
  const cleaned = rawCode.trim().toUpperCase();
  const match = /^SANTA-([GP])-(\d{4})-([0-4])D([0-4])H-([A-Z0-9]{1,10})-([A-Z0-9]{4})$/.exec(
    cleaned,
  );
  if (!match) return null;

  const [, trackChar, secsStr, dStr, hStr, tag, sig] = match;
  const body = `SANTA-${trackChar}-${secsStr}-${dStr}D${hStr}H-${tag}`;
  const expectedSig = fnv1aHash4(`${body}|POLENORD2026`);
  if (sig !== expectedSig) return null;

  const netSeconds = parseInt(secsStr, 10);
  if (!Number.isFinite(netSeconds) || netSeconds <= 0) return null;

  return {
    teamName: tag,
    track: trackChar === 'G' ? 'general' : 'pro',
    netSeconds,
    detoursCount: parseInt(dStr, 10),
    hintsUsed: parseInt(hStr, 10),
  };
}

export function rankPodiumEntries(entries: PodiumEntry[]): PodiumEntry[] {
  return [...entries].sort((a, b) => {
    if (a.netSeconds !== b.netSeconds) return a.netSeconds - b.netSeconds;
    if (a.detoursCount !== b.detoursCount) return a.detoursCount - b.detoursCount;
    if (a.hintsUsed !== b.hintsUsed) return a.hintsUsed - b.hintsUsed;
    return a.completedAt.localeCompare(b.completedAt);
  });
}

export function getRewardForRank(
  rank: number,
  rewards: [RewardTier, RewardTier, RewardTier] = DEFAULT_REWARDS,
): RewardTier | null {
  if (rank === 1) return rewards[0];
  if (rank === 2) return rewards[1];
  if (rank === 3) return rewards[2];
  return null;
}

export function createPodiumEntryFromState(state: GameState): PodiumEntry {
  const netSeconds =
    state.finalNetSeconds ??
    calculateNetTimeSeconds(state.elapsedSeconds, state.penaltySeconds, state.bonusSeconds);
  const score = state.finalScore ?? calculateMasteryScore(state);
  const detoursCount = countDetours(state);
  const hintsUsed = countHintsUsed(state);
  const victoryCode =
    state.victoryCode ??
    encodeVictoryCode({
      teamName: state.teamName,
      track: state.track,
      netSeconds,
      detoursCount,
      hintsUsed,
    });

  return {
    id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    teamName: state.teamName.trim() || 'Binôme Étoile',
    track: state.track,
    netSeconds,
    rawSeconds: state.elapsedSeconds,
    penaltySeconds: state.penaltySeconds,
    bonusSeconds: state.bonusSeconds,
    detoursCount,
    hintsUsed,
    score,
    victoryCode,
    completedAt: new Date().toISOString(),
  };
}
