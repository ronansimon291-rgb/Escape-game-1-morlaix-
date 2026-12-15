import test from 'node:test';
import assert from 'node:assert/strict';
import {
  completeDetour,
  createInitialGameState,
  evaluatePasswordAttempt,
  markMiniTaskCompleted,
} from './engine';
import {
  buildPrintableCompetenceHtml,
  COMPETENCE_DOMAINS,
  evaluateCompetenceSheet,
} from './skills';

test('COMPETENCE_DOMAINS covers all 4 firewalls plus transversal skills with CRCN/Pix codes', () => {
  assert.equal(COMPETENCE_DOMAINS.length, 5);
  assert.deepEqual(
    COMPETENCE_DOMAINS.slice(0, 4).map((d) => d.firewallId),
    [1, 2, 3, 4],
  );
  for (const domain of COMPETENCE_DOMAINS) {
    assert.ok(domain.skills.length >= 4, `Domain ${domain.id} should have at least 4 skills`);
    for (const skill of domain.skills) {
      assert.match(skill.crcnCode, /^Pix \d\.\d$/);
    }
  }
});

test('evaluateCompetenceSheet tracks fast-path and quarantine-consolidated domains accurately', () => {
  let state = createInitialGameState('Binôme Polaire', 'general', 38);
  state = { ...state, phase: 'playing' };

  const startSummary = evaluateCompetenceSheet(state);
  assert.equal(startSummary.clearedFirewalls, 0);
  assert.equal(startSummary.masteryPercent, 0);
  assert.equal(startSummary.domains[0].status, 'in_progress');
  assert.equal(startSummary.domains[1].status, 'pending');

  // Clear FW1 via fast path
  state = markMiniTaskCompleted(state, 1);
  state = evaluatePasswordAttempt(state, 1, '2002').state;

  // Trigger FW2 Quarantine then clear via detour
  state = markMiniTaskCompleted(state, 2);
  state = evaluatePasswordAttempt(state, 2, 'FAUX1').state;
  state = evaluatePasswordAttempt(state, 2, 'FAUX2').state;
  state = completeDetour(state, 2);

  const midSummary = evaluateCompetenceSheet(state);
  assert.equal(midSummary.clearedFirewalls, 2);
  assert.equal(midSummary.fastFirewalls, 1);
  assert.equal(midSummary.detourFirewalls, 1);
  assert.equal(midSummary.masteryPercent, 50);
  assert.equal(midSummary.domains[0].status, 'validated_fast');
  assert.equal(midSummary.domains[1].status, 'consolidated_detour');
  assert.equal(midSummary.domains[2].status, 'in_progress');
});

test('buildPrintableCompetenceHtml outputs complete, XSS-safe printable HTML sheet', () => {
  const state = createInitialGameState('<script>alert(1)</script>', 'pro', 38);
  const html = buildPrintableCompetenceHtml(state, 'pro');

  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(html.includes('Fiche Bilan des Compétences IA'));
  assert.ok(html.includes('Pare-feu 1'));
  assert.ok(html.includes('Pare-feu 4'));
  assert.ok(html.includes('Pix 4.2'));
  assert.ok(html.includes('Pix 3.1'));
  assert.ok(html.includes('window.print()'));
  assert.ok(!html.includes('<script>alert(1)</script>'));
  // Pro filter excludes general-only skills
  assert.ok(html.includes('Lycée Pro'));
  assert.ok(!html.includes('Alan Turing (1950'));
});
