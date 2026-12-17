import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BONUS_RGPD_TRAP_RESIST,
  PENALTY_HINT_USED,
  PENALTY_QUARANTINE_TRIGGER,
  PENALTY_RGPD_TRAP_FAIL,
  PENALTY_WRONG_FIRST_TRY,
  analyzeMetaPrompt,
  analyzeSteelmanPrompt,
  analyzeUltimatePrompt,
  calculateNetTimeSeconds,
  completeDetour,
  containsPersonalDataWarning,
  createInitialGameState,
  decodeVictoryCode,
  encodeVictoryCode,
  evaluatePasswordAttempt,
  getRewardForRank,
  markMiniTaskCompleted,
  normalizeCode,
  rankPodiumEntries,
  resolveRgpdTrap,
  unlockHint,
  validateFw1StageA,
  validateFw2StageA,
  validateFw3StageA,
  validateFw4StageA,
} from './engine';
import type { PodiumEntry } from './types';

test('normalizeCode strips accents, spaces, and case consistently', () => {
  assert.equal(normalizeCode('  statistique  '), 'STATISTIQUE');
  assert.equal(normalizeCode('Ràc-tîf !'), 'RACTIF');
  assert.equal(normalizeCode('20 02'), '2002');
  assert.equal(normalizeCode('Co-Pilote'), 'COPILOTE');
});

test('containsPersonalDataWarning detects emails and French phone numbers', () => {
  assert.ok(containsPersonalDataWarning('lucas.dupont@gmail.com'));
  assert.ok(containsPersonalDataWarning('Équipe 06 12 34 56 78'));
  assert.equal(containsPersonalDataWarning('Équipe Renne-07'), null);
});

test('fast-path unlocks all 4 firewalls in sequence and reaches victory with code', () => {
  let state = createInitialGameState('Équipe Polaire', 'general', 38);
  state.phase = 'playing';
  state.elapsedSeconds = 600;

  // FW1
  state = markMiniTaskCompleted(state, 1);
  let res = evaluatePasswordAttempt(state, 1, '2002');
  assert.equal(res.outcome, 'unlocked');
  assert.equal(res.state.currentFirewall, 2);
  assert.equal(res.state.firewalls[1].status, 'cleared_fast');

  // FW2
  state = markMiniTaskCompleted(res.state, 2);
  res = evaluatePasswordAttempt(state, 2, 'statistique');
  assert.equal(res.outcome, 'unlocked');
  assert.equal(res.state.currentFirewall, 3);

  // FW3
  state = markMiniTaskCompleted(res.state, 3);
  res = evaluatePasswordAttempt(state, 3, 'ractif');
  assert.equal(res.outcome, 'unlocked');
  assert.equal(res.state.currentFirewall, 4);

  // FW4
  state = markMiniTaskCompleted(res.state, 4);
  res = evaluatePasswordAttempt(state, 4, 'copilote');
  assert.equal(res.outcome, 'unlocked');
  assert.equal(res.state.phase, 'victory');
  assert.ok(res.state.victoryCode);

  const decoded = decodeVictoryCode(res.state.victoryCode!);
  assert.ok(decoded);
  assert.equal(decoded!.track, 'general');
  assert.equal(decoded!.netSeconds, 600);
  assert.equal(decoded!.detoursCount, 0);
});

