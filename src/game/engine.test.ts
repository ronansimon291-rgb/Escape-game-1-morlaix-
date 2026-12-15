import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BONUS_RGPD_TRAP_RESIST,
  PENALTY_HINT_USED,
  PENALTY_QUARANTINE_TRIGGER,
  PENALTY_RGPD_TRAP_FAIL,
  PENALTY_WRONG_FIRST_TRY,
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
