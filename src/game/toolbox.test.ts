import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PROMPT_TECHNIQUES,
  USABLE_TOOL_CATEGORIES,
  filterTechniquesByFirewall,
} from './toolbox';

test('toolbox includes all required classroom tools and prompting techniques (meta-prompt, steelman, seed words, RACTIF, sobriety)', () => {
  assert.ok(USABLE_TOOL_CATEGORIES.length >= 4);
  const techIds = PROMPT_TECHNIQUES.map((t) => t.id);
  assert.ok(techIds.includes('tech-meta-prompt'));
  assert.ok(techIds.includes('tech-steelman'));
  assert.ok(techIds.includes('tech-seed-words'));
  assert.ok(techIds.includes('tech-ractif'));
  assert.ok(techIds.includes('tech-sobriety'));
});

test('filterTechniquesByFirewall returns relevant techniques for each firewall 1..4', () => {
  assert.equal(filterTechniquesByFirewall('all').length, PROMPT_TECHNIQUES.length);
  for (const fw of [1, 2, 3, 4] as const) {
    const filtered = filterTechniquesByFirewall(fw);
    assert.ok(filtered.length >= 2, `Expected at least 2 techniques for FW${fw}`);
    assert.ok(filtered.every((t) => t.recommendedFirewalls.includes(fw)));
  }
});