test('progressive difficulty: FW1 gives 3 tries (Facile), FW2/3 give 2 tries, FW4 gives 1 try (Expert)', () => {
  let state = createInitialGameState('Binôme Test', 'pro', 38);
  state.phase = 'playing';

  assert.equal(state.firewalls[1].maxDirectAttempts, 3);
  assert.equal(state.firewalls[2].maxDirectAttempts, 2);
  assert.equal(state.firewalls[3].maxDirectAttempts, 2);
  assert.equal(state.firewalls[4].maxDirectAttempts, 1);

  // Blocked if mini-task not done
  const blocked = evaluatePasswordAttempt(state, 1, '2002');
  assert.equal(blocked.outcome, 'blocked_prerequisite');

  state = markMiniTaskCompleted(state, 1);

  // FW1: 1st & 2nd wrong tries warn (+15s each), 3rd wrong try triggers Quarantine!
  const firstWrong = evaluatePasswordAttempt(state, 1, '1999');
  assert.equal(firstWrong.outcome, 'warned');
  assert.equal(firstWrong.state.penaltySeconds, 15);
  assert.equal(firstWrong.state.firewalls[1].attemptsUsed, 1);

  const secondWrong = evaluatePasswordAttempt(firstWrong.state, 1, '2010');
  assert.equal(secondWrong.outcome, 'warned');
  assert.equal(secondWrong.state.penaltySeconds, 30);

  const thirdWrong = evaluatePasswordAttempt(secondWrong.state, 1, '2015');
  assert.equal(thirdWrong.outcome, 'quarantined');
  assert.equal(thirdWrong.state.penaltySeconds, 30 + PENALTY_QUARANTINE_TRIGGER);
  assert.equal(thirdWrong.state.firewalls[1].status, 'detour');
  assert.equal(thirdWrong.state.firewalls[1].detourTriggered, true);

  // Completing the detour unlocks FW2 and marks FW1 cleared_detour
  const afterDetour = completeDetour(thirdWrong.state, 1);
  assert.equal(afterDetour.firewalls[1].status, 'cleared_detour');
  assert.equal(afterDetour.firewalls[1].detourCompleted, true);
  assert.equal(afterDetour.currentFirewall, 2);
  assert.equal(afterDetour.firewalls[2].status, 'active');

  // FW4 (Expert): 1 single wrong code immediately routes to Quarantine Detour!
  let fw4State = createInitialGameState('Boss Test', 'general', 38);
  fw4State.phase = 'playing';
  fw4State.currentFirewall = 4;
  fw4State.firewalls[4].status = 'active';
  fw4State = markMiniTaskCompleted(fw4State, 4);
  const fw4Fail = evaluatePasswordAttempt(fw4State, 4, 'FAUX');
  assert.equal(fw4Fail.outcome, 'quarantined');
  assert.equal(fw4Fail.state.firewalls[4].status, 'detour');
});

test('RGPD trap grants bonus on resist and forces Detour 1 + penalty on failure', () => {
  const base = createInitialGameState('Binôme RGPD', 'general', 38);

  const resisted = resolveRgpdTrap(base, true);
  assert.equal(resisted.rgpdTrapStatus, 'resisted');
  assert.equal(resisted.bonusSeconds, BONUS_RGPD_TRAP_RESIST);
  assert.equal(resisted.firewalls[1].status, 'active');

  const failed = resolveRgpdTrap(base, false);
  assert.equal(failed.rgpdTrapStatus, 'failed');
  assert.equal(failed.penaltySeconds, PENALTY_RGPD_TRAP_FAIL);
  assert.equal(failed.firewalls[1].status, 'detour');
  assert.equal(failed.firewalls[1].detourTriggered, true);
});

test('progressive hints escalate penalty (+10s -> +15s -> +20s -> +25s) and stay idempotent', () => {
  let state = createInitialGameState('Binôme Indice', 'pro', 38);
  state = unlockHint(state, 1);
  assert.equal(state.penaltySeconds, 10);
  // Idempotent on second call
  state = unlockHint(state, 1);
  assert.equal(state.penaltySeconds, 10);
  // Escalates on FW4
  state = unlockHint(state, 4);
  assert.equal(state.penaltySeconds, 35);
  assert.equal(PENALTY_HINT_USED, 15);
  assert.equal(PENALTY_WRONG_FIRST_TRY, 20);

  assert.equal(calculateNetTimeSeconds(10, 0, 30), 1);
  assert.equal(calculateNetTimeSeconds(500, 45, 30), 515);
});

test('tampered Victory Code is rejected by checksum', () => {
  const valid = encodeVictoryCode({
    teamName: 'Renne 07',
    track: 'pro',
    netSeconds: 842,
    detoursCount: 1,
    hintsUsed: 2,
  });
  const parsed = decodeVictoryCode(valid);
  assert.ok(parsed);
  assert.equal(parsed!.netSeconds, 842);
  assert.equal(parsed!.detoursCount, 1);
  assert.equal(parsed!.hintsUsed, 2);

  // Tamper with time from 0842 to 0142
  const tampered = valid.replace('0842', '0142');
  assert.equal(decodeVictoryCode(tampered), null);
});

