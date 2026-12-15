import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialGameState,
  evaluatePasswordAttempt,
  markMiniTaskCompleted,
} from './engine';
import { deserializeGameSession, serializeGameSession } from './persistence';

test('serializeGameSession and deserializeGameSession preserve mid-game progress accurately', () => {
  let state = createInitialGameState('Équipe Renne-09', 'pro', 38);
  state = { ...state, phase: 'playing', elapsedSeconds: 312, draftPromptRactif: 'Agis comme un chef' };
  state = markMiniTaskCompleted(state, 1);
  state = evaluatePasswordAttempt(state, 1, '2002').state;
  // Now on Firewall 2; trigger 2 wrong attempts -> Quarantine Detour
  state = markMiniTaskCompleted(state, 2);
  state = evaluatePasswordAttempt(state, 2, 'FAUX1').state;
  state = evaluatePasswordAttempt(state, 2, 'FAUX2').state;

  const serialized = serializeGameSession(state, 'entry-42');
  const restored = deserializeGameSession(serialized, 38);

  assert.ok(restored);
  assert.equal(restored.currentEntryId, 'entry-42');
  assert.equal(restored.state.phase, 'playing');
  assert.equal(restored.state.teamName, 'Équipe Renne-09');
  assert.equal(restored.state.track, 'pro');
  assert.equal(restored.state.currentFirewall, 2);
  assert.equal(restored.state.elapsedSeconds, 312);
  assert.equal(restored.state.firewalls[1].status, 'cleared_fast');
  assert.equal(restored.state.firewalls[2].status, 'detour');
  assert.equal(restored.state.draftPromptRactif, 'Agis comme un chef');
});

test('deserializeGameSession safely returns null for corrupted or invalid payloads', () => {
  assert.equal(deserializeGameSession(null, 38), null);
  assert.equal(deserializeGameSession('{broken-json', 38), null);
  assert.equal(deserializeGameSession(JSON.stringify({ version: 99, state: {} }), 38), null);
  assert.equal(
    deserializeGameSession(
      JSON.stringify({ version: 1, state: { phase: 'invalid', track: 'general', currentFirewall: 1 } }),
      38,
    ),
    null,
  );
});
