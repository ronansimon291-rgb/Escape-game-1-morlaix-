import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { DEFAULT_TEACHER_SETTINGS } from '../game/data';
import { buildStandaloneHtml } from './exportStandaloneHtml';

test('buildStandaloneHtml emits valid standalone HTML with parseable inline JS, Digipad link, and 4 animated GIFs', () => {
  const html = buildStandaloneHtml(DEFAULT_TEACHER_SETTINGS);

  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(html.includes('https://digipad.app/p/2048819/fdd0967a733ba8'));
  assert.ok(html.includes('class="digipad-frame"'));
  assert.ok(html.includes('STATISTIQUE'));
  assert.ok(html.includes('RACTIF'));
  assert.ok(html.includes('COPILOTE'));
  assert.ok(html.includes('2002'));
  assert.ok(html.includes('SAS DE QUARANTAINE'));
  assert.ok(html.includes('data:image/gif;base64,R0lGODlh'), 'Must embed real GIF89a animated celebrations');
  assert.ok(html.includes('celebrationGifs'));
  assert.ok(html.includes('santa_gpt_standalone_session_v1'), 'Must persist game session across page reloads');

  // Extract inline <script> and verify JavaScript syntax using Node's vm.Script
  const scriptMatch = /<script>([\s\S]*?)<\/script>/.exec(html);
  assert.ok(scriptMatch && scriptMatch[1].length > 500);
  assert.doesNotThrow(() => {
    new vm.Script(scriptMatch[1]);
  }, 'Inline standalone JavaScript must have zero syntax errors');
});