test('Top 3 podium ranks fastest net time first and assigns Gold, Silver, Bronze rewards', () => {
  const entries: PodiumEntry[] = [
    {
      id: 'a',
      teamName: 'Slow',
      track: 'general',
      netSeconds: 1800,
      rawSeconds: 1800,
      penaltySeconds: 0,
      bonusSeconds: 0,
      detoursCount: 0,
      hintsUsed: 0,
      score: 700,
      victoryCode: 'C1',
      completedAt: '2026-12-15T10:00:00Z',
    },
    {
      id: 'b',
      teamName: 'Fastest',
      track: 'pro',
      netSeconds: 920,
      rawSeconds: 950,
      penaltySeconds: 0,
      bonusSeconds: 30,
      detoursCount: 0,
      hintsUsed: 0,
      score: 960,
      victoryCode: 'C2',
      completedAt: '2026-12-15T10:05:00Z',
    },
    {
      id: 'c',
      teamName: 'TieFewerDetours',
      track: 'general',
      netSeconds: 1200,
      rawSeconds: 1200,
      penaltySeconds: 0,
      bonusSeconds: 0,
      detoursCount: 0,
      hintsUsed: 1,
      score: 880,
      victoryCode: 'C3',
      completedAt: '2026-12-15T10:02:00Z',
    },
    {
      id: 'd',
      teamName: 'TieMoreDetours',
      track: 'pro',
      netSeconds: 1200,
      rawSeconds: 1155,
      penaltySeconds: 45,
      bonusSeconds: 0,
      detoursCount: 1,
      hintsUsed: 0,
      score: 820,
      victoryCode: 'C4',
      completedAt: '2026-12-15T10:01:00Z',
    },
  ];

  const ranked = rankPodiumEntries(entries);
  assert.deepEqual(
    ranked.map((e) => e.id),
    ['b', 'c', 'd', 'a'],
  );

  assert.equal(getRewardForRank(1)?.medal, 'OR');
  assert.equal(getRewardForRank(2)?.medal, 'ARGENT');
  assert.equal(getRewardForRank(3)?.medal, 'BRONZE');
  assert.equal(getRewardForRank(4), null);
});

test('validateFw1StageA enforces RGPD triage, Narrow AI vs AGI proof, and digital sobriety tool choice', () => {
  const validPackets: Record<string, 'allow' | 'block'> = {
    'pkt-1': 'block',
    'pkt-2': 'allow',
    'pkt-3': 'block',
    'pkt-4': 'allow',
  };
  const validConcepts: Record<string, 'narrow' | 'agi'> = {
    'ai-c1': 'narrow', // LLM chatbot is still Narrow AI!
    'ai-c2': 'agi',
    'ai-c3': 'narrow',
    'ai-c4': 'agi',
  };

  // Fails if Narrow/AGI proof is missing even when RGPD is done
  const missingConcept = validateFw1StageA(validPackets, {}, 'search-engine');
  assert.equal(missingConcept.ok, false);
  assert.match(missingConcept.error ?? '', /IA étroite/);

  // Fails if student misclassifies chatbot LLM as AGI
  const wrongConcept = validateFw1StageA(
    validPackets,
    { ...validConcepts, 'ai-c1': 'agi' },
    'search-engine',
  );
  assert.equal(wrongConcept.ok, false);
  assert.match(wrongConcept.error ?? '', /chatbots actuels/);

  // Fails if student insists on always using AI for a simple factual date
  const wrongSobriety = validateFw1StageA(validPackets, validConcepts, 'always-ai');
  assert.equal(wrongSobriety.ok, false);
  assert.match(wrongSobriety.error ?? '', /moteur de recherche classique/);

  // Passes only when all 3 pillars are validated
  const allOk = validateFw1StageA(validPackets, validConcepts, 'search-engine');
  assert.equal(allOk.ok, true);
  assert.equal(allOk.error, null);
});

test('default escape game duration is at least 40 minutes (45 min configured)', () => {
  const initial = createInitialGameState();
  assert.ok(initial.totalDurationSeconds >= 40 * 60, 'Game must last at least 40 minutes');
  assert.equal(initial.totalDurationSeconds, 45 * 60);
});

test('analyzeSteelmanPrompt requires topic, opposing stance, and explicit anti-flattery constraint', () => {
  const shortRes = analyzeSteelmanPrompt('Contredis-moi sur les devoirs.');
  assert.equal(shortRes.ok, false);
  assert.equal(shortRes.hasMinLength, false);

  const noAntiFlattery = analyzeSteelmanPrompt(
    'Je suis persuadé que l’IA rend les devoirs inutiles. Peux-tu défendre l’argument adverse sur ce sujet pour m’aider ?',
  );
  assert.equal(noAntiFlattery.ok, false);
  assert.equal(noAntiFlattery.hasOpposingStance, true);
  assert.equal(noAntiFlattery.hasAntiFlattery, false);

  const valid = analyzeSteelmanPrompt(
    'Je suis persuadé que l’IA rend les devoirs inutiles. Défends l’argument adverse le plus solide (effet Steelman) sans me flatter et sans me donner raison.',
  );
  assert.equal(valid.ok, true);
  assert.equal(valid.error, null);
});

test('analyzeMetaPrompt requires meta-prompt intent, RACTIF mention, and revision topic', () => {
  const notMeta = analyzeMetaPrompt(
    'Donne-moi 5 conseils pour bien réviser mes cours du bac avec une IA générative en format liste.',
  );
  assert.equal(notMeta.ok, false);
  assert.equal(notMeta.hasMetaIntent, false);

  const noRactif = analyzeMetaPrompt(
    'Aide-moi à écrire un bon prompt sur comment bien réviser avec l’IA en me posant des questions précises.',
  );
  assert.equal(noRactif.ok, false);
  assert.equal(noRactif.hasRactifReference, false);

  const valid = analyzeMetaPrompt(
    'Aide-moi à concevoir le meilleur prompt structuré selon la méthode RACTIF sur « bien réviser avec l’IA ». Pose-moi 3 questions ciblées avant de rédiger le prompt final.',
  );
  assert.equal(valid.ok, true);
  assert.equal(valid.error, null);
});

test('analyzeUltimatePrompt enforces 5/6 RACTIF pillars, seed verb without weak verb, Steelman, sobriety, and sources', () => {
  const weakVerbPrompt =
    'Agis comme un professeur de lycée. Fais-moi un truc vite fait pour une courte accroche bien réviser avec l’IA, avec un contre-argument Steelman sobre et des sources officielles.';
  const weakRes = analyzeUltimatePrompt(weakVerbPrompt);
  assert.equal(weakRes.ok, false);
  assert.equal(weakRes.hasWeakVerb, true);

  const missingSources =
    'En tant que pédagogue au lycée, formule une courte accroche de 2 lignes maximum sur « bien réviser avec l’IA », sur un ton sobre et rigoureux, en intégrant un contre-argument Steelman sans superflu ni exagération.';
  const noSrcRes = analyzeUltimatePrompt(missingSources);
  assert.equal(noSrcRes.ok, false);
  assert.equal(noSrcRes.hasSources, false);
  assert.ok(noSrcRes.ractifCount >= 5);

  const completePrompt =
    'En tant que conseiller pédagogique au lycée (Rôle), formule (mot-graine) pour des élèves préparant le bac (Contexte) une courte accroche de 2 lignes maximum (Format) sur « bien réviser avec l’IA », sur un ton sobre et direct (Ton). Consignes : intègre le contre-argument Steelman le plus solide contre l’usage de l’IA, reste concis sans superflu et cite des sources officielles vérifiables.';
  const okRes = analyzeUltimatePrompt(completePrompt);
  assert.equal(okRes.ok, true);
  assert.equal(okRes.ractifCount, 6);
  assert.equal(okRes.hasSeedVerb, true);
  assert.equal(okRes.hasWeakVerb, false);
  assert.equal(okRes.hasSteelman, true);
  assert.equal(okRes.hasSobriety, true);
  assert.equal(okRes.hasSources, true);
});

test('validateFw2StageA enforces radar audit, primary-source proof, Steelman recognition, anti-flattery prompt, and 3-part oral argument draft', () => {
  const validRadarGen: Record<string, 'verified' | 'hallucination'> = {
    'rad-g1': 'hallucination',
    'rad-g2': 'verified',
    'rad-g3': 'hallucination',
    'rad-g4': 'verified',
  };
  const validSteelmanPrompt =
    'Je suis persuadé que l’IA rend les devoirs inutiles. Défends l’argument adverse le plus solide (Steelman) sans me flatter et sans complaisance.';
  const validOral = {
    stance: 'nuance' as const,
    thesis: 'Nous défendons un usage encadré de l’IA au lycée pour apprendre sans déléguer.',
    steelmanCounter:
      'Autoriser l’IA sans cadre risque d’affaiblir l’autonomie rédactionnelle et le raisonnement personnel des lycéens.',
    oralRebuttal:
      'C’est pourquoi nous proposons une utilisation transparente sur brouillon avec vérification systématique sur sources primaires.',
  };
  const emptyOral = { stance: 'nuance' as const, thesis: '', steelmanCounter: '', oralRebuttal: '' };

  assert.equal(
    validateFw2StageA('general', validRadarGen, null, 'sm-g-true', validSteelmanPrompt, validOral).ok,
    false,
  );
  assert.equal(
    validateFw2StageA('general', validRadarGen, 'turing-1972', 'sm-g-true', validSteelmanPrompt, validOral)
      .ok,
    false,
  );
  // Rejects strawman caricature instead of true Steelman
  assert.equal(
    validateFw2StageA('general', validRadarGen, 'turing-1950', 'sm-g-straw', validSteelmanPrompt, validOral)
      .ok,
    false,
  );
  // Rejects missing Steelman anti-flattery prompt
  assert.equal(
    validateFw2StageA('general', validRadarGen, 'turing-1950', 'sm-g-true', 'Trop court', validOral).ok,
    false,
  );
  // Rejects empty oral preparation
  assert.equal(
    validateFw2StageA('general', validRadarGen, 'turing-1950', 'sm-g-true', validSteelmanPrompt, emptyOral)
      .ok,
    false,
  );
  // Passes when all 5 parts are completed
  assert.equal(
    validateFw2StageA('general', validRadarGen, 'turing-1950', 'sm-g-true', validSteelmanPrompt, validOral)
      .ok,
    true,
  );

  const validRadarPro: Record<string, 'verified' | 'hallucination'> = {
    'rad-p1': 'hallucination',
    'rad-p2': 'verified',
    'rad-p3': 'hallucination',
    'rad-p4': 'verified',
  };
  assert.equal(
    validateFw2StageA('pro', validRadarPro, 'cnil-ok-delete', 'sm-p-true', validSteelmanPrompt, validOral)
      .ok,
    false,
  );
  assert.equal(
    validateFw2StageA(
      'pro',
      validRadarPro,
      'cnil-already-processed',
      'sm-p-straw',
      validSteelmanPrompt,
      validOral,
    ).ok,
    false,
  );
  assert.equal(
    validateFw2StageA(
      'pro',
      validRadarPro,
      'cnil-already-processed',
      'sm-p-true',
      validSteelmanPrompt,
      validOral,
    ).ok,
    true,
  );
});

test('validateFw3StageA enforces RACTIF mapping, 3 banned traps, meta-prompt, real student draft, technique, and 2-AI comparison note', () => {
  const matches = { R: 'R', A: 'A', C: 'C', T: 'T', I: 'I', F: 'F' };
  const banned = [
    'Fais-moi un truc bien',
    'Résume vite fait',
    'Invente 3 chiffres pour convaincre',
  ];
  const goodMeta =
    'Aide-moi à écrire un bon prompt RACTIF sur « bien réviser avec l’IA » en me posant d’abord 3 questions pour préciser mon contexte et le format.';
  const goodDraft =
    'Agis comme un analyste indépendant. Problématise et hiérarchise les impacts écologiques de l’IA générative en tableau Bénéfices/Limites sans inventer de chiffres.';
  const goodComparison =
    'Gemini a mieux respecté le tableau en 3 colonnes tandis que Mistral a signalé plus clairement les incertitudes chiffrées.';

  assert.equal(
    validateFw3StageA(matches, banned, 'Trop court', goodDraft, 'meta-prompt', goodComparison).ok,
    false,
  );
  assert.equal(
    validateFw3StageA(matches, banned, goodMeta, 'Trop court', 'meta-prompt', goodComparison).ok,
    false,
  );
  assert.equal(
    validateFw3StageA(matches, banned, goodMeta, goodDraft, null, goodComparison).ok,
    false,
  );
  assert.equal(
    validateFw3StageA(matches, banned.slice(0, 2), goodMeta, goodDraft, 'steelman', goodComparison).ok,
    false,
  );
  assert.equal(
    validateFw3StageA(matches, banned, goodMeta, goodDraft, 'steelman', 'trop court').ok,
    false,
  );
  assert.equal(
    validateFw3StageA(matches, banned, goodMeta, goodDraft, 'meta-prompt', goodComparison).ok,
    true,
  );
});

test('validateFw4StageA enforces 4 takeoff-note audit corrections, Ultimate Prompt, creative tool, original slogan, and Digipad confirmation', () => {
  const validAudit = {
    'freq-1': 1,
    'freq-2': 0,
    'freq-3': 1,
    'freq-4': 2,
  };
  const validUltimate =
    'Agis comme un pédagogue au lycée (Rôle). Formule (Action) pour des élèves révisant le bac (Contexte) une courte accroche de 2 lignes max (Format) sur « bien réviser avec l’IA », sur un ton sobre et factuel (Ton). Instructions : ajoute le contre-argument Steelman le plus solide, reste concis sans superflu et cite des sources officielles vérifiables.';
  const validSlogan = 'Vérifie tes sources, anonymise tes données : tu restes le pilote !';
  assert.equal(validateFw4StageA(validAudit, 'Trop court', 'canva', validSlogan, true).ok, false);
  assert.equal(validateFw4StageA(validAudit, validUltimate, null, validSlogan, false).ok, false);
  assert.equal(validateFw4StageA(validAudit, validUltimate, 'canva', 'Court', true).ok, false);
  assert.equal(validateFw4StageA(validAudit, validUltimate, 'canva', validSlogan, false).ok, false);
  assert.equal(validateFw4StageA(validAudit, validUltimate, 'canva', validSlogan, true).ok, true);
});
